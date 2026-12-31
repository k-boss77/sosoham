/* 소소햄의 살림·가전 한 칸 — 링크 모음 (data/links.json 렌더 + 실시간 검색) */
(function () {
  'use strict';

  var DATA_URL = 'data/links.json';
  var input = document.getElementById('searchInput');
  var clearBtn = document.getElementById('clearBtn');
  var listEl = document.getElementById('cardList');
  var emptyEl = document.getElementById('emptyState');
  var errorEl = document.getElementById('loadError');
  var statusEl = document.getElementById('resultStatus');

  var state = [];          // [{ el, item, hay }]
  var numberSet = {};      // { 0: true, 1: true, 2: true }
  var groups = [];         // [{ el, items }] — section 라벨(예: 지난 추천 모음)과 그 아래 카드들

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function highlight(el, text, tokens) {
    // 다시 그리기 전에 이전 하이라이트를 비운다(중복 방지)
    el.textContent = '';
    // 토큰이 없으면 통째로 텍스트 노드
    if (!tokens.length) { el.textContent = text; return; }
    var lower = text.toLowerCase();
    var ranges = [];
    tokens.forEach(function (t) {
      var from = 0, i;
      while ((i = lower.indexOf(t, from)) !== -1) {
        ranges.push([i, i + t.length]);
        from = i + t.length;
      }
    });
    if (!ranges.length) { el.textContent = text; return; }
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) { last[1] = Math.max(last[1], r[1]); }
      else merged.push([r[0], r[1]]);
    });
    var pos = 0;
    merged.forEach(function (r) {
      if (r[0] > pos) el.appendChild(document.createTextNode(text.slice(pos, r[0])));
      var mark = document.createElement('mark');
      mark.className = 'hl';
      mark.textContent = text.slice(r[0], r[1]);
      el.appendChild(mark);
      pos = r[1];
    });
    if (pos < text.length) el.appendChild(document.createTextNode(text.slice(pos)));
  }

  function buildCard(item) {
    var li = document.createElement('li');
    li.className = 'card';

    var a = document.createElement('a');
    a.className = 'card-link';
    a.href = item.url;
    a.target = '_blank';
    a.rel = (item.rel === 'sponsored')
      ? 'sponsored nofollow noopener noreferrer'
      : 'noopener noreferrer';
    a.setAttribute('aria-label', item.number + '. ' + item.title + ' — ' + item.desc + ' (새 창)');

    var img = document.createElement('img');
    img.className = 'thumb';
    img.src = item.thumb;
    img.alt = item.thumbAlt || '';
    img.width = 54;
    img.height = 54;
    img.loading = 'eager';
    img.decoding = 'async';
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; });

    var textBox = document.createElement('div');
    textBox.className = 'card-text';

    var title = document.createElement('p');
    title.className = 'card-title';
    var num = document.createElement('span');
    num.className = 'card-num';
    num.textContent = item.number + '.';
    title.appendChild(num);
    title.appendChild(document.createTextNode(' '));
    var nameSpan = document.createElement('span');
    nameSpan.className = 'card-name';
    title.appendChild(nameSpan);

    var desc = document.createElement('p');
    desc.className = 'card-desc';

    textBox.appendChild(title);
    textBox.appendChild(desc);
    a.appendChild(img);
    a.appendChild(textBox);
    li.appendChild(a);
    listEl.appendChild(li);

    return { el: li, item: item, nameEl: nameSpan, descEl: desc, hay: norm([item.number, item.title, item.desc, (item.keywords || []).join(' ')].join(' ')) };
  }

  function tokensOf(query) {
    return norm(query).split(' ').filter(Boolean);
  }

  function tokenMatches(entry, token) {
    var item = entry.item;
    if (/^\d{1,2}$/.test(token)) {
      var n = parseInt(token, 10);
      if (numberSet[n]) {
        return parseInt(item.number, 10) === n;
      }
      // 번호대에 없는 숫자(예: 60)는 상품명·설명에서 찾는다
      return entry.hay.indexOf(token) !== -1;
    }
    return entry.hay.indexOf(token) !== -1;
  }

  function applyFilter() {
    var query = input.value || '';
    var tokens = tokensOf(query);
    var visible = 0;

    state.forEach(function (entry) {
      var ok = tokens.length === 0 || tokens.every(function (t) { return tokenMatches(entry, t); });
      entry.el.hidden = !ok;
      if (ok) {
        visible++;
        highlight(entry.nameEl, entry.item.title, tokens);
        highlight(entry.descEl, entry.item.desc, tokens);
      }
    });

    // 구역 라벨은 그 아래 카드가 하나라도 보일 때만 표시
    groups.forEach(function (g) {
      var any = g.items.some(function (entry) { return !entry.el.hidden; });
      g.el.hidden = !any;
    });

    clearBtn.hidden = query.length === 0;
    emptyEl.hidden = !(tokens.length > 0 && visible === 0);

    if (!tokens.length) {
      statusEl.textContent = '전체 ' + state.length + '개 링크';
    } else if (visible === 0) {
      statusEl.textContent = '검색 결과가 없습니다';
    } else {
      statusEl.textContent = state.length + '개 중 ' + visible + '개 표시';
    }

    // 검색어를 주소에 남겨 새로고침·공유해도 같은 결과가 보이게
    if (window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (tokens.length) url.searchParams.set('q', query.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url.toString());
    }
  }

  function render(data) {
    var items = (data && data.items) || [];
    listEl.innerHTML = '';
    state = [];
    groups = [];

    var numbers = {};
    var currentGroup = null;
    items.forEach(function (item) {
      if (item.section) {
        var label = document.createElement('li');
        label.className = 'section-label';
        label.setAttribute('role', 'presentation');
        label.textContent = item.section;
        listEl.appendChild(label);
        currentGroup = { el: label, items: [] };
        groups.push(currentGroup);
      }
      var entry = buildCard(item);
      state.push(entry);
      if (currentGroup) currentGroup.items.push(entry);
      numbers[parseInt(item.number, 10)] = true;
    });
    numberSet = numbers;

    var q = new URLSearchParams(window.location.search).get('q');
    if (q) input.value = q;
    applyFilter();
  }

  function load() {
    fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(render)
      .catch(function (err) {
        errorEl.hidden = false;
        statusEl.textContent = '목록을 불러오지 못했습니다';
        if (window.console) console.error('[linkhub] load failed:', err);
      });
  }

  input.addEventListener('input', applyFilter);
  clearBtn.addEventListener('click', function () {
    input.value = '';
    applyFilter();
    input.focus();
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) {
      input.value = '';
      applyFilter();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
    }
  });

  load();
})();
