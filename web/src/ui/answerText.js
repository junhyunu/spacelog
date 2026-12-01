// 관제탑 답 글을 그린다(말풍선 chatThread.js · 크게 보기 chatRead.js 공통).
// 덩어리(소제목 · 목록 · 문단)는 chatLogic.js의 answerBlocks가 나눈다. 글은 모두 textContent로 넣는다:
// 모델이 쓴 글을 HTML로 해석하지 않는다(마크다운도 그리지 않는다). 모양은 chat.css의 .fmt.
import { answerBlocks } from './chatLogic.js';

/** el 안을 text의 덩어리로 다시 그린다. 흘려 받는 동안에도 글이 늘 때마다 부른다. */
export function paintAnswer(el, text) {
  const nodes = [];
  for (const b of answerBlocks(text)) {
    if (b.type === 'h') {
      const h = document.createElement('p');
      h.className = 'ah';
      h.textContent = b.text;
      nodes.push(h);
    } else if (b.type === 'ul') {
      const ul = document.createElement('ul');
      for (const it of b.items) {
        const li = document.createElement('li');
        if (it.label) {
          const lb = document.createElement('b');
          lb.className = 'lb';
          lb.textContent = it.label;
          li.append(lb);
        }
        li.append(it.text);
        ul.append(li);
      }
      nodes.push(ul);
    } else {
      const p = document.createElement('p');
      p.textContent = b.text;
      nodes.push(p);
    }
  }
  el.replaceChildren(...nodes);
}
