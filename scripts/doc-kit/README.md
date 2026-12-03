# 문서 키트

서비스 정책 · 디자인 시스템 · 화면정의서 같은 내부 문서를 **같은 모양**으로 만드는 틀이다. 모양은 서비스 담당자가 준 예시 문서 두 장(서비스 정책 · 화면정의서)을 그대로 옮긴 것이고, 이 폴더의 CSS · 스크립트는 고치지 않는다.

만든 문서는 **HTML 파일 한 장**이다. 스타일과 스크립트가 다 들어 있어 브라우저로 열기만 하면 된다. 왼쪽 목차, 찾기, 라이트 · 다크, 근거 스위치(평소엔 숨김), 좁은 화면, 인쇄가 저절로 된다.

## 들어 있는 것

| 파일 | 하는 일 |
|---|---|
| `kit.css` · `kit.js` | 모든 문서 공통: 바탕 · 왼쪽 목차 · 상태 배지 · 화면 문구 · 근거 · 표 · 링크 복사 · 접기 · 좁은 화면 · 인쇄 · 라이트/다크 |
| `policy.css` · `policy.js` | **글 문서 층**: 주제 판(01) → 카드(1-1) → 번호 규칙, 찾기 · 상태 거르기. 서비스 정책처럼 읽는 문서 |
| `screen.css` · `screen.js` | **그림 문서 층**: 기능 판 · 캡처 뷰어(탭) · 블록 · 번호 정책 · 정해야 할 것(완료 체크) · 문서/구현 비교. 화면정의서 · 디자인 시스템처럼 그림이 있는 문서 |
| `kit.mjs` | 문서 한 장을 만드는 함수 `docHtml`, 근거 칩 `srcHtml`, 근거 풀기 `anchorLine`, 상태 이름 `FLAG` · `BADGE`, `esc` |
| `example-policy.mjs` | 최소 예: 글 문서 한 장(주제 1 · 카드 1 · 규칙 1) |

## 어떻게 돌아가나

```
데이터 파일(문서 내용)  →  생성기(내용을 HTML 조각으로)  →  docHtml(키트로 감싸 한 장)  →  docs/○○.html
docs/○○.data.mjs            scripts/○○/build.mjs              scripts/doc-kit/kit.mjs
```

- **데이터 파일**: 문장 · 표 · 근거만 적는다. 문서를 고칠 때는 여기만 고친다.
- **생성기**: 데이터를 양식의 마크업(아래 "양식의 뼈대")으로 바꾸고 `docHtml`에 넘긴다.
- **근거**: `'파일@찾을 글자'`(+n이면 그 줄부터 n줄 더)로 적으면 `anchorLine`이 만들 때 `파일:줄`로 바꾼다. 코드가 밀려도 글자로 다시 찾으므로 근거가 저절로 맞는다. 글자를 못 찾으면 만들기가 멈춘다.
- **상태 표시**: 확정은 표시하지 않는다. 정하지 않은 것만 `확인 필요`(문서와 코드가 다르거나 정했다는 기록이 없음) · `미정`(정하지 않았다고 적힌 것)으로 표시한다. 모든 문서에서 같은 이름 · 같은 색이다.

## 이 저장소에서

| 문서 | 층 | 데이터 | 생성기 |
|---|---|---|---|
| 서비스 정책 | 글(`policy`) | `docs/service-policy.data.mjs` | `scripts/service-policy/build.mjs` |
| 디자인 시스템 | 그림(`screen`) | `docs/design-system.data.mjs` | `scripts/design-system/doc.mjs`(+ 미리보기 `ds.css` · `ds.js`) |

`npm run build:docs`가 두 문서를 다시 만든다. 문서가 데이터와 같은지는 `npm test`가 본다.

## 다른 프로젝트에서 쓰기

1. **폴더 복사**: `scripts/doc-kit/`을 그 프로젝트의 같은 자리에 통째로 복사한다. Node만 있으면 되고 따로 설치할 것은 없다.
2. **예제 돌려 보기**: `example-policy.mjs`의 근거(`server/upload.js@MAX_FILE`)를 그 프로젝트에 있는 파일 · 글자로 바꾸고, 저장소 맨 위에서 `node scripts/doc-kit/example-policy.mjs`를 돌린다. `docs/example-policy.html`이 생기면 브라우저로 열어 본다.
3. **내 문서 만들기**: 예제를 `scripts/○○/build.mjs`로 복사해 내용을 데이터 파일로 빼고 고친다.
   - 글로 읽는 문서는 `layer: 'policy'`, 그림이 있는 문서는 `layer: 'screen'`
   - `brand`(서비스 이름 글자), `brandSub`(문서 이름), `themeKey`(문서마다 다른 이름: 라이트/다크를 따로 기억한다)
   - 글꼴: `fontHref`로 Pretendard CSS 주소를 준다(기본은 이 저장소의 `../node_modules/…`). 인터넷이 되면 예제처럼 CDN 주소를 써도 된다.
4. **문서만의 꾸밈**은 `extraCss` · `extraJs`로 더한다(예: 디자인 시스템의 미리보기). 키트 파일은 고치지 않는다. 고치면 문서마다 모양이 달라진다.
5. (선택) `npm` 명령으로 묶고, 만든 결과가 데이터와 같은지 테스트로 지킨다. 이 저장소의 `scripts/build-docs.mjs` · `web/src/test/docSync.test.js`가 그 예다.

## 양식의 뼈대

**글 문서(policy)**: `example-policy.mjs`가 가장 짧은 예다.

```
header.cover            표지: .cover-kind · h1 · .cover-lead · dl.cover-stats · .how(읽는 법) · .cover-meta
section.topic#주제       주제 판: header.topic-head.plate > .plate-id(01) · .plate-main(h2 · .plate-cards · .plate-meta) · .card-counts
  article.card#카드      카드: header.card-head(h3 > .cno 1-1) · ol.rules > li.rule[data-st] > .rno + p(문장 + 근거)
                         · .folds > details.fold(덧붙임) · section.part.part-diff(확인이 필요한 곳)
section.topic.kind-sum-sec  모아 보기(한도 · 정하지 않은 것 등): header.topic-head.plate.kind-sum + .tbl > table
```

**그림 문서(screen)**: `scripts/design-system/doc.mjs`가 예다.

```
section.cover           표지: .cover-kicker · h1 · .cover-lead · dl.cover-stats(data-count) · .cover-how · .cover-meta
article.feature.kind-feature#기능   기능 판
  header.plate          .plate-id(F-01) · .plate-main(h2 · p.summary · p.meta) · .plate-counts(.tag.tag-open / .tag.tag-check)
  .devsum               개발 요약: dl(개수) · details.devsum-code(근거로 든 코드 파일)
  .viewer               그림: .viewer-bar(.shot-tabs > button.shot-tab[data-shot]) · .viewer-body(.stages > figure.stage[data-shot] · .legends > ol.legend[data-shot])
  .blocks               블록: section.blk(한 칸) · .blk.half(반 칸) · .blk.policy(ol.rules-n 번호 정책)
  section.decide        정해야 할 것: ol.issues > li.issue.issue-open|issue-check[data-key] > label.done-box + details
article.feature.kind-page   묶음 머리 · 모아 보기
```

상태 이름 · 색: 확인 필요 = `b-diff`(글 문서) · `tag-check`(그림 문서), 미정 = `b-open` · `tag-open`. 근거 칩은 `srcHtml([...])`, 스위치와 상관없이 늘 보이게 하려면 `srcHtml([...], true)`.

## 원본

- 예시 문서: `docs/example/`(서비스 담당자가 준 것, git에서 뺐다)
- `kit.css` = 두 예시 CSS의 같은 앞부분(733줄), `policy.css` · `screen.css` = 각 예시의 나머지, `kit.js` = 두 예시에 똑같이 들어 있는 공통 스크립트, `policy.js` · `screen.js` = 각 예시의 문서 스크립트
- 예시와 다르게 둔 것: 로고 그림 대신 서비스 이름 글자, 글꼴 주소, `policy.js` 한 줄(모아 보기 판을 `kind-sum-sec` 클래스로 알아본다)
