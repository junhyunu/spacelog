// 내부 문서 공통 동작: 라이트·다크, 좁은 화면 목차, 지금 읽는 곳 표시, 링크 복사
(function () {
  var root = document.documentElement;
  var themeKey = root.dataset.themeKey || 'doc-theme';

  // 라이트 / 다크 (이 브라우저에만 기억)
  document.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-theme-set');
      root.dataset.theme = t;
      try {
        localStorage.setItem(themeKey, t);
      } catch (e) {
        // 저장하지 못해도 지금 화면에는 적용됨
      }
    });
  });

  // 좁은 화면 목차 펼치기
  var side = document.querySelector('.side');
  var navBtn = document.querySelector('.nav-toggle');
  if (side && navBtn) {
    navBtn.addEventListener('click', function () {
      var open = side.classList.toggle('open');
      navBtn.setAttribute('aria-expanded', String(open));
      navBtn.textContent = open ? '목차 접기' : '목차 펼치기';
    });
    side.querySelectorAll('nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (side.classList.contains('open')) navBtn.click();
      });
    });
  }

  // 지금 읽는 곳을 목차에 표시
  var links = {};
  document.querySelectorAll('.side nav a[href^="#"]').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  // 목차가 길면 지금 항목이 목차 상자 밖으로 나간다. 그때만 목차(nav)를 굴려 보이게 한다.
  // 목차만 따로 스크롤되므로(넓은 화면 · 좁은 화면에서 펼친 목차 모두) 상자는 늘 nav.
  // 본문 스크롤은 건드리지 않는다 (scrollIntoView는 본문까지 움직여서 쓰지 않음)
  var reduce =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function keepVisible(a) {
    var box = document.getElementById('nav');
    if (!box || box.scrollHeight <= box.clientHeight || !a.offsetParent) return;
    var b = box.getBoundingClientRect();
    var r = a.getBoundingClientRect();
    var pad = 48;
    if (r.top >= b.top + pad && r.bottom <= b.bottom - pad) return;
    var to = box.scrollTop + (r.top - b.top) - box.clientHeight / 3;
    box.scrollTo({
      top: Math.max(0, to),
      behavior: reduce ? 'auto' : 'smooth',
    });
  }
  if ('IntersectionObserver' in window) {
    var cur = null;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var a = links[en.target.id];
          if (!a || a === cur) return;
          if (cur) cur.removeAttribute('aria-current');
          a.setAttribute('aria-current', 'true');
          cur = a;
          keepVisible(a);
        });
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    Object.keys(links).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  // 링크 복사: data-anchor가 있는 제목 옆 버튼
  function copyText(t, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(t).then(done, function () {
        fallback(t, done);
      });
    } else fallback(t, done);
  }
  function fallback(t, done) {
    var ta = document.createElement('textarea');
    ta.value = t;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } catch (e) {
      // 복사하지 못하면 주소창의 # 링크를 쓴다
    }
    document.body.removeChild(ta);
  }
  document.querySelectorAll('[data-anchor]').forEach(function (h) {
    var id = h.getAttribute('data-anchor');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'anchor';
    b.textContent = '링크';
    b.setAttribute('aria-label', '이 항목 링크 복사');
    b.addEventListener('click', function () {
      var url = location.href.split('#')[0] + '#' + id;
      copyText(url, function () {
        b.textContent = '복사됨';
        b.classList.add('copied');
        history.replaceState(null, '', '#' + id);
        setTimeout(function () {
          b.textContent = '링크';
          b.classList.remove('copied');
        }, 1600);
      });
    });
    h.appendChild(b);
  });

  // 좁은 화면 표: 3칸 이상인 표는 칸마다 머리글을 이름표(data-l)로 달아 둔다. 600px 이하에서 한 줄씩 세로로 쌓인다 (kit.css .stackable)
  // 이미 자기 방식으로 쌓는 표(팀 규칙의 .files·.ov)는 건드리지 않는다
  document.querySelectorAll('main table').forEach(function (t) {
    if (t.classList.contains('files') || t.classList.contains('ov')) return;
    var heads = t.querySelectorAll('thead th');
    if (heads.length < 3) return;
    var names = Array.prototype.map.call(heads, function (h) {
      return h.textContent.trim();
    });
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (cell, i) {
        if (!cell.hasAttribute('data-l') && names[i])
          cell.setAttribute('data-l', names[i]);
      });
    });
    t.classList.add('stackable');
  });

  // 옆으로 넘치는 그림·표: '옆으로 밀어 보기' 안내 + 오른쪽 끝 흐림. 끝까지 밀면 흐림을 뗀다
  var scrollers = document.querySelectorAll('main .diagram, main .tbl');
  function markScroll(el) {
    var can = el.scrollWidth > el.clientWidth + 2;
    el.classList.toggle('can-scroll', can);
    el.classList.toggle(
      'at-end',
      el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    );
    var hint = el.nextElementSibling;
    if (hint && hint.classList.contains('scroll-hint')) hint.hidden = !can;
  }
  scrollers.forEach(function (el) {
    var hint = document.createElement('p');
    hint.className = 'scroll-hint';
    hint.hidden = true;
    hint.textContent = '옆으로 밀어서 더 보기 →';
    el.insertAdjacentElement('afterend', hint);
    el.addEventListener(
      'scroll',
      function () {
        markScroll(el);
      },
      { passive: true },
    );
    markScroll(el);
  });
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      scrollers.forEach(markScroll);
    }, 150);
  });
})();

