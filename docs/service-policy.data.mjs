// 서비스 정책 문서(docs/service-policy.html · .md)의 내용. 이 파일만 고치고 `npm run build:docs`로 두 파일을 다시 만든다.
// 두 파일을 손으로 고치면 npm test(docSync.test.js)가 실패한다.
// 카드마다 근거(파일:줄 또는 파일:시작-끝)를 단다. DESIGN.md 14장 미정 사항은 줄 대신 ID로 적는다(DESIGN.md:N1): 앞 장이 바뀌어 줄이 밀려도 맞다.
// 근거가 없는 내용은 넣지 않는다.
// st: ok(확정) | mid(조율 중) | open(미정). a: 답(HTML 허용: <q class="ui">). note: 덧붙임 한 줄(선택).
// 고칠 때: CHANGES 에 한 줄을 더하고, 근거 줄을 다시 맞춘 커밋을 META.commit 에 적는다.

export const META = {
  commit: 'eb49645 2026-12-01 21:29',
  made: '2026-11-30',
};

// 바뀐 것(오래된 것부터). [날짜, 내용]
export const CHANGES = [
  ['2026-11-30', '처음 만듦. 실제 앱 기준 카드 80장(확정 72 · 미정 8). 관제탑이 질문할 때 행성 이름 목록도 보낸다는 것을 README에 더해 문서와 코드를 맞춤.'],
  ['2026-12-01', '처음 기간을 오늘에서 전체로 바꾸고, 오늘 별이 없을 때 기간을 저절로 넓히던 동작을 지움. 카드 "처음 열면 어느 기간의 별이 보이나요?"를 더함.'],
  ['2026-12-01', 'DESIGN.md 13장을 고쳐 14장 미정 사항의 근거 줄을 다시 맞춤.'],
  ['2026-12-01', 'DESIGN.md 미정 사항의 근거를 줄 번호 대신 ID(N1 등)로 바꿈.'],
  ['2026-12-01', '카드 "터치 화면에서는 우주를 어떻게 돌아다니나요?"를 더함(빈 곳 누르기 · 두 손가락 집기 · 좁은 화면의 우주 전체 보기). 밀린 controls.js 근거 줄을 맞춤.'],
  ['2026-12-01', '우주 전체 보기 버튼 자리를 찾기 버튼 왼쪽으로 고침.'],
  ['2026-12-01', '미정 5장(N1 · N2 · N3 · N5 · N6)을 정한 대로 확정으로 바꾸고, 근거 줄을 지금 코드에 다시 맞춤(DESIGN.md v0.9.4).'],
];

export const NUMS = [
  ['500MB', '파일 하나 최대 크기'],
  ['50개', '별 하나의 첨부(파일 + 링크) 최대 개수'],
  ['2만 자', '메모(본문) 최대 길이'],
  ['40자', '사람이 직접 쓰는 별 이름 최대 길이'],
  ['20자', '행성 이름 · 한 줄 설명 최대 길이'],
  ['30일', '휴지통에 머무는 기간 (지나면 영구 삭제)'],
  ['14일', '잠든 별 기본 기준 (7 · 14 · 30일 · 끄기)'],
  ['2,000자', '관제탑 질문 최대 길이'],
  ['6개', '이어 묻기로 함께 보내는 같은 대화의 최근 메시지'],
  ['760px / 1100px', '좁은 화면 기준 / 패널 두 개를 나란히 여는 기준'],
];

export const MORE_NUMS = [
  ['200자', '자동으로 붙는 별 이름 · 파일 이름 · 링크 제목 최대 길이'],
  ['3초', '링크 제목을 가져오는 제한 시간'],
  ['0.6초', '메모 입력을 멈춘 뒤 저장까지'],
  ['320px', '이미지 축소본 긴 변'],
  ['500개', '한 번에 옮기거나 지우는 별 수 (넘으면 나눠 보낸다)'],
  ['50개', '홈 목록이 한 번에 보이는 별 수'],
  ['30개', '우주 별 찾기 결과 최대 개수'],
  ['24개 · 2,000개', '행성마다 그리는 3D 별 · 별을 그리는 기간 안 별 수 상한'],
  ['20개', '잠든 별 화면이 한 번에 받는 수 · 블랙홀이 더 커지지 않는 수'],
  ['0.5초', '터치 화면에서 줄을 길게 눌러 메뉴를 여는 시간'],
  ['8개 · 200개', '관제탑 찾기 결과 별 수 · 요약할 수 있는 별 수'],
  ['200,000자', '관제탑이 파일 하나에서 읽는 글자 수'],
];

export const TOPICS = [
  {
    id: 'star',
    title: '별 · 첨부 · 기록하기',
    qas: [
      {
        st: 'ok',
        q: '별 하나에는 무엇을 담나요?',
        a: '메모(글) · 파일 · 링크를 함께 담아 별 하나로 저장합니다. 별의 종류는 첫 첨부의 종류이고, 첨부가 없으면 글입니다.',
        src: ['web/src/ui/saveLogic.js:2', 'server/files.js:228-233', 'server/stars.js:47-50'],
      },
      {
        st: 'ok',
        q: '파일 하나는 몇 MB까지 담을 수 있나요?',
        a: '파일 하나에 500MB까지입니다. 넘는 파일은 그 파일만 빼고 별을 띄우며, <q class="ui">500MB보다 큰 파일은 담을 수 없어요</q>처럼 이유를 알립니다.',
        src: ['server/app.js:18', 'server/files.js:177', 'web/src/ui/saveLogic.js:7', 'web/src/ui/saveLogic.js:15', 'README.md:180'],
      },
      {
        st: 'ok',
        q: '첨부는 몇 개까지 넣을 수 있나요?',
        a: '별 하나에 파일과 링크를 합쳐 50개까지입니다. 넘으면 <q class="ui">첨부는 50개까지 담을 수 있어요</q>로 알립니다.',
        src: ['server/files.js:16', 'server/files.js:287-292', 'web/src/ui/saveLogic.js:8', 'web/src/ui/saveLogic.js:16'],
      },
      {
        st: 'ok',
        q: '메모는 몇 자까지 쓸 수 있나요?',
        a: '2만 자까지입니다(코드 포인트로 셉니다). 18,000자부터 메모 칸 아래에 글자 수를 보입니다.',
        src: ['server/stars.js:11', 'server/stars.js:177-182', 'web/src/ui/detailLogic.js:5', 'web/src/ui/detailLogic.js:116'],
      },
      {
        st: 'ok',
        q: '메모는 언제 저장되나요?',
        a: '저장 버튼 없이, 입력을 멈추고 0.6초 뒤에 저장합니다.',
        src: ['web/src/ui/detailLogic.js:6', 'web/src/ui/detailLogic.js:210-224'],
      },
      {
        st: 'ok',
        q: '별 이름은 어떻게 정해지나요?',
        a: '사람이 직접 쓰는 이름(기록하기의 제목 칸 · 이름 바꾸기)은 40자까지입니다. 비워 두면 메모 첫 줄(40자) → 첫 파일 이름(확장자 뺌) → 첫 링크 제목 → 첫 주소 순으로 정합니다. 파일 이름 · 링크 제목으로 자동으로 붙은 긴 이름은 200자까지 그대로 두고, 고칠 때만 40자 안으로 줄이게 합니다.',
        src: ['web/src/ui/detailLogic.js:412-417', 'server/files.js:104-112', 'server/stars.js:4', 'server/stars.js:7-8'],
      },
      {
        st: 'ok',
        q: '링크는 어떤 주소를 받고, 제목은 어떻게 붙나요?',
        a: 'http:// · https://로 시작하는 주소만 받습니다. 같은 주소는 하나만 남깁니다. 저장할 때 그 페이지의 제목을 3초 안에 가져오고(200자까지), 못 가져오면 주소를 제목으로 씁니다.',
        src: ['server/stars.js:190', 'server/files.js:75-76', 'server/linkTitle.js:87-115', 'server/linkTitle.js:1', 'README.md:179'],
      },
      {
        st: 'ok',
        q: '같은 파일을 또 넣으면 어떻게 되나요?',
        a: '파일 이름이 아니라 내용(SHA-256 지문)으로 알아봅니다. 살아 있는 별에 있는 파일이면 그 첨부만 빼고 <q class="ui">이미 있는 파일</q>로, 휴지통의 별에 있는 파일이면 <q class="ui">휴지통에 같은 파일이 있어요. 휴지통에서 되살려 주세요</q>로 알립니다. 빼고 나서 남는 것이 없으면 별을 만들지 않습니다. 빈 파일(0바이트)은 비교하지 않습니다.',
        src: ['server/files.js:150-154', 'server/files.js:324', 'server/vault.js:64-69', 'web/src/ui/saveLogic.js:309', 'web/src/ui/saveLogic.js:379', 'README.md:188'],
      },
      {
        st: 'ok',
        q: '어떤 파일을 이미지로 다루나요?',
        a: 'png · jpg · jpeg · gif · webp · bmp · avif · tif · tiff · heic 확장자이고 브라우저가 보낸 형식도 이미지일 때만 이미지로 다루고, 긴 변 320px 축소본을 만듭니다. svg는 스크립트를 담을 수 있어 이미지가 아니라 파일로 둡니다.',
        src: ['server/files.js:18-19', 'server/files.js:21-24', 'server/vault.js:11', 'server/vault.js:122'],
      },
      {
        st: 'ok',
        q: '파일 이름은 그대로 저장되나요?',
        a: '경로가 섞여 있으면 마지막 조각만, 제어 문자와 글자 방향을 뒤집는 문자는 빼고 저장합니다. 200자를 넘으면 확장자를 남기고 자르고, 비면 <code>untitled</code>입니다.',
        src: ['server/files.js:8', 'server/files.js:26-56'],
      },
      {
        st: 'ok',
        q: '자주 찾는 별을 따로 볼 수 있나요?',
        a: '별마다 ☆(자주 찾음)를 켜고 끌 수 있고, 홈 목록에서 ☆ 별만 걸러 볼 수 있습니다.',
        src: ['server/stars.js:62', 'server/stars.js:247-251'],
      },
      {
        st: 'ok',
        q: '여러 별을 한꺼번에 옮기거나 지울 때 한도가 있나요?',
        a: '요청 하나에 500개까지 받습니다. 화면은 고른 별을 500개씩 나눠 보내고, 앞 묶음만 처리되고 멈추면 처리된 수를 알립니다.',
        src: ['server/stars.js:92-97', 'web/src/ui/planetLogic.js:317', 'web/src/ui/planetLogic.js:347-350'],
      },
    ],
  },
  {
    id: 'planet',
    title: '행성 · 미분류',
    qas: [
      {
        st: 'ok',
        q: '행성 이름과 설명은 몇 자까지인가요?',
        a: '이름은 1~20자, 한 줄 설명은 20자까지입니다. 보이지 않는 글자를 빼고 앞뒤 공백을 뗀 뒤에 셉니다.',
        src: ['server/planets.js:8', 'server/planets.js:20-21', 'server/planets.js:31', 'web/src/ui/planetLogic.js:5'],
      },
      {
        st: 'ok',
        q: '행성 모습은 몇 가지인가요?',
        a: '색 16가지, 장식 10가지입니다. 새 행성은 만든 차례대로 색 · 장식을 돌려 가며 정하고, 고리는 저절로 두르지 않고 사용자가 고릅니다.',
        src: ['server/planets.js:4-5', 'server/planets.js:71-74'],
      },
      {
        st: 'ok',
        q: '"미분류"는 무엇인가요?',
        a: '늘 있는 잠긴 행성입니다(설명 <q class="ui">고르지 않고 저장한 기록</q>). 이름 · 설명 · 모습을 바꿀 수 없고, 지우거나 다른 행성으로 합칠 수 없습니다. 다른 행성을 미분류로 합치거나 별을 미분류로 옮기는 것은 됩니다.',
        src: ['docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:11-12', 'server/planets.js:57-63', 'server/planets.js:213', 'server/planets.js:233'],
      },
      {
        st: 'ok',
        q: '기록하기를 열면 어느 행성이 골라져 있나요?',
        a: '열려 있는 행성 패널의 행성, 없으면 미분류입니다. 마지막으로 저장한 행성은 쓰지 않습니다.',
        src: ['web/src/ui/saveLogic.js:154-166', 'docs/superpowers/specs/2026-11-26-unsorted-planet-design.md:16'],
      },
      {
        st: 'ok',
        q: '별이 있는 행성을 지우면 별은 어떻게 되나요?',
        a: '별을 다른 행성으로 옮기고 지우거나, 별과 함께 지울 수 있습니다. 함께 지우면 별만 휴지통으로 가고 행성은 휴지통에 들어가지 않습니다. 별이 없는 행성은 그냥 지웁니다.',
        src: ['server/planets.js:252-260', 'server/planets.js:262-275', 'server/planets.js:277-283', 'web/src/ui/planetLogic.js:59-64', 'README.md:187'],
      },
      {
        st: 'ok',
        q: '행성 두 개를 합칠 수 있나요?',
        a: '한 행성의 별을 다른 행성으로 모두 옮기고 원래 행성을 지웁니다. 그 행성에 있던 휴지통의 별도 함께 옮겨, 되살리면 합친 행성으로 돌아옵니다.',
        src: ['server/planets.js:168-177', 'server/planets.js:229-243'],
      },
    ],
  },
  {
    id: 'trash',
    title: '지우기 · 휴지통',
    qas: [
      {
        st: 'ok',
        q: '별을 지우면 바로 없어지나요?',
        a: '아니요, 휴지통으로 가서 30일 동안 머문 뒤 저절로 영구 삭제됩니다. 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별 블랙홀 · 관제탑 색인에서 모두 빠집니다.',
        src: ['server/trash.js:5', 'server/trash.js:14', 'README.md:45'],
      },
      {
        st: 'ok',
        q: '지울 때 확인 창이 뜨나요?',
        a: '별 하나는 묻지 않고 바로 휴지통으로 옮기고 되돌리기를 줍니다. 여러 개를 한꺼번에 옮길 때는 <q class="ui">N개를 휴지통으로 옮길까요?</q> <q class="ui">30일 동안 휴지통에서 되살릴 수 있어요.</q>로 한 번 묻고, 되돌릴 수 있는 일이라 노랑 확정입니다.',
        src: ['web/src/ui/starActions.js:185', 'web/src/ui/starActions.js:195', 'web/src/ui/starActions.js:103', 'web/src/ui/trashLogic.js:69-77'],
      },
      {
        st: 'ok',
        q: '되돌릴 수 없는 지우기는 무엇인가요?',
        a: '휴지통 창의 영구 삭제와 휴지통 비우기입니다. 확인 창에 <q class="ui">되돌릴 수 없어요.</q>를 쓰고 핑크 확정이며, 첨부가 있으면 보관함 복사본도 함께 지워진다고 알립니다.',
        src: ['web/src/ui/trashLogic.js:3', 'web/src/ui/trashLogic.js:55-62', 'web/src/ui/trashLogic.js:64-67'],
      },
      {
        st: 'ok',
        q: '영구 삭제는 언제 되나요? 파일은요?',
        a: '30일이 지난 별은 서버를 켤 때 한 번, 켜 둔 동안 하루에 한 번 영구 삭제합니다. 보관함의 파일은 영구 삭제할 때 지우므로, 휴지통에 있는 동안은 디스크 용량을 그대로 씁니다.',
        src: ['server/trash.js:89-90', 'server/trash.js:93-94', 'server/trash.js:78-85', 'docs/launch-notes.md:24-25'],
      },
      {
        st: 'ok',
        q: '되살리면 어디로 돌아오나요?',
        a: '원래 행성으로 돌아옵니다. 원래 행성이 지워졌으면 미분류로 오고, 휴지통에서는 원래 행성 이름을 기억해 <q class="ui">원래 \'OO\' · N일 뒤 사라져요</q>처럼 보여 줍니다. 되살린 별은 본 때를 지금으로 바꿔 바로 잠든 별이 되지 않습니다.',
        src: ['server/trash.js:43-46', 'server/trash.js:118-119', 'server/trash.js:127-128', 'web/src/ui/trashLogic.js:17-22', 'web/src/ui/trashLogic.js:37'],
      },
      {
        st: 'ok',
        q: '휴지통에만 별이 남은 행성은 지울 수 있나요?',
        a: '빈 행성으로 보고 지울 수 있습니다. 휴지통의 별은 미분류에 맡기고 원래 이름은 남깁니다.',
        src: ['server/planets.js:277-283', 'server/trash.js:43-46'],
      },
    ],
  },
  {
    id: 'remind',
    title: '잠든 별 블랙홀',
    qas: [
      {
        st: 'ok',
        q: '"잠든 별"은 어떤 별인가요?',
        a: '마지막으로 본 때부터 정한 날수(기본 14일)가 지났고 알림을 끄지 않은 별입니다. 휴지통의 별은 넣지 않습니다.',
        src: ['server/remind.js:3', 'server/remind.js:12', 'server/remind.js:56'],
      },
      {
        st: 'ok',
        q: '기준 날수는 바꿀 수 있나요?',
        a: '7일 · 14일 · 30일 · 끄기 중에서 고릅니다. 끄면 블랙홀을 만들지 않고 홈 표시도 사라집니다.',
        src: ['server/remind.js:7', 'server/remind.js:11', 'web/src/ui/remindLogic.js:3-8', 'web/src/ui/remindLogic.js:38'],
      },
      {
        st: 'ok',
        q: '"봤다"는 언제 적히나요?',
        a: '별 상세를 열거나 관제탑 답의 출처를 누를 때 서버 시계로 적습니다. 새 별은 넣은 때부터 셉니다.',
        src: ['server/stars.js:298-304', 'server/stars.js:132'],
      },
      {
        st: 'ok',
        q: '잠든 별 화면에서 무엇을 할 수 있나요?',
        a: '나중에 다시(본 때를 지금으로), 알림 끄기, 되돌리기를 할 수 있습니다. 알림을 끈 별을 다시 알림 받기로 돌리면 날짜를 처음부터 다시 셉니다.',
        src: ['server/remind.js:5-6', 'server/remind.js:9', 'server/remind.js:74-75'],
      },
      {
        st: 'ok',
        q: '잠든 별이 많으면요?',
        a: '오래 안 본 순으로 20개씩 받습니다. 블랙홀은 20개에서 더 커지지 않습니다.',
        src: ['server/remind.js:46', 'server/remind.js:59', 'web/src/ui/remindLogic.js:9', 'web/src/ui/remindLogic.js:13'],
      },
      {
        st: 'ok',
        q: '블랙홀 전환은 매번 전체 길이로 보여 주나요?',
        a: '네, 매번 전체 길이로 보여 줍니다. 짧게 넘기려면 전환 중에 클릭하거나 Esc를 누릅니다.',
        src: ['DESIGN.md:1552', 'DESIGN.md:1257'],
      },
    ],
  },
  {
    id: 'chat',
    title: '관제탑(챗봇)',
    qas: [
      {
        st: 'ok',
        q: '관제탑은 처음부터 켜져 있나요?',
        a: '기본은 꺼져 있고, 켜기 전에는 OpenAI로 아무것도 보내지 않습니다. 켜려면 안내에 동의해야 하고, 꺼져 있으면 질문을 받지 않습니다.',
        src: ['server/rag/sync.js:9', 'server/rag/chat.js:107', 'server/rag/chat.js:291', 'README.md:71'],
      },
      {
        st: 'ok',
        q: '별을 읽어 둘 때(색인) OpenAI로 무엇을 보내나요?',
        a: '빼 두지 않은 행성의 별 제목 · 행성 이름 · 본문 · 메모, 링크 제목 · 주소, 글을 뽑을 수 있는 첨부 파일의 본문(파일 이름 포함)입니다.',
        src: ['rag/index.py:263', 'rag/index.py:276-277', 'rag/index.py:300', 'README.md:106'],
      },
      {
        st: 'ok',
        q: '질문할 때 OpenAI로 무엇을 보내나요?',
        a: '질문, 같은 대화의 최근 메시지 6개, 지금 화면의 행성 · 별, 오늘 날짜, 빼 두지 않은 행성의 목록(id · 이름), 질문과 관련된 기록 조각을 보냅니다. 행성 목록은 질문 속 행성을 알아보는 데 씁니다.',
        src: ['server/rag/chat.js:7', 'server/rag/chat.js:313-315', 'rag/answer.py:324', 'rag/prompts.py:36', 'README.md:107'],
      },
      {
        st: 'ok',
        q: '읽지 않을 행성을 뺄 수 있나요?',
        a: '설정에서 "관제탑이 읽지 않을 행성"을 고릅니다. 빼면 그 행성의 읽어 둔 내용은 바로 지우고, 질문할 때 그 행성 이름도 보내지 않습니다. 지금 화면이 빼 둔 행성 · 그 별이면 화면 맥락을 버립니다.',
        src: ['server/rag/chat.js:295-296', 'server/rag/sync.js:326-331', 'README.md:100', 'README.md:102'],
      },
      {
        st: 'ok',
        q: '관제탑이 읽지 못하는 것은 무엇인가요?',
        a: '이미지 속 글자, 스캔한 PDF, hwp 본문, 링크한 페이지의 본문은 읽지 않고 파일 이름이나 링크 제목 · 주소만 읽습니다. 본문을 읽는 형식은 txt · md · csv · json · log · html · htm · pdf · docx · xlsx · pptx · hwpx이고, 파일 하나에서 200,000자까지 읽습니다.',
        note: '스캔 PDF는 공백을 뺀 글자가 20자 미만인 PDF로 본다 (rag/extract.py:24)',
        src: ['rag/index.py:285-286', 'rag/extract.py:18', 'rag/extract.py:24-25', 'rag/extract.py:42', 'rag/extract.py:92', 'README.md:183-185'],
      },
      {
        st: 'ok',
        q: '휴지통의 별도 읽나요?',
        a: '읽지 않습니다. 휴지통으로 옮기면 색인에서 빼고, 되살리면 새 별처럼 다시 읽습니다.',
        src: ['server/rag/sync.js:5', 'server/trash.js:18-41', 'README.md:114'],
      },
      {
        st: 'ok',
        q: '비용 때문에 뺀 기능이 있나요?',
        a: '"모든 별 다시 읽기" 버튼을 비용 때문에 뺐습니다. 읽기에 실패한 별의 [다시 시도]만 있습니다. 화면에는 요청 수를 보여 주지 않습니다.',
        src: ['docs/launch-notes.md:44', 'README.md:114'],
      },
      {
        st: 'ok',
        q: 'OpenAI 키는 어디에 있고, 어디로 오가나요?',
        a: '프로젝트 맨 위 <code>.env</code>에 두고 git에는 올리지 않습니다. 키는 파이썬 쪽만 읽고 화면이나 Node 서버로는 오가지 않으며, 상태 확인에도 "있다 / 없다"만 내보냅니다.',
        src: ['rag/config.py:74', 'server/rag/chat.js:44-53', 'README.md:86', 'README.md:94'],
      },
      {
        st: 'ok',
        q: '관제탑이 별을 만들거나 고치나요?',
        a: '기록을 읽기만 합니다. 별을 만들거나 고치거나 지우지 않고, 답을 별로 남기려면 사용자가 "별로 저장"을 누릅니다.',
        src: ['README.md:186'],
      },
      {
        st: 'ok',
        q: '질문은 몇 자까지 쓸 수 있나요?',
        a: '2,000자까지이고, 1,800자부터 글자 수를 보입니다. 대화 이름은 첫 질문의 앞 30자입니다.',
        src: ['server/rag/chat.js:8-9', 'server/rag/chat.js:322', 'web/src/ui/chatLogic.js:4-5'],
      },
      {
        st: 'ok',
        q: '답의 범위에 한도가 있나요?',
        a: '찾기는 별 8개까지 보여 줍니다. 요약할 별이 200개를 넘으면 <q class="ui">범위가 너무 넓어요. 기간이나 행성을 좁혀 주세요.</q>로 답합니다. 찾지 못하면 <q class="ui">기록에서 찾지 못했어요.</q>입니다.',
        src: ['rag/answer.py:33-34', 'rag/answer.py:39-40', 'rag/answer.py:669'],
      },
      {
        st: 'ok',
        q: '어떤 OpenAI 모델을 쓰나요?',
        a: '기본은 답에 <code>gpt-4o-mini</code>, 색인에 <code>text-embedding-3-small</code>입니다. <code>.env</code>의 <code>OPENAI_MODEL</code> · <code>OPENAI_EMBED_MODEL</code>로 바꿀 수 있습니다.',
        src: ['rag/config.py:16-17', 'README.md:90', 'README.md:94'],
      },
      {
        st: 'ok',
        q: '긴 답은 어떻게 보이나요?',
        a: '600자 또는 12줄 이상이면 "크게 보기"를 둡니다.',
        src: ['web/src/ui/chatLogic.js:223-224'],
      },
    ],
  },
  {
    id: 'search',
    title: '찾기 · 검색',
    qas: [
      {
        st: 'ok',
        q: '홈 목록 검색은 무엇을 찾나요?',
        a: '별의 제목 · 메모(본문)에서 찾습니다. 대소문자 · 띄어쓰기 · 낱말 순서는 가리지 않고, 한 글자 낱말은 앞 낱말에 붙여 찾습니다. 휴지통의 별은 나오지 않습니다.',
        src: ['web/src/ui/homeLogic.js:12-15', 'web/src/ui/homeLogic.js:19', 'web/src/ui/searchMatch.js:2', 'web/src/ui/searchMatch.js:8-24', 'server/trash.js:6'],
      },
      {
        st: 'ok',
        q: '우주 화면의 별 찾기는 어떻게 다른가요?',
        a: '기간과 상관없이 모든 별의 제목 · 내용 · 메모에서 찾고, 최신 30개까지 보입니다. 검색어가 비면 최근 별 5개를 보입니다. 결과를 누르면 그 별로 날아가고, 기간 밖의 별이면 그 별 하나만 잠시 보여 줍니다.',
        src: ['web/src/ui/search.js:4', 'web/src/ui/search.js:6', 'web/src/ui/search.js:18', 'web/src/ui/search.js:58'],
      },
      {
        st: 'ok',
        q: '찾는 말이 지금 행성 · 기간에 없으면요?',
        a: '다른 행성이나 기간에는 있는지, 어디에도 없는지를 나눠서 안내합니다.',
        src: ['web/src/ui/homeLogic.js:89-98'],
      },
    ],
  },
  {
    id: 'data',
    title: '데이터 저장 · 백업',
    qas: [
      {
        st: 'ok',
        q: '기록은 어디에 저장되나요?',
        a: '사용자 홈 폴더의 <code>spaceLog</code> 폴더입니다. <code>spacelog.db</code>(행성과 별), <code>vault/</code>(파일 복사본), <code>thumbs/</code>(이미지 축소본), <code>rag/</code>(관제탑 색인, 켰을 때만)가 들어 있습니다. 위치는 환경 변수 <code>SPACELOG_DATA</code>로 바꿉니다.',
        src: ['server/index.js:12', 'README.md:36', 'README.md:38-43', 'README.md:51'],
      },
      {
        st: 'ok',
        q: '원본 파일을 옮기거나 고치나요?',
        a: '아니요, 보관함(<code>vault/</code>)에 복사본을 두고 원본은 건드리지 않습니다. "원본 열기"로 열리는 것도 복사본입니다.',
        src: ['README.md:41', 'README.md:182', 'server/vault.js:64-69'],
      },
      {
        st: 'ok',
        q: '백업은 어떻게 하나요?',
        a: '서버를 끈 다음 데이터 폴더를 통째로 복사합니다. 되돌릴 때는 <code>spacelog.db</code> · <code>vault/</code> · <code>thumbs/</code>를 반드시 같은 시점의 것으로 함께 되돌립니다.',
        src: ['README.md:57', 'README.md:64'],
      },
      {
        st: 'ok',
        q: 'DB 구조가 바뀔 때 데이터가 사라질 위험은 없나요?',
        a: '옮기기 전의 DB를 <code>spacelog.db.bak-&lt;판&gt;</code>으로 남깁니다. 임시 이름으로 만든 뒤 바꿔 달아 반쪽짜리 백업이 남지 않게 합니다.',
        src: ['server/db.js:155-169'],
      },
      {
        st: 'ok',
        q: '기록과 연결되지 않은 파일은 어떻게 되나요?',
        a: '지우지 않고 <code>orphans/</code> 폴더로 옮겨 둡니다(만든 지 1시간이 넘은 것만, 서버를 켤 때). 필요 없으면 직접 지웁니다.',
        src: ['server/vault.js:151', 'server/vault.js:153-158', 'server/app.js:51-64', 'README.md:65'],
      },
      {
        st: 'ok',
        q: '여러 기기에서 같이 쓸 수 있나요?',
        a: '한 사람이 한 컴퓨터에서 쓰는 앱이라 기기 사이 동기화는 없습니다. 같은 데이터 폴더로 서버를 두 개 띄우지 않습니다.',
        src: ['README.md:177', 'README.md:63'],
      },
    ],
  },
  {
    id: 'account',
    title: '계정 · 로그인',
    qas: [
      {
        st: 'ok',
        q: '로그인은 실제로 되나요?',
        a: '서버에 계정 기능이 아직 없어서 화면만 있습니다. 아무 이메일 · 비밀번호로 들어가고, 로그인 상태는 그 브라우저(localStorage)에만 남습니다.',
        src: ['web/src/ui/account.js:1-2', 'docs/launch-notes.md:35'],
      },
      {
        st: 'ok',
        q: '회원가입 · Google 로그인 · 비밀번호 찾기는요?',
        a: '회원가입은 칸만 검사하고 바로 들어갑니다. "Google 계정으로 계속하기"는 구글 창을 띄우지 않고 보여 주기용 계정으로 들어갑니다. "비밀번호를 잊으셨나요?"는 준비 중이라고만 알립니다.',
        src: ['web/src/ui/account.js:3-5'],
      },
      {
        st: 'ok',
        q: '계정 설정에서 바뀌는 것은 무엇인가요?',
        a: '우주선장 이름만 실제로(그 브라우저에서) 바뀝니다. 비밀번호 변경 · 회원 탈퇴는 확인 문구만 보여 줍니다.',
        src: ['web/src/ui/account.js:6'],
      },
      {
        st: 'ok',
        q: '화면의 입력 규칙은 무엇인가요?',
        a: '이름은 20자까지, 비밀번호는 8자 이상입니다(화면에서만 검사합니다).',
        src: ['web/src/ui/account.js:21-22', 'web/src/ui/account.js:151', 'web/src/ui/account.js:155'],
      },
      {
        st: 'ok',
        q: '로그인 전에는 무엇이 보이나요?',
        a: '기록과 관련된 것을 숨깁니다.',
        src: ['web/src/ui/account.js:7'],
      },
    ],
  },
  {
    id: 'security',
    title: '보안',
    qas: [
      {
        st: 'ok',
        q: '다른 기기에서 접속할 수 있나요?',
        a: '없습니다. 서버는 <code>127.0.0.1</code>에만 열립니다.',
        src: ['server/index.js:9', 'server/index.js:32', 'README.md:178'],
      },
      {
        st: 'ok',
        q: '다른 웹사이트가 이 서버를 부를 수 있나요?',
        a: 'Host · Origin 검사로 막습니다(다른 사이트의 요청, 이름만 바꾼 접근). Origin이 없는 교차 사이트 요청도 거절합니다. 개발용 주소(5173)는 개발 모드에서만 허용합니다.',
        src: ['server/guard.js:1', 'server/guard.js:13', 'server/guard.js:18-20', 'server/index.js:13-14', 'server/index.js:22'],
      },
      {
        st: 'ok',
        q: '"원본 열기"는 어떤 파일이든 여나요?',
        a: '허용 목록(이미지 · 문서 · 음악 · 동영상 · 압축 파일)만 기본 프로그램으로 엽니다. 확장자 없음 · svg · html · 스크립트 · 실행 파일 같은 나머지는 열지 않고 폴더에서 보여 줍니다.',
        src: ['server/vault.js:22-29', 'server/attachments.js:134-146', 'README.md:181'],
      },
      {
        st: 'ok',
        q: '보관함 밖의 파일을 열 수는 없나요?',
        a: '보관함 · 축소본 폴더 밖을 가리키는 경로는 거절합니다. 응답에도 보관함 경로와 파일 지문은 내보내지 않습니다.',
        src: ['server/vault.js:35-46', 'server/stars.js:32-45', 'server/stars.js:52-72'],
      },
      {
        st: 'ok',
        q: '밖으로 나가는 요청은 무엇인가요?',
        a: '관제탑을 켰을 때 OpenAI로 보내는 것과, 링크를 저장할 때 그 주소의 제목을 가져오는 것뿐입니다.',
        src: ['README.md:179'],
      },
    ],
  },
  {
    id: 'device',
    title: '화면 · 기기',
    qas: [
      {
        st: 'ok',
        q: '좁은 화면의 기준은 몇 px인가요?',
        a: '760px 이하를 좁은 화면으로 보고 배치를 바꿉니다.',
        src: ['web/src/ui/hudLogic.js:106-114', 'web/src/ui/topbarLogic.js:3-13', 'web/src/three/scene.js:84'],
      },
      {
        st: 'ok',
        q: '넓은 화면에서 창을 나란히 여는 기준은요?',
        a: '1100px 이상이면 행성 패널과 관제탑 창을 오른쪽에 나란히 엽니다.',
        src: ['web/src/three/controls.js:506-508'],
      },
      {
        st: 'ok',
        q: '터치 화면에서는 우주를 어떻게 돌아다니나요?',
        a: '빈 곳을 누르면 그 지점으로 날아가고, 행성을 누르면 그 행성으로 날아갑니다. 한 손가락으로 끌면 둘러보고, 두 손가락으로 집으면 확대 · 축소합니다. 좁은 화면에는 위 줄 맨 앞(찾기 버튼 왼쪽)에 <q class="ui">우주 전체 보기</q> 버튼이 있어 카메라를 행성이 모두 보이는 자리로 물립니다.',
        src: ['web/src/three/controls.js:181-193', 'web/src/three/controls.js:195-211', 'web/src/three/controls.js:256-259', 'web/src/three/controls.js:298-305', 'web/index.html:160', 'web/src/styles/app.css:481', 'web/src/styles/app.css:494', 'web/src/ui/hud.js:246-251'],
      },
      {
        st: 'ok',
        q: '터치 화면에서는 메뉴를 어떻게 여나요?',
        a: '목록 줄을 0.5초 길게 누르면 그 줄의 ⋯ 메뉴가 열립니다. 손가락이 움직이면 스크롤로 보고 취소합니다.',
        src: ['web/src/ui/longPress.js:1', 'web/src/ui/longPress.js:7-8'],
      },
      {
        st: 'ok',
        q: '처음 열면 어느 기간의 별이 보이나요?',
        a: '전체 기간입니다. 홈과 우주가 같은 기간을 쓰고, 기간 바에서 전체 · 오늘 · 이번 주 · 직접 지정으로 바꿀 수 있습니다.',
        src: ['web/src/store.js:32-33', 'web/index.html:84', 'web/index.html:155', 'web/src/ui/homeList.js:198'],
      },
      {
        st: 'ok',
        q: '우주에 별이 아주 많으면요?',
        a: '행성마다 최근 별 24개만 3D로 그립니다. 기간 안의 별이 2,000개를 넘으면 별을 그리지 않고 띠 배너와 <q class="ui">오늘만 보기</q> 버튼을 보입니다. 미분류의 별은 먼지로 300알까지 그립니다.',
        src: ['web/src/three/planets.js:18', 'web/src/ui/hudLogic.js:15-27', 'web/src/three/dustLogic.js:7'],
      },
      {
        st: 'ok',
        q: '홈 목록은 한 번에 몇 개 보이나요?',
        a: '50개씩 보입니다.',
        src: ['web/src/ui/homeLogic.js:6'],
      },
      {
        st: 'ok',
        q: '좁은 화면에서 행성 버튼 이름이 잘리는 문제는요?',
        a: '좁은 화면에서는 "전체 보기"를 "전체"로 줄여 보입니다. 다른 행성을 고르면 그 이름이 들어가고, 긴 이름은 말줄임입니다.',
        src: ['DESIGN.md:653', 'web/src/ui/homeList.js:270'],
      },
      {
        st: 'ok',
        q: '홈 목록의 종류 표기는 이대로 가나요?',
        a: '네, 지금처럼 "글 · 파일 1개"로 씁니다.',
        src: ['DESIGN.md:1552'],
      },
      {
        st: 'ok',
        q: '"우주에서 보기" 뒤 홈으로 돌아오면 어디가 보이나요?',
        a: '목록이 보입니다. 상세의 "우주에서 보기"로 나갔으면 돌아올 때 상세를 닫습니다.',
        src: ['DESIGN.md:1263', 'web/src/ui/homeList.js:693'],
      },
      {
        st: 'ok',
        q: '자동 비행 시간은 고정인가요?',
        a: '네, 거리와 상관없이 1.2초입니다.',
        src: ['DESIGN.md:1552', 'web/src/three/controls.js:408'],
      },
    ],
  },
  {
    id: 'launch',
    title: '출시 때 바꿀 것',
    qas: [
      {
        st: 'ok',
        q: '여러 사용자가 쓰면 같은 파일 비교는 어떻게 바꾸나요?',
        a: '사용자별로 비교합니다. 지문 비교 질의에 사용자 조건을 더하고 유일 색인을 (사용자, 지문)으로 바꿉니다. 그대로 두면 A가 올린 파일을 B가 올리지 못합니다.',
        src: ['docs/launch-notes.md:16', 'server/files.js:150-154'],
      },
      {
        st: 'ok',
        q: '다른 사람이 같은 파일을 가졌는지 드러나나요?',
        a: '드러내지 않습니다. 저장 공간을 아끼려고 같은 바이트를 하나만 두더라도 화면에는 알리지 않습니다.',
        src: ['docs/launch-notes.md:17', 'server/files.js:150-154'],
      },
      {
        st: 'open',
        q: '큰 파일은 올리기 전에 중복을 먼저 확인하나요?',
        a: '화면이 지문을 먼저 계산해 묻고 없을 때만 올리는 방식을 "선택"으로 적어 두었습니다. 이때도 최종 판단은 서버가 받은 바이트로 합니다.',
        src: ['docs/launch-notes.md:18'],
      },
      {
        st: 'ok',
        q: '파일 저장소가 바뀌어도 중복 판단은 서버가 하나요?',
        a: '네, S3 같은 곳에 두면 서버가 받아 넘기며 지문을 만들거나, 업로드가 끝난 뒤 서버가 확인하는 단계를 둡니다.',
        src: ['docs/launch-notes.md:19'],
      },
      {
        st: 'ok',
        q: '휴지통 영구 삭제는 출시 때 어떻게 도나요?',
        a: '서버가 늘 켜져 있으므로 "켤 때"에 기대지 않고, 정해진 시각에 도는 작업(크론 · 큐)으로 옮깁니다. 영구 삭제는 백업 보관 기간과 함께 개인정보 처리방침에 적습니다.',
        src: ['docs/launch-notes.md:28', 'docs/launch-notes.md:30'],
      },
      {
        st: 'open',
        q: '휴지통의 파일도 사용자 용량에 넣나요?',
        a: '아직 정하지 않았습니다. 출시 때 정합니다.',
        src: ['docs/launch-notes.md:29'],
      },
      {
        st: 'ok',
        q: '로그인은 출시 때 어떻게 하나요?',
        a: '실제 인증을 붙입니다. 같은 파일 비교 · 휴지통의 "사용자" 조건은 인증이 생긴 뒤에 넣습니다.',
        src: ['docs/launch-notes.md:38'],
      },
      {
        st: 'open',
        q: '관제탑 사용량 한도나 요금이 있나요?',
        a: '사용자별 사용량 한도와 요금 정책은 출시 때 정합니다. 지금은 저장소 <code>.env</code>의 OpenAI 키 하나를 씁니다.',
        src: ['docs/launch-notes.md:43', 'docs/launch-notes.md:47'],
      },
      {
        st: 'ok',
        q: '관제탑 색인은 출시 때 어떻게 나누나요?',
        a: '사용자별로 나눕니다.',
        src: ['docs/launch-notes.md:48'],
      },
    ],
  },
];
