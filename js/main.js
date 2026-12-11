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
  const CONFIG = {
    endpoint: 'https://script.google.com/macros/s/AKfycbzMX8FfxLlYeLxj_v59-Vl6ab9gaAYYV1mm0MTiWQbkc8G6NkpU0m0a9-wAHC2B9cmw/exec',
    // text/plain evita el preflight CORS de Google Apps Script (el cuerpo sigue siendo JSON)
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }
  };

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
    [nombre, telefono].forEach((i) => setError(i, ''));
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

    return firstInvalid;
  }
  [nombre, telefono].forEach((i) => i.addEventListener('input', () => {
    if (i.getAttribute('aria-invalid') === 'true') validate();
  }));

  /* ---------- Envío ---------- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formError.textContent = '';

    const invalid = validate();
    if (invalid) { invalid.focus(); return; }

    const intereses = [...form.querySelectorAll('input[name="interes"]:checked')].map((c) => c.value);
    const params = new URLSearchParams(location.search);
    const payload = {
      nombre: nombre.value.trim().replace(/\s+/g, ' '),
      telefono: telefono.value.replace(/\D/g, ''),
      intereses,                         // [] | ["Chatea PRO"] | ["Confío Pagos"] | ambos
      fecha: new Date().toISOString(),
      pagina: location.href.split('?')[0],
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || ''
    };

    submitBtn.classList.add('is-loading');
    submitBtn.setAttribute('aria-busy', 'true');

    try {
      if (CONFIG.endpoint) {
        const res = await fetch(CONFIG.endpoint, {
          method: 'POST',
          headers: CONFIG.headers,
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
      } else {
        console.info('[Modo demostración] Datos del formulario:', payload);
        await new Promise((r) => setTimeout(r, 700));
      }
      show('thanks');
    } catch (err) {
      console.error(err);
      formError.textContent = 'No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.';
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.removeAttribute('aria-busy');
    }
  });
})();
