/* SNAKD games: My SNAKD Shop. Run your own SNAKD shop: decorate it, choose the menu and prices,
   upgrade recipes with ingredients, hire staff and serve customers. Saved on this device only.
   Original art drawn in code (2.5D / isometric). Needs kit.js. */
(function () {
  'use strict';
  var K = window.SNK; if (!K) return;
  var tr = K.tr, L = K.L, el = K.el, stage = K.stage, play = K.play;
  var d = document;
  var SAVE = 'snakd_shop', PRIZE_LEVEL = 15, MAX_LEVEL = 30;

  /* ================= game data ================= */
  // ingredients (emoji are only used in the HTML panels)
  var ING = {
    kernels: ['🌽', 'ذرة فشار', 'Popcorn kernels'], salt: ['🧂', 'ملح', 'Salt'], butter: ['🧈', 'زبدة', 'Butter'],
    caramel: ['🍯', 'كراميل', 'Caramel'], cheese: ['🧀', 'جبنة', 'Cheese'], spice: ['🌶️', 'بهارات', 'Spices'],
    choc: ['🍫', 'شوكولاتة', 'Chocolate'], chips: ['🔺', 'رقائق تورتيا', 'Tortilla chips'], chicken: ['🍗', 'دجاج', 'Chicken'],
    potato: ['🥔', 'بطاطس', 'Potatoes'], lemon: ['🍋', 'ليمون', 'Lemons'], milk: ['🥛', 'حليب', 'Milk'],
    ice: ['🧊', 'ثلج', 'Ice'], corn: ['🌽', 'ذرة حلوة', 'Sweet corn'], onion: ['🧅', 'بصل', 'Onions']
  };
  var ING_IDS = Object.keys(ING);
  function ingName(k) { return L === 'ar' ? ING[k][1] : ING[k][2]; }
  // stations cook the dishes; every dish needs its station in the shop
  var ST = { pop: [tr('مكينة فشار', 'Popcorn machine')], fry: [tr('قلاية', 'Fryer')], drink: [tr('بار مشروبات', 'Drinks bar')], grill: [tr('شواية', 'Grill')] };
  // the real SNAKD menu (names and photos from the site); prices here are game coins, not real prices
  var DISH = [
    ['salt-popcorn', 'فشار ملح', 'Salt Popcorn', 'pop', 1, 12, ['kernels', 'salt', 'butter']],
    ['caramel-popcorn', 'فشار كراميل', 'Caramel Popcorn', 'pop', 1, 15, ['kernels', 'caramel', 'butter']],
    ['cheese-popcorn', 'فشار جبنة', 'Cheese Popcorn', 'pop', 2, 15, ['kernels', 'cheese', 'butter']],
    ['pink-lemonade-slush', 'بينك ليمونيد سلاش', 'Pink Lemonade Slush', 'drink', 3, 12, ['lemon', 'ice']],
    ['mix-popcorn', 'فشار مكس', 'Mix Popcorn', 'pop', 4, 18, ['kernels', 'caramel', 'cheese']],
    ['pizza-popcorn', 'فشار بيتزا', 'Pizza Popcorn', 'pop', 5, 17, ['kernels', 'spice', 'cheese']],
    ['onion-rings', 'حلقات بصل', 'Onion Rings', 'fry', 6, 16, ['onion', 'spice']],
    ['zingy-fries', 'بطاطس زينجي', 'Zingy Fries', 'fry', 7, 16, ['potato', 'spice', 'salt']],
    ['hot-chocolate', 'هوت شوكلت', 'Hot Chocolate', 'drink', 8, 14, ['choc', 'milk']],
    ['doritos-popcorn', 'فشار دوريتوس', 'Doritos Popcorn', 'pop', 9, 19, ['kernels', 'chips', 'spice']],
    ['mozzarella-sticks', 'أصابع موزاريلا', 'Mozzarella Sticks', 'fry', 10, 18, ['cheese', 'milk', 'spice']],
    ['nachos', 'ناتشوز يور واي', 'Nachos Your Way', 'fry', 11, 22, ['chips', 'cheese', 'spice']],
    ['smoked-sweet-corn', 'ذرة حلوة مدخّنة', 'Smoked Sweet Corn', 'grill', 12, 16, ['corn', 'butter', 'salt']],
    ['boneless-6', 'بونلس 6 قطع', 'Boneless Wings, 6 pcs', 'fry', 13, 26, ['chicken', 'spice', 'salt']],
    ['cheetos-loaded-fries', 'بطاطس محمّلة بالشيتوس', 'Cheetos Loaded Fries', 'fry', 14, 24, ['potato', 'cheese', 'spice']],
    ['boneless-10', 'بونلس 10 قطع', 'Boneless Wings, 10 pcs', 'fry', 17, 34, ['chicken', 'spice', 'butter']]
  ].map(function (a) { return { id: a[0], name: L === 'ar' ? a[1] : a[2], st: a[3], lvl: a[4], base: a[5], ing: a[6] }; });
  var DISH_BY = {}; DISH.forEach(function (x) { DISH_BY[x.id] = x; });
  var Q_COST = [0, 0, 2, 3, 5, 8];   // ingredients of each kind to reach quality q
  var Q_MAX = 5;
  // things you can buy and place; kind: station | seat | decor | rug
  var ITEMS = {
    pop: { kind: 'station', st: 'pop', price: 150, lvl: 1, name: ST.pop[0] },
    drink: { kind: 'station', st: 'drink', price: 300, lvl: 3, name: ST.drink[0] },
    fry: { kind: 'station', st: 'fry', price: 400, lvl: 6, name: ST.fry[0] },
    grill: { kind: 'station', st: 'grill', price: 600, lvl: 12, name: ST.grill[0] },
    table: { kind: 'seat', price: 60, lvl: 1, name: tr('طاولة وكرسي', 'Table & stool') },
    tableG: { kind: 'seat', price: 140, lvl: 7, name: tr('طاولة ذهبية', 'Golden table'), decor: 3 },
    plant: { kind: 'decor', price: 40, lvl: 1, decor: 2, name: tr('نبتة', 'Plant') },
    rug: { kind: 'rug', price: 50, lvl: 1, decor: 2, name: tr('سجادة', 'Rug') },
    lamp: { kind: 'decor', price: 80, lvl: 2, decor: 3, name: tr('أباجورة', 'Lamp') },
    neon: { kind: 'decor', price: 200, lvl: 2, decor: 6, name: tr('لوحة سناكد مضيئة', 'SNAKD neon sign') },
    arcade: { kind: 'decor', price: 300, lvl: 4, decor: 8, name: tr('جهاز ألعاب', 'Arcade machine') },
    jukebox: { kind: 'decor', price: 250, lvl: 6, decor: 7, name: tr('جوكبوكس', 'Jukebox') },
    cactus: { kind: 'decor', price: 90, lvl: 5, decor: 3, name: tr('صبّار', 'Cactus') },
    palm: { kind: 'decor', price: 220, lvl: 9, decor: 6, name: tr('نخلة صغيرة', 'Little palm') },
    statue: { kind: 'decor', price: 800, lvl: 10, decor: 15, name: tr('تمثال سناكد', 'SNAKD statue') }
  };
  var ITEM_ORDER = ['table', 'pop', 'drink', 'fry', 'grill', 'tableG', 'plant', 'rug', 'lamp', 'neon', 'cactus', 'arcade', 'jukebox', 'palm', 'statue'];
  var FLOORS = [['#F6E3C8', '#EBCDA6', 0, 0], ['#F3F0EA', '#D9D2C7', 2, 120], ['#E9B9A0', '#D99C80', 4, 150], ['#3A2A25', '#2C1F1B', 8, 250], ['#FDEEE3', '#F1A101', 12, 400]];
  var WALLS = [['#B80106', '#8E0004', 0, 0], ['#FDEEE3', '#EBD3C0', 2, 120], ['#F1A101', '#C98500', 5, 160], ['#2E2A2A', '#1E1B1B', 8, 250], ['#E8D9F0', '#CDB8DC', 11, 200]];
  var SIZES = [[6, 1, 0], [7, 4, 500], [8, 8, 1200], [9, 13, 2500], [10, 20, 5000]];
  var STAFF = { chef: [tr('شيف', 'Chef'), 0], waiter: [tr('ويتر', 'Waiter'), 2], cleaner: [tr('منظّف', 'Cleaner'), 3] };
  function staffMax(role, lvl) { return role === 'chef' ? 1 + Math.floor(lvl / 5) : role === 'waiter' ? 1 + Math.floor(lvl / 8) : (lvl >= 3 ? 1 + Math.floor(lvl / 12) : 0); }
  function hireCost(role, n) { return [200, 350, 600, 900, 1300][Math.min(4, n)] + (role === 'chef' ? 0 : -50); }
  function need(lvl) { return Math.round(60 + 25 * Math.pow(lvl, 1.35)); }   // XP from level lvl to lvl+1
  function slots(lvl) { return Math.min(8, 2 + Math.floor(lvl / 3)); }
  // popcorn facts for the daily question (all true)
  var QUIZ = [
    [tr('ليش البوب كورن يفقع؟', 'Why does popcorn pop?'), [tr('الماء اللي داخل الحبة يصير بخار', 'Water inside the kernel turns to steam'), tr('فيه هواء مضغوط من المصنع', 'Factory-pressed air inside'), tr('بسبب الملح', 'Because of the salt')], 0],
    [tr('البوب كورن نوع من…', 'Popcorn is a type of…'), [tr('الأرز', 'Rice'), tr('الذرة', 'Corn'), tr('القمح', 'Wheat')], 1],
    [tr('وين فرع سناكد؟', 'Where is the SNAKD branch?'), [tr('المروج، الرياض', 'Al Muruj, Riyadh'), tr('جدة', 'Jeddah'), tr('الدمام', 'Dammam')], 0],
    [tr('شكل البوب كورن اللي يشبه الكرة اسمه…', 'The round, ball-shaped popcorn is called…'), [tr('الفراشة', 'Butterfly'), tr('الفطر (مشروم)', 'Mushroom'), tr('النجمة', 'Star')], 1],
    [tr('القشرة الخارجية لحبة الذرة اسمها…', "A kernel's hard outer shell is called the…"), [tr('الهَل (Hull)', 'Hull'), tr('الجذر', 'Root'), tr('الورقة', 'Leaf')], 0],
    [tr('هل البوب كورن من الحبوب الكاملة؟', 'Is popcorn a whole grain?'), [tr('إيه', 'Yes'), tr('لا', 'No')], 0],
    [tr('تقريبًا كم لازم تكون حرارة الحبة عشان تفقع؟', 'About how hot must a kernel get to pop?'), [tr('٥٠ درجة', '50 °C'), tr('١٨٠ درجة', '180 °C'), tr('٥٠٠ درجة', '500 °C')], 1],
    [tr('أي شكل بوب كورن أنسب للتغليف بالكراميل؟', 'Which popcorn shape is best for caramel coating?'), [tr('الفطر (مشروم)', 'Mushroom'), tr('الفراشة', 'Butterfly')], 0]
  ];

  /* ================= state ================= */
  function day() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function fresh() {
    var menu = {}; DISH.forEach(function (x) { menu[x.id] = { on: x.lvl === 1, price: x.base, q: 1 }; });
    var inv = {}; ING_IDS.forEach(function (k) { inv[k] = 0; }); inv.kernels = 4; inv.salt = 2; inv.butter = 2; inv.caramel = 2;
    return { v: 1, name: '', lvl: 1, xp: 0, coins: 300, rating: 3, N: 6, floor: 0, wall: 0, owned: { f: [0], w: [0] },
      items: [{ t: 'pop', c: 2, r: 0 }, { t: 'table', c: 1, r: 2 }, { t: 'table', c: 3, r: 2 }, { t: 'table', c: 3, r: 4 }, { t: 'plant', c: 0, r: 0 }],
      staff: [{ role: 'chef', lvl: 1, xp: 0 }, { role: 'waiter', lvl: 1, xp: 0 }], menu: menu, inv: inv, gift: { day: '', streak: 0 }, quiz: { day: '' },
      stats: { served: 0, earned: 0 }, lastSeen: Date.now(), cpm: 0, lvlMs: 0, prizeSeen: false, tips: {} };
  }
  var S;
  try { S = JSON.parse(ls(SAVE) || 'null'); } catch (e) { S = null; }
  var isNew = !S || S.v !== 1;
  if (isNew) S = fresh();
  DISH.forEach(function (x) { if (!S.menu[x.id]) S.menu[x.id] = { on: false, price: x.base, q: 1 }; });
  ING_IDS.forEach(function (k) { if (S.inv[k] == null) S.inv[k] = 0; });
  function save() { S.lastSeen = Date.now(); try { ls(SAVE, JSON.stringify(S, function (k, v) { return k === 'busy' ? undefined : v; })); } catch (e) {} }
  setInterval(save, 8000);
  d.addEventListener('visibilitychange', function () { if (d.hidden) save(); });
  window.addEventListener('pagehide', save);

  /* ================= geometry ================= */
  var TW = 64, TH = 32, WH = 104;
  function iso(c, r) { return { x: (c - r) * TW / 2, y: (c + r) * TH / 2 }; }
  function door() { return { c: 0, r: S.N - 2 }; }
  function itemAt(c, r) { for (var i = 0; i < S.items.length; i++) if (S.items[i].c === c && S.items[i].r === r) return S.items[i]; return null; }
  function blocked(c, r) { if (c < 0 || r < 0 || c >= S.N || r >= S.N) return true; var it = itemAt(c, r); return !!(it && ITEMS[it.t].kind !== 'rug'); }
  function path(from, to) {   // BFS on the tile grid; 'to' may be blocked only if allowEnd
    var N = S.N, prev = {}, k = function (c, r) { return c + ',' + r; }, qu = [[from.c, from.r]];
    prev[k(from.c, from.r)] = null;
    while (qu.length) {
      var p = qu.shift();
      if (p[0] === to.c && p[1] === to.r) { var out = [], cur = k(p[0], p[1]); while (cur) { var s = cur.split(','); out.unshift({ c: +s[0], r: +s[1] }); cur = prev[cur]; } return out; }
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) {
        var c = p[0] + dd[0], r = p[1] + dd[1], kk = k(c, r);
        if (c < 0 || r < 0 || c >= N || r >= N || kk in prev || blocked(c, r)) return;
        prev[kk] = k(p[0], p[1]); qu.push([c, r]);
      });
    }
    return null;
  }
  function access(it, from) {   // walkable neighbour of an item, nearest to 'from'
    var best = null, bl = 1e9;
    [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(function (dd) {
      var c = it.c + dd[0], r = it.r + dd[1];
      if (blocked(c, r)) return;
      var p = path(from, { c: c, r: r }); if (p && p.length < bl) { bl = p.length; best = { c: c, r: r }; }
    });
    return best;
  }
  function reachableAll() {   // every station/seat can still be reached from the door
    var dr = door();
    for (var i = 0; i < S.items.length; i++) { var k = ITEMS[S.items[i].t].kind; if ((k === 'station' || k === 'seat') && !access(S.items[i], dr)) return false; }
    return true;
  }

  /* ================= canvas + camera ================= */
  stage.classList.add('g-shop');
  var V = K.canvas(640), g = V.g;
  V.c.setAttribute('aria-label', tr('محلك سناكد', 'Your SNAKD shop'));
  var cam = { z: 1, x: 0, y: 0, auto: true };
  function roomBox() { var N = S.N; return { x0: -N * TW / 2 - 6, x1: N * TW / 2 + 6, y0: -WH - 20, y1: N * TH + 16 }; }
  function fitCam() {
    var b = roomBox(), top = 78, bot = 92, aw = V.W - 16, ah = V.H - top - bot;
    var z = Math.min(aw / (b.x1 - b.x0), ah / (b.y1 - b.y0));
    cam.min = z * 0.9; cam.max = Math.max(z * 2.6, 1.6);
    if (cam.auto) { cam.z = z; cam.x = (b.x0 + b.x1) / 2; cam.y = (b.y0 + b.y1) / 2 - (bot - top) / 2 / z; }
  }
  V.onfit = fitCam;
  function toScreen(x, y) { return { x: (x - cam.x) * cam.z + V.W / 2, y: (y - cam.y) * cam.z + V.H / 2 }; }
  function toWorld(x, y) { return { x: (x - V.W / 2) / cam.z + cam.x, y: (y - V.H / 2) / cam.z + cam.y }; }
  function tileAt(sx, sy) {
    var w = toWorld(sx, sy), a = w.x / (TW / 2), b = w.y / (TH / 2);
    return { c: Math.floor((a + b) / 2), r: Math.floor((b - a) / 2) };
  }

  /* ================= drawing ================= */
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
    return 'rgb(' + m(r) + ',' + m(gg) + ',' + m(b) + ')';
  }
  function poly(pts, fill, stroke) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } }
  // box centred on tile (c,r): inset 0..0.5, height h, from z0
  function box(c, r, ins, h, col, z0) {
    z0 = z0 || 0;
    var a = iso(c + ins, r + ins), b = iso(c + 1 - ins, r + ins), cc = iso(c + 1 - ins, r + 1 - ins), dd = iso(c + ins, r + 1 - ins);
    function up(p, z) { return { x: p.x, y: p.y - z }; }
    poly([up(dd, z0), up(cc, z0), up(cc, z0 + h), up(dd, z0 + h)], shade(col, -0.18));
    poly([up(cc, z0), up(b, z0), up(b, z0 + h), up(cc, z0 + h)], shade(col, -0.34));
    poly([up(a, z0 + h), up(b, z0 + h), up(cc, z0 + h), up(dd, z0 + h)], col);
  }
  function ell(x, y, rx, ry, col) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = col; g.fill(); }
  function circ(x, y, r, col) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); }

  function drawRoom() {
    var N = S.N, f = FLOORS[S.floor], w = WALLS[S.wall], dr = door();
    // floor
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      poly([iso(c, r), iso(c + 1, r), iso(c + 1, r + 1), iso(c, r + 1)], (c + r) % 2 ? f[1] : f[0]);
    }
    // floor edge (front slab)
    var e1 = iso(0, N), e2 = iso(N, N), e3 = iso(N, 0);
    poly([e1, e2, { x: e2.x, y: e2.y + 10 }, { x: e1.x, y: e1.y + 10 }], shade(f[1], -0.35));
    poly([e2, e3, { x: e3.x, y: e3.y + 10 }, { x: e2.x, y: e2.y + 10 }], shade(f[1], -0.5));
    // left wall (c = 0) with door; right wall (r = 0) with windows and the shop sign
    var o = iso(0, 0), lw = iso(0, N), rw = iso(N, 0);
    poly([o, lw, { x: lw.x, y: lw.y - WH }, { x: o.x, y: o.y - WH }], w[0]);
    poly([o, rw, { x: rw.x, y: rw.y - WH }, { x: o.x, y: o.y - WH }], shade(w[0], -0.12));
    // wall tops
    poly([{ x: o.x, y: o.y - WH }, { x: lw.x, y: lw.y - WH }, { x: lw.x - 8, y: lw.y - WH - 4 }, { x: o.x, y: o.y - WH - 8 }], shade(w[1], -0.2));
    poly([{ x: o.x, y: o.y - WH }, { x: rw.x, y: rw.y - WH }, { x: rw.x + 8, y: rw.y - WH - 4 }, { x: o.x, y: o.y - WH - 8 }], shade(w[1], -0.3));
    // skirting stripe
    poly([o, lw, { x: lw.x, y: lw.y - 14 }, { x: o.x, y: o.y - 14 }], w[1]);
    poly([o, rw, { x: rw.x, y: rw.y - 14 }, { x: o.x, y: o.y - 14 }], shade(w[1], -0.12));
    // windows on the right wall
    for (var i = 1; i < N - 1; i += 2) {
      var p1 = iso(i + 0.15, 0), p2 = iso(i + 0.85, 0);
      poly([{ x: p1.x, y: p1.y - 34 }, { x: p2.x, y: p2.y - 34 }, { x: p2.x, y: p2.y - 82 }, { x: p1.x, y: p1.y - 82 }], '#FFF6E8');
      poly([{ x: p1.x + 3, y: p1.y - 37 }, { x: p2.x - 3, y: p2.y - 37 }, { x: p2.x - 3, y: p2.y - 79 }, { x: p1.x + 3, y: p1.y - 79 }], '#9FD3EA');
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(p1.x + 10, p1.y - 70); g.lineTo(p1.x + 20, p1.y - 50); g.stroke();
    }
    // door on the left wall
    var d1 = iso(0, dr.r + 0.12), d2 = iso(0, dr.r + 0.88);
    poly([d1, d2, { x: d2.x, y: d2.y - 74 }, { x: d1.x, y: d1.y - 74 }], '#3B1A10');
    poly([{ x: d1.x + 3, y: d1.y - 2 }, { x: d2.x + 3, y: d2.y - 2 }, { x: d2.x + 3, y: d2.y - 70 }, { x: d1.x + 3, y: d1.y - 70 }], 'rgba(255,214,140,.35)');
    // awning sign with the shop name above the right wall
    var s1 = iso(0.6, 0), s2 = iso(N - 0.6, 0), mid = iso(N / 2, 0);
    poly([{ x: s1.x, y: s1.y - WH + 4 }, { x: s2.x, y: s2.y - WH + 4 }, { x: s2.x, y: s2.y - WH - 20 }, { x: s1.x, y: s1.y - WH - 20 }], '#B80106');
    g.save(); g.translate(mid.x, mid.y - WH - 8); g.transform(1, 0.5, 0, 1, 0, 0);
    g.fillStyle = '#FDEEE3'; g.font = (L === 'ar' ? '900 15px Cairo' : '17px Anton') + ', sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    try { g.direction = L === 'ar' ? 'rtl' : 'ltr'; } catch (er) {}
    var nm = S.name || tr('محل سناكد', 'SNAKD shop'); g.fillText(L === 'en' ? nm.toUpperCase() : nm, 0, 0, (N - 1.4) * TW * 0.55);
    try { g.direction = 'ltr'; } catch (er) {}
    g.restore();
  }

  // ---- items ----
  function drawItem(t, c, r, ghost) {
    var ctr = iso(c + 0.5, r + 0.5);
    if (ghost) g.globalAlpha = 0.6;
    if (t === 'rug') {
      poly([iso(c + 0.06, r + 0.06), iso(c + 0.94, r + 0.06), iso(c + 0.94, r + 0.94), iso(c + 0.06, r + 0.94)], '#B80106');
      poly([iso(c + 0.18, r + 0.18), iso(c + 0.82, r + 0.18), iso(c + 0.82, r + 0.82), iso(c + 0.18, r + 0.82)], '#F1A101');
      poly([iso(c + 0.32, r + 0.32), iso(c + 0.68, r + 0.32), iso(c + 0.68, r + 0.68), iso(c + 0.32, r + 0.68)], '#FDEEE3');
    } else if (t === 'table' || t === 'tableG') {
      var top = t === 'tableG' ? '#F1A101' : '#FFFFFF';
      ell(ctr.x, ctr.y + 2, 20, 9, 'rgba(0,0,0,.14)');
      g.fillStyle = '#5A4038'; g.fillRect(ctr.x - 2, ctr.y - 22, 4, 22);
      ell(ctr.x, ctr.y - 22, 21, 10.5, shade(top, -0.25)); ell(ctr.x, ctr.y - 24, 21, 10.5, top);
      if (t === 'table') { ell(ctr.x, ctr.y - 24, 15, 7.5, '#FDEEE3'); }
    } else if (ITEMS[t] && ITEMS[t].kind === 'station') {
      var col = { pop: '#B80106', fry: '#8D99A6', drink: '#E8D9F0', grill: '#3A302D' }[t];
      box(c, r, 0.1, 30, col);
      if (t === 'pop') {   // glass cabinet full of popcorn + golden roof
        var p = iso(c + 0.5, r + 0.5);
        poly([{ x: p.x - 20, y: p.y - 42 }, { x: p.x + 20, y: p.y - 42 }, { x: p.x + 20, y: p.y - 74 }, { x: p.x - 20, y: p.y - 74 }], 'rgba(220,240,255,.55)', 'rgba(255,255,255,.8)');
        for (var k = 0; k < 9; k++) K.kernel(g, p.x - 14 + (k % 5) * 7 + (k > 4 ? 3 : 0), p.y - 47 - (k > 4 ? 7 : 0), 4, k, 'plain');
        box(c, r, 0.16, 6, '#F1A101', 70);
        var lf = iso(c + 0.5, r + 0.9); g.save(); g.translate(lf.x, lf.y - 13); g.transform(1, 0.5, 0, 1, 0, 0); g.fillStyle = '#FDEEE3'; g.font = '10px Anton, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNAKD', 0, 0); g.restore();
      } else if (t === 'fry') {
        var q = iso(c + 0.5, r + 0.5);
        ell(q.x - 7, q.y - 34, 8, 4, '#C98500'); ell(q.x + 8, q.y - 31, 8, 4, '#C98500');
        g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x - 7, q.y - 38); g.lineTo(q.x - 12, q.y - 48); g.moveTo(q.x + 8, q.y - 35); g.lineTo(q.x + 13, q.y - 45); g.stroke();
      } else if (t === 'drink') {
        var s = iso(c + 0.5, r + 0.5);
        poly([{ x: s.x - 17, y: s.y - 34 }, { x: s.x - 3, y: s.y - 34 }, { x: s.x - 3, y: s.y - 62 }, { x: s.x - 17, y: s.y - 62 }], '#FF8FB1');
        poly([{ x: s.x + 3, y: s.y - 34 }, { x: s.x + 17, y: s.y - 34 }, { x: s.x + 17, y: s.y - 62 }, { x: s.x + 3, y: s.y - 62 }], '#6B3A1E');
        g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(s.x - 15, s.y - 60, 3, 22); g.fillRect(s.x + 5, s.y - 60, 3, 22);
      } else if (t === 'grill') {
        var gr = iso(c + 0.5, r + 0.5);
        g.strokeStyle = '#777'; g.lineWidth = 1.5; for (var j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(gr.x - 16 + j * 3, gr.y - 30 + j * 4); g.lineTo(gr.x + 10 + j * 3, gr.y - 43 + j * 4); g.stroke(); }
        ell(gr.x - 4, gr.y - 37, 7, 3, '#F5C542'); ell(gr.x + 6, gr.y - 33, 7, 3, '#F5C542');
      }
    } else if (t === 'plant' || t === 'cactus' || t === 'palm') {
      box(c, r, 0.3, 14, t === 'palm' ? '#B80106' : '#C67B4E');
      var pp = iso(c + 0.5, r + 0.5);
      if (t === 'plant') { circ(pp.x - 6, pp.y - 26, 8, '#3E8E41'); circ(pp.x + 6, pp.y - 27, 8, '#4FA352'); circ(pp.x, pp.y - 35, 9, '#5DB760'); }
      else if (t === 'cactus') { g.fillStyle = '#4E9A51'; K.rr(g, pp.x - 5, pp.y - 46, 10, 34, 5); g.fill(); K.rr(g, pp.x - 13, pp.y - 36, 7, 14, 3.5); g.fill(); K.rr(g, pp.x + 6, pp.y - 40, 7, 12, 3.5); g.fill(); }
      else { g.fillStyle = '#8B5A2B'; g.fillRect(pp.x - 3, pp.y - 60, 6, 48); g.fillStyle = '#3E8E41'; for (var a = 0; a < 6; a++) { g.save(); g.translate(pp.x, pp.y - 60); g.rotate(a * 1.05 - 2.6); ell(16, 0, 18, 5, a % 2 ? '#3E8E41' : '#57A85A'); g.restore(); } }
    } else if (t === 'lamp') {
      var lp = iso(c + 0.5, r + 0.5);
      ell(lp.x, lp.y, 10, 5, '#3A302D'); g.fillStyle = '#3A302D'; g.fillRect(lp.x - 1.5, lp.y - 58, 3, 58);
      var gl = g.createRadialGradient(lp.x, lp.y - 60, 2, lp.x, lp.y - 60, 34); gl.addColorStop(0, 'rgba(255,214,120,.55)'); gl.addColorStop(1, 'rgba(255,214,120,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(lp.x, lp.y - 60, 34, 0, 7); g.fill();
      poly([{ x: lp.x - 11, y: lp.y - 56 }, { x: lp.x + 11, y: lp.y - 56 }, { x: lp.x + 7, y: lp.y - 70 }, { x: lp.x - 7, y: lp.y - 70 }], '#F1A101');
    } else if (t === 'neon') {
      var np = iso(c + 0.5, r + 0.5);
      box(c, r, 0.28, 8, '#2E2A2A');
      g.fillStyle = '#2E2A2A'; g.fillRect(np.x - 2, np.y - 40, 4, 34);
      K.rr(g, np.x - 26, np.y - 66, 52, 26, 6); g.fillStyle = '#1C0405'; g.fill();
      g.shadowColor = '#FF3B3B'; g.shadowBlur = 10; g.fillStyle = '#FF5A5A'; g.font = '16px Anton, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNAKD', np.x, np.y - 53); g.shadowBlur = 0;
    } else if (t === 'arcade' || t === 'jukebox') {
      box(c, r, 0.14, t === 'arcade' ? 62 : 46, t === 'arcade' ? '#1E2A6E' : '#B80106');
      var ap = iso(c + 0.5, r + 0.86);
      if (t === 'arcade') { poly([{ x: ap.x - 15, y: ap.y - 36 }, { x: ap.x + 6, y: ap.y - 46 }, { x: ap.x + 6, y: ap.y - 66 }, { x: ap.x - 15, y: ap.y - 56 }], '#57E0FF'); circ(ap.x - 6, ap.y - 47, 3, '#F1A101'); }
      else { var jb = iso(c + 0.5, r + 0.5); circ(jb.x - 6, jb.y - 54, 12, '#F1A101'); circ(jb.x - 6, jb.y - 54, 7, '#FFE27A'); }
    } else if (t === 'statue') {
      box(c, r, 0.12, 18, '#EBD3C0');
      var sp = iso(c + 0.5, r + 0.5); if (MS) { var h = 64; g.drawImage(MS, sp.x - h * 0.48, sp.y - 18 - h, h * 0.97, h); }
    }
    g.globalAlpha = 1;
  }

  // ---- characters (original, drawn in code) ----
  var CUST_COL = ['#FFF6DE', '#F7C26B', '#FF9EB5', '#F59E42', '#8B5A3C', '#B5E3F7', '#C9F29B'];
  function drawChar(ch) {
    var p = iso(ch.x + 0.5, ch.y + 0.5), t = ch.t || 0, bob = ch.moving ? Math.abs(Math.sin(t * 10)) * 2.4 : (ch.sit ? 0 : Math.sin(t * 2) * 0.6);
    var x = p.x, y = p.y - (ch.sit ? 8 : 0), face = ch.face || 1, staff = !!ch.role, body = staff ? '#F2A322' : ch.col;
    if (ch.fade != null) g.globalAlpha = Math.max(0, Math.min(1, ch.fade));
    ell(x, p.y + 1, 11, 5, 'rgba(0,0,0,.16)');
    if (ch.sit) { g.fillStyle = '#5A4038'; g.fillRect(x - 1.5, p.y - 8, 3, 8); ell(x, p.y - 8, 9, 4.2, '#B80106'); }
    // legs + shoes
    var step = ch.moving ? Math.sin(t * 10) * 3 : 0;
    if (!ch.sit) { g.strokeStyle = '#6B3A1E'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y - 10); g.lineTo(x - 4 + step, y - 3); g.moveTo(x + 4, y - 10); g.lineTo(x + 4 - step, y - 3); g.stroke(); }
    ell(x - 5 + (ch.sit ? 0 : step), y - 2, 4.5, 2.6, staff ? '#D6181F' : '#FFFFFF'); ell(x + 5 - (ch.sit ? 0 : step), y - 2, 4.5, 2.6, staff ? '#D6181F' : '#FFFFFF');
    // puffy kernel body
    var by = y - 21 - bob;
    var pf = [[0, -4, 11], [-8, 0, 8], [8, 0, 8], [-6, -10, 7.5], [6, -10, 7.5], [0, 6, 8], [0, -14, 7]];
    pf.forEach(function (q) { circ(x + q[0], by + q[1] + 1.5, q[2], shade(body, -0.22)); });
    pf.forEach(function (q) { circ(x + q[0], by + q[1], q[2], body); });
    circ(x - 4, by - 9, 3, shade(body, 0.45));
    // eyes
    var ex = x + face * 2.5;
    ell(ex - 3.6, by - 3, 2.8, 3.4, '#FFFFFF'); ell(ex + 3.6, by - 3, 2.8, 3.4, '#FFFFFF');
    circ(ex - 3.6 + face, by - 2.6, 1.5, '#1A0E0A'); circ(ex + 3.6 + face, by - 2.6, 1.5, '#1A0E0A');
    // mouth by mood
    g.strokeStyle = '#7A1E12'; g.lineWidth = 1.4; g.beginPath();
    if (ch.mood === 'sad') g.arc(ex, by + 6, 3, 1.15 * Math.PI, 1.85 * Math.PI); else g.arc(ex, by + 2.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    // gloves
    circ(x - 11, by + 3 - (ch.carry ? 6 : 0), 3.4, '#FFFFFF'); circ(x + 11, by + 3 - (ch.carry ? 6 : 0), 3.4, '#FFFFFF');
    // role hats / accessories
    if (ch.role === 'chef') { g.fillStyle = '#FFFFFF'; g.fillRect(x - 7, by - 24, 14, 6); circ(x - 4, by - 26, 5, '#FFFFFF'); circ(x + 4, by - 26, 5, '#FFFFFF'); circ(x, by - 29, 5.5, '#FFFFFF'); }
    else if (ch.role === 'waiter') { ell(x, by - 19, 10, 5, '#B80106'); ell(x + face * 8, by - 17, 6, 2.4, '#8E0004'); }
    else if (ch.role === 'cleaner') { ell(x, by - 18, 10, 4.5, '#F1A101'); g.fillStyle = '#B80106'; g.fillRect(x - 10, by - 18, 20, 2.5); }
    else if (ch.acc === 1) { g.fillStyle = '#1A0E0A'; g.fillRect(ex - 7, by - 5, 14, 3.4); }
    else if (ch.acc === 2) { ell(x - 7, by - 18, 4, 3, ch.acol); ell(x - 1, by - 18, 4, 3, ch.acol); circ(x - 4, by - 18, 1.8, shade(ch.acol, -0.3)); }
    else if (ch.acc === 3) { ell(x, by - 18, 9, 4.2, ch.acol); }
    // carried dish
    if (ch.carry) drawDish(ch.carry, x + face * 10, by - 6, 0.8);
    // bubbles
    if (ch.bubble) bubble(x, by - 34, ch.bubble);
    g.globalAlpha = 1;
  }
  function drawDish(id, x, y, s) {
    var st = DISH_BY[id] ? DISH_BY[id].st : 'pop';
    g.save(); g.translate(x, y); g.scale(s || 1, s || 1);
    if (st === 'drink') { g.fillStyle = id === 'hot-chocolate' ? '#FFFFFF' : '#FF8FB1'; K.rr(g, -5, -10, 10, 13, 2); g.fill(); g.fillStyle = '#B80106'; g.fillRect(-5, -6, 10, 3); }
    else if (st === 'pop') { g.fillStyle = '#B80106'; g.beginPath(); g.moveTo(-6, -2); g.lineTo(6, -2); g.lineTo(4.5, 8); g.lineTo(-4.5, 8); g.closePath(); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(-5.5, 1, 11, 2); circ(-3, -3, 3, '#FFF3CF'); circ(2, -4, 3.2, '#FFE9A8'); circ(0, -6, 3, '#FFF3CF'); }
    else { g.fillStyle = '#F1A101'; K.rr(g, -7, -2, 14, 8, 2); g.fill(); circ(-3, -2, 2.6, '#E0A050'); circ(2, -3, 2.6, '#D98C3A'); circ(0, -1, 2.6, '#E8B060'); }
    g.restore();
  }
  function bubble(x, y, b) {
    g.save(); g.fillStyle = '#FFFFFF'; K.rr(g, x - 15, y - 15, 30, 22, 8); g.fill();
    g.beginPath(); g.moveTo(x - 4, y + 7); g.lineTo(x, y + 12); g.lineTo(x + 4, y + 7); g.fill();
    if (b.dish) drawDish(b.dish, x, y - 2, 0.9);
    else if (b.stars) { g.fillStyle = '#F1A101'; g.font = '900 11px Montserrat, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.stars + '★', x, y - 4); }
    else if (b.txt) { g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x, y - 4); }
    if (b.wait != null) { g.fillStyle = '#EEE'; g.fillRect(x - 12, y + 3, 24, 2.5); g.fillStyle = b.wait > 0.35 ? '#3E8E41' : '#D6181F'; g.fillRect(x - 12, y + 3, 24 * b.wait, 2.5); }
    g.restore();
  }

  /* ================= simulation ================= */
  var people = [], orders = [], trash = [], floaters = [], uid = 0;
  function staffChars() { return people.filter(function (p) { return p.role; }); }
  function spawnStaff() {
    people = people.filter(function (p) { return !p.role; });
    S.staff.forEach(function (s, i) {
      var spot = freeSpot(i);
      people.push({ id: ++uid, role: s.role, data: s, x: spot.c, y: spot.r, path: null, job: null, t: Math.random() * 5, face: 1 });
    });
  }
  function freeSpot(i) {
    var dr = door(), list = [];
    for (var r = 0; r < S.N; r++) for (var c = 0; c < S.N; c++) if (!blocked(c, r) && !(c === dr.c && r === dr.r) && path(dr, { c: c, r: r })) list.push({ c: c, r: r });
    return list.length ? list[(i * 7 + 3) % list.length] : dr;
  }
  function tileOf(p) { return { c: Math.round(p.x), r: Math.round(p.y) }; }
  function walk(p, to, then) {
    var pth = path(tileOf(p), to);
    if (!pth) { p.path = null; p.then = null; if (then) then(false); return false; }
    pth.shift(); p.path = pth; p.then = then || null; return true;
  }
  function speed(p) { return p.role ? 2.1 * (1 + 0.08 * (p.data.lvl - 1)) : 1.9; }
  function stepMove(p, dt) {
    if (!p.path || !p.path.length) { p.moving = false; if (p.path && p.then) { var f = p.then; p.then = null; p.path = null; f(true); } return; }
    var n = p.path[0], dx = n.c - p.x, dy = n.r - p.y, dist = Math.sqrt(dx * dx + dy * dy), s = speed(p) * dt;
    p.moving = true; if (dx - dy !== 0) p.face = dx - dy > 0 ? 1 : -1;
    if (dist <= s) { p.x = n.c; p.y = n.r; p.path.shift(); } else { p.x += dx / dist * s; p.y += dy / dist * s; }
  }
  function seats() { return S.items.filter(function (it) { return ITEMS[it.t].kind === 'seat'; }); }
  function seatFree(it) { return !people.some(function (p) { return p.seat === it; }) && !trash.some(function (x) { return x.it === it; }); }
  function stationsOf(st) { return S.items.filter(function (it) { return it.t === st; }); }
  function onMenu() { return DISH.filter(function (x) { return S.menu[x.id].on && x.lvl <= S.lvl && stationsOf(x.st).length; }); }
  function decorScore() { var s = 0; S.items.forEach(function (it) { s += ITEMS[it.t].decor || 0; }); return s + S.floor * 2 + S.wall * 2; }
  function fairPrice(x) { return x.base * (1 + 0.25 * (S.menu[x.id].q - 1)); }

  var spawnT = 3, hintT = 10, lastHint = {};
  function spawnCustomer() {
    var dr = door(), menu = onMenu(); if (!menu.length) return;
    var free = seats().filter(seatFree); if (!free.length && people.filter(function (p) { return !p.role && !p.seat && p.st !== 'leave'; }).length >= 1) return;
    var c = { id: ++uid, x: dr.c, y: dr.r, col: K.pick(CUST_COL), acc: Math.floor(Math.random() * 4), acol: K.pick(['#B80106', '#2E6FD8', '#7B3FB8', '#1E8E5A', '#F1A101']), t: 0, face: 1, fade: 0, st: 'in', wait: 0, patience: 22 };
    people.push(c); play('pop');
  }
  function seatCustomer(c) {
    var free = seats().filter(seatFree);
    for (var i = 0; i < free.length; i++) {
      var a = access(free[i], tileOf(c)); if (!a) continue;
      c.seat = free[i]; c.st = 'toSeat';
      walk(c, a, function (ok) { if (!ok) { c.seat = null; c.st = 'wait'; return; } sit(c); });
      return true;
    }
    return false;
  }
  function sit(c) {
    c.sit = true; c.x = c.seat.c + 0.05; c.y = c.seat.r + 0.32; c.st = 'order'; c.wait = 0;
    var menu = onMenu(); if (!menu.length) return leave(c, true);
    // customers like good recipes at fair prices
    var w = menu.map(function (x) { var m = S.menu[x.id]; return Math.max(0.15, 1 + (m.q - 1) * 0.35 - (m.price / fairPrice(x) - 1) * 1.6); });
    var sum = w.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * sum, pick = menu[0];
    for (var i = 0; i < menu.length; i++) { r -= w[i]; if (r <= 0) { pick = menu[i]; break; } }
    c.dish = pick.id; c.bubble = { dish: pick.id, wait: 1 }; c.patience = 48;
    orders.push({ id: ++uid, cust: c, dish: pick.id, st: 'queued' });
  }
  function leave(c, angry) {
    c.st0 = c.st;
    if (c.seat && c.sit) { var a = access(c.seat, { c: c.seat.c, r: c.seat.r + 1 }) || door(); c.x = a.c; c.y = a.r; }
    c.sit = false; c.seat = null; c.st = 'leave';
    if (angry) { c.mood = 'sad'; c.bubble = { txt: '😠' }; addRating(c.st0 === 'wait' ? 2.5 : 1.5); }
    orders.forEach(function (o) { if (o.cust === c) { if (o.st === 'queued') o.dead = true; else o.cancel = true; } });
    orders = orders.filter(function (o) { return !o.dead; });
    walk(c, door(), function () { c.st = 'gone'; });
  }
  function addRating(stars) { S.rating = Math.max(1, Math.min(5, S.rating * 0.92 + stars * 0.08)); }

  function finishMeal(c) {
    var x = DISH_BY[c.dish], m = S.menu[c.dish], fair = fairPrice(x);
    var sat = 0.55 + 0.08 * (m.q - 1) - (m.price / fair - 1) * 0.9 + Math.min(0.15, decorScore() / 200) - Math.max(0, c.waited - 18) / 120;
    sat = Math.max(0.05, Math.min(1, sat));
    var stars = Math.max(1, Math.min(5, Math.round(sat * 5 + 0.3))), tip = stars >= 5 ? 0.2 : stars >= 4 ? 0.1 : 0;
    var pay = Math.round(m.price * (1 + tip));
    earn(pay, c); addRating(stars);
    gainXp(4 + Math.round(m.q * 1.5) + (stars >= 4 ? 2 : 0));
    S.stats.served++; c.bubble = { stars: stars }; c.mood = stars <= 2 ? 'sad' : '';
    if (Math.random() < 0.38) {
      trash.push({ id: ++uid, it: c.seat, c: c.seat.c, r: c.seat.r, at: Date.now() });
      if (!S.tips.clean) { S.tips.clean = 1; K.toast(tr('اضغط ✨ عشان تنظّف الطاولة', 'Tap ✨ to clean the table')); }
    }
    setTimeout(function () { leave(c, false); }, 900);
  }
  var cpmWin = [];
  function earn(n, at) {
    S.coins += n; S.stats.earned += n; cpmWin.push([Date.now(), n]);
    if (at) { var p = iso(at.x + 0.5, at.y + 0.5); floaters.push({ x: p.x, y: p.y - 40, s: '+' + n, t: 0, col: '#F1A101' }); }
    play('gold'); hud();
  }
  function gainXp(n) {
    if (S.lvl >= MAX_LEVEL) return;
    S.xp += n;
    while (S.lvl < MAX_LEVEL && S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); levelUp(); }
    hud();
  }
  function levelUp() {
    S.lvl++;
    K.report && K.report('shop', S.lvl - 1, Math.max(60000, Math.min(3599000, S.lvlMs)));
    S.lvlMs = 0; save(); play('win');
    var unlocks = [];
    DISH.forEach(function (x) { if (x.lvl === S.lvl) unlocks.push('🍿 ' + x.name); });
    ITEM_ORDER.forEach(function (k) { if (ITEMS[k].lvl === S.lvl) unlocks.push('🛠️ ' + ITEMS[k].name); });
    SIZES.forEach(function (s) { if (s[1] === S.lvl && s[0] > S.N) unlocks.push(tr('📐 توسعة المحل إلى ', '📐 Shop expansion to ') + s[0] + '×' + s[0]); });
    if (slots(S.lvl) > slots(S.lvl - 1)) unlocks.push(tr('📋 خانة جديدة في المنيو', '📋 A new menu slot'));
    ['chef', 'waiter', 'cleaner'].forEach(function (r) { if (staffMax(r, S.lvl) > staffMax(r, S.lvl - 1)) unlocks.push('👋 ' + tr('تقدر توظّف ', 'You can hire a ') + STAFF[r][0]); });
    var body = unlocks.length ? unlocks.join(' · ') : tr('كمّل كذا! المستوى الجاي فيه أشياء جديدة.', 'Keep going! More unlocks next level.');
    var bt = [{ label: tr('يلا نكمّل', 'Keep going'), primary: true, on: function () { pn.close(); } }];
    if (S.lvl >= PRIZE_LEVEL && !S.prizeSeen) bt.unshift({ label: tr('استلم فشارك المجاني', 'Get your free popcorn'), primary: true, on: function () { pn.close(); openPrize(); } });
    var pn = K.panel({ sprite: 'celebrate', kicker: tr('ترقية!', 'Level up!'), title: tr('مستوى ', 'Level ') + S.lvl, body: body, buttons: bt });
  }

  function tick(dt) {
    var now = Date.now();
    if (!d.hidden) S.lvlMs += dt * 1000;
    // customers arrive faster with better rating and decor
    spawnT -= dt;
    var nSeats = seats().length, inShop = people.filter(function (p) { return !p.role && p.st !== 'gone'; }).length;
    if (spawnT <= 0) {
      spawnT = Math.max(2.4, 9 - S.rating * 0.9 - Math.min(2.5, decorScore() / 25)) * (0.7 + Math.random() * 0.6);
      if (inShop < nSeats + 1) spawnCustomer();
    }
    people.forEach(function (p) {
      p.t += dt; stepMove(p, dt);
      if (p.role) return staffAI(p, dt);
      if (p.st === 'in') { p.fade = Math.min(1, p.fade + dt * 2.5); if (p.fade >= 1) { p.st = 'wait'; p.wait = 0; } }
      else if (p.st === 'wait') { p.wait += dt; p.bubble = { txt: '🪑', wait: Math.max(0, 1 - p.wait / p.patience) }; if (seatCustomer(p)) p.bubble = null; else if (p.wait > p.patience) leave(p, true); }
      else if (p.st === 'order') { p.wait += dt; if (p.bubble) p.bubble.wait = Math.max(0, 1 - p.wait / p.patience); if (p.wait > p.patience) leave(p, true); }
      else if (p.st === 'eat') { p.eat -= dt; if (p.eat <= 0) { p.st = 'pay'; finishMeal(p); } }
      else if (p.st === 'gone') { p.fade = (p.fade == null ? 1 : p.fade) - dt * 3; }
    });
    people = people.filter(function (p) { return !(p.st === 'gone' && p.fade <= 0); });
    hintT -= dt;
    if (hintT <= 0) {
      hintT = 10;
      var q = {}; orders.forEach(function (o) { if (o.st === 'queued') { var st = DISH_BY[o.dish].st; q[st] = (q[st] || 0) + 1; } });
      Object.keys(q).forEach(function (st) {
        if (q[st] >= 4 && now - (lastHint[st] || 0) > 120000) { lastHint[st] = now; K.toast(tr('الطلبات تنتظر ', 'Orders are waiting for the ') + ST[st][0] + tr('. اشترِ واحدة ثانية أو وظّف شيف!', '. Buy another one or hire a chef!')); }
      });
    }
    floaters.forEach(function (f) { f.t += dt; f.y -= 26 * dt; });
    floaters = floaters.filter(function (f) { return f.t < 1.2; });
    // keep a running coins-per-minute for offline earnings
    cpmWin = cpmWin.filter(function (a) { return now - a[0] < 300000; });
    if (cpmWin.length > 3) { var tot = cpmWin.reduce(function (a, b) { return a + b[1]; }, 0); S.cpm = S.cpm * 0.98 + (tot / 5) * 0.02; }
  }

  function staffAI(p, dt) {
    var waiters = staffChars().filter(function (s) { return s.role === 'waiter'; }).length;
    if (p.job) {
      var j = p.job;
      if (j.type === 'cook' && j.cooking != null) {
        j.cooking -= dt * (1 + 0.1 * (p.data.lvl - 1));
        if (j.cooking <= 0) {
          if (j.order.cancel) { j.station.busy = null; orders = orders.filter(function (x) { return x !== j.order; }); p.job = null; return; }
          j.order.st = 'ready'; j.order.station = j.station; j.order.readyAt = Date.now(); p.job = null; gainStaff(p, 2); play('place');
          if (!waiters) takeDelivery(p, j.order);
        }
      }
      return;
    }
    if (p.path && p.path.length) return;
    if (p.role === 'chef') {
      var o = orders.find(function (o) { return o.st === 'queued' && freeStation(DISH_BY[o.dish].st); });
      if (o) {
        var stn = freeStation(DISH_BY[o.dish].st), a = access(stn, tileOf(p)); if (!a) return;
        o.st = 'cooking'; stn.busy = o; var job = { type: 'cook', order: o, station: stn, cooking: null }; p.job = job;
        walk(p, a, function (ok) { if (!ok) { o.st = 'queued'; stn.busy = null; p.job = null; return; } p.face = stn.c - stn.r > p.x - p.y ? 1 : -1; job.cooking = 4; });
        return;
      }
      if (!waiters) { var rd = orders.find(function (o) { return o.st === 'ready'; }); if (rd) return takeDelivery(p, rd); }
    } else if (p.role === 'waiter') {
      var r = orders.find(function (o) { return o.st === 'ready'; }); if (r) return takeDelivery(p, r);
    }
    // cleaners clear tables at once; other idle staff help after a short while (so tapping ✨ yourself still pays)
    var tr0 = trash.find(function (x) { return !x.claimed && (p.role === 'cleaner' || Date.now() - x.at > 7000); });
    if (tr0) { var aa = access(tr0.it, tileOf(p)); if (aa) { tr0.claimed = p; p.job = { type: 'clean' }; walk(p, aa, function () { p.job = null; clean(tr0, p); gainStaff(p, 1); }); return; } }
    // idle wander
    p.idle = (p.idle || 0) + dt;
    if (p.idle > 4 + Math.random() * 4) { p.idle = 0; var s = freeSpot(Math.floor(Math.random() * 50)); walk(p, s); }
  }
  function freeStation(st) { return stationsOf(st).find(function (s) { return !s.busy; }); }
  function takeDelivery(p, o) {
    o.st = 'delivering'; var stn = o.station, a = access(stn, tileOf(p));
    p.job = { type: 'deliver' };
    var go2 = function () {
      stn.busy = null; p.carry = o.dish;
      var c = o.cust;
      if (!c.seat || c.st !== 'order') { p.carry = null; p.job = null; orders = orders.filter(function (x) { return x !== o; }); return; }
      var b = access(c.seat, tileOf(p));
      walk(p, b || tileOf(p), function () {
        p.carry = null; p.job = null; orders = orders.filter(function (x) { return x !== o; });
        if (c.st !== 'order') return;
        c.waited = c.wait; c.st = 'eat'; c.eat = 5; c.bubble = null; c.plate = o.dish; gainStaff(p, 1); play('pop');
      });
    };
    if (a) walk(p, a, go2); else go2();
  }
  function gainStaff(p, n) { var s = p.data; s.xp += n; if (s.xp >= 25 * s.lvl && s.lvl < 10) { s.xp = 0; s.lvl++; var q = iso(p.x + 0.5, p.y + 0.5); floaters.push({ x: q.x, y: q.y - 50, s: '⭐ ' + tr('ترقّى', 'level up'), t: 0, col: '#FFFFFF' }); } }
  function clean(tr0, by) {
    trash = trash.filter(function (x) { return x !== tr0; });
    if (!by) { gainXp(1); earn(1, { x: tr0.c, y: tr0.r }); } else play('pop');
  }

  /* ================= render loop ================= */
  var MS = null, mode = 'play', ghost = null, selected = null;
  function render() {
    var gg = g; gg.setTransform(V.s, 0, 0, V.s, 0, 0);
    var bgd = gg.createLinearGradient(0, 0, 0, V.H); bgd.addColorStop(0, '#2A0607'); bgd.addColorStop(1, '#150203');
    gg.fillStyle = bgd; gg.fillRect(0, 0, V.W, V.H);
    gg.save(); gg.translate(V.W / 2, V.H / 2); gg.scale(cam.z, cam.z); gg.translate(-cam.x, -cam.y);
    drawRoom();
    // rugs first, then grid in edit mode
    S.items.forEach(function (it) { if (ITEMS[it.t].kind === 'rug') drawItem(it.t, it.c, it.r); });
    if (mode !== 'play') {
      gg.strokeStyle = 'rgba(184,1,6,.25)'; gg.lineWidth = 1;
      for (var r = 0; r < S.N; r++) for (var c = 0; c < S.N; c++) poly([iso(c, r), iso(c + 1, r), iso(c + 1, r + 1), iso(c, r + 1)], null, 'rgba(184,1,6,.22)');
      var dr = door(); poly([iso(dr.c, dr.r), iso(dr.c + 1, dr.r), iso(dr.c + 1, dr.r + 1), iso(dr.c, dr.r + 1)], 'rgba(255,255,255,.25)');
    }
    if (ghost && ghost.c != null) {
      var ok = canPlace(ghost.t, ghost.c, ghost.r, ghost.moving);
      poly([iso(ghost.c, ghost.r), iso(ghost.c + 1, ghost.r), iso(ghost.c + 1, ghost.r + 1), iso(ghost.c, ghost.r + 1)], ok ? 'rgba(62,142,65,.45)' : 'rgba(214,24,31,.45)');
    }
    if (selected) poly([iso(selected.c, selected.r), iso(selected.c + 1, selected.r), iso(selected.c + 1, selected.r + 1), iso(selected.c, selected.r + 1)], 'rgba(241,161,1,.5)');
    // depth-sorted objects
    var objs = [];
    S.items.forEach(function (it) { if (ITEMS[it.t].kind !== 'rug' && !(ghost && ghost.moving === it)) objs.push({ z: it.c + it.r + 1, f: function () { drawItem(it.t, it.c, it.r); if (it.busy && it.busy.st === 'ready') { var q = iso(it.c + 0.5, it.r + 0.5); drawDish(it.busy.dish, q.x, q.y - 40, 1); } } }); });
    trash.forEach(function (x) { objs.push({ z: x.c + x.r + 1.05, f: function () { var q = iso(x.c + 0.5, x.r + 0.5); gg.fillStyle = '#FFFFFF'; gg.save(); gg.translate(q.x + 6, q.y - 28); gg.rotate(0.5); gg.fillRect(-5, -3, 10, 6); gg.restore(); circ(q.x - 6, q.y - 27, 3, '#FFF3CF'); circ(q.x - 2, q.y - 25, 2.5, '#FFE9A8'); if (mode === 'play' && !x.claimed) { gg.font = '14px sans-serif'; gg.textAlign = 'center'; gg.fillText('✨', q.x, q.y - 42 - Math.abs(Math.sin(Date.now() / 300)) * 4); } } }); });
    people.forEach(function (p) { objs.push({ z: p.x + p.y + 1 + (p.sit ? 0.3 : 0.01), f: function () { drawChar(p); if (p.plate && p.st === 'eat') { var q = iso(p.seat.c + 0.5, p.seat.r + 0.5); drawDish(p.plate, q.x, q.y - 29, 0.9); } } }); });
    if (ghost && ghost.c != null) objs.push({ z: ghost.c + ghost.r + 1.5, f: function () { drawItem(ghost.t, ghost.c, ghost.r, true); } });
    objs.sort(function (a, b) { return a.z - b.z; }).forEach(function (o) { o.f(); });
    floaters.forEach(function (f) { gg.globalAlpha = Math.max(0, 1 - f.t / 1.2); gg.font = '900 15px Montserrat, sans-serif'; gg.textAlign = 'center'; gg.lineWidth = 3; gg.strokeStyle = 'rgba(0,0,0,.45)'; gg.strokeText(f.s, f.x, f.y); gg.fillStyle = f.col; gg.fillText(f.s, f.x, f.y); gg.globalAlpha = 1; });
    gg.restore();
  }
  var last = 0;
  function frame(t) {
    var dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
    tick(dt);
    render();
    requestAnimationFrame(frame);
  }

  /* ================= input: tap, drag to pan, pinch / wheel to zoom ================= */
  var ptrs = {}, drag = null, pinch = null;
  V.c.addEventListener('pointerdown', function (e) {
    V.c.setPointerCapture && V.c.setPointerCapture(e.pointerId);
    var p = K.pos(V, e); ptrs[e.pointerId] = p;
    var ids = Object.keys(ptrs);
    if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; drag = null; return; }
    drag = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, moved: false };
    if (ghost) { var tl = tileAt(p.x, p.y); ghost.c = tl.c; ghost.r = tl.r; }
  });
  V.c.addEventListener('pointermove', function (e) {
    if (!(e.pointerId in ptrs)) { if (ghost && e.pointerType === 'mouse') { var tm = tileAt(K.pos(V, e).x, K.pos(V, e).y); ghost.c = tm.c; ghost.r = tm.r; } return; }
    var p = K.pos(V, e); ptrs[e.pointerId] = p;
    var ids = Object.keys(ptrs);
    if (pinch && ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; zoomTo(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d); return; }
    if (!drag) return;
    if (ghost) { var tl = tileAt(p.x, p.y); ghost.c = tl.c; ghost.r = tl.r; drag.moved = true; return; }
    if (Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y) > 8) drag.moved = true;
    if (drag.moved) { cam.auto = false; cam.x = drag.cx - (p.x - drag.x) / cam.z; cam.y = drag.cy - (p.y - drag.y) / cam.z; clampCam(); }
  });
  function up(e) {
    var p = ptrs[e.pointerId]; delete ptrs[e.pointerId];
    if (pinch) { if (Object.keys(ptrs).length < 2) pinch = null; drag = null; return; }
    if (drag && p && (!drag.moved || ghost)) tap(p.x, p.y);
    drag = null;
  }
  V.c.addEventListener('pointerup', up); V.c.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; pinch = null; });
  V.c.addEventListener('wheel', function (e) { e.preventDefault(); zoomTo(cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)); }, { passive: false });
  function zoomTo(z) { cam.auto = false; cam.z = Math.max(cam.min || 0.3, Math.min(cam.max || 3, z)); clampCam(); }
  function clampCam() { var b = roomBox(); cam.x = Math.max(b.x0, Math.min(b.x1, cam.x)); cam.y = Math.max(b.y0, Math.min(b.y1, cam.y)); }

  function tap(x, y) {
    var t = tileAt(x, y);
    if (ghost) { ghost.c = t.c; ghost.r = t.r; return placeGhost(); }
    if (mode === 'decorate') {
      var it = itemAt(t.c, t.r); selected = it; showEditBar(); return;
    }
    // play mode: clean trash with a tap
    for (var i = 0; i < trash.length; i++) {
      var tq = iso(trash[i].c + 0.5, trash[i].r + 0.5), s = toScreen(tq.x, tq.y - 26);
      if (Math.hypot(s.x - x, s.y - y) < 28 * Math.max(0.8, cam.z) && !trash[i].claimed) { clean(trash[i], null); return; }
    }
  }

  /* ================= placing / decorating ================= */
  function canPlace(t, c, r, moving) {
    if (c < 0 || r < 0 || c >= S.N || r >= S.N) return false;
    var dr = door(); if (c === dr.c && r === dr.r) return false;
    var ex = itemAt(c, r); if (ex && ex !== moving) return false;
    if (people.some(function (p) { return !p.role && p.seat && p.seat === moving; })) return false;
    // keep paths open
    var saved = moving ? { c: moving.c, r: moving.r } : null, tmp = { t: t, c: c, r: r };
    if (moving) { moving.c = c; moving.r = r; } else S.items.push(tmp);
    var ok = ITEMS[t].kind === 'rug' || reachableAll();
    if (moving) { moving.c = saved.c; moving.r = saved.r; } else S.items.pop();
    return ok;
  }
  function placeGhost() {
    if (!canPlace(ghost.t, ghost.c, ghost.r, ghost.moving)) { play('bad'); K.toast(tr('ما ينفع هنا، لازم يبقى طريق للزبائن', "Can't go here. Keep a path for customers")); return; }
    if (ghost.moving) { var mv = ghost.moving; trash.forEach(function (x) { if (x.it === mv) { x.c = ghost.c; x.r = ghost.r; } }); mv.c = ghost.c; mv.r = ghost.r; }
    else { S.coins -= ITEMS[ghost.t].price; S.items.push({ t: ghost.t, c: ghost.c, r: ghost.r }); }
    play('place'); ghost = null; save(); hud(); resetPeople(); showEditBar(); refreshDecor();
  }
  function resetPeople() {   // after the layout changes, re-route everyone safely
    orders.forEach(function (o) { if (o.station) o.station.busy = null; });
    S.items.forEach(function (it) { it.busy = null; });
    people.forEach(function (p) {
      if (p.role) { p.job = null; p.carry = null; p.path = null; var s = freeSpot(p.id); p.x = s.c; p.y = s.r; }
    });
    orders.forEach(function (o) { if (o.st !== 'queued') o.st = 'queued'; o.station = null; });
    trash.forEach(function (x) { x.claimed = null; });
  }

  /* ================= HTML HUD + panels ================= */
  var hudEl = el('div', 'sh-hud');
  hudEl.innerHTML =
    '<div class="sh-top">' +
      '<div class="sh-lvl"><span class="sh-lv num"></span><span class="sh-xp"><i></i></span></div>' +
      '<div class="sh-coins num" aria-live="polite"></div>' +
      '<div class="sh-rate num"></div>' +
    '</div>' +
    '<div class="sh-zoom"><button type="button" data-z="1" aria-label="' + tr('تكبير', 'Zoom in') + '">+</button><button type="button" data-z="-1" aria-label="' + tr('تصغير', 'Zoom out') + '">−</button></div>' +
    '<nav class="sh-bar" aria-label="' + tr('أدوات المحل', 'Shop tools') + '">' +
      btn('menu', '📋', tr('المنيو', 'Menu')) + btn('pantry', '🧺', tr('المخزن', 'Pantry')) + btn('decor', '🛋️', tr('تصميم', 'Design')) +
      btn('staff', '👥', tr('الموظفين', 'Staff')) + btn('daily', '🎁', tr('اليومي', 'Daily')) + btn('more', '⋯', tr('المزيد', 'More')) +
    '</nav>' +
    '<div class="sh-edit" hidden></div>';
  function btn(id, ic, t) { return '<button type="button" data-open="' + id + '"><span class="ic" aria-hidden="true">' + ic + '</span><span class="tx">' + t + '</span><b class="dot" hidden></b></button>'; }
  stage.appendChild(hudEl);
  hudEl.querySelectorAll('[data-z]').forEach(function (b) { b.addEventListener('click', function () { zoomTo(cam.z * (b.getAttribute('data-z') === '1' ? 1.25 : 0.8)); }); });
  hudEl.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-open')); }); });
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function hud() {
    hudEl.querySelector('.sh-lv').textContent = (S.lvl >= MAX_LEVEL ? 'MAX' : S.lvl);
    hudEl.querySelector('.sh-xp i').style.width = (S.lvl >= MAX_LEVEL ? 100 : Math.min(100, S.xp / need(S.lvl) * 100)) + '%';
    hudEl.querySelector('.sh-lvl').setAttribute('aria-label', tr('المستوى ', 'Level ') + S.lvl);
    hudEl.querySelector('.sh-coins').textContent = '🪙 ' + fmt(S.coins);
    hudEl.querySelector('.sh-rate').textContent = '★ ' + S.rating.toFixed(1);
    hudEl.querySelector('[data-open="daily"] .dot').hidden = !(S.gift.day !== day() || S.quiz.day !== day());
    hudEl.querySelector('[data-open="more"] .dot').hidden = !(S.lvl >= PRIZE_LEVEL && !S.prizeSeen);
  }

  // bottom sheet
  var sheet = el('div', 'sh-sheet'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'false'); sheet.hidden = true;
  sheet.innerHTML = '<div class="sh-sh-head"><h2 class="sh-sh-t" id="sh-t"></h2><button type="button" class="sh-x" aria-label="' + tr('إغلاق', 'Close') + '">✕</button></div><div class="sh-tabs" hidden></div><div class="sh-sh-body"></div>';
  sheet.setAttribute('aria-labelledby', 'sh-t');
  stage.appendChild(sheet);
  sheet.querySelector('.sh-x').addEventListener('click', closeSheet);
  var sheetFor = null;
  function openSheet(id, title) {
    sheetFor = id; hudEl.classList.add('sheet-open'); sheet.querySelector('.sh-sh-t').textContent = title; sheet.querySelector('.sh-tabs').hidden = true; sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add('in'); }); return sheet.querySelector('.sh-sh-body');
  }
  function closeSheet() { sheet.classList.remove('in'); sheetFor = null; hudEl.classList.remove('sheet-open'); setTimeout(function () { if (!sheetFor) sheet.hidden = true; }, 220); if (mode === 'decorate' && !ghost) exitDecor(); }
  function open(id) {
    if (sheetFor === id) return closeSheet();
    if (mode === 'decorate' && id !== 'decor') exitDecor();
    ({ menu: openMenu, pantry: openPantry, decor: openDecor, staff: openStaff, daily: openDaily, more: openMore })[id]();
    play('pop');
  }
  function h(tag, cls, html) { var e = el(tag, cls); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- menu: choose dishes, set prices, upgrade recipes ----
  function openMenu() {
    var b = openSheet('menu', tr('منيو محلك', 'Your menu')); b.innerHTML = '';
    var on = DISH.filter(function (x) { return S.menu[x.id].on; }).length;
    b.appendChild(h('p', 'sh-note', tr('اختر ', 'Choose up to ') + '<b class="num">' + slots(S.lvl) + '</b>' + tr(' أصناف. الزبون يحب الجودة العالية والسعر المعقول.', ' items. Customers love high quality at a fair price.') + ' <span class="num">(' + on + '/' + slots(S.lvl) + ')</span>'));
    DISH.forEach(function (x) {
      var m = S.menu[x.id], locked = x.lvl > S.lvl, card = h('div', 'sh-dish' + (locked ? ' locked' : '') + (m.on ? ' on' : ''));
      var hasSt = stationsOf(x.st).length > 0;
      card.innerHTML = '<img src="' + (window.SNK_BASE || '/') + 'img/' + x.id + '-480.webp" alt="" loading="lazy" width="72" height="72" onerror="this.style.visibility=\'hidden\'">' +
        '<div class="sh-dish-in"><p class="sh-dish-n">' + esc(x.name) + '</p>' +
        (locked ? '<p class="sh-dish-m">🔒 ' + tr('يفتح بالمستوى ', 'Unlocks at level ') + '<span class="num">' + x.lvl + '</span></p>' :
          '<p class="sh-dish-m"><span class="q">' + '★'.repeat(m.q) + '<i>' + '★'.repeat(Q_MAX - m.q) + '</i></span> · ' + ST[x.st][0] + (hasSt ? '' : ' <b class="warn">' + tr('(اشترِها من التصميم)', '(buy it in Design)') + '</b>') + '</p>' +
          '<div class="sh-price"><button type="button" data-p="-1" aria-label="' + tr('أنقص السعر', 'Lower price') + '">−</button><span class="num">🪙 ' + m.price + '</span><button type="button" data-p="1" aria-label="' + tr('زِد السعر', 'Raise price') + '">+</button><small>' + tr('المناسب ', 'Fair ') + '<span class="num">' + Math.round(fairPrice(x)) + '</span></small></div>') +
        '</div>' +
        (locked ? '' : '<div class="sh-dish-act"><label class="sw"><input type="checkbox"' + (m.on ? ' checked' : '') + '><span>' + tr('بالمنيو', 'On menu') + '</span></label>' +
          (m.q < Q_MAX ? '<button type="button" class="sh-up">' + tr('طوّر الوصفة', 'Upgrade recipe') + '</button>' : '<span class="sh-max">' + tr('أعلى جودة', 'Top quality') + '</span>') + '</div>');
      if (!locked) {
        card.querySelectorAll('[data-p]').forEach(function (pb) { pb.addEventListener('click', function () { m.price = Math.max(1, Math.min(Math.round(fairPrice(x) * 2), m.price + Number(pb.getAttribute('data-p')))); card.querySelector('.sh-price .num').textContent = '🪙 ' + m.price; save(); }); });
        card.querySelector('input').addEventListener('change', function (e) {
          var cnt = DISH.filter(function (y) { return S.menu[y.id].on && y.lvl <= S.lvl; }).length;
          if (e.target.checked && cnt >= slots(S.lvl)) { e.target.checked = false; K.toast(tr('المنيو مليان. شيل صنف أول.', 'Menu is full. Remove an item first.')); return; }
          if (!e.target.checked && cnt <= 1) { e.target.checked = true; K.toast(tr('لازم صنف واحد على الأقل', 'Keep at least one item')); return; }
          m.on = e.target.checked; card.classList.toggle('on', m.on); save();
        });
        var ub = card.querySelector('.sh-up'); if (ub) ub.addEventListener('click', function () { upgradeRecipe(x); });
      }
      b.appendChild(card);
    });
    var sug = h('div', 'sh-suggest', '<p>' + tr('عندك فكرة نكهة جديدة؟ اقترحها على سناكد!', 'Got an idea for a new flavour? Suggest it to SNAKD!') + '</p><button type="button" class="btn btn-red">' + tr('اقترح صنف جديد', 'Suggest a new item') + '</button>');
    sug.querySelector('button').addEventListener('click', openSuggest); b.appendChild(sug);
  }
  function upgradeRecipe(x) {
    var m = S.menu[x.id], nq = m.q + 1, cost = Q_COST[nq];
    var rows = x.ing.map(function (k) { var have = S.inv[k]; return '<li class="' + (have >= cost ? 'ok' : 'no') + '"><span>' + ING[k][0] + ' ' + ingName(k) + '</span><b class="num">' + have + ' / ' + cost + '</b></li>'; }).join('');
    var can = x.ing.every(function (k) { return S.inv[k] >= cost; });
    var node = h('div', 'sh-recipe', '<ul>' + rows + '</ul><p class="sh-note">' + tr('الجودة الأعلى = زبائن أسعد، سعر أعلى، ونقاط خبرة أكثر.', 'Higher quality = happier customers, higher price and more XP.') + '</p>');
    var pn = K.panel({ kicker: x.name, title: tr('الجودة ', 'Quality ') + '★'.repeat(nq), node: node, buttons: [
      can ? { label: tr('طوّرها', 'Upgrade'), primary: true, on: function () { x.ing.forEach(function (k) { S.inv[k] -= cost; }); m.q = nq; m.price = Math.round(fairPrice(x)); gainXp(10 * nq); save(); play('win'); pn.close(); openMenu(); K.toast(tr('وصفة أطيب! ', 'Tastier recipe! ') + x.name); } }
        : { label: tr('احصل على مكونات', 'Get ingredients'), primary: true, on: function () { pn.close(); openPantry(); } },
      { label: tr('رجوع', 'Back'), on: function () { pn.close(); } }] });
  }

  // ---- pantry: ingredients + market ----
  function ingPrice(k) { var i = ING_IDS.indexOf(k); return 20 + (i % 5) * 6 + Math.floor(S.lvl * 1.5); }
  function openPantry() {
    var b = openSheet('pantry', tr('المخزن', 'Pantry')); b.innerHTML = '';
    b.appendChild(h('p', 'sh-note', tr('المكونات تطوّر وصفاتك. تجيك مجانًا كل يوم من 🎁، أو اشترِها هنا.', 'Ingredients upgrade your recipes. Get free ones daily from 🎁, or buy them here.')));
    var grid = h('div', 'sh-ings');
    ING_IDS.forEach(function (k) {
      var p = ingPrice(k), c = h('div', 'sh-ing', '<span class="e" aria-hidden="true">' + ING[k][0] + '</span><span class="n">' + ingName(k) + '</span><b class="num">×' + S.inv[k] + '</b><button type="button" class="num">+1 · 🪙' + p + '</button>');
      c.querySelector('button').addEventListener('click', function () {
        if (S.coins < p) { play('bad'); return K.toast(tr('ما عندك كوينز كفاية', 'Not enough coins')); }
        S.coins -= p; S.inv[k]++; save(); hud(); play('place'); c.querySelector('b').textContent = '×' + S.inv[k];
      });
      grid.appendChild(c);
    });
    b.appendChild(grid);
  }

  // ---- design: buy, place, move, sell; floor & wall; expand ----
  function itemIcon(t) {
    var cv = d.createElement('canvas'), px = 2; cv.width = 64 * px; cv.height = 72 * px; cv.className = 'sh-ico';
    var gg0 = g; g = cv.getContext('2d'); g.scale(px, px); g.translate(32, 58); g.scale(0.7, 0.7); drawItem(t, -0.5, -0.5); g = gg0;
    return cv;
  }
  var decorTab = 'items';
  function openDecor() {
    mode = 'decorate'; selected = null; showEditBar();
    var b = openSheet('decor', tr('صمّم محلك', 'Design your shop'));
    var tabs = sheet.querySelector('.sh-tabs'); tabs.hidden = false;
    tabs.innerHTML = '<button type="button" data-t="items">' + tr('أغراض', 'Items') + '</button><button type="button" data-t="floor">' + tr('الأرضية', 'Floor') + '</button><button type="button" data-t="wall">' + tr('الجدران', 'Walls') + '</button><button type="button" data-t="size">' + tr('توسعة', 'Expand') + '</button>';
    tabs.querySelectorAll('button').forEach(function (x) { x.addEventListener('click', function () { decorTab = x.getAttribute('data-t'); refreshDecor(); }); });
    refreshDecor();
    void b;
  }
  function refreshDecor() {
    if (sheetFor !== 'decor') return;
    var b = sheet.querySelector('.sh-sh-body'); b.innerHTML = '';
    sheet.querySelectorAll('.sh-tabs button').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-t') === decorTab ? 'true' : 'false'); });
    if (decorTab === 'items') {
      b.appendChild(h('p', 'sh-note', tr('اختر غرض، بعدين اضغط مكانه بالمحل. اضغط أي غرض بالمحل عشان تحرّكه أو تبيعه.', 'Pick an item, then tap a spot in the shop. Tap anything in the shop to move or sell it.')));
      var row = h('div', 'sh-cat');
      ITEM_ORDER.forEach(function (k) {
        var it = ITEMS[k], lk = it.lvl > S.lvl, c = h('button', 'sh-ci' + (lk ? ' locked' : ''));
        c.type = 'button'; c.appendChild(itemIcon(k));
        c.appendChild(h('span', 'n', esc(it.name)));
        c.appendChild(h('span', 'p num', lk ? '🔒 ' + tr('مستوى ', 'Lv ') + it.lvl : '🪙 ' + it.price + (it.decor ? ' · ✨' + it.decor : '')));
        c.addEventListener('click', function () {
          if (lk) return K.toast(tr('يفتح بالمستوى ', 'Unlocks at level ') + it.lvl);
          if (S.coins < it.price) { play('bad'); return K.toast(tr('ما عندك كوينز كفاية', 'Not enough coins')); }
          ghost = { t: k, c: null, r: null }; selected = null; minimise(); showEditBar();
        });
        row.appendChild(c);
      });
      b.appendChild(row);
    } else if (decorTab === 'floor' || decorTab === 'wall') {
      var list = decorTab === 'floor' ? FLOORS : WALLS, key = decorTab === 'floor' ? 'f' : 'w', sw = h('div', 'sh-sw');
      list.forEach(function (f, i) {
        var own = S.owned[key].indexOf(i) >= 0, lk = f[2] > S.lvl, cur = (decorTab === 'floor' ? S.floor : S.wall) === i;
        var c = h('button', 'sh-swi' + (cur ? ' cur' : '') + (lk ? ' locked' : ''), '<span style="background:linear-gradient(135deg,' + f[0] + ' 50%,' + f[1] + ' 50%)"></span><b class="num">' + (cur ? '✓' : own ? tr('عندك', 'Owned') : lk ? '🔒 ' + f[2] : '🪙 ' + f[3]) + '</b>');
        c.type = 'button';
        c.addEventListener('click', function () {
          if (lk) return K.toast(tr('يفتح بالمستوى ', 'Unlocks at level ') + f[2]);
          if (!own) { if (S.coins < f[3]) { play('bad'); return K.toast(tr('ما عندك كوينز كفاية', 'Not enough coins')); } S.coins -= f[3]; S.owned[key].push(i); }
          if (decorTab === 'floor') S.floor = i; else S.wall = i; save(); hud(); play('place'); refreshDecor();
        });
        sw.appendChild(c);
      });
      b.appendChild(sw);
    } else {
      var nx = SIZES.find(function (s) { return s[0] > S.N; });
      if (!nx) b.appendChild(h('p', 'sh-note', tr('محلك بأكبر حجم! 🎉', 'Your shop is at full size! 🎉')));
      else {
        var lk2 = nx[1] > S.lvl, box2 = h('div', 'sh-expand', '<p class="big num">' + S.N + '×' + S.N + ' → ' + nx[0] + '×' + nx[0] + '</p><p class="sh-note">' + (lk2 ? '🔒 ' + tr('يفتح بالمستوى ', 'Unlocks at level ') + nx[1] : tr('مساحة أكبر = طاولات أكثر وزبائن أكثر.', 'More space = more tables and more customers.')) + '</p>' + (lk2 ? '' : '<button type="button" class="btn btn-red num">' + tr('وسّع بـ ', 'Expand for ') + '🪙 ' + fmt(nx[2]) + '</button>'));
        var eb = box2.querySelector('button');
        if (eb) eb.addEventListener('click', function () {
          if (S.coins < nx[2]) { play('bad'); return K.toast(tr('ما عندك كوينز كفاية', 'Not enough coins')); }
          S.coins -= nx[2]; var old = S.N; S.N = nx[0];
          // the door moves with the wall: shift anything that would sit on it
          var dr = door(), it = itemAt(dr.c, dr.r); if (it) { it.c = 1; it.r = old; }
          cam.auto = true; fitCam(); save(); hud(); play('win'); resetPeople(); refreshDecor(); K.toast(tr('محلك صار أكبر!', 'Your shop got bigger!'));
        });
        b.appendChild(box2);
      }
    }
  }
  function minimise() { sheet.classList.remove('in'); hudEl.classList.remove('sheet-open'); setTimeout(function () { if (ghost) sheet.hidden = true; }, 220); }
  function showEditBar() {
    var bar = hudEl.querySelector('.sh-edit');
    if (mode !== 'decorate') { bar.hidden = true; return; }
    bar.hidden = false;
    if (ghost) {
      bar.innerHTML = '<span>' + (ghost.moving ? tr('اضغط المكان الجديد', 'Tap the new spot') : tr('اضغط مكان ', 'Tap where to put the ') + esc(ITEMS[ghost.t].name)) + '</span><button type="button" class="x">' + tr('إلغاء', 'Cancel') + '</button>';
      bar.querySelector('.x').addEventListener('click', function () { ghost = null; showEditBar(); backToDecor(); });
    } else if (selected) {
      var it = ITEMS[selected.t];
      bar.innerHTML = '<span>' + esc(it.name) + '</span><button type="button" class="mv">' + tr('حرّك', 'Move') + '</button><button type="button" class="sl num">' + tr('بيع ', 'Sell ') + '🪙' + Math.round(it.price / 2) + '</button><button type="button" class="x">✓</button>';
      bar.querySelector('.mv').addEventListener('click', function () { ghost = { t: selected.t, c: selected.c, r: selected.r, moving: selected }; selected = null; minimise(); showEditBar(); });
      bar.querySelector('.sl').addEventListener('click', function () {
        var k = it.kind;
        if ((k === 'station' && stationsOf(selected.t).length <= 1 && DISH.some(function (x) { return x.st === selected.t && S.menu[x.id].on; })) ) return K.toast(tr('أصناف المنيو تحتاج هذي. شيلها من المنيو أول.', 'Menu items need this. Take them off the menu first.'));
        if (k === 'seat' && seats().length <= 1) return K.toast(tr('خلّ طاولة وحدة على الأقل', 'Keep at least one table'));
        if (people.some(function (p) { return p.seat === selected; })) return K.toast(tr('فيه زبون جالس! جرّب بعدين.', 'A customer is sitting there! Try later.'));
        S.items = S.items.filter(function (x) { return x !== selected; }); trash = trash.filter(function (x) { return x.it !== selected; });
        S.coins += Math.round(it.price / 2); selected = null; save(); hud(); play('pop'); resetPeople(); showEditBar();
      });
      bar.querySelector('.x').addEventListener('click', function () { selected = null; showEditBar(); });
    } else {
      bar.innerHTML = '<span>' + tr('وضع التصميم', 'Design mode') + '</span><button type="button" class="cat">' + tr('المتجر', 'Catalogue') + '</button><button type="button" class="x">' + tr('تم', 'Done') + '</button>';
      bar.querySelector('.cat').addEventListener('click', backToDecor);
      bar.querySelector('.x').addEventListener('click', function () { exitDecor(); closeSheet(); });
    }
  }
  function backToDecor() { sheet.hidden = false; sheetFor = 'decor'; hudEl.classList.add('sheet-open'); requestAnimationFrame(function () { sheet.classList.add('in'); }); refreshDecor(); }
  function exitDecor() { mode = 'play'; ghost = null; selected = null; showEditBar(); }

  // ---- staff ----
  function openStaff() {
    var b = openSheet('staff', tr('فريقك', 'Your team')); b.innerHTML = '';
    b.appendChild(h('p', 'sh-note', tr('الشيف يطبخ، الويتر يوصّل الطلبات، والمنظّف ينظّف الطاولات. كل ما اشتغلوا أكثر صاروا أسرع.', 'Chefs cook, waiters deliver and cleaners clear tables. The more they work, the faster they get.')));
    S.staff.forEach(function (s) { b.appendChild(h('div', 'sh-st', '<span class="r">' + { chef: '👨‍🍳', waiter: '🛎️', cleaner: '🧹' }[s.role] + ' ' + STAFF[s.role][0] + '</span><span class="num">' + tr('مستوى ', 'Lv ') + s.lvl + '</span><span class="sh-xp"><i style="width:' + Math.min(100, s.xp / (25 * s.lvl) * 100) + '%"></i></span>')); });
    ['chef', 'waiter', 'cleaner'].forEach(function (role) {
      var have = S.staff.filter(function (s) { return s.role === role; }).length, max = staffMax(role, S.lvl), cost = hireCost(role, have);
      var row = h('div', 'sh-hire', '<span>' + tr('وظّف ', 'Hire a ') + STAFF[role][0] + ' <small class="num">(' + have + '/' + max + ')</small></span>');
      if (have >= max) row.appendChild(h('small', 'lk', max === 0 || have >= staffMax(role, MAX_LEVEL) ? tr('🔒 بعدين', '🔒 Later') : tr('🔒 مستوى أعلى', '🔒 Higher level')));
      else { var bt = h('button', 'btn btn-red num', '🪙 ' + cost); bt.type = 'button'; bt.addEventListener('click', function () { if (S.coins < cost) { play('bad'); return K.toast(tr('ما عندك كوينز كفاية', 'Not enough coins')); } S.coins -= cost; S.staff.push({ role: role, lvl: 1, xp: 0 }); save(); hud(); spawnStaff(); play('win'); openStaff(); }); row.appendChild(bt); }
      b.appendChild(row);
    });
  }

  // ---- daily gift + daily question ----
  function openDaily() {
    var b = openSheet('daily', tr('هدية اليوم', "Today's gift")); b.innerHTML = '';
    var today = day();
    var g1 = h('div', 'sh-daily');
    if (S.gift.day !== today) {
      g1.innerHTML = '<p>' + tr('مكونات مجانية كل يوم. ارجع بكرة وتزيد الهدية!', 'Free ingredients every day. Come back tomorrow for a bigger gift!') + '</p><button type="button" class="btn btn-red">' + tr('افتح الهدية 🎁', 'Open the gift 🎁') + '</button>';
      g1.querySelector('button').addEventListener('click', function () {
        var y = new Date(Date.now() - 864e5); var yd; try { yd = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(y); } catch (e) { yd = ''; }
        S.gift.streak = S.gift.day === yd ? Math.min(7, S.gift.streak + 1) : 1; S.gift.day = today;
        var n = 3 + S.gift.streak, got = {}, pool = [];
        DISH.forEach(function (x) { if (x.lvl <= S.lvl + 2) pool = pool.concat(x.ing); });
        for (var i = 0; i < n; i++) { var k = K.pick(pool); got[k] = (got[k] || 0) + 1; S.inv[k]++; }
        var coins = 20 * S.gift.streak; S.coins += coins; save(); hud(); play('win');
        g1.innerHTML = '<p class="got">' + Object.keys(got).map(function (k) { return '<span>' + ING[k][0] + ' ' + ingName(k) + ' <b class="num">×' + got[k] + '</b></span>'; }).join('') + '<span>🪙 <b class="num">+' + coins + '</b></span></p><p class="sh-note">' + tr('أيام متتالية: ', 'Day streak: ') + '<b class="num">' + S.gift.streak + '</b></p>';
      });
    } else g1.innerHTML = '<p>' + tr('أخذت هدية اليوم ✅ ارجع بكرة!', "You've opened today's gift ✅ Come back tomorrow!") + '</p>';
    b.appendChild(g1);
    var q = QUIZ[(Number(today.replace(/-/g, '')) + 3) % QUIZ.length], g2 = h('div', 'sh-quiz');
    if (S.quiz.day !== today) {
      g2.innerHTML = '<p class="kq">' + tr('سؤال اليوم', 'Question of the day') + '</p><p class="qq">' + q[0] + '</p>';
      q[1].forEach(function (a, i) {
        var bt = h('button', 'btn btn-line', a); bt.type = 'button';
        bt.addEventListener('click', function () {
          S.quiz.day = today; var right = i === q[2];
          if (right) { var k = K.pick(ING_IDS.filter(function (x) { return DISH.some(function (y) { return y.lvl <= S.lvl && y.ing.indexOf(x) >= 0; }); })); S.inv[k] += 2; gainXp(15); play('win'); }
          else play('bad');
          save(); hud();
          g2.innerHTML = '<p class="qq">' + (right ? tr('صح! 🎉 ', 'Correct! 🎉 ') : tr('قريبة! الجواب: ', 'Close! The answer: ') + q[1][q[2]]) + '</p>' + (right ? '<p class="sh-note">' + tr('أخذت مكونات إضافية و15 نقطة خبرة.', 'You got bonus ingredients and 15 XP.') + '</p>' : '');
        });
        g2.appendChild(bt);
      });
    } else g2.innerHTML = '<p class="qq">' + tr('جاوبت سؤال اليوم ✅', "You've answered today's question ✅") + '</p>';
    b.appendChild(g2);
  }

  // ---- more: shop name, prize, suggestion, start over ----
  function openMore() {
    var b = openSheet('more', tr('المزيد', 'More')); b.innerHTML = '';
    var st = h('div', 'sh-stats num', '<span>' + tr('زبائن خدمتهم', 'Customers served') + '<b>' + fmt(S.stats.served) + '</b></span><span>' + tr('دخل المحل', 'Shop earnings') + '<b>🪙 ' + fmt(S.stats.earned) + '</b></span><span>' + tr('الديكور', 'Decor') + '<b>✨ ' + decorScore() + '</b></span>');
    b.appendChild(st);
    var pz = h('div', 'sh-prize', '<p><b>🍿 ' + tr('جائزة المحل', 'Shop prize') + '</b> · ' + tr('وصّل محلك للمستوى ', 'Get your shop to level ') + '<span class="num">' + PRIZE_LEVEL + '</span>' + tr(' واربح فشار مجاني من شباك سناكد المروج.', ' and win a free popcorn at the SNAKD Al Muruj window.') + '</p>');
    if (S.lvl >= PRIZE_LEVEL) { var pb = h('button', 'btn btn-red', tr('استلم فشارك المجاني', 'Get your free popcorn')); pb.type = 'button'; pb.addEventListener('click', function () { closeSheet(); openPrize(); }); pz.appendChild(pb); }
    else pz.appendChild(h('p', 'sh-note num', tr('باقي ', 'Levels to go: ') + (PRIZE_LEVEL - S.lvl) + tr(' مستويات', '')));
    b.appendChild(pz);
    var acts = h('div', 'sh-acts');
    [[tr('غيّر اسم المحل', 'Rename shop'), nameShop], [tr('اقترح صنف جديد', 'Suggest a new item'), openSuggest], [tr('كيف ألعب؟', 'How to play'), function () { closeSheet(); intro(); }], [tr('ابدأ من جديد', 'Start over'), startOver]].forEach(function (a) {
      var bt = h('button', 'btn btn-line', a[0]); bt.type = 'button'; bt.addEventListener('click', a[1]); acts.appendChild(bt);
    });
    b.appendChild(acts);
  }
  function openPrize() {
    S.prizeSeen = true; save(); hud();
    K.prize({ game: 'shop', store: 'snakd_sprize', kicker: tr('جائزة المحل', 'Shop prize'),
      intro: tr('كفو! محلك وصل المستوى ' + PRIZE_LEVEL + '. اكتب اسمك ورقم جوالك ونعطيك كود فشار مجاني بأي نكهة من شباك سناكد المروج. الجائزة مرة وحدة لكل رقم.', 'Well done! Your shop reached level ' + PRIZE_LEVEL + '. Add your name and mobile number and we\'ll give you a code for a free popcorn in any flavour at the SNAKD Al Muruj window. One prize per number.'),
      wait: tr('لحظة، نحفظ تقدم محلك… يُحسب 3 مستويات باليوم كحد أقصى، فإذا ما زبط جرّب بكرة.', "Hold on, still saving your shop's progress. Up to 3 levels a day count, so if it doesn't work yet, try again tomorrow."),
      already: tr('هذا الرقم استلم جائزة المحل من قبل.', 'This number has already received the shop prize.'),
      shareText: tr('وصّلت محلي في لعبة سناكد للمستوى ' + PRIZE_LEVEL + ' وفزت بفشار مجاني! جرّبها', 'My SNAKD shop hit level ' + PRIZE_LEVEL + ' and I won free popcorn! Try it'),
      back: tr('رجوع للمحل', 'Back to my shop') });
  }
  function nameShop(first) {
    var f = h('form', 'pz', '<label class="fld" for="sh-name">' + tr('اسم محلك', 'Your shop name') + '</label><input class="inp" id="sh-name" maxlength="22" autocomplete="off">');
    f.querySelector('input').value = S.name || '';
    var done = function () { var v = f.querySelector('input').value.replace(/\s+/g, ' ').trim().slice(0, 22); S.name = v || tr('محل سناكد', 'SNAKD shop'); save(); pn.close(); if (first === true) tips(); };
    f.addEventListener('submit', function (e) { e.preventDefault(); done(); });
    var pn = K.panel({ sprite: 'exp-yum', kicker: tr('محلك سناكد', 'My SNAKD Shop'), title: tr('وش نسمّي محلك؟', 'Name your shop'), node: f, buttons: [{ label: tr('تمام', 'Save'), primary: true, on: done }] });
    setTimeout(function () { f.querySelector('input').focus(); }, 300);
  }
  function startOver() {
    var pn = K.panel({ kicker: tr('ابدأ من جديد', 'Start over'), title: tr('متأكد؟', 'Are you sure?'), body: tr('بينمسح محلك وكل تقدمك على هذا الجوال، وما يرجع.', 'Your shop and all progress on this phone will be erased. This cannot be undone.'),
      buttons: [{ label: tr('إيه، امسح وابدأ', 'Yes, erase and restart'), primary: true, on: function () { var keep = S.prizeSeen; S = fresh(); S.prizeSeen = keep; save(); pn.close(); closeSheet(); people = []; orders = []; trash = []; spawnStaff(); cam.auto = true; fitCam(); hud(); nameShop(true); } }, { label: tr('لا، رجوع', 'No, go back'), on: function () { pn.close(); } }] });
  }

  // ---- suggest a new item → "Flavour Ideas" tab in the SNAKD sheet ----
  function openSuggest() {
    var endpoint = stage.getAttribute('data-endpoint') || '';
    var f = h('form', 'pz', '<p class="pz-intro">' + tr('اقترح صنف أو نكهة تتمنى تشوفها في سناكد. فريق سناكد يقرأ كل الاقتراحات.', "Suggest an item or flavour you'd love to see at SNAKD. The SNAKD team reads every idea.") + '</p>' +
      '<label class="fld" for="sg-t">' + tr('اسم الصنف', 'Item name') + '</label><input class="inp" id="sg-t" maxlength="40">' +
      '<label class="fld" for="sg-d">' + tr('وصفه (اختياري)', 'Describe it (optional)') + '</label><textarea class="inp" id="sg-d" maxlength="300" rows="3"></textarea>' +
      '<label class="fld" for="sg-n">' + tr('اسمك (اختياري)', 'Your name (optional)') + '</label><input class="inp" id="sg-n" maxlength="40" autocomplete="given-name">' +
      '<p class="pz-err" role="alert" hidden></p>');
    var pn = K.panel({ sprite: 'exp-think', kicker: tr('اقتراحك يهمنا', 'Your idea matters'), title: tr('اقترح صنف جديد', 'Suggest a new item'), node: f,
      buttons: [{ label: tr('أرسل الاقتراح', 'Send idea'), primary: true, on: send }, { label: tr('رجوع', 'Back'), on: function () { pn.close(); } }] });
    function err(m) { var e = f.querySelector('.pz-err'); e.textContent = m; e.hidden = false; }
    function send() {
      var t = f.querySelector('#sg-t').value.replace(/\s+/g, ' ').trim(), ds = f.querySelector('#sg-d').value.trim(), nm = f.querySelector('#sg-n').value.replace(/\s+/g, ' ').trim();
      if (t.length < 2) return err(tr('اكتب اسم الصنف.', 'Enter the item name.'));
      if (!endpoint) return err(tr('الاقتراحات مو متاحة في هذي النسخة.', 'Suggestions are not available in this version.'));
      var last = Number(ls('snakd_idea_t') || 0); if (Date.now() - last < 60000) return err(tr('شكرًا! انتظر دقيقة قبل الاقتراح الجاي.', 'Thanks! Wait a minute before the next idea.'));
      var btn0 = pn.el.querySelector('.btn-red'); btn0.disabled = true;
      fetch(endpoint, { method: 'POST', body: JSON.stringify({ action: 'idea', title: t, desc: ds, name: nm, lvl: S.lvl, lang: L, hp: '' }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          btn0.disabled = false;
          if (!r.ok) return err(tr('ما قدرنا نرسل. جرّب مرة ثانية.', "Couldn't send. Please try again."));
          ls('snakd_idea_t', String(Date.now())); pn.close(); play('win'); gainXp(5);
          K.panel({ sprite: 'celebrate', kicker: tr('وصلنا!', 'Got it!'), title: tr('شكرًا على اقتراحك', 'Thanks for your idea'), body: tr('فريق سناكد بيشوفه. يمكن تلقاه قريب في المنيو!', 'The SNAKD team will check it out. Maybe you\'ll see it on the menu soon!'), buttons: [{ label: tr('رجوع للمحل', 'Back to my shop'), primary: true, on: function () { this.closest('.g-ov').remove(); } }] });
        })
        .catch(function () { btn0.disabled = false; err(tr('ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية.', "Couldn't connect. Check the internet and try again.")); });
    }
  }

  /* ================= start ================= */
  function intro() {
    var node = h('ul', 'sh-how',
      '<li>📋 ' + tr('اختر أصناف منيوك من منيو سناكد الحقيقي، وحدد أسعارها.', 'Pick your menu from the real SNAKD menu and set the prices.') + '</li>' +
      '<li>🧺 ' + tr('جمّع المكونات وطوّر وصفاتك عشان تصير أطيب.', 'Collect ingredients and upgrade your recipes.') + '</li>' +
      '<li>🛋️ ' + tr('صمّم محلك: طاولات، مكائن، ديكور، أرضية وجدران.', 'Design your shop: tables, machines, decor, floor and walls.') + '</li>' +
      '<li>👥 ' + tr('وظّف شيف وويتر ومنظّف. اضغط ✨ عشان تنظّف بنفسك.', 'Hire chefs, waiters and cleaners. Tap ✨ to clean up yourself.') + '</li>' +
      '<li>🍿 ' + tr('وصّل محلك للمستوى ' + PRIZE_LEVEL + ' واربح فشار مجاني!', 'Reach shop level ' + PRIZE_LEVEL + ' to win a free popcorn!') + '</li>');
    var pn = K.panel({ sprite: 'hero-sm', kicker: tr('محلك سناكد', 'My SNAKD Shop'), title: tr('افتح محلك!', 'Open your shop!'), node: node, buttons: [{ label: tr('يلا نبدأ', "Let's start"), primary: true, on: function () { pn.close(); if (!S.name) nameShop(true); } }] });
  }
  function tips() { K.toast(tr('الزبائن جايين! 🍿', 'Customers are coming! 🍿')); }
  function welcomeBack() {
    var away = Math.min(3 * 3600, (Date.now() - (S.lastSeen || Date.now())) / 1000);
    if (away < 120) return;
    var coins = Math.round(Math.max(S.cpm, 6) * away / 60 * 0.15);
    if (coins < 5) return;
    S.coins += coins; save(); hud();
    var hrs = away >= 3600 ? Math.round(away / 3600) + tr(' ساعة', ' h') : Math.round(away / 60) + tr(' دقيقة', ' min');
    K.panel({ sprite: 'exp-yum', kicker: tr('أهلًا رجعت!', 'Welcome back!'), title: '🪙 +' + fmt(coins), body: tr('محلك اشتغل وأنت غايب ', 'Your shop kept earning while you were away ') + '(' + hrs + ').' + (S.gift.day !== day() ? tr(' وهديتك اليومية تنتظرك 🎁', ' And your daily gift is waiting 🎁') : ''),
      buttons: [{ label: tr('يلا نكمّل', 'Keep going'), primary: true, on: function () { this.closest('.g-ov').remove(); } }] });
  }

  Promise.all([K.fonts(), K.img('hero-sm')]).then(function (a) {
    MS = a[1];
    fitCam(); spawnStaff(); hud(); K.ready();
    requestAnimationFrame(frame);
    if (isNew) intro(); else welcomeBack();
    save();
  });
})();
