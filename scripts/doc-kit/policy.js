(function () {
  // 근거 보기 (이 브라우저에만 기억)
  var box = document.getElementById('show-src');
  try {
    box.checked = localStorage.getItem('sp-src') === '1';
  } catch (e) {
    // 기억하지 못해도 동작은 함
  }
  function src() {
    document.body.classList.toggle('show-src', box.checked);
  }
  box.addEventListener('change', function () {
    src();
    try {
      localStorage.setItem('sp-src', box.checked ? '1' : '0');
    } catch (e) {
      // 무시
    }
  });
  src();

  // 상태 거르기 + 찾기: 규칙 한 줄, 질문 하나가 단위
  var f = 'all';
  var find = document.getElementById('find');
  var countEl = document.getElementById('find-count');
  function apply() {
    var q = find.value.trim().toLowerCase();
    var shown = 0;
    document.querySelectorAll('.topic').forEach(function (sec) {
      // 모아 보기(카드가 없는 판): 찾거나 거르는 동안만 숨긴다. spaceLog: 옮긴 것 · 바뀐 것도 모아 보기다
      if (sec.classList.contains('kind-sum-sec')) {
        sec.hidden = !!q || f !== 'all';
        return;
      }
      var any = false;
      sec.querySelectorAll('.card').forEach(function (card) {
        // 제목·요약에 맞으면 규칙 전부, 규칙에 맞으면 그 규칙만, 예외·개발 참고 등에만 맞으면 규칙 전부
        var has = function (el) {
          // 요약(.card-sum)이 없는 카드도 있다
          return !!el && el.textContent.toLowerCase().indexOf(q) >= 0;
        };
        var rules = card.querySelectorAll('.rule');
        var headHit =
          !q ||
          has(card.querySelector('.card-head')) ||
          has(card.querySelector('.card-sum'));
        var ruleHits = q ? Array.prototype.filter.call(rules, has).length : 0;
        var restHit = q && !headHit && !ruleHits && has(card);
        var vis = 0;
        rules.forEach(function (r) {
          var ok =
            (f === 'all' || r.dataset.st === f) &&
            (headHit || restHit || has(r));
          r.hidden = !ok;
          if (ok) vis++;
        });
        card.hidden = !vis;
        if (vis) {
          any = true;
          shown += vis;
        }
      });
      sec.querySelectorAll('.qa').forEach(function (li) {
        var ok =
          (f === 'all' || li.dataset.st === f) &&
          (!q || li.textContent.toLowerCase().indexOf(q) >= 0);
        li.hidden = !ok;
        if (ok) {
          any = true;
          shown++;
        }
      });
      sec.querySelectorAll('.qa-wrap').forEach(function (w) {
        w.hidden = !w.querySelector('.qa:not([hidden])');
      });
      sec.hidden = !any;
    });
    var active = q || f !== 'all';
    countEl.hidden = !active;
    countEl.textContent = shown ? shown + '개 보임' : '맞는 항목이 없어요';
  }
  // 상태 거르기: 찾기 칸 옆 드롭다운 (#st-filter)
  var stSel = document.getElementById('st-filter');
  if (stSel) {
    stSel.addEventListener('change', function () {
      f = stSel.value;
      apply();
    });
  }
  find.addEventListener('input', apply);
})();

