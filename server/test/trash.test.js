import { afterEach, beforeEach, expect, test } from 'vitest';
import { buildApp } from '../app.js';
import { createPlanet } from '../planets.js';
import { insertStar } from '../stars.js';
import { TRASH_DAYS } from '../trash.js';
import { cleanup, makeApp } from './helpers.js';

const HOST = { host: '127.0.0.1:4747' };
const NOW = Date.parse('2026-11-30T12:00:00.000Z');
const daysAgo = (d) => new Date(NOW - d * 86400000).toISOString();

let app;
let dataDir;
let planet;

beforeEach(async () => {
  ({ app, dataDir } = await makeApp({ trash: { now: () => NOW }, remind: { now: () => NOW } }));
  planet = createPlanet(app.db, { name: '행성' });
});

afterEach(async () => {
  await app.close();
  cleanup(dataDir);
});

function call(method, url, payload) {
  return app.inject({ method, url, headers: HOST, ...(payload === undefined ? {} : { payload }) });
}

const mk = (title = '별', fields = {}) => insertStar(app.db, { title, body: '글', planet_id: planet.id, ...fields }).id;
const row = (id) => app.db.prepare('SELECT * FROM stars WHERE id = ?').get(id);
const trashIt = (ids) => call('POST', '/api/stars/delete', { ids });

test('GET /api/trash: newest first, with the old planet name and the purge date', async () => {
  const a = mk('a');
  const b = mk('b');
  mk('살아 있는 별');
  await trashIt([a]);
  app.db.prepare('UPDATE stars SET deleted_at = ? WHERE id = ?').run(daysAgo(3), a);
  await trashIt([b]);
  const res = await call('GET', '/api/trash');
  expect(res.statusCode).toBe(200);
  const body = res.json();
  expect(body.days).toBe(TRASH_DAYS);
  expect(body.stars.map((s) => s.title)).toEqual(['b', 'a']);
  expect(body.stars[1]).toMatchObject({ deleted_at: daysAgo(3), deleted_from: '행성', purge_at: daysAgo(3 - TRASH_DAYS) });
});

test('trashed stars leave lists, counts, the black hole and the off list', async () => {
  const a = mk('잠든 별', { created_at: daysAgo(60), seen_at: daysAgo(40) });
  const b = mk('알림 끈 별');
  await call('POST', '/api/remind/off', { ids: [b], off: true });
  expect((await call('GET', '/api/remind')).json().total).toBe(1);
  await trashIt([a, b]);
  expect((await call('GET', '/api/stars')).json()).toEqual([]);
  expect((await call('GET', '/api/remind')).json().total).toBe(0);
  expect((await call('GET', '/api/remind/off')).json().stars).toEqual([]);
  expect((await call('GET', '/api/planets')).json().find((p) => p.id === planet.id).count_total).toBe(0);
  // 휴지통의 별은 옮기기 · 알림 끄기도 받지 않는다
  expect((await call('POST', '/api/stars/move', { ids: [a], planet_id: 'unsorted' })).json()).toEqual({ moved: 0 });
  expect((await call('POST', '/api/remind/off', { ids: [a], off: true })).json()).toEqual({ changed: 0 });
});

test('restore: back to its planet, seen now; to 미분류 (counted) when the planet was deleted', async () => {
  const a = mk('a', { seen_at: daysAgo(50) });
  const other = createPlanet(app.db, { name: '사라질 행성' });
  const b = insertStar(app.db, { title: 'b', body: '글', planet_id: other.id }).id;
  await trashIt([a]);
  expect((await call('DELETE', `/api/planets/${other.id}?stars=delete`)).statusCode).toBe(204);
  const res = await call('POST', '/api/trash/restore', { ids: [a, b, a, 'nope'] });
  expect(res.json()).toEqual({ restored: 2, unsorted: 1 });
  expect(row(a)).toMatchObject({ planet_id: planet.id, deleted_at: null, deleted_from: null, seen_at: new Date(NOW).toISOString() });
  expect(row(b)).toMatchObject({ planet_id: 'unsorted', deleted_at: null });
  // 살아 있는 별은 되살리기 대상이 아니다
  expect((await call('POST', '/api/trash/restore', { ids: [a] })).json()).toEqual({ restored: 0, unsorted: 0 });
});

test('purge removes only trashed stars; empty removes them all; bad ids → 400', async () => {
  const a = mk('a');
  const b = mk('b');
  const live = mk('살아 있는 별');
  await trashIt([a, b]);
  expect((await call('POST', '/api/trash/purge', { ids: [a, live] })).json()).toEqual({ purged: 1 });
  expect(row(a)).toBeUndefined();
  expect(row(live)).toBeDefined();
  expect((await call('POST', '/api/trash/empty')).json()).toEqual({ purged: 1 });
  expect(row(b)).toBeUndefined();
  expect(row(live)).toBeDefined();
  for (const body of [{ ids: [] }, { ids: 'a' }, {}]) {
    expect((await call('POST', '/api/trash/purge', body)).statusCode).toBe(400);
    expect((await call('POST', '/api/trash/restore', body)).statusCode).toBe(400);
  }
});

test(`stars trashed more than ${TRASH_DAYS} days ago are purged when the server starts`, async () => {
  const old = mk('오래된 별');
  const recent = mk('최근 별');
  await trashIt([old, recent]);
  app.db.prepare('UPDATE stars SET deleted_at = ? WHERE id = ?').run(daysAgo(TRASH_DAYS + 1), old);
  app.db.prepare('UPDATE stars SET deleted_at = ? WHERE id = ?').run(daysAgo(TRASH_DAYS - 1), recent);
  await app.close();
  app = buildApp({ dataDir, trash: { now: () => NOW } });
  await app.ready();
  expect(row(old)).toBeUndefined();
  expect(row(recent)).toBeDefined();
  expect(await app.purgeExpiredTrash()).toBe(0);
});

test('chat index: trashing drops the status row and queues a removal; restoring marks the star again', async () => {
  const a = mk('a');
  app.db.prepare("INSERT INTO rag_status (star_id, content_hash, status) VALUES (?, 'h', 'done')").run(a);
  const marked = [];
  app.ragSync = { markStars: (ids, reason) => marked.push([ids, reason]), inFlight: () => null };
  await trashIt([a]);
  expect(app.db.prepare('SELECT 1 FROM rag_status WHERE star_id = ?').get(a)).toBeUndefined();
  expect(JSON.parse(app.db.prepare("SELECT value FROM meta WHERE key = 'rag_removals'").get().value)).toEqual([a]);
  await call('POST', '/api/trash/restore', { ids: [a] });
  expect(marked).toEqual([[[a], 'delete'], [[a], 'restore']]);
});
