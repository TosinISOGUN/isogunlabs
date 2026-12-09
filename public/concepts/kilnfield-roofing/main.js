/* Kilnfield Roofing: line-draw reveal, a six-layer parallax scene that turns to monsoon on scroll, a title-block footer */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- form (nothing is sent) ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    $('.form__ok').hidden = false; form.querySelector('button').disabled = true;
  });

  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('400 100px Young'), document.fonts.load('400 17px Work')]),
    new Promise(r => setTimeout(r, 2500))
  ]);

  const nav = $('.nav'), bar = $('.bar'), estimate = $('#estimate'), scene = $('.scene');
  let storm = false;
  const onScroll = y => {
    const end = scene.offsetTop + scene.offsetHeight;
    nav.classList.toggle('is-solid', y > end - 80);
    nav.classList.toggle('is-storm', storm && y <= end - 80);
    bar.classList.toggle('is-on', y > end - innerHeight * 0.4 && estimate.getBoundingClientRect().top > innerHeight * 0.5);
  };

  if (RM) {
    fontsReady.then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    window.__ready = fontsReady;
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  /* ================= the scene ================= */
  /* every layer rises and grows by its depth, so near things travel furthest */
  const layers = $$('.layer[data-depth]');
  const H = () => $('.scene__view').offsetHeight;
  const copyA = $('.scene__copy--a'), copyB = $('.scene__copy--b');
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.scene__view', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.4), pin: true, scrub: true, invalidateOnRefresh: true,
      onUpdate: s => {
        scene.classList.toggle('is-wet', s.progress > 0.38);
        storm = s.progress > 0.3;
        onScroll(s.scroll());
      }
    }
  });
  layers.forEach(l => {
    const d = Number(l.dataset.depth);
    tl.to(l, { y: () => -H() * 0.15 * Math.min(d, 0.8), scale: 1 + d * 0.13, transformOrigin: '50% 100%', duration: 1 }, 0);
  });
  tl.to('.l-sun path', { y: 260, duration: 0.55 }, 0)
    .to(copyA, { y: () => -H() * 0.22, autoAlpha: 0, duration: 0.22 }, 0.06)
    .fromTo('.l-storm', { y: 0, yPercent: -62 }, { y: 0, yPercent: -30, duration: 0.36 }, 0.1)
    .to('.sky--storm', { opacity: 1, duration: 0.28 }, 0.16)
    .fromTo('.l-far, .l-mid, .l-town, .l-front', { filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(0.62) saturate(0.8)', duration: 0.3 }, 0.18)
    .to('.l-clouds, .l-sun', { opacity: 0, duration: 0.2 }, 0.26)
    .to('.rain', { opacity: 1, duration: 0.14 }, 0.36)
    .fromTo(copyB, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.16, immediateRender: false }, 0.44)
    .to({}, { duration: 0.2 }, 0.8);
  const st = tl.scrollTrigger;
  window.__sceneEnd = () => st.end;
  window.__sceneTo = p => lenis.scrollTo(st.start + p * (st.end - st.start), { immediate: true, force: true });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -50 });
  }));

  /* ---------- reveals below ---------- */
  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 80%' } }, extra));
  $$('.head').forEach(h => up(h.children, h));
  up('.kinds li', '.kinds');
  $$('.draw').forEach(svg => ScrollTrigger.create({ trigger: svg, start: 'top 82%', once: true, onEnter: () => svg.classList.add('is-drawn') }));
  $$('.shot').forEach(f => {
    gsap.from($('img', f), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 85%' } });
    up($('figcaption', f), f, { y: 16, delay: 0.8 });
  });
  gsap.matchMedia().add('(min-width: 900px)', () => {
    gsap.fromTo('.shot--b', { y: 60 }, { y: -50, ease: 'none', scrollTrigger: { trigger: '.shots', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.path__line path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.path', start: 'top 85%', end: 'top 35%', scrub: true } });
  up('.path li', '.path ol');
  up('.quotes figure', '.quotes');
  up('.form', '.estimate');

  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    onScroll(scroll);
    const past = scroll > st.end + 200;
    if (past && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2 || !past) nav.classList.remove('is-hidden');
    lastSY = scroll;
  });

  /* ================= intro: line draw ================= */
  window.__ready = new Promise(resolve => {
    fontsReady.then(() => {
      const delays = { 'l-far': 0, 'l-mid': 0.15, 'l-town': 0.3, 'l-front': 0.45, 'l-sun': 0.5, 'l-clouds': 0.6 };
      const draw = gsap.timeline({ onComplete: () => { root.classList.add('is-set'); gsap.set('.layer path[pathLength], .layer .nl', { clearProps: 'strokeDashoffset,fillOpacity,opacity' }); } });
      Object.entries(delays).forEach(([name, d]) => {
        const paths = $$('.' + name + ' path[pathLength]');
        draw.to(paths, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, d)
          .to(paths, { fillOpacity: 1, duration: 0.8 }, d + 1.1);
      });
      draw.to('.layer .nl', { opacity: 1, duration: 0.8 }, 1.6);
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.from(Array.from(copyA.children), { y: 34, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', delay: 0.9 });
      gsap.from('.nav', { opacity: 0, duration: 0.9, delay: 1 });
      setTimeout(() => { lenis.start(); resolve(); }, 2500);
    });
  });
})();
