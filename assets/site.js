(function () {
  'use strict';
  var html = document.documentElement;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function lang() { return html.lang === 'en' ? 'en' : 'ar'; }

  /* ---------- language ---------- */
  function setLang(l) {
    html.lang = l; html.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('.ar').forEach(function (el) { el.setAttribute('aria-hidden', l !== 'ar'); });
    $$('.en').forEach(function (el) { el.setAttribute('aria-hidden', l !== 'en'); });
    $('#q').placeholder = l === 'ar' ? 'فشار، بونلس، سلاش…' : 'Popcorn, boneless, slush…';
    store('snakd_lang', l);
    renderCraving();
  }

  /* ---------- old survey links ---------- */
  if (/^#(feedback|voucher|staff|results)/.test(location.hash)) {
    $('#notice').classList.add('show');
    history.replaceState(null, '', location.pathname + location.search);
  }

  /* ---------- header shadow ---------- */
  var top = $('#top');
  addEventListener('scroll', function () { top.classList.toggle('scrolled', scrollY > 8); }, { passive: true });

  /* ---------- menu chips follow scroll ---------- */
  var chips = $$('.chips a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        chips.forEach(function (c) { c.classList.toggle('on', c.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-120px 0px -60% 0px' });
    $$('.cat').forEach(function (c) { io.observe(c); });
  }

  /* ---------- menu data, read from the page (single source of truth) ---------- */
  var items = {};
  $$('button.item').forEach(function (b) {
    items[b.dataset.id] = { ar: b.dataset.ar, en: b.dataset.en, price: Number(b.dataset.price), el: b };
  });

  /* ---------- search ---------- */
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[ً-ْـ]/g, '')       // harakat, tatweel
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  }
  $('#q').addEventListener('input', function () {
    var q = norm(this.value.trim()), any = false;
    $$('.cat').forEach(function (cat) {
      var shown = 0;
      $$('button.item', cat).forEach(function (b) {
        var hit = !q || norm(b.textContent + ' ' + b.dataset.en + ' ' + b.dataset.ar).indexOf(q) > -1;
        b.hidden = !hit; if (hit) shown++;
      });
      cat.hidden = shown === 0; if (shown) any = true;
    });
    $('#empty').style.display = any ? 'none' : 'block';
  });

  /* ---------- order sheet ---------- */
  var sheet = $('#sheet');
  var lastFocus = null;
  function openSheet(title, sub) {
    $('#sheet-h').textContent = title;
    $('#sheet-p').textContent = sub;
    var box = $('#sheet-apps'); box.innerHTML = '';
    $$('#apps .row').forEach(function (r) { box.appendChild(r.cloneNode(true)); });
    lastFocus = document.activeElement;
    if (typeof sheet.showModal === 'function') sheet.showModal();
    else { location.hash = '#order'; return; }
  }
  function closeSheet() { if (sheet.open) sheet.close(); }
  sheet.addEventListener('close', function () { if (lastFocus) lastFocus.focus(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  $('#sheet-x').addEventListener('click', closeSheet);
  function subLine() {
    return lang() === 'ar' ? 'اختر التطبيق اللي تطلب منه:' : 'Choose the app to order from:';
  }
  function openItem(id) {
    var it = items[id]; if (!it) return;
    openSheet(it[lang()] + ' · \u2066' + it.price + ' SAR\u2069', subLine());
  }
  $$('button.item').forEach(function (b) { b.addEventListener('click', function () { openItem(b.dataset.id); }); });
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openItem(b.dataset.open); }); });

  /* ---------- What's your craving? ---------- */
  // Each suggestion lists real menu item ids; prices are read from the menu above.
  var picks = {
    '1': { crunchy: ['nachos'], sweet: ['pop-caramel'], chicken: ['boneless-6'], cold: ['refresh'] },
    '2': { crunchy: ['mine', 'cheetos-fries'], sweet: ['pop-saltcaramel', 'pop-caramel', 'slush'], chicken: ['boneless-10', 'fries'], cold: ['refresh', 'refresh'] },
    '3': { crunchy: ['happiness'], sweet: ['happiness'], chicken: ['snakd-combo'], cold: ['happiness'] }
  };
  var form = $('#crave'), out = $('#crave-result'), current = null;
  function renderCraving() {
    if (!current) return;
    var l = lang(), counts = {}, total = 0, names = [];
    current.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; total += items[id].price; });
    Object.keys(counts).forEach(function (id) {
      names.push((counts[id] > 1 ? counts[id] + '× ' : '') + items[id][l]);
    });
    out.innerHTML = '';
    var p1 = document.createElement('p'); p1.style.margin = '0';
    p1.textContent = l === 'ar' ? 'اقتراحنا لك:' : 'We suggest:';
    var b = document.createElement('b'); b.textContent = names.join(l === 'ar' ? ' + ' : ' + ');
    var p2 = document.createElement('p'); p2.style.margin = '4px 0 0';
    var t = document.createElement('span'); t.className = 'tot'; t.textContent = total + ' SAR';
    p2.appendChild(document.createTextNode(l === 'ar' ? 'المجموع تقريباً ' : 'About '));
    p2.appendChild(t);
    p2.appendChild(document.createTextNode(l === 'ar' ? ' بأسعار الشباك' : ' at window prices'));
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn';
    btn.textContent = l === 'ar' ? 'اطلبه الحين' : 'Order it now';
    btn.addEventListener('click', function () { openSheet(names.join(' + '), subLine()); });
    out.append(p1, b, p2, btn);
    out.classList.add('show');
  }
  form.addEventListener('change', function () {
    var who = form.who.value, mood = form.mood.value;
    if (!who || !mood) return;
    current = picks[who][mood].filter(function (id) { return items[id]; });
    if (current.length) renderCraving();
  });

  /* ---------- start ---------- */
  var saved = store('snakd_lang');
  setLang(saved === 'en' ? 'en' : 'ar');
  $('#lang').addEventListener('click', function () { setLang(lang() === 'ar' ? 'en' : 'ar'); });

  /* ---------- offline support ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
})();
