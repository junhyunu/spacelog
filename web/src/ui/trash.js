// 휴지통 창(#trashWin). 행성 목록 위 도구 줄의 휴지통 버튼(홈 #hsTrash · 우주 #wTrash)이 같은 창을 연다. 버튼은 아이콘 + 개수(비면 흐린 아이콘만).
// 지운 별은 30일 동안 여기 있다가 저절로 영구 삭제된다(server/trash.js). 휴지통의 별은 다른 목록 · 우주 · 블랙홀 · 관제탑에 없다.
//   줄: 제목 + "원래 '행성' · N일 뒤 사라져요" + [되살리기]. 줄을 누르면 그 자리에서 읽기 전용으로 펼친다(메모 · 첨부 이름 + "영구 삭제").
//   "여러 개 고르기"(2개 이상일 때): 체크칸 → 아래 바 [되살리기] [영구 삭제]. 맨 아래 "휴지통 비우기".
//   영구 삭제 · 비우기만 확인 창을 띄운다("되돌릴 수 없어요"). 되살리기는 바로 한다.
// 다른 화면이 쓰는 것: trashedWithUndo(ids, n) — 별을 휴지통으로 옮긴 뒤 "휴지통으로 옮겼어요 [되돌리기]" 토스트.
import { api } from '../api.js';
import { store } from '../store.js';
import { setInputBlocked } from '../three/controls.js';
import { esc, ico, planetFace } from '../util.js';
import { ask } from './confirm.js';
import { registerEscape } from './escape.js';
import { trapTab, wireBackdrop } from './planetForm.js';
import { toast } from './toast.js';
import { emptyCopy, purgeCopy, purgedToast, restoredToast, trashButtonLabel, trashedToast, trashSubLine, TRASH_DAYS } from './trashLogic.js';

const $ = (id) => document.getElementById(id);
const S = { open: false, loading: false, failed: false, stars: [], peek: null, picking: false, sel: new Set(), busy: false };
let prevFocus = null;
let ready = false;

const same = (a, b) => String(a) === String(b);
const planetOf = (star) => (store.state.planets ?? []).find((p) => same(p.id, star.planet_id));
const num = (n) => (Number(n) || 0).toLocaleString('ko-KR');

/* ---------- 홈 · 우주 도구 줄의 휴지통 버튼 ---------- */
function paintButtons() {
  const n = Number(store.state.summary?.trash) || 0;
  for (const id of ['hsTrash', 'wTrash']) {
    const btn = $(id);
    if (!btn) continue;
    btn.classList.toggle('zero', n === 0);
    btn.querySelector('.n').textContent = num(n);
    btn.setAttribute('aria-label', trashButtonLabel(n));
  }
}

/* ---------- 그리기 ---------- */
function attachmentsLine(star) {
  const atts = Array.isArray(star.attachments) ? star.attachments : [];
  if (!atts.length) return '';
  const names = atts.map((a) => (a.kind === 'link' ? a.link_title || a.url : a.file_name) || '').filter(Boolean);
  return `<p class="tb-atts">${ico('paperclip', 14)}<span>${esc(names.join(' · '))}</span></p>`;
}

function rowHtml(star) {
  const id = esc(star.id);
  const title = star.title || '제목 없음';
  const sub = esc(trashSubLine(star));
  const dot = `<span class="dot" style="background:${planetFace(planetOf(star))}" aria-hidden="true"></span>`;
  if (S.picking) {
    const on = S.sel.has(String(star.id));
    return (
      `<li class="tb-row pick${on ? ' on' : ''}" data-id="${id}">` +
      `<button type="button" class="tb-main" data-tb="pick" role="checkbox" aria-checked="${on}">` +
      `<span class="cb" aria-hidden="true"></span><span class="tx"><span class="tt">${esc(title)}</span><small>${sub}</small></span></button></li>`
    );
  }
  const open = same(S.peek, star.id);
  const body = String(star.body ?? '').trim();
  return (
    `<li class="tb-row${open ? ' open' : ''}" data-id="${id}">` +
    `<div class="tb-line"><button type="button" class="tb-main" data-tb="peek" aria-expanded="${open}">${dot}` +
    `<span class="tx"><span class="tt">${esc(title)}</span><small>${sub}</small></span></button>` +
    `<button type="button" class="btn ghost sm" data-tb="restore">되살리기</button></div>` +
    (open
      ? '<div class="tb-peek">' +
        (body ? `<p class="tb-body">${esc(body)}</p>` : '<p class="tb-body none">메모가 없어요</p>') +
        attachmentsLine(star) +
        '<button type="button" class="linkdel" data-tb="purge">영구 삭제</button></div>'
      : '') +
    '</li>'
  );
}

function paint() {
  const card = $('tbCard');
  const n = S.stars.length;
  let main;
  if (S.loading && !n) main = '<p class="tb-empty">불러오는 중…</p>';
  else if (S.failed) main = '<p class="tb-empty">휴지통을 열지 못했어요. 다시 열어 주세요</p>';
  else if (!n) main = `<p class="tb-empty">${ico('trash-2', 28)}<span>휴지통이 비어 있어요</span></p>`;
  else {
    const picked = S.sel.size;
    main =
      `<div class="tb-tools"><span>별 ${num(n)}개</span>` +
      (n >= 2 ? `<button type="button" class="pickbtn" data-tb="picking" aria-pressed="${S.picking}">${S.picking ? '취소' : '여러 개 고르기'}</button>` : '') +
      '</div>' +
      `<ul class="tb-list">${S.stars.map(rowHtml).join('')}</ul>` +
      (S.picking
        ? `<div class="tb-bar"><span>${num(picked)}개 골랐어요</span><span class="acts">` +
          `<button type="button" class="btn yellow sm" data-tb="restore-picked"${picked ? '' : ' disabled'}>되살리기</button>` +
          `<button type="button" class="btn sm tb-del" data-tb="purge-picked"${picked ? '' : ' disabled'}>영구 삭제</button></span></div>`
        : '<button type="button" class="linkdel tb-emptyall" data-tb="empty">휴지통 비우기</button>');
  }
  card.innerHTML =
    `<header><h3 id="tbTitle">휴지통</h3><button type="button" class="btn x ghost" data-tb="close" aria-label="닫기">${ico('x')}</button></header>` +
    `<p class="tb-help">지운 별은 ${TRASH_DAYS}일 동안 여기 있다가 저절로 사라져요.</p>` +
    main;
}

// 다시 그린 뒤 같은 버튼에 초점을 둔다(없으면 창 머리의 닫기)
function repaint(focusSel) {
  paint();
  const el = focusSel ? $('tbCard').querySelector(focusSel) : null;
  (el ?? $('tbCard').querySelector('[data-tb="close"]'))?.focus({ preventScroll: true });
}

// 목록만 새로 받아 다시 그릴 때: 초점이 창 안에 있었으면 같은 줄의 같은 버튼으로 돌려놓는다
function paintKeepFocus() {
  const active = document.activeElement;
  const card = $('tbCard');
  if (!card.contains(active)) {
    paint();
    return;
  }
  const act = active.dataset?.tb;
  const rowId = active.closest('.tb-row')?.dataset.id;
  paint();
  const sel = act ? (rowId ? `.tb-row[data-id="${CSS.escape(rowId)}"] [data-tb="${act}"]` : `[data-tb="${act}"]`) : null;
  const target = (sel ? card.querySelector(sel) : null) ?? card.querySelector('[data-tb="close"]');
  target?.focus({ preventScroll: true });
}

async function load() {
  S.loading = true;
  S.failed = false;
  paint();
  try {
    const res = await api.trash();
    S.stars = Array.isArray(res?.stars) ? res.stars : [];
    const alive = new Set(S.stars.map((s) => String(s.id)));
    S.sel = new Set([...S.sel].filter((id) => alive.has(id)));
    if (S.peek && !alive.has(String(S.peek))) S.peek = null;
  } catch {
    S.failed = true;
  } finally {
    S.loading = false;
  }
  if (S.open) paintKeepFocus();
}

/* ---------- 하는 일 ---------- */
async function restore(ids) {
  if (S.busy || !ids.length) return;
  S.busy = true;
  try {
    const res = await api.restoreTrash(ids);
    toast(restoredToast(res));
  } catch (err) {
    if (err?.code !== 'offline') toast('되살리지 못했어요. 다시 눌러 주세요');
  } finally {
    S.busy = false;
  }
  S.picking = false;
  S.sel.clear();
  store.reload().catch(() => {});
  if (S.open) await load();
  if (S.open) repaint();
}

async function purge(ids) {
  if (S.busy || !ids.length) return;
  const set = new Set(ids.map(String));
  const ok = await ask(purgeCopy(S.stars.filter((s) => set.has(String(s.id)))));
  if (!ok) return;
  S.busy = true;
  try {
    const res = await api.purgeTrash(ids);
    toast(purgedToast(res?.purged));
  } catch (err) {
    if (err?.code !== 'offline') toast('지우지 못했어요. 다시 눌러 주세요');
  } finally {
    S.busy = false;
  }
  S.picking = false;
  S.sel.clear();
  store.reload().catch(() => {});
  if (S.open) await load();
  if (S.open) repaint();
}

async function emptyAll() {
  if (S.busy || !S.stars.length) return;
  const ok = await ask(emptyCopy(S.stars.length));
  if (!ok) return;
  S.busy = true;
  try {
    await api.emptyTrash();
    toast(purgedToast(0, { all: true }));
  } catch (err) {
    if (err?.code !== 'offline') toast('비우지 못했어요. 다시 눌러 주세요');
  } finally {
    S.busy = false;
  }
  store.reload().catch(() => {});
  if (S.open) await load();
  if (S.open) repaint();
}

function onClick(e) {
  const btn = e.target.closest('[data-tb]');
  if (!btn || !$('tbCard').contains(btn)) return;
  const id = btn.closest('.tb-row')?.dataset.id;
  switch (btn.dataset.tb) {
    case 'close':
      closeTrash();
      break;
    case 'peek':
      S.peek = same(S.peek, id) ? null : id;
      repaint(`.tb-row[data-id="${CSS.escape(id)}"] [data-tb="peek"]`);
      break;
    case 'restore':
      restore([id]);
      break;
    case 'purge':
      purge([id]);
      break;
    case 'picking':
      S.picking = !S.picking;
      S.sel.clear();
      S.peek = null;
      repaint('[data-tb="picking"]');
      break;
    case 'pick':
      if (S.sel.has(id)) S.sel.delete(id);
      else S.sel.add(id);
      repaint(`.tb-row[data-id="${CSS.escape(id)}"] [data-tb="pick"]`);
      break;
    case 'restore-picked':
      restore([...S.sel]);
      break;
    case 'purge-picked':
      purge([...S.sel]);
      break;
    case 'empty':
      emptyAll();
      break;
    default:
  }
}

/* ---------- 열고 닫기 ---------- */
export function isTrashOpen() {
  return S.open;
}

export function openTrash() {
  if (S.open) return;
  S.open = true;
  S.peek = null;
  S.picking = false;
  S.sel.clear();
  prevFocus = document.activeElement;
  $('trashWin').hidden = false;
  repaint();
  load();
}

export function closeTrash() {
  if (!S.open) return;
  S.open = false;
  $('trashWin').hidden = true;
  if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus) && !prevFocus.closest('[hidden]')) {
    prevFocus.focus({ preventScroll: true });
  }
  prevFocus = null;
}

/**
 * 별을 휴지통으로 옮긴 뒤 부른다: "휴지통으로 옮겼어요"(여러 개면 "N개를 …") + [되돌리기].
 * 되돌리기를 누르면 그 별들을 되살리고 목록을 다시 받는다. ids = 옮긴 별 id들, n = 서버가 옮긴 수(없으면 ids 수).
 */
export function trashedWithUndo(ids, n = ids?.length) {
  const list = [...new Set((ids ?? []).map(String))];
  const count = Number(n) || 0;
  if (!list.length || count <= 0) {
    toast(trashedToast(count));
    return;
  }
  toast(trashedToast(count), {
    action: {
      label: '되돌리기',
      onClick: async () => {
        try {
          const res = await api.restoreTrash(list);
          toast(restoredToast(res));
        } catch (err) {
          if (err?.code !== 'offline') toast('되돌리지 못했어요. 휴지통에서 되살려 주세요');
        }
        store.reload().catch(() => {});
        if (S.open) load();
      },
    },
  });
}

export function initTrash() {
  if (ready) return;
  ready = true;
  const box = $('trashWin');
  box.addEventListener('click', onClick);
  wireBackdrop(box, closeTrash);
  box.addEventListener('keydown', (e) => trapTab(box, e));
  for (const id of ['hsTrash', 'wTrash']) $(id)?.addEventListener('click', openTrash);
  store.on('data', () => {
    paintButtons();
    if (S.open && !S.busy) load(); // 다른 곳에서 지웠거나 되살렸으면 창도 맞춘다
  });
  paintButtons();
}

// Esc: 고르는 중이면 고르기부터 끝내고, 아니면 창을 닫는다(행성 꾸미기 창 · 계정 설정 창과 같은 층, escape.js)
registerEscape(72, () => {
  if (!S.open) return false;
  if (S.picking) {
    S.picking = false;
    S.sel.clear();
    repaint('[data-tb="picking"]');
    return true;
  }
  closeTrash();
  return true;
});

setInputBlocked(() => S.open);
