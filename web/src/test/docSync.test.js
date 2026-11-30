// 문서 · 짝 맞추기 검사(CLAUDE.md "바뀌면 같이 고칠 것"). 빠뜨리면 npm test 가 실패한다.
// 1. 서버의 모든 /api 요청 → 화면의 api.js 에 같은 요청이 있다
// 2. api.js 의 모든 메서드 → 체험판 가짜 서버(web/demo/mockApi.js)에도 있다(새 기능은 체험판에도)
// 3. DESIGN.md 맨 위 버전 = 15장 변경 이력의 마지막 버전
// 4. package.json 의 모든 npm 스크립트 → CLAUDE.md 또는 README.md 에 적혀 있다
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

  test('package.json 의 모든 npm 스크립트가 CLAUDE.md 또는 README.md 에 적혀 있다', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts);
    const docs = read('CLAUDE.md') + read('README.md');
    const missing = scripts.filter((s) => !new RegExp(`npm (run )?${s.replace(/[:.]/g, '\\$&')}(?![\\w:])`).test(docs));
    expect(missing, `문서에 없는 스크립트: ${missing.join(', ')}`).toEqual([]);
  });
});
