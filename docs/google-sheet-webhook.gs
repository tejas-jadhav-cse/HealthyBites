/**
 * Franchise leads → Google Sheet.
 *
 * 1. Open the sheet → Extensions → Apps Script, and paste this file.
 * 2. Project Settings → Script properties → add LEADS_SECRET with a long random value.
 * 3. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 4. Put the web app URL in LEADS_SHEET_WEBHOOK and the same secret in LEADS_SHEET_SECRET.
 */
function doPost(event) {
  var answer = function (body) {
    return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
  };
  var secret = PropertiesService.getScriptProperties().getProperty('LEADS_SECRET');
  var lead = JSON.parse(event.postData.contents);
  if (!secret || lead.secret !== secret) return answer({ ok: false });

  // A leading = + - @ would run as a formula, so make every cell plain text.
  var plain = function (value) {
    var text = String(value || '');
    return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
  };

  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Received', 'Name', 'Phone', 'Email', 'City', 'Has a space']);
    sheet.appendRow([new Date(), plain(lead.name), plain(lead.phone), plain(lead.email), plain(lead.city), plain(lead.space)]);
  } finally {
    lock.releaseLock();
  }
  return answer({ ok: true });
}
