/* ==========================================================
   CONFIGURACIÓN DE LA LANDING  (el único archivo que debes tocar)
   ========================================================== */
window.LANDING_CONFIG = {
  // URL de tu aplicación web de Google Apps Script (termina en /exec)
  // ID de implementación: AKfycbzY13gVweZkTou4JYj0v6PfbxKtBW0H2QO0wFi4PHSneRNg6iozpAqumtMPFXycwDx5
  endpoint: 'https://script.google.com/macros/s/AKfycbzY13gVweZkTou4JYj0v6PfbxKtBW0H2QO0wFi4PHSneRNg6iozpAqumtMPFXycwDx5/exec',
  // text/plain evita el preflight CORS de Google Apps Script (el cuerpo sigue siendo JSON)
  headers: { 'Content-Type': 'text/plain;charset=utf-8' }
};
