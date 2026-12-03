// 디자인 시스템 문서의 공통 부분: 앱 CSS 읽기 · 상태 열 · 근거 표시 풀기 · {{선택자|속성}} 값 · Markdown. scripts/build-docs.mjs 가 부른다.
// HTML(문서 키트의 화면정의서 양식)은 doc.mjs, 미리보기 엔진은 ds.js · ds.css.
// 내용은 docs/design-system.data.mjs 의 ITEMS(항목 하나 = 기능 판 하나)에서만 온다.
// 미리보기는 앱 CSS(web/src/styles/*.css)를 main.js 와 같은 순서로 통째로 넣은 Shadow DOM에 그린다(옮겨 그리지 않는다).
// 상태 그림은 앱 CSS의 :hover · :active · :focus-visible · :focus-within 규칙을 .st-hover · .st-active · .st-focus · .st-fw 로
// 바꾼 사본을 더해 고정한 것이고, 상태 표의 값은 문서를 연 브라우저가 그 그림에서 바로 잰다(ds.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { anchorLine as kitAnchorLine } from '../doc-kit/kit.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const R = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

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
export function stateCss(css) {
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
export function placeCss(list) {
  return (
    `${list.join(',')}{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;z-index:auto!important;margin:0!important}` +
    '.dsx-stage{width:100%;display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-family:var(--f-body);color:var(--ink);line-height:normal}' +
    '.dsx-col{flex-direction:column;align-items:flex-start}'
  );
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const short = (s) => s.replace(/^web\/src\/styles\//, '').replace(/^web\/src\//, '').replace(/^web\//, '');
// 상태 이름은 문서 키트와 같다: 조율 중(mid)은 '확인 필요'. 확정은 표시하지 않는다
const ST = { ok: ['확정', 'ok'], mid: ['확인 필요', 'mid'], open: ['미정', 'open'] };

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
export function stripCols(s) {
  if (s.cols) return s.cols;
  return (s.states ?? ['기본', '올림', '누름', '포커스', '잠김']).map((k) => {
    const st = STATE[k];
    if (!st) throw new Error(`디자인 시스템: 모르는 상태 ${k}`);
    return { k, html: s.html.replace(/\{S\}/g, st.S).replace(/\{W\}/g, st.W).replace(/\{D\}/g, st.D) };
  });
}
export function stripRows(s) {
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
/** '파일@찾을 글자(+n)' 근거를 '파일:줄(-줄)'로 푼다(문서 키트의 anchorLine, 이 저장소 기준) */
export const anchorLine = (spec, who = '디자인 시스템') => kitAnchorLine(spec, { root: ROOT, who });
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

/** 디자인 시스템 문서의 Markdown(글로 볼 수 있는 것만). HTML 은 doc.mjs 의 designSystemHtml */
export function designSystemMd(data) {
  const { META, CHANGES, GROUPS, NUMS } = data;
  const ITEMS = resolveItems(data.ITEMS);
  const tokensCss = R('web/src/styles/tokens.css');

  // 토큰 표: tokens.css 를 그대로 읽는다
  const tokens = [];
  const root = tokensCss.slice(tokensCss.indexOf(':root{') + 6, tokensCss.lastIndexOf('}'));
  for (const line of root.split('\n')) {
    const comment = (/\/\*\s*(.*?)\s*\*\//.exec(line) || [])[1] ?? '';
    for (const m of line.replace(/\/\*.*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens.push({ name: m[1], value: m[2].trim(), comment });
  }
  const tokBy = new Map(tokens.map((t) => [t.name, t]));

  const counts = { ok: 0, mid: 0, open: 0 };
  for (const it of ITEMS) counts[it.st]++;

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
      if (it.mid) md.push(`> **확인 필요: ${it.mid.what}** 문서대로: ${it.mid.doc.cap} (\`${[it.mid.doc.src].flat().join(' · ')}\`) / 지금 코드: ${it.mid.code.cap} (\`${[it.mid.code.src].flat().join(' · ')}\`)${it.mid.note ? ` ${it.mid.note}` : ''}`, '');
      for (const o of [it.open].flat().filter(Boolean)) md.push(`> **미정: ${o.q}** ${o.a} \`${o.src.join(' · ')}\``, '');
      if (it.snippet) md.push('```', it.snippet, '```', '');
      if (it.src?.length) md.push('근거: ' + it.src.map((s) => `\`${s}\``).join(' · '), '');
    }
  }
  md.push('## 토큰 전체', '', '`web/src/styles/tokens.css`를 그대로 읽어 만든 표입니다.', '', '| 토큰 | 값 | 설명(tokens.css 주석) |', '|---|---|---|', ...tokens.map((t) => `| \`${t.name}\` | \`${cell(t.value)}\` | ${cell(t.comment)} |`), '');
  md.push('## 바뀐 것', '', ...CHANGES.map(([d, t]) => `- ${d} ${t}`), '');

  return { md: md.join('\n'), cards: ITEMS.length, counts };
}
