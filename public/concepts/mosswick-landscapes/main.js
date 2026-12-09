(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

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

  /* ---------- the bed that grows ----------
     Every stem, leaf and flower has a window of scroll progress. setGrow(p) is a pure
     function of progress, so the scene scrubs backwards cleanly. */
  const NS = 'http://www.w3.org/2000/svg', bed = $('#bed');
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); (parent || bed).append(n); return n; };
  const els = [];
  const backOut = f => { const c = 1.7; return 1 + (c + 1) * (f - 1) ** 3 + c * (f - 1) ** 2; };
  const win = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const q = (a, c, b, u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const qd = (a, c, b, u) => [2 * (1 - u) * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (b[1] - c[1])];
  function stem(a, c, b, col, w, t0, t1, parent) {
    const n = mk('path', { d: `M${a} Q${c} ${b}`, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
    const len = n.getTotalLength(); n.style.strokeDasharray = len; n.style.strokeDashoffset = len;
    els.push({ t0, t1, set: f => { n.style.strokeDashoffset = len * (1 - f); } });
  }
  const LEAF = s => `M0 0 Q${s * .5} ${-s * .38} ${s} 0 Q${s * .5} ${s * .38} 0 0Z`;
  function pop(x, y, ang, draw, t0, t1, parent) {
    const g = mk('g', { transform: `translate(${x} ${y}) rotate(${ang}) scale(0)` }, parent);
    draw(g);
    els.push({ t0, t1, set: f => { g.setAttribute('transform', `translate(${x} ${y}) rotate(${ang}) scale(${f <= 0 ? 0 : backOut(f)})`); } });
  }
  function fern(x, y, h, t0, t1, seed) {
    const g = mk('g', {});
    for (let k = 0; k < 6; k++) {
      const a = (-58 + k * 23 + (rnd(seed + k) - .5) * 10) * Math.PI / 180, L = h * (.72 + rnd(seed + k + 9) * .3);
      const base = [x, y], tip = [x + Math.sin(a) * L, y - Math.cos(a) * L * .92];
      const ctrl = [x + Math.sin(a) * L * .25, y - L * .78];
      const s0 = t0 + k * .025, s1 = t1 - (5 - k) * .02;
      stem(base, ctrl, tip, '#3f5f2c', 4, s0, s1, g);
      for (let u = .14; u < .97; u += .055) {
        const [px, py] = q(base, ctrl, tip, u), [dx, dy] = qd(base, ctrl, tip, u), ang = Math.atan2(dy, dx) * 180 / Math.PI, s = L * .13 * (1 - u * .72);
        const lu = s0 + (s1 - s0) * u;
        [-1, 1].forEach(side => pop(px, py, ang + side * 62, gg => mk('path', { d: LEAF(s), fill: side < 0 ? '#6f9645' : '#5e8a3a' }, gg), lu, lu + .07, g));
      }
    }
  }
  function grass(x, y, h, t0, t1, seed) {
    for (let k = 0; k < 13; k++) {
      const a = (-40 + k * 6.6 + (rnd(seed + k) - .5) * 8) * Math.PI / 180, L = h * (.6 + rnd(seed + k + 3) * .45);
      const tip = [x + Math.sin(a) * L * 1.2, y - Math.cos(a) * L], ctrl = [x + Math.sin(a) * L * .2, y - L * .7];
      stem([x + (k - 6) * 2, y], ctrl, tip, ['#8a9b4f', '#a7b45e', '#6d8a3c'][k % 3], 5, t0 + rnd(seed + k) * .08, t1, null);
    }
  }
  function hosta(x, y, s, t0, t1, seed) {
    for (let k = 0; k < 7; k++) {
      const ang = -168 + k * 26 + (rnd(seed + k) - .5) * 8, lu = t0 + (k % 4) * .04;
      pop(x, y, ang, g => { mk('path', { d: LEAF(s * (.8 + rnd(seed + k) * .3)), fill: k % 2 ? '#4d7a4a' : '#5f8f58' }, g); mk('path', { d: `M4 0 L${s * .9} 0`, stroke: '#9fc08a', 'stroke-width': 2, fill: 'none' }, g); }, lu, lu + (t1 - t0) * .6);
    }
  }
  function shrub(x, y, h, t0, t1, bloom, col, seed) {
    for (let k = 0; k < 5; k++) {
      const a = (-44 + k * 22 + (rnd(seed + k) - .5) * 12) * Math.PI / 180, L = h * (.7 + rnd(seed + k + 1) * .3);
      const base = [x, y], tip = [x + Math.sin(a) * L, y - Math.cos(a) * L], ctrl = [x + Math.sin(a) * L * .1, y - L * .6];
      stem(base, ctrl, tip, '#5a4632', 5, t0, t1, null);
      for (let u = .3; u < 1; u += .14) {
        const [px, py] = q(base, ctrl, tip, u), lu = t0 + (t1 - t0) * u;
        pop(px, py, (rnd(seed + k * 10 + u * 50) - .5) * 160 - 90, g => mk('path', { d: LEAF(h * .16), fill: '#3f6b35' }, g), lu, lu + .06);
      }
      const b0 = bloom + k * .02;
      pop(tip[0], tip[1], k * 30, g => { for (let i = 0; i < 5; i++) mk('ellipse', { cx: 0, cy: -h * .045, rx: h * .03, ry: h * .05, fill: col, transform: `rotate(${i * 72})` }, g); mk('circle', { r: h * .022, fill: '#f3d98b' }, g); }, b0, b0 + .08);
    }
  }
  function spike(x, y, h, t0, t1, bloom, seed) {
    for (let k = 0; k < 3; k++) {
      const bx = x + (k - 1) * 26, tip = [bx + (k - 1) * 14, y - h * (.85 + rnd(seed + k) * .2)], ctrl = [bx, y - h * .5];
      stem([bx, y], ctrl, tip, '#4e6b35', 5, t0 + k * .03, t1, null);
      for (let u = .45, i = 0; u < 1; u += .07, i++) {
        const [px, py] = q([bx, y], ctrl, tip, u), lu = bloom + (u - .45) * .25 + k * .02;
        pop(px + (i % 2 ? 6 : -6), py, i % 2 ? 30 : 150, g => mk('path', { d: 'M0 0 q10 -10 20 0 q-2 12 -10 14 q-8 -2 -10 -14z', fill: ['#b0679a', '#c07aa8', '#9c5888'][i % 3] }, g), lu, lu + .06);
      }
    }
  }
  function tree(x, y, h, t0, t1, canopy) {
    stem([x, y], [x - 8, y - h * .5], [x + 10, y - h * .78], '#5d4532', 16, t0, t1, null);
    stem([x - 3, y - h * .45], [x + 40, y - h * .55], [x + 90, y - h * .72], '#5d4532', 8, t0 + .1, t1, null);
    stem([x - 5, y - h * .55], [x - 50, y - h * .6], [x - 80, y - h * .76], '#5d4532', 7, t0 + .14, t1, null);
    const blobs = [[0, -.86, .26], [-.32, -.74, .2], [.34, -.76, .22], [.1, -1.0, .2], [-.18, -.96, .18], [.5, -.92, .16], [-.46, -.9, .15]];
    blobs.forEach(([dx, dy, r], i) => pop(x + dx * h * .8, y + dy * h, 0, g => mk('circle', { r: r * h * .7, fill: ['#5f8a45', '#4f7a3d', '#6e9a52'][i % 3], opacity: .94 }, g), canopy + i * .025, canopy + i * .025 + .12));
  }
  let sceneP = 0;
  function build() {
    els.length = 0; bed.querySelectorAll(':scope > :not(title)').forEach(n => n.remove());
    const port = innerWidth < 700, W = port ? 900 : 1600, H = port ? 1600 : 900, G = H * (port ? .8 : .8);
    bed.setAttribute('viewBox', `0 0 ${W} ${H}`); bed.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    const k = port ? 1.05 : 1;
    // the planting, back to front
    if (port) {
      tree(720, G, 600, .2, .58, .5);
      spike(170, G - 6, 480, .4, .68, .62, 7);
      shrub(470, G, 330, .32, .64, .72, '#e2896a', 11);
      fern(250, G + 4, 360, .16, .46, 21);
      grass(650, G + 4, 240, .18, .5, 31);
      hosta(110, G + 8, 150, .26, .5, 41);
      fern(770, G + 6, 280, .22, .5, 51);
    } else {
      tree(1290, G, 520, .2, .58, .5);
      spike(1040, G - 6, 470, .4, .68, .62, 7);
      shrub(820, G, 360, .32, .64, .72, '#e2896a', 11);
      fern(560, G + 4, 400, .16, .46, 21);
      grass(1160, G + 4, 260, .18, .5, 31);
      hosta(330, G + 8, 170, .26, .5, 41);
      fern(1500, G + 6, 320, .22, .5, 51);
      shrub(150, G, 280, .34, .62, .78, '#f0dca8', 61);
      grass(700, G + 4, 200, .24, .52, 71);
    }
    // the soil and the stones go on top of the stem roots
    const soil = mk('path', { d: `M0 ${G} C ${W * .25} ${G - 14} ${W * .55} ${G + 18} ${W} ${G - 6} L${W} ${H} L0 ${H}Z`, fill: '#8a5a3a' });
    const mulch = mk('path', { d: `M0 ${G} C ${W * .25} ${G - 14} ${W * .55} ${G + 18} ${W} ${G - 6} L${W} ${H} L0 ${H}Z`, fill: '#4a3222', opacity: 0 });
    els.push({ t0: .12, t1: .2, set: f => mulch.setAttribute('opacity', f * .85) });
    for (let i = 0; i < 70; i++) mk('circle', { cx: rnd(i + 200) * W, cy: G + 20 + rnd(i + 300) * (H - G - 20), r: 2 + rnd(i + 400) * 4, fill: 'rgba(255,240,220,.12)' });
    const stones = port ? [[200, 1.07], [430, 1.1], [660, 1.06]] : [[260, 1.06], [520, 1.1], [800, 1.07], [1080, 1.11], [1360, 1.06]];
    stones.forEach(([sx, sy], i) => pop(sx, G * sy, (i % 2 ? 4 : -5), g => { mk('ellipse', { rx: 74 * k, ry: 20 * k, fill: '#77726a' }, g); mk('ellipse', { rx: 70 * k, ry: 17 * k, cy: -3, fill: '#a39d92' }, g); }, .04 + i * .02, .1 + i * .02));
    for (let i = 0; i < 46; i++) {
      const mx = (i + .5) / 46 * W, my = G - 2 + Math.sin(i * 1.7) * 5, t = .16 + (i / 46) * .5;
      pop(mx, my, 0, g => { mk('circle', { r: 9 + rnd(i) * 9, fill: i % 3 ? '#6a8f3b' : '#87a94c' }, g); mk('circle', { r: 5 + rnd(i + 9) * 6, cx: 10, cy: 2, fill: '#5b7e33' }, g); }, t, t + .08);
    }
    setGrow(sceneP);
  }
  const SKY = [[0, [233, 216, 191]], [.4, [223, 227, 200]], [.7, [207, 224, 184]], [1, [234, 222, 182]]];
  const MONTHS = [[0, 'March', 'Bare clay and a plan.'], [.15, 'April', 'In the ground, mulch on top.'], [.42, 'June', 'Filling in. Water twice a week.'], [.7, 'September', 'Like it was always there.']];
  function setGrow(p) {
    sceneP = p;
    for (const e of els) e.set(win(p, e.t0, e.t1));
    let i = 0; while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    const [a, ca] = SKY[i], [b, cb] = SKY[i + 1], f = clamp((p - a) / (b - a), 0, 1);
    $('.grow').style.setProperty('--sky', `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * f)).join(',')})`);
    const m = MONTHS.filter(x => p >= x[0]).pop();
    if ($('#month').textContent !== m[1]) { $('#month').textContent = m[1]; $('#line').textContent = m[2]; }
    $('#ruler').style.width = p * 100 + '%';
  }
  window.__growTo = setGrow;
  build();
  let lastW = innerWidth;
  addEventListener('resize', () => { if ((innerWidth < 700) !== (lastW < 700)) { lastW = innerWidth; build(); } });

  /* ---------- what we do: the photo follows the row in view ---------- */
  const pics = $$('.what-pic img');
  pics[0].classList.add('on');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pics.forEach(p => p.classList.toggle('on', p.dataset.i === e.target.dataset.i)); }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.what-list li').forEach(li => io.observe(li));

  /* ---------- rail, chips, form ---------- */
  const rail = $('#rail'), stepW = () => rail.querySelector('li').getBoundingClientRect().width + 18;
  $('#prev').onclick = () => rail.scrollBy({ left: -stepW(), behavior: rm ? 'auto' : 'smooth' });
  $('#next').onclick = () => rail.scrollBy({ left: stepW(), behavior: rm ? 'auto' : 'smooth' });
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (box.classList.contains('multi')) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    else $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), size = $('[data-name="size"] [aria-pressed="true"]').textContent.toLowerCase();
    const want = $$('[data-name="want"] [aria-pressed="true"]').map(b => b.textContent.toLowerCase());
    $('#sent').textContent = n ? `Thanks, ${n}. ${want.length ? want.join(' and ').replace(/^./, c => c.toUpperCase()) : 'A walk round'} for ${size}. We will be in touch to come and walk it.` : 'Add your name and we will take it from there.';
  });

  /* ---------- header ---------- */
  const top = $('.top'), hero = $('.hero');
  let lastY = scrollY;
  const head = () => {
    const y = scrollY, past = y > hero.offsetHeight - 80;
    top.classList.toggle('solid', past);
    top.classList.toggle('away', past && y > lastY + 2 && y > hero.offsetHeight + 200);
    if (y < lastY - 2) top.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();

  /* ---------- scroll effects: the pin first, then everything below it ---------- */
  if (!rm && gs && ST) {
    ST.create({ trigger: '.grow', pin: '.grow-stage', start: 'top top', end: () => '+=' + innerHeight * 2.6, onUpdate: s => setGrow(s.progress) });
    gs.from('.rail li', { x: 120, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.rail', start: 'top 85%' } });
    gs.from('.steps li', { y: 50, opacity: 0, stagger: .1, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: '.steps ol', start: 'top 82%' } });
    gs.from('.words figure', { y: 60, opacity: 0, stagger: .1, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: '.words', start: 'top 85%' } });
    gs.from('.stake', { yPercent: 70, stagger: .08, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.stakes', start: 'top 85%' } });
  } else setGrow(1);

  /* ---------- reveal: the name is inked, fills with the photo, then the photo takes over ---------- */
  const ink = $('.ink');
  const done = () => { root.classList.remove('drawing'); ink.remove(); window.__ready = true; ST && ST.refresh(); };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    if (rm || !gs || !root.classList.contains('drawing') || scrollY > 60) { done(); return; }
    const svg = $('svg', ink), port = innerWidth < 700;
    if (port) {
      svg.setAttribute('viewBox', '0 0 900 1600');
      $$('text', svg).forEach(t => { t.setAttribute('x', 450); t.setAttribute('y', 850); t.style.fontSize = '138px'; });
      const im = $('image', svg); im.setAttribute('width', 900); im.setAttribute('height', 1600); im.setAttribute('href', 'img/hero-900.webp');
    }
    gs.set('.ink .outline', { strokeDasharray: 1400, strokeDashoffset: 1400 });
    gs.set('.ink .fill', { opacity: 0 });
    gs.timeline({ delay: .3 })
      .to('.ink .outline', { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut' })
      .to('.ink .fill', { opacity: 1, duration: .5 }, 1.1)
      .to('.ink .outline', { opacity: 0, duration: .4 }, 1.5)
      .to(ink, { backgroundColor: 'rgba(244,239,227,0)', duration: .8, ease: 'power2.inOut' }, 1.7)
      .to(svg, { opacity: 0, scale: 1.08, duration: .7, ease: 'power2.in' }, 2.2)
      .from('.hero-copy > *', { y: 40, opacity: 0, stagger: .08, duration: .6, ease: 'power3.out' }, 2.3)
      .add(done);
  }).catch(done);
})();
