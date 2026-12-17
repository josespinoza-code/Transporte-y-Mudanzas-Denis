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
      '.gallery__grid > *, .gallery .btn, .review, .why__box, .form, .footer__inner > *'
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