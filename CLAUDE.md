# spaceLog

기록(글 · 링크 · 파일 · 이미지)을 "별"로, 카테고리를 "행성"으로 보여 주는 개인용 우주 아카이브. 내 컴퓨터에서 도는 로컬 웹 앱이다.

- 개인 프로젝트다(혼자 작업). 범위는 웹 하나. 탐사선 · 수집 앱은 만들지 않는다.
- 설치 · 실행 · 데이터 폴더 · 챗봇(화면 이름 "관제탑") · 체험판 배포는 `README.md`에 있다.
- 실제 서비스로 출시할 때 다시 볼 결정은 `docs/launch-notes.md`에 모은다.
- 지금까지 정한 서비스 정책(한도 · 기간 · 동작 · 미정)은 `docs/service-policy.md`(+ 같은 내용의 `.html`)에 있다. 실제 앱 기준이고, 카드마다 저장소 근거(파일:줄 범위, DESIGN.md 미정 사항은 ID)가 붙는다. 근거 없는 내용은 넣지 않는다. 내용은 `docs/service-policy.data.mjs`에서만 고치고 `npm run build:docs`로 두 파일을 만든다.
- 화면을 만들 때 찾아보는 디자인 시스템(부품 명세서: 토큰 · 부품 · 규칙, 실제 부품 미리보기 · 상태 표)은 `docs/design-system.html`(+ `.md`)에 있다. 원본은 DESIGN.md이고, 정책 문서와 같은 근거 규칙으로 `docs/design-system.data.mjs`에서 만든다. 미리보기는 앱 CSS를 그대로 써서 그리고(`scripts/design-system/`), 상태 표의 값은 문서를 연 브라우저가 그림에서 바로 잰다. 미리보기의 구조 · 문구는 앱에서 그대로 가져온다(지어내지 않는다).
- 화면의 모양 · 동작 · 문구 규칙은 `DESIGN.md`에 있다. **화면을 만들거나 고치기 전에 DESIGN.md 0장의 읽는 순서를 따른다.**

## 구조

| 폴더 | 내용 |
|---|---|
| `web/` | 화면. Vite + 바닐라 JS + three.js r128. `src/ui/`(화면), `src/styles/`(CSS, 토큰은 `tokens.css`), `src/three/`(3D), `src/test/`(vitest) |
| `web/demo/` | 체험판: 서버 대신 브라우저 안 가짜 서버(`mockApi.js`)와 심는 데이터(`seed.js`) |
| `server/` | Fastify + better-sqlite3. 화면과 `/api`를 함께 제공. 테스트는 `server/test/` |
| `rag/` | 챗봇 서버(Python, OpenAI). Node 서버가 함께 켜고 끈다 |
| `docs/design/` | DESIGN.md에 쓰는 화면 캡처 |
| `docs/research/ab-test/` | 비교 테스트 화면(`npm run build:abtest`로 다시 만든다) |
| `docs/superpowers/` | 기능별 스펙 · 계획 문서 |
| `docs/launch-notes.md` | 출시(여러 사용자 · 배포) 때 고칠 것. 지금은 개인용이라 미뤄 둔 결정 |
| `docs/service-policy.md` · `.html` · `.data.mjs` | 서비스 정책 문서(서비스 담당자용, 실제 앱 기준). 내용은 `.data.mjs` 하나에 두고 두 파일을 만든다 |
| `docs/design-system.md` · `.html` · `.data.mjs` | 디자인 시스템 문서(화면을 만드는 사람용). 부품 명세서 형식, 만드는 법은 `scripts/design-system/` |

## 명령어

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 화면(5173) + 서버(4747) 개발 모드. **실제 데이터 폴더 `~/spaceLog`를 쓴다** |
| `npm test` | vitest (web · server) |
| `npm run rag:test` | 챗봇 파이썬 테스트(OpenAI를 부르지 않는다) |
| `npm run demo` | 가짜 데이터로 진짜 서버를 4848에 띄운다(`~/spaceLog-demo`). 화면 확인은 이걸로 한다 |
| `npm run build:demo` · `preview:demo` | 서버 없는 체험판 빌드 · 미리보기(4850) |
| `npm run deploy:demo` | 체험판을 Vercel에 올린다(밖으로 나가는 일이라 허락받고 한다) |
| `npm run build:abtest` | 비교 테스트용 `universe.html` 다시 만들기 |
| `npm run build:docs` | 문서 두 개(서비스 정책 · 디자인 시스템)를 각 `.data.mjs`로 `.html` · `.md` 함께 만든다(`scripts/build-docs.mjs`) |

## 작업 규칙

- **`web/` · `server/`를 고치기 전에** 어느 파일을 어떻게 바꿀지 먼저 보여 주고 허락받는다. abtest · 체험판 빌드도 같다.
- **커밋 · push는 허락받은 뒤에만.** 바뀐 것을 보여 주고 승인받는다. 승인받으면 브랜치 · PR 없이 `master`에 바로 올린다. 서브에이전트도 같다.
- **새 기능은 실제 앱과 체험판 둘 다에 넣는다.** 서버 요청을 더하면 `web/demo/mockApi.js`에 같은 요청을, 보여 줄 데이터가 필요하면 `web/demo/seed.js`에 더한다.
- **짝 화면을 먼저 묻는다.** PC↔모바일(760px 이하), 홈↔우주에 같이 걸릴 만한 변경이면 시작 전에 범위를 확인한다.
- 의문점이 있으면 먼저 묻고, 답을 받은 뒤 최종 답을 낸다.
- 서버를 띄워 확인할 때는 내가 띄운 프로세스만 끈다. 개발 포트(4747 · 4748 · 5173)와 실제 데이터 폴더는 건드리지 않고 다른 포트 · 임시 폴더를 쓴다.
- 값(색 · 서체 · 간격)은 `tokens.css`에 있는 것만 쓴다. 새 값이 필요하면 토큰을 더하고 DESIGN.md 3장에 적는다.

## 바뀌면 같이 고칠 것

코드를 고친 작업은 같은 작업 안에서 아래 짝도 고친다. 짝을 고친 것도 코드와 함께 보여 주고 같은 커밋에 넣는다.

| 이게 바뀌면 | 이것도 고친다 |
|---|---|
| 화면에 보이는 것(`web/src/styles` · `ui` · `three`, `web/index.html`) | `DESIGN.md` 해당 장 + 15장 변경 이력(아래 "DESIGN.md를 앱과 맞춰 두기"), 그림이 달라졌으면 `docs/design/` 캡처 |
| 서버 요청 · 응답(`server/*.js`의 `/api`) | `web/src/api.js`, 체험판 `web/demo/mockApi.js`(보여 줄 데이터는 `seed.js`), DESIGN.md 7장 |
| DB 칸 · 데이터 저장 방식(`server/db.js` 등) | README "데이터가 저장되는 곳" · "백업"(사용자가 알아야 하면) |
| npm 스크립트(`package.json`) | 이 파일 "명령어" 표, README |
| 최상위 폴더를 새로 만들거나 없앰 | 이 파일 "구조" 표 |
| 관제탑 서버(`rag/`) · 설치 · 실행 방법 | README |
| 출시 때 다시 볼 결정(개인용이라 미룬 것) | `docs/launch-notes.md` |
| 기능 하나를 새로 만듦 | `docs/superpowers/specs/`에 스펙 한 장 |
| 정책(한도 · 기간 · 동작 · 보내는 것 · 미정 사항)이 바뀜: `server/` · `rag/` · `web/src/ui/*Logic.js` · `web/src/api.js` · `docs/launch-notes.md` | `docs/service-policy.data.mjs`(해당 카드 · 근거 줄 범위 · 기준 커밋 · 바뀐 것 한 줄) → `npm run build:docs`로 `.md` · `.html`을 다시 만든다 |
| 화면 스타일(`web/src/styles/*.css`, 특히 `tokens.css`) · 부품 모양 · 문구 규칙 | `docs/design-system.data.mjs`(해당 항목 · 근거 줄 범위 · 기준 커밋 · 바뀐 것 한 줄) → `npm run build:docs`. 토큰 표 · 미리보기 모양 · 상태 표 값은 저절로 따라온다 |

빠뜨림을 잡는 장치는 둘이다.

- **훅(`.claude/hooks/doc-sync-check.mjs`)**: 위 표의 앞쪽 파일이 바뀌었는데 짝이 그대로인 채 끝내려 하면 한 번 알려 준다. 같은 상태에서는 다시 알리지 않는다. 짝과 상관없는 변경(리팩터링 · 내부 동작)이면 그렇다고 사용자에게 한 줄로 말하고 끝낸다. 표를 고치면 훅의 `RULES`도 고친다.
- **테스트(`web/src/test/docSync.test.js`, `npm test`)**: 놓치면 안 되는 것은 실패로 막는다. 서버의 모든 `/api` 요청이 `api.js`에 있는지, `api.js`의 모든 메서드가 체험판에 있는지, DESIGN.md 맨 위 버전이 15장 마지막 이력과 같은지, 모든 npm 스크립트가 문서에 있는지, 서비스 정책 · 디자인 시스템 문서가 각 데이터 파일로 만든 것과 같고 근거가 있는 파일 · 줄 · 미정 ID를 가리키는지. 체험판의 응답 모양은 `demoApi.test.js`가 실제 서버와 맞대어 본다.

두 장치는 빠뜨림만 잡는다. 문서 내용이 맞는지는 바뀐 것을 보여 줄 때 함께 확인받는다.

## DESIGN.md를 앱과 맞춰 두기

DESIGN.md는 지금 돌아가는 앱의 설명서다. 앱과 다르면 앱이 맞고 문서를 고친다. **화면에 보이는 것이 바뀌는 작업은 같은 작업 안에서 DESIGN.md도 고친다.**

고쳐야 하는 변경:

- 새 화면 · 새 부품 · 새 기능
- 배치, 크기, 색, 선, 그림자, 토큰
- 화면에 나오는 문구(버튼, 토스트, 빈 상태, 확인 창)
- 누르거나 키를 눌렀을 때의 동작, 상태, 모션
- 좁은 화면(760px 이하) · 터치에서 달라지는 것
- 화면이 쓰는 데이터 · 요청(7장)

고치지 않아도 되는 변경: 화면이 그대로인 리팩터링, 서버 내부 동작, 테스트, 빌드 설정.

고치는 법:

1. 바뀐 내용을 해당 장에 반영한다: 토큰 3장, 공통 규칙 4장, 부품 5장, 화면 6장, 데이터 7장, 3D 8장, 모션 9장, 극단적인 경우 10장, 확인 목록 11장, 문구 12장, 자산 13장.
2. 정해진 미정 사항은 14장에서 지우고, 새로 생긴 것은 더한다.
3. 15장 변경 이력에 한 줄을 더하고(작은 변경은 끝자리를, 기능 하나가 새로 생기면 가운데 자리를 올린다) 문서 맨 위의 버전 · 날짜를 맞춘다(다르면 `npm test`가 실패한다).
4. 캡처(`docs/design/*.png`)가 달라졌으면 다시 찍거나, 못 찍었으면 어느 캡처가 낡았는지 사용자에게 알리고 DESIGN.md 13장 "아직 찍지 않은 캡처"에 적는다. 화면 파일을 고쳤는데 캡처가 하나도 안 바뀌었으면 훅이 한 번 묻는다.
5. 문서의 말투를 따른다: "~한다 / ~하지 않는다"로 단정하고, 헷갈리기 쉬운 규칙에는 까닭을 붙인다.
6. DESIGN.md 변경은 코드 변경과 함께 보여 주고 같은 커밋에 넣는다.

화면 파일을 고치고 DESIGN.md를 안 고친 채 끝내려 하면 위의 훅이 한 번 알려 준다.
