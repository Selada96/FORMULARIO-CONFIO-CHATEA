# Landing Chatea PRO + Confío Pagos

Abre `index.html` en el navegador (o sube la carpeta completa a tu hosting).

## Estructura
- `index.html` — pantallas: bienvenida, formulario (datos + interés) y confirmación
- `css/styles.css` — estilos (paleta negro/azul, responsive)
- `js/main.js` — navegación, validación y envío
- `assets/video/` — video de bienvenida en loop (mp4 + webm, sin audio)
- `assets/img/` — logos y animación de "entrega exitosa" (WebP con transparencia)

## Conectar Google Sheets
Mira `apps-script/Code.gs` y pega la URL de la implementación en `CONFIG.endpoint` (js/main.js).

## Recibir los datos del formulario (otros destinos)
En `js/main.js`, completa `CONFIG.endpoint` con la URL de tu webhook (Make, Zapier, Google Apps Script, CRM…).
Se envía un JSON con: nombre, telefono, intereses (lista), fecha, pagina y utm_*.
Mientras esté vacío, el formulario funciona en modo demostración.
