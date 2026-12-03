// Stop 훅: 코드를 고쳤는데 짝 문서(또는 체험판)를 안 고친 채 끝내려 하면 한 번 알려 준다.
// 짝은 CLAUDE.md "바뀌면 같이 고칠 것" 표와 같다. 표를 고치면 아래 RULES 도 고친다.
// 같은 변경 상태에 대해서는 한 번만 알린다(문서와 상관없는 변경이면 그냥 끝낼 수 있게).
// 실패하는 검사(빠뜨리면 npm test 가 깨지는 것)는 web/src/test/docSync.test.js 에 있다. 이 훅은 그 밖의 것을 알리기만 한다.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const TEST = /(^|\/)test\/|\.test\.js$/;

// when: 바뀐 파일 중 이 규칙에 걸리는 것. docs: 이 중 하나라도 바뀌었으면 통과('/'로 끝나면 그 폴더 안의 아무 파일). what: 알릴 말
const RULES = [
  {
    when: (p) => /^web\/(index\.html$|src\/(styles|ui|three)\/)/.test(p),
    docs: ['DESIGN.md'],
    what: '화면 파일이 바뀌었어요 → DESIGN.md 해당 장 + 15장 변경 이력(버전 올리기)',
  },
  {
    // 캡처는 그림이라 내용을 볼 수 없다: 하나도 안 바뀌었으면 한 번 묻는다
    when: (p) => /^web\/(index\.html$|src\/(styles|ui|three)\/)/.test(p),
    docs: ['docs/design/'],
    what: '화면 파일이 바뀌었는데 캡처(docs/design/*.png)가 그대로예요 → 바뀐 화면이 그림에 있으면 다시 찍고, 못 찍었으면 어느 캡처가 낡았는지 사용자에게 알리고 DESIGN.md 13장 "아직 찍지 않은 캡처"에 적기',
  },
  {
    // 화면정의서: 화면이 바뀌면 그 화면 판(정책 · 표 · 범례)과 캡처
    when: (p) => /^web\/(index\.html$|src\/(styles|ui|three)\/)/.test(p),
    docs: ['docs/screen-definition.data.mjs', 'docs/screen-definition/'],
    what: '화면 파일이 바뀌었어요 → 화면의 배치 · 동작 · 문구가 바뀌었으면 docs/screen-definition.data.mjs 의 그 화면을 고치고, 그림이 달라졌으면 scripts/screen-definition/capture.mjs 로 그 화면 캡처를 다시 찍기',
  },
  {
    when: (p) => /^server\/(?!rag\/).*\.js$/.test(p),
    docs: ['DESIGN.md', 'web/demo/mockApi.js'],
    what: '서버가 바뀌었어요 → 요청 · 응답이 바뀌었으면 DESIGN.md 7장과 체험판(web/demo/mockApi.js)',
  },
  {
    when: (p) => p === 'package.json',
    docs: ['CLAUDE.md', 'README.md'],
    what: 'package.json 이 바뀌었어요 → 명령이 바뀌었으면 CLAUDE.md 명령어 표 · README',
  },
  {
    when: (p) => /^rag\//.test(p),
    docs: ['README.md'],
    what: '관제탑 서버(rag/)가 바뀌었어요 → 설치 · 실행 · 알려진 제한이 바뀌었으면 README',
  },
  {
    when: (p) => /^server\/(db|vault|trash)\.js$/.test(p),
    docs: ['README.md'],
    what: '데이터 저장 방식이 바뀌었어요 → 데이터 폴더 · 백업 설명이 바뀌었으면 README',
  },
  {
    // 화면 스타일: 디자인 시스템 문서의 항목 · 근거 줄(토큰 표 · 미리보기 모양 · 상태 표 값은 앱 CSS에서 저절로 따라온다)
    when: (p) => /^web\/src\/styles\/.+\.css$/.test(p),
    docs: ['docs/design-system.data.mjs'],
    what: '화면 스타일이 바뀌었어요 → 부품 모양 · 규칙이 바뀌었으면 docs/design-system.data.mjs(항목 · 규칙 문장 · 근거 표시 · 바뀐 것 한 줄)를 고치고 npm run build:docs. 근거 줄 · 토큰 표 · {{선택자|속성}} 값은 저절로 따라온다',
  },
  {
    // 정책(한도 · 기간 · 보내는 것 · 미정 사항)이 들어 있는 곳
    when: (p) => /^(server\/.*\.js|rag\/.*|web\/src\/ui\/\w+Logic\.js|web\/src\/api\.js|docs\/launch-notes\.md)$/.test(p),
    docs: ['docs/service-policy.data.mjs'],
    what: '정책이 들어 있는 파일이 바뀌었어요 → 한도 · 기간 · 동작이 바뀌었거나 정하지 않은 것(확인 필요 · 미정)이 생기거나 정해졌으면 docs/service-policy.data.mjs(규칙 · 근거 표시 · 표시 · 바뀐 것 한 줄)를 고치고 npm run build:docs. 근거 줄은 저절로 따라온다',
  },
  {
    // 구조 · 기술 · 범위 · 작업 방식이 적히는 곳: 새 스펙, 의존성 · 명령, 출시 때 미룬 것, 작업 규칙
    when: (p) => /^(docs\/superpowers\/specs\/.+\.md|package\.json|docs\/launch-notes\.md|CLAUDE\.md)$/.test(p),
    docs: ['docs/decisions.md'],
    what: '구조 · 기술 · 범위 · 작업 방식이 바뀌었을 수 있어요 → 새 결정이면 docs/decisions.md 맨 아래에 한 줄(날짜 · 결정 · 이유 · 근거, 이유가 적힌 곳이 없으면 "기록 없음", 기존 줄은 지우지 않는다)',
  },
];

function git(args, cwd) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

try {
  let input = {};
  try {
    input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {}

  const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

  // 커밋되지 않은 변경(스테이지 포함)과 새 파일
  const paths = git(['status', '--porcelain', '--untracked-files=all'], cwd)
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  const changed = new Set(paths);

  const hits = [];

  // ── 문서 자동 반영(디자인 시스템 · 서비스 정책) ──
  // 화면 파일 · 정책이 든 파일 · 두 문서의 데이터 · 생성기가 바뀌었으면 문서를 다시 만든다(미리보기 · 토큰 표 · {{선택자|속성}} 값 · 근거 줄이 따라온다).
  // 만들기가 실패하면(근거 표시나 CSS 값을 못 찾음) 알린다. 규칙 글은 저절로 고치지 않는다(아래 RULES 가 알린다).
  const SCREEN = /^web\/(index\.html$|src\/(styles|ui|three)\/)|^docs\/(design-system|screen-definition)\.data\.mjs$|^scripts\/(design-system|doc-kit|screen-definition)\//;
  // 서비스 정책 문서의 근거가 가리키는 곳: 서버 · 관제탑 · 요청 · 문서 · 정책 데이터와 생성기
  const POLICY = /^(server\/.*\.js|rag\/.*\.py|web\/src\/api\.js|README\.md|DESIGN\.md|docs\/launch-notes\.md|docs\/superpowers\/specs\/.+\.md|docs\/service-policy\.data\.mjs|scripts\/service-policy\/.+)$/;
  if (paths.some((p) => (SCREEN.test(p) || POLICY.test(p)) && !TEST.test(p))) {
    try {
      execFileSync(process.execPath, ['scripts/build-docs.mjs'], { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
    } catch (e) {
      const out = String(e.stderr || e.message);
      const msg = /^\w*Error: (.+)$/m.exec(out)?.[1] ?? out.slice(0, 200);
      hits.push({ what: `문서를 다시 만들지 못했어요 → ${msg.trim()} (메시지 앞에 적힌 문서의 데이터 파일 docs/design-system.data.mjs · docs/service-policy.data.mjs 에서 근거 표시 · {{선택자|속성}}을 고치고 npm run build:docs)`, shown: 'scripts/build-docs.mjs' });
    }
    // 이번 변경으로 CSS에 새로 생긴 클래스가 디자인 시스템 데이터 어디에도 없으면 알린다(새 부품이 문서에서 빠지지 않게)
    try {
      const added = new Set();
      for (const f of paths.filter((p) => /^web\/src\/styles\/.+\.css$/.test(p))) {
        let before = '';
        try {
          before = git(['show', `HEAD:${f}`], cwd);
        } catch {}
        const now = readFileSync(join(cwd, f), 'utf8');
        const cls = (t) => new Set([...t.replace(/\{[^{}]*\}/g, '{}').matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
        const old = cls(before);
        for (const c of cls(now)) if (!old.has(c)) added.add(c);
      }
      const data = readFileSync(join(cwd, 'docs/design-system.data.mjs'), 'utf8');
      const missing = [...added].filter((c) => !new RegExp(`[.\\s"'\`]${c.replace(/-/g, '\\-')}(?![\\w-])`).test(data));
      if (missing.length) hits.push({ what: `CSS에 새로 생긴 클래스가 디자인 시스템 문서에 없어요(${missing.map((c) => '.' + c).join(', ')}) → 새 부품이면 docs/design-system.data.mjs 에 항목을 더하거나 기존 항목에 넣기`, shown: 'web/src/styles/' });
    } catch {}
  }
  for (const rule of RULES) {
    const files = paths.filter((p) => rule.when(p) && !TEST.test(p));
    if (!files.length || rule.docs.some((d) => (d.endsWith('/') ? paths.some((p) => p.startsWith(d)) : changed.has(d)))) continue;
    const shown = files.slice(0, 5).join(', ') + (files.length > 5 ? ` 외 ${files.length - 5}개` : '');
    hits.push({ what: rule.what, shown });
  }
  if (hits.length === 0) process.exit(0);

  // 같은 변경 상태에는 한 번만 알린다
  const watched = [...new Set(paths.filter((p) => RULES.some((r) => r.when(p)) && !TEST.test(p)))].sort();
  let diff = '';
  try {
    diff = git(['diff', 'HEAD', '--', ...watched], cwd);
  } catch {}
  const sig = createHash('sha1').update(watched.join('\n')).update(diff).digest('hex');
  const mark = join(tmpdir(), `spacelog-doc-sync-${input.session_id || 'nosession'}.txt`);
  if (existsSync(mark) && readFileSync(mark, 'utf8') === sig) process.exit(0);
  writeFileSync(mark, sig);

  const reason =
    '짝 문서가 그대로예요. CLAUDE.md "바뀌면 같이 고칠 것" 표를 보고 확인하세요.\n' +
    hits.map((h) => `- ${h.what} (바뀐 파일: ${h.shown})`).join('\n') +
    '\n문서와 상관없는 변경(리팩터링 · 내부 동작 등)이면 고치지 말고, 그렇다고 사용자에게 한 줄로 알린 뒤 끝내세요.';

  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
} catch {
  // 훅이 실패해도 작업을 막지 않는다
  process.exit(0);
}
