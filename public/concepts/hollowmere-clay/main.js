(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);

  let lenis;
  if (!rm && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = window.__lenis = new window.Lenis({ lerp: .1 });
    lenis.on('scroll', () => ST && ST.update());
    gs.ticker.add(t => lenis.raf(t * 1000));
    gs.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t); } }));
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const canvas = (w, h) => { const c = el('canvas'); c.width = w; c.height = h; return c; };
  function tween(ms, fn, done) {
    if (rm || !ms) { fn(1); done && done(); return; }
    const t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / ms, 0, 1); fn(ease(p)); if (p < 1) requestAnimationFrame(step); else done && done(); };
    requestAnimationFrame(step);
  }

  /* ---------- the pot ----------
     A pot is N radii from foot (t = 0) to rim (t = 1) and a height. Clay volume is kept,
     so squeezing it in makes it taller and pushing it out squashes it down. */
  const N = 48, V0 = 8.6e6, HMIN = 110, HMAX = 600, RMIN = 44, RMAX = 320, TILT = .2;
  const SHAPES = {
    lump: [[0, 250], [.5, 214], [.8, 160], [1, 112]],
    Cylinder: [[0, 118], [.08, 130], [1, 126]],
    Bowl: [[0, 100], [.3, 200], [.7, 268], [1, 292]],
    Vase: [[0, 100], [.3, 192], [.58, 150], [.84, 66], [1, 98]],
    'Moon jar': [[0, 92], [.2, 196], [.5, 250], [.8, 200], [.94, 112], [1, 120]]
  };
  function profile(pts, wob = 0, seed = 0) {
    const R = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      let j = 0; while (j < pts.length - 2 && t > pts[j + 1][0]) j++;
      const [x0, y0] = pts[j], [x1, y1] = pts[j + 1], f = clamp((t - x0) / (x1 - x0), 0, 1), f2 = (1 - Math.cos(f * Math.PI)) / 2;
      R[i] = (y0 + (y1 - y0) * f2) * (1 + wob * Math.sin(t * 7 + seed));
    }
    return R;
  }
  const meanSq = R => { let m = 0; for (let i = 0; i < N; i++) m += R[i] * R[i]; return m / N; };
  function settle(p) {
    for (let i = 0; i < N; i++) p.R[i] = clamp(p.R[i], RMIN, RMAX);
    p.H = V0 / meanSq(p.R);
    if (p.H > HMAX || p.H < HMIN) {
      const H = clamp(p.H, HMIN, HMAX), k = Math.sqrt(p.H / H);
      for (let i = 0; i < N; i++) p.R[i] = clamp(p.R[i] * k, RMIN, RMAX);
      p.H = H;
    }
  }
  function makePot(name, wob, seed) { const p = { R: profile(SHAPES[name], wob, seed), H: 0, open: name === 'lump' ? 0 : 1 }; settle(p); return p; }
  const Rat = (p, t) => { t = clamp(t, 0, 1) * (N - 1); const i = Math.min(N - 2, t | 0), f = t - i; return p.R[i] * (1 - f) + p.R[i + 1] * f; };
  const maxR = p => Math.max(...p.R);
  const pot = makePot('lump');

  const GLAZES = {
    celadon: { name: 'Celadon', raw: [206, 214, 201], fired: [118, 166, 144] },
    tenmoku: { name: 'Tenmoku', raw: [202, 182, 166], fired: [70, 38, 24] },
    shino: { name: 'Shino', raw: [242, 236, 226], fired: [236, 204, 166] },
    cobalt: { name: 'Cobalt', raw: [186, 196, 218], fired: [34, 70, 152] },
    copper: { name: 'Copper red', raw: [218, 202, 196], fired: [148, 30, 38] }
  };
  const BODY = { wet: [139, 108, 86], bisque: [229, 199, 166], fired: [198, 160, 124] };
  let layers = [];

  // one strip of shadow and one of shine, stretched across every row of a pot
  const strip = stops => { const c = canvas(256, 1), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 256, 0); stops.forEach(([o, col]) => gr.addColorStop(o, col)); x.fillStyle = gr; x.fillRect(0, 0, 256, 1); return c; };
  const SHADE = strip([[0, 'rgba(0,0,0,.5)'], [.1, 'rgba(0,0,0,.2)'], [.32, 'rgba(0,0,0,0)'], [.6, 'rgba(0,0,0,.08)'], [.88, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,.64)']]);
  const SHINE = strip([[0, 'rgba(255,255,255,0)'], [.2, 'rgba(255,255,255,.15)'], [.29, 'rgba(255,255,255,1)'], [.38, 'rgba(255,255,255,.15)'], [.55, 'rgba(255,255,255,0)'], [.93, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']]);

  function colourAt(t, o, ly) {
    const body = o.mode === 'wet' ? BODY.wet : o.fired ? BODY.fired : BODY.bisque;
    let r = body[0], g = body[1], b = body[2], spec = o.mode === 'wet' ? .36 : .08;
    const L = o.layers || [];
    if (L.length) {
      let n = 0, R = 0, G = 0, B = 0, edge = false;
      for (const l of L) {
        const e = 1 - l.d;
        if (t >= e) { const c = o.fired ? l.g.fired : l.g.raw; R += c[0]; G += c[1]; B += c[2]; n++; if (t - e < .014) edge = true; }
      }
      if (n) {
        r = R / n; g = G / n; b = B / n;
        if (n > 1) { const k = o.fired ? .8 : .94; r *= k; g *= k; b *= k; }
        if (edge && o.fired) { r *= .8; g *= .8; b *= .8; }
        spec = o.fired ? .62 : .03;
      }
    }
    if (o.mode === 'wet') { const k = 1 + .07 * Math.sin(ly * .42); r *= k; g *= k; b *= k; }
    return [r, g, b, spec];
  }
  const rgb = (c, k = 1) => `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
  function row(c, cx, y, r, h, col) {
    if (r < 1) return;
    c.fillStyle = rgb(col); c.fillRect(cx - r, y, 2 * r, h);
    c.drawImage(SHADE, cx - r, y, 2 * r, h);
    if (col[3] > .02) { c.globalAlpha = col[3]; c.drawImage(SHINE, cx - r, y, 2 * r, h); c.globalAlpha = 1; }
  }
  const ell = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); };
  function drawPot(c, p, o) {
    const s = o.s, Hs = p.H * s, cx = o.cx, top = o.flip ? o.top : o.base - Hs, step = 2;
    for (let y = top; y < top + Hs; y += step) {
      const t = o.flip ? (y - top) / Hs : 1 - (y - top) / Hs;
      row(c, cx, y, Rat(p, t) * s, step + .7, colourAt(t, o, t * p.H));
    }
    const tl = o.flip ? 1 : 0, rl = Rat(p, tl) * s, ryl = rl * TILT, cl = colourAt(tl, o, tl * p.H);
    for (let yy = 0; yy < ryl; yy += step) row(c, cx, top + Hs + yy, rl * Math.sqrt(Math.max(0, 1 - (yy / ryl) ** 2)), step + .7, cl);
    if (o.spin != null) {
      c.lineWidth = 3 * s;
      for (let k = 0; k < 6; k++) {
        const a = o.spin + k * Math.PI / 3, v = Math.cos(a);
        if (v < .2) continue;
        c.strokeStyle = `rgba(255,240,225,${.11 * v})`; c.beginPath();
        for (let i = 0; i <= 24; i++) { const t = i / 24, x = cx + Rat(p, t) * s * Math.sin(a), y = o.base - t * Hs; i ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
      }
    }
    const tu = o.flip ? 0 : 1, ru = Rat(p, tu) * s, ry = ru * TILT, cu = colourAt(tu, o, tu * p.H);
    if (o.flip) {
      // the foot: kept bare with wax, so it stays clay coloured
      const foot = o.fired ? BODY.fired : BODY.bisque;
      c.fillStyle = rgb(foot, 1.05); ell(c, cx, top, ru, ry); c.fill();
      c.strokeStyle = rgb(foot, .78); c.lineWidth = 4 * s; ell(c, cx, top, ru * .74, ry * .74); c.stroke();
    } else if (p.open > 0 || o.forceOpen) {
      const op = o.forceOpen ? 1 : p.open;
      c.fillStyle = rgb(cu, 1.12); ell(c, cx, top, ru, ry); c.fill();
      const ir = Math.max(2, (ru - 13 * s) * op), iry = ir * TILT, inside = cu;
      const gr = c.createLinearGradient(0, top - iry, 0, top + iry);
      gr.addColorStop(0, rgb(inside, .4)); gr.addColorStop(1, rgb(inside, .78));
      c.fillStyle = gr; ell(c, cx, top, ir, iry); c.fill();
    } else {
      c.fillStyle = rgb(cu, 1.06); ell(c, cx, top, ru, ru * .34); c.fill();
      const hi = c.createRadialGradient(cx - ru * .3, top - ru * .1, 2, cx - ru * .3, top - ru * .1, ru * .7);
      hi.addColorStop(0, 'rgba(255,245,235,.35)'); hi.addColorStop(1, 'rgba(255,245,235,0)');
      c.fillStyle = hi; ell(c, cx, top, ru, ru * .34); c.fill();
    }
  }

  /* ---------- the wheel ---------- */
  const wc = $('#wheelCv'), wg = wc.getContext('2d'), CX = 500, BASE = 800;
  let thumb = false, spin = 0, lastF = 0, heroOn = true, ptr = null, held = false, mdx = 0, mdy = 0, work = 0, step = 0, busy = false, looping = false;
  function drawHead() {
    wg.fillStyle = '#5d534a'; ell(wg, CX, BASE + 50, 480, 112); wg.fill();
    wg.fillStyle = '#3b342e'; ell(wg, CX, BASE + 42, 440, 92); wg.fill();
    wg.fillStyle = '#7f8286'; wg.fillRect(CX - 350, BASE, 700, 26); ell(wg, CX, BASE + 26, 350, 70); wg.fill();
    const top = wg.createLinearGradient(CX - 350, 0, CX + 350, 0);
    top.addColorStop(0, '#9ea1a5'); top.addColorStop(.35, '#d4d6d8'); top.addColorStop(1, '#8e9195');
    wg.fillStyle = top; ell(wg, CX, BASE, 350, 70); wg.fill();
    wg.strokeStyle = 'rgba(60,60,60,.18)'; wg.lineWidth = 2;
    [300, 240, 180].forEach(r => { ell(wg, CX, BASE, r, r * TILT); wg.stroke(); });
    // slip smears that go round with the wheel
    for (let k = 0; k < 5; k++) {
      const a = spin + k * 1.26, rr = 268 + (k % 2) * 40;
      wg.fillStyle = 'rgba(139,108,86,.5)'; ell(wg, CX + rr * Math.sin(a), BASE + rr * TILT * Math.cos(a), 16, 5); wg.fill();
    }
    const r0 = pot.R[0];
    wg.fillStyle = 'rgba(40,30,20,.28)'; ell(wg, CX, BASE + 4, r0 * 1.08, r0 * TILT * 1.15); wg.fill();
  }
  function drawRib(x, y) {
    wg.save(); wg.translate(x, y); wg.rotate(-.35);
    wg.fillStyle = '#c49a63'; wg.strokeStyle = '#7b5530'; wg.lineWidth = 4;
    wg.beginPath(); wg.moveTo(-60, 0); wg.bezierCurveTo(-56, -36, 40, -40, 60, -6); wg.bezierCurveTo(52, 26, -40, 34, -60, 0); wg.fill(); wg.stroke();
    wg.fillStyle = '#7b5530'; ell(wg, 14, -4, 10, 8); wg.fill();
    wg.restore();
  }
  function renderWheel() {
    wg.clearRect(0, 0, 1000, 1000);
    drawHead();
    drawPot(wg, pot, { cx: CX, base: BASE, s: 1, mode: 'wet', spin: rm ? null : spin });
    if (ptr && cursorOn) drawRib(ptr[0], ptr[1]);
  }
  let cursorOn = false;
  function frame(now) {
    const dt = Math.min(.05, (now - (lastF || now)) / 1000); lastF = now;
    if (!rm) spin += dt * 6.5;
    if (held && ptr && !busy && !thumb) {
      if (Math.abs(mdy) > Math.abs(mdx) * 1.2 && Math.abs(mdy) > .5) pull(mdy);
      else shape(ptr[0], ptr[1], dt);
    }
    mdx = mdy = 0;
    renderWheel();
    if (heroOn || busy) requestAnimationFrame(frame); else { looping = false; lastF = 0; }
  }
  const loop = () => { if (!looping) { looping = true; requestAnimationFrame(frame); } };
  function smooth() {
    const c = Float32Array.from(pot.R);
    for (let i = 1; i < N - 1; i++) pot.R[i] = c[i] * .7 + (c[i - 1] + c[i + 1]) * .15;
  }
  function shape(x, y, dt) {
    const t = (BASE - y) / pot.H;
    if (t < -.1 || t > 1.15) return;
    const d = clamp(Math.abs(x - CX), RMIN, RMAX), gap = d - Rat(pot, t);
    if (Math.abs(gap) > 120) return;
    const k = 1 - Math.exp(-dt * 8);
    for (let i = 0; i < N; i++) { const u = i / (N - 1) - t, w = Math.exp(-u * u / .0145); pot.R[i] += (d - pot.R[i]) * w * k; }
    smooth(); settle(pot);
    work += Math.abs(gap) * k / 40;
    progress();
  }
  function pull(dy) {
    if (!pot.open) openUp();
    const Hn = clamp(pot.H - dy * 1.1, HMIN, HMAX), sc = Math.sqrt(pot.H / Hn);
    for (let i = 0; i < N; i++) pot.R[i] *= sc;
    pot.H = Hn; settle(pot);
    work += Math.abs(dy) / 60;
    progress();
  }
  function openUp() {
    if (pot.open > 0) return;
    pot.open = .01;
    tween(600, e => { pot.open = Math.max(.01, e); }, () => { pot.open = 1; });
    say(1);
  }
  const STEPS = ['Press your thumb into the middle.', 'It is open. Now drag up along the wall to pull it taller.', 'Push in to narrow it. Pull out to give it a belly.', 'That is a pot. Scroll down and glaze it.'];
  function say(i, text) { if (text) { $('#status').textContent = text; return; } if (i <= step && !text) return; step = i; $('#status').textContent = STEPS[i]; }
  function progress() {
    if (pot.open && step === 1 && (pot.H > 300 || work > 5)) { say(2); work = 0; }
    if (step === 2 && work > 5) say(3);
  }
  const at = e => { const r = wc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000]; };
  wc.addEventListener('pointerdown', e => {
    e.preventDefault(); if (busy) return;
    held = true; ptr = at(e); mdx = mdy = 0;
    try { wc.setPointerCapture(e.pointerId); } catch (_) { }
    const topY = BASE - pot.H;
    thumb = false;
    if (!pot.open && Math.abs(ptr[0] - CX) < Rat(pot, 1) * .85 && Math.abs(ptr[1] - topY) < 100) { thumb = true; openUp(); }
    loop();
  });
  wc.addEventListener('pointermove', e => {
    const p = at(e);
    if (ptr && held) { mdx += p[0] - ptr[0]; mdy += p[1] - ptr[1]; }
    ptr = p; cursorOn = e.pointerType === 'mouse' || held;
  });
  const lift = e => { held = false; thumb = false; if (e.pointerType !== 'mouse') cursorOn = false; };
  wc.addEventListener('pointerup', lift); wc.addEventListener('pointercancel', lift);
  wc.addEventListener('pointerleave', () => { if (!held) { cursorOn = false; } });

  function morph(name) {
    if (busy) return;
    busy = true; loop();
    const target = makePot(name), fromR = Float32Array.from(pot.R), fromH = pot.H, fromO = pot.open;
    if (name === 'lump') { layers = []; }
    tween(name === 'lump' ? 700 : 1000, e => {
      for (let i = 0; i < N; i++) pot.R[i] = fromR[i] + (target.R[i] - fromR[i]) * e;
      pot.H = fromH + (target.H - fromH) * e;
      pot.open = name === 'lump' ? fromO * (1 - e) : Math.max(fromO, e);
    }, () => {
      busy = false;
      pot.R.set(target.R); pot.H = target.H; pot.open = target.open;
      if (name === 'lump') { step = 0; work = 0; $('#status').textContent = STEPS[0]; }
      else { step = 3; say(3, `A ${name.toLowerCase()}. Shape it more if you like, or scroll on.`); }
      drawDip();
    });
  }
  ['Cylinder', 'Bowl', 'Vase', 'Moon jar'].forEach(n => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => morph(n); $('#shapes').append(b); });
  $('#wedge').onclick = () => morph('lump');
  new IntersectionObserver(es => es.forEach(e => { heroOn = e.isIntersecting; if (heroOn) loop(); })).observe(wc);

  /* ---------- glaze ---------- */
  const dc = $('#dipCv'), dg = dc.getContext('2d'), DCX = 500, SURF = 650, REST = 560;
  let glaze = GLAZES.celadon, rimY = REST, dipping = false, y0 = 0, r0 = 0, dipBusy = false;
  const dipScale = () => Math.min(1, 300 / maxR(pot), 470 / pot.H);
  const depthNow = () => clamp((rimY - SURF) / (pot.H * dipScale()), 0, .94);
  function drawDip() {
    dg.clearRect(0, 0, 1000, 1000);
    const s = dipScale(), Hs = pot.H * s, top = rimY - Hs;
    // bucket mouth and the glaze in it
    dg.fillStyle = '#f6f1e8'; ell(dg, DCX, SURF, 396, 82); dg.fill();
    dg.fillStyle = '#d9d0c2'; ell(dg, DCX, SURF + 2, 378, 76); dg.fill();
    dg.fillStyle = rgb(glaze.raw); ell(dg, DCX, SURF + 6, 372, 72); dg.fill();
    const sheen = dg.createLinearGradient(DCX - 372, 0, DCX + 372, 0);
    sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(.3, 'rgba(255,255,255,.25)'); sheen.addColorStop(.6, 'rgba(0,0,0,.05)'); sheen.addColorStop(1, 'rgba(0,0,0,.12)');
    dg.fillStyle = sheen; ell(dg, DCX, SURF + 6, 372, 72); dg.fill();
    // the pot, upside down, hidden where it is under the glaze
    const ts = clamp((SURF - top) / Hs, 0, 1), rs = Rat(pot, ts) * s;
    dg.save();
    dg.beginPath(); dg.rect(0, 0, 1000, SURF); if (rimY > SURF) dg.ellipse(DCX, SURF, rs, rs * TILT, 0, 0, Math.PI * 2);
    dg.clip();
    drawPot(dg, pot, { cx: DCX, top, s, flip: true, mode: 'bisque', layers });
    dg.restore();
    if (rimY > SURF) { dg.strokeStyle = rgb(glaze.raw, 1.06); dg.lineWidth = 7; ell(dg, DCX, SURF, rs + 3, (rs + 3) * TILT); dg.stroke(); }
    // bucket front
    dg.beginPath(); dg.ellipse(DCX, SURF, 396, 82, 0, Math.PI, 0, true); dg.lineTo(DCX + 350, 990); dg.lineTo(DCX - 350, 990); dg.closePath();
    const bw = dg.createLinearGradient(DCX - 396, 0, DCX + 396, 0);
    bw.addColorStop(0, '#d8d0c2'); bw.addColorStop(.3, '#fbf8f2'); bw.addColorStop(1, '#cfc6b6');
    dg.fillStyle = bw; dg.fill();
    dg.strokeStyle = '#fffdf8'; dg.lineWidth = 16; dg.beginPath(); dg.ellipse(DCX, SURF, 396, 82, 0, Math.PI, 0, true); dg.stroke();
    dg.fillStyle = rgb(glaze.fired); dg.beginPath(); dg.roundRect(DCX - 150, 800, 300, 120, 10); dg.fill();
    dg.fillStyle = '#fbf5ea'; dg.font = '58px Shadows, cursive'; dg.textAlign = 'center'; dg.fillText(glaze.name, DCX, 878);
    // drips falling back into the bucket after a dip
    for (const d of drips) { dg.fillStyle = rgb(d.c); ell(dg, d.x, d.y, 6, 10); dg.fill(); }
  }
  let drips = [];
  function dripLoop() {
    let last = performance.now();
    const go = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      drips.forEach(d => { d.v += 1600 * dt; d.y += d.v * dt; });
      drips = drips.filter(d => d.y < SURF);
      drawDip();
      if (drips.length || dipBusy) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  Object.entries(GLAZES).forEach(([k, g]) => {
    const b = el('button', '', `<i style="background:${rgb(g.fired)}"></i>${g.name}`); b.type = 'button';
    b.setAttribute('aria-pressed', g === glaze);
    b.onclick = () => { glaze = g; $$('#buckets button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#dipNote').textContent = `${g.name}. Looks like this in the bucket, comes out like the swatch.`; drawDip(); };
    $('#buckets').append(b);
  });
  function lift2() {
    const d = depthNow();
    if (d > .03) {
      layers.push({ g: glaze, d }); if (layers.length > 4) layers.shift();
      const overl = layers.filter(l => l.d > .03).length > 1;
      $('#dipNote').textContent = `${glaze.name}, ${d > .85 ? 'all the way to the foot' : d > .45 ? 'about halfway' : 'just the rim'}.${overl ? ' Where glazes overlap they run together.' : ''}`;
      if (!rm) { const s = dipScale(), rr = Rat(pot, 1) * s; for (let i = 0; i < 7; i++) drips.push({ x: DCX + (Math.random() * 2 - 1) * rr * .9, y: rimY - (Math.random() * 20), v: Math.random() * 120, c: glaze.raw }); }
    }
    dipBusy = true; dripLoop();
    const from = rimY;
    tween(650, e => { rimY = from + (REST - from) * e; if (rm) drawDip(); }, () => { dipBusy = false; drawDip(); });
  }
  const dat = e => { const r = dc.getBoundingClientRect(); return (e.clientY - r.top) / r.height * 1000; };
  dc.addEventListener('pointerdown', e => { if (dipBusy) return; e.preventDefault(); dipping = true; y0 = dat(e); r0 = rimY; try { dc.setPointerCapture(e.pointerId); } catch (_) { } });
  dc.addEventListener('pointermove', e => { if (!dipping) return; rimY = clamp(r0 + dat(e) - y0, REST, SURF + .94 * pot.H * dipScale()); drawDip(); });
  const endDip = () => { if (!dipping) return; dipping = false; lift2(); };
  dc.addEventListener('pointerup', endDip); dc.addEventListener('pointercancel', endDip);
  $('#dipHalf').onclick = () => {
    if (dipBusy) return; dipBusy = true;
    const target = SURF + .5 * pot.H * dipScale();
    tween(500, e => { rimY = REST + (target - REST) * e; drawDip(); }, () => { dipBusy = false; lift2(); });
  };
  $('#wipe').onclick = () => { layers = []; $('#dipNote').textContent = 'Wiped clean. Back to bare clay.'; drawDip(); };

  /* ---------- the kiln ---------- */
  const kc = $('#kilnCv'), kg = kc.getContext('2d'), kiln = $('.kiln');
  const GLOW = [[480, [80, 8, 0]], [650, [150, 24, 4]], [850, [215, 60, 10]], [1050, [252, 140, 34]], [1250, [255, 226, 150]]];
  function glowRGB(T) {
    for (let i = 0; i < GLOW.length - 1; i++) {
      const [a, ca] = GLOW[i], [b, cb] = GLOW[i + 1];
      if (T <= b) { const f = clamp((T - a) / (b - a), 0, 1); return ca.map((v, j) => v + (cb[j] - v) * f); }
    }
    return GLOW[GLOW.length - 1][1];
  }
  function fire(p) {
    let T, hr;
    if (p < .64) { const q = p / .64; T = 20 + 1222 * Math.pow(q, 1.15); hr = q * 10; }
    else if (p < .72) { T = 1242; hr = 10 + (p - .64) / .08 * .5; }
    else { const q = (p - .72) / .28; T = 35 + 1207 * Math.exp(-q * 4.2); hr = 10.5 + q * 23.5; }
    return { T, hr, peak: p < .64 ? T : 1242, cooled: p >= .72 };
  }
  function drawKiln(p) {
    const { T, peak, cooled } = fire(p);
    kg.fillStyle = '#cdbb9f'; kg.fillRect(0, 0, 1000, 1000);
    kg.strokeStyle = 'rgba(80,60,40,.28)'; kg.lineWidth = 3;
    for (let y = 0, r = 0; y < 1000; y += 66, r++) {
      kg.beginPath(); kg.moveTo(0, y); kg.lineTo(1000, y); kg.stroke();
      for (let x = (r % 2) * 110; x < 1000; x += 220) { kg.beginPath(); kg.moveTo(x, y); kg.lineTo(x, y + 66); kg.stroke(); }
    }
    [250, 520].forEach(y => {
      kg.fillStyle = 'rgba(60,45,30,.3)'; kg.fillRect(0, y, 1000, 26);
      kg.strokeStyle = '#8a8580'; kg.lineWidth = 5; kg.beginPath();
      for (let x = 0; x <= 1000; x += 6) kg.lineTo(x, y + 13 + Math.sin(x * .35) * 7);
      kg.stroke();
    });
    kg.fillStyle = '#b9ab93'; kg.fillRect(140, 830, 40, 170); kg.fillRect(820, 830, 40, 170);
    kg.fillStyle = '#dcd0bc'; kg.fillRect(40, 800, 920, 32);
    kg.fillStyle = 'rgba(255,255,255,.4)'; kg.fillRect(40, 800, 920, 4);
    const s = Math.min(.9, 460 / pot.H, 250 / maxR(pot));
    drawPot(kg, pot, { cx: 420, base: 800, s, mode: 'bisque', layers, fired: cooled, forceOpen: true });
    // three cones on a clay pad: 5, 6 and 7. Six going down means the firing is done.
    kg.fillStyle = '#b89c7c'; kg.fillRect(722, 784, 170, 18);
    for (let i = 0; i < 3; i++) {
      const bend = clamp((peak - (1196 + i * 24)) / 24, 0, 1), a = bend * 1.45, bx = 745 + i * 56, by = 786, h = 110;
      const tx = bx + h * Math.sin(a) * .95, ty = by - h * Math.cos(a) * .95 + bend * 10;
      const mx = bx + h * .5 * Math.sin(a * .45), my = by - h * .55 * Math.cos(a * .45);
      kg.fillStyle = '#efe6d4'; kg.strokeStyle = 'rgba(90,70,50,.5)'; kg.lineWidth = 3;
      kg.beginPath(); kg.moveTo(bx - 15, by); kg.quadraticCurveTo(mx - 10, my, tx, ty); kg.quadraticCurveTo(mx + 12, my + 6, bx + 15, by); kg.closePath(); kg.fill(); kg.stroke();
      kg.fillStyle = 'rgba(90,70,50,.7)'; kg.font = '700 22px Atkinson, sans-serif'; kg.textAlign = 'center'; kg.fillText(String(5 + i), bx, by + 40);
    }
    if (T > 480) {
      const c = glowRGB(T);
      kg.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp((T - 480) / 560, 0, .86)})`; kg.fillRect(0, 0, 1000, 1000);
    } else if (!cooled) {
      kg.fillStyle = 'rgba(20,14,10,.35)'; kg.fillRect(0, 0, 1000, 1000);
    }
    const v = kg.createRadialGradient(500, 500, 300, 500, 500, 520);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
    kg.fillStyle = v; kg.fillRect(0, 0, 1000, 1000);
  }
  let kilnP = -1;
  function kilnScroll() {
    const r = kiln.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    if (Math.abs(p - kilnP) < .0005) return;
    kilnP = p;
    const { T, hr, cooled } = fire(p);
    $('#temp').textContent = Math.round(T * 9 / 5 + 32).toLocaleString('en-US');
    $('#hour').textContent = `Hour ${Math.floor(hr)}`;
    let now = null;
    $$('#log li').forEach(li => {
      const t = li.dataset.t, on = t === 'cool' ? p > .93 : (cooled || T >= +t);
      li.classList.toggle('on', on); if (on) now = li;
    });
    $$('#log li').forEach(li => li.classList.toggle('now', li === now));
    $('.peep').style.setProperty('--g', T > 480 ? clamp((T - 480) / 700, 0, .7).toFixed(2) : 0);
    drawKiln(p);
  }
  let kTick = false;
  addEventListener('scroll', () => { if (!kTick) { kTick = true; requestAnimationFrame(() => { kTick = false; kilnScroll(); }); } }, { passive: true });
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kilnP = -1; kilnScroll(); } })).observe(kiln);

  /* ---------- the shelf ---------- */
  const sc = $('#shelfCv'), sg = sc.getContext('2d');
  const OTHERS = [
    { n: 'Bowl', w: .03, gl: [['celadon', .94]], tag: "Marta's bowl" },
    { n: 'Vase', w: .04, gl: [['tenmoku', .94], ['shino', .4]], tag: 'Theo, week 3' },
    { n: 'Moon jar', w: .02, gl: [['shino', .94]], tag: "Sun's moon jar" },
    null,
    { n: 'Cylinder', w: .05, gl: [['cobalt', .7]], tag: "Ade's first mug" },
    { n: 'Bowl', w: .05, gl: [['copper', .94], ['tenmoku', .3]], tag: 'Jo, open studio' },
    { n: 'Cylinder', w: .03, gl: [['tenmoku', .94], ['celadon', .25]], tag: "Rae's pen pot" }
  ].map((o, i) => o && { pot: makePot(o.n, o.w, i * 2.1), layers: o.gl.map(([k, d]) => ({ g: GLAZES[k], d })), tag: o.tag });
  function drawShelf() {
    sg.clearRect(0, 0, 1600, 620);
    sg.fillStyle = '#6e4a30'; sg.fillRect(180, 470, 24, 120); sg.fillRect(1396, 470, 24, 120);
    const wood = sg.createLinearGradient(0, 440, 0, 480);
    wood.addColorStop(0, '#b98a5e'); wood.addColorStop(1, '#8a5f3c');
    sg.fillStyle = wood; sg.fillRect(20, 440, 1560, 40);
    sg.fillStyle = 'rgba(0,0,0,.18)'; sg.fillRect(20, 480, 1560, 10);
    OTHERS.forEach((o, i) => {
      const p = o ? o.pot : pot, L = o ? o.layers : layers, cx = 120 + i * 226;
      const s = Math.min(320 / p.H, 96 / maxR(p));
      sg.fillStyle = 'rgba(40,25,15,.25)'; ell(sg, cx, 446, Rat(p, 0) * s * 1.1, 8); sg.fill();
      drawPot(sg, p, { cx, base: 440, s, mode: 'bisque', layers: L, fired: true, forceOpen: true });
      sg.save(); sg.translate(cx, 532); sg.rotate((i % 2 ? 1 : -1) * .04);
      sg.fillStyle = o ? '#fbf5ea' : '#fff3d6'; sg.strokeStyle = 'rgba(60,40,25,.3)'; sg.lineWidth = 2;
      sg.beginPath(); sg.roundRect(-92, -26, 184, 52, 4); sg.fill(); sg.stroke();
      sg.fillStyle = o ? '#2b211b' : '#b8562f'; sg.font = '30px Shadows, cursive'; sg.textAlign = 'center'; sg.fillText(o ? o.tag : 'Yours', 0, 10);
      sg.restore();
    });
  }
  let shelfCentred = false;
  new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    drawShelf();
    const box = $('#shelfScroll');
    if (!shelfCentred && box.scrollWidth > box.clientWidth) { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; shelfCentred = true; }
  }), { rootMargin: '200px' }).observe(sc);
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) drawDip(); }), { rootMargin: '200px' }).observe(dc);

  /* ---------- booking ---------- */
  let kind = 'Taster night', day = 'Thu 6pm';
  const chips = (box, list, get, set) => list.forEach(v => {
    const b = el('button', '', v); b.type = 'button'; b.setAttribute('aria-pressed', v === get());
    b.onclick = () => { set(v); $$('button', $(box)).forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $(box).append(b);
  });
  chips('#kinds', ['Taster night', 'Six-week course', 'Open studio', 'Kids clay club'], () => kind, v => kind = v);
  chips('#days', ['Tue 6pm', 'Wed 6pm', 'Thu 6pm', 'Sat 10am', 'Sat 2pm'], () => day, v => day = v);
  $('#form').addEventListener('submit', e => { e.preventDefault(); const n = $('#name').value.trim(); $('#sent').textContent = n ? `You are on a wheel, ${n}. ${kind}, ${day}. Wear clothes you do not love.` : 'Tell us your name first.'; });

  /* ---------- scroll ---------- */
  const bar = () => $('.top').classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', bar, { passive: true }); bar();
  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.25, yPercent: -6 }, { scale: 1.04, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.classes li', { y: 80, rotation: i => (i % 2 ? 4 : -4), opacity: 0, stagger: .08, duration: .7, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.classes ul', start: 'top 82%' } });
    gs.from('.studio figure', { clipPath: 'inset(100% 0 0 0)', stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.studio', start: 'top 78%' } });
    gs.from('.tile', { y: 120, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.words', start: 'top 78%' } });
    gs.to('.ring-text', { rotation: 200, svgOrigin: '200 200', ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gs.from('.buckets button', { y: 40, opacity: 0, stagger: .06, duration: .5, scrollTrigger: { trigger: '.buckets', start: 'top 88%' } });
  }

  /* ---------- reveal: the wire cut ---------- */
  const wire = $('.wire');
  const done = () => { root.classList.remove('cutting'); wire.remove(); window.__ready = true; };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    renderWheel(); loop(); drawDip();
    if (rm || !gs || !root.classList.contains('cutting') || scrollY > 60) { done(); return; }
    gs.timeline({ delay: .5 })
      .to('.wire .line', { scaleX: 1, duration: .75, ease: 'power2.inOut' })
      .to('.wire .r', { left: 'calc(100% - 24px)', duration: .75, ease: 'power2.inOut' }, '<')
      .to('.wire .t', { yPercent: -102, rotation: -2, duration: .85, ease: 'power3.in' }, '+=.1')
      .to('.wire .b', { yPercent: 102, rotation: 1.5, duration: .85, ease: 'power3.in' }, '<')
      .to('.wire .line, .wire .tg', { opacity: 0, duration: .2 }, '<')
      .from('#wheelCv', { y: -260, scaleY: 1.12, duration: .9, ease: 'bounce.out' }, '-=.35')
      .from('.wheel h1', { yPercent: 30, opacity: 0, duration: .7, ease: 'power3.out' }, '<')
      .from('.note, .controls', { y: 40, opacity: 0, stagger: .1, duration: .5 }, '-=.4')
      .add(done);
  }).catch(done);
  addEventListener('load', () => ST && ST.refresh());
})();
