// 화면정의서(docs/screen-definition.html · .md) 만들기. 문서 키트(scripts/doc-kit/)의 그림 문서 층을 그대로 쓴다.
// 내용은 docs/screen-definition.data.mjs 에서만 온다: 화면 하나 = 기능 판 하나(번호 · 한 줄 설명 · 개발 요약 · 캡처 뷰어 · 블록 · 정해야 할 것).
// 원본은 DESIGN.md 6장 "화면별 명세"와 docs/design/ 캡처다. 근거는 '파일@찾을 글자'로 적고 만들 때 줄 번호로 푼다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FLAG, anchorLine, docHtml, esc, srcHtml } from '../doc-kit/kit.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const who = '화면정의서';
const A = (s) => anchorLine(s, { root: ROOT, who });
const src = (list) => srcHtml([list].flat().filter(Boolean).map(A));
const plain = (h) => h.replace(/<q class="ui">(.*?)<\/q>/g, '“$1”').replace(/<code>(.*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '');

/** 화면 판 하나 */
function screenHtml(sc, ctx) {
  const issues = sc.issues ?? [];
  const nIss = (k) => issues.filter((x) => x.k === k).length;
  const p = [];
  p.push(`<header class="plate">
  <div class="plate-id">${esc(sc.id)}</div>
  <div class="plate-main"><h2>${esc(sc.title)}</h2>
    <p class="summary">${sc.summary}${src(sc.src)}</p>
    <p class="meta">${(sc.meta ?? []).map((m) => `<span>${m}</span>`).join('')}</p></div>
  <div class="plate-counts">${nIss('open') ? `<span class="tag tag-open">${FLAG.open} ${nIss('open')}</span>` : ''}${nIss('check') ? `<span class="tag tag-check">${FLAG.check} ${nIss('check')}</span>` : ''}</div>
</header>`);

  // 개발 요약: 정책 · 상태 · 화면 문구 · 정해야 할 것 개수, 관련 서비스 정책 · 디자인 시스템, 근거로 든 코드 파일
  const count = (kind) => (sc.blocks ?? []).filter((b) => b.kind === kind).reduce((a, b) => a + (b.items ?? b.rows ?? []).length, 0);
  const rel = (label, list, file) => (list?.length ? `<div class="devsum-pol"><dt>${label}</dt><dd>${list.map(([id, name]) => `<a href="${file}#${esc(id)}">${esc(name)}</a>`).join(' · ')}</dd></div>` : '');
  p.push(`<div class="devsum">
<p class="devsum-h">개발 요약</p>
<dl><div><dt>정책</dt><dd>${count('rules')}</dd></div><div><dt>상태</dt><dd>${count('states')}</dd></div><div><dt>화면 문구</dt><dd>${count('copy')}</dd></div><div><dt>정해야 할 것</dt><dd>${issues.length ? `<a href="#${esc(sc.id)}-decide">미정 ${nIss('open')} · 확인 필요 ${nIss('check')}</a>` : '0'}</dd></div>${rel('관련 정책', sc.policy, 'service-policy.html')}${rel('관련 부품', sc.parts, 'design-system.html')}</dl>
${sc.code?.length ? `<details class="devsum-code"><summary>근거로 든 코드 파일 ${sc.code.length}개</summary>${srcHtml(sc.code, true)}</details>` : ''}</div>`);

  // 캡처 뷰어: 탭(A · B …) · PC / 모바일 · 오른쪽 화면 요소
  if (sc.shots?.length) {
    const key = (s) => `${sc.id}-${s.key}`;
    p.push(`<div class="viewer">
<div class="viewer-bar"><div class="shot-tabs" role="tablist" aria-label="캡처 고르기">${sc.shots.map((s, i) => `<button type="button" class="shot-tab" role="tab" aria-selected="${i === 0}" data-shot="${key(s)}"><b>${s.key}</b> ${esc(s.title)}</button>`).join('')}</div>
<div class="device" role="group" aria-label="기기"><button type="button" aria-pressed="true" data-dev="pc">PC</button><button type="button" aria-pressed="false" data-dev="mo">모바일</button></div></div>
<div class="viewer-body">
<div class="stages">${sc.shots
      .map((s, i) => {
        // 캡처는 docs/screen-definition/<화면>-<탭>.png(PC 1280×860) · -m.png(좁은 화면 375×780, 2배). 노란 번호는 찍을 때 화면 요소 자리에 넣는다
        const pc = s.pc ? `screen-definition/${sc.id}-${s.key}.png` : null;
        const mo = s.mo ? `screen-definition/${sc.id}-${s.key}-m.png` : null;
        for (const f of [pc, mo].filter(Boolean)) if (!fs.existsSync(path.join(ROOT, 'docs', f))) throw new Error(`${who}: ${sc.id} 의 캡처 docs/${f} 이 없어요`);
        return `<figure class="stage${s.pc ? '' : ' only-mo'}" data-shot="${key(s)}"${i ? ' hidden' : ''}>${pc ? `<img class="pc" src="${pc}" alt="${esc(s.title)} PC 캡처" loading="lazy">` : '<p class="no-pc">PC 캡처 없음</p>'}${mo ? `<img class="mo" src="${mo}" alt="${esc(s.title)} 모바일 캡처" loading="lazy">` : '<p class="no-mo">모바일 캡처 없음</p>'}<figcaption>${s.key} · ${esc(s.title)}${src(s.src)}</figcaption></figure>`;
      })
      .join('')}</div>
<div class="legends"><h3>화면 요소</h3>${sc.shots.map((s, i) => `<ol class="legend" data-shot="${key(s)}"${i ? ' hidden' : ''}>${(s.legend ?? []).map((l, j) => `<li><span class="mk">${j + 1}</span><span class="lt">${l.t}${(l.refs ?? []).map((r) => ` <a class="fref" href="#${esc(r)}">${esc(r)}</a>`).join('')}${src(l.src)}</span></li>`).join('')}</ol>`).join('')}</div>
</div></div>`);
  }

  // 블록
  const b = (sc.blocks ?? []).map((bl) => {
    const half = bl.half ? ' half' : '';
    const h3 = (t, dim) => `<h3>${esc(t)}${dim ? ` <span class="dim">${esc(dim)}</span>` : ''}${bl.src ? src(bl.src) : ''}</h3>`;
    if (bl.kind === 'rules')
      return `<section class="blk policy">${h3('정책', `번호로 짚어 말할 수 있어요 (예: ${sc.id} 정책 2)`)}<ol class="rules-n">${bl.items.map((r, i) => `<li id="${esc(sc.id)}-r${i + 1}"><span class="rno">${i + 1}</span><span class="rtx">${r.t}${src(r.src)}</span></li>`).join('')}</ol></section>`;
    if (bl.kind === 'states' || bl.kind === 'table')
      return `<section class="blk${half}">${h3(bl.title ?? '상태')}<div class="tbl"><table><thead><tr>${bl.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${bl.rows.map((r) => `<tr><th scope="row">${r.c[0]}</th>${r.c.slice(1).map((c, i, arr) => `<td>${c}${i === arr.length - 1 ? src(r.src) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
    if (bl.kind === 'copy') return `<section class="blk half">${h3('화면 문구')}<p class="copy">${bl.items.map((t) => `<q class="ui">${esc(t)}</q>`).join('')}</p></section>`;
    if (bl.kind === 'list' || bl.kind === 'width')
      return `<section class="blk${half}">${h3(bl.title ?? '화면 폭')}<ul>${bl.items.map((x) => `<li>${x.t}${(x.refs ?? []).map((r) => ` <a class="fref" href="#${esc(r)}">${esc(r)}</a>`).join('')}${src(x.src)}</li>`).join('')}</ul></section>`;
    throw new Error(`${who}: ${sc.id} 의 모르는 블록 ${bl.kind}`);
  });
  if (b.length) p.push(`<div class="blocks">${b.join('\n')}</div>`);

  // 정해야 할 것
  if (issues.length) {
    p.push(`<section class="decide" id="${esc(sc.id)}-decide"><div class="decide-head"><h3>정해야 할 것 <span class="dim decide-count">${issues.length}</span></h3><button type="button" class="open-all" aria-expanded="false">모두 펼치기</button></div><ol class="issues">${issues
      .map((x, i) => {
        const k = `${sc.id}|${x.title}`;
        ctx.issues.push({ ...x, sc, id: `${sc.id}-i${i + 1}` });
        return `<li class="issue issue-${x.k}" id="${esc(sc.id)}-i${i + 1}" data-key="${esc(k)}" data-tag="${x.k}"><label class="done-box"><input type="checkbox" data-key="${esc(k)}" aria-label="완료: ${esc(x.title)}"><span>완료</span></label><details><summary class="issue-head"><span class="tag tag-${x.k}">${FLAG[x.k]}</span><b>${esc(x.title)}</b></summary><p>${x.t}</p>${x.vs ? `<div class="vs"><div class="vs-doc"><h5>문서에 적힌 것</h5><p>${x.vs.doc}</p></div><div class="vs-impl"><h5>구현 (코드)</h5><p>${x.vs.code}</p></div></div>` : ''}<p class="issue-src">근거</p><ul>${x.src.map((s) => `<li><code>${esc(A(s))}</code></li>`).join('')}</ul></details></li>`;
      })
      .join('')}</ol></section>`);
  }
  return `<article class="feature kind-feature" id="${esc(sc.id)}">\n${p.join('\n')}\n</article>`;
}

export function screenDefinitionDoc(data, opt = {}) {
  const { META, GROUPS, SCREENS, CHANGES } = data;
  const ctx = { issues: [] };
  const body = GROUPS.map((g) => SCREENS.filter((s) => s.group === g.id).map((s) => screenHtml(s, ctx)).join('\n')).join('\n');
  const nOpen = ctx.issues.filter((x) => x.k === 'open').length;
  const nCheck = ctx.issues.filter((x) => x.k === 'check').length;
  const nav = `<nav id="nav">${GROUPS.map((g) => `<div class="nav-group"><p class="nav-area">${esc(g.title)}</p>${SCREENS.filter((s) => s.group === g.id)
    .map((s) => `<a href="#${esc(s.id)}"><span class="nid">${esc(s.id)}</span><span class="nname">${esc(s.title)}</span>${s.issues?.length ? `<span class="ndot" data-pid="${esc(s.id)}" title="남은 정해야 할 것">${s.issues.length}</span>` : ''}</a>`)
    .join('')}</div>`).join('')}<div class="nav-group"><p class="nav-area">모아 보기</p><a href="#changes"><span class="nid">모음</span><span class="nname">바뀐 것</span></a></div></nav>`;
  const changes = `<article class="feature kind-page" id="changes">
<header class="plate"><div class="plate-id">모음</div><div class="plate-main"><h2>바뀐 것</h2><p class="summary">이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.</p></div><div class="plate-counts"></div></header>
<div class="blocks"><section class="blk"><div class="tbl"><table><thead><tr><th>날짜</th><th>내용</th></tr></thead><tbody>${CHANGES.map(([d, w]) => `<tr><td>${esc(d)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div></section></div>
</article>`;
  const main = `<section class="cover" id="top">
  <p class="cover-kicker">spaceLog 웹 · 개발 전달용</p>
  <h1>화면정의서</h1>
  <p class="cover-lead">화면마다 <b>무엇이 보이고</b>, <b>어떤 규칙으로 움직이고</b>, <b>무엇이 아직 정해지지 않았는지</b>를 한 장에 모았습니다.</p>
  <dl class="cover-stats">
    <div><dt>화면</dt><dd>${SCREENS.length}</dd></div>
    <div><dt>미정 (남음)</dt><dd class="c-open" data-count="open">${nOpen}</dd></div>
    <div><dt>확인 필요 (남음)</dt><dd class="c-check" data-count="check">${nCheck}</dd></div>
    <div><dt>완료</dt><dd class="c-done" data-count="done">0</dd></div>
  </dl>
  <div class="cover-how">
    <h2>읽는 법</h2>
    <ul>
      <li><span class="mk">1</span> 캡처의 노란 번호와 오른쪽 '화면 요소' 번호가 같습니다. 번호는 체험판 화면에서 그 요소의 실제 자리에 찍었습니다. 캡처에 번호가 없는 요소는 그 장면에 보이지 않거나(열렸을 때만 보이는 패널 등) 3D 화면 안에 있는 것입니다.</li>
      <li><span class="tag tag-open">미정</span> 저장소에 아직 정하지 않았다고 적힌 것</li>
      <li><span class="tag tag-check">확인 필요</span> 문서와 코드가 다르게 적힌 것. 어느 쪽이 맞는지 정하지 않았습니다.</li>
      <li><span class="done-demo">완료</span> 정해야 할 것 카드의 체크. 이 브라우저에만 저장되고, 다시 누르면 되돌아갑니다.</li>
      <li>배지가 없는 내용은 DESIGN.md와 지금 앱 기준으로 정해진 것입니다.</li>
      <li><b>정책 번호</b>: 정책 줄마다 번호가 있어 'W-01 정책 2'처럼 짚어 말할 수 있습니다. 번호 줄 주소(예: <code>#W-01-r2</code>)로 바로 갈 수 있습니다.</li>
      <li><b>개발 요약</b>: 화면 맨 위에 정책 · 상태 · 화면 문구 · 정해야 할 것 개수, 관련 서비스 정책 · 디자인 시스템 항목, 이 화면이 근거로 든 코드 파일을 모았습니다.</li>
      <li>왼쪽 위 <b>근거</b>를 켜면 문장마다 근거 파일과 줄 번호가 보입니다. 마우스를 올리면 전체 경로가 보입니다.</li>
    </ul>
  </div>
  <p class="cover-meta">기준: 저장소 <code>${esc(META.commit)}</code> · 원본 <code>DESIGN.md</code> 6장, 캡처 <code>docs/design/</code> · 이 파일은 <code>scripts/screen-definition/build.mjs</code>가 <code>docs/screen-definition.data.mjs</code>에서 만듭니다. 직접 고치지 마세요.</p>
</section>
${body}
${changes}`;

  const html = docHtml({
    title: 'spaceLog 화면정의서',
    themeKey: 'sd-theme',
    layer: 'screen',
    brandSub: '화면정의서',
    fontHref: opt.fontHref,
    findHtml: '<label class="find"><span class="sr">화면 찾기</span><input type="search" id="find" placeholder="화면 찾기 (이름, W-번호)"></label>',
    nav,
    main,
  });

  // Markdown
  const md = ['# spaceLog 화면정의서', '', '> 이 파일과 screen-definition.html 은 `docs/screen-definition.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.', ''];
  for (const s of SCREENS) {
    md.push(`## ${s.id} ${s.title}`, '', plain(s.summary), '');
    for (const sh of s.shots ?? []) md.push(`![${sh.title}](screen-definition/${s.id}-${sh.key}${sh.pc ? '' : '-m'}.png)`, '', ...(sh.legend ?? []).map((l, j) => `${j + 1}. ${plain(l.t)}`), '');
    for (const bl of s.blocks ?? []) {
      if (bl.kind === 'rules') md.push('### 정책', '', ...bl.items.map((r, i) => `${i + 1}. ${plain(r.t)}`), '');
      else if (bl.kind === 'states' || bl.kind === 'table') md.push(`### ${bl.title ?? '상태'}`, '', `| ${bl.head.join(' | ')} |`, `|${bl.head.map(() => '---').join('|')}|`, ...bl.rows.map((r) => `| ${r.c.map((c) => plain(c).replace(/\|/g, '\\|')).join(' | ')} |`), '');
      else if (bl.kind === 'copy') md.push('### 화면 문구', '', bl.items.map((t) => `“${t}”`).join(' · '), '');
      else md.push(`### ${bl.title ?? '화면 폭'}`, '', ...bl.items.map((x) => `- ${plain(x.t)}`), '');
    }
  }
  md.push('## 바뀐 것', '', '| 날짜 | 내용 |', '|---|---|', ...CHANGES.map(([d, w]) => `| ${d} | ${w} |`), '');

  return { html, md: md.join('\n'), cards: SCREENS.length, counts: { check: nCheck, open: nOpen } };
}

/** 화면정의서가 쓰는 모든 근거(파일:줄). docSync 테스트가 확인한다 */
export function screenSources(screens) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') { if (/^[\w./-]+\.(md|js|mjs|css|html)@/.test(v)) out.push(A(v)); }
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(screens);
  return out;
}
