/**
 * SNAKD survey receiver (Google Apps Script project "SNAKD Survey" owned by
 * bader@getsnacked.app; writes to the spreadsheet in SPREADSHEET_ID).
 *
 * The website POSTs one JSON object per completed survey. This script validates
 * every field on the server, blocks spam and duplicates, and appends one row to
 * "Survey Responses". The spreadsheet itself stays private: the public can only
 * call this script, never open or edit the sheet.
 *
 * Setup (once): script.google.com → New project → paste this file → Run "setup" →
 * Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone →
 * copy the Web app URL into the website (settings.survey_endpoint).
 */

// The spreadsheet this script writes to (bader@getsnacked.app → "SNAKD — Customer Experience & Feedback").
var SPREADSHEET_ID = '1VQ35GYXMLsyub5sPLevqwRDG9byhuer_faRSRq4q3JY';
var SHEET = 'Survey Responses';
var TZ = 'Asia/Riyadh';

var CHANNELS = ['Social media', 'Delivery apps', 'Friends or family', 'Saw the store', 'Advertisement', 'Other'];
var RATINGS = ['Excellent', 'Very good', 'Good', 'Fair', 'Needs improvement', "Haven't tried"];
var IMPROVE = ['New meals', 'New sauces & flavours', 'Sharing meals', 'Offers & bundles', 'Store experience & service', 'Other'];

var MAX_PER_MINUTE = 40;        // all visitors together; protects the sheet from floods
var MIN_SECONDS = 4;            // faster than this is a bot
var MAX_COMMENT = 500;

function setup() {
  var ss = book_();
  ss.setSpreadsheetTimeZone(TZ);
  var sh = ss.getSheetByName(SHEET);
  sh.getRange('B2:B').setNumberFormat('yyyy-mm-dd');
  sh.getRange('C2:C').setNumberFormat('@');
  sh.setFrozenRows(1);
  Logger.log('Setup done. Now deploy as a Web app.');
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

  // Spam checks: honeypot must be empty, form must not be filled impossibly fast.
  if (data.hp) return json_({ ok: true, id: String(data.id || '') }); // look successful to bots, store nothing
  var secs = Number(data.elapsed) / 1000;
  if (!(secs >= MIN_SECONDS && secs < 7200)) return json_({ ok: false, error: 'timing' });

  var v = validate_(data);
  if (v.error) return json_({ ok: false, error: v.error });

  var cache = CacheService.getScriptCache();
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    return json_({ ok: false, error: 'busy' });
  }
  try {
    // Duplicate submission: same ID already stored → succeed without a second row.
    if (cache.get('id:' + v.id)) return json_({ ok: true, id: v.id, duplicate: true });
    var sh = book_().getSheetByName(SHEET);
    var found = sh.getRange('A:A').createTextFinder(v.id).matchEntireCell(true).findNext();
    if (found) {
      cache.put('id:' + v.id, '1', 21600);
      return json_({ ok: true, id: v.id, duplicate: true });
    }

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
    cache.put('id:' + v.id, '1', 21600);
    return json_({ ok: true, id: v.id });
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
