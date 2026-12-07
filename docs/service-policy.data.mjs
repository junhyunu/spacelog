// 서비스 정책 문서(docs/service-policy.html · .md)의 내용. 이 파일만 고치고 `npm run build:docs`로 두 파일을 다시 만든다.
// 두 파일을 손으로 고치면 npm test(docSync.test.js)가 실패한다. 만드는 법은 scripts/service-policy/build.mjs(양식은 docs/example 의 서비스 정책 문서 그대로).
// 구조: 주제(01 ~) → 카드(1-1 ~) → 규칙(번호 붙은 문장). 문장은 "~입니다"로 쓴다.
// 규칙마다 근거를 단다. 근거는 '파일@찾을 글자'(+n 이면 그 줄부터 n줄 더)로 적고, 만들 때 줄 번호로 바꿔 넣는다(코드가 밀려도 맞는다).
// 근거가 없는 내용은 넣지 않는다. 확정 표시는 두지 않는다(여기 적힌 것은 지금 앱이 그대로 동작하는 규칙이다).
// 정하지 않은 것만 flag 로 표시한다. 문장 안에 무엇을 정하지 않았는지 적는다:
//   check(확인 필요): 앱에서 돌아가지만 정했다는 기록이 없거나(스펙의 "(내 판단)" · "만드는 사람에게 맡기는 것" · 코드에만 있는 값) 문서와 코드가 다른 것
//   open(미정): 저장소에 아직 정하지 않았다고 적힌 것(docs/launch-notes.md · DESIGN.md 14장)
//   정하면 flag 를 지우고 문장을 고친 뒤 docs/decisions.md 에 한 줄을 더한다.
// 규칙: { id, text(HTML 허용: <q class="ui"> 화면 문구, <code>), src[], why?{ t, src }(저장소에 적힌 까닭만, "덧붙임"에 보인다), note?(덧붙임), flag?{ k } }
// 고칠 때: CHANGES 에 한 줄을 더한다.

export const META = {
  commit: '918076f 2026-12-03',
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
  ['2026-12-02', '질문 카드를 주제별 규칙("~한다")으로 바꾸고 확정 표시를 뺌. 정하지 않은 것만 확인 필요 · 미정으로 표시. 확인 필요 후보 13건을 지금 동작대로 정함(docs/decisions.md). 관제탑 찾기 기준 점수 0.25 · 글 자르기 800자와 예전 긴 메모 처리를 규칙에 더함. 화면 동작 9장은 디자인 시스템 · DESIGN.md로 옮김. 근거를 파일@글자로 바꿔 줄이 밀려도 맞게 함.'],
  ['2026-12-03', '문서 양식을 docs/example 의 서비스 정책 문서 그대로 바꿈(목차 · 표지 · 주제 판 · 카드 · 번호 규칙 · 근거 스위치 · 라이트/다크 · 모아 보기). 규칙 74개를 카드 29장으로 묶고 문장을 "~입니다"로 바꿈. 확정 수는 세지 않고 확인 필요 · 미정만 셈.'],
  ['2026-12-07', '별에 담는 것에 "자주 찾음 안내" 규칙을 더함: 우주에서 ☆를 켜면 토스트로 알리고, 홈 스위치를 켜거나 3번 보면 멈춤(DESIGN.md v0.10.3).'],
  ['2026-12-07', '화면 · 기기의 기간 규칙에 "이번 주 = 월요일 ~ 오늘(달력 주)"을 적음. 기간 바(최근 7일)를 관제탑과 같은 달력 주로 맞춤(DESIGN.md v0.10.4).'],
];

// 핵심 숫자: [값, 뜻, 규칙 id]. 값은 그 규칙의 문장에 있어야 한다(만들 때 확인).
export const NUMS = [
  ['500MB', '파일 하나 최대 크기', 'star-size'],
  ['50개', '별 하나의 첨부(파일 + 링크) 최대 개수', 'star-attach'],
  ['2만 자', '메모(본문) 최대 길이', 'star-memo'],
  ['40자', '사람이 직접 쓰는 별 이름 최대 길이', 'star-name'],
  ['20자', '행성 이름 · 한 줄 설명 최대 길이', 'planet-name'],
  ['30일', '휴지통에 머무는 기간 (지나면 영구 삭제)', 'trash-keep'],
  ['14일', '잠든 별 기본 기준 (7 · 14 · 30일 · 끄기)', 'remind-what'],
  ['2,000자', '관제탑 질문 최대 길이', 'chat-question'],
  ['6개', '이어 묻기로 함께 보내는 같은 대화의 최근 메시지', 'chat-ask-send'],
  ['760px', '좁은 화면 기준', 'device-narrow'],
];

export const MORE_NUMS = [
  ['200자', '자동으로 붙는 별 이름 · 파일 이름 · 링크 제목 최대 길이', 'star-name'],
  ['3초', '링크 제목을 가져오는 제한 시간', 'star-link'],
  ['0.6초', '메모 입력을 멈춘 뒤 저장까지', 'star-memo-save'],
  ['320px', '이미지 축소본 긴 변', 'star-image'],
  ['500개', '한 번에 옮기거나 지우는 별 수 (넘으면 나눠 보낸다)', 'star-bulk'],
  ['50개', '홈 목록이 한 번에 보이는 별 수', 'device-homelist'],
  ['30개', '우주 별 찾기 결과 최대 개수', 'search-space'],
  ['24개 · 2,000개', '행성마다 그리는 3D 별 · 별을 그리는 기간 안 별 수 상한', 'device-many'],
  ['20개', '잠든 별 화면이 한 번에 받는 수 · 블랙홀이 더 커지지 않는 수', 'remind-many'],
  ['8개 · 200개', '관제탑 찾기 결과 별 수 · 요약할 수 있는 별 수', 'chat-range'],
  ['0.25', '관제탑 찾기에서 버리는 점수(뜻이 비슷한 정도) 기준', 'chat-range'],
  ['200,000자', '관제탑이 파일 하나에서 읽는 글자 수', 'chat-cannot'],
  ['800자 · 100자', '관제탑이 글을 자르는 크기 · 겹치는 길이', 'chat-chunk'],
];

const ui = (s) => `<q class="ui">${s}</q>`;

export const TOPICS = [
  {
    id: 'star',
    title: '별 · 첨부 · 기록하기',
    cards: [
      {
        id: 'star-basics',
        title: '별에 담는 것',
        rules: [
          { id: 'star-content', text: '메모(글) · 파일 · 링크를 함께 담아 별 하나로 저장합니다. 별의 종류는 첫 첨부의 종류이고, 첨부가 없으면 글입니다.', src: ['web/src/ui/saveLogic.js@// 글 + 첨부 파일 + 링크를 저장하면 별 하나가 ', 'server/files.js@// POST /api/stars — 글 + 첨부 파일+5', 'server/stars.js@// 별의 type 은 계산한 값이다: 첨부가 없으면 +3'] },
          { id: 'star-memo-save', text: '메모는 저장 버튼 없이, 입력을 멈추고 0.6초 뒤에 저장합니다.', src: ['web/src/ui/detailLogic.js@export const MEMO_DELAY = 600;', 'web/src/ui/detailLogic.js@* 메모 자동 저장기. 별 하나에 하+13'] },
          { id: 'star-fav', text: '별마다 ☆(자주 찾음)를 켜고 끌 수 있고, 홈 목록에서 ☆ 별만 걸러 봅니다.', src: ['server/stars.js@fav: row.fav === 1 || row.fav ', 'server/stars.js@// fav=1: 자주 찾음만. 그 밖의 값은 받지 않+4'] },
          { id: 'star-fav-tip', text: '우주에서 ☆를 켜면 홈 목록에서 자주 찾음만 모아 볼 수 있다고 토스트로 알립니다. 홈에서 "자주 찾음만"을 한 번 켜거나 3번 보면 더는 알리지 않고, 본 횟수는 이 브라우저에만 남깁니다(서버로 보내지 않습니다).', src: ['web/src/ui/favTip.js@export const FAV_TIP_MAX = 3;', 'web/src/ui/favTip.js@export function markFavFilterUsed', 'web/src/ui/favTip.js@export const FAV_TIP_KEY'] },
        ],
      },
      {
        id: 'star-limits',
        title: '크기 · 개수 · 길이 한도',
        rules: [
          { id: 'star-size', text: `파일 하나는 500MB까지입니다. 넘는 파일은 그 파일만 빼고 별을 띄우고, ${ui('500MB보다 큰 파일은 담을 수 없어요')}처럼 이유를 알립니다.`, src: ['server/app.js@export const DEFAULT_MAX_FILE_', 'server/files.js@if (saved.tooLarge) return {', 'web/src/ui/saveLogic.js@export const FILE_MAX = 500 * ', 'web/src/ui/saveLogic.js@export const TOO_BIG_TOAST = ', 'README.md@- 파일 하나가 500MB를 넘으면 담을 수 없어요.'] },
          { id: 'star-attach', text: `첨부는 별 하나에 파일과 링크를 합쳐 50개까지입니다. 넘으면 ${ui('첨부는 50개까지 담을 수 있어요')}로 알립니다.`, src: ['server/files.js@export const MAX_ATTACHMENTS =', 'server/files.js@if (fields.links.length + fileCount > MAX_ATTACHMENTS) {+5', 'web/src/ui/saveLogic.js@export const ATTACH_MAX = 50;', 'web/src/ui/saveLogic.js@export const TOO_MANY_TOAST = '] },
          { id: 'star-memo', text: '메모는 2만 자까지입니다(코드 포인트로 셉니다). 18,000자부터 메모 칸 아래에 글자 수를 보입니다. 본문과 메모를 하나로 합칠 때 2만 자를 넘게 된 예전 별은 그대로 두고 보여 주며, 고칠 때만 한도를 적용합니다.', src: ['server/stars.js@export const MEMO_MAX = 20000;', 'server/stars.js@// 본문(화면의 "메모"). 문자열이 아니거나 한도(+5', 'web/src/ui/detailLogic.js@export const MEMO_MAX = 20000;', 'web/src/ui/detailLogic.js@export const MEMO_COUNT_FROM =', 'docs/superpowers/specs/2026-11-25-memo-unify-design.md@이전 때 합친 본문이 2만 자를 넘는 별'] },
          { id: 'star-name', text: '사람이 직접 쓰는 별 이름(기록하기의 제목 칸 · 이름 바꾸기)은 40자까지입니다. 비워 두면 메모 첫 줄(40자) → 첫 파일 이름(확장자 뺌) → 첫 링크 제목 → 첫 주소 순으로 정합니다. 파일 이름 · 링크 제목으로 자동으로 붙은 긴 이름은 200자까지 그대로 두고, 고칠 때만 40자 안으로 줄이게 합니다.', src: ['web/src/ui/detailLogic.js@* 사람이 직접 쓰는 별 이름의 한도+4', 'server/files.js@// 제목을 비웠을 때: 본문 첫 줄(40자) → 첫 +8', 'server/stars.js@const TITLE_FROM_BODY_MAX = 40', 'server/stars.js@// 앞뒤 공백을 떼고 200자(코드 포인트)로 자른다+1'] },
          { id: 'star-bulk', text: '여러 별을 한꺼번에 옮기거나 지울 때 요청 하나에 500개까지 받습니다. 화면은 고른 별을 500개씩 나눠 보내고, 앞 묶음만 처리되고 멈추면 처리된 수를 알립니다.', src: ['server/stars.js@// 여러 별을 다루는 요청의 ids 검사: 문자열 배+5', 'web/src/ui/planetLogic.js@export const BATCH_MAX = 500;', 'web/src/ui/planetLogic.js@/** 앞 묶음은 처리됐고 뒤 묶음이 실패했을 때의 토+3'] },
        ],
      },
      {
        id: 'star-files',
        title: '링크 · 같은 파일 · 파일 형식',
        rules: [
          { id: 'star-link', text: '링크는 http:// · https://로 시작하는 주소만 받습니다. 같은 주소는 하나만 남깁니다. 저장할 때 그 페이지의 제목을 3초 안에 가져오고(200자까지), 못 가져오면 주소를 제목으로 씁니다.', src: ['server/stars.js@export function isHttpUrl(url) {', 'server/files.js@// 같은 주소(앞뒤 공백을 뗀 뒤 똑같은 것)는 처음+1', 'server/linkTitle.js@export async function fetchLinkTitle(url, {+28', 'server/linkTitle.js@const TITLE_MAX = 200;', 'README.md@- 파일과 기록은 내 PC에 있고, 챗봇을 켜면 질문에'] },
          { id: 'star-dup', text: `같은 파일은 파일 이름이 아니라 내용(SHA-256 지문)으로 알아봅니다. 살아 있는 별에 있는 파일이면 그 첨부만 빼고 ${ui('이미 있는 파일')}로, 휴지통의 별에 있는 파일이면 ${ui('휴지통에 같은 파일이 있어요. 휴지통에서 되살려 주세요')}로 알립니다. 빼고 나서 남는 것이 없으면 별을 만들지 않습니다. 빈 파일(0바이트)은 비교하지 않습니다.`, src: ['server/files.js@// 같은 파일(내용의 SHA-256 지문)을 찾는 곳+4', 'server/files.js@if (result.nothing) return reply.code(409).send({', 'server/vault.js@// 스트림을 vault/.tmp-<id> 에 쓰면서 +5', 'web/src/ui/saveLogic.js@export const IN_TRASH_TOAST = ', 'web/src/ui/saveLogic.js@if (reason === ', 'README.md@- 같은 파일은 이름이 아니라 내용으로 알아봐요. 이미'] },
          { id: 'star-image', text: 'png · jpg · jpeg · gif · webp · bmp · avif · tif · tiff · heic 확장자이고 브라우저가 보낸 형식도 이미지일 때만 이미지로 다루고, 긴 변 320px 축소본을 만듭니다. svg는 스크립트를 담을 수 있어 파일로 둡니다.', src: ['server/files.js@// 이미지 첨부로 다루는(축소본을 만드는) 확장자. +1', 'server/files.js@// 브라우저가 보낸 MIME 과 확장자가 둘 다 이미+3', 'server/vault.js@const THUMB_SIZE = 320;', 'server/vault.js@.resize(THUMB_SIZE, THUMB_SIZE, {'] },
          { id: 'star-filename', text: '파일 이름은 경로가 섞여 있으면 마지막 조각만, 제어 문자와 글자 방향을 뒤집는 문자는 빼고 저장합니다. 200자를 넘으면 확장자를 남기고 자르고, 비면 <code>untitled</code>입니다.', src: ['server/files.js@const FILE_NAME_MAX = 200;', 'server/files.js@// 받은 파일 이름을 정리한다. 경로가 섞여 있으면 +30'] },
        ],
      },
    ],
  },
  {
    id: 'planet',
    title: '행성 · 미분류',
    cards: [
      {
        id: 'planet-basics',
        title: '행성 이름 · 모습',
        rules: [
          { id: 'planet-name', text: '행성 이름은 1~20자, 한 줄 설명은 20자까지입니다. 보이지 않는 글자를 빼고 앞뒤 공백을 뗀 뒤에 셉니다.', src: ['server/planets.js@const NAME_MAX = 20;', 'server/planets.js@// 보이지 않는 글자(제로 폭 · 제어 문자)를 빼고+1', 'server/planets.js@if (len(name) < 1 || len(name)', 'web/src/ui/planetLogic.js@const TEXT_MAX = 20; // 이름 · 한'] },
          { id: 'planet-look', text: '행성 모습은 색 16가지, 장식 10가지입니다. 새 행성은 만든 차례대로 색 · 장식을 돌려 가며 정하고, 고리는 저절로 두르지 않고 사용자가 고릅니다.', src: ['server/planets.js@export const DECOS = [+1', 'server/planets.js@// n 번째(0부터)로 만드는 행성의 자동 배정 모습+3'] },
        ],
      },
      {
        id: 'planet-unsorted-card',
        title: '미분류',
        rules: [
          { id: 'planet-unsorted', text: `"미분류"는 늘 있는 잠긴 행성입니다(설명 ${ui('고르지 않고 저장한 기록')}). 이름 · 설명 · 모습을 바꿀 수 없고, 지우거나 다른 행성으로 합칠 수 없습니다. 다른 행성을 미분류로 합치거나 별을 미분류로 옮기는 것은 됩니다.`, src: ['docs/superpowers/specs/2026-11-26-unsorted-planet-design.md@1. **항상 있는 행성 하나.** id `unsort+1', 'server/planets.js@// 늘 있는 잠긴 행성 "미분류". 이미 있으면 아무+6', 'server/planets.js@if (id === UNSORTED_ID) throw ', 'server/planets.js@/api/planets/:id/merge+4'], why: { t: '분류를 귀찮아하는 사용자를 위해, 행성을 고르지 않고 저장한 기록이 모이는 기본 행성을 둡니다.', src: 'docs/superpowers/specs/2026-11-26-unsorted-planet-design.md@분류를 귀찮아하는 사용자를 위해' } },
          { id: 'planet-default', text: '기록하기를 열면 열려 있는 행성 패널의 행성이, 없으면 미분류가 골라져 있습니다. 마지막으로 저장한 행성은 쓰지 않습니다.', src: ['web/src/ui/saveLogic.js@* 행성 칸의 기본값: 열려 있는 패+11', 'docs/superpowers/specs/2026-11-26-unsorted-planet-design.md@6. **기본 선택 순서(저장 창).** 열린 행성 패'] },
        ],
      },
      {
        id: 'planet-remove',
        title: '지우기 · 합치기',
        rules: [
          { id: 'planet-delete', text: '별이 있는 행성은 별을 다른 행성으로 옮기고 지우거나, 별과 함께 지웁니다. 함께 지우면 별만 휴지통으로 가고 행성은 휴지통에 들어가지 않습니다. 별이 없는 행성은 그냥 지웁니다.', src: ['server/planets.js@if (mode === +8', "server/planets.js@if (mode === 'delete') {+13", 'server/planets.js@const deleted = db.transaction(() => {+6', 'web/src/ui/planetLogic.js@export function deleteRequest({+5', 'README.md@- 지운 별은 휴지통에서 30일 동안 되살릴 수 있어요'] },
          { id: 'planet-merge', text: '행성을 합치면 한 행성의 별을 다른 행성으로 모두 옮기고 원래 행성을 지웁니다. 그 행성에 있던 휴지통의 별도 함께 옮겨, 되살리면 합친 행성으로 돌아옵니다.', src: ['server/planets.js@// 별을 into 로 옮기고 원본 행성을 지운다. 옮+9', 'server/planets.js@/api/planets/:id/merge+14'] },
        ],
      },
    ],
  },
  {
    id: 'trash',
    title: '지우기 · 휴지통',
    cards: [
      {
        id: 'trash-delete',
        title: '지우면 어떻게 되나',
        rules: [
          { id: 'trash-keep', text: '지운 별은 휴지통으로 옮겨 30일 동안 둔 뒤 저절로 영구 삭제합니다. 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별 블랙홀 · 관제탑 색인에서 모두 빠집니다.', src: ['server/trash.js@// 휴지통. 별을 지우면 바로 없애지 않고 delet', 'server/trash.js@export const TRASH_DAYS = 30;', 'README.md@지운 별은 바로 없어지지 않고 30일 동안 휴지통에 있'], why: { t: '별을 실수로 지우면 되돌릴 방법이 없었습니다.', src: 'docs/superpowers/specs/2026-11-30-trash-design.md@별을 실수로 지우면 되돌릴 방법이 없었다' } },
          { id: 'trash-confirm', text: `별 하나는 묻지 않고 바로 휴지통으로 옮기고 되돌리기를 줍니다. 여러 개를 한꺼번에 옮길 때는 ${ui('N개를 휴지통으로 옮길까요?')} ${ui('30일 동안 휴지통에서 되살릴 수 있어요.')}로 한 번 묻고, 되돌릴 수 있는 일이라 확정 버튼은 노랑입니다.`, src: ['web/src/ui/starActions.js@await api.deleteStar(star.id);', 'web/src/ui/starActions.js@if (moved) trashedWithUndo([st', 'web/src/ui/starActions.js@const ok = await ask(trashMany', 'web/src/ui/trashLogic.js@/** 여러 개를 휴지통으로 옮길지 묻는 확인 창(홈 +8'], why: { t: '같은 확인 창을 자주 보면 읽지 않고 누르게 됩니다. 그래서 묻는 대신 되돌릴 수 있게 합니다.', src: 'docs/superpowers/specs/2026-11-30-trash-design.md@같은 창을 자주 보면 읽지 않고 누르게 된다' } },
          { id: 'trash-final', text: `되돌릴 수 없는 지우기는 휴지통 창의 영구 삭제와 휴지통 비우기뿐입니다. 확인 창에 ${ui('되돌릴 수 없어요.')}를 쓰고 확정 버튼은 핑크이며, 첨부가 있으면 보관함 복사본도 함께 지워진다고 알립니다.`, src: ['web/src/ui/trashLogic.js@// "되돌릴 수 없어요"는 영구 삭제 · 휴지통 비우', 'web/src/ui/trashLogic.js@/** 영구 삭제 확인 창(ask() 인자). star+7', 'web/src/ui/trashLogic.js@/** 휴지통 비우기 확인 창. n = 휴지통의 별 수+3'] },
        ],
      },
      {
        id: 'trash-after',
        title: '영구 삭제 · 되살리기',
        rules: [
          { id: 'trash-purge', text: '30일이 지난 별은 서버를 켤 때 한 번, 켜 둔 동안 하루에 한 번 영구 삭제합니다. 보관함의 파일은 영구 삭제할 때 지우므로, 휴지통에 있는 동안은 디스크 용량을 그대로 씁니다.', src: ['server/trash.js@/** 30일이 지난 별을 영구 삭제한다. → 지운 수+1', 'server/trash.js@// 켤 때 한 번, 그 뒤로 하루에 한 번. 실패해도+1', 'server/trash.js@// DB 가 확정된 뒤에 파일을 지운다. 파일 정리가+7', 'docs/launch-notes.md@- 지운 별은 30일 동안 휴지통에 있다가 저절로 영구+1'] },
          { id: 'trash-restore', text: `되살리면 원래 행성으로 돌아갑니다. 원래 행성이 지워졌으면 미분류로 옵니다. 휴지통에서는 원래 행성 이름을 기억해 ${ui("원래 'OO' · N일 뒤 사라져요")}처럼 보입니다. 되살린 별은 본 때를 지금으로 바꿔 바로 잠든 별이 되지 않게 합니다.`, src: ['server/trash.js@/** 행성을 지우기 전에: 그 행성에 남은 휴지통 별+3', 'server/trash.js@// 되살리면 본 때를 지금으로(되살리자마자 잠든 별 +1', 'server/trash.js@// 원래 행성이 지워져 미분류에 있던 별+1', 'web/src/ui/trashLogic.js@/** 줄 아래 작은 글: "원래 +5', 'web/src/ui/trashLogic.js@if (n === 1) return "원래 행성이 없어'] },
          { id: 'trash-planet', text: '휴지통에만 별이 남은 행성은 빈 행성으로 보고 지울 수 있습니다. 휴지통의 별은 미분류에 맡기고 원래 이름은 남깁니다.', src: ['server/planets.js@const deleted = db.transaction(() => {+6', 'server/trash.js@/** 행성을 지우기 전에: 그 행성에 남은 휴지통 별+3'] },
        ],
      },
    ],
  },
  {
    id: 'remind',
    title: '잠든 별 블랙홀',
    cards: [
      {
        id: 'remind-rule',
        title: '잠든 별과 기준 날수',
        rules: [
          { id: 'remind-what', text: '"잠든 별"은 마지막으로 본 때부터 정한 날수(기본 14일)가 지났고 알림을 끄지 않은 별입니다. 휴지통의 별은 넣지 않습니다.', src: ['server/remind.js@// 잠든 별 블랙홀(리마인드). 마지막으로 본 때(s', 'server/remind.js@export const DEFAULT_REMIND_DA', 'server/remind.js@const where = '] },
          { id: 'remind-days', text: '기준 날수는 7일 · 14일 · 30일 · 끄기 중에서 고릅니다. 끄면 블랙홀을 만들지 않고 홈 표시도 사라집니다.', src: ['server/remind.js@//   GET  /api/remind/settings     → {', 'server/remind.js@export const REMIND_DAYS = Obj', 'web/src/ui/remindLogic.js@export const REMIND_OPTIONS = +5', 'web/src/ui/remindLogic.js@if (!days) return ['] },
          { id: 'remind-seen', text: '"봤다"는 별 상세를 열거나 관제탑 답의 출처를 누를 때 서버 시계로 적습니다. 새 별은 넣은 때부터 셉니다.', src: ['server/stars.js@// 봤음: 상세를 열거나 챗봇 출처를 누르면 화면이 +6', 'server/stars.js@seen_at: fields.seen_at ?? cre'] },
        ],
      },
      {
        id: 'remind-screen',
        title: '잠든 별 화면',
        rules: [
          { id: 'remind-actions', text: '잠든 별 화면에서는 나중에 다시(본 때를 지금으로), 알림 끄기, 되돌리기를 할 수 있습니다. 알림을 끈 별을 다시 알림 받기로 돌리면 날짜를 처음부터 다시 셉니다.', src: ['server/remind.js@//   GET  /api/remind/off          → {+1', 'server/remind.js@// 나중에 다시 = POST /api/stars/:id/seen(본 때를 지금으로). 되돌리기 = PATCH /api/stars/:id {', 'server/remind.js@// 끄기: 끈 때를 적는다. 다시 받기: 끈 때를 지+1'] },
          { id: 'remind-many', text: '잠든 별은 오래 안 본 순으로 20개씩 받습니다. 블랙홀은 20개에서 더 커지지 않습니다.', src: ['server/remind.js@let n = 20;', 'server/remind.js@.prepare(`SELECT * FROM stars ', 'web/src/ui/remindLogic.js@export const REMIND_BATCH = 20', 'web/src/ui/remindLogic.js@export const SIZE_CAP = 20; //'] },
        ],
      },
    ],
  },
  {
    id: 'chat',
    title: '관제탑(챗봇)',
    cards: [
      {
        id: 'chat-on',
        title: '켜기 · 읽지 않을 행성',
        rules: [
          { id: 'chat-off', text: '관제탑은 기본으로 꺼져 있고, 켜기 전에는 OpenAI로 아무것도 보내지 않습니다. 켜려면 안내에 동의해야 하고, 꺼져 있으면 질문을 받지 않습니다.', src: ['server/rag/sync.js@export const DEFAULT_CHAT_SETTINGS = Object.freeze({', 'server/rag/chat.js@if (next.enabled && !next.consented) return reply.code(400).send({', 'server/rag/chat.js@if (!settings.enabled) return reply.code(409).send({', 'README.md@별을 읽어 두었다가 "찾아 줘 · 뭐라고 적었더라 · '], why: { t: '관제탑을 켜지 않았는데 기록이 OpenAI로 나가면 실패로 봅니다.', src: 'docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md@챗봇을 켜지 않았는데 기록이 OpenAI로 나간다' } },
          { id: 'chat-exclude', text: '처음 켤 때와 설정에서 "관제탑이 읽지 않을 행성"을 고릅니다. 빼면 그 행성의 읽어 둔 내용은 바로 지우고, 질문할 때 그 행성 이름도 보내지 않습니다. 지금 화면이 빼 둔 행성 · 그 별이면 화면 맥락을 버립니다. 다만 행성을 빼기 전에 같은 대화에서 나눈 내용은 이어 묻기에 쓰일 수 있고, 설정 탭에 그렇게 안내합니다. 새 대화를 시작하면 쓰이지 않습니다.', src: ['server/rag/chat.js@// 빼 둔 행성은 이름도 파이썬(→ OpenAI)에 +1', 'server/rag/sync.js@// 빼 둔 행성 → 색인에 있었을 수 있으면 지울 목+5', 'README.md@3. 안내를 읽고, "관제탑이 읽지 않을 행성"을 체크', 'README.md@나중에 설정 탭에서 끄거나, 행성을 빼거나 다시 넣을 ', "web/src/ui/chatPanel.js@'관제탑이 읽지 않을 행성은 체크해 두세요.'", 'web/src/ui/chatPanel.js@const HISTORY_NOTE'], why: { t: '켜기를 누른 뒤에만 읽기 시작하므로, 처음 켤 때 빼 둔 행성의 내용은 한 번도 나가지 않습니다.', src: 'docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md@색인은 켜기를 누른 뒤에만 시작하므로' } },
        ],
      },
      {
        id: 'chat-send',
        title: 'OpenAI로 보내는 것',
        rules: [
          { id: 'chat-index-send', text: '별을 읽어 둘 때(색인)는 빼 두지 않은 행성의 별 제목 · 행성 이름 · 본문 · 메모, 링크 제목 · 주소, 글을 뽑을 수 있는 첨부 파일의 본문(파일 이름 포함)을 보냅니다.', src: ['rag/index.py@title = _text(star.get("title"', 'rag/index.py@if kind == "link":+1', 'rag/index.py@add([f"{', 'README.md@- 색인할 내용: 빼 두지 않은 행성의 별 제목 · 글'] },
          { id: 'chat-ask-send', text: '질문할 때는 질문, 같은 대화의 최근 메시지 6개, 지금 화면의 행성 · 별, 오늘 날짜, 빼 두지 않은 행성의 목록(id · 이름), 질문과 관련된 기록 조각을 보냅니다. 행성 목록은 질문 속 행성을 알아보는 데 씁니다.', src: ['server/rag/chat.js@export const HISTORY_MAX = 6;', 'server/rag/chat.js@// 앞 내용: 같은 대화의 마지막 6개(이번 질문 ·+2', 'rag/answer.py@planets = "', 'rag/prompts.py@행성 목록(id: 이름):', 'README.md@- 질문할 때: 질문, 지금 열린 행성 · 별 같은 화'] },
          { id: 'chat-key', text: 'OpenAI 키는 프로젝트 맨 위 <code>.env</code>에 두고 git에는 올리지 않습니다. 키는 파이썬 쪽만 읽고 화면이나 Node 서버로는 오가지 않으며, 상태 확인에도 "있다 / 없다"만 내보냅니다.', src: ['rag/config.py@api_key = str(values.get("OPEN', 'server/rag/chat.js@// 키 값은 절대 내보내지 않는다. 파이썬이 read+9', 'README.md@프로젝트 폴더 맨 위에 `.env` 파일을 만들어요. ', 'README.md@`OPENAI_MODEL`과 `OPENAI_EMBED_'] },
          { id: 'chat-model', text: '모델은 기본으로 답에 <code>gpt-4o-mini</code>, 색인에 <code>text-embedding-3-small</code>을 씁니다. <code>.env</code>의 <code>OPENAI_MODEL</code> · <code>OPENAI_EMBED_MODEL</code>로 바꿀 수 있습니다.', src: ['rag/config.py@DEFAULT_MODEL = "gpt-4o-mini"+1', 'README.md@OPENAI_MODEL=gpt-4o-mini', 'README.md@`OPENAI_MODEL`과 `OPENAI_EMBED_'] },
        ],
      },
      {
        id: 'chat-read',
        title: '읽는 범위',
        rules: [
          { id: 'chat-cannot', text: '이미지 속 글자, 스캔한 PDF, hwp 본문, 링크한 페이지의 본문은 읽지 않고 파일 이름이나 링크 제목 · 주소만 읽습니다. 본문을 읽는 형식은 txt · md · csv · json · log · html · htm · pdf · docx · xlsx · pptx · hwpx이고, 파일 하나에서 200,000자까지 읽습니다.', src: ['rag/index.py@if kind == "image":+1', 'rag/extract.py@DEFAULT_LIMIT = 200_000', 'rag/extract.py@# PDF 에서 공백을 뺀 글자가 이보다 적으면 스캔(+1', 'rag/extract.py@TEXT_EXTS = {', 'rag/extract.py@def extract_text(path, ext, li', 'README.md@- 챗봇은 이미지 속 글자와 스캔한 PDF를 읽지 못해+2'], note: '스캔 PDF는 공백을 뺀 글자가 20자 미만인 PDF로 봅니다.' },
          { id: 'chat-chunk', text: '관제탑은 읽은 글을 800자씩, 앞뒤 조각과 100자씩 겹치게 잘라 둡니다.', src: ['rag/index.py@chunk_size=800,+1', 'docs/superpowers/specs/2026-11-13-spacelog-chatbot-design.md@크기 800자 · 겹침 100으로 시작한다'] },
          { id: 'chat-trash', text: '휴지통의 별은 읽지 않습니다. 휴지통으로 옮기면 색인에서 빼고, 되살리면 새 별처럼 다시 읽습니다.', src: ['server/rag/sync.js@// 휴지통의 별(deleted_at 이 있는 별)은 ', 'server/trash.js@* 별들을 휴지통으로 옮긴다. 호출하+22', 'README.md@OpenAI 요금은 키 주인에게 나와요. 처음 켤 때 '] },
        ],
      },
      {
        id: 'chat-limits',
        title: '질문 · 답의 한도',
        rules: [
          { id: 'chat-question', text: '질문은 2,000자까지이고, 1,800자부터 글자 수를 보입니다. 대화 이름은 첫 질문의 앞 30자입니다.', src: ['server/rag/chat.js@export const QUESTION_MAX = 2_+1', 'server/rag/chat.js@q.retitle.run(chars(question.r', 'web/src/ui/chatLogic.js@export const QUESTION_MAX = 20+1'] },
          { id: 'chat-range', text: `찾기는 질문과 뜻이 비슷한 정도(점수)가 0.25 미만인 조각을 버리고, 별을 8개까지 보입니다. 요약할 별이 200개를 넘으면 ${ui('범위가 너무 넓어요. 기간이나 행성을 좁혀 주세요.')}로 답합니다. 찾지 못하면 ${ui('기록에서 찾지 못했어요.')}입니다.`, src: ['rag/answer.py@FIND_MAX = 8+1', 'rag/answer.py@NOT_FOUND = "기록에서 찾지 못했어요."+1', 'rag/answer.py@if len(targets) > SUMMARY_MAX_', 'rag/config.py@DEFAULT_SEARCH_K = 8+1', 'rag/answer.py@return [(d, s) for d, s in hit'] },
        ],
      },
      {
        id: 'chat-not',
        title: '하지 않는 것',
        rules: [
          { id: 'chat-readonly', text: '관제탑은 기록을 읽기만 합니다. 별을 만들거나 고치거나 지우지 않고, 답을 별로 남기려면 사용자가 "별로 저장"을 누릅니다.', src: ['README.md@- 챗봇은 기록을 읽기만 해요. 별을 만들거나 고치거나'] },
          { id: 'chat-cost', text: '"모든 별 다시 읽기" 버튼은 비용 때문에 뺐습니다. 읽기에 실패한 별의 [다시 시도]만 둡니다. 화면에는 요청 수를 보여 주지 않습니다.', src: ['docs/launch-notes.md@- "모든 별 다시 읽기" 버튼은 비용 때문에 뺐다(D', 'README.md@OpenAI 요금은 키 주인에게 나와요. 처음 켤 때 '], why: { t: '배포하면 누를 때마다 모든 별을 OpenAI로 다시 보내 비용이 듭니다.', src: 'DESIGN.md@| v0.7.10 |' } },
        ],
      },
    ],
  },
  {
    id: 'search',
    title: '찾기 · 검색',
    cards: [
      {
        id: 'search-home-card',
        title: '홈 목록 검색',
        rules: [
          { id: 'search-home', text: '홈 목록 검색은 별의 제목 · 메모(본문)에서 찾습니다. 대소문자 · 띄어쓰기 · 낱말 순서는 가리지 않고, 한 글자 낱말은 앞 낱말에 붙여 찾습니다. 휴지통의 별은 나오지 않습니다.', src: ['web/src/ui/homeLogic.js@/** 검색어가 제목 · 메모(본문 body, 옛 me+3', 'web/src/ui/homeLogic.js@return matchesText([str(star?.', 'web/src/ui/searchMatch.js@// 비교 전 NFC + 소문자 · 띄어쓰기 무시 · ', 'web/src/ui/searchMatch.js@/** 검색어를 낱말로 나눈다(정규화 · 공백 없음).+16', 'server/trash.js@// 휴지통의 별은 목록 · 개수 · 검색 · 잠든 별'] },
          { id: 'search-none', text: '찾는 말이 지금 행성 · 기간에 없으면, 다른 행성이나 기간에는 있는지, 어디에도 없는지를 나눠서 안내합니다.', src: ['web/src/ui/homeLogic.js@* 목록이 비었을 때 보일 안내의 종+8'] },
        ],
      },
      {
        id: 'search-space-card',
        title: '우주 별 찾기',
        rules: [
          { id: 'search-space', text: '우주 화면의 별 찾기는 기간과 상관없이 모든 별의 제목 · 내용 · 메모에서 찾고, 최신 30개까지 보입니다. 검색어가 비면 최근 별 5개를 보입니다. 결과를 누르면 그 별로 날아가고, 기간 밖의 별이면 그 별 하나만 잠시 보여 줍니다.', src: ['web/src/ui/search.js@// 모든 기간의 별에서 제목 · 내용(본문) · 메모', 'web/src/ui/search.js@// 결과를 누르면 그 별로 날아간다: hud.js의 ', 'web/src/ui/search.js@const MAX = 30; // 결과는 최신순 30개', 'web/src/ui/search.js@const RECENT = 5; // 검색어가 비었을 '] },
        ],
      },
    ],
  },
  {
    id: 'data',
    title: '데이터 저장 · 백업',
    cards: [
      {
        id: 'data-place',
        title: '저장 위치 · 원본',
        rules: [
          { id: 'data-where', text: '기록은 사용자 홈 폴더의 <code>spaceLog</code> 폴더에 둡니다. <code>spacelog.db</code>(행성과 별), <code>vault/</code>(파일 복사본), <code>thumbs/</code>(이미지 축소본), <code>rag/</code>(관제탑 색인, 켰을 때만)가 들어 있습니다. 위치는 환경 변수 <code>SPACELOG_DATA</code>로 바꿉니다.', src: ['server/index.js@const dataDir = process.env.SP', 'README.md@기본 위치는 사용자 홈 폴더의 `spaceLog` 폴더', 'README.md@| 이름 | 내용 |+5', 'README.md@| `SPACELOG_DATA` | 데이터 폴더 경로 '] },
          { id: 'data-original', text: '원본 파일은 건드리지 않고 보관함(<code>vault/</code>)에 복사본을 둡니다. "원본 열기"로 열리는 것도 복사본입니다.', src: ['README.md@| `vault/` | 끌어다 놓은 파일의 복사본 |', 'README.md@- 열리는 것은 보관함(`vault/`)의 복사본이에요', 'server/vault.js@// 스트림을 vault/.tmp-<id> 에 쓰면서 +5'] },
          { id: 'data-devices', text: '한 사람이 한 컴퓨터에서 쓰는 앱이라 기기 사이 동기화는 없습니다. 같은 데이터 폴더로 서버를 두 개 띄우지 않습니다.', src: ['README.md@- 한 사람이 한 컴퓨터에서 쓰는 앱이에요. 로그인과 ', 'README.md@- 같은 데이터 폴더로 서버를 두 개 띄우지 마세요.'] },
        ],
      },
      {
        id: 'data-safe',
        title: '백업 · 복구',
        rules: [
          { id: 'data-backup', text: '백업은 서버를 끈 다음 데이터 폴더를 통째로 복사합니다. 되돌릴 때는 <code>spacelog.db</code> · <code>vault/</code> · <code>thumbs/</code>를 반드시 같은 시점의 것으로 함께 되돌립니다.', src: ['README.md@서버를 끈 다음 데이터 폴더를 통째로 복사해요. 되돌릴', 'README.md@- 백업을 되돌릴 때는 `spacelog.db`와 `v'] },
          { id: 'data-migrate', text: 'DB 구조가 바뀔 때는 옮기기 전의 DB를 <code>spacelog.db.bak-&lt;판&gt;</code>으로 남깁니다. 임시 이름으로 만든 뒤 바꿔 달아 반쪽짜리 백업이 남지 않게 합니다.', src: ['server/db.js@// 옮기기 전의 DB 를 spacelog.db.bak+14'] },
          { id: 'data-orphans', text: '기록과 연결되지 않은 파일은 지우지 않고 <code>orphans/</code> 폴더로 옮겨 둡니다(만든 지 1시간이 넘은 것만, 서버를 켤 때). 필요 없으면 직접 지웁니다.', src: ['server/vault.js@const ORPHAN_MIN_AGE_MS = 60 *', 'server/vault.js@// 시작할 때 한 번 부르는 보관함 청소. 지운 개수+5', 'server/app.js@// 받다가 끊긴 임시 파일을 지우고 주인 없는 사본을+13', 'README.md@- 기록에 연결되지 않은 보관함 파일은 지우지 않고 `'] },
        ],
      },
    ],
  },
  {
    id: 'account',
    title: '계정 · 로그인',
    cards: [
      {
        id: 'account-auth',
        title: '로그인 · 회원가입',
        rules: [
          { id: 'account-login', text: '로그인은 서버에 계정 기능이 아직 없어 화면만 있습니다. 아무 이메일 · 비밀번호로 들어가고, 로그인 상태는 그 브라우저(localStorage)에만 남습니다.', src: ['web/src/ui/account.js@// 로그인 · 회원가입 · 계정 설정. 서버에 계정 +1', 'docs/launch-notes.md@- 화면만 있다(`web/src/ui/account.j'] },
          { id: 'account-signup', text: '회원가입은 칸만 검사하고 바로 들어갑니다. "Google 계정으로 계속하기"는 구글 창을 띄우지 않고 보여 주기용 계정으로 들어갑니다. "비밀번호를 잊으셨나요?"는 준비 중이라고만 알립니다.', src: ['web/src/ui/account.js@// - 회원가입: 로그인 창이 같은 자리에서 모드를 +2'] },
          { id: 'account-signedout', text: '로그인 전에는 기록과 관련된 것을 숨깁니다.', src: ['web/src/ui/account.js@// - 로그인 전에는 body.signed-out: '] },
        ],
      },
      {
        id: 'account-prefs',
        title: '계정 설정 · 입력 규칙',
        rules: [
          { id: 'account-settings', text: '계정 설정에서는 우주선장 이름만 실제로(그 브라우저에서) 바뀝니다. 비밀번호 변경 · 회원 탈퇴는 확인 문구만 보입니다.', src: ['web/src/ui/account.js@// - 계정 설정: 우주선장 이름은 실제로 바뀐다(이'] },
          { id: 'account-input', text: '이름은 20자까지, 비밀번호는 8자 이상입니다(화면에서만 검사합니다).', src: ['web/src/ui/account.js@const NAME_MAX = 20;+1', 'web/src/ui/account.js@if (up && [...name].length > N', 'web/src/ui/account.js@if (up && [...pw].length < PW_'] },
        ],
      },
    ],
  },
  {
    id: 'security',
    title: '보안',
    cards: [
      {
        id: 'sec-access',
        title: '접속 · 요청',
        rules: [
          { id: 'sec-local', text: '서버는 <code>127.0.0.1</code>에만 열어 다른 기기에서는 접속할 수 없습니다.', src: ['server/index.js@const HOST = ', 'server/index.js@await app.listen({', 'README.md@- 서버는 `127.0.0.1`에만 열려요. 다른 기기'] },
          { id: 'sec-origin', text: '다른 웹사이트의 요청은 Host · Origin 검사로 막습니다(다른 사이트의 요청, 이름만 바꾼 접근). Origin이 없는 교차 사이트 요청도 거절합니다. 개발용 주소(5173)는 개발 모드에서만 허용합니다.', src: ['server/guard.js@// Host · Origin 검사. 다른 사이트가 이', 'server/guard.js@const host = String(req.header', 'server/guard.js@if (String(req.headers[+2', 'server/index.js@// 개발용 주소(Vite 5173)는 `npm run+1', 'server/index.js@allowedOrigins: dev ? ['] },
          { id: 'sec-outbound', text: '밖으로 나가는 요청은 관제탑을 켰을 때 OpenAI로 보내는 것과, 링크를 저장할 때 그 주소의 제목을 가져오는 것뿐입니다.', src: ['README.md@- 파일과 기록은 내 PC에 있고, 챗봇을 켜면 질문에'] },
        ],
      },
      {
        id: 'sec-files',
        title: '파일 열기',
        rules: [
          { id: 'sec-open', text: '"원본 열기"는 허용 목록(이미지 · 문서 · 음악 · 동영상 · 압축 파일)만 기본 프로그램으로 엽니다. 확장자 없음 · svg · html · 스크립트 · 실행 파일 같은 나머지는 열지 않고 폴더에서 보여 줍니다.', src: ['server/vault.js@// 기본 프로그램으로 바로 열어도 되는 종류만 적어 +7', 'server/attachments.js@// 열어도 되는 종류(허용 목록)만 기본 프로그램으로+12', 'README.md@- "원본 열기"는 안전한 종류의 파일만 바로 열어요.'] },
          { id: 'sec-path', text: '보관함 · 축소본 폴더 밖을 가리키는 경로는 거절합니다. 응답에도 보관함 경로와 파일 지문은 내보내지 않습니다.', src: ['server/vault.js@// dataDir 기준 상대 경로를 절대 경로로 바꾼+11', 'server/stars.js@// 첨부 행을 응답 모양으로 바꾼다. vault_pa+13', 'server/stars.js@// 별 행과 그 첨부 행들을 응답 모양으로 바꾼다. +20'] },
        ],
      },
    ],
  },
  {
    id: 'device',
    title: '화면 · 기기',
    cards: [
      {
        id: 'device-base',
        title: '화면 기준 · 처음 기간',
        rules: [
          { id: 'device-narrow', text: '760px 이하를 좁은 화면으로 보고 배치를 바꿉니다.', src: ['web/src/ui/hudLogic.js@* 왼쪽 패널의 처음 상태(스펙 6-+7', 'web/src/ui/topbarLogic.js@* 막대가 위로 숨는지(tucked)+9', 'web/src/three/scene.js@const narrow = typeof matchMed'] },
          { id: 'device-period', text: '처음 열면 전체 기간입니다. 홈과 우주가 같은 기간을 쓰고, 기간 바에서 전체 · 오늘 · 이번 주 · 직접 지정으로 바꿉니다. 이번 주는 이번 주 월요일 0시부터 오늘까지(달력 주)이고, 관제탑도 같은 범위로 셉니다.', src: ['web/src/store.js@period: +1', 'web/src/util.js@ * - week: 이번 주 월요일 자정', 'rag/answer.py@week_start = today - timedelta(days=today.weekday())', 'web/index.html@<div class="seg" id="hSeg" rol', 'web/index.html@<div class="seg" role="group" ', 'web/src/ui/homeList.js@const everyPeriod = store.stat'] },
        ],
      },
      {
        id: 'device-load',
        title: '별이 많을 때',
        rules: [
          { id: 'device-many', text: `우주에서는 행성마다 최근 별 24개만 3D로 그립니다. 기간 안의 별이 2,000개를 넘으면 별을 그리지 않고 띠 배너와 ${ui('오늘만 보기')} 버튼을 보입니다. 미분류의 별은 먼지로 300알까지 그립니다.`, src: ['web/src/three/planets.js@export const STARS_PER_PLANET ', 'web/src/ui/hudLogic.js@* 우주 화면의 상태(DESIGN.m+11', 'web/src/three/dustLogic.js@export const DUST_PER_PLANET ='] },
          { id: 'device-homelist', text: '홈 목록은 50개씩 보입니다.', src: ['web/src/ui/homeLogic.js@export const PAGE = 50;'] },
        ],
      },
    ],
  },
  {
    id: 'launch',
    title: '출시 때 바꿀 것',
    cards: [
      {
        id: 'launch-dup',
        title: '같은 파일 비교',
        rules: [
          { id: 'launch-dup-user', text: '출시하면 같은 파일을 사용자별로 비교합니다. 지문 비교 질의에 사용자 조건을 더하고 유일 색인을 (사용자, 지문)으로 바꿉니다. 그대로 두면 A가 올린 파일을 B가 올리지 못합니다.', src: ['docs/launch-notes.md@1. **사용자별로 비교한다.** `hashState`', 'server/files.js@// 같은 파일(내용의 SHA-256 지문)을 찾는 곳+4'] },
          { id: 'launch-dup-hide', text: '다른 사람이 같은 파일을 가졌는지 드러내지 않습니다. 저장 공간을 아끼려고 같은 바이트를 하나만 두더라도 화면에는 알리지 않습니다.', src: ['docs/launch-notes.md@2. **다른 사람의 파일 여부를 알려 주지 않는다.*', 'server/files.js@// 같은 파일(내용의 SHA-256 지문)을 찾는 곳+4'] },
          { id: 'launch-dup-pre', text: '큰 파일을 올리기 전에 화면이 지문을 먼저 계산해 묻고, 없을 때만 올리는 방식을 쓸지 아직 정하지 않았습니다(launch-notes에 "선택"으로 적혀 있습니다). 쓰더라도 최종 판단은 서버가 받은 바이트로 합니다. 지금은 파일을 끝까지 받은 뒤 서버가 지문을 비교합니다.', src: ['docs/launch-notes.md@3. **큰 파일은 먼저 지문만 묻는다(선택).** 지'], flag: { k: 'open' } },
          { id: 'launch-dup-store', text: 'S3 같은 곳에 두어도 중복은 서버가 판단합니다. 서버가 받아 넘기며 지문을 만들거나, 업로드가 끝난 뒤 서버가 확인하는 단계를 둡니다.', src: ['docs/launch-notes.md@4. **저장소가 바뀌어도 서버가 판단한다.** S3 '] },
        ],
      },
      {
        id: 'launch-trash',
        title: '휴지통',
        rules: [
          { id: 'launch-purge', text: '서버가 늘 켜져 있으므로 휴지통 영구 삭제는 "켤 때"에 기대지 않고, 정해진 시각에 도는 작업(크론 · 큐)으로 옮깁니다. 영구 삭제는 백업 보관 기간과 함께 개인정보 처리방침에 적습니다.', src: ['docs/launch-notes.md@- 서버가 늘 켜져 있으므로 "켤 때"에 기대지 않는다', 'docs/launch-notes.md@- 영구 삭제는 백업 보관 기간과 함께 개인정보 처리방'] },
          { id: 'launch-trash-quota', text: '출시 때 휴지통의 파일도 사용자 용량에 넣을지 아직 정하지 않았습니다. 지금은 휴지통에 있는 동안 디스크 용량을 그대로 씁니다.', src: ['docs/launch-notes.md@- 보관함 파일은 영구 삭제할 때 지운다. 휴지통에 있', 'docs/launch-notes.md@- 휴지통의 파일도 사용자 용량에 넣을지 정한다.'], flag: { k: 'open' } },
        ],
      },
      {
        id: 'launch-login-card',
        title: '로그인',
        rules: [
          { id: 'launch-login', text: '로그인은 실제 인증을 붙입니다. 같은 파일 비교 · 휴지통의 "사용자" 조건은 인증이 생긴 뒤에 넣습니다.', src: ['docs/launch-notes.md@- 실제 인증을 붙인다. 위 1 · 2의 "사용자" 조'] },
        ],
      },
      {
        id: 'launch-chat',
        title: '관제탑',
        rules: [
          { id: 'launch-chat-cost', text: '관제탑의 사용자별 사용량 한도와 요금 정책은 아직 정하지 않았습니다. 지금은 저장소 <code>.env</code>의 OpenAI 키 하나를 씁니다.', src: ['docs/launch-notes.md@- 저장소의 `.env`에 있는 OpenAI 키 하나를', 'docs/launch-notes.md@- 사용자별 사용량 한도와 요금 정책을 정한다.'], flag: { k: 'open' } },
          { id: 'launch-chat-index', text: '관제탑 색인은 사용자별로 나눕니다.', src: ['docs/launch-notes.md@- 색인을 사용자별로 나눈다.'] },
        ],
      },
    ],
  },
];

// 화면의 모양 · 움직임이라 정책 문서에서 옮긴 것. [이름, 지금 있는 곳(링크), 링크 글]
export const MOVED = [
  ['넓은 화면에서 창을 나란히 여는 기준(1100px)', 'design-system.html#narrow-breakpoint', '디자인 시스템 · 좁은 화면에서 바뀌는 것'],
  ['터치로 우주 돌아다니기', 'design-system.html#narrow-space-touch', '디자인 시스템 · 우주에서 터치로 움직이기'],
  ['길게 눌러 메뉴 열기(0.5초)', 'design-system.html#comp-rowmenu', '디자인 시스템 · ⋯ 메뉴'],
  ['좁은 화면의 행성 버튼 이름("전체")', 'design-system.html#narrow-full', '디자인 시스템 · 꽉 찬 패널 · 아이콘만 남는 버튼'],
  ['홈 목록의 종류 표기("글 · 파일 1개")', 'design-system.html#copy-number', '디자인 시스템 · 숫자 · 모르는 값 · 기간 이름'],
  ['"우주에서 보기" 뒤 홈으로 돌아오면 목록', 'design-system.html#comp-home-row', '디자인 시스템 · 홈 별 목록 줄'],
  ['자동 비행 1.2초', 'design-system.html#motion-flight', '디자인 시스템 · 자동 비행'],
  ['블랙홀 전환은 매번 전체 길이', 'design-system.html#motion-blackhole', '디자인 시스템 · 블랙홀 전환'],
  ['관제탑 긴 답 크게 보기(600자 또는 12줄)', '../DESIGN.md', 'DESIGN.md 6장 관제탑 "긴 답 크게 보기"'],
];
