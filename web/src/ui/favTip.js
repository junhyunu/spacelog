// 자주 찾음 안내 토스트(DESIGN.md 6장 W-02 · W-03). 우주에서 ☆를 켜면 "홈 목록에서 모아 볼 수 있다"를 알린다.
// ☆ 거르기 스위치는 홈 목록에만 있어서, 우주에서 ☆를 누른 사람은 쓸 곳을 모르기 쉽다.
// 홈의 "자주 찾음만" 스위치를 한 번 켜면(이미 안다) 또는 3번 보면 더는 띄우지 않는다. 기록은 이 브라우저에만 남긴다.
import { toast } from './toast.js';

export const FAV_TIP_KEY = 'spacelog.favTip'; // 본 횟수 '1' ~ '3', 스위치를 켰으면 'used'
export const FAV_TIP_MAX = 3;
export const FAV_TIP_TEXT = '홈 목록에서 ☆ 스위치를 켜면 자주 찾음만 모아 볼 수 있어요';

/** 저장한 값으로 지금 띄울지 정한다. 띄우면 다음에 저장할 값도 준다. */
export function favTipNext(raw) {
  if (raw === 'used') return { show: false, next: raw };
  const seen = Math.max(0, Number.parseInt(raw ?? '0', 10) || 0);
  if (seen >= FAV_TIP_MAX) return { show: false, next: raw };
  return { show: true, next: String(seen + 1) };
}

// 저장소를 못 쓰는 환경(사생활 보호 창 등)에서는 기억하지 못할 뿐 화면은 그대로 동작한다
function readKey() {
  try {
    return globalThis.localStorage?.getItem(FAV_TIP_KEY) ?? null;
  } catch {
    return null;
  }
}
function writeKey(value) {
  try {
    globalThis.localStorage?.setItem(FAV_TIP_KEY, value);
  } catch {
    /* 기억하지 못해도 된다 */
  }
}

/** 우주에서 ☆를 켜고 저장한 뒤 부른다. 아직 띄울 차례면 토스트를 띄운다. */
export function showFavTip() {
  const { show, next } = favTipNext(readKey());
  if (!show) return;
  writeKey(next);
  toast(FAV_TIP_TEXT);
}

/** 홈의 "자주 찾음만" 스위치를 켜면 부른다: 쓰는 법을 알았으니 다시 띄우지 않는다. */
export function markFavFilterUsed() {
  writeKey('used');
}
