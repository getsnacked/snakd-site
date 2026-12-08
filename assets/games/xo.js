/* SNAKD XO: Tic-Tac-Toe hosted by the SNAKD mascot (he is the referee / boss, never a piece). */
(function () {
  'use strict';
  var K = window.SNK, tr = K.tr, el = K.el, st = K.stage;
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var X_SVG = '<svg viewBox="0 0 100 100" class="pc pc-x" aria-hidden="true">' +
    '<g stroke-linecap="round"><path d="M24 24L76 76M76 24L24 76" stroke="#5a0003" stroke-width="22" transform="translate(0 4)" opacity=".35"/>' +
    '<path class="s1" d="M24 24L76 76" stroke="url(#gx)" stroke-width="20"/><path class="s2" d="M76 24L24 76" stroke="url(#gx)" stroke-width="20"/>' +
    '<path d="M28 26L46 44M72 26L60 38" stroke="#fff" stroke-opacity=".45" stroke-width="5"/></g></svg>';
  var O_SVG = (function () {
    var b = ''; for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, x = 50 + Math.cos(a) * 30, y = 50 + Math.sin(a) * 30; b += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="url(#go)"/>'; }
    return '<svg viewBox="0 0 100 100" class="pc pc-o" aria-hidden="true">' +
      '<circle cx="52" cy="54" r="31" fill="none" stroke="#7a4a00" stroke-opacity=".3" stroke-width="20"/>' + b + '</svg>';
  })();

  var S = { mode: 'cpu', board: [], turn: 'X', starter: 'X', over: false, busy: false, score: { X: 0, O: 0, D: 0 }, streak: 0 };
  var T = {
    vs: tr('ضد سناكد', 'Vs SNAKD'), two: tr('لاعبين', '2 players'),
    you: tr('أنت', 'You'), boss: tr('سناكد', 'SNAKD'), p1: tr('لاعب ١', 'Player 1'), p2: tr('لاعب ٢', 'Player 2'), draw: tr('تعادل', 'Draws'),
    cell: tr('مربع', 'Square'), empty: tr('فاضي', 'empty'),
    again: tr('جولة ثانية؟', 'Another round?'), reset: tr('صفّر النتيجة', 'Reset score'),
    share: tr('شارك', 'Share'), streak: tr('أطول سلسلة فوز', 'Best win streak')
  };
  var LINES_TXT = {
    hello: [tr('خلنا نشوفك', "Let's see what you've got"), tr('جاهز تتحداني؟', 'Think you can beat me?')],
    yourTurn: [tr('شد حيلك', 'Your move'), tr('دورك… فكّر زين', 'Your turn. Think it through'), tr('يلا، وريني', 'Go on, show me')],
    thinking: [tr('خلني أفكر…', 'Hmm, let me think…'), tr('لحظة لحظة…', 'Hold on…')],
    youWin: [tr('كفو عليك!', 'You nailed it!'), tr('لا لا… نعيدها', 'No no… rematch'), tr('طيب، هالمرة لك', 'Fine, this one is yours')],
    bossWin: [tr('سهلة؟', 'Too easy?'), tr('توك تسخّن!', 'Just warming up!'), tr('جولة ثانية؟', 'Another round?')],
    draw: [tr('تعادل… ولا أحد أكل الثاني', 'Draw. Nobody got snacked'), tr('قريبة! جولة ثانية؟', 'Close! Another round?')],
    refTurn: function (p) { return tr('الدور على ', '') + (p === 'X' ? T.p1 : T.p2) + tr('', "'s turn"); },
    refWin: function (p) { return tr('كفو يا ', 'Nice one, ') + (p === 'X' ? T.p1 : T.p2) + '!'; }
  };

  K.fonts().then(function () {
    K.ready();
    var wrap = el('div', 'xo');
    wrap.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="gx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5302A"/><stop offset="1" stop-color="#8E0004"/></linearGradient>' +
      '<radialGradient id="go" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".55" stop-color="#F1A101"/><stop offset="1" stop-color="#B86E00"/></radialGradient></defs></svg>';
    // host column
    var host = el('div', 'xo-host'), hostImg = el('img', 'xo-host-img'), bubble = el('div', 'xo-bubble');
    hostImg.alt = ''; hostImg.src = '/img/mascot/gamer.webp'; bubble.setAttribute('aria-live', 'polite');
    host.appendChild(el('span', 'xo-host-glow')); host.appendChild(hostImg); host.appendChild(bubble);
    host.appendChild(el('span', 'xo-host-tag', tr('الحكم', 'The Boss')));
    // controls
    var side = el('div', 'xo-side');
    var modes = el('div', 'xo-modes'); modes.setAttribute('role', 'radiogroup'); modes.setAttribute('aria-label', tr('طريقة اللعب', 'Game mode'));
    [['cpu', T.vs], ['2p', T.two]].forEach(function (m) {
      var b = el('button', 'xo-mode', m[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.mode = m[0];
      b.addEventListener('click', function () { if (S.mode !== m[0]) { S.mode = m[0]; S.score = { X: 0, O: 0, D: 0 }; S.starter = 'X'; syncModes(); newRound(true); } });
      modes.appendChild(b);
    });
    var board = el('div', 'xo-board'); board.setAttribute('role', 'group'); board.setAttribute('aria-label', tr('لوحة اللعب', 'Game board'));
    var cells = [];
    for (var i = 0; i < 9; i++) (function (i) {
      var c = el('button', 'xo-cell'); c.type = 'button'; c.dataset.i = i;
      c.addEventListener('click', function () { humanMove(i); });
      c.addEventListener('keydown', function (e) {
        var m = { ArrowRight: L1(1), ArrowLeft: L1(-1), ArrowDown: 3, ArrowUp: -3 }[e.key];
        if (m) { e.preventDefault(); var j = i + m; if (j >= 0 && j < 9 && (Math.abs(m) === 3 || Math.floor(j / 3) === Math.floor(i / 3))) cells[j].focus(); }
      });
      cells.push(c); board.appendChild(c);
    })(i);
    function L1(n) { return n; }   // the board is always laid out left-to-right
    var line = el('div', 'xo-line'); board.appendChild(line);
    var sb = el('div', 'xo-score');
    function scoreCell(k) { var s = el('div', 'xo-sc xo-sc-' + k); s.appendChild(el('span', 'xo-sc-l')); s.appendChild(el('b', 'xo-sc-n num', '0')); return s; }
    var scX = scoreCell('x'), scD = scoreCell('d'), scO = scoreCell('o');
    sb.appendChild(scX); sb.appendChild(scD); sb.appendChild(scO);
    var res = el('div', 'xo-res'); res.hidden = true;
    var resT = el('p', 'xo-res-t'); res.appendChild(resT);
    var resB = el('div', 'xo-res-b'); res.appendChild(resB);
    var again = el('button', 'btn btn-red', T.again); again.type = 'button'; again.addEventListener('click', function () { newRound(); });
    var shareB = el('button', 'btn btn-line', T.share); shareB.type = 'button';
    shareB.addEventListener('click', function () {
      K.share(S.mode === 'cpu' ? tr('فزت على سناكد ' + S.score.X + ' مرة في تحدّى سناكد. تقدر تسويها؟', 'I beat SNAKD ' + S.score.X + ' times at XO. Can you?') : tr('لعبنا تحدّى سناكد على موقع سناكد!', 'We played XO on the SNAKD site!'));
    });
    var order = el('a', 'btn btn-line'); order.href = st.getAttribute('data-order-url'); order.setAttribute('data-order', ''); order.textContent = tr('اطلب سناكد', 'Order SNAKD');
    resB.appendChild(again); resB.appendChild(shareB); resB.appendChild(order);
    var reset = el('button', 'xo-reset linkbtn', T.reset); reset.type = 'button';
    reset.addEventListener('click', function () { S.score = { X: 0, O: 0, D: 0 }; S.streak = 0; renderScore(); });
    var streakP = el('p', 'xo-streak');
    side.appendChild(modes); side.appendChild(sb);
    var bwrap = el('div', 'xo-bwrap'); bwrap.appendChild(board); bwrap.appendChild(res);
    side.appendChild(bwrap); side.appendChild(streakP); side.appendChild(reset);
    wrap.appendChild(host); wrap.appendChild(side); st.appendChild(wrap);

    function say(txt, sprite) {
      bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.textContent = txt; bubble.classList.add('pop');
      if (sprite && hostImg.getAttribute('src').indexOf(sprite) < 0) { hostImg.classList.remove('swap'); void hostImg.offsetWidth; hostImg.src = '/img/mascot/' + sprite + '.webp'; hostImg.classList.add('swap'); }
    }
    function syncModes() { Array.prototype.forEach.call(modes.children, function (b) { var on = b.dataset.mode === S.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); }); }
    function renderScore() {
      scX.firstChild.textContent = S.mode === 'cpu' ? T.you : T.p1; scO.firstChild.textContent = S.mode === 'cpu' ? T.boss : T.p2; scD.firstChild.textContent = T.draw;
      scX.lastChild.textContent = S.score.X; scD.lastChild.textContent = S.score.D; scO.lastChild.textContent = S.score.O;
      scX.classList.toggle('turn', !S.over && S.turn === 'X'); scO.classList.toggle('turn', !S.over && S.turn === 'O');
      var b = K.best('xo'); streakP.hidden = S.mode !== 'cpu' || !b;
      streakP.innerHTML = T.streak + ': <b class="num">' + b + '</b>';
    }
    function label(i) {
      var v = S.board[i];
      return T.cell + ' ' + (i + 1) + ': ' + (v ? (v === 'X' ? (S.mode === 'cpu' ? T.you : T.p1) : (S.mode === 'cpu' ? T.boss : T.p2)) : T.empty);
    }
    function paint(i, anim) {
      var c = cells[i], v = S.board[i];
      c.innerHTML = v ? (v === 'X' ? X_SVG : O_SVG) : '';
      c.classList.toggle('filled', !!v); c.disabled = !!v || S.over; c.setAttribute('aria-label', label(i));
      if (anim && v) { c.classList.remove('drop'); void c.offsetWidth; c.classList.add('drop'); }
    }
    function newRound(first) {
      S.board = ['', '', '', '', '', '', '', '', '']; S.over = false; S.busy = false;
      if (!first) S.starter = S.starter === 'X' ? 'O' : 'X';
      S.turn = S.starter;
      res.hidden = true; line.className = 'xo-line'; board.classList.remove('done');
      cells.forEach(function (c, i) { c.classList.remove('win'); paint(i); });
      renderScore();
      if (S.mode === 'cpu') {
        if (S.turn === 'O') { say(K.pick(LINES_TXT.thinking), 'exp-think'); cpuMove(); }
        else say(first ? K.pick(LINES_TXT.hello) : K.pick(LINES_TXT.yourTurn), 'gamer');
      } else say(LINES_TXT.refTurn(S.turn), 'gamer');
      if (!first) { var f = cells.filter(function (c) { return !c.disabled; })[0]; if (f) f.focus({ preventScroll: true }); }
    }
    function winner(b) {
      for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { p: b[l[0]], line: i }; }
      return b.indexOf('') < 0 ? { p: 'D' } : null;
    }
    function place(i, p) {
      S.board[i] = p; paint(i, true); K.play('place');
      var w = winner(S.board);
      if (w) return finish(w);
      S.turn = p === 'X' ? 'O' : 'X'; renderScore();
      if (S.mode === '2p') say(LINES_TXT.refTurn(S.turn), 'gamer');
    }
    function humanMove(i) {
      if (S.over || S.busy || S.board[i]) return;
      if (S.mode === 'cpu' && S.turn !== 'X') return;
      place(i, S.turn);
      if (!S.over && S.mode === 'cpu') { say(K.pick(LINES_TXT.thinking), 'exp-think'); cpuMove(); }
    }
    function cpuMove() {
      S.busy = true; board.classList.add('wait');
      setTimeout(function () {
        board.classList.remove('wait'); S.busy = false; if (S.over) return;
        var empty = S.board.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
        var mv = Math.random() < 0.22 ? K.pick(empty) : bestMove(S.board.slice());   // the boss is strong, not perfect
        place(mv, 'O');
        if (!S.over) say(K.pick(LINES_TXT.yourTurn), 'gamer');
      }, K.RM ? 250 : 520 + Math.random() * 380);
    }
    function minimax(b, p, depth) {
      var w = winner(b);
      if (w) return w.p === 'O' ? 10 - depth : w.p === 'X' ? depth - 10 : 0;
      var best = p === 'O' ? -99 : 99;
      for (var i = 0; i < 9; i++) if (!b[i]) {
        b[i] = p; var v = minimax(b, p === 'O' ? 'X' : 'O', depth + 1); b[i] = '';
        best = p === 'O' ? Math.max(best, v) : Math.min(best, v);
      }
      return best;
    }
    function bestMove(b) {
      var top = -99, moves = [];
      for (var i = 0; i < 9; i++) if (!b[i]) { b[i] = 'O'; var v = minimax(b, 'X', 1); b[i] = ''; if (v > top) { top = v; moves = [i]; } else if (v === top) moves.push(i); }
      return K.pick(moves);
    }
    function finish(w) {
      S.over = true; board.classList.add('done');
      cells.forEach(function (c, i) { c.disabled = true; c.setAttribute('aria-label', label(i)); });
      if (w.p === 'D') { S.score.D++; say(K.pick(LINES_TXT.draw), 'exp-think'); resT.textContent = tr('تعادل!', "It's a draw!"); K.play('lose'); }
      else {
        LINES[w.line].forEach(function (i) { cells[i].classList.add('win'); });
        line.className = 'xo-line on l' + w.line + ' ' + (w.p === 'X' ? 'lx' : 'lo');
        S.score[w.p]++;
        if (S.mode === 'cpu') {
          if (w.p === 'X') { S.streak++; K.best('xo', S.streak); say(K.pick(LINES_TXT.youWin), 'exp-stars'); resT.textContent = tr('فزت على سناكد!', 'You beat SNAKD!'); K.play('win'); }
          else { S.streak = 0; say(K.pick(LINES_TXT.bossWin), 'exp-cool'); resT.textContent = tr('سناكد فاز هالمرة', 'SNAKD takes this one'); K.play('lose'); }
        } else { say(LINES_TXT.refWin(w.p), 'exp-laugh'); resT.textContent = (w.p === 'X' ? T.p1 : T.p2) + tr(' فاز!', ' wins!'); K.play('win'); }
      }
      renderScore();
      setTimeout(function () { res.hidden = false; again.focus({ preventScroll: true }); }, K.RM ? 100 : 650);
    }
    syncModes(); newRound(true);
  });
})();
