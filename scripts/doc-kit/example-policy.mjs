// 문서 키트 최소 예: 글 문서(정책) 한 장. 다른 프로젝트에 키트를 복사한 뒤 이 파일을 본떠 쓴다.
// 저장소 맨 위에서 node scripts/doc-kit/example-policy.mjs → docs/example-policy.html
import fs from 'node:fs';
import { anchorLine, docHtml, esc, srcHtml } from './kit.mjs';

const root = process.cwd(); // 저장소 맨 위에서 실행한다
const src = (list) => srcHtml(list.map((s) => anchorLine(s, { root, who: '정책' })));

// 내용: 주제 → 카드 → 규칙
const topics = [
  { id: 'file', title: '파일', cards: [
    { id: 'file-limit', title: '크기 한도', rules: [
      // 근거는 그 프로젝트의 파일로 바꾼다(여기 적힌 server/upload.js 는 예시라 이 저장소에는 없다)
      { text: '파일 하나는 10MB까지입니다.', src: ['server/upload.js@MAX_FILE'] },
    ] },
  ] },
];

const main = `<header class="cover" id="top">
  <p class="cover-kind">우리 서비스 · 내부 참고</p>
  <h1>서비스 정책</h1>
  <p class="cover-lead">지금 앱 기준의 서비스 정책입니다.</p>
</header>${topics.map((t, ti) => `<section class="topic" id="${t.id}">
  <header class="topic-head plate">
    <div class="plate-id" aria-hidden="true">${String(ti + 1).padStart(2, '0')}</div>
    <div class="plate-main"><h2 data-anchor="${t.id}">${esc(t.title)}</h2></div>
  </header>
  ${t.cards.map((c, ci) => `<article class="card" id="${c.id}">
    <header class="card-head"><h3 data-anchor="${c.id}"><span class="cno">${ti + 1}-${ci + 1}</span>${esc(c.title)}</h3></header>
    <ol class="rules">${c.rules.map((r, ri) => `<li class="rule" data-st="ok"><span class="rno">${ri + 1}</span><p>${r.text}${src(r.src)}</p></li>`).join('')}</ol>
  </article>`).join('')}
</section>`).join('')}`;

const nav = `<nav id="nav"><div class="nav-group"><p class="nav-area">정책</p>${topics.map((t, ti) => `<a href="#${t.id}"><span class="nid">${String(ti + 1).padStart(2, '0')}</span><span class="nname">${esc(t.title)}</span></a>`).join('')}</div></nav>`;

fs.writeFileSync('docs/example-policy.html', docHtml({
  title: '우리 서비스 정책',
  themeKey: 'my-policy-theme',
  layer: 'policy',
  brand: '우리 서비스',
  brandSub: '서비스 정책',
  findHtml: '<div class="find find-row"><label class="find-q"><span class="sr">찾기</span><input type="search" id="find" placeholder="찾기"></label><span class="sel"><select id="st-filter" aria-label="상태로 거르기"><option value="all">전체</option></select></span></div><p class="find-count" id="find-count" hidden></p>',
  nav,
  main,
  fontHref: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css',
}));
console.log('만들었어요: docs/example-policy.html');
