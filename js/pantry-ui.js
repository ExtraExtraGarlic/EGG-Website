/* Pantry Picker page: your list, the results, and the saved state. */
(function () {
  var P = window.EGGPantry, DATA = window.EGG_PANTRY;
  if (!P || !DATA || !document.getElementById('pk-form')) return;
  var prepared = P.prepare(DATA);
  var QUICK = ['Chicken thighs', 'Chicken breast', 'Ground beef', 'Pork shoulder', 'Chuck roast', 'Bacon', 'Eggs', 'Rice', 'Pasta', 'Potatoes', 'Tortillas', 'Heavy cream', 'Cheddar', 'Onions', 'Tomatoes', 'Lemons', 'Limes'];
  var CAT = { full_meals: 'Meals', sides: 'Sides', pizza: 'Pizza', breakfast: 'Breakfast', desserts: 'Desserts' };
  var STEP = 10;
  var state = { items: [], basics: true, max: 3 };
  var shown = {};

  var $ = function (id) { return document.getElementById(id); };
  var input = $('pk-input'), mine = $('pk-mine'), results = $('pk-results'), quick = $('pk-quick');

  try {
    var saved = JSON.parse(localStorage.getItem('egg-pantry') || 'null');
    if (saved && Array.isArray(saved.items)) {
      state.items = saved.items.filter(function (s) { return typeof s === 'string'; }).slice(0, 60);
      state.basics = saved.basics !== false;
      if ([1, 2, 3, 5].indexOf(saved.max) > -1) state.max = saved.max;
    }
  } catch (e) {}
  function save() { try { localStorage.setItem('egg-pantry', JSON.stringify(state)); } catch (e) {} }

  function has(label) { return state.items.some(function (x) { return x.toLowerCase() === label.toLowerCase(); }); }
  function add(label) {
    label = label.trim().replace(/\s+/g, ' ');
    if (!label || label.length > 60 || has(label) || state.items.length >= 60) return;
    state.items.push(label);
  }
  function remove(label) {
    state.items = state.items.filter(function (x) { return x.toLowerCase() !== label.toLowerCase(); });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function renderQuick() {
    quick.textContent = '';
    QUICK.forEach(function (q) {
      var b = el('button', 'pk-q', q);
      b.type = 'button';
      b.setAttribute('aria-pressed', has(q) ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (has(q)) remove(q); else add(q);
        shown = {}; render();
      });
      quick.appendChild(b);
    });
  }

  function renderMine(hits) {
    mine.textContent = '';
    state.items.forEach(function (label) {
      var li = el('li', 'pk-item');
      li.appendChild(el('span', null, label));
      if (hits && hits[label] === 0) li.appendChild(el('em', 'pk-none', 'No recipe uses this'));
      var x = el('button', 'pk-x', '\u00d7');
      x.type = 'button';
      x.setAttribute('aria-label', 'Remove ' + label);
      x.addEventListener('click', function () { remove(label); shown = {}; render(); });
      li.appendChild(x);
      mine.appendChild(li);
    });
    $('pk-empty').hidden = state.items.length > 0;
    $('pk-clear').hidden = state.items.length === 0;
    $('pk-count').textContent = state.items.length ? '(' + state.items.length + ')' : '';
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function card(r) {
    var li = el('li', 'pk-card');
    var top = el('div', 'pk-top');
    var a = el('a', 'pk-title', r.t);
    a.href = 'DRC_recipes_v13.html#' + r.s;
    top.appendChild(a);
    top.appendChild(el('span', 'pk-cat', CAT[r.c] || ''));
    li.appendChild(top);
    var have = el('p', 'pk-line');
    have.appendChild(el('b', null, 'You have: '));
    have.appendChild(document.createTextNode(r.used.join(', ')));
    li.appendChild(have);
    var miss = el('p', r.missing.length ? 'pk-line pk-miss' : 'pk-line pk-ok');
    miss.appendChild(el('b', null, 'Missing: '));
    if (!r.missing.length) miss.appendChild(document.createTextNode('nothing. You can cook this now.'));
    r.missing.forEach(function (m) { miss.appendChild(el('span', 'pk-gap', cap(m))); });
    li.appendChild(miss);
    return li;
  }

  function renderResults(found) {
    results.textContent = '';
    if (!state.items.length) {
      results.appendChild(el('p', 'pk-prompt', 'Add what you have to see what you can cook.'));
      return;
    }
    var groups = {};
    found.results.forEach(function (r) { (groups[r.missing.length] = groups[r.missing.length] || []).push(r); });
    var any = false;
    Object.keys(groups).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) {
      any = true;
      var list = groups[n];
      var sec = el('section', 'pk-group');
      var title = n === 0 ? 'Ready to cook' : (n === 1 ? 'Missing 1 thing' : 'Missing ' + n + ' things');
      var h = el('h2', null, title);
      h.appendChild(el('span', 'pk-n', String(list.length)));
      sec.appendChild(h);
      var ul = el('ul', 'pk-cards');
      var count = shown[n] || STEP;
      list.slice(0, count).forEach(function (r) { ul.appendChild(card(r)); });
      sec.appendChild(ul);
      if (list.length > count) {
        var more = el('button', 'pk-more', 'Show more (' + (list.length - count) + ' left)');
        more.type = 'button';
        more.addEventListener('click', function () { shown[n] = count + STEP; renderResults(found); });
        sec.appendChild(more);
      }
      results.appendChild(sec);
    });
    if (!any) {
      results.appendChild(el('p', 'pk-prompt', 'Nothing matches yet. Add more ingredients, or raise "Show recipes missing up to".'));
    }
  }

  function render() {
    save();
    renderQuick();
    var found = P.find(prepared, state.items, state.basics, state.max);
    renderMine(found.hits);
    renderResults(found);
    $('pk-basics').checked = state.basics;
    $('pk-max').value = String(state.max);
  }

  $('pk-form').addEventListener('submit', function (e) {
    e.preventDefault();
    P.parseItems(input.value).forEach(add);
    input.value = '';
    shown = {}; render(); input.focus();
  });
  $('pk-clear').addEventListener('click', function () { state.items = []; shown = {}; render(); input.focus(); });
  $('pk-basics').addEventListener('change', function (e) { state.basics = e.target.checked; shown = {}; render(); });
  $('pk-max').addEventListener('change', function (e) { state.max = parseInt(e.target.value, 10) || 3; shown = {}; render(); });

  var chips = $('pk-basics-chips');
  P.BASIC_LABELS.forEach(function (b) { chips.appendChild(el('li', null, b)); });

  render();
})();
