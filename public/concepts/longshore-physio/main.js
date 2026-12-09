/* Longshore Physio: curtain wipe, a sea swim scrubbed by scroll (frame sequence on canvas), a tide-table footer */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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

  /* ---------- tide table: mark today ---------- */
  const today = new Date().getDay();
  const dayCell = $(`.tide__days li[data-day="${today}"]`);
  dayCell.classList.add('is-today');
  dayCell.setAttribute('aria-current', 'date');
  $$('.tide__chart i')[(today + 6) % 7].classList.add('is-today');

  /* ---------- ready gates ---------- */
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('400 100px Instrument'), document.fonts.load('italic 400 100px Instrument'), document.fonts.load('400 17px Epilogue')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const poster = $('.swim__poster');
  const imgReady = Promise.race([poster.decode ? poster.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  const nav = $('.nav'), bar = $('.bar'), booking = $('#book'), swim = $('.swim');
  /* nav sits on the sky at the top of the swim, then turns solid once the swim has passed */
  const onScroll = y => {
    nav.classList.toggle('is-solid', y > swim.offsetTop + swim.offsetHeight - 90);
    bar.classList.toggle('is-on', y > swim.offsetHeight - innerHeight * 0.4 && booking.getBoundingClientRect().top > innerHeight * 0.5);
  };

  if (RM) {
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
    return;
  }

  /* ================= frame sequence ================= */
  const N = 112;
  const tall = matchMedia('(max-aspect-ratio: 3/4)').matches;
  const dir = tall ? 'frames/p/' : 'frames/w/';
  const canvas = $('.swim__canvas'), ctx = canvas.getContext('2d', { alpha: false });
  const frames = new Array(N);
  let want = 0, drawn = -1;

  function draw(force) {
    /* nearest frame already loaded */
    let i = -1;
    for (let d = 0; d < N; d++) {
      if (frames[want - d]) { i = want - d; break; }
      if (frames[want + d]) { i = want + d; break; }
    }
    if (i < 0 || (i === drawn && !force)) return;
    const img = frames[i], cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) * (tall ? 0.5 : 0.62), (ch - h) * 0.5, w, h);
    drawn = i;
    canvas.classList.add('is-on');
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw(true);
  }
  const load = i => new Promise(done => {
    if (frames[i]) return done();
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { frames[i] = img; if (Math.abs(i - want) < 8) draw(); done(); };
    img.onerror = () => done();
    img.src = dir + String(i + 1).padStart(3, '0') + '.webp';
  });
  /* coarse pass first so scrubbing works early, then fill in */
  async function loadAll() {
    const seen = new Set();
    for (const step of [8, 4, 2, 1]) {
      const batch = [];
      for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); batch.push(i); }
      for (let k = 0; k < batch.length; k += 6) await Promise.all(batch.slice(k, k + 6).map(load));
    }
  }
  size();
  addEventListener('resize', size);

  /* ================= scroll ================= */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  const hero = $('.swim__hero'), stages = $$('.stages li'), meter = $('.swim__meter b'), meterText = $('.swim__meter span');
  function swimTo(p) {
    want = Math.round(clamp(p / 0.96) * (N - 1));
    draw();
    meter.style.transform = `scaleX(${p.toFixed(3)})`;
    hero.classList.toggle('is-off', p > 0.08);
    const k = p < 0.12 ? -1 : Math.min(3, Math.floor((p - 0.12) / 0.22));
    stages.forEach((li, i) => li.classList.toggle('is-on', i === k));
    meterText.textContent = k < 0 ? 'Scroll to swim' : `Stroke ${k + 1} of 4`;
  }

  const pin = ScrollTrigger.create({
    trigger: '.swim__view', start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.4), pin: true,
    onUpdate: s => swimTo(s.progress)
  });
  window.__swimTo = p => lenis.scrollTo(pin.start + clamp(p) * (pin.end - pin.start), { immediate: true, force: true });
  window.__swimEnd = () => pin.end;

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -50 });
  }));

  /* ---------- reveals below the pin ---------- */
  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 80%' } }, extra));
  up('.head > *', '.head');
  $$('.card figure').forEach((f, i) => gsap.from(f, { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.3, delay: i * 0.12, ease: 'expo.inOut', scrollTrigger: { trigger: '.cards', start: 'top 80%' } }));
  up('.card h3, .card p', '.cards', { delay: 0.3 });
  gsap.from('.first__img', { clipPath: 'inset(0% 100% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.first', start: 'top 65%' } });
  up('.steps li', '.steps');
  $$('.quotes figure').forEach(f => up(f, f));
  up('.form', '.booking');
  gsap.from('.tide__chart', { clipPath: 'inset(-20px 100% -20px -20px)', duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: '.tide', start: 'top 85%' } });
  up('.tide__days li', '.tide', { y: 20, stagger: 0.07 });

  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    onScroll(scroll);
    const past = scroll > pin.end + 200;
    if (past && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2 || !past) nav.classList.remove('is-hidden');
    lastSY = scroll;
  });

  /* ================= intro: curtain wipe ================= */
  const curtain = $('.curtain');
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      size();
      gsap.timeline({ onComplete: () => { curtain.classList.add('is-done'); lenis.start(); resolve(); loadAll(); } })
        .from('.curtain b', { letterSpacing: '0.12em', duration: 0.9, ease: 'expo.out' }, 0)
        .to('.curtain b', { xPercent: 101, duration: 0.95, ease: 'expo.inOut' }, 0.55)
        .to('.curtain i', { xPercent: 101, duration: 0.95, ease: 'expo.inOut' }, 0.72)
        .from('.swim__media', { scale: 1.12, duration: 1.8, ease: 'expo.out' }, 0.8)
        .from('.swim__hero > *', { y: 46, opacity: 0, duration: 1.1, stagger: 0.09, ease: 'expo.out' }, 1.15)
        .from('.nav, .swim__meter', { opacity: 0, duration: 0.9 }, 1.4);
    });
  });
})();
