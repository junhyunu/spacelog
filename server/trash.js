import { UNSORTED_ID } from './planets.js';
import { recordRemovals } from './rag/sync.js';
import { ApiError, attachmentsByStar, toStarJson } from './stars.js';

// 휴지통. 별을 지우면 바로 없애지 않고 deleted_at 을 적어 30일 동안 둔다(보관함 파일도 그대로 둔다).
// 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별 블랙홀 · 챗봇 색인에서 모두 빠진다.
// 그래서 별을 읽는 질의는 모두 "deleted_at IS NULL"(살아 있는 별)을 붙인다. 새 질의를 쓸 때도 잊지 않는다.
//   GET  /api/trash                 → { days, stars }       최근에 지운 순. 별마다 deleted_at · deleted_from · purge_at
//   POST /api/trash/restore { ids } → { restored, unsorted } unsorted = 원래 행성이 없어 미분류로 돌아간 수
//   POST /api/trash/purge { ids }   → { purged }            영구 삭제(보관함 파일까지)
//   POST /api/trash/empty           → { purged }            휴지통 비우기
// 30일이 지난 별은 서버를 켤 때와 하루에 한 번 영구 삭제한다(purgeExpired).

export const TRASH_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const SWEEP_MS = DAY_MS;

/**
 * 별들을 휴지통으로 옮긴다. 호출하는 쪽이 트랜잭션으로 감싼다. 없는 별 · 이미 휴지통인 별은 건너뛴다.
 * 챗봇 색인에서는 바로 뺀다: 지울 목록에 적고 색인 상태 행을 지운다(되살리면 새 별처럼 다시 읽는다).
 * @returns {string[]} 옮긴 별 id
 */
export function trashStars(db, ids, { at = new Date().toISOString(), inFlight = null } = {}) {
  const find = db.prepare(
    `SELECT s.id, p.name AS planet_name FROM stars s JOIN planets p ON p.id = s.planet_id WHERE s.id = ? AND s.deleted_at IS NULL`,
  );
  const mark = db.prepare('UPDATE stars SET deleted_at = ?, deleted_from = ? WHERE id = ?');
  const done = [];
  for (const id of new Set(ids)) {
    const row = find.get(id);
    if (!row) continue;
    mark.run(at, row.planet_name, id);
    done.push(id);
  }
  if (done.length) {
    recordRemovals(db, done, inFlight);
    const dropStatus = db.prepare('DELETE FROM rag_status WHERE star_id = ?');
    for (const id of done) dropStatus.run(id);
  }
  return done;
}

/** 행성을 지우기 전에: 그 행성에 남은 휴지통 별을 미분류로 옮긴다(외래 키). deleted_from 은 그대로라 원래 이름이 남는다. */
export function parkTrashedStars(db, planetId) {
  db.prepare(`UPDATE stars SET planet_id = ? WHERE planet_id = ? AND deleted_at IS NOT NULL`).run(UNSORTED_ID, planetId);
}

function checkIds(ids) {
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500 || !ids.every((v) => typeof v === 'string')) {
    throw new ApiError(400, 'invalid_ids');
  }
}

function toTrashJson(row, atts) {
  const purgeAt = new Date(Date.parse(row.deleted_at) + TRASH_DAYS * DAY_MS).toISOString();
  return { ...toStarJson(row, atts), deleted_at: row.deleted_at, deleted_from: row.deleted_from ?? null, purge_at: purgeAt };
}

export function registerTrash(app, { now = () => Date.now() } = {}) {
  const { db } = app;
  const fail = (reply, err) => {
    if (err instanceof ApiError) return reply.code(err.status).send({ error: err.code });
    throw err;
  };

  // 휴지통의 별들을 DB 에서 지우고 보관함 파일을 치운다. where 는 deleted_at IS NOT NULL 뒤에 붙는 조건.
  async function purge(where = '', params = null) {
    const rows = db.transaction(() => {
      const select = db.prepare(`SELECT * FROM stars WHERE deleted_at IS NOT NULL ${where}`);
      const found = params ? select.all(params) : select.all();
      if (!found.length) return found;
      const atts = attachmentsByStar(db, found.map((r) => r.id));
      for (const row of found) row.attachments = atts.get(row.id);
      const del = db.prepare('DELETE FROM stars WHERE id = ? AND deleted_at IS NOT NULL');
      for (const row of found) del.run(row.id);
      return found;
    })();
    // DB 가 확정된 뒤에 파일을 지운다. 파일 정리가 실패해도 삭제는 이미 끝난 것이다(남은 파일은 켤 때 orphans/ 로 간다).
    for (const row of rows) {
      try {
        await app.removeStarFiles(row);
      } catch (err) {
        console.error(`removeStarFiles failed for star ${row.id}`, err);
      }
    }
    return rows.length;
  }

  /** 30일이 지난 별을 영구 삭제한다. → 지운 수 */
  const purgeExpired = () => purge('AND deleted_at < @cutoff', { cutoff: new Date(now() - TRASH_DAYS * DAY_MS).toISOString() });
  app.decorate('purgeExpiredTrash', purgeExpired);

  // 켤 때 한 번, 그 뒤로 하루에 한 번. 실패해도 서버는 계속 돈다.
  const sweep = () => purgeExpired().catch((err) => console.error('trash purge failed', err));
  let timer = null;
  app.addHook('onReady', async () => {
    await sweep();
    timer = setInterval(sweep, SWEEP_MS);
    timer.unref?.();
  });
  app.addHook('onClose', async () => {
    if (timer) clearInterval(timer);
  });

  app.get('/api/trash', async () => {
    const rows = db.prepare('SELECT * FROM stars WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC, rowid DESC').all();
    const atts = attachmentsByStar(db, rows.map((r) => r.id));
    return { days: TRASH_DAYS, stars: rows.map((r) => toTrashJson(r, atts.get(r.id))) };
  });

  app.post('/api/trash/restore', async (req, reply) => {
    try {
      const { ids } = req.body && typeof req.body === 'object' ? req.body : {};
      checkIds(ids);
      const at = new Date(now()).toISOString();
      const result = db.transaction(() => {
        const find = db.prepare('SELECT id, planet_id, deleted_from FROM stars WHERE id = ? AND deleted_at IS NOT NULL');
        // 되살리면 본 때를 지금으로(되살리자마자 잠든 별 블랙홀로 가지 않게)
        const back = db.prepare('UPDATE stars SET deleted_at = NULL, deleted_from = NULL, seen_at = ? WHERE id = ?');
        const restored = [];
        let unsorted = 0;
        for (const id of new Set(ids)) {
          const row = find.get(id);
          if (!row) continue;
          back.run(at, id);
          restored.push(id);
          // 원래 행성이 지워져 미분류에 있던 별
          if (row.planet_id === UNSORTED_ID && row.deleted_from && row.deleted_from !== '미분류') unsorted += 1;
        }
        return { restored, unsorted };
      })();
      if (result.restored.length) app.ragSync?.markStars(result.restored, 'restore');
      return { restored: result.restored.length, unsorted: result.unsorted };
    } catch (err) {
      return fail(reply, err);
    }
  });

  app.post('/api/trash/purge', async (req, reply) => {
    try {
      const { ids } = req.body && typeof req.body === 'object' ? req.body : {};
      checkIds(ids);
      return { purged: await purge('AND id IN (SELECT value FROM json_each(@ids))', { ids: JSON.stringify([...new Set(ids)]) }) };
    } catch (err) {
      return fail(reply, err);
    }
  });

  app.post('/api/trash/empty', async () => ({ purged: await purge() }));
}
