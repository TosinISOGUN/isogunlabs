(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  let lenis;
  if (!rm && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = window.__lenis = new window.Lenis({ lerp: .1 });
    lenis.on('scroll', () => ST && ST.update());
    gs.ticker.add(t => lenis.raf(t * 1000));
    gs.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    const y = t.getBoundingClientRect().top + scrollY;
    lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
  }));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- ways to train: one open at a time ---------- */
  const rows = $$('.row');
  rows.forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    rows.forEach(o => { const on = o === b && open; o.setAttribute('aria-expanded', on); $('#' + o.getAttribute('aria-controls')).hidden = !on; });
    ST && ST.refresh();
  }));

  /* ---------- floor hotspots ---------- */
  const spots = $$('.spot'), notes = $$('.spots li');
  const pick = i => { spots.forEach((s, j) => s.classList.toggle('on', j === i)); notes.forEach((n, j) => n.classList.toggle('on', j === i)); };
  spots.forEach((s, i) => { s.addEventListener('click', () => pick(i)); s.addEventListener('mouseenter', () => pick(i)); });

  /* ---------- booking ---------- */
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), when = $('[data-name="when"] [aria-pressed="true"]').textContent.toLowerCase().replace(/,.*/, '');
    const xp = $('[data-name="xp"] [aria-pressed="true"]').textContent;
    const start = { Never: 'We will start with the empty bar.', 'A little': 'We will start by watching your squat.', 'For years': 'Bring your numbers and we will talk program.' }[xp];
    $('#sent').textContent = n ? `Spot held, ${n}: ${when === 'saturday' ? 'a Saturday morning' : 'an ' + when + ' session'}. ${start} We will call to set the day.` : 'Add your first name and we will hold the spot.';
  });

  /* ---------- header ---------- */
  const top = $('.top'), hero = $('.hero');
  let lastY = scrollY;
  const head = () => {
    const y = scrollY, past = y > hero.offsetHeight - 70;
    top.classList.toggle('solid', past);
    top.classList.toggle('away', past && y > lastY + 2 && y > hero.offsetHeight + 200);
    if (y < lastY - 2) top.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();

  /* ---------- chalk: the video plays inside the letters ---------- */
  const cv = $('#chalkcv'), ctx = cv.getContext('2d'), vid = $('#chalkvid');
  const poster = new Image(); poster.src = 'img/chalk-poster.webp';
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d', { willReadFrequently: true });
  let W = 0, H = 0, dpr = 1, lines = [], size = 100, target = { x: 0, y: 0, s: 30 }, prog = 0;
  const hit = { k: 0, sh: 0, a: 1 };

  const layout = () => {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const words = W / H > .9 ? ['CHALK UP'] : ['CHALK', 'UP'];
    mctx.font = '400 100px Bowlby';
    const maxW = Math.max(...words.map(w => mctx.measureText(w).width));
    size = Math.min(W * .9 / maxW * 100, H * (words.length > 1 ? .36 : .5));
    const lh = size * .92, y0 = H / 2 - (words.length - 1) * lh / 2 + size * .36;
    lines = words.map((w, i) => ({ w, y: y0 + i * lh }));
    // find the thickest spot inside the letters to zoom into
    const q = .4; mask.width = Math.round(W * q); mask.height = Math.round(H * q);
    mctx.setTransform(q, 0, 0, q, 0, 0); mctx.clearRect(0, 0, W, H); paintText(mctx, 1, 0, 0, true); mctx.setTransform(1, 0, 0, 1, 0, 0);
    const d = mctx.getImageData(0, 0, mask.width, mask.height).data, mw = mask.width, mh = mask.height;
    const on = (x, y) => d[(y * mw + x) * 4 + 3] > 128;
    let best = 0;
    for (let y = 2; y < mh - 2; y += 2) for (let x = 2; x < mw - 2; x += 2) {
      if (!on(x, y)) continue;
      let l = x, rr = x, u = y, dn = y;
      while (l > 0 && on(l - 1, y)) l--; while (rr < mw - 1 && on(rr + 1, y)) rr++;
      while (u > 0 && on(x, u - 1)) u--; while (dn < mh - 1 && on(x, dn + 1)) dn++;
      let h = Math.min(x - l, rr - x, y - u, dn - y);
      const full = h => { for (let k = -1; k <= 1; k += .25) { const px = Math.round(x + k * h), py = Math.round(y + k * h); if (!on(px, Math.round(y - h)) || !on(px, Math.round(y + h)) || !on(Math.round(x - h), py) || !on(Math.round(x + h), py)) return false; } return true; };
      while (h > 3 && !full(h)) h *= .88;
      const sc = h - Math.hypot(x - mw / 2, y - mh / 2) * .02;
      if (sc > best) { best = sc; target = { x: x / q, y: y / q, s: Math.max(W, H) / 2 / (h / q) * 1.2 }; }
    }
  };
  function paintText(c, s, ox, oy, flat) {
    c.save();
    const e = flat ? 0 : zoomE(), tx = lerp(target.x, W / 2, e), ty = lerp(target.y, H / 2, e);
    c.translate(tx + ox, ty + oy); c.scale(s, s); c.translate(-target.x, -target.y);
    c.font = `400 ${size}px Bowlby`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    lines.forEach(l => c.fillText(l.w, W / 2, l.y));
    c.restore();
  }
  const zoomE = () => { const t = clamp((prog - .1) / .42, 0, 1); return t * t * t; };
  const cover = (src, sw, sh, extra) => {
    const sc = Math.max(W / sw, H / sh) * extra, dw = sw * sc, dh = sh * sc;
    ctx.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
  };
  const draw = () => {
    if (!W) return;
    const e = zoomE(), s = Math.exp(Math.log(target.s) * e) * (1 + hit.k);
    const jx = (Math.random() - .5) * hit.sh, jy = (Math.random() - .5) * hit.sh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = hit.a;
    ctx.fillStyle = '#000';
    // once the stem covers the screen, fill it plainly: at huge sizes the browser stops drawing the glyph
    if (s >= target.s / 1.2) ctx.fillRect(0, 0, W, H); else paintText(ctx, s, jx, jy);
    ctx.globalCompositeOperation = 'source-in';
    const live = vid.readyState >= 2 && !rm;
    if (live) cover(vid, vid.videoWidth, vid.videoHeight, 1 + e * .08); else if (poster.complete && poster.naturalWidth) cover(poster, poster.naturalWidth, poster.naturalHeight, 1);
    else { ctx.fillStyle = '#2b2b2a'; ctx.fillRect(0, 0, W, H); }
    const dark = clamp((prog - .5) / .14, 0, 1);
    if (dark) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(15,15,14,${.45 * dark})`; ctx.fillRect(0, 0, W, H); }
    ctx.globalCompositeOperation = 'destination-over';
    if (e < .6) { ctx.globalAlpha = hit.a * (1 - e / .6); ctx.fillStyle = '#d1271b'; paintText(ctx, s, jx + size * .05, jy + size * .05); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  };
  let running = false, visible = false;
  const loop = () => { draw(); if (visible && !rm) requestAnimationFrame(loop); else running = false; };
  const setChalk = p => {
    prog = p;
    const cap = clamp((p - .56) / .1, 0, 1);
    $('.chalk-cap').style.opacity = cap; $('.chalk-cap').style.transform = `translateY(${(1 - cap) * 40}px)`;
    $('.chalk-hint').style.opacity = 1 - clamp(p / .06, 0, 1);
    if (!running) draw();
  };
  window.__chalkTo = setChalk;
  new IntersectionObserver(es => es.forEach(en => {
    visible = en.isIntersecting;
    if (visible && !rm) {
      if (vid.preload !== 'auto') { vid.preload = 'auto'; vid.load(); }
      vid.play().catch(() => {});
      if (!running) { running = true; requestAnimationFrame(loop); }
    } else vid.pause();
  }), { rootMargin: '200px 0px' }).observe($('.chalk'));
  const fontsReady = document.fonts ? document.fonts.load('400 100px Bowlby') : Promise.resolve();
  fontsReady.then(() => (window.requestIdleCallback || setTimeout)(() => { layout(); draw(); }, { timeout: 1500 }));
  poster.onload = () => draw();
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 2 && Math.abs(cv.getBoundingClientRect().height - H) < 80) return; rw = innerWidth; layout(); draw(); });

  /* ---------- scroll effects: the pin first, then everything below it ---------- */
  if (!rm && gs && ST) {
    ST.create({ trigger: '.chalk', pin: '.chalk-stage', start: 'top top', end: () => '+=' + innerHeight * 3.4, onUpdate: s => setChalk(s.progress) });
    hit.a = 0;
    ST.create({ trigger: '.chalk', start: 'top 55%', once: true, onEnter: () => {
      gs.timeline()
        .fromTo(hit, { k: .45, a: 0 }, { k: 0, a: 1, duration: .32, ease: 'power4.in' })
        .fromTo(hit, { sh: 26 }, { sh: 0, duration: .55, ease: 'power2.out' });
    } });
    gs.from('.rack li', { x: 60, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.rack', start: 'top 82%' } });
    gs.from('.floor-pic', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: '.floor-pic', start: 'top 80%' } });
    gs.from('.log tbody tr', { opacity: 0, x: -24, stagger: .12, duration: .45, ease: 'power2.out', scrollTrigger: { trigger: '.log', start: 'top 75%' } });
    gs.fromTo('.tick path', { strokeDasharray: 200, strokeDashoffset: 200 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset', scrollTrigger: { trigger: '.log', start: 'top 45%' } });
    gs.from('.words figure', { y: 70, opacity: 0, stagger: .1, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.words', start: 'top 85%' } });
    gs.from('.mag', { y: -60, opacity: 0, stagger: .12, duration: .5, ease: 'bounce.out', scrollTrigger: { trigger: '.board', start: 'top 75%' } });
  } else setChalk(0);

  /* ---------- reveal: a counter loads the bar, then the loader splits open ---------- */
  const done = () => { root.classList.remove('loading'); window.__ready = true; ST && ST.refresh(); };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    if (rm || !gs || !root.classList.contains('loading') || scrollY > 60) { done(); return; }
    const svgns = 'http://www.w3.org/2000/svg', gl = $('.plates.l'), gr = $('.plates.r');
    const plates = [];
    for (let i = 0; i < 4; i++) {
      const pw = 22, ph = 124;
      const mk = (g, x) => { const r = document.createElementNS(svgns, 'rect'); r.setAttribute('x', x); r.setAttribute('y', 70 - ph / 2); r.setAttribute('width', pw); r.setAttribute('height', ph); r.setAttribute('rx', 3); if (i % 2) r.setAttribute('class', 'k'); g.appendChild(r); return r; };
      plates.push([mk(gl, 146 - (i + 1) * (pw + 2)), mk(gr, 456 + i * (pw + 2))]);
    }
    gs.set(plates.flat(), { opacity: 0 });
    const lb = $('#lb'), c = { v: 0 };
    let shown = 0;
    const steps = [135, 225, 315, 405];
    const tl = gs.timeline({ delay: .15 });
    tl.to(c, { v: 405, duration: 1.7, ease: 'power1.in', onUpdate: () => {
      lb.textContent = Math.round(c.v);
      while (shown < 4 && c.v >= steps[shown]) {
        const pair = plates[shown++];
        gs.fromTo(pair, { opacity: 0, scaleY: 1.25, transformOrigin: '50% 50%' }, { opacity: 1, scaleY: 1, duration: .18, ease: 'power3.in' });
        gs.fromTo('.load-in', { y: 0 }, { keyframes: [{ y: 7, duration: .05 }, { y: -4, duration: .06 }, { y: 0, duration: .08 }] });
      }
    } })
      .to('.load-num', { scale: 1.08, duration: .12, ease: 'power2.out' }, '+=.1')
      .to('.load-num', { scale: 1, duration: .2 })
      .to('.load-in', { opacity: 0, duration: .25 }, '+=.15')
      .to('.load-half.a', { yPercent: -100, duration: .75, ease: 'power4.inOut' }, '<.05')
      .to('.load-half.b', { yPercent: 100, duration: .75, ease: 'power4.inOut' }, '<')
      .from('.hero picture', { scale: 1.12, duration: 1.2, ease: 'power3.out' }, '<.1')
      .from('.hero h1 span', { y: 80, stagger: .07, duration: .7, ease: 'power3.out' }, '<.2')
      .from('.kicker, .lede, .cta', { y: 40, opacity: 0, stagger: .07, duration: .6, ease: 'power3.out' }, '<.1')
      .add(done);
  }).catch(done);
})();
