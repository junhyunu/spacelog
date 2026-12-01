// 디자인 시스템 문서(docs/design-system.html · .md)의 내용. 이 파일만 고치고 `npm run build:docs`로 두 파일을 다시 만든다.
// 두 파일을 손으로 고치면 npm test(docSync.test.js)가 실패한다. 만드는 법은 scripts/design-system/build.mjs.
// 화면을 만드는 사람(디자이너 · 프런트엔드)용 부품 명세서다. 원본은 DESIGN.md 이고, 값은 코드가 기준이다.
//
// 지킬 것
// - 근거가 없는 내용은 넣지 않는다. 규칙 · 치수 · 문구마다 근거(파일:줄 또는 파일:시작-끝, DESIGN.md 14장은 DESIGN.md:N1)를 단다.
//   근거는 줄 번호 대신 '파일@찾을 글자'(+n 은 그 줄부터 n줄 더)로 적는다. 만들 때 줄을 찾아 넣으므로 코드가 밀려도 맞다.
// - CSS 값을 글로 적을 때는 {{선택자|속성}}(미디어 안이면 {{선택자|속성|max-width:760px}})으로 적는다. 만들 때 앱 CSS에서 읽는다.
//   숫자를 그냥 적으면, 그 px 값이 근거 줄에 없을 때 npm test 가 실패한다.
// - "까닭(why)"은 DESIGN.md · 코드 주석에 적힌 것만 옮긴다. 없으면 비운다.
// - 미리보기 HTML은 앱의 구조 · 클래스 · 문구를 그대로 쓴다(아래 도우미는 앱 코드를 옮긴 것이고 출처 줄을 붙였다).
//   미리보기에 쓴 클래스가 앱 CSS에 없으면 npm test 가 실패한다.
// - DESIGN.md 와 코드가 다르면 한쪽을 고르지 않고 st: 'mid' 로 두고 mid 에 두 모습을 나란히 적는다.
// - 틀림(dodont.bad) 그림은 DESIGN.md 에 "~하지 않는다"로 적힌 규칙에만 그린다.
//
// 항목 모양: { id, group, sub, title, code, st, rule, tokens, stage, shots, variants, strips, spec, table, demos, words,
//              rules, dodont, mid, open, snippet, src } (rule 아래는 모두 선택). 자세한 뜻은 scripts/design-system/build.mjs.
// 고칠 때: CHANGES 에 한 줄을 더하고, 근거 줄을 다시 맞춘 커밋을 META.commit 에 적는다.
import { ico, esc, planetFace, planetDeep, listDate, fullDate, PLANET_COLORS, DECO_NAMES } from '../web/src/util.js';
import { trashManyCopy, emptyCopy, trashedToast, purgeCopy } from '../web/src/ui/trashLogic.js';
import { thumbKind, planetNameHint, planetFieldError, counterText as b_counter } from '../web/src/ui/planetLogic.js';
import { contentLabel } from '../web/src/ui/detailLogic.js';
import { firstLine } from '../web/src/ui/homeLogic.js';
import { PLANETS, STARS, TRASHED } from '../web/demo/seed.js';

export const META = {
  commit: 'a963e7d 2026-12-01',
  made: '2026-12-01',
};

// 바뀐 것(오래된 것부터). [날짜, 내용]
export const CHANGES = [
  ['2026-12-01', '처음 만듦. 실제 앱 기준 카드 101장(확정 86 · 조율 중 11 · 미정 4).'],
  ['2026-12-01', '질문 카드를 부품 명세서(항목)로 바꿈. 미리보기를 앱 CSS 그대로 그리고, 상태 표는 그림에서 바로 잰 값으로.'],
  ['2026-12-01', '근거를 줄 번호 대신 표시(파일@글자)로, 글로 적은 CSS 값 일부를 {{선택자|속성}}으로 바꿈. 근거 줄에 없는 px 값은 npm test 가 잡음.'],
  ['2026-12-01', '앱의 글자 크기를 정수 px로 맞춘 것(DESIGN.md v0.9.3)을 반영.'],
];

export const GROUPS = [
  { id: 'base', title: '기초', lead: '모든 화면이 같이 쓰는 값과 규칙입니다. 새 부품도 이 값만 씁니다.' },
  { id: 'comp', title: '부품', lead: '이미 있는 부품입니다. 새 화면은 이것을 조합해서 만듭니다.' },
  { id: 'narrow', title: '좁은 화면 · 터치', lead: '760px 이하와 터치 기기에서 달라지는 것입니다.' },
  { id: 'copy', title: '문구', lead: '화면에 나오는 말의 규칙입니다.' },
];

// 핵심 값(맨 위). [값, 쓰는 곳]
export const NUMS = [
  ['2px', '창 · 카드 · 입력칸 테두리 (--line)'],
  ['2.5px', '기본 버튼 · 체크칸 테두리 (--line-btn)'],
  ['1.5px', '목록 줄 테두리, 연보라 --row-line (--line-row)'],
  ['0 3px 0', '카드 · 기본 버튼 그림자, 흐리지 않는 잉크색'],
  ['16 · 12 · 10px', '카드 · 버튼 · 입력칸 모서리'],
  ['44px', '누를 수 있는 것의 최소 누르는 영역'],
  ['3px', '키보드 포커스 링 굵기 (--sky, 2px 띄움)'],
  ['14px', '화면 가장자리 여백 (--edge)'],
  ['760px', '좁은 화면 기준'],
  ['2.2초 / 7초', '토스트 / 되돌리기 토스트'],
  ['6 · 8 · 12 · 16 · 24px', '간격 토큰 --gap-1 ~ --gap-5'],
  ['0.22초', '패널 열림(0.92배에서 튀어 오름)'],
];

// 화면에 고정된(position:fixed) 부품을 문서 안 제자리에 놓을 선택자. 자리만 바꾼다(build.mjs placeCss)
export const PLACE = ['#confirm', '#panel', '#period', '#rowMenu', '#toast', '#planetForm', '#chatHint'];

// 토큰이 아닌데 이름을 붙여 보여 줄 색: [값, 이름]
const AI = PLANETS.find((p) => p.key === 'ai');
const BOOK = PLANETS.find((p) => p.key === 'book');
export const EXTRA_COLORS = [[planetDeep(AI), `--accent(행성 진한 색, '${AI.name}')`]];

/* ───────────── 앱 구조를 옮긴 도우미(출처 줄) ───────────── */

// 목록 날짜는 문서를 만든 날 기준으로 고정한다(만들 때마다 같은 결과)
const NOW = new Date(`${META.made}T12:00:00+09:00`);
const daysAgo = (d) => new Date(NOW.getTime() - d * 86400000).toISOString();
const countOf = (key) => STARS.filter((s) => s.p === key).length;
const aiStars = STARS.filter((s) => s.p === 'ai' && s.title && !s.files).slice(0, 3);

// 행성 패널의 별 줄: web/src/ui/panel.js:130-140 (☆ · 그림 · 제목 · 날짜 · ⋯)
const starRow = (s, { fav = false, cur = false, W = '', S = '' } = {}) => {
  const title = s.title;
  return (
    `<div class="recw fv${W}"><button type="button" class="sfav" aria-pressed="${fav}" aria-label="${esc(`'${title}' 자주 찾음`)}" title="자주 찾음">${ico('star', 18)}</button>` +
    `<button type="button" class="rec${S}"${cur ? ' aria-current="true"' : ''}><span class="th" aria-hidden="true">${ico(thumbKind({ type: s.links ? 'link' : 'text' }), 17)}</span><span class="t">${esc(title)}</span><span class="d">${esc(listDate(daysAgo(s.d), NOW))}</span></button>` +
    `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${title}' 별 메뉴`)}" title="별 메뉴">${ico('ellipsis', 18)}</button></div>`
  );
};
// 행성 패널(#panel)의 목록 칸. --accent 는 panel.js:258 이 행성의 진한 색으로 넣는다
const inPanel = (rows, width = 330) => `<div id="panel" style="width:${width}px;max-width:100%;--accent:${planetDeep(AI)}"><div class="body"><div class="recs">${rows}</div></div></div>`;

// 우주 왼쪽 패널의 행성 줄: web/src/ui/hud.js:309-313
const dockRow = (p, { here = false, W = '', S = '', style = '' } = {}) =>
  `<div class="drow${W}">` +
  `<button type="button" class="${here ? 'here' : ''}${S}"${style ? ` style="${style}"` : ''} data-planet="${p.key}"><span class="dot" style="background:${planetFace(p)}"></span><span class="t">${esc(p.name)}</span><span class="n">${countOf(p.key)}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${p.name}' 행성 메뉴`)}" title="행성 메뉴">${ico('ellipsis', 18)}</button>` +
  '</div>';
const dock = (rows, width = 280) => `<div class="dock" style="display:flex;flex-direction:column;gap:7px;width:${width}px">${rows}</div>`;

// 확인 창: web/index.html:326-331, 확정 버튼 색은 web/src/ui/confirm.js:129, 설명 줄바꿈은 confirm.js setAskDesc
const confirmBox = (c) =>
  `<div id="confirm"><div class="card" role="alertdialog" aria-modal="true" aria-labelledby="cTitle" aria-describedby="cBody">` +
  `<h3 id="cTitle">${esc(c.title)}</h3><p id="cBody">${esc(c.desc.replace(/([요다]\.)\s+/g, '$1\n'))}</p><div id="cExtra"></div>` +
  `<div class="row"><button type="button" class="btn ghost" id="cNo">취소</button><button type="button" class="btn ${c.confirmKind === 'yellow' ? 'yellow' : 'pink'}" id="cYes">${esc(c.confirmLabel)}</button></div></div></div>`;
// 창 아래 결정 버튼 줄만(#confirm .row): app.css:23-27 의 규칙이 걸리는 자리
const inRow = (x) => `<div id="confirm" style="background:none;padding:0;display:block"><div class="row">${x}</div></div>`;

// ── A: 기초(색 · 글자 · 모양 · 간격 · 쌓임) 도우미 ──
const a_NOW = NOW;
const a_AI = PLANETS.find((p) => p.key === 'ai');
const a_count = (key) => STARS.filter((s) => s.p === key).length;
const a_star = STARS.filter((s) => s.p === 'ai' && s.title && !s.files)[0];
// 행성 줄: web/src/ui/hud.js:309-313. t: 재는 대상에 붙이는 표시(dsx-t)
const a_dockRow = (p, { here = false, W = '', S = '', M = '', t = '' } = {}) =>
  `<div class="drow${W}">` +
  `<button type="button" class="${here ? 'here' : ''}${S}${t === 'row' ? ' dsx-t' : ''}" data-planet="${p.key}"><span class="dot" style="background:${planetFace(p)}"></span><span class="t">${esc(p.name)}</span><span class="n">${a_count(p.key)}</span></button>` +
  `<button type="button" class="more${M}${t === 'more' ? ' dsx-t' : ''}" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${p.name}' 행성 메뉴`)}" title="행성 메뉴">${ico('ellipsis', 18)}</button>` +
  '</div>';
const a_dock = (rows, width = 260) => `<div class="dock" style="display:flex;flex-direction:column;gap:7px;width:${width}px">${rows}</div>`;
// 별 줄: web/src/ui/panel.js:130-140
const a_starRow = (s, { S = '', W = '', rec = '', th = '', d = '', dStyle = '' } = {}) =>
  `<div class="recw fv${W}"><button type="button" class="sfav" aria-pressed="false" aria-label="${esc(`'${s.title}' 자주 찾음`)}" title="자주 찾음">${ico('star', 18)}</button>` +
  `<button type="button" class="rec${S}${rec}"><span class="th${th}" aria-hidden="true">${ico(thumbKind({ type: s.links ? 'link' : 'text' }), 17)}</span><span class="t">${esc(s.title)}</span><span class="d${d}"${dStyle ? ` style="${dStyle}"` : ''}>${esc(listDate(new Date(a_NOW.getTime() - s.d * 86400000).toISOString(), a_NOW))}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${s.title}' 별 메뉴`)}" title="별 메뉴">${ico('ellipsis', 18)}</button></div>`;
// 행성 패널(#panel)의 목록 칸. --accent 는 panel.js:258 이 넣는 행성의 진한 색
const a_inPanel = (rows, width = 330) => `<div id="panel" style="width:${width}px;max-width:100%;--accent:${planetDeep(a_AI)}"><div class="body"><div class="recs">${rows}</div></div></div>`;
// #confirm 안(배경 막 없이): app.css:278-283 규칙이 걸리는 자리
const a_inConfirm = (x) => `<div id="confirm" style="background:none;padding:0;display:block">${x}</div>`;
const a_MANY = trashManyCopy(3);
// 확인 창 카드: web/index.html:327-329
const a_confirmCard = (cls = '') => `<div class="card${cls}" role="alertdialog"><h3>${esc(a_MANY.title)}</h3><p>${esc(a_MANY.desc)}</p><div class="row"><button type="button" class="btn ghost">취소</button><button type="button" class="btn yellow">${esc(a_MANY.confirmLabel)}</button></div></div>`;
// 띠 배너: web/src/ui/hud.js:333-335
const a_banner = (btnCls = '') => `<div class="banner" role="status"><span>기간을 좁히면 별이 보여요</span><button type="button" class="btn sm${btnCls}" data-act="today">오늘만 보기</button></div>`;
// 기간 바: web/index.html:154-155, 지금 기간 버튼에 .on(hud.js:194)
const a_period = (btnStyle = '') =>
  `<div id="period"><div class="pbar card"><div class="seg" role="group" aria-label="기간 선택">${[['all', '전체'], ['today', '오늘'], ['week', '이번 주'], ['custom', '직접 지정']]
    .map(([p, n]) => `<button type="button"${p === 'all' ? ' class="on"' : ''} data-p="${p}"${btnStyle ? ` style="${btnStyle}"` : ''}>${n}</button>`)
    .join('')}</div></div></div>`;
// 별 찾기 버튼: web/index.html:153 (아이콘 그대로)
const a_SEARCH = '<svg class="i" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
const a_searchBtn = (open) => `<button type="button" class="card tbtn" aria-label="별 찾기" aria-expanded="${open}">${a_SEARCH}</button>`;
// ⋯ 메뉴: web/src/ui/rowMenu.js:16-17 · 92-96, 별 줄 항목 panel.js:566-568
const a_rowMenu = (style = '') =>
  `<div id="rowMenu" class="card" role="menu"${style ? ` style="${style}"` : ''}><button type="button" role="menuitem" data-k="rename">이름 바꾸기</button><button type="button" role="menuitem" data-k="move">행성 옮기기</button><button type="button" role="menuitem" data-k="del" class="danger">지우기</button></div>`;
// 왼쪽 패널 머리: web/index.html:108-110
const a_sideHead = `<aside id="side" class="card" aria-label="우주 안내" style="width:280px"><header class="sd-head"><h1>space<span>Log</span></h1></header></aside>`;

// ── B: 부품 · 상태 도우미 ──
const b_NOW = NOW;
const b_ago = (d) => new Date(b_NOW.getTime() - d * 86400000).toISOString();
const b_P = (key) => PLANETS.find((p) => p.key === key);
const b_count = (key) => STARS.filter((s) => s.p === key).length;
// 우주 왼쪽 패널의 행성 줄: web/src/ui/hud.js:309-313 (0개 행성은 .zero, 지금 있는 행성은 .here — hud.js:280)
const b_dockRow = (p, { here = false, zero = false, W = '', S = '' } = {}) =>
  `<div class="drow${W}"><button type="button" class="${[here ? 'here' : '', zero ? 'zero' : ''].filter(Boolean).join(' ')}${S}" data-planet="${p.key}"><span class="dot" style="background:${planetFace(p)}"></span><span class="t">${esc(p.name)}</span><span class="n">${b_count(p.key)}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${p.name}' 행성 메뉴`)}" title="행성 메뉴">${ico('ellipsis', 18)}</button></div>`;
const b_dock = (rows, w = 280) => `<div class="dock" style="display:flex;flex-direction:column;gap:7px;width:${w}px">${rows}</div>`;
// 홈 별 목록 한 줄: web/src/ui/homeList.js:146-184 (제목 · 종류 · 행성 · 메모 첫 줄 · 넣은 날 · ⋯)
const b_homeRow = (s, { W = '' } = {}) => {
  const p = b_P(s.p);
  const date = esc(listDate(b_ago(s.d), b_NOW));
  const note = firstLine(s.body);
  return (
    `<div class="srow${W}"><span class="c-fav"><button type="button" class="sfav" aria-pressed="${Boolean(s.fav)}" aria-label="${esc(`'${s.title}' 자주 찾음`)}" title="자주 찾음">${ico('star', 18)}</button></span>` +
    `<button type="button" class="sttl"><span class="th" aria-hidden="true">${ico(s.links ? 'link' : 'type', 18)}</span><span class="tx"><span class="n">${esc(s.title)}</span>` +
    `<span class="k"><span>${esc(contentLabel(s))}</span><span class="k-dt">${date}</span></span></span></button>` +
    `<span class="spl c-pl"><span class="dot" style="background:${planetFace(p)}"></span><span class="t">${esc(p.name)}</span></span>` +
    `<span class="smemo c-memo"${note ? ` title="${esc(note)}"` : ''}>${esc(note)}</span>` +
    `<span class="sdate c-dt"><span class="d">${date}</span><button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${s.title}' 별 메뉴`)}" title="별 메뉴">${ico('ellipsis', 18)}</button></span></div>`
  );
};
// 홈 목록 카드와 머리줄: homeList.js:233, 묶음 머리: homeList.js:240
const b_homeHead = '<div class="srow head"><span class="c-fav" aria-hidden="true"></span><span>제목 · 종류</span><span class="c-pl">행성</span><span class="c-memo">메모</span><span class="c-dt">넣은 날</span></div>';
const b_sgrp = (p, n) => `<div class="sgrp"><span class="dot" style="background:${planetFace(p)}"></span>${esc(p.name)}<span class="n">${n}</span></div>`;
// ⋯ 메뉴: web/src/ui/rowMenu.js:14-18 · 92-97, 별 메뉴 항목은 panel.js:566-568
const b_menu = `<div id="rowMenu" class="card" role="menu" aria-label="별 메뉴"><button type="button" role="menuitem" data-k="rename">이름 바꾸기</button><button type="button" role="menuitem" data-k="move">행성 옮기기</button><button type="button" role="menuitem" data-k="del" class="danger">지우기</button></div>`;
// 스위치: web/index.html:77-78
const b_gsw = (on, S = '') => `<button type="button" class="gsw${S}" id="hGroupSw" role="switch" aria-checked="${on}" aria-label="행성별로 묶기" title="행성별로 묶기"><span class="track" aria-hidden="true"><span class="knob"></span></span>행성별</button>`;
const b_favSw = (on) => `<button type="button" class="gsw" id="hFavSw" role="switch" aria-checked="${on}" aria-label="자주 찾음만 보기" title="자주 찾음만 보기"><span class="track" aria-hidden="true"><span class="knob"></span></span>${ico('star', 16).replace('class="i"', 'class="i star"')}</button>`;
// 기간 바: web/index.html:83-86 (고른 버튼은 .on — app.css:169)
const b_seg = (on = 'all', S = {}) =>
  `<div class="card" id="hPeriod"><div class="seg" id="hSeg" role="group" aria-label="기간 선택">${[['all', '전체'], ['today', '오늘'], ['week', '이번 주'], ['custom', '직접 지정']]
    .map(([k, t]) => `<button type="button" class="${k === on ? 'on' : ''}${S[k] ?? ''}" data-p="${k}">${t}</button>`)
    .join('')}</div></div>`;
// 검색 상자: web/index.html:68-72
const b_search = (q = '', W = '') =>
  `<div class="card${W}" id="hSearch" role="search" style="width:340px">${ico('search', 18)}<input type="search" id="hQ" autocomplete="off" placeholder="제목·메모에서 찾기" aria-label="제목, 메모에서 찾기"${q ? ` value="${esc(q)}"` : ''}><button type="button" class="qx" id="hQClear" aria-label="검색어 지우기"${q ? '' : ' hidden'}>${ico('x', 16)}</button></div>`;
// 도구 줄: web/index.html:58-61 (휴지통 수는 trash.js가 채운다. 비면 .zero)
const b_tools = (n) =>
  `<div class="ptools" id="hTools" style="width:280px"><button type="button" class="pt-new" id="hsNew" data-act="newPlanet">${ico('plus', 16)}새 행성</button>` +
  `<button type="button" class="pt-trash${n ? '' : ' zero'}" id="hsTrash" aria-label="휴지통">${ico('trash-2', 18)}<span class="n">${n}</span></button></div>`;
// 토스트: web/index.html:341 + web/src/ui/toast.js:19-40
const b_toast = (text, action) => `<div id="toast" class="card" role="status" aria-live="polite"><span>${esc(text)}</span>${action ? `<button type="button" class="tact">${esc(action)}</button>` : ''}</div>`;
// 행성 꾸미기 창: web/index.html:244-257 + planetForm.js:105-135(글자 수 · 안내 · 색 원 · 칩을 채운다)
const b_field = (id, label, req, ph, value, under) =>
  `<label class="fld"><span class="lbl">${label}${req ? '<span class="req" aria-hidden="true">*</span>' : ''}</span><input type="text" id="${id}" autocomplete="off" placeholder="${ph}"${req ? ' aria-required="true"' : ''}${value ? ` value="${esc(value)}"` : ''}${under.over ? ' aria-invalid="true"' : ''}><span class="under">${under.hint !== undefined ? `<span class="hint" id="pfNameHint">${esc(under.hint)}</span>` : ''}<span class="cnt${under.over ? ' over' : ''}" aria-hidden="true">${esc(under.cnt)}</span></span></label>`;
const b_colors = (on = 1) =>
  `<div class="swatches" id="pfColors" role="radiogroup">${Object.keys(PLANET_COLORS)
    .map(Number)
    .map((i) => `<button type="button" class="sw" role="radio" aria-checked="${i === on}" data-color="${i}" aria-label="${esc(PLANET_COLORS[i].name)}" title="${esc(PLANET_COLORS[i].name)}"><span style="background:${PLANET_COLORS[i].face}"></span></button>`)
    .join('')}</div>`;
const b_chips = (on = 'town', S = {}) =>
  `<div class="chips" id="pfDecos" role="radiogroup">${Object.keys(DECO_NAMES)
    .map((d) => `<button type="button" class="chip${S[d] ?? ''}" role="radio" aria-checked="${d === on}" data-deco="${esc(d)}">${esc(DECO_NAMES[d])}</button>`)
    .join('')}</div>`;
const b_form = (inner, { title = '새 행성 만들기', yes = '만들기', yesDis = false } = {}) =>
  `<div id="planetForm"><form class="card" id="pfForm" role="dialog" aria-modal="true" aria-labelledby="pfTitle" novalidate>` +
  `<header><h3 id="pfTitle">${title}</h3><button type="button" class="btn x ghost" id="pfX" aria-label="닫기">${ico('x')}</button></header>${inner}` +
  `<div class="row"><button type="button" class="btn ghost" id="pfNo">취소</button><button type="submit" class="btn yellow" id="pfYes"${yesDis ? ' disabled' : ''}>${yes}</button></div></form></div>`;
const b_LONG = STARS.find((s) => s.p === 'ai' && s.title?.length > 30).title; // 체험판 별 제목(20자 넘는 글의 예)
// 관제탑 켜기 스위치: web/src/ui/chatPanel.js:556-558
const b_cpSw = (on) => `<div class="cp-set" style="width:300px"><label class="cp-sw"><span class="t">관제탑 켜기</span><input type="checkbox" role="switch" data-act="switch"${on ? ' checked' : ''}><span class="knob" aria-hidden="true"></span></label></div>`;
// 이름 바꾸기(목록 줄): web/src/ui/titleEdit.js:16, 줄 모양 rowmenu.css:54 (입력칸 값은 JS가 넣는다)
const b_tedit = (s) =>
  `<div id="panel" style="width:360px"><div class="body"><div class="recs"><div class="recw fv editing"><button type="button" class="sfav" aria-pressed="${Boolean(s.fav)}" aria-label="${esc(`'${s.title}' 자주 찾음`)}" title="자주 찾음">${ico('star', 18)}</button>` +
  `<div class="tedit row" data-tedit><input type="text" class="tin" autocomplete="off" aria-label="별 이름" value="${esc(s.title)}"><button type="button" class="btn yellow sm" data-tsave>저장</button></div></div></div></div></div>`;
const b_rag3 = STARS.find((s) => s.key === 'rag3');
const b_ai2 = STARS.filter((s) => s.p === 'ai' && s.title && !s.files)[1];
// 홈 표 줄은 글만 있는 별로 그린다(종류 칸 contentLabel 은 서버가 주는 첨부 목록을 본다. 체험판 원본에는 그것이 없다)
const b_ai3 = STARS.filter((s) => s.p === 'ai' && s.title && s.body && !s.files && !s.links)[2];

// ── C: 모션 · 좁은 화면 · 문구 도우미 ──
// 날짜는 문서를 만든 날(META.made) 정오로 고정한다(만들 때마다 같은 결과)
const c_NOW = NOW;
const c_ago = (d) => new Date(c_NOW.getTime() - d * 86400000).toISOString();
const c_AI = PLANETS.find((p) => p.key === 'ai');
const c_aiStars = STARS.filter((s) => s.p === 'ai' && s.title && !s.files).slice(0, 3);
// 행성 패널의 별 줄: web/src/ui/panel.js:130-140
const c_starRow = (s, { cls = '' } = {}) =>
  `<div class="recw fv"><button type="button" class="sfav" aria-pressed="false" aria-label="${esc(`'${s.title}' 자주 찾음`)}" title="자주 찾음">${ico('star', 18)}</button>` +
  `<button type="button" class="rec${cls}"><span class="th" aria-hidden="true">${ico(thumbKind({ type: s.links ? 'link' : 'text' }), 17)}</span><span class="t">${esc(s.title)}</span><span class="d">${esc(listDate(c_ago(s.d), c_NOW))}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="${esc(`'${s.title}' 별 메뉴`)}" title="별 메뉴">${ico('ellipsis', 18)}</button></div>`;
// 행성 패널(#panel, app.css:51 의 animation:pop). --accent 는 panel.js:258
const c_panel = (rows, cls = 'card') => `<div id="panel" class="${cls}" style="width:340px;max-width:100%;--accent:${planetDeep(c_AI)}"><div class="body"><div class="recs">${rows}</div></div></div>`;
// ⋯ 메뉴: web/src/ui/rowMenu.js:15-18 · 92-96, 항목은 panel.js:566-568
const c_rowMenu = (title) =>
  `<div id="rowMenu" class="card" role="menu" aria-label="${esc(`'${title}' 별 메뉴`)}">` +
  '<button type="button" role="menuitem" data-k="rename">이름 바꾸기</button>' +
  '<button type="button" role="menuitem" data-k="move">행성 옮기기</button>' +
  '<button type="button" role="menuitem" data-k="del" class="danger">지우기</button></div>';
// 토스트: web/index.html:341 + web/src/ui/toast.js:27-41(글 span, 되돌리기 버튼 .tact)
const c_toast = (msg, action = '') => `<div id="toast" class="card" role="status" aria-live="polite"><span>${esc(msg)}</span>${action ? `<button type="button" class="tact">${esc(action)}</button>` : ''}</div>`;
// 확인 창: web/index.html:326-331, 확정 버튼 색 confirm.js:129, 설명 줄바꿈 confirm.js setAskDesc
const c_confirm = (c) =>
  `<div id="confirm"><div class="card" role="alertdialog" aria-modal="true" aria-labelledby="cTitle" aria-describedby="cBody">` +
  `<h3 id="cTitle">${esc(c.title)}</h3><p id="cBody">${esc(c.desc.replace(/([요다]\.)\s+/g, '$1\n'))}</p><div id="cExtra"></div>` +
  `<div class="row"><button type="button" class="btn ghost" id="cNo">취소</button><button type="button" class="btn ${c.confirmKind === 'yellow' ? 'yellow' : 'pink'}" id="cYes">${esc(c.confirmLabel)}</button></div></div></div>`;
// 빈 목록: web/src/ui/homeList.js:190 · 201
const c_empty = '<div class="sempty"><b>이 기간에는 별이 없어요</b><p>기간을 넓히거나 다른 행성을 골라 보세요.</p><button type="button" class="btn ghost sm" data-act="resetFilter">전체 기간 · 전체 보기로</button></div>';
// 관제탑 처음 말풍선: web/index.html:335
const c_chatHint =
  `<div id="chatHint" class="card" role="note" aria-labelledby="chatHintTitle"><p><b id="chatHintTitle">관제탑에 물어보세요</b><span>모아 둔 별에서 답을 찾아 드려요</span></p><button type="button" class="btn ghost x" id="chatHintX" aria-label="안내 닫기">${ico('x', 16)}</button></div>`;
// 날짜 예: 실제 listDate · fullDate 를 고정한 날에 돌린 결과
const c_dateRows = [0, 1, 3, 10, 400].map((d) => [d === 400 ? '400일 전(다른 해)' : `${d}일 전`, listDate(c_ago(d), c_NOW), fullDate(c_ago(d), c_NOW), ['web/src/util.js@export function listDate(iso, now = new Date()) {+7', 'web/src/util.js@export function fullDate(iso, now = new Date()) {+4']]);
const SRC_TOK = 'web/src/styles/tokens.css'; // A 의 근거 줄에서 쓴다

/* ───────────── 항목 ───────────── */

// 목차 순서: 묶음(GROUPS) → 작은 묶음(SUBS) 순서로 놓는다. 같은 작은 묶음 안은 적은 순서
const SUBS = {
  base: ['색', '글자', '모양 · 선 · 그림자', '크기 · 간격', '상태 · 반응', '모션', '쌓임 순서'],
  comp: ['바탕', '버튼', '창', '목록', '입력', '거르기 · 도구', '알림', '아이콘'],
  narrow: ['기준', '바뀌는 부품', '터치'],
  copy: ['말', '말투', '값'],
};
const rank = (i) => GROUPS.findIndex((g) => g.id === i.group) * 100 + SUBS[i.group].indexOf(i.sub ?? '');
const ordered = (list) => {
  for (const i of list) if (SUBS[i.group]?.indexOf(i.sub ?? '') < 0) throw new Error(`디자인 시스템: ${i.id} 의 작은 묶음 ${i.sub} 이 SUBS 에 없어요`);
  const out = list.map((i, n) => [i, n]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map((x) => x[0]);
  // 고른 것 노랑은 노랑 바로 뒤
  const sel = out.findIndex((i) => i.id === 'color-sel');
  const yel = out.findIndex((i) => i.id === 'color-yellow');
  if (sel >= 0 && yel >= 0) out.splice(yel + 1, 0, ...out.splice(sel, 1));
  return out;
};

export const ITEMS = ordered([

  {
    id: 'color-sel',
    group: 'base',
    sub: '색',
    title: '고른 것 노랑',
    code: '--sel',
    st: 'ok',
    rule: '고른 줄 · 고른 칩의 바탕은 --sel(연한 노랑)이다. 버튼은 --yellow 그대로다.',
    tokens: [
      { name: '--sel', use: '고른 줄 · 고른 칩 바탕(잉크 테두리와 함께)' },
      { name: '--yellow', use: '기본 버튼 · 펼친 버튼(비교용)' },
      { name: '--hover', use: '올림 바탕(비교용)' },
    ],
    stage: {
      surface: 'panel',
      caption: `우주 왼쪽 패널의 행성 줄(체험판 데이터). 위: 기본, 아래: 지금 있는 행성(.here)`,
      html: dock(dockRow(AI) + dockRow(BOOK, { here: true })),
    },
    rules: [
      { t: '노랑은 고른 것(--sel) · 펼친 버튼 · 기본 버튼에만 쓴다.', src: 'DESIGN.md@- **노랑은 올림에 쓰지 않는다.** 노랑은 고른 것' },
      { t: '올림(hover)은 연보라 하나(--hover)다. 노랑을 쓰지 않는다.', src: 'DESIGN.md@- **올림 색은 하나: 연보라.** 새 규칙은 색 값+4' },
      { t: '여러 개 고르는 중에 고른 별 줄은 --sel이 아니라 옅은 노랑(--yellow 22%) + 잉크 테두리다.', src: ['DESIGN.md@| 선택됨 | 고른 것 | 지금 행성 줄은 `--sel', 'web/src/styles/app.css@.recw.pick > .rec.on{'] },
      { t: '고른 노랑 줄 위의 ⋯는 노랑을 한 단계 어둡게(--ink 10% + --sel).', src: 'web/src/styles/rowmenu.css@/* 고른(노랑) 줄 위의 ⋯: 쉴 때 투명, 올림 ·+2' },
    ],
    dodont: {
      rule: '노랑은 올림에 쓰지 않는다',
      src: 'DESIGN.md@- **노랑은 올림에 쓰지 않는다.** 노랑은 고른 것',
      ok: { cap: '올린 줄: --hover(연보라)', html: dock(dockRow(AI, { W: ' st-hover', S: ' st-hover' }), 260) },
      bad: { cap: '올린 줄을 --sel로 칠함', html: dock(dockRow(AI, { W: ' st-hover', S: ' st-hover', style: 'background:var(--sel)' }), 260) },
    },
    snippet: '/* tokens.css */\n--sel:#ffe58a;\n\n/* app.css: 지금 있는 행성 줄 */\n.dock button.here{background:var(--sel);border-color:var(--ink)}',
    src: ['web/src/styles/tokens.css@--sel:#ffe58a;        /* 고른 줄 ', 'web/src/styles/app.css@.dock button.here{', 'web/src/ui/hud.js:280', 'DESIGN.md@- 고른 줄 · 고른 칩은 `--sel`(한 단계 연한', 'DESIGN.md@| 선택됨 | 고른 것 | 지금 행성 줄은 `--sel'],
  },
  {
    id: 'btn',
    group: 'comp',
    sub: '버튼',
    title: '버튼',
    code: '.btn',
    st: 'mid',
    rule: '종류는 바탕색으로 나눈다. 노랑은 그 창의 주된 행동 하나에만 쓴다.',
    stage: {
      surface: 'panel',
      caption: '별 띄우기 index.html:239 · 우주로 들어가기 index.html:37 · 지우기 index.html:322 · 원본 열기 detail.js:260 · 별로 저장 chatThread.js:276',
      html:
        '<button type="button" class="btn yellow">별 띄우기</button>' +
        '<button type="button" class="btn violet">우주로 들어가기</button>' +
        '<button type="button" class="btn pink">지우기</button>' +
        '<button type="button" class="btn ghost sm">원본 열기</button>' +
        `<button type="button" class="btn ghost sm" data-save>${ico('star', 14)} 별로 저장</button>`,
    },
    variants: [
      ['.btn (.btn.yellow)', '기본(노랑)', '그 화면의 주된 행동: 기록하기 · 별 띄우기 · 만들기 · 저장하기 · 옮기기 · 합치기'],
      ['.btn.violet', '보라', '우주로 들어가기'],
      ['.btn.pink', '핑크', '되돌릴 수 없는 확정: 영구 삭제 · 휴지통 비우기 · 행성 지우기 · 버리기'],
      ['.btn.ghost', '고스트', '취소 · 닫기 · 목록으로 · 원본 열기 · 우주에서 보기'],
      ['.btn.sm', '작은 버튼(13px)', '목록 · 상세 안의 보조 행동'],
      ['.btn.x', '아이콘 버튼(34px 네모, 이전 · 다음 40px)', '✕ · ← · 이전 · 다음'],
      ['.linkdel', '글자 링크(투명 / --danger-text, 밑줄)', '"이 별 지우기", 휴지통 창의 "영구 삭제" · "휴지통 비우기"'],
    ],
    strips: [
      { name: '기본', surface: 'panel', target: '.btn', rows: 'btn', html: '<button type="button" class="btn yellow{S}"{D}>별 띄우기</button>' },
      { name: '핑크', surface: 'panel', target: '.btn', rows: 'btn', html: '<button type="button" class="btn pink{S}"{D}>지우기</button>' },
      { name: '고스트', surface: 'panel', target: '.btn', rows: 'btn', note: '창 아래 버튼 줄 밖의 고스트(detail.js:260).', html: '<button type="button" class="btn ghost sm{S}"{D}>원본 열기</button>' },
      { name: '결정 짝의 취소', surface: 'panel', target: '.btn', rows: 'btn', note: '창 아래 [취소 | 확정] 줄 안의 고스트만 이렇게 바뀐다(app.css:23-27).', html: inRow('<button type="button" class="btn ghost{S}"{D}>취소</button>') },
    ],
    spec: [
      ['글자', 'Pretendard 800 · 15px · 자간 0.02em (작은 버튼 13px)', ['web/src/styles/app.css@.btn{font-family:var(--f-body)', 'web/src/styles/app.css@.btn.sm{']],
      ['모서리 · 안쪽 여백', '12px · 8px 14px', 'web/src/styles/app.css@.btn{font-family:var(--f-body)'],
      ['기본 · 보라 · 핑크', '2.5px 잉크 테두리(--line-btn) · --drop-btn(0 3px 0)', ['web/src/styles/app.css@.btn{font-family:var(--f-body)', 'DESIGN.md@- 기본 · 보라 · 핑크: 2.5px 잉크 테두리(`']],
      ['고스트 · 아이콘', '2px 잉크 테두리 · 그림자 없음', ['web/src/styles/app.css@.btn:is(.ghost,.x){', 'DESIGN.md@- 고스트 · 아이콘 버튼: 2px 잉크 테두리, 그림']],
      ['누르는 영역', '보이는 크기와 상관없이 44px 이상(::after)', 'web/src/styles/app.css@.btn,.seg button,.ic,.linkdel{+1'],
    ],
    rules: [
      { t: '창 하나에 기본(노랑) 버튼은 하나만 둔다.', why: '가장 강한 것이 그 창의 주된 행동이어야 한다.', src: 'DESIGN.md@- 창 하나에 기본(노랑) 버튼은 하나만 둔다. 까닭:' },
      { t: '더하기 버튼(파일 첨부 · 링크 붙이기)은 흰 바탕 · 그림자 없음으로 가볍게 한다.', src: 'DESIGN.md@- 창 하나에 기본(노랑) 버튼은 하나만 둔다. 까닭:' },
      { t: '버튼 줄은 오른쪽 정렬, 순서는 취소(왼쪽) → 확정(오른쪽).', src: 'DESIGN.md@- 버튼 줄은 오른쪽 정렬, 순서는 **취소(왼쪽) →' },
      { t: '창 아래 결정 버튼 짝의 취소는 확정과 같은 무게: 2.5px 잉크 테두리 + --drop-btn, 누르면 꺼진다.', src: 'DESIGN.md@- **결정 버튼 짝은 둘 다 강하게.** 창 맨 아래' },
      { t: '새 창의 버튼 줄도 .row 에 두고 app.css 의 선택자 목록에 더한다.', src: ['DESIGN.md@- 선택자: `:is(#save, #planetForm', 'web/src/styles/app.css@/* 창 아래 결정 버튼 짝(취소 | 확정): 취소도 +6'] },
      { t: '홈 위 줄 · 우주 왼쪽 패널 · 머리의 ✕ ⋯ · 알약 버튼은 결정 짝이 아니라서 보조 무게 그대로 둔다.', src: 'DESIGN.md@- 쓰지 않는 곳: 홈 위 줄(기록하기 | 로그아웃 |' },
      { t: '올림은 마우스가 있는 기기에서만 건다(@media (hover:hover)).', why: '폰은 탭한 뒤에도 올림 상태가 남아서, 버튼이 떠 있거나 색이 바뀐 채로 보인다.', src: 'DESIGN.md@- **올림은 마우스가 있는 기기에서만 건다.** 모든 `:hover` 규칙은 `@media (hover: hover) {' },
    ],
    dodont: {
      rule: '창 하나에 기본(노랑) 버튼은 하나만 둔다',
      src: 'DESIGN.md@- 창 하나에 기본(노랑) 버튼은 하나만 둔다. 까닭:',
      ok: { cap: '취소는 고스트, 확정만 노랑', html: inRow('<button type="button" class="btn ghost">취소</button><button type="button" class="btn yellow">3개 옮기기</button>') },
      bad: { cap: '둘 다 노랑', html: inRow('<button type="button" class="btn yellow">취소</button><button type="button" class="btn yellow">3개 옮기기</button>') },
    },
    mid: {
      what: '버튼 글자 서체',
      doc: { cap: 'DESIGN.md 3-2 표: display 서체(Black Han Sans)', src: 'DESIGN.md@| 버튼 | display | 15px (작은 버튼 1', html: '<button type="button" class="btn yellow" style="font-family:var(--f-display);font-weight:400">별 띄우기</button>' },
      code: { cap: 'Pretendard 800', src: 'web/src/styles/app.css@.btn{font-family:var(--f-body)', html: '<button type="button" class="btn yellow">별 띄우기</button>' },
      note: '같은 장 152줄은 "버튼 · 라벨 · 배지 · 탭 같은 작은 글씨는 Pretendard 800"이라고 적었다. 3-2 표 141줄만 다르다.',
    },
    snippet: '<!-- index.html:329 확인 창. 확정 버튼의 글자 · 색(yellow | pink)은 confirm.js:128-129가 바꾼다 -->\n<div class="row">\n  <button type="button" class="btn ghost" id="cNo">취소</button>\n  <button type="button" class="btn pink" id="cYes">확인</button>\n</div>',
    src: ['web/src/styles/app.css@.btn{font-family:var(--f-body)+18', 'web/src/styles/app.css@.btn.sm{', 'web/src/styles/app.css@.btn:disabled{', 'web/src/styles/app.css@.btn,.seg button,.ic,.linkdel{+1', 'DESIGN.md@### 5-2. 버튼+23', 'DESIGN.md@- **Black Han Sans는 18px 이상 제목'],
  },
  {
    id: 'confirm',
    group: 'comp',
    sub: '창',
    title: '확인 창',
    code: '#confirm',
    st: 'ok',
    rule: '되돌릴지 묻는 작은 창. 제목은 무엇을 할지, 설명은 되돌릴 수 있는지를 적는다.',
    stage: {
      surface: 'space',
      caption: '왼쪽: 되돌릴 수 있음(노랑 확정) · 오른쪽: 되돌릴 수 없음(핑크 확정). 문구는 trashLogic.js 그대로',
      html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;width:100%">${confirmBox(trashManyCopy(3))}${confirmBox(emptyCopy(12))}</div>`,
    },
    spec: [
      ['너비', 'min(400px, 100%)', 'web/src/styles/app.css@#confirm .card{'],
      ['안쪽 여백 · 줄 사이', '18px · 10px', 'web/src/styles/app.css@#confirm .card{'],
      ['제목', '17px, 줄 높이 1.4', 'web/src/styles/app.css@#confirm h3{'],
      ['설명', '{{#confirm p|font-size}}, --mute, 줄 높이 {{#confirm p|line-height}}, 문장마다 줄바꿈', 'web/src/styles/app.css@#confirm p{'],
      ['버튼 줄', '오른쪽 정렬, 사이 8px, 위 4px', 'web/src/styles/app.css@#confirm .row{'],
      ['뒤 막', 'rgba(10,6,30,.6)', 'web/src/styles/app.css@#confirm{'],
      ['쌓임', '45 (--z-confirm)', ['web/src/styles/app.css@#confirm{', 'web/src/styles/tokens.css@--z-drop:42; --z-save:43; --z-']],
    ],
    rules: [
      { t: '제목에는 대상의 이름을 넣어 무엇을 할지 묻는다.', src: 'DESIGN.md@- 제목: 무엇을 어떻게 할지. 대상의 이름을 넣는다.' },
      { t: '설명에는 함께 사라지는 것과 되돌릴 수 있는지를 적는다.', src: 'DESIGN.md@- 설명: 함께 사라지는 것과 되돌릴 수 있는지. 예:' },
      { t: '확정 버튼은 그 일의 이름으로 쓴다. "확인"이라고 쓰지 않는다.', src: 'DESIGN.md@- 확정 버튼: 그 일의 이름. "확인"이라고 쓰지 않' },
      { t: '설명은 문장마다 줄을 바꿔 보인다("…요." · "…다." 뒤, setAskDesc).', why: '"되돌릴 수 없어요" 같은 경고가 앞 문장 끝에 붙어 묻히지 않게 한다.', src: ['DESIGN.md@- 설명은 **문장마다 줄을 바꿔** 보인다: "별 3', 'web/src/ui/confirm.js@/** 설명을 문장마다 줄을 바꿔 넣는다("…요." ·+3'] },
      { t: '처음 초점: 노랑 확정에 글 입력칸이 있으면 그 칸, 그 밖에는(핑크 확정은 늘) 취소.', src: ['DESIGN.md@- **처음 초점**: 되돌릴 수 없는 일(핑크 확정)', 'web/src/ui/confirm.js@const yes = $(+11'] },
      { t: '✕ · 취소 · 바깥 누르기 · Esc는 모두 취소다.', src: 'DESIGN.md@- **닫기**: ✕ · 취소 · 바깥 누르기 · Es' },
      { t: '브라우저 확인창(confirm · prompt)은 쓰지 않는다.', src: 'DESIGN.md@- 모두 카드이고, 뒤에 `rgba(10,6,30,.6' },
    ],
    snippet: `// confirm.js\nask({\n  title: '${trashManyCopy(3).title}',\n  desc: '${trashManyCopy(3).desc}',\n  confirmLabel: '${trashManyCopy(3).confirmLabel}',\n  confirmKind: 'yellow', // 되돌릴 수 없으면 'pink'(기본값)\n})`,
    src: ['web/index.html@<div id="confirm" hidden>+5', 'web/src/ui/confirm.js@export function ask({+36', 'web/src/ui/trashLogic.js@export function emptyCopy(n) {+12', 'web/src/styles/app.css@#confirm{+5', 'DESIGN.md@### 5-4. 창+17'],
  },
  {
    id: 'star-row',
    group: 'comp',
    sub: '목록',
    title: '별 줄',
    code: '.recw > .rec',
    st: 'ok',
    rule: '행성 패널의 별 한 개. [☆ 그림 제목 … 날짜]이고, 올리면 날짜 자리에 ⋯가 나온다.',
    stage: {
      surface: 'space',
      caption: `행성 패널 안 목록('${AI.name}' 별, 체험판 데이터). 맨 위 별은 ☆ 켬`,
      html: `<div id="panel" class="card" style="width:380px;max-width:100%;--accent:${planetDeep(AI)}"><div class="body"><div class="recs">${aiStars.map((s, i) => starRow(s, { fav: i === 0 })).join('')}</div></div></div>`,
    },
    strips: [
      {
        name: '별 줄',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '기본', html: inPanel(starRow(aiStars[0])) },
          { k: '올림', html: inPanel(starRow(aiStars[0], { W: ' st-hover', S: ' st-hover' })) },
          { k: '누름', html: inPanel(starRow(aiStars[0], { W: ' st-hover', S: ' st-hover st-active' })) },
          { k: '포커스', html: inPanel(starRow(aiStars[0], { W: ' st-fw', S: ' st-focus' })) },
          { k: '상세 열림', html: inPanel(starRow(aiStars[0], { cur: true })) },
        ],
        rows: [
          { label: '바탕', sel: '.rec', kind: 'bg' },
          { label: '테두리', sel: '.rec', kind: 'border' },
          { label: '누름 막', sel: '.rec', kind: 'shadow' },
          { label: '포커스 링', sel: '.rec', kind: 'ring' },
          { label: '⋯ 버튼', sel: '.more', kind: 'shown' },
          { label: '날짜', sel: '.d', kind: 'vis' },
        ],
      },
    ],
    spec: [
      ['글자', '14px / 600, 넘치면 …으로 자름', ['web/src/styles/app.css@.rec{display:flex;gap:10px;ali', 'web/src/styles/app.css@.rec .t{']],
      ['테두리 · 모서리', '1.5px --row-line · 12px', 'web/src/styles/app.css@.rec{display:flex;gap:10px;ali'],
      ['안쪽 여백', '8px 10px, ☆ 자리만큼 왼쪽 42px', ['web/src/styles/app.css@.rec{display:flex;gap:10px;ali', 'web/src/styles/rowmenu.css@.recw.fv > .rec{']],
      ['그림 칸', '34px, 1.5px --thumb-line, 모서리 8px', 'web/src/styles/app.css@.th{width:34px;height:34px;fle'],
      ['날짜', '{{.rec .d|font-size}} / {{.rec .d|font-weight}} --mute, 숫자 폭 고정', 'web/src/styles/app.css@.rec .d{'],
      ['줄 사이', '7px', 'web/src/styles/app.css@.recs{'],
    ],
    rules: [
      { t: '☆는 줄 버튼 안에 넣지 않고 위에 겹친다.', why: '줄 버튼(.rec) 안에 버튼을 넣을 수 없다(버튼 안 버튼).', src: 'web/src/styles/rowmenu.css@/* 행성 패널 별 줄의 자주 찾음 ☆(.sfav, h+4' },
      { t: '⋯는 올렸을 때 · 키보드로 왔을 때 · 메뉴가 열렸을 때만 보이고, 그동안 날짜는 숨는다.', src: 'web/src/styles/rowmenu.css@/* 보이기: 마우스를 올렸을 때 · 키보드로 그 행에+4' },
      { t: '터치 화면에서는 ⋯를 숨기고 줄을 길게 누르면 메뉴가 열린다.', why: '올림이 없는 화면에서 줄마다 ⋯를 늘 보이면 목록이 버튼으로 가득 찬다.', src: 'DESIGN.md@- 올렸을 때만 나타나는 것(⋯ 버튼)은 터치 화면(`' },
      { t: '행성 패널 안의 포커스 링은 --sky가 아니라 그 행성의 진한 색(--accent)이다.', src: ['DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별', 'web/src/styles/app.css@#panel{--accent:var(--violet)}+2', 'web/src/ui/panel.js@el.style.setProperty('] },
      { t: '누르면 바탕 위에 어두운 막을 덧씌운다.', why: '바탕이 흰색 · 노랑 · 연보라 어느 것이든 같은 만큼 어두워져서, 부품마다 누름 색을 따로 정하지 않아도 된다.', src: ['DESIGN.md@| ② 어두워짐 | 목록 줄(행성 줄 포함), 메뉴 항', 'DESIGN.md@- "어두워짐"을 색 바꾸기가 아니라 막 덧씌우기로 하'] },
    ],
    snippet: '<!-- panel.js:136-139 -->\n<div class="recw fv">\n  <button type="button" class="sfav" aria-pressed="false">☆</button>\n  <button type="button" class="rec" data-id="…">\n    <span class="th">…</span><span class="t">제목</span><span class="d">날짜</span>\n  </button>\n  <button type="button" class="more" aria-haspopup="menu">⋯</button>\n</div>',
    src: ['web/src/ui/panel.js@// 줄 맨 앞의 자주 찾음 ☆(홈 목록과 같은 모양 +10', 'web/src/styles/app.css@.recs{+4', 'web/src/styles/app.css@.th{width:34px;height:34px;fle', 'web/src/styles/planet.css@@media (hover:hover){', 'web/src/styles/rowmenu.css@.drow,.recw{+18', 'web/src/styles/press.css@:where(.rec,.dock button,.wsr,+1'],
  },

  /* ───────── 색 ───────── */
  {
    id: 'color-base',
    group: 'base',
    sub: '색',
    title: '바탕과 글자',
    code: '--space · --panel · --ink',
    st: 'ok',
    rule: '웹 바탕은 --space, 카드 · 패널은 --panel, 글자 · 외곽선 · 그림자는 --ink다. 다크 테마 하나이고 카드 안쪽만 밝다.',
    tokens: [
      { name: '--space', use: '우주 배경, 웹 전체 바탕' },
      { name: '--panel', use: '카드 · 패널 바탕' },
      { name: '--ink', use: '외곽선, 본문 글자, 그림자, 배지 바탕' },
      { name: '--panel-2', use: '패널 안 2차 면, 고스트 버튼, 잠긴 버튼' },
      { name: '--white', use: '목록 항목, 입력창, 미리보기 바탕' },
      { name: '--mute', use: '보조 글자(부제 · 날짜 · 안내 · 잠긴 글자)' },
    ],
    stage: {
      surface: 'space',
      caption: '우주(--space) 위 확인 창 카드(--panel) · 글자(--ink, 설명 --mute) · 고스트 버튼(--panel-2). 문구는 trashLogic.js 그대로',
      html: a_inConfirm(a_confirmCard()),
    },
    rules: [
      { t: '다크 테마 하나만 쓴다. 카드 안쪽만 밝다.', src: 'DESIGN.md@- 다크 테마 하나만 쓴다. 카드 안쪽만 밝다. 밝은 ' },
      { t: '카드에는 color-scheme: light 를 준다(.card 에 이미 들어 있다).', why: '밝은 카드 안의 체크박스 · 라디오 · 선택 상자 · 날짜 칸이 어둡게 나오지 않도록.', src: ['DESIGN.md@- 다크 테마 하나만 쓴다. 카드 안쪽만 밝다. 밝은 ', 'web/src/styles/app.css@.card{color-scheme:light}'] },
    ],
    src: ['web/src/styles/tokens.css@--ink:#1a1430;      /* 외곽선, 본문+5', 'web/src/styles/app.css@html,body{', 'web/src/styles/app.css@.card{', 'DESIGN.md@```css+7'],
  },
  {
    id: 'color-yellow',
    group: 'base',
    sub: '색',
    title: '노랑',
    code: '--yellow',
    st: 'ok',
    rule: '노랑은 기본 버튼 · 펼친 버튼 · 별 · 찾은 낱말에만 쓴다. 올림(hover)에는 쓰지 않는다.',
    tokens: [{ name: '--yellow', use: '기본 버튼, 펼친 버튼(aria-expanded), 별, 찾은 낱말(<mark>)' }],
    stage: {
      surface: 'space',
      caption: '기본 버튼(index.html:239) · 별 찾기 버튼 닫힘 / 펼침(index.html:153, 펼치면 aria-expanded="true")',
      html: `<button type="button" class="btn yellow">별 띄우기</button>${a_searchBtn(false)}${a_searchBtn(true)}`,
    },
    rules: [
      { t: '기본 버튼 바탕은 --yellow, 글자는 --ink.', src: ['web/src/styles/app.css@.btn{font-family:var(--f-body)', 'DESIGN.md@- 글자는 `--ink` 또는 `--white`만 쓴다'] },
      { t: '펼친 버튼(aria-expanded="true")은 --yellow 바탕.', src: 'web/src/styles/app.css@.tbtn[aria-expanded="true"]{' },
      { t: '찾은 낱말(<mark>)은 --yellow 바탕.', src: 'web/src/styles/app.css@#wSearch mark{' },
      { t: '노랑은 올림에 쓰지 않는다. 고른 것(--sel) · 펼친 버튼 · 기본 버튼에만 쓴다.', src: 'DESIGN.md@- **노랑은 올림에 쓰지 않는다.** 노랑은 고른 것' },
    ],
    src: ['web/src/styles/tokens.css@--yellow:#ffd23f;   /* 기본 버튼, ', 'DESIGN.md@--yellow:  #ffd23f; /* 기본 버튼, '],
  },
  {
    id: 'color-pink',
    group: 'base',
    sub: '색',
    title: '핑크',
    code: '--pink',
    st: 'ok',
    rule: '핑크는 고른 별, 새 항목 강조, 되돌릴 수 없는 확정 버튼, 기간 좁힘 점에 쓴다.',
    tokens: [{ name: '--pink', use: '고른 별, 새 항목 강조, 지우기 확정, 기간 좁힘 점' }],
    stage: {
      surface: 'space',
      replay: true,
      caption: '새로 띄운 별 줄은 1.2초 핑크로 깜빡인다(.rec.new, app.css:88-89). 오른쪽은 되돌릴 수 없는 확정 버튼(index.html:322)',
      html: `${a_inPanel(a_starRow(a_star, { rec: ' new' }))}<button type="button" class="btn pink">지우기</button>`,
    },
    rules: [
      { t: '되돌릴 수 없는 확정(영구 삭제 · 휴지통 비우기 · 행성 지우기 · 버리기)은 .btn.pink, 글자는 --white.', src: ['DESIGN.md@| 핑크 | `.btn.pink` | `--pink` ', 'web/src/styles/app.css@.btn.pink{'] },
      { t: '새 목록 줄은 1.2초 동안 핑크 바탕 · 흰 글자로 깜빡인다.', src: 'web/src/styles/app.css@.rec.new{+1' },
      { t: '기간이 "전체"가 아니면 시계 버튼에 핑크 점을 찍는다.', src: 'web/src/styles/home.css@/* 시계: 기간이 "전체"가 아니면 오른쪽 위에 분홍+2' },
    ],
    src: ['web/src/styles/tokens.css@--pink:#ff5d8f;     /* 고른 별, 새', 'DESIGN.md@--pink:    #ff5d8f; /* 고른 별, 새'],
  },
  {
    id: 'color-violet',
    group: 'base',
    sub: '색',
    title: '보라와 작은 글자 보라',
    code: '--violet · --violet-text',
    st: 'ok',
    rule: '--violet 은 채움 · 테두리 · 큰 글자에, 12 ~ 13px 작은 라벨은 --violet-text 에 쓴다.',
    tokens: [
      { name: '--violet', use: '우주로 들어가기, 로고 글자, 채움 · 테두리 · 큰 글자' },
      { name: '--violet-text', use: '작은 글자 라벨(12 ~ 13px): .lbl, .eyebrow, 왼쪽 패널 라벨' },
    ],
    stage: {
      surface: 'panel',
      caption: '우주로 들어가기(index.html:37) · 로고 글자(index.html:110) · 칸 이름표 .lbl(index.html:225)',
      html: `<button type="button" class="btn violet">우주로 들어가기</button>${a_sideHead}<label class="lbl">메모</label>`,
    },
    rules: [
      { t: '작은 라벨은 --violet 이 아니라 --violet-text 로 쓴다.', why: '--violet은 --panel 위에서 3.5:1이라 작은 글자 AA(4.5:1)에 못 미친다.', src: ['DESIGN.md@--violet-text: #5a4ad1; /* 작은 ', 'web/src/styles/tokens.css@--violet-text:#5a4ad1; /* 작은 글'] },
      { t: '행성 패널 안의 라벨도 --violet-text 한 색이다(행성 색을 쓰지 않는다).', src: ['DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별', 'web/src/styles/app.css@#panel .lbl{'] },
      { t: '로고의 "Log" 글자는 --violet.', src: 'web/src/styles/app.css@.home-top .logo span{' },
    ],
    src: ['web/src/styles/tokens.css@--violet:#7a6cff;   /* 우주로 들어가+1', 'DESIGN.md@--violet:  #7a6cff; /* 우주로 들어가+1', 'web/src/styles/app.css@.lbl{font-family:var(--f-body)'],
  },
  {
    id: 'color-on',
    group: 'base',
    sub: '색',
    title: '색 바탕 위의 글자',
    code: '--ink · --white',
    st: 'ok',
    rule: '색 바탕 위 글자는 --ink 또는 --white 만 쓴다. 노랑에는 --ink, 보라 · 핑크에는 --white.',
    stage: {
      surface: 'panel',
      caption: '노랑 · 보라 · 핑크 버튼의 글자색(index.html:239 · 37 · 322)',
      html: '<button type="button" class="btn yellow">별 띄우기</button><button type="button" class="btn violet">우주로 들어가기</button><button type="button" class="btn pink">지우기</button>',
    },
    strips: [
      {
        name: '글자색',
        surface: 'panel',
        cols: [
          { k: '노랑', html: '<button type="button" class="btn yellow dsx-t">별 띄우기</button>' },
          { k: '보라', html: '<button type="button" class="btn violet dsx-t">우주로 들어가기</button>' },
          { k: '핑크', html: '<button type="button" class="btn pink dsx-t">지우기</button>' },
        ],
        rows: [
          { label: '바탕', sel: '.dsx-t', kind: 'bg' },
          { label: '글자', sel: '.dsx-t', kind: 'color' },
        ],
      },
    ],
    rules: [
      { t: '글자는 --ink 또는 --white 만 쓴다. 노랑 바탕에는 --ink, 보라 · 핑크 바탕에는 --white.', src: ['DESIGN.md@- 글자는 `--ink` 또는 `--white`만 쓴다', 'web/src/styles/app.css@.btn{font-family:var(--f-body)', 'web/src/styles/app.css@.btn.pink{+1'] },
      { t: '화면 하나에 포인트 색 버튼은 2가지까지만 둔다.', src: 'DESIGN.md@- 화면 하나에 포인트 색 버튼은 2가지까지만.' },
    ],
    src: ['DESIGN.md@- 글자는 `--ink` 또는 `--white`만 쓴다+1'],
  },
  {
    id: 'color-hover',
    group: 'base',
    sub: '색',
    title: '올림 색',
    code: '--hover · --hover-2',
    st: 'ok',
    rule: '올림(hover) 바탕은 연보라 한 색이다. 올린 줄 안의 작은 버튼은 한 단계 진한 --hover-2.',
    tokens: [
      { name: '--hover', use: '줄 · 메뉴 항목 · 목록 같은 버튼 · 흰색/패널 바탕 버튼의 올림(= --panel-2)' },
      { name: '--hover-2', use: '올린 줄 안의 작은 버튼(⋯ · 체크칸 · 알약), --panel-2 면 위의 버튼, 도구 줄 알약' },
    ],
    stage: { surface: 'panel', caption: '행성 줄(hud.js:309-313). 마우스를 줄에, 그다음 ⋯에 올려 보세요', html: a_dock(a_dockRow(a_AI)) },
    strips: [
      {
        name: '행성 줄',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '줄 기본', html: a_dock(a_dockRow(a_AI, { t: 'row' })) },
          { k: '줄 올림', html: a_dock(a_dockRow(a_AI, { W: ' st-hover', S: ' st-hover', t: 'row' })) },
          { k: '⋯ 올림', html: a_dock(a_dockRow(a_AI, { W: ' st-hover', S: ' st-hover', M: ' st-hover', t: 'more' })) },
        ],
        rows: [{ label: '바탕', sel: '.dsx-t', kind: 'bg' }],
      },
    ],
    rules: [
      { t: '새 규칙은 색 값을 직접 쓰지 않고 --hover · --hover-2 토큰을 쓴다.', src: 'DESIGN.md@- **올림 색은 하나: 연보라.** 새 규칙은 색 값' },
      { t: '--hover: 목록 줄, 메뉴 항목, 흰색 · 패널 바탕 버튼.', src: 'DESIGN.md@- `--hover`(= `--panel-2`): 목록' },
      { t: '--hover-2: 올린 줄 안의 작은 버튼, --panel-2 면 위의 버튼, 행성 목록 위 도구 줄의 알약.', why: '줄이 이미 --hover라 같은 색이면 버튼이 안 보인다.', src: 'DESIGN.md@- `--hover-2`(한 단계 진한 연보라): ① ' },
      { t: '고른 노랑 줄 위의 ⋯만 --sel 에 --ink 10%를 섞는다.', src: ['DESIGN.md@- 고른(노랑) 줄 위의 ⋯는 노랑을 한 단계 어둡게(', 'web/src/styles/rowmenu.css@/* 고른(노랑) 줄 위의 ⋯: 쉴 때 투명, 올림 ·+2'] },
    ],
    src: ['web/src/styles/tokens.css@/* 올림(hover) 바탕은 연보라 한 색. 노랑은 +4', 'DESIGN.md@- **올림 색은 하나: 연보라.** 새 규칙은 색 값+5', 'web/src/styles/rowmenu.css@/* ⋯는 쉴 때 투명(행성 줄 · 별 줄 · 홈 표 +2'],
  },
  {
    id: 'color-notice',
    group: 'base',
    sub: '색',
    title: '띠 배너 · 지우기 글자',
    code: '--notice · --danger-text',
    st: 'ok',
    rule: '띠 배너 바탕은 --notice, 지우기 글자 · 오류 글 · 필수 표시(*)는 --danger-text 다.',
    tokens: [
      { name: '--notice', use: '띠 배너(관제탑 막힘 안내 띠 포함)' },
      { name: '--danger-text', use: '지우기 글자 링크, 오류 글, 필수 표시(*)' },
    ],
    stage: {
      surface: 'panel',
      caption: '띠 배너(hud.js:333-335) · 별 상세의 "이 별 지우기"(detail.js:345)',
      html: `${a_banner()}<button type="button" class="linkdel" data-a="del">이 별 지우기</button>`,
    },
    rules: [
      { t: '띠 배너는 --notice 바탕(관제탑 대화의 막힘 안내 띠도 같다).', src: ['web/src/styles/app.css@.banner{', 'web/src/styles/chat.css@.ct-block{'] },
      { t: '지우기 글자 링크는 --danger-text, 밑줄.', src: 'web/src/styles/app.css@.linkdel{' },
      { t: '오류 글과 필수 표시(*)도 --danger-text.', src: ['web/src/styles/planet.css@#planetForm .err,#planetDel .err,#charForm .err{', 'web/src/styles/planet.css@#planetForm .req{'] },
    ],
    src: ['web/src/styles/tokens.css@--notice:#fff4c2;   /* 띠 배너 */+1', 'DESIGN.md@--notice:  #fff4c2; /* 띠 배너 */+1'],
  },
  {
    id: 'color-focus',
    group: 'base',
    sub: '색',
    title: '포커스 링 색',
    code: '--sky · --accent',
    st: 'ok',
    rule: '키보드 포커스 링은 --sky 다. 행성 패널 · 별 상세 안에서만 그 행성의 진한 색(--accent)을 쓴다.',
    tokens: [{ name: '--sky', use: '키보드 포커스 링' }],
    strips: [
      {
        name: '포커스',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '패널 밖 버튼', html: '<button type="button" class="btn yellow st-focus dsx-t">별 띄우기</button>' },
          { k: '행성 패널 안 별 줄', html: a_inPanel(a_starRow(a_star, { W: ' st-fw', S: ' st-focus', rec: ' dsx-t' })) },
        ],
        rows: [{ label: '포커스 링', sel: '.dsx-t', kind: 'ring' }],
      },
    ],
    rules: [
      { t: '포커스 링은 3px --sky, 2px 띄운다.', src: ['DESIGN.md@| 포커스 | 키보드로 왔을 때 | 3px `--sky', 'web/src/styles/app.css@.btn:focus-visible,.dock butto'] },
      { t: '행성 패널(W-02)과 별 상세의 루트에 --accent(그 행성의 진한 색)를 주고, 그 안의 포커스 링이 이 색을 쓴다.', src: ['DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별', 'web/src/styles/app.css@#panel{--accent:var(--violet)}+2', 'web/src/styles/home.css@#hDetail{+3'] },
      { t: '라벨에는 --accent 를 쓰지 않는다. 라벨은 앱 전체에서 --violet-text 한 색이다.', src: 'DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별' },
    ],
    src: ['web/src/styles/tokens.css@--sky:#5ec8ff;      /* 키보드 포커스'],
  },
  {
    id: 'color-extra',
    group: 'base',
    sub: '색',
    title: '토큰 밖의 색',
    st: 'mid',
    rule: 'DESIGN.md 는 토큰 밖 색을 네 가지로 정했다. 코드에는 그 밖에 직접 쓴 색이 더 있다.',
    table: {
      title: 'DESIGN.md 에 정해 둔 네 가지',
      head: ['색', '쓰는 곳', '근거'],
      src: 2,
      rows: [
        ['#d6d1f2', '목록 줄 사이 얇은 선, 메뉴 안 구분선, 스위치 사이 세로 줄', ['DESIGN.md@| `#d6d1f2` | 목록 줄 사이의 얇은 선, 메', 'web/src/styles/home.css@.srow{', 'web/src/styles/rowmenu.css@#rowMenu button.danger{']],
        ['#8a84ad', '값을 모를 때의 "미확인" 글자', ['DESIGN.md@| `#8a84ad` | 값을 모를 때의 "미확인" 글', 'web/src/styles/app.css@.na{color:#8a84ad}']],
        ['rgba(10,6,30,.6)', '창 뒤를 덮는 막', ['DESIGN.md@| `rgba(10, 6, 30, .6)` | 창 뒤를', 'web/src/styles/app.css@#confirm{']],
        ['rgba(20,12,50,.10)', '누르는 순간 덧씌우는 어두운 막', ['DESIGN.md@| `rgba(20, 12, 50, .10)` | 누르', 'web/src/styles/press.css@:where(.rec,.dock button,.wsr,#rowMenu button,.menu button,.me-menu button,button.src,.cvb,#planetDel .opt,.authdlg .leave):active:not(:disa']],
      ],
    },
    mid: {
      what: '코드에 직접 쓴 다른 색',
      doc: { cap: '토큰 밖 색은 네 가지', src: 'DESIGN.md@토큰에 없는 색 네 가지를 정해 둔다.+7', text: '#d6d1f2 · #8a84ad · rgba(10,6,30,.6) · rgba(20,12,50,.10) 네 가지만 적혀 있다.' },
      code: {
        cap: '그 밖에 쓰는 색',
        src: ['web/src/styles/app.css@.menu button{', 'web/src/styles/app.css@.menu button:disabled{', 'web/src/styles/rowmenu.css@#rowMenu button:disabled{', 'web/src/styles/home.css@.sfav{', 'web/src/styles/chat.css@:root{'],
        text: '점선 #b7b0e0(행성 패널 메뉴 · 빈 칸 · 조작 안내), 잠긴 메뉴 항목 글자 #9a94bd, 꺼진 ☆ #a9a3cc, 관제탑 버튼 바탕 --chat-face(#a99fff) · 빨간 점 --chat-red(#ff3b3b). 관제탑 색은 chat.css 맨 위에서 따로 정한다.',
      },
      note: '이 색들은 tokens.css · DESIGN.md 어디에도 없다.',
    },
    src: ['DESIGN.md@토큰에 없는 색 네 가지를 정해 둔다.+7', 'web/src/styles/app.css@.empty{'],
  },
  {
    id: 'color-planet',
    group: 'base',
    sub: '색',
    title: '행성 색 16가지',
    code: 'PLANET_COLORS',
    st: 'ok',
    rule: '행성 색은 면 색 · 진한 색 짝 16가지다. 면 색은 3D 행성 · 색 점에, 진한 색은 밝은 패널 위 글자 · 선 · 패널 안 포커스 링에 쓴다.',
    stage: {
      surface: 'panel',
      caption: '행성 줄의 색 점은 면 색이다(체험판 데이터의 행성, hud.js:311)',
      html: a_dock(PLANETS.slice(0, 6).map((p) => a_dockRow(p)).join(''), 280),
    },
    table: {
      title: '색 목록',
      head: ['번호', '이름', '면 색', '진한 색', '근거'],
      src: 4,
      rows: Object.entries(PLANET_COLORS).map(([k, c]) => [k, c.name, c.face, c.deep, `web/src/util.js:${154 + Number(k)}`]),
    },
    rules: [
      { t: '사용자가 행성 꾸미기 창에서 고른다. 새 행성은 만든 순서대로 1번부터 미리 골라져 있다.', src: 'DESIGN.md@**행성 색 16가지.** 사용자가 행성 꾸미기 창에서' },
      { t: '면 색은 3D 행성 · 색 점에, 진한 색은 밝은 패널 위의 글자 · 선에 쓴다.', src: ['DESIGN.md@- **면 색**은 3D 행성, 색 점에 쓴다. **진', 'web/src/util.js@/** 행성의 면 색(3D · 점 · 칩). 미분류는 +10'] },
      { t: '행성 패널 · 별 상세 안의 포커스 링은 진한 색(--accent)이다.', src: 'DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별' },
    ],
    src: ['DESIGN.md@**행성 색 16가지.** 사용자가 행성 꾸미기 창에서+11', 'web/src/util.js@/* ---------- 행성 모습 ----------+18'],
  },

  /* ───────── 글자 ───────── */
  {
    id: 'type-family',
    group: 'base',
    sub: '글자',
    title: '서체 세 가지',
    code: '--f-display · --f-body · --f-mono',
    st: 'ok',
    rule: '제목은 Black Han Sans(18px 이상만), 본문은 Pretendard, 글자 수 · 파일 크기 · 주소는 IBM Plex Mono 다.',
    tokens: [
      { name: '--f-display', use: '제목(18px 이상)' },
      { name: '--f-body', use: '본문, 버튼 · 라벨 · 배지 · 탭 같은 작은 글씨(800)' },
      { name: '--f-mono', use: '글자 수 · 파일 크기 · 주소' },
    ],
    stage: {
      surface: 'panel',
      caption: '왼쪽 패널 로고(display, index.html:110) · 별 줄(Pretendard, panel.js:136-139) · 버튼(Pretendard 800)',
      html: `${a_sideHead}${a_inPanel(a_starRow(a_star))}<button type="button" class="btn yellow">별 띄우기</button>`,
    },
    rules: [
      { t: 'Black Han Sans 는 18px 이상 제목에만 쓴다. 버튼 · 라벨 · 배지 · 탭 같은 작은 글씨는 Pretendard 800.', why: '획이 두꺼워 16px 이하에서는 받침이 메워져 뭉개진다.', src: ['DESIGN.md@- **Black Han Sans는 18px 이상 제목', 'web/src/styles/chat.css@글자는 본문 서체 굵게(제목 서체는 이 크기에서 "물"', 'web/src/styles/app.css@#panel .eyebrow{'] },
      { t: '서체는 npm 패키지로 번들에 넣고 CDN 에 의존하지 않는다.', why: '인터넷 없이도 열려야 한다.', src: ['DESIGN.md@- 인터넷 없이도 열려야 한다. 서체는 npm 패키지에', 'web/src/main.js@import +2'] },
      { t: '한글은 단어 단위로 줄을 바꾼다(word-break: keep-all, body 에 들어 있다).', src: ['DESIGN.md@- 한글은 단어 단위로 줄을 바꾼다(`word-brea', 'web/src/styles/app.css@body{word-break:keep-all}'] },
      { t: '버튼 · 탭 · 키 표시는 줄바꿈하지 않는다(white-space: nowrap).', src: ['DESIGN.md@- 한글은 단어 단위로 줄을 바꾼다(`word-brea', 'web/src/styles/app.css@.btn,kbd,.seg button,.tabs button{'] },
    ],
    src: ['web/src/styles/tokens.css@/* 3-2 타이포그래피. 이름은 npm 서체 패키지가+4', 'DESIGN.md:124-130', 'DESIGN.md@- 제목은 Black Han Sans, 본문은 Pret'],
  },
  {
    id: 'type-scale',
    group: 'base',
    sub: '글자',
    title: '글자 크기 단계',
    st: 'ok',
    rule: '제목은 display, 그 밖은 본문 서체다. 크기는 아래 표의 값만 쓴다.',
    strips: [
      {
        name: '앱에서 잰 값',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '행성 이름', html: `<div id="panel" class="card" style="width:330px"><header><div class="hd"><h2 class="dsx-t"><span class="pn">${esc(a_AI.name)}</span></h2></div></header></div>` },
          { k: '확인 창 제목', html: a_inConfirm(`<div class="card" style="width:330px"><h3 class="dsx-t">${esc(a_MANY.title)}</h3></div>`) },
          { k: '본문(별 줄)', html: a_inPanel(a_starRow(a_star, { rec: ' dsx-t' })) },
          { k: '날짜', html: a_inPanel(a_starRow(a_star, { d: ' dsx-t' })) },
          { k: '버튼', html: '<button type="button" class="btn yellow dsx-t">별 띄우기</button>' },
        ],
        rows: [{ label: '크기 / 굵기 서체', sel: '.dsx-t', kind: 'font' }],
      },
    ],
    table: {
      title: '단계',
      head: ['역할', '서체', '크기 / 굵기', '쓰는 곳', '근거'],
      src: 4,
      rows: [
        ['큰 제목', 'display', 'clamp(24px, 3.4vw, 34px)', '홈 인사말', ['DESIGN.md@| 큰 제목 | display | clamp(24px,', 'web/src/styles/app.css@.hero h2{']],
        ['화면 제목', 'display', '24px', '행성 패널의 행성 이름', ['DESIGN.md@| 화면 제목 | display | 24px | 행성 ', 'web/src/styles/app.css@#panel h2{']],
        ['별 제목', 'display', '19px(우주 패널) · 22px(홈 상세), 줄간격 1.25', '별 상세 머리', ['DESIGN.md@| 별 제목 | display | 19px(우주 패널)', 'web/src/styles/app.css@#panel h2.h2s{', 'web/src/styles/home.css@#hDetail h2.h2s{']],
        ['창 제목', 'display', '20px', '기록하기 · 행성 꾸미기 · 캐릭터 꾸미기 창', ['DESIGN.md@| 창 제목 | display | 20px | 기록하기', 'web/src/styles/planet.css@:is(#planetForm,#charForm) header h3{']],
        ['확인 창 제목', 'body', '17px, 줄간격 1.4', '확인 창', ['DESIGN.md@| 확인 창 제목 | body | 17px / 700,', 'web/src/styles/app.css@#confirm h3{']],
        ['목록 제목', 'body', '{{.sttl .n|font-size}} / {{.sttl .n|font-weight}}', '홈 별 목록의 제목', ['DESIGN.md@| 목록 제목 | body | ', 'web/src/styles/home.css@.sttl .n{']],
        ['본문', 'body', '14px / 600', '목록, 상세, 메뉴 항목', ['DESIGN.md@| 본문 | body | 14px / 600, 줄간격 ', 'web/src/styles/app.css@.rec{display:flex;gap:10px;ali']],
        ['보조', 'body', '{{#panel .sub|font-size}} / 500, --mute', '부제, 안내, 종류', ['DESIGN.md@| 보조 | body | ', 'web/src/styles/app.css@#panel .sub{']],
        ['안내 · 오류', 'body', '12 ~ 13px. 안내 600 --mute, 오류 700 --danger-text', '칸 아래 안내, 잠긴 까닭, 오류', ['DESIGN.md@| 안내 · 오류 | body | 12 ~ 13px. ', 'web/src/styles/planet.css@#planetForm .hint{', 'web/src/styles/planet.css@#planetForm .err,#planetDel .err,#charForm .err{']],
      ],
    },
    src: ['DESIGN.md@| 역할 | 서체 | 크기 / 굵기 | 쓰는 곳 |+16'],
  },
  {
    id: 'type-label',
    group: 'base',
    sub: '글자',
    title: '라벨',
    code: '.lbl · .eyebrow',
    st: 'mid',
    rule: '칸 이름표 · "첨부 1개" · "메모" 같은 라벨은 12px, 자간 0.06em, --violet-text 다.',
    tokens: [{ name: '--violet-text', use: '라벨 글자색' }],
    stage: { surface: 'panel', caption: '기록하기 창의 칸 이름표(index.html:222 · 225 · 230)', html: '<span class="lbl">제목</span><label class="lbl">메모</label><label class="lbl">행성</label>' },
    mid: {
      what: '라벨 서체',
      doc: { cap: 'DESIGN.md 3-2 표: display 서체', src: 'DESIGN.md@| 라벨 | display | 12px, 자간 0.06', html: '<label class="lbl" style="font-family:var(--f-display);font-weight:400">메모</label>' },
      code: { cap: 'Pretendard 800', src: ['web/src/styles/app.css@.lbl{font-family:var(--f-body)', 'web/src/styles/app.css@#panel .eyebrow{'], html: '<label class="lbl">메모</label>' },
      note: '같은 장 152줄은 "버튼 · 라벨 · 배지 · 탭 같은 작은 글씨는 Pretendard 800"이라고 적었다.',
    },
    src: ['DESIGN.md@| 라벨 | display | 12px, 자간 0.06', 'DESIGN.md@- **Black Han Sans는 18px 이상 제목'],
  },
  {
    id: 'type-logo',
    group: 'base',
    sub: '글자',
    title: '로고 글자',
    code: '.logo · #side h1',
    st: 'mid',
    rule: '로고는 display 서체이고 "Log" 는 --violet 이다. 자리마다 크기가 다르다.',
    stage: {
      surface: 'space',
      caption: '홈 위 줄 로고(index.html:20) · 우주 왼쪽 패널 제목(index.html:110)',
      html: `<header class="home-top"><div class="logo card">space<span>Log</span></div></header>${a_sideHead}`,
    },
    spec: [
      ['홈 위 줄 로고', '24px (좁은 화면 18px)', ['web/src/styles/app.css@.home-top .logo{', 'web/src/styles/home.css@.home-top .logo{']],
      ['우주 펼친 왼쪽 패널 제목', '26px', 'web/src/styles/app.css@#side h1{'],
      ['우주 접힌 로고 버튼', '20px (좁은 화면 16px)', ['web/src/styles/app.css@#sideOpen .logo{', 'web/src/styles/app.css@#sideOpen .logo{font-size:16px']],
    ],
    mid: {
      what: '로고 크기',
      doc: { cap: '로고 24px(좁은 화면 18px) 하나', src: 'DESIGN.md@| 로고 | display | 24px (좁은 화면 1', text: 'DESIGN.md 3-2 표는 로고를 24px(좁은 화면 18px) 하나로 적었다.' },
      code: { cap: '자리마다 24 · 26 · 20px, 좁은 화면 18 · 16px', src: ['web/src/styles/app.css@#side h1{', 'web/src/styles/app.css@#sideOpen .logo{font-size:16px'], text: '펼친 왼쪽 패널 제목 26px, 접힌 로고 버튼 20px이고, 좁은 화면 로고 버튼 16px은 "Black Han Sans는 18px 이상"(152줄)과도 어긋난다.' },
    },
    src: ['DESIGN.md@| 로고 | display | 24px (좁은 화면 1', 'DESIGN.md@- **Black Han Sans는 18px 이상 제목'],
  },
  {
    id: 'type-answer',
    group: 'base',
    sub: '글자',
    title: '관제탑 답의 글자 계층',
    code: '.fmt',
    st: 'ok',
    rule: '답은 소제목 · 목록 · 문단 세 단계로 보인다. 마크다운은 그리지 않는다.',
    shots: [{ file: 'chat-answer.png', cap: '관제탑 답(체험판)' }],
    spec: [
      ['소제목("1. 제목" 줄)', '{{.fmt .ah|font-size}} / {{.fmt .ah|font-weight}}, 줄간격 {{.fmt .ah|line-height}}, 위 14px · 아래 4px (크게 보기 17px, 위 18px)', ['DESIGN.md@| 관제탑 답 소제목 | body | ', 'web/src/styles/chat.css@.fmt .ah{', 'web/src/styles/chat.css@/* 크게 보기(본문 16px): 소제목 17px, 섹+5']],
      ['목록', '"- " 대신 5px --mute 점, 둘째 줄부터 점 뒤에 맞춰 들여 씀, 항목 사이 6px', ['web/src/styles/chat.css@.fmt ul{+2']],
      ['목록 라벨("1주차:")', '700', ['DESIGN.md@| 관제탑 답 목록 라벨 | body | 답 글자와 같', 'web/src/styles/chat.css@.fmt .lb{']],
      ['본문 · 간격', '500, 문단 · 목록 사이 8px', ['web/src/styles/chat.css@/* 관제탑 답의 계층(answerText.js · c+1', 'web/src/styles/chat.css@.fmt p{']],
    ],
    src: ['DESIGN.md@**답의 계층**(`chatLogic.js` `answ+11', 'web/src/styles/chat.css@/* 관제탑 답의 계층(answerText.js · c+10'],
  },
  {
    id: 'type-numbers',
    group: 'base',
    sub: '글자',
    title: '날짜와 숫자',
    code: 'tabular-nums',
    st: 'ok',
    rule: '한글이 섞이는 날짜는 Pretendard + tabular-nums 로 쓴다. 글자 수 · 파일 크기만 mono 다.',
    stage: { surface: 'panel', caption: '별 줄의 날짜(app.css:84)', html: a_inPanel(a_starRow(a_star)) },
    rules: [
      { t: '한글이 섞이는 날짜("오늘" · "어제" · "3일 전" · "2026-11-26 · 오늘")는 mono 로 쓰지 않는다.', why: 'IBM Plex Mono에는 한글이 없어 한글만 다른 서체로 그려지고, 고정폭 공백 때문에 "3일  전"처럼 사이가 벌어진다.', src: ['DESIGN.md@- **한글이 섞이는 날짜("오늘" · "어제" · "', 'web/src/styles/app.css@.rec .d{'] },
      { t: '글자 수 · 파일 크기는 mono.', src: ['DESIGN.md@| 날짜 · 숫자 | 날짜는 body + `tabula', 'web/src/styles/planet.css@#planetForm .cnt{', 'web/src/styles/app.css@/* 날짜 줄("2026-11-26 · 오늘")은 한글+1'] },
    ],
    dodont: {
      rule: '한글이 섞이는 날짜는 mono로 쓰지 않는다',
      src: 'DESIGN.md@- **한글이 섞이는 날짜("오늘" · "어제" · "',
      ok: { cap: 'Pretendard + tabular-nums', html: a_inPanel(a_starRow(STARS.filter((s) => s.p === 'ai' && s.title && !s.files && s.d >= 2)[0] ?? a_star)) },
      bad: { cap: '날짜를 mono로', html: a_inPanel(a_starRow(STARS.filter((s) => s.p === 'ai' && s.title && !s.files && s.d >= 2)[0] ?? a_star, { dStyle: 'font-family:var(--f-mono)' })) },
    },
    src: ['DESIGN.md@| 날짜 · 숫자 | 날짜는 body + `tabula', 'DESIGN.md@- **한글이 섞이는 날짜("오늘" · "어제" · "'],
  },

  /* ───────── 모양 · 선 · 그림자 ───────── */
  {
    id: 'shape-line',
    group: 'base',
    sub: '모양 · 선 · 그림자',
    title: '선 굵기 세 단계',
    code: '--line · --line-btn · --line-row',
    st: 'ok',
    rule: '창 · 카드 2px > 기본 버튼 2.5px > 목록 줄 1.5px 연보라. 보조 · 아이콘 버튼은 2px 잉크에 그림자가 없다.',
    tokens: [
      { name: '--line', use: '카드 · 창 테두리, 카드 안 잉크 구분선, 입력칸, 보조 · 아이콘 버튼' },
      { name: '--line-btn', use: '기본 버튼(노랑 · 분홍 · 보라)과 체크칸' },
      { name: '--line-row', use: '창 안의 목록 줄 · 줄 안의 작은 그림 칸' },
      { name: '--row-line', use: '목록 줄 테두리 색' },
      { name: '--thumb-line', use: '줄 안의 작은 그림 칸 테두리 색' },
      { name: '--ring', use: '포커스 링 굵기(3px 그대로)' },
    ],
    strips: [
      {
        name: '단계별로 잰 값',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '창 · 카드', html: a_inConfirm(a_confirmCard(' dsx-t')) },
          { k: '기본 버튼', html: '<button type="button" class="btn yellow dsx-t">별 띄우기</button>' },
          { k: '보조 버튼', html: '<button type="button" class="btn ghost sm dsx-t">원본 열기</button>' },
          { k: '목록 줄', html: a_inPanel(a_starRow(a_star, { rec: ' dsx-t' })) },
          { k: '그림 칸', html: a_inPanel(a_starRow(a_star, { th: ' dsx-t' })) },
        ],
        rows: [
          { label: '테두리', sel: '.dsx-t', kind: 'border' },
          { label: '그림자', sel: '.dsx-t', kind: 'shadow' },
        ],
      },
    ],
    rules: [
      { t: '모든 부품에 같은 굵은 테두리 + 그림자를 주지 않고 무게를 나눈다. 잉크 테두리 · 단색 그림자는 남긴다.', why: '모든 부품에 3px 잉크 테두리 + 그림자를 주면 눈이 아프다는 의견에 따라 무게를 나눴다.', src: 'DESIGN.md@**선 굵기 세 단계**(차분한 화면 1단계, 2026' },
      { t: '카드 안의 잉크 구분선(머리 아래 선 등)과 입력칸 · 검색 · 기간 바는 2px 잉크.', src: ['DESIGN.md@- 카드 안의 잉크 구분선(머리 아래 선, 탭 줄 위 ', 'web/src/styles/app.css@#panel header{'] },
      { t: '바꾸지 않는 것: 포커스 링(3px --sky), 체크칸(2.5px 잉크), 색 점 · 행성 아이콘 테두리, 위쪽 손잡이, 개수 배지, 3D 장면.', src: ['DESIGN.md@- 바꾸지 않는 것: 3D 장면, 개수 배지, 포커스 ', 'web/src/styles/tokens.css@--ring: 키보드 포커스 링 굵기(테두리가 얇아져도+1', 'web/src/styles/app.css@.cb{position:relative;width:20', 'web/src/styles/app.css@.dock button .dot{'] },
    ],
    table: {
      title: '단계',
      head: ['단계', '무엇', '테두리', '그림자', '근거'],
      src: 4,
      rows: [
        ['창 · 카드', '.card, 카드 모양 버튼', '--line 2px 잉크', '--drop-card 0 3px 0', ['DESIGN.md@| 창 · 카드 | `.card`(패널, 챗봇 창, 왼', 'web/src/styles/app.css@.card{']],
        ['기본 버튼', '.btn(노랑 · 분홍 · 보라), 챗봇 버튼', '--line-btn 2.5px 잉크', '--drop-btn 0 3px 0', ['DESIGN.md@| 기본 버튼 | `.btn`(노랑 · 분홍 · 보라)', 'web/src/styles/app.css@.btn{font-family:var(--f-body)']],
        ['보조 · 아이콘 버튼', '.btn.ghost, .btn.x, 알약 버튼', '--line 2px 잉크', '없음', ['DESIGN.md@| 보조 · 아이콘 버튼 | `.btn.ghost`, ', 'web/src/styles/app.css@.btn:is(.ghost,.x){']],
        ['목록 줄', '행성 줄, 별 줄, 추천 질문, 대화 줄, 첨부 줄 · 칩', '--line-row 1.5px --row-line', '없음', ['DESIGN.md@| 목록 줄 | 행성 줄, 별 줄, 추천 질문, 대화 ', 'web/src/styles/app.css@.rec{display:flex;gap:10px;ali']],
        ['줄 안의 작은 그림 칸', '.th, 이미지 축소본, 첨부 파일 아이콘', '--line-row 1.5px --thumb-line', '없음', ['DESIGN.md@| 줄 안의 작은 그림 칸 | 썸네일 `.th`, 이미', 'web/src/styles/app.css@.th{width:34px;height:34px;fle']],
      ],
    },
    src: ['web/src/styles/tokens.css@/* 선 굵기 세 단계(1단계 · 차분한 화면): 창 +8', 'DESIGN.md@**선 굵기 세 단계**(차분한 화면 1단계, 2026+10'],
  },
  {
    id: 'shape-radius',
    group: 'base',
    sub: '모양 · 선 · 그림자',
    title: '모서리',
    code: '--r-card · --r-btn · --r-item · --r-thumb · --r-pill',
    st: 'mid',
    rule: '카드 16 · 버튼 12 · 목록 항목 12 · 그림 칸 8 · 입력칸 10 · 알약 999px. 카드 안 버튼은 안쪽 모서리 공식을 따른다.',
    tokens: [
      { name: '--r-card', use: '카드' },
      { name: '--r-btn', use: '버튼' },
      { name: '--r-item', use: '목록 항목' },
      { name: '--r-thumb', use: '작은 그림 칸' },
      { name: '--r-pill', use: '알약' },
    ],
    strips: [
      {
        name: '앱에서 잰 값',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '카드', html: a_inConfirm(a_confirmCard(' dsx-t')) },
          { k: '버튼', html: '<button type="button" class="btn yellow dsx-t">별 띄우기</button>' },
          { k: '별 줄', html: a_inPanel(a_starRow(a_star, { rec: ' dsx-t' })) },
          { k: '행성 줄', html: a_dock(a_dockRow(a_AI, { t: 'row' })) },
          { k: '그림 칸', html: a_inPanel(a_starRow(a_star, { th: ' dsx-t' })) },
          { k: '기간 버튼', html: a_period().replace('class="on"', 'class="on dsx-t"') },
          { k: '띠 배너', html: a_banner().replace('class="banner"', 'class="banner dsx-t"') },
        ],
        rows: [{ label: '모서리', sel: '.dsx-t', kind: 'radius' }],
      },
    ],
    stage: { surface: 'space', caption: '우주 기간 바(index.html:154-155): 카드 16px 안에 5px 여백, 버튼 8px', html: a_period() },
    rules: [
      { t: '안쪽 모서리 = 바깥 모서리 − 테두리 − 안쪽 여백. 카드(16px) 안 5px 여백의 버튼은 8px.', why: '그래야 바깥과 안쪽 테두리가 같은 곡선으로 휜다.', src: ['DESIGN.md@- **안쪽 모서리 = 바깥 모서리 − 테두리 − 안쪽', 'web/src/styles/app.css@/* 기간 버튼: 모서리는 바깥 카드에 맞춘 8px(카+2', 'web/src/styles/home.css@/* 스위치 덩어리: 안쪽 여백 5px을 고르게. 스위+2'] },
      { t: '카드 안에 버튼을 줄지어 넣을 때 안쪽 여백은 사방 5px로 고르게 한다.', why: '위아래와 좌우가 다르면 안쪽 것이 떠 보인다.', src: 'DESIGN.md@- 카드 안에 버튼을 줄지어 넣을 때 안쪽 여백은 사방' },
      { t: '둥근 사각형 카드 안에 알약(999px) 버튼을 넣지 않는다.', src: 'DESIGN.md@- 둥근 사각형 카드 안에 알약(999px) 버튼을 넣' },
      { t: '입력창 · 선택 상자는 10px, 행성 줄은 14px.', src: ['DESIGN.md@- 입력창 · 선택 상자의 모서리는 10px, 테두리는', 'web/src/styles/app.css@.dock button{'] },
    ],
    dodont: {
      rule: '둥근 사각형 카드 안에 알약(999px) 버튼을 넣지 않는다',
      src: 'DESIGN.md@- 둥근 사각형 카드 안에 알약(999px) 버튼을 넣',
      surface: 'space',
      ok: { cap: '기간 버튼 8px', html: a_period() },
      bad: { cap: '기간 버튼을 알약으로', html: a_period('border-radius:999px') },
    },
    mid: {
      what: '모서리 값을 토큰으로 쓰는지',
      doc: { cap: '토큰 --r-card 16px · --r-btn 12px', src: ['web/src/styles/tokens.css@--r-card:16px; --r-btn:12px; -', 'DESIGN.md@--r-card: 16px; --r-btn: 12px;'], text: 'tokens.css 에 --r-card · --r-btn 토큰이 있다.' },
      code: { cap: '.card · .btn 은 16px · 12px 을 직접 쓴다', src: ['web/src/styles/app.css@.card{', 'web/src/styles/app.css@.btn{font-family:var(--f-body)'], text: '.card 의 border-radius:16px, .btn 의 border-radius:12px 이 토큰 대신 숫자로 적혀 있다. 값은 같다.' },
    },
    src: ['web/src/styles/tokens.css@--r-card:16px; --r-btn:12px; -', 'DESIGN.md@--r-card: 16px; --r-btn: 12px;', 'DESIGN.md@| 행성 줄 | 흰 바탕, 1.5px `--row-li'],
  },
  {
    id: 'shape-shadow',
    group: 'base',
    sub: '모양 · 선 · 그림자',
    title: '그림자',
    code: '--drop-card · --drop-btn',
    st: 'mid',
    rule: '그림자는 흐리지 않고 아래로 떨어지는 단색 잉크 0 3px 0 이다. 좁은 띠 안의 작은 기본 버튼만 0 2px 0.',
    tokens: [
      { name: '--drop-card', use: '카드 · 창 그림자' },
      { name: '--drop-btn', use: '기본 버튼 그림자' },
    ],
    strips: [
      {
        name: '앱에서 잰 값',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '카드', html: a_inConfirm(a_confirmCard(' dsx-t')) },
          { k: '기본 버튼', html: '<button type="button" class="btn yellow dsx-t">별 띄우기</button>' },
          { k: '띠 배너 안 버튼', html: a_banner(' dsx-t') },
          { k: '⋯ 메뉴', html: a_rowMenu().replace('class="card"', 'class="card dsx-t"') },
        ],
        rows: [{ label: '그림자', sel: '.dsx-t', kind: 'shadow' }],
      },
    ],
    rules: [
      { t: '그림자는 흐리지 않는다. 항상 아래로 떨어지는 단색 잉크 그림자.', src: ['DESIGN.md@- 그림자는 흐리지 않는다. 항상 아래로 떨어지는 단색', 'web/src/styles/tokens.css@--drop-card:0 3px 0 var(--ink)+1'] },
      { t: '좁은 띠 안의 작은 기본 버튼(띠 배너의 버튼, 관제탑 막힘 안내 띠의 버튼, 보내기 동그라미)은 0 2px 0.', why: '띠 높이 안에 들어가게 하려는 것이다.', src: ['DESIGN.md@- 예외: 좁은 띠 안에 들어가는 작은 기본 버튼(띠 ', 'web/src/styles/app.css@.banner .btn{', 'web/src/styles/chat.css@.ct-block .btn{', 'web/src/styles/chat.css@.ct-go{'] },
    ],
    mid: {
      what: '떠 있는 메뉴의 흐린 그림자',
      doc: { cap: '흐린 그림자를 하지 않는다', src: ['DESIGN.md@| 2D UI는 잉크 테두리 + 아래로 떨어지는 단색 ', 'DESIGN.md@- 그림자는 흐리지 않는다. 항상 아래로 떨어지는 단색', 'DESIGN.md@- 메뉴: 카드, 최소 너비 168px, 안쪽 여백 6'], html: a_rowMenu('box-shadow:var(--drop-card)') },
      code: { cap: '--drop-card + 0 14px 28px rgba(10,6,30,.35)', src: ['web/src/styles/rowmenu.css@#rowMenu{', 'web/src/styles/account.css@.me-menu{'], html: a_rowMenu() },
      note: '⋯ 메뉴와 사람 아이콘 메뉴가 흐린 그림자를 더한다. DESIGN.md 5-6(417줄)은 메뉴를 카드라고만 적었다.',
    },
    src: ['web/src/styles/tokens.css@--drop-card:0 3px 0 var(--ink)+1', 'DESIGN.md@- 그림자는 흐리지 않는다. 항상 아래로 떨어지는 단색', 'DESIGN.md@- 예외: 좁은 띠 안에 들어가는 작은 기본 버튼(띠 '],
  },

  /* ───────── 크기 · 간격 ───────── */
  {
    id: 'space-hit',
    group: 'base',
    sub: '크기 · 간격',
    title: '누르는 영역 44px',
    st: 'ok',
    rule: '누를 수 있는 것의 누르는 영역은 최소 44px 이다. 작게 보이는 것은 ::after 로 투명한 영역만 넓힌다.',
    strips: [
      {
        name: '보이는 크기',
        surface: 'panel',
        cols: [
          { k: '기간 버튼', html: a_period().replace('class="on"', 'class="on dsx-t"') },
          { k: '⋯ 버튼', html: a_dock(a_dockRow(a_AI, { W: ' st-hover', t: 'more' }), 240) },
          { k: '보조 버튼(작은)', html: '<button type="button" class="btn ghost sm dsx-t">원본 열기</button>' },
        ],
        rows: [{ label: '보이는 크기', sel: '.dsx-t', kind: 'size' }],
      },
    ],
    rules: [
      { t: '보이는 크기가 작은 것(34px 버튼, ☆, 스위치, 기간 버튼)은 보이는 크기를 두고 ::after 로 투명한 영역만 44px 로 넓힌다.', src: ['DESIGN.md@누를 수 있는 요소의 누르는 영역은 최소 44px이다.', 'web/src/styles/app.css@/* 누르는 영역 44px(DESIGN.md 4장): +3'] },
      { t: '목록 줄의 ⋯는 ::after 로 사방 5px 넓혀 44px.', src: ['web/src/styles/rowmenu.css@/* 오른쪽 6px = 줄 테두리 1.5px + 테두리+1'] },
    ],
    src: ['DESIGN.md@### 4-3. 누르는 영역+2', 'web/src/styles/app.css@.pickbtn::after{', 'web/src/styles/home.css@.gsw::after{'],
  },
  {
    id: 'space-gap',
    group: 'base',
    sub: '크기 · 간격',
    title: '간격과 가장자리',
    code: '--gap-1 ~ --gap-5 · --edge',
    st: 'ok',
    rule: '간격은 6 · 8 · 12 · 16 · 24px 다섯 값만 쓰고, 형제 사이는 gap 으로 준다. 화면 가장자리는 최소 14px.',
    tokens: [
      { name: '--gap-1', use: '6px' },
      { name: '--gap-2', use: '8px' },
      { name: '--gap-3', use: '12px' },
      { name: '--gap-4', use: '16px' },
      { name: '--gap-5', use: '24px' },
      { name: '--edge', use: '화면 가장자리에서 떨어지는 거리' },
    ],
    rules: [
      { t: '형제 요소 사이 간격은 gap 으로 준다.', src: ['DESIGN.md@- 형제 요소 사이 간격은 `gap`으로 준다.', 'web/src/styles/chat.css@/* 간격 세 단계: 묶음 사이 24px ≫ 문단 사이+2'] },
      { t: '모든 너비에서 화면 가장자리 여백은 최소 14px(--edge).', src: ['DESIGN.md@- 모든 너비에서 화면 가장자리 여백은 최소 14px(', 'web/src/styles/app.css@#period{'] },
      { t: '좁은 화면의 가운데 창만 가장자리 여백을 8 ~ 10px 로 줄인다.', src: ['DESIGN.md@| 가운데 창 | 화면 가장자리 여백을 8 ~ 10px', 'web/src/styles/planet.css@@media (max-width:420px){+2'] },
    ],
    src: ['web/src/styles/tokens.css@--gap-1:6px; --gap-2:8px; --ga+1', 'DESIGN.md@--gap-1: 6px; --gap-2: 8px; --+1'],
  },
  {
    id: 'space-height',
    group: 'base',
    sub: '크기 · 간격',
    title: '나란히 놓는 것의 높이',
    st: 'ok',
    rule: '한 줄에 나란히 놓는 부품은 높이를 맞춘다. 동그란 버튼은 옆 네모보다 조금 크게 그린다.',
    shots: [
      { file: 'home.png', cap: '홈 거르기 줄: 검색 · 스위치 묶음 · 기간 바 50px' },
      { file: 'universe.png', cap: '우주: 기간 바 43px 옆 찾기 원 48px, 아래 기록하기 · 관제탑 46px' },
    ],
    spec: [
      ['홈 거르기 줄(검색 상자 · 스위치 묶음 · 기간 바 · 좁은 화면의 행성 · 시계 버튼)', '50px', ['DESIGN.md@- 거르기 줄에 나란히 놓는 카드(검색, 스위치 묶음,', 'web/src/styles/home.css@/* ---------- 거르기 줄: 검색 · 스위치 +2', 'web/src/styles/home.css@/* 기간 바: 우주의 #period .pbar와 같은+2', 'web/src/styles/home.css@.fbtn{align-items:center;gap:v']],
      ['홈 기간 바 안의 버튼', '34px(바 50px 안에 여백 5px)', ['web/src/styles/home.css@#hPeriod .seg button{min-height', 'web/src/styles/home.css@#hSw{flex:none;display:flex;al']],
      ['우주 기록하기 · 관제탑 버튼', '46px', ['DESIGN.md@- **나란히 놓인 버튼은 높이를 맞춘다.** 홈 상단', 'web/src/styles/chat.css@:root{']],
      ['넓은 화면 찾기 원 · 옆 기간 바', '48px · 43px', ['DESIGN.md@- **동그란 버튼은 옆의 네모 버튼보다 조금 크게 그', 'web/src/styles/app.css@#period .pbar{', 'web/src/styles/app.css@/* 넓은 화면: 동그란 🔍를 기간 바와 같은 높이(+3']],
      ['좁은 화면 둥근 관제탑 버튼 · 옆 기록하기', '52px · 46px', ['DESIGN.md@- **동그란 버튼은 옆의 네모 버튼보다 조금 크게 그', 'web/src/styles/chat.css@/* 줄어든 동그라미는 기록하기(46px)보다 6px +2']],
      ['좁은 화면 위 줄 아이콘 버튼(⛶ · 찾기 · 🕐)', '44px(로고 버튼과 같다)', ['DESIGN.md@- **나란히 놓인 버튼은 높이를 맞춘다.** 홈 상단', 'web/src/styles/app.css@.tbtn,#wSearchBtn{']],
    ],
    rules: [
      { t: '나란히 놓인 버튼은 높이를 맞춘다.', src: 'DESIGN.md@- **나란히 놓인 버튼은 높이를 맞춘다.** 홈 상단' },
      { t: '동그란 버튼은 옆의 네모 버튼보다 조금 크게 그린다.', why: '같은 높이로 두면 원이 작아 보인다.', src: 'DESIGN.md@- **동그란 버튼은 옆의 네모 버튼보다 조금 크게 그' },
    ],
    src: ['DESIGN.md@- 거르기 줄에 나란히 놓는 카드(검색, 스위치 묶음,', 'DESIGN.md@- **나란히 놓인 버튼은 높이를 맞춘다.** 홈 상단+1', 'web/src/styles/chat.css@#wLog{'],
  },

  /* ───────── 쌓임 순서 ───────── */
  {
    id: 'layer-stack',
    group: 'base',
    sub: '쌓임 순서',
    title: '층 순서',
    code: 'z-index · --z-*',
    st: 'mid',
    rule: '아래에서 위로 3D 1 → 우주 위 UI 2 → … → 확인 창 45 → 토스트 50. 새 층은 이 표에 끼워 넣는다.',
    table: {
      title: '층(아래에서 위로)',
      head: ['층', 'z-index', '무엇', '근거'],
      src: 3,
      rows: [
        ['3D', '1', '우주 캔버스', ['DESIGN.md@| 3D | 1 | 우주 캔버스 |', 'web/src/styles/app.css@#stage{z-index:1}']],
        ['우주 위 UI', '2', '왼쪽 패널, 기간 바, 행성 패널, 기록하기', ['DESIGN.md@| 우주 위 UI | 2 | 왼쪽 패널, 기간 바, 행', 'web/src/styles/app.css@#left,#near,#panel{', 'web/src/styles/app.css@#period{', 'web/src/styles/app.css@#wLog{position:fixed;right:cal']],
        ['상태 카드', '3', '빈 상태 · 오류 카드', ['DESIGN.md@| 상태 카드 | 3 | 빈 상태 · 오류 카드 |', 'web/src/styles/app.css@#worldMsg{']],
        ['홈', '20', '홈 전체. 그 안에서 붙은 상단 줄 6, 서랍 뒤 막 8, 서랍 9', ['DESIGN.md@| 홈 | 20 | W-00 전체. 그 안에서 붙은 상', 'web/src/styles/app.css@#home{', 'web/src/styles/home.css@.home-top{', 'web/src/styles/home.css@body.hside-open #hSide{+2']],
        ['관제탑 버튼', '21', '홈 · 우주 오른쪽 아래', ['DESIGN.md@| 챗봇 버튼 | 21 | 홈 · 우주 모두에서 오른쪽', 'web/src/styles/chat.css@#chatBtn{']],
        ['전환 막', '30', '블랙홀 전환. 좁은 화면의 꽉 찬 행성 패널도 이 층', ['DESIGN.md@| 전환 막 | 30 | 블랙홀 전환. 좁은 화면에서 ', 'web/src/styles/app.css@#veil{', 'web/src/styles/app.css@#panel{inset:0;width:auto;heig']],
        ['떠 있는 메뉴', '40', '⋯ 메뉴', ['DESIGN.md@| 떠 있는 메뉴 | 40 | ⋯ 메뉴 |', 'web/src/styles/rowmenu.css@#rowMenu{']],
        ['화면을 덮는 것', '41', '잠든 별 화면, 관제탑 긴 답 크게 보기', ['DESIGN.md@| 화면을 덮는 것 | 41 | 잠든 별 블랙홀 화면,', 'web/src/styles/remind.css@#remind{', 'web/src/styles/chat.css@#chatRead{']],
        ['놓기 막', '42', '파일을 끌고 올 때', ['DESIGN.md@| 놓기 막 | 42 | 파일을 끌고 올 때 |', 'web/src/styles/save.css@#dropveil{']],
        ['기록하기 창', '43', '', ['DESIGN.md@| 기록하기 창 | 43 | |', 'web/src/styles/save.css@#save{']],
        ['꾸미기 · 지우기 · 로그인 창', '44', '행성 꾸미기, 행성 지우기, 캐릭터 꾸미기, 로그인, 계정', ['DESIGN.md@| 꾸미기 · 지우기 · 로그인 창 | 44 | 행성 ', 'web/src/styles/planet.css@#planetForm,#planetDel,#charForm{', 'web/src/styles/account.css@.authdlg{']],
        ['확인 창', '45', '다른 창 위에서도 뜬다', ['DESIGN.md@| 확인 창 | 45 | 다른 창 위에서도 뜬다 |', 'web/src/styles/app.css@#confirm{']],
        ['토스트', '50', '가장 위 층', ['DESIGN.md@| 토스트 | 50 | |', 'web/src/styles/app.css@#toast{z-index:50}']],
      ],
    },
    rules: [
      { t: '확인 창(45)은 다른 창 위에서도 뜬다. 토스트(50)는 가장 위 층이다.', src: ['DESIGN.md@| 확인 창 | 45 | 다른 창 위에서도 뜬다 |+1', 'web/src/styles/app.css@#confirm{', 'web/src/styles/app.css@#toast{z-index:50}'] },
      { t: '좁은 화면의 꽉 찬 행성 패널은 30, 그 위에 머리의 "행성 이름 ▾"로 연 왼쪽 서랍이 31이다. 토스트 · 확인 창 · 꾸미기 창은 그보다 위다.', src: ['DESIGN.md@| 전환 막 | 30 | 블랙홀 전환. 좁은 화면에서 ', 'web/src/styles/app.css@#panel{inset:0;width:auto;heig', 'web/src/styles/app.css@/* 머리의 "행성 이름 ▾"(panel.js)로 연 +1'] },
    ],
    mid: {
      what: '쌓임 값을 토큰으로 쓰는지',
      doc: { cap: 'tokens.css 에 --z-* 토큰이 있다', src: ['web/src/styles/tokens.css@--z-stage:1; --z-hud:2; --z-st+1', 'DESIGN.md@**쌓임 순서**(아래에서 위로)+16'], text: '--z-stage · --z-hud · --z-home · --z-veil · --z-confirm · --z-toast 등이 있고, DESIGN.md 표에는 관제탑 창 22가 없다.' },
      code: { cap: '일부만 토큰, 나머지는 숫자', src: ['web/src/styles/app.css@#stage{z-index:1}+5', 'web/src/styles/app.css@#veil{', 'web/src/styles/app.css@#confirm{', 'web/src/styles/save.css@#dropveil{', 'web/src/styles/save.css@#save{', 'web/src/styles/planet.css@#planetForm,#planetDel,#charForm{', 'web/src/styles/chat.css@#chatPanel{'], text: '놓기 막 · 기록하기 · 꾸미기 창만 --z-drop · --z-save · --z-planet-form 을 쓰고, 1 · 2 · 3 · 20 · 30 · 45 · 50은 숫자로 쓴다. 관제탑 버튼 21 · 창 22, ⋯ 메뉴 40, 화면을 덮는 것 41은 토큰이 없다.' },
    },
    src: ['DESIGN.md@**쌓임 순서**(아래에서 위로)+16', 'web/src/styles/tokens.css@/* 쌓임 순서 */+2'],
  },

  /* ───── 상태 · 반응(기초) ───── */
  {
    id: 'state-six',
    group: 'base',
    sub: '상태 · 반응',
    title: '여섯 가지 상태',
    st: 'ok',
    rule: '누를 수 있는 것은 기본 · 올림 · 누름 · 포커스 · 잠김 · 선택됨 여섯 상태를 가진다.',
    table: {
      title: '상태',
      head: ['상태', '언제', '모양', '근거'],
      src: 3,
      rows: [
        ['올림(hover)', '마우스를 올렸을 때', '기본 버튼 1px 위로 · 고스트/아이콘 바탕 살짝 어둡게 · 줄/메뉴/목록 버튼 --hover', 'DESIGN.md@| 올림(hover) | 마우스를 올렸을 때 | 기본 '],
        ['누름(active)', '누르고 있는 동안', '꺼짐 · 어두워짐 · 어두워짐+줄어듦 중 하나', 'DESIGN.md@| 누름(active) | 누르고 있는 동안 | 4-2'],
        ['포커스', '키보드로 왔을 때', '3px --sky 외곽선, 2px 띄움', 'DESIGN.md@| 포커스 | 키보드로 왔을 때 | 3px `--sky'],
        ['잠김(disabled)', '지금은 누를 수 없을 때', '--panel-2 바탕 · --mute 글자 · 그림자 없음 · not-allowed', 'DESIGN.md@| 잠김(disabled) | 지금은 누를 수 없을 때'],
        ['선택됨', '고른 것', '줄은 --sel + 잉크 테두리, 칩은 --sel + 안쪽 1.5px, 기간 버튼 · 탭은 --ink 바탕 --yellow 글자', 'DESIGN.md@| 선택됨 | 고른 것 | 지금 행성 줄은 `--sel'],
      ],
    },
    strips: [
      { name: '기본 버튼', surface: 'panel', target: '.btn', rows: 'btn', states: ['기본', '올림', '누름', '포커스', '잠김'], html: '<button type="button" class="btn yellow{S}"{D}>만들기</button>' },
      {
        name: '행성 줄',
        surface: 'panel',
        states: ['기본', '올림', '누름', '포커스'],
        html: b_dock(b_dockRow(b_P('book'), { W: '{W}', S: '{S}' }), 240),
        rows: [
          { label: '바탕', sel: '.drow > button', kind: 'bg' },
          { label: '누름 막', sel: '.drow > button', kind: 'shadow' },
          { label: '포커스 링', sel: '.drow > button', kind: 'ring' },
          { label: '⋯ 버튼', sel: '.more', kind: 'shown' },
        ],
      },
      {
        name: '도구 줄 알약',
        surface: 'panel',
        states: ['기본', '올림', '누름', '포커스'],
        html: `<div class="ptools"><button type="button" class="pt-new{S}" data-act="newPlanet">${ico('plus', 16)}새 행성</button></div>`,
        rows: [
          { label: '바탕', sel: '.pt-new', kind: 'bg' },
          { label: '누름 막', sel: '.pt-new', kind: 'shadow' },
          { label: '움직임', sel: '.pt-new', kind: 'move' },
          { label: '포커스 링', sel: '.pt-new', kind: 'ring' },
        ],
      },
    ],
    rules: [
      { t: '올림은 마우스가 있는 기기에서만 건다. 모든 :hover 규칙은 @media (hover: hover) 안에 쓴다.', why: '폰은 탭한 뒤에도 올림 상태가 남아서, 버튼이 떠 있거나 색이 바뀐 채로 보인다.', src: 'DESIGN.md@- **올림은 마우스가 있는 기기에서만 건다.** 모든 `:hover` 규칙은 `@media (hover: hover) {' },
      { t: '올림 색은 연보라 하나(--hover, 한 단계 진한 --hover-2). 새 규칙은 색 값을 직접 쓰지 않고 토큰을 쓴다.', src: 'DESIGN.md@- **올림 색은 하나: 연보라.** 새 규칙은 색 값+2' },
      { t: '노랑은 올림에 쓰지 않는다.', src: 'DESIGN.md@- **노랑은 올림에 쓰지 않는다.** 노랑은 고른 것' },
      { t: '올림 색을 바꾸지 않는 것: 기본 · 관제탑 · 보내기 버튼(1px 위로), 보조 · 아이콘 .btn(살짝 어두워짐), 위쪽 손잡이, 글자 링크(밑줄).', src: 'DESIGN.md@- 올림 색을 바꾸지 않는 것: 기본 버튼 · 관제탑 ' },
    ],
    src: ['DESIGN.md@### 4-1. 상태: 모든 누를 수 있는 것은 여섯 +18', 'web/src/styles/app.css@@media (hover:hover){', 'web/src/styles/app.css@@media (hover:hover){.btn:is(.', 'web/src/styles/app.css@@media (hover:hover){:is(.dock', 'web/src/styles/app.css@@media (hover:hover){.ptools b'],
  },
  {
    id: 'state-press',
    group: 'base',
    sub: '상태 · 반응',
    title: '누르는 순간',
    code: 'press.css',
    st: 'mid',
    rule: '누를 수 있는 것은 모두 누르는 순간 셋 중 하나로 반응한다: 꺼짐 · 어두워짐 · 어두워짐 + 줄어듦.',
    table: {
      title: '세 가지',
      head: ['종류', '무엇에', '누르는 동안', '근거'],
      src: 3,
      rows: [
        ['① 꺼짐', '그림자가 있는 버튼(기본 .btn, 결정 짝의 취소, 관제탑 버튼, 카드 모양 버튼)', '2px 아래로, 그림자 0 1px 0. 고스트 · 아이콘 .btn은 1px 아래로 + ②의 막', 'DESIGN.md@| ① 꺼짐 | 그림자가 있는 버튼: 기본 `.btn`'],
        ['② 어두워짐', '목록 줄(행성 줄 포함), 메뉴 항목, 출처 카드', '바탕 위에 inset 0 0 0 100vmax rgba(20,12,50,.10)', 'DESIGN.md@| ② 어두워짐 | 목록 줄(행성 줄 포함), 메뉴 항'],
        ['③ 어두워짐 + 줄어듦', '작은 아이콘 · 알약 · 스위치: ☆ · ⋯ · ✕ · 기간 버튼 · 스위치 · 색 원 · 장식 칩', '②에 더해 0.94배', 'DESIGN.md@| ③ 어두워짐 + 줄어듦 | 작은 아이콘 · 알약 ·'],
      ],
    },
    strips: [
      { name: '① 꺼짐', surface: 'panel', target: '.btn', states: ['기본', '누름'], html: '<button type="button" class="btn yellow{S}">만들기</button>', rows: [{ label: '움직임', kind: 'move' }, { label: '그림자', kind: 'shadow' }] },
      { name: '② 어두워짐', surface: 'panel', target: '.drow > button', states: ['기본', '누름'], html: b_dock(b_dockRow(b_P('book'), { S: '{S}' }), 240), rows: [{ label: '누름 막', kind: 'shadow' }, { label: '움직임', kind: 'move' }] },
      { name: '③ 어두워짐 + 줄어듦', surface: 'panel', target: '.seg button[data-p="week"]', states: ['기본', '누름'], html: b_seg('all', { week: '{S}' }), rows: [{ label: '누름 막', kind: 'shadow' }, { label: '움직임', kind: 'move' }] },
    ],
    rules: [
      { t: '새로 만든 부품은 press.css 의 목록에 더한다.', src: 'DESIGN.md@폰에는 올림이 없어서, 누르는 순간 반응이 없으면 "눌' },
      { t: '"어두워짐"은 색 바꾸기가 아니라 막 덧씌우기다.', why: '바탕이 흰색 · 노랑 · 연보라 어느 것이든 같은 만큼 어두워져서, 부품마다 누름 색을 따로 정하지 않아도 된다.', src: 'DESIGN.md@- "어두워짐"을 색 바꾸기가 아니라 막 덧씌우기로 하' },
      { t: '브라우저의 기본 탭 하이라이트는 끈다.', src: ['DESIGN.md@- 브라우저의 기본 탭 하이라이트(회색 네모)는 끈다(', 'web/src/styles/press.css@/* 브라우저 기본 탭 하이라이트(회색 네모)는 끈다:+1'] },
      { t: 'main.js 의 빈 touchstart 리스너는 지우지 않는다.', why: 'iOS Safari는 터치 리스너가 하나도 없으면 :active를 보여 주지 않는다.', src: 'DESIGN.md@- iOS Safari는 터치 리스너가 하나도 없으면 ' },
      { t: '모션 줄이기 설정이면 꺼짐 · 줄어듦은 빼고 색만 바뀐다.', src: ['DESIGN.md@- 모션 줄이기 설정이면 꺼짐 · 줄어듦은 빼고 색만 ', 'web/src/styles/press.css@/* 움직임 줄이기: 꺼짐 · 줄어듦은 빼고 색만 바뀐+5'] },
    ],
    mid: {
      what: '누르는 반응의 시간',
      doc: { cap: '누르는 즉시(0초), 손을 떼면 0.15초 ease-out', src: ['DESIGN.md@- 누르는 즉시 나타나고(전환 0초), 손을 떼면 0.', 'DESIGN.md@| 누르는 반응 | 누르는 즉시(0초), 떼면 0.15'], text: 'press.css 목록의 부품은 이대로다(press.css:17-18 · 21-22 · 25-26).' },
      code: { cap: '.btn · 관제탑 버튼은 누를 때와 뗄 때 모두 0.08초', src: ['web/src/styles/app.css@.btn{font-family:var(--f-body)', 'web/src/styles/chat.css@#chatBtn{'], text: 'transition:transform .08s,box-shadow .08s,background-color .08s' },
      note: '.btn · #chatBtn 은 app.css:9 · chat.css:11 의 0.08초 전환을 쓴다.',
    },
    src: ['DESIGN.md@### 4-2. 누르는 순간의 반응+14', 'web/src/styles/press.css@/* 누르는 순간의 반응. 폰(호버가 없음)에서도 "눌+34', 'web/src/styles/app.css@.btn:active{', 'web/src/styles/app.css@.btn:is(.ghost,.x):active:not(:disabled){'],
  },
  {
    id: 'state-disabled',
    group: 'base',
    sub: '상태 · 반응',
    title: '잠김과 처리 중',
    st: 'ok',
    rule: '잠긴 버튼은 회색이고, 가까이에 왜 잠겼는지를 한 줄로 알린다.',
    stage: {
      surface: 'space',
      caption: '행성 꾸미기 창에서 이름이 비어 만들기가 잠긴 모습. 안내 글은 planetLogic.js planetNameHint 그대로',
      html: b_form(b_field('pfName', '이름', true, '예: 운동 기록', '', { hint: planetNameHint(''), cnt: b_counter('') }), { yesDis: true }),
    },
    strips: [
      {
        name: '기본 버튼',
        surface: 'panel',
        target: '.btn',
        cols: [
          { k: '누를 수 있음', html: '<button type="button" class="btn yellow">만들기</button>' },
          { k: '잠김', html: '<button type="button" class="btn yellow" disabled>만들기</button>' },
          { k: '처리 중(aria-busy)', html: '<button type="button" class="btn yellow" disabled aria-busy="true">저장 중…</button>' },
        ],
        rows: [
          { label: '바탕', kind: 'bg' },
          { label: '글자', kind: 'color' },
          { label: '그림자', kind: 'shadow' },
        ],
      },
    ],
    rules: [
      { t: '잠긴 버튼은 회색이다. 노란 채로 두지 않는다.', why: '누를 수 있어 보이는데 눌러도 반응이 없으면 고장으로 보인다.', src: 'DESIGN.md@- 잠긴 버튼은 **회색**이다. 노란 채로 두지 않는' },
      { t: '처리 중(저장 중 · 띄우는 중)은 aria-busy="true", 글자를 "저장 중…"처럼 바꾸고 색은 그대로 둔다.', src: ['DESIGN.md@- 처리 중(저장 중 · 띄우는 중)은 다르다. 버튼에', 'web/src/styles/app.css@.btn.yellow{+2', 'web/src/ui/planetForm.js@yes.disabled = current.busy ||+2'] },
      { t: '잠긴 까닭은 12 ~ 13px · 600 · --mute 한 줄. 풀리면 사라진다.', src: 'DESIGN.md@- 잠긴 버튼 가까이에 **왜 잠겼는지, 무엇을 하면 ' },
      { t: '칸 하나가 비어서 잠기면 그 칸 바로 아래 왼쪽, 여러 가지 중 하나가 필요하면 버튼 바로 위 오른쪽. 까닭은 한 번에 하나만.', src: 'DESIGN.md@- 칸 하나가 비어서 잠긴 경우: 그 칸 바로 아래 왼+2' },
      { t: '이 안내는 오류가 아니다. 빨간색을 쓰지 않는다. 빨간 글은 사용자가 넘긴 것과 실패에만.', why: '창을 열자마자 보이기 때문이다.', src: 'DESIGN.md@- 이 안내는 오류가 아니다. 창을 열자마자 보이므로 ' },
    ],
    dodont: {
      rule: '잠긴 버튼을 노란 채로 두지 않는다',
      src: 'DESIGN.md@- 잠긴 버튼은 **회색**이다. 노란 채로 두지 않는',
      ok: { cap: '잠기면 회색(--panel-2 · --mute)', html: '<button type="button" class="btn yellow" disabled>만들기</button>' },
      bad: { cap: '잠겼는데 노랑 그대로', html: '<button type="button" class="btn yellow" disabled style="background:var(--yellow);color:var(--ink);box-shadow:var(--drop-btn)">만들기</button>' },
    },
    src: ['DESIGN.md@| 잠김(disabled) | 지금은 누를 수 없을 때', 'DESIGN.md@### 4-4. 잠긴 버튼에는 까닭을 붙인다+8', 'web/src/styles/app.css@.btn:disabled{', 'web/src/styles/app.css@/* 누를 수 없을 때는 노랑이 아니라 회색(.btn:+1', 'web/src/ui/planetLogic.js:87-92', 'web/src/styles/planet.css@#planetForm .under{+1'],
  },
  {
    id: 'state-required',
    group: 'base',
    sub: '상태 · 반응',
    title: '필수 칸과 글자 수',
    st: 'ok',
    rule: '꼭 채워야 하는 칸은 이름표 뒤에 분홍 별표를 붙이고, 한도가 있는 칸은 아래 오른쪽에 "n/20"을 보인다.',
    stage: {
      surface: 'space',
      caption: `위: 비어 있음 · 아래: 20자를 넘게 적었을 때(체험판 별 제목 '${b_LONG}'을 넣은 예). 오류 글은 planetLogic.js planetFieldError 그대로`,
      html: b_form(
        b_field('pfName', '이름', true, '예: 운동 기록', b_LONG, { hint: planetNameHint(b_LONG), cnt: b_counter(b_LONG), over: true }) +
          b_field('pfDesc', '한 줄 설명', false, '비워 둬도 돼요', '', { cnt: b_counter('') }) +
          `<p class="err" id="pfErr" role="alert">${esc(planetFieldError({ name: b_LONG }))}</p>`,
        { yesDis: true },
      ),
    },
    spec: [
      ['별표', '*, --danger-text, 왼쪽 3px', ['DESIGN.md@- 꼭 채워야 하는 칸은 이름표 뒤에 분홍 별표(`*`', 'web/src/styles/planet.css@#planetForm .req{']],
      ['글자 수', 'mono {{#planetForm .cnt|font-size}} / {{#planetForm .cnt|font-weight}}, --mute, 칸 아래 오른쪽', ['DESIGN.md@- 글자 수 한도가 있는 칸은 칸 아래 오른쪽에 "n/', 'web/src/styles/planet.css@#planetForm .cnt{']],
      ['넘었을 때', '숫자 --danger-text 700 · 칸 테두리 --danger-text · 아래 빨간 글', ['web/src/styles/planet.css@#planetForm .cnt.over{+1', 'web/src/styles/planet.css@#planetForm .err,#planetDel .err,#charForm .err{']],
    ],
    rules: [
      { t: '별표에는 aria-hidden="true", 입력칸에는 aria-required="true"를 준다.', src: ['DESIGN.md@- 꼭 채워야 하는 칸은 이름표 뒤에 분홍 별표(`*`', 'web/index.html@<label class="fld"><span class="lbl">이름<span '] },
      { t: '선택 칸에는 "선택"을 붙이지 않는다. 칸 안의 안내 글로 알린다(예: "비워 둬도 돼요").', src: ['DESIGN.md@- 선택 칸에는 "선택"을 붙이지 않는다. 칸 안의 안', 'web/index.html@<label class="fld"><span class="lbl">한 줄 설명</'] },
    ],
    src: ['DESIGN.md@### 4-5. 필수 칸+4', 'web/src/styles/planet.css@/* 필수 칸 표시: 이름표 뒤의 분홍 별표 */+8', 'web/src/ui/planetForm.js:105-125', 'web/src/ui/planetForm.js@// 칸마다 "n/20". 20자를 넘으면 붉게 하고 +11'],
  },
  {
    id: 'state-focus',
    group: 'base',
    sub: '상태 · 반응',
    title: '키보드 포커스',
    st: 'ok',
    rule: '키보드로 온 것은 3px --sky 외곽선을 2px 띄워 그린다. 포커스 링을 지우지 않는다.',
    strips: [
      {
        name: '부품별 포커스',
        surface: 'panel',
        cols: [
          { k: '기본 버튼', html: '<button type="button" class="btn yellow st-focus">만들기</button>' },
          { k: '기간 버튼', html: b_seg('all', { today: ' st-focus' }) },
          { k: '스위치', html: `<div class="card" id="hSw">${b_gsw(false, ' st-focus')}</div>` },
          { k: '검색 상자', html: b_search('', ' st-fw') },
        ],
        rows: [{ label: '포커스 링', sel: '.st-focus, .st-fw', kind: 'ring' }],
      },
    ],
    rules: [
      { t: '모든 일은 키보드만으로 할 수 있어야 한다. 포커스 링을 지우지 않는다.', src: 'DESIGN.md@- 모든 일은 키보드만으로 할 수 있어야 한다. 포커스' },
      { t: '창이 열리면 초점이 창 안으로 들어가고 Tab은 창 안에서 돈다. 닫으면 연 버튼으로 돌아간다.', src: 'DESIGN.md@- 창이 열리면 초점이 창 안으로 들어가고, Tab은 ' },
      { t: '다시 그린 뒤에도 초점은 같은 것에 남긴다.', src: 'DESIGN.md@- 다시 그린 뒤에도 초점은 같은 것에 남긴다(☆를 누' },
      { t: '라디오 묶음(색 원 · 장식 칩)은 Tab 한 자리이고 안은 방향키로 옮긴다.', src: 'DESIGN.md@- 라디오 묶음(색 원, 장식 칩)은 묶음 전체가 Ta' },
      { t: '행성 패널 · 별 상세 안에서만 링 색이 그 행성의 진한 색(--accent)이다.', src: 'DESIGN.md@- **패널 포인트 색**: 행성 패널(W-02)과 별' },
      { t: '글을 쓰는 칸 · 창에 초점이 있으면 화면의 단축키는 받지 않는다.', src: 'DESIGN.md@- 글을 쓰는 칸 · 창에 초점이 있으면 화면의 단축키' },
    ],
    src: ['DESIGN.md@| 포커스 | 키보드로 왔을 때 | 3px `--sky', 'DESIGN.md@### 4-9. 키보드+8', 'web/src/styles/app.css@.btn:focus-visible,.dock butto', 'web/src/styles/tokens.css@--ring: 키보드 포커스 링 굵기(테두리가 얇아져도+1', 'web/src/styles/home.css@#hSearch:focus-within{'],
  },
  {
    id: 'state-esc',
    group: 'base',
    sub: '상태 · 반응',
    title: 'Esc 순서',
    code: 'escape.js',
    st: 'ok',
    rule: 'Esc는 맨 위에 있는 것 하나만 닫는다. 순서는 escape.js 에 있다.',
    table: {
      title: '닫는 순서(위가 먼저)',
      head: ['순서', '닫는 것', '근거'],
      src: 2,
      rows: [
        ['1', '확인 창', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['2', '잠든 별 블랙홀 화면("모두 알림 끄기" 확인 줄이 떠 있으면 그것부터)', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['3', '휴지통 창(고르는 중이면 고르기부터)', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['4', '꾸미기 · 지우기 창', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['5', '기록하기 창', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['6', '전환 건너뛰기', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['7', '챗봇 긴 답 크게 보기', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['8', '⋯ 메뉴', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['9', '별 찾기', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['10', '사람 아이콘 메뉴', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['11', '서랍', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['12', '펼친 기간 바', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['13', '손잡이로 내린 위쪽 막대', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['14', '이미지 크게 보기', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['15', '상세에서 목록(홈은 홈 상세 → 홈 고르기 끝내기)', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['16', '챗봇 창', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
        ['17', '패널(⋯ 메뉴 → 고르기 모드 → 패널 닫기 순)', 'DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** '],
      ],
    },
    rules: [
      { t: '이름 바꾸기 칸의 Esc는 고치기만 그만둔다. 상세 · 패널은 닫지 않는다.', src: 'DESIGN.md@- 이름 바꾸기 칸(5-10)에 초점이 있을 때의 Es' },
      { t: '새로 닫히는 것을 만들면 escape.js 에 우선순위로 등록한다.', src: 'web/src/ui/escape.js@// Esc 한 곳에서 받기. 우선순위가 높은 것부터 +19' },
    ],
    src: ['DESIGN.md@- **Esc는 맨 위에 있는 것 하나만 닫는다.** +1', 'web/src/ui/escape.js@// Esc 한 곳에서 받기. 우선순위가 높은 것부터 +19'],
  },

  /* ───── 부품 ───── */
  {
    id: 'comp-card',
    group: 'comp',
    sub: '바탕',
    title: '카드',
    code: '.card',
    st: 'ok',
    rule: '창 · 패널 · 거르기 줄의 상자 · 목록의 바깥 상자는 모두 카드다.',
    stage: {
      surface: 'space',
      caption: '홈 거르기 줄의 카드 둘(스위치 묶음 · 기간 바). index.html:76-86',
      html: `<div class="card" id="hSw">${b_gsw(false)}${b_favSw(false)}</div>${b_seg('all')}`,
    },
    strips: [
      {
        name: '카드',
        surface: 'space',
        cols: [{ k: '카드', html: `<div class="card" id="hSw">${b_gsw(false)}</div>` }],
        rows: [
          { label: '바탕', sel: '.card', kind: 'bg' },
          { label: '테두리', sel: '.card', kind: 'border' },
          { label: '모서리', sel: '.card', kind: 'radius' },
          { label: '그림자', sel: '.card', kind: 'shadow' },
        ],
      },
    ],
    rules: [
      { t: '카드 안의 체크박스 · 날짜 칸이 어둡게 나오지 않게 color-scheme: light 를 준다.', src: ['DESIGN.md@- 다크 테마 하나만 쓴다. 카드 안쪽만 밝다. 밝은 ', 'web/src/styles/app.css@.card{color-scheme:light}'] },
      { t: '카드(16px) 안에 5px 여백으로 넣는 버튼의 모서리는 8px. 안쪽 여백은 사방 5px로 고르게 한다.', src: ['DESIGN.md@- **안쪽 모서리 = 바깥 모서리 − 테두리 − 안쪽+1', 'web/src/styles/home.css@#hSw{flex:none;display:flex;al', 'web/src/styles/app.css@.seg button{'] },
      { t: '둥근 사각형 카드 안에 알약(999px) 버튼을 넣지 않는다.', src: 'DESIGN.md@- 둥근 사각형 카드 안에 알약(999px) 버튼을 넣' },
    ],
    dodont: {
      rule: '둥근 사각형 카드 안에 알약 버튼을 넣지 않는다',
      src: 'DESIGN.md@- 둥근 사각형 카드 안에 알약(999px) 버튼을 넣',
      surface: 'space',
      ok: { cap: '카드 안 기간 버튼은 8px 모서리', html: b_seg('today') },
      bad: { cap: '카드 안 버튼을 알약으로', html: b_seg('today').replaceAll('<button type="button" class="', '<button type="button" style="border-radius:999px" class="') },
    },
    src: ['DESIGN.md@### 5-1. 카드+2', 'web/src/styles/app.css@.card{'],
  },
  {
    id: 'comp-dialogs',
    group: 'comp',
    sub: '창',
    title: '창 크기',
    st: 'mid',
    rule: '창은 모두 카드이고 뒤에 rgba(10,6,30,.6) 막을 깐다. 종류마다 최대 너비가 정해져 있다.',
    shots: [
      { file: 'planet-form.png', cap: '꾸미기 창(행성 꾸미기)' },
      { file: 'save.png', cap: '기록하기 창' },
    ],
    table: {
      title: '종류',
      head: ['종류', '최대 너비', '구성', '쓰는 곳', '근거'],
      src: 4,
      rows: [
        ['확인 창', '400px', '제목(17px) · 설명 · (선택 상자나 입력칸) · 취소 + 확정', '휴지통으로 · 영구 삭제 · 비우기 · 옮기기 · 합치기 · 버리기', ['DESIGN.md@| 확인 창 | 최대 400px | 제목(17px) ·', 'web/src/styles/app.css@#confirm .card{']],
        ['꾸미기 창', '440px(캐릭터 480px)', '머리(제목 20px + ✕) · 칸들 · 오류 · 취소 + 확정', '행성 꾸미기 · 캐릭터 꾸미기', ['DESIGN.md@| 꾸미기 창 | 최대 440px(캐릭터 480px) ', 'web/src/styles/planet.css@#planetForm .card{', 'web/src/styles/character.css@#charForm .card{']],
        ['목록 창', '480px, 높이 640px까지', '머리 · 안내 한 줄 · 목록(스크롤) · 아래 글자 링크', '휴지통', ['DESIGN.md@| 목록 창 | 최대 480px, 높이 640px까지 ', 'web/src/styles/trash.css@#trashWin .card{']],
        ['기록하기 창', '520px, 높이 86vh까지', '머리(아래 2px 선) · 본문(스크롤) · 발(--panel-2, 위 2px 선)', '별 띄우기', ['DESIGN.md@| 기록하기 창 | 최대 520px, 높이 86vh까지', 'web/src/styles/save.css@#save{+1']],
      ],
    },
    rules: [
      { t: '브라우저 확인창(confirm, prompt)은 쓰지 않는다.', src: 'DESIGN.md@- 모두 카드이고, 뒤에 `rgba(10,6,30,.6' },
      { t: '✕ · 취소 · 바깥 누르기 · Esc가 모두 "취소"다. 쓰던 내용이 있는 기록하기 창은 닫기 전에 "쓰던 기록을 버릴까요?"를 묻는다.', src: ['DESIGN.md@- **닫기**: ✕ · 취소 · 바깥 누르기 · Es', 'web/src/ui/saveModal.js:482'] },
      { t: '처음 초점: 되돌릴 수 없는 일(핑크 확정)은 취소, 그 밖에는 첫 입력칸.', src: 'DESIGN.md@- **처음 초점**: 되돌릴 수 없는 일(핑크 확정)' },
      { t: '같은 일을 하는 창은 홈과 우주에서 같은 것을 쓴다.', src: 'DESIGN.md@- 같은 일을 하는 창은 홈과 우주에서 같은 것을 쓴다' },
    ],
    mid: {
      what: '로그인 · 계정 창의 너비',
      doc: { cap: '5-4 표는 꾸미기 창과 같은 440px, 6장은 400px', src: ['DESIGN.md@| 꾸미기 창 | 최대 440px(캐릭터 480px) ', 'DESIGN.md@계정 기능은 아직 화면만 있다(서버에 계정이 없다. 아'], text: '같은 문서 안에서 두 값이 다르다.' },
      code: { cap: '최대 400px', src: 'web/src/styles/account.css@.authdlg{+1', text: '.authdlg .card 의 너비' },
    },
    src: ['DESIGN.md@### 5-4. 창+17', 'web/src/styles/app.css@#confirm{+1'],
  },
  {
    id: 'comp-input',
    group: 'comp',
    sub: '입력',
    title: '입력칸 · 색 원 · 고르기 칩',
    code: '.fld',
    st: 'ok',
    rule: '입력칸은 흰 바탕 · 2px 잉크 · 10px 모서리 · 최소 44px. 고른 색 원은 --sky 링, 고른 칩은 --sel.',
    stage: {
      surface: 'space',
      caption: '행성 꾸미기 창(index.html:244-257, 색 원 · 칩 · 글자 수는 planetForm.js:105-135가 채운다). 색 · 칩은 하나씩 고른 예',
      html: b_form(
        b_field('pfName', '이름', true, '예: 운동 기록', b_P('gym').name, { hint: '', cnt: b_counter(b_P('gym').name) }) +
          b_field('pfDesc', '한 줄 설명', false, '비워 둬도 돼요', '', { cnt: b_counter('') }) +
          `<div class="fld"><span class="lbl" id="pfColorLbl">색</span>${b_colors(b_P('gym').color_index)}</div>` +
          `<div class="fld"><span class="lbl" id="pfDecoLbl">장식</span>${b_chips(b_P('gym').deco)}</div>` +
          '<label class="chk"><input type="checkbox" id="pfRing"><span>고리 두르기</span></label>',
      ),
    },
    strips: [
      {
        name: '장식 칩',
        surface: 'panel',
        cols: [
          { k: '기본', html: `<div id="planetForm" style="background:none;padding:0;display:block">${b_chips('', { town: '' }).replace(/(<button[^>]*data-deco="town">마을<\/button>)[\s\S]*<\/div>$/, '$1</div>')}</div>` },
          { k: '올림', html: `<div id="planetForm" style="background:none;padding:0;display:block">${b_chips('', { town: ' st-hover' }).replace(/(<button[^>]*data-deco="town">마을<\/button>)[\s\S]*<\/div>$/, '$1</div>')}</div>` },
          { k: '누름', html: `<div id="planetForm" style="background:none;padding:0;display:block">${b_chips('', { town: ' st-hover st-active' }).replace(/(<button[^>]*data-deco="town">마을<\/button>)[\s\S]*<\/div>$/, '$1</div>')}</div>` },
          { k: '포커스', html: `<div id="planetForm" style="background:none;padding:0;display:block">${b_chips('', { town: ' st-focus' }).replace(/(<button[^>]*data-deco="town">마을<\/button>)[\s\S]*<\/div>$/, '$1</div>')}</div>` },
          { k: '고름', html: `<div id="planetForm" style="background:none;padding:0;display:block">${b_chips('town').replace(/(<button[^>]*data-deco="town">마을<\/button>)[\s\S]*<\/div>$/, '$1</div>')}</div>` },
        ],
        rows: [
          { label: '바탕', sel: '.chip', kind: 'bg' },
          { label: '테두리', sel: '.chip', kind: 'border' },
          { label: '누름 막', sel: '.chip', kind: 'shadow' },
          { label: '글자', sel: '.chip', kind: 'font' },
          { label: '포커스 링', sel: '.chip', kind: 'ring' },
        ],
      },
    ],
    table: {
      title: '칸 모양',
      head: ['요소', '모양', '근거'],
      src: 2,
      rows: [
        ['이름표', '라벨 서체, 칸 위 6px', ['DESIGN.md@| 이름표 | 라벨 서체(3-2). 칸 위에 6px 띄', 'web/src/styles/planet.css@:is(#planetForm,#charForm) header .x{']],
        ['입력창 · 선택 상자', '흰 바탕, 2px 잉크, 10px 모서리, 최소 44px, 14px / 600', ['DESIGN.md@| 입력창 · 글 칸 · 선택 상자 | 흰 바탕, 2p', 'web/src/styles/planet.css@#planetForm input[type="text"],#planetDel select{']],
        ['안내 글(placeholder)', '--mute', 'DESIGN.md@| 안내 글(placeholder) | `--mute`'],
        ['글 칸(메모)', '3줄에서 시작해 화면 높이 40%까지 늘어남, 크기 손잡이 없음', 'DESIGN.md@| 글 칸(메모) | 3줄에서 시작해 쓰는 만큼 늘어난'],
        ['선택 상자', '브라우저 화살표 끔, 잉크 chevron-down 16px를 오른쪽 14px 안쪽, 글자는 오른쪽 40px 비움', ['DESIGN.md@| 선택 상자 | 브라우저 기본 화살표를 끄고 잉크색 ', 'web/src/styles/select.css@/* 선택 상자(select) 공통: 브라우저 기본 화+16']],
        ['체크박스 · 라디오', '20px, accent-color --ink, 이름과 한 줄(최소 44px)', ['DESIGN.md@| 체크박스 · 라디오 | 20px, `accent-c', 'web/src/styles/planet.css@#planetForm input[type="checkbox"],#planetDel input[type="radio"]{', 'web/src/styles/planet.css@#planetForm .chk{']],
        ['색 고르기', '보이는 원 28px, 누르는 영역 44px, 8개씩 줄. 고른 원은 테두리 3px + 바깥 --sky 링', ['DESIGN.md@| 색 고르기 | 보이는 원 28px, 누르는 영역 4', 'web/src/styles/planet.css@#planetForm .swatches{+4']],
        ['고르기 칩', '흰 바탕, 2px 잉크, 알약, 최소 44px. 고르면 --sel 바탕 · 안쪽 1.5px 잉크 · 800', ['DESIGN.md@| 고르기 칩 | 흰 바탕, 2px 잉크 테두리, 알약', 'web/src/styles/planet.css@:is(#planetForm,#charForm) .chips{+3']],
      ],
    },
    rules: [
      { t: '필수 · 글자 수 · 안내 · 오류는 "필수 칸과 글자 수", "잠김과 처리 중"을 따른다.', src: 'DESIGN.md@| 필수 · 글자 수 · 안내 · 오류 | 4-4, 4' },
      { t: '색 원 · 장식 칩 묶음은 Tab 한 자리이고 안은 방향키로 옮긴다.', src: 'DESIGN.md@- 라디오 묶음(색 원, 장식 칩)은 묶음 전체가 Ta' },
    ],
    src: ['DESIGN.md@### 5-3. 입력 칸+12', 'web/index.html@<div id="planetForm" hidden>+13', 'web/src/ui/planetForm.js:105-135', 'web/src/styles/planet.css@#planetForm input[type="text"],#planetDel select{+33'],
  },
  {
    id: 'comp-planet-row',
    group: 'comp',
    sub: '목록',
    title: '행성 줄',
    code: '.dock button',
    st: 'ok',
    rule: '흰 바탕 · 1.5px --row-line · 14px 모서리 · 그림자 없음. [색 점 22px · 이름 · 개수 배지].',
    stage: {
      surface: 'panel',
      caption: '우주 왼쪽 패널의 행성 줄(hud.js:309-313, 체험판 데이터). 지금 있는 행성(.here) · 이 기간에 별이 없는 행성(.zero)',
      html: b_dock(b_dockRow(b_P('ai')) + b_dockRow(b_P('book'), { here: true }) + b_dockRow(b_P('movie'), { zero: true })),
    },
    strips: [
      {
        name: '행성 줄',
        surface: 'panel',
        layout: 'rows',
        cols: [
          { k: '기본', html: b_dock(b_dockRow(b_P('ai'))) },
          { k: '올림', html: b_dock(b_dockRow(b_P('ai'), { W: ' st-hover', S: ' st-hover' })) },
          { k: '누름', html: b_dock(b_dockRow(b_P('ai'), { W: ' st-hover', S: ' st-hover st-active' })) },
          { k: '지금 있는 행성', html: b_dock(b_dockRow(b_P('ai'), { here: true })) },
          { k: '별 0개', html: b_dock(b_dockRow(b_P('movie'), { zero: true })) },
        ],
        rows: [
          { label: '바탕', sel: '.drow > button', kind: 'bg' },
          { label: '테두리', sel: '.drow > button', kind: 'border' },
          { label: '누름 막', sel: '.drow > button', kind: 'shadow' },
          { label: '색 점', sel: '.dot', kind: 'opacity' },
          { label: '이름', sel: '.t', kind: 'color' },
          { label: '배지', sel: '.n', kind: 'bg' },
          { label: '⋯ 버튼', sel: '.more', kind: 'shown' },
        ],
      },
    ],
    spec: [
      ['글자', '14px / 600', 'web/src/styles/app.css@.dock button{'],
      ['안쪽 여백 · 모서리', '7px 12px 7px 8px · 14px', 'web/src/styles/app.css@.dock button{'],
      ['색 점', '22px, 3px 잉크 테두리', 'web/src/styles/app.css@.dock button .dot{'],
      ['개수 배지', '--ink 바탕 · --yellow 글자 · 800 13px · 알약', 'web/src/styles/app.css@.dock button .n{'],
    ],
    rules: [
      { t: '고른 줄(지금 있는 행성)은 --sel 바탕 + 잉크 테두리.', src: ['DESIGN.md@| 행성 줄 | 흰 바탕, 1.5px `--row-li', 'web/src/styles/app.css@.dock button.here{'] },
      { t: '지금 기간에 별이 0개인 줄은 흐리게: 배지는 속이 빈 테두리에 --mute 숫자, 색 점 45%, 이름 --mute.', src: ['DESIGN.md@- 지금 기간에 별이 0개인 행성 줄은 흐리게 한다: ', 'web/src/styles/app.css@/* 지금 기간에 별이 없는 행성(hud.js가 .ze+4'] },
      { t: '0개 줄도 잠긴 것이 아니다. 테두리 · 누르는 반응은 그대로 두고 눌러서 들어갈 수 있다.', src: 'DESIGN.md@- 줄의 테두리 · 누르는 반응은 그대로 둔다. 잠긴 ' },
      { t: '순서는 바꾸지 않는다.', why: '기간을 바꿀 때마다 목록이 움직이면 위치로 기억할 수 없다.', src: 'DESIGN.md@- 순서는 바꾸지 않는다. 기간을 바꿀 때마다 목록이 ' },
      { t: '긴 이름은 한 줄 말줄임.', src: 'DESIGN.md@- 긴 이름 · 제목은 한 줄 말줄임. 상세의 머리에서' },
    ],
    snippet: '<!-- hud.js:309-313 -->\n<div class="drow">\n  <button type="button" data-planet="…"><span class="dot"></span><span class="t">이름</span><span class="n">16</span></button>\n  <button type="button" class="more" aria-haspopup="menu">⋯</button>\n</div>',
    src: ['DESIGN.md@### 5-5. 목록 줄+11', 'DESIGN.md@### 4-7. 비어 있는 것을 물러나 보이게+4', 'web/src/ui/hud.js@const html = store.state.plane+13', 'web/src/styles/app.css@.dock button{+10', 'web/src/styles/rowmenu.css@.drow,.recw{+18'],
  },
  {
    id: 'comp-home-row',
    group: 'comp',
    sub: '목록',
    title: '홈 별 목록 줄',
    code: '.srow',
    st: 'mid',
    rule: '바깥 카드 하나 안을 1.5px #d6d1f2 선으로 나눈 줄. [☆ · 그림 38px + 제목/종류 · 행성 · 메모 첫 줄 · 넣은 날].',
    stage: {
      surface: 'space',
      caption: '홈 별 목록(homeList.js:146-184 · 233 · 240, 체험판 데이터). 위: 머리줄, 아래: 행성별로 묶었을 때의 머리',
      html: `<div id="hTable" class="card" style="width:100%">${b_homeHead}${b_homeRow(b_rag3)}${b_homeRow(b_ai2)}${b_sgrp(b_P('ai'), b_count('ai'))}${b_homeRow(b_ai3)}</div>`,
    },
    strips: [
      {
        name: '별 줄',
        surface: 'white',
        layout: 'rows',
        cols: [
          { k: '기본', html: `<div id="hTable" class="card" style="width:100%">${b_homeRow(b_ai2)}</div>` },
          { k: '올림', html: `<div id="hTable" class="card" style="width:100%">${b_homeRow(b_ai2, { W: ' st-hover' })}</div>` },
          { k: '포커스', html: `<div id="hTable" class="card" style="width:100%">${b_homeRow(b_ai2, { W: ' st-fw' }).replace('class="sttl"', 'class="sttl st-focus"')}</div>` },
        ],
        rows: [
          { label: '줄 높이', sel: '.srow', kind: 'height' },
          { label: '위 선', sel: '.srow', kind: 'border' },
          { label: '제목', sel: '.sttl .n', kind: 'font' },
          { label: '⋯ 버튼', sel: '.more', kind: 'shown' },
          { label: '날짜', sel: '.c-dt .d', kind: 'vis' },
          { label: '포커스 링', sel: '.sttl', kind: 'ring' },
        ],
      },
    ],
    spec: [
      ['칸', '36px · 제목 · 170px · 메모 · 84px', 'web/src/styles/home.css@.srow{--dtw:84px'],
      ['그림 칸', '38px, 10px 모서리', 'web/src/styles/home.css@.sttl .th{'],
      ['제목 / 종류', '{{.sttl .n|font-size}} / {{.sttl .n|font-weight}} · {{.sttl .k|font-size}} / {{.sttl .k|font-weight}} --mute', ['web/src/styles/home.css@.sttl .n{+1']],
      ['묶음 머리', '색 점 16px · 이름 800 15px · 개수 배지, 다음 줄 위 2px 잉크 선', ['web/src/styles/home.css@.sgrp{+3']],
    ],
    rules: [
      { t: '올리면 제목에 밑줄, 넣은 날 자리에 ⋯가 나오고 날짜는 숨는다.', src: ['web/src/styles/home.css@@media (hover:hover){.sttl:hov', 'web/src/styles/home.css@.srow:is(:hover,:focus-within) .more,.srow .more[aria-expanded="true"]{+1'] },
      { t: '"자주 찾음만" 보는 중에 ☆를 끈 줄은 바로 빼지 않고 흐리게(45%) 남긴다.', src: 'web/src/styles/home.css@.srow.dim > :not(.c-fav){' },
      { t: '900px 이하에서는 메모 칸을 먼저 숨긴다.', src: 'DESIGN.md@- 900px 이하에서는 홈 목록의 메모 칸을 먼저 숨' },
    ],
    mid: {
      what: '묶음 머리 · 개수 배지의 서체',
      doc: { cap: '묶음 머리 이름 display 15px, 배지 display 12 ~ 13px', src: ['DESIGN.md@| 묶음 머리 | 색 점 16px · 행성 이름(dis', 'DESIGN.md@- 개수 배지: `--ink` 바탕, `--yellow'], html: `<div id="hTable" class="card" style="width:100%">${b_sgrp(b_P('ai'), b_count('ai')).replace('class="sgrp"', 'class="sgrp" style="font-family:var(--f-display);font-weight:400"').replace('class="n"', 'class="n" style="font-family:var(--f-display);font-weight:400"')}</div>` },
      code: { cap: 'Pretendard 800', src: ['web/src/styles/home.css@.sgrp{+2', 'web/src/styles/app.css@.dock button .n{'], html: `<div id="hTable" class="card" style="width:100%">${b_sgrp(b_P('ai'), b_count('ai'))}</div>` },
      note: 'DESIGN.md 3-2의 "Black Han Sans는 18px 이상 제목에만"(152줄)과도 어긋난다.',
      surface: 'space',
    },
    src: ['DESIGN.md@| 별 줄(표) | 바깥 카드 하나 안에서 얇은 선(1+3', 'web/src/ui/homeList.js@function rowHtml(s, planet, q) {+38', 'web/src/styles/home.css@#hTable{+56'],
  },
  {
    id: 'comp-rowmenu',
    group: 'comp',
    sub: '목록',
    title: '⋯ 메뉴',
    code: '#rowMenu',
    st: 'mid',
    rule: '줄 하나에 대한 일은 그 줄의 ⋯ 메뉴에 모은다. 지우기는 맨 아래.',
    stage: {
      surface: 'panel',
      caption: '별 메뉴(rowMenu.js:14-18 · 92-97, 항목은 panel.js:566-568)',
      html: b_menu,
    },
    strips: [
      {
        name: '메뉴 항목',
        surface: 'panel',
        cols: [
          { k: '기본', html: b_menu },
          { k: '올림', html: b_menu.replace('data-k="move"', 'data-k="move" class="st-hover"') },
          { k: '누름', html: b_menu.replace('data-k="move"', 'data-k="move" class="st-hover st-active"') },
          { k: '포커스', html: b_menu.replace('data-k="move"', 'data-k="move" class="st-focus"') },
          { k: '잠김', html: b_menu.replace('data-k="move"', 'data-k="move" disabled') },
        ],
        rows: [
          { label: '바탕', sel: '[data-k="move"]', kind: 'bg' },
          { label: '누름 막', sel: '[data-k="move"]', kind: 'shadow' },
          { label: '글자', sel: '[data-k="move"]', kind: 'color' },
          { label: '포커스 링', sel: '[data-k="move"]', kind: 'ring' },
          { label: '높이', sel: '[data-k="move"]', kind: 'height' },
        ],
      },
    ],
    table: {
      title: '줄마다 항목',
      head: ['줄', '항목', '근거'],
      src: 2,
      rows: [
        ['행성(홈 · 우주 왼쪽 패널 · 행성 패널 머리)', '꾸미기 · 다른 행성과 합치기(행성이 하나뿐이면 잠김) · 지우기. 미분류는 메뉴 없음', ['DESIGN.md@| 행성(홈 · 우주 왼쪽 패널 · 행성 패널 머리) ', 'web/src/ui/hud.js@{ key: +4']],
        ['별(홈 목록 · 행성 패널)', '이름 바꾸기(맨 위) · 행성 옮기기(행성이 하나뿐이면 잠김) · 지우기', ['DESIGN.md@| 별(홈 목록 · 행성 패널) | 이름 바꾸기(맨 위', 'web/src/ui/panel.js@{ key: +2']],
      ],
    },
    spec: [
      ['⋯ 버튼', '34 ~ 36px, 10px 모서리. 쉴 때 투명, 올림 · 열림 --hover-2', ['DESIGN.md@- ⋯ 버튼: 34 ~ 36px, 10px 모서리. 쉴', 'web/src/styles/rowmenu.css@.drow .more,.recw .more{+6']],
      ['메뉴', '카드, 최소 너비 168px, 안쪽 6px', ['DESIGN.md@- 메뉴: 카드, 최소 너비 168px, 안쪽 여백 6', 'web/src/styles/rowmenu.css@#rowMenu{']],
      ['항목', '높이 44px, 14px / 600', ['DESIGN.md@- 항목: 높이 44px, 본문 14px / 600. ', 'web/src/styles/rowmenu.css@#rowMenu button{']],
      ['지우기', '--danger-text, 위 1.5px #d6d1f2 구분선', ['DESIGN.md@- 항목: 높이 44px, 본문 14px / 600. ', 'web/src/styles/rowmenu.css@#rowMenu button.danger{']],
    ],
    rules: [
      { t: '누른 ⋯ 바로 아래, 오른쪽 끝을 맞춘다. 아래 자리가 없으면 위로 뜬다. 화면에 하나만 뜬다.', src: 'DESIGN.md@- 메뉴: 카드, 최소 너비 168px, 안쪽 여백 6' },
      { t: '바깥 누르기 · Esc · 화면 크기 변경 · 목록을 다시 그릴 때 닫히고, 초점은 ⋯로 돌아간다.', src: 'DESIGN.md@- 닫힘: 바깥 누르기, Esc, 화면 크기 변경, 목' },
      { t: '터치 화면에서는 ⋯를 숨기고 줄을 0.5초 길게 누르면 그 자리에 메뉴가 뜬다.', src: ['DESIGN.md@- **터치 화면: 길게 누르기**(`longPress', 'web/src/ui/longPress.js@const HOLD_MS = 500;+1'] },
    ],
    mid: {
      what: '메뉴의 흐린 그림자',
      doc: { cap: '그림자는 흐리지 않는다, 메뉴는 카드', src: ['DESIGN.md@| 2D UI는 잉크 테두리 + 아래로 떨어지는 단색 ', 'DESIGN.md@- 그림자는 흐리지 않는다. 항상 아래로 떨어지는 단색', 'DESIGN.md@- 메뉴: 카드, 최소 너비 168px, 안쪽 여백 6'], html: b_menu.replace('class="card" role="menu"', 'class="card" style="box-shadow:var(--drop-card)" role="menu"') },
      code: { cap: '--drop-card + 0 14px 28px rgba(10,6,30,.35)', src: ['web/src/styles/rowmenu.css@#rowMenu{', 'web/src/styles/account.css@.me-menu{'], html: b_menu },
    },
    src: ['DESIGN.md@### 5-6. ⋯ 메뉴+19', 'web/src/ui/rowMenu.js:12-20', 'web/src/ui/rowMenu.js:88-100', 'web/src/styles/rowmenu.css@/* 목록 행의 ⋯ 버튼과 떠 있는 메뉴(rowMenu+45'],
  },
  {
    id: 'comp-switch',
    group: 'comp',
    sub: '거르기 · 도구',
    title: '스위치',
    code: '.gsw',
    st: 'mid',
    rule: '트랙 40 × 24px(2px 잉크, --panel-2) + 손잡이 15px(--ink). 켜면 트랙이 --yellow, 손잡이가 오른쪽.',
    stage: {
      surface: 'space',
      caption: '홈 거르기 줄의 스위치 묶음(index.html:76-79): 행성별로 묶기 · 자주 찾음만',
      html: `<div class="card" id="hSw">${b_gsw(false)}${b_favSw(false)}</div><div class="card" id="hSw">${b_gsw(true)}${b_favSw(true)}</div>`,
    },
    strips: [
      {
        name: '스위치',
        surface: 'panel',
        cols: [
          { k: '꺼짐', html: `<div class="card" id="hSw">${b_gsw(false)}</div>` },
          { k: '올림', html: `<div class="card" id="hSw">${b_gsw(false, ' st-hover')}</div>` },
          { k: '누름', html: `<div class="card" id="hSw">${b_gsw(false, ' st-hover st-active')}</div>` },
          { k: '포커스', html: `<div class="card" id="hSw">${b_gsw(false, ' st-focus')}</div>` },
          { k: '켜짐', html: `<div class="card" id="hSw">${b_gsw(true)}</div>` },
        ],
        rows: [
          { label: '트랙', sel: '.track', kind: 'bg' },
          { label: '손잡이', sel: '.knob', kind: 'move' },
          { label: '버튼 바탕', sel: '.gsw', kind: 'bg' },
          { label: '움직임', sel: '.gsw', kind: 'move' },
          { label: '포커스 링', sel: '.gsw', kind: 'ring' },
        ],
      },
    ],
    rules: [
      { t: '이름이나 아이콘을 옆에 두고 role="switch", aria-checked 를 준다.', src: ['DESIGN.md@| 스위치 | 트랙 40 × 24px(2px 테두리, ', 'web/index.html@<button type="button" class="g+1'] },
      { t: '보이는 높이는 34px, 누르는 영역은 44px(::after).', src: ['web/src/styles/home.css@.gsw{position:relative;display+1'] },
      { t: '손잡이는 0.12초에 옮긴다.', src: 'web/src/styles/home.css@.gsw .knob{' },
    ],
    mid: {
      what: '관제탑 설정의 스위치 모양',
      doc: { cap: '스위치는 40 × 24px · 노랑 트랙 한 모양, 관제탑 켜기도 스위치', src: ['DESIGN.md@| 스위치 | 트랙 40 × 24px(2px 테두리, ', 'DESIGN.md@| 1 | 관제탑 켜기 | 스위치 |'], html: `<div class="card" id="hSw">${b_gsw(true)}</div>` },
      code: { cap: '52 × 30px 트랙 · 흰 손잡이, 켜면 --violet 트랙 · --yellow 손잡이, 0.15초', src: 'web/src/styles/chat.css@.cp-sw{+7', html: b_cpSw(false) + b_cpSw(true) },
    },
    src: ['DESIGN.md@| 스위치 | 트랙 40 × 24px(2px 테두리, ', 'web/src/styles/home.css@/* 스위치 덩어리: 안쪽 여백 5px을 고르게. 스위+14', 'web/index.html@<!-- 행성별로 묶기: "전체 보기"일 때만 보인다(+3'],
  },
  {
    id: 'comp-period',
    group: 'comp',
    sub: '거르기 · 도구',
    title: '기간 바',
    code: '.seg',
    st: 'ok',
    rule: '카드 안에 버튼 넷(전체 · 오늘 · 이번 주 · 직접 지정). 고른 버튼은 --ink 바탕에 --yellow 글자.',
    stage: { surface: 'space', caption: '홈 거르기 줄의 기간 바(index.html:83-86)', html: b_seg('all') },
    strips: [
      {
        name: '기간 버튼',
        surface: 'panel',
        cols: [
          { k: '기본', html: b_seg('all') },
          { k: '올림', html: b_seg('all', { today: ' st-hover' }) },
          { k: '누름', html: b_seg('all', { today: ' st-hover st-active' }) },
          { k: '포커스', html: b_seg('all', { today: ' st-focus' }) },
          { k: '고름', html: b_seg('today') },
        ],
        rows: [
          { label: '바탕', sel: '[data-p="today"]', kind: 'bg' },
          { label: '글자', sel: '[data-p="today"]', kind: 'color' },
          { label: '모서리', sel: '[data-p="today"]', kind: 'radius' },
          { label: '누름 막', sel: '[data-p="today"]', kind: 'shadow' },
          { label: '움직임', sel: '[data-p="today"]', kind: 'move' },
          { label: '포커스 링', sel: '[data-p="today"]', kind: 'ring' },
        ],
      },
    ],
    rules: [
      { t: '버튼 모서리 8px(카드 16px − 테두리 − 여백 5px).', src: ['DESIGN.md@| 기간 바 | 카드 안에 버튼 4개: 전체 · 오늘 ', 'DESIGN.md@- **안쪽 모서리 = 바깥 모서리 − 테두리 − 안쪽', 'web/src/styles/app.css@.seg button{'] },
      { t: '"직접 지정"이면 옆에 날짜 칸 둘(시작 ~ 끝). 날짜 칸은 위아래 투명 테두리로 누르는 영역을 44px로 넓힌다.', src: ['DESIGN.md@누를 수 있는 요소의 누르는 영역은 최소 44px', 'DESIGN.md@| 기간 바 | 카드 안에 버튼 4개: 전체 · 오늘 ', 'web/src/styles/home.css@#hPeriod .range input{'] },
      { t: '홈 거르기 줄의 기간 바는 50px, 안의 버튼은 34px.', src: ['DESIGN.md@- 거르기 줄에 나란히 놓는 카드(검색, 스위치 묶음,', 'web/src/styles/home.css@#hPeriod{+1'] },
      { t: '기간 이름은 전체 · 오늘 · 이번 주 · 직접 지정.', src: 'web/src/util.js@const PERIOD_NAME = {' },
    ],
    src: ['DESIGN.md@| 기간 바 | 카드 안에 버튼 4개: 전체 · 오늘 ', 'web/index.html@<div class="card" id="hPeriod"+3', 'web/index.html@<div class="seg" role="group" ', 'web/src/styles/app.css@#period .pbar{+10'],
  },
  {
    id: 'comp-search',
    group: 'comp',
    sub: '거르기 · 도구',
    title: '검색 상자',
    code: '#hSearch',
    st: 'ok',
    rule: '높이 50px 카드 안에 [돋보기 · 테두리 없는 입력칸 · 글자가 있으면 지우기 ✕(36px 원)].',
    stage: { surface: 'space', caption: `홈 검색 상자(index.html:68-72). 위: 비었을 때, 아래: '${'RAG'}'를 적었을 때(체험판 별 제목에 있는 낱말)`, html: `<div class="dsx-stage dsx-col" style="gap:12px">${b_search('')}${b_search('RAG')}</div>` },
    shots: [{ file: 'home-search.png', cap: '찾은 낱말을 노랑으로 강조한 홈 목록' }],
    strips: [
      {
        name: '검색 상자',
        surface: 'panel',
        cols: [
          { k: '기본', html: b_search('RAG') },
          { k: '초점', html: b_search('RAG', ' st-fw') },
        ],
        rows: [
          { label: '높이', sel: '#hSearch', kind: 'height' },
          { label: '포커스 링', sel: '#hSearch', kind: 'ring' },
          { label: '입력 글자', sel: '#hQ', kind: 'font' },
          { label: '✕ 크기', sel: '.qx', kind: 'size' },
          { label: '✕ 바탕', sel: '.qx', kind: 'bg' },
        ],
      },
    ],
    rules: [
      { t: '초점이 들어오면 입력칸이 아니라 카드 둘레에 포커스 링을 두른다.', src: ['DESIGN.md@| 검색 상자 | 카드, 높이 50px. 돋보기 아이콘', 'web/src/styles/home.css@#hSearch:focus-within{'] },
      { t: '찾은 낱말은 --yellow 바탕(<mark>).', src: ['DESIGN.md@| 검색 상자 | 카드, 높이 50px. 돋보기 아이콘', 'web/src/styles/app.css@#wSearch mark{'] },
    ],
    src: ['DESIGN.md@| 검색 상자 | 카드, 높이 50px. 돋보기 아이콘', 'web/index.html@<div class="card" id="hSearch"+4', 'web/src/styles/home.css@#hSearch{+7', 'web/src/styles/app.css@#wSearch{+5'],
  },
  {
    id: 'comp-toolbar',
    group: 'comp',
    sub: '거르기 · 도구',
    title: '행성 목록 도구 줄',
    code: '.ptools',
    st: 'ok',
    rule: '행성 목록 위의 [+ 새 행성] · [휴지통 개수]. 둘 다 36px 알약 · --row-line 테두리.',
    stage: { surface: 'panel', caption: '홈 행성 목록 위(index.html:58-61). 위: 휴지통에 별이 있을 때(수는 trash.js가 채운다), 아래: 비었을 때(.zero)', html: `<div class="dsx-stage dsx-col">${b_tools(3)}${b_tools(0)}</div>` },
    strips: [
      {
        name: '휴지통 알약',
        surface: 'panel',
        cols: [
          { k: '기본', html: b_tools(3) },
          { k: '올림', html: b_tools(3).replace('class="pt-trash"', 'class="pt-trash st-hover"') },
          { k: '누름', html: b_tools(3).replace('class="pt-trash"', 'class="pt-trash st-hover st-active"') },
          { k: '포커스', html: b_tools(3).replace('class="pt-trash"', 'class="pt-trash st-focus"') },
          { k: '비었음', html: b_tools(0) },
        ],
        rows: [
          { label: '바탕', sel: '.pt-trash', kind: 'bg' },
          { label: '테두리', sel: '.pt-trash', kind: 'border' },
          { label: '글자', sel: '.pt-trash', kind: 'color' },
          { label: '움직임', sel: '.pt-trash', kind: 'move' },
          { label: '포커스 링', sel: '.pt-trash', kind: 'ring' },
        ],
      },
    ],
    rules: [
      { t: '테두리는 목록 줄과 같은 --row-line 연보라다.', why: '행성 줄보다 한 단계 낮아야 목록이 먼저 읽힌다.', src: ['DESIGN.md@- 행성 목록 위 도구 줄의 두 알약(새 행성 `#hs', 'web/src/styles/app.css@.ptools button{'] },
      { t: '새 행성만 --panel-2 바탕. 휴지통이 비면 개수를 숨기고 흐리게 한다.', src: 'web/src/styles/app.css@.ptools .pt-new{+4' },
      { t: '올리면 --hover-2, 누르는 영역은 44px.', src: ['DESIGN.md@누를 수 있는 요소의 누르는 영역은 최소 44px', 'DESIGN.md@- `--hover-2`(한 단계 진한 연보라): ① ', 'web/src/styles/app.css@.ptools button::after{', 'web/src/styles/app.css@@media (hover:hover){.ptools b'] },
    ],
    src: ['web/index.html@<div class="hs-planets">+5', 'web/src/styles/app.css@/* 행성 목록 위 도구 줄(홈 #hTools · 우주+13'],
  },
  {
    id: 'comp-toast',
    group: 'comp',
    sub: '알림',
    title: '토스트',
    code: '#toast',
    st: 'ok',
    rule: '끝난 일을 알리는 노랑 카드. 2.2초, 되돌리기가 붙으면 7초. 화면 아래 가운데 한 자리.',
    stage: {
      surface: 'space',
      caption: '위: 토스트(saveLogic.js:320), 아래: 되돌리기 토스트(trashLogic.js:25-29 · trash.js:281-284)',
      html: `<div class="dsx-stage dsx-col" style="gap:12px">${b_toast('별을 띄웠어요')}${b_toast(trashedToast(1), '되돌리기')}</div>`,
    },
    spec: [
      ['글자', '14px / 700, 줄 높이 1.45, 길면 3줄까지', ['web/src/styles/app.css@#toast{', 'web/src/styles/app.css@#toast span{']],
      ['안쪽 여백', '9px 16px', 'web/src/styles/app.css@#toast{'],
      ['최대 너비', 'min(560px, 화면 − 양옆 버튼 폭)', 'web/src/styles/app.css@#toast{'],
      ['되돌리기 버튼', '900, 밑줄, 누르는 높이 32px', ['DESIGN.md@| 되돌리기 토스트 | 토스트 + 글 오른쪽에 글자 버', 'web/src/styles/app.css@#toast .tact{']],
      ['보이는 시간', '2.2초 / 되돌리기 7초', ['web/src/ui/toast.js@/** 버튼이 붙은 토스트(되돌리기)는 누를 틈이 있게+1', 'web/src/ui/toast.js@export function toast(message, {+1']],
      ['쌓임', '50(가장 위)', 'web/src/styles/app.css@#toast{z-index:50}'],
    ],
    rules: [
      { t: '홈 · 우주 · 잠든 별 화면 어디서나 화면 아래 가운데. 넓은 화면은 오른쪽 아래 버튼 폭만큼 양옆을 비운다.', src: ['DESIGN.md@| 토스트 | 노랑 카드, 본문 14px / 700, ', 'web/src/styles/app.css@/* 토스트: 홈 · 우주 어디서나 화면 아래 가운데 +3'] },
      { t: '누를 수 있는 토스트는 되돌리기 토스트뿐이다. 누르면 닫히며 되돌린다.', src: ['DESIGN.md@| 되돌리기 토스트 | 토스트 + 글 오른쪽에 글자 버', 'web/src/styles/app.css@/* 버튼이 붙은 토스트(휴지통으로 옮긴 뒤 "되돌리기+1'] },
      { t: '알림 모양은 노랑 카드 하나다. 잠든 별 화면의 알림도 같은 모양 · 같은 자리.', why: '같은 "되돌리기"가 화면마다 다른 모양이면 다른 기능처럼 보인다.', src: ['DESIGN.md@- **알림 모양은 노랑 카드 하나다.** 잠든 별 화', 'web/src/styles/remind.css@#remind .rm-toast{'] },
      { t: '위쪽이 아니라 아래에 둔다.', why: '홈 위쪽에는 노랑 · 보라 버튼이 모여 있어 노랑 카드가 그 사이에 묻힌다.', src: 'DESIGN.md@- 위쪽이 아니라 아래에 두는 까닭: 홈 위쪽에는 노랑' },
      { t: '끝난 일을 과거형으로 쓴다.', src: ['DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠', 'web/src/ui/toast.js@// 노랑 카드. 2.2초(되돌리기가 붙으면 7초, 안'] },
    ],
    src: ['DESIGN.md@| 부품 | 생김새 | 언제 |+9', 'web/index.html@<div id="toast" class="card" r', 'web/src/ui/toast.js@// 노랑 카드. 2.2초(되돌리기가 붙으면 7초, 안+39', 'web/src/styles/app.css@/* 토스트: 홈 · 우주 어디서나 화면 아래 가운데 +13'],
  },
  {
    id: 'comp-banner',
    group: 'comp',
    sub: '알림',
    title: '띠 배너',
    code: '.banner',
    st: 'ok',
    rule: '상태가 이어지는 동안 계속 보이는 띠. --notice 바탕 · 2px 테두리 · 알약, 본문 한 줄 + 작은 버튼 1개까지.',
    stage: {
      surface: 'space',
      caption: '별 상한을 넘었을 때(hud.js:329-341)',
      html: `<div id="wBanner" class="banner" role="status"><span>기간을 좁히면 별이 보여요</span><button type="button" class="btn sm" data-act="today">오늘만 보기</button></div>`,
    },
    spec: [
      ['바탕 · 테두리', '--notice · 2px 잉크 · 알약', 'web/src/styles/app.css@.banner{'],
      ['글자', '14px / 600, 줄 높이 1.4', 'web/src/styles/app.css@.banner{'],
      ['안의 버튼', '그림자를 0 2px 0으로 낮춤, 누르면 그림자 없음', 'web/src/styles/app.css@.banner .btn{+1'],
    ],
    rules: [
      { t: '좁은 화면에서는 말줄임 대신 줄을 바꾼다.', src: 'web/src/styles/app.css@#wBanner{white-space:normal;te+1' },
    ],
    src: ['DESIGN.md@| 띠 배너 | `--notice` 바탕, 2px 테두', 'web/index.html@<div id="wBanner" class="banne', 'web/src/ui/hud.js@// 띠 배너(기간 바 바로 아래): 별 상한 초과. +14', 'web/src/styles/app.css@/* 띠 배너: 기간 바 바로 아래에 붙는다 */+5'],
  },
  {
    id: 'comp-empty',
    group: 'comp',
    sub: '알림',
    title: '빈 목록 안내',
    code: '.sempty',
    st: 'ok',
    rule: '목록 자리 가운데에 [제목 · 한 줄 설명 · 다음 행동 버튼 1개]. 까닭마다 문구와 버튼이 다르다.',
    stage: {
      surface: 'space',
      caption: '홈 목록의 빈 안내 둘(homeList.js:195 · 201)',
      html:
        '<div id="hTable" class="card" style="width:100%"><div class="sempty"><b>이 기간에는 별이 없어요</b><p>기간을 넓히거나 다른 행성을 골라 보세요.</p><button type="button" class="btn ghost sm" data-act="resetFilter">전체 기간 · 전체 보기로</button></div></div>' +
        `<div id="hTable" class="card" style="width:100%"><div class="sempty"><b>아직 별이 없어요</b><p>파일을 끌어다 놓거나 기록하기를 눌러 첫 별을 띄워 보세요.</p><button type="button" class="btn" data-act="log">${ico('plus', 16)} 기록하기</button></div></div>`,
    },
    table: {
      title: '까닭마다 문구',
      head: ['언제', '제목', '버튼', '근거'],
      src: 3,
      rows: [
        ['찾은 것이 다른 행성 · 기간에 있음', '‘낱말’에 맞는 별이 없어요', '전체에서 찾기', 'web/src/ui/homeList.js:191'],
        ['찾은 것이 없음', '‘낱말’에 맞는 별이 없어요', '검색어 지우기', 'web/src/ui/homeList.js:192'],
        ['자주 찾음만 보는데 없음', '자주 찾음으로 표시한 별이 없어요', '자주 찾음만 끄기', 'web/src/ui/homeList.js:193'],
        ['별이 하나도 없음', '아직 별이 없어요', '기록하기', 'web/src/ui/homeList.js@const first = `<div class="sem'],
        ['이 행성에 별이 없음(전체 기간)', '이 행성에는 아직 별이 없어요', '전체 보기로', 'web/src/ui/homeList.js@if (everyPeriod) return `<div '],
        ['이 기간에 별이 없음', '이 기간에는 별이 없어요', '전체 기간 · 전체 보기로', 'web/src/ui/homeList.js@return `<div class="sempty"><b>이 기간에는 별이 없어요<'],
      ],
    },
    spec: [
      ['제목', 'display 18px', 'web/src/styles/home.css@.sempty b{'],
      ['설명', '{{.sempty p|font-size}} --mute, 줄 높이 {{.sempty p|line-height}}', 'web/src/styles/home.css@.sempty p{'],
      ['여백', '40px 16px, 가운데 정렬', 'web/src/styles/home.css@.sempty{'],
    ],
    rules: [{ t: '사실 한 줄 + 할 수 있는 일 한 줄로 쓴다.', src: 'DESIGN.md@- **빈 목록**은 사실 한 줄 + 할 수 있는 일 ' }],
    src: ['DESIGN.md@| 빈 목록 안내 | 목록 자리 가운데에 제목(disp', 'web/src/ui/homeList.js@function emptyHtml(kind, elsewhere) {+14', 'web/src/styles/home.css@/* 빈 목록 안내 · 더 보기 */+3'],
  },
  {
    id: 'comp-icon',
    group: 'comp',
    sub: '아이콘',
    title: '아이콘',
    code: 'ico()',
    st: 'ok',
    rule: 'Lucide 선 아이콘만 인라인 SVG로 쓴다. 선 2.5px · 둥근 끝 · 글자색.',
    stage: {
      surface: 'panel',
      caption: 'util.js 의 ico(이름, 크기)로 그린 것. 왼쪽부터 x · ellipsis · pencil · arrow-left · plus · star · paperclip · chevron-down · maximize-2 · copy · type · link · file-text · image',
      html: ['x', 'ellipsis', 'pencil', 'arrow-left', 'plus', 'star', 'paperclip', 'chevron-down', 'maximize-2', 'copy', 'type', 'link', 'file-text', 'image'].map((n) => `<span title="${n}">${ico(n, 18)}</span>`).join(''),
    },
    table: {
      title: '쓰는 곳',
      head: ['쓰는 곳', '아이콘', '근거'],
      src: 2,
      rows: [
        ['닫기, 빼기', 'x', 'DESIGN.md@| 닫기, 빼기 | x |'],
        ['줄 메뉴', 'ellipsis', 'DESIGN.md@| 줄 메뉴 | ellipsis |'],
        ['꾸미기', 'pencil', 'DESIGN.md@| 꾸미기 | pencil |'],
        ['목록으로, 뒤로', 'arrow-left', 'DESIGN.md@| 목록으로, 뒤로 | arrow-left |'],
        ['이전 · 다음', 'chevron-left · chevron-right', 'DESIGN.md@| 이전 · 다음 | chevron-left · che'],
        ['더하기', 'plus', 'DESIGN.md@| 더하기 | plus |'],
        ['자주 찾음', 'star(켜면 --yellow로 채움)', 'DESIGN.md@| 자주 찾음 | star(켜면 `--yellow`로 '],
        ['찾기', 'search', 'DESIGN.md@| 찾기 | search |'],
        ['기간', 'clock', 'DESIGN.md@| 기간 | clock |'],
        ['서랍 펼치기 · 접기', 'panel-left-open · panel-left-close', 'DESIGN.md@| 서랍 펼치기 · 접기 | panel-left-ope'],
        ['전체 보기', 'layers', 'DESIGN.md@| 전체 보기 | layers |'],
        ['썸네일: 글 / 링크 / 파일 / 이미지', 'type / link / file-text / image', 'DESIGN.md@| 썸네일: 글 / 링크 / 파일 / 이미지 | typ'],
        ['파일 첨부', 'paperclip', 'DESIGN.md@| 파일 첨부 | paperclip |'],
        ['펼치는 버튼', 'chevron-down', 'DESIGN.md@| 펼치는 버튼(행성 바꾸기 ▾) | chevron-d'],
        ['크게 보기 / 복사', 'maximize-2 / copy', 'DESIGN.md@| 크게 보기 / 복사 | maximize-2 / co'],
        ['설정(잠든 별 화면)', 'settings', 'DESIGN.md@| 설정(잠든 별 화면) | settings |'],
      ],
    },
    spec: [['크기', '버튼 안 16 ~ 18px, 썸네일 17 ~ 18px, 메뉴 · ⋯ 18px', 'DESIGN.md@- 크기: 버튼 안 16 ~ 18px, 썸네일 17 ~']],
    rules: [
      { t: '이모지는 쓰지 않는다. 로고는 글자로만 쓴다.', src: 'DESIGN.md@- 이모지는 쓰지 않는다. 로고는 글자로만 쓴다.' },
      { t: '예외: 챗봇 버튼의 원자 그림, "우주로 들어가기"의 토성 그림, 블랙홀은 직접 그린 것. Google G 로고는 그대로 쓴다.', src: 'DESIGN.md@- 예외: 챗봇 버튼의 원자 그림, 상단 줄 "우주로 ' },
      { t: '목록은 util.js 의 IC 에 있다.', src: ['DESIGN.md@- **Lucide** 선 아이콘만 쓴다. 선 굵기 2', 'web/src/util.js@export function ico(name, size = 18) {+4'] },
    ],
    snippet: "import { ico } from '../util.js';\nico('ellipsis', 18) // <svg class=\"i\" … stroke=\"currentColor\" stroke-width=\"2.5\" …>",
    src: ['DESIGN.md@### 5-9. 아이콘+24', 'web/src/util.js@export function ico(name, size = 18) {+4'],
  },
  {
    id: 'comp-title-edit',
    group: 'comp',
    sub: '입력',
    title: '이름 바꾸기 칸',
    code: '.tedit',
    st: 'ok',
    rule: '별 이름은 제목이 있는 그 자리에서 고친다. 창을 띄우지 않는다.',
    stage: {
      surface: 'space',
      caption: '행성 패널 별 ⋯ 메뉴의 "이름 바꾸기"(titleEdit.js:16, rowmenu.css:54). 입력칸 값은 JS가 넣는다',
      html: b_tedit(b_rag3),
    },
    table: {
      title: '여는 곳',
      head: ['여는 곳', '모양', '근거'],
      src: 2,
      rows: [
        ['상세 머리의 ✎(홈 · 우주)', '제목 자리가 입력칸, 아래 줄에 [안내 · 글자 수][취소][저장]. 고치는 동안 ☆는 숨는다', ['DESIGN.md@| 상세 머리의 ✎(홈 · 우주) | 제목 자리가 입력', 'web/src/ui/titleEdit.js@* focusAttr · key: 화면이 다시 그린 뒤+4']],
        ['별 ⋯ 메뉴의 "이름 바꾸기"(홈 목록 · 행성 패널)', '그 줄의 제목 자리가 입력칸 + 작은 노랑 [저장]. 안내는 토스트', ['DESIGN.md@| 별 ⋯ 메뉴의 "이름 바꾸기"(홈 목록 · 행성 패', 'web/src/ui/titleEdit.js@* 글자 수 한도는 maxlength로 막지 않는다: ']],
      ],
    },
    spec: [
      ['입력칸', '최소 44px, 2px 잉크, 10px 모서리, 700 15px', 'web/src/styles/detail.css@.tedit .tin{'],
      ['글자 수', '30자부터 "n/40", 넘으면 빨강', ['DESIGN.md@- 40자까지. 30자부터 "n/40"을 보이고(상세 ', 'web/src/styles/detail.css@.tedit .tcnt{+1']],
    ],
    rules: [
      { t: 'Enter · [저장]은 저장, Esc · [취소]는 그만두기. 칸 밖을 누르면 바뀐 것이 있을 때만 저장한다.', src: 'DESIGN.md@- Enter · [저장]은 저장, Esc · [취소]' },
      { t: '40자까지. 넘는 이름은 자르지 않고 저장을 막은 채 "이름은 40자까지 쓸 수 있어요"를 보인다.', why: '파일 · 링크에서 자동으로 붙은 긴 이름은 그대로 보여 주고 사용자가 줄이게 한다(maxlength로 막지 않는다).', src: ['DESIGN.md@- 40자까지. 30자부터 "n/40"을 보이고(상세 ', 'web/src/ui/titleEdit.js@import { renameCheck, TITLE_CO'] },
      { t: '비우면 "이름을 비울 수 없어요". 저장하지 못하면 쓰던 글 그대로 고치기를 이어 간다.', src: ['DESIGN.md@- 비우면 "이름을 비울 수 없어요". 저장하지 못하면', 'web/src/ui/titleEdit.js@import {'] },
      { t: '입력칸은 테두리 하나만 둔다(포커스 링을 겹치지 않는다).', src: ['DESIGN.md@- 입력칸은 테두리 하나만 둔다(포커스 링을 겹치지 않', 'web/src/styles/detail.css@.tedit .tin:focus-visible,:is(#panel,#hDetail,.rdt) .tedit .tin:focus-visible{'] },
      { t: '한 화면에서 한 번에 별 하나만 고친다. 끝나면 초점은 연 곳으로 돌아간다.', src: ['DESIGN.md@- 한 화면에서 한 번에 별 하나만 고친다. 화면이 다+1'] },
    ],
    src: ['DESIGN.md@### 5-10. 이름 바꾸기 칸+14', 'web/src/ui/titleEdit.js@// 별 이름 바꾸기: 제목 자리가 그 자리에서 입력칸+21', 'web/src/ui/detailLogic.js:412-433', 'web/src/styles/detail.css@.tedit{+13', 'web/src/styles/rowmenu.css@/* 이름을 바꾸는 중: 같은 카드 모양 안에 [☆][+1'],
  },

  /* ───────────── 모션 ───────────── */
  {
    id: 'motion-blackhole',
    group: 'base',
    sub: '모션',
    title: '블랙홀 전환',
    st: 'ok',
    rule: '홈에서 우주로 들어갈 때 블랙홀이 홈을 빨아들이고 우주가 열린다. 2D는 transform · opacity · clip-path만 움직인다.',
    table: {
      title: '단계와 시간',
      head: ['단계', '시간 · 움직임', '무엇이 일어나나', '근거'],
      src: 3,
      rows: [
        ['1. 열림', '0 – 300ms, scale 1 → 2.5, ease-in', '블랙홀이 커지고 고리가 빨라진다', ['DESIGN.md@| 1. 열림 | 0 – 300ms | 블랙홀이 커지고', 'web/src/ui/transition.js:266']],
        ['2. 흡입', '요소마다 520ms, 30ms 간격, cubic-bezier(.55,0,1,.45)', '홈의 카드 · 글자가 가까운 것부터 빨려 들어간다', ['DESIGN.md@| 2. 흡입 | 180ms – 약 1000ms | 홈', 'web/src/ui/transition.js@{ duration: 520, delay: i * 30']],
        ['3. 닫힘', '300ms, 가속(건너뛰면 120ms)', '버튼 자리에서 잉크색 원이 퍼져 화면을 덮는다', ['DESIGN.md@| 3. 닫힘 | 약 740 – 1040ms | 버튼 ', 'web/src/ui/transition.js@await tween(skip ? 120 : 300, ']],
        ['4. 기다림', '최소 380ms, 준비될 때까지', '3D를 준비한다', ['DESIGN.md@| 4. 기다림 | 최소 380ms, 준비될 때까지 |', 'web/src/ui/transition.js@const [, , star] = await Promi']],
        ['5. 열림', '650ms, 감속', '가운데 구멍으로 우주가 열린다', ['DESIGN.md@| 5. 열림 | 650ms | 가운데 구멍으로 우주가', 'web/src/ui/transition.js@await tween(650, (p) => hole(p']],
        ['6. 조작 UI', '200ms, ease-out', '왼쪽 패널 · 기간 바 · 기록하기가 나타난다', ['DESIGN.md@| 6. 조작 UI | 약 200ms | 왼쪽 패널 ·', 'web/src/ui/transition.js@// 6단계: 조작 UI 200ms 페이드 인 + 위로+7']],
        ['돌아가기(우주 → 홈)', '구멍 닫힘 400ms → 홈 페이드 250ms', '홈은 보던 그대로다', ['DESIGN.md@잉크 막의 구멍이 400ms 동안 닫히고, 홈이 250', 'web/src/ui/transition.js@await tween(reduceMq.matches ?', 'web/src/ui/transition.js:428']],
      ],
    },
    rules: [
      { t: '1 ~ 3단계 중 클릭이나 Esc면 남은 흡입을 생략하고 닫힘을 120ms로 줄인다.', src: ['DESIGN.md@- 건너뛰기: 1 ~ 3단계 중 클릭이나 Esc면 남은', 'web/src/ui/transition.js@await tween(skip ? 120 : 300, '] },
      { t: '모션 줄이기 설정이면 블랙홀 · 흡입 없이 200ms 잉크 페이드 → 200ms 페이드 아웃이다.', src: ['DESIGN.md@- 모션 줄이기 설정: 블랙홀과 흡입 없이 200ms ', 'web/src/ui/transition.js@if (reduce) {+4'] },
      { t: '빨려 들어가는 요소에는 data-suck 을 붙인다. 홈에 새 덩어리를 넣으면 이것도 붙인다.', src: 'DESIGN.md@- 빨려 들어가는 요소에는 `data-suck`을 붙인' },
      { t: '별로 들어온 경우(홈 상세의 "우주에서 보기", 챗봇 근거) 5단계가 끝나면 그 별로 자동 비행한다.', src: 'DESIGN.md@- 별로 들어온 경우(홈 상세의 "우주에서 보기", 챗' },
      { t: '2D는 transform · opacity · clip-path만 움직인다. 열림 구멍은 잉크 막의 radial-gradient로 만든다.', src: 'DESIGN.md@- 만드는 법: 2D는 `transform` · `op' },
    ],
    src: ['DESIGN.md@### 9-1. 블랙홀 전환 (홈 → 우주)+18', 'web/src/ui/transition.js@if (reduce) {+88'],
  },
  {
    id: 'motion-pop',
    group: 'base',
    sub: '모션',
    title: '패널 · 창 열림',
    code: '@keyframes pop',
    st: 'ok',
    rule: '패널과 창은 0.92배에서 튀어 오르며 0.22초에 열린다.',
    stage: {
      surface: 'space',
      replay: true,
      caption: `행성 패널(#panel)의 열림. '${c_AI.name}' 별, 체험판 데이터`,
      html: c_panel(c_aiStars.map((s) => c_starRow(s)).join('')),
    },
    table: {
      title: '열리는 움직임',
      head: ['무엇', '움직임', '근거'],
      src: 2,
      rows: [
        ['행성 패널', '0.92배에서 튀어 오름 0.22초, cubic-bezier(.3,1.5,.6,1)', ['DESIGN.md@| 패널 열림 | 0.92배에서 튀어 오름 0.22초 ', 'web/src/styles/app.css@#panel{', 'web/src/styles/app.css@@keyframes pop{']],
        ['옆 칸 상세 · 긴 답 크게 보기', '패널 열림과 같다', ['DESIGN.md@| 옆 칸 상세 · 크게 보기 창 | 패널 열림과 같다', 'web/src/styles/app.css@#panel.split > .pdet{', 'web/src/styles/chat.css@#chatRead .cr-card{']],
        ['좁은 화면의 꽉 찬 패널', '아래에서 16px 올라오며 0.18초', ['DESIGN.md@| 좁은 화면의 꽉 찬 패널 | 아래에서 16px 올라', 'web/src/styles/app.css@#panel{inset:0;width:auto;heig+1']],
      ],
    },
    snippet: '/* app.css */\n#panel{… animation:pop .22s cubic-bezier(.3,1.5,.6,1)}\n@keyframes pop{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}',
    src: ['web/src/styles/app.css@#panel{', 'web/src/styles/app.css@@keyframes pop{', 'DESIGN.md@| 패널 열림 | 0.92배에서 튀어 오름 0.22초 +4'],
  },
  {
    id: 'motion-small',
    group: 'base',
    sub: '모션',
    title: '작은 부품의 움직임',
    st: 'ok',
    rule: '작은 부품은 0.1 ~ 0.2초 안에 움직인다. 새 목록 줄만 1.2초 핑크로 깜빡인다.',
    table: {
      title: '움직임과 시간',
      head: ['움직임', '시간', '근거'],
      src: 2,
      rows: [
        ['누르는 반응', '누르는 즉시(0초), 떼면 0.15초 ease-out', ['DESIGN.md@| 누르는 반응 | 누르는 즉시(0초), 떼면 0.15', 'web/src/styles/press.css@#sideOpen,.tbtn,.fbtn,#hSideOpen{+1']],
        ['⋯ 버튼 나타남', '투명도 0.1초', ['DESIGN.md@| ⋯ 버튼 나타남 | 투명도 0.1초 |', 'web/src/styles/rowmenu.css@.drow .more,.recw .more{']],
        ['떠 있는 메뉴', '위에서 4px 내려오며 0.12초', ['DESIGN.md@| 떠 있는 메뉴 | 위에서 4px 내려오며 나타남 0', 'web/src/styles/rowmenu.css@#rowMenu{+1']],
        ['서랍(좁은 화면)', '왼쪽에서 미끄러져 0.2초', ['DESIGN.md@| 서랍 | 왼쪽에서 미끄러져 들어옴 0.2초 |', 'web/src/styles/app.css@#left.drawer #side{position:fi+1', 'web/src/styles/home.css@body.hside-open #hSide{+1']],
        ['스위치', '손잡이 이동 · 트랙 색 0.12초', ['DESIGN.md@| 스위치 | 손잡이 이동 · 트랙 색 0.12초 |', 'web/src/styles/home.css@.gsw .track{+1']],
        ['상단 줄 띠', '붙을 때 투명도 0.15초', ['DESIGN.md@| 상단 줄 띠 | 붙을 때 투명도 0.15초 |', 'web/src/styles/home.css@.home-top::before{+1']],
        ['새 항목', '목록 줄 1.2초 핑크', ['DESIGN.md@| 새 항목 | 목록 줄 1.2초 핑크 |', 'web/src/styles/app.css@.rec.new{+1']],
      ],
    },
    demos: [
      { title: '새 별 줄', replay: true, surface: 'panel', caption: '.rec.new: 1.2초 핑크(app.css:88-89)', html: c_panel(c_starRow(c_aiStars[0], { cls: ' new' }) + c_starRow(c_aiStars[1]), '') },
      { title: '떠 있는 ⋯ 메뉴', replay: true, surface: 'panel', caption: '#rowMenu: 위에서 4px 내려오며 0.12초(rowmenu.css:39-40). 항목은 panel.js:566-568', html: c_rowMenu(c_aiStars[0].title) },
    ],
    src: ['DESIGN.md@### 9-3. 그 밖의 움직임+21', 'web/src/styles/rowmenu.css@#rowMenu{+1', 'web/src/styles/app.css@.rec.new{+1'],
  },
  {
    id: 'motion-flight',
    group: 'base',
    sub: '모션',
    title: '자동 비행',
    st: 'ok',
    rule: '행성으로의 자동 비행은 거리와 상관없이 1.2초다. 천천히 출발해 빨라졌다가 천천히 멈춘다.',
    spec: [
      ['시간', '1.2초(거리와 상관없이)', ['DESIGN.md@| 자동 비행 | 거리와 상관없이 1.2초. 천천히 출', 'web/src/three/controls.js@A.t = Math.min(1, A.t + dt / 1']],
      ['속도 곡선', '천천히 출발 → 빨라짐 → 천천히 멈춤(ease-in-out)', ['DESIGN.md@| 자동 비행 | 거리와 상관없이 1.2초. 천천히 출', 'web/src/three/controls.js@const ae = A.t < 0.5 ? 2 * A.t']],
      ['패널', '도착하고 0.2초 뒤 열린다', 'DESIGN.md@| 자동 비행 | 거리와 상관없이 1.2초. 천천히 출'],
      ['멈춤', '자동 비행 중 이동 키를 누르면 멈춘다', 'DESIGN.md@- 자동 비행 중 이동 키를 누르면 자동 비행을 멈춘다'],
    ],
    specTitle: '값',
    src: ['DESIGN.md@| 자동 비행 | 거리와 상관없이 1.2초. 천천히 출', 'web/src/three/controls.js:406-410'],
  },
  {
    id: 'motion-remind',
    group: 'base',
    sub: '모션',
    title: '잠든 별 화면 전환',
    st: 'ok',
    rule: '잠든 별 화면은 우주에서는 블랙홀로 빨려 들고, 홈에서는 알약 자리에서 원이 퍼져 열린다.',
    table: {
      title: '방향과 시간',
      head: ['어디서', '방향', '시간', '근거'],
      src: 3,
      rows: [
        ['우주', '들어가기', '1.8초, 가속', ['DESIGN.md@| 들어가기 | 1.8초, 가속 | 지금 우주 화면을 ', 'web/src/ui/remindTransition.js@const sucking = run(cv, snap, ']],
        ['우주', '나오기', '1초, 감속', ['DESIGN.md@| 나오기 | 1초, 감속 | 지금 우주를 다시 찍어 ', 'web/src/ui/remindTransition.js@await run(cv, snap, 1, 0, redu']],
        ['우주', '받지 못했을 때', '0.6초', ['DESIGN.md@| 받지 못했을 때 | 0.6초 | 빨려 들던 화면을 ', 'web/src/ui/remindTransition.js@await run(cv, snap, 1, 0, 600,']],
        ['홈', '들어가기', '0.32초, 가속', ['DESIGN.md@| 들어가기 | 0.32초, 가속 | 안내 알약의 가운', 'web/src/ui/remindTransition.js@const covering = sweep(el, x, ']],
        ['홈', '나오기', '0.38초, 감속', ['DESIGN.md@| 나오기 | 0.38초, 감속 | 원이 알약 자리로 ', 'web/src/ui/remindTransition.js@await sweep(el, x, y, false, 3']],
        ['홈', '받지 못했을 때', '0.3초', ['DESIGN.md@| 받지 못했을 때 | 0.3초 | 원을 오므리고 토스', 'web/src/ui/remindTransition.js@await sweep(el, x, y, false, 300);']],
        ['둘 다', '모션 줄이기 설정', '0.2초 흐려지기만', ['DESIGN.md@- 모션 줄이기 설정: 0.2초 흐려지기만 한다.', 'DESIGN.md:1328', 'web/src/ui/remindTransition.js@return el.animate(frames, {']],
      ],
    },
    rules: [
      { t: '홈 쪽은 9-1 블랙홀 전환의 "닫힘"과 같은 방식(clip-path 원)이다. 새 움직임을 만들지 않았다.', src: 'DESIGN.md@- 9-1 블랙홀 전환의 "닫힘" 단계와 같은 방식이다' },
      { t: '전환 중과 잠든 별 화면이 열린 동안에는 앱의 토스트를 숨긴다.', src: 'DESIGN.md@- 전환 중과 잠든 별 화면이 열린 동안에는 앱의 토스' },
      { t: '받지 못하면 되돌리고 토스트 "잠든 별을 불러오지 못했어요"를 보인다.', src: ['DESIGN.md@| 받지 못했을 때 | 0.6초 | 빨려 들던 화면을 ', 'DESIGN.md@| 받지 못했을 때 | 0.3초 | 원을 오므리고 토스'] },
    ],
    src: ['DESIGN.md@### 9-5. 잠든 별 블랙홀 전환+23', 'web/src/ui/remindTransition.js@const sucking = run(cv, snap, +84'],
  },
  {
    id: 'motion-reduce',
    group: 'base',
    sub: '모션',
    title: '모션 줄이기',
    code: 'prefers-reduced-motion: reduce',
    st: 'ok',
    rule: '모션 줄이기 설정이면 전환 · 튀어 오름 · 깜빡임 · 서랍 · 궤도 회전을 끄고, 누르는 반응은 색만 남긴다.',
    table: {
      title: '끄는 곳',
      head: ['무엇', '설정이 켜지면', '근거'],
      src: 2,
      rows: [
        ['패널 · 옆 칸 상세 · 새 별 줄 · 서랍', '움직이지 않는다(animation · transition 없음)', ['DESIGN.md@모션 줄이기 설정이면 전환 · 튀어 오름 · 깜빡임 ·', 'web/src/styles/app.css@@media (prefers-reduced-motion:reduce){']],
        ['누르는 반응', '꺼짐 · 줄어듦은 빼고 색만 바뀐다', ['DESIGN.md@- 모션 줄이기 설정이면 꺼짐 · 줄어듦은 빼고 색만 ', 'web/src/styles/press.css@/* 움직임 줄이기: 꺼짐 · 줄어듦은 빼고 색만 바뀐+5']],
        ['관제탑 버튼 궤도 · 관제탑 창', '돌지 않고 튀어 오르지 않는다', ['DESIGN.md@모션 줄이기 설정이면 전환 · 튀어 오름 · 깜빡임 ·', 'web/src/styles/chat.css@@media (prefers-reduced-motion:reduce){+4']],
        ['블랙홀 전환', '200ms 잉크 페이드', ['DESIGN.md@- 모션 줄이기 설정: 블랙홀과 흡입 없이 200ms ', 'web/src/ui/transition.js@if (reduce) {+4']],
        ['잠든 별 전환', '0.2초 흐려지기만', ['DESIGN.md@- 모션 줄이기 설정: 0.2초 흐려지기만 한다.', 'DESIGN.md:1328']],
      ],
    },
    src: ['DESIGN.md@- 모션 줄이기 설정이면 꺼짐 · 줄어듦은 빼고 색만 ', 'DESIGN.md@모션 줄이기 설정이면 전환 · 튀어 오름 · 깜빡임 ·', 'web/src/styles/app.css@@media (prefers-reduced-motion:reduce){', 'web/src/styles/press.css@/* 움직임 줄이기: 꺼짐 · 줄어듦은 빼고 색만 바뀐+5', 'web/src/styles/chat.css@@media (prefers-reduced-motion:reduce){+4'],
  },
  {
    id: 'motion-open',
    group: 'base',
    sub: '모션',
    title: '모션의 미정 사항',
    st: 'open',
    rule: '전환 길이와 자동 비행 시간은 지금 값으로 동작하지만, 바꿀지 아직 정하지 않았다.',
    open: [
      { q: '블랙홀 전환을 매번 전체 길이로 하나요?', a: '아직 정하지 않았다. 두 번째부터 짧게 할지 미정이다.', src: ['DESIGN.md:N5'] },
      { q: '자동 비행 1.2초는 먼 행성에서도 그대로인가요?', a: '지금은 거리와 상관없이 1.2초다. 먼 행성에서 너무 빠른지는 아직 정하지 않았다.', src: ['DESIGN.md:N6', 'web/src/three/controls.js@A.t = Math.min(1, A.t + dt / 1'] },
    ],
  },

  /* ───────────── 좁은 화면 · 터치 ───────────── */
  {
    id: 'narrow-breakpoint',
    group: 'narrow',
    sub: '기준',
    title: '좁은 화면에서 바뀌는 것',
    code: '@media (max-width:760px)',
    st: 'ok',
    rule: '760px 이하가 좁은 화면이다. 데스크톱 브라우저가 기본이지만 폰에서도 모든 일을 할 수 있어야 한다.',
    table: {
      title: '넓은 화면 → 좁은 화면',
      head: ['넓은 화면', '좁은 화면', '근거'],
      src: 2,
      rows: [
        ['왼쪽에 늘 보이는 패널', '왼쪽에서 덮이는 서랍', 'DESIGN.md@| 왼쪽에 늘 보이는 패널(홈의 행성 패널, 우주의 왼'],
        ['늘 보이는 기간 바', '시계 버튼을 눌렀을 때만 펼쳐진다', 'DESIGN.md@| 늘 보이는 기간 바 | 시계 버튼을 눌렀을 때만 펼'],
        ['올렸을 때 나타나는 ⋯', '터치 화면은 숨기고 길게 누르기, 마우스를 쓰는 좁은 창은 늘 보인다', 'DESIGN.md@| 올렸을 때 나타나는 ⋯ | 터치 화면: 숨기고, 줄'],
        ['글자가 있는 버튼', '자리가 모자라면 아이콘만, 이름은 aria-label', 'DESIGN.md@| 글자가 있는 버튼 | 자리가 모자라면 아이콘만 남긴'],
        ['표의 칸 여러 개', '덜 중요한 칸부터 숨기고 날짜는 남은 칸 안으로', 'DESIGN.md@| 표의 칸 여러 개 | 덜 중요한 칸부터 숨기고, 꼭'],
        ['오른쪽 패널(행성 패널)', '화면을 꽉 채운다', 'DESIGN.md@| 오른쪽 패널(행성 패널) | 화면을 꽉 채운다. 위'],
        ['가운데 창', '화면 가장자리 여백을 8 ~ 10px로 줄인다', 'DESIGN.md@| 가운데 창 | 화면 가장자리 여백을 8 ~ 10px'],
      ],
    },
    spec: [
      ['좁은 화면', '760px 이하', ['DESIGN.md@### 4-8. 좁은 화면(760px 이하)', 'web/src/styles/app.css:385', 'web/src/styles/home.css@@media (max-width:760px){', 'web/src/styles/chat.css@@media (max-width:760px){']],
      ['홈 목록 메모 칸', '900px 이하에서 먼저 숨긴다', ['DESIGN.md@- 900px 이하에서는 홈 목록의 메모 칸을 먼저 숨', 'web/src/styles/home.css@@media (max-width:900px){+4']],
      ['행성 패널 · 관제탑 창', '1100px 이상은 나란히, 그 아래는 관제탑 창이 열린 동안 행성 패널을 숨긴다', 'web/src/styles/app.css@/* 챗봇 창과 자리 나누기(chatPanel.js):+7'],
      ['가장자리 여백', '모든 너비에서 최소 14px(창은 위 표대로)', 'DESIGN.md@- 모든 너비에서 화면 가장자리 여백은 최소 14px('],
    ],
    specTitle: '폭 기준',
    src: ['DESIGN.md@### 4-8. 좁은 화면(760px 이하)+16'],
  },
  {
    id: 'narrow-drawer',
    group: 'narrow',
    sub: '바뀌는 부품',
    title: '서랍',
    code: '#hSide · #left.drawer #side',
    st: 'ok',
    rule: '좁은 화면에서 왼쪽 패널은 왼쪽에서 덮이는 서랍이 된다. 열린 동안 뒤쪽은 누를 수 없다.',
    shots: [{ file: 'home-narrow-drawer.png', cap: '홈의 행성 서랍(좁은 화면)' }],
    spec: [
      ['폭', 'min(300px, 100vw − 48px)', ['web/src/styles/home.css@body.hside-open #hSide{', 'web/src/styles/app.css@#left.drawer #side{position:fi']],
      ['열림', '왼쪽에서 미끄러져 0.2초', ['DESIGN.md@| 서랍 | 왼쪽에서 미끄러져 들어옴 0.2초 |', 'web/src/styles/home.css@@keyframes hdrawer{', 'web/src/styles/app.css@@keyframes drawer{']],
      ['뒤 막', 'rgba(10,6,30,.6)', 'web/src/styles/home.css@body.hside-open #hScrim{'],
    ],
    rules: [
      { t: '로고 옆 펼치기 아이콘으로 연다. 접기 아이콘 · 바깥 · Esc · 항목 고르기로 닫는다.', src: ['DESIGN.md@| 왼쪽에 늘 보이는 패널(홈의 행성 패널, 우주의 왼', 'web/src/styles/home.css@/* 좁은 화면: 행성 패널은 우주의 왼쪽 패널처럼 왼+1'] },
      { t: '열린 동안 뒤쪽은 누를 수 없다(inert).', src: 'DESIGN.md@| 왼쪽에 늘 보이는 패널(홈의 행성 패널, 우주의 왼' },
      { t: '서랍 안의 행성 ⋯ 메뉴로 창(꾸미기 · 합치기 · 지우기)이 떠도 서랍을 닫지 않는다. 창을 닫으면 초점이 그 줄의 ⋯로 돌아온다.', src: 'DESIGN.md@| 서랍 안의 행성 ⋯ 메뉴(꾸미기 · 합치기 · 지우' },
    ],
    src: ['DESIGN.md@| 왼쪽에 늘 보이는 패널(홈의 행성 패널, 우주의 왼', 'web/src/styles/home.css@/* 좁은 화면: 행성 패널은 우주의 왼쪽 패널처럼 왼+7', 'web/src/styles/app.css@/* 펼치면 화면 왼쪽에서 덮이는 서랍. 바깥(#sid+3'],
  },
  {
    id: 'narrow-period',
    group: 'narrow',
    sub: '바뀌는 부품',
    title: '접히는 기간 바',
    code: '#hPeriodBtn · #wPeriodBtn',
    st: 'ok',
    rule: '좁은 화면에서 기간 바는 시계 버튼을 눌렀을 때만 펼쳐진다. 기간이 "전체"가 아니면 시계에 분홍 점을 찍는다.',
    shots: [{ file: 'home-narrow-period.png', cap: '홈에서 시계를 눌러 펼친 기간 바(좁은 화면)' }],
    rules: [
      { t: '전체 · 오늘 · 이번 주를 고르면 접히고, 직접 지정은 날짜를 고르게 남는다.', src: 'DESIGN.md@| 늘 보이는 기간 바 | 시계 버튼을 눌렀을 때만 펼' },
      { t: '홈: 펼치지 않았으면 기간 바를 숨긴다.', src: 'web/src/styles/home.css@.hl-head:not(.p-open) #hPeriod{' },
      { t: '홈: 기간이 "전체"가 아니면 시계 오른쪽 위에 분홍 점(10px, 투명도 0.7).', src: ['DESIGN.md@| 늘 보이는 기간 바 | 시계 버튼을 눌렀을 때만 펼', 'web/src/styles/home.css@/* 시계: 기간이 "전체"가 아니면 오른쪽 위에 분홍+2'] },
      { t: '우주: 🕐 옆에 지금 기간 글자를 붙여 접어도 기간이 보이게 하고, 펼치면 아이콘 줄 아래에 화면 폭 가득 연다.', src: 'web/src/styles/app.css@/* 🕐 + 지금 기간 글자(예: 🕐 이번 주). +5' },
    ],
    src: ['DESIGN.md@| 늘 보이는 기간 바 | 시계 버튼을 눌렀을 때만 펼', 'web/src/styles/home.css@/* 시계: 기간이 "전체"가 아니면 오른쪽 위에 분홍+2', 'web/src/styles/home.css@.hl-head:not(.p-open) #hPeriod{', 'web/src/styles/app.css@/* 🕐 + 지금 기간 글자(예: 🕐 이번 주). +5'],
  },
  {
    id: 'narrow-full',
    group: 'narrow',
    sub: '바뀌는 부품',
    title: '꽉 찬 패널 · 아이콘만 남는 버튼',
    st: 'ok',
    rule: '좁은 화면에서 행성 패널은 화면을 꽉 채운다. 자리가 모자란 버튼은 아이콘만 남기고 이름은 버튼에 그대로 둔다.',
    shots: [{ file: 'home-narrow.png', cap: '홈 위 줄(좁은 화면): 우주로 들어가기 · 기록하기 · 사람 아이콘이 아이콘만 남은 44px 버튼' }],
    spec: [
      ['행성 패널', '화면 전체, 모서리 · 테두리 · 그림자 없음, 안쪽에 안전 영역', 'web/src/styles/app.css@/* 행성 패널 · 별 상세: 화면을 꽉 채운다(다른 +3'],
      ['패널이 열린 동안', '위 줄 · 기간 바 · 아래 버튼(기록하기 · 관제탑) · 띠 배너를 숨긴다', 'web/src/styles/app.css@body:has(#panel:not([hidden])) :is(#left:not('],
      ['닫기', '머리 왼쪽의 ← 우주로', ['DESIGN.md@| 오른쪽 패널(행성 패널) | 화면을 꽉 채운다. 위', 'web/src/styles/app.css@닫기는 머리 왼쪽의 "← 우주로"(panel.js). ']],
      ['홈 위 줄 버튼', '모두 44px 높이, 우주로 들어가기는 아이콘만(글자는 화면에서만 숨김)', 'web/src/styles/home.css@/* 상단 줄: 버튼이 하나 늘어도(우주로 들어가기) +12'],
    ],
    rules: [
      { t: '자리가 모자란 버튼은 아이콘만 남기고 이름은 aria-label이나 화면에서만 숨긴 글자로 둔다.', src: ['DESIGN.md@| 글자가 있는 버튼 | 자리가 모자라면 아이콘만 남긴', 'web/src/styles/home.css@/* 글자는 화면에서만 숨기고 버튼 이름으로 남긴다 *+1'] },
      { t: '패널이 열린 동안 위 줄 · 아래 버튼은 visibility:hidden 으로 숨긴다.', why: '가려진 채 초점을 받지 않게 한다.', src: ['web/src/styles/app.css@위 줄(로고 버튼 · 🔍 🕐 · 띠 배너)과 아래 ', 'web/src/styles/app.css@body:has(#panel:not([hidden])) :is(#left:not('] },
    ],
    src: ['DESIGN.md@| 글자가 있는 버튼 | 자리가 모자라면 아이콘만 남긴+2', 'web/src/styles/app.css@/* 행성 패널 · 별 상세: 화면을 꽉 채운다(다른 +5', 'web/src/styles/home.css@/* 상단 줄: 버튼이 하나 늘어도(우주로 들어가기) +12'],
  },
  {
    id: 'narrow-touch',
    group: 'narrow',
    sub: '터치',
    title: '터치 기기 가르기 · 길게 누르기',
    code: '(hover:none)',
    st: 'ok',
    rule: '터치 기기는 화면 폭이 아니라 입력 장치로 가른다. 터치 화면에서 ⋯는 숨기고 줄을 0.5초 길게 누르면 메뉴가 열린다.',
    spec: [
      ['올림 규칙', '@media (hover:hover) 안에만', 'DESIGN.md@- **올림은 마우스가 있는 기기에서만 건다.** 모든 `:hover` 규칙은 `@media (hover: hover) {'],
      ['터치 전용 처리', '@media (hover:none)', ['DESIGN.md@- 올렸을 때만 나타나는 것(⋯ 버튼)은 터치 화면(`', 'web/src/styles/rowmenu.css@@media (hover:none){']],
      ['길게 누르기', '0.5초', 'web/src/ui/longPress.js@const HOLD_MS = 500;'],
      ['스크롤로 보는 움직임', '손가락이 10px 넘게 움직이면 그만둔다', 'web/src/ui/longPress.js@const SLOP = 10; // 이만큼(px) 움직'],
      ['우주 키 안내', '(hover:none) and (pointer:coarse)에서 숨기고 한 줄 안내만', 'web/src/styles/app.css@/* 터치 화면(마우스처럼 올려 둘 수 없고 손가락으로+6'],
    ],
    specTitle: '값',
    rules: [
      { t: '⋯는 화면에서만 숨기고 스크린리더 · 키보드에는 남긴다.', why: '올림이 없는 화면에서 줄마다 ⋯를 늘 보이면 목록이 버튼으로 가득 찬다.', src: 'DESIGN.md@- 올렸을 때만 나타나는 것(⋯ 버튼)은 터치 화면(`' },
      { t: '메뉴는 숨은 ⋯ 자리(줄 오른쪽 끝)에 붙어 뜬다.', src: 'web/src/ui/longPress.js@// 메뉴는 그 줄의 ⋯ 버튼을 누른 것과 똑같이 연다+1' },
      { t: '마우스를 쓰는 좁은 창에서는 ⋯가 그대로 보인다.', src: 'DESIGN.md@| 올렸을 때 나타나는 ⋯ | 터치 화면: 숨기고, 줄' },
      { t: '좁은 창의 PC에는 우주 키 안내가 그대로 보인다.', src: 'web/src/styles/app.css@/* 터치 화면(마우스처럼 올려 둘 수 없고 손가락으로+1' },
    ],
    src: ['DESIGN.md@- **올림은 마우스가 있는 기기에서만 건다.** 모든 `:hover` 규칙은 `@media (hover: hover) {+1', 'DESIGN.md@| 올렸을 때 나타나는 ⋯ | 터치 화면: 숨기고, 줄', 'web/src/ui/longPress.js@// 터치 화면에서 목록 줄을 꾹 누르면(0.5초) 그+7', 'web/src/styles/rowmenu.css@/* 터치 화면: 줄을 꾹 누르면 메뉴가 열린다(lon+10', 'web/src/styles/app.css@/* 터치 화면(마우스처럼 올려 둘 수 없고 손가락으로+6'],
  },
  {
    id: 'narrow-space-touch',
    group: 'narrow',
    sub: '터치',
    title: '우주에서 터치로 움직이기',
    st: 'ok',
    rule: '한 손가락으로 끌면 시점을 돌리고, 두 손가락으로 집으면 거리를 바꾸고, 빈 곳을 누르면 그 지점으로 날아간다.',
    table: {
      title: '손짓',
      head: ['손짓', '동작', '근거'],
      src: 2,
      rows: [
        ['한 손가락 끌기', '시점 회전', 'DESIGN.md@| (터치) 한 손가락 끌기 | 시점 회전 |'],
        ['두 손가락 집기', '거리(휠과 같다). 집는 동안은 시점 회전 · 누르기를 받지 않는다', 'DESIGN.md@| (터치) 두 손가락 집기 | 거리(휠과 같다). 집'],
        ['빈 곳 누르기', '그 지점으로 1.2초 동안 날아간다(착륙 · 토스트 없음). 조망 거리 밖으로는 나가지 않는다', ['DESIGN.md@| (터치) 빈 곳 누르기 | 그 지점으로 1.2초 동', 'web/src/three/controls.js@// 터치: 행성이 아닌 곳을 누르면 그 지점으로 1.+2']],
        ['⛶ 우주 전체 보기(좁은 화면)', '카메라를 조망 자리로. 캐릭터는 그 자리', ['DESIGN.md@| (좁은 화면) ⛶ 우주 전체 보기 | 카메라를 조망', 'web/src/three/controls.js:181-183']],
      ],
    },
    rules: [{ t: '터치 화면의 우주 안내 문구: "행성이나 빈 곳을 누르면 날아가요 · 끌어서 둘러보기 · 두 손가락으로 확대 · 축소".', src: 'web/index.html@<p id="touchHint">행성이나 빈 곳을 누르' }],
    src: ['DESIGN.md@| 드래그 · 휠 | 시점 회전 · 거리 |+4', 'web/src/three/controls.js:181-211'],
  },
  {
    id: 'narrow-safe',
    group: 'narrow',
    sub: '터치',
    title: '노치 · 홈 표시줄',
    code: 'env(safe-area-inset-*)',
    st: 'ok',
    rule: '화면 끝까지 그리고, 가장자리에 붙는 것은 안전 영역만큼 안쪽으로 띄운다.',
    spec: [
      ['화면 끝까지', '<meta name="viewport" … viewport-fit=cover>', 'web/index.html@<meta name="viewport" content='],
      ['홈 바깥 여백', '위 · 아래 · 양옆에 env(safe-area-inset-*)를 더한다', 'web/src/styles/app.css@.home-wrap{'],
      ['꽉 찬 행성 패널', '안쪽 여백 = 안전 영역', 'web/src/styles/app.css@#panel{inset:0;width:auto;heig'],
      ['꽉 찬 관제탑 창', '안쪽 여백 = 안전 영역', 'web/src/styles/chat.css@#chatPanel{inset:0;width:auto;'],
    ],
    specTitle: '쓰는 곳',
    src: ['web/index.html@<meta name="viewport" content=', 'web/src/styles/app.css@.home-wrap{', 'web/src/styles/app.css@#panel{inset:0;width:auto;heig', 'web/src/styles/chat.css@#chatPanel{inset:0;width:auto;'],
  },
  {
    id: 'narrow-open',
    group: 'narrow',
    sub: '기준',
    title: '좁은 화면의 미정 사항',
    st: 'open',
    rule: '좁은 화면 거르기 줄의 행성 버튼 이름이 잘리는 것을 어떻게 할지 아직 정하지 않았다.',
    open: { q: '좁은 화면에서 행성 버튼 이름이 잘리면 어떻게 하나요?', a: '거르기 줄의 행성 버튼 이름이 "전…"으로 잘린다. "행성별" 글자를 빼서 자리를 넓힐지 미정이다.', src: ['DESIGN.md:N1'] },
  },

  /* ───────────── 문구 ───────────── */
  {
    id: 'copy-words',
    group: 'copy',
    sub: '말',
    title: '화면에서 쓰는 이름',
    st: 'ok',
    rule: '같은 것은 늘 같은 이름으로 부른다. 별의 글은 "메모", 오래 열어 보지 않은 별은 "잠든 별"이다.',
    words: {
      use: [
        { text: '별 · 행성 · 우주', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
        { text: '기록하기 · 별 띄우기', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
        { text: '메모', note: '별의 글', src: ['DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄', 'DESIGN.md@- 별의 글은 화면에서 늘 "메모"라고 부른다. "본문'] },
        { text: '자주 찾음 · 꾸미기 · 이름 바꾸기', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
        { text: '옮기기 · 합치기 · 지우기', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
        { text: '휴지통 · 되살리기 · 영구 삭제 · 휴지통 비우기', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
        { text: '잠든 별 · 잠든 별 블랙홀', note: '오래 열어 보지 않은 별', src: ['DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄', 'DESIGN.md@- 오래 열어 보지 않은 별은 "잠든 별"이라고 부른다'] },
        { text: '알림 끄기 · 다시 알림 받기', src: 'DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄' },
      ],
      avoid: [
        { text: '본문 · 내용', note: '→ 메모', src: 'DESIGN.md@- 별의 글은 화면에서 늘 "메모"라고 부른다. "본문' },
        { text: '리마인드 · 재발견 · 안 읽은 별', note: '→ 잠든 별', src: 'DESIGN.md@- 오래 열어 보지 않은 별은 "잠든 별"이라고 부른다' },
        { text: '복원 · 복구', note: '→ 되살리기', src: 'DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요' },
      ],
    },
    src: ['DESIGN.md@- 쓰는 말: **별, 행성, 우주, 기록하기, 별 띄+3'],
  },
  {
    id: 'copy-tower',
    group: 'copy',
    sub: '말',
    title: '관제탑',
    st: 'ok',
    rule: '챗봇은 화면에서 "관제탑"이라고 부른다.',
    stage: { surface: 'space', caption: '처음 한 번 뜨는 말풍선(index.html:335)', html: c_chatHint },
    words: {
      use: [
        { text: '관제탑', note: '버튼 글자 · 창 이름', src: ['DESIGN.md@| v0.7.8 | 2026-11-29 | **챗봇의 ', 'web/index.html@<section id="chatPanel" class='] },
        { text: '관제탑 열기', note: '버튼의 접근 이름', src: 'web/index.html@<button type="button" id="chat' },
        { text: '관제탑에 물어보세요', note: '처음 말풍선 제목', src: 'web/index.html@<div id="chatHint" class="card' },
      ],
    },
    src: ['DESIGN.md@| v0.7.8 | 2026-11-29 | **챗봇의 ', 'web/index.html@<section id="chatPanel" class=', 'web/index.html@<!-- 챗봇 버튼: 오른쪽 아래 맨 구석(W-00 ·+3'],
  },
  {
    id: 'copy-tone',
    group: 'copy',
    sub: '말투',
    title: '말투 · 버튼 · 토스트',
    st: 'ok',
    rule: '차분하고 단정한 해요체로 쓴다. 버튼은 누르면 일어나는 일, 토스트는 끝난 일을 과거형으로 쓴다.',
    stage: {
      surface: 'space',
      caption: `토스트(index.html:341 · toast.js:27-41). 글은 saveLogic.js:320 · trashLogic.js:28 그대로`,
      html: `<div class="dsx-stage dsx-col">${c_toast('별을 띄웠어요')}${c_toast(trashedToast(1), '되돌리기')}</div>`,
    },
    words: {
      use: [
        { text: '기록하기 · 별 띄우기 · 지우기 · 옮기기', note: '버튼', src: 'DESIGN.md@- **버튼**은 누르면 일어나는 일을 쓴다: "기록하' },
        { text: '별을 띄웠어요', note: '토스트', src: ['DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠', 'web/src/ui/saveLogic.js@return parts.length ? `별을 띄웠어요'] },
        { text: "'제품 기획'(으)로 옮겼어요", note: '토스트', src: 'DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠' },
        { text: '휴지통으로 옮겼어요', note: '토스트', src: ['DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠', 'web/src/ui/trashLogic.js@return c === 1 ? '] },
        { text: '행성을 꾸몄어요', note: '토스트', src: ['DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠', 'web/src/ui/planetLogic.js@return created ? `행성 '] },
      ],
      avoid: [{ text: '확인', note: '버튼 이름으로', src: 'DESIGN.md@- **버튼**은 누르면 일어나는 일을 쓴다: "기록하' }],
    },
    rules: [
      { t: '말투는 차분하고 단정한 해요체다. 느낌표와 과장된 표현은 쓰지 않는다. 사과하지 않는다.', src: 'DESIGN.md@- 말투는 차분하고 단정한 해요체. 느낌표와 과장된 표' },
      { t: '버튼은 누르면 일어나는 일을 쓴다. "확인"이라고 쓰지 않는다.', src: ['DESIGN.md@- **버튼**은 누르면 일어나는 일을 쓴다: "기록하', 'DESIGN.md@- 확정 버튼: 그 일의 이름. "확인"이라고 쓰지 않'] },
      { t: '토스트는 끝난 일을 과거형으로 쓴다.', src: 'DESIGN.md@- **토스트**는 끝난 일을 과거형으로: "별을 띄웠' },
    ],
    dodont: {
      rule: '버튼에 "확인"이라고 쓰지 않는다',
      src: 'DESIGN.md@- **버튼**은 누르면 일어나는 일을 쓴다: "기록하',
      ok: { cap: '확정 버튼 = 그 일의 이름(trashLogic.js:74)', html: '<div id="confirm" style="background:none;padding:0;display:block"><div class="row"><button type="button" class="btn ghost">취소</button><button type="button" class="btn yellow">3개 옮기기</button></div></div>' },
      bad: { cap: '확정 버튼 = "확인"', html: '<div id="confirm" style="background:none;padding:0;display:block"><div class="row"><button type="button" class="btn ghost">취소</button><button type="button" class="btn yellow">확인</button></div></div>' },
    },
    src: ['DESIGN.md@- 말투는 차분하고 단정한 해요체. 느낌표와 과장된 표+2', 'web/src/ui/toast.js@// 노랑 카드. 2.2초(되돌리기가 붙으면 7초, 안', 'web/src/ui/toast.js@export function toast(message, {+1'],
  },
  {
    id: 'copy-delete',
    group: 'copy',
    sub: '말투',
    title: '지우기 · 되돌릴 수 없음',
    st: 'ok',
    rule: '지우면 "휴지통으로 옮겼어요"라고 쓴다. "되돌릴 수 없어요"와 핑크 확정은 영구 삭제 · 휴지통 비우기 · 행성 지우기에만 쓴다.',
    words: {
      use: [
        { text: '휴지통으로 옮겼어요', note: '아직 되살릴 수 있다', src: ['DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요', 'web/src/ui/trashLogic.js@return c === 1 ? '] },
        { text: 'N개를 휴지통으로 옮길까요? / 30일 동안 휴지통에서 되살릴 수 있어요.', note: '노랑 확정 "N개 옮기기"', src: 'DESIGN.md@- **여러 개를 한꺼번에 옮길 때는 한 번 묻는다**' },
        { text: '되돌릴 수 없어요', note: '영구 삭제 · 휴지통 비우기 · 행성 지우기에만', src: 'DESIGN.md@- **"되돌릴 수 없어요"는 영구 삭제 · 휴지통 비' },
        { text: '영구 삭제', note: '"삭제"는 여기에만', src: 'DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요' },
      ],
      avoid: [
        { text: '지웠어요', note: '→ 휴지통으로 옮겼어요', src: 'DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요' },
        { text: '복원 · 복구', note: '→ 되살리기', src: 'DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요' },
      ],
    },
    rules: [
      { t: '되돌릴 수 있는 지우기(별 하나)는 묻지 않고 바로 휴지통으로 옮긴 뒤 "휴지통으로 옮겼어요 [되돌리기]"를 7초 보인다.', why: '휴지통에서 되살릴 수 있으니 묻는 단계가 일만 늘린다. 실수는 [되돌리기]로 바로 고친다.', src: 'DESIGN.md@- **되돌릴 수 있는 지우기는 묻지 않는다.** 별 ' },
      { t: '여러 개를 한꺼번에 옮길 때는 한 번 묻고, 확정은 노랑 "N개 옮기기"다.', src: 'DESIGN.md@- **여러 개를 한꺼번에 옮길 때는 한 번 묻는다**' },
      { t: '핑크 확정(영구 삭제 · 휴지통 비우기 · 행성 지우기)은 처음 초점이 취소다.', src: ['DESIGN.md@- **"되돌릴 수 없어요"는 영구 삭제 · 휴지통 비', 'DESIGN.md@- **처음 초점**: 되돌릴 수 없는 일(핑크 확정)'] },
    ],
    src: ['DESIGN.md@- **되돌릴 수 있는 지우기는 묻지 않는다.** 별 +2', 'DESIGN.md@- 지우기는 "휴지통으로 옮겼어요"라고 쓴다("지웠어요'],
  },
  {
    id: 'copy-confirm-title',
    group: 'copy',
    sub: '말투',
    title: '확인 창 제목 · 이름 넣기',
    st: 'ok',
    rule: '확인 창 제목은 대상의 이름을 넣어 묻는다. 이름은 작은따옴표로 감싸고 조사는 둘 다 쓴다.',
    stage: {
      surface: 'space',
      caption: `영구 삭제 확인 창. 문구는 trashLogic.js purgeCopy 그대로(별 '${TRASHED[0].title}', 체험판 데이터)`,
      html: `<div style="width:420px;max-width:100%">${c_confirm(purgeCopy([{ title: TRASHED[0].title }]))}</div>`,
    },
    words: {
      use: [
        { text: "'OO'을(를) 영구 삭제할까요?", src: ['DESIGN.md@- **확인 창 제목**은 대상의 이름을 넣어 묻는다:', 'web/src/ui/trashLogic.js@const title = list.length === '] },
        { text: "행성 'OO'을(를) 지울까요?", src: ['DESIGN.md@- **확인 창 제목**은 대상의 이름을 넣어 묻는다:', 'web/src/ui/planetLogic.js@export const deleteTitle = (na'] },
      ],
    },
    rules: [
      { t: '이름을 문장에 넣을 때는 작은따옴표로 감싸고 조사는 "을(를)", "(으)로"처럼 둘 다 쓴다.', src: 'DESIGN.md@- 이름을 문장에 넣을 때는 작은따옴표로 감싸고 조사는' },
      { t: '설명에는 함께 사라지는 것과 되돌릴 수 있는지를 적는다.', src: 'DESIGN.md@- 설명: 함께 사라지는 것과 되돌릴 수 있는지. 예:' },
    ],
    src: ['DESIGN.md@- 제목: 무엇을 어떻게 할지. 대상의 이름을 넣는다.+2', 'DESIGN.md@- **확인 창 제목**은 대상의 이름을 넣어 묻는다:', 'DESIGN.md@- 이름을 문장에 넣을 때는 작은따옴표로 감싸고 조사는', 'web/src/ui/trashLogic.js@export function purgeCopy(stars) {+6'],
  },
  {
    id: 'copy-error',
    group: 'copy',
    sub: '말투',
    title: '오류 · 잠긴 까닭',
    st: 'ok',
    rule: '오류는 무엇이 안 됐는지 + 다음 행동을 한 줄로, 잠긴 까닭은 "~하면 ~할 수 있어요"로 쓴다.',
    words: {
      use: [
        { text: '옮기지 못했어요', note: '오류', src: 'DESIGN.md@- **오류**는 무엇이 안 됐는지 + 다음 행동을 한' },
        { text: '저장하지 못했어요. 다시 눌러 주세요', note: '오류', src: ['DESIGN.md@- **오류**는 무엇이 안 됐는지 + 다음 행동을 한', 'web/src/ui/planetLogic.js:107'] },
        { text: '이름을 적으면 만들 수 있어요', note: '잠긴 까닭(칸 바로 아래 왼쪽)', src: ['DESIGN.md@- 칸 하나가 비어서 잠긴 경우: 그 칸 바로 아래 왼', 'DESIGN.md@- **잠긴 까닭**은 "~하면 ~할 수 있어요"로 쓴', 'web/src/ui/planetLogic.js@export const planetNameHint = +1'] },
        { text: '메모를 쓰거나 파일·링크를 넣으면 띄울 수 있어요', note: '잠긴 까닭(버튼 바로 위 오른쪽)', src: 'DESIGN.md@- 여러 가지 중 하나가 있어야 하는 경우: 버튼 바로' },
      ],
      avoid: [{ text: '이름을 입력하세요', note: '꾸짖는 말', src: 'DESIGN.md@- **잠긴 까닭**은 "~하면 ~할 수 있어요"로 쓴' }],
    },
    rules: [
      { t: '잠긴 까닭은 오류가 아니다. 창을 열자마자 보이므로 빨간색을 쓰지 않는다.', src: ['DESIGN.md@- 이 안내는 오류가 아니다. 창을 열자마자 보이므로 ', 'web/src/ui/planetLogic.js@* 이름 칸 아래의 흐린 안내: 이름이 비어 있을 때만+1'] },
      { t: '빨간 글(--danger-text, 700)은 사용자가 넘긴 것(20자 초과, 주소가 아님)과 실패에만 쓴다.', src: 'DESIGN.md@- 이 안내는 오류가 아니다. 창을 열자마자 보이므로 ' },
      { t: '까닭이 여럿이면 한 번에 하나만 보인다.', src: 'DESIGN.md@- 까닭이 여럿이면 한 번에 하나만 보인다.' },
    ],
    src: ['DESIGN.md@- 잠긴 버튼 가까이에 **왜 잠겼는지, 무엇을 하면 +4', 'DESIGN.md@- **오류**는 무엇이 안 됐는지 + 다음 행동을 한+1'],
  },
  {
    id: 'copy-empty',
    group: 'copy',
    sub: '말투',
    title: '빈 목록 문구',
    code: '.sempty',
    st: 'ok',
    rule: '빈 목록은 사실 한 줄 + 할 수 있는 일 한 줄로 쓰고, 다음 행동 버튼 하나를 둔다.',
    stage: { surface: 'panel', caption: '홈 별 목록의 빈 상태(homeList.js:201 그대로)', html: c_empty },
    words: { use: [{ text: '이 기간에는 별이 없어요 / 기간을 넓히거나 다른 행성을 골라 보세요.', src: ['DESIGN.md@- **빈 목록**은 사실 한 줄 + 할 수 있는 일 ', 'web/src/ui/homeList.js@return `<div class="sempty"><b>이 기간에는 별이 없어요<'] }] },
    src: ['DESIGN.md@- **빈 목록**은 사실 한 줄 + 할 수 있는 일 ', 'web/src/ui/homeList.js@function emptyHtml(kind, elsewhere) {+13', 'web/src/styles/home.css@/* 빈 목록 안내 · 더 보기 */+3'],
  },
  {
    id: 'copy-date',
    group: 'copy',
    sub: '값',
    title: '날짜',
    st: 'ok',
    rule: '목록은 요즘 것을 "오늘 · 어제 · N일 전"으로, 오래된 것은 날짜로 쓴다. 상세는 날짜와 며칠 전을 함께 쓴다.',
    table: {
      title: `실제 함수로 만든 예(오늘 = ${'2026-12-01'})`,
      head: ['넣은 때', '목록(listDate)', '상세(fullDate)', '근거'],
      src: 3,
      rows: c_dateRows,
    },
    rules: [
      { t: '목록: 오늘 "오늘", 하루 전 "어제", 2 ~ 6일 전 "3일 전", 그보다 오래되면 11.26, 다른 해면 25.11.26.', why: '요즘 것은 며칠 전인지가, 오래된 것은 날짜가 더 빨리 읽힌다.', src: 'DESIGN.md@- 목록(홈 별 목록 · 행성 패널 · 챗봇 근거): ' },
      { t: '상세: 2026-11-26 · 오늘. "0일 전", "1일 전"이라고 쓰지 않는다.', src: 'DESIGN.md@- 상세: `2026-11-26 · 오늘` · `· 어' },
      { t: '날짜와 "N일 전"은 기록을 넣은 시각 기준, 현지 달력의 날짜로 센다.', src: ['DESIGN.md@- 날짜와 "N일 전"은 모두 기록을 넣은 시각 기준이', 'web/src/util.js@/** 현지 달력 기준으로 며칠 전인지. 앞날이면 0.+7'] },
      { t: '잠든 별만 마지막으로 본 시각 기준이다: "N일째 안 봤어요", "마지막으로 본 날 N일 전".', src: 'DESIGN.md@- 잠든 별만 마지막으로 본 시각 기준이다: "N일째 ' },
    ],
    src: ['DESIGN.md@- **날짜**+4', 'web/src/util.js@// 지난 날 수를 말로: 0 → 오늘, 1 → 어제,+21'],
  },
  {
    id: 'copy-number',
    group: 'copy',
    sub: '값',
    title: '숫자 · 모르는 값 · 기간 이름',
    st: 'ok',
    rule: '숫자는 구분 기호를 넣고, 모르는 값은 "미확인"으로 쓴다. 기간 이름은 네 가지다.',
    words: {
      use: [
        { text: '1,240개 · 18,200 / 20,000', note: '구분 기호', src: 'DESIGN.md@- **숫자**는 구분 기호를 넣어 쓴다: 1,240개' },
        { text: '1.2MB', note: '크기', src: 'DESIGN.md@- **숫자**는 구분 기호를 넣어 쓴다: 1,240개' },
        { text: '미확인', note: '값을 모를 때(비워 두지 않는다)', src: 'DESIGN.md@- 값을 모르면 비워 두지 않고 "미확인"이라고 쓴다.' },
        { text: '전체 · 오늘 · 이번 주 · 직접 지정', note: '기간 이름', src: ['DESIGN.md@- 기간 이름: 전체 · 오늘 · 이번 주 · 직접 지', 'web/src/util.js@const PERIOD_NAME = {'] },
        { text: '전체 별 · 오늘 별 · 이번 주 별 · 이 기간 별', note: '개수 앞', src: ['DESIGN.md@- 기간 이름: 전체 · 오늘 · 이번 주 · 직접 지', 'web/src/ui/homeList.js@const SIDE_LABEL = {'] },
      ],
    },
    src: ['DESIGN.md@- **숫자**는 구분 기호를 넣어 쓴다: 1,240개+2', 'web/src/util.js@const PERIOD_NAME = {', 'web/src/ui/homeList.js@const SIDE_LABEL = {'],
  },
  {
    id: 'copy-open',
    group: 'copy',
    sub: '값',
    title: '문구의 미정 사항',
    st: 'open',
    rule: '홈 목록의 종류 표기를 바꿀지 아직 정하지 않았다.',
    open: { q: '홈 목록의 종류 표기는 지금 그대로인가요?', a: '지금처럼 "글 · 파일 1개"로 둘지, 글자 수 · 크기를 더 보일지 미정이다.', src: ['DESIGN.md:N2'] },
  },
]);
