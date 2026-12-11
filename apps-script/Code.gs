/**
 * Recibe los datos del formulario y los agrega como una fila nueva en la hoja.
 * Se pega en: Google Sheets > Extensiones > Apps Script
 */
const SHEET_NAME = 'Leads';        // pestaña donde se guardan los registros (se crea sola)
const TIMEZONE   = 'America/Bogota';

const HEADERS = ['Fecha', 'Nombre', 'Teléfono', 'Chatea PRO', 'Confío Pagos',
                 'Página', 'utm_source', 'utm_medium', 'utm_campaign'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }

    const intereses = d.intereses || [];
    const row = sh.getLastRow() + 1;

    sh.getRange(row, 3).setNumberFormat('@');            // teléfono como texto (conserva ceros)
    sh.getRange(row, 1, 1, HEADERS.length).setValues([[
      Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
      d.nombre || '',
      String(d.telefono || ''),
      intereses.indexOf('Chatea PRO') > -1 ? 'Sí' : 'No',
      intereses.indexOf('Confío Pagos') > -1 ? 'Sí' : 'No',
      d.pagina || '',
      d.utm_source || '',
      d.utm_medium || '',
      d.utm_campaign || ''
    ]]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Para probar en el navegador: si abres la URL del script debe decir "OK"
function doGet() {
  return ContentService.createTextOutput('OK');
}
