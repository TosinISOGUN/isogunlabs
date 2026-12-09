/* Saltwind Cuts: tile-assemble hero, cursor photo trail, menu rows */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const rand = (a, b) => a + Math.random() * (b - a);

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

  /* ================= PHOTO TRAIL ================= */
  const chair = $('.chair'), trail = $('.chair__trail');
  const SRC = Array.from({ length: 12 }, (_, i) => `img/t${String(i + 1).padStart(2, '0')}-900.webp`);
  const POOL = 14;
  const imgs = Array.from({ length: POOL }, (_, i) => {
    const im = document.createElement('img');
    im.alt = ''; im.decoding = 'async'; im.width = 900; im.height = 1200;
    trail.appendChild(im); return im;
  });

  if (RM || !window.gsap) {
    /* still scatter around the headline */
    const spots = [[14, 22, -8], [82, 18, 7], [8, 70, 5], [88, 72, -6], [30, 88, 4], [70, 90, -5]];
    spots.forEach(([x, y, r], i) => {
      const im = imgs[i]; im.src = SRC[i * 2];
      Object.assign(im.style, { left: x + '%', top: y + '%', transform: `translate(-50%, -50%) rotate(${r}deg) scale(.8)`, opacity: 1 });
    });
    imgs.slice(spots.length).forEach(im => im.remove());
    root.classList.add('is-in');
    window.__ready = Promise.resolve();
    return;
  }

  let srcI = 0, poolI = 0, z = 1, lastX = -999, lastY = -999, lastInput = -10, inView = false, loaded = false;
  const loadTrail = () => { if (loaded) return; loaded = true; SRC.forEach(s => { const p = new Image(); p.src = s; }); };
  const step = () => Math.max(70, innerWidth * 0.065);
  function spawn(x, y) {
    loadTrail();
    const im = imgs[poolI++ % POOL];
    gsap.killTweensOf(im);
    im.src = SRC[srcI++ % SRC.length];
    im.style.zIndex = ++z;
    const rot = rand(-14, 14);
    gsap.set(im, { x, y, xPercent: -50, yPercent: -50, rotation: rot * 0.4, scale: 0.4, opacity: 1 });
    gsap.timeline()
      .to(im, { scale: 1, rotation: rot, duration: 0.5, ease: 'back.out(1.7)' })
      .to(im, { y: y + rand(60, 120), rotation: rot * 1.6, scale: 0.86, opacity: 0, duration: 0.7, ease: 'power2.in' }, 0.85);
  }
  function moveTo(x, y) {
    if (Math.hypot(x - lastX, y - lastY) >= step()) { spawn(x, y); lastX = x; lastY = y; }
  }
  const local = (cx, cy) => { const r = chair.getBoundingClientRect(); return [cx - r.left, cy - r.top]; };
  chair.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; lastInput = performance.now(); moveTo(...local(e.clientX, e.clientY)); });
  chair.addEventListener('touchmove', e => { const t = e.touches[0]; if (!t) return; lastInput = performance.now(); moveTo(...local(t.clientX, t.clientY)); }, { passive: true });
  chair.addEventListener('touchstart', e => { const t = e.touches[0]; if (!t) return; lastInput = performance.now(); const [x, y] = local(t.clientX, t.clientY); spawn(x, y); lastX = x; lastY = y; }, { passive: true });

  /* idle: a looping path so the trail plays on its own */
  let autoT = 0;
  function idle() {
    if (!inView || performance.now() - lastInput < 1400) return;
    autoT += 1 / 60;
    const W = chair.clientWidth, H = chair.clientHeight;
    const x = W * (0.5 + 0.38 * Math.sin(autoT * 1.1)), y = H * (0.5 + 0.3 * Math.sin(autoT * 2.2 + 0.6));
    moveTo(x, y);
  }

  /* recorder hook: run the trail along a path (viewport px) */
  window.__trail = (pts, dur = 1.5) => {
    const o = { i: 0 };
    gsap.to(o, {
      i: pts.length - 1, duration: dur, ease: 'none',
      onUpdate: () => {
        const k = Math.floor(o.i), f = o.i - k, A = pts[k], B = pts[Math.min(k + 1, pts.length - 1)];
        lastInput = performance.now();
        moveTo(...local(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f));
      }
    });
  };

  /* ================= scroll ================= */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(idle);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -70 });
  }));

  ScrollTrigger.create({ trigger: chair, start: 'top 85%', end: 'bottom 15%', onToggle: s => { inView = s.isActive; if (s.isActive) loadTrail(); } });

  /* ---------- nav and bar ---------- */
  const nav = $('.nav'), bar = $('.bar');
  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-solid', scroll > 30);
    if (scroll > 120 && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    const v = $('#visit').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > innerHeight * 0.7 && v > innerHeight * 0.5);
    lastSY = scroll;
  });

  /* ---------- reveals ---------- */
  gsap.from('.chair__title', { yPercent: 18, scale: 0.92, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: chair, start: 'top 70%' } });
  gsap.from('.list__head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.list', start: 'top 75%' } });
  gsap.from('.item', { y: 40, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.items', start: 'top 85%' } });
  gsap.from('.list__sticker', { scale: 0, rotation: -40, duration: 1, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.list', start: 'top 70%' } });
  gsap.from('.how__fig--a', { y: 80, rotation: -10, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 70%' } });
  gsap.from('.how__fig--b', { y: 120, rotation: 12, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 70%' } });
  gsap.from('.how__copy > *', { y: 30, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 70%' } });
  gsap.from('.q', { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.visit .h2, .facts > div', { y: 30, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.visit', start: 'top 75%' } });
  gsap.from('.foot__word', { yPercent: 50, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 90%' } });

  /* ================= TILE ASSEMBLE ================= */
  const box = $('.hero__box'), heroImg = $('.hero__img'), tilesEl = $('.hero__tiles');
  function buildTiles() {
    const bw = box.clientWidth, bh = box.clientHeight;
    const portrait = bh > bw;
    const cols = portrait ? 4 : 6, rows = portrait ? 6 : 4;
    const iw = heroImg.naturalWidth || 1800, ih = heroImg.naturalHeight || 1200;
    const s = Math.max(bw / iw, bh / ih), gw = iw * s, gh = ih * s;
    const cs = getComputedStyle(heroImg).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const ox = (bw - gw) * (cs[0] || 0.5), oy = (bh - gh) * (isNaN(cs[1]) ? 0.5 : cs[1]);
    const tw = bw / cols, th = bh / rows, src = heroImg.currentSrc || heroImg.src;
    let html = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      html += `<i style="left:${(c * tw).toFixed(2)}px;top:${(r * th).toFixed(2)}px;width:${(tw + 0.6).toFixed(2)}px;height:${(th + 0.6).toFixed(2)}px;background-image:url('${src}');background-size:${gw.toFixed(1)}px ${gh.toFixed(1)}px;background-position:${(ox - c * tw).toFixed(1)}px ${(oy - r * th).toFixed(1)}px"></i>`;
    }
    tilesEl.innerHTML = html;
    return $$('i', tilesEl);
  }

  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('800 100px Syne'), document.fonts.load('400 16px Figtree')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const imgReady = heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve();
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      const tiles = buildTiles();
      heroImg.style.visibility = 'hidden';
      gsap.timeline({ onComplete: () => { heroImg.style.visibility = ''; tilesEl.innerHTML = ''; lenis.start(); resolve(); } })
        .from(tiles, {
          x: () => rand(-160, 160), y: () => rand(-140, 140), rotation: () => rand(-50, 50), scale: () => rand(0.2, 0.6), opacity: 0,
          duration: 1.15, ease: 'expo.out', stagger: { each: 0.035, from: 'random' }
        }, 0)
        .to(tiles, { borderRadius: 0, duration: 0.3 }, 1.2)
        .from('.hero__title', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.7)
        .from('.hero__place, .sticker, .hero__under > *', { y: 20, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'back.out(1.6)' }, 0.9);
    });
  });
})();
