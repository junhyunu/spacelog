// 화면정의서 캡처: 체험판(npm run preview:demo, 4850)에서 docs/screen-definition.data.mjs 의 화면마다 state 대로 열고,
// 범례(legend)의 sel 요소 자리에 노란 번호를 찍어 docs/screen-definition/<화면>-<탭>.png(PC 1280×860) · -m.png(375×780, 2배)로 저장한다.
// 번호를 못 찍은 요소(그 장면에 없거나 선택자가 틀림)는 콘솔에 miss 로 찍힌다.
// 실행(브라우저 도구 ego-browser 가 필요하다):
//   1) npm run build:demo 뒤 npm run preview:demo(4850)를 띄운다
//   2) ego-browser nodejs -e "globalThis.SD_ONLY=['W-01']; await import('file:///<저장소 경로>/scripts/screen-definition/capture.mjs')"  (SD_ONLY 를 빼면 전부)
//   3) npm run build:docs
const fs = await import('node:fs');
const { fileURLToPath, pathToFileURL } = await import('node:url');
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = ROOT + 'docs/screen-definition/';
const APP = 'http://localhost:4850/';
const ONLY = globalThis.SD_ONLY ?? [];
const taskSpace = globalThis.taskSpace;
fs.mkdirSync(OUT, { recursive: true });

const { SCREENS } = await import(pathToFileURL(ROOT + 'docs/screen-definition.data.mjs').href + '?' + Date.now());
const screens = SCREENS.filter((s) => !ONLY.length || ONLY.includes(s.id));

const task = await taskSpace('화면정의서 캡처');
const page = task.page('p1');
const W = (ms) => page.waitForTimeout(ms);
const HIDE = `#demoBar{display:none!important}:root{--demo-bar:0px!important}html{scrollbar-width:none}html::-webkit-scrollbar{display:none}#chatPanel{animation:none!important}#home,#hMain{scrollbar-width:none}`;
let MODE = 'pc';
async function setVp(mode) {
  MODE = mode;
  if (mode === 'pc') await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
  else await page.cdp('Emulation.setDeviceMetricsOverride', { width: 375, height: 780, deviceScaleFactor: 2, mobile: true });
}
async function open({ signedIn = true } = {}) {
  await page.goto(APP);
  await page.evaluate((si) => { localStorage.clear(); if (si) localStorage.setItem('spacelog.demoAccount', JSON.stringify({ email: 'captain@example.com', name: '우주선장' })); }, signedIn);
  await page.goto(APP);
  await W(2500);
  await page.evaluate((css) => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); document.getElementById('toast').hidden = true; }, HIDE);
  await W(400);
}
const clickSel = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('no ' + s); e.click(); }, sel);
const clickText = (scope, text) => page.evaluate(([sc, t]) => { const e = [...document.querySelectorAll(sc)].find((x) => x.offsetParent !== null && x.textContent.trim().includes(t)); if (!e) throw new Error('no text ' + t); e.click(); }, [scope, text]);
const hideToast = () => page.evaluate(() => { document.getElementById('toast').hidden = true; });
const narrow = () => MODE === 'mo';
async function homeSide(fn) { if (narrow()) { await clickSel('#hSideOpen'); await W(700); } await fn(); }
async function enterWorld() { await open(); await clickSel('#enterBtn'); await W(7000); await hideToast(); await W(300); }

// 상태 열기
const STEPS = {
  home: async () => { await open(); },
  'home-detail': async () => { await open(); await page.evaluate(() => document.querySelector('#hTable .srow[data-id] .sttl').click()); await W(1200); },
  'home-search': async () => { await open(); await page.fill('#hQ', '회의'); await W(900); },
  'home-group': async () => { await open(); await clickSel('#hGroupSw'); await W(900); },
  'row-menu': async () => { await open(); await page.evaluate(() => document.querySelectorAll('#hTable .srow[data-id] .more')[3].click()); await W(600); },
  // 체험판은 계정 정보를 지워도 로그인한 채로 열린다: [로그아웃]을 눌러 로그인 전 장면을 만든다
  'home-signed-out': async () => { await open(); await clickSel('#hLogout'); await W(1500); await page.evaluate(() => window.scrollTo(0, 0)); await W(300); },
  universe: async () => { await enterWorld(); },
  'planet-panel': async () => { await enterWorld(); if (narrow()) { await clickSel('#sideOpen'); await W(700); } await page.evaluate(() => document.querySelectorAll('#dock .drow')[1].querySelector('button:not(.more)').click()); await W(4500); await hideToast(); await W(300); },
  'star-detail': async () => { await STEPS['planet-panel'](); await page.evaluate(() => document.querySelector('#panel .recw .rec, #panel .rec').click()); await W(1500); await hideToast(); },
  // 행성 패널에서 "여러 개 고르기"를 켜고 별 세 개를 고른 상태(목록 아래 "N개 골랐어요" 바)
  'planet-pick': async () => { await STEPS['planet-panel'](); await clickSel('#panel [data-act="pick"]'); await W(500); await page.evaluate(() => [...document.querySelectorAll('#panel .recw.pick [data-pick]')].slice(0, 3).forEach((e) => e.click())); await W(600); },
  'world-search': async () => { await enterWorld(); await clickSel('#wSearchBtn'); await W(600); await page.fill('#wQ', '회고'); await W(900); },
  save: async () => { await open(); await clickSel('#hLog'); await W(900); },
  // 기록하기 창에 링크 첨부를 담고 주소 줄을 연 상태(파일 첨부는 자동으로 넣지 않는다)
  'save-filled': async () => { await STEPS.save(); await clickSel('#svLinkBtn'); await W(400); await page.fill('#svUrl', 'https://example.com/'); await clickSel('#svUrlAdd'); await W(1500); },
  'planet-form': async () => { await open(); await homeSide(() => clickSel('#hsNew')); await W(900); },
  'planet-delete': async () => { await open(); await homeSide(() => page.evaluate(() => document.querySelectorAll('#hDock .more')[0].click())); await W(500); await clickText('[role="menu"]:not([hidden]) button, [role="menuitem"]', '지우기'); await W(900); },
  confirm: async () => { await open(); await homeSide(() => clickSel('#hsTrash')); await W(1000); await clickText('#tbCard button', '비우기'); await W(800); },
  character: async () => { await enterWorld(); if (narrow()) { await clickSel('#sideOpen'); await W(700); } await clickSel('#wCharacter'); await W(900); },
  'chat-home': async () => { await open(); await clickSel('#chatBtn'); await W(1500); },
  'chat-answer': async () => { await open(); await clickSel('#chatBtn'); await W(1500); await clickText('#chatPanel button', '오늘 띄운 별 요약해 줘'); await W(9000); },
  'chat-settings': async () => { await STEPS['chat-home'](); await clickSel('#chatPanel [data-tab="settings"]'); await W(900); },
  'remind-settings': async () => { await STEPS.remind(); await clickSel('#remind [data-r="set"]'); await W(900); },
  'trash-pick': async () => { await STEPS.trash(); await clickSel('#trashWin [data-tb="picking"]'); await W(500); await page.evaluate(() => [...document.querySelectorAll('#trashWin [data-tb="pick"]')].slice(0, 2).forEach((e) => e.click())); await W(500); },
  signup: async () => { await STEPS.login(); await clickSel('#lgSwitch'); await W(600); },
  login: async () => { await STEPS['home-signed-out'](); await clickSel('#hLogin'); await W(900); },
  account: async () => { await open(); await clickSel('#hMe'); await W(500); await clickText('#hMeMenu button, #hMeMenu [role="menuitem"]', '계정'); await W(900); },
  remind: async () => { await open(); await clickSel('#hRemind'); await W(4000); },
  // 휴지통 창, 첫 줄을 펼친 상태
  trash: async () => { await open(); await homeSide(() => clickSel('#hsTrash')); await W(1000); await clickSel('#trashWin [data-tb="peek"]'); await W(500); },
};

// 범례 요소 자리에 노란 번호
async function marks(legend) {
  return page.evaluate((items) => {
    document.getElementById('sdMarks')?.remove();
    const box = document.createElement('div');
    box.id = 'sdMarks';
    box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
    const miss = [];
    for (const [n, sel] of items) {
      if (!sel) continue;
      let el;
      try {
        el = [...document.querySelectorAll(sel)].find((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none'; });
      } catch { el = null; }
      if (!el) { miss.push(n); continue; }
      const r = el.getBoundingClientRect();
      const x = Math.min(Math.max(r.left - 8, 2), innerWidth - 28);
      const y = Math.min(Math.max(r.top - 8, 2), innerHeight - 28);
      const m = document.createElement('span');
      m.textContent = n;
      m.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:24px;height:24px;border-radius:50%;background:#ffd43b;color:#161a22;border:2px solid #161a22;font:800 13px/20px Pretendard,'Malgun Gothic',sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.4)`;
      box.append(m);
    }
    document.body.append(box);
    return miss;
  }, legend.map((l, i) => [i + 1, l.sel]));
}

const report = {};
for (const mode of ['pc', 'mo']) {
  await setVp(mode);
  for (const sc of screens) {
    if (ONLY.length && !ONLY.includes(sc.id)) continue;
    for (const sh of sc.shots ?? []) {
      if (mode === 'mo' && !sh.mo) continue;
      if (mode === 'pc' && !sh.pc) continue;
      const name = `${sc.id}-${sh.key}${mode === 'mo' ? '-m' : ''}`;
      try {
        const fn = STEPS[sh.state];
        if (!fn) throw new Error('모르는 state ' + sh.state);
        await fn();
        await hideToast();
        await page.evaluate(() => document.activeElement?.blur?.());
        const miss = await marks(sh.legend ?? []);
        await W(200);
        const r = await page.cdp('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(OUT + name + '.png', Buffer.from(r.data, 'base64'));
        report[name] = { state: sh.state, miss };
        console.log('saved', name, miss.length ? 'miss ' + miss.join(',') : '');
      } catch (e) {
        report[name] = { state: sh.state, fail: e.message };
        console.log('FAIL', name, e.message);
      }
    }
  }
}
await page.cdp('Emulation.clearDeviceMetricsOverride', {});
await task.finish({ keep: [] });
