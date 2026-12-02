# spaceLog 서비스 정책

> 이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.

서비스 담당자를 위한 정책 모음입니다. 실제 앱 기준이고, 여기 적힌 것은 지금 앱이 그대로 동작하는 규칙입니다. 정하지 않은 것만 따로 표시합니다.

- **확인 필요**: 앱에서 돌아가지만 정했다는 기록이 없거나 문서와 코드가 다른 것
- **미정**: 저장소에 아직 정하지 않았다고 적힌 것

기준 커밋 `7e4f264 2026-12-02` · 규칙 74개 · 확인 필요 0 · 미정 3

## 정하지 않은 것

| 표시 | 규칙 | 정할 것 |
|---|---|---|
| 미정 | [큰 파일 미리 확인](#launch-dup-pre) | 화면이 지문을 먼저 계산해 묻고, 없을 때만 올리는 방식을 쓸지. launch-notes에 "선택"으로 적혀 있다. 쓰더라도 최종 판단은 서버가 받은 바이트로 한다. |
| 미정 | [휴지통 파일과 용량](#launch-trash-quota) | 출시 때 휴지통의 파일도 사용자 용량에 넣을지. |
| 미정 | [관제탑 사용량 · 요금](#launch-chat-cost) | 사용자별 사용량 한도와 요금 정책. |

## 핵심 숫자

| 숫자 | 뜻 |
|---|---|
| [**500MB**](#star-size) | 파일 하나 최대 크기 |
| [**50개**](#star-attach) | 별 하나의 첨부(파일 + 링크) 최대 개수 |
| [**2만 자**](#star-memo) | 메모(본문) 최대 길이 |
| [**40자**](#star-name) | 사람이 직접 쓰는 별 이름 최대 길이 |
| [**20자**](#planet-name) | 행성 이름 · 한 줄 설명 최대 길이 |
| [**30일**](#trash-keep) | 휴지통에 머무는 기간 (지나면 영구 삭제) |
| [**14일**](#remind-what) | 잠든 별 기본 기준 (7 · 14 · 30일 · 끄기) |
| [**2,000자**](#chat-question) | 관제탑 질문 최대 길이 |
| [**6개**](#chat-ask-send) | 이어 묻기로 함께 보내는 같은 대화의 최근 메시지 |
| [**760px**](#device-narrow) | 좁은 화면 기준 |

<details><summary>숫자 더 보기 13개</summary>

| 숫자 | 뜻 |
|---|---|
| [**200자**](#star-name) | 자동으로 붙는 별 이름 · 파일 이름 · 링크 제목 최대 길이 |
| [**3초**](#star-link) | 링크 제목을 가져오는 제한 시간 |
| [**0.6초**](#star-memo-save) | 메모 입력을 멈춘 뒤 저장까지 |
| [**320px**](#star-image) | 이미지 축소본 긴 변 |
| [**500개**](#star-bulk) | 한 번에 옮기거나 지우는 별 수 (넘으면 나눠 보낸다) |
| [**50개**](#device-homelist) | 홈 목록이 한 번에 보이는 별 수 |
| [**30개**](#search-space) | 우주 별 찾기 결과 최대 개수 |
| [**24개 · 2,000개**](#device-many) | 행성마다 그리는 3D 별 · 별을 그리는 기간 안 별 수 상한 |
| [**20개**](#remind-many) | 잠든 별 화면이 한 번에 받는 수 · 블랙홀이 더 커지지 않는 수 |
| [**8개 · 200개**](#chat-range) | 관제탑 찾기 결과 별 수 · 요약할 수 있는 별 수 |
| [**0.25**](#chat-range) | 관제탑 찾기에서 버리는 점수(뜻이 비슷한 정도) 기준 |
| [**200,000자**](#chat-cannot) | 관제탑이 파일 하나에서 읽는 글자 수 |
| [**800자 · 100자**](#chat-chunk) | 관제탑이 글을 자르는 크기 · 겹치는 길이 |

</details>

## 별 · 첨부 · 기록하기

<a id="star-content"></a>

### 별에 담는 것

메모(글) · 파일 · 링크를 함께 담아 별 하나로 저장한다. 별의 종류는 첫 첨부의 종류이고, 첨부가 없으면 글이다.

근거: `web/src/ui/saveLogic.js:2` · `server/files.js:228-233` · `server/stars.js:47-50`

<a id="star-size"></a>

### 파일 크기 · 500MB

파일 하나에 500MB까지다. 넘는 파일은 그 파일만 빼고 별을 띄우고, “500MB보다 큰 파일은 담을 수 없어요”처럼 이유를 알린다.

근거: `server/app.js:18` · `server/files.js:177` · `web/src/ui/saveLogic.js:7` · `web/src/ui/saveLogic.js:15` · `README.md:180`

<a id="star-attach"></a>

### 첨부 개수 · 50개

별 하나에 파일과 링크를 합쳐 50개까지다. 넘으면 “첨부는 50개까지 담을 수 있어요”로 알린다.

근거: `server/files.js:16` · `server/files.js:287-292` · `web/src/ui/saveLogic.js:8` · `web/src/ui/saveLogic.js:16`

<a id="star-memo"></a>

### 메모 길이 · 2만 자

2만 자까지다(코드 포인트로 센다). 18,000자부터 메모 칸 아래에 글자 수를 보인다. 본문과 메모를 하나로 합칠 때 2만 자를 넘게 된 예전 별은 그대로 두고 보여 주며, 고칠 때만 한도를 적용한다.

근거: `server/stars.js:11` · `server/stars.js:177-182` · `web/src/ui/detailLogic.js:5` · `web/src/ui/detailLogic.js:116` · `docs/superpowers/specs/2026-11-25-memo-unify-design.md:61`

<a id="star-memo-save"></a>

### 메모 저장 · 0.6초

저장 버튼 없이, 입력을 멈추고 0.6초 뒤에 저장한다.

근거: `web/src/ui/detailLogic.js:6` · `web/src/ui/detailLogic.js:211-224`

<a id="star-name"></a>

### 별 이름 · 40자 · 200자

사람이 직접 쓰는 이름(기록하기의 제목 칸 · 이름 바꾸기)은 40자까지다. 비워 두면 메모 첫 줄(40자) → 첫 파일 이름(확장자 뺌) → 첫 링크 제목 → 첫 주소 순으로 정한다. 파일 이름 · 링크 제목으로 자동으로 붙은 긴 이름은 200자까지 그대로 두고, 고칠 때만 40자 안으로 줄이게 한다.

근거: `web/src/ui/detailLogic.js:413-417` · `server/files.js:104-112` · `server/stars.js:4` · `server/stars.js:7-8`

<a id="star-link"></a>

### 링크 · 3초

http:// · https://로 시작하는 주소만 받는다. 같은 주소는 하나만 남긴다. 저장할 때 그 페이지의 제목을 3초 안에 가져오고(200자까지), 못 가져오면 주소를 제목으로 쓴다.

근거: `server/stars.js:190` · `server/files.js:75-76` · `server/linkTitle.js:87-115` · `server/linkTitle.js:1` · `README.md:179`

<a id="star-dup"></a>

### 같은 파일

파일 이름이 아니라 내용(SHA-256 지문)으로 알아본다. 살아 있는 별에 있는 파일이면 그 첨부만 빼고 “이미 있는 파일”로, 휴지통의 별에 있는 파일이면 “휴지통에 같은 파일이 있어요. 휴지통에서 되살려 주세요”로 알린다. 빼고 나서 남는 것이 없으면 별을 만들지 않는다. 빈 파일(0바이트)은 비교하지 않는다.

근거: `server/files.js:150-154` · `server/files.js:324` · `server/vault.js:64-69` · `web/src/ui/saveLogic.js:309` · `web/src/ui/saveLogic.js:379` · `README.md:188`

<a id="star-image"></a>

### 이미지로 다루는 파일 · 10가지 · 320px

png · jpg · jpeg · gif · webp · bmp · avif · tif · tiff · heic 확장자이고 브라우저가 보낸 형식도 이미지일 때만 이미지로 다루고, 긴 변 320px 축소본을 만든다. svg는 스크립트를 담을 수 있어 파일로 둔다.

근거: `server/files.js:18-19` · `server/files.js:21-24` · `server/vault.js:11` · `server/vault.js:122`

<a id="star-filename"></a>

### 파일 이름 · 200자

경로가 섞여 있으면 마지막 조각만, 제어 문자와 글자 방향을 뒤집는 문자는 빼고 저장한다. 200자를 넘으면 확장자를 남기고 자르고, 비면 `untitled`다.

근거: `server/files.js:8` · `server/files.js:26-56`

<a id="star-fav"></a>

### 자주 찾음

별마다 ☆(자주 찾음)를 켜고 끌 수 있고, 홈 목록에서 ☆ 별만 걸러 본다.

근거: `server/stars.js:62` · `server/stars.js:247-251`

<a id="star-bulk"></a>

### 한꺼번에 옮기기 · 지우기 · 500개

요청 하나에 500개까지 받는다. 화면은 고른 별을 500개씩 나눠 보내고, 앞 묶음만 처리되고 멈추면 처리된 수를 알린다.

근거: `server/stars.js:92-97` · `web/src/ui/planetLogic.js:317` · `web/src/ui/planetLogic.js:347-350`

## 행성 · 미분류

<a id="planet-name"></a>

### 행성 이름 · 설명 · 20자

이름은 1~20자, 한 줄 설명은 20자까지다. 보이지 않는 글자를 빼고 앞뒤 공백을 뗀 뒤에 센다.

근거: `server/planets.js:8` · `server/planets.js:20-21` · `server/planets.js:31` · `web/src/ui/planetLogic.js:5`

<a id="planet-look"></a>

### 행성 모습 · 16 · 10가지

색 16가지, 장식 10가지다. 새 행성은 만든 차례대로 색 · 장식을 돌려 가며 정하고, 고리는 저절로 두르지 않고 사용자가 고른다.

근거: `server/planets.js:4-5` · `server/planets.js:71-74`

<a id="planet-unsorted"></a>

### 미분류

늘 있는 잠긴 행성이다(설명 “고르지 않고 저장한 기록”). 이름 · 설명 · 모습을 바꿀 수 없고, 지우거나 다른 행성으로 합칠 수 없다. 다른 행성을 미분류로 합치거나 별을 미분류로 옮기는 것은 된다.

까닭: 분류를 귀찮아하는 사용자를 위해 행성을 고르지 않고 저장한 기록이 모이는 기본 행성을 둔다. `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:7`

근거: `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:11-12` · `server/planets.js:57-63` · `server/planets.js:213` · `server/planets.js:229-233`

<a id="planet-default"></a>

### 기록하기의 기본 행성

열려 있는 행성 패널의 행성, 없으면 미분류다. 마지막으로 저장한 행성은 쓰지 않는다.

근거: `web/src/ui/saveLogic.js:155-166` · `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:16`

<a id="planet-delete"></a>

### 별이 있는 행성 지우기

별을 다른 행성으로 옮기고 지우거나, 별과 함께 지운다. 함께 지우면 별만 휴지통으로 가고 행성은 휴지통에 들어가지 않는다. 별이 없는 행성은 그냥 지운다.

근거: `server/planets.js:252-260` · `server/planets.js:262-275` · `server/planets.js:277-283` · `web/src/ui/planetLogic.js:59-64` · `README.md:187`

<a id="planet-merge"></a>

### 행성 합치기

한 행성의 별을 다른 행성으로 모두 옮기고 원래 행성을 지운다. 그 행성에 있던 휴지통의 별도 함께 옮겨, 되살리면 합친 행성으로 돌아온다.

근거: `server/planets.js:168-177` · `server/planets.js:229-243`

## 지우기 · 휴지통

<a id="trash-keep"></a>

### 지운 별 · 30일

휴지통으로 옮겨 30일 동안 둔 뒤 저절로 영구 삭제한다. 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별 블랙홀 · 관제탑 색인에서 모두 빠진다.

까닭: 별을 실수로 지우면 되돌릴 방법이 없었다. `docs/superpowers/specs/2026-11-30-trash-design.md:9`

근거: `server/trash.js:5` · `server/trash.js:14` · `README.md:45`

<a id="trash-confirm"></a>

### 지울 때 묻기

별 하나는 묻지 않고 바로 휴지통으로 옮기고 되돌리기를 준다. 여러 개를 한꺼번에 옮길 때는 “N개를 휴지통으로 옮길까요?” “30일 동안 휴지통에서 되살릴 수 있어요.”로 한 번 묻고, 되돌릴 수 있는 일이라 확정 버튼은 노랑이다.

까닭: 같은 확인 창을 자주 보면 읽지 않고 누르게 된다. 그래서 묻는 대신 되돌릴 수 있게 한다. `docs/superpowers/specs/2026-11-30-trash-design.md:9`

근거: `web/src/ui/starActions.js:185` · `web/src/ui/starActions.js:195` · `web/src/ui/starActions.js:103` · `web/src/ui/trashLogic.js:69-77`

<a id="trash-final"></a>

### 되돌릴 수 없는 지우기

휴지통 창의 영구 삭제와 휴지통 비우기뿐이다. 확인 창에 “되돌릴 수 없어요.”를 쓰고 확정 버튼은 핑크이며, 첨부가 있으면 보관함 복사본도 함께 지워진다고 알린다.

근거: `web/src/ui/trashLogic.js:3` · `web/src/ui/trashLogic.js:55-62` · `web/src/ui/trashLogic.js:64-67`

<a id="trash-purge"></a>

### 영구 삭제 시점 · 하루 1번

30일이 지난 별을 서버를 켤 때 한 번, 켜 둔 동안 하루에 한 번 영구 삭제한다. 보관함의 파일은 영구 삭제할 때 지우므로, 휴지통에 있는 동안은 디스크 용량을 그대로 쓴다.

근거: `server/trash.js:89-90` · `server/trash.js:93-94` · `server/trash.js:78-85` · `docs/launch-notes.md:24-25`

<a id="trash-restore"></a>

### 되살리기

원래 행성으로 돌린다. 원래 행성이 지워졌으면 미분류로 온다. 휴지통에서는 원래 행성 이름을 기억해 “원래 'OO' · N일 뒤 사라져요”처럼 보인다. 되살린 별은 본 때를 지금으로 바꿔 바로 잠든 별이 되지 않게 한다.

근거: `server/trash.js:43-46` · `server/trash.js:118-119` · `server/trash.js:127-128` · `web/src/ui/trashLogic.js:17-22` · `web/src/ui/trashLogic.js:37`

<a id="trash-planet"></a>

### 휴지통에만 별이 남은 행성

빈 행성으로 보고 지울 수 있다. 휴지통의 별은 미분류에 맡기고 원래 이름은 남긴다.

근거: `server/planets.js:277-283` · `server/trash.js:43-46`

## 잠든 별 블랙홀

<a id="remind-what"></a>

### 잠든 별 · 14일

마지막으로 본 때부터 정한 날수(기본 14일)가 지났고 알림을 끄지 않은 별이다. 휴지통의 별은 넣지 않는다.

근거: `server/remind.js:3` · `server/remind.js:12` · `server/remind.js:56`

<a id="remind-days"></a>

### 기준 날수 · 7 · 14 · 30일

7일 · 14일 · 30일 · 끄기 중에서 고른다. 끄면 블랙홀을 만들지 않고 홈 표시도 사라진다.

근거: `server/remind.js:7` · `server/remind.js:11` · `web/src/ui/remindLogic.js:3-8` · `web/src/ui/remindLogic.js:38`

<a id="remind-seen"></a>

### "봤다"를 적는 때

별 상세를 열거나 관제탑 답의 출처를 누를 때 서버 시계로 적는다. 새 별은 넣은 때부터 센다.

근거: `server/stars.js:298-304` · `server/stars.js:132`

<a id="remind-actions"></a>

### 잠든 별 화면에서 하는 일

나중에 다시(본 때를 지금으로), 알림 끄기, 되돌리기를 할 수 있다. 알림을 끈 별을 다시 알림 받기로 돌리면 날짜를 처음부터 다시 센다.

근거: `server/remind.js:5-6` · `server/remind.js:9` · `server/remind.js:74-75`

<a id="remind-many"></a>

### 잠든 별이 많을 때 · 20개

오래 안 본 순으로 20개씩 받는다. 블랙홀은 20개에서 더 커지지 않는다.

근거: `server/remind.js:46` · `server/remind.js:59` · `web/src/ui/remindLogic.js:9` · `web/src/ui/remindLogic.js:13`

## 관제탑(챗봇)

<a id="chat-off"></a>

### 처음 상태

기본은 꺼져 있고, 켜기 전에는 OpenAI로 아무것도 보내지 않는다. 켜려면 안내에 동의해야 하고, 꺼져 있으면 질문을 받지 않는다.

까닭: 관제탑을 켜지 않았는데 기록이 OpenAI로 나가면 실패로 본다. `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:29`

근거: `server/rag/sync.js:9` · `server/rag/chat.js:107` · `server/rag/chat.js:291` · `README.md:71`

<a id="chat-index-send"></a>

### 읽어 둘 때 보내는 것(색인)

빼 두지 않은 행성의 별 제목 · 행성 이름 · 본문 · 메모, 링크 제목 · 주소, 글을 뽑을 수 있는 첨부 파일의 본문(파일 이름 포함)을 보낸다.

근거: `rag/index.py:263` · `rag/index.py:276-277` · `rag/index.py:300` · `README.md:106`

<a id="chat-ask-send"></a>

### 질문할 때 보내는 것 · 6개

질문, 같은 대화의 최근 메시지 6개, 지금 화면의 행성 · 별, 오늘 날짜, 빼 두지 않은 행성의 목록(id · 이름), 질문과 관련된 기록 조각을 보낸다. 행성 목록은 질문 속 행성을 알아보는 데 쓴다.

근거: `server/rag/chat.js:7` · `server/rag/chat.js:313-315` · `rag/answer.py:324` · `rag/prompts.py:36` · `README.md:107`

<a id="chat-exclude"></a>

### 읽지 않을 행성

처음 켤 때와 설정에서 "관제탑이 읽지 않을 행성"을 고른다. 빼면 그 행성의 읽어 둔 내용은 바로 지우고, 질문할 때 그 행성 이름도 보내지 않는다. 지금 화면이 빼 둔 행성 · 그 별이면 화면 맥락을 버린다. 다만 행성을 빼기 전에 같은 대화에서 나눈 내용은 이어 묻기에 쓰일 수 있고, 설정 탭에 그렇게 안내한다. 새 대화를 시작하면 쓰이지 않는다.

까닭: 켜기를 누른 뒤에만 읽기 시작하므로, 처음 켤 때 빼 둔 행성의 내용은 한 번도 나가지 않는다. `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:108`

근거: `server/rag/chat.js:295-296` · `server/rag/sync.js:326-331` · `README.md:100` · `README.md:102` · `web/src/ui/chatPanel.js:414` · `web/src/ui/chatPanel.js:51`

<a id="chat-cannot"></a>

### 읽지 못하는 것 · 200,000자

이미지 속 글자, 스캔한 PDF, hwp 본문, 링크한 페이지의 본문은 읽지 않고 파일 이름이나 링크 제목 · 주소만 읽는다. 본문을 읽는 형식은 txt · md · csv · json · log · html · htm · pdf · docx · xlsx · pptx · hwpx이고, 파일 하나에서 200,000자까지 읽는다.

_스캔 PDF는 공백을 뺀 글자가 20자 미만인 PDF로 본다._

근거: `rag/index.py:285-286` · `rag/extract.py:18` · `rag/extract.py:24-25` · `rag/extract.py:42` · `rag/extract.py:92` · `README.md:183-185`

<a id="chat-chunk"></a>

### 글 자르기 · 800자 · 100자

관제탑은 읽은 글을 800자씩, 앞뒤 조각과 100자씩 겹치게 잘라 둔다.

근거: `rag/index.py:133-134` · `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:60`

<a id="chat-trash"></a>

### 휴지통의 별

읽지 않는다. 휴지통으로 옮기면 색인에서 빼고, 되살리면 새 별처럼 다시 읽는다.

근거: `server/rag/sync.js:5` · `server/trash.js:19-41` · `README.md:114`

<a id="chat-cost"></a>

### 비용 때문에 뺀 기능

"모든 별 다시 읽기" 버튼을 비용 때문에 뺐다. 읽기에 실패한 별의 [다시 시도]만 둔다. 화면에는 요청 수를 보여 주지 않는다.

까닭: 배포하면 누를 때마다 모든 별을 OpenAI로 다시 보내 비용이 든다. `DESIGN.md:1577`

근거: `docs/launch-notes.md:44` · `README.md:114`

<a id="chat-key"></a>

### OpenAI 키

프로젝트 맨 위 `.env`에 두고 git에는 올리지 않는다. 키는 파이썬 쪽만 읽고 화면이나 Node 서버로는 오가지 않으며, 상태 확인에도 "있다 / 없다"만 내보낸다.

근거: `rag/config.py:74` · `server/rag/chat.js:44-53` · `README.md:86` · `README.md:94`

<a id="chat-readonly"></a>

### 기록 고치기

관제탑은 기록을 읽기만 한다. 별을 만들거나 고치거나 지우지 않고, 답을 별로 남기려면 사용자가 "별로 저장"을 누른다.

근거: `README.md:186`

<a id="chat-question"></a>

### 질문 길이 · 2,000자

2,000자까지이고, 1,800자부터 글자 수를 보인다. 대화 이름은 첫 질문의 앞 30자다.

근거: `server/rag/chat.js:8-9` · `server/rag/chat.js:322` · `web/src/ui/chatLogic.js:4-5`

<a id="chat-range"></a>

### 답의 범위 · 8개 · 200개

찾기는 질문과 뜻이 비슷한 정도(점수)가 0.25 미만인 조각을 버리고, 별을 8개까지 보인다. 요약할 별이 200개를 넘으면 “범위가 너무 넓어요. 기간이나 행성을 좁혀 주세요.”로 답한다. 찾지 못하면 “기록에서 찾지 못했어요.”다.

근거: `rag/answer.py:33-34` · `rag/answer.py:39-40` · `rag/answer.py:669` · `rag/config.py:22-23` · `rag/answer.py:562`

<a id="chat-model"></a>

### 모델

기본은 답에 `gpt-4o-mini`, 색인에 `text-embedding-3-small`이다. `.env`의 `OPENAI_MODEL` · `OPENAI_EMBED_MODEL`로 바꿀 수 있다.

근거: `rag/config.py:16-17` · `README.md:90` · `README.md:94`

## 찾기 · 검색

<a id="search-home"></a>

### 홈 목록 검색

별의 제목 · 메모(본문)에서 찾는다. 대소문자 · 띄어쓰기 · 낱말 순서는 가리지 않고, 한 글자 낱말은 앞 낱말에 붙여 찾는다. 휴지통의 별은 나오지 않는다.

근거: `web/src/ui/homeLogic.js:12-15` · `web/src/ui/homeLogic.js:19` · `web/src/ui/searchMatch.js:2` · `web/src/ui/searchMatch.js:8-24` · `server/trash.js:6`

<a id="search-space"></a>

### 우주 별 찾기 · 30개

기간과 상관없이 모든 별의 제목 · 내용 · 메모에서 찾고, 최신 30개까지 보인다. 검색어가 비면 최근 별 5개를 보인다. 결과를 누르면 그 별로 날아가고, 기간 밖의 별이면 그 별 하나만 잠시 보여 준다.

근거: `web/src/ui/search.js:4` · `web/src/ui/search.js:6` · `web/src/ui/search.js:18` · `web/src/ui/search.js:58`

<a id="search-none"></a>

### 찾는 말이 없을 때

다른 행성이나 기간에는 있는지, 어디에도 없는지를 나눠서 안내한다.

근거: `web/src/ui/homeLogic.js:90-98`

## 데이터 저장 · 백업

<a id="data-where"></a>

### 저장 위치

사용자 홈 폴더의 `spaceLog` 폴더에 둔다. `spacelog.db`(행성과 별), `vault/`(파일 복사본), `thumbs/`(이미지 축소본), `rag/`(관제탑 색인, 켰을 때만)가 들어 있다. 위치는 환경 변수 `SPACELOG_DATA`로 바꾼다.

근거: `server/index.js:12` · `README.md:36` · `README.md:38-43` · `README.md:51`

<a id="data-original"></a>

### 원본 파일

원본은 건드리지 않고 보관함(`vault/`)에 복사본을 둔다. "원본 열기"로 열리는 것도 복사본이다.

근거: `README.md:41` · `README.md:182` · `server/vault.js:64-69`

<a id="data-backup"></a>

### 백업

서버를 끈 다음 데이터 폴더를 통째로 복사한다. 되돌릴 때는 `spacelog.db` · `vault/` · `thumbs/`를 반드시 같은 시점의 것으로 함께 되돌린다.

근거: `README.md:57` · `README.md:64`

<a id="data-migrate"></a>

### DB 구조가 바뀔 때

옮기기 전의 DB를 `spacelog.db.bak-<판>`으로 남긴다. 임시 이름으로 만든 뒤 바꿔 달아 반쪽짜리 백업이 남지 않게 한다.

근거: `server/db.js:155-169`

<a id="data-orphans"></a>

### 기록과 연결되지 않은 파일 · 1시간

지우지 않고 `orphans/` 폴더로 옮겨 둔다(만든 지 1시간이 넘은 것만, 서버를 켤 때). 필요 없으면 직접 지운다.

근거: `server/vault.js:151` · `server/vault.js:153-158` · `server/app.js:51-64` · `README.md:65`

<a id="data-devices"></a>

### 여러 기기

한 사람이 한 컴퓨터에서 쓰는 앱이라 기기 사이 동기화는 없다. 같은 데이터 폴더로 서버를 두 개 띄우지 않는다.

근거: `README.md:177` · `README.md:63`

## 계정 · 로그인

<a id="account-login"></a>

### 로그인

서버에 계정 기능이 아직 없어 화면만 있다. 아무 이메일 · 비밀번호로 들어가고, 로그인 상태는 그 브라우저(localStorage)에만 남는다.

근거: `web/src/ui/account.js:1-2` · `docs/launch-notes.md:35`

<a id="account-signup"></a>

### 회원가입 · Google · 비밀번호 찾기

회원가입은 칸만 검사하고 바로 들어간다. "Google 계정으로 계속하기"는 구글 창을 띄우지 않고 보여 주기용 계정으로 들어간다. "비밀번호를 잊으셨나요?"는 준비 중이라고만 알린다.

근거: `web/src/ui/account.js:3-5`

<a id="account-settings"></a>

### 계정 설정

우주선장 이름만 실제로(그 브라우저에서) 바뀐다. 비밀번호 변경 · 회원 탈퇴는 확인 문구만 보인다.

근거: `web/src/ui/account.js:6`

<a id="account-input"></a>

### 입력 규칙 · 20자 · 8자

이름은 20자까지, 비밀번호는 8자 이상이다(화면에서만 검사한다).

근거: `web/src/ui/account.js:21-22` · `web/src/ui/account.js:151` · `web/src/ui/account.js:155`

<a id="account-signedout"></a>

### 로그인 전

기록과 관련된 것을 숨긴다.

근거: `web/src/ui/account.js:7`

## 보안

<a id="sec-local"></a>

### 다른 기기 접속

서버는 `127.0.0.1`에만 열어 다른 기기에서는 접속할 수 없다.

근거: `server/index.js:9` · `server/index.js:32` · `README.md:178`

<a id="sec-origin"></a>

### 다른 웹사이트의 요청

Host · Origin 검사로 막는다(다른 사이트의 요청, 이름만 바꾼 접근). Origin이 없는 교차 사이트 요청도 거절한다. 개발용 주소(5173)는 개발 모드에서만 허용한다.

근거: `server/guard.js:1` · `server/guard.js:13` · `server/guard.js:18-20` · `server/index.js:13-14` · `server/index.js:22`

<a id="sec-open"></a>

### "원본 열기"

허용 목록(이미지 · 문서 · 음악 · 동영상 · 압축 파일)만 기본 프로그램으로 연다. 확장자 없음 · svg · html · 스크립트 · 실행 파일 같은 나머지는 열지 않고 폴더에서 보여 준다.

근거: `server/vault.js:22-29` · `server/attachments.js:134-146` · `README.md:181`

<a id="sec-path"></a>

### 보관함 밖의 파일

보관함 · 축소본 폴더 밖을 가리키는 경로는 거절한다. 응답에도 보관함 경로와 파일 지문은 내보내지 않는다.

근거: `server/vault.js:35-46` · `server/stars.js:32-45` · `server/stars.js:52-72`

<a id="sec-outbound"></a>

### 밖으로 나가는 요청

관제탑을 켰을 때 OpenAI로 보내는 것과, 링크를 저장할 때 그 주소의 제목을 가져오는 것뿐이다.

근거: `README.md:179`

## 화면 · 기기

정책에 닿는 기준만 둔다. 화면의 모양 · 움직임은 디자인 시스템 문서에 있다(맨 아래 "옮긴 것").

<a id="device-narrow"></a>

### 좁은 화면 기준 · 760px

760px 이하를 좁은 화면으로 보고 배치를 바꾼다.

근거: `web/src/ui/hudLogic.js:107-114` · `web/src/ui/topbarLogic.js:4-13` · `web/src/three/scene.js:84`

<a id="device-period"></a>

### 처음 기간

전체 기간이다. 홈과 우주가 같은 기간을 쓰고, 기간 바에서 전체 · 오늘 · 이번 주 · 직접 지정으로 바꾼다.

근거: `web/src/store.js:32-33` · `web/index.html:84` · `web/index.html:155` · `web/src/ui/homeList.js:198`

<a id="device-many"></a>

### 우주에 별이 많을 때 · 24개 · 2,000개

행성마다 최근 별 24개만 3D로 그린다. 기간 안의 별이 2,000개를 넘으면 별을 그리지 않고 띠 배너와 “오늘만 보기” 버튼을 보인다. 미분류의 별은 먼지로 300알까지 그린다.

근거: `web/src/three/planets.js:18` · `web/src/ui/hudLogic.js:16-27` · `web/src/three/dustLogic.js:7`

<a id="device-homelist"></a>

### 홈 목록 · 50개

50개씩 보인다.

근거: `web/src/ui/homeLogic.js:6`

## 출시 때 바꿀 것

지금은 내 컴퓨터에서 혼자 쓰는 앱이다. 여러 사람이 쓰는 서비스로 출시할 때 바꿀 것이고, 자세한 내용은 `docs/launch-notes.md`에 있다.

<a id="launch-dup-user"></a>

### 같은 파일 비교

사용자별로 비교한다. 지문 비교 질의에 사용자 조건을 더하고 유일 색인을 (사용자, 지문)으로 바꾼다. 그대로 두면 A가 올린 파일을 B가 올리지 못한다.

근거: `docs/launch-notes.md:16` · `server/files.js:150-154`

<a id="launch-dup-hide"></a>

### 다른 사람의 파일

다른 사람이 같은 파일을 가졌는지 드러내지 않는다. 저장 공간을 아끼려고 같은 바이트를 하나만 두더라도 화면에는 알리지 않는다.

근거: `docs/launch-notes.md:17` · `server/files.js:150-154`

<a id="launch-dup-pre"></a>

### 큰 파일 미리 확인 [미정]

지금은 파일을 끝까지 받은 뒤 서버가 지문을 비교한다.

> **정할 것** 화면이 지문을 먼저 계산해 묻고, 없을 때만 올리는 방식을 쓸지. launch-notes에 "선택"으로 적혀 있다. 쓰더라도 최종 판단은 서버가 받은 바이트로 한다.

근거: `docs/launch-notes.md:18`

<a id="launch-dup-store"></a>

### 저장소가 바뀌면

S3 같은 곳에 두어도 중복은 서버가 판단한다. 서버가 받아 넘기며 지문을 만들거나, 업로드가 끝난 뒤 서버가 확인하는 단계를 둔다.

근거: `docs/launch-notes.md:19`

<a id="launch-purge"></a>

### 휴지통 영구 삭제

서버가 늘 켜져 있으므로 "켤 때"에 기대지 않고, 정해진 시각에 도는 작업(크론 · 큐)으로 옮긴다. 영구 삭제는 백업 보관 기간과 함께 개인정보 처리방침에 적는다.

근거: `docs/launch-notes.md:28` · `docs/launch-notes.md:30`

<a id="launch-trash-quota"></a>

### 휴지통 파일과 용량 [미정]

지금은 휴지통에 있는 동안 디스크 용량을 그대로 쓴다.

> **정할 것** 출시 때 휴지통의 파일도 사용자 용량에 넣을지.

근거: `docs/launch-notes.md:25` · `docs/launch-notes.md:29`

<a id="launch-login"></a>

### 로그인

실제 인증을 붙인다. 같은 파일 비교 · 휴지통의 "사용자" 조건은 인증이 생긴 뒤에 넣는다.

근거: `docs/launch-notes.md:38`

<a id="launch-chat-cost"></a>

### 관제탑 사용량 · 요금 [미정]

지금은 저장소 `.env`의 OpenAI 키 하나를 쓴다.

> **정할 것** 사용자별 사용량 한도와 요금 정책.

근거: `docs/launch-notes.md:43` · `docs/launch-notes.md:47`

<a id="launch-chat-index"></a>

### 관제탑 색인

사용자별로 나눈다.

근거: `docs/launch-notes.md:48`

## 옮긴 것

화면의 모양 · 움직임이라 이 문서에서 뺀 것입니다.

| 내용 | 지금 있는 곳 |
|---|---|
| 넓은 화면에서 창을 나란히 여는 기준(1100px) | [디자인 시스템 · 좁은 화면에서 바뀌는 것](design-system.html#narrow-breakpoint) |
| 터치로 우주 돌아다니기 | [디자인 시스템 · 우주에서 터치로 움직이기](design-system.html#narrow-space-touch) |
| 길게 눌러 메뉴 열기(0.5초) | [디자인 시스템 · ⋯ 메뉴](design-system.html#comp-rowmenu) |
| 좁은 화면의 행성 버튼 이름("전체") | [디자인 시스템 · 꽉 찬 패널 · 아이콘만 남는 버튼](design-system.html#narrow-full) |
| 홈 목록의 종류 표기("글 · 파일 1개") | [디자인 시스템 · 숫자 · 모르는 값 · 기간 이름](design-system.html#copy-number) |
| "우주에서 보기" 뒤 홈으로 돌아오면 목록 | [디자인 시스템 · 홈 별 목록 줄](design-system.html#comp-home-row) |
| 자동 비행 1.2초 | [디자인 시스템 · 자동 비행](design-system.html#motion-flight) |
| 블랙홀 전환은 매번 전체 길이 | [디자인 시스템 · 블랙홀 전환](design-system.html#motion-blackhole) |
| 관제탑 긴 답 크게 보기(600자 또는 12줄) | [DESIGN.md 6장 관제탑 "긴 답 크게 보기"](../DESIGN.md) |

## 바뀐 것

| 날짜 | 내용 |
|---|---|
| 2026-11-30 | 처음 만듦. 실제 앱 기준 카드 80장(확정 72 · 미정 8). 관제탑이 질문할 때 행성 이름 목록도 보낸다는 것을 README에 더해 문서와 코드를 맞춤. |
| 2026-12-01 | 처음 기간을 오늘에서 전체로 바꾸고, 오늘 별이 없을 때 기간을 저절로 넓히던 동작을 지움. 카드 "처음 열면 어느 기간의 별이 보이나요?"를 더함. |
| 2026-12-01 | DESIGN.md 13장을 고쳐 14장 미정 사항의 근거 줄을 다시 맞춤. |
| 2026-12-01 | DESIGN.md 미정 사항의 근거를 줄 번호 대신 ID(N1 등)로 바꿈. |
| 2026-12-01 | 카드 "터치 화면에서는 우주를 어떻게 돌아다니나요?"를 더함(빈 곳 누르기 · 두 손가락 집기 · 좁은 화면의 우주 전체 보기). 밀린 controls.js 근거 줄을 맞춤. |
| 2026-12-01 | 우주 전체 보기 버튼 자리를 찾기 버튼 왼쪽으로 고침. |
| 2026-12-01 | 미정 5장(N1 · N2 · N3 · N5 · N6)을 정한 대로 확정으로 바꾸고, 근거 줄을 지금 코드에 다시 맞춤(DESIGN.md v0.9.4). |
| 2026-12-02 | 질문 카드를 주제별 규칙("~한다")으로 바꾸고 확정 표시를 뺌. 정하지 않은 것만 확인 필요 · 미정으로 표시. 확인 필요 후보 13건을 지금 동작대로 정함(docs/decisions.md). 관제탑 찾기 기준 점수 0.25 · 글 자르기 800자와 예전 긴 메모 처리를 규칙에 더함. 화면 동작 9장은 디자인 시스템 · DESIGN.md로 옮김. 근거를 파일@글자로 바꿔 줄이 밀려도 맞게 함. |
