// 서비스 정책 문서(docs/service-policy.html · .md) 만들기. scripts/build-docs.mjs 가 부른다.
// 양식은 docs/example 의 서비스 정책 문서를 그대로 쓴다: 스타일 doc.css, 스크립트 doc-common.js · doc-policy.js(복사본).
// 내용은 docs/service-policy.data.mjs 에서만 온다: 주제(01 ~) → 카드(1-1 ~) → 번호 붙은 규칙.
// 확정 표시는 두지 않고, 정하지 않은 것만 확인 필요(b-diff) · 미정(b-open)으로 표시해 표지와 맨 아래 "아직 정하지 않은 것"에 모은다.
// 근거는 '파일@찾을 글자(+n)'로 적고 만들 때 줄 번호로 푼다(디자인 시스템 문서와 같은 anchorLine). 평소엔 숨기고 "근거" 스위치로 본다.
import fs from 'node:fs';
import { anchorLine } from '../design-system/build.mjs';

const HERE = (f) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** 규칙 문장(HTML)을 글로: 화면 문구는 “ ”, 코드는 ` ` */
const plain = (h) => h.replace(/<q class="ui">(.*?)<\/q>/g, '“$1”').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export const FLAG = { check: '확인 필요', open: '미정' };
const BADGE = { check: 'b-diff', open: 'b-open' };
// 양식의 스크립트가 거르는 값: 확인 필요 = mid, 미정 = open
const ST = { check: 'mid', open: 'open' };

/** 근거 표시를 줄 번호로 푼 사본. 문서 · 검사는 모두 이것을 쓴다 */
export function resolveTopics(topics) {
  const who = '서비스 정책';
  return topics.map((t) => ({
    ...t,
    cards: t.cards.map((c) => ({
      ...c,
      rules: c.rules.map((r) => ({
        ...r,
        src: r.src.map((s) => anchorLine(s, who)),
        why: r.why ? { ...r.why, src: anchorLine(r.why.src, who) } : undefined,
      })),
    })),
  }));
}

/** 규칙 하나가 쓰는 모든 근거(파일:줄). docSync 테스트가 확인한다 */
export function ruleSources(r) {
  return [...r.src, ...(r.why ? [r.why.src] : [])];
}

/** 모든 규칙(주제 · 카드 · 번호를 붙여서) */
export function allRules(topics) {
  return topics.flatMap((t, ti) => t.cards.flatMap((c, ci) => c.rules.map((r, ri) => ({ ...r, topic: t, card: c, no: `${ti + 1}-${ci + 1}`, rno: ri + 1 }))));
}

export function buildServicePolicyDoc(data) {
  const { META, CHANGES, NUMS, MORE_NUMS, MOVED } = data;
  const TOPICS = resolveTopics(data.TOPICS);
  const rules = allRules(TOPICS);
  const byId = new Map(rules.map((r) => [r.id, r]));
  const flagged = rules.filter((r) => r.flag);
  const nFlag = (k) => flagged.filter((r) => r.flag.k === k).length;
  const nums = [...NUMS, ...MORE_NUMS];
  const tno = (i) => String(i + 1).padStart(2, '0');

  // 근거: 양식과 같은 모양(파일 이름:줄, 마우스를 올리면 전체 경로)
  const srcHtml = (list, always = false) => `<span class="src${always ? ' always' : ''}" aria-label="근거">${list.map((s) => `<span title="${esc(s)}">${esc(s.replace(/^.*\//, ''))}</span>`).join('')}</span>`;
  const badges = (list) => ['check', 'open'].map((k) => { const n = list.filter((r) => r.flag?.k === k).length; return n ? `<span class="badge ${BADGE[k]}">${FLAG[k]} ${n}</span>` : ''; }).join('');

  const cardHtml = (t, ti, c, ci) => {
    const rs = rules.filter((r) => r.card === c);
    const folds = rs.flatMap((r) => [...(r.why ? [`<li>${esc(r.why.t)}${srcHtml([r.why.src])}</li>`] : []), ...(r.note ? [`<li>${esc(r.note)}${srcHtml(r.src)}</li>`] : [])]);
    const lis = rs.map((r) => `<li class="rule" id="${esc(r.id)}" data-st="${r.flag ? ST[r.flag.k] : 'ok'}"><span class="rno">${r.rno}</span><p>${r.flag ? `<span class="badge ${BADGE[r.flag.k]}">${FLAG[r.flag.k]}</span>` : ''}${r.text}${srcHtml(r.src)}</p></li>`).join('');
    return `<article class="card" id="${esc(c.id)}">
  <header class="card-head">
    <h3 data-anchor="${esc(c.id)}"><span class="cno">${ti + 1}-${ci + 1}</span>${esc(c.title)}</h3>
    <div class="card-counts"><span class="dim">규칙 ${rs.length}</span>${badges(rs)}</div>
  </header>
  <ol class="rules">${lis}</ol>
  ${folds.length ? `<div class="folds"><details class="fold"><summary><b>덧붙임</b> <span class="dim">배경 · 이유 · 세부</span><span class="fold-n">${folds.length}</span></summary><ul class="plain">${folds.join('')}</ul></details></div>` : ''}
</article>`;
  };

  const topicHtml = TOPICS.map((t, ti) => {
    const rs = rules.filter((r) => r.topic === t);
    return `<section class="topic" id="${esc(t.id)}">
  <header class="topic-head plate">
  <div class="plate-id" aria-hidden="true">${tno(ti)}</div>
  <div class="plate-main"><h2 data-anchor="${esc(t.id)}">${esc(t.title)}</h2>
    <p class="plate-cards">${t.cards.map((c, ci) => `<a href="#${esc(c.id)}"><span class="pl-no">${ti + 1}-${ci + 1}</span>${esc(c.title)}</a>`).join('')}</p><p class="plate-meta">카드 ${t.cards.length} · 규칙 ${rs.length}</p></div>
  <div class="card-counts">${badges(rs)}</div>
</header>
  ${t.cards.map((c, ci) => cardHtml(t, ti, c, ci)).join('')}
</section>`;
  }).join('');

  // 모아 보기: 카드가 없는 판(kind-sum-sec). 찾거나 거르는 동안만 숨는다(doc-policy.js)
  const sumSec = (id, title, meta, inner) => `<section class="topic kind-sum-sec" id="${id}">
  <header class="topic-head plate kind-sum">
  <div class="plate-id" aria-hidden="true">모음</div>
  <div class="plate-main"><h2 data-anchor="${id}">${title}</h2>
    <p class="plate-meta">${meta}</p></div>
  <div class="card-counts"></div>
</header>
  ${inner}
</section>`;
  const sums =
    sumSec('numbers', '한도 · 기간', `숫자 ${nums.length}`, `<div class="tbl"><table class="num-table"><thead><tr><th>값</th><th>무엇</th><th>근거</th></tr></thead><tbody>${nums.map(([v, d, id]) => `<tr><th scope="row">${esc(v)}</th><td>${esc(d)}</td><td>${srcHtml(byId.get(id).src, true)}</td></tr>`).join('')}</tbody></table></div>`) +
    sumSec('undecided', '아직 정하지 않은 것', '확인 필요이거나 미정인 항목만 모았습니다. 누르면 해당 항목으로 갑니다.', `<div class="tbl"><table><thead><tr><th>상태</th><th>어디</th><th>내용</th></tr></thead><tbody>${flagged.map((r) => `<tr data-st="${ST[r.flag.k]}"><td><span class="badge ${BADGE[r.flag.k]}">${FLAG[r.flag.k]}</span></td><td>${esc(r.topic.title)} › ${esc(r.card.title)}</td><td><a href="#${esc(r.id)}">${r.text.replace(/<[^>]+>/g, '')}</a></td></tr>`).join('')}</tbody></table></div>`) +
    sumSec('moved', '옮긴 것', '화면의 모양 · 움직임이라 이 문서에서 뺀 것입니다. 지금은 아래 문서에 있습니다.', `<div class="tbl"><table><thead><tr><th>내용</th><th>지금 있는 곳</th></tr></thead><tbody>${MOVED.map(([n, href, label]) => `<tr><td>${esc(n)}</td><td><a href="${esc(href)}">${esc(label)}</a></td></tr>`).join('')}</tbody></table></div>`) +
    sumSec('changes', '바뀐 것', '이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.', `<div class="tbl"><table><thead><tr><th>날짜</th><th>내용</th></tr></thead><tbody>${CHANGES.map(([d, w]) => `<tr><td>${esc(d)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div>`);

  const nav = `<nav id="nav"><div class="nav-group"><p class="nav-area">정책</p>${TOPICS.map((t, ti) => `<a href="#${esc(t.id)}"><span class="nid">${tno(ti)}</span><span class="nname">${esc(t.title)}</span><span class="ncount">${rules.filter((r) => r.topic === t).length}</span></a>${t.cards.map((c, ci) => `<a class="sub" href="#${esc(c.id)}"><span class="nid">${ti + 1}-${ci + 1}</span><span class="nname">${esc(c.title)}</span></a>`).join('')}`).join('')}</div><div class="nav-group"><p class="nav-area">모아 보기</p><a href="#numbers"><span class="nid">모음</span><span class="nname">한도 · 기간</span><span class="ncount">${nums.length}</span></a><a href="#undecided"><span class="nid">모음</span><span class="nname">아직 정하지 않은 것</span><span class="ndot">${flagged.length}</span></a><a href="#moved"><span class="nid">모음</span><span class="nname">옮긴 것</span><span class="ncount">${MOVED.length}</span></a><a href="#changes"><span class="nid">모음</span><span class="nname">바뀐 것</span><span class="ncount">${CHANGES.length}</span></a></div></nav>`;

  const html = `<!DOCTYPE html>
<html lang="ko" data-theme="light" data-theme-key="sp-theme"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>try{var t=localStorage.getItem('sp-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}</script>
<title>spaceLog 서비스 정책</title>
<link rel="stylesheet" href="../node_modules/pretendard/dist/web/variable/pretendardvariable.css">
<style>${HERE('doc.css')}
/* spaceLog: 양식의 로고 그림 대신 서비스 이름 글자 */
.brand-text{font-weight:800;font-size:22px;line-height:26px;color:var(--ink);letter-spacing:-.01em}</style></head>
<body>
<a class="skip" href="#main">본문으로 건너뛰기</a>
<aside class="side" aria-label="목차">
  <a class="brand" href="#top"><span class="brand-mark"><span class="brand-logo brand-text">spaceLog</span></span><span class="brand-sub">서비스 정책</span></a>
  <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav">목차 펼치기</button>
  <div class="tools" role="group" aria-label="보기 설정"><label class="switch"><input type="checkbox" id="show-src" role="switch"><span class="sw" aria-hidden="true"></span>근거</label><div class="theme" role="group" aria-label="화면 밝기"><button type="button" data-theme-set="light">라이트</button><button type="button" data-theme-set="dark">다크</button></div></div>
  <div class="find find-row"><label class="find-q"><span class="sr">찾기</span><input type="search" id="find" placeholder="찾기 (예: 휴지통)"></label><span class="sel"><select id="st-filter" aria-label="상태로 거르기" title="상태로 거르기"><option value="all">전체</option><option value="mid">확인 필요 ${nFlag('check')}</option><option value="open">미정 ${nFlag('open')}</option></select></span></div><p class="find-count" id="find-count" hidden></p>
  ${nav}
</aside>
<main id="main">
<header class="cover" id="top">
  <p class="cover-kind">spaceLog 서비스 담당자용</p>
  <h1>서비스 정책</h1>
  <p class="cover-lead">지금 앱에서 확인한 서비스 정책을 기능별로 모았습니다. 적힌 문장은 지금 앱이 그대로 동작하는 규칙이고, 아직 정하지 않은 것만 따로 표시했습니다. 모든 문장에 근거 파일이 있습니다.</p>
  <dl class="cover-stats">
    <div><dt>확인 필요</dt><dd class="c-diff">${nFlag('check')}</dd></div><div><dt>미정</dt><dd class="c-open">${nFlag('open')}</dd></div>
  </dl>
  <div class="how">
    <h2>읽는 법</h2>
    <ul>
      <li><span class="badge b-diff">확인 필요</span> 앱에서 돌아가지만 정했다는 기록이 없거나, 문서와 코드가 다르게 적힌 것.</li>
      <li><span class="badge b-open">미정</span> 저장소에 아직 정하지 않았다고 적힌 것.</li>
      <li><q class="ui">화면 문구</q> 실제 화면에 나오는 글자.</li>
      <li>왼쪽 위 <b>근거</b>를 켜면 문장마다 근거 파일과 줄 번호가 보입니다. 예: ${srcHtml([rules[0].src[0]], true)} 마우스를 올리면 전체 경로가 보입니다.</li>
    </ul>
  </div>
  <p class="cover-meta">기준: 저장소 <code>${esc(META.commit)}</code> · 처음 만든 날 ${esc(META.made)} · 이 파일은 <code>scripts/service-policy/build.mjs</code>가 <code>docs/service-policy.data.mjs</code>에서 만듭니다. 직접 고치지 마세요.</p>
</header>${topicHtml}${sums}
</main>
<script>${HERE('doc-common.js')}</script>
<script>${HERE('doc-policy.js')}</script>
</body></html>
`;

  // Markdown: 같은 구조를 글로
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const md = [];
  md.push('# spaceLog 서비스 정책', '', '> 이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.', '');
  md.push('지금 앱에서 확인한 서비스 정책을 기능별로 모았습니다. 적힌 문장은 지금 앱이 그대로 동작하는 규칙이고, 아직 정하지 않은 것만 따로 표시했습니다. 모든 문장에 근거 파일이 있습니다.', '');
  md.push(`확인 필요 ${nFlag('check')} · 미정 ${nFlag('open')} · 기준: 저장소 \`${META.commit}\``, '');
  md.push('- **[확인 필요]** 앱에서 돌아가지만 정했다는 기록이 없거나, 문서와 코드가 다르게 적힌 것.', '- **[미정]** 저장소에 아직 정하지 않았다고 적힌 것.', '- “화면 문구” 실제 화면에 나오는 글자.', '');
  TOPICS.forEach((t, ti) => {
    md.push(`## ${tno(ti)} ${t.title}`, '');
    t.cards.forEach((c, ci) => {
      md.push(`<a id="${c.id}"></a>`, '', `### ${ti + 1}-${ci + 1} ${c.title}`, '');
      for (const r of rules.filter((x) => x.card === c)) md.push(`${r.rno}. ${r.flag ? `**[${FLAG[r.flag.k]}]** ` : ''}${plain(r.text)} <a id="${r.id}"></a>  `, `   근거: ${r.src.map((s) => `\`${s}\``).join(' · ')}`);
      md.push('');
      const folds = rules.filter((x) => x.card === c).flatMap((r) => [...(r.why ? [`- ${r.why.t} \`${r.why.src}\``] : []), ...(r.note ? [`- ${r.note}`] : [])]);
      if (folds.length) md.push('**덧붙임** (배경 · 이유 · 세부)', '', ...folds, '');
    });
  });
  md.push('## 한도 · 기간', '', '| 값 | 무엇 | 근거 |', '|---|---|---|', ...nums.map(([v, d, id]) => `| **${v}** | ${cell(d)} | ${byId.get(id).src.map((s) => `\`${s}\``).join(' · ')} |`), '');
  md.push('## 아직 정하지 않은 것', '', '| 상태 | 어디 | 내용 |', '|---|---|---|', ...flagged.map((r) => `| ${FLAG[r.flag.k]} | ${cell(r.topic.title)} › ${cell(r.card.title)} | [${cell(plain(r.text))}](#${r.id}) |`), '');
  md.push('## 옮긴 것', '', '화면의 모양 · 움직임이라 이 문서에서 뺀 것입니다.', '', '| 내용 | 지금 있는 곳 |', '|---|---|', ...MOVED.map(([n, href, label]) => `| ${cell(n)} | [${cell(label)}](${href}) |`), '');
  md.push('## 바뀐 것', '', '| 날짜 | 내용 |', '|---|---|', ...CHANGES.map(([d, w]) => `| ${d} | ${cell(w)} |`), '');

  // 숫자 · 규칙 짝이 맞는지는 만들 때 바로 막는다(값이 규칙 문장에 없으면 실패)
  for (const [v, , id] of nums) {
    const r = byId.get(id);
    if (!r) throw new Error(`서비스 정책: 숫자 ${v} 가 없는 규칙 ${id} 를 가리켜요`);
    const miss = v.split(' · ').filter((p) => !plain(r.text).includes(p));
    if (miss.length) throw new Error(`서비스 정책: 숫자 ${v} 가 규칙 ${id} 의 문장에 없어요(${miss.join(', ')})`);
  }

  return { html, md: md.join('\n'), cards: rules.length, counts: { check: nFlag('check'), open: nFlag('open') } };
}
