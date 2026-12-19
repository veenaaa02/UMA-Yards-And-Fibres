/**
 * Google Apps Script — UMA Yarns & Fibres B2B Enquiry Webhook
 * Target Sheet: https://docs.google.com/spreadsheets/d/1QlBroFCuyYIbueyrNr2IHIVq8D1OA2Q2x7PnFBRQSzE/edit
 *
 * Setup:
 * 1. Open the Google Sheet above -> Extensions -> Apps Script.
 * 2. Replace any code in Code.gs with this script and Save.
 * 3. Click Deploy -> New deployment -> Type: Web app.
 * 4. Execute as: Me | Who has access: Anyone.
 * 5. Copy the Web App URL into VITE_GOOGLE_SHEET_WEBHOOK_URL (in .env.local & Vercel Env Vars).
 */

const SPREADSHEET_ID = '1QlBroFCuyYIbueyrNr2IHIVq8D1OA2Q2x7PnFBRQSzE';

const HEADERS = [
  'Enquiry Ref',
  'Submitted At (ISO)',
  'Contact Name',
  'Company / Mill',
  'Business Email',
  'Phone / WhatsApp',
  'Product Division',
  'Estimated Quantity',
  'Destination',
  'Technical Specifications',
];

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'UMA Yarns & Fibres Enquiry Webhook' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheets()[0];

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.refId || '',
      data.submittedAt || new Date().toISOString(),
      data.contactName || '',
      data.company || '',
      data.email || '',
      data.phone || '',
      data.category || '',
      data.volume || '',
      data.destination || '',
      data.requirements || '',
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, refId: data.refId || '' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
