# spaceLog 서비스 정책

> 이 파일과 service-policy.html 은 `docs/service-policy.data.mjs`에서 `npm run build:docs`로 만든다. 직접 고치지 않는다.

지금 앱에서 확인한 서비스 정책을 기능별로 모았습니다. 적힌 문장은 지금 앱이 그대로 동작하는 규칙이고, 아직 정하지 않은 것만 따로 표시했습니다. 모든 문장에 근거 파일이 있습니다.

확인 필요 0 · 미정 3 · 기준: 저장소 `918076f 2026-12-03`

- **[확인 필요]** 앱에서 돌아가지만 정했다는 기록이 없거나, 문서와 코드가 다르게 적힌 것.
- **[미정]** 저장소에 아직 정하지 않았다고 적힌 것.
- “화면 문구” 실제 화면에 나오는 글자.

## 01 별 · 첨부 · 기록하기

<a id="star-basics"></a>

### 1-1 별에 담는 것

1. 메모(글) · 파일 · 링크를 함께 담아 별 하나로 저장합니다. 별의 종류는 첫 첨부의 종류이고, 첨부가 없으면 글입니다. <a id="star-content"></a>  
   근거: `web/src/ui/saveLogic.js:2` · `server/files.js:228-233` · `server/stars.js:47-50`
2. 메모는 저장 버튼 없이, 입력을 멈추고 0.6초 뒤에 저장합니다. <a id="star-memo-save"></a>  
   근거: `web/src/ui/detailLogic.js:6` · `web/src/ui/detailLogic.js:211-224`
3. 별마다 ☆(자주 찾음)를 켜고 끌 수 있고, 홈 목록에서 ☆ 별만 걸러 봅니다. <a id="star-fav"></a>  
   근거: `server/stars.js:62` · `server/stars.js:247-251`
4. 우주에서 ☆를 켜면 홈 목록에서 자주 찾음만 모아 볼 수 있다고 토스트로 알립니다. 홈에서 "자주 찾음만"을 한 번 켜거나 3번 보면 더는 알리지 않고, 본 횟수는 이 브라우저에만 남깁니다(서버로 보내지 않습니다). <a id="star-fav-tip"></a>  
   근거: `web/src/ui/favTip.js:7` · `web/src/ui/favTip.js:43` · `web/src/ui/favTip.js:6`

<a id="star-limits"></a>

### 1-2 크기 · 개수 · 길이 한도

1. 파일 하나는 500MB까지입니다. 넘는 파일은 그 파일만 빼고 별을 띄우고, “500MB보다 큰 파일은 담을 수 없어요”처럼 이유를 알립니다. <a id="star-size"></a>  
   근거: `server/app.js:18` · `server/files.js:177` · `web/src/ui/saveLogic.js:7` · `web/src/ui/saveLogic.js:15` · `README.md:180`
2. 첨부는 별 하나에 파일과 링크를 합쳐 50개까지입니다. 넘으면 “첨부는 50개까지 담을 수 있어요”로 알립니다. <a id="star-attach"></a>  
   근거: `server/files.js:16` · `server/files.js:287-292` · `web/src/ui/saveLogic.js:8` · `web/src/ui/saveLogic.js:16`
3. 메모는 2만 자까지입니다(코드 포인트로 셉니다). 18,000자부터 메모 칸 아래에 글자 수를 보입니다. 본문과 메모를 하나로 합칠 때 2만 자를 넘게 된 예전 별은 그대로 두고 보여 주며, 고칠 때만 한도를 적용합니다. <a id="star-memo"></a>  
   근거: `server/stars.js:11` · `server/stars.js:177-182` · `web/src/ui/detailLogic.js:5` · `web/src/ui/detailLogic.js:116` · `docs/superpowers/specs/2026-11-25-memo-unify-design.md:61`
4. 사람이 직접 쓰는 별 이름(기록하기의 제목 칸 · 이름 바꾸기)은 40자까지입니다. 비워 두면 메모 첫 줄(40자) → 첫 파일 이름(확장자 뺌) → 첫 링크 제목 → 첫 주소 순으로 정합니다. 파일 이름 · 링크 제목으로 자동으로 붙은 긴 이름은 200자까지 그대로 두고, 고칠 때만 40자 안으로 줄이게 합니다. <a id="star-name"></a>  
   근거: `web/src/ui/detailLogic.js:413-417` · `server/files.js:104-112` · `server/stars.js:4` · `server/stars.js:7-8`
5. 여러 별을 한꺼번에 옮기거나 지울 때 요청 하나에 500개까지 받습니다. 화면은 고른 별을 500개씩 나눠 보내고, 앞 묶음만 처리되고 멈추면 처리된 수를 알립니다. <a id="star-bulk"></a>  
   근거: `server/stars.js:92-97` · `web/src/ui/planetLogic.js:317` · `web/src/ui/planetLogic.js:347-350`

<a id="star-files"></a>

### 1-3 링크 · 같은 파일 · 파일 형식

1. 링크는 http:// · https://로 시작하는 주소만 받습니다. 같은 주소는 하나만 남깁니다. 저장할 때 그 페이지의 제목을 3초 안에 가져오고(200자까지), 못 가져오면 주소를 제목으로 씁니다. <a id="star-link"></a>  
   근거: `server/stars.js:190` · `server/files.js:75-76` · `server/linkTitle.js:87-115` · `server/linkTitle.js:1` · `README.md:179`
2. 같은 파일은 파일 이름이 아니라 내용(SHA-256 지문)으로 알아봅니다. 살아 있는 별에 있는 파일이면 그 첨부만 빼고 “이미 있는 파일”로, 휴지통의 별에 있는 파일이면 “휴지통에 같은 파일이 있어요. 휴지통에서 되살려 주세요”로 알립니다. 빼고 나서 남는 것이 없으면 별을 만들지 않습니다. 빈 파일(0바이트)은 비교하지 않습니다. <a id="star-dup"></a>  
   근거: `server/files.js:150-154` · `server/files.js:324` · `server/vault.js:64-69` · `web/src/ui/saveLogic.js:309` · `web/src/ui/saveLogic.js:379` · `README.md:188`
3. png · jpg · jpeg · gif · webp · bmp · avif · tif · tiff · heic 확장자이고 브라우저가 보낸 형식도 이미지일 때만 이미지로 다루고, 긴 변 320px 축소본을 만듭니다. svg는 스크립트를 담을 수 있어 파일로 둡니다. <a id="star-image"></a>  
   근거: `server/files.js:18-19` · `server/files.js:21-24` · `server/vault.js:11` · `server/vault.js:122`
4. 파일 이름은 경로가 섞여 있으면 마지막 조각만, 제어 문자와 글자 방향을 뒤집는 문자는 빼고 저장합니다. 200자를 넘으면 확장자를 남기고 자르고, 비면 `untitled`입니다. <a id="star-filename"></a>  
   근거: `server/files.js:8` · `server/files.js:26-56`

## 02 행성 · 미분류

<a id="planet-basics"></a>

### 2-1 행성 이름 · 모습

1. 행성 이름은 1~20자, 한 줄 설명은 20자까지입니다. 보이지 않는 글자를 빼고 앞뒤 공백을 뗀 뒤에 셉니다. <a id="planet-name"></a>  
   근거: `server/planets.js:8` · `server/planets.js:20-21` · `server/planets.js:31` · `web/src/ui/planetLogic.js:5`
2. 행성 모습은 색 16가지, 장식 10가지입니다. 새 행성은 만든 차례대로 색 · 장식을 돌려 가며 정하고, 고리는 저절로 두르지 않고 사용자가 고릅니다. <a id="planet-look"></a>  
   근거: `server/planets.js:4-5` · `server/planets.js:71-74`

<a id="planet-unsorted-card"></a>

### 2-2 미분류

1. "미분류"는 늘 있는 잠긴 행성입니다(설명 “고르지 않고 저장한 기록”). 이름 · 설명 · 모습을 바꿀 수 없고, 지우거나 다른 행성으로 합칠 수 없습니다. 다른 행성을 미분류로 합치거나 별을 미분류로 옮기는 것은 됩니다. <a id="planet-unsorted"></a>  
   근거: `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:11-12` · `server/planets.js:57-63` · `server/planets.js:213` · `server/planets.js:229-233`
2. 기록하기를 열면 열려 있는 행성 패널의 행성이, 없으면 미분류가 골라져 있습니다. 마지막으로 저장한 행성은 쓰지 않습니다. <a id="planet-default"></a>  
   근거: `web/src/ui/saveLogic.js:155-166` · `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:16`

**덧붙임** (배경 · 이유 · 세부)

- 분류를 귀찮아하는 사용자를 위해, 행성을 고르지 않고 저장한 기록이 모이는 기본 행성을 둡니다. `docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:7`

<a id="planet-remove"></a>

### 2-3 지우기 · 합치기

1. 별이 있는 행성은 별을 다른 행성으로 옮기고 지우거나, 별과 함께 지웁니다. 함께 지우면 별만 휴지통으로 가고 행성은 휴지통에 들어가지 않습니다. 별이 없는 행성은 그냥 지웁니다. <a id="planet-delete"></a>  
   근거: `server/planets.js:252-260` · `server/planets.js:262-275` · `server/planets.js:277-283` · `web/src/ui/planetLogic.js:59-64` · `README.md:187`
2. 행성을 합치면 한 행성의 별을 다른 행성으로 모두 옮기고 원래 행성을 지웁니다. 그 행성에 있던 휴지통의 별도 함께 옮겨, 되살리면 합친 행성으로 돌아옵니다. <a id="planet-merge"></a>  
   근거: `server/planets.js:168-177` · `server/planets.js:229-243`

## 03 지우기 · 휴지통

<a id="trash-delete"></a>

### 3-1 지우면 어떻게 되나

1. 지운 별은 휴지통으로 옮겨 30일 동안 둔 뒤 저절로 영구 삭제합니다. 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별 블랙홀 · 관제탑 색인에서 모두 빠집니다. <a id="trash-keep"></a>  
   근거: `server/trash.js:5` · `server/trash.js:14` · `README.md:45`
2. 별 하나는 묻지 않고 바로 휴지통으로 옮기고 되돌리기를 줍니다. 여러 개를 한꺼번에 옮길 때는 “N개를 휴지통으로 옮길까요?” “30일 동안 휴지통에서 되살릴 수 있어요.”로 한 번 묻고, 되돌릴 수 있는 일이라 확정 버튼은 노랑입니다. <a id="trash-confirm"></a>  
   근거: `web/src/ui/starActions.js:185` · `web/src/ui/starActions.js:195` · `web/src/ui/starActions.js:103` · `web/src/ui/trashLogic.js:69-77`
3. 되돌릴 수 없는 지우기는 휴지통 창의 영구 삭제와 휴지통 비우기뿐입니다. 확인 창에 “되돌릴 수 없어요.”를 쓰고 확정 버튼은 핑크이며, 첨부가 있으면 보관함 복사본도 함께 지워진다고 알립니다. <a id="trash-final"></a>  
   근거: `web/src/ui/trashLogic.js:3` · `web/src/ui/trashLogic.js:55-62` · `web/src/ui/trashLogic.js:64-67`

**덧붙임** (배경 · 이유 · 세부)

- 별을 실수로 지우면 되돌릴 방법이 없었습니다. `docs/superpowers/specs/2026-11-30-trash-design.md:9`
- 같은 확인 창을 자주 보면 읽지 않고 누르게 됩니다. 그래서 묻는 대신 되돌릴 수 있게 합니다. `docs/superpowers/specs/2026-11-30-trash-design.md:9`

<a id="trash-after"></a>

### 3-2 영구 삭제 · 되살리기

1. 30일이 지난 별은 서버를 켤 때 한 번, 켜 둔 동안 하루에 한 번 영구 삭제합니다. 보관함의 파일은 영구 삭제할 때 지우므로, 휴지통에 있는 동안은 디스크 용량을 그대로 씁니다. <a id="trash-purge"></a>  
   근거: `server/trash.js:89-90` · `server/trash.js:93-94` · `server/trash.js:78-85` · `docs/launch-notes.md:24-25`
2. 되살리면 원래 행성으로 돌아갑니다. 원래 행성이 지워졌으면 미분류로 옵니다. 휴지통에서는 원래 행성 이름을 기억해 “원래 'OO' · N일 뒤 사라져요”처럼 보입니다. 되살린 별은 본 때를 지금으로 바꿔 바로 잠든 별이 되지 않게 합니다. <a id="trash-restore"></a>  
   근거: `server/trash.js:43-46` · `server/trash.js:118-119` · `server/trash.js:127-128` · `web/src/ui/trashLogic.js:17-22` · `web/src/ui/trashLogic.js:37`
3. 휴지통에만 별이 남은 행성은 빈 행성으로 보고 지울 수 있습니다. 휴지통의 별은 미분류에 맡기고 원래 이름은 남깁니다. <a id="trash-planet"></a>  
   근거: `server/planets.js:277-283` · `server/trash.js:43-46`

## 04 잠든 별 블랙홀

<a id="remind-rule"></a>

### 4-1 잠든 별과 기준 날수

1. "잠든 별"은 마지막으로 본 때부터 정한 날수(기본 14일)가 지났고 알림을 끄지 않은 별입니다. 휴지통의 별은 넣지 않습니다. <a id="remind-what"></a>  
   근거: `server/remind.js:3` · `server/remind.js:12` · `server/remind.js:56`
2. 기준 날수는 7일 · 14일 · 30일 · 끄기 중에서 고릅니다. 끄면 블랙홀을 만들지 않고 홈 표시도 사라집니다. <a id="remind-days"></a>  
   근거: `server/remind.js:7` · `server/remind.js:11` · `web/src/ui/remindLogic.js:3-8` · `web/src/ui/remindLogic.js:38`
3. "봤다"는 별 상세를 열거나 관제탑 답의 출처를 누를 때 서버 시계로 적습니다. 새 별은 넣은 때부터 셉니다. <a id="remind-seen"></a>  
   근거: `server/stars.js:298-304` · `server/stars.js:132`

<a id="remind-screen"></a>

### 4-2 잠든 별 화면

1. 잠든 별 화면에서는 나중에 다시(본 때를 지금으로), 알림 끄기, 되돌리기를 할 수 있습니다. 알림을 끈 별을 다시 알림 받기로 돌리면 날짜를 처음부터 다시 셉니다. <a id="remind-actions"></a>  
   근거: `server/remind.js:5-6` · `server/remind.js:9` · `server/remind.js:74-75`
2. 잠든 별은 오래 안 본 순으로 20개씩 받습니다. 블랙홀은 20개에서 더 커지지 않습니다. <a id="remind-many"></a>  
   근거: `server/remind.js:46` · `server/remind.js:59` · `web/src/ui/remindLogic.js:9` · `web/src/ui/remindLogic.js:13`

## 05 관제탑(챗봇)

<a id="chat-on"></a>

### 5-1 켜기 · 읽지 않을 행성

1. 관제탑은 기본으로 꺼져 있고, 켜기 전에는 OpenAI로 아무것도 보내지 않습니다. 켜려면 안내에 동의해야 하고, 꺼져 있으면 질문을 받지 않습니다. <a id="chat-off"></a>  
   근거: `server/rag/sync.js:9` · `server/rag/chat.js:107` · `server/rag/chat.js:291` · `README.md:71`
2. 처음 켤 때와 설정에서 "관제탑이 읽지 않을 행성"을 고릅니다. 빼면 그 행성의 읽어 둔 내용은 바로 지우고, 질문할 때 그 행성 이름도 보내지 않습니다. 지금 화면이 빼 둔 행성 · 그 별이면 화면 맥락을 버립니다. 다만 행성을 빼기 전에 같은 대화에서 나눈 내용은 이어 묻기에 쓰일 수 있고, 설정 탭에 그렇게 안내합니다. 새 대화를 시작하면 쓰이지 않습니다. <a id="chat-exclude"></a>  
   근거: `server/rag/chat.js:295-296` · `server/rag/sync.js:326-331` · `README.md:100` · `README.md:102` · `web/src/ui/chatPanel.js:414` · `web/src/ui/chatPanel.js:51`

**덧붙임** (배경 · 이유 · 세부)

- 관제탑을 켜지 않았는데 기록이 OpenAI로 나가면 실패로 봅니다. `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:29`
- 켜기를 누른 뒤에만 읽기 시작하므로, 처음 켤 때 빼 둔 행성의 내용은 한 번도 나가지 않습니다. `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:108`

<a id="chat-send"></a>

### 5-2 OpenAI로 보내는 것

1. 별을 읽어 둘 때(색인)는 빼 두지 않은 행성의 별 제목 · 행성 이름 · 본문 · 메모, 링크 제목 · 주소, 글을 뽑을 수 있는 첨부 파일의 본문(파일 이름 포함)을 보냅니다. <a id="chat-index-send"></a>  
   근거: `rag/index.py:263` · `rag/index.py:276-277` · `rag/index.py:300` · `README.md:106`
2. 질문할 때는 질문, 같은 대화의 최근 메시지 6개, 지금 화면의 행성 · 별, 오늘 날짜, 빼 두지 않은 행성의 목록(id · 이름), 질문과 관련된 기록 조각을 보냅니다. 행성 목록은 질문 속 행성을 알아보는 데 씁니다. <a id="chat-ask-send"></a>  
   근거: `server/rag/chat.js:7` · `server/rag/chat.js:313-315` · `rag/answer.py:324` · `rag/prompts.py:36` · `README.md:107`
3. OpenAI 키는 프로젝트 맨 위 `.env`에 두고 git에는 올리지 않습니다. 키는 파이썬 쪽만 읽고 화면이나 Node 서버로는 오가지 않으며, 상태 확인에도 "있다 / 없다"만 내보냅니다. <a id="chat-key"></a>  
   근거: `rag/config.py:74` · `server/rag/chat.js:44-53` · `README.md:86` · `README.md:94`
4. 모델은 기본으로 답에 `gpt-4o-mini`, 색인에 `text-embedding-3-small`을 씁니다. `.env`의 `OPENAI_MODEL` · `OPENAI_EMBED_MODEL`로 바꿀 수 있습니다. <a id="chat-model"></a>  
   근거: `rag/config.py:16-17` · `README.md:90` · `README.md:94`

<a id="chat-read"></a>

### 5-3 읽는 범위

1. 이미지 속 글자, 스캔한 PDF, hwp 본문, 링크한 페이지의 본문은 읽지 않고 파일 이름이나 링크 제목 · 주소만 읽습니다. 본문을 읽는 형식은 txt · md · csv · json · log · html · htm · pdf · docx · xlsx · pptx · hwpx이고, 파일 하나에서 200,000자까지 읽습니다. <a id="chat-cannot"></a>  
   근거: `rag/index.py:285-286` · `rag/extract.py:18` · `rag/extract.py:24-25` · `rag/extract.py:42` · `rag/extract.py:92` · `README.md:183-185`
2. 관제탑은 읽은 글을 800자씩, 앞뒤 조각과 100자씩 겹치게 잘라 둡니다. <a id="chat-chunk"></a>  
   근거: `rag/index.py:133-134` · `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:60`
3. 휴지통의 별은 읽지 않습니다. 휴지통으로 옮기면 색인에서 빼고, 되살리면 새 별처럼 다시 읽습니다. <a id="chat-trash"></a>  
   근거: `server/rag/sync.js:5` · `server/trash.js:19-41` · `README.md:114`

**덧붙임** (배경 · 이유 · 세부)

- 스캔 PDF는 공백을 뺀 글자가 20자 미만인 PDF로 봅니다.

<a id="chat-limits"></a>

### 5-4 질문 · 답의 한도

1. 질문은 2,000자까지이고, 1,800자부터 글자 수를 보입니다. 대화 이름은 첫 질문의 앞 30자입니다. <a id="chat-question"></a>  
   근거: `server/rag/chat.js:8-9` · `server/rag/chat.js:322` · `web/src/ui/chatLogic.js:4-5`
2. 찾기는 질문과 뜻이 비슷한 정도(점수)가 0.25 미만인 조각을 버리고, 별을 8개까지 보입니다. 요약할 별이 200개를 넘으면 “범위가 너무 넓어요. 기간이나 행성을 좁혀 주세요.”로 답합니다. 찾지 못하면 “기록에서 찾지 못했어요.”입니다. <a id="chat-range"></a>  
   근거: `rag/answer.py:33-34` · `rag/answer.py:39-40` · `rag/answer.py:669` · `rag/config.py:22-23` · `rag/answer.py:562`

<a id="chat-not"></a>

### 5-5 하지 않는 것

1. 관제탑은 기록을 읽기만 합니다. 별을 만들거나 고치거나 지우지 않고, 답을 별로 남기려면 사용자가 "별로 저장"을 누릅니다. <a id="chat-readonly"></a>  
   근거: `README.md:186`
2. "모든 별 다시 읽기" 버튼은 비용 때문에 뺐습니다. 읽기에 실패한 별의 [다시 시도]만 둡니다. 화면에는 요청 수를 보여 주지 않습니다. <a id="chat-cost"></a>  
   근거: `docs/launch-notes.md:44` · `README.md:114`

**덧붙임** (배경 · 이유 · 세부)

- 배포하면 누를 때마다 모든 별을 OpenAI로 다시 보내 비용이 듭니다. `DESIGN.md:1606`

## 06 찾기 · 검색

<a id="search-home-card"></a>

### 6-1 홈 목록 검색

1. 홈 목록 검색은 별의 제목 · 메모(본문)에서 찾습니다. 대소문자 · 띄어쓰기 · 낱말 순서는 가리지 않고, 한 글자 낱말은 앞 낱말에 붙여 찾습니다. 휴지통의 별은 나오지 않습니다. <a id="search-home"></a>  
   근거: `web/src/ui/homeLogic.js:12-15` · `web/src/ui/homeLogic.js:19` · `web/src/ui/searchMatch.js:2` · `web/src/ui/searchMatch.js:8-24` · `server/trash.js:6`
2. 찾는 말이 지금 행성 · 기간에 없으면, 다른 행성이나 기간에는 있는지, 어디에도 없는지를 나눠서 안내합니다. <a id="search-none"></a>  
   근거: `web/src/ui/homeLogic.js:90-98`

<a id="search-space-card"></a>

### 6-2 우주 별 찾기

1. 우주 화면의 별 찾기는 기간과 상관없이 모든 별의 제목 · 내용 · 메모에서 찾고, 최신 30개까지 보입니다. 검색어가 비면 최근 별 5개를 보입니다. 결과를 누르면 그 별로 날아가고, 기간 밖의 별이면 그 별 하나만 잠시 보여 줍니다. <a id="search-space"></a>  
   근거: `web/src/ui/search.js:4` · `web/src/ui/search.js:6` · `web/src/ui/search.js:18` · `web/src/ui/search.js:58`

## 07 데이터 저장 · 백업

<a id="data-place"></a>

### 7-1 저장 위치 · 원본

1. 기록은 사용자 홈 폴더의 `spaceLog` 폴더에 둡니다. `spacelog.db`(행성과 별), `vault/`(파일 복사본), `thumbs/`(이미지 축소본), `rag/`(관제탑 색인, 켰을 때만)가 들어 있습니다. 위치는 환경 변수 `SPACELOG_DATA`로 바꿉니다. <a id="data-where"></a>  
   근거: `server/index.js:12` · `README.md:36` · `README.md:38-43` · `README.md:51`
2. 원본 파일은 건드리지 않고 보관함(`vault/`)에 복사본을 둡니다. "원본 열기"로 열리는 것도 복사본입니다. <a id="data-original"></a>  
   근거: `README.md:41` · `README.md:182` · `server/vault.js:64-69`
3. 한 사람이 한 컴퓨터에서 쓰는 앱이라 기기 사이 동기화는 없습니다. 같은 데이터 폴더로 서버를 두 개 띄우지 않습니다. <a id="data-devices"></a>  
   근거: `README.md:177` · `README.md:63`

<a id="data-safe"></a>

### 7-2 백업 · 복구

1. 백업은 서버를 끈 다음 데이터 폴더를 통째로 복사합니다. 되돌릴 때는 `spacelog.db` · `vault/` · `thumbs/`를 반드시 같은 시점의 것으로 함께 되돌립니다. <a id="data-backup"></a>  
   근거: `README.md:57` · `README.md:64`
2. DB 구조가 바뀔 때는 옮기기 전의 DB를 `spacelog.db.bak-<판>`으로 남깁니다. 임시 이름으로 만든 뒤 바꿔 달아 반쪽짜리 백업이 남지 않게 합니다. <a id="data-migrate"></a>  
   근거: `server/db.js:155-169`
3. 기록과 연결되지 않은 파일은 지우지 않고 `orphans/` 폴더로 옮겨 둡니다(만든 지 1시간이 넘은 것만, 서버를 켤 때). 필요 없으면 직접 지웁니다. <a id="data-orphans"></a>  
   근거: `server/vault.js:151` · `server/vault.js:153-158` · `server/app.js:51-64` · `README.md:65`

## 08 계정 · 로그인

<a id="account-auth"></a>

### 8-1 로그인 · 회원가입

1. 로그인은 서버에 계정 기능이 아직 없어 화면만 있습니다. 아무 이메일 · 비밀번호로 들어가고, 로그인 상태는 그 브라우저(localStorage)에만 남습니다. <a id="account-login"></a>  
   근거: `web/src/ui/account.js:1-2` · `docs/launch-notes.md:35`
2. 회원가입은 칸만 검사하고 바로 들어갑니다. "Google 계정으로 계속하기"는 구글 창을 띄우지 않고 보여 주기용 계정으로 들어갑니다. "비밀번호를 잊으셨나요?"는 준비 중이라고만 알립니다. <a id="account-signup"></a>  
   근거: `web/src/ui/account.js:3-5`
3. 로그인 전에는 기록과 관련된 것을 숨깁니다. <a id="account-signedout"></a>  
   근거: `web/src/ui/account.js:7`

<a id="account-prefs"></a>

### 8-2 계정 설정 · 입력 규칙

1. 계정 설정에서는 우주선장 이름만 실제로(그 브라우저에서) 바뀝니다. 비밀번호 변경 · 회원 탈퇴는 확인 문구만 보입니다. <a id="account-settings"></a>  
   근거: `web/src/ui/account.js:6`
2. 이름은 20자까지, 비밀번호는 8자 이상입니다(화면에서만 검사합니다). <a id="account-input"></a>  
   근거: `web/src/ui/account.js:21-22` · `web/src/ui/account.js:151` · `web/src/ui/account.js:155`

## 09 보안

<a id="sec-access"></a>

### 9-1 접속 · 요청

1. 서버는 `127.0.0.1`에만 열어 다른 기기에서는 접속할 수 없습니다. <a id="sec-local"></a>  
   근거: `server/index.js:9` · `server/index.js:32` · `README.md:178`
2. 다른 웹사이트의 요청은 Host · Origin 검사로 막습니다(다른 사이트의 요청, 이름만 바꾼 접근). Origin이 없는 교차 사이트 요청도 거절합니다. 개발용 주소(5173)는 개발 모드에서만 허용합니다. <a id="sec-origin"></a>  
   근거: `server/guard.js:1` · `server/guard.js:13` · `server/guard.js:18-20` · `server/index.js:13-14` · `server/index.js:22`
3. 밖으로 나가는 요청은 관제탑을 켰을 때 OpenAI로 보내는 것과, 링크를 저장할 때 그 주소의 제목을 가져오는 것뿐입니다. <a id="sec-outbound"></a>  
   근거: `README.md:179`

<a id="sec-files"></a>

### 9-2 파일 열기

1. "원본 열기"는 허용 목록(이미지 · 문서 · 음악 · 동영상 · 압축 파일)만 기본 프로그램으로 엽니다. 확장자 없음 · svg · html · 스크립트 · 실행 파일 같은 나머지는 열지 않고 폴더에서 보여 줍니다. <a id="sec-open"></a>  
   근거: `server/vault.js:22-29` · `server/attachments.js:134-146` · `README.md:181`
2. 보관함 · 축소본 폴더 밖을 가리키는 경로는 거절합니다. 응답에도 보관함 경로와 파일 지문은 내보내지 않습니다. <a id="sec-path"></a>  
   근거: `server/vault.js:35-46` · `server/stars.js:32-45` · `server/stars.js:52-72`

## 10 화면 · 기기

<a id="device-base"></a>

### 10-1 화면 기준 · 처음 기간

1. 760px 이하를 좁은 화면으로 보고 배치를 바꿉니다. <a id="device-narrow"></a>  
   근거: `web/src/ui/hudLogic.js:107-114` · `web/src/ui/topbarLogic.js:4-13` · `web/src/three/scene.js:84`
2. 처음 열면 전체 기간입니다. 홈과 우주가 같은 기간을 쓰고, 기간 바에서 전체 · 오늘 · 이번 주 · 직접 지정으로 바꿉니다. 이번 주는 이번 주 월요일 0시부터 오늘까지(달력 주)이고, 관제탑도 같은 범위로 셉니다. <a id="device-period"></a>  
   근거: `web/src/store.js:32-33` · `web/src/util.js:79` · `rag/answer.py:287` · `web/index.html:85` · `web/index.html:156` · `web/src/ui/homeList.js:199`

<a id="device-load"></a>

### 10-2 별이 많을 때

1. 우주에서는 행성마다 최근 별 24개만 3D로 그립니다. 기간 안의 별이 2,000개를 넘으면 별을 그리지 않고 띠 배너와 “오늘만 보기” 버튼을 보입니다. 미분류의 별은 먼지로 300알까지 그립니다. <a id="device-many"></a>  
   근거: `web/src/three/planets.js:18` · `web/src/ui/hudLogic.js:16-27` · `web/src/three/dustLogic.js:7`
2. 홈 목록은 50개씩 보입니다. <a id="device-homelist"></a>  
   근거: `web/src/ui/homeLogic.js:6`

## 11 출시 때 바꿀 것

<a id="launch-dup"></a>

### 11-1 같은 파일 비교

1. 출시하면 같은 파일을 사용자별로 비교합니다. 지문 비교 질의에 사용자 조건을 더하고 유일 색인을 (사용자, 지문)으로 바꿉니다. 그대로 두면 A가 올린 파일을 B가 올리지 못합니다. <a id="launch-dup-user"></a>  
   근거: `docs/launch-notes.md:16` · `server/files.js:150-154`
2. 다른 사람이 같은 파일을 가졌는지 드러내지 않습니다. 저장 공간을 아끼려고 같은 바이트를 하나만 두더라도 화면에는 알리지 않습니다. <a id="launch-dup-hide"></a>  
   근거: `docs/launch-notes.md:17` · `server/files.js:150-154`
3. **[미정]** 큰 파일을 올리기 전에 화면이 지문을 먼저 계산해 묻고, 없을 때만 올리는 방식을 쓸지 아직 정하지 않았습니다(launch-notes에 "선택"으로 적혀 있습니다). 쓰더라도 최종 판단은 서버가 받은 바이트로 합니다. 지금은 파일을 끝까지 받은 뒤 서버가 지문을 비교합니다. <a id="launch-dup-pre"></a>  
   근거: `docs/launch-notes.md:18`
4. S3 같은 곳에 두어도 중복은 서버가 판단합니다. 서버가 받아 넘기며 지문을 만들거나, 업로드가 끝난 뒤 서버가 확인하는 단계를 둡니다. <a id="launch-dup-store"></a>  
   근거: `docs/launch-notes.md:19`

<a id="launch-trash"></a>

### 11-2 휴지통

1. 서버가 늘 켜져 있으므로 휴지통 영구 삭제는 "켤 때"에 기대지 않고, 정해진 시각에 도는 작업(크론 · 큐)으로 옮깁니다. 영구 삭제는 백업 보관 기간과 함께 개인정보 처리방침에 적습니다. <a id="launch-purge"></a>  
   근거: `docs/launch-notes.md:28` · `docs/launch-notes.md:30`
2. **[미정]** 출시 때 휴지통의 파일도 사용자 용량에 넣을지 아직 정하지 않았습니다. 지금은 휴지통에 있는 동안 디스크 용량을 그대로 씁니다. <a id="launch-trash-quota"></a>  
   근거: `docs/launch-notes.md:25` · `docs/launch-notes.md:29`

<a id="launch-login-card"></a>

### 11-3 로그인

1. 로그인은 실제 인증을 붙입니다. 같은 파일 비교 · 휴지통의 "사용자" 조건은 인증이 생긴 뒤에 넣습니다. <a id="launch-login"></a>  
   근거: `docs/launch-notes.md:38`

<a id="launch-chat"></a>

### 11-4 관제탑

1. **[미정]** 관제탑의 사용자별 사용량 한도와 요금 정책은 아직 정하지 않았습니다. 지금은 저장소 `.env`의 OpenAI 키 하나를 씁니다. <a id="launch-chat-cost"></a>  
   근거: `docs/launch-notes.md:43` · `docs/launch-notes.md:47`
2. 관제탑 색인은 사용자별로 나눕니다. <a id="launch-chat-index"></a>  
   근거: `docs/launch-notes.md:48`

## 한도 · 기간

| 값 | 무엇 | 근거 |
|---|---|---|
| **500MB** | 파일 하나 최대 크기 | `server/app.js:18` · `server/files.js:177` · `web/src/ui/saveLogic.js:7` · `web/src/ui/saveLogic.js:15` · `README.md:180` |
| **50개** | 별 하나의 첨부(파일 + 링크) 최대 개수 | `server/files.js:16` · `server/files.js:287-292` · `web/src/ui/saveLogic.js:8` · `web/src/ui/saveLogic.js:16` |
| **2만 자** | 메모(본문) 최대 길이 | `server/stars.js:11` · `server/stars.js:177-182` · `web/src/ui/detailLogic.js:5` · `web/src/ui/detailLogic.js:116` · `docs/superpowers/specs/2026-11-25-memo-unify-design.md:61` |
| **40자** | 사람이 직접 쓰는 별 이름 최대 길이 | `web/src/ui/detailLogic.js:413-417` · `server/files.js:104-112` · `server/stars.js:4` · `server/stars.js:7-8` |
| **20자** | 행성 이름 · 한 줄 설명 최대 길이 | `server/planets.js:8` · `server/planets.js:20-21` · `server/planets.js:31` · `web/src/ui/planetLogic.js:5` |
| **30일** | 휴지통에 머무는 기간 (지나면 영구 삭제) | `server/trash.js:5` · `server/trash.js:14` · `README.md:45` |
| **14일** | 잠든 별 기본 기준 (7 · 14 · 30일 · 끄기) | `server/remind.js:3` · `server/remind.js:12` · `server/remind.js:56` |
| **2,000자** | 관제탑 질문 최대 길이 | `server/rag/chat.js:8-9` · `server/rag/chat.js:322` · `web/src/ui/chatLogic.js:4-5` |
| **6개** | 이어 묻기로 함께 보내는 같은 대화의 최근 메시지 | `server/rag/chat.js:7` · `server/rag/chat.js:313-315` · `rag/answer.py:324` · `rag/prompts.py:36` · `README.md:107` |
| **760px** | 좁은 화면 기준 | `web/src/ui/hudLogic.js:107-114` · `web/src/ui/topbarLogic.js:4-13` · `web/src/three/scene.js:84` |
| **200자** | 자동으로 붙는 별 이름 · 파일 이름 · 링크 제목 최대 길이 | `web/src/ui/detailLogic.js:413-417` · `server/files.js:104-112` · `server/stars.js:4` · `server/stars.js:7-8` |
| **3초** | 링크 제목을 가져오는 제한 시간 | `server/stars.js:190` · `server/files.js:75-76` · `server/linkTitle.js:87-115` · `server/linkTitle.js:1` · `README.md:179` |
| **0.6초** | 메모 입력을 멈춘 뒤 저장까지 | `web/src/ui/detailLogic.js:6` · `web/src/ui/detailLogic.js:211-224` |
| **320px** | 이미지 축소본 긴 변 | `server/files.js:18-19` · `server/files.js:21-24` · `server/vault.js:11` · `server/vault.js:122` |
| **500개** | 한 번에 옮기거나 지우는 별 수 (넘으면 나눠 보낸다) | `server/stars.js:92-97` · `web/src/ui/planetLogic.js:317` · `web/src/ui/planetLogic.js:347-350` |
| **50개** | 홈 목록이 한 번에 보이는 별 수 | `web/src/ui/homeLogic.js:6` |
| **30개** | 우주 별 찾기 결과 최대 개수 | `web/src/ui/search.js:4` · `web/src/ui/search.js:6` · `web/src/ui/search.js:18` · `web/src/ui/search.js:58` |
| **24개 · 2,000개** | 행성마다 그리는 3D 별 · 별을 그리는 기간 안 별 수 상한 | `web/src/three/planets.js:18` · `web/src/ui/hudLogic.js:16-27` · `web/src/three/dustLogic.js:7` |
| **20개** | 잠든 별 화면이 한 번에 받는 수 · 블랙홀이 더 커지지 않는 수 | `server/remind.js:46` · `server/remind.js:59` · `web/src/ui/remindLogic.js:9` · `web/src/ui/remindLogic.js:13` |
| **8개 · 200개** | 관제탑 찾기 결과 별 수 · 요약할 수 있는 별 수 | `rag/answer.py:33-34` · `rag/answer.py:39-40` · `rag/answer.py:669` · `rag/config.py:22-23` · `rag/answer.py:562` |
| **0.25** | 관제탑 찾기에서 버리는 점수(뜻이 비슷한 정도) 기준 | `rag/answer.py:33-34` · `rag/answer.py:39-40` · `rag/answer.py:669` · `rag/config.py:22-23` · `rag/answer.py:562` |
| **200,000자** | 관제탑이 파일 하나에서 읽는 글자 수 | `rag/index.py:285-286` · `rag/extract.py:18` · `rag/extract.py:24-25` · `rag/extract.py:42` · `rag/extract.py:92` · `README.md:183-185` |
| **800자 · 100자** | 관제탑이 글을 자르는 크기 · 겹치는 길이 | `rag/index.py:133-134` · `docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md:60` |

## 아직 정하지 않은 것

| 상태 | 어디 | 내용 |
|---|---|---|
| 미정 | 출시 때 바꿀 것 › 같은 파일 비교 | [큰 파일을 올리기 전에 화면이 지문을 먼저 계산해 묻고, 없을 때만 올리는 방식을 쓸지 아직 정하지 않았습니다(launch-notes에 "선택"으로 적혀 있습니다). 쓰더라도 최종 판단은 서버가 받은 바이트로 합니다. 지금은 파일을 끝까지 받은 뒤 서버가 지문을 비교합니다.](#launch-dup-pre) |
| 미정 | 출시 때 바꿀 것 › 휴지통 | [출시 때 휴지통의 파일도 사용자 용량에 넣을지 아직 정하지 않았습니다. 지금은 휴지통에 있는 동안 디스크 용량을 그대로 씁니다.](#launch-trash-quota) |
| 미정 | 출시 때 바꿀 것 › 관제탑 | [관제탑의 사용자별 사용량 한도와 요금 정책은 아직 정하지 않았습니다. 지금은 저장소 `.env`의 OpenAI 키 하나를 씁니다.](#launch-chat-cost) |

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
| 2026-12-03 | 문서 양식을 docs/example 의 서비스 정책 문서 그대로 바꿈(목차 · 표지 · 주제 판 · 카드 · 번호 규칙 · 근거 스위치 · 라이트/다크 · 모아 보기). 규칙 74개를 카드 29장으로 묶고 문장을 "~입니다"로 바꿈. 확정 수는 세지 않고 확인 필요 · 미정만 셈. |
| 2026-12-07 | 별에 담는 것에 "자주 찾음 안내" 규칙을 더함: 우주에서 ☆를 켜면 토스트로 알리고, 홈 스위치를 켜거나 3번 보면 멈춤(DESIGN.md v0.10.3). |
| 2026-12-07 | 화면 · 기기의 기간 규칙에 "이번 주 = 월요일 ~ 오늘(달력 주)"을 적음. 기간 바(최근 7일)를 관제탑과 같은 달력 주로 맞춤(DESIGN.md v0.10.4). |
