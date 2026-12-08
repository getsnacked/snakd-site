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
      dots.forEach(function (dt, k) {
        dt.classList.toggle('on', k === cur);
        if (k === cur) { dt.setAttribute('aria-current', 'true'); var b = $('.bar', dt); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } }
        else dt.removeAttribute('aria-current');
      });
    }
    car.style.setProperty('--dur', ms + 'ms');
    function stop() { clearInterval(timer); timer = null; car.classList.toggle('hold', hold); }
    function start() {
      stop();
      if (!userPaused && !hold && !d.hidden) {
        var b = $('.dot.on .bar', car); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
        timer = setInterval(function () { show(cur + 1); }, ms);
      }
    }
    function setPaused(p) {
      userPaused = p;
      pauseBtn.classList.toggle('paused', p); car.classList.toggle('paused', p);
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

  /* Shared: Saudi mobile → 05XXXXXXXX (same rule as the server), dates for vouchers */
  function normPhone(v) {
    v = String(v || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x0660; })
      .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x06F0; }).replace(/[\s\-().]/g, '');
    var m = /^(?:\+966|00966|966|0)?(5\d{8})$/.exec(v); return m ? '0' + m[1] : null;
  }
  var NAME_OK = /^[A-Za-zÀ-ɏ؀-ۿݐ-ݿ .'\-]{2,40}$/;
  function fmtDate(ymd) {
    try {
      return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB',
        { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' }).format(new Date(ymd + 'T12:00:00+03:00'));
    } catch (e) { return ymd; }
  }
  function todayRiyadh() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  /* Survey: one question per screen, draft kept on this device, saved only after the server confirms.
     Last step: optional name + mobile for a free popcorn voucher. */
  var sv = $('#survey');
  if (sv) {
    var steps = $$('.step', sv), at = 0, endpoint = sv.getAttribute('data-endpoint'), started = Date.now();
    var back = $('#sv-back'), next = $('#sv-next'), errBox = $('#sv-error'), live = $('#sv-live'), bar = $('.sv-progress span', sv);
    var vName = $('#vc-name'), vPhone = $('#vc-phone'), vConsent = $('#vc-consent'), vSkip = $('#vc-skip');
    var msg = function (k) { var el = $('#sv-msgs').content.querySelector('[data-k="' + k + '"]'); return el ? el.textContent : ''; };
    var DRAFT = 'snakd_survey_draft', DONE = 'snakd_survey_done', VOUCHER = 'snakd_voucher';
    var card = $('#vc-card');
    function showTicket(v, target, note) {
      var c = target === card ? card : card.cloneNode(true);
      if (c !== card) c.removeAttribute('id');
      $('.ticket-code', c).textContent = v.code;
      var b = $$('.ticket-meta b', c); b[0].textContent = v.name; b[1].textContent = fmtDate(v.until);
      var m = $('.ticket-msg', c); m.textContent = note || ''; m.hidden = !note;
      c.hidden = false;
      if (c !== card) { target.innerHTML = ''; target.appendChild(c); }
    }
    function savedVoucher() {
      try { var v = JSON.parse(store(VOUCHER) || 'null'); return v && v.code && v.until >= todayRiyadh() ? v : null; } catch (e) { return null; }
    }
    var done = store(DONE);
    if (done && Date.now() - Number(done) < 864e5) {
      sv.hidden = true; $('#sv-again').hidden = false;
      var sv0 = savedVoucher(); if (sv0) showTicket(sv0, $('#vc-again'));
    }
    var draft = {}; try { draft = JSON.parse(store(DRAFT) || '{}') || {}; } catch (e) { draft = {}; }
    if (!draft.id) {
      var r = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(r);
      draft.id = 'S' + Date.now().toString(36) + '-' + Array.prototype.map.call(r, function (x) { return (x % 36).toString(36); }).join('');
    }
    draft.t0 = draft.t0 || started; // time spent counts from the first visit, not from a reload
    // remember where the visitor came from (QR codes use ?qr=… or utm_campaign)
    var qs = new URLSearchParams(location.search);
    draft.qr = draft.qr || qs.get('qr') || qs.get('utm_campaign') || '';
    var ref = ''; try { ref = d.referrer ? new URL(d.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
    draft.source = draft.source || qs.get('utm_source') || (ref && ref !== location.hostname ? ref : (draft.qr ? 'qr' : 'direct'));
    function save() { store(DRAFT, JSON.stringify(draft)); }
    // restore answers
    Object.keys(draft).forEach(function (k) {
      if (!/^q\d$/.test(k)) return;
      var inp = $('input[name="' + k + '"][value="' + String(draft[k]).replace(/"/g, '\\"') + '"]', sv); if (inp) inp.checked = true;
    });
    if (draft.comment) $('#sv-comment').value = draft.comment;
    if (draft.vname) vName.value = draft.vname;
    if (draft.vphone) vPhone.value = draft.vphone;
    if (draft.vconsent) vConsent.checked = true;
    var VSTEP = steps.length - 1;
    sv.addEventListener('change', function (e) {
      var t = e.target;
      if (t === vConsent) { draft.vconsent = t.checked; save(); errBox.hidden = true; return; }
      if (!t.name || !/^q\d$/.test(t.name)) return;
      draft[t.name] = t.name === 'q6' && t.value !== 'N/A' ? Number(t.value) : t.value; save(); errBox.hidden = true;
      if (t.name !== 'q6' && at < VSTEP - 1) setTimeout(function () { go(at + 1); }, 220);
    });
    $('#sv-comment').addEventListener('input', function () { draft.comment = this.value.slice(0, 500); save(); });
    vName.addEventListener('input', function () { draft.vname = this.value; save(); errBox.hidden = true; });
    vPhone.addEventListener('input', function () { draft.vphone = this.value; save(); errBox.hidden = true; });
    function answered(i) { return i === VSTEP || (draft['q' + (i + 1)] !== undefined && draft['q' + (i + 1)] !== ''); }
    function go(i, quiet) {
      at = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== at; });
      back.hidden = at === 0;
      var last = at === VSTEP;
      next.firstChild.nodeValue = (last ? next.getAttribute('data-send') : msg('nextlabel')) + ' ';
      bar.style.width = ((at + 1) / steps.length * 100) + '%';
      live.textContent = $('legend', steps[at]).textContent;
      if (quiet) return;
      var f = last ? vName : ($('input:checked', steps[at]) || $('input', steps[at])); if (f) f.focus({ preventScroll: true });
      sv.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function fail(k, field) { go(VSTEP, true); errBox.textContent = msg(k); errBox.hidden = false; if (field) field.focus(); }
    function voucherFields() {
      var name = vName.value.replace(/\s+/g, ' ').trim(), phone = normPhone(vPhone.value);
      if (!NAME_OK.test(name)) { fail('name', vName); return null; }
      if (!phone) { fail('phone', vPhone); return null; }
      if (!vConsent.checked) { fail('consent', vConsent); return null; }
      return { name: name, phone: phone, consent: true };
    }
    back.addEventListener('click', function () { go(at - 1); });
    next.addEventListener('click', function () {
      if (!answered(at)) { errBox.textContent = msg('pick'); errBox.hidden = false; return; }
      errBox.hidden = true;
      if (at < VSTEP) return go(at + 1);
      var v = voucherFields(); if (v) submit(v);
    });
    vSkip.addEventListener('click', function () { errBox.hidden = true; submit(null); });
    var sending = false;
    function submit(voucher) {
      for (var i = 0; i < VSTEP; i++) if (!answered(i)) { go(i); errBox.textContent = msg('pick'); errBox.hidden = false; return; }
      if (sending) return; sending = true;
      next.disabled = true; back.disabled = true; vSkip.disabled = true; next.firstChild.nodeValue = next.getAttribute('data-sending') + ' ';
      var body = {
        id: draft.id, lang: sv.getAttribute('data-lang'), q1: draft.q1, q2: draft.q2, q3: draft.q3, q4: draft.q4, q5: draft.q5, q6: draft.q6,
        comment: draft.comment || '', source: draft.source, qr: draft.qr, elapsed: Math.min(Date.now() - draft.t0, 7e6), hp: sv.website.value
      };
      if (voucher) body.voucher = voucher;
      var req = endpoint
        ? fetch(endpoint, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); })
        : Promise.reject(new Error('not connected'));
      req.then(function (res) {
        if (res && !res.ok && /^(name|phone|consent)$/.test(res.error)) { fail(res.error, res.error === 'name' ? vName : res.error === 'phone' ? vPhone : vConsent); next.firstChild.nodeValue = next.getAttribute('data-send') + ' '; return; }
        if (!res || !res.ok) throw new Error(res && res.error || 'failed');
        store(DONE, String(Date.now())); try { localStorage.removeItem(DRAFT); } catch (e) {}
        var v = res.voucher;
        if (v && (v.status === 'issued' || v.status === 'existing')) {
          store(VOUCHER, JSON.stringify({ code: v.code, name: v.name, until: v.until }));
          showTicket(v, card, v.status === 'existing' ? msg('existing') : '');
        } else if (v && v.status === 'recent') {
          var rc = $('#vc-recent'); rc.textContent = msg('recent').replace('{date}', fmtDate(v.next)); rc.hidden = false;
        }
        sv.hidden = true; var ok = $('#sv-done'); ok.hidden = false; ok.focus();
      }).catch(function () {
        errBox.textContent = msg('err'); errBox.hidden = false;
        next.firstChild.nodeValue = msg('retry') + ' ';
      }).then(function () { sending = false; next.disabled = false; back.disabled = false; vSkip.disabled = false; });
    }
    save(); go(0, true);
  }

  /* Staff: check and redeem popcorn codes (PIN kept on this device after it works once) */
  var st = $('#staff');
  if (st) {
    var sEnd = st.getAttribute('data-endpoint'), PIN = 'snakd_staff_pin';
    var pinBox = $('#st-pin-box'), pinIn = $('#st-pin'), codeIn = $('#st-code'), res = $('#st-res');
    var redeemBtn = $('#st-redeem'), ask = $('#st-ask'), forget = $('#st-forget'), checkBtn = $('#st-check');
    var sm = function (k) { var el = $('#st-msgs').content.querySelector('[data-k="' + k + '"]'); return el ? el.textContent : ''; };
    var savedPin = store(PIN);
    function pinMode(saved) { pinBox.hidden = !!saved; forget.hidden = !saved; }
    pinMode(savedPin);
    function cleanCode() { var c = codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.indexOf('SNK') === 0) c = c.slice(3); return c.slice(0, 5); }
    codeIn.addEventListener('input', function () { var c = cleanCode(); if (codeIn.value !== c) codeIn.value = c; reset(); });
    function reset() { res.hidden = true; redeemBtn.hidden = true; ask.hidden = true; redeemBtn.classList.remove('armed'); redeemBtn.textContent = redeemBtn.getAttribute('data-a'); }
    function show(cls, html) { res.className = 'st-res ' + cls; res.innerHTML = html; res.hidden = false; }
    function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function details(r) {
      return '<dl><dt>' + esc(sm('name')) + '</dt><dd>' + esc(r.name) + '</dd><dt>' + esc(sm('phone')) + '</dt><dd dir="ltr" class="num">' + esc(r.phone) +
        '</dd><dt>' + esc(sm('until')) + '</dt><dd>' + esc(fmtDate(r.until)) + '</dd>' +
        (r.source === 'games' || r.source === 'shop' ? '<dt>' + esc(sm('src')) + '</dt><dd>' + esc(sm(r.source === 'shop' ? 'srcshop' : 'srcgames')) + '</dd>' : '') + '</dl>';
    }
    function call(action) {
      var pin = savedPin || pinIn.value.trim(), code = cleanCode();
      if (!pin) { pinMode(false); pinIn.focus(); return; }
      if (code.length !== 5) { codeIn.focus(); return; }
      checkBtn.disabled = redeemBtn.disabled = true;
      fetch(sEnd, { method: 'POST', body: JSON.stringify({ action: action, pin: pin, code: code }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) {
            if (r.error === 'pin') { try { localStorage.removeItem(PIN); } catch (e) {} savedPin = null; pinMode(false); pinIn.value = ''; show('bad', esc(sm('badpin'))); pinIn.focus(); }
            else show('bad', esc(sm(r.error === 'locked' ? 'locked' : r.error === 'no_pin' ? 'nopin' : 'net')));
            return;
          }
          if (!savedPin) { savedPin = pin; store(PIN, pin); pinMode(true); }
          if (!r.found) return show('bad', esc(sm('nf')));
          if (r.state === 'valid') { show('good', '<b class="st-big"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg> ' + esc(sm('valid')) + '</b><span class="num" dir="ltr">' + esc(r.code) + '</span>' + details(r)); redeemBtn.hidden = false; ask.hidden = false; redeemBtn.focus(); }
          else if (r.state === 'redeemed') { show('good', '<b class="st-big">' + esc(sm('done')) + '</b><span class="num" dir="ltr">' + esc(r.code) + '</span>' + details(r)); redeemBtn.hidden = true; ask.hidden = true; }
          else if (r.state === 'used') show('bad', '<b class="st-big">' + esc(sm('used')) + '</b><span>' + esc(sm('on')) + ' <span class="num" dir="ltr">' + esc(r.used) + '</span></span>' + details(r));
          else show('bad', '<b class="st-big">' + esc(sm('expired')) + '</b>' + details(r));
        })
        .catch(function () { show('bad', esc(sm('net'))); })
        .then(function () { checkBtn.disabled = redeemBtn.disabled = false; });
    }
    st.addEventListener('submit', function (e) { e.preventDefault(); reset(); call('check'); });
    redeemBtn.addEventListener('click', function () {
      if (!redeemBtn.classList.contains('armed')) { redeemBtn.classList.add('armed'); redeemBtn.textContent = redeemBtn.getAttribute('data-b'); return; }
      call('redeem');
    });
    forget.addEventListener('click', function () { try { localStorage.removeItem(PIN); } catch (e) {} savedPin = null; pinMode(false); pinIn.focus(); });
  }

  /* Games landing: level progress (x/30) saved on this device */
  $$('[data-prog]').forEach(function (b) {
    var p = null; try { p = JSON.parse(store('snakd_lv_' + b.getAttribute('data-prog')) || 'null'); } catch (e) {}
    if (p && p.done > 0) { b.lastElementChild.textContent = p.done + '/30'; b.querySelector('i b').style.width = (p.done / 30 * 100) + '%'; b.hidden = false; }
  });
  $$('[data-shop]').forEach(function (b) {
    var p = null; try { p = JSON.parse(store('snakd_shop') || 'null'); } catch (e) {}
    if (p && p.lvl) { b.querySelector('b').textContent = p.lvl; b.hidden = false; }
  });
  /* Games landing: show personal bests saved on this device */
  $$('[data-best]').forEach(function (b) {
    var v = Number(store('snakd_best_' + b.getAttribute('data-best')) || 0);
    if (v > 0) { b.querySelector('b').textContent = v; b.hidden = false; }
  });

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
