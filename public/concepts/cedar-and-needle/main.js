/* Cedar and Needle: letter rise, and a line of words that trails the pointer (drifts in a slow figure eight when left alone) */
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

  /* ---------- splitting (keeps <em> and spaces) ---------- */
  function split(el, mode) {
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 1) { walk(n); return; }
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
          if (mode === 'chars') {
            for (const c of part) { const m = document.createElement('span'); m.className = 'ch'; const i = document.createElement('span'); i.textContent = c; m.appendChild(i); wd.appendChild(m); }
          } else {
            const m = document.createElement('span'); m.className = 'ch'; const i = document.createElement('span'); i.textContent = part; m.appendChild(i); wd.appendChild(m);
          }
          frag.appendChild(wd);
        });
        n.replaceWith(frag);
      });
    };
    walk(el);
    el.prepend(sr);
    return $$('.ch > span', el);
  }
  const heroChars = RM ? [] : split($('[data-rise]'), 'chars');
  const wordSets = RM ? [] : $$('[data-words]').map(el => ({ el, words: split(el, 'words') }));
  if (!RM) {
    gsap.set(heroChars, { yPercent: 115 });
    wordSets.forEach(s => gsap.set(s.words, { yPercent: 115 }));
  }

  /* ================= THE TRAIL ================= */
  const hero = $('.hero'), trail = $('.trail');
  const TEXT = 'breathe in · hold · breathe out · let it go · ';
  const chars = [];
  for (const c of TEXT) { const s = document.createElement('span'); s.textContent = c; if (c === '·') s.className = 'is-dot'; trail.appendChild(s); chars.push({ el: s, w: 10, h: 20 }); }
  /* the head of the line is the last letter, so the words read in the direction of travel */
  const order = chars.slice().reverse();
  let total = 0;
  function measure() {
    total = 0;
    chars.forEach(c => { c.w = c.el.offsetWidth || 10; c.h = c.el.offsetHeight || 20; total += c.w; });
  }

  let W = 1, H = 1;
  const size = () => { W = hero.clientWidth; H = hero.clientHeight; };
  const path = a => {
    const ax = Math.min(W * 0.4, 600), ay = Math.min(H * 0.34, 330);
    return [W / 2 + ax * Math.sin(a), H * 0.52 + ay * Math.sin(a * 2) * 0.55 + ay * 0.25 * Math.cos(a * 0.5)];
  };
  let pts = [], head = [0, 0], target = [0, 0], a = 0, lastMove = -1e9, pointerOn = false;
  function seed() {
    pts = [];
    for (let k = 0; k < 900; k++) pts.push(path(a - k * 0.004));
    head = pts[0].slice(); target = head.slice();
  }
  const setTarget = (cx, cy) => { const r = hero.getBoundingClientRect(); target = [cx - r.left, cy - r.top]; lastMove = performance.now(); };
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointerOn = true; setTarget(e.clientX, e.clientY); } });
  hero.addEventListener('pointerleave', () => { pointerOn = false; lastMove = performance.now() - 1500; });
  hero.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) setTarget(t.clientX, t.clientY); }, { passive: true });
  hero.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) setTarget(t.clientX, t.clientY); }, { passive: true });

  let manual = null;
  window.__trailTo = (x, y) => { manual = [x * W, y * H]; lastMove = performance.now(); };
  window.__trailFree = () => { manual = null; lastMove = -1e9; };

  function place() {
    /* walk back along the recorded path, one letter at a time */
    let seg = 0, segPos = 0, d = 0;
    const segLen = i => Math.hypot(pts[i][0] - pts[i + 1][0], pts[i][1] - pts[i + 1][1]);
    let L = pts.length > 1 ? segLen(0) : 1;
    for (const c of order) {
      const want = d + c.w / 2;
      while (segPos + L < want && seg < pts.length - 2) { segPos += L; seg++; L = segLen(seg); }
      const f = L > 0 ? Math.min(1, (want - segPos) / L) : 0;
      const p = pts[seg], q = pts[seg + 1];
      const x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
      const ang = Math.atan2(p[1] - q[1], p[0] - q[0]);
      c.el.style.transform = `translate3d(${(x - c.w / 2).toFixed(1)}px,${(y - c.h / 2).toFixed(1)}px,0) rotate(${ang.toFixed(3)}rad)`;
      d += c.w;
    }
  }

  let last = performance.now(), visible = true;
  function tick() {
    if (!visible) return;
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const idle = !manual && now - lastMove > 2600;
    if (idle) { a += dt * 0.32; target = path(a); }
    else if (manual) target = manual;
    const k = 1 - Math.exp(-dt * (idle ? 3.2 : 7));
    head[0] += (target[0] - head[0]) * k; head[1] += (target[1] - head[1]) * k;
    const p0 = pts[0];
    if (Math.hypot(head[0] - p0[0], head[1] - p0[1]) > 1.2) {
      pts.unshift([head[0], head[1]]);
      /* trim to what the words need */
      let len = 0, i = 0;
      for (; i < pts.length - 1 && len < total + 60; i++) len += Math.hypot(pts[i][0] - pts[i + 1][0], pts[i][1] - pts[i + 1][1]);
      if (pts.length > i + 2) pts.length = i + 2;
    }
    place();
  }
  /* when the pointer goes idle, pick up the figure eight near where the line already is */
  let wasIdle = true;
  function syncPath() {
    const idle = !manual && performance.now() - lastMove > 2600;
    if (idle && !wasIdle) {
      let best = a, bd = 1e9;
      for (let s = 0; s < 64; s++) { const t = a + s * (Math.PI * 2 / 64); const p = path(t); const dd = Math.hypot(p[0] - head[0], p[1] - head[1]); if (dd < bd) { bd = dd; best = t; } }
      a = best;
    }
    wasIdle = idle;
  }

  size();
  let lastW = innerWidth, rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - lastW) < 1 && Math.abs(H - hero.clientHeight) < 120) return; lastW = innerWidth; size(); measure(); seed(); }, 150); });

  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('360 100px Fraunces'), document.fonts.load('400 17px Manrope')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const arch = $('.hero__arch img');
  const imgReady = Promise.race([arch.decode ? arch.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const nav = $('.nav'), bar = $('.bar'), book = $('#book');

  if (RM) {
    trail.remove();
    Promise.all([fontsReady, imgReady]).then(() => root.classList.add('is-in'));
    addEventListener('scroll', () => {
      nav.classList.toggle('is-solid', scrollY > 40);
      bar.classList.toggle('is-on', scrollY > innerHeight * 0.8 && book.getBoundingClientRect().top > innerHeight * 0.5);
    }, { passive: true });
    window.__ready = Promise.all([fontsReady, imgReady]);
    return;
  }

  /* ================= scroll ================= */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -60 });
  }));

  ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: s => { visible = s.isActive; if (visible) last = performance.now(); } });

  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-solid', scroll > 40);
    if (scroll > innerHeight && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    bar.classList.toggle('is-on', scroll > innerHeight * 0.8 && book.getBoundingClientRect().top > innerHeight * 0.5);
    lastSY = scroll;
  });

  /* parallax and reveals */
  gsap.to('.hero__float--a', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__float--b', { yPercent: 50, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__arch img', { scale: 1.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  wordSets.forEach(({ el, words }) => gsap.to(words, { yPercent: 0, duration: 1.1, stagger: 0.035, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 82%' } }));
  gsap.from('.card', { y: 90, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: { trigger: '.care__grid', start: 'top 82%' } });
  gsap.from('.visit__img', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 18px 18px)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.visit', start: 'top 70%' } });
  gsap.from('.steps li', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
  gsap.fromTo('.room__img img', { yPercent: -16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.room', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.room__card', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.room__card', start: 'top 92%' } });
  gsap.from('.q', { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.words__grid', start: 'top 82%' } });
  gsap.from('.form', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 70%' } });
  gsap.from('.foot__card', { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  /* ================= intro: letter rise ================= */
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      size(); measure(); seed();
      gsap.ticker.add(() => { syncPath(); tick(); });
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .from('.hero__arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 14px 14px)', duration: 1.2, ease: 'expo.inOut' }, 0)
        .to(heroChars, { yPercent: 0, duration: 1.1, stagger: 0.028, ease: 'expo.out' }, 0.35)
        .from('.hero__tag', { y: 14, opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.6)
        .from('.hero__sub, .hero__row', { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' }, 0.9)
        .from('.hero__float', { y: 60, opacity: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out' }, 0.7)
        .from('.nav', { opacity: 0, duration: 0.9 }, 0.8);
    });
  });
})();
