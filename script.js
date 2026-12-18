document.addEventListener('DOMContentLoaded', () => {


  /* ---------- Carrusel de fondo del hero ---------- */
  const slides = [...document.querySelectorAll('.hero__slide')];
  const heroDots = document.getElementById('heroDots');
  let heroIndex = 0, heroTimer;

  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    b.addEventListener('click', () => { showSlide(i); restartHero(); });
    heroDots.appendChild(b);
  });

  /* Las fotos 2 a 4 se descargan solo cuando se van a necesitar */
  function cargar(i) {
    const img = slides[i % slides.length];
    if (!img.dataset.src) return;
    img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
  }
  window.addEventListener('load', () => setTimeout(() => cargar(heroIndex + 1), 2500));

  function showSlide(i) {
    heroIndex = (i + slides.length) % slides.length;
    cargar(heroIndex);
    if (heroTimer) cargar(heroIndex + 1);
    slides.forEach((s, n) => s.classList.toggle('active', n === heroIndex));
    [...heroDots.children].forEach((d, n) => d.classList.toggle('active', n === heroIndex));
  }
  function restartHero() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => showSlide(heroIndex + 1), 5000);
  }
  showSlide(0);
  restartHero();

  /* ---------- Camión de avance según scroll ---------- */
  const topbar = document.getElementById('topbar');
  function actualizarRuta() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const p = total > 0 ? Math.min(Math.max(window.scrollY / total, 0), 1) : 0;
    topbar.style.setProperty('--p', p);
    topbar.classList.toggle('compact', window.scrollY > 40);
  }
  window.addEventListener('scroll', actualizarRuta, { passive: true });
  window.addEventListener('resize', actualizarRuta);
  window.addEventListener('load', actualizarRuta);
  actualizarRuta();

  /* ---------- Aparición suave al bajar ---------- */
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!sinMovimiento && 'IntersectionObserver' in window) {
    const elementos = document.querySelectorAll(
      '.title, .fleet__sub, .quote__sub, .service, .carousel, .perk, ' +
      '.gallery__grid > *, .gallery .btn, .review, .tips__eyebrow, .tips__intro, .tip-card, .tips__cta, .commitment__head, .commitment__media, .commitment__body-head, .pillar, .commitment__quote, .faq__head, .faq__item, .urgent-cta__inner > *, .why__box, .form, .footer__inner > *'
    );

    const observador = new IntersectionObserver(entradas => {
      let turno = 0; // los que entran juntos aparecen uno tras otro
      entradas.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observador.unobserve(target);
        target.animate(
          [{ opacity: 0, translate: '0 32px' }, { opacity: 1, translate: '0 0' }],
          { duration: 700, delay: turno++ * 110, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }
        );
        target.classList.remove('por-aparecer');
      });
    }, { threshold: 0.12 });

    elementos.forEach(el => {
      el.classList.add('por-aparecer');
      observador.observe(el);
    });
  }

  /* ---------- Menú móvil (menú lateral a la derecha) ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const escritorio = window.matchMedia('(min-width: 1101px)'); // coincide con @media (max-width: 1100px) del CSS

  /* Fondo oscuro detrás del menú (se crea una sola vez) */
  let backdrop = document.querySelector('.nav-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);
  }

  const menuAbierto = () => nav.classList.contains('open');

  function toggleMenu(abrir) {
    const estado = typeof abrir === 'boolean' ? abrir : !menuAbierto();
    nav.classList.toggle('open', estado);
    backdrop.classList.toggle('open', estado);
    burger.setAttribute('aria-expanded', String(estado));
    document.body.classList.toggle('sin-scroll', estado);
  }

  toggleMenu(false);

  burger.addEventListener('click', () => toggleMenu());

  /* Tocar fuera del menú: el fondo oscuro o cualquier zona de la página */
  document.addEventListener('click', e => {
    if (!menuAbierto()) return;
    if (nav.contains(e.target) || burger.contains(e.target)) return;
    toggleMenu(false);
  });

  /* Tocar un enlace del menú */
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuAbierto()) {
      toggleMenu(false);
      burger.focus();
    }
  });

  /* Al pasar de 1100px (escritorio) se cierra y se libera el scroll */
  const alCambiarAncho = e => { if (e.matches) toggleMenu(false); };
  if (escritorio.addEventListener) escritorio.addEventListener('change', alCambiarAncho);
  else escritorio.addListener(alCambiarAncho); // Safari antiguo


  /* ---------- Enlace activo según scroll ---------- */
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 120;
    let current = sections[0];
    sections.forEach(s => { if (s.offsetTop <= y) current = s; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current.id));
  }, { passive: true });

  /* ---------- Carrusel de flota ---------- */
  const track = document.getElementById('track');
  const dotsBox = document.getElementById('dots');
  const cards = [...track.children];
  const prev = document.querySelector('.carousel__btn--prev');
  const next = document.querySelector('.carousel__btn--next');
  let index = 0, timer;

  const perView = () => window.innerWidth <= 480 ? 1 : window.innerWidth <= 1000 ? 2 : 4;
  const maxIndex = () => Math.max(0, cards.length - perView());

  /* Un punto por cada posición real del carrusel (no por cada tarjeta) */
  function buildDots() {
    dotsBox.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Ir a la posición ' + (i + 1));
      b.addEventListener('click', () => { go(i); restart(); });
      dotsBox.appendChild(b);
    }
  }

  function go(i) {
    index = Math.min(Math.max(i, 0), maxIndex());
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
    track.style.transform = `translateX(${-index * step}px)`;
    [...dotsBox.children].forEach((d, n) => d.classList.toggle('active', n === index));
  }
  const nextSlide = () => go(index >= maxIndex() ? 0 : index + 1);
  const prevSlide = () => go(index <= 0 ? maxIndex() : index - 1);
  const restart = () => { clearInterval(timer); timer = setInterval(nextSlide, 5000); };

  next.addEventListener('click', () => { nextSlide(); restart(); });
  prev.addEventListener('click', () => { prevSlide(); restart(); });
  window.addEventListener('resize', () => { buildDots(); go(index); });
  buildDots(); go(0); restart();

  /* Swipe táctil */
  let startX = 0;
  track.addEventListener('touchstart', e => startX = e.touches[0].clientX, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { dx < 0 ? nextSlide() : prevSlide(); restart(); }
  });

  /* ---------- Formulario → WhatsApp ---------- */
  const form = document.getElementById('quoteForm');
  const WHATSAPP = '50686690355'; // cambia por tu número (con código de país)
  document.getElementById('fecha').min = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll('[required]').forEach(f => {
      const ok = f.type === 'checkbox' ? f.checked : f.value.trim() !== '';
      f.classList.toggle('error', !ok);
      if (!ok) valid = false;
    });
    if (!valid) return;

    const d = Object.fromEntries(new FormData(form));
    const msg =
      `Hola, quiero solicitar una cotización de mudanza:

*Nombre:* ${d.nombre}
*Teléfono:* ${d.telefono}
*Origen:* ${d.origen}
*Destino:* ${d.destino}
*Fecha:* ${d.fecha}
*Ayudantes:* ${d.ayudantes}

Acepto la Política de Privacidad y los Términos y Condiciones.`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');
  });
  form.addEventListener('input', e => e.target.classList.remove('error'));
});

/* ---------- Carrusel de reseñas (automático, de derecha a izquierda) ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const pista = document.getElementById('gPista');
  if (!pista) return;
  const puntos = document.getElementById('gPuntos');
  const caja = pista.parentElement;
  const cards = [...pista.children];
  const total = cards.length;
  const ESPERA = 4000; // milisegundos entre cada movimiento
  let timer, tocando = false;

  /* Copias al final para que el ciclo no tenga que devolverse */
  cards.forEach(c => {
    const copia = c.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    copia.inert = true;
    pista.appendChild(copia);
  });

  const paso = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const actual = () => Math.round(pista.scrollLeft / paso());
  const saltar = i => pista.scrollTo({ left: i * paso(), behavior: 'instant' });
  const ir = i => pista.scrollTo({ left: i * paso(), behavior: 'smooth' });

  function mover(dir) {
    let i = actual();
    if (dir > 0 && i >= total) { i -= total; saltar(i); }
    if (dir < 0 && i <= 0) { i += total; saltar(i); }
    ir(i + dir);
  }

  const flechaAtras = caja.querySelector('.gslider__flecha--prev');
  function marcar() {
    const pos = actual() % total;
    [...puntos.children].forEach((p, n) => p.classList.toggle('active', n === pos));
    /* La flecha de volver se oculta en la primera opinión */
    flechaAtras.style.visibility = pos === 0 ? 'hidden' : 'visible';
  }

  /* Se detiene mientras alguien está leyendo */
  const enPausa = () =>
    tocando || document.hidden ||
    (matchMedia('(hover: hover)').matches && caja.matches(':hover')) ||
    caja.querySelector(':focus-visible, .abierta');
  const reiniciar = () => {
    clearInterval(timer);
    timer = setInterval(() => { if (!enPausa()) mover(1); }, ESPERA);
  };

  /* "Leer más" solo aparece si el texto no cabe */
  function revisarTextos() {
    pista.querySelectorAll('.gcard:not(.abierta)').forEach(c => {
      const t = c.querySelector('.gcard__texto');
      c.querySelector('.gcard__mas').hidden = t.scrollHeight <= t.clientHeight + 1;
    });
  }
  function cerrarTodas() {
    pista.querySelectorAll('.gcard.abierta').forEach(c => {
      c.classList.remove('abierta');
      c.querySelector('.gcard__mas').textContent = 'Leer más';
    });
  }

  cards.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver reseña ' + (i + 1));
    b.addEventListener('click', () => { cerrarTodas(); ir(i); reiniciar(); });
    puntos.appendChild(b);
  });

  caja.querySelector('.gslider__flecha--prev').addEventListener('click', () => { cerrarTodas(); mover(-1); reiniciar(); });
  caja.querySelector('.gslider__flecha--next').addEventListener('click', () => { cerrarTodas(); mover(1); reiniciar(); });
  pista.addEventListener('click', e => {
    const boton = e.target.closest('.gcard__mas');
    if (boton) boton.textContent = boton.closest('.gcard').classList.toggle('abierta') ? 'Ocultar' : 'Leer más';
  });
  pista.addEventListener('touchstart', () => { tocando = true; cerrarTodas(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(ev => pista.addEventListener(ev, () => { tocando = false; reiniciar(); }));
  pista.addEventListener('scroll', marcar, { passive: true });
  window.addEventListener('resize', () => { saltar(actual() % total); revisarTextos(); marcar(); });

  revisarTextos();
  marcar();
  reiniciar();
});

/* Boton Whatsapp flotante muestra la palabra al abrir y luego se oculta  */
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.wa-float');
  if (!btn) return;
  let timer;

  function abrir() {
    clearTimeout(timer);
    btn.classList.add('is-open');
  }

  function cerrarEn(ms) {
    clearTimeout(timer);
    timer = setTimeout(() => btn.classList.remove('is-open'), ms);
  }

  //Al cargar la pagina: abierto 4.5 segundos y luego se oculta
  btn.classList.add('wa-collapsible', 'is-open');
  cerrarEn(4500);

  //Computadora: al pasar el mouse 
  btn.addEventListener('mouseenter', abrir);
  btn.addEventListener('mouseleave', () => cerrarEn(800));

  //Teclado
  btn.addEventListener('focus', abrir);
  btn.addEventListener('blur', () => cerrarEn(800));

  //Clic o toque 
  btn.addEventListener('click', () => {
    abrir();
    cerrarEn(4000);
  });
});

/* ---------- Galería: modal con más fotos + visor de foto ampliada ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const botonMas = document.getElementById('verMasFotos');
  const modal = document.getElementById('gModal');
  const visor = document.getElementById('lightbox');
  if (!botonMas || !modal || !visor) return;

  const fotos = [...document.querySelectorAll('.gallery__grid img, .gmodal__grid img')];
  const imgVisor = visor.querySelector('img');
  const pie = visor.querySelector('figcaption');
  let actual = 0, ultimoFoco = null;

  const bloquear = () => document.body.classList.toggle('sin-scroll', !modal.hidden || !visor.hidden);

  function abrirModal() {
    ultimoFoco = document.activeElement;
    modal.hidden = false;
    bloquear();
    document.getElementById('gModalCerrar').focus();
  }
  function cerrarModal() {
    modal.hidden = true;
    bloquear();
    if (ultimoFoco) ultimoFoco.focus();
  }
  function mostrar(i) {
    actual = (i + fotos.length) % fotos.length;
    imgVisor.src = fotos[actual].currentSrc || fotos[actual].src;
    imgVisor.alt = fotos[actual].alt;
    pie.textContent = fotos[actual].alt;
  }
  function abrirVisor(i) {
    mostrar(i);
    visor.hidden = false;
    bloquear();
    visor.querySelector('.lightbox__cerrar').focus();
  }
  function cerrarVisor() {
    visor.hidden = true;
    bloquear();
  }

  botonMas.addEventListener('click', e => { e.preventDefault(); abrirModal(); });
  document.getElementById('gModalCerrar').addEventListener('click', cerrarModal);
  modal.addEventListener('click', e => { if (e.target === modal) cerrarModal(); });

  fotos.forEach((f, i) => f.addEventListener('click', () => abrirVisor(i)));

  visor.querySelector('.lightbox__cerrar').addEventListener('click', cerrarVisor);
  visor.querySelector('.lightbox__flecha--prev').addEventListener('click', () => mostrar(actual - 1));
  visor.querySelector('.lightbox__flecha--next').addEventListener('click', () => mostrar(actual + 1));
  visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });

  document.addEventListener('keydown', e => {
    if (!visor.hidden) {
      if (e.key === 'Escape') cerrarVisor();
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
      if (e.key === 'ArrowRight') mostrar(actual + 1);
    } else if (!modal.hidden && e.key === 'Escape') cerrarModal();
  });

  /* Deslizar en el celular */
  let x0 = 0;
  visor.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
  visor.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
  });
});

/* ---------- Sección "Cómo trabajamos": aparición progresiva ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const seccion = document.getElementById('como-trabajamos');
  if (!seccion) return;

  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (sinMovimiento || !('IntersectionObserver' in window)) {
    seccion.classList.add('is-visible');
    return;
  }

  seccion.classList.add('process-anim');
  const observador = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      seccion.classList.add('is-visible');
      obs.unobserve(seccion);
    });
  }, { threshold: 0.14 });

  observador.observe(seccion);
});

/* ---------- Sección "Nuestra cobertura": mapa interactivo, planificador de ruta y aparición ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const seccion = document.getElementById('cobertura');
  if (!seccion) return;

  const DATOS = {
    'san-jose': {
      nombre: 'San José',
      texto: 'La capital y el centro del Gran Área Metropolitana, con la mayor cantidad de traslados urbanos.',
      zonas: ['San José centro', 'Escazú', 'Santa Ana', 'Desamparados', 'Curridabat', 'Pérez Zeledón']
    },
    alajuela: {
      nombre: 'Alajuela',
      texto: 'Del Valle Central occidental hasta la zona norte del país.',
      zonas: ['Alajuela centro', 'Grecia', 'San Ramón', 'Naranjo', 'San Carlos', 'La Fortuna']
    },
    cartago: {
      nombre: 'Cartago',
      texto: 'Valle Central oriental y las zonas altas hacia Turrialba.',
      zonas: ['Cartago centro', 'Paraíso', 'La Unión', 'Oreamuno', 'Turrialba']
    },
    heredia: {
      nombre: 'Heredia',
      texto: 'Ciudades del Valle Central y la zona norte de Sarapiquí.',
      zonas: ['Heredia centro', 'Belén', 'Santo Domingo', 'Barva', 'San Rafael', 'Sarapiquí']
    },
    guanacaste: {
      nombre: 'Guanacaste',
      texto: 'Pacífico norte: ciudades, llanuras y zonas de playa.',
      zonas: ['Liberia', 'Nicoya', 'Santa Cruz', 'Cañas', 'Tamarindo']
    },
    puntarenas: {
      nombre: 'Puntarenas',
      texto: 'Pacífico central y sur, de la costa a las zonas de montaña.',
      zonas: ['Puntarenas centro', 'Jacó', 'Quepos', 'Monteverde', 'Golfito', 'San Vito']
    },
    limon: {
      nombre: 'Limón',
      texto: 'Toda la vertiente del Caribe costarricense.',
      zonas: ['Limón centro', 'Guápiles', 'Siquirres', 'Cahuita', 'Puerto Viejo']
    }
  };

  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conHover = window.matchMedia('(hover: hover)').matches;

  const provinciasSvg = [...seccion.querySelectorAll('.crmap__prov')];
  const pines = [...seccion.querySelectorAll('.crmap__pin')];
  const botones = [...seccion.querySelectorAll('.cov-pill')];
  const estado = document.getElementById('covMapStatus');
  const resalte = seccion.querySelector('.crmap__hl');
  const ruta = document.getElementById('covRoute');
  const rutaBrillo = document.getElementById('covRouteGlow');
  const camion = document.getElementById('covTruck');
  const selOrigen = document.getElementById('covFrom');
  const selDestino = document.getElementById('covTo');
  const btnInvertir = document.getElementById('covSwap');
  const btnLimpiar = document.getElementById('covClear');
  const pasoNum = seccion.querySelector('.cov-planner__num');
  const pasoTexto = document.getElementById('covStepText');
  const resultado = document.getElementById('covResult');
  const resultadoRuta = document.getElementById('covResultRoute');
  const resultadoTipo = document.getElementById('covResultType');
  const enlaceWa = document.getElementById('covWa');
  const info = document.getElementById('covInfo');
  const infoTag = document.getElementById('covInfoTag');
  const infoNombre = document.getElementById('covInfoName');
  const infoTexto = document.getElementById('covInfoText');
  const infoZonas = document.getElementById('covInfoZones');

  const puntos = {};
  pines.forEach(p => { puntos[p.dataset.province] = [+p.dataset.x, +p.dataset.y]; });
  const trazos = {};
  provinciasSvg.forEach(p => { trazos[p.dataset.province] = p.querySelector('path').getAttribute('d'); });

  let origen = null;
  let destino = null;
  let foco = null;      // provincia señalada con cursor o teclado
  let fijada = null;    // última provincia elegida
  let animacion = 0;
  let rutaClave = '';
  let infoClave = '';

  const nombre = id => (DATOS[id] ? DATOS[id].nombre : '');

  /* ----- Panel de detalle ----- */
  function pintarInfo() {
    const id = foco || fijada;
    const clave = id || '';
    if (clave === infoClave) return;
    infoClave = clave;
    infoZonas.textContent = '';
    if (!id) {
      info.classList.remove('is-filled');
      infoTag.textContent = 'Explorá el mapa';
      infoNombre.textContent = 'Elegí una provincia';
      infoTexto.textContent = 'Pasá el cursor o tocá una provincia para ver qué zonas atendemos y armar tu ruta.';
    } else {
      const d = DATOS[id];
      info.classList.add('is-filled');
      infoTag.textContent = 'Provincia';
      infoNombre.textContent = d.nombre;
      infoTexto.textContent = d.texto;
      d.zonas.forEach(z => {
        const li = document.createElement('li');
        li.textContent = z;
        infoZonas.appendChild(li);
      });
    }
    if (!sinMovimiento) {
      info.classList.remove('is-swap');
      void info.offsetWidth;
      info.classList.add('is-swap');
    }
  }

  /* ----- Ruta y camión ----- */
  function trayecto(a, b) {
    const [x1, y1] = puntos[a];
    if (a === b) {
      return `M${x1 + 16},${y1}a16,16 0 1,1 -32,0a16,16 0 1,1 32,0`;
    }
    const [x2, y2] = puntos[b];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const largo = Math.hypot(dx, dy) || 1;
    const cx = (x1 + x2) / 2 + (-dy / largo) * largo * 0.22;
    const cy = (y1 + y2) / 2 + (dx / largo) * largo * 0.22;
    return `M${x1},${y1}Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`;
  }

  function colocarCamion(t, largo) {
    const l = Math.max(0, Math.min(largo, t * largo));
    const p = ruta.getPointAtLength(l);
    const q = ruta.getPointAtLength(Math.min(largo, l + 1));
    const r = ruta.getPointAtLength(Math.max(0, l - 1));
    let ang = Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI;
    let giro = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) `;
    if (Math.abs(ang) > 90) {
      giro += `rotate(${(ang + 180).toFixed(1)}) scale(-1 1)`;
    } else {
      giro += `rotate(${ang.toFixed(1)})`;
    }
    camion.setAttribute('transform', giro);
  }

  function limpiarRuta() {
    cancelAnimationFrame(animacion);
    rutaClave = '';
    ruta.setAttribute('d', '');
    rutaBrillo.setAttribute('d', '');
    camion.setAttribute('hidden', '');
  }

  function dibujarRuta() {
    if (!origen || !destino) {
      limpiarRuta();
      return;
    }
    const clave = origen + '>' + destino;
    if (clave === rutaClave) return;
    rutaClave = clave;
    cancelAnimationFrame(animacion);

    const d = trayecto(origen, destino);
    ruta.setAttribute('d', d);
    rutaBrillo.setAttribute('d', d);
    const largo = ruta.getTotalLength();
    camion.removeAttribute('hidden');

    const fijarProgreso = t => {
      const resto = largo * (1 - t);
      [ruta, rutaBrillo].forEach(el => {
        el.style.strokeDasharray = largo;
        el.style.strokeDashoffset = resto;
      });
      colocarCamion(t, largo);
    };

    if (sinMovimiento) {
      fijarProgreso(1);
      return;
    }

    const duracion = origen === destino ? 1500 : Math.min(2600, Math.max(1300, largo * 9));
    const inicio = performance.now();
    const paso = ahora => {
      const lineal = Math.min(1, (ahora - inicio) / duracion);
      const t = lineal < 0.5 ? 2 * lineal * lineal : 1 - Math.pow(-2 * lineal + 2, 2) / 2;
      fijarProgreso(t);
      if (lineal < 1) animacion = requestAnimationFrame(paso);
    };
    fijarProgreso(0);
    animacion = requestAnimationFrame(paso);
  }

  /* ----- Estado general ----- */
  function pintar() {
    // clases de origen / destino
    const marca = (el, id) => {
      el.classList.toggle('is-origin', id === origen);
      el.classList.toggle('is-dest', id === destino);
    };
    provinciasSvg.forEach(p => marca(p, p.dataset.province));
    botones.forEach(b => marca(b, b.dataset.province));
    pines.forEach(p => {
      const id = p.dataset.province;
      marca(p, id);
      p.classList.toggle('is-active', id === foco);
      const letra = p.querySelector('.crmap__badge text');
      if (letra) {
        const esO = id === origen;
        const esD = id === destino;
        letra.textContent = esO && esD ? 'A·B' : esO ? 'A' : 'B';
        letra.style.fontSize = esO && esD ? '6px' : '';
      }
    });
    botones.forEach(b => b.classList.toggle('is-active', b.dataset.province === foco && b.dataset.province !== origen && b.dataset.province !== destino));

    // resalte por encima del mapa
    if (foco && trazos[foco]) {
      resalte.setAttribute('d', trazos[foco]);
      resalte.classList.add('is-on');
    } else {
      resalte.classList.remove('is-on');
    }

    // accesibilidad
    provinciasSvg.forEach(p => {
      const id = p.dataset.province;
      const extra = id === origen && id === destino ? ' (origen y destino)' : id === origen ? ' (origen)' : id === destino ? ' (destino)' : '';
      p.setAttribute('aria-label', nombre(id) + extra);
    });

    // selectores
    selOrigen.value = origen || '';
    selDestino.value = destino || '';

    // chip de estado
    let texto = '7 provincias';
    let activo = false;
    if (foco) {
      texto = nombre(foco);
      activo = true;
    } else if (origen && destino) {
      texto = origen === destino ? 'Local · ' + nombre(origen) : nombre(origen) + ' → ' + nombre(destino);
      activo = true;
    } else if (origen) {
      texto = 'Origen: ' + nombre(origen);
      activo = true;
    }
    estado.textContent = texto;
    estado.classList.toggle('is-selected', activo);

    // pasos del planificador
    if (!origen) {
      pasoNum.textContent = '1';
      pasoTexto.innerHTML = 'Tocá el mapa o elegí el <strong>origen</strong> de tu mudanza.';
    } else if (!destino) {
      pasoNum.textContent = '2';
      pasoTexto.innerHTML = 'Ahora el <strong>destino</strong>. Si es la misma provincia, será una mudanza local.';
    } else {
      pasoNum.textContent = '✓';
      pasoTexto.innerHTML = '¡Ruta lista! Tocá otra provincia para armar una nueva.';
    }
    btnLimpiar.hidden = !origen;

    // resultado y enlace a WhatsApp
    if (origen && destino) {
      const local = origen === destino;
      resultadoRuta.textContent = local ? 'Mudanza local en ' + nombre(origen) : nombre(origen) + ' → ' + nombre(destino);
      resultadoTipo.textContent = local ? 'Traslado dentro de la misma provincia' : 'Mudanza interprovincial · se coordina según el destino';
      const msg = local
        ? 'Hola, quiero cotizar una mudanza local en ' + nombre(origen)
        : 'Hola, quiero cotizar una mudanza de ' + nombre(origen) + ' a ' + nombre(destino);
      enlaceWa.href = 'https://wa.me/50686690355?text=' + encodeURIComponent(msg);
      resultado.hidden = false;
    } else {
      resultado.hidden = true;
    }

    dibujarRuta();
    pintarInfo();
  }

  /* ----- Acciones ----- */
  function elegir(id) {
    if (!origen || destino) {
      origen = id;
      destino = null;
    } else {
      destino = id;
    }
    fijada = id;
    if (!conHover) foco = null;
    pintar();
  }

  function señalar(id) {
    foco = id;
    pintar();
  }

  provinciasSvg.forEach(p => {
    const id = p.dataset.province;
    p.addEventListener('mouseenter', () => señalar(id));
    p.addEventListener('mouseleave', () => señalar(null));
    p.addEventListener('focus', () => señalar(id));
    p.addEventListener('blur', () => señalar(null));
    p.addEventListener('click', () => elegir(id));
    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        elegir(id);
      }
    });
  });

  botones.forEach(b => {
    const id = b.dataset.province;
    b.addEventListener('mouseenter', () => señalar(id));
    b.addEventListener('mouseleave', () => señalar(null));
    b.addEventListener('focus', () => señalar(id));
    b.addEventListener('blur', () => señalar(null));
    b.addEventListener('click', () => elegir(id));
  });

  selOrigen.addEventListener('change', () => {
    origen = selOrigen.value || null;
    if (!origen) destino = null;
    fijada = origen || fijada;
    pintar();
  });

  selDestino.addEventListener('change', () => {
    destino = selDestino.value || null;
    if (destino && !origen) origen = destino;
    fijada = destino || fijada;
    pintar();
  });

  btnInvertir.addEventListener('click', () => {
    if (!origen && !destino) return;
    const o = origen;
    origen = destino;
    destino = o;
    rutaClave = '';
    pintar();
  });

  btnLimpiar.addEventListener('click', () => {
    origen = null;
    destino = null;
    fijada = null;
    foco = null;
    pintar();
  });

  pintar();

  /* ----- Aparición progresiva ----- */
  if (sinMovimiento || !('IntersectionObserver' in window)) {
    seccion.classList.add('is-visible');
    return;
  }

  seccion.classList.add('coverage-anim');
  const observador = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      seccion.classList.add('is-visible');
      obs.unobserve(seccion);
    });
  }, { threshold: 0.12 });

  observador.observe(seccion);
});

/* ---------- Sección "Nuestra historia": aparición, contadores, inclinación y valores ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const seccion = document.getElementById('historia');
  if (!seccion) return;

  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Valores: detalle desplegable */
  seccion.querySelectorAll('.story-value').forEach(tarjeta => {
    const boton = tarjeta.querySelector('.story-value__toggle');
    if (!boton) return;
    boton.addEventListener('click', () => {
      const abrir = boton.getAttribute('aria-expanded') !== 'true';
      boton.setAttribute('aria-expanded', String(abrir));
      tarjeta.classList.toggle('is-open', abrir);
    });
  });

  /* Fotografía: inclinación suave con el cursor (solo con mouse) */
  const marco = seccion.querySelector('.story__photo-frame');
  if (marco && conHover && !sinMovimiento) {
    marco.addEventListener('pointermove', e => {
      const r = marco.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      marco.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)';
    });
    marco.addEventListener('pointerleave', () => { marco.style.transform = ''; });
  }

  /* Contadores animados */
  const contadores = [...seccion.querySelectorAll('[data-count]')];
  function contar() {
    contadores.forEach(el => {
      const meta = Number(el.dataset.count);
      const sufijo = el.dataset.suffix || '';
      const inicio = performance.now();
      const duracion = 1500;
      const paso = ahora => {
        const t = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(meta * suave) + sufijo;
        if (t < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }

  if (sinMovimiento || !('IntersectionObserver' in window)) {
    seccion.classList.add('is-visible');
    return;
  }

  contadores.forEach(el => { el.textContent = '0' + (el.dataset.suffix || ''); });
  seccion.classList.add('story-anim');
  const observador = new IntersectionObserver((entradas, obs) => {
    entradas.forEach(entrada => {
      if (!entrada.isIntersecting) return;
      seccion.classList.add('is-visible');
      contar();
      obs.unobserve(seccion);
    });
  }, { threshold: 0.12 });

  observador.observe(seccion);
});


/* ---------- Sección "Consejos para tu mudanza": avance, filtros y detalles ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const seccion = document.getElementById('consejos');
  if (!seccion) return;

  const tarjetas = [...seccion.querySelectorAll('.tip-card')];
  const chips = [...seccion.querySelectorAll('.tips-chip')];
  const progreso = document.getElementById('tipsProgress');
  const barra = document.getElementById('tipsBar');
  const contador = document.getElementById('tipsCount');
  const mensaje = document.getElementById('tipsMsg');
  const reiniciar = document.getElementById('tipsReset');
  const cta = seccion.querySelector('.tips__cta');
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CLAVE = 'denis-consejos-hechos';
  const total = tarjetas.length;

  /* Recupera lo marcado antes (si el navegador lo permite) */
  let hechos = [];
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    if (Array.isArray(guardado)) hechos = guardado.filter(n => Number.isInteger(n) && n >= 0 && n < total);
  } catch (e) { hechos = []; }

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(hechos)); } catch (e) { /* sin almacenamiento */ }
  }

  function mensajePara(n) {
    if (n === 0) return 'Marca cada consejo cuando lo tengas listo.';
    if (n < 3) return '¡Buen comienzo! Sigue avanzando con calma.';
    if (n < total) return 'Vas muy bien, ya casi está todo preparado.';
    return '¡Todo listo! Ahora podemos ayudarte a coordinar tu traslado.';
  }

  function pintar() {
    const n = hechos.length;
    tarjetas.forEach((t, i) => {
      const hecho = hechos.includes(i);
      t.classList.toggle('is-done', hecho);
      const boton = t.querySelector('.tip-card__check');
      boton.setAttribute('aria-pressed', String(hecho));
      boton.querySelector('.tip-card__check-text').textContent = hecho ? 'Hecho' : 'Marcar como hecho';
    });
    progreso.style.setProperty('--pct', n / total);
    progreso.classList.toggle('is-complete', n === total);
    barra.setAttribute('aria-valuenow', String(n));
    contador.textContent = n + ' de ' + total;
    mensaje.textContent = mensajePara(n);
    reiniciar.hidden = n === 0;
    if (cta) cta.classList.toggle('is-ready', n === total);
  }

  tarjetas.forEach((t, i) => {
    const mas = t.querySelector('.tip-card__more');
    const marca = t.querySelector('.tip-card__check');

    mas.addEventListener('click', () => {
      const abrir = mas.getAttribute('aria-expanded') !== 'true';
      mas.setAttribute('aria-expanded', String(abrir));
      mas.querySelector('span').textContent = abrir ? 'Ver menos' : 'Ver más';
      t.classList.toggle('is-open', abrir);
    });

    marca.addEventListener('click', () => {
      hechos = hechos.includes(i) ? hechos.filter(n => n !== i) : [...hechos, i];
      guardar();
      pintar();
    });
  });

  reiniciar.addEventListener('click', () => {
    hechos = [];
    guardar();
    pintar();
  });

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const fase = chip.dataset.fase;
      chips.forEach(c => {
        const activo = c === chip;
        c.classList.toggle('is-active', activo);
        c.setAttribute('aria-pressed', String(activo));
      });
      tarjetas.forEach(t => {
        const visible = fase === 'todos' || t.dataset.fase === fase;
        t.hidden = !visible;
        t.classList.remove('is-shown');
        if (visible && !sinMovimiento) {
          void t.offsetWidth;
          t.classList.add('is-shown');
        }
      });
    });
  });

  pintar();
});

/* ---------- Sección "Preguntas frecuentes": acordeón accesible ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const lista = document.getElementById('faqList');
  if (!lista) return;

  const items = [...lista.querySelectorAll('.faq__item')];

  function cerrar(item) {
    const boton = item.querySelector('.faq__trigger');
    item.classList.remove('is-open');
    if (boton) boton.setAttribute('aria-expanded', 'false');
  }

  items.forEach(item => {
    const boton = item.querySelector('.faq__trigger');
    if (!boton) return;

    boton.addEventListener('click', () => {
      const abrir = boton.getAttribute('aria-expanded') !== 'true';
      /* Mantiene solo una pregunta abierta a la vez */
      items.forEach(otro => { if (otro !== item) cerrar(otro); });
      item.classList.toggle('is-open', abrir);
      boton.setAttribute('aria-expanded', String(abrir));
    });
  });
});