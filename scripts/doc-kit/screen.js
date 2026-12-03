(function () {
  // 캡처 탭: 같은 기능 안에서 무대와 범례를 함께 바꾼다
  document.querySelectorAll('.viewer').forEach(function (v) {
    v.querySelectorAll('.shot-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.dataset.shot;
        v.querySelectorAll('.shot-tab').forEach(function (t) {
          t.setAttribute('aria-selected', String(t === tab));
        });
        v.querySelectorAll('.stage, .legend').forEach(function (el) {
          el.hidden = el.dataset.shot !== key;
        });
      });
    });
  });

  // PC / 모바일: 모든 기능에 함께 적용
  function setDevice(dev) {
    document.body.classList.toggle('dev-mo', dev === 'mo');
    document.querySelectorAll('.device button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.dev === dev));
    });
  }
  document.querySelectorAll('.device button').forEach(function (b) {
    b.addEventListener('click', function () {
      setDevice(b.dataset.dev);
    });
  });

  // 정해야 할 것 모음 거르기 (본문의 거르기 버튼)
  document.querySelectorAll('main .filter button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('main .filter button').forEach(function (x) {
        x.setAttribute('aria-pressed', String(x === b));
      });
      document
        .querySelectorAll('.decide-table tbody tr')
        .forEach(function (tr) {
          var f = b.dataset.f;
          tr.hidden = f === 'done' ? !tr.classList.contains('is-done') : f !== 'all' && tr.dataset.tag !== f;
        });
    });
  });

  // 근거 줄 보기 (이 브라우저에만 기억)
  var box = document.getElementById('show-src');
  function setSrc(on) {
    document.body.classList.toggle('show-src', on);
    box.checked = on;
  }
  try {
    setSrc(localStorage.getItem('sd-show-src') === '1');
  } catch {
    // 저장소를 못 쓰는 브라우저: 기본값(숨김) 유지
  }
  box.addEventListener('change', function () {
    setSrc(box.checked);
    try {
      localStorage.setItem('sd-show-src', box.checked ? '1' : '0');
    } catch {
      // 저장하지 못해도 지금 화면에는 적용됨
    }
  });

  // 기능 찾기
  var find = document.getElementById('find');
  find.addEventListener('input', function () {
    var q = find.value.trim().toLowerCase();
    document.querySelectorAll('.side nav a').forEach(function (a) {
      a.hidden = q && a.textContent.toLowerCase().indexOf(q) < 0;
    });
    document.querySelectorAll('.nav-group').forEach(function (g) {
      g.hidden = !g.querySelector('a:not([hidden])');
    });
  });

})();

// 정해야 할 것: 모두 펼치기 / 모음 표에서 누르면 그 카드를 펼친 채로 이동
(function () {
  document.querySelectorAll('.open-all').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.closest('.decide')
        .querySelectorAll('details')
        .forEach(function (d) {
          d.open = open;
        });
      b.setAttribute('aria-expanded', String(open));
      b.textContent = open ? '모두 접기' : '모두 펼치기';
    });
  });
  function openTarget() {
    var el =
      location.hash &&
      document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var d = el && el.classList.contains('issue') && el.querySelector('details');
    if (d) d.open = true;
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();
})();

// 정해야 할 것 완료 체크 (이 브라우저에만 저장, 다시 누르면 되돌림)
(function () {
  var STORE = 'sd-done-v1';
  var done = {};
  try {
    (JSON.parse(localStorage.getItem(STORE) || '[]') || []).forEach(function (k) {
      done[k] = true;
    });
  } catch {
    // 저장소를 못 쓰면 빈 상태로 시작
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(Object.keys(done)));
    } catch {
      // 저장하지 못해도 지금 화면에는 적용됨
    }
  }
  function render() {
    document.querySelectorAll('input[data-key]').forEach(function (cb) {
      cb.checked = !!done[cb.dataset.key];
    });
    document.querySelectorAll('.issue[data-key], .decide-table tr[data-key]').forEach(function (el) {
      el.classList.toggle('is-done', !!done[el.dataset.key]);
    });
    var left = { open: 0, check: 0 };
    var nDone = 0;
    document.querySelectorAll('.issue[data-key]').forEach(function (el) {
      if (done[el.dataset.key]) nDone++;
      else left[el.dataset.tag]++;
    });
    document.querySelectorAll('[data-count]').forEach(function (dd) {
      var k = dd.dataset.count;
      dd.textContent = k === 'done' ? nDone : left[k];
    });
    document.querySelectorAll('.decide').forEach(function (sec) {
      var all = sec.querySelectorAll('.issue').length;
      var rest = sec.querySelectorAll('.issue:not(.is-done)').length;
      var c = sec.querySelector('.decide-count');
      if (c) c.textContent = rest === all ? String(all) : rest + ' / ' + all + ' 남음';
    });
    document.querySelectorAll('.ndot[data-pid]').forEach(function (dot) {
      var art = document.getElementById(dot.dataset.pid);
      var rest = art ? art.querySelectorAll('.issue:not(.is-done)').length : 0;
      dot.textContent = rest === 0 ? '✓' : rest;
      dot.classList.toggle('zero', rest === 0);
      dot.title = rest === 0 ? '모두 완료' : '남은 정해야 할 것 ' + rest + '개';
    });
  }
  document.addEventListener('change', function (e) {
    var cb = e.target;
    if (!cb.matches || !cb.matches('input[data-key]')) return;
    if (cb.checked) done[cb.dataset.key] = true;
    else delete done[cb.dataset.key];
    save();
    render();
  });
  var hide = document.getElementById('hide-done');
  if (hide) {
    hide.addEventListener('change', function () {
      document.body.classList.toggle('hide-done-on', hide.checked);
    });
  }
  render();
})();

