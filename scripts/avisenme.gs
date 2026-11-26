// Haciendas Urucú · "Avísenme" sign-ups.
// Paste this into the private sheet "Haciendas Urucú · Avísenme (privado)": Extensions → Apps Script.
// Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
// Copy the Web app URL into Vercel as the environment variable ALERTS_WEBHOOK_URL.
// The website sends one sign-up per request; this adds it as a row at the bottom of the first tab.

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  // Text only: a value starting with = + - @ would otherwise be read as a formula.
  var clean = function (v, n) { return String(v || '').slice(0, n).replace(/^[=+\-@]/, "'$&"); };
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
    new Date(), clean(d.name, 80), clean(d.phone, 30), clean(d.breeds, 80), clean(d.interest, 60), clean(d.lang, 5), clean(d.page, 200),
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
