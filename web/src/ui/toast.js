// 노랑 카드. 2.2초(되돌리기가 붙으면 7초, 안내는 opts로 더 길게). 홈 · 우주 어디서나 화면 아래 가운데에 뜬다(app.css #toast). 잠든 별 화면도 같은 모양 · 같은 자리다(remind.css .rm-toast). 짧으면 한 줄, 길면 3줄까지 줄을 바꾼다(app.css #toast span). 끝난 일을 과거형으로 쓴다(DESIGN.md 13장).
let timer;
let wired = false;

// 좁은 화면의 서랍이 토스트 위에서 끝나도록 높이를 알린다(app.css). 너비가 바뀌면 줄 수가 달라지므로 다시 잰다.
function measure() {
  const el = document.getElementById('toast');
  if (!el || el.hidden) return;
  document.documentElement.style.setProperty('--toast-h', `${el.offsetHeight}px`);
}

/** 버튼이 붙은 토스트(되돌리기)는 누를 틈이 있게 더 오래 둔다. */
export const ACTION_TOAST_MS = 7000;

/**
 * opts.duration: 보여 주는 시간(ms, 기본 2200. action이 있으면 7000).
 * opts.notice: 우주에 들어온 직후의 안내(기간을 넓혔다 등). 다른 토스트 자리 대신 눈높이(화면 위쪽 1/3 가운데)에 조금 크게 뜬다(app.css #toast.notice).
 * opts.action: { label, onClick } 글 오른쪽의 글자 버튼(예: 휴지통으로 옮긴 뒤 "되돌리기"). 누르면 토스트를 닫고 onClick을 부른다.
 */
export function toast(message, { duration, notice = false, action = null } = {}) {
  duration ??= action ? ACTION_TOAST_MS : 2200;
  const el = document.getElementById('toast');
  if (!el) return;
  if (!wired) {
    wired = true;
    window.addEventListener('resize', measure);
  }
  const text = document.createElement('span');
  text.textContent = String(message ?? '');
  el.replaceChildren(text);
  if (action?.label) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tact';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      clearTimeout(timer);
      el.hidden = true;
      action.onClick?.();
    });
    el.append(btn);
  }
  el.classList.toggle('notice', Boolean(notice));
  el.hidden = false;
  measure();
  clearTimeout(timer);
  timer = setTimeout(() => {
    el.hidden = true;
  }, duration);
}
