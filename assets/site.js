/* SNAKD brand site: small progressive enhancements. Every link works without this file. */
(function () {
  'use strict';
  var d = document, html = d.documentElement, lang = html.lang === 'en' ? 'en' : 'ar';
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* Language: remember an explicit switch. Only the home page (where QR codes and the bare
     domain land) follows the saved choice; a shared /en/... or Arabic link always opens as sent. */
  $$('[data-lang-switch]').forEach(function (a) {
    a.addEventListener('click', function () { store('snakd_lang', a.getAttribute('data-lang-switch')); });
  });
  if (location.pathname === '/' && store('snakd_lang') === 'en' && !/^#(feedback|voucher|staff|results)/.test(location.hash)) {
    location.replace('/en/' + location.search);
    return;
  }

  /* Old printed QR codes pointed at #feedback, #voucher etc. */
  if (/^#(feedback|voucher|staff|results)/.test(location.hash)) {
    var n = $('#legacy');
    if (n) n.hidden = false;
    history.replaceState(null, '', location.pathname + location.search);
  }

  /* Header border on scroll */
  var hdr = $('.hdr');
  function onScroll() { hdr.classList.toggle('scrolled', scrollY > 6); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile drawer */
  var btn = $('.menu-btn'), drawer = $('#drawer');
  function setDrawer(open) {
    btn.setAttribute('aria-expanded', open);
    drawer.classList.toggle('open', open);
    d.body.classList.toggle('drawer-open', open);
    if (open) { var f = $('a', drawer); if (f) f.focus(); }
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () { setDrawer(btn.getAttribute('aria-expanded') !== 'true'); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) { setDrawer(false); btn.focus(); } });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  }

  /* Dialog helpers */
  function openDialog(dlg) {
    if (!dlg || typeof dlg.showModal !== 'function') return false;
    if (drawer && drawer.classList.contains('open')) setDrawer(false);
    dlg.showModal();
    return true;
  }
  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  });

  /* Order Now: opens the partner sheet; falls back to the /order/ page */
  var od = $('#order-dialog');
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-order]');
    if (!a) return;
    var pd = $('#product-dialog');
    if (pd && pd.open) pd.close();
    if (openDialog(od)) e.preventDefault();
  });

  /* Product detail */
  var pdlg = $('#product-dialog');
  if (pdlg) {
    var slot = $('.slot', pdlg);
    $$('.card[data-id]').forEach(function (card) {
      $('.hit', card).addEventListener('click', function () {
        slot.innerHTML = '';
        var c = slot.appendChild($('.more', card).cloneNode(true));
        c.className = 'in';
        var h = $('.pd-title', c); if (h) h.id = 'pd-h';
        openDialog(pdlg);
        if (history.replaceState) history.replaceState(null, '', '#' + card.getAttribute('data-id'));
      });
    });
    pdlg.addEventListener('close', function () {
      if (/^#[a-z0-9-]+$/.test(location.hash) && $('.card[data-id="' + location.hash.slice(1) + '"]')) history.replaceState(null, '', location.pathname);
    });
    // Shareable product links: /menu/#nachos opens that product
    var deep = location.hash && $('.card[data-id="' + location.hash.slice(1).replace(/[^a-z0-9-]/g, '') + '"]');
    if (deep) { deep.scrollIntoView({ block: 'center' }); $('.hit', deep).click(); }
  }

  /* Five-meal carousel: auto-rotates, loops, swipe, arrows, dots, pause.
     Stops on hover/focus/touch; never auto-rotates with reduced motion. */
  var car = $('.carousel');
  if (car) {
    var slides = $$('.slide', car), dots = $$('.dot', car), n = slides.length, cur = 0, timer = null;
    var rtl = html.dir === 'rtl', ms = +car.getAttribute('data-interval') || 4500;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var pauseBtn = $('.c-pause', car), userPaused = reduce, hold = false;
    function show(i) {
      cur = (i + n) % n;
      slides.forEach(function (s, k) {
        var on = k === cur;
        s.classList.toggle('on', on);
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        $$('a,button', s).forEach(function (a) { if (on) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
        var im = $('img', s); if (im && im.loading === 'lazy' && Math.abs(k - cur) <= 1) im.loading = 'eager';
      });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === cur); if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    }
    function stop() { clearInterval(timer); timer = null; }
    function start() { stop(); if (!userPaused && !hold && !d.hidden) timer = setInterval(function () { show(cur + 1); }, ms); }
    function setPaused(p) {
      userPaused = p;
      pauseBtn.classList.toggle('paused', p);
      pauseBtn.setAttribute('aria-label', pauseBtn.getAttribute(p ? 'data-play' : 'data-pause'));
      p ? stop() : start();
    }
    $('.c-next', car).addEventListener('click', function () { show(cur + 1); start(); });
    $('.c-prev', car).addEventListener('click', function () { show(cur - 1); start(); });
    dots.forEach(function (dt, k) { dt.addEventListener('click', function () { show(k); start(); }); });
    pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });
    car.addEventListener('mouseenter', function () { hold = true; stop(); });
    car.addEventListener('mouseleave', function () { hold = false; start(); });
    car.addEventListener('focusin', function () { hold = true; stop(); });
    car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { hold = false; start(); } });
    car.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var fwd = (e.key === 'ArrowRight') !== rtl;
      show(cur + (fwd ? 1 : -1)); e.preventDefault();
    });
    // swipe: a horizontal drag of 40px or more changes slide (direction follows reading order)
    var sx = 0, sy = 0, tracking = false, list = $('.slides', car);
    list.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; tracking = true; sx = e.clientX; sy = e.clientY; hold = true; stop(); });
    list.addEventListener('pointerup', function (e) {
      if (!tracking) return; tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { var fwd = (dx < 0) !== rtl; show(cur + (fwd ? 1 : -1)); }
      hold = false; start();
    });
    list.addEventListener('pointercancel', function () { tracking = false; hold = false; start(); });
    d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
    if (reduce) setPaused(true); else start();
  }

  /* Menu: highlight the category in view */
  var chips = $$('.cats a');
  if (chips.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        chips.forEach(function (c) {
          var on = c.getAttribute('href') === '#' + e.target.id;
          c.classList.toggle('on', on);
          if (on && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
      });
    }, { rootMargin: '-140px 0px -60% 0px' });
    $$('.cat-block').forEach(function (s) { io.observe(s); });
  }
})();
