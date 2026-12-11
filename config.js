/* ==========================================================
   CONFIGURACIÓN DE LA LANDING  (el único archivo que debes tocar)
   ========================================================== */
window.LANDING_CONFIG = {
  // URL de tu aplicación web de Google Apps Script (termina en /exec)
  endpoint: 'https://script.google.com/macros/s/AKfycbzMX8FfxLlYeLxj_v59-Vl6ab9gaAYYV1mm0MTiWQbkc8G6NkpU0m0a9-wAHC2B9cmw/exec',
  // text/plain evita el preflight CORS de Google Apps Script (el cuerpo sigue siendo JSON)
  headers: { 'Content-Type': 'text/plain;charset=utf-8' }
};
