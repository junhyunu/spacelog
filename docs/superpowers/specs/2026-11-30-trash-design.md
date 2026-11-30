# 휴지통 — 설계

- 날짜: 2026-11-30
- 화면 규칙: DESIGN.md v0.8.0 4-10 · 6장 "휴지통"
- 출시 때 바꿀 점: `docs/launch-notes.md` 1 · 2

## 왜

별을 실수로 지우면 되돌릴 방법이 없었다. 지우기 확인 창은 있었지만, 같은 창을 자주 보면 읽지 않고 누르게 된다. 그래서 묻는 대신 되돌릴 수 있게 한다.

## 정한 것

| 항목 | 결정 |
|---|---|
| 방식 | 지우면 행을 지우지 않고 `stars.deleted_at`을 적는다(소프트 삭제). 보관함 파일 · 첨부 행은 그대로 둔다 |
| 기간 | 30일. 서버를 켤 때와 켜 둔 동안 하루에 한 번, 지난 것을 영구 삭제한다(`purgeExpiredTrash`) |
| 범위 | 별만. 행성은 휴지통에 넣지 않는다 |
| 행성을 별과 함께 지우기 | 별은 휴지통으로, `deleted_from`에 행성 이름을 남기고 `planet_id`는 미분류로(외래 키). 되살리면 미분류로 |
| 휴지통에만 별이 남은 행성 | 빈 행성으로 본다. 지우면 그 별들을 미분류에 맡긴다 |
| 행성 합치기 · 옮기고 지우기 | 휴지통의 별도 함께 옮긴다(되살리면 합친 행성으로) |
| 읽기 | 별을 읽는 모든 질의에 `deleted_at IS NULL`. 목록 · 하나 · 개수 · 잠든 별 · 알림 끈 별 · 관제탑(색인 · 출처 · 저장한 답) |
| 고치기 | 휴지통의 별은 PATCH · 봤음 · 옮기기 · 알림 끄기를 받지 않는다(404 또는 건너뜀) |
| 관제탑 색인 | 휴지통으로 옮길 때 지울 목록(`rag_removals`)에 적고 `rag_status` 행을 지운다. 되살리면 새 별처럼 다시 읽는다 |
| 되살리기 | `deleted_at` · `deleted_from`을 비우고 `seen_at`을 지금으로(바로 잠든 별이 되지 않게) |
| 같은 파일 | 지문(SHA-256) 비교는 `server/files.js` `hashState` 한 곳. 휴지통의 별에 있으면 `in_trash`. 저절로 되살리지 않는다 |
| 화면 | 하나 지우기는 묻지 않고 [되돌리기] 토스트. 여러 개는 노랑 확인 창. 영구 삭제 · 비우기만 핑크 |

## 요청

| 요청 | 응답 |
|---|---|
| `DELETE /api/stars/:id` | 204(휴지통으로). 없거나 이미 휴지통이면 404 |
| `POST /api/stars/delete { ids }` | `{ deleted }` 휴지통으로 옮긴 수 |
| `GET /api/trash` | `{ days, stars }` 별마다 `deleted_at` · `deleted_from` · `purge_at` |
| `POST /api/trash/restore { ids }` | `{ restored, unsorted }` |
| `POST /api/trash/purge { ids }` | `{ purged }` 휴지통의 별만 |
| `POST /api/trash/empty` | `{ purged }` |
| `GET /api/summary` | `trash` 칸을 더했다 |

## DB

판 7: `stars.deleted_at TEXT`, `stars.deleted_from TEXT`, 색인 `stars_deleted`. 옮기기 전에 `spacelog.db.bak-7`로 백업한다.

## 체험판

`web/demo/mockApi.js`가 같은 규칙을 따른다. `seed.js`의 `TRASHED` 3개(원래 행성이 지워진 것 1개)를 심는다. `scripts/demo.mjs`도 같은 3개를 만든 뒤 지운다.

## 테스트

- 서버: `server/test/trash.test.js`(목록 · 빠짐 · 되살리기 · 영구 삭제 · 30일 · 색인), `files.test.js`(`in_trash`), 지우기 테스트들은 "휴지통으로"에 맞게 고쳤다.
- 화면: `trashLogic.test.js`, `saveLogic.test.js`(`in_trash` 문구), `demoApi.test.js`(실제 서버와 휴지통 응답 맞대기).
