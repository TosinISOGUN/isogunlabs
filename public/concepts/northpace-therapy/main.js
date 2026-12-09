/* Northpace Sports Therapy: split-vertical reveal, marquees that take their speed and lean from the scroll, a scoreboard footer */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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

  /* ---------- scoreboard: Leeds time and whether the room is open ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const clock = $('.clock'), status = $('.status');
  function tick() {
    const p = Object.fromEntries(fmt.formatToParts(new Date()).map(x => [x.type, x.value]));
    const day = DAYS.indexOf(p.weekday), mins = Number(p.hour) * 60 + Number(p.minute);
    const open = day >= 1 && day <= 5 ? mins >= 420 && mins < 1200 : day === 6 ? mins >= 480 && mins < 840 : false;
    clock.textContent = `${p.hour}:${p.minute}`;
    status.textContent = open ? 'Open now' : 'Closed now';
    status.classList.toggle('is-open', open);
    $$('.fix li').forEach(li => li.classList.toggle('is-today', li.dataset.days.split(',').includes(String(day))));
  }
  tick(); setInterval(tick, 20000);

  /* ---------- ready gates ---------- */
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('900 100px Archivo'), document.fonts.load('400 17px Archivo'), document.fonts.load('500 14px "Plex Mono"')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const heroImg = $('.box__img img');
  const imgReady = Promise.race([heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  const nav = $('.nav'), bar = $('.bar'), booking = $('#book');
  const onScroll = y => {
    nav.classList.toggle('is-solid', y > 20);
    bar.classList.toggle('is-on', y > innerHeight * 0.8 && booking.getBoundingClientRect().top > innerHeight * 0.5);
  };

  if (RM) {
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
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

  /* ================= VELOCITY MARQUEE ================= */
  const rows = $$('.mq').map(el => {
    const track = $('.mq__track', el), set = $('.mq__set', el);
    return { el, track, set, speed: Number(el.dataset.speed), x: 0, w: 0, on: false, hold: false };
  });
  function measure() {
    rows.forEach(r => {
      r.w = r.set.offsetWidth;
      if (!r.w) return;
      const need = Math.ceil(innerWidth / r.w) + 2;
      while (r.track.children.length < need) r.track.appendChild(r.set.cloneNode(true));
    });
  }
  const io = new IntersectionObserver(es => es.forEach(e => { rows.find(r => r.el === e.target).on = e.isIntersecting; }), { rootMargin: '100px' });
  rows.forEach(r => {
    io.observe(r.el);
    r.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') r.hold = true; });
    r.el.addEventListener('pointerleave', () => { r.hold = false; });
  });

  let velocity = 0, smooth = 0, dir = 1, shown = -1;
  lenis.on('scroll', l => { velocity = l.velocity; if (Math.abs(l.velocity) > 0.5) dir = l.velocity > 0 ? 1 : -1; });
  const paceNum = $('.band__pace b'), paceBar = $('.band__pace em');
  gsap.ticker.add((time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    smooth += (velocity - smooth) * Math.min(1, dt * 7);
    velocity *= Math.max(0, 1 - dt * 6);
    const boost = Math.min(Math.abs(smooth) * 22, 1500);
    const lean = clamp(-smooth * 0.35, -12, 12);
    rows.forEach(r => {
      if (!r.on || !r.w) return;
      const px = (70 + boost) * Math.abs(r.speed) * (r.hold ? 0.12 : 1);
      r.x = (r.x - px * Math.sign(r.speed) * dir * dt) % r.w;
      if (r.x > 0) r.x -= r.w;
      r.track.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0) skewX(${lean.toFixed(2)}deg)`;
    });
    const pace = Math.round(Math.min(999, Math.abs(smooth) * 9));
    if (pace !== shown) { shown = pace; paceNum.textContent = String(pace).padStart(3, '0'); paceBar.style.transform = `scaleX(${Math.min(1, pace / 600).toFixed(3)})`; }
  });
  window.__burst = v => { velocity = v; smooth = v; };

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.5, offset: id === '#top' ? 0 : -60 });
  }));

  /* ---------- reveals ---------- */
  const up = (targets, trigger, extra) => gsap.from(targets, Object.assign({ y: 50, opacity: 0, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger, start: 'top 82%' } }, extra));
  $$('.head').forEach(h => up(h.children, h));
  /* each photo opens from a vertical seam, echoing the intro */
  $$('.cell figure').forEach(f => gsap.from(f, { clipPath: 'inset(0% 50% 0% 50%)', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 84%' } }));
  $$('.cell > div').forEach(d => up(d.children, d));
  gsap.from('.splits li', { clipPath: 'inset(-20px 100% 0% -20px)', duration: 0.9, stagger: 0.22, ease: 'power3.out', scrollTrigger: { trigger: '.splits', start: 'top 78%' } });
  up('.quotes figure', '.quotes');
  up('.bookbox', '.booking');
  up('.board__top > div, .board__mid > div', '.board', { y: 30 });

  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    onScroll(scroll);
    if (scroll > innerHeight && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    lastSY = scroll;
  });

  /* ================= intro: split vertical ================= */
  const split = $('.split');
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      measure();
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { split.classList.add('is-done'); lenis.start(); resolve(); } })
        .from('.split b', { yPercent: 60, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0)
        .to('.split__l', { yPercent: -101, duration: 1, ease: 'expo.inOut' }, 0.65)
        .to('.split__r', { yPercent: 101, duration: 1, ease: 'expo.inOut' }, 0.65)
        .from('.box__img img', { scale: 1.3, duration: 1.8, ease: 'expo.out' }, 0.9)
        .from('.box__copy > *', { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 1.1)
        .from('.box__cells li', { y: 24, opacity: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out' }, 1.35);
    });
  });
  addEventListener('resize', measure);
})();
