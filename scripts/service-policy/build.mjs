// 서비스 정책 문서(docs/service-policy.html · .md) 만들기. scripts/build-docs.mjs 가 부른다.
// 내용은 docs/service-policy.data.mjs 의 TOPICS(주제 → 규칙)에서만 온다. 규칙은 "~한다" 문장이고 확정 표시는 두지 않는다.
// 정하지 않은 것만 flag(check 확인 필요 · open 미정)로 표시하고, 맨 위에 수와 목록을 모은다.
// 근거는 '파일@찾을 글자(+n)'로 적고 만들 때 줄 번호로 푼다(디자인 시스템 문서와 같은 anchorLine).
// 모양은 디자인 시스템 문서와 같다: 앱 토큰(web/src/styles/tokens.css) + scripts/design-system/page.css + 여기 page.css.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { anchorLine } from '../design-system/build.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const R = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const HERE = (f) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** 규칙 문장(HTML)을 글로: 화면 문구는 “ ”, 코드는 ` ` */
const plain = (h) => h.replace(/<q class="ui">(.*?)<\/q>/g, '“$1”').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

export const FLAG = { check: '확인 필요', open: '미정' };

/** 근거 표시를 줄 번호로 푼 사본. 문서 · 검사는 모두 이것을 쓴다 */
export function resolveTopics(topics) {
  const who = '서비스 정책';
  return topics.map((t) => ({
    ...t,
    rules: t.rules.map((r) => ({
      ...r,
      src: r.src.map((s) => anchorLine(s, who)),
      why: r.why ? { ...r.why, src: anchorLine(r.why.src, who) } : undefined,
    })),
  }));
}

/** 규칙 하나가 쓰는 모든 근거(파일:줄). docSync 테스트가 확인한다 */
export function ruleSources(r) {
  return [...r.src, ...(r.why ? [r.why.src] : [])];
}

export function buildServicePolicyDoc(data) {
  const { META, CHANGES, NUMS, MORE_NUMS, MOVED } = data;
  const TOPICS = resolveTopics(data.TOPICS);
  const rules = TOPICS.flatMap((t) => t.rules.map((r) => ({ ...r, topic: t })));
  const flagged = rules.filter((r) => r.flag);
  const nFlag = (k) => flagged.filter((r) => r.flag.k === k).length;
  const byId = new Map(rules.map((r) => [r.id, r]));

  const ruleHtml = (r) => `<article class="pr${r.flag ? ` f-${r.flag.k}` : ''}" id="${esc(r.id)}">
<div class="pr-h"><h3>${esc(r.name)}</h3><div class="pr-tags">${r.val ? `<b class="val">${esc(r.val)}</b>` : ''}${r.flag ? `<span class="flag ${r.flag.k}">${FLAG[r.flag.k]}</span>` : ''}</div></div>
<div class="pr-b"><p class="pol">${r.text}</p>${r.note ? `<p class="pnote">${esc(r.note)}</p>` : ''}
${r.flag ? `<p class="ask"><b>정할 것</b><span>${esc(r.flag.ask)}</span></p>` : ''}${r.why ? `<p class="why"><b>까닭</b><span>${esc(r.why.t)}</span><code>${esc(r.why.src)}</code></p>` : ''}
<div class="pr-f"><ul class="src" aria-label="근거">${r.src.map((s) => `<li><code>${esc(s)}</code></li>`).join('')}</ul><button class="cp" type="button">문장 복사</button></div></div>
</article>`;

  const numHtml = (list) => list.map(([v, d, id]) => `<a class="num" href="#${esc(id)}"><b>${esc(v)}</b><span>${esc(d)}</span></a>`).join('');
  const nav = TOPICS.map((t) => `<li><a href="#${esc(t.id)}">${esc(t.title)}<span class="n">${t.rules.length}${t.rules.some((r) => r.flag) ? '<i class="fd" title="정하지 않은 것이 있음"></i>' : ''}</span></a></li>`).join('');
  const sum = (k) => `<div class="${nFlag(k) ? '' : 'zero'}"><b>${nFlag(k)}</b><span>${FLAG[k]}</span></div>`;

  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>spaceLog 서비스 정책</title>
<link rel="stylesheet" href="../node_modules/pretendard/dist/web/variable/pretendardvariable.css">
<link rel="stylesheet" href="../node_modules/@fontsource/black-han-sans/index.css">
<link rel="stylesheet" href="../node_modules/@fontsource/ibm-plex-mono/400.css">
<style>${R('web/src/styles/tokens.css')}
${R('scripts/design-system/page.css')}
${HERE('page.css')}</style></head>
<body>
<header class="top"><div class="in"><h1>spaceLog 서비스 정책</h1>
<p>서비스 담당자를 위한 정책 모음입니다. 실제 앱 기준이고, 여기 적힌 것은 지금 앱이 그대로 동작하는 규칙입니다. 정하지 않은 것만 따로 표시합니다.</p>
<div class="sum">${sum('check')}${sum('open')}</div>
${flagged.length ? `<ul class="pend-top">${flagged.map((r) => `<li><a href="#${esc(r.id)}">${FLAG[r.flag.k]} · ${esc(r.name)}</a></li>`).join('')}</ul>` : ''}
<p class="legend"><span class="flag check">확인 필요</span>앱에서 돌아가지만 정했다는 기록이 없거나 문서와 코드가 다른 것 &nbsp; <span class="flag open">미정</span>저장소에 아직 정하지 않았다고 적힌 것</p>
<p class="base">기준 커밋 <code>${esc(META.commit)}</code> · 규칙 ${rules.length}개 · 근거는 규칙마다 파일:줄</p></div></header>
<div class="wrap"><nav class="toc" aria-label="목차"><label class="find"><span class="sr">규칙 찾기</span><input id="pFind" type="search" placeholder="찾기 (예: 500MB, 휴지통)"><small id="pFindN"></small></label><ul>
<li><span>정책</span><ul><li><a href="#nums">핵심 숫자</a></li>${nav}</ul></li>
<li><span>참고</span><ul><li><a href="#moved">옮긴 것</a></li><li><a href="#changes">바뀐 것</a></li></ul></li></ul></nav>
<main>
<section class="topic" id="nums"><header><h2>핵심 숫자</h2><p>누르면 그 규칙으로 갑니다.</p></header>
<div class="nums">${numHtml(NUMS)}</div>
<details class="more"><summary>숫자 더 보기 ${MORE_NUMS.length}개</summary><div class="nums">${numHtml(MORE_NUMS)}</div></details></section>
${TOPICS.map((t) => `<section class="topic" id="${esc(t.id)}"><header><span class="cnt">규칙 ${t.rules.length}개</span><h2>${esc(t.title)}</h2>${t.lead ? `<p>${t.lead}</p>` : ''}</header>
<div class="prs">${t.rules.map(ruleHtml).join('\n')}</div></section>`).join('\n')}
<section class="topic" id="moved"><header><h2>옮긴 것</h2><p>화면의 모양 · 움직임이라 이 문서에서 뺀 것입니다. 지금은 아래 문서에 있습니다.</p></header>
<ul class="moved">${MOVED.map(([n, href, label]) => `<li><span>${esc(n)}</span><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul></section>
<section class="topic" id="changes"><header><h2>바뀐 것</h2><p>오래된 것부터 적습니다.</p></header>
<ul class="chg">${CHANGES.map(([d, w]) => `<li><b>${esc(d)}</b> ${esc(w)}</li>`).join('')}</ul>
<p class="lead">이 파일과 service-policy.md 는 <code>docs/service-policy.data.mjs</code>에서 <code>npm run build:docs</code>로 만든다. 직접 고치지 않는다.</p></section>
</main></div>
<script>
${HERE('page.js')}
</script></body></html>
`;

  // Markdown
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const md = [];
  md.push('# spaceLog 서비스 정책', '', '> 이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.', '');
  md.push('서비스 담당자를 위한 정책 모음입니다. 실제 앱 기준이고, 여기 적힌 것은 지금 앱이 그대로 동작하는 규칙입니다. 정하지 않은 것만 따로 표시합니다.', '');
  md.push('- **확인 필요**: 앱에서 돌아가지만 정했다는 기록이 없거나 문서와 코드가 다른 것', '- **미정**: 저장소에 아직 정하지 않았다고 적힌 것', '');
  md.push(`기준 커밋 \`${META.commit}\` · 규칙 ${rules.length}개 · 확인 필요 ${nFlag('check')} · 미정 ${nFlag('open')}`, '');
  if (flagged.length) {
    md.push('## 정하지 않은 것', '', '| 표시 | 규칙 | 정할 것 |', '|---|---|---|');
    for (const r of flagged) md.push(`| ${FLAG[r.flag.k]} | [${cell(r.name)}](#${r.id}) | ${cell(r.flag.ask)} |`);
    md.push('');
  }
  md.push('## 핵심 숫자', '', '| 숫자 | 뜻 |', '|---|---|', ...NUMS.map(([v, d, id]) => `| [**${v}**](#${id}) | ${cell(d)} |`), '');
  md.push(`<details><summary>숫자 더 보기 ${MORE_NUMS.length}개</summary>`, '', '| 숫자 | 뜻 |', '|---|---|', ...MORE_NUMS.map(([v, d, id]) => `| [**${v}**](#${id}) | ${cell(d)} |`), '', '</details>', '');
  for (const t of TOPICS) {
    md.push(`## ${t.title}`, '');
    if (t.lead) md.push(plain(t.lead), '');
    for (const r of t.rules) {
      md.push(`<a id="${r.id}"></a>`, '', `### ${r.name}${r.val ? ` · ${r.val}` : ''}${r.flag ? ` [${FLAG[r.flag.k]}]` : ''}`, '', plain(r.text), '');
      if (r.note) md.push(`_${r.note}_`, '');
      if (r.flag) md.push(`> **정할 것** ${r.flag.ask}`, '');
      if (r.why) md.push(`까닭: ${r.why.t} \`${r.why.src}\``, '');
      md.push(`근거: ${r.src.map((s) => `\`${s}\``).join(' · ')}`, '');
    }
  }
  md.push('## 옮긴 것', '', '화면의 모양 · 움직임이라 이 문서에서 뺀 것입니다.', '', '| 내용 | 지금 있는 곳 |', '|---|---|', ...MOVED.map(([n, href, label]) => `| ${cell(n)} | [${cell(label)}](${href}) |`), '');
  md.push('## 바뀐 것', '', '| 날짜 | 내용 |', '|---|---|', ...CHANGES.map(([d, w]) => `| ${d} | ${cell(w)} |`), '');

  // 숫자 · 규칙 짝이 맞는지는 만들 때 바로 막는다(값이 규칙에 없으면 실패)
  for (const [v, , id] of [...NUMS, ...MORE_NUMS]) {
    const r = byId.get(id);
    if (!r) throw new Error(`서비스 정책: 핵심 숫자 ${v} 가 없는 규칙 ${id} 를 가리켜요`);
    const hay = `${r.val ?? ''} ${plain(r.text)}`;
    const miss = v.split(' · ').filter((p) => !hay.includes(p));
    if (miss.length) throw new Error(`서비스 정책: 핵심 숫자 ${v} 가 규칙 ${id} 의 값 · 문장에 없어요(${miss.join(', ')})`);
  }

  return { html, md: md.join('\n'), cards: rules.length, counts: { check: nFlag('check'), open: nFlag('open') } };
}
