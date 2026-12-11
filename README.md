# Landing Chatea PRO + Confío Pagos

Abre `index.html` en el navegador (o sube la carpeta completa a tu hosting).

## Estructura
- `index.html` — pantallas: bienvenida, formulario (datos + interés) y confirmación
- `css/styles.css` — estilos (paleta negro/azul, responsive)
- `js/main.js` — navegación, validación y envío
- `assets/video/` — video de bienvenida en loop (mp4 + webm, sin audio)
- `assets/img/` — logos y animación de "entrega exitosa" (WebP con transparencia)

## Conectar Google Sheets
La URL de la implementación (termina en `/exec`) ya está en `js/config.js` (`endpoint`).
1. Pega `apps-script/Code.gs` en tu proyecto de Apps Script.
2. Ejecuta la función `probar` una vez y acepta los permisos.
3. Implementar → Administrar implementaciones → lápiz → Versión: **Nueva versión** → Implementar
   (necesario cada vez que cambies `Code.gs`; la URL no cambia).
4. Abre `prueba.html` en el navegador: botón 1 revisa el puente, botón 2 envía una fila de prueba. Bórrala al terminar.

## Recibir los datos del formulario (otros destinos)
En `js/main.js`, completa `CONFIG.endpoint` con la URL de tu webhook (Make, Zapier, Google Apps Script, CRM…).
Se envía un JSON con: nombre, telefono, correo, intereses (lista), fecha, pagina y utm_*.
Mientras esté vacío, el formulario funciona en modo demostración.
