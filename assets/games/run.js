/* SNAKD RUN: 30 levels through Riyadh. The SNAKD mascot runs past Kingdom Centre, Al Faisaliah, the Al Rajhi
   tower and King Fahd Road, jumps sauce spills, fries boxes and snack stacks, grabs popcorn, and every level
   ends at the SNAKD Al Muruj branch. Landmarks are simplified silhouettes drawn in code (no logos). */
(function () {
  'use strict';
  var K = window.SNK, tr = K.tr, el = K.el, st = K.stage;
  var H = 540, GROUND = 96, PH = 118, U = 40;   // U = world units per metre

  // ---- the five Riyadh districts (6 levels each) ----
  var D = [
    { ar: 'المروج', en: 'Al Muruj', sky: ['#3B1206', '#B4470F', '#F1A101', '#FFE3A1'], sun: 0.75, glow: 'rgba(255,214,120,.9)', night: 0, marks: ['villas'] },
    { ar: 'طريق الملك فهد', en: 'King Fahd Road', sky: ['#1C0405', '#6E0003', '#D8431B', '#F1A101'], sun: 0.6, glow: 'rgba(255,170,80,.85)', night: 0.25, marks: ['kingdom', 'faisaliah', 'sign'] },
    { ar: 'العليا', en: 'Olaya', sky: ['#120612', '#3A0A2C', '#8E1A3A', '#E0632A'], sun: 0.45, glow: 'rgba(255,140,90,.6)', night: 0.5, marks: ['faisaliah', 'rajhi', 'kingdom'] },
    { ar: 'المركز المالي', en: 'Financial District', sky: ['#05060F', '#0D1433', '#2A1A4A', '#6E2A4A'], sun: 0, glow: 'rgba(140,120,255,.35)', night: 0.85, marks: ['kafd', 'rajhi', 'kafd2'] },
    { ar: 'الرياض بالليل', en: 'Riyadh by Night', sky: ['#030308', '#0A0A1E', '#1A0B2E', '#4A0A1A'], sun: 0, glow: 'rgba(241,161,1,.35)', night: 1, marks: ['kingdom', 'faisaliah', 'rajhi', 'kafd', 'sign'] }
  ];
  function dist(l) { return D[Math.floor((l - 1) / 6)]; }
  function P(l) {   // level parameters
    var k = (l - 1) / 29;
    return {
      target: Math.round(120 + (l - 1) * 22),            // metres to the SNAKD branch
      v0: 360 + l * 9, vmax: 560 + l * 14, acc: 9 + l * 0.45,
      kinds: l < 3 ? ['spill', 'fries'] : l < 5 ? ['spill', 'fries', 'cup'] : ['spill', 'fries', 'cup', 'boxes'],
      dbl: l < 8 ? 0 : 0.08 + k * 0.3,                   // chance of a quick double obstacle
      gap: 330 - k * 150,                                 // random extra spacing
      goal: 6 + l                                         // popcorn for 2 stars (x1.6 for 3)
    };
  }

  Promise.all([K.imgs(['run', 'celebrate', 'exp-think', 'exp-laugh', 'exp-cool', 'exp-stars']), K.fonts(),
    new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = (window.SNK_BASE || '/') + 'img/snakd-logo-200.webp'; })
  ]).then(function (r) {
    var IM = r[0], LOGO = r[2];
    K.ready();
    var cv = K.canvas(H), g = cv.g;
    cv.c.setAttribute('aria-label', tr('لعبة ركضة سناكد', 'SNAKD RUN game'));
    cv.c.style.touchAction = 'manipulation';
    var live = el('p', 'sr'); live.setAttribute('aria-live', 'polite'); st.appendChild(live);

    // ---------- art ----------
    function mk(w, h) { var c = document.createElement('canvas'), s = Math.min(2, cv.s || 1); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); var x = c.getContext('2d'); x.scale(s, s); return { c: c, g: x, w: w, h: h }; }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function windows(x, X, Y, W, Hh, lit, col) {
      x.fillStyle = col || 'rgba(255,205,110,.75)';
      for (var wy = Y + 10; wy < Y + Hh - 10; wy += 12) for (var wx = X + 6; wx < X + W - 7; wx += 10) if (Math.random() < lit) x.fillRect(wx, wy, 4, 6);
    }
    var ART = {};
    function body(d) { return d.night > 0.6 ? '#0E0B1A' : d.night > 0.3 ? '#22081A' : '#3A0103'; }
    // Kingdom Centre: tapering tower with the parabolic opening and sky bridge
    ART.kingdom = function (d) {
      var w = 120, h = 330, a = mk(w + 40, h + 10), x = a.g, cx = (w + 40) / 2, b = h + 5;
      x.beginPath(); x.moveTo(cx - w / 2, b); x.bezierCurveTo(cx - w * 0.46, b - h * 0.5, cx - w * 0.36, b - h * 0.8, cx - w * 0.3, b - h);
      x.lineTo(cx - w * 0.22, b - h); x.quadraticCurveTo(cx, b - h * 0.45, cx + w * 0.22, b - h); x.lineTo(cx + w * 0.3, b - h);
      x.bezierCurveTo(cx + w * 0.36, b - h * 0.8, cx + w * 0.46, b - h * 0.5, cx + w / 2, b); x.closePath();
      var gr = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); gr.addColorStop(0, body(d)); gr.addColorStop(0.5, d.night > 0.6 ? '#1E1838' : '#5A0A0A'); gr.addColorStop(1, body(d));
      x.fillStyle = gr; x.fill();
      x.fillStyle = body(d); x.fillRect(cx - w * 0.2, b - h * 0.795, w * 0.4, 7);   // sky bridge
      if (d.night > 0.2) { x.strokeStyle = 'rgba(120,170,255,' + (0.35 + d.night * 0.5) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - w * 0.22, b - h); x.quadraticCurveTo(cx, b - h * 0.45, cx + w * 0.22, b - h); x.stroke(); x.fillStyle = 'rgba(140,190,255,.9)'; x.fillRect(cx - w * 0.2, b - h * 0.795, w * 0.4, 2); }
      x.save(); x.beginPath(); x.moveTo(cx - w / 2, b); x.lineTo(cx + w / 2, b); x.lineTo(cx + w * 0.4, b - h * 0.6); x.lineTo(cx - w * 0.4, b - h * 0.6); x.closePath(); x.clip(); windows(x, cx - w / 2, b - h * 0.6, w, h * 0.6, 0.12 + d.night * 0.25); x.restore();
      return a;
    };
    // Al Faisaliah: four-sided tapering tower, golden glass globe, spire
    ART.faisaliah = function (d) {
      var w = 96, h = 300, a = mk(w + 20, h + 40), x = a.g, cx = (w + 20) / 2, b = h + 35;
      x.beginPath(); x.moveTo(cx - w / 2, b); x.lineTo(cx - 5, b - h); x.lineTo(cx + 5, b - h); x.lineTo(cx + w / 2, b); x.closePath();
      x.fillStyle = body(d); x.fill();
      x.save(); x.clip(); x.strokeStyle = d.night > 0.3 ? 'rgba(120,150,255,.25)' : 'rgba(255,170,90,.18)'; x.lineWidth = 1.5;
      for (var i = -12; i < 12; i++) { x.beginPath(); x.moveTo(cx + i * 16, b); x.lineTo(cx + i * 16 + h * 0.5, b - h); x.stroke(); x.beginPath(); x.moveTo(cx + i * 16, b); x.lineTo(cx + i * 16 - h * 0.5, b - h); x.stroke(); }
      x.restore();
      var gy = b - h * 0.8, gl = x.createRadialGradient(cx - 4, gy - 4, 1, cx, gy, 15); gl.addColorStop(0, '#FFF3C4'); gl.addColorStop(0.5, '#F1A101'); gl.addColorStop(1, '#8A5200');
      if (d.night > 0.2) { var hl = x.createRadialGradient(cx, gy, 4, cx, gy, 40); hl.addColorStop(0, 'rgba(255,200,80,.6)'); hl.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = hl; x.beginPath(); x.arc(cx, gy, 40, 0, 7); x.fill(); }
      x.fillStyle = gl; x.beginPath(); x.arc(cx, gy, 15, 0, 7); x.fill();
      x.strokeStyle = body(d); x.lineWidth = 3; x.beginPath(); x.moveTo(cx, b - h); x.lineTo(cx, b - h - 30); x.stroke();
      if (d.night > 0.2) { x.fillStyle = '#FF4040'; x.beginPath(); x.arc(cx, b - h - 30, 2.5, 0, 7); x.fill(); }
      return a;
    };
    // Al Rajhi tower on King Fahd Road: slim tower with stepped crown and vertical fins (simplified, no logo)
    ART.rajhi = function (d) {
      var w = 64, h = 270, a = mk(w + 20, h + 30), x = a.g, X = 10, b = h + 25;
      x.fillStyle = body(d); x.fillRect(X, b - h, w, h);
      x.fillRect(X + 8, b - h - 14, w - 16, 14); x.fillRect(X + 18, b - h - 24, w - 36, 10);
      x.fillStyle = d.night > 0.3 ? 'rgba(90,200,170,.35)' : 'rgba(255,190,120,.18)';
      for (var i = 0; i < 6; i++) x.fillRect(X + 6 + i * 10, b - h + 10, 3, h - 20);
      windows(x, X, b - h, w, h, 0.1 + d.night * 0.3, d.night > 0.3 ? 'rgba(160,255,220,.6)' : null);
      return a;
    };
    // Financial district towers: faceted crowns
    ART.kafd = function (d, tall) {
      var w = tall ? 80 : 66, h = tall ? 340 : 250, a = mk(w + 20, h + 50), x = a.g, X = 10, b = h + 45;
      x.beginPath(); x.moveTo(X, b); x.lineTo(X, b - h); x.lineTo(X + w * 0.55, b - h - 40); x.lineTo(X + w, b - h + 10); x.lineTo(X + w, b); x.closePath();
      x.fillStyle = body(d); x.fill();
      x.strokeStyle = 'rgba(140,170,255,' + (0.2 + d.night * 0.5) + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, b - h); x.lineTo(X + w * 0.55, b - h - 40); x.lineTo(X + w, b - h + 10); x.stroke();
      windows(x, X, b - h, w, h, 0.12 + d.night * 0.3, 'rgba(170,200,255,.7)');
      return a;
    };
    ART.kafd2 = function (d) { return ART.kafd(d, true); };
    ART.generic = function (d) {
      var w = rnd(46, 90), h = rnd(70, 190), a = mk(w, h + 4), x = a.g;
      x.fillStyle = body(d); x.fillRect(0, 4, w, h);
      if (Math.random() < 0.3) { x.fillRect(w / 2 - 3, 0, 6, 6); }
      windows(x, 0, 4, w, h, 0.18 + d.night * 0.3);
      return a;
    };
    ART.villa = function (d) {
      var w = rnd(70, 110), h = rnd(46, 70), a = mk(w, h + 14), x = a.g;
      x.fillStyle = body(d); x.fillRect(0, 14, w, h);
      for (var i = 0; i < w; i += 12) x.fillRect(i, 8, 7, 8);   // Najdi-style crenellations
      x.fillStyle = 'rgba(255,205,110,.7)'; x.fillRect(w * 0.2, 30, 8, 12); x.fillRect(w * 0.6, 30, 8, 12);
      return a;
    };

    // ---------- per-level world ----------
    var W = null;  // world for the current level
    function buildWorld(level) {
      var d = dist(level), p = P(level), s = mk(cv.W, H), x = s.g;
      var gr = x.createLinearGradient(0, 0, 0, H - GROUND); gr.addColorStop(0, d.sky[0]); gr.addColorStop(0.45, d.sky[1]); gr.addColorStop(0.8, d.sky[2]); gr.addColorStop(1, d.sky[3]);
      x.fillStyle = gr; x.fillRect(0, 0, cv.W, H);
      var sx = cv.W * 0.72, sy = H - GROUND - 30, sun = x.createRadialGradient(sx, sy, 8, sx, sy, 280); sun.addColorStop(0, d.glow); sun.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = sun; x.fillRect(0, 0, cv.W, H);
      if (d.sun) { x.fillStyle = 'rgba(255,230,160,' + d.sun + ')'; x.beginPath(); x.arc(sx, sy + 8, 36, 0, 7); x.fill(); }
      else { x.fillStyle = '#FFF6DE'; x.beginPath(); x.arc(cv.W * 0.82, 70, 20, 0, 7); x.fill(); x.fillStyle = d.sky[0]; x.beginPath(); x.arc(cv.W * 0.82 + 8, 64, 18, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,240,220,.8)'; for (var i = 0; i < 30 + d.night * 60; i++) { x.globalAlpha = Math.random() * (0.3 + d.night * 0.6); x.beginPath(); x.arc(Math.random() * cv.W, Math.random() * H * 0.5, Math.random() * 1.4 + 0.3, 0, 7); x.fill(); }
      x.globalAlpha = 1;
      // far skyline: generic blocks + landmarks spread over the level
      var far = [], len = p.target * U * 0.14 + cv.W + 400, fx = -50, li = 0, marks = d.marks.filter(function (m) { return ART[m] && m !== 'villa'; });
      var nextMark = 220;
      while (fx < len) {
        if (marks.length && fx > nextMark) { var m = marks[li % marks.length]; li++; var art = ART[m](d); far.push({ x: fx, a: art }); fx += art.w + rnd(20, 60); nextMark = fx + rnd(380, 620); continue; }
        var gArt = d.marks.indexOf('villas') >= 0 && Math.random() < 0.6 ? ART.villa(d) : ART.generic(d);
        far.push({ x: fx, a: gArt }); fx += gArt.w + rnd(4, 14);
      }
      // mid layer: palms, lamps, King Fahd Road signs
      var mid = [], mx = 80, mlen = p.target * U * 0.45 + cv.W + 400;
      while (mx < mlen) { var kind = d.marks.indexOf('sign') >= 0 && Math.random() < 0.14 ? 'sign' : Math.random() < 0.6 ? 'palm' : 'lamp'; mid.push({ x: mx, k: kind, h: rnd(110, 160) }); mx += kind === 'sign' ? rnd(500, 700) : rnd(130, 220); }
      W = { level: level, d: d, p: p, sky: s, far: far, mid: mid };
    }
    function drawFar(off) {
      var gy = H - GROUND;
      W.far.forEach(function (b) { var x = b.x - off; if (x > cv.W || x + b.a.w < 0) return; g.drawImage(b.a.c, x, gy - b.a.h + 2, b.a.w, b.a.h); });
    }
    function drawMid(off) {
      var base = H - GROUND + 2, col = W.d.night > 0.6 ? '#07050E' : '#250102';
      W.mid.forEach(function (m) {
        var px = m.x - off; if (px < -220 || px > cv.W + 120) return;
        g.strokeStyle = g.fillStyle = col; g.lineCap = 'round';
        if (m.k === 'palm') {
          var ph = m.h; g.lineWidth = 8; g.beginPath(); g.moveTo(px, base); g.quadraticCurveTo(px + 12, base - ph / 2, px + 4, base - ph); g.stroke();
          for (var f = 0; f < 7; f++) { var an = -Math.PI / 2 + (f - 3) * 0.5; g.lineWidth = 6; g.beginPath(); g.moveTo(px + 4, base - ph); g.quadraticCurveTo(px + 4 + Math.cos(an) * 40, base - ph + Math.sin(an) * 30 - 10, px + 4 + Math.cos(an) * 62, base - ph + Math.sin(an) * 24 + 22); g.stroke(); }
        } else if (m.k === 'lamp') {
          g.lineWidth = 4; g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - 120); g.lineTo(px + 22, base - 126); g.stroke();
          var lg = g.createRadialGradient(px + 24, base - 122, 1, px + 24, base - 122, 40); lg.addColorStop(0, 'rgba(255,214,120,.9)'); lg.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = lg; g.beginPath(); g.arc(px + 24, base - 122, 40, 0, 7); g.fill();
        } else {   // green Saudi highway sign: King Fahd Road
          g.fillStyle = '#5a5a5a'; g.fillRect(px, base - 150, 5, 150); g.fillRect(px + 175, base - 150, 5, 150);
          K.rr(g, px - 10, base - 210, 200, 68, 6); g.fillStyle = '#0A6B3C'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; K.rr(g, px - 5, base - 205, 190, 58, 4); g.stroke();
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 19px Cairo, sans-serif'; g.fillText('طريق الملك فهد', px + 90, base - 180);
          g.font = '700 14px Montserrat, sans-serif'; g.fillText('King Fahd Rd', px + 90, base - 158);
        }
      });
    }
    // the SNAKD Al Muruj branch (finish line): storefront with the official logo image
    function drawBranch(x, y) {
      var w = 300, h = 190;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 6, y - h + 6, w, h);
      var gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, '#FFF6EE'); gr.addColorStop(1, '#E9D3C3'); g.fillStyle = gr; g.fillRect(x, y - h, w, h);
      g.fillStyle = '#B80106'; g.fillRect(x - 6, y - h - 10, w + 12, 14);
      for (var i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fff' : '#B80106'; g.beginPath(); g.moveTo(x - 6 + i * 26, y - h + 4); g.lineTo(x + 20 + i * 26, y - h + 4); g.lineTo(x + 7 + i * 26, y - h + 30); g.closePath(); g.fill(); }
      g.fillStyle = '#fff'; K.rr(g, x + 70, y - h - 66, 160, 58, 10); g.fill(); g.strokeStyle = '#B80106'; g.lineWidth = 4; g.stroke();
      if (LOGO) { var lh = 44, lw = lh * LOGO.width / LOGO.height; g.drawImage(LOGO, x + 150 - lw / 2, y - h - 60, lw, lh); }
      var win = g.createLinearGradient(0, y - 130, 0, y); win.addColorStop(0, '#FFE3A1'); win.addColorStop(1, '#F1A101');
      g.fillStyle = win; g.fillRect(x + 22, y - 130, 120, 92); g.fillStyle = '#7A1A0A'; g.fillRect(x + 184, y - 120, 70, 120);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 30, y - 124, 10, 80);
      g.fillStyle = '#B80106'; g.font = '900 15px Cairo, sans-serif'; g.textAlign = 'center'; g.fillText('المروج', x + 82, y - 18);
      K.kernel(g, x + 60, y - 70, 14, 0.2, 'plain'); K.kernel(g, x + 84, y - 76, 14, 1, 'gold'); K.kernel(g, x + 108, y - 68, 14, 2, 'plain');
    }

    // ---------- obstacles (SNAKD world) ----------
    var OB = {
      spill: { w: 92, h: 16, draw: function (o) {
        var x = o.x, y = H - GROUND;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + o.w / 2, y + 3, o.w / 2 + 4, 7, 0, 0, 7); g.fill();
        var gr = g.createLinearGradient(0, y - 14, 0, y); gr.addColorStop(0, '#E5302A'); gr.addColorStop(1, '#8E0004'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 4, y - 14, x + 30, y - 10, x + 42, y - 14); g.bezierCurveTo(x + 60, y - 18, x + 80, y - 8, x + o.w, y); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x + 34, y - 9, 10, 2.5, -0.1, 0, 7); g.fill();
        g.save(); g.translate(x + o.w - 6, y - 6); g.rotate(-0.5); K.rr(g, -12, -14, 24, 20, 4); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#B80106'; g.fillRect(-12, -14, 24, 5); g.restore();
      } },
      fries: { w: 50, h: 78, draw: function (o) {
        var x = o.x, y = H - GROUND, w = o.w, h = o.h, cols = ['#FFD45E', '#F7BE3A', '#FFE08A'];
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 6, 6, 0, 0, 7); g.fill();
        for (var i = 0; i < 7; i++) { g.save(); g.translate(x + 8 + i * 5.5, y - h + 18); g.rotate((i - 3) * 0.09); K.rr(g, -4, -22 - (i % 3) * 6, 8, 40, 3); g.fillStyle = cols[i % 3]; g.fill(); g.restore(); }
        g.beginPath(); g.moveTo(x, y - h + 18); g.lineTo(x + w, y - h + 18); g.lineTo(x + w - 6, y); g.lineTo(x + 6, y); g.closePath();
        var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#8E0004'); gr.addColorStop(0.4, '#E5302A'); gr.addColorStop(1, '#9A0205'); g.fillStyle = gr; g.fill();
        g.fillStyle = '#fff'; for (var k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 7 + k * 9, y - h + 30, 3.4, 0, 7); g.fill(); }
      } },
      boxes: { w: 66, h: 104, draw: function (o) {
        var x = o.x, y = H - GROUND, w = o.w;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2 + 6, 6, 0, 0, 7); g.fill();
        [[0, w], [5, w - 10]].forEach(function (b, i) {
          var by = y - 52 * (i + 1), bx = x + b[0], bw = b[1];
          K.rr(g, bx, by, bw, 50, 5); var gr = g.createLinearGradient(0, by, 0, by + 50); gr.addColorStop(0, '#FFF8F2'); gr.addColorStop(1, '#E9D3C3'); g.fillStyle = gr; g.fill();
          g.fillStyle = '#B80106'; g.fillRect(bx, by + 8, bw, 9);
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

    // ---------- state ----------
    var R, obs, pops, parts, state = 'idle', off = 0, last = 0, shake = 0, flash = 0, S = {}, level = 1, t0 = 0, finishX = 0;
    function reset() {
      R = { y: 0, vy: 0, ground: true, coyote: 0, buffer: 0, hold: 0, holding: false, squash: 0, phase: 0, rot: 0, dust: 0 };
      obs = []; pops = []; parts = new K.Particles(); off = 0; shake = 0; flash = 0;
      var p = W.p; S = { t: 0, speed: p.v0, dist: 0, pop: 0, next: 560 };
      finishX = p.target * U;
    }
    function runnerX() { return Math.max(90, Math.min(170, cv.W * 0.16)); }

    // ---------- input ----------
    function press() { if (state !== 'play') return; R.buffer = 0.13; R.holding = true; }
    function release() { R.holding = false; }
    function isJump(e) { return e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W'; }
    window.addEventListener('keydown', function (e) { if (isJump(e) && state === 'play') { e.preventDefault(); if (!e.repeat) press(); } });
    window.addEventListener('keyup', function (e) { if (isJump(e)) release(); });
    cv.c.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); });
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);

    function spawnObstacle(x) {
      var p = W.p, k = K.pick(p.kinds), d = OB[k];
      obs.push({ k: k, x: x, w: d.w, h: d.h });
      if (Math.random() < 0.65) {
        var n = 3 + Math.floor(Math.random() * 3), top = d.h + 70;
        for (var i = 0; i < n; i++) { var f = n === 1 ? 0.5 : i / (n - 1); pops.push({ x: x - 40 + f * (d.w + 80), y: H - GROUND - top - Math.sin(f * Math.PI) * 38, gold: i === Math.floor(n / 2) && Math.random() < 0.3, ph: Math.random() * 6 }); }
      } else for (var j = 0; j < 4; j++) pops.push({ x: x - 260 + j * 40, y: H - GROUND - 46, gold: false, ph: Math.random() * 6 });
      if (Math.random() < p.dbl) { var k2 = K.pick(['spill', 'cup']); obs.push({ k: k2, x: x + d.w + 150 + S.speed * 0.12, w: OB[k2].w, h: OB[k2].h }); }
    }

    // ---------- loop ----------
    function frame(now) {
      var dt = Math.min(0.033, (now - last) / 1000 || 0); last = now;
      if (!W) buildWorld(level);
      if (state === 'play') update(dt);
      else if (state === 'idle') { off += 50 * dt; R.phase += dt * 3; }
      else if (state === 'dying') dying(dt);
      else if (state === 'finish') finishing(dt);
      draw(dt, now / 1000);
      requestAnimationFrame(frame);
    }
    function update(dt) {
      var p = W.p;
      S.t += dt; S.speed = Math.min(p.vmax, p.v0 + S.t * p.acc); S.dist += S.speed * dt; off += S.speed * dt;
      R.coyote = R.ground ? 0.09 : Math.max(0, R.coyote - dt); R.buffer = Math.max(0, R.buffer - dt);
      if (R.buffer > 0 && (R.ground || R.coyote > 0)) { R.vy = -880; R.ground = false; R.coyote = 0; R.buffer = 0; R.hold = 0; K.play('jump'); parts.burst(runnerX(), H - GROUND, 6, ['#F9DED3', '#fff'], 120, 400); }
      physics(dt);
      if (R.ground) { R.dust -= dt; if (R.dust <= 0) { R.dust = 0.11; parts.burst(runnerX() - 20, H - GROUND - 4, 2, ['rgba(255,230,210,.8)'], 60, -40); } }
      S.next -= S.speed * dt;
      var remaining = finishX - S.dist;
      if (S.next <= 0 && remaining > 900) { spawnObstacle(cv.W + 60); S.next = S.speed * 0.62 + 170 + Math.random() * p.gap; }
      obs.forEach(function (o) { o.x -= S.speed * dt; }); obs = obs.filter(function (o) { return o.x + o.w > -40; });
      pops.forEach(function (q) { q.x -= S.speed * dt; }); pops = pops.filter(function (q) { return q.x > -40 && !q.gone; });
      var rx = runnerX(), ry = H - GROUND + R.y, hb = { x: rx - 22, y: ry - PH * 0.82, w: 44, h: PH * 0.8 };
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i], ob = { x: o.x + 6, y: H - GROUND - o.h + (o.k === 'spill' ? 4 : 6), w: o.w - 12, h: o.h };
        if (hb.x < ob.x + ob.w && hb.x + hb.w > ob.x && hb.y < ob.y + ob.h && hb.y + hb.h > ob.y) { die(); return; }
      }
      pops.forEach(function (q) {
        if (q.gone) return;
        if (Math.abs(q.x - rx) < 34 && Math.abs(q.y - (ry - PH * 0.5)) < PH * 0.55) {
          q.gone = true; S.pop += q.gold ? 3 : 1; K.play(q.gold ? 'gold' : 'pop');
          parts.burst(q.x, q.y, q.gold ? 18 : 9, q.gold ? ['#FFE27A', '#F1A101', '#fff'] : ['#FFF6DE', '#F7E2B0', '#F1A101'], 220);
          parts.text(q.x, q.y - 16, q.gold ? '+3' : '+1', q.gold ? '#FFD24A' : '#fff', q.gold ? 30 : 24);
        }
      });
      var m = Math.floor(S.dist / U), half = Math.floor(W.p.target / 2);
      if (m >= half && !S.half) { S.half = 1; K.toast(K.pick([tr('يلا يا سناكد!', 'Go SNAKD, go!'), tr('لا توقف!', "Don't stop!"), tr('رهيب!', 'Awesome!')])); }
      if (remaining <= 0 && R.ground) { state = 'finish'; S.fin = 0; K.toast(tr('وصلنا سناكد المروج!', 'Made it to SNAKD Al Muruj!')); }
    }
    function physics(dt) {
      var grav = 2700; if (!R.ground && R.vy < 0 && R.holding && R.hold < 0.2) { grav *= 0.42; R.hold += dt; }
      if (!R.ground) { R.vy += grav * dt; R.y += R.vy * dt; if (R.y >= 0) { R.y = 0; R.vy = 0; R.ground = true; R.squash = 1; parts.burst(runnerX(), H - GROUND, 8, ['#F9DED3', '#fff', '#E9C27A'], 140, 500); } }
      R.squash = Math.max(0, R.squash - dt * 5); R.phase += dt * S.speed / 26;
      R.rot = R.ground ? Math.sin(R.phase) * 0.04 : Math.max(-0.22, Math.min(0.18, R.vy / 3600));
    }
    function finishing(dt) {   // slow down into the branch, celebrate
      S.fin += dt; S.speed = Math.max(0, S.speed - 900 * dt); S.dist += S.speed * dt; off += S.speed * dt; physics(dt);
      if (S.fin > 0.5 && !S.party) { S.party = 1; K.play('win'); for (var i = 0; i < 4; i++) parts.burst(runnerX() + 120 + i * 40, 120 + i * 20, 20, ['#FFE27A', '#F1A101', '#fff', '#E5302A'], 320, 300); }
      if (S.fin > 1.6) win();
    }
    function die() { state = 'dying'; R.vy = -620; shake = 0.45; flash = 0.3; K.play('hit'); parts.burst(runnerX(), H - GROUND + R.y - PH / 2, 24, ['#FFF6DE', '#F1A101', '#E5302A'], 320); S.dead = 0; }
    function dying(dt) { S.dead += dt; R.vy += 2400 * dt; R.y = Math.min(60, R.y + R.vy * dt); R.rot = Math.min(1.4, R.rot + dt * 5); if (S.dead > 0.9) lose(); }

    function draw(dt, now) {
      var Wd = cv.W, gy = H - GROUND;
      g.save();
      if (shake > 0) { shake -= dt; var mg = K.RM ? 0 : 9 * shake; g.translate((Math.random() - 0.5) * mg, (Math.random() - 0.5) * mg); }
      g.drawImage(W.sky.c, 0, 0, Wd, H);
      drawFar(off * 0.14); drawMid(off * 0.45);
      var gg = g.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#2B1A1A'); gg.addColorStop(1, '#120909'); g.fillStyle = gg; g.fillRect(0, gy, Wd, GROUND);
      var cw = 40, co = off % (cw * 2);
      for (var x = -co; x < Wd + cw; x += cw) { g.fillStyle = Math.round((x + co) / cw) % 2 ? '#B80106' : '#FDEEE3'; g.fillRect(x, gy, cw, 12); }
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, gy + 12, Wd, 4);
      g.fillStyle = 'rgba(241,161,1,.75)'; var dl = 70, doff = off % (dl * 2);
      for (var x2 = -doff; x2 < Wd; x2 += dl * 2) g.fillRect(x2, gy + 52, dl, 6);
      // SNAKD branch: behind the runner at the start, and waiting at the finish
      var bx = runnerX() + (finishX - S.dist) + 40; if (bx < Wd + 40 && bx > -340) drawBranch(bx, gy);
      var sbx = runnerX() - 380 - off; if (sbx > -340) drawBranch(sbx, gy);
      if (state === 'play' && S.speed > 640 && !K.RM) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (var s = 0; s < 6; s++) { var ly = 60 + ((s * 97 + now * 400) % (gy - 80)), lx = (Wd - ((now * 1600 + s * 300) % (Wd + 300))); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 90, ly); g.stroke(); } }
      pops.forEach(function (q) {
        if (q.gold) { var gl = g.createRadialGradient(q.x, q.y, 2, q.x, q.y, 34); gl.addColorStop(0, 'rgba(255,214,90,.6)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, 34, 0, 7); g.fill(); }
        K.kernel(g, q.x, q.y + Math.sin(now * 4 + q.ph) * 4, q.gold ? 17 : 14, now + q.ph, q.gold ? 'gold' : 'plain');
      });
      obs.forEach(function (o) { OB[o.k].draw(o); });
      var im = state === 'finish' && S.fin > 0.5 ? IM.celebrate : IM.run;
      if (im) {
        var h = PH, w = h * im.width / im.height, rx = runnerX(), ry = gy + R.y;
        var bob = R.ground && state === 'play' ? -Math.abs(Math.sin(R.phase)) * 7 : state === 'idle' ? Math.sin(now * 3) * 2 : state === 'finish' && S.fin > 0.5 ? -Math.abs(Math.sin(now * 8)) * 14 : 0;
        var sh = Math.max(0.35, 1 + R.y / 260);
        g.fillStyle = 'rgba(0,0,0,' + (0.3 * sh) + ')'; g.beginPath(); g.ellipse(rx, gy + 4, 34 * sh, 7 * sh, 0, 0, 7); g.fill();
        g.save(); g.translate(rx, ry + bob); g.rotate(state === 'finish' ? 0 : R.rot); g.scale(1 + R.squash * 0.1, 1 - R.squash * 0.12);
        g.drawImage(im, -w / 2, -h, w, h); g.restore();
      }
      parts.step(dt, g);
      if (flash > 0) { flash -= dt; g.fillStyle = 'rgba(255,255,255,' + Math.max(0, flash) + ')'; g.fillRect(0, 0, Wd, H); }
      g.restore();
      if (state !== 'idle') hud();
    }
    function hud() {
      var Wd = cv.W, rtl = K.L === 'ar', p = W.p;
      var bw = Math.min(360, Wd * 0.42), bxp = (Wd - bw) / 2, k = Math.min(1, S.dist / finishX);
      g.fillStyle = 'rgba(0,0,0,.35)'; K.rr(g, bxp, 22, bw, 12, 6); g.fill();
      g.fillStyle = '#F1A101'; K.rr(g, bxp, 22, Math.max(12, bw * k), 12, 6); g.fill();
      g.fillStyle = '#B80106'; g.beginPath(); g.arc(bxp + bw, 28, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 10px Montserrat, sans-serif'; g.textAlign = 'center'; g.fillText('S', bxp + bw, 32);
      g.font = '700 12px ' + (rtl ? 'Cairo' : 'Montserrat') + ', sans-serif'; g.fillStyle = 'rgba(255,255,255,.85)';
      g.direction = rtl ? 'rtl' : 'ltr'; g.fillText(Math.max(0, Math.ceil((finishX - S.dist) / U)) + (rtl ? ' م لسناكد' : ' m to SNAKD'), Wd / 2, 56); g.direction = 'ltr';
      var sx = rtl ? Wd - 18 : 18; g.textAlign = rtl ? 'right' : 'left';
      g.font = '800 13px ' + (rtl ? 'Cairo' : 'Montserrat') + ', sans-serif'; g.fillStyle = '#FFD9A0'; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.fillText(tr('المستوى ', 'LEVEL ') + W.level, sx, 30); g.direction = 'ltr'; g.textAlign = rtl ? 'right' : 'left';
      var px = rtl ? Wd - 30 : 30; K.kernel(g, px, 58, 12, 0.3, 'plain');
      g.font = '400 26px Anton, Impact, sans-serif'; g.lineWidth = 5; g.strokeStyle = '#2B0001'; var txt = S.pop + '/' + p.goal, tx = rtl ? Wd - 50 : 50;
      g.strokeText(txt, tx, 68); g.fillStyle = S.pop >= p.goal ? '#FFD24A' : '#fff'; g.fillText(txt, tx, 68);
    }

    // ---------- flow ----------
    var game = 'run';
    function group(l) { var d = dist(l); return (l - 1) % 6 === 0 ? (K.L === 'ar' ? d.ar : d.en) : null; }
    function openMap() { state = 'idle'; K.levelMap({ game: game, sprite: 'run', kicker: tr('ركضة سناكد', 'SNAKD RUN'), title: tr('اركض في الرياض', 'Run through Riyadh'), group: group, onPlay: start, map: openMap }); }
    function start(l) {
      level = l; buildWorld(l); reset(); state = 'count';
      var d = dist(l); live.textContent = tr('المستوى ', 'Level ') + l;
      K.toast(tr('المستوى ', 'Level ') + l + ' · ' + (K.L === 'ar' ? d.ar : d.en));
      K.countdown(function () { state = 'play'; t0 = performance.now(); last = performance.now(); });
    }
    function win() {
      state = 'over'; release();
      var p = W.p, n = S.pop >= p.goal * 1.6 ? 3 : S.pop >= p.goal ? 2 : 1, ms = performance.now() - t0;
      K.levelDone(game, level, n, ms);
      K.best('run', Math.max(K.best('run'), level));
      var lines = [tr('كفو! وصلت سناكد', 'Nice! You made it to SNAKD'), tr('رهيب!', 'Awesome!'), tr('توك بادي!', 'Just getting started!')];
      live.textContent = tr('فزت بالمستوى ', 'Level won: ') + level;
      K.levelEnd({ game: game, level: level, win: true, stars: n, group: K.L === 'ar' ? W.d.ar : W.d.en, sprite: n === 3 ? 'exp-stars' : 'celebrate',
        line: level >= 30 ? tr('خلّصت الرياض كلها!', 'You ran all of Riyadh!') : K.pick(lines),
        stats: tr('بوب كورن ', 'Popcorn ') + S.pop + ' · ' + tr('هدف النجمتين ', '2-star goal ') + p.goal, play: start, map: openMap });
    }
    function lose() {
      state = 'over'; release();
      var left = Math.max(0, Math.ceil((finishX - S.dist) / U));
      live.textContent = tr('خسرت المستوى ', 'Level lost: ') + level;
      K.levelEnd({ game: game, level: level, win: false, group: K.L === 'ar' ? W.d.ar : W.d.en, sprite: left < 60 ? 'exp-think' : 'exp-laugh',
        line: left < 60 ? tr('قربت! باقي ' + left + ' م', 'So close! ' + left + ' m to go') : K.pick([tr('لا لا… نعيدها', 'No no… run it back'), tr('جولة ثانية؟', 'Another round?')]),
        stats: tr('باقي ', '') + left + tr(' م لسناكد المروج', ' m left to SNAKD Al Muruj'), play: start, map: openMap });
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state === 'play') {
        state = 'paused';
        var pp = K.panel({ sprite: 'exp-think', title: tr('وقفنا اللعبة', 'Paused'), body: tr('كمّل لما تكون جاهز', 'Carry on when ready'),
          buttons: [{ label: tr('كمّل', 'Resume'), primary: true, on: function () { pp.close(); K.countdown(function () { state = 'play'; last = performance.now(); }); } }] });
      }
    });
    cv.onfit = function () { if (W) { var l = W.level, keep = W; buildWorld(l); W.p = keep.p; } };
    buildWorld(1); reset(); requestAnimationFrame(frame);
    openMap();
  });
})();
