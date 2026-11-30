// 서비스 정책 문서 만들기: docs/service-policy.data.mjs 하나로 docs/service-policy.html 과 .md 를 함께 만든다.
//   npm run build:policy
// HTML 의 앞(<head>, 스타일)과 뒤(<script>, 찾기 · 거르기 · 밝기 전환)는 지금 docs/service-policy.html 의 것을 그대로 쓴다.
// 이 스크립트는 그 사이(<body> 내용)만 다시 만든다. 두 파일이 데이터와 같은지는 web/src/test/docSync.test.js 가 본다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const HTML_PATH = path.join(ROOT, 'docs', 'service-policy.html');
const MD_PATH = path.join(ROOT, 'docs', 'service-policy.md');
const DATA_PATH = path.join(ROOT, 'docs', 'service-policy.data.mjs');

const HEAD_END = '</style></head>';
const TAIL_START = '<script>(function () {';

/** 지금 HTML 에서 앞(스타일까지)과 뒤(스크립트부터)를 떼어 낸다. */
function shell(html) {
  const h = html.indexOf(HEAD_END);
  const t = html.indexOf(TAIL_START);
  if (h < 0 || t < 0 || t < h) throw new Error('docs/service-policy.html 의 앞뒤(스타일 · 스크립트)를 찾지 못했어요');
  return { head: html.slice(0, h + HEAD_END.length), tail: html.slice(t).trimEnd() + '\n' };
}

const ST = { ok: ['st-ok', '확정'], mid: ['st-mid', '조율 중'], open: ['st-open', '미정'] };
const strip = (h) => h.replace(/<q class="ui">(.*?)<\/q>/g, '“$1”').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** 데이터로 두 문서의 글을 만든다. → { html, md } */
export async function buildPolicy() {
  const { META, NUMS, MORE_NUMS, TOPICS, CHANGES } = await import(`${pathToFileURL(DATA_PATH).href}?t=${Date.now()}`);
  const { head, tail } = shell(fs.readFileSync(HTML_PATH, 'utf8'));

  const all = TOPICS.flatMap((t) => t.qas);
  const count = (st) => all.filter((q) => q.st === st).length;
  const undecided = [];
  const nums = (list) => list.map(([b, s]) => `<div class="num"><b>${b}</b><span>${s}</span></div>`).join('');

  const topicHtml = TOPICS.map((t) => {
    const items = t.qas
      .map((qa, i) => {
        const id = `${t.id}-${i + 1}`;
        const [cls, label] = ST[qa.st];
        if (qa.st !== 'ok') undecided.push({ qa, id, topic: t.title });
        const note = qa.note ? `<p class="note-line">${escAttr(qa.note)}</p>` : '';
        const src = qa.src.map((s) => `<li><code>${s}</code></li>`).join('');
        return `<li class="qa" id="${id}" data-st="${qa.st}">
  <div class="qa-q"><span class="st ${cls}">${label}</span><b>${qa.q}</b></div>
  <p class="qa-a">${qa.a}</p>${note}
  <details class="qa-src"><summary>근거 ${qa.src.length}곳</summary><ul>${src}</ul></details>
</li>`;
      })
      .join('');
    return `<section class="topic" id="${t.id}"><h2>${t.title}</h2><ol class="qas">${items}</ol></section>`;
  }).join('');

  const undecidedRows = undecided
    .map(({ qa, id, topic }) => `<tr><td><span class="st ${ST[qa.st][0]}">${ST[qa.st][1]}</span></td><td>${topic}</td><td><a href="#${id}">${qa.q}</a></td></tr>`)
    .join('');
  const changeRows = CHANGES.map(([d, w]) => `<tr><td>${d}</td><td>${w}</td></tr>`).join('');

  const nav =
    TOPICS.map((t) => `<a href="#${t.id}">${t.title} <span class="dim">${t.qas.length}</span></a>`).join('') +
    `<a href="#undecided">아직 정하지 않은 것 <span class="dim">${undecided.length}</span></a>` +
    `<a href="#changes">바뀐 것 <span class="dim">${CHANGES.length}</span></a>`;

  const KICKER = '서비스 담당자용 · 실제 앱 기준';
  const LEAD = '지금 저장소의 코드와 문서에서 <b>정해진 것</b>과 <b>아직 정하지 않은 것</b>을 나눠 모았습니다. 이 서비스를 만들어 갈 사람이 규칙을 확인할 때 봅니다.';
  const LEGEND = [
    ['ok', '코드 · 문서에 정해져 있고 그대로 동작하는 것.'],
    ['mid', '문서와 코드가 다르게 적힌 것. 어느 쪽에 맞출지 정해야 합니다.'],
    ['open', '저장소에 아직 정하지 않았다고 적힌 것(DESIGN.md 14장, docs/launch-notes.md).'],
  ];
  const BASIS = `기준: 저장소 <code>${META.commit}</code> · 만든 날 ${META.made} · 근거는 카드마다 '근거'를 펼치면 보입니다.`;

  const body = `
<body>
<aside class="side">
  <a class="brand" href="#top"><b>spaceLog</b> 서비스 정책</a>
  <div class="tools"><span class="tools-label">화면</span><div class="theme" role="group" aria-label="화면 밝기"><button type="button" data-theme-set="light">라이트</button><button type="button" data-theme-set="dark">다크</button></div></div>
  <label class="find"><span class="sr">찾기</span><input type="search" id="find" placeholder="질문·답에서 찾기 (예: 500MB, 관제탑)"></label>
  <div class="filter" role="group" aria-label="상태로 거르기">
    <button type="button" aria-pressed="true" data-f="all">전체</button><button type="button" aria-pressed="false" data-f="ok">확정 ${count('ok')}</button><button type="button" aria-pressed="false" data-f="mid">조율 중 ${count('mid')}</button><button type="button" aria-pressed="false" data-f="open">미정 ${count('open')}</button>
  </div>
  <nav>${nav}</nav>
</aside>
<main id="top">
  <header class="hero">
    <p class="kicker">${KICKER}</p>
    <h1>서비스 정책 한눈에</h1>
    <p class="lead">${LEAD}</p>
    <ul class="legend">
${LEGEND.map(([st, t]) => `      <li><span class="st ${ST[st][0]}">${ST[st][1]}</span> ${t}</li>`).join('\n')}
    </ul>
    <p class="basis">${BASIS}</p>
  </header>
  <section class="numbers" aria-label="핵심 숫자"><h2>핵심 숫자</h2><div class="nums">${nums(NUMS)}</div><details class="more-nums"><summary>숫자 더 보기 ${MORE_NUMS.length}개</summary><div class="nums">${nums(MORE_NUMS)}</div></details><div></div></section>
  ${topicHtml}
  <section class="topic" id="undecided"><h2>아직 정하지 않은 것</h2><p class="dim">정해야 하거나 문서와 코드를 맞춰야 하는 항목입니다.</p>
  <div class="tbl"><table><thead><tr><th>상태</th><th>주제</th><th>질문</th></tr></thead><tbody>${undecidedRows}</tbody></table></div></section>
  <section class="topic" id="changes"><h2>바뀐 것</h2><p class="dim">이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.</p>
  <div class="tbl"><table><thead><tr><th>날짜</th><th>내용</th></tr></thead><tbody>${changeRows}</tbody></table></div></section>
</main>
`;
  const html = head + body + tail;

  // ---------- Markdown(같은 내용) ----------
  const md = [];
  md.push('# 서비스 정책 한눈에', '');
  md.push(`_${KICKER}_`, '');
  md.push(strip(LEAD).replace(/<\/?b>/g, '**'), '');
  for (const [st, t] of LEGEND) md.push(`- **${ST[st][1]}** ${t}`);
  md.push('', strip(BASIS).replace(/'근거'를 펼치면 보입니다/, "'근거' 줄에 있습니다"), '');
  md.push('> 이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:policy`로 만든다. 직접 고치지 않는다.', '');
  md.push('## 핵심 숫자', '', '| 숫자 | 뜻 |', '|---|---|');
  for (const [b, s] of NUMS) md.push(`| **${b}** | ${s} |`);
  md.push('', '<details><summary>숫자 더 보기 ' + MORE_NUMS.length + '개</summary>', '', '| 숫자 | 뜻 |', '|---|---|');
  for (const [b, s] of MORE_NUMS) md.push(`| **${b}** | ${s} |`);
  md.push('', '</details>', '');
  for (const t of TOPICS) {
    md.push(`## ${t.title}`, '');
    t.qas.forEach((qa, i) => {
      md.push(`<a id="${t.id}-${i + 1}"></a>`, '', `### ${t.id}-${i + 1}. [${ST[qa.st][1]}] ${qa.q}`, '');
      md.push(strip(qa.a), '');
      if (qa.note) md.push(`> ${qa.note}`, '');
      md.push(`근거 ${qa.src.length}곳: ${qa.src.map((s) => '`' + s + '`').join(' · ')}`, '');
    });
  }
  md.push('## 아직 정하지 않은 것', '', '정해야 하거나 문서와 코드를 맞춰야 하는 항목입니다.', '', '| 상태 | 주제 | 질문 |', '|---|---|---|');
  for (const { qa, id, topic } of undecided) md.push(`| ${ST[qa.st][1]} | ${topic} | [${qa.q}](#${id}) |`);
  md.push('', '## 바뀐 것', '', '이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.', '', '| 날짜 | 내용 |', '|---|---|');
  for (const [d, w] of CHANGES) md.push(`| ${d} | ${w} |`);
  md.push('');

  return { html, md: md.join('\n'), cards: all.length, counts: { ok: count('ok'), mid: count('mid'), open: count('open') } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { html, md, cards, counts } = await buildPolicy();
  fs.writeFileSync(HTML_PATH, html);
  fs.writeFileSync(MD_PATH, md);
  console.log(`docs/service-policy.html · .md 를 만들었어요: 카드 ${cards}장(확정 ${counts.ok} · 조율 중 ${counts.mid} · 미정 ${counts.open})`);
}
