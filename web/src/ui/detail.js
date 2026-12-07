// W-03 별 상세(스펙 6-9): 첨부 목록(이미지 격자 · 파일 줄 · 링크 줄, 첨부마다 원본 열기 / 폴더에서 보기) ·
// 정보 · 메모(별의 본문 body를 고친다, 자동 저장) · 행성 옮기기 · 지우기. 이미지를 누르면 패널 안에서 크게 본다(Esc · ✕로 닫는다).
// 시안 715~759행(renderDetail · 메모 · moveRec · removeRec)을 옮겼다. 발(싣기 버튼)은 없다(탐사선 제외).
// panel.js가 부르는 모양:
//   renderDetail(container, star, planet, { onBack, onClose })  container(#panel)의 내용을 통째로 그린다
// 홈의 별 목록(homeList.js)도 같은 상세를 목록 자리(#hDetail)에 그린다: { home }을 주면 머리가 이전 · 다음으로 바뀌고 "우주에서 보기"가 생긴다
//   flushMemo() → Promise                                       대기 중인 메모 저장을 바로 끝낸다(던지지 않는다)
//
// 같은 별을 다시 그리라고 하면('data'가 왔을 때) 바뀐 조각만 갈아 끼운다. 메모 칸은 건드리지 않는다
// (쓰던 글 · 초점 · 한글 조합을 지킨다).
// 메모 저장기는 별마다 하나다. 저장하지 못한 채 상세를 떠난 별의 저장기는 남겨 두었다가,
// 그 별을 다시 열면 쓰던 글과 실패 문구를 그대로 보인다.
import { Vector3 } from 'three';
import { api } from '../api.js';
import { store } from '../store.js';
import { flyStarIn, starMesh } from '../three/planets.js';
import { planetFace, esc, fullDate, ico } from '../util.js';
import { ask } from './confirm.js';
import {
  MEMO_STATUS,
  actionsFor,
  chatReadsFile,
  contentLabel,
  createMemoLedger,
  createMemoSaver,
  fileMeta,
  fitsKeepalive,
  flushDirty,
  focusKeyOf,
  groupAttachments,
  memoCount,
  openFailToast,
  safeHttpUrl,
} from './detailLogic.js';
import { registerEscape } from './escape.js';
import { clearGuestStar } from './hud.js';
import { showFavTip } from './favTip.js';
import { moveCopy, toggleFavStar } from './starActions.js';
import { createTitleEditor, titleEditHtml } from './titleEdit.js';
import { toast } from './toast.js';
import { trashedWithUndo } from './trash.js';

const same = (a, b) => a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b);
let current = null; // 지금 그려진 상세
const savers = new Map(); // 별 id → 메모 저장기(그려져 있거나, 아직 저장하지 못한 것)
const ledger = createMemoLedger(); // 별 id → 마지막으로 저장한 메모(늦게 온 다시 받기의 옛 메모를 고친다)
let syncs = 0; // 지금까지 온 'data' 수

const live = (ctx) => current === ctx && ctx.memoEl.isConnected;

// 이름 바꾸기(머리의 ✎): 제목 자리가 입력칸이 된다. 끝나면 초점은 ✎로
const titles = createTitleEditor({
  render: () => {
    if (current && live(current)) renderPart(current, 'head');
  },
  focusAfter: () => current?.container.querySelector('[data-d="rename"]')?.focus({ preventScroll: true }),
});

/* ---------- 메모 저장 ---------- */

// 저장된 메모(별의 본문)를 화면이 쥔 별에도 적어 둔다(목록에 갔다가 다시 열어도 새 메모가 보이게).
// 서버처럼 비운 글은 null로 둔다. 글이 생기거나 없어지면 "종류"가 달라지므로 위 조각을 다시 그린다.
function remember(id, memo) {
  ledger.record(id, memo);
  const text = memo.trim() === '' ? null : memo;
  const inStore = store.state.stars.find((s) => same(s.id, id));
  if (inStore) inStore.body = text;
  if (current && current.id === id) {
    current.star.body = text;
    if (live(current)) renderPart(current, 'top');
  }
}

// 메모 칸의 글은 별의 본문(body)으로 저장한다
async function patchMemo(id, memo, keepalive) {
  if (!keepalive) {
    await api.patchStar(id, { body: memo });
    return;
  }
  // 화면이 사라지는 중: 응답을 기다릴 수 없으니 keepalive로 보낸다(sendBeacon은 PATCH를 못 보낸다)
  const body = JSON.stringify({ body: memo });
  const res = await fetch(`/api/stars/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body,
    // 너무 큰 본문은 keepalive로 못 보낸다. 그런 메모는 탭이 가려질 때 미리 저장해 둔다(아래 visibilitychange)
    keepalive: fitsKeepalive(new Blob([body]).size),
  });
  if (!res.ok) throw Object.assign(new Error(`memo ${res.status}`), { status: res.status });
}

// 그 별의 저장기. id를 여기서 쥐므로 별을 빠르게 바꿔도 다른 별에 쓰이지 않는다
function saverFor(id, memo) {
  let saver = savers.get(id);
  if (!saver) {
    let sends = 0;
    let landed = 0;
    saver = createMemoSaver({
      initial: memo,
      save: async (value, opts) => {
        const n = ++sends;
        await patchMemo(id, value, Boolean(opts?.keepalive));
        if (n < landed) return; // 더 새 저장이 먼저 끝났다: 옛 글을 적어 두지 않는다
        landed = n;
        remember(id, value);
      },
      // 지워진 별(행성째 지운 경우 등): 저장기를 치운다
      onGone: () => {
        if (savers.get(id) === saver) savers.delete(id);
        ledger.forget(id);
      },
    });
    savers.set(id, saver);
  }
  return saver;
}

// 다 저장됐고 그려져 있지도 않은 저장기는 치운다
function tidy(id) {
  const saver = savers.get(id);
  if (saver && !saver.isDirty() && current?.id !== id) savers.delete(id);
}

function leave(ctx) {
  if (current === ctx) current = null;
  ctx.saver.setListener(null);
  return ctx.saver.flush().then((ok) => {
    tidy(ctx.id);
    return ok;
  });
}

/** 대기 중인 메모 저장을 바로 끝낸다. 상세를 떠나거나 패널을 닫을 때 panel.js가 부른다. */
export function flushMemo() {
  const ctx = current;
  if (!ctx) return Promise.resolve();
  return ctx.saver.flush().then(() => {
    // 그사이 상세가 화면에서 사라졌으면(목록으로 · 닫기) 정리한다
    if (current === ctx && !ctx.memoEl.isConnected) {
      current = null;
      ctx.saver.setListener(null);
    }
    tidy(ctx.id);
  });
}

function flushAllNow() {
  for (const saver of savers.values()) saver.flushUrgent();
}

// 저장하지 못한 메모를 모두(열려 있지 않은 별의 것도) 보통 저장으로 보낸다
function saveAllDirty() {
  flushDirty(savers)
    .then((done) => {
      for (const [id] of done) tidy(id);
    })
    .catch(() => {});
}

if (typeof window !== 'undefined') {
  // 새로고침 · 창 닫기: 미뤄 둔 메모를 놓치지 않는다
  window.addEventListener('pagehide', flushAllNow);
  window.addEventListener('beforeunload', (e) => {
    flushAllNow();
    // 서버와 끊긴 동안에는 위의 저장도 닿지 않는다. 저장 못 한 메모가 있으면 떠나기 전에 묻는다.
    if (store.state.offline && [...savers.values()].some((s) => s.isDirty())) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
  // 탭이 가려질 때 미리 저장한다. keepalive로 못 보내는 큰 메모도 대개 창이 닫히기 전에 저장된다
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveAllDirty();
  });
}

// 끊겼던 연결이 돌아오면 실패했던 저장을 다시 보낸다
store.on('online', saveAllDirty);
store.on('reachable', saveAllDirty);

// 저장보다 먼저 떠난 다시 받기가 옛 메모를 들고 왔으면 저장한 메모로 고친다.
// 이 모듈은 panel.js보다 먼저 듣기 시작하므로, 패널이 다시 그리기 전에 고쳐진다
store.on('data', () => {
  syncs += 1;
  ledger.synced();
  ledger.apply(store.state.stars);
});

/* ---------- 조각 HTML ---------- */

const CHEVRON = (d) =>
  `<svg class="i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

// 홈의 목록 자리에 펼쳐질 때의 머리(home.css #hDetail header): [← 목록으로] 행성 이름 · 제목 ··· [<] n / N [>]
// 좁은 화면에서는 "목록으로"가 ← 아이콘만 남는다(이름은 aria-label로 그대로).
// 자주 찾음 ☆(홈 목록의 ☆와 같은 모양 · 같은 값). 홈 · 우주 모두 두 줄(행성 이름 · 별 이름) 왼쪽에 따로 서서
// 두 줄의 가운데에 온다(행성 점과 별 이름은 같은 왼쪽 끝). 이름을 고치는 중에는 없다(입력칸만)
const favHtml = (star) =>
  titles.is(star.id)
    ? ''
    : `<button type="button" class="sfav dfav" data-d="fav" aria-pressed="${Boolean(star.fav)}" aria-label="자주 찾음" title="자주 찾음">${ico('star', 20)}</button>`;

// 별 이름 줄. 이름을 고치는 중이면 입력칸 + [취소][저장]
// 좁은 화면은 2줄까지만 보이고(detail.css), 잘렸으면 누르면 전체가 펼쳐진다(full, bindTitleToggle)
function titleHtml(star, full = false) {
  if (titles.is(star.id)) return titleEditHtml({ bar: true, focusAttr: 'data-d', key: 'tin' });
  return `<div class="ttl${full ? ' full' : ''}"><h2 class="h2s" data-d="title">${esc(star.title || '제목 없음')}</h2></div>`;
}

// 이름 바꾸기 ✎: 오른쪽 버튼 줄(우주는 ✕ 앞, 홈은 이전 · 다음 앞)에 같은 크기의 네모 버튼. 고치는 중에는 없다
function penHtml(star, cls) {
  if (titles.is(star.id)) return '';
  return `<button type="button" class="btn ghost ${cls} tpen" data-d="rename" aria-label="이름 바꾸기" title="이름 바꾸기">${ico('pencil')}</button>`;
}

function homeHeadHtml(star, planet, home, full) {
  const face = planetFace(planet);
  const index = Number(home.index) || 0;
  const total = Number(home.total) || 0;
  return (
    `<button type="button" class="btn ghost sm back" data-d="back" aria-label="목록으로">${ico('arrow-left', 16)}<span class="bt">목록으로</span></button>` +
    favHtml(star) +
    `<div class="hd"><div class="pname"><span class="dot" style="background:${face}"></span><span class="t">${esc(planet?.name ?? '')}</span></div>` +
    `${titleHtml(star, full)}</div>` +
    penHtml(star, 'pen') +
    `<div class="pager"><button type="button" class="btn ghost" data-d="prev" aria-label="이전 기록"${index <= 0 ? ' disabled' : ''}>${CHEVRON('m15 18-6-6 6-6')}</button>` +
    `<span aria-live="polite">${(index + 1).toLocaleString('ko-KR')} / ${total.toLocaleString('ko-KR')}</span>` +
    `<button type="button" class="btn ghost" data-d="next" aria-label="다음 기록"${index >= total - 1 ? ' disabled' : ''}>${CHEVRON('m9 18 6-6-6-6')}</button></div>`
  );
}

// split: 목록 옆 칸에 따로 열린 상세(panel.js). 목록이 옆에 보이니 ←은 없고, ✕는 상세만 닫는다
function headHtml(star, planet, home, split = false, full = false) {
  if (home) return homeHeadHtml(star, planet, home, full);
  const face = planetFace(planet);
  const name = planet?.name ?? '';
  return (
    (split ? '' : `<button type="button" class="btn x ghost" data-d="back" aria-label="'${esc(name)}' 목록으로">${ico('arrow-left')}</button>`) +
    favHtml(star) +
    `<div class="hd"><div class="sub pname"><span class="dot" style="background:${face}"></span><span class="t">${esc(name)}</span></div>` +
    `${titleHtml(star, full)}</div>` +
    penHtml(star, 'x') +
    `<button type="button" class="btn x" data-d="close" aria-label="${split ? '상세 닫기' : '닫기'}">${ico('x')}</button>`
  );
}

// 확장자 아이콘. 확장자가 없거나 길면 종류 아이콘을 쓴다
function extIcon(att, fallbackIcon) {
  const ext = typeof att?.file_ext === 'string' ? att.file_ext.trim() : '';
  const inner = ext && [...ext].length <= 4 ? esc(ext) : ico(fallbackIcon, 20);
  return `<span class="fi" aria-hidden="true">${inner}</span>`;
}

const attName = (att) => att?.file_name || '이름 없는 파일';
const findAtt = (ctx, attId) => (ctx.star.attachments ?? []).find((a) => same(a.id, attId)) ?? null;

function actButtons(att) {
  const acts = actionsFor(att);
  const id = esc(att.id);
  return (
    (acts.open ? `<button type="button" class="btn ghost sm" data-a="open:${id}">원본 열기</button>` : '') +
    (acts.reveal ? `<button type="button" class="btn ghost sm" data-a="reveal:${id}">폴더에서 보기</button>` : '')
  );
}

// 크게 보기: 패널 안에서 이미지 원본을 4:3 상자에. 못 받으면 파일 모양으로 바꿔 알린다
function viewerHtml(ctx, att) {
  const name = attName(att);
  const box = ctx.viewNote
    ? `<div class="pv file">${extIcon({ file_ext: '' }, 'image')}<div><b>${esc(name)}</b><small><span class="na">${esc(ctx.viewNote)}</span></small></div></div>`
    : `<div class="pv img"><img src="${esc(api.attachmentFileUrl(att.id))}" alt="${esc(name)}" decoding="async"><span>${esc(name)}</span></div>`;
  return (
    `<div class="viewer" role="group" aria-label="${esc(`${name} 크게 보기`)}">${box}` +
    `<div class="vbar"><div class="acts">${actButtons(att)}</div>` +
    `<button type="button" class="btn ghost sm" data-d="unview" aria-label="크게 보기 닫기">${ico('x', 14)} 닫기</button></div></div>`
  );
}

function imageTile(ctx, att) {
  const name = attName(att);
  const inner = att.has_thumb
    ? `<img src="${esc(api.attachmentThumbUrl(att.id))}" alt="" loading="lazy" decoding="async">`
    : ico('image', 20);
  const on = same(ctx.view, att.id);
  return (
    `<button type="button" class="ith${on ? ' on' : ''}" data-a="view:${esc(att.id)}" aria-pressed="${on}" ` +
    `aria-label="${esc(`${name} 크게 보기`)}" title="${esc(name)}">${inner}</button>`
  );
}

function fileRow(att) {
  const meta = fileMeta(att);
  return (
    `<li class="arow">${extIcon(att, 'file-text')}<div class="am"><b>${esc(attName(att))}</b>` +
    `<small>${esc(meta.ext)} · ${meta.unknown ? `<span class="na">${esc(meta.size)}</span>` : esc(meta.size)}</small>` +
    (chatReadsFile(att) ? '' : '<small class="chat-na">관제탑은 이 파일의 이름만 알아요</small>') +
    '</div>' +
    `<div class="acts">${actButtons(att)}</div></li>`
  );
}

function linkRow(att) {
  const url = att.url || '';
  return (
    `<li class="arow link"><span class="fi lk" aria-hidden="true">${ico('link', 18)}</span>` +
    `<div class="am"><b>${esc(att.link_title || url || '주소 미확인')}</b><small class="mono">${esc(url)}</small></div>` +
    `<div class="acts">${actButtons(att)}</div></li>`
  );
}

function attsHtml(ctx, star) {
  const { images, files, links } = groupAttachments(star);
  const viewing = images.find((a) => same(a.id, ctx.view)) ?? null;
  const count = images.length + files.length + links.length;
  return count
    ? `<div class="atts"><div class="lbl">첨부 ${count.toLocaleString('ko-KR')}개</div>` +
      (viewing ? viewerHtml(ctx, viewing) : '') +
      (images.length ? `<div class="igrid">${images.map((a) => imageTile(ctx, a)).join('')}</div>` : '') +
      (files.length || links.length ? `<ul class="arows">${files.map(fileRow).join('')}${links.map(linkRow).join('')}</ul>` : '') +
      '</div>'
    : '';
}

// extra: 정보 칸 끝에 더할 줄(잠든 별 화면의 "마지막으로 본 날")
function metaHtml(star, extra = '') {
  const date = fullDate(star.created_at);
  const kind = contentLabel(star);
  const na = (text, unknown) => (unknown ? `<span class="na">${esc(text)}</span>` : esc(text));
  return (
    `<dl class="meta"><dt>종류</dt><dd>${na(kind, kind === '미확인')}</dd>` +
    `<dt>넣은 날짜</dt><dd class="mono">${na(date, date.includes('미확인'))}</dd>${extra}</dl>`
  );
}

// 본문은 여기 그리지 않는다: 아래 "메모" 칸이 본문을 보여 주고 고친다
function topHtml(ctx, star) {
  return attsHtml(ctx, star) + metaHtml(star);
}

function bottomHtml(star, home) {
  // 아래 줄: 왼쪽에 버튼, 오른쪽 끝에 지우기.
  // 홈에서는 "우주에서 보기"(우주로 들어가 이 별로 날아간다)가 맨 앞에 온다.
  // "행성 옮기기"는 누르면 확인 창에서 행성을 고른다(목록의 ⋯ 메뉴와 같은 창). 행성이 하나뿐이면 없다.
  const fly = home?.onFly ? '<button type="button" class="btn ghost sm" data-a="fly">우주에서 보기</button>' : '';
  const move = store.state.planets.length > 1 ? '<button type="button" class="btn ghost sm" data-a="move">행성 옮기기</button>' : '';
  const del = '<button type="button" class="linkdel" data-a="del">이 별 지우기</button>';
  return `<div class="dfoot"><div class="dacts">${fly}${move}</div>${del}</div>`;
}

/* ---------- 행동 ---------- */

const ACT_SELECTOR = '[data-a^="open:"], [data-a^="reveal:"]';

function setBusy(ctx) {
  for (const b of ctx.container.querySelectorAll(ACT_SELECTOR)) b.disabled = ctx.busy;
}

async function openOrReveal(ctx, kind, attId, button) {
  if (ctx.busy) return;
  const att = findAtt(ctx, attId);
  if (!att) return;
  if (kind === 'open' && actionsFor(att).open === 'tab') {
    // 링크는 브라우저가 새 탭으로 연다(http · https만)
    const url = safeHttpUrl(att.url);
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  ctx.busy = true;
  setBusy(ctx);
  try {
    const res = kind === 'open' ? await api.openAttachment(att.id) : await api.revealAttachment(att.id);
    if (kind === 'open' && res?.action === 'revealed') toast('이 종류는 바로 열지 않고 폴더에서 보여드렸어요');
  } catch (err) {
    toast(openFailToast(err, kind));
  } finally {
    ctx.busy = false;
    if (live(ctx)) {
      setBusy(ctx);
      // 잠근 동안 버튼이 초점을 잃었으면 돌려준다
      if (button.isConnected && (document.activeElement === document.body || !document.activeElement)) {
        button.focus({ preventScroll: true });
      }
    }
  }
}

// 이미지 크게 보기를 열거나(attId) 닫는다(null). 닫으면 초점은 그 이미지 칸으로 돌아간다
function setView(ctx, attId) {
  const prev = ctx.view;
  ctx.view = attId === null || attId === undefined ? null : String(attId);
  ctx.viewNote = '';
  renderPart(ctx, 'top');
  const el = ctx.container.querySelector('[data-part="top"]');
  if (ctx.view) el?.querySelector('[data-d="unview"]')?.focus({ preventScroll: true });
  else if (prev) el?.querySelector(`[data-a="view:${CSS.escape(prev)}"]`)?.focus({ preventScroll: true });
}

// 옮길 행성을 확인 창에서 고른 뒤에 옮긴다(고르는 것만으로는 옮겨지지 않는다)
async function move(ctx) {
  if (ctx.moving) return;
  const origin = String(ctx.star.planet_id);
  const others = store.state.planets.filter((p) => !same(p.id, origin));
  if (!others.length) return;
  const picked = await ask(moveCopy(ctx.star, others));
  if (!picked || ctx.moving || !live(ctx)) return;
  const target = String(picked);
  if (target === origin) return;
  const name = store.state.planets.find((p) => same(p.id, target))?.name ?? '';
  const moveBtn = () => (live(ctx) ? ctx.container.querySelector('[data-a="move"]') : null);
  ctx.moving = true;
  if (moveBtn()) moveBtn().disabled = true;
  // 별이 지금 있는 자리(다시 받기 전에 잡아 둔다). 그려져 있지 않으면 날아오지 않는다
  const from = starMesh(ctx.id)?.getWorldPosition(new Vector3()) ?? null;
  await ctx.saver.flush(); // 쓰던 메모부터
  try {
    await api.patchStar(ctx.id, { planet_id: target });
  } catch {
    ctx.moving = false;
    const btn = moveBtn();
    if (btn) {
      btn.disabled = false;
      btn.focus({ preventScroll: true });
    }
    toast('옮기지 못했어요');
    return;
  }
  ctx.moving = false;
  const inStore = store.state.stars.find((s) => same(s.id, ctx.id));
  if (inStore) inStore.planet_id = target; // 다시 받기 전에도 원래 행성 목록에서 빠지게
  if (live(ctx)) {
    clearGuestStar();
    // 아래 줄은 내용이 같으면 다시 그리지 않는다(renderPart): 잠가 둔 버튼을 여기서 푼다
    const container = ctx.container;
    const unlock = moveBtn();
    if (unlock) unlock.disabled = false;
    // 우주: 원래 행성의 목록으로. 홈: 그 별이 목록에 남아 있으면 상세에 머문다(homeList.js가 정한다)
    if (ctx.home?.onMoved) ctx.home.onMoved(target);
    else ctx.handlers.onBack?.();
    // 상세에 머물렀으면(홈) 초점을 "행성 옮기기"로 돌려준다
    const again = container.querySelector('[data-a="move"]');
    if (again && again.offsetParent !== null) {
      again.disabled = false;
      again.focus({ preventScroll: true });
    }
  }
  // 3D가 별의 새 행성을 알게 된 뒤에(다시 받기가 반영된 뒤에) 날린다
  const fly = () => {
    const star = store.state.stars.find((s) => same(s.id, ctx.id));
    if (!star || same(star.planet_id, target)) flyStarIn(ctx.id, from);
  };
  const seen = syncs;
  let reloaded = true;
  try {
    await store.reload();
  } catch {
    reloaded = false; // 연결 실패 카드는 api.js가 띄운다
  }
  toast(`'${name}'(으)로 옮겼어요`); // 옮기기는 서버에서 이미 끝났다
  if (!reloaded) return; // 다음 'data'가 별을 새 행성에 놓는다
  if (syncs !== seen) {
    fly();
    return;
  }
  // 더 새 다시 받기에 밀려 아직 반영되지 않았다: 그것이 끝나면 날린다
  const off = store.on('data', () => {
    off();
    fly();
  });
}

// "이 별 지우기": 확인 창 없이 휴지통으로 옮기고 "휴지통으로 옮겼어요 [되돌리기]"를 띄운다(30일 동안 되살릴 수 있다)
async function remove(ctx) {
  if (ctx.deleting) return;
  ctx.deleting = true;
  let moved = true;
  try {
    await api.deleteStar(ctx.id);
  } catch (err) {
    // 이미 지워진 별(404)은 지운 것으로 본다
    if (err?.status !== 404) {
      ctx.deleting = false;
      if (err?.code !== 'offline') toast('지우지 못했어요. 다시 눌러 주세요');
      return;
    }
    moved = false;
  }
  ctx.saver.dispose(); // 지운 별에 메모를 쓰지 않는다
  savers.delete(ctx.id);
  ledger.forget(ctx.id);
  store.state.stars = store.state.stars.filter((s) => !same(s.id, ctx.id));
  if (live(ctx)) {
    clearGuestStar();
    ctx.handlers.onBack?.();
  }
  store.reload().catch(() => {});
  if (moved) trashedWithUndo([ctx.id], 1);
  else toast('그 별은 이미 지워졌어요');
}

// 크게 보기의 이미지를 못 받았을 때: 사본이 없는지(404), 브라우저가 못 그리는 형식인지 알아본다
async function onViewError(ctx) {
  if (ctx.viewNote || !ctx.view) return;
  const id = ctx.view;
  ctx.viewNote = '파일을 찾지 못했어요';
  renderPart(ctx, 'top');
  try {
    const res = await fetch(api.attachmentFileUrl(id), { headers: { Range: 'bytes=0-0' } });
    if (res.ok) ctx.viewNote = '이 이미지는 미리 볼 수 없어요';
  } catch {
    return;
  }
  if (live(ctx) && ctx.view === id) renderPart(ctx, 'top');
}

// 축소본을 못 받으면(보관함에서 사라짐 등) 이미지 아이콘으로 바꾼다
function onThumbError(img) {
  const box = img.closest('.ith');
  if (box) box.innerHTML = ico('image', 20);
}

/* ---------- 그리기 ---------- */

function partHtml(ctx, part) {
  if (part === 'head') return headHtml(ctx.star, ctx.planet, ctx.home, ctx.split, ctx.titleFull);
  if (part === 'top') return topHtml(ctx, ctx.star);
  return bottomHtml(ctx.star, ctx.home);
}

function bindPart(ctx, part, el) {
  if (part === 'head') {
    el.querySelector('[data-d="back"]')?.addEventListener('click', () => ctx.handlers.onBack?.());
    el.querySelector('[data-d="close"]')?.addEventListener('click', () => ctx.handlers.onClose?.());
    // 홈의 머리: 이전 · 다음
    el.querySelector('[data-d="prev"]')?.addEventListener('click', () => ctx.home?.onPrev?.());
    el.querySelector('[data-d="next"]')?.addEventListener('click', () => ctx.home?.onNext?.());
    el.querySelector('[data-d="rename"]')?.addEventListener('click', () => titles.start(ctx.star));
    el.querySelector('[data-d="fav"]')?.addEventListener('click', () => {
      // 먼저 바뀐 값으로 그리고, 저장하지 못해 되돌렸으면 다시 그린다
      const done = toggleFavStar(ctx.star);
      if (live(ctx)) renderPart(ctx, 'head');
      done.then((ok) => {
        if (live(ctx)) renderPart(ctx, 'head');
        if (ok && !ctx.home && ctx.star.fav) showFavTip(); // 우주 상세만: 홈은 바로 위에 ☆ 스위치가 있다
      });
    });
    titles.bind(el.querySelector('[data-tedit]'), ctx.star);
    bindTitleToggle(ctx, el.querySelector('.ttl h2'));
  } else if (part === 'top') {
    el.querySelector('.viewer .pv.img img')?.addEventListener('error', () => onViewError(ctx));
    for (const img of el.querySelectorAll('.ith img')) img.addEventListener('error', () => onThumbError(img), { once: true });
    el.querySelector('[data-d="unview"]')?.addEventListener('click', () => setView(ctx, null));
    for (const b of el.querySelectorAll('[data-a]')) {
      const at = b.dataset.a.indexOf(':');
      const kind = b.dataset.a.slice(0, at);
      const attId = b.dataset.a.slice(at + 1);
      if (kind === 'view') {
        b.addEventListener('click', () => setView(ctx, same(ctx.view, attId) ? null : attId));
      } else {
        b.disabled = ctx.busy;
        b.addEventListener('click', () => openOrReveal(ctx, kind, attId, b));
      }
    }
  } else {
    const mv = el.querySelector('[data-a="move"]');
    if (mv) {
      mv.disabled = ctx.moving;
      mv.addEventListener('click', () => move(ctx));
    }
    el.querySelector('[data-a="del"]').addEventListener('click', () => remove(ctx));
    el.querySelector('[data-a="fly"]')?.addEventListener('click', () => ctx.home?.onFly?.());
  }
}

// 좁은 화면에서 2줄로 잘린 제목: 누르면(Enter · Space도) 전체를 펼치고, 다시 누르면 접는다. 잘리지 않았으면 그냥 제목
function bindTitleToggle(ctx, h2) {
  if (!h2) return;
  const clamped = h2.scrollHeight > h2.clientHeight + 1;
  if (!clamped && !ctx.titleFull) return;
  h2.tabIndex = 0;
  h2.setAttribute('role', 'button');
  h2.setAttribute('aria-expanded', String(Boolean(ctx.titleFull)));
  h2.title = ctx.titleFull ? '제목 접기' : '제목 전체 보기';
  const toggle = () => {
    ctx.titleFull = !ctx.titleFull;
    renderPart(ctx, 'head');
  };
  h2.addEventListener('click', toggle);
  h2.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    toggle();
  });
}

// 조각 하나를 다시 그린다. 내용이 같으면 그대로 둔다(이미지를 다시 받지 않고 초점도 남는다)
function renderPart(ctx, part) {
  const el = ctx.container.querySelector(`[data-part="${part}"]`);
  if (!el) return;
  const html = partHtml(ctx, part);
  if (ctx.html[part] === html) return;
  ctx.html[part] = html;
  // data-a가 없는 것도(id · tabindex로) 초점을 돌려받는다
  const focusKey = el.contains(document.activeElement) ? focusKeyOf(document.activeElement) : null;
  el.innerHTML = html;
  bindPart(ctx, part, el);
  if (focusKey) el.querySelector(focusKey)?.focus({ preventScroll: true });
}

function showStatus(ctx, state) {
  ctx.statusEl.textContent = MEMO_STATUS[state] ?? MEMO_STATUS.idle;
  ctx.statusEl.classList.toggle('bad', state === 'error' || state === 'toolong');
}

// 메모 칸은 쓰는 만큼 늘어난다(최소 3줄 · 최대 높이는 CSS, 그 뒤로는 칸 안에서 스크롤). 패널의 스크롤 자리는 지킨다
function growMemo(ctx) {
  const el = ctx.memoEl;
  const scroller = el.closest('.body');
  const top = scroller ? scroller.scrollTop : 0;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + 6}px`;
  if (scroller) scroller.scrollTop = top;
}

// 1만 8천 자부터 "18,200 / 20,000". 한도를 넘으면 빨갛게
function showCount(ctx) {
  const count = memoCount(ctx.memoEl.value);
  ctx.countEl.hidden = !count;
  ctx.countEl.textContent = count ? count.text : '';
  ctx.countEl.classList.toggle('bad', Boolean(count?.over));
}

/**
 * 잠든 별 화면(remind.js)의 카드 = 읽기 전용 상세. 우주 상세 패널과 같은 칸(첨부 · 메모 · 정보)을 그리고,
 * 원본 열기 · 폴더에서 보기 · 이미지 크게 보기만 된다(이름 고치기 · ☆ · 행성 옮기기 · 지우기 · 메모 고치기는 없다).
 * 이 카드는 "봤음"을 보내지 않는다(잠든 별 화면에서는 고르기 전까지 그대로 둔다).
 * @param {HTMLElement} el  카드 안쪽 칸(.rdt). 별마다 새로 만든 칸을 준다
 * @param {object} star
 * @param {string} [extraMeta]  정보 칸 끝에 더할 <dt><dd>
 */
export function renderReadOnlyDetail(el, star, extraMeta = '') {
  const ctx = { id: String(star.id), star, container: el, busy: false, view: null, viewNote: '', memoEl: { isConnected: false } };
  const body = typeof star.body === 'string' && star.body.trim() ? `<div class="lbl">메모</div><div class="rmemo">${esc(star.body)}</div>` : '';
  const draw = () => {
    el.querySelector('[data-ro="top"]').innerHTML = attsHtml(ctx, star);
  };
  el.innerHTML = `<div data-ro="top"></div>${body}${metaHtml(star, extraMeta)}`;
  draw();
  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-a], [data-d="unview"]');
    if (!t || !el.contains(t)) return;
    if (t.dataset.d === 'unview') {
      ctx.view = null;
      draw();
      return;
    }
    const [kind, attId] = String(t.dataset.a).split(':');
    if (kind === 'view') {
      ctx.view = same(ctx.view, attId) ? null : attId;
      draw();
    } else if (kind === 'open' || kind === 'reveal') openOrReveal(ctx, kind, attId, t);
  });
}

// 잠든 별 블랙홀: 상세를 새로 열면 "봤음"을 보낸다(홈 · 우주 · 챗봇 출처 모두 여기를 지난다). 실패해도 상세는 그대로다.
// 'seen' 을 알려 잠든 별 수(우주의 블랙홀 · 홈 안내)를 다시 세게 한다.
function markSeen(star) {
  api
    .seenStar(star.id)
    .then((res) => {
      if (res?.seen_at) star.seen_at = res.seen_at;
      store.emit('seen', String(star.id));
    })
    .catch(() => {});
}

/**
 * 별 상세를 그린다.
 * @param {HTMLElement} container  #panel. 머리까지 통째로 바꾼다
 * @param {object} star            별(서버가 준 모양)
 * @param {object} planet          그 별의 행성
 * @param {{ onBack?: () => void, onClose?: () => void, home?: object }} handlers  ← 목록으로 / ✕ 패널 닫기.
 *   home을 주면 홈의 목록 자리에 펼치는 모양으로 그린다(homeList.js):
 *   { index, total, onPrev, onNext } 머리의 "n / N"과 이전 · 다음, onFly "우주에서 보기", onMoved(planetId) 행성을 옮긴 뒤
 */
export function renderDetail(container, star, planet, { onBack, onClose, home = null, split = false } = {}) {
  const id = String(star.id);
  // 늦게 온 다시 받기가 옛 메모를 들고 왔으면 방금 저장한 메모를 쓴다(화면이 쥔 별도 그 자리에서 고친다)
  if (ledger.apply([star])) ledger.apply(store.state.stars);

  // 같은 별이 그려져 있으면 바뀐 조각만 바꾼다
  if (current && current.id === id && current.container === container && current.memoEl.isConnected) {
    current.star = star;
    current.planet = planet;
    if (current.view && !groupAttachments(star).images.some((a) => same(a.id, current.view))) current.view = null;
    current.handlers = { onBack, onClose };
    current.home = home;
    current.split = split;
    for (const part of ['head', 'top', 'bottom']) renderPart(current, part);
    return;
  }
  if (current) leave(current).catch(() => {});
  titles.clear(); // 다른 별을 연다: 고치던 이름은 버린다

  const saver = saverFor(id, star.body ?? '');
  const ctx = {
    id,
    star,
    planet,
    container,
    saver,
    handlers: { onBack, onClose },
    home,
    split,
    titleFull: false, // 좁은 화면에서 잘린 제목을 펼쳤는지
    html: {},
    busy: false,
    moving: false,
    deleting: false,
    view: null, // 크게 보고 있는 이미지 첨부 id
    viewNote: '',
    memoEl: null,
    statusEl: null,
    countEl: null,
  };
  container.innerHTML =
    '<header data-part="head"></header>' +
    '<div class="body">' +
    '<div class="dsec" data-part="top"></div>' +
    '<label class="lbl" for="memo">메모</label>' +
    '<textarea id="memo" rows="3" placeholder="이 별에 남길 말" autocomplete="off" aria-describedby="memoSt memoCnt"></textarea>' +
    '<div class="memofoot"><small class="st" id="memoSt"></small><small class="st cnt" id="memoCnt" aria-live="polite" hidden></small></div>' +
    '<div class="dsec" data-part="bottom"></div>' +
    '</div>';
  ctx.memoEl = container.querySelector('#memo');
  ctx.statusEl = container.querySelector('#memoSt');
  ctx.countEl = container.querySelector('#memoCnt');
  ctx.memoEl.value = saver.value(); // 저장하지 못하고 떠났던 별이면 쓰던 글이 그대로 있다
  current = ctx;
  markSeen(star);
  for (const part of ['head', 'top', 'bottom']) renderPart(ctx, part);
  growMemo(ctx);
  showCount(ctx);

  showStatus(ctx, saver.state());
  saver.setListener((state) => showStatus(ctx, state));
  // 조합 중인 한글도 input으로 온다. 저장은 화면을 다시 그리지 않으므로 조합을 끊지 않는다
  const typed = () => {
    growMemo(ctx);
    showCount(ctx);
    saver.input(ctx.memoEl.value);
  };
  ctx.memoEl.addEventListener('input', typed);
  ctx.memoEl.addEventListener('compositionend', typed);
  ctx.memoEl.addEventListener('blur', () => {
    if (saver.isDirty()) saver.flush();
  });
}

// Esc: 이미지 크게 보기를 먼저 닫는다(왼쪽 서랍 35 다음, 상세 → 목록 30 앞)
registerEscape(32, () => {
  const ctx = current;
  if (!ctx || !ctx.view || !live(ctx)) return false;
  setView(ctx, null);
  return true;
});
