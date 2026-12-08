/* Catch the Popcorn: the SNAKD mascot (holding his popcorn bucket) catches falling popcorn for 30 seconds. */
(function () {
  'use strict';
  var K = window.SNK, tr = K.tr, el = K.el, st = K.stage;
  var DUR = 30, H = 640, FLOOR = 62;
  var V = { plain: 1, gold: 3, burnt: -5 };
  // 30 levels on three stages: the target rises, popcorn falls faster and more burnt kernels sneak in
  var STAGES = [
    { ar: 'مسرح سناكد', en: 'SNAKD Stage', top: '#C8090E', mid: '#9A0205', bot: '#5E0003', light: 'rgba(255,214,140,.55)' },
    { ar: 'السينما الذهبية', en: 'Golden Cinema', top: '#7A4A00', mid: '#4A2600', bot: '#1E0E00', light: 'rgba(255,220,120,.6)' },
    { ar: 'سهرة الرياض', en: 'Riyadh Night', top: '#24104A', mid: '#14082E', bot: '#060212', light: 'rgba(200,140,255,.45)' }
  ];
  function LVP(l) {
    var k = (l - 1) / 29;
    return { target: Math.round(12 + (l - 1) * 2.3), spawn: 1.15 + k * 1.3, ramp: 1.6 + k * 1.6, fall: 160 + k * 150, fallRamp: 180 + k * 140,
      burnt: l < 3 ? 0 : 0.06 + k * 0.12, gold: 0.13 - k * 0.04, sway: l >= 11 ? 4 + k * 8 : 0, fast: l >= 16 ? 0.1 + k * 0.15 : 0, stage: STAGES[Math.min(2, Math.floor((l - 1) / 10))] };
  }
  var LV = LVP(1), level = 1, t0 = 0;

  Promise.all([K.imgs(['bucket', 'celebrate', 'exp-laugh', 'exp-yum']), K.fonts()]).then(function (r) {
    var IM = r[0];
    K.ready();
    var cv = K.canvas(H), g = cv.g;
    cv.c.setAttribute('aria-label', tr('لعبة لمّ البوب كورن', 'Catch the Popcorn game'));
    var live = el('p', 'sr'); live.setAttribute('aria-live', 'polite'); st.appendChild(live);

    var bg = null;
    cv.onfit = function () { bg = null; };
    function buildBg() {
      var W = cv.W, c = document.createElement('canvas'); c.width = Math.ceil(W * cv.s); c.height = Math.ceil(H * cv.s);
      var b = c.getContext('2d'); b.scale(cv.s, cv.s);
      var sg = LV.stage, gr = b.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sg.top); gr.addColorStop(0.6, sg.mid); gr.addColorStop(1, sg.bot);
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      var sp = b.createRadialGradient(W / 2, -40, 10, W / 2, -40, H * 0.95); sp.addColorStop(0, LV.stage.light); sp.addColorStop(1, 'rgba(0,0,0,0)');
      b.fillStyle = sp; b.fillRect(0, 0, W, H);
      // big soft popcorn silhouettes at the edges
      b.globalAlpha = 0.13; [[0.04, 0.3, 60], [0.96, 0.22, 74], [0.08, 0.72, 48], [0.93, 0.62, 56]].forEach(function (q) { K.kernel(b, q[0] * W, q[1] * H, q[2], q[0] * 3, 'gold'); }); b.globalAlpha = 1;
      // stage floor with popcorn-box stripes
      var fy = H - FLOOR;
      var fl = b.createLinearGradient(0, fy, 0, H); fl.addColorStop(0, '#FDEEE3'); fl.addColorStop(1, '#F1D3C2');
      b.fillStyle = fl; b.fillRect(0, fy, W, FLOOR);
      for (var x = -20, i = 0; x < W + 40; x += 34, i++) { b.fillStyle = i % 2 ? '#B80106' : '#fff'; b.beginPath(); b.moveTo(x, fy); b.lineTo(x + 34, fy); b.lineTo(x + 24, fy + 14); b.lineTo(x - 10, fy + 14); b.closePath(); b.fill(); }
      b.fillStyle = 'rgba(0,0,0,.18)'; b.fillRect(0, fy + 14, W, 3);
      bg = c;
    }

    var P = { x: 0, vx: 0, tx: null, squash: 0, w: 120, h: 132 };
    var items = [], parts = new K.Particles(), state = 'idle', t = 0, left = DUR, score = 0, combo = 0, caught = 0, spawnAcc = 0, shake = 0, flash = 0, keys = {}, last = 0, said = {};
    function reset() {
      P.x = cv.W / 2; P.vx = 0; P.tx = null; items = []; parts = new K.Particles(); t = 0; left = DUR; score = 0; combo = 0; caught = 0; spawnAcc = 0; shake = 0; flash = 0; said = {};
    }
    function diff() { return Math.min(1, t / DUR); }
    function spawn() {
      var k = diff(), r = Math.random(), kind = 'plain';
      if (t > 3 && r < LV.burnt * (0.7 + k * 0.6)) kind = 'burnt'; else if (r > 1 - LV.gold) kind = 'gold';
      var size = kind === 'gold' ? 23 : 20 + Math.random() * 4;
      var vy = LV.fall + k * LV.fallRamp + Math.random() * 60; if (Math.random() < LV.fast) vy *= 1.45;
      items.push({ x: 30 + Math.random() * (cv.W - 60), y: -30, vy: vy, sw: LV.sway ? LV.sway + Math.random() * 4 : Math.random() * 6, ph: Math.random() * 6, r: size, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 4, kind: kind, dead: false, fade: 0 });
    }
    function cheer(n) {
      var lines = [[8, tr('توك تسخّن!', 'Just warming up!')], [20, tr('واضح إنك تحب البوب كورن', 'You clearly love popcorn')], [35, tr('محترف سناكد!', 'SNAKD pro!')], [55, tr('ملك البوب كورن!', 'Popcorn king!')]];
      lines.forEach(function (l) { if (n >= l[0] && !said[l[0]]) { said[l[0]] = 1; K.toast(l[1]); } });
      if (n >= LV.target && !said.goal) { said.goal = 1; K.toast(tr('وصلت الهدف! كمّل للنجوم', 'Target hit! Keep going for stars')); K.play('gold'); }
    }

    // ---- input ----
    window.addEventListener('keydown', function (e) {
      if (state !== 'play') return;
      if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].indexOf(e.key) >= 0) { keys[e.key.toLowerCase().replace('arrow', '')] = 1; P.tx = null; e.preventDefault(); }
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase().replace('arrow', '')] = 0; });
    function ptr(e) { if (state !== 'play') return; P.tx = K.pos(cv, e).x; }
    cv.c.addEventListener('pointerdown', function (e) { ptr(e); cv.c.setPointerCapture && cv.c.setPointerCapture(e.pointerId); });
    cv.c.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pressure) ptr(e); });
    cv.c.style.touchAction = 'none';

    // ---- loop ----
    function frame(now) {
      var dt = Math.min(0.033, (now - last) / 1000 || 0); last = now;
      if (state === 'play') update(dt);
      draw(dt, now / 1000);
      raf = requestAnimationFrame(frame);
    }
    var raf = 0;
    function update(dt) {
      t += dt; left = Math.max(0, DUR - t);
      var k = diff();
      // player
      var acc = 0; if (keys.left || keys.a) acc -= 1; if (keys.right || keys.d) acc += 1;
      if (acc) P.vx += acc * 3400 * dt; else if (P.tx != null) P.vx = (P.tx - P.x) * 14; else P.vx *= Math.pow(0.0005, dt);
      var max = 760 + k * 220; P.vx = Math.max(-max, Math.min(max, P.vx));
      P.x += P.vx * dt; P.x = Math.max(P.w * 0.45, Math.min(cv.W - P.w * 0.45, P.x));
      P.squash = Math.max(0, P.squash - dt * 4);
      // spawn
      spawnAcc += dt * (LV.spawn + k * LV.ramp);
      while (spawnAcc >= 1) { spawnAcc -= 1; spawn(); }
      var mouthY = H - FLOOR - P.h * 0.72, half = P.w * 0.5;
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        if (it.dead) { it.fade += dt * 2.5; it.vy += 900 * dt; it.y += it.vy * dt; if (it.fade >= 1) items.splice(i, 1); continue; }
        var py = it.y; it.y += it.vy * dt; it.x += Math.sin(t * 2 + it.ph) * it.sw * dt * 10; it.rot += it.vr * dt;
        if (py < mouthY && it.y >= mouthY && Math.abs(it.x - P.x) < half) { collect(it); items.splice(i, 1); continue; }
        if (it.y > H - FLOOR - 6) {
          it.dead = true; it.vy = -160; it.y = H - FLOOR - 6;
          if (it.kind !== 'burnt') { combo = 0; }
        }
      }
      if (left <= 5 && Math.ceil(left) !== lastTick) { lastTick = Math.ceil(left); if (left > 0) K.play('tick'); }
      if (left <= 0) end();
    }
    var lastTick = 99;
    function collect(it) {
      var y = H - FLOOR - P.h * 0.72;
      if (it.kind === 'burnt') {
        score = Math.max(0, score + V.burnt); combo = 0; shake = 0.35; flash = 0.25; K.play('bad');
        parts.burst(it.x, y, 14, ['#3E2A1C', '#6B4A33', '#222'], 220); parts.text(it.x, y - 10, '-5', '#fff', 30);
        return;
      }
      combo++; caught++;
      var mult = combo >= 15 ? 3 : combo >= 6 ? 2 : 1, pts = V[it.kind] * mult;
      score += pts; P.squash = 1;
      if (it.kind === 'gold') { K.play('gold'); parts.burst(it.x, y, 22, ['#FFE27A', '#F1A101', '#fff'], 300); }
      else { K.play('pop'); parts.burst(it.x, y, 10, ['#FFF6DE', '#F7E2B0', '#F1A101'], 220); }
      parts.text(it.x, y - 14, '+' + pts, it.kind === 'gold' ? '#FFD24A' : '#fff', it.kind === 'gold' ? 34 : 28);
      if (mult > 1 && (combo === 6 || combo === 15)) K.toast(tr('سلسلة! النقاط ×', 'Streak! Points ×') + mult);
      cheer(score);
    }

    function draw(dt, now) {
      var W = cv.W;
      if (!bg) buildBg();
      g.save();
      if (shake > 0) { shake -= dt; var m = K.RM ? 0 : 7 * shake / 0.35; g.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2); }
      g.drawImage(bg, 0, 0, W, H);
      // rotating light rays
      if (!K.RM) {
        g.save(); g.translate(W / 2, -60); g.rotate(now * 0.06); g.fillStyle = 'rgba(255,230,170,.06)';
        for (var r = 0; r < 12; r++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, H * 1.3); g.lineTo(60, H * 1.3); g.closePath(); g.fill(); }
        g.restore();
      }
      // items
      items.forEach(function (it) {
        g.save(); if (it.dead) g.globalAlpha = 1 - it.fade;
        if (it.kind === 'gold' && !it.dead) { var gl = g.createRadialGradient(it.x, it.y, 2, it.x, it.y, it.r * 2.2); gl.addColorStop(0, 'rgba(255,214,90,.55)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(it.x, it.y, it.r * 2.2, 0, 7); g.fill(); }
        K.kernel(g, it.x, it.y, it.r, it.rot, it.kind);
        g.restore();
      });
      // player
      var fy = H - FLOOR + 6, moving = Math.abs(P.vx) > 40;
      var bob = moving && !K.RM ? Math.abs(Math.sin(now * 16)) * 5 : Math.sin(now * 3) * 1.5;
      var lean = Math.max(-0.16, Math.min(0.16, P.vx / 4200));
      var sq = 1 - P.squash * 0.1, sx = 1 + P.squash * 0.08;
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(P.x, fy - 2, P.w * 0.42, 9, 0, 0, 7); g.fill();
      if (IM.bucket) {
        var im = IM.bucket, h = P.h, w = h * im.width / im.height; P.w = w;
        g.save(); g.translate(P.x, fy - bob); g.rotate(lean); g.scale(sx, sq);
        g.drawImage(im, -w / 2, -h, w, h); g.restore();
      }
      parts.step(dt, g);
      if (flash > 0) { flash -= dt; g.fillStyle = 'rgba(40,0,0,' + (flash * 1.2) + ')'; g.fillRect(0, 0, W, H); }
      g.restore();
      if (state === 'play' || state === 'paused') hud(now);
    }
    function hud(now) {
      var W = cv.W, rtl = K.L === 'ar';
      // score pill
      var sx = rtl ? W - 18 : 18;
      g.textAlign = rtl ? 'right' : 'left'; g.textBaseline = 'alphabetic';
      g.font = '400 46px Anton, Impact, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#5E0003'; g.strokeText(score, sx, 74); g.fillStyle = '#fff'; g.fillText(score, sx, 74);
      g.font = '800 14px ' + (rtl ? 'Cairo' : 'Montserrat') + ', sans-serif'; g.fillStyle = '#FFD9A0'; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.fillText(tr('المستوى ', 'LEVEL ') + level + '  ·  ' + tr('الهدف ', 'TARGET ') + LV.target, sx, 24); g.direction = 'ltr'; g.textAlign = rtl ? 'right' : 'left';
      // target bar
      var tb = 150, tx0 = rtl ? sx - tb : sx, kk = Math.min(1, score / LV.target);
      g.fillStyle = 'rgba(0,0,0,.3)'; K.rr(g, tx0, 84, tb, 8, 4); g.fill(); g.fillStyle = score >= LV.target ? '#FFD24A' : '#fff'; K.rr(g, rtl ? sx - tb * kk : tx0, 84, Math.max(8, tb * kk), 8, 4); g.fill();
      if (combo >= 6) { g.font = '400 22px Anton, Impact, sans-serif'; g.fillStyle = '#FFD24A'; g.fillText('×' + (combo >= 15 ? 3 : 2) + '  ' + tr('سلسلة', 'STREAK') + ' ' + combo, sx, 120); }
      // timer ring
      var cx = rtl ? 50 : W - 50, cy = 50, k = left / DUR, low = left <= 5;
      g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill();
      g.beginPath(); g.arc(cx, cy, 30, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = low ? '#FFD24A' : '#fff'; g.stroke();
      var pulse = low && !K.RM ? 1 + Math.abs(Math.sin(now * 6)) * 0.15 : 1;
      g.save(); g.translate(cx, cy + 10 * pulse); g.scale(pulse, pulse);
      g.textAlign = 'center'; g.font = '400 28px Anton, Impact, sans-serif'; g.fillStyle = low ? '#FFD24A' : '#fff'; g.fillText(Math.ceil(left), 0, 0); g.restore();
    }

    // ---- flow ----
    var game = 'catch';
    function group(l) { return (l - 1) % 10 === 0 ? (K.L === 'ar' ? LVP(l).stage.ar : LVP(l).stage.en) : null; }
    function openMap() { state = 'idle'; K.levelMap({ game: game, sprite: 'bucket', kicker: tr('لمّ البوب كورن', 'Catch the Popcorn'), title: tr('30 مستوى، فشار واحد مجاني', '30 levels, one free popcorn'), group: group, onPlay: start, map: openMap }); }
    function start(l) {
      level = l; LV = LVP(l); bg = null; reset(); state = 'count';
      K.toast(tr('المستوى ', 'Level ') + l + ' · ' + tr('الهدف ', 'Target ') + LV.target);
      K.countdown(function () { state = 'play'; t = 0; lastTick = 99; t0 = performance.now(); });
    }
    function end() {
      state = 'over'; keys = {};
      var n = score, won = n >= LV.target, stars = n >= Math.round(LV.target * 1.6) ? 3 : n >= Math.round(LV.target * 1.3) ? 2 : 1;
      K.best('catch', Math.max(K.best('catch'), n));
      live.textContent = tr('انتهى الوقت. نتيجتك ', 'Time up. You scored ') + n;
      if (won) K.levelDone(game, level, stars, performance.now() - t0);
      var line = won ? (n >= 55 ? tr('ملك البوب كورن!', 'Popcorn king!') : n >= 35 ? tr('محترف سناكد!', 'SNAKD pro!') : K.pick([tr('كفو عليك!', 'Nice one!'), tr('واضح إنك تحب البوب كورن', 'You clearly love popcorn')]))
        : (LV.target - n <= 4 ? tr('قربت! باقي ' + (LV.target - n) + ' نقاط', 'So close! ' + (LV.target - n) + ' points short') : K.pick([tr('توك تسخّن!', 'Just warming up!'), tr('لا لا… نعيدها', 'No no… run it back')]));
      K.levelEnd({ game: game, level: level, win: won, stars: stars, group: K.L === 'ar' ? LV.stage.ar : LV.stage.en,
        sprite: won ? (stars === 3 ? 'celebrate' : 'exp-yum') : 'exp-laugh', line: line,
        stats: tr('نتيجتك ', 'Score ') + n + ' · ' + tr('الهدف ', 'Target ') + LV.target + (won ? ' · ' + tr('3 نجوم من ', '3 stars at ') + Math.round(LV.target * 1.6) : ''),
        play: start, map: openMap });
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state === 'play') {
        state = 'paused';
        var p = K.panel({ sprite: 'exp-think', title: tr('وقفنا اللعبة', 'Paused'), body: tr('كمّل لما تكون جاهز', 'Carry on when ready'),
          buttons: [{ label: tr('كمّل', 'Resume'), primary: true, on: function () { p.close(); state = 'play'; last = performance.now(); } }] });
      }
    });

    reset();
    raf = requestAnimationFrame(frame);
    openMap();
  });
})();
