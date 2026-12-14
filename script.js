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

  function showSlide(i) {
    heroIndex = (i + slides.length) % slides.length;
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

  /* ---------- Menú móvil ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  burger.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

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