// 문서 만들기: 데이터 파일 하나로 HTML · Markdown 두 파일을 함께 만든다.
//   npm run build:docs
//   - 서비스 정책:   docs/service-policy.data.mjs → docs/service-policy.html · .md (서비스 담당자용)
//   - 디자인 시스템: docs/design-system.data.mjs  → docs/design-system.html · .md  (화면을 만드는 사람용)
// 서비스 정책: HTML 의 앞(<head>, 스타일)과 뒤(<script>, 찾기 · 거르기 · 밝기 전환)는 docs/service-policy.html 의 것을 그대로 쓰고 그 사이만 만든다.
// 디자인 시스템: 부품 명세서 형식. 앱 CSS를 그대로 써서 미리보기를 그린다(scripts/design-system/).
// 두 문서가 데이터와 같은지는 web/src/test/docSync.test.js 가 본다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildDesignSystemDoc } from './design-system/build.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const docPath = (name) => path.join(ROOT, 'docs', name);
const TEMPLATE = docPath('service-policy.html');
const TOKENS = path.join(ROOT, 'web', 'src', 'styles', 'tokens.css');

const HEAD_END = '</style></head>';
const TAIL_START = '<script>(function () {';

/** 틀(정책 문서 HTML)에서 앞(스타일까지)과 뒤(스크립트부터)를 떼어 낸다. */
function shell() {
  const html = fs.readFileSync(TEMPLATE, 'utf8');
  const h = html.indexOf(HEAD_END);
  const t = html.indexOf(TAIL_START);
  if (h < 0 || t < 0 || t < h) throw new Error('docs/service-policy.html 의 앞뒤(스타일 · 스크립트)를 찾지 못했어요');
  return { head: html.slice(0, h + HEAD_END.length), tail: html.slice(t).trimEnd() + '\n' };
}

const ST = { ok: ['st-ok', '확정'], mid: ['st-mid', '조율 중'], open: ['st-open', '미정'] };
const strip = (h) => h.replace(/<q class="ui">(.*?)<\/q>/g, '“$1”').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const loadData = async (file) => import(`${pathToFileURL(docPath(file)).href}?t=${Date.now()}`);

/**
 * 질문 카드 문서 하나를 만든다. → { html, md, cards, counts }
 * o: { data, title, brand, kicker, lead, legend, numsTitle, placeholder, mdNote, extraHead?, cardHtml?(qa), cardMd?(qa), sections?: [{ id, title, html, md, count }] }
 */
function buildDoc(o) {
  const { META, NUMS, MORE_NUMS, TOPICS, CHANGES } = o.data;
  const { head: baseHead, tail } = shell();
  const head = baseHead.replace('<title>서비스 정책 한눈에</title>', `<title>${o.title}</title>`).replace(HEAD_END, o.extraHead ? `</style>${o.extraHead}</head>` : HEAD_END);

  const all = TOPICS.flatMap((t) => t.qas);
  const count = (st) => all.filter((q) => q.st === st).length;
  const undecided = [];
  const nums = (list) => list.map(([b, s]) => `<div class="num"><b>${b}</b><span>${s}</span></div>`).join('');
  const sections = o.sections ?? [];

  const topicHtml = TOPICS.map((t) => {
    const items = t.qas
      .map((qa, i) => {
        const id = `${t.id}-${i + 1}`;
        const [cls, label] = ST[qa.st];
        if (qa.st !== 'ok') undecided.push({ qa, id, topic: t.title });
        const note = qa.note ? `<p class="note-line">${escAttr(qa.note)}</p>` : '';
        const extra = o.cardHtml ? o.cardHtml(qa) : '';
        const src = qa.src.map((s) => `<li><code>${s}</code></li>`).join('');
        return `<li class="qa" id="${id}" data-st="${qa.st}">
  <div class="qa-q"><span class="st ${cls}">${label}</span><b>${qa.q}</b></div>
  <p class="qa-a">${qa.a}</p>${note}${extra}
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
    sections.map((s) => `<a href="#${s.id}">${s.title} <span class="dim">${s.count}</span></a>`).join('') +
    `<a href="#undecided">아직 정하지 않은 것 <span class="dim">${undecided.length}</span></a>` +
    `<a href="#changes">바뀐 것 <span class="dim">${CHANGES.length}</span></a>`;

  const BASIS = `기준: 저장소 <code>${META.commit}</code> · 만든 날 ${META.made} · 근거는 카드마다 '근거'를 펼치면 보입니다.`;

  const body = `
<body>
<aside class="side">
  <a class="brand" href="#top"><b>spaceLog</b> ${o.brand}</a>
  <div class="tools"><span class="tools-label">화면</span><div class="theme" role="group" aria-label="화면 밝기"><button type="button" data-theme-set="light">라이트</button><button type="button" data-theme-set="dark">다크</button></div></div>
  <label class="find"><span class="sr">찾기</span><input type="search" id="find" placeholder="${o.placeholder}"></label>
  <div class="filter" role="group" aria-label="상태로 거르기">
    <button type="button" aria-pressed="true" data-f="all">전체</button><button type="button" aria-pressed="false" data-f="ok">확정 ${count('ok')}</button><button type="button" aria-pressed="false" data-f="mid">조율 중 ${count('mid')}</button><button type="button" aria-pressed="false" data-f="open">미정 ${count('open')}</button>
  </div>
  <nav>${nav}</nav>
</aside>
<main id="top">
  <header class="hero">
    <p class="kicker">${o.kicker}</p>
    <h1>${o.title}</h1>
    <p class="lead">${o.lead}</p>
    <ul class="legend">
${o.legend.map(([st, t]) => `      <li><span class="st ${ST[st][0]}">${ST[st][1]}</span> ${t}</li>`).join('\n')}
    </ul>
    <p class="basis">${BASIS}</p>
  </header>
  <section class="numbers" aria-label="${o.numsTitle}"><h2>${o.numsTitle}</h2><div class="nums">${nums(NUMS)}</div><details class="more-nums"><summary>숫자 더 보기 ${MORE_NUMS.length}개</summary><div class="nums">${nums(MORE_NUMS)}</div></details><div></div></section>
  ${topicHtml}${sections.map((s) => `
  ${s.html}`).join('')}
  <section class="topic" id="undecided"><h2>아직 정하지 않은 것</h2><p class="dim">정해야 하거나 문서와 코드를 맞춰야 하는 항목입니다.</p>
  <div class="tbl"><table><thead><tr><th>상태</th><th>주제</th><th>질문</th></tr></thead><tbody>${undecidedRows}</tbody></table></div></section>
  <section class="topic" id="changes"><h2>바뀐 것</h2><p class="dim">이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.</p>
  <div class="tbl"><table><thead><tr><th>날짜</th><th>내용</th></tr></thead><tbody>${changeRows}</tbody></table></div></section>
</main>
`;
  const html = head + body + tail;

  // ---------- Markdown(같은 내용) ----------
  const md = [];
  md.push(`# ${o.title}`, '');
  md.push(`_${o.kicker}_`, '');
  md.push(strip(o.lead).replace(/<\/?b>/g, '**'), '');
  for (const [st, t] of o.legend) md.push(`- **${ST[st][1]}** ${t}`);
  md.push('', strip(BASIS).replace(/'근거'를 펼치면 보입니다/, "'근거' 줄에 있습니다"), '');
  md.push(`> ${o.mdNote}`, '');
  md.push(`## ${o.numsTitle}`, '', '| 숫자 | 뜻 |', '|---|---|');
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
      if (o.cardMd) {
        const extra = o.cardMd(qa);
        if (extra) md.push(extra, '');
      }
      md.push(`근거 ${qa.src.length}곳: ${qa.src.map((s) => '`' + s + '`').join(' · ')}`, '');
    });
  }
  for (const s of sections) md.push(s.md, '');
  md.push('## 아직 정하지 않은 것', '', '정해야 하거나 문서와 코드를 맞춰야 하는 항목입니다.', '', '| 상태 | 주제 | 질문 |', '|---|---|---|');
  for (const { qa, id, topic } of undecided) md.push(`| ${ST[qa.st][1]} | ${topic} | [${qa.q}](#${id}) |`);
  md.push('', '## 바뀐 것', '', '이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.', '', '| 날짜 | 내용 |', '|---|---|');
  for (const [d, w] of CHANGES) md.push(`| ${d} | ${w} |`);
  md.push('');

  return { html, md: md.join('\n'), cards: all.length, counts: { ok: count('ok'), mid: count('mid'), open: count('open') } };
}

/* ======================= 서비스 정책 ======================= */
export async function buildPolicy() {
  return buildDoc({
    data: await loadData('service-policy.data.mjs'),
    title: '서비스 정책 한눈에',
    brand: '서비스 정책',
    kicker: '서비스 담당자용 · 실제 앱 기준',
    lead: '지금 저장소의 코드와 문서에서 <b>정해진 것</b>과 <b>아직 정하지 않은 것</b>을 나눠 모았습니다. 이 서비스를 만들어 갈 사람이 규칙을 확인할 때 봅니다.',
    legend: [
      ['ok', '코드 · 문서에 정해져 있고 그대로 동작하는 것.'],
      ['mid', '문서와 코드가 다르게 적힌 것. 어느 쪽에 맞출지 정해야 합니다.'],
      ['open', '저장소에 아직 정하지 않았다고 적힌 것(DESIGN.md 14장, docs/launch-notes.md).'],
    ],
    numsTitle: '핵심 숫자',
    placeholder: '질문·답에서 찾기 (예: 500MB, 관제탑)',
    mdNote: '이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.',
  });
}

/* ======================= 디자인 시스템 ======================= */
// 질문 카드가 아니라 부품 명세서(항목) 형식이다. 만드는 법은 scripts/design-system/build.mjs 에 있다.
export async function buildDesignSystem() {
  return buildDesignSystemDoc(await loadData('design-system.data.mjs'));
}

/** 만들 문서들: [이름, 만드는 함수, html 경로, md 경로, 데이터 경로] */
export const DOCS = [
  ['서비스 정책', buildPolicy, docPath('service-policy.html'), docPath('service-policy.md'), docPath('service-policy.data.mjs')],
  ['디자인 시스템', buildDesignSystem, docPath('design-system.html'), docPath('design-system.md'), docPath('design-system.data.mjs')],
];

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, build, htmlPath, mdPath, dataPath] of DOCS) {
    if (!fs.existsSync(dataPath)) {
      console.log(`${name}: 데이터 파일이 없어 건너뛰어요(${path.relative(ROOT, dataPath)})`);
      continue;
    }
    const { html, md, cards, counts } = await build();
    fs.writeFileSync(htmlPath, html);
    fs.writeFileSync(mdPath, md);
    console.log(`${name}: ${path.relative(ROOT, htmlPath)} · .md 를 만들었어요(${name === '디자인 시스템' ? '항목' : '카드'} ${cards}개: 확정 ${counts.ok} · 조율 중 ${counts.mid} · 미정 ${counts.open})`);
  }
}
