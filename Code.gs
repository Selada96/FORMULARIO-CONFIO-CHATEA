/**
 * Recibe los datos del formulario y los agrega como una fila nueva en la hoja.
 * Usa el ID de la hoja directamente, así funciona aunque el script
 * no esté creado desde "Extensiones > Apps Script" de esa hoja.
 */
const SPREADSHEET_ID = '1tPSovvLxE82Wzl2zVYNPaxViKB606Yka9C29DaUvojM';
const TIMEZONE = 'America/Bogota';

const HEADERS = ['Fecha', 'Nombre', 'Teléfono', 'Chatea PRO', 'Confío Pagos',
                 'Página', 'utm_source', 'utm_medium', 'utm_campaign'];

function guardarLead_(d) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheets()[0];                       // primera pestaña de la hoja

  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  }

  const intereses = d.intereses || [];
  const row = sh.getLastRow() + 1;
  sh.getRange(row, 3).setNumberFormat('@');           // teléfono como texto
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
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    guardarLead_(JSON.parse(e.postData.contents));
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('OK');
}

/** Ejecuta esta función desde el editor para probar (y dar permisos). */
function probar() {
  guardarLead_({ nombre: 'Prueba desde Apps Script', telefono: '3000000000',
                 intereses: ['Chatea PRO'], pagina: 'prueba' });
}
