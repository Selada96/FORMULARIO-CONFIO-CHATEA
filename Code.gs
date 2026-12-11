/**
 * Recibe los datos del formulario y los agrega como fila nueva en tu hoja
 * "RESULTADO FORMULARIO DRIVE CHATEA CONFIO".
 * Columnas: Fecha y hora | Nombre completo | Número de teléfono |
 * Interés en Chatea PRO | Interés en Confío Pagos | Correo electrónico
 */
const SPREADSHEET_ID = '1tPSovvLxE82Wzl2zVYNPaxViKB606Yka9C29DaUvojM';
const SHEET_NAME = '';              // vacío = primera pestaña; o escribe el nombre exacto de la pestaña
const TIMEZONE = 'America/Bogota';

const HEADERS = ['Fecha y hora', 'Nombre completo', 'Número de teléfono',
                 'Interés en Chatea PRO', 'Interés en Confío Pagos', 'Correo electrónico'];

function abrirPestana_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
  if (!sh) throw new Error('No existe la pestaña "' + SHEET_NAME + '"');
  return sh;
}

function guardarLead_(d) {
  const sh = abrirPestana_();
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  // Si la hoja ya existía sin la columna del correo, agrega su título en F1
  else if (sh.getRange(1, 6).getValue() === '') sh.getRange(1, 6).setValue(HEADERS[5]);

  const intereses = d.intereses || [];
  const row = sh.getLastRow() + 1;
  sh.getRange(row, 3).setNumberFormat('@');            // teléfono como texto
  sh.getRange(row, 1, 1, 6).setValues([[
    Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
    d.nombre || '',
    String(d.telefono || ''),
    intereses.indexOf('Chatea PRO') > -1 ? 'Sí' : 'No',
    intereses.indexOf('Confío Pagos') > -1 ? 'Sí' : 'No',
    String(d.correo || '')
  ]]);
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const cache = CacheService.getScriptCache();

    // Anti-duplicados: si la landing reintenta el mismo registro (mismo id), no lo vuelve a escribir
    if (d.id && cache.get('lead_' + d.id)) {
      return ContentService.createTextOutput(JSON.stringify({ ok: true, duplicado: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sh = guardarLead_(d);
    if (d.id) cache.put('lead_' + d.id, '1', 21600);   // recuerda el id por 6 horas
    return ContentService.createTextOutput(JSON.stringify({
      ok: true, hoja: sh.getParent().getName(), pestana: sh.getName()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Al abrir la URL /exec en el navegador muestra en qué hoja y pestaña escribe
function doGet() {
  try {
    const sh = abrirPestana_();
    return ContentService.createTextOutput('OK · Hoja: ' + sh.getParent().getName() + ' · Pestaña: ' + sh.getName());
  } catch (err) {
    return ContentService.createTextOutput('ERROR · ' + err);
  }
}

/** Ejecuta esta función desde el editor para probar (y dar permisos). */
function probar() {
  const sh = guardarLead_({ nombre: 'Prueba desde Apps Script', telefono: '3000000000', correo: 'prueba@correo.com', intereses: ['Chatea PRO'] });
  Logger.log('Escribió en la hoja "' + sh.getParent().getName() + '", pestaña "' + sh.getName() + '"');
}
