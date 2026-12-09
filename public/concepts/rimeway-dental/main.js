(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  if (root.classList.contains('opening')) setTimeout(() => root.classList.remove('opening'), 2400);

  let lenis;
  if (!rm && window.Lenis && gs && matchMedia('(pointer: fine)').matches) {
    lenis = window.__lenis = new window.Lenis({ lerp: .1 });
    lenis.on('scroll', () => ST && ST.update());
    gs.ticker.add(t => lenis.raf(t * 1000));
    gs.ticker.lagSmoothing(0);
  }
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
    const y = scrollY, past = y > 40;
    top.classList.toggle('solid', past);
    top.classList.toggle('away', y > lastY + 2 && y > hero.offsetHeight);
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
    const n = $('#name').value.trim();
    const why = $('[data-name="reason"] [aria-pressed="true"]').textContent;
    const who = $('[data-name="who"] [aria-pressed="true"]').textContent;
    const what = { Checkup: 'a checkup', Cleaning: 'a cleaning', 'Something hurts': 'a look at what hurts', 'Implant talk': 'an implant chat', 'Aligner talk': 'an aligner chat', 'Not sure': 'a plain visit' }[why];
    const people = { 'Just me': 'you', 'Me and the kids': 'you and the kids, back to back', 'Just the kids': 'the kids' }[who];
    $('#sent').textContent = n
      ? `Thanks, ${n}. We will call today to find a time for ${what}, for ${people}.${why === 'Something hurts' ? ' If it gets worse before then, call us straight away.' : ''}`
      : 'Add your first name and we will call you back.';
  });

  /* ---------- the letter flip ---------- */
  const items = $$('#treat li'), words = items.map(li => li.dataset.word.padEnd(7, ' ').slice(0, 7)), N = words.length;
  const flip = $('#flip'), dots = $$('.dots button'), pick = $('#pick');
  const cubes = [...Array(7)].map((_, i) => {
    const c = document.createElement('div'); c.className = 'cube';
    c.innerHTML = '<span class="face"></span><span class="face"></span><span class="face"></span><span class="face"></span>';
    flip.appendChild(c);
    return { el: c, faces: $$('.face', c), base: -9, i };
  });
  const STAG = .08, SPAN = N - 1 + STAG * 6;
  const step = x => { const k = Math.floor(x), fr = x - k, e = clamp((fr - .2) / .6); return clamp(k + e * e * (3 - 2 * e), 0, N - 1); };
  let active = -1;
  const setActive = j => {
    if (j === active) return; active = j;
    items.forEach((li, k) => li.classList.toggle('on', k === j));
    dots.forEach((d, k) => d.setAttribute('aria-current', k === j));
  };
  const flipTo = p => {
    const t = clamp(p) * SPAN;
    cubes.forEach(c => {
      const f = step(t - c.i * STAG), base = Math.floor(f);
      if (base !== c.base) {
        c.base = base;
        for (let w = base - 1; w <= base + 2; w++) if (w >= 0 && w < N) { const ch = words[w][c.i], fc = c.faces[w % 4]; fc.textContent = ch; fc.classList.toggle('blank', ch === ' '); }
      }
      c.el.style.transform = `rotateX(${f * 90}deg)`;
    });
    setActive(Math.round(step(t - 3 * STAG)));
  };
  window.__flipTo = flipTo;
  flipTo(0);

  let st = null;
  dots.forEach(d => d.addEventListener('click', () => {
    const j = +d.dataset.i;
    if (!st) { setActive(j); flipTo((j + .5 + STAG * 3) / SPAN * (j ? 1 : 0)); return; }
    const p = j ? clamp((j + .5 + STAG * 3) / SPAN) : 0;
    scrollToY(st.start + p * (st.end - st.start) + 1);
  }));
  pick.addEventListener('click', () => {
    setChip('reason', items[Math.max(active, 0)].dataset.reason);
    scrollToY($('#book').getBoundingClientRect().top + scrollY);
  });

  /* ---------- footer: tooth chart ---------- */
  const arch = $('#arch'), NS = 'http://www.w3.org/2000/svg';
  /* teeth are spaced by distance along the arch, so the narrow ends do not crowd */
  const RX = 270, RY = 175, CX = 320, CY = 205, GAP = 7, base = [34, 34, 32, 26, 24, 24, 22, 28, 28, 22, 24, 24, 26, 32, 34, 34];
  const samples = []; let L = 0, px = CX - RX, py = CY;
  for (let s = 0; s <= 600; s++) { const a = Math.PI * (1 - s / 600), x = CX + Math.cos(a) * RX, y = CY - Math.sin(a) * RY; L += Math.hypot(x - px, y - py); samples.push([L, a]); px = x; py = y; }
  const sc = (L * .98 - GAP * 15) / base.reduce((a, b) => a + b, 0), widths = base.map(w => w * sc);
  const angAt = d => { const i = samples.findIndex(s => s[0] >= d); return samples[Math.max(i, 0)][1]; };
  let acc = L * .01;
  widths.forEach((w, k) => {
    const ang = angAt(acc + w / 2); acc += w + GAP;
    const x = CX + Math.cos(ang) * RX, y = CY - Math.sin(ang) * RY;
    const rot = Math.atan2(RY * Math.cos(ang), RX * Math.sin(ang)) * 180 / Math.PI;
    const h = w * 1.25, g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'tooth');
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`);
    g.innerHTML = `<path d="M${-w / 2 + 6} ${-h / 2} H${w / 2 - 6} Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 8} V${h / 2 - 10} Q${w / 2} ${h / 2} ${w / 4} ${h / 2} Q0 ${h / 2 - 6} ${-w / 4} ${h / 2} Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 10} V${-h / 2 + 8} Q${-w / 2} ${-h / 2} ${-w / 2 + 6} ${-h / 2} Z"/><text y="${-h / 2 - 9}" transform="rotate(${-rot.toFixed(1)} 0 ${-h / 2 - 12})">${k + 1}</text>`;
    g.addEventListener('pointerenter', () => g.classList.add('on'));
    g.addEventListener('pointerleave', () => setTimeout(() => g.classList.remove('on'), 500));
    arch.appendChild(g);
  });
  if (!rm && 'IntersectionObserver' in window) {
    const teeth = $$('.tooth', arch);
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; io.disconnect();
      teeth.forEach((t, k) => { setTimeout(() => t.classList.add('on'), k * 70); setTimeout(() => t.classList.remove('on'), k * 70 + 450); });
    }), { threshold: .6 });
    io.observe(arch);
  }

  /* ---------- the pin waits for the page to settle ---------- */
  const startFlip = () => {
    if (rm || !gs || !ST) { window.__ready = true; return; }
    st = ST.create({
      trigger: '.care', start: 'top top', end: () => '+=' + innerHeight * 5, pin: '.care-stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onUpdate: self => flipTo(self.progress), onRefresh: self => flipTo(self.progress)
    });
    window.__ready = true;
  };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(startFlip); };
  afterLoad(() => idle(go, { timeout: 1500 }));
  addEventListener('scroll', go, { passive: true, once: true });
})();
