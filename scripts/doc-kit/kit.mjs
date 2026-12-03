// 문서 키트: 서비스 정책 · 디자인 시스템 · 화면정의서가 같이 쓰는 문서 틀. 쓰는 법은 README.md.
// 모양은 docs/example 의 두 문서(서비스 정책 · 화면정의서)를 그대로 옮긴 것이다. CSS · 스크립트는 고치지 않는다.
//   kit.css · kit.js       모든 문서 공통(바탕 · 왼쪽 목차 · 상태 배지 · 화면 문구 · 근거 · 표 · 링크 복사 · 접기 · 좁은 화면 · 인쇄 · 라이트/다크)
//   policy.css · policy.js 글로 읽는 문서 층(주제 판 → 카드 → 번호 규칙, 찾기 · 상태 거르기)
//   screen.css · screen.js 그림이 있는 문서 층(기능 판 · 캡처 탭 · 블록 · 문서/구현 비교 · 정해야 할 것)
import fs from 'node:fs';
import path from 'node:path';

const KIT = (f) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 상태 표시: 확정은 표시하지 않는다. 같은 뜻은 모든 문서에서 같은 이름 · 색 */
export const FLAG = { check: '확인 필요', open: '미정' };
export const BADGE = { check: 'b-diff', open: 'b-open' };

/**
 * 근거 표시 풀기: '파일@찾을 글자'(+n 이면 그 줄부터 n줄 더)를 만들 때 '파일:줄(-줄)'로 바꾼다.
 * 같은 글자가 여러 번 나오면 '파일@앞 글자>>찾을 글자'로 앞 글자가 나온 뒤의 줄을 고른다.
 * 코드가 몇 줄 밀려도 글자로 다시 찾으므로 근거가 저절로 맞는다. 글자를 못 찾으면 만들기를 멈춘다.
 * root: 저장소 맨 위 폴더(파일 경로의 기준), who: 오류 메시지 앞에 붙일 문서 이름. '파일:줄' 로 적은 것은 그대로 둔다.
 */
export function anchorLine(spec, { root, who = '문서' }) {
  const m = /^([\w./-]+\.(?:css|js|mjs|ts|tsx|jsx|md|html|py|sql|json))@(.+?)(?:\+(\d+))?$/.exec(spec);
  if (!m) return spec;
  const lines = fs.readFileSync(path.join(root, m[1]), 'utf8').split('\n');
  // '앞 글자>>찾을 글자': 같은 줄이 여러 번 나오는 문서(화면마다 같은 표 줄 등)에서, 앞 글자가 나온 뒤 처음 나오는 줄
  let n = -1;
  for (const part of m[2].split('>>')) {
    const from = n + 1;
    const i = lines.slice(from).findIndex((l) => l.includes(part));
    n = i < 0 ? -1 : from + i;
    if (n < 0) break;
  }
  if (n < 0) throw new Error(`${who}: 근거 표시 ${spec} 의 글자를 ${m[1]} 에서 찾지 못했어요`);
  return m[3] ? `${m[1]}:${n + 1}-${n + 1 + +m[3]}` : `${m[1]}:${n + 1}`;
}

/** 근거 칩: 파일 이름:줄을 보이고, 마우스를 올리면 전체 경로. always 면 근거 스위치와 상관없이 보인다 */
export function srcHtml(list, always = false) {
  return `<span class="src${always ? ' always' : ''}" aria-label="근거">${list.map((s) => `<span title="${esc(s)}">${esc(s.replace(/^.*\//, ''))}</span>`).join('')}</span>`;
}

/**
 * 문서 한 장(HTML 전체).
 * o: { title, themeKey, layer: 'policy' | 'screen', brandSub, findHtml, nav, main, extraHead?, extraCss?, extraJs?, fontHref?, brand? }
 * 서비스 이름은 글자로 둔다(예시의 로고 그림은 예시 서비스의 것이라 쓰지 않는다).
 */
export function docHtml(o) {
  const font = o.fontHref ?? '../node_modules/pretendard/dist/web/variable/pretendardvariable.css';
  return `<!DOCTYPE html>
<html lang="ko" data-theme="light" data-theme-key="${o.themeKey}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>try{var t=localStorage.getItem('${o.themeKey}');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}</script>
<title>${esc(o.title)}</title>
<link rel="stylesheet" href="${font}">${o.extraHead ? `
${o.extraHead}` : ''}
<style>${KIT('kit.css')}
${KIT(`${o.layer}.css`)}
/* 서비스 이름 글자(예시의 로고 그림 자리) */
.brand-text{font-weight:800;font-size:22px;line-height:26px;color:var(--ink);letter-spacing:-.01em}${o.extraCss ? `\n${o.extraCss}` : ''}</style></head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<aside class="side" aria-label="목차">
  <a class="brand" href="#top"><span class="brand-mark"><span class="brand-logo brand-text">${esc(o.brand ?? 'spaceLog')}</span></span><span class="brand-sub">${esc(o.brandSub)}</span></a>
  <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav">목차 펼치기</button>
  <div class="tools" role="group" aria-label="보기 설정"><label class="switch"><input type="checkbox" id="show-src" role="switch"><span class="sw" aria-hidden="true"></span>근거</label><div class="theme" role="group" aria-label="화면 밝기"><button type="button" data-theme-set="light">라이트</button><button type="button" data-theme-set="dark">다크</button></div></div>
  ${o.findHtml}
  ${o.nav}
</aside>
<main id="main">
${o.main}
</main>
<script>${KIT('kit.js')}</script>
<script>${KIT(`${o.layer}.js`)}</script>${o.extraJs ? `\n<script>${o.extraJs}</script>` : ''}
</body></html>
`;
}
