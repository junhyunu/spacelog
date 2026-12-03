// 디자인 시스템 문서의 HTML(문서 키트의 화면정의서 양식). scripts/build-docs.mjs 가 부른다.
// 항목 하나 = 기능 판 하나: 머리판(번호 · 이름 · 한 줄 규칙) → 개발 요약 → 미리보기 뷰어(탭) → 블록(토큰 · 종류 · 치수 · 상태 · 규칙 · 맞음/틀림 · 코드) → 정해야 할 것.
// 미리보기는 지금처럼 Shadow DOM에 앱 CSS를 그대로 걸어 그리고(ds.js), 상태 표의 값은 문서를 연 브라우저가 잰다.
// 문서 틀 · 색 · 스크립트는 문서 키트(scripts/doc-kit/)이고 고치지 않는다. 디자인 시스템에만 있는 것은 ds.css · ds.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appCss, itemSources, placeCss, resolveItems, stateCss, stripCols, stripRows } from './build.mjs';
import { FLAG, docHtml, esc, srcHtml } from '../doc-kit/kit.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const R = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const HERE = (f) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');

// 데이터의 상태(ok · mid · open) → 문서 키트의 표시(확인 필요 · 미정). 확정은 표시하지 않는다
const KIND = { mid: 'check', open: 'open' };
const isLive = (html) => /<(button|input|select|textarea)\b/.test(html);
const STATES = ['올림', '누름', '포커스'];

export function designSystemHtml(data, opt = {}) {
  const { META, CHANGES, GROUPS, NUMS, PLACE } = data;
  const ITEMS = resolveItems(data.ITEMS);
  const tokensCss = R('web/src/styles/tokens.css');
  const css = appCss();
  const SHADOW = css + '\n' + stateCss(css) + '\n' + placeCss(PLACE);

  // 토큰: tokens.css 를 그대로 읽는다. 문서 쪽 색은 var() 를 값으로 풀어 넣는다(앱 토큰은 문서에 걸지 않는다)
  const tokens = [];
  const root = tokensCss.slice(tokensCss.indexOf(':root{') + 6, tokensCss.lastIndexOf('}'));
  for (const line of root.split('\n')) {
    const comment = (/\/\*\s*(.*?)\s*\*\//.exec(line) || [])[1] ?? '';
    for (const m of line.replace(/\/\*.*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens.push({ name: m[1], value: m[2].trim(), comment });
  }
  const tokBy = new Map(tokens.map((t) => [t.name, t]));
  const val = (v, depth = 0) => (depth > 8 ? v : v.replace(/var\((--[\w-]+)\)/g, (a, n) => (tokBy.has(n) ? val(tokBy.get(n).value, depth + 1) : a)));
  const TOK = {};
  for (const t of tokens) if (/^#[0-9a-f]{6}$/i.test(t.value)) (TOK[t.value.toLowerCase()] ??= []).push(t.name);
  for (const [hex, label] of data.EXTRA_COLORS ?? []) (TOK[hex.toLowerCase()] ??= []).push(label);
  const TOKNAMES = tokens.map((t) => t.name);
  const MIXES = [...new Set(css.match(/color-mix\((?:[^()]|\([^()]*\))*\)/g) ?? [])];
  const isColor = (v) => /^(#|rgb|color-mix|var\(--)/.test(v);
  const chip = (name) => {
    const tk = tokBy.get(name);
    if (isColor(tk.value)) return `<span class="chip" style="background:${esc(val(tk.value))}"></span>`;
    if (name.startsWith('--f-')) return `<span class="chip val font" style="font-family:${esc(val(tk.value))}">가Aa</span>`;
    return `<span class="chip val">${esc(tk.value)}</span>`;
  };

  // 미리보기 칸: 바탕은 그 부품이 앱에서 놓이는 곳(값은 tokens.css 에서 푼다)
  const SURF = { panel: val('var(--panel)'), white: val('var(--white)'), space: val('var(--space)') };
  const pv = (html, surface = 'panel', extra = '') => `<div class="pv" style="background:${esc(SURF[surface] ?? SURF.panel)}" ${extra}><template><div class="dsx-stage">${html}</div></template></div>`;
  const tbl = (head, rows) => `<div class="tbl"><table>${head ? `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.join('')}</tbody></table></div>`;
  const src = (s) => srcHtml([s].flat().filter(Boolean));

  const counts = { ok: 0, mid: 0, open: 0 };
  const allIssues = [];
  const numOf = new Map();
  GROUPS.forEach((g, gi) => ITEMS.filter((i) => i.group === g.id).forEach((it, ni) => numOf.set(it.id, `${gi + 1}-${ni + 1}`)));

  function issuesOf(it) {
    const out = [];
    if (it.mid) out.push({ k: 'check', title: it.mid.what, mid: it.mid });
    for (const o of [it.open].flat().filter(Boolean)) out.push({ k: 'open', title: o.q, open: o });
    return out;
  }

  function itemHtml(it) {
    counts[it.st]++;
    const no = numOf.get(it.id);
    const issues = issuesOf(it);
    const tags = ['open', 'check'].map((k) => { const n = issues.filter((x) => x.k === k).length; return n ? `<span class="tag tag-${k}">${FLAG[k]} ${n}</span>` : ''; }).join('');
    const p = [];
    // 머리판
    p.push(`<header class="plate">
  <div class="plate-id">${no}</div>
  <div class="plate-main"><h2>${esc(it.title)}</h2>
    <p class="summary">${esc(it.rule)}${it.src?.length ? src(it.src) : ''}</p>
    <p class="meta">${it.sub ? `<span>${esc(it.sub)}</span>` : ''}${it.code ? `<span>${esc(it.code)}</span>` : ''}</p></div>
  <div class="plate-counts">${tags}</div>
</header>`);
    // 개발 요약: 규칙 · 토큰 · 상태 · 정해야 할 것 개수, 근거로 든 파일
    const files = [...new Set(itemSources(it).map((s) => s.replace(/:\d+(-\d+)?$/, '')).filter((f) => !/^DESIGN\.md$/.test(f)))];
    const sum = [
      ['규칙', it.rules?.length ?? 0],
      ['토큰', it.tokens?.length ?? 0],
      ['상태 · 견주어 보기', it.strips?.length ?? 0],
    ];
    p.push(`<div class="devsum">
<p class="devsum-h">개발 요약</p>
<dl>${sum.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}<div><dt>정해야 할 것</dt><dd>${issues.length ? `<a href="#${esc(it.id)}-decide">미정 ${issues.filter((x) => x.k === 'open').length} · 확인 필요 ${issues.filter((x) => x.k === 'check').length}</a>` : '0'}</dd></div></dl>
${files.length ? `<details class="devsum-code"><summary>근거로 든 코드 파일 ${files.length}개</summary>${srcHtml(files, true)}</details>` : ''}</div>`);
    // 미리보기 뷰어: 미리보기 · 움직임 · 캡처를 탭으로
    const shots = [];
    if (it.stage) {
      const s = it.stage;
      const label = s.replay ? '움직임 보기' : isLive(s.html) ? '직접 해 보기' : '미리보기';
      const hint = s.replay ? '다시 보기를 누르면 처음부터 다시 움직입니다' : isLive(s.html) ? '마우스를 올리고, 누르고, Tab으로 와 보세요' : '';
      shots.push({ tab: label, body: `<p class="stage-hint"><b>${label}</b>${hint ? ` ${hint}` : ''}${s.replay ? '<button type="button" class="replay">다시 보기</button>' : ''}</p>${pv(s.html, s.surface)}`, cap: s.caption });
    }
    for (const d of it.demos ?? []) shots.push({ tab: d.title, body: `<p class="stage-hint"><b>${esc(d.title)}</b>${d.replay ? '<button type="button" class="replay">다시 보기</button>' : ''}</p>${pv(d.html, d.surface)}`, cap: d.caption });
    for (const sh of it.shots ?? []) {
      if (!fs.existsSync(path.join(ROOT, 'docs/design', sh.file))) throw new Error(`디자인 시스템: ${it.id} 의 캡처 docs/design/${sh.file} 이 없어요`);
      shots.push({ tab: '캡처', body: `<img class="pc" src="design/${sh.file}" alt="${esc(sh.cap)}" loading="lazy">`, cap: `${sh.cap}`, file: `docs/design/${sh.file}` });
    }
    if (shots.length) {
      const key = (i) => `${it.id}-${String.fromCharCode(65 + i)}`;
      p.push(`<div class="viewer">
<div class="viewer-bar"><div class="shot-tabs" role="tablist" aria-label="그림 고르기">${shots.map((s, i) => `<button type="button" class="shot-tab" role="tab" aria-selected="${i === 0}" data-shot="${key(i)}"><b>${String.fromCharCode(65 + i)}</b> ${esc(s.tab)}</button>`).join('')}</div></div>
<div class="viewer-body">
<div class="stages">${shots.map((s, i) => `<figure class="stage" data-shot="${key(i)}"${i ? ' hidden' : ''}>${s.body}<figcaption>${String.fromCharCode(65 + i)} · ${esc(s.tab)}${s.file ? src(s.file) : ''}</figcaption></figure>`).join('')}</div>
<div class="legends"><h3>이 그림</h3>${shots.map((s, i) => `<ol class="legend" data-shot="${key(i)}"${i ? ' hidden' : ''}><li><span class="mk">${String.fromCharCode(65 + i)}</span><span class="lt">${esc(s.cap)}</span></li></ol>`).join('')}</div>
</div></div>`);
    }
    // 블록
    const b = [];
    if (it.tokens) {
      for (const t of it.tokens) if (!tokBy.has(t.name)) throw new Error(`디자인 시스템: ${it.id} 의 토큰 ${t.name} 이 tokens.css 에 없어요`);
      b.push(`<section class="blk"><h3>토큰</h3><div class="toks">${it.tokens.map((t) => `<div class="tok">${chip(t.name)}<div><code>${t.name}</code> <small>${esc(tokBy.get(t.name).value)}</small><p>${esc(t.use)}</p></div></div>`).join('')}</div></section>`);
    }
    if (it.variants) b.push(`<section class="blk${it.spec ? ' half' : ''}"><h3>종류</h3>${tbl(['클래스', '종류', '쓰는 곳'], it.variants.map(([k, u, w]) => `<tr><th scope="row"><code>${esc(k)}</code></th><td>${esc(u)}</td><td>${esc(w)}</td></tr>`))}</section>`);
    if (it.spec) b.push(`<section class="blk${it.variants ? ' half' : ''}"><h3>${esc(it.specTitle ?? '치수')}</h3>${tbl(null, it.spec.map(([a, v, c]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(v)}${src(c)}</td></tr>`))}</section>`);
    if (it.table) {
      const t = it.table;
      const head = t.head.filter((h, i) => i !== t.src);
      b.push(`<section class="blk"><h3>${esc(t.title)}</h3>${tbl(head, t.rows.map((r) => { const cells = r.filter((c, i) => i !== t.src); return `<tr>${cells.map((c, i) => `<td>${esc(c)}${i === cells.length - 1 && t.src !== undefined ? src(r[t.src]) : ''}</td>`).join('')}</tr>`; }))}</section>`);
    }
    if (it.strips) {
      const cmpAll = it.strips.every((s) => s.compare ?? !stripCols(s).some((c) => STATES.includes(c.k)));
      const tabs = it.strips.length > 1 ? `<div class="tabs" role="tablist">${it.strips.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-tab="${i}">${esc(s.name)}</button>`).join('')}</div>` : '';
      b.push(
        `<section class="blk"><h3>${esc(it.stripsTitle ?? (cmpAll ? '견주어 보기' : '상태'))}</h3><p class="dim">${cmpAll ? '서로 다른 부품을 나란히 놓고 같은 값을 잰 것입니다. 표의 값은 문서를 연 브라우저가 이 그림에서 바로 잰 값입니다.' : '앱 CSS의 :hover · :active · :focus-visible 규칙을 그대로 걸어 고정한 그림입니다. 표의 값은 이 그림에서 바로 잰 값이고, "같음"은 첫 칸과 같은 값입니다.'}</p>${tabs}` +
          it.strips
            .map((s, i) => {
              const cols = stripCols(s);
              const cmp = s.compare ?? !cols.some((c) => STATES.includes(c.k));
              return (
                `<div class="strip" data-strip="${i}"${cmp ? ' data-compare' : ''}>${s.note ? `<p class="dim">${esc(s.note)}</p>` : ''}` +
                `<div class="cells${s.layout === 'rows' ? ' rows' : ''}" style="--n:${cols.length}">${cols.map((c) => `<div class="cell"><span class="ck">${esc(c.k)}</span>${pv(c.html, s.surface, 'data-col')}</div>`).join('')}</div>` +
                `<div class="tbl"><table class="mt" data-rows="${esc(JSON.stringify(stripRows(s)))}"><thead><tr><th></th>${cols.map((c) => `<th>${esc(c.k)}</th>`).join('')}</tr></thead><tbody></tbody></table></div></div>`
              );
            })
            .join('') +
          '</section>',
      );
    }
    if (it.words) {
      const li = (q) => `<li><q class="ui">${esc(q.text)}</q>${q.note ? ` <small>${esc(q.note)}</small>` : ''}${src(q.src)}</li>`;
      b.push(`<section class="blk half words"><h3>쓰는 말</h3><ul>${it.words.use.map(li).join('')}</ul></section>`);
      if (it.words.avoid?.length) b.push(`<section class="blk half words"><h3>쓰지 않는 말</h3><ul>${it.words.avoid.map(li).join('')}</ul></section>`);
    }
    if (it.rules?.length) {
      b.push(`<section class="blk policy"><h3>규칙 <span class="dim">번호로 짚어 말할 수 있어요 (예: ${no} 규칙 1)</span></h3><ol class="rules-n">${it.rules
        .map((r, i) => `<li id="${esc(it.id)}-r${i + 1}"><span class="rno">${i + 1}</span><span class="rtx">${esc(r.t)}${r.why ? `<span class="why">까닭: ${esc(r.why)}</span>` : ''}${src(r.src)}</span></li>`)
        .join('')}</ol></section>`);
    }
    if (it.dodont) {
      const d = it.dodont;
      b.push(
        `<section class="blk"><h3>맞음 · 틀림</h3><p class="dim">규칙: ${esc(d.rule)}${src(d.src)}</p><div class="dd">` +
          `<figure class="do"><figcaption><span class="ds-tag ok">맞음</span>${esc(d.ok.cap)}</figcaption>${pv(d.ok.html, d.surface ?? 'panel')}</figure>` +
          `<figure class="dont"><figcaption><span class="ds-tag bad">틀림</span>${esc(d.bad.cap)}<small>규칙을 반대로 그린 그림입니다. 앱에는 없는 모양입니다.</small></figcaption>${pv(d.bad.html, d.surface ?? 'panel')}</figure></div></section>`,
      );
    }
    if (it.snippet) b.push(`<section class="blk"><h3>코드</h3><div class="ds-code"><button type="button" class="ds-copy">복사</button><pre><code>${esc(it.snippet)}</code></pre></div></section>`);
    if (b.length) p.push(`<div class="blocks">${b.join('\n')}</div>`);
    // 정해야 할 것: 확인 필요(문서대로 / 지금 코드) · 미정
    if (issues.length) {
      p.push(`<section class="decide" id="${esc(it.id)}-decide"><div class="decide-head"><h3>정해야 할 것 <span class="dim decide-count">${issues.length}</span></h3><button type="button" class="open-all" aria-expanded="false">모두 펼치기</button></div><ol class="issues">${issues
        .map((x, i) => {
          const keyName = `${it.id}|${x.title}`;
          allIssues.push({ ...x, it, no, id: `${it.id}-i${i + 1}`, key: keyName });
          const body = x.mid
            ? `<p>문서와 코드가 다릅니다. 어느 쪽으로 맞출지 정해야 합니다.</p><div class="vs"><div class="vs-doc"><h5>문서에 적힌 것</h5><p>${esc(x.mid.doc.cap)}</p>${x.mid.doc.html ? pv(x.mid.doc.html, x.mid.surface ?? 'panel') : `<p>${esc(x.mid.doc.text ?? '')}</p>`}</div><div class="vs-impl"><h5>구현 (코드)</h5><p>${esc(x.mid.code.cap)}</p>${x.mid.code.html ? pv(x.mid.code.html, x.mid.surface ?? 'panel') : `<p>${esc(x.mid.code.text ?? '')}</p>`}</div></div>${x.mid.note ? `<p>${esc(x.mid.note)}</p>` : ''}<p class="issue-src">근거</p><ul>${[x.mid.doc.src, x.mid.code.src].flat().map((s) => `<li><code>${esc(s)}</code></li>`).join('')}</ul>`
            : `<p>${esc(x.open.a)}</p><p class="issue-src">근거</p><ul>${x.open.src.map((s) => `<li><code>${esc(s)}</code></li>`).join('')}</ul>`;
          return `<li class="issue issue-${x.k}" id="${esc(it.id)}-i${i + 1}" data-key="${esc(keyName)}" data-tag="${x.k}"><label class="done-box"><input type="checkbox" data-key="${esc(keyName)}" aria-label="완료: ${esc(x.title)}"><span>완료</span></label><details><summary class="issue-head"><span class="tag tag-${x.k}">${FLAG[x.k]}</span><b>${esc(x.title)}</b></summary>${body}</details></li>`;
        })
        .join('')}</ol></section>`);
    }
    return `<article class="feature kind-feature item" id="${esc(it.id)}" data-st="${it.st}">\n${p.join('\n')}\n</article>`;
  }

  // 모아 보기(맨 아래): 기능 판과 같은 머리판에 "모음"
  const page = (id, title, summary, inner) => `<article class="feature kind-page" id="${id}">
<header class="plate"><div class="plate-id">모음</div><div class="plate-main"><h2>${title}</h2><p class="summary">${summary}</p></div><div class="plate-counts"></div></header>
<div class="blocks"><section class="blk">${inner}</section></div>
</article>`;

  const body = GROUPS.map((g, gi) => {
    const its = ITEMS.filter((i) => i.group === g.id);
    const head = `<article class="feature kind-page" id="g-${esc(g.id)}"><header class="plate"><div class="plate-id">${gi + 1}</div><div class="plate-main"><h2>${esc(g.title)}</h2>${g.lead ? `<p class="summary">${esc(g.lead)}</p>` : ''}<p class="meta"><span>항목 ${its.length}</span></p></div><div class="plate-counts"></div></header></article>`;
    return head + '\n' + its.map(itemHtml).join('\n');
  }).join('\n');

  const nOpen = allIssues.filter((x) => x.k === 'open').length;
  const nCheck = allIssues.filter((x) => x.k === 'check').length;
  const refs =
    page('nums', '핵심 값', '화면을 만들 때 가장 자주 찾는 값입니다.', `<div class="tbl"><table><thead><tr><th>값</th><th>쓰는 곳</th></tr></thead><tbody>${NUMS.map(([v, d]) => `<tr><th scope="row">${esc(v)}</th><td>${esc(d)}</td></tr>`).join('')}</tbody></table></div>`) +
    page('pending', '아직 정하지 않은 것', '확인 필요이거나 미정인 것만 모았습니다. 누르면 해당 항목으로 갑니다.', allIssues.length ? `<div class="tbl"><table><thead><tr><th>상태</th><th>어디</th><th>내용</th></tr></thead><tbody>${allIssues.map((x) => `<tr data-tag="${x.k}"><td><span class="tag tag-${x.k}">${FLAG[x.k]}</span></td><td>${x.no} ${esc(x.it.title)}</td><td><a href="#${esc(x.id)}">${esc(x.title)}</a></td></tr>`).join('')}</tbody></table></div>` : '<p>지금 정하지 않은 것은 없습니다.</p>') +
    page('tokens', '토큰 전체', '<code>web/src/styles/tokens.css</code>를 그대로 읽어 만든 표입니다. 값은 여기 있는 것만 씁니다. 새 값이 필요하면 토큰을 더하고 DESIGN.md 3장에 적습니다.', `<div class="tbl"><table class="mt"><thead><tr><th>토큰</th><th>값</th><th>설명(tokens.css 주석)</th></tr></thead><tbody>${tokens.map((t) => `<tr><th scope="row"><code>${t.name}</code></th><td>${isColor(t.value) ? `<span class="sw" style="background:${esc(val(t.value))}"></span>` : ''}${esc(t.value)}</td><td>${esc(t.comment)}</td></tr>`).join('')}</tbody></table></div>`) +
    page('changes', '바뀐 것', '이 문서가 바뀐 기록입니다. 오래된 것부터 적습니다.', `<div class="tbl"><table><thead><tr><th>날짜</th><th>내용</th></tr></thead><tbody>${CHANGES.map(([d, w]) => `<tr><td>${esc(d)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div>`);

  const nav = `<nav id="nav">${GROUPS.map((g, gi) => `<div class="nav-group"><p class="nav-area">${esc(g.title)}</p>${ITEMS.filter((i) => i.group === g.id)
    .map((it) => { const n = issuesOf(it).length; return `<a href="#${esc(it.id)}"><span class="nid">${numOf.get(it.id)}</span><span class="nname">${esc(it.title)}</span>${n ? `<span class="ndot" data-pid="${esc(it.id)}" title="남은 정해야 할 것">${n}</span>` : ''}</a>`; })
    .join('')}</div>`).join('')}<div class="nav-group"><p class="nav-area">모아 보기</p><a href="#nums"><span class="nid">모음</span><span class="nname">핵심 값</span></a><a href="#pending"><span class="nid">모음</span><span class="nname">아직 정하지 않은 것</span></a><a href="#tokens"><span class="nid">모음</span><span class="nname">토큰 전체</span></a><a href="#changes"><span class="nid">모음</span><span class="nname">바뀐 것</span></a></div></nav>`;

  const main = `<section class="cover" id="top">
  <p class="cover-kicker">spaceLog 웹 · 화면을 만드는 사람용</p>
  <h1>디자인 시스템</h1>
  <p class="cover-lead">부품마다 <b>어떻게 생겼고</b>, <b>어떤 값과 규칙을 쓰는지</b>, <b>무엇이 아직 정해지지 않았는지</b>를 모았습니다. 원본은 DESIGN.md이고, 앱과 다르면 앱이 맞습니다.</p>
  <dl class="cover-stats">
    <div><dt>항목</dt><dd>${ITEMS.length}</dd></div>
    <div><dt>미정 (남음)</dt><dd class="c-open" data-count="open">${nOpen}</dd></div>
    <div><dt>확인 필요 (남음)</dt><dd class="c-check" data-count="check">${nCheck}</dd></div>
    <div><dt>완료</dt><dd class="c-done" data-count="done">0</dd></div>
  </dl>
  <div class="cover-how">
    <h2>읽는 법</h2>
    <ul>
      <li><b>미리보기</b>: 앱 CSS 파일을 그대로 써서 그립니다. "직접 해 보기"는 마우스를 올리고, 누르고, Tab으로 와 볼 수 있습니다.</li>
      <li><b>상태 표</b>: 표의 값은 문서를 연 브라우저가 미리보기에서 바로 잰 값입니다.</li>
      <li><span class="tag tag-open">미정</span> 저장소에 아직 정하지 않았다고 적힌 것</li>
      <li><span class="tag tag-check">확인 필요</span> 문서와 코드가 다르게 적힌 것. 어느 쪽이 맞는지 정하지 않았습니다.</li>
      <li><span class="done-demo">완료</span> 정해야 할 것 카드의 체크. 이 브라우저에만 저장되고, 다시 누르면 되돌아갑니다.</li>
      <li>배지가 없는 내용은 DESIGN.md와 지금 앱 기준으로 정해진 것입니다.</li>
      <li><b>규칙 번호</b>: 규칙 줄마다 번호가 있어 '2-1 규칙 3'처럼 짚어 말할 수 있습니다. 번호 줄 주소(예: <code>#btn-r3</code>)로 바로 갈 수 있습니다.</li>
      <li><b>개발 요약</b>: 항목 맨 위에 규칙 · 토큰 · 상태 · 정해야 할 것 개수와 이 항목이 근거로 든 코드 파일을 모았습니다.</li>
      <li>왼쪽 위 <b>근거</b>를 켜면 문장마다 근거 파일과 줄 번호가 보입니다. 마우스를 올리면 전체 경로가 보입니다.</li>
    </ul>
  </div>
  <p class="cover-meta">기준: 저장소 <code>${esc(META.commit)}</code> · 원본 <code>DESIGN.md</code>, 앱 CSS <code>web/src/styles/</code> · 이 파일은 <code>scripts/design-system/</code>가 <code>docs/design-system.data.mjs</code>에서 만듭니다. 직접 고치지 마세요.</p>
</section>
${body}
${refs}`;

  const fontHref = (p) => `${opt.nodeModules ?? '../node_modules'}/${p}`;
  return {
    counts,
    html: docHtml({
      title: 'spaceLog 디자인 시스템',
      themeKey: 'ds-theme',
      layer: 'screen',
      brandSub: '디자인 시스템',
      fontHref: fontHref('pretendard/dist/web/variable/pretendardvariable.css'),
      extraHead: `<link rel="stylesheet" href="${fontHref('@fontsource/black-han-sans/index.css')}">\n<link rel="stylesheet" href="${fontHref('@fontsource/ibm-plex-mono/400.css')}">`,
      findHtml: '<label class="find"><span class="sr">항목 찾기</span><input type="search" id="find" placeholder="항목 찾기 (이름, 번호)"></label>',
      nav,
      main,
      extraCss: HERE('ds.css'),
      extraJs: `const CSS = ${JSON.stringify(SHADOW).replace(/<\/script/gi, '<\\/script')};\nconst TOK = ${JSON.stringify(TOK)};\nconst TOKNAMES = ${JSON.stringify(TOKNAMES)};\nconst MIXES = ${JSON.stringify(MIXES)};\n${HERE('ds.js')}`,
    }),
  };
}
