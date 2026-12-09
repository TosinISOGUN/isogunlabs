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
  const rnd = i => { const x = Math.sin(i * 91.7 + 12.3) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- hero: spin and steam ---------- */
  const spin = $('#spin');
  let angle = 0, vel = 0, grab = null, scrolled = 0;
  const turn = () => spin.style.transform = `rotate(${angle + scrolled}deg)`;
  const angleAt = e => { const r = spin.parentElement.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  spin.addEventListener('pointerdown', e => { e.preventDefault(); grab = angleAt(e); vel = 0; spin.classList.add('held'); try { spin.setPointerCapture(e.pointerId); } catch (_) { } });
  spin.addEventListener('pointermove', e => { if (grab === null) return; const a = angleAt(e); let d = a - grab; if (d > 180) d -= 360; if (d < -180) d += 360; angle += d; vel = d; grab = a; turn(); });
  const letGo = () => { if (grab === null) return; grab = null; spin.classList.remove('held'); if (!rm) coast(); };
  spin.addEventListener('pointerup', letGo); spin.addEventListener('pointercancel', letGo);
  function coast() { if (grab !== null || Math.abs(vel) < .05) return; angle += vel; vel *= .97; turn(); requestAnimationFrame(coast); }

  const sc = $('#steam'), sg = sc.getContext('2d');
  let puffs = [], steaming = false;
  function puff(x, y, big) { puffs.push({ x, y, r: 18 + Math.random() * 26, life: 1, s: Math.random() * 6, v: big ? 3 + Math.random() * 4 : .9 + Math.random() }); }
  function steam() {
    sg.clearRect(0, 0, 600, 700);
    if (Math.random() < .16) puff(160 + Math.random() * 280, 560);
    for (const p of puffs) {
      p.y -= p.v; p.r += .55; p.life -= .006; const x = p.x + Math.sin(p.y / 55 + p.s) * 24;
      const a = Math.max(0, Math.sin(p.life * Math.PI) * .34);
      const g = sg.createRadialGradient(x, p.y, 0, x, p.y, p.r);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      sg.fillStyle = g; sg.beginPath(); sg.arc(x, p.y, p.r, 0, 7); sg.fill();
    }
    puffs = puffs.filter(p => p.life > 0 && p.y > -80);
    if (steaming) requestAnimationFrame(steam);
  }
  if (!rm) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !steaming) { steaming = true; steam(); } else if (!e.isIntersecting) steaming = false; })).observe($('.hero'));

  /* ---------- nine hours ---------- */
  const NOTES = ['Bones in cold water. Nothing to see yet.', 'The first skim. We are fussy about the skim.', 'Ginger, spring onion, a charred onion goes in.', 'It starts to cloud. Good sign.', 'A hard rolling boil now. The kitchen windows fog.', 'The marrow lets go. It smells like winter.', 'Pale gold. Someone steals a spoonful.', 'Thick enough to coat your lips.', 'The ninth hour. This is what goes in your bowl.'];
  const STOPS = [[123, 141, 146], [150, 156, 148], [172, 166, 140], [192, 178, 138], [208, 190, 140], [222, 200, 146], [232, 206, 144], [238, 212, 150], [244, 218, 156]];
  const bits = $('#bits'), bubbles = $('#bubbles'), ring = $('#ring'), clock = $('#clock');
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  [['#e9dcc0', 150, 200, 74, 24, 30], ['#e9dcc0', 330, 300, 82, 26, -48], ['#e9dcc0', 290, 160, 60, 20, 78], ['#d8b48a', 180, 340, 46, 38, 12], ['#c78d3b', 330, 200, 36, 34, 0], ['#6e8f3c', 220, 270, 90, 10, -20], ['#6e8f3c', 240, 290, 80, 9, 8], ['#e4c26e', 380, 240, 30, 22, 40]].forEach(([fill, cx, cy, rx, ry, rot]) => bits.append(mk('ellipse', { cx, cy, rx, ry, fill, transform: `rotate(${rot} ${cx} ${cy})` })));
  for (let i = 0; i < 34; i++) {
    const a = rnd(i) * 7, d = Math.sqrt(rnd(i + 40)) * 175;
    const c = mk('circle', { cx: 250 + Math.cos(a) * d, cy: 250 + Math.sin(a) * d, r: 5 + rnd(i + 80) * 13 });
    c.style.animationDelay = -rnd(i + 3) * 1.4 + 's'; bubbles.append(c);
  }
  let lastHour = 0;
  function cook(h) {
    h = clamp(h, 1, 9);
    const i = Math.min(7, Math.floor(h) - 1), f = h - 1 - i;
    $('#liquid').setAttribute('fill', `rgb(${STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f)).join(',')})`);
    bits.style.opacity = clamp(1 - (h - 4) / 5, .18, 1);
    const boil = h < 2 ? 0 : h < 5 ? (h - 1) / 4 : h > 8 ? .4 : 1;
    $$('circle', bubbles).forEach((c, k) => c.style.display = k / 34 < boil ? '' : 'none');
    const a = (h / 9) * Math.PI * 2 - .001, x = 250 + Math.sin(a) * 231, y = 250 - Math.cos(a) * 231;
    ring.setAttribute('d', `M250 19A231 231 0 ${a > Math.PI ? 1 : 0} 1 ${x} ${y}`);
    const n = Math.round(h);
    if (n !== lastHour) { lastHour = n; $('#hour').textContent = n; $('#hourNote').textContent = NOTES[n - 1]; }
  }
  const broth = $('.broth');
  function byScroll() {
    if (rm) return;
    const r = broth.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    const h = 1 + clamp(p / .9, 0, 1) * 8;
    clock.value = h; cook(h);
  }
  clock.addEventListener('input', () => cook(+clock.value));
  cook(1);

  /* ---------- pull and fold ---------- */
  const dc = $('#dough'), d = dc.getContext('2d');
  let folds = 0, spread = 300, from = null, springing = 0;
  const PULL = ['One fat rope. Start pulling.', 'Two. It remembers being one.', 'Four. Getting somewhere.', 'Eight. Dust it with flour.', 'Sixteen. Now it looks like food.', 'Thirty two. Do not sneeze.', 'Sixty four. Thin ramen. Perfect.', 'One hundred and twenty eight. Show off.'];
  const hand = (x, flip) => {
    d.save(); d.translate(x, 190); d.scale(flip, 1);
    d.fillStyle = '#1f2f6b'; d.beginPath(); d.roundRect(-190, -52, 120, 104, 26); d.fill();
    d.fillStyle = '#e0ac85'; d.strokeStyle = '#8c5a3c'; d.lineWidth = 4;
    d.beginPath(); d.roundRect(-88, -46, 84, 92, 34); d.fill(); d.stroke();
    for (let i = 0; i < 4; i++) { d.beginPath(); d.roundRect(-28, -44 + i * 22, 54, 21, 11); d.fill(); d.stroke(); }
    d.restore();
  };
  function drawDough() {
    d.clearRect(0, 0, 1200, 520);
    const n = 2 ** folds, half = spread / 2, x0 = 600 - half, x1 = 600 + half;
    const width = Math.max(2.2, 62 / Math.sqrt(n * 1.25));
    const sag = 40 + 190 * (1 - clamp((spread - 260) / 560, 0, 1));
    d.lineCap = 'round';
    const show = Math.min(n, 128);
    for (let i = 0; i < show; i++) {
      const t = show === 1 ? .5 : i / (show - 1), y = 190 + (t - .5) * Math.min(80, n * 6);
      const drop = sag + (t - .5) * 150 + (rnd(i) - .5) * 26;
      d.strokeStyle = i % 3 === 0 ? '#e8c36a' : i % 3 === 1 ? '#f2d488' : '#d9ac52';
      d.lineWidth = width;
      d.beginPath(); d.moveTo(x0, y); d.bezierCurveTo(x0 + spread * .25, y + drop, x1 - spread * .25, y + drop, x1, y); d.stroke();
    }
    d.fillStyle = 'rgba(160,140,110,.5)';
    for (let i = 0; i < 90; i++) { d.beginPath(); d.arc(250 + rnd(i + 5) * 700, 440 + rnd(i + 6) * 60, 1 + rnd(i + 7) * 3, 0, 7); d.fill(); }
    hand(x0, 1); hand(x1, -1);
  }
  function foldIt() {
    if (folds >= 7) return;
    folds++;
    $('#strands').textContent = 2 ** folds; $('#strandWord').textContent = 'strands';
    $('#pullNote').textContent = PULL[folds];
    spring(300);
  }
  function spring(to) {
    cancelAnimationFrame(springing);
    if (rm) { spread = to; drawDough(); return; }
    const start = spread, t0 = performance.now();
    const step = now => { const p = clamp((now - t0) / 420, 0, 1), e = 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2); spread = start + (to - start) * e; drawDough(); if (p < 1) springing = requestAnimationFrame(step); };
    springing = requestAnimationFrame(step);
  }
  const xOf = e => { const r = dc.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 1200; };
  dc.addEventListener('pointerdown', e => { e.preventDefault(); cancelAnimationFrame(springing); from = { side: Math.abs(xOf(e) - 600), spread }; try { dc.setPointerCapture(e.pointerId); } catch (_) { } });
  dc.addEventListener('pointermove', e => { if (!from) return; spread = clamp(from.spread + (Math.abs(xOf(e) - 600) - from.side) * 2, 220, 860); drawDough(); });
  const release = () => { if (!from) return; from = null; if (spread > 640) foldIt(); else spring(300); };
  dc.addEventListener('pointerup', release); dc.addEventListener('pointercancel', release);
  $('#fold').onclick = () => { if (folds >= 7) return; spring(820); setTimeout(foldIt, rm ? 0 : 440); };
  $('#redough').onclick = () => { folds = 0; $('#strands').textContent = 1; $('#strandWord').textContent = 'strand'; $('#pullNote').textContent = PULL[0]; spring(300); };
  drawDough();

  /* ---------- build the bowl ---------- */
  const BROTHS = [['Tonkotsu', '#efdcae', 22], ['Shoyu', '#a8672a', 20], ['Miso', '#c98a2e', 21], ['Garden', '#b9a45a', 19]];
  const FIRM = ['Firm', 'Medium', 'Soft'];
  const slice = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="62" fill="#c98f66" stroke="#7a4325" stroke-width="5"/><path d="M-44 -8C-30 -40 24 -42 38 -12C48 18 8 36 -14 22C-32 10 -14 -12 6 -8C20 -4 14 12 2 8" fill="none" stroke="#f2ddc4" stroke-width="12" stroke-linecap="round"/></g>`;
  const TOPS = {
    'Chashu': { price: 5, art: () => slice(385, 215, 10) + slice(355, 175, -20) + slice(410, 262, 30) },
    'Egg': { price: 3, art: () => `<g transform="translate(212 232) rotate(-24)"><ellipse rx="55" ry="66" fill="#fff6e2" stroke="#b98954" stroke-width="5"/><ellipse cy="6" rx="31" ry="34" fill="#f2a81d"/><ellipse cy="12" rx="17" ry="16" fill="#e2700f"/></g>` },
    'Nori': { price: 2, art: () => `<g transform="translate(300 110) rotate(8)"><rect x="-56" y="-44" width="112" height="132" rx="4" fill="#1d3524" stroke="#0e1d13" stroke-width="3"/><path d="M-40 -28L40 60M-44 20L10 74" stroke="#2f4d37" stroke-width="3"/></g>` },
    'Greens': { price: 2, art: () => Array.from({ length: 12 }, (_, i) => `<ellipse cx="${150 + rnd(i) * 70}" cy="${315 + rnd(i + 9) * 90}" rx="34" ry="13" fill="${i % 2 ? '#2f6b2a' : '#4a8c34'}" transform="rotate(${rnd(i + 4) * 180} ${150 + rnd(i) * 70} ${315 + rnd(i + 9) * 90})"/>`).join('') },
    'Naruto': { price: 2, art: () => [[272, 392], [322, 420]].map(([x, y]) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<circle cx="${Math.cos(i * .785) * 30}" cy="${Math.sin(i * .785) * 30}" r="13" fill="#fff4ea"/>`).join('')}<circle r="31" fill="#fff4ea"/><path d="M0 0c8 -4 12 8 0 12c-18 4 -22 -22 -2 -24c22 -2 30 28 6 34" fill="none" stroke="#e86a7c" stroke-width="7" stroke-linecap="round"/></g>`).join('') },
    'Corn': { price: 2, art: () => Array.from({ length: 34 }, (_, i) => `<rect x="${370 + rnd(i + 2) * 80}" y="${330 + rnd(i + 30) * 76}" width="17" height="15" rx="6" fill="${i % 3 ? '#f6c624' : '#ffd94f'}" stroke="#c28f0c" stroke-width="2"/>`).join('') },
    'Bamboo': { price: 2, art: () => [0, 1, 2, 3].map(i => `<rect x="${240 + i * 12}" y="${300 + i * 22}" width="116" height="24" rx="7" fill="#d8ac5a" stroke="#8f6824" stroke-width="3" transform="rotate(-28 ${300 + i * 12} ${312 + i * 22})"/>`).join('') },
    'Scallion': { price: 1, art: () => Array.from({ length: 46 }, (_, i) => { const a = rnd(i + 50) * 7, r = Math.sqrt(rnd(i + 90)) * 74; return `<circle cx="${296 + Math.cos(a) * r}" cy="${268 + Math.sin(a) * r}" r="${5 + rnd(i) * 4}" fill="none" stroke="${i % 3 ? '#5da632' : '#c9e58a'}" stroke-width="4"/>`; }).join('') }
  };
  const HEAT = ['No thank you', 'A whisper', 'Warm', 'Properly hot', 'Sweating', 'Regret'];
  const order = { broth: 0, firm: 0, tops: ['Chashu', 'Egg', 'Scallion'], heat: 1 };
  const noodles = n => Array.from({ length: n }, (_, i) => {
    const y = 150 + i * (300 / n) + (rnd(i) - .5) * 20, w = order.firm === 2 ? 34 : order.firm === 1 ? 24 : 15;
    return `<path d="M${110 + rnd(i + 5) * 40} ${y}q40 ${-w} 80 0t80 0t80 0t80 0t${50 + rnd(i + 8) * 30} ${(rnd(i + 2) - .5) * 40}" fill="none" stroke="${i % 2 ? '#f4d672' : '#e9c353'}" stroke-width="8" stroke-linecap="round"/>`;
  }).join('');
  const oil = () => Array.from({ length: order.heat * 22 }, (_, i) => { const a = rnd(i + 7) * 7, r = Math.sqrt(rnd(i + 300)) * 205; return `<circle cx="${300 + Math.cos(a) * r}" cy="${300 + Math.sin(a) * r}" r="${3 + rnd(i + 11) * 7}" fill="${i % 4 ? '#d83a14' : '#8d1a05'}" opacity=".85"/>`; }).join('');
  const rim = `<circle cx="300" cy="300" r="290" fill="#1f2f6b"/><circle cx="300" cy="300" r="262" fill="none" stroke="#fbf6ea" stroke-width="44" stroke-dasharray="9 12"/><circle cx="300" cy="300" r="238" fill="#fbf6ea"/>`;
  function bowlSVG(id, level, noodleCount, tops, fresh) {
    const r = 224 * (.55 + level * .45);
    return `<defs><clipPath id="${id}"><circle cx="300" cy="300" r="${r}"/></clipPath></defs>${rim}<circle cx="300" cy="300" r="${r}" fill="${BROTHS[order.broth][1]}"/><g clip-path="url(#${id})">${noodles(noodleCount)}${tops.map(t => `<g class="top-item${t === fresh ? ' fresh' : ''}">${TOPS[t].art()}</g>`).join('')}${oil()}</g>`;
  }
  const price = () => BROTHS[order.broth][2] + order.tops.reduce((a, t) => a + TOPS[t].price, 0);
  function bowlName() {
    const head = order.heat >= 4 ? 'Volcano' : order.tops.length >= 6 ? 'Everything' : order.tops.length === 0 ? 'Naked' : order.tops.includes('Egg') ? 'Golden' : 'Quiet';
    return `The ${head} ${BROTHS[order.broth][0]}`;
  }
  function paint(fresh) {
    $('#bowl').innerHTML = bowlSVG('c1', 1, 11, order.tops, fresh);
    $('#bowlName').textContent = bowlName();
    $('#bowlPrice').textContent = 'A$' + price();
    resetMeal();
  }
  function chips(host, names, isOn, onPick) {
    names.forEach((n, i) => {
      const b = el('button', '', n); b.type = 'button';
      b.onclick = () => { const fresh = onPick(i, n); $$('button', host).forEach((x, k) => x.setAttribute('aria-pressed', isOn(k, names[k]))); paint(fresh); };
      b.setAttribute('aria-pressed', isOn(i, n)); host.append(b);
    });
  }
  chips($('#broths'), BROTHS.map(b => b[0]), i => order.broth === i, i => { order.broth = i; });
  chips($('#firm'), FIRM, i => order.firm === i, i => { order.firm = i; });
  chips($('#tops'), Object.keys(TOPS), (i, n) => order.tops.includes(n), (i, n) => {
    if (order.tops.includes(n)) { order.tops = order.tops.filter(t => t !== n); return; }
    order.tops.push(n); return n;
  });
  $('#heat').addEventListener('input', e => { order.heat = +e.target.value; $('#heatName').textContent = HEAT[order.heat]; paint(); });

  /* ---------- slurp ---------- */
  let left = 6, extra = 0;
  const SLURPS = ['Gone. You can see the bottom.', 'Last mouthful. Tip the bowl.', 'The egg was the right call.', 'Broth on your glasses.', 'Louder. Good.', 'That is a proper slurp.'];
  const sticks = $('#sticks');
  $('#lift').innerHTML = Array.from({ length: 7 }, (_, i) => `<path d="M${118 + i * 9} 200q-18 40 0 80t0 80t0 50" fill="none" stroke="${i % 2 ? '#f4d672' : '#e9c353'}" stroke-width="6" stroke-linecap="round"/>`).join('');
  function meal() {
    const keep = Math.ceil(order.tops.length * left / 6);
    $('#eatBowl').innerHTML = bowlSVG('c2', left / 6, Math.round(11 * left / 6), order.tops.slice(0, keep));
    $('#lift').style.display = left ? '' : 'none';
  }
  function resetMeal() { left = 6; $('#slurpNote').textContent = 'Steaming. Go.'; $('#slurp').textContent = 'Slurp'; meal(); }
  $('#slurp').onclick = () => {
    if (!left) { resetMeal(); return; }
    sticks.classList.add('up');
    setTimeout(() => {
      sticks.classList.remove('up'); left--; meal();
      $('#slurpNote').textContent = SLURPS[left];
      if (!left) $('#slurp').textContent = 'Another bowl';
    }, rm ? 0 : 380);
  };
  $('#kaedama').onclick = () => { extra++; left = 6; $('#slurp').textContent = 'Slurp'; meal(); $('#slurpNote').textContent = extra > 2 ? `Refill number ${extra}. We are impressed.` : 'Fresh noodles into the last of your broth.'; };
  paint();

  /* ---------- ticket ---------- */
  let serving = 41, mine = 0;
  $('#ticketBtn').onclick = () => {
    const t = $('#ticket');
    mine = serving + 6;
    t.classList.remove('out'); void t.offsetWidth;
    t.innerHTML = `Your number<b>${mine}</b>${bowlName()}`;
    t.classList.add('out');
    $('#ticketBtn').textContent = 'Print another';
  };

  /* ---------- scroll ---------- */
  const soup = $('#soup');
  function drain() {
    const r = $('.empty-bowl').getBoundingClientRect();
    const p = rm ? 1 : clamp((innerHeight - r.top - r.height * .35) / (r.height * .6), 0, 1);
    soup.style.setProperty('--s', 75 * (1 - p) + '%');
  }
  const onScroll = () => {
    $('.top').classList.toggle('stuck', scrollY > 40);
    byScroll(); drain();
    if (!rm && scrollY < innerHeight) { scrolled = scrollY * .12; turn(); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!rm && gs) {
    gs.fromTo('.photo-break img', { scale: 1.22, yPercent: -5 }, { scale: 1.04, yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.photo-break', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.tags li', { y: -140, rotation: i => (i % 2 ? 12 : -12), opacity: 0, stagger: .09, duration: 1.1, ease: 'elastic.out(1,.5)', scrollTrigger: { trigger: '.tags', start: 'top 80%' } });
    gs.from('.sleeves figure', { y: 90, opacity: 0, stagger: .12, duration: .8, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.sleeves', start: 'top 78%' } });
    let n = 41;
    ST.create({ trigger: '.machine', start: 'top 80%', once: true, onEnter: () => setInterval(() => { if (n < 46) { serving = ++n; $('#serving').textContent = n; } }, 2600) });
  }

  /* ---------- reveal: lift the lid ---------- */
  const lid = $('.lid-screen');
  const done = () => { root.classList.remove('lidded'); lid.remove(); window.__ready = true; };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const img = spin.complete ? Promise.resolve() : new Promise(r => { spin.onload = spin.onerror = r; });
  Promise.all([fonts, img]).then(() => {
    if (rm || !gs || !root.classList.contains('lidded') || scrollY > 60) { done(); return; }
    gs.timeline({ delay: .4 })
      .to('.lid', { rotation: -5, y: -24, duration: .25, ease: 'power2.out' })
      .add(() => { for (let i = 0; i < 40; i++) puff(100 + Math.random() * 400, 520 + Math.random() * 120, true); })
      .to('.lid', { yPercent: -125, rotation: -22, duration: .9, ease: 'power3.in' })
      .to(lid, { backgroundColor: 'rgba(31,47,107,0)', duration: .45 }, '-=.4')
      .from('.hero-bowl', { scale: .6, duration: .9, ease: 'back.out(1.6)' }, '-=.45')
      .from('.hero h1 span', { x: i => i ? 90 : -90, opacity: 0, duration: .7, ease: 'power3.out', stagger: .12 }, '-=.6')
      .add(done);
  });
  addEventListener('load', () => ST && ST.refresh());
})();
