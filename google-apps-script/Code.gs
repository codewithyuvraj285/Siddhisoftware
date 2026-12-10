/* Siddhi Softwares: website leads -> Google Sheet (one tab per section).
   Paste into: Google Sheet > Extensions > Apps Script. Run setup() once, then
   Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone). */
var HEAD = ['Lead ID','Received (IST)','Updated (IST)','Name','Phone','Email','Service','Budget','Meeting start (IST)','Meeting end (IST)','Customer time zone','Message','Status'];
var TABS = ['Contact Enquiries','Quotations','Job Applications','Chatbot Leads','Demo Bookings'];

function setup() { TABS.forEach(sheet_); }

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#25083f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

/* user text must never run as a formula (this also keeps +91 numbers as typed) */
function clean_(v, n) {
  var s = String(v == null ? '' : v).trim().slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function ist_(d) { return d ? Utilities.formatDate(new Date(d), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm') : ''; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() { return out_({ ok: true, info: 'Siddhi lead sheet is live' }); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = JSON.parse(e.postData.contents);
    var tab = TABS.indexOf(p.section) >= 0 ? p.section : null;
    if (!tab || !/^[A-Za-z0-9-]{6,60}$/.test(p.id || '') || !(p.name || p.phone || p.email)) return out_({ ok: false, code: 400 });

    var sh = sheet_(tab), last = sh.getLastRow();
    var rows = last > 1 ? sh.getRange(2, 1, last - 1, HEAD.length).getValues() : [];
    var at = -1;
    for (var i = 0; i < rows.length; i++) if (rows[i][0] === p.id) { at = i; break; }

    var start = ist_(p.meeting_start), end = ist_(p.meeting_end);
    if (tab === 'Demo Bookings' && at < 0) {
      var shown = sh.getLastRow() > 1 ? sh.getRange(2, 9, last - 1, 1).getDisplayValues() : [];
      for (var j = 0; j < shown.length; j++)
        if (shown[j][0] === start && rows[j][12] !== 'Cancelled') return out_({ ok: false, code: 409 });
    }

    var now = ist_(new Date());
    var row = [p.id, at < 0 ? now : rows[at][1], now, clean_(p.name, 80), clean_(p.phone, 20), clean_(p.email, 120),
      clean_(p.service, 140), clean_(p.budget, 60), start, end, clean_(p.customer_timezone, 60), clean_(p.message, 2000),
      at < 0 ? 'New' : rows[at][12]];
    var target = at < 0 ? last + 1 : at + 2;
    var range = sh.getRange(target, 1, 1, HEAD.length);
    range.setNumberFormat('@'); /* plain text: dates and phone numbers stay exactly as written */
    range.setValues([row]);
    return out_({ ok: true });
  } catch (err) {
    console.error(err);
    return out_({ ok: false, code: 500 });
  } finally {
    lock.releaseLock();
  }
}
