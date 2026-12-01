// 문서 · 짝 맞추기 검사(CLAUDE.md "바뀌면 같이 고칠 것"). 빠뜨리면 npm test 가 실패한다.
// 1. 서버의 모든 /api 요청 → 화면의 api.js 에 같은 요청이 있다
// 2. api.js 의 모든 메서드 → 체험판 가짜 서버(web/demo/mockApi.js)에도 있다(새 기능은 체험판에도)
// 3. DESIGN.md 맨 위 버전 = 15장 변경 이력의 마지막 버전
// 4. package.json 의 모든 npm 스크립트 → CLAUDE.md 또는 README.md 에 적혀 있다
// 5. 서비스 정책 · 디자인 시스템 문서 = 각 데이터 파일로 만든 것, 근거가 있는 파일 · 줄을 가리킨다
// 6. 디자인 시스템 미리보기의 클래스 · id 가 앱(CSS · 마크업)에 있다(미리보기 구조를 지어내지 않는다)
// 내용이 맞는지는 여기서 알 수 없다. 이 검사는 "빠뜨림"만 잡는다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { createMockApi } from '../../demo/mockApi.js';
import { api as realApi } from '../api.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// "GET /stars/:p" 모양으로 맞춘다. 경로 조각 안의 ${…}(id) 는 :p, 끝의 ${qs(…)}(쿼리)는 뗀다.
const norm = (method, p) =>
  `${method.toUpperCase()} ${p
    .replace(/^\/api/, '')
    .replace(/\$\{qs\(.*$/, '')
    .replace(/\$\{[^}]*\}/g, ':p')
    .replace(/:[a-zA-Z_]+/g, ':p')}`;

function serverRoutes() {
  const dir = path.join(ROOT, 'server');
  const files = [...fs.readdirSync(dir).map((f) => path.join(dir, f)), ...fs.readdirSync(path.join(dir, 'rag')).map((f) => path.join(dir, 'rag', f))];
  const out = new Set();
  for (const f of files.filter((x) => x.endsWith('.js'))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/app\.(get|post|put|patch|delete)\('(\/api\/[^']+)'/g)) out.add(norm(m[1], m[2]));
  }
  return out;
}

function clientRequests() {
  const src = read('web/src/api.js');
  const out = new Set();
  for (const m of src.matchAll(/request\('(GET|POST|PUT|PATCH|DELETE)', [`']([^`']+)/g)) out.add(norm(m[1], m[2]));
  // request() 밖에서 직접 쓰는 주소: 파일 올리기(XHR), <img> 주소, 답 흘려받기(fetch · EventSource)
  if (/xhr\.open\('POST', '\/api\/stars'\)/.test(src)) out.add('POST /stars');
  for (const m of src.matchAll(/`(\/api\/[^`]+)`/g)) out.add(norm('GET', m[1]));
  return out;
}

describe('짝 맞추기', () => {
  test('서버의 모든 /api 요청을 화면(api.js)이 부른다', () => {
    const client = clientRequests();
    const routes = [...serverRoutes()];
    expect(routes.length, '서버 요청을 하나도 못 찾았다(검사가 깨졌다)').toBeGreaterThan(30);
    expect(routes).toContain('POST /trash/restore');
    const missing = routes.filter((r) => !client.has(r));
    expect(missing, `api.js 에 없는 서버 요청: ${missing.join(', ')}`).toEqual([]);
  });

  test('api.js 의 모든 메서드가 체험판(mockApi.js)에도 있다', () => {
    const mock = createMockApi({ store: {}, notify: () => {} }); // 가게는 부를 때 연다: 메서드 이름만 본다
    expect(Object.keys(realApi).length).toBeGreaterThan(30);
    const missing = Object.keys(realApi).filter((k) => typeof mock[k] !== 'function');
    expect(missing, `mockApi.js 에 없는 메서드: ${missing.join(', ')}`).toEqual([]);
  });
});

describe('문서', () => {
  test('DESIGN.md 맨 위 버전 · 날짜가 15장 변경 이력의 마지막 줄과 같다', () => {
    const doc = read('DESIGN.md');
    const head = /^- 버전: (v[\d.]+) \((\d{4}-\d{2}-\d{2})\)/m.exec(doc);
    expect(head, 'DESIGN.md 맨 위에 "- 버전: vX (날짜)" 줄이 있어야 한다').not.toBeNull();
    const rows = [...doc.matchAll(/^\| (v[\d.]+) \| (\d{4}-\d{2}-\d{2}) \|/gm)];
    const last = rows.at(-1);
    expect({ version: head[1], date: head[2] }).toEqual({ version: last[1], date: last[2] });
  });

  // 질문 카드 문서(서비스 정책 · 디자인 시스템): scripts/build-docs.mjs 의 DOCS
  test.each([
    ['서비스 정책', 'service-policy'],
    ['디자인 시스템', 'design-system'],
  ])('%s 문서(html · md)가 데이터 파일로 만든 것과 같다', async (name, base) => {
    const { DOCS } = await import('../../../scripts/build-docs.mjs');
    const build = DOCS.find((d) => d[0] === name)[1];
    const { html, md } = await build();
    const lf = (s) => s.replace(/\r\n/g, '\n');
    const hint = `docs/${base}.data.mjs 를 고친 뒤 npm run build:docs 를 돌린다(html · md 를 손으로 고치지 않는다)`;
    expect(lf(read(`docs/${base}.html`)) === lf(html), hint).toBe(true);
    expect(lf(read(`docs/${base}.md`)) === lf(md), hint).toBe(true);
  });

  test.each([['service-policy'], ['design-system']])('%s 문서의 근거(파일:줄 · DESIGN.md:미정 ID)가 저장소에 있는 파일 · 줄 · ID를 가리킨다', async (base) => {
    const data = await import(`../../../docs/${base}.data.mjs`);
    const { itemSources, resolveItems } = await import('../../../scripts/design-system/build.mjs');
    // 서비스 정책은 질문 카드(TOPICS), 디자인 시스템은 항목(ITEMS, 근거 표시 '파일@글자'를 줄로 푼 것)
    const all = data.TOPICS ? data.TOPICS.flatMap((t) => t.qas).flatMap((qa) => qa.src) : resolveItems(data.ITEMS).flatMap(itemSources);
    expect(all.length).toBeGreaterThan(10);
    const bad = [];
    const design = read('DESIGN.md');
    {
      for (const s of all) {
        // DESIGN.md 14장 미정 사항은 ID로 적는다(DESIGN.md:N1). 그 ID의 줄이 14장 표에 있어야 한다
        const id = /^DESIGN\.md:(N\d+)$/.exec(s);
        if (id) {
          if (!design.split('\n').some((l) => l.startsWith(`| ${id[1]} |`))) bad.push(s);
          continue;
        }
        const m = /^(.+):(\d+)(?:-(\d+))?$/.exec(s);
        const file = m && path.join(ROOT, m[1]);
        if (!m || !fs.existsSync(file)) { bad.push(s); continue; }
        const n = fs.readFileSync(file, 'utf8').split('\n').length;
        const a = +m[2], b = +(m[3] ?? m[2]);
        if (a < 1 || b < a || b > n) bad.push(s);
      }
    }
    expect(bad, `없는 파일 · 줄을 가리키는 근거: ${bad.join(', ')}`).toEqual([]);
  });

  // 디자인 시스템의 표 · 규칙에 글로 적은 px 값은 그 줄이 가리키는 근거 줄에 있어야 한다(근거 줄의 var(--토큰)은 값으로 푼다).
  // CSS 값이 바뀌었는데 문서의 숫자가 그대로면 여기서 실패한다. 값은 {{선택자|속성}}으로 적으면 저절로 따라온다.
  test('디자인 시스템 표 · 규칙의 px 값이 근거 줄에 있다', async () => {
    const { ITEMS } = await import('../../../docs/design-system.data.mjs');
    const { resolveItems } = await import('../../../scripts/design-system/build.mjs');
    const tokens = Object.fromEntries([...read('web/src/styles/tokens.css').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
    const lines = {};
    const cited = (s) => {
      const m = /^(.+):(\d+)(?:-(\d+))?$/.exec(s);
      if (!m) return '';
      const L = (lines[m[1]] ??= read(m[1]).split('\n'));
      return L.slice(+m[2] - 1, +(m[3] ?? m[2])).join('\n').replace(/var\((--[\w-]+)\)/g, (a, n) => `${a} ${tokens[n] ?? ''}`);
    };
    const norm = (t) => t.replace(/(^|[^\d])\.(\d)/g, '$10.$2');
    const bad = [];
    for (const it of resolveItems(ITEMS)) {
      const rows = [
        ...(it.spec ?? []).map((r) => [r.slice(0, 2).join(' '), r[2]]),
        ...(it.rules ?? []).map((r) => [r.t, r.src]),
        ...(it.table?.rows ?? []).map((r) => [r.filter((_, i) => i !== it.table.src).join(' '), it.table.src !== undefined ? r[it.table.src] : []]),
      ];
      for (const [t, src] of rows) {
        const hay = norm([src].flat().filter(Boolean).map(cited).join('\n'));
        for (const m of norm(t).matchAll(/(\d+(?:\.\d+)?)px/g)) if (!new RegExp(`(^|[^\\d.])${m[1].replace('.', '\\.')}(?![\\d.])`).test(hay)) bad.push(`${it.id}: ${m[1]}px — ${t.slice(0, 50)}`);
      }
    }
    expect(bad, `근거 줄에 없는 px 값(근거를 고치거나 {{선택자|속성}}으로 적는다): ${bad.join(' / ')}`).toEqual([]);
  });

  // 디자인 시스템의 미리보기는 앱 CSS를 그대로 쓴다. 미리보기에 쓴 클래스 · id가 앱 CSS에 없으면 앱과 다른 모양을 지어낸 것이다
  test('디자인 시스템 미리보기의 클래스 · id가 앱 CSS에 있다', async () => {
    const { ITEMS } = await import('../../../docs/design-system.data.mjs');
    const { itemPreviews, appCss } = await import('../../../scripts/design-system/build.mjs');
    const css = appCss();
    // 앱의 마크업(index.html · 화면 코드)에 그대로 있는 이름도 된다(스타일이 없는 id 등)
    const ui = fs.readdirSync(path.join(ROOT, 'web/src/ui')).filter((f) => f.endsWith('.js')).map((f) => read(`web/src/ui/${f}`));
    const markup = [read('web/index.html'), read('web/src/util.js'), ...ui].join('\n');
    const inCss = (sel) => new RegExp(`${sel.replace(/[.#-]/g, '\\$&')}(?![\\w-])`).test(css);
    const inMarkup = (name) => new RegExp(`["' ]${name.replace(/-/g, '\\-')}["' ]`).test(markup);
    const bad = new Set();
    for (const it of ITEMS) {
      for (const h of itemPreviews(it)) {
        for (const m of h.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/).filter(Boolean)) if (!/^(st|dsx)-/.test(c) && !inCss(`.${c}`) && !inMarkup(c)) bad.add(`${it.id}: .${c}`);
        for (const m of h.matchAll(/\sid="([^"]+)"/g)) if (!inCss(`#${m[1]}`) && !inMarkup(m[1])) bad.add(`${it.id}: #${m[1]}`);
      }
    }
    expect([...bad], `앱 CSS에 없는 클래스 · id(미리보기 구조를 앱에서 그대로 가져온다): ${[...bad].join(', ')}`).toEqual([]);
  });

  test('package.json 의 모든 npm 스크립트가 CLAUDE.md 또는 README.md 에 적혀 있다', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts);
    const docs = read('CLAUDE.md') + read('README.md');
    const missing = scripts.filter((s) => !new RegExp(`npm (run )?${s.replace(/[:.]/g, '\\$&')}(?![\\w:])`).test(docs));
    expect(missing, `문서에 없는 스크립트: ${missing.join(', ')}`).toEqual([]);
  });
});
