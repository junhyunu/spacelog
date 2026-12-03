// 문서 만들기: 문서마다 데이터 파일 하나로 HTML · Markdown 두 파일을 함께 만든다.
//   npm run build:docs
//   - 서비스 정책:   docs/service-policy.data.mjs → docs/service-policy.html · .md (서비스 담당자용, scripts/service-policy/)
//   - 디자인 시스템: docs/design-system.data.mjs  → docs/design-system.html · .md  (화면을 만드는 사람용, scripts/design-system/)
//   - 화면정의서:   docs/screen-definition.data.mjs → docs/screen-definition.html · .md (개발 전달용, scripts/screen-definition/)
// 모두 문서 키트(scripts/doc-kit/)의 양식을 쓴다: 서비스 정책은 글 문서 층, 디자인 시스템 · 화면정의서는 그림 문서(화면정의서) 층.
// 모두 근거를 '파일@찾을 글자'로 적고 만들 때 줄 번호로 푼다. 글자를 못 찾으면 만들기가 멈춘다.
// 문서가 데이터와 같은지는 web/src/test/docSync.test.js 가 본다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { designSystemMd } from './design-system/build.mjs';
import { designSystemHtml } from './design-system/doc.mjs';
import { screenDefinitionDoc } from './screen-definition/build.mjs';
import { buildServicePolicyDoc } from './service-policy/build.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const docPath = (name) => path.join(ROOT, 'docs', name);
const loadData = async (file) => import(`${pathToFileURL(docPath(file)).href}?t=${Date.now()}`);

/* ======================= 서비스 정책 ======================= */
// 주제 → 카드 → 번호 규칙("~입니다"). 정하지 않은 것만 확인 필요 · 미정으로 표시한다.
export async function buildPolicy() {
  return buildServicePolicyDoc(await loadData('service-policy.data.mjs'));
}

/* ======================= 디자인 시스템 ======================= */
// 항목 하나 = 기능 판 하나(화면정의서 양식). HTML 은 scripts/design-system/doc.mjs, Markdown 은 build.mjs.
export async function buildDesignSystem() {
  const data = await loadData('design-system.data.mjs');
  const { md, cards, counts } = designSystemMd(data);
  return { html: designSystemHtml(data).html, md, cards, counts };
}

/* ======================= 화면정의서 ======================= */
// 화면 하나 = 기능 판 하나. 원본은 DESIGN.md 6장, 캡처는 docs/screen-definition/.
export async function buildScreenDefinition() {
  return screenDefinitionDoc(await loadData('screen-definition.data.mjs'));
}

/** 만들 문서들: [이름, 만드는 함수, html 경로, md 경로, 데이터 경로] */
export const DOCS = [
  ['서비스 정책', buildPolicy, docPath('service-policy.html'), docPath('service-policy.md'), docPath('service-policy.data.mjs')],
  ['디자인 시스템', buildDesignSystem, docPath('design-system.html'), docPath('design-system.md'), docPath('design-system.data.mjs')],
  ['화면정의서', buildScreenDefinition, docPath('screen-definition.html'), docPath('screen-definition.md'), docPath('screen-definition.data.mjs')],
];

const COUNT = { ok: '확정', mid: '확인 필요', check: '확인 필요', open: '미정' };

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [name, build, htmlPath, mdPath, dataPath] of DOCS) {
    if (!fs.existsSync(dataPath)) {
      console.log(`${name}: 데이터 파일이 없어 건너뛰어요(${path.relative(ROOT, dataPath)})`);
      continue;
    }
    const { html, md, cards, counts } = await build();
    fs.writeFileSync(htmlPath, html);
    fs.writeFileSync(mdPath, md);
    // 확정 수는 세지 않는다(두 문서 모두 확정 표시를 두지 않는다)
    const c = Object.entries(counts).filter(([k]) => k !== 'ok').map(([k, v]) => `${COUNT[k] ?? k} ${v}`).join(' · ');
    console.log(`${name}: ${path.relative(ROOT, htmlPath)} · .md 를 만들었어요(${{ '디자인 시스템': '항목', '화면정의서': '화면' }[name] ?? '규칙'} ${cards}개: ${c})`);
  }
}
