/* SNAKD RUN: endless side-scroller. The SNAKD mascot runs, jumps sauce spills, fries boxes and snack stacks, and grabs popcorn. */
(function () {
  'use strict';
  var K = window.SNK, tr = K.tr, el = K.el, st = K.stage;
  var H = 540, GROUND = 96, PH = 118;

  Promise.all([K.imgs(['run', 'celebrate', 'exp-think', 'exp-laugh', 'exp-cool']), K.fonts()]).then(function (r) {
    var IM = r[0];
    K.ready();
    var cv = K.canvas(H), g = cv.g;
    cv.c.setAttribute('aria-label', tr('لعبة ركضة سناكد', 'SNAKD RUN game'));
    cv.c.style.touchAction = 'manipulation';
    var live = el('p', 'sr'); live.setAttribute('aria-live', 'polite'); st.appendChild(live);

    // ---------- scenery (generated once per size) ----------
    var sky = null, city = null, mid = null;
    cv.onfit = function () { sky = null; };
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function buildScenery() {
      var W = cv.W, s = cv.s;
      function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); var x = c.getContext('2d'); x.scale(s, s); return [c, x]; }
      var a = mk(W, H), b = a[1];
      var gr = b.createLinearGradient(0, 0, 0, H - GROUND); gr.addColorStop(0, '#1C0405'); gr.addColorStop(0.55, '#6E0003'); gr.addColorStop(0.85, '#B80106'); gr.addColorStop(1, '#F1A101');
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      var sun = b.createRadialGradient(W * 0.72, H - GROUND - 40, 10, W * 0.72, H - GROUND - 40, 260); sun.addColorStop(0, 'rgba(255,214,120,.9)'); sun.addColorStop(0.25, 'rgba(255,170,60,.45)'); sun.addColorStop(1, 'rgba(255,120,40,0)');
      b.fillStyle = sun; b.fillRect(0, 0, W, H);
      b.fillStyle = 'rgba(255,240,220,.7)'; for (var i = 0; i < 40; i++) { b.globalAlpha = Math.random() * 0.7; b.beginPath(); b.arc(Math.random() * W, Math.random() * (H * 0.45), Math.random() * 1.4 + 0.3, 0, 7); b.fill(); }
      b.globalAlpha = 1; sky = a[0];
      // far city: tile 900 wide
      var TW = 900, c2 = mk(TW, H), cx = c2[1];
      var x = 0; while (x < TW) {
        var w = rnd(40, 90), h = rnd(70, 210), y = H - GROUND - h;
        cx.fillStyle = '#3A0103'; cx.fillRect(x, y, w, h + 4);
        if (Math.random() < 0.25) { cx.beginPath(); cx.moveTo(x + w / 2 - 4, y); cx.lineTo(x + w / 2, y - rnd(20, 50)); cx.lineTo(x + w / 2 + 4, y); cx.fill(); }
        cx.fillStyle = 'rgba(255,200,90,.55)';
        for (var wy = y + 10; wy < H - GROUND - 12; wy += 14) for (var wx = x + 7; wx < x + w - 8; wx += 12) if (Math.random() < 0.3) cx.fillRect(wx, wy, 4, 6);
        x += w + rnd(2, 10);
      }
      city = { c: c2[0], w: TW };
      // mid layer: palms and street lamps
      var MW = 700, c3 = mk(MW, H), m = c3[1]; m.strokeStyle = m.fillStyle = '#250102';
      for (var px = 40; px < MW; px += rnd(120, 200)) {
        var base = H - GROUND + 2;
        if (Math.random() < 0.6) { // palm
          var ph = rnd(110, 160); m.lineWidth = 8; m.lineCap = 'round'; m.beginPath(); m.moveTo(px, base); m.quadraticCurveTo(px + 12, base - ph / 2, px + 4, base - ph); m.stroke();
          for (var f = 0; f < 7; f++) { var an = -Math.PI / 2 + (f - 3) * 0.5; m.lineWidth = 6; m.beginPath(); m.moveTo(px + 4, base - ph); m.quadraticCurveTo(px + 4 + Math.cos(an) * 40, base - ph + Math.sin(an) * 30 - 10, px + 4 + Math.cos(an) * 62, base - ph + Math.sin(an) * 24 + 22); m.stroke(); }
        } else { // lamp
          m.lineWidth = 4; m.beginPath(); m.moveTo(px, base); m.lineTo(px, base - 120); m.lineTo(px + 22, base - 126); m.stroke();
          var lg = m.createRadialGradient(px + 24, base - 122, 1, px + 24, base - 122, 40); lg.addColorStop(0, 'rgba(255,214,120,.9)'); lg.addColorStop(1, 'rgba(255,214,120,0)');
          m.fillStyle = lg; m.beginPath(); m.arc(px + 24, base - 122, 40, 0, 7); m.fill(); m.fillStyle = '#250102';
        }
      }
      mid = { c: c3[0], w: MW };
    }
    function tile(layer, off) {
      var x = -((off % layer.w) + layer.w) % layer.w;
      for (; x < cv.W; x += layer.w) g.drawImage(layer.c, x, 0, layer.w, H);
    }

    // ---------- obstacles ----------
    var OB = {
      spill: { w: 92, h: 16, draw: function (o) {
        var x = o.x, y = H - GROUND;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + o.w / 2, y + 3, o.w / 2 + 4, 7, 0, 0, 7); g.fill();
        var gr = g.createLinearGradient(0, y - 14, 0, y); gr.addColorStop(0, '#E5302A'); gr.addColorStop(1, '#8E0004'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 4, y - 14, x + 30, y - 10, x + 42, y - 14); g.bezierCurveTo(x + 60, y - 18, x + 80, y - 8, x + o.w, y); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x + 34, y - 9, 10, 2.5, -0.1, 0, 7); g.fill();
        // tipped sauce cup
        g.save(); g.translate(x + o.w - 6, y - 6); g.rotate(-0.5);
        K.rr(g, -12, -14, 24, 20, 4); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#B80106'; g.fillRect(-12, -14, 24, 5); g.restore();
      } },
      fries: { w: 50, h: 78, draw: function (o) {
        var x = o.x, y = H - GROUND, w = o.w, h = o.h;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 6, 6, 0, 0, 7); g.fill();
        var cols = ['#FFD45E', '#F7BE3A', '#FFE08A'];
        for (var i = 0; i < 7; i++) { g.save(); g.translate(x + 8 + i * 5.5, y - h + 18); g.rotate((i - 3) * 0.09); K.rr(g, -4, -22 - (i % 3) * 6, 8, 40, 3); g.fillStyle = cols[i % 3]; g.fill(); g.restore(); }
        g.beginPath(); g.moveTo(x, y - h + 18); g.lineTo(x + w, y - h + 18); g.lineTo(x + w - 6, y); g.lineTo(x + 6, y); g.closePath();
        var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#8E0004'); gr.addColorStop(0.4, '#E5302A'); gr.addColorStop(1, '#9A0205'); g.fillStyle = gr; g.fill();
        g.fillStyle = '#fff'; for (var k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 7 + k * 9, y - h + 30, 3.4, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y - h + 38, 6, h - 46);
      } },
      boxes: { w: 66, h: 104, draw: function (o) {
        var x = o.x, y = H - GROUND, w = o.w;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 6, 6, 0, 0, 7); g.fill();
        [[0, 52, w], [5, 52, w - 10]].forEach(function (b, i) {
          var by = y - 52 * (i + 1), bx = x + b[0], bw = b[2];
          K.rr(g, bx, by, bw, 50, 5); var gr = g.createLinearGradient(0, by, 0, by + 50); gr.addColorStop(0, '#FFF8F2'); gr.addColorStop(1, '#E9D3C3'); g.fillStyle = gr; g.fill();
          g.fillStyle = '#B80106'; g.fillRect(bx, by + 8, bw, 9);
          g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + bw / 2, by); g.lineTo(bx + bw / 2, by + 8); g.stroke();
        });
      } },
      cup: { w: 42, h: 84, draw: function (o) {
        var x = o.x, y = H - GROUND, w = o.w, h = o.h;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 4, 5, 0, 0, 7); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + w / 2 + 4, y - h + 14); g.lineTo(x + w / 2 + 14, y - h - 14); g.stroke();
        g.beginPath(); g.ellipse(x + w / 2, y - h + 14, w / 2 + 3, 12, 0, Math.PI, 0); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
        g.beginPath(); g.moveTo(x - 2, y - h + 14); g.lineTo(x + w + 2, y - h + 14); g.lineTo(x + w - 5, y); g.lineTo(x + 5, y); g.closePath();
        var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#E85A8C'); gr.addColorStop(0.5, '#FF8FB4'); gr.addColorStop(1, '#D9467A'); g.fillStyle = gr; g.fill();
        g.fillStyle = '#B80106'; g.fillRect(x + 3, y - h / 2 - 6, w - 6, 12);
      } }
    };
    var KINDS = ['spill', 'fries', 'boxes', 'cup'];

    // ---------- state ----------
    var R, obs, pops, parts, state = 'idle', off = 0, last = 0, keyDown = false, shake = 0, flash = 0, said = {}, bestPrev = 0;
    function reset() {
      R = { y: 0, vy: 0, ground: true, coyote: 0, buffer: 0, hold: 0, holding: false, squash: 0, phase: 0, rot: 0, dead: false, dust: 0 };
      obs = []; pops = []; parts = new K.Particles(); off = 0; shake = 0; flash = 0; said = {};
      S.t = 0; S.speed = 380; S.dist = 0; S.pop = 0; S.next = 520;
      bestPrev = K.best('run');
    }
    var S = {};
    function runnerX() { return Math.max(90, Math.min(170, cv.W * 0.16)); }
    function score() { return Math.floor(S.dist / 40) + S.pop * 10; }

    // ---------- input ----------
    function press() {
      if (state === 'idle') return;
      if (state !== 'play') return;
      R.buffer = 0.13; R.holding = true; keyDown = true;
    }
    function release() { R.holding = false; keyDown = false; }
    window.addEventListener('keydown', function (e) {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { if (state === 'play') { e.preventDefault(); if (!e.repeat) press(); } }
    });
    window.addEventListener('keyup', function (e) { if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') release(); });
    cv.c.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);

    // ---------- spawn ----------
    function spawnObstacle(x) {
      var k = K.pick(S.t < 6 ? ['spill', 'fries', 'cup'] : KINDS), d = OB[k];
      obs.push({ k: k, x: x, w: d.w, h: d.h });
      // popcorn arc above the obstacle
      if (Math.random() < 0.65) {
        var n = 3 + Math.floor(Math.random() * 3), top = d.h + 70;
        for (var i = 0; i < n; i++) { var f = n === 1 ? 0.5 : i / (n - 1); pops.push({ x: x - 40 + f * (d.w + 80), y: H - GROUND - top - Math.sin(f * Math.PI) * 38, gold: i === Math.floor(n / 2) && Math.random() < 0.3, got: false, ph: Math.random() * 6 }); }
      } else {
        // ground-level trail before it
        for (var j = 0; j < 4; j++) pops.push({ x: x - 260 + j * 40, y: H - GROUND - 46, gold: false, got: false, ph: Math.random() * 6 });
      }
      // occasionally a quick double
      if (S.t > 14 && Math.random() < 0.22) { var k2 = K.pick(['spill', 'cup']); obs.push({ k: k2, x: x + d.w + 150 + S.speed * 0.12, w: OB[k2].w, h: OB[k2].h }); }
    }

    // ---------- loop ----------
    function frame(now) {
      var dt = Math.min(0.033, (now - last) / 1000 || 0); last = now;
      if (!sky) buildScenery();
      if (state === 'play') update(dt); else if (state === 'idle') { off += 60 * dt; R.phase += dt * 3; }
      else if (state === 'dying') dying(dt);
      draw(dt, now / 1000);
      requestAnimationFrame(frame);
    }
    function update(dt) {
      S.t += dt; S.speed = Math.min(920, 380 + S.t * 13); S.dist += S.speed * dt; off += S.speed * dt;
      // physics
      R.coyote = R.ground ? 0.09 : Math.max(0, R.coyote - dt); R.buffer = Math.max(0, R.buffer - dt);
      if (R.buffer > 0 && (R.ground || R.coyote > 0)) { R.vy = -880; R.ground = false; R.coyote = 0; R.buffer = 0; R.hold = 0; K.play('jump'); parts.burst(runnerX(), H - GROUND, 6, ['#F9DED3', '#fff'], 120, 400); }
      var grav = 2700; if (!R.ground && R.vy < 0 && R.holding && R.hold < 0.2) { grav *= 0.42; R.hold += dt; }
      if (!R.ground) { R.vy += grav * dt; R.y += R.vy * dt; if (R.y >= 0) { R.y = 0; R.vy = 0; R.ground = true; R.squash = 1; parts.burst(runnerX(), H - GROUND, 8, ['#F9DED3', '#fff', '#E9C27A'], 140, 500); } }
      R.squash = Math.max(0, R.squash - dt * 5); R.phase += dt * S.speed / 26;
      R.rot = R.ground ? Math.sin(R.phase) * 0.04 : Math.max(-0.22, Math.min(0.18, R.vy / 3600));
      if (R.ground) { R.dust -= dt; if (R.dust <= 0) { R.dust = 0.11; parts.burst(runnerX() - 20, H - GROUND - 4, 2, ['rgba(255,230,210,.8)'], 60, -40); } }
      // spawn
      S.next -= S.speed * dt;
      if (S.next <= 0) { spawnObstacle(cv.W + 60); S.next = S.speed * 0.62 + 170 + Math.random() * (320 - Math.min(160, S.t * 4)); }
      obs.forEach(function (o) { o.x -= S.speed * dt; }); obs = obs.filter(function (o) { return o.x + o.w > -40; });
      pops.forEach(function (p) { p.x -= S.speed * dt; }); pops = pops.filter(function (p) { return p.x > -40 && !p.gone; });
      // collisions
      var rx = runnerX(), ry = H - GROUND + R.y, hb = { x: rx - 22, y: ry - PH * 0.82, w: 44, h: PH * 0.8 };
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i], ob = { x: o.x + 6, y: H - GROUND - o.h + (o.k === 'spill' ? 4 : 6), w: o.w - 12, h: o.h };
        if (hb.x < ob.x + ob.w && hb.x + hb.w > ob.x && hb.y < ob.y + ob.h && hb.y + hb.h > ob.y) { die(); return; }
      }
      pops.forEach(function (p) {
        if (p.got) return;
        if (Math.abs(p.x - rx) < 34 && Math.abs(p.y - (ry - PH * 0.5)) < PH * 0.55) {
          p.got = true; p.gone = true; S.pop += p.gold ? 3 : 1;
          K.play(p.gold ? 'gold' : 'pop');
          parts.burst(p.x, p.y, p.gold ? 18 : 9, p.gold ? ['#FFE27A', '#F1A101', '#fff'] : ['#FFF6DE', '#F7E2B0', '#F1A101'], 220);
          parts.text(p.x, p.y - 16, p.gold ? '+30' : '+10', p.gold ? '#FFD24A' : '#fff', p.gold ? 30 : 24);
        }
      });
      // reactions
      var m = Math.floor(S.dist / 40);
      [[100, tr('يلا يا سناكد!', 'Go SNAKD, go!')], [250, tr('رهيب!', 'Awesome!')], [450, tr('لا توقف!', "Don't stop!")], [800, tr('أسطورة!', 'Legend!')]].forEach(function (q) { if (m >= q[0] && !said[q[0]]) { said[q[0]] = 1; K.toast(q[1]); } });
      var sc = score();
      if (bestPrev > 50 && !said.near && sc >= bestPrev * 0.85 && sc < bestPrev) { said.near = 1; K.toast(tr('قربت تكسر رقمك!', 'Close to your best!')); }
      if (bestPrev > 0 && !said.beat && sc > bestPrev) { said.beat = 1; K.toast(tr('رقم قياسي جديد!', 'New best!')); K.play('win'); }
    }
    function die() {
      state = 'dying'; R.dead = true; R.vy = -620; shake = 0.45; flash = 0.3; K.play('hit');
      parts.burst(runnerX(), H - GROUND + R.y - PH / 2, 24, ['#FFF6DE', '#F1A101', '#E5302A'], 320);
      deadT = 0;
    }
    var deadT = 0;
    function dying(dt) {
      deadT += dt; R.vy += 2400 * dt; R.y = Math.min(60, R.y + R.vy * dt); R.rot = Math.min(1.4, R.rot + dt * 5);
      if (deadT > 0.9 && state === 'dying') end();
    }
    function draw(dt, now) {
      var W = cv.W;
      g.save();
      if (shake > 0) { shake -= dt; var mg = K.RM ? 0 : 9 * shake; g.translate((Math.random() - 0.5) * mg, (Math.random() - 0.5) * mg); }
      g.drawImage(sky, 0, 0, W, H);
      tile(city, off * 0.12); tile(mid, off * 0.45);
      // ground
      var gy = H - GROUND;
      var gg = g.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#2B1A1A'); gg.addColorStop(1, '#120909'); g.fillStyle = gg; g.fillRect(0, gy, W, GROUND);
      var cw = 40, co = off % (cw * 2);
      for (var x = -co; x < W + cw; x += cw) { g.fillStyle = Math.round((x + co) / cw) % 2 ? '#B80106' : '#FDEEE3'; g.fillRect(x, gy, cw, 12); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, gy + 12, W, 4);
      g.fillStyle = 'rgba(241,161,1,.75)'; var dl = 70, doff = off % (dl * 2);
      for (var x2 = -doff; x2 < W; x2 += dl * 2) g.fillRect(x2, gy + 52, dl, 6);
      // speed lines
      if (state === 'play' && S.speed > 620 && !K.RM) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (var s = 0; s < 6; s++) { var ly = 60 + ((s * 97 + now * 400) % (gy - 80)), lx = (W - ((now * 1600 + s * 300) % (W + 300))); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 90, ly); g.stroke(); } }
      // popcorn
      pops.forEach(function (p) {
        if (p.gold) { var gl = g.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34); gl.addColorStop(0, 'rgba(255,214,90,.6)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(p.x, p.y, 34, 0, 7); g.fill(); }
        K.kernel(g, p.x, p.y + Math.sin(now * 4 + p.ph) * 4, p.gold ? 17 : 14, now + p.ph, p.gold ? 'gold' : 'plain');
      });
      obs.forEach(function (o) { OB[o.k].draw(o); });
      // runner
      if (IM.run) {
        var im = IM.run, h = PH, w = h * im.width / im.height, rx = runnerX(), ry = gy + R.y;
        var bob = R.ground && state !== 'dying' ? -Math.abs(Math.sin(R.phase)) * 7 : 0;
        if (state === 'idle') bob = Math.sin(now * 3) * 2;
        var sh = Math.max(0.35, 1 + R.y / 260);
        g.fillStyle = 'rgba(0,0,0,' + (0.3 * sh) + ')'; g.beginPath(); g.ellipse(rx, gy + 4, 34 * sh, 7 * sh, 0, 0, 7); g.fill();
        g.save(); g.translate(rx, ry + bob); g.rotate(R.rot); g.scale(1 + R.squash * 0.1, 1 - R.squash * 0.12);
        g.drawImage(im, -w / 2, -h, w, h); g.restore();
      }
      parts.step(dt, g);
      if (flash > 0) { flash -= dt; g.fillStyle = 'rgba(255,255,255,' + Math.max(0, flash) + ')'; g.fillRect(0, 0, W, H); }
      g.restore();
      if (state === 'play' || state === 'dying') hud();
    }
    function hud() {
      var W = cv.W, rtl = K.L === 'ar', sx = rtl ? W - 20 : 20;
      g.textAlign = rtl ? 'right' : 'left';
      g.font = '400 44px Anton, Impact, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#2B0001'; var sc = score();
      g.strokeText(sc, sx, 72); g.fillStyle = '#fff'; g.fillText(sc, sx, 72);
      g.font = '800 14px ' + (rtl ? 'Cairo' : 'Montserrat') + ', sans-serif'; g.fillStyle = '#FFD9A0'; g.fillText(tr('النقاط', 'SCORE'), sx, 22);
      var m = Math.floor(S.dist / 40) + (rtl ? ' م' : ' m');
      g.font = '400 20px Anton, Impact, sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(m, sx, 100);
      // popcorn counter on the other side
      var px = rtl ? 70 : W - 70; K.kernel(g, px - 26, 40, 13, 0.3, 'plain');
      g.textAlign = rtl ? 'left' : 'left'; g.font = '400 28px Anton, Impact, sans-serif'; g.lineWidth = 5; g.strokeText('×' + S.pop, px - 8, 51); g.fillStyle = '#fff'; g.fillText('×' + S.pop, px - 8, 51);
      if (bestPrev) { g.textAlign = rtl ? 'left' : 'right'; g.font = '700 13px ' + (rtl ? 'Cairo' : 'Montserrat') + ', sans-serif'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(tr('أفضل: ', 'BEST ') + bestPrev, rtl ? 20 : W - 20, 84); }
    }

    // ---------- flow ----------
    function start() { reset(); state = 'count'; K.countdown(function () { state = 'play'; last = performance.now(); }); }
    function end() {
      state = 'over'; release();
      var sc = score(), line, sprite;
      if (sc >= 900) { line = tr('رهيب! أسطورة الركض', 'Unreal. Running legend!'); sprite = 'celebrate'; }
      else if (sc >= 450) { line = tr('رهيب!', 'Awesome run!'); sprite = 'exp-cool'; }
      else if (sc >= 180) { line = tr('توك بادي!', 'Just getting started!'); sprite = 'exp-laugh'; }
      else { line = tr('لا لا… نعيدها', 'No no… run it back'); sprite = 'exp-think'; }
      live.textContent = tr('انتهت الركضة. نتيجتك ', 'Run over. You scored ') + sc;
      K.gameOver({ id: 'run', score: sc, sprite: sprite, kicker: Math.floor(S.dist / 40) + (K.L === 'ar' ? ' متر · ' : ' m · ') + S.pop + tr(' بوب كورن', ' popcorn'), line: line, label: tr('نتيجتك', 'Your score'), again: start,
        shareText: function (s) { return tr('جبت ' + s + ' نقطة في ركضة سناكد! تقدر تكسر رقمي؟', 'I scored ' + s + ' in SNAKD RUN. Can you beat it?'); } });
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state === 'play') {
        state = 'paused';
        var p = K.panel({ sprite: 'exp-think', title: tr('وقفنا اللعبة', 'Paused'), body: tr('كمّل لما تكون جاهز', 'Carry on when ready'),
          buttons: [{ label: tr('كمّل', 'Resume'), primary: true, on: function () { p.close(); K.countdown(function () { state = 'play'; last = performance.now(); }); } }] });
      }
    });

    reset(); requestAnimationFrame(frame);
    var best = K.best('run');
    var intro = K.panel({ cls: 'g-intro', sprite: 'run', kicker: tr('ركض بلا نهاية', 'Endless runner'), title: tr('ركضة سناكد', 'SNAKD RUN'),
      body: tr('اركض ولمّ البوب كورن! اقفز فوق الصوص والبطاطس والعلب. اضغط مطوّل لقفزة أعلى.', 'Run and grab the popcorn! Jump the sauce spills, fries and snack boxes. Hold to jump higher.') + (best ? tr(' أفضل نتيجة لك: ', ' Your best: ') + best : ''),
      buttons: [{ label: tr('يلا نركض', "Let's run"), primary: true, on: function () { intro.close(); start(); } }] });
  });
})();
