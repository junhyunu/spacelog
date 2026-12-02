// 서비스 정책 문서의 찾기 · 문장 복사 · 목차 강조. 데이터 없이 문서 안의 글만 쓴다.
(function () {
  const rules = [...document.querySelectorAll('.pr')];
  const topics = [...document.querySelectorAll('section.topic[id]')];
  const inp = document.getElementById('pFind');
  const n = document.getElementById('pFindN');

  // 찾기: 규칙 글에 그 말이 있는 것만 남긴다. 규칙이 다 빠진 주제는 숨긴다
  inp?.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    let c = 0;
    for (const r of rules) {
      const on = !q || r.textContent.toLowerCase().includes(q);
      r.hidden = !on;
      if (on && q) c++;
    }
    for (const t of topics) {
      const rs = t.querySelectorAll('.pr');
      if (rs.length) t.hidden = !!q && [...rs].every((r) => r.hidden);
    }
    n.textContent = q ? `${c}개 규칙` : '';
  });

  // 문장 복사: "항목: 정책" 한 줄
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.cp');
    if (!b) return;
    const r = b.closest('.pr');
    const t = `${r.querySelector('h3').textContent}: ${r.querySelector('.pol').textContent}`;
    const done = () => {
      b.textContent = '복사됨';
      setTimeout(() => (b.textContent = '문장 복사'), 1400);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => {});
  });

  // 목차: 지금 보고 있는 주제를 강조한다
  const links = new Map([...document.querySelectorAll('.toc a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          for (const a of links.values()) a.classList.remove('on');
          links.get(e.target.id)?.classList.add('on');
        }
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    topics.forEach((t) => io.observe(t));
  }
})();
