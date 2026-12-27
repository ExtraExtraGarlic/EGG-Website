/* What can I make? Matches the ingredients you have against every recipe. */
(function (root) {
  var STOP = {};
  ('fresh freshly dried dry large small medium big whole boneless skinless raw cooked chopped diced minced sliced grated shredded crushed softened melted cold warm hot room temperature frozen canned plain pure real good quality extra virgin light sodium unsalted salted sweet finely roughly thinly a an the of to for and or your favorite store bought homemade packed about plus more few pinch dash handful drained rinsed peeled seeded trimmed cut into pieces chunks strips cubes cubed halved quartered tbsp tsp cup lb oz ml low fat free non full double single fine coarse kosher sea pink himalayan flaky all purpose in on with without any kind from the ice lukewarm optional divided separated beaten whisked packaged jarred bottled mild hot spicy')
    .split(' ').forEach(function (w) { STOP[w] = 1; });
  var KEEP_ON_EXTRA = { ground: 1 };
  var LEAF = { leaves: 'leaf', loaves: 'loaf', halves: 'half', knives: 'knife' };

  var IMPLY = {};
  function imply(list, extra) { list.split(' ').forEach(function (w) { IMPLY[w] = (IMPLY[w] || []).concat(extra.split(' ')); }); }
  imply('chuck ribeye sirloin brisket steak flank skirt strip tenderloin', 'beef');
  imply('thigh drumstick wing drumette', 'chicken');
  imply('pancetta guanciale prosciutto butt', 'pork');
  imply('cheddar mozzarella parmesan parmigiano reggiano pecorino romano gruyere fontina jack oaxaca cotija queso feta ricotta burrata provolone gouda colby asiago mascarpone halloumi', 'cheese');
  imply('macaroni cavatappi penne rigatoni spaghetti fettuccine pappardelle tagliatelle linguine rotini orzo ziti lasagna', 'pasta');

  var PROD = {};
  'broth stock bouillon seasoning powder sauce paste juice oil cheese coconut almond peanut vinegar wine noodle flake extract syrup starch flour zest spice rub cereal evaporated condensed'.split(' ').forEach(function (w) { PROD[w] = 1; });

  var SYN = [
    [/\b(chilies|chiles|chilis|chillies|chillis)\b/g, 'chili'],
    [/\b(scallions?|spring onions?)\b/g, 'green onion'],
    [/\bmayo\b/g, 'mayonnaise'],
    [/\byoghurt\b/g, 'yogurt'],
    [/\bgarbanzos?\b/g, 'chickpea'],
    [/\bcapsicums?\b/g, 'bell pepper'],
    [/\bhamburger( meat)?\b/g, 'ground beef'],
    [/\bboston butt\b/g, 'pork shoulder'],
    [/\bparm\b/g, 'parmesan'],
    [/\bgreen onions\b/g, 'green onion']
  ];

  function clean(s) {
    s = String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    s = s.replace(/\([^)]*\)/g, ' ');
    SYN.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return s;
  }
  function stem(w) {
    if (LEAF[w]) return LEAF[w];
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(oes|ses|ches|shes|xes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(s, dropExtra) {
    var out = [], seen = {};
    clean(s).split(/[^a-z]+/).forEach(function (w) {
      if (!w || w.length < 2) return;
      w = stem(w);
      if (STOP[w]) return;
      if (dropExtra && (w === 'ground' || w === 'dried' || w === 'fresh' || w === 'whole')) return;
      if (!seen[w]) { seen[w] = 1; out.push(w); }
    });
    return out;
  }
  function expand(toks) {
    var out = toks.slice(), seen = {};
    toks.forEach(function (t) { seen[t] = 1; });
    toks.forEach(function (t) {
      (IMPLY[t] || []).forEach(function (e) { if (!seen[e]) { seen[e] = 1; out.push(e); } });
    });
    if (seen.short && seen.rib && !seen.beef) out.push('beef');
    return out;
  }

  /* Basics assumed on hand. Each entry is a set of tokens (ground, dried and fresh are dropped). */
  var BASIC_SETS = [
    'salt', 'pepper', 'black pepper', 'white pepper', 'garlic', 'garlic clove', 'garlic powder', 'granulated garlic',
    'onion powder', 'granulated onion', 'vanilla', 'vanilla extract', 'vanilla paste', 'vanilla bean paste', 'water',
    'oil', 'olive oil', 'vegetable oil', 'canola oil', 'neutral oil', 'avocado oil', 'cooking oil', 'butter',
    'flour', 'sugar', 'granulated sugar', 'brown sugar', 'baking soda', 'baking powder', 'cumin', 'oregano',
    'paprika', 'smoked paprika', 'bay leaf', 'cinnamon', 'thyme', 'chili flake', 'red pepper flake', 'chili flakes'
  ].map(function (s) { return tokens(s, true).sort().join(' '); });
  var BASIC_LABELS = ['Salt', 'Pepper', 'Garlic, fresh and powder', 'Onion powder', 'Vanilla', 'Water', 'Cooking oil and olive oil', 'Butter', 'Flour', 'Sugar and brown sugar', 'Baking soda and baking powder', 'Cumin', 'Oregano', 'Paprika', 'Bay leaves', 'Cinnamon', 'Thyme', 'Chili flakes'];

  function isBasic(name) {
    var segs = clean(name).split(/,|\+|\band\b|\bor\b|\//);
    var any = false;
    for (var i = 0; i < segs.length; i++) {
      var t = tokens(segs[i], true);
      if (!t.length) continue;
      if (BASIC_SETS.indexOf(t.sort().join(' ')) < 0) return false;
      any = true;
    }
    return any;
  }

  function matches(userToks, ingToks) {
    var i, ing = {};
    for (i = 0; i < ingToks.length; i++) ing[ingToks[i]] = 1;
    var usr = {};
    for (i = 0; i < userToks.length; i++) usr[userToks[i]] = 1;
    for (i = 0; i < userToks.length; i++) if (!ing[userToks[i]]) return false;
    for (i = 0; i < ingToks.length; i++) if (PROD[ingToks[i]] && !usr[ingToks[i]]) return false;
    return true;
  }

  function prepare(data) {
    return data.map(function (r) {
      return {
        s: r.s, t: r.t, c: r.c,
        i: r.i.map(function (raw) {
          var opt = raw.charAt(0) === '?';
          var name = opt ? raw.slice(1) : raw;
          return { name: name, opt: opt, tok: expand(tokens(name)), basic: isBasic(name) };
        })
      };
    });
  }

  function parseItems(text) {
    return String(text).split(/[,\n;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function find(prepared, items, basicsOn, maxMissing) {
    var users = items.map(function (label) { return { label: label, tok: expand(tokens(label)) }; })
      .filter(function (u) { return u.tok.length; });
    var hits = {};
    users.forEach(function (u) { hits[u.label] = 0; });
    var out = [];
    prepared.forEach(function (r) {
      var usedSet = {}, missing = [], seenMiss = {};
      r.i.forEach(function (ing) {
        var got = false;
        users.forEach(function (u) {
          if (matches(u.tok, ing.tok)) { usedSet[u.label] = 1; got = true; }
        });
        if (got || ing.opt || (basicsOn && ing.basic)) return;
        var k = ing.name.toLowerCase();
        if (!seenMiss[k]) { seenMiss[k] = 1; missing.push(ing.name); }
      });
      var used = Object.keys(usedSet);
      if (!used.length) return;
      used.forEach(function (l) { hits[l]++; });
      if (missing.length <= maxMissing) out.push({ s: r.s, t: r.t, c: r.c, used: used, missing: missing });
    });
    out.sort(function (a, b) {
      return a.missing.length - b.missing.length || b.used.length - a.used.length || (a.t < b.t ? -1 : 1);
    });
    return { results: out, hits: hits };
  }

  var api = { prepare: prepare, find: find, parseItems: parseItems, tokens: tokens, isBasic: isBasic, BASIC_LABELS: BASIC_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EGGPantry = api;
})(this);
