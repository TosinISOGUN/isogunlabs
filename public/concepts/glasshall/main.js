/* Glasshall Strength Club: counter preloader, glass shatter stage, support effects */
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
  const setMenu = (open) => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- form (nothing is sent) ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    $('.form__ok').hidden = false;
    form.querySelector('button').disabled = true;
  });

  if (RM || !window.gsap) { window.__ready = Promise.resolve(); return; }

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));

  /* ---------- nav and phone bar ---------- */
  const nav = $('.nav'), bar = $('.bar');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    const stageEnd = window.__stageEnd ? window.__stageEnd() - 10 : innerHeight * 1.6;
    nav.classList.toggle('is-solid', scroll > stageEnd);
    nav.classList.toggle('is-hidden', scroll > stageEnd && scroll > lastY + 2);
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    const visit = $('#visit').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > stageEnd + innerHeight * 0.6 && visit > innerHeight * 0.4);
    lastY = scroll;
  });

  /* ================= GLASS SHATTER ================= */
  const stage = $('.stage'), pane = $('.pane'), paneImg = $('.pane__img');
  const canvas = $('.shards'), ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, composite = null, shards = [], rays = [], rings = 0, R = 0;
  let impact = { x: 0.5, y: 0.56 };
  let progress = 0;

  function mulberry(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const STRETCH = [[50, 'ultra-condensed'], [62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded']];
  function stretchKeyword(v) {
    const n = parseFloat(v); if (isNaN(n)) return 'normal';
    return STRETCH.reduce((best, s) => Math.abs(s[0] - n) < Math.abs(best[0] - n) ? s : best)[1];
  }

  function drawTextLike(g, el) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('fontStretch' in g) g.fontStretch = stretchKeyword(cs.fontStretch);
    if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    g.fillStyle = cs.color;
    g.textBaseline = 'alphabetic';
    let text = el.textContent.trim();
    if (cs.textTransform === 'uppercase') text = text.toUpperCase();
    const m = g.measureText(text);
    const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    const lh = parseFloat(cs.lineHeight) || (asc + desc);
    const y = r.top - sr.top + (lh - (asc + desc)) / 2 + asc;
    g.fillText(text, r.left - sr.left, y);
  }

  function buildComposite() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    const iw = paneImg.naturalWidth, ih = paneImg.naturalHeight;
    const s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s;
    g.drawImage(paneImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(17,19,15,.35)'); gr.addColorStop(0.3, 'rgba(17,19,15,0)');
    gr.addColorStop(0.55, 'rgba(17,19,15,0)'); gr.addColorStop(1, 'rgba(17,19,15,.8)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    drawTextLike(g, $('.pane__line'));
    drawTextLike(g, $('.pane__word'));
    composite = c;
  }

  function buildShards() {
    const rnd = mulberry(9091);
    const cx = impact.x * W, cy = impact.y * H;
    R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.04;
    const n = W < 700 ? 11 : 15;
    rings = W < 700 ? 4 : 5;
    const off = rnd() * Math.PI * 2;
    rays = [];
    for (let i = 0; i < n; i++) {
      const a = off + ((i + (rnd() - 0.5) * 0.55) / n) * Math.PI * 2;
      const pts = [[cx, cy]];
      for (let j = 1; j <= rings; j++) {
        const base = R * Math.pow(j / rings, 1.55);
        const r = j === rings ? R * 1.02 : base * (0.82 + rnd() * 0.36);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      rays.push(pts);
    }
    const polys = [];
    for (let i = 0; i < n; i++) {
      const A = rays[i], B = rays[(i + 1) % n];
      for (let j = 0; j < rings; j++) {
        if (j === 0) { polys.push({ pts: [A[0], B[1], A[1]], ring: 0 }); continue; }
        const q = [A[j], B[j], B[j + 1], A[j + 1]];
        if (rnd() < 0.55) {
          if (rnd() < 0.5) { polys.push({ pts: [q[0], q[1], q[2]], ring: j }); polys.push({ pts: [q[0], q[2], q[3]], ring: j }); }
          else { polys.push({ pts: [q[0], q[1], q[3]], ring: j }); polys.push({ pts: [q[1], q[2], q[3]], ring: j }); }
        } else polys.push({ pts: q, ring: j });
      }
    }
    shards = polys.map(p => {
      const xs = p.pts.map(v => v[0]), ys = p.pts.map(v => v[1]);
      const bx = Math.floor(Math.max(0, Math.min(...xs)) - 2), by = Math.floor(Math.max(0, Math.min(...ys)) - 2);
      const bx2 = Math.ceil(Math.min(W, Math.max(...xs)) + 2), by2 = Math.ceil(Math.min(H, Math.max(...ys)) + 2);
      const bw = Math.max(1, bx2 - bx), bh = Math.max(1, by2 - by);
      const sx = xs.reduce((a, b) => a + b, 0) / xs.length, sy = ys.reduce((a, b) => a + b, 0) / ys.length;
      const oc = document.createElement('canvas');
      oc.width = Math.ceil(bw * dpr); oc.height = Math.ceil(bh * dpr);
      const g = oc.getContext('2d');
      g.scale(dpr, dpr); g.translate(-bx, -by);
      g.beginPath(); p.pts.forEach((v, k) => k ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath();
      g.save(); g.clip();
      g.drawImage(composite, bx * dpr, by * dpr, bw * dpr, bh * dpr, bx, by, bw, bh);
      const sheen = g.createLinearGradient(bx, by, bx + bw, by + bh);
      sheen.addColorStop(0, 'rgba(255,255,255,.10)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(198,239,92,.06)');
      g.fillStyle = sheen; g.fillRect(bx, by, bw, bh);
      g.restore();
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
      const dx = sx - cx, dy = sy - cy, dist = Math.hypot(dx, dy) || 1;
      return {
        canvas: oc, bx, by, bw, bh, sx, sy,
        ux: dx / dist, uy: dy / dist, dist,
        ring: p.ring,
        delay: (p.ring / rings) * 0.26 + rnd() * 0.06,
        push: 0.35 + rnd() * 0.75,
        fall: 0.7 + rnd() * 0.7,
        spin: (rnd() - 0.5) * 2.8,
        flip: (rnd() - 0.5) * 7,
        z: rnd() * 0.75 - 0.2
      };
    }).sort((a, b) => a.z - b.z);
  }

  function drawCracks(cp) {
    const cx = impact.x * W, cy = impact.y * H;
    const reach = Math.pow(cp, 0.6) * R;
    ctx.lineCap = 'round';
    for (const pts of rays) {
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let j = 1; j < pts.length; j++) {
        const [x0, y0] = pts[j - 1], [x1, y1] = pts[j];
        const d0 = Math.hypot(x0 - cx, y0 - cy), d1 = Math.hypot(x1 - cx, y1 - cy);
        if (reach <= d0) break;
        const f = clamp((reach - d0) / (d1 - d0));
        ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
      }
      ctx.strokeStyle = 'rgba(10,12,9,.55)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.3; ctx.stroke();
    }
    for (let j = 1; j < rings; j++) {
      const rj = R * Math.pow(j / rings, 1.55);
      const a = clamp((reach - rj) / (R * 0.15));
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      for (let i = 0; i < rays.length; i++) {
        const A = rays[i][j], B = rays[(i + 1) % rays.length][j];
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
        ctx.strokeStyle = 'rgba(10,12,9,.5)'; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    const flash = cp < 0.35 ? (1 - cp / 0.35) : 0;
    if (flash > 0 && cp > 0) {
      const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.35);
      gl.addColorStop(0, `rgba(255,255,255,${0.55 * flash})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    }
  }

  const CRACK = 0.17;
  function render(p) {
    progress = p;
    if (!composite) return;
    const broken = p > 0.0005;
    stage.classList.toggle('is-broken', broken);
    if (!broken) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const cp = clamp(p / CRACK), sp = clamp((p - CRACK) / (1 - CRACK));
    if (sp <= 0) {
      const shake = Math.sin(cp * 46) * (1 - cp) * 5 * (cp > 0.02 ? 1 : 0);
      ctx.translate(shake, shake * 0.4);
      ctx.drawImage(composite, 0, 0, W, H);
      drawCracks(cp);
      return;
    }
    for (const s of shards) {
      const t = clamp((sp - s.delay) / 0.68);
      const e = Math.pow(t, 1.6);
      const gap = 3 + s.ring * 1.5;
      const dx = s.ux * (gap + e * (s.dist * 0.32 + W * 0.12) * s.push);
      const dy = s.uy * (gap + e * (s.dist * 0.32 + H * 0.08) * s.push) + e * e * H * 0.8 * s.fall;
      const sc = 1 + s.z * e;
      const fx = Math.cos(s.flip * e);
      const alpha = 1 - clamp((t - 0.72) / 0.28);
      if (alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.sx + dx, s.sy + dy);
      ctx.rotate(s.spin * e);
      ctx.scale(sc * (Math.abs(fx) < 0.12 ? 0.12 * Math.sign(fx || 1) : fx), sc);
      ctx.drawImage(s.canvas, s.bx - s.sx, s.by - s.sy, s.bw, s.bh);
      if (t > 0) {
        ctx.globalAlpha = alpha * 0.14 * Math.abs(Math.sin(s.flip * e));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(s.bx - s.sx, s.by - s.sy, s.bw, s.bh);
      }
      ctx.restore();
    }
  }

  let built = false;
  function build() {
    if (!paneImg.complete || !paneImg.naturalWidth) return;
    buildComposite();
    buildShards();
    built = true;
    render(progress);
  }

  function shatterAt(x, y, dur = 2.4) {
    if (progress > 0.001 || !built) return;
    const r = stage.getBoundingClientRect();
    impact = { x: clamp((x - r.left) / r.width, 0.15, 0.85), y: clamp((y - r.top) / r.height, 0.2, 0.85) };
    buildShards();
    lenis.scrollTo(stageST.end, { duration: dur, easing: t => 1 - (1 - t) * (1 - t) });
  }
  window.__shatterAt = shatterAt;
  stage.addEventListener('click', e => shatterAt(e.clientX, e.clientY));

  const st = { p: 0 };
  const stageTL = gsap.timeline({
    scrollTrigger: {
      trigger: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.6),
      pin: true, scrub: true, invalidateOnRefresh: true
    }
  });
  stageTL
    .to(st, { p: 1, duration: 1, ease: 'none', onUpdate: () => render(st.p) }, 0)
    .fromTo('.reveal__img', { scale: 1.14 }, { scale: 1, duration: 1, ease: 'none' }, 0)
    .from('.reveal__title span', { yPercent: 115, opacity: 0, stagger: 0.07, duration: 0.28, ease: 'power3.out' }, 0.5)
    .from('.reveal__text', { opacity: 0, y: 24, duration: 0.22, ease: 'power2.out' }, 0.72)
    .to({}, { duration: 0.18 });
  const stageST = stageTL.scrollTrigger;
  window.__stageEnd = () => stageST.end;

  let rT;
  ScrollTrigger.addEventListener('refresh', () => { if (!built) return; clearTimeout(rT); rT = setTimeout(build, 60); });

  /* ---------- training: image follows the pointer (desktop) ---------- */
  const follow = $('.follow');
  if (matchMedia('(hover: hover) and (min-width: 900px)').matches) {
    const qx = gsap.quickTo(follow, 'x', { duration: 0.55, ease: 'power3.out' });
    const qy = gsap.quickTo(follow, 'y', { duration: 0.55, ease: 'power3.out' });
    const qr = gsap.quickTo(follow, 'rotation', { duration: 0.6, ease: 'power3.out' });
    let px = 0;
    $('.tlist').addEventListener('pointermove', e => { qx(e.clientX + 40); qy(e.clientY); qr(clamp((e.clientX - px) * 0.6, -10, 10)); px = e.clientX; });
    $$('.tlist__row').forEach(row => {
      row.addEventListener('pointerenter', () => { follow.src = row.dataset.img; gsap.to(follow, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }); });
    });
    $('.tlist').addEventListener('pointerleave', () => gsap.to(follow, { opacity: 0, scale: 0.8, duration: 0.35 }));
  }
  gsap.from('.training .h-big', { yPercent: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.training', start: 'top 75%' } });
  $$('.tlist__row').forEach(row => gsap.from(row, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 88%' } }));

  /* ---------- velocity marquee ---------- */
  const track = $('.marquee__track');
  let mx = 0, skew = 0;
  gsap.ticker.add((time, dt) => {
    const v = lenis.velocity || 0;
    const half = track.scrollWidth / 2;
    mx -= (0.06 + Math.min(Math.abs(v), 60) * 0.02) * dt;
    if (half && mx <= -half) mx += half;
    skew += (clamp(-v * 0.35, -14, 14) - skew) * 0.12;
    track.style.transform = `translate3d(${mx}px,0,0) skewX(${skew}deg)`;
  });

  /* ---------- floor: horizontal rail ---------- */
  const rail = $('.floor__rail');
  gsap.to(rail, {
    x: () => -(rail.scrollWidth - innerWidth),
    ease: 'none',
    scrollTrigger: { trigger: '.floor', start: 'top top', end: () => '+=' + Math.max(1, rail.scrollWidth - innerWidth), pin: true, scrub: true, invalidateOnRefresh: true }
  });

  /* ---------- day clock ---------- */
  const timeEl = $('.day__time');
  $$('.day__list li').forEach(li => {
    ScrollTrigger.create({
      trigger: li, start: 'top 60%', end: 'bottom 60%',
      onToggle: self => {
        li.classList.toggle('is-on', self.isActive);
        if (self.isActive && timeEl.textContent !== li.dataset.time) {
          timeEl.textContent = li.dataset.time;
          gsap.fromTo(timeEl, { yPercent: 18, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
        }
      }
    });
  });

  /* ---------- small reveals ---------- */
  $$('.join .h-big, .tier, .quote, .visit .h-big').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.fromTo('.visit__img img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.visit', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- counter preloader, then go ---------- */
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('900 100px Anybody'), document.fonts.load('600 16px Figtree')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const imgReady = paneImg.decode ? paneImg.decode().catch(() => {}) : Promise.resolve();

  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      const count = $('.loader__count'), o = { v: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          $('.loader').remove();
          lenis.start();
          ScrollTrigger.refresh();
          (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => { build(); resolve(); }, { timeout: 800 });
        }
      });
      tl.to(o, { v: 100, duration: 0.85, ease: 'power2.inOut', onUpdate: () => { count.textContent = Math.round(o.v); } })
        .to('.loader__num', { opacity: 0, scale: 1.08, duration: 0.25, ease: 'power2.in' })
        .to('.loader__panel--a', { yPercent: -101, duration: 0.95, ease: 'expo.inOut' }, '<0.05')
        .to('.loader__panel--b', { yPercent: 101, duration: 0.95, ease: 'expo.inOut' }, '<')
        .from('.pane__img', { scale: 1.18, duration: 1.6, ease: 'expo.out' }, '<0.25')
        .from('.pane__word', { yPercent: 22, duration: 1.3, ease: 'expo.out' }, '<0.1')
        .from('.pane__line', { opacity: 0, y: 14, duration: 0.8, ease: 'expo.out' }, '<0.25')
        .from('.nav', { opacity: 0, y: -10, duration: 0.7, ease: 'expo.out' }, '<');
    });
  });
})();
