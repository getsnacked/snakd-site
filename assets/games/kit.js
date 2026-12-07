/* SNAKD games: shared toolkit (sound, best scores, share, overlays, canvas helpers).
   Loaded only on /games/<game>/ pages. No libraries. */
(function () {
  'use strict';
  var d = document, html = d.documentElement;
  var L = html.lang === 'en' ? 'en' : 'ar';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tr(ar, en) { return L === 'ar' ? ar : en; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- sound: tiny synth, muted by default ---------- */
  var ctx = null, on = ls('snakd_sound') === '1';
  var sBtn = d.getElementById('g-sound');
  function syncBtn() { if (sBtn) { sBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); sBtn.classList.toggle('is-on', on); } }
  syncBtn();
  if (sBtn) sBtn.addEventListener('click', function () { on = !on; ls('snakd_sound', on ? '1' : '0'); syncBtn(); if (on) play('pop'); });
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(f0, f1, dur, type, vol, delay) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol) {
    var c = ac(); if (!c) return;
    var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(), g = c.createGain(); g.gain.value = vol || 0.15; s.buffer = b; s.connect(g); g.connect(c.destination); s.start();
  }
  var SFX = {
    pop: function () { tone(520, 980, 0.09, 'sine', 0.16); },
    gold: function () { tone(660, 1320, 0.1, 'triangle', 0.14); tone(990, 1760, 0.12, 'triangle', 0.12, 0.07); },
    bad: function () { tone(220, 90, 0.25, 'sawtooth', 0.12); },
    jump: function () { tone(300, 700, 0.14, 'square', 0.07); },
    hit: function () { noise(0.25, 0.22); tone(180, 60, 0.3, 'sawtooth', 0.1); },
    place: function () { tone(400, 600, 0.07, 'triangle', 0.14); },
    tick: function () { tone(880, 880, 0.05, 'square', 0.05); },
    go: function () { tone(523, 523, 0.1, 'square', 0.08); tone(784, 784, 0.18, 'square', 0.08, 0.1); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, f, 0.16, 'triangle', 0.13, i * 0.09); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, f * 0.98, 0.2, 'triangle', 0.12, i * 0.12); }); }
  };
  function play(name) { if (on && SFX[name]) try { SFX[name](); } catch (e) {} }

  /* ---------- best scores (this device only) ---------- */
  function best(id, score) {
    var k = 'snakd_best_' + id, b = Number(ls(k) || 0);
    if (score === undefined) return b;
    if (score > b) { ls(k, String(score)); return { best: score, isNew: b > 0 || score > 0 }; }
    return { best: b, isNew: false };
  }

  /* ---------- toast ---------- */
  var stage = d.getElementById('g-stage');
  function toast(msg) {
    var t = el('div', 'g-toast', msg); t.setAttribute('role', 'status'); stage.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () { t.classList.remove('in'); setTimeout(function () { t.remove(); }, 400); }, 2000);
  }

  /* ---------- share ---------- */
  function share(text) {
    var url = stage.getAttribute('data-url') || location.href;
    if (navigator.share) { navigator.share({ title: 'SNAKD', text: text, url: url }).catch(function () {}); return; }
    var full = text + ' ' + url;
    (navigator.clipboard ? navigator.clipboard.writeText(full) : Promise.reject())
      .then(function () { toast(tr('انتسخ! أرسله لخويك', 'Copied! Send it to a friend')); })
      .catch(function () { window.prompt(tr('انسخ الرابط', 'Copy this'), full); });
  }

  /* ---------- images ---------- */
  var cache = {};
  function img(name) {
    if (cache[name]) return cache[name];
    cache[name] = new Promise(function (res) {
      var i = new Image(); i.decoding = 'async';
      i.onload = function () { res(i); }; i.onerror = function () { res(null); };
      i.src = '/img/mascot/' + name + '.webp';
    });
    return cache[name];
  }
  function imgs(names) { return Promise.all(names.map(img)).then(function (a) { var o = {}; names.forEach(function (n, i) { o[n] = a[i]; }); return o; }); }
  function fonts() {
    if (!d.fonts || !d.fonts.load) return Promise.resolve();
    return Promise.all([d.fonts.load('40px Anton'), d.fonts.load('900 30px Cairo'), d.fonts.load('700 20px Montserrat')]).catch(function () {});
  }
  function ready() { var l = d.getElementById('g-loading'); if (l) l.remove(); }

  /* ---------- overlays ---------- */
  var ARROW = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function panel(o) {
    var ov = el('div', 'g-ov' + (o.cls ? ' ' + o.cls : '')), card = el('div', 'g-card');
    if (stage.clientHeight < 640) ov.classList.add('compact');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'false');
    if (o.sprite) { var im = el('img', 'g-card-art'); im.src = '/img/mascot/' + o.sprite + '.webp'; im.alt = ''; card.appendChild(im); }
    if (o.kicker) card.appendChild(el('p', 'g-card-k', o.kicker));
    var h = el('h2', 'g-card-t', o.title); h.id = 'g-card-t-' + Math.random().toString(36).slice(2, 7); ov.setAttribute('aria-labelledby', h.id); card.appendChild(h);
    if (o.body) card.appendChild(el('p', 'g-card-b', o.body));
    if (o.node) card.appendChild(o.node);
    var row = el('div', 'g-card-btns');
    (o.buttons || []).forEach(function (b) {
      var x;
      if (b.order) { x = el('a', 'btn btn-line g-btn'); x.href = stage.getAttribute('data-order-url'); x.setAttribute('data-order', ''); x.innerHTML = tr('اطلب سناكد', 'Order SNAKD'); }
      else { x = el('button', 'btn g-btn ' + (b.primary ? 'btn-red' : 'btn-line')); x.type = 'button'; x.innerHTML = b.label + (b.primary ? ' <span class="arrow">' + ARROW + '</span>' : ''); x.addEventListener('click', b.on); }
      row.appendChild(x);
    });
    card.appendChild(row); ov.appendChild(card); stage.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('in'); var f = card.querySelector('.btn-red') || card.querySelector('button,a'); if (f) f.focus({ preventScroll: true }); });
    return { el: ov, close: function () { ov.classList.remove('in'); ov.classList.add('out'); setTimeout(function () { ov.remove(); }, 260); } };
  }
  function scoreNode(label, score, b) {
    var w = el('div', 'g-score');
    var s = el('div', 'g-score-big num'); s.textContent = '0';
    w.appendChild(el('span', 'g-score-l', label)); w.appendChild(s);
    var bl = el('div', 'g-score-best'); bl.innerHTML = tr('أفضل نتيجة لك', 'Your best') + ': <b class="num">' + b.best + '</b>'; w.appendChild(bl);
    if (b.isNew && score > 0) w.appendChild(el('div', 'g-newbest', tr('رقم قياسي جديد!', 'New best!')));
    // count-up animation
    var t0 = performance.now(), dur = RM ? 0 : Math.min(900, 200 + score * 8);
    (function step(t) { var k = dur ? Math.min(1, (t - t0) / dur) : 1; s.textContent = Math.round(score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    return w;
  }
  function gameOver(o) {
    var b = best(o.id, o.score);
    var p = panel({
      cls: 'g-over', sprite: o.sprite, kicker: o.kicker, title: o.line, node: scoreNode(o.label, o.score, b),
      buttons: [{ label: tr('جولة ثانية؟', 'Another round?'), primary: true, on: function () { p.close(); o.again(); } },
                { label: tr('شارك نتيجتك', 'Share score'), on: function () { share(o.shareText(o.score)); } },
                { order: true }]
    });
    if (b.isNew && o.score > 0) play('win');
    return p;
  }

  /* ---------- canvas helper: logical height H, width follows the box ---------- */
  function canvas(H) {
    var c = el('canvas', 'g-canvas'); c.setAttribute('role', 'img');
    stage.appendChild(c);
    var g = c.getContext('2d'), o = { c: c, g: g, W: 0, H: H, s: 1 };
    try { g.direction = 'ltr'; } catch (e) {}   // numbers like ×12 must not flip on Arabic pages
    function fit() {
      var r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      o.s = c.height / H; o.W = c.width / o.s; o.px = dpr;
      g.setTransform(o.s, 0, 0, o.s, 0, 0); g.imageSmoothingQuality = 'high'; try { g.direction = 'ltr'; } catch (e) {}
      if (o.onfit) o.onfit();
    }
    fit(); window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(c);
    return o;
  }
  // logical pointer x/y for a canvas wrapper
  function pos(o, e) { var r = o.c.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * o.W, y: (e.clientY - r.top) / r.height * o.H }; }

  /* ---------- drawing helpers shared by the canvas games ---------- */
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // a popcorn kernel built from puffs; kind: 'plain' | 'gold' | 'burnt'
  var PAL = { plain: ['#FFF6DE', '#F7E2B0', '#E9C27A'], gold: ['#FFE27A', '#F1A101', '#C77700'], burnt: ['#6B4A33', '#3E2A1C', '#21160E'] };
  function kernel(g, x, y, r, rot, kind) {
    var p = PAL[kind || 'plain'];
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    var puffs = [[0, 0.05, 1.05], [-0.58, -0.22, 0.72], [0.56, -0.3, 0.76], [-0.4, 0.5, 0.64], [0.42, 0.46, 0.66], [0.05, -0.64, 0.66], [-0.2, -0.45, 0.5], [0.7, 0.15, 0.5]];
    // soft outline for definition on busy backgrounds
    g.fillStyle = kind === 'burnt' ? 'rgba(0,0,0,.35)' : 'rgba(140,70,0,.35)';
    puffs.forEach(function (q) { g.beginPath(); g.arc(q[0] * r, q[1] * r, q[2] * r * 0.62 + 1.6, 0, 7); g.fill(); });
    puffs.forEach(function (q) {
      var px = q[0] * r, py = q[1] * r, pr = q[2] * r * 0.62;
      var gr = g.createRadialGradient(px - pr * 0.35, py - pr * 0.4, pr * 0.1, px, py, pr);
      gr.addColorStop(0, p[0]); gr.addColorStop(0.65, p[1]); gr.addColorStop(1, p[2]);
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
    });
    if (kind === 'gold') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = r * 0.08; g.beginPath(); g.arc(-r * 0.25, -r * 0.35, r * 0.22, 3.6, 4.8); g.stroke(); }
    if (kind === 'burnt') { g.fillStyle = 'rgba(255,120,40,.35)'; g.beginPath(); g.arc(r * 0.2, r * 0.1, r * 0.18, 0, 7); g.fill(); }
    g.restore();
  }
  // particles
  function Particles() { this.a = []; }
  Particles.prototype.burst = function (x, y, n, colors, spd, grav) {
    if (RM) n = Math.ceil(n / 3);
    for (var i = 0; i < n; i++) { var an = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * (spd || 260); this.a.push({ x: x, y: y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 120, life: 0.5 + Math.random() * 0.5, t: 0, r: 2 + Math.random() * 4, c: pick(colors), g: grav == null ? 700 : grav }); }
  };
  Particles.prototype.text = function (x, y, s, c, size) { this.a.push({ x: x, y: y, vx: 0, vy: -90, life: 0.9, t: 0, s: s, c: c, size: size || 28, g: 0 }); };
  Particles.prototype.step = function (dt, g) {
    for (var i = this.a.length - 1; i >= 0; i--) {
      var p = this.a[i]; p.t += dt; if (p.t >= p.life) { this.a.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var k = 1 - p.t / p.life; g.globalAlpha = Math.max(0, k);
      if (p.s) { g.font = '400 ' + Math.round(p.size * (1 + (1 - k) * 0.3)) + 'px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeText(p.s, p.x, p.y); g.fillStyle = p.c; g.fillText(p.s, p.x, p.y); }
      else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * k + 0.5, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  };
  // countdown 3-2-1-يلا on the DOM layer
  function countdown(done) {
    var c = el('div', 'g-count'); c.setAttribute('aria-live', 'assertive'); stage.appendChild(c);
    var seq = ['3', '2', '1', tr('يلا!', 'GO!')], i = 0;
    (function next() {
      if (i >= seq.length) { c.remove(); done(); return; }
      c.textContent = seq[i]; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
      play(i === seq.length - 1 ? 'go' : 'tick'); i++; setTimeout(next, RM ? 350 : 620);
    })();
  }

  window.SNK = { L: L, tr: tr, pick: pick, RM: RM, el: el, play: play, best: best, toast: toast, share: share, img: img, imgs: imgs, fonts: fonts,
    ready: ready, panel: panel, gameOver: gameOver, canvas: canvas, pos: pos, rr: rr, kernel: kernel, Particles: Particles, countdown: countdown, stage: stage };
})();
