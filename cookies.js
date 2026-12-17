/* Aviso de cookies. Antes de cargar analítica o publicidad, compruebe:
   window.permisoCookies?.analitica  o escuche el evento "cookies" */
(() => {
  const CLAVE = 'tmd-cookies-v1';
  let memoria = null;
  try { memoria = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}
  window.permisoCookies = memoria;

  const caja = document.createElement('div');
  caja.className = 'cookies';
  caja.hidden = true;
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-label', 'Preferencias de cookies');
  caja.innerHTML = `
    <h2>Uso de cookies</h2>
    <p>Usamos solo lo necesario para que el sitio funcione y recordar su elección. La analítica y la publicidad se activan únicamente si usted las acepta. <a href="legal.html#cookies">Más información sobre cookies</a></p>
    <div class="cookies__opciones" hidden>
      <label><input type="checkbox" checked disabled> Necesarias (siempre activas)</label>
      <label><input type="checkbox" name="analitica"> Analítica (hoy no se usa)</label>
      <label><input type="checkbox" name="publicidad"> Publicidad (hoy no se usa)</label>
    </div>
    <div class="cookies__botones">
      <button data-a="aceptar">Aceptar todo</button>
      <button data-a="rechazar">Rechazar todo</button>
      <button data-a="configurar" class="cookies__link">Configurar</button>
    </div>`;
  document.body.appendChild(caja);

  const opciones = caja.querySelector('.cookies__opciones');
  const casilla = n => caja.querySelector(`[name="${n}"]`);
  const config = caja.querySelector('[data-a="configurar"]');

  function guardar(analitica, publicidad) {
    window.permisoCookies = { analitica, publicidad, fecha: new Date().toISOString() };
    try { localStorage.setItem(CLAVE, JSON.stringify(window.permisoCookies)); } catch (e) {}
    caja.hidden = true;
    document.dispatchEvent(new CustomEvent('cookies', { detail: window.permisoCookies }));
  }
  function mostrarOpciones(ver) {
    opciones.hidden = !ver;
    config.textContent = ver ? 'Guardar mi elección' : 'Configurar';
  }

  caja.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'aceptar') guardar(true, true);
    if (a === 'rechazar') guardar(false, false);
    if (a === 'configurar') {
      if (opciones.hidden) mostrarOpciones(true);
      else guardar(casilla('analitica').checked, casilla('publicidad').checked);
    }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('[data-cookies]')) return;
    e.preventDefault();
    casilla('analitica').checked = !!window.permisoCookies?.analitica;
    casilla('publicidad').checked = !!window.permisoCookies?.publicidad;
    mostrarOpciones(true);
    caja.hidden = false;
  });

  if (!memoria) caja.hidden = false;
})();