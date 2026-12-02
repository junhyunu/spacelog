// 디자인 시스템 문서(docs/design-system.html · .md) 만들기. scripts/build-docs.mjs 가 부른다.
// 내용은 docs/design-system.data.mjs 의 ITEMS(항목 = 부품 명세서 한 장)에서만 온다.
// 미리보기는 앱 CSS(web/src/styles/*.css)를 main.js 와 같은 순서로 통째로 넣은 Shadow DOM에 그린다(옮겨 그리지 않는다).
// 상태 그림은 앱 CSS의 :hover · :active · :focus-visible · :focus-within 규칙을 .st-hover · .st-active · .st-focus · .st-fw 로
// 바꾼 사본을 더해 고정한 것이고, 상태 표의 값은 문서를 연 브라우저가 그 그림에서 바로 잰다(page.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const R = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const HERE = (f) => fs.readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');

/** web/src/main.js 가 CSS를 불러오는 순서. 미리보기도 같은 순서로 넣는다. */
export function appCssFiles() {
  const main = R('web/src/main.js');
  return [...main.matchAll(/import '\.\/styles\/([\w-]+\.css)'/g)].map((m) => `web/src/styles/${m[1]}`);
}

export function appCss() {
  return appCssFiles()
    .map((f) => R(f))
    .join('\n')
    .replace(/:root\{/g, ':root,:host{');
}

/** 상태 고정용 사본: 선택자의 :hover 등을 클래스로 바꾼다. 값은 손대지 않는다. 미디어 조건 (hover:hover)는 그대로 둔다 */
function stateCss(css) {
  return css
    .replace(/\(hover:hover\)/g, '(@@H)')
    .replace(/\(hover:none\)/g, '(@@N)')
    .replace(/:hover/g, '.st-hover')
    .replace(/:active/g, '.st-active')
    .replace(/:focus-visible/g, '.st-focus')
    .replace(/:focus-within/g, '.st-fw')
    .replace(/\(@@H\)/g, '(hover:hover)')
    .replace(/\(@@N\)/g, '(hover:none)');
}

/** 화면에 고정된(position:fixed) 부품을 문서 안 제자리에 놓는다. 자리만 바꾸고 색 · 선 · 크기는 건드리지 않는다 */
function placeCss(list) {
  return (
    `${list.join(',')}{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;z-index:auto!important;margin:0!important}` +
    '.dsx-stage{width:100%;display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-family:var(--f-body);color:var(--ink);line-height:normal}' +
    '.dsx-col{flex-direction:column;align-items:flex-start}'
  );
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (s) => s.replace(/^web\/src\/styles\//, '').replace(/^web\/src\//, '').replace(/^web\//, '');
const ST = { ok: ['확정', 'ok'], mid: ['조율 중', 'mid'], open: ['미정', 'open'] };

// 상태 열 만들기: html 안의 {S}(대상) · {W}(감싸는 줄) · {D}(잠김) 자리에 상태를 넣는다
const STATE = {
  기본: { S: '', W: '', D: '' },
  올림: { S: ' st-hover', W: ' st-hover', D: '' },
  누름: { S: ' st-hover st-active', W: ' st-hover', D: '' },
  포커스: { S: ' st-focus', W: ' st-fw', D: '' },
  잠김: { S: '', W: '', D: ' disabled' },
};
export const ROWS = {
  btn: [
    ['바탕', 'bg'],
    ['테두리', 'border'],
    ['그림자', 'shadow'],
    ['움직임', 'move'],
    ['글자', 'color'],
    ['포커스 링', 'ring'],
  ],
};
function stripCols(s) {
  if (s.cols) return s.cols;
  return (s.states ?? ['기본', '올림', '누름', '포커스', '잠김']).map((k) => {
    const st = STATE[k];
    if (!st) throw new Error(`디자인 시스템: 모르는 상태 ${k}`);
    return { k, html: s.html.replace(/\{S\}/g, st.S).replace(/\{W\}/g, st.W).replace(/\{D\}/g, st.D) };
  });
}
function stripRows(s) {
  const rows = typeof s.rows === 'string' ? ROWS[s.rows].map(([label, kind]) => ({ label, kind })) : s.rows;
  return rows.map((r) => ({ label: r.label, kind: r.kind, sel: r.sel ?? s.target }));
}

/* ───────── 자동 반영: CSS 값 자리표시 · 근거 표시 ─────────
 * 1) 글 안의 {{선택자|속성}} · {{선택자|속성|미디어 조건 일부}} 는 만들 때 앱 CSS에서 값을 읽어 넣는다.
 *    예: '{{.fmt .ah|font-size}} / {{.fmt .ah|font-weight}}' → '15.5px / 800'. 선택자는 CSS에 적힌 그대로(쉼표로 나뉜 하나).
 *    미디어 조건을 안 주면 @media 밖 규칙만, 주면 그 글자가 들어간 @media 안 규칙만 본다. 같은 선택자가 여럿이면 마지막 것.
 *    font-size · font-weight 가 따로 없으면 font 줄임말에서 읽는다. 못 찾으면 만들기가 실패한다(문서가 앱과 어긋나지 않게).
 * 2) 근거는 줄 번호 대신 '파일@찾을 글자'(+n 이면 그 줄부터 n줄 더)로 적을 수 있다. 만들 때 그 글자가 처음 나오는 줄을 찾아
 *    '파일:줄(-줄)'로 바꾼다. 코드가 위아래로 밀려도 근거가 맞는다. 못 찾으면 만들기가 실패한다.
 *    예: 'web/src/styles/app.css@.btn{' · 'web/src/styles/app.css@.btn{+18' · 'DESIGN.md@**결정 버튼 짝은 둘 다 강하게.**'
 */
function cssRules() {
  const out = [];
  for (const file of appCssFiles()) {
    const src = R(file).replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    const walk = (text, media) => {
      let i = 0;
      while (i < text.length) {
        const open = text.indexOf('{', i);
        if (open < 0) break;
        const head = text.slice(i, open).trim();
        // 짝이 맞는 닫는 괄호
        let d = 1, j = open + 1;
        while (j < text.length && d) d += text[j] === '{' ? 1 : text[j] === '}' ? -1 : 0, j++;
        const body = text.slice(open + 1, j - 1);
        if (head.startsWith('@media')) walk(body, head);
        else if (!head.startsWith('@')) {
          const sels = head.split(/,(?![^()]*\))/).map((s) => s.replace(/\s+/g, ' ').trim());
          const decl = {};
          for (const m of body.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) decl[m[1]] = m[2].trim();
          out.push({ file, sels, decl, media });
        }
        i = j;
      }
    };
    walk(src, null);
  }
  return out;
}
let RULES_CACHE = null;
export function cssValue(sel, prop, media) {
  RULES_CACHE ??= cssRules();
  const want = sel.replace(/\s+/g, ' ').trim();
  const hits = RULES_CACHE.filter((r) => r.sels.includes(want) && (media ? r.media?.includes(media) : !r.media));
  for (const r of [...hits].reverse()) {
    if (r.decl[prop] !== undefined) return r.decl[prop].replace(/\s*!important$/, '');
    if ((prop === 'font-size' || prop === 'font-weight') && r.decl.font) {
      const parts = r.decl.font.split(/\s+/);
      if (prop === 'font-weight' && /^\d00$/.test(parts[0])) return parts[0];
      const size = parts.find((p) => /^[\d.]+px(\/[\d.]+)?$/.test(p));
      if (prop === 'font-size' && size) return size.split('/')[0];
    }
  }
  return undefined;
}
/** '파일@찾을 글자(+n)' 근거를 '파일:줄(-줄)'로 푼다. 글자가 없으면 만들기를 멈춘다. 서비스 정책 문서도 같이 쓴다 */
export function anchorLine(spec, who = '디자인 시스템') {
  const m = /^([\w./-]+\.(?:css|js|mjs|md|html|py))@(.+?)(?:\+(\d+))?$/.exec(spec);
  if (!m) return spec;
  const lines = R(m[1]).split('\n');
  const n = lines.findIndex((l) => l.includes(m[2]));
  if (n < 0) throw new Error(`${who}: 근거 표시 ${spec} 의 글자를 ${m[1]} 에서 찾지 못했어요`);
  return m[3] ? `${m[1]}:${n + 1}-${n + 1 + +m[3]}` : `${m[1]}:${n + 1}`;
}
function fillCss(s, where) {
  return s.replace(/\{\{([^|{}]+)\|([\w-]+)(?:\|([^{}]+))?\}\}/g, (all, sel, prop, media) => {
    const v = cssValue(sel, prop, media);
    if (v === undefined) throw new Error(`디자인 시스템: ${where} 의 ${all} 값을 앱 CSS에서 찾지 못했어요`);
    return v;
  });
}
/** 데이터의 항목에서 자리표시 · 근거 표시를 풀어 낸 사본. 문서 · 검사는 모두 이것을 쓴다 */
export function resolveItems(items) {
  const walk = (v, id, key) => {
    if (typeof v === 'string') {
      if (key === 'html' || key === 'snippet') return v;
      return fillCss(anchorLine(v), id);
    }
    if (Array.isArray(v)) return v.map((x) => walk(x, id, key));
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, id, k)]));
    return v;
  };
  return items.map((it) => walk(it, it.id));
}

/** 항목 하나가 쓰는 모든 근거(파일:줄 · DESIGN.md:N#). docSync 테스트가 확인한다(resolveItems 를 거친 항목) */
export function itemSources(it) {
  const out = [...(it.src ?? [])];
  for (const r of it.rules ?? []) out.push(...[r.src].flat());
  for (const r of it.spec ?? []) out.push(...[r[2]].flat());
  for (const r of it.table?.rows ?? []) if (it.table.src !== undefined) out.push(...[r[it.table.src]].flat());
  if (it.dodont) out.push(...[it.dodont.src].flat());
  if (it.mid) out.push(...[it.mid.doc.src, it.mid.code.src].flat());
  for (const o of [it.open].flat().filter(Boolean)) out.push(...o.src);
  for (const q of [...(it.words?.use ?? []), ...(it.words?.avoid ?? [])]) out.push(...[q.src].flat());
  return out.filter(Boolean);
}

/** 미리보기에 쓴 HTML 조각 전부(클래스 검사용) */
export function itemPreviews(it) {
  const out = [];
  if (it.stage) out.push(it.stage.html);
  for (const s of it.strips ?? []) out.push(...stripCols(s).map((c) => c.html));
  if (it.dodont) out.push(it.dodont.ok.html, it.dodont.bad.html);
  if (it.mid?.doc.html) out.push(it.mid.doc.html, it.mid.code.html);
  for (const d of it.demos ?? []) out.push(d.html);
  return out;
}

export function buildDesignSystemDoc(data) {
  const { META, CHANGES, GROUPS, NUMS, PLACE } = data;
  const ITEMS = resolveItems(data.ITEMS);
  const tokensCss = R('web/src/styles/tokens.css');
  const css = appCss();
  const SHADOW = css + '\n' + stateCss(css) + '\n' + placeCss(PLACE);

  // 토큰 표: tokens.css 를 그대로 읽는다
  const tokens = [];
  const root = tokensCss.slice(tokensCss.indexOf(':root{') + 6, tokensCss.lastIndexOf('}'));
  for (const line of root.split('\n')) {
    const comment = (/\/\*\s*(.*?)\s*\*\//.exec(line) || [])[1] ?? '';
    for (const m of line.replace(/\/\*.*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens.push({ name: m[1], value: m[2].trim(), comment });
  }
  const tokBy = new Map(tokens.map((t) => [t.name, t]));
  const TOK = {};
  for (const t of tokens) if (/^#[0-9a-f]{6}$/i.test(t.value)) (TOK[t.value.toLowerCase()] ??= []).push(t.name);
  for (const [hex, label] of data.EXTRA_COLORS ?? []) (TOK[hex.toLowerCase()] ??= []).push(label);
  const TOKNAMES = tokens.map((t) => t.name);
  const MIXES = [...new Set(css.match(/color-mix\((?:[^()]|\([^()]*\))*\)/g) ?? [])];
  const isColor = (v) => /^(#|rgb|color-mix|var\(--)/.test(v);

  const pv = (html, surface = 'panel', extra = '') => `<div class="pv pv-${surface}" ${extra}><template><div class="dsx-stage">${html}</div></template></div>`;
  const srcList = (list) => `<ul class="src">${[list].flat().map((s) => `<li><code>${esc(s)}</code></li>`).join('')}</ul>`;
  const srcInline = (s) => `<code class="s">${[s].flat().map((x) => esc(short(x))).join(' · ')}</code>`;
  const counts = { ok: 0, mid: 0, open: 0 };

  function itemHtml(it) {
    counts[it.st]++;
    const p = [];
    p.push(
      `<header class="ih"><div><p class="grp">${esc(it.sub ?? '')}</p><h2>${esc(it.title)}</h2></div>` +
        `<div class="meta">${it.code ? `<code class="cls">${esc(it.code)}</code>` : ''}${it.st !== 'ok' ? `<span class="st st-${ST[it.st][1]}">${ST[it.st][0]}</span>` : ''}</div></header>` +
        `<p class="rule">${esc(it.rule)}</p>`,
    );
    if (it.tokens) {
      p.push(
        `<div class="toks">${it.tokens
          .map((t) => {
            const tk = tokBy.get(t.name);
            if (!tk) throw new Error(`디자인 시스템: ${it.id} 의 토큰 ${t.name} 이 tokens.css 에 없어요`);
            // 서체 토큰은 그 서체로 쓴 견본, 색은 색 견본, 그 밖은 값
            const chip = isColor(tk.value) ? `<span class="chip" style="background:var(${t.name})"></span>` : t.name.startsWith('--f-') ? `<span class="chip val font" style="font-family:var(${t.name})">가Aa</span>` : `<span class="chip val">${esc(tk.value)}</span>`;
            return `<div class="tok">${chip}<div><code>${t.name}</code> <small>${esc(tk.value)}</small><p>${esc(t.use)}</p></div></div>`;
          })
          .join('')}</div>`,
      );
    }
    if (it.stage) {
      const s = it.stage;
      p.push(
        `<figure class="stage"><figcaption><b>${s.replay ? '움직임 보기' : /<(button|input|select|textarea)\b/.test(s.html) ? '직접 해 보기' : '미리보기'}</b> ${s.replay ? '다시 보기를 누르면 처음부터 다시 움직입니다' : /<(button|input|select|textarea)\b/.test(s.html) ? '마우스를 올리고, 누르고, Tab으로 와 보세요' : ''}${s.replay ? '<button type="button" class="replay">다시 보기</button>' : ''}<span>${esc(s.caption)}</span></figcaption>${pv(s.html, s.surface)}</figure>`,
      );
    }
    for (const sh of it.shots ?? []) {
      if (!fs.existsSync(path.join(ROOT, 'docs/design', sh.file))) throw new Error(`디자인 시스템: ${it.id} 의 캡처 docs/design/${sh.file} 이 없어요`);
      p.push(`<figure class="shot"><img src="design/${sh.file}" alt="${esc(sh.cap)}" loading="lazy"><figcaption>${esc(sh.cap)} <code class="s">docs/design/${sh.file}</code></figcaption></figure>`);
    }
    if (it.variants) {
      p.push(`<h3>종류</h3><div class="tw"><table class="vt"><thead><tr><th>클래스</th><th>종류</th><th>쓰는 곳</th></tr></thead><tbody>${it.variants.map(([k, u, w]) => `<tr><td><code>${esc(k)}</code></td><td>${esc(u)}</td><td>${esc(w)}</td></tr>`).join('')}</tbody></table></div>`);
    }
    if (it.strips) {
      const tabs = it.strips.length > 1 ? `<div class="tabs" role="tablist">${it.strips.map((s, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-tab="${i}">${esc(s.name)}</button>`).join('')}</div>` : '';
      p.push(
        `<h3>${esc(it.stripsTitle ?? (it.strips.every((s) => s.compare ?? !stripCols(s).some((c) => ['올림', '누름', '포커스'].includes(c.k))) ? '견주어 보기' : '상태'))}</h3><p class="lead">${it.strips.every((s) => s.compare ?? !stripCols(s).some((c) => ['올림', '누름', '포커스'].includes(c.k))) ? '서로 다른 부품을 나란히 놓고 같은 값을 잰 것입니다. 표의 값은 문서를 연 브라우저가 이 그림에서 바로 잰 값입니다.' : '앱 CSS의 :hover · :active · :focus-visible 규칙을 그대로 걸어 고정한 그림입니다. 표의 값은 이 그림에서 바로 잰 값이고, "같음"은 첫 칸과 같은 값입니다.'}</p>${tabs}` +
          it.strips
            .map((s, i) => {
              const cols = stripCols(s);
              const cmp = s.compare ?? !cols.some((c) => ['올림', '누름', '포커스'].includes(c.k));
              return (
                `<div class="strip" data-strip="${i}"${cmp ? ' data-compare' : ''}>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}` +
                `<div class="cells${s.layout === 'rows' ? ' rows' : ''}" style="--n:${cols.length}">${cols.map((c) => `<div class="cell"><span class="ck">${esc(c.k)}</span>${pv(c.html, s.surface, 'data-col')}</div>`).join('')}</div>` +
                `<div class="tw"><table class="mt" data-rows="${esc(JSON.stringify(stripRows(s)))}"><thead><tr><th></th>${cols.map((c) => `<th>${esc(c.k)}</th>`).join('')}</tr></thead><tbody></tbody></table></div></div>`
              );
            })
            .join(''),
      );
    }
    if (it.spec) p.push(`<h3>${esc(it.specTitle ?? '치수')}</h3><div class="tw"><table class="vt"><tbody>${it.spec.map(([a, b, c]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td><td class="s">${srcInline(c)}</td></tr>`).join('')}</tbody></table></div>`);
    if (it.table) {
      const t = it.table;
      p.push(
        `<h3>${esc(t.title)}</h3><div class="tw"><table class="vt"><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows
          .map((r) => `<tr>${r.map((c, i) => (i === t.src ? `<td class="s">${srcInline(c)}</td>` : `<td>${esc(c)}</td>`)).join('')}</tr>`)
          .join('')}</tbody></table></div>`,
      );
    }
    for (const d of it.demos ?? []) p.push(`<figure class="stage demo"><figcaption><b>${esc(d.title)}</b>${d.replay ? '<button type="button" class="replay">다시 보기</button>' : ''}<span>${esc(d.caption)}</span></figcaption>${pv(d.html, d.surface)}</figure>`);
    if (it.words) {
      const w = it.words;
      const li = (q) => `<li><q>${esc(q.text)}</q>${q.note ? ` <small>${esc(q.note)}</small>` : ''} ${srcInline(q.src)}</li>`;
      p.push(`<h3>쓰는 말 · 쓰지 않는 말</h3><div class="dd words"><div class="use"><span class="tag ok">쓰는 말</span><ul>${w.use.map(li).join('')}</ul></div>${w.avoid?.length ? `<div class="avoid"><span class="tag bad">쓰지 않는 말</span><ul>${w.avoid.map(li).join('')}</ul></div>` : ''}</div>`);
    }
    if (it.rules?.length) p.push(`<h3>규칙</h3><ol class="rules">${it.rules.map((r) => `<li><p>${esc(r.t)}</p>${r.why ? `<p class="why">까닭: ${esc(r.why)}</p>` : ''}${srcInline(r.src)}</li>`).join('')}</ol>`);
    if (it.dodont) {
      const d = it.dodont;
      p.push(
        `<h3>맞음 · 틀림</h3><p class="lead">규칙: ${esc(d.rule)} ${srcInline(d.src)}</p><div class="dd">` +
          `<figure class="do"><figcaption><span class="tag ok">맞음</span>${esc(d.ok.cap)}</figcaption>${pv(d.ok.html, d.surface ?? 'panel')}</figure>` +
          `<figure class="dont"><figcaption><span class="tag bad">틀림</span>${esc(d.bad.cap)}<small>규칙을 반대로 그린 그림입니다. 앱에는 없는 모양입니다.</small></figcaption>${pv(d.bad.html, d.surface ?? 'panel')}</figure></div>`,
      );
    }
    if (it.mid) {
      const m = it.mid;
      const side = (x, tag, cls) => `<figure><figcaption><span class="tag ${cls}">${tag}</span>${esc(x.cap)}${srcInline(x.src)}</figcaption>${x.html ? pv(x.html, m.surface ?? 'panel') : `<p class="txt">${esc(x.text)}</p>`}</figure>`;
      p.push(`<div class="mid"><h3>조율 중: ${esc(m.what)}</h3><p class="lead">문서와 코드가 다릅니다. 어느 쪽으로 맞출지 정해야 합니다.</p><div class="dd">${side(m.doc, '문서대로', 'doc')}${side(m.code, '지금 코드', 'now')}</div>${m.note ? `<p class="note">${esc(m.note)}</p>` : ''}</div>`);
    }
    for (const o of [it.open].flat().filter(Boolean)) p.push(`<div class="open"><h3>미정: ${esc(o.q)}</h3><p>${esc(o.a)}</p>${srcInline(o.src)}</div>`);
    if (it.snippet) p.push(`<h3>코드</h3><div class="code"><button type="button" class="copy">복사</button><pre><code>${esc(it.snippet)}</code></pre></div>`);
    if (it.src?.length) p.push(`<h3>근거</h3>${srcList(it.src)}`);
    return `<section class="item" id="${esc(it.id)}" data-st="${it.st}">${p.join('\n')}</section>`;
  }

  // 목차: 묶음 → 작은 묶음 → 항목
  const nav = GROUPS.map((g) => {
    const its = ITEMS.filter((i) => i.group === g.id);
    const subs = [...new Set(its.map((i) => i.sub ?? ''))];
    return `<li><span>${esc(g.title)}</span><ul>${subs
      .map((s) => (s ? `<li class="sub">${esc(s)}</li>` : '') + its.filter((i) => (i.sub ?? '') === s).map((i) => `<li><a href="#${esc(i.id)}">${esc(i.title)}</a>${i.st !== 'ok' ? `<i class="dot d-${ST[i.st][1]}" title="${ST[i.st][0]}"></i>` : ''}</li>`).join(''))
      .join('')}</ul></li>`;
  }).join('');

  const body = GROUPS.map((g) => `<div class="grp-h" id="g-${esc(g.id)}"><h2>${esc(g.title)}</h2>${g.lead ? `<p>${esc(g.lead)}</p>` : ''}</div>` + ITEMS.filter((i) => i.group === g.id).map(itemHtml).join('\n')).join('\n');
  const pend = ITEMS.filter((i) => i.st !== 'ok');
  const nums = NUMS.map(([b, s]) => `<div class="num"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
  const tokRows = tokens.map((t) => `<tr><td><code>${t.name}</code></td><td>${isColor(t.value) ? `<span class="sw" style="background:var(${t.name})"></span>` : ''}<code>${esc(t.value)}</code></td><td>${esc(t.comment)}</td></tr>`).join('');
  const fontHref = (p) => `../node_modules/${p}`;

  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>spaceLog 디자인 시스템</title>
<link rel="stylesheet" href="${fontHref('pretendard/dist/web/variable/pretendardvariable.css')}">
<link rel="stylesheet" href="${fontHref('@fontsource/black-han-sans/index.css')}">
<link rel="stylesheet" href="${fontHref('@fontsource/ibm-plex-mono/400.css')}">
<style>${tokensCss}
${HERE('page.css')}</style></head>
<body>
<header class="top"><div class="in"><h1>spaceLog 디자인 시스템</h1>
<p>화면을 만드는 사람을 위한 부품 명세입니다. 원본은 DESIGN.md이고, 앱과 다르면 앱이 맞습니다.</p>
<ul class="how"><li><b>미리보기</b>앱 CSS 파일을 그대로 써서 그립니다</li><li><b>표의 값</b>미리보기에서 바로 잰 값입니다</li><li><b>근거</b>규칙마다 파일:줄이 붙습니다</li></ul>
<p class="base">기준 커밋 <code>${esc(META.commit)}</code> · 항목 ${ITEMS.length}개 · 조율 중 ${ITEMS.filter((i) => i.st === 'mid').length} · 미정 ${ITEMS.filter((i) => i.st === 'open').length}</p></div></header>
<div class="wrap"><nav class="toc" aria-label="목차"><label class="find"><span class="sr">항목 찾기</span><input id="dsFind" type="search" placeholder="찾기 (예: 44px, --sel, 토스트)"><small id="dsFindN"></small></label><ul>${nav}<li><span>참고</span><ul><li><a href="#nums">핵심 값</a></li><li><a href="#pending">조율 중 · 미정</a></li><li><a href="#tokens">토큰 전체</a></li><li><a href="#changes">바뀐 것</a></li></ul></li></ul></nav>
<main>
<section class="ref" id="nums"><h2>핵심 값</h2><div class="nums">${nums}</div></section>
${body}
<section class="ref" id="pending"><h2>조율 중 · 미정</h2><p class="lead">문서와 코드가 다르거나(조율 중) 아직 정하지 않은(미정) 것이 들어 있는 항목입니다.</p><ul class="pend">${pend.map((i) => `<li><span class="st st-${ST[i.st][1]}">${ST[i.st][0]}</span><a href="#${esc(i.id)}">${esc(i.title)}</a> ${esc(i.mid?.what ?? [i.open].flat()[0]?.q ?? '')}</li>`).join('')}</ul></section>
<section class="ref" id="tokens"><h2>토큰 전체</h2><p class="lead"><code>web/src/styles/tokens.css</code>를 그대로 읽어 만든 표입니다. 값은 여기 있는 것만 씁니다. 새 값이 필요하면 토큰을 더하고 DESIGN.md 3장에 적습니다.</p><div class="tw"><table class="vt tok"><thead><tr><th>토큰</th><th>값</th><th>설명(tokens.css 주석)</th></tr></thead><tbody>${tokRows}</tbody></table></div></section>
<section class="ref" id="changes"><h2>바뀐 것</h2><ul class="chg">${CHANGES.map(([d, t]) => `<li><b>${esc(d)}</b> ${esc(t)}</li>`).join('')}</ul><p class="lead">이 파일과 design-system.md 는 <code>docs/design-system.data.mjs</code>에서 <code>npm run build:docs</code>로 만든다. 직접 고치지 않는다.</p></section>
</main></div>
<script>
const CSS = ${JSON.stringify(SHADOW).replace(/<\/script/gi, '<\\/script')};
const TOK = ${JSON.stringify(TOK)};
const TOKNAMES = ${JSON.stringify(TOKNAMES)};
const MIXES = ${JSON.stringify(MIXES)};
${HERE('page.js')}
</script></body></html>
`;

  // Markdown: 그림 · 상태 표 없이 글로 볼 수 있는 것만
  const md = [];
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  md.push('# spaceLog 디자인 시스템', '', '> 이 파일과 design-system.html 은 `docs/design-system.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.', '> 미리보기 · 상태 표(잰 값) · 캡처는 HTML에서 본다.', '', `기준 커밋 \`${META.commit}\` · 항목 ${ITEMS.length}개`, '');
  md.push('## 핵심 값', '', '| 값 | 쓰는 곳 |', '|---|---|', ...NUMS.map(([b, s]) => `| ${cell(b)} | ${cell(s)} |`), '');
  for (const g of GROUPS) {
    md.push(`## ${g.title}`, '');
    if (g.lead) md.push(g.lead, '');
    for (const it of ITEMS.filter((i) => i.group === g.id)) {
      md.push(`### ${it.sub ? `${it.sub} · ` : ''}${it.title}${it.code ? ` \`${it.code}\`` : ''}${it.st !== 'ok' ? ` (${ST[it.st][0]})` : ''}`, '', `**${it.rule}**`, '');
      if (it.tokens) md.push('| 토큰 | 값 | 쓰는 곳 |', '|---|---|---|', ...it.tokens.map((t) => `| \`${t.name}\` | \`${cell(tokBy.get(t.name).value)}\` | ${cell(t.use)} |`), '');
      for (const sh of it.shots ?? []) md.push(`![${sh.cap}](design/${sh.file})`, '');
      if (it.variants) md.push('| 클래스 | 종류 | 쓰는 곳 |', '|---|---|---|', ...it.variants.map(([k, u, w]) => `| \`${k}\` | ${cell(u)} | ${cell(w)} |`), '');
      if (it.spec) md.push(`| ${it.specTitle ?? '치수'} | 값 | 근거 |`, '|---|---|---|', ...it.spec.map(([a, b, c]) => `| ${cell(a)} | ${cell(b)} | \`${[c].flat().join(' · ')}\` |`), '');
      if (it.table) md.push(`**${it.table.title}**`, '', `| ${it.table.head.map(cell).join(' | ')} |`, `|${it.table.head.map(() => '---').join('|')}|`, ...it.table.rows.map((r) => `| ${r.map((c, i) => (i === it.table.src ? `\`${[c].flat().join(' · ')}\`` : cell(c))).join(' | ')} |`), '');
      if (it.words) {
        md.push('쓰는 말: ' + it.words.use.map((q) => `“${q.text}”`).join(', '), '');
        if (it.words.avoid?.length) md.push('쓰지 않는 말: ' + it.words.avoid.map((q) => `“${q.text}”`).join(', '), '');
      }
      if (it.rules?.length) md.push(...it.rules.map((r, i) => `${i + 1}. ${r.t}${r.why ? ` 까닭: ${r.why}` : ''} \`${[r.src].flat().join(' · ')}\``), '');
      if (it.dodont) md.push(`맞음 · 틀림: ${it.dodont.rule}. 맞음: ${it.dodont.ok.cap} / 틀림: ${it.dodont.bad.cap} \`${[it.dodont.src].flat().join(' · ')}\``, '');
      if (it.mid) md.push(`> **조율 중: ${it.mid.what}** 문서대로: ${it.mid.doc.cap} (\`${[it.mid.doc.src].flat().join(' · ')}\`) / 지금 코드: ${it.mid.code.cap} (\`${[it.mid.code.src].flat().join(' · ')}\`)${it.mid.note ? ` ${it.mid.note}` : ''}`, '');
      for (const o of [it.open].flat().filter(Boolean)) md.push(`> **미정: ${o.q}** ${o.a} \`${o.src.join(' · ')}\``, '');
      if (it.snippet) md.push('```', it.snippet, '```', '');
      if (it.src?.length) md.push('근거: ' + it.src.map((s) => `\`${s}\``).join(' · '), '');
    }
  }
  md.push('## 토큰 전체', '', '`web/src/styles/tokens.css`를 그대로 읽어 만든 표입니다.', '', '| 토큰 | 값 | 설명(tokens.css 주석) |', '|---|---|---|', ...tokens.map((t) => `| \`${t.name}\` | \`${cell(t.value)}\` | ${cell(t.comment)} |`), '');
  md.push('## 바뀐 것', '', ...CHANGES.map(([d, t]) => `- ${d} ${t}`), '');

  return { html, md: md.join('\n'), cards: ITEMS.length, counts };
}
