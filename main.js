/* ==========================================================
   Chatea PRO + Confío Pagos · Lógica de la landing
   ========================================================== */
(() => {
  'use strict';

  /* ---------- CONFIGURACIÓN ----------
     Pon aquí la URL donde quieres recibir los datos del formulario
     (Google Apps Script -ver apps-script/Code.gs-, Make, Zapier, CRM, etc.).
     Si está vacío, el formulario funciona en modo demostración
     (no envía nada, solo muestra la confirmación).                    */
  const CONFIG = window.LANDING_CONFIG || { endpoint: '', headers: { 'Content-Type': 'text/plain;charset=utf-8' } };

  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const screens = {
    welcome: $('#screen-welcome'),
    form: $('#screen-form'),
    thanks: $('#screen-thanks')
  };
  const video = $('#welcomeVideo');
  const form = $('#leadForm');
  const nombre = $('#nombre');
  const telefono = $('#telefono');
  const correo = $('#correo');
  const submitBtn = $('#submitBtn');
  const formError = $('#formError');
  const thanksAnim = $('#thanksAnim');

  /* ---------- Navegación entre pantallas ---------- */
  function show(name) {
    Object.entries(screens).forEach(([key, el]) => {
      const active = key === name;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (name === 'welcome') playVideo(); else video.pause();

    if (name === 'form') nombre.focus({ preventScroll: true });
    if (name === 'thanks') {
      playThanksAnimation();
      $('#thanks-title').focus({ preventScroll: true });
    }
  }

  /* ---------- Video de bienvenida (loop, sin audio) ---------- */
  function playVideo() {
    if (reduceMotion) { video.pause(); return; }
    const p = video.play();
    if (p && p.catch) p.catch(() => { /* autoplay bloqueado: queda el póster */ });
  }
  if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else if (screens.welcome.classList.contains('is-active')) playVideo();
  });

  /* ---------- Animación de confirmación (una sola vez) ---------- */
  function preloadThanks() { new Image().src = thanksAnim.dataset.src; }
  function playThanksAnimation() {
    thanksAnim.removeAttribute('src');
    const src = reduceMotion ? thanksAnim.dataset.still : thanksAnim.dataset.src;
    requestAnimationFrame(() => { thanksAnim.src = src; });
  }

  $('#goForm').addEventListener('click', () => { show('form'); preloadThanks(); });
  $('#backHome').addEventListener('click', () => {
    form.reset();
    clearErrors();
    show('welcome');
  });

  /* ---------- Teléfono: solo números ---------- */
  telefono.addEventListener('input', () => {
    const clean = telefono.value.replace(/\D/g, '').slice(0, 15);
    if (clean !== telefono.value) telefono.value = clean;
  });

  /* ---------- Validación ---------- */
  function setError(input, msg) {
    const out = $('#err-' + input.id);
    out.textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function clearErrors() {
    [nombre, telefono, correo].forEach((i) => setError(i, ''));
    formError.textContent = '';
  }
  function validate() {
    let firstInvalid = null;

    const n = nombre.value.trim().replace(/\s+/g, ' ');
    if (n.length < 3) {
      setError(nombre, 'Escribe tu nombre completo.');
      firstInvalid = firstInvalid || nombre;
    } else setError(nombre, '');

    const t = telefono.value.replace(/\D/g, '');
    if (t.length < 7 || t.length > 15) {
      setError(telefono, 'Ingresa un número de contacto válido, solo números (entre 7 y 15 dígitos).');
      firstInvalid = firstInvalid || telefono;
    } else setError(telefono, '');

    const c = correo.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) {
      setError(correo, 'Ingresa un correo electrónico válido, por ejemplo nombre@correo.com.');
      firstInvalid = firstInvalid || correo;
    } else setError(correo, '');

    return firstInvalid;
  }
  [nombre, telefono, correo].forEach((i) => i.addEventListener('input', () => {
    if (i.getAttribute('aria-invalid') === 'true') validate();
  }));

  /* ---------- Envío ----------
     La confirmación se muestra al instante y el envío a Google Sheets
     ocurre en segundo plano (Apps Script puede tardar varios segundos).
     Si el envío falla (sin internet, etc.), el registro queda guardado en
     el navegador y se reintenta solo la próxima vez que se abra la página. */
  const QUEUE_KEY = 'leads_pendientes';

  const readQueue = () => {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch (_) { return []; }
  };
  const writeQueue = (q) => {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch (_) { /* sin almacenamiento */ }
  };

  async function postLead(payload) {
    const res = await fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: CONFIG.headers,
      body: JSON.stringify(payload),
      keepalive: true
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || data.ok !== true) {
      throw new Error('Respuesta del script: ' + JSON.stringify(data) + ' (HTTP ' + res.status + ')');
    }
  }

  let flushing = false;
  async function flushQueue() {
    if (!CONFIG.endpoint || flushing) return;
    flushing = true;
    try {
      for (const item of readQueue()) {
        try {
          await postLead(item);
          writeQueue(readQueue().filter((q) => q.id !== item.id));
        } catch (err) {
          console.error('[Leads] No se pudo enviar, se reintentará:', err);
          break;
        }
      }
    } finally { flushing = false; }
  }

  window.addEventListener('online', flushQueue);
  window.addEventListener('load', flushQueue);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    formError.textContent = '';

    const invalid = validate();
    if (invalid) { invalid.focus(); return; }
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;

    const intereses = [...form.querySelectorAll('input[name="interes"]:checked')].map((c) => c.value);
    const params = new URLSearchParams(location.search);
    const payload = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      nombre: nombre.value.trim().replace(/\s+/g, ' '),
      telefono: telefono.value.replace(/\D/g, ''),
      correo: correo.value.trim().toLowerCase(),
      intereses,                         // [] | ["Chatea PRO"] | ["Confío Pagos"] | ambos
      fecha: new Date().toISOString(),
      pagina: location.href.split('?')[0],
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || ''
    };

    if (CONFIG.endpoint) {
      writeQueue([...readQueue(), payload]);   // respaldo hasta confirmar el guardado
      flushQueue();                            // envío en segundo plano
    } else {
      console.info('[Modo demostración] Datos del formulario:', payload);
    }

    show('thanks');
    submitBtn.disabled = false;
  });
})();
