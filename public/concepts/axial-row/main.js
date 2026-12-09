/* Axial Row Chiropractic: spotlight-in hero, flashlight X-ray of the spine, text scramble, spine rail */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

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

  /* ================= SKELETON (SVG, viewBox 1500x1000, same crop as the photo) ================= */
  // spine centre line measured on the photo: [y, x]
  const SP = [[150, 748], [192, 752], [250, 757], [330, 763], [400, 770], [480, 779], [560, 788], [640, 799], [700, 805], [800, 806]];
  const spineX = y => {
    if (y <= SP[0][0]) return SP[0][1];
    for (let i = 1; i < SP.length; i++) if (y <= SP[i][0]) { const [y0, x0] = SP[i - 1], [y1, x1] = SP[i]; return lerp(x0, x1, (y - y0) / (y1 - y0)); }
    return SP[SP.length - 1][1];
  };
  // 24 vertebrae: name, top, bottom, width
  const VERT = [];
  const band = (pre, n, y0, y1, w0, w1) => { const h = (y1 - y0) / n; for (let i = 0; i < n; i++) VERT.push({ id: pre + (i + 1), region: pre, y0: y0 + h * i, y1: y0 + h * (i + 1), w: lerp(w0, w1, i / Math.max(1, n - 1)) }); };
  band('C', 7, 190, 264, 34, 44);
  band('T', 12, 266, 562, 46, 56);
  band('L', 5, 564, 702, 64, 74);
  const REGION = { C: 'cervical', T: 'thoracic', L: 'lumbar' };

  function buildSkeleton(svg) {
    const P = [];
    const f = n => n.toFixed(1);
    // skull base
    P.push(`<path class="bone--soft" d="M690 176 C676 120 706 66 748 64 C792 66 822 118 808 176 C792 196 706 196 690 176 Z"/>`);
    P.push(`<path class="bone" d="M712 182 C730 196 770 196 788 182" fill="none"/>`);
    // shoulder blades
    const scap = (s) => {
      const c = 782, m = x => c + (x - c) * s;
      return `<path class="bone--soft" d="M${m(708)} 300 Q${m(660)} 282 ${m(612)} 284 Q${m(620)} 330 ${m(648)} 392 Q${m(672)} 446 ${m(694)} 474 Q${m(704)} 380 ${m(708)} 300 Z"/>` +
        `<path class="bone" d="M${m(704)} 320 Q${m(656)} 302 ${m(606)} 292" fill="none"/>`;
    };
    P.push(scap(1), scap(-1));
    // upper arms and forearms
    const limb = (x1, y1, x2, y2, w) => `<line class="rib" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/><line class="rib--edge" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    P.push(`<circle class="bone--soft" cx="592" cy="300" r="26"/><circle class="bone--soft" cx="962" cy="290" r="26"/>`);
    P.push(limb(588, 320, 506, 548, 16), limb(966, 312, 1052, 536, 16));
    P.push(limb(506, 566, 584, 770, 7), limb(520, 560, 600, 764, 6), limb(1052, 552, 960, 752, 7), limb(1038, 548, 944, 748, 6));
    // ribs (12 pairs) from the thoracic vertebrae
    VERT.filter(v => v.region === 'T').forEach((v, i) => {
      const y = (v.y0 + v.y1) / 2, x = spineX(y);
      // ribs leave the spine, rise a touch over the transverse process, then sweep out and down
      const reach = i < 6 ? lerp(84, 172, i / 5) : lerp(176, 96, (i - 6) / 5);
      const drop = 34 + Math.min(i, 6) * 6 - Math.max(0, i - 7) * 9;
      [1, -1].forEach(s => {
        const sx = x + s * (v.w * 0.5 + 2);
        const d = `M${f(sx)} ${f(y)} C${f(x + s * reach * 0.42)} ${f(y - 10)} ${f(x + s * reach * 0.86)} ${f(y + drop * 0.25)} ${f(x + s * reach)} ${f(y + drop * 0.85)} S${f(x + s * reach * 0.88)} ${f(y + drop * 1.9)} ${f(x + s * reach * 0.66)} ${f(y + drop * 2.3)}`;
        P.push(`<path class="rib" d="${d}"/><path class="rib--edge" d="${d}"/>`);
      });
    });
    // vertebrae: body plus side wings plus spinous tip
    VERT.forEach(v => {
      const y = (v.y0 + v.y1) / 2, h = (v.y1 - v.y0) * 0.78, x = spineX(y), w = v.w;
      P.push(`<rect class="bone" x="${f(x - w * 0.32)}" y="${f(y - h / 2)}" width="${f(w * 0.64)}" height="${f(h)}" rx="${f(Math.min(6, h / 3))}"/>`);
      P.push(`<path class="bone--soft" d="M${f(x - w * 0.32)} ${f(y - h * 0.2)} L${f(x - w * 0.62)} ${f(y - h * 0.05)} L${f(x - w * 0.32)} ${f(y + h * 0.18)} Z M${f(x + w * 0.32)} ${f(y - h * 0.2)} L${f(x + w * 0.62)} ${f(y - h * 0.05)} L${f(x + w * 0.32)} ${f(y + h * 0.18)} Z"/>`);
      P.push(`<path class="bone" d="M${f(x - 4)} ${f(y + h * 0.1)} L${f(x)} ${f(y + h * 0.62)} L${f(x + 4)} ${f(y + h * 0.1)}" fill="none"/>`);
    });
    // sacrum and pelvis
    const sx = spineX(706);
    P.push(`<path class="bone" d="M${sx - 40} 706 Q${sx} 698 ${sx + 40} 706 Q${sx + 30} 760 ${sx} 812 Q${sx - 30} 760 ${sx - 40} 706 Z"/>`);
    for (let i = 0; i < 4; i++) { const yy = 722 + i * 20, dx = 22 - i * 4; P.push(`<circle class="bone--soft" cx="${sx - dx}" cy="${yy}" r="4"/><circle class="bone--soft" cx="${sx + dx}" cy="${yy}" r="4"/>`); }
    const ilium = s => { const m = x => sx + (x - sx) * s; return `<path class="bone--soft" d="M${m(sx - 40)} 712 Q${m(sx - 90)} 668 ${m(sx - 150)} 664 Q${m(sx - 196)} 670 ${m(sx - 168)} 716 Q${m(sx - 140)} 772 ${m(sx - 70)} 806 Q${m(sx - 40)} 770 ${m(sx - 40)} 712 Z"/>`; };
    P.push(ilium(1), ilium(-1));
    // labels with leader lines (kept close to the spine so they survive the phone crop)
    const lab = (txt, sub, lx, ly, tx, ty, anchor) => `<path class="lead" d="M${lx} ${ly} L${tx + (anchor === 'end' ? 8 : -8)} ${ty - 5}"/><text class="lbl" x="${tx}" y="${ty}" text-anchor="${anchor}">${txt}</text><text class="lbl lbl--sm" x="${tx}" y="${ty + 18}" text-anchor="${anchor}">${sub}</text>`;
    P.push(lab('C1-C7', 'cervical', spineX(228) - 22, 228, 676, 236, 'end'));
    P.push(lab('T1-T12', 'thoracic', spineX(400) + 30, 400, 872, 372, 'start'));
    P.push(lab('L1-L5', 'lumbar', spineX(630) - 36, 630, 700, 610, 'end'));
    P.push(lab('Sacrum', 'five fused', sx + 28, 760, 864, 790, 'start'));
    svg.innerHTML = P.join('');
  }
  buildSkeleton($('.xr__bones'));

  /* ================= FLASHLIGHT ================= */
  const hero = $('.hero'), ray = $('.xr__ray'), base = $('.xr__base'), hudV = $('.hud__v');
  let W = innerWidth, H = hero.clientHeight;
  const fit = () => { const s = Math.max(W / 1500, H / 1000); return { s, ox: (W - 1500 * s) / 2, oy: (H - 1000 * s) / 2 }; };
  const toScreen = (vx, vy) => { const { s, ox, oy } = fit(); return [ox + vx * s, oy + vy * s]; };
  const toVB = (px, py) => { const { s, ox, oy } = fit(); return [(px - ox) / s, (py - oy) / s]; };
  const L = { x: 0, y: 0, tx: 0, ty: 0, r: 0, R: 0, manual: false, lastInput: -10, autoT: 0 };
  const radius = () => Math.max(118, Math.min(W, H) * 0.22);
  const resize = () => { W = innerWidth; H = hero.clientHeight; L.R = radius(); };
  resize();
  [L.x, L.y] = toScreen(spineX(330), 330); L.tx = L.x; L.ty = L.y;

  function readout(px, py) {
    const [vx, vy] = toVB(px, py);
    const dx = vx - spineX(vy);
    if (vy < 186 && Math.abs(vx - 748) < 90) return 'Skull base';
    if (vy > 702 && vy < 820 && Math.abs(dx) < 60) return 'Sacrum';
    if (vy > 660 && vy < 820 && Math.abs(dx) < 200) return 'Pelvis, ilium';
    if (Math.abs(dx) < 46) { const v = VERT.find(q => vy >= q.y0 - 2 && vy <= q.y1 + 2); if (v) return `${v.id} ${REGION[v.region]}`; }
    if (vy > 280 && vy < 480 && Math.abs(dx) > 70 && Math.abs(dx) < 190) return 'Shoulder blade';
    if (vy > 266 && vy < 610 && Math.abs(dx) < 200) { const v = VERT.filter(q => q.region === 'T').reduce((b, q) => Math.abs((q.y0 + q.y1) / 2 - vy + 20) < Math.abs((b.y0 + b.y1) / 2 - vy + 20) ? q : b); return `Rib ${v.id.slice(1)}`; }
    if (Math.abs(dx) < 330 && vy > 260 && vy < 800) return 'Arm';
    return 'Soft tissue';
  }
  let lastRead = '';
  function paint() {
    ray.style.setProperty('--x', L.x.toFixed(1) + 'px');
    ray.style.setProperty('--y', L.y.toFixed(1) + 'px');
    ray.style.setProperty('--r', L.r.toFixed(1) + 'px');
    const r = readout(L.x, L.y);
    if (r !== lastRead) { hudV.textContent = r; lastRead = r; }
  }
  paint();

  const now = () => performance.now() / 1000;
  function autoTarget(t) {
    // down the spine and back over 10 s, with a small sway
    const k = (1 - Math.cos(t * Math.PI * 2 / 10)) / 2;
    const vy = lerp(210, 740, k), vx = spineX(vy) + Math.sin(t * 1.4) * 34;
    return toScreen(vx, vy);
  }
  let heroOn = true;
  function tick() {
    if (!heroOn) return;
    const t = now();
    if (!L.manual && t - L.lastInput > 2.5 && !RM) { [L.tx, L.ty] = autoTarget((L.autoT += 1 / 60)); }
    L.x += (L.tx - L.x) * 0.12; L.y += (L.ty - L.y) * 0.12;
    paint();
  }

  if (!RM && window.gsap) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' || e.buttons) { L.tx = e.clientX; L.ty = e.clientY - hero.getBoundingClientRect().top; L.lastInput = now(); L.manual = true; }
    });
    hero.addEventListener('pointerdown', e => { L.tx = e.clientX; L.ty = e.clientY - hero.getBoundingClientRect().top; L.lastInput = now(); L.manual = true; });
    const release = () => { L.manual = false; L.lastInput = now(); };
    hero.addEventListener('pointerleave', release);
    hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') release(); });
    hero.addEventListener('pointercancel', release);
  }

  /* reduced motion or no GSAP: the light sits still on the mid spine */
  if (RM || !window.gsap) {
    L.r = L.R;
    const place = () => { resize(); [L.x, L.y] = toScreen(spineX(420), 420); L.r = L.R; paint(); };
    place(); addEventListener('resize', place);
    root.classList.add('is-in');
    window.__ready = Promise.resolve();
    return;
  }

  /* ================= scroll and motion ================= */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(tick);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));
  addEventListener('resize', () => { const full = L.r >= L.R - 1; resize(); if (full) L.r = L.R; });
  ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onToggle: s => { heroOn = s.isActive; } });

  window.__lightTo = (x, y, dur = 1) => {
    L.manual = true;
    gsap.to(L, { tx: x, ty: y, duration: dur, ease: 'sine.inOut', onUpdate: () => { L.lastInput = now(); }, onComplete: () => { L.manual = false; L.lastInput = now(); } });
  };

  /* ---------- text scramble ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-+';
  function scramble(el, dur = 0.7) {
    const text = el.dataset.text || (el.dataset.text = el.textContent);
    if (el._sc) el._sc.kill();
    const o = { p: 0 };
    el._sc = gsap.to(o, {
      p: 1, duration: dur, ease: 'none',
      onUpdate: () => {
        const n = Math.floor(o.p * text.length);
        let s = text.slice(0, n);
        for (let i = n; i < text.length; i++) s += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        el.textContent = s;
      },
      onComplete: () => { el.textContent = text; }
    });
  }
  $$('.row').forEach(r => r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') scramble(r.querySelector('.row__t'), 0.5); }));
  $$('.scr').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => scramble(el, 0.9) }));

  /* ---------- spine rail (24 ticks) ---------- */
  const rail = $('.rail');
  rail.innerHTML = '<i></i>'.repeat(24);
  const ticks = $$('i', rail);
  ScrollTrigger.create({
    trigger: '.steps', start: 'top 70%', end: 'bottom 60%',
    onUpdate: s => { const n = Math.round(s.progress * 24); ticks.forEach((t, i) => t.classList.toggle('is-on', i < n)); }
  });

  /* ---------- nav and bar ---------- */
  const nav = $('.nav'), bar = $('.bar');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-solid', scroll > hero.offsetHeight - 70);
    if (scroll > 80 && scroll > lastY + 2) nav.classList.add('is-hidden');
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    const book = $('#book').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > hero.offsetHeight * 0.8 && book > innerHeight * 0.4);
    lastY = scroll;
  });

  /* ---------- reveals ---------- */
  gsap.from('.intro__big', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.intro', start: 'top 75%' } });
  gsap.from('.intro__cols p', { y: 30, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.intro__cols', start: 'top 85%' } });
  gsap.from('.care__head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.care', start: 'top 75%' } });
  gsap.from('.row', { y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.rows', start: 'top 85%' } });
  gsap.from('.steps li', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
  gsap.from('.q', { y: 40, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.book .h2', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 75%' } });
  gsap.from('.foot__word', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  /* ---------- spotlight in ---------- */
  const heroImg = $('.xr__base .xr__img');
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('500 60px "Martian Mono"'), document.fonts.load('400 16px "Hanken Grotesk"')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const imgReady = heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve();
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      resize();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .fromTo(base, { opacity: 0 }, { opacity: 0.34, duration: 2.2, ease: 'power2.out' }, 0.5)
        .fromTo(L, { r: 0 }, { r: () => L.R, duration: 1.6, ease: 'expo.out' }, 0.1)
        .from('.hero__title', { y: 24, duration: 1.4, ease: 'expo.out' }, 0.2)
        .from('.hero .eyebrow, .hero__text, .hero__row, .hud, .nav', { y: 14, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.6);
    });
  });
})();
