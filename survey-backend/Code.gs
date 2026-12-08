/**
 * SNAKD survey + popcorn voucher receiver (Google Apps Script project "SNAKD Survey",
 * owned by bader@getsnacked.app; writes to the spreadsheet in SPREADSHEET_ID).
 *
 * 1. Survey: the website POSTs one JSON object per completed survey. Every field is
 *    validated here, spam and duplicates are blocked, and one anonymous row goes to
 *    "Survey Responses".
 * 2. Voucher: if the visitor also gives a name + Saudi mobile number (and consent),
 *    one free-popcorn voucher is issued into the separate "Vouchers" tab. Vouchers
 *    hold no survey answers and no submission ID, so answers stay anonymous.
 *    One voucher per phone number every VOUCHER_EVERY_DAYS; valid VOUCHER_VALID_DAYS.
 * 3. Games: each finished level is logged anonymously ({action:'lv'}) with a random device ID;
 *    finishing all 30 levels of SNAKD RUN or Catch the Popcorn lets the player claim one free
 *    popcorn ({action:'claim'}) once per mobile number, ever. The server checks level order,
 *    realistic play time between levels and a daily limit of new levels.
 * 4. Staff: the /staff/ page POSTs {action:'check'|'redeem', pin, code}. The PIN lives
 *    in Script Properties (STAFF_PIN), never in this file (the repository is public).
 *
 * The spreadsheet itself stays private: the public can only call this script.
 * Setup: Run "setup" once, set STAFF_PIN (Project Settings → Script properties),
 * Deploy → Manage deployments → Edit → New version.
 */

var SPREADSHEET_ID = '1VQ35GYXMLsyub5sPLevqwRDG9byhuer_faRSRq4q3JY';
var SHEET = 'Survey Responses';
var VSHEET = 'Vouchers';
var TZ = 'Asia/Riyadh';

var CHANNELS = ['Social media', 'Delivery apps', 'Friends or family', 'Saw the store', 'Advertisement', 'Other'];
var RATINGS = ['Excellent', 'Very good', 'Good', 'Fair', 'Needs improvement', "Haven't tried"];
var IMPROVE = ['New meals', 'New sauces & flavours', 'Sharing meals', 'Offers & bundles', 'Store experience & service', 'Other'];

var MAX_PER_MINUTE = 40;        // all visitors together; protects the sheet from floods
var MIN_SECONDS = 4;            // faster than this is a bot
var MAX_COMMENT = 500;

var VOUCHER_EVERY_DAYS = 30;    // one voucher per phone number per 30 days
var VOUCHER_VALID_DAYS = 7;     // valid until the end of the 7th day after issue (Riyadh time)
var VOUCHER_KEEP_DAYS = 180;    // voucher rows (name + phone) are deleted after this
var PIN_TRIES = 10;             // wrong staff PINs allowed per 15 minutes (all devices together)
var GSHEET = 'Game Progress';
var LEVELS = { run: 30, catch: 30, shop: 14 };   // levels needed for the prize (shop: 14 level-ups = shop level 15)
var DAILY_NEW = { run: 6, catch: 6, shop: 3 };   // new levels a device can count per game per day
var MIN_MS = { run: 9000, catch: 20000, shop: 60000 };   // shortest realistic level, per game
var PRIZE_SRC = { run: 'games', catch: 'games', shop: 'shop' };   // RUN/Catch share one prize; the shop has its own
var ISHEET = 'Flavour Ideas';
var I_HEAD = ['Date', 'Time', 'Idea', 'Description', 'Name (optional)', 'Shop level', 'Language', 'Status'];
var IDEAS_PER_MINUTE = 20;
var G_HEAD = ['Key', 'Game', 'Levels done', 'Day', 'Done that day', 'Last completion', 'Level times (s)', 'First level at', 'Prize code'];

// Vouchers columns
var V_HEAD = ['Voucher code', 'Issued date', 'Issued time', 'Valid until', 'Name', 'Phone', 'Status',
              'Redeemed date', 'Redeemed time', 'Language', 'Source'];
var C_CODE = 1, C_IDATE = 2, C_ITIME = 3, C_UNTIL = 4, C_NAME = 5, C_PHONE = 6, C_STATUS = 7, C_RDATE = 8, C_RTIME = 9, C_SRC = 11;
var V_FMT = ['@', 'yyyy-mm-dd', '@', 'yyyy-mm-dd', '@', '@', '@', 'yyyy-mm-dd', '@', '@', '@'];

function setup() {
  var ss = book_();
  ss.setSpreadsheetTimeZone(TZ);
  var sh = ss.getSheetByName(SHEET);
  sh.getRange('B2:B').setNumberFormat('yyyy-mm-dd');
  sh.getRange('C2:C').setNumberFormat('@');
  sh.setFrozenRows(1);

  var v = ss.getSheetByName(VSHEET) || ss.insertSheet(VSHEET);
  v.getRange(1, 1, 1, V_HEAD.length).setValues([V_HEAD])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#B80106').setWrap(true);
  v.setFrozenRows(1);
  v.getRange('A2:A').setNumberFormat('@');
  v.getRange('B2:B').setNumberFormat('yyyy-mm-dd');
  v.getRange('C2:C').setNumberFormat('@');
  v.getRange('D2:D').setNumberFormat('yyyy-mm-dd');
  v.getRange('E2:F').setNumberFormat('@');
  v.getRange('H2:H').setNumberFormat('yyyy-mm-dd');
  v.getRange('I2:I').setNumberFormat('@');
  v.getRange('K2:K').setNumberFormat('@');
  v.setColumnWidths(1, V_HEAD.length, 120);

  var ib = ss.getSheetByName(ISHEET) || ss.insertSheet(ISHEET);
  ib.getRange(1, 1, 1, I_HEAD.length).setValues([I_HEAD])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#B80106').setWrap(true);
  ib.setFrozenRows(1);
  ib.getRange('A2:A').setNumberFormat('yyyy-mm-dd');
  ib.getRange('B2:H').setNumberFormat('@');
  ib.setColumnWidth(3, 200); ib.setColumnWidth(4, 320);

  var gp = ss.getSheetByName(GSHEET) || ss.insertSheet(GSHEET);
  gp.getRange(1, 1, 1, G_HEAD.length).setValues([G_HEAD])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#B80106').setWrap(true);
  gp.setFrozenRows(1);
  gp.getRange('A2:B').setNumberFormat('@'); gp.getRange('D2:D').setNumberFormat('@'); gp.getRange('G2:G').setNumberFormat('@'); gp.getRange('I2:I').setNumberFormat('@');
  gp.setColumnWidths(1, G_HEAD.length, 120);

  // Two voucher lines on the dashboard (rows 17-18 are free under the headline block).
  var d = ss.getSheetByName('Survey Dashboard');
  if (d && !d.getRange('A17').getValue() && !d.getRange('A18').getValue()) {
    d.getRange('A17:B18').setValues([
      ['Popcorn vouchers issued', "=COUNTA('Vouchers'!$A$2:$A$19999)"],
      ['Popcorn vouchers redeemed', "=COUNTIF('Vouchers'!$G$2:$G$19999,\"Redeemed\")"]
    ]);
    d.getRange('B17:B18').setNumberFormat('0');
  }
  Logger.log('Setup done. Set STAFF_PIN in Project Settings → Script properties, then deploy a new version.');
}

function book_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function doGet() {
  return json_({ ok: true, service: 'snakd-survey' });
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '');
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (data && (data.action === 'check' || data.action === 'redeem')) return staff_(data);
  if (data && data.action === 'lv') return level_(data);
  if (data && data.action === 'claim') return claim_(data);
  if (data && data.action === 'idea') return idea_(data);
  return survey_(data);
}

/* ---------------- survey (+ optional voucher) ---------------- */

function survey_(data) {
  // Spam checks: honeypot must be empty, form must not be filled impossibly fast.
  if (data.hp) return json_({ ok: true, id: String(data.id || '') }); // look successful to bots, store nothing
  var secs = Number(data.elapsed) / 1000;
  if (!(secs >= MIN_SECONDS && secs < 7200)) return json_({ ok: false, error: 'timing' });

  var v = validate_(data);
  if (v.error) return json_({ ok: false, error: v.error });
  var w = null;
  if (data.voucher) {
    w = validateVoucher_(data.voucher);
    if (w.error) return json_({ ok: false, error: w.error });
  }

  var cache = CacheService.getScriptCache();
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    return json_({ ok: false, error: 'busy' });
  }
  try {
    var ss = book_();
    var res = { ok: true, id: v.id };
    var dup = !!cache.get('id:' + v.id);
    var sh = ss.getSheetByName(SHEET);
    if (!dup) dup = !!sh.getRange('A:A').createTextFinder(v.id).matchEntireCell(true).findNext();

    if (dup) {
      res.duplicate = true;
    } else {
      // Flood protection across all visitors.
      var minuteKey = 'rate:' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHHmm');
      var count = Number(cache.get(minuteKey) || 0);
      if (count >= MAX_PER_MINUTE) return json_({ ok: false, error: 'rate' });
      cache.put(minuteKey, String(count + 1), 120);

      var now = new Date();
      var day = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
      sh.appendRow([
        v.id,
        new Date(day + 'T00:00:00+03:00'),
        Utilities.formatDate(now, TZ, 'HH:mm'),
        v.lang, v.q1, v.q2, v.q3, v.q4, v.q5, v.q6, v.comment, v.source, v.qr
      ]);
    }
    cache.put('id:' + v.id, '1', 21600);

    if (w) {
      // A retry of the same submission gets the same answer back.
      var prev = cache.get('v:' + v.id);
      res.voucher = prev ? JSON.parse(prev) : voucherFor_(ss, w, v.lang);
      if (res.voucher) cache.put('v:' + v.id, JSON.stringify(res.voucher), 21600);
    }
    cleanup_(ss, cache);
    return json_(res);
  } finally {
    lock.releaseLock();
  }
}

function validate_(d) {
  var id = String(d.id || '');
  if (!/^[A-Za-z0-9-]{16,40}$/.test(id)) return { error: 'id' };
  var lang = d.lang === 'en' ? 'en' : (d.lang === 'ar' ? 'ar' : null);
  if (!lang) return { error: 'lang' };
  if (CHANNELS.indexOf(d.q1) < 0) return { error: 'q1' };
  if (RATINGS.indexOf(d.q2) < 0) return { error: 'q2' };
  if (RATINGS.indexOf(d.q3) < 0) return { error: 'q3' };
  if (RATINGS.indexOf(d.q4) < 0) return { error: 'q4' };
  if (IMPROVE.indexOf(d.q5) < 0) return { error: 'q5' };
  var q6;
  if (d.q6 === 'N/A') q6 = 'N/A';
  else if (typeof d.q6 === 'number' && d.q6 % 1 === 0 && d.q6 >= 0 && d.q6 <= 10) q6 = d.q6;
  else return { error: 'q6' };
  return {
    id: id, lang: lang, q1: d.q1, q2: d.q2, q3: d.q3, q4: d.q4, q5: d.q5, q6: q6,
    comment: clean_(d.comment, MAX_COMMENT),
    source: tag_(d.source),
    qr: tag_(d.qr)
  };
}

function validateVoucher_(x) {
  if (!x || x.consent !== true) return { error: 'consent' };
  var name = String(x.name || '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  // Letters (Arabic or Latin), spaces, dot, apostrophe, hyphen; 2-40 characters.
  if (name.length < 2 || name.length > 40 || !/^[A-Za-zÀ-ɏ؀-ۿݐ-ݿ .'\-]+$/.test(name)) return { error: 'name' };
  var phone = normPhone_(x.phone);
  if (!phone) return { error: 'phone' };
  return { name: name, phone: phone };
}

// Saudi mobile numbers only: 05XXXXXXXX, 5XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX → 05XXXXXXXX
function normPhone_(s) {
  s = String(s || '').replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
    .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
    .replace(/[\s\-().]/g, '');
  var m = /^(?:\+966|00966|966|0)?(5\d{8})$/.exec(s);
  return m ? '0' + m[1] : null;
}

// Find this phone's latest voucher; issue a new one if none in the last VOUCHER_EVERY_DAYS.
function voucherFor_(ss, w, lang) {
  var v = ss.getSheetByName(VSHEET);
  var now = new Date();
  var today = dayStart_(now);
  var last = null, lastRow = 0;
  var hits = v.getRange('F:F').createTextFinder(w.phone).matchEntireCell(true).findAll();
  hits.forEach(function (r) {
    if (r.getRow() < 2) return;
    var row = v.getRange(r.getRow(), 1, 1, V_HEAD.length).getValues()[0];
    if (row[C_SRC - 1] === 'games' || row[C_SRC - 1] === 'shop') return;   // game prizes have their own rule
    var issued = row[C_IDATE - 1] instanceof Date ? row[C_IDATE - 1] : null;
    if (issued && (!last || issued >= last[C_IDATE - 1])) { last = row; lastRow = r.getRow(); }
  });
  if (last) {
    var nextDay = new Date(last[C_IDATE - 1].getTime() + VOUCHER_EVERY_DAYS * 864e5);
    if (today < nextDay) {
      var until = last[C_UNTIL - 1];
      var active = last[C_STATUS - 1] === 'Active' && until instanceof Date && today <= until;
      // Same person, voucher still usable → show the same code again (lost screen, retry).
      if (active && normName_(last[C_NAME - 1]) === normName_(w.name)) {
        return { status: 'existing', code: String(last[C_CODE - 1]), name: String(last[C_NAME - 1]), until: ymd_(until) };
      }
      return { status: 'recent', next: ymd_(nextDay) };
    }
  }
  return issue_(v, w, lang, 'survey');
}

function issue_(v, w, lang, source) {
  var now = new Date(), today = dayStart_(now);
  var code = newCode_(v);
  var untilDay = new Date(today.getTime() + VOUCHER_VALID_DAYS * 864e5);
  var rowNo = v.getLastRow() + 1;
  var rng = v.getRange(rowNo, 1, 1, V_HEAD.length);
  rng.setNumberFormats([V_FMT]);
  rng.setValues([[code, today, Utilities.formatDate(now, TZ, 'HH:mm'), untilDay, clean_(w.name, 40), w.phone,
                  'Active', '', '', lang, source]]);
  return { status: 'issued', code: code, name: w.name, until: ymd_(untilDay) };
}

function newCode_(v) {
  var A = 'ACDEFGHJKLMNPQRTUVWXY34679';   // no look-alikes (0/O, 1/I, 5/S, 8/B, 2/Z)
  for (var tries = 0; tries < 20; tries++) {
    var c = 'SNK-';
    for (var i = 0; i < 5; i++) c += A.charAt(Math.floor(Math.random() * A.length));
    if (!v.getRange('A:A').createTextFinder(c).matchEntireCell(true).findNext()) return c;
  }
  throw new Error('code');
}

/* ---------------- staff check / redeem ---------------- */

function staff_(data) {
  var cache = CacheService.getScriptCache();
  var bad = Number(cache.get('pinbad') || 0);
  if (bad >= PIN_TRIES) return json_({ ok: false, error: 'locked' });
  var pin = PropertiesService.getScriptProperties().getProperty('STAFF_PIN');
  if (!pin) return json_({ ok: false, error: 'no_pin' });
  if (String(data.pin || '') !== String(pin)) {
    cache.put('pinbad', String(bad + 1), 900);
    return json_({ ok: false, error: 'pin' });
  }
  var code = String(data.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.indexOf('SNK') === 0) code = code.slice(3);
  if (!/^[A-Z0-9]{5}$/.test(code)) return json_({ ok: true, found: false });
  code = 'SNK-' + code;

  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (err) { return json_({ ok: false, error: 'busy' }); }
  try {
    var v = book_().getSheetByName(VSHEET);
    var hit = v.getRange('A:A').createTextFinder(code).matchEntireCell(true).findNext();
    if (!hit || hit.getRow() < 2) return json_({ ok: true, found: false });
    var r = hit.getRow();
    var row = v.getRange(r, 1, 1, V_HEAD.length).getValues()[0];
    var today = dayStart_(new Date());
    var until = row[C_UNTIL - 1];
    var info = {
      ok: true, found: true, code: code,
      name: String(row[C_NAME - 1]),
      phone: maskPhone_(String(row[C_PHONE - 1])),
      issued: row[C_IDATE - 1] instanceof Date ? ymd_(row[C_IDATE - 1]) : '',
      until: until instanceof Date ? ymd_(until) : '',
      source: row[C_SRC - 1] === 'games' || row[C_SRC - 1] === 'shop' ? row[C_SRC - 1] : 'survey'
    };
    if (row[C_STATUS - 1] === 'Redeemed') {
      info.state = 'used';
      info.used = (row[C_RDATE - 1] instanceof Date ? ymd_(row[C_RDATE - 1]) : '') + ' ' + String(row[C_RTIME - 1] || '');
      return json_(info);
    }
    if (!(until instanceof Date) || today > until) { info.state = 'expired'; return json_(info); }
    info.state = 'valid';
    if (data.action === 'redeem') {
      var now = new Date();
      v.getRange(r, C_STATUS, 1, 3).setValues([['Redeemed', dayStart_(now), Utilities.formatDate(now, TZ, 'HH:mm')]]);
      info.state = 'redeemed';
    }
    return json_(info);
  } finally {
    lock.releaseLock();
  }
}

/* ---------------- games: level log + prize ---------------- */

function gameArgs_(d) {
  var dev = String(d.dev || ''), game = d.game === 'run' || d.game === 'catch' || d.game === 'shop' ? d.game : null;
  if (!/^[A-Za-z0-9-]{12,40}$/.test(dev) || !game) return null;
  return { dev: dev, game: game, key: dev + ':' + game };
}
function gameRow_(gp, key) {
  var hit = gp.getRange('A:A').createTextFinder(key).matchEntireCell(true).findNext();
  if (!hit || hit.getRow() < 2) return null;
  return { r: hit.getRow(), v: gp.getRange(hit.getRow(), 1, 1, G_HEAD.length).getValues()[0] };
}

function level_(d) {
  var a = gameArgs_(d); if (!a) return json_({ ok: false, error: 'bad' });
  var level = Number(d.level), ms = Number(d.ms);
  if (!(level % 1 === 0 && level >= 1 && level <= LEVELS[a.game])) return json_({ ok: false, error: 'level' });
  if (!(ms >= MIN_MS[a.game] && ms < 3600000)) return json_({ ok: false, error: 'time' });
  var cache = CacheService.getScriptCache();
  var mk = 'lvrate:' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHHmm'), c = Number(cache.get(mk) || 0);
  if (c >= 150) return json_({ ok: false, error: 'rate' });
  cache.put(mk, String(c + 1), 120);
  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (e) { return json_({ ok: false, error: 'busy' }); }
  try {
    var gp = book_().getSheetByName(GSHEET), row = gameRow_(gp, a.key), now = Date.now();
    var today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
    var done = row ? Number(row.v[2]) || 0 : 0;
    if (level <= done) return json_({ ok: true, done: done });
    if (level !== done + 1) return json_({ ok: false, error: 'order', done: done });
    var dayCount = row && row.v[3] === today ? Number(row.v[4]) || 0 : 0;
    if (dayCount >= DAILY_NEW[a.game]) return json_({ ok: false, error: 'daily', done: done });
    if (row && now - Number(row.v[5]) < MIN_MS[a.game] * 0.8) return json_({ ok: false, error: 'pace', done: done });
    var times = (row ? String(row.v[6] || '') : '');
    times = (times ? times + ',' : '') + Math.round(ms / 1000);
    var vals = [a.key, a.game, level, today, dayCount + 1, now, times, row ? row.v[7] : Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'), row ? row.v[8] : ''];
    var r = row ? row.r : gp.getLastRow() + 1;
    var rng = gp.getRange(r, 1, 1, G_HEAD.length);
    rng.setNumberFormats([['@', '@', '0', '@', '0', '0', '@', '@', '@']]); rng.setValues([vals]);
    return json_({ ok: true, done: level, today: dayCount + 1 });
  } finally { lock.releaseLock(); }
}

function claim_(d) {
  var a = gameArgs_(d); if (!a) return json_({ ok: false, error: 'bad' });
  var w = validateVoucher_(d); if (w.error) return json_({ ok: false, error: w.error });
  var lang = d.lang === 'en' ? 'en' : 'ar';
  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (e) { return json_({ ok: false, error: 'busy' }); }
  try {
    var ss = book_(), gp = ss.getSheetByName(GSHEET), v = ss.getSheetByName(VSHEET);
    var row = gameRow_(gp, a.key);
    if (!row || Number(row.v[2]) < LEVELS[a.game]) return json_({ ok: false, error: 'levels', done: row ? Number(row.v[2]) : 0 });
    // already claimed on this device → same code again
    if (row.v[8]) {
      var h = v.getRange('A:A').createTextFinder(String(row.v[8])).matchEntireCell(true).findNext();
      if (h) { var vr = v.getRange(h.getRow(), 1, 1, V_HEAD.length).getValues()[0]; return json_({ ok: true, voucher: voucherInfo_(vr, 'existing') }); }
    }
    // once per mobile number, ever (per prize: RUN/Catch share one, the shop has its own)
    var src = PRIZE_SRC[a.game];
    var hits = v.getRange('F:F').createTextFinder(w.phone).matchEntireCell(true).findAll();
    for (var i = 0; i < hits.length; i++) {
      if (hits[i].getRow() < 2) continue;
      var x = v.getRange(hits[i].getRow(), 1, 1, V_HEAD.length).getValues()[0];
      if (x[C_SRC - 1] !== src) continue;
      if (normName_(x[C_NAME - 1]) === normName_(w.name)) return json_({ ok: true, voucher: voucherInfo_(x, 'existing') });
      return json_({ ok: true, voucher: { status: 'already' } });
    }
    var out = issue_(v, w, lang, src);
    gp.getRange(row.r, 9).setNumberFormat('@').setValue(out.code);
    return json_({ ok: true, voucher: out });
  } finally { lock.releaseLock(); }
}

/* ---------------- My SNAKD Shop: "suggest a new item" ---------------- */

function idea_(d) {
  if (d.hp) return json_({ ok: true });
  var title = clean_(d.title, 40), desc = clean_(d.desc, 300), name = clean_(d.name, 40);
  if (title.replace(/^'/, '').length < 2) return json_({ ok: false, error: 'title' });
  var lvl = Math.max(1, Math.min(30, Math.floor(Number(d.lvl) || 1)));
  var cache = CacheService.getScriptCache();
  var mk = 'idea:' + Utilities.formatDate(new Date(), TZ, 'yyyyMMddHHmm'), c = Number(cache.get(mk) || 0);
  if (c >= IDEAS_PER_MINUTE) return json_({ ok: false, error: 'rate' });
  cache.put(mk, String(c + 1), 120);
  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (e) { return json_({ ok: false, error: 'busy' }); }
  try {
    var sh = book_().getSheetByName(ISHEET);
    if (!sh) return json_({ ok: false, error: 'setup' });
    var now = new Date(), r = sh.getLastRow() + 1;
    var rng = sh.getRange(r, 1, 1, I_HEAD.length);
    rng.setNumberFormats([['yyyy-mm-dd', '@', '@', '@', '@', '0', '@', '@']]);
    rng.setValues([[dayStart_(now), Utilities.formatDate(now, TZ, 'HH:mm'), title, desc, name, lvl, d.lang === 'en' ? 'en' : 'ar', 'New']]);
    return json_({ ok: true });
  } finally { lock.releaseLock(); }
}

function voucherInfo_(x, status) {
  var until = x[C_UNTIL - 1], today = dayStart_(new Date());
  var state = x[C_STATUS - 1] === 'Redeemed' ? 'used' : (until instanceof Date && today <= until ? 'active' : 'expired');
  return { status: status, code: String(x[C_CODE - 1]), name: String(x[C_NAME - 1]), until: until instanceof Date ? ymd_(until) : '', state: state };
}

/* ---------------- housekeeping ---------------- */

// Once a day: delete voucher rows (name + phone) older than VOUCHER_KEEP_DAYS.
function cleanup_(ss, cache) {
  if (cache.get('cleaned')) return;
  cache.put('cleaned', '1', 21600);
  var v = ss.getSheetByName(VSHEET);
  var n = v.getLastRow();
  if (n < 2) return;
  var cutoff = new Date(dayStart_(new Date()).getTime() - VOUCHER_KEEP_DAYS * 864e5);
  var dates = v.getRange(2, C_IDATE, n - 1, 1).getValues();
  for (var i = dates.length - 1; i >= 0; i--) {
    if (dates[i][0] instanceof Date && dates[i][0] < cutoff) v.deleteRow(i + 2);
  }
}

/* ---------------- helpers ---------------- */

function dayStart_(d) {
  return new Date(Utilities.formatDate(d, TZ, 'yyyy-MM-dd') + 'T00:00:00+03:00');
}
function ymd_(d) {
  return Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
}
function normName_(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function maskPhone_(p) {
  return p.length === 10 ? p.slice(0, 3) + '•••' + p.slice(-4) : '';
}

// Free text: strip control characters, cap length, and stop spreadsheet formula injection.
function clean_(s, max) {
  s = String(s || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// Source/campaign tags: short, plain characters only.
function tag_(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 60);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
