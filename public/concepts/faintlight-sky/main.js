(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const phone = matchMedia('(max-width: 760px)');

  if (root.classList.contains('opening')) setTimeout(() => root.classList.remove('opening'), 2200);

  /* GSAP, ScrollTrigger and Lenis load when first needed (at once on desktop, on first scroll on phones) */
  let gs, ST, lenis, vendorP;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const loadVendor = () => vendorP || (vendorP = load('vendor/gsap.min.js').then(() => load('vendor/ScrollTrigger.min.js')).then(() => {
    gs = window.gsap; ST = window.ScrollTrigger; gs.registerPlugin(ST);
    if (rm || !matchMedia('(pointer: fine)').matches) return;
    return load('vendor/lenis.min.js').then(() => {
      lenis = window.__lenis = new window.Lenis({ lerp: .1 });
      lenis.on('scroll', () => ST.update());
      gs.ticker.add(t => lenis.raf(t * 1000));
      gs.ticker.lagSmoothing(0);
    });
  }).catch(() => {}));
  if (!rm && !phone.matches) loadVendor();
  const scrollToY = y => lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault();
    scrollToY(t.getBoundingClientRect().top + scrollY);
  }));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- header ---------- */
  const top = $('.top'), hero = $('.hero');
  let lastY = scrollY;
  const head = () => {
    const y = scrollY, past = y > hero.offsetHeight - 70;
    top.classList.toggle('solid', y > (phone.matches ? $('.hero-pic').offsetHeight - 60 : 20));
    top.classList.toggle('away', past && y > lastY + 2);
    if (y < lastY - 2) top.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();

  /* ---------- booking ---------- */
  const setChip = (name, label) => $$(`[data-name="${name}"] button`).forEach(x => x.setAttribute('aria-pressed', x.textContent === label));
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), size = $('#size').value;
    const season = $('[data-name="season"] [aria-pressed="true"]').textContent.toLowerCase();
    const tour = $('[data-name="tour"] [aria-pressed="true"]').textContent;
    const who = size === '1' ? 'one' : size === '7 or more' ? 'a group of seven or more' : 'a party of ' + size;
    $('#sent').textContent = n
      ? `Thanks, ${n}. We will write within a day with ${season} dates for ${tour}, for ${who}, each one picked around the new moon.`
      : 'Add your first name and we will write back.';
  });

  /* ---------- the sky: particle morph ---------- */
  /* constellations in a unit box: stars [x, y, size, tint], lines as star index pairs, labels by star index */
  const SHAPES = [
    { name: 'Spring', stars: [[.06, .34, 1, 0], [.18, .25, 1.1, 0], [.30, .24, 1.1, 0], [.41, .31, .8, 0], [.43, .46, 1, 0], [.60, .48, 1.1, 0], [.60, .29, 1.3, 1], [.75, .21, .6, 0], [.90, .30, .6, 0], [.71, .63, .6, 0], [.83, .78, .6, 0], [.50, .66, .6, 0], [.54, .83, .6, 0]],
      lines: [[0, 1], [1, 2], [2, 3], [3, 6], [6, 5], [5, 4], [4, 3], [6, 7], [7, 8], [5, 9], [9, 10], [4, 11], [11, 12]], labels: { 6: 'Dubhe', 1: 'Mizar', 0: 'Alkaid' } },
    { name: 'Summer', stars: [[.66, .08, .8, 0], [.71, .16, .8, 0], [.72, .27, .7, 0], [.63, .24, .7, 0], [.56, .34, 1.5, 3], [.52, .43, .7, 0], [.49, .52, .7, 0], [.47, .62, .8, 0], [.44, .72, .8, 0], [.37, .81, .8, 0], [.27, .85, .8, 0], [.19, .79, .9, 0], [.20, .69, 1, 0], [.27, .66, .7, 0]],
      lines: [[0, 3], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]], labels: { 4: 'Antares', 12: 'Shaula' } },
    { name: 'Autumn', stars: [[.50, .08, 1.5, 2], [.50, .38, 1.1, 0], [.50, .60, .7, 0], [.50, .88, 1, 1], [.31, .46, .9, 0], [.17, .58, .7, 0], [.69, .30, .9, 0], [.84, .22, .7, 0]],
      lines: [[0, 1], [1, 2], [2, 3], [5, 4], [4, 1], [1, 6], [6, 7]], labels: { 0: 'Deneb', 3: 'Albireo' } },
    { name: 'Winter', stars: [[.30, .20, 1.6, 3], [.68, .25, 1.1, 2], [.47, .08, .7, 0], [.40, .51, 1, 2], [.48, .48, 1, 2], [.56, .45, 1, 2], [.35, .82, 1, 2], [.71, .79, 1.6, 2], [.47, .62, .6, 1]],
      lines: [[2, 0], [2, 1], [0, 3], [1, 5], [3, 4], [4, 5], [3, 6], [5, 7]], labels: { 0: 'Betelgeuse', 7: 'Rigel', 1: 'Bellatrix' } }
  ];
  const TINTS = ['255,248,236', '255,226,170', '205,222,255', '255,170,120'];

  const canvas = $('#stars'), ctx = canvas.getContext('2d');
  const stage = $('.stage'), seasons = $$('#seasons li'), pills = $$('.pills button');
  const N = phone.matches ? 1500 : 2600;
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());

  /* per particle: sky home, twinkle, scatter direction */
  const hx = new Float32Array(N), hy = new Float32Array(N), tw = new Float32Array(N), ph = new Float32Array(N), sz = new Float32Array(N), sa = new Float32Array(N), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    hx[i] = rnd(); hy[i] = rnd(); tw[i] = .6 + rnd() * 2.2; ph[i] = rnd() * 6.28;
    sz[i] = rnd() < .08 ? 1.6 : rnd() < .4 ? 1.1 : .8; sa[i] = rnd() * 6.28; sd[i] = .03 + rnd() * .16;
  }
  /* per shape: role (0 sky, 1 line, 2 star), unit target, star tint */
  const K = SHAPES.length;
  const role = SHAPES.map(() => new Uint8Array(N)), ux = SHAPES.map(() => new Float32Array(N)), uy = SHAPES.map(() => new Float32Array(N));
  const gx = SHAPES.map(() => new Float32Array(N)), gy = SHAPES.map(() => new Float32Array(N)), tint = SHAPES.map(() => new Uint8Array(N)), sig = SHAPES.map(() => new Float32Array(N));
  SHAPES.forEach((S, k) => {
    const order = [...Array(N).keys()];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const nStar = Math.round(N * .26), nLine = Math.round(N * .3);
    const wsum = S.stars.reduce((a, s) => a + s[2] * s[2], 0);
    let o = 0;
    S.stars.forEach((s, si) => {
      const c = si === S.stars.length - 1 ? nStar - o : Math.round(nStar * s[2] * s[2] / wsum);
      for (let q = 0; q < c && o < nStar; q++, o++) {
        const i = order[o]; role[k][i] = 2; ux[k][i] = s[0]; uy[k][i] = s[1]; gx[k][i] = gauss(); gy[k][i] = gauss(); tint[k][i] = s[3]; sig[k][i] = 1.6 + s[2] * 2.4;
      }
    });
    const lens = S.lines.map(([a, b]) => Math.hypot(S.stars[a][0] - S.stars[b][0], S.stars[a][1] - S.stars[b][1])), L = lens.reduce((a, b) => a + b, 0);
    for (let q = 0; q < nLine; q++) {
      const i = order[nStar + q];
      let r = rnd() * L, li = 0; while (r > lens[li] && li < lens.length - 1) r -= lens[li++];
      const [a, b] = S.lines[li], t = r / lens[li], A = S.stars[a], B = S.stars[b];
      role[k][i] = 1; ux[k][i] = A[0] + (B[0] - A[0]) * t; uy[k][i] = A[1] + (B[1] - A[1]) * t; gx[k][i] = gauss(); gy[k][i] = gauss(); sig[k][i] = .7;
    }
  });

  /* glow sprites, one per tint */
  const sprites = TINTS.map(c => {
    const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, `rgba(${c},.9)`); r.addColorStop(.18, `rgba(${c},.35)`); r.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  });

  let W = 0, H = 0, dpr = 1, box = { x: 0, y: 0, s: 1 };
  const resize = () => {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, phone.matches ? 1.5 : 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (phone.matches && rm) {
      const s = W * .66; box = { x: (W - s) / 2, y: 36, s };
    } else if (phone.matches) {
      const copy = $('.sky-copy').offsetHeight, room = H - copy - 64;
      const s = Math.min(W * .9, room); box = { x: (W - s) / 2, y: 64 + (room - s) / 2, s };
    } else {
      const s = Math.min(H * .76, W * .5); box = { x: W * .7 - s / 2, y: (H - s) / 2 + 10, s };
    }
    draw(cur);
  };

  /* progress keys: -1 is the open sky */
  const KEYS = [[0, -1], [.06, -1], [.17, 0], [.27, 0], [.39, 1], [.49, 1], [.61, 2], [.71, 2], [.83, 3], [1, 3]];
  const SEASON_P = [.22, .44, .66, .92];
  const stateAt = p => {
    for (let j = 0; j < KEYS.length - 1; j++) {
      const [p0, a] = KEYS[j], [p1, b] = KEYS[j + 1];
      if (p <= p1) return { a, b, t: a === b ? 0 : ease(clamp((p - p0) / (p1 - p0))) };
    }
    return { a: 3, b: 3, t: 0 };
  };
  const formed = (st, k) => (st.a === k ? 1 - st.t : 0) + (st.b === k ? st.t : 0);

  let cur = 0, active = -1, clockT = 0;
  const setActive = j => {
    if (j === active) return; active = j;
    seasons.forEach((li, k) => li.classList.toggle('on', k === j));
    pills.forEach((b, k) => b.setAttribute('aria-current', k === j));
  };
  const pos = (k, i, out) => {
    if (k < 0 || role[k][i] === 0) { out.x = hx[i] * W; out.y = hy[i] * H; out.r = 0; return; }
    out.x = box.x + ux[k][i] * box.s + gx[k][i] * sig[k][i]; out.y = box.y + uy[k][i] * box.s + gy[k][i] * sig[k][i]; out.r = role[k][i];
  };
  const A = { x: 0, y: 0, r: 0 }, B = { x: 0, y: 0, r: 0 };
  function draw(p) {
    if (!W) return;
    const st = stateAt(p), t = st.t, bump = Math.sin(Math.PI * t), m = Math.min(W, H);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    /* constellation lines */
    for (let k = 0; k < K; k++) {
      const f = formed(st, k); if (f < .02) continue;
      const S = SHAPES[k];
      ctx.strokeStyle = `rgba(159,176,212,${(.3 * f * f).toFixed(3)})`; ctx.lineWidth = 1;
      ctx.beginPath();
      S.lines.forEach(([a, b]) => { ctx.moveTo(box.x + S.stars[a][0] * box.s, box.y + S.stars[a][1] * box.s); ctx.lineTo(box.x + S.stars[b][0] * box.s, box.y + S.stars[b][1] * box.s); });
      ctx.stroke();
    }
    /* particles */
    const time = rm ? 0 : clockT;
    for (let i = 0; i < N; i++) {
      pos(st.a, i, A); pos(st.b, i, B);
      const x = A.x + (B.x - A.x) * t + Math.cos(sa[i]) * sd[i] * m * bump;
      const y = A.y + (B.y - A.y) * t + Math.sin(sa[i]) * sd[i] * m * bump;
      const r = A.r + (B.r - A.r) * t;
      const twk = .55 + .45 * Math.sin(time * tw[i] + ph[i]);
      const a = r < .01 ? .3 + .6 * twk * (sz[i] > 1.5 ? 1 : .7) : .3 + .3 * r + (1 - r / 2) * .2 * twk;
      const s = sz[i] + r * .45;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = r > 1.4 ? '#fff6e6' : '#e9e4f2';
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    /* star glows and names */
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < K; k++) {
      const f = formed(st, k); if (f < .02) continue;
      SHAPES[k].stars.forEach(s => {
        const R = (10 + s[2] * 22) * (box.s / 520 + .4) * (.9 + .1 * Math.sin(time * 1.3 + s[0] * 9));
        ctx.globalAlpha = f * f * Math.min(1, .45 + s[2] * .35);
        ctx.drawImage(sprites[s[3]], box.x + s[0] * box.s - R, box.y + s[1] * box.s - R, R * 2, R * 2);
      });
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = `400 ${phone.matches ? 10.5 : 12}px "Red Hat Mono", monospace`;
    ctx.fillStyle = '#c9d4ee';
    for (let k = 0; k < K; k++) {
      const f = formed(st, k); if (f < .6) continue;
      ctx.globalAlpha = ((f - .6) / .4) * .85;
      Object.entries(SHAPES[k].labels).forEach(([si, name]) => {
        const s = SHAPES[k].stars[si], x = box.x + s[0] * box.s, y = box.y + s[1] * box.s;
        const right = s[0] < .7;
        ctx.textAlign = right ? 'left' : 'right';
        ctx.fillText(name.toUpperCase(), x + (right ? 14 : -14), y + 4);
      });
    }
    ctx.globalAlpha = 1;
    const j = p < .3 ? 0 : p < .52 ? 1 : p < .74 ? 2 : 3;
    setActive(j);
  }
  window.__skyTo = p => { cur = clamp(p); draw(cur); };

  /* twinkle loop only while the stage is on screen */
  let raf = 0, visible = false, t0 = performance.now();
  const loop = now => { clockT = (now - t0) / 1000; draw(cur); raf = visible ? requestAnimationFrame(loop) : 0; };
  if (!rm) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(stage);

  let st = null;
  pills.forEach(b => b.addEventListener('click', () => {
    const j = +b.dataset.i;
    if (!st) { cur = SEASON_P[j]; draw(cur); return; }
    scrollToY(st.start + SEASON_P[j] * (st.end - st.start) + 1);
  }));
  $('#pick').addEventListener('click', () => {
    setChip('season', seasons[Math.max(active, 0)].dataset.season);
    scrollToY($('#book').getBoundingClientRect().top + scrollY);
  });

  /* ---------- footer star wheel ---------- */
  const NS = 'http://www.w3.org/2000/svg', disc = $('#disc');
  const dots = $('#discstars'), months = $('#months');
  let html = '';
  for (let i = 0; i < 220; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 245, big = rnd() < .1;
    html += `<circle cx="${(300 + Math.cos(a) * r).toFixed(1)}" cy="${(300 + Math.sin(a) * r).toFixed(1)}" r="${big ? 1.9 : .9 + rnd() * .5}" fill="#f3ead7" opacity="${big ? .95 : .5 + rnd() * .3}"/>`;
  }
  SHAPES.forEach((S, k) => {
    const ang = k * Math.PI / 2 + .5, cx = 300 + Math.cos(ang) * 135, cy = 300 + Math.sin(ang) * 135, s = 120;
    html += `<g transform="rotate(${(ang * 57.3 + 90).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})">`;
    S.lines.forEach(([a, b]) => html += `<line x1="${(cx + (S.stars[a][0] - .5) * s).toFixed(1)}" y1="${(cy + (S.stars[a][1] - .5) * s).toFixed(1)}" x2="${(cx + (S.stars[b][0] - .5) * s).toFixed(1)}" y2="${(cy + (S.stars[b][1] - .5) * s).toFixed(1)}" stroke="#9fb0d4" stroke-width=".8" opacity=".55"/>`);
    S.stars.forEach(st2 => html += `<circle cx="${(cx + (st2[0] - .5) * s).toFixed(1)}" cy="${(cy + (st2[1] - .5) * s).toFixed(1)}" r="${(1.2 + st2[2] * 1.4).toFixed(1)}" fill="#fff6e6"/>`);
    html += '</g>';
  });
  dots.innerHTML = html;
  const MN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  months.innerHTML = MN.map((m, i) => {
    const a = i * 30; return `<text x="300" y="${300 + 270}" text-anchor="middle" transform="rotate(${-a} 300 300)">${m}</text>` +
      `<line x1="300" y1="${300 + 252}" x2="300" y2="${300 + 258}" stroke="#e9dfcc" stroke-width="1" transform="rotate(${-a + 15} 300 300)"/>`;
  }).join('');
  /* start on the current month in the date window */
  let base = new Date().getMonth() * 30, drag = 0, spin = 0;
  const turn = () => { disc.style.transform = `rotate(${(base + drag + spin).toFixed(2)}deg)`; };
  turn();
  if (!rm) {
    const foot = $('.foot');
    addEventListener('scroll', () => {
      const r = foot.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { spin = (innerHeight - r.top) * .06; turn(); }
    }, { passive: true });
  }
  const wheel = $('#wheel');
  let down = null;
  wheel.addEventListener('pointerdown', e => {
    const r = wheel.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    down = { cx, cy, a: Math.atan2(e.clientY - cy, e.clientX - cx), d: drag }; wheel.setPointerCapture(e.pointerId);
  });
  wheel.addEventListener('pointermove', e => {
    if (!down) return;
    const a = Math.atan2(e.clientY - down.cy, e.clientX - down.cx);
    drag = down.d + (a - down.a) * 57.2958; turn();
  });
  const up = () => { down = null; };
  wheel.addEventListener('pointerup', up); wheel.addEventListener('pointercancel', up);

  /* ---------- start the sky after first paint ---------- */
  const startSky = () => {
    resize();
    addEventListener('resize', () => { resize(); });
    if (rm || !gs || !ST) { cur = .92; draw(cur); window.__ready = true; return; }
    st = ST.create({
      trigger: '.sky', start: 'top top', end: () => '+=' + innerHeight * 4, pin: '.stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onUpdate: self => { cur = self.progress; if (!visible) draw(cur); }, onRefresh: self => { cur = self.progress; resize(); }
    });
    /* a deep link below the stage moved when the pin spacer arrived: go back to it */
    const target = location.hash && $(location.hash);
    if (target && target.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_PRECEDING) scrollTo(0, target.getBoundingClientRect().top + scrollY);
    window.__ready = true;
  };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(() => rm ? startSky() : loadVendor().then(startSky)); };
  /* phones: draw the open sky once after load, and build the pin on the first scroll or touch */
  if (phone.matches && !rm) {
    afterLoad(() => idle(() => { if (!started) { resize(); window.__ready = true; } }, { timeout: 2500 }));
    addEventListener('touchstart', go, { passive: true, once: true });
  } else afterLoad(() => idle(go, { timeout: 1500 }));
  addEventListener('scroll', go, { passive: true, once: true });
})();
