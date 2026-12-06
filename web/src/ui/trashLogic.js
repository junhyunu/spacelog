// 휴지통의 순수 로직(문구 · 날짜). DOM을 만지지 않는다(테스트는 node 환경). 화면은 trash.js.
// 규칙: 지운 별은 30일 동안 휴지통에 있다가 저절로 영구 삭제된다(server/trash.js TRASH_DAYS).
// "되돌릴 수 없어요"는 영구 삭제 · 휴지통 비우기에만 쓴다. 휴지통으로 옮기는 것은 되돌릴 수 있다.

export const TRASH_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const num = (n) => (Number(n) || 0).toLocaleString('ko-KR');

/** 영구 삭제까지 남은 날(올림, 0 이상). purgeAt = 서버가 준 purge_at. */
export function daysLeft(purgeAt, now = Date.now()) {
  const t = Date.parse(purgeAt);
  if (Number.isNaN(t)) return TRASH_DAYS;
  return Math.max(0, Math.ceil((t - now) / DAY_MS));
}

/** 줄 아래 작은 글: "원래 '행성' · 12일 뒤 사라져요". 하루도 안 남았으면 "오늘 사라져요". */
export function trashSubLine(star, now = Date.now()) {
  const left = daysLeft(star?.purge_at, now);
  const when = left <= 0 ? '오늘 사라져요' : `${num(left)}일 뒤 사라져요`;
  return star?.deleted_from ? `원래 '${star.deleted_from}' · ${when}` : when;
}

/** 휴지통으로 옮긴 뒤의 토스트(옆에 [되돌리기]가 붙는다). */
export function trashedToast(n) {
  const c = Number(n) || 0;
  if (c <= 0) return '그 별은 이미 지워졌어요';
  return c === 1 ? '휴지통으로 옮겼어요' : `${num(c)}개를 휴지통으로 옮겼어요`;
}

/** 되살린 뒤의 토스트. res = { restored, unsorted }(서버 응답). */
export function restoredToast(res) {
  const n = Number(res?.restored) || 0;
  const lost = Number(res?.unsorted) || 0;
  if (n <= 0) return '그 별은 휴지통에 없어요';
  if (lost > 0) {
    if (n === 1) return "원래 행성이 없어서 '미분류'로 되살렸어요";
    return `${num(n)}개를 되살렸어요. 원래 행성이 없는 ${num(lost)}개는 '미분류'로 갔어요`;
  }
  return n === 1 ? '되살렸어요' : `${num(n)}개를 되살렸어요`;
}

/** 영구 삭제한 뒤의 토스트. all = 휴지통 비우기였는지. */
export function purgedToast(n, { all = false } = {}) {
  const c = Number(n) || 0;
  if (all) return '휴지통을 비웠어요';
  if (c <= 0) return '그 별은 이미 사라졌어요';
  return c === 1 ? '영구 삭제했어요' : `${num(c)}개를 영구 삭제했어요`;
}

// 보관함 복사본(파일 · 이미지 첨부) 수
const copiesOf = (stars) =>
  stars.reduce((sum, s) => sum + (Array.isArray(s?.attachments) ? s.attachments.filter((a) => a?.kind === 'file' || a?.kind === 'image').length : 0), 0);

/** 영구 삭제 확인 창(ask() 인자). stars = 지울 별들(휴지통 목록의 별, 첨부 목록이 있다). */
export function purgeCopy(stars) {
  const list = Array.isArray(stars) ? stars : [];
  const copies = copiesOf(list);
  const title = list.length === 1 ? `'${list[0]?.title || '제목 없음'}'을(를) 영구 삭제할까요?` : `${num(list.length)}개를 영구 삭제할까요?`;
  const files = copies ? `첨부 파일 ${num(copies)}개의 보관함 복사본도 함께 지워져요. ` : '';
  return { title, desc: `${files}되돌릴 수 없어요.`, confirmLabel: list.length === 1 ? '영구 삭제' : `${num(list.length)}개 영구 삭제`, confirmKind: 'pink' };
}

/** 휴지통 비우기 확인 창. n = 휴지통의 별 수. */
export function emptyCopy(n) {
  return { title: '휴지통을 비울까요?', desc: `별 ${num(n)}개가 영구 삭제돼요. 되돌릴 수 없어요.`, confirmLabel: '비우기', confirmKind: 'pink' };
}

/** 여러 개를 휴지통으로 옮길지 묻는 확인 창(홈 목록 · 행성 패널의 "여러 개 고르기"). 되돌릴 수 있어 노랑 확정이다. */
export function trashManyCopy(n) {
  return {
    title: `${num(n)}개를 휴지통으로 옮길까요?`,
    desc: `${TRASH_DAYS}일 동안 휴지통에서 되살릴 수 있어요.`,
    confirmLabel: `${num(n)}개 옮기기`,
    confirmKind: 'yellow',
  };
}

/** 홈 · 우주 행성 목록 맨 끝 휴지통 줄(아이콘 + "휴지통" + 개수)의 접근 이름. */
export function trashButtonLabel(n) {
  const c = Number(n) || 0;
  return c > 0 ? `휴지통, 별 ${num(c)}개` : '휴지통, 비어 있음';
}
