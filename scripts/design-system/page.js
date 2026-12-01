// 미리보기: 칸마다 격리된 Shadow DOM에 앱 CSS를 그대로 건다
const sheet = new CSSStyleSheet();
sheet.replaceSync(CSS);
for (const host of document.querySelectorAll('.pv')) {
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = host.querySelector('template').innerHTML;
}

// 잰 값을 읽기 쉬운 말로
const hex = (c) => {
  const s = /color\(srgb ([^)]+)\)/.exec(c);
  if (s) {
    const [r, g, b, a = '1'] = s[1].replace('/', ' ').split(/\s+/).filter(Boolean);
    c = 'rgba(' + [r, g, b].map((v) => +v * 255).join(',') + ',' + a + ')';
  }
  const m = /rgba?\(([^)]+)\)/.exec(c);
  if (!m) return c;
  const [r, g, b, a = '1'] = m[1].split(/[ ,/]+/).filter(Boolean);
  if (+a === 0) return 'transparent';
  const h = '#' + [r, g, b].map((v) => Math.round(+v).toString(16).padStart(2, '0')).join('');
  return +a < 1 ? `${h} ${Math.round(+a * 100)}%` : h;
};
// 색 이름표: 토큰(값이 섞은 색인 --hover-2 포함)과 앱 CSS에 쓰인 color-mix 식을 이 페이지에서 계산해 값 → 이름으로 둔다
{
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.append(probe);
  const r = probe.attachShadow({ mode: 'open' });
  r.adoptedStyleSheets = [sheet];
  const add = (expr, label) => {
    const d = document.createElement('div');
    d.style.background = expr;
    r.append(d);
    const h = hex(getComputedStyle(d).backgroundColor);
    if (h !== 'transparent' && !TOK[h]) TOK[h] = [label];
    else if (TOK[h] && !TOK[h].includes(label) && label.startsWith('--')) TOK[h].push(label);
  };
  TOKNAMES.forEach((n) => add(`var(${n})`, n));
  MIXES.forEach((m) => add(m, m.replace(/^color-mix\(in srgb,\s*/, '').replace(/\)$/, '').replace(/var\((--[\w-]+)\)/g, '$1').split(/\s*,\s*/).join(' + ')));
}
const swatch = (h) => (h.startsWith('#') ? `<span class="sw" style="background:${h.split(' ')[0]}"></span>` : '');
const named = (c) => {
  const h = hex(c);
  if (h === 'transparent') return '투명';
  const n = TOK[h];
  return '<span class="tk">' + swatch(h) + (n ? n.join(' = ') : h) + '</span>';
};
function splitShadow(s) {
  const out = [];
  let d = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') d++;
    if (ch === ')') d--;
    if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
const FMT = {
  bg: (cs) => named(cs.backgroundColor),
  color: (cs) => named(cs.color),
  border: (cs) => (cs.borderTopStyle === 'none' || parseFloat(cs.borderTopWidth) === 0 ? '없음' : `${cs.borderTopWidth} ${named(cs.borderTopColor)}`),
  shadow: (cs) => {
    if (cs.boxShadow === 'none') return '없음';
    return splitShadow(cs.boxShadow)
      .map((sh) => {
        const col = /rgba?\([^)]+\)/.exec(sh)?.[0] ?? '';
        const nums = sh.replace(col, '').replace('inset', '').trim().split(/\s+/);
        const inset = /inset/.test(sh);
        if (inset && parseFloat(nums[3]) > 200) return `어두운 막 ${hex(col)}`;
        const len = nums.filter(Boolean).slice(0, 4);
        if (len.length === 4 && parseFloat(len[3]) === 0) len.pop();
        return `${inset ? '안쪽 ' : ''}${len.map((n) => (n === '0px' ? '0' : n)).join(' ')} ${named(col)}`;
      })
      .join('<br>');
  },
  move: (cs) => {
    if (cs.transform === 'none') return '제자리';
    const m = /matrix\(([^)]+)\)/.exec(cs.transform);
    if (!m) return cs.transform;
    const [a, , , , , f] = m[1].split(',').map(Number);
    const parts = [];
    if (f < 0) parts.push(`위로 ${-f}px`);
    if (f > 0) parts.push(`아래로 ${f}px`);
    if (Math.abs(a - 1) > 0.001) parts.push(`${a}배`);
    return parts.join(' · ') || '제자리';
  },
  ring: (cs) => (cs.outlineStyle === 'none' || parseFloat(cs.outlineWidth) === 0 ? '없음' : `${cs.outlineWidth} ${named(cs.outlineColor)} · ${cs.outlineOffset} 띄움`),
  shown: (cs) => (+cs.opacity > 0 ? '보임' : '숨음'),
  vis: (cs) => (cs.visibility === 'hidden' ? '숨음' : '보임'),
  // 크기는 transform(누름의 0.94배 등)을 빼고 잰다
  size: (cs, el) => `${el.offsetWidth} × ${el.offsetHeight}px`,
  height: (cs, el) => `${el.offsetHeight}px`,
  radius: (cs) => cs.borderTopLeftRadius,
  font: (cs) => `${cs.fontSize} / ${cs.fontWeight} ${/Black Han/.test(cs.fontFamily) ? 'display' : /Plex Mono/.test(cs.fontFamily) ? 'mono' : 'Pretendard'}`,
  opacity: (cs) => (+cs.opacity === 1 ? '100%' : `${Math.round(+cs.opacity * 100)}%`),
  pad: (cs) => [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join(' ').replace(/^(\S+) \1 \1 \1$/, '$1'),
};

async function measure() {
  await document.fonts.ready;
  for (const strip of document.querySelectorAll('.strip')) {
    const hosts = [...strip.querySelectorAll('.pv[data-col]')];
    const table = strip.querySelector('table.mt');
    const rows = JSON.parse(table.dataset.rows);
    const cmp = strip.hasAttribute('data-compare');
    table.tBodies[0].innerHTML = rows
      .map((r) => {
        const vals = hosts.map((h) => {
          const el = h.shadowRoot.querySelector(r.sel);
          return el ? FMT[r.kind](getComputedStyle(el), el) : '-';
        });
        return `<tr><th>${r.label}</th>${vals.map((v, i) => (cmp ? `<td>${v}</td>` : `<td class="${i && v === vals[0] ? 'same' : i ? 'chg' : ''}">${i && v === vals[0] ? '같음' : v}</td>`)).join('')}</tr>`;
      })
      .join('');
  }
}
// 숨은 탭의 표도 재려면 잠깐 보여야 한다
for (const s of document.querySelectorAll('.strip[hidden]')) s.hidden = false;
measure().then(() => {
  for (const item of document.querySelectorAll('.item')) item.querySelectorAll('.strip').forEach((s, i) => (s.hidden = i > 0));
});

// 탭
document.addEventListener('click', (e) => {
  const t = e.target.closest('.tabs [data-tab]');
  if (t) {
    const item = t.closest('.item');
    item.querySelectorAll('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', b === t));
    item.querySelectorAll('.strip').forEach((s) => (s.hidden = s.dataset.strip !== t.dataset.tab));
  }
  // 다시 보기: 미리보기 칸을 새로 그려 앱의 애니메이션을 처음부터 다시 돌린다
  const rp = e.target.closest('.replay');
  if (rp) {
    const host = rp.closest('figure').querySelector('.pv');
    host.shadowRoot.innerHTML = host.querySelector('template').innerHTML;
  }
  const c = e.target.closest('.copy');
  if (c) {
    navigator.clipboard?.writeText(c.nextElementSibling.textContent).then(() => {
      c.textContent = '복사했어요';
      setTimeout(() => (c.textContent = '복사'), 1400);
    });
  }
});

// 목차: 보고 있는 항목 표시
const links = new Map([...document.querySelectorAll('.toc a')].map((a) => [a.getAttribute('href').slice(1), a]));
const io = new IntersectionObserver(
  (es) => es.forEach((e) => e.isIntersecting && links.forEach((a, id) => a.classList.toggle('on', id === e.target.id))),
  { rootMargin: '-30% 0px -60% 0px' },
);
document.querySelectorAll('.item').forEach((el) => io.observe(el));

// 찾기: 항목 이름 · 규칙 · 클래스 · 토큰 글자로 거른다
const q = document.getElementById('dsFind');
q?.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('.item').forEach((it) => {
    const hit = !v || it.textContent.toLowerCase().includes(v);
    it.hidden = !hit;
    links.get(it.id)?.parentElement.toggleAttribute('hidden', !hit);
    if (hit) n++;
  });
  document.getElementById('dsFindN').textContent = v ? `${n}개 항목` : '';
});
