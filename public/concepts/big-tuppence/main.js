(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const root = document.documentElement;
  const rm = root.classList.contains('rm');
  const gs = window.gsap;
  if (gs && window.ScrollTrigger) gs.registerPlugin(window.ScrollTrigger);
  let lenis = null;
  if (!rm && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new window.Lenis({ lerp: .11, anchors: true });
    window.__lenis = lenis;
    lenis.on('scroll', () => window.ScrollTrigger.update());
    gs.ticker.add(t => lenis.raf(t * 1000)); gs.ticker.lagSmoothing(0);
  }
  const rnd = (n) => { const x = Math.sin(n * 77.7) * 4321.9; return x - Math.floor(x); };

  /* ---------- the ingredients, drawn ---------- */
  const O = 'stroke="#25120a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const dots = (n, fn, seed = 1) => Array.from({ length: n }, (_, i) => fn(rnd(i + seed), rnd(i * 3 + seed), i)).join('');
  const patty = (fill, crust) => {
    let d = 'M22 44';
    for (let x = 22; x <= 378; x += 27) d += ` Q${x + 13} ${26 + rnd(x) * 10} ${x + 27} ${36 + rnd(x + 1) * 6}`;
    for (let x = 378; x >= 22; x -= 31) d += ` Q${x - 15} ${70 + rnd(x) * 10} ${x - 31} ${58 + rnd(x + 2) * 6}`;
    return `<path d="${d} Z" fill="${fill}" ${O}/>` + dots(46, (a, b) => `<circle cx="${40 + a * 320}" cy="${40 + b * 24}" r="${1.5 + a * 3.5}" fill="${crust}"/>`, 9);
  };
  const ING = {
    bunB:    { h: 52, y: 0, svg: `<path d="M34 18 H366 Q384 18 380 42 Q372 78 330 80 H70 Q28 78 20 42 Q16 18 34 18Z" fill="#e9a54a" ${O}/><path d="M34 20H366Q378 22 376 32H24Q22 22 34 20Z" fill="#f7d08b"/>` },
    patty:   { name: 'Patty', add: 2.5, h: 34, svg: patty('#6b3418', '#9c5527'), tag: 'Beef' },
    mush:    { name: 'Mushroom patty', add: 2, h: 34, svg: patty('#7d5a3c', '#b48a60'), tag: 'Shroom' },
    cheese:  { name: 'Cheese', add: 1, h: 15, svg: `<path d="M30 40 H370 L388 62 Q368 70 360 96 Q350 112 342 88 Q334 68 300 70 L250 70 Q238 72 232 102 Q222 120 214 96 Q208 72 180 72 L100 70 Q84 72 78 92 Q68 108 60 86 Q52 68 12 62Z" fill="#ffc21f" ${O}/>`, tag: 'Cheese' },
    pickle:  { name: 'Pickles', add: .5, h: 24, svg: [0, 1, 2, 3].map(i => `<ellipse cx="${72 + i * 85}" cy="${50 + rnd(i) * 8}" rx="48" ry="17" fill="#8da83a" ${O}/><ellipse cx="${72 + i * 85}" cy="${50 + rnd(i) * 8}" rx="30" ry="8" fill="#bccd6a"/>`).join(''), tag: 'Pickle' },
    onion:   { name: 'Onion', add: .5, h: 22, svg: [0, 1, 2].map(i => `<ellipse cx="${96 + i * 104}" cy="50" rx="72" ry="17" fill="none" stroke="#25120a" stroke-width="15"/><ellipse cx="${96 + i * 104}" cy="50" rx="72" ry="17" fill="none" stroke="#c874b4" stroke-width="7"/>`).join(''), tag: 'Onion' },
    tomato:  { name: 'Tomato', add: .5, h: 28, svg: [0, 1].map(i => `<rect x="${36 + i * 170}" y="36" width="160" height="30" rx="15" fill="#e8402a" ${O}/>` + dots(7, a => `<circle cx="${62 + i * 170 + a * 110}" cy="${46 + rnd(a * 99) * 10}" r="4" fill="#ffb0a0"/>`, i + 3)).join(''), tag: 'Tomato' },
    lettuce: { name: 'Lettuce', add: .5, h: 28, svg: `<path d="M12 48 Q34 26 62 40 Q90 18 128 38 Q160 20 198 36 Q236 16 272 38 Q310 22 340 40 Q372 28 390 50 Q372 74 344 62 Q330 90 300 66 Q270 88 240 66 Q204 92 172 66 Q140 86 110 66 Q80 88 56 64 Q30 74 12 48Z" fill="#7cb342" ${O}/><path d="M50 52 Q120 40 190 56 T350 50" fill="none" stroke="#c5e58b" stroke-width="5" stroke-linecap="round"/>`, tag: 'Leaf' },
    bacon:   { name: 'Bacon', add: 1.5, h: 24, svg: [0, 1].map(i => `<path d="M18 ${40 + i * 16} q30 -22 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 v14 q-30 22 -60 0 t-60 0 t-60 0 t-60 0 t-60 0 t-60 0 Z" fill="${i ? '#b93a24' : '#d4573a'}" ${O}/>`).join(''), tag: 'Bacon' },
    jala:    { name: 'Jalapeño', add: .5, h: 20, svg: [0, 1, 2, 3, 4].map(i => `<ellipse cx="${64 + i * 68}" cy="${50 + rnd(i + 4) * 10}" rx="28" ry="13" fill="#3f7d20" ${O}/><ellipse cx="${64 + i * 68}" cy="${50 + rnd(i + 4) * 10}" rx="13" ry="5" fill="#d7e89a"/>`).join(''), tag: 'Hot' },
    egg:     { name: 'Fried egg', add: 1.5, h: 26, svg: `<path d="M30 56 Q40 34 96 40 Q130 22 190 34 Q250 18 300 38 Q372 34 372 58 Q376 80 320 72 Q290 90 230 76 Q170 94 120 74 Q40 84 30 56Z" fill="#fffaf0" ${O}/><ellipse cx="204" cy="44" rx="58" ry="22" fill="#ffab1a" ${O}/><ellipse cx="186" cy="38" rx="16" ry="6" fill="#ffe08a"/>`, tag: 'Egg' },
    bunT:    { h: 96, y: 0, svg: `<path d="M18 54 Q14 -50 200 -50 Q386 -50 382 54 Q200 76 18 54Z" fill="#e9a54a" ${O}/><path d="M60 8 Q110 -30 200 -30" fill="none" stroke="#f7d08b" stroke-width="16" stroke-linecap="round"/>` + dots(34, (a, b) => { const x = 62 + a * 280, y = -32 + b * 56 + Math.pow((x - 200) / 180, 2) * 34; return `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.5" fill="#fff1cf" stroke="#25120a" stroke-width="1.5" transform="rotate(${a * 90 - 45} ${x} ${y})"/>`; }, 21) }
  };

  /* ---------- a stack that can be drawn anywhere ---------- */
  const build = ['patty', 'cheese', 'patty', 'cheese', 'pickle'];
  const stacks = [];
  const euro = n => '$' + n.toFixed(2);
  function makeStack(host, opts = {}) {
    const items = new Map();
    const draw = (animateAll) => {
      const list = ['bunB', ...build, 'bunT'];
      const total = list.reduce((a, k) => a + ING[k].h, 0) + 50;
      const k = Math.min(host.clientWidth / 420, host.clientHeight / Math.max(opts.min || 380, total + 30));
      let y = 0;
      const seen = new Set(), count = {};
      list.forEach((name, i) => {
        count[name] = (count[name] || 0) + 1;
        const key = name + count[name]; seen.add(key);
        let node = items.get(key), fresh = false;
        if (!node) {
          node = el('div', 'layer', `<svg viewBox="0 -50 400 160" aria-hidden="true">${ING[name].svg}</svg>`);
          host.append(node); items.set(key, node); fresh = true;
        }
        // layers sit on top of each other from the bottom of the box
        node.style.zIndex = i + 1;
        node.style.width = 400 * k + 'px';
        node.style.marginLeft = -200 * k + (rnd(i * 5) - .5) * 14 * k + 'px';
        node.style.bottom = (y - 30) * k + 'px';
        y += ING[name].h;
        if ((fresh || animateAll) && !rm && gs && opts.drop !== false) {
          gs.fromTo(node, { y: -(host.clientHeight + 100), scaleY: 1 }, { y: 0, duration: .55, ease: 'power2.in', delay: animateAll ? i * .13 : 0, overwrite: true, onComplete: () => gs.fromTo(node, { scaleY: .72, scaleX: 1.07 }, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1.2,.4)', transformOrigin: '50% 100%' }) });
        }
      });
      for (const [key, node] of items) if (!seen.has(key)) { node.remove(); items.delete(key); }
    };
    let drawn = false;
    new ResizeObserver(() => { if (drawn) draw(); }).observe(host);
    const api = { draw: (all) => { drawn = true; draw(all); }, update: () => { if (drawn) draw(); } };
    stacks.push(api);
    return api;
  }
  const hero = makeStack($('#heroStack'), { min: 400 });
  const builder = makeStack($('#buildStack'), { min: 520 });
  const eater = makeStack($('#eatStack'), { min: 380, drop: false });
  const near = (node, fn) => new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '10% 0px' }).observe(node);
  near($('#buildStack'), () => builder.draw(true));
  near($('#eatStack'), () => eater.draw());
  $('#heroStack').onclick = () => hero.draw(true);

  /* ---------- ticket ---------- */
  const extras = [];
  const BASE = 4;
  const buildPrice = () => build.reduce((a, k) => a + (ING[k].add || 0), BASE);
  function nameIt() {
    const c = k => build.filter(x => x === k).length;
    const meat = c('patty') + c('mush');
    const first = ['Naked', 'Single', 'Double', 'Triple', 'Skyscraper'][Math.min(4, meat)];
    const top = Object.entries(build.reduce((a, k) => (k !== 'patty' && k !== 'mush' ? (a[k] = (a[k] || 0) + 1) : 0, a), {})).sort((a, b) => b[1] - a[1])[0];
    if (!build.length) return 'The Plain Truth';
    const word = c('jala') ? 'Menace' : c('egg') ? 'Sunrise' : c('bacon') ? 'Oinker' : c('lettuce') && c('tomato') ? 'Garden Party' : 'Copper';
    return `The ${first} ${top ? ING[top[0]].tag + ' ' : ''}${word}`;
  }
  function ticket() {
    const total = buildPrice() + extras.reduce((a, e) => a + e[1], 0);
    const by = build.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {});
    $('#lines').innerHTML = `<li class="main"><span>${nameIt()}</span><span>${euro(buildPrice())}</span></li>` +
      Object.entries(by).map(([k, n]) => `<li class="sub"><span>${n} × ${ING[k].name.toLowerCase()}</span><span></span></li>`).join('') +
      extras.map((e, i) => `<li><span>${e[0]} <button type="button" data-drop="${i}" aria-label="Remove ${e[0]}">×</button></span><span>${euro(e[1])}</span></li>`).join('');
    $('#total').textContent = $('#topTotal').textContent = euro(total);
  }
  $('#lines').addEventListener('click', e => { const i = e.target.dataset.drop; if (i != null) { extras.splice(+i, 1); ticket(); } });
  $$('[data-add]').forEach(b => b.addEventListener('click', () => {
    const [n, p] = b.dataset.add.split(',');
    extras.push([n, +p]); ticket();
    if (!rm && gs) {
      const r = b.getBoundingClientRect(), t = $('.bag').getBoundingClientRect();
      const chip = el('div', 'chip', n); chip.style.left = r.left + r.width / 2 + 'px'; chip.style.top = r.top + 'px'; document.body.append(chip);
      gs.to(chip, { x: t.left - r.left - r.width / 2, y: t.top - r.top, scale: .4, duration: .7, ease: 'power2.in', onComplete: () => chip.remove() });
    }
  }));

  function changed() {
    const h = build.reduce((a, k) => a + ING[k].h, ING.bunB.h + ING.bunT.h);
    const inches = h / 85;
    $('#bname').textContent = nameIt();
    $('#tall').textContent = inches.toFixed(1) + ' in';
    $('#jaw').textContent = inches < 2.8 ? 'Easy bite.' : inches < 3.6 ? 'Open wide.' : inches < 4.4 ? 'Unhinge the jaw.' : 'You will need two hands and a plan.';
    $('#bprice').textContent = euro(buildPrice());
    stacks.forEach(s => s.update());
    ticket();
  }
  const add = k => { if (build.length >= 12) { $('#jaw').textContent = 'The roof says stop.'; return; } build.push(k); changed(); };
  Object.entries(ING).filter(([, v]) => v.name).forEach(([k, v]) => {
    const b = el('button', 'ing', `<svg viewBox="0 0 400 110" aria-hidden="true">${v.svg}</svg><span>${v.name}</span>`);
    b.type = 'button'; b.onclick = () => add(k); $('#pantry').append(b);
  });
  $('#undo').onclick = () => { build.pop(); changed(); };
  changed();

  /* ---------- the griddle ---------- */
  const cv = $('#grill'), g = cv.getContext('2d');
  let flat = 0, flipped = false, cheesed = false, pressing = false, running = false, made = 0, bits = [], steam = [];
  const blob = (r, wob) => {
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const a = i / 60 * Math.PI * 2, rr = r * (1 + (rnd(i % 60) - .5) * wob);
      g[i ? 'lineTo' : 'moveTo'](360 + Math.cos(a) * rr, 360 + Math.sin(a) * rr);
    }
    g.closePath();
  };
  function paint() {
    g.clearRect(0, 0, 720, 720);
    const r = 118 + flat * 168;
    const wob = .05 + flat * .17;
    // grease
    g.fillStyle = 'rgba(255,190,90,.16)'; blob(r + 26 + flat * 24, wob * .6); g.fill();
    const cook = flipped ? 1 : flat * .45;
    const mix = (a, b) => `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * cook)).join(',')})`;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.translate(0, 12); blob(r + 4, wob); g.fill(); g.translate(0, -12);
    g.fillStyle = mix([196, 74, 70], [112, 56, 26]); blob(r, wob); g.fill();
    g.save(); blob(r, wob); g.clip();
    for (let i = 0; i < 420; i++) {
      const a = rnd(i) * Math.PI * 2, d = Math.sqrt(rnd(i + 500)) * r;
      g.fillStyle = flipped ? (i % 3 ? 'rgba(60,26,8,.55)' : 'rgba(190,112,50,.6)') : (i % 4 ? 'rgba(120,32,34,.4)' : 'rgba(240,200,185,.75)');
      g.beginPath(); g.arc(360 + Math.cos(a) * d, 360 + Math.sin(a) * d, 2 + rnd(i + 90) * (flipped ? 13 : 8), 0, 7); g.fill();
    }
    g.restore();
    g.lineWidth = 6 + flat * 12; g.strokeStyle = `rgba(${flipped ? '45,18,4' : '105,52,20'},${flipped ? .95 : flat * .9})`; blob(r - 3, wob * 1.05); g.stroke();
    // spatter and steam
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.life -= .035; g.fillStyle = `rgba(255,214,130,${Math.max(0, b.life)})`; g.beginPath(); g.arc(b.x, b.y, 3.5, 0, 7); g.fill(); }
    for (const s of steam) { s.y -= 2.2; s.r += 1.1; s.life -= .012; g.fillStyle = `rgba(255,255,255,${Math.max(0, s.life * .16)})`; g.beginPath(); g.arc(s.x + Math.sin(s.y / 30) * 12, s.y, s.r, 0, 7); g.fill(); }
    bits = bits.filter(b => b.life > 0); steam = steam.filter(s => s.life > 0);
  }
  let tick = 0;
  function loop() {
    const now = performance.now(), dt = Math.min(.25, (now - (tick || now)) / 1000); tick = now;
    if (pressing && flat < 1) flat = Math.min(1, flat + dt / 1.3);
    if (flat > .15 && !rm) {
      const r = 118 + flat * 168;
      const rate = pressing ? 4 : 1;
      for (let i = 0; i < rate; i++) if (Math.random() < .7) { const a = Math.random() * 7; bits.push({ x: 360 + Math.cos(a) * r, y: 360 + Math.sin(a) * r, vx: Math.cos(a) * (1 + Math.random() * 3), vy: Math.sin(a) * (1 + Math.random() * 3), life: 1 }); }
      if (Math.random() < (pressing ? .35 : .09)) steam.push({ x: 220 + Math.random() * 280, y: 380 + Math.random() * 80, r: 14, life: 1 });
    }
    paint(); state();
    if (running && !rm) requestAnimationFrame(loop);
  }
  let lastState = '';
  function state() {
    const key = [flat >= .98, flipped, cheesed].join();
    if (key === lastState) return; lastState = key;
    $('#flip').disabled = flat < .98 || flipped; $('#cheeseIt').disabled = !flipped || cheesed; $('#toBun').disabled = !cheesed;
    $('#press').textContent = flat >= .98 ? 'Smashed' : 'Hold to smash';
    $('#smashHelp').textContent = cheesed ? 'Look at that drape. Send it to the bun.' : flipped ? 'That crust. Now the cheese.' : flat >= .98 ? 'Leave it alone for a minute. Then flip.' : 'Press and hold the ball of beef. Do not be polite about it.';
  }
  const down = e => { e.preventDefault(); if (flat >= .98) return; if (rm) { flat = 1; loop(); return; } pressing = true; $('.griddle').classList.add('pushing'); };
  const up = () => { pressing = false; $('.griddle').classList.remove('pushing'); };
  [cv, $('#press')].forEach(t => { t.addEventListener('pointerdown', down); t.addEventListener('contextmenu', e => e.preventDefault()); });
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  $('#press').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flat = Math.min(1, flat + .25); if (rm) loop(); } });
  $('#flip').onclick = () => {
    if (rm || !gs) { flipped = true; loop(); return; }
    gs.timeline().to(cv, { scaleY: .03, y: -50, duration: .22, ease: 'power1.in', onComplete: () => flipped = true }).to(cv, { scaleY: 1, y: 0, duration: .35, ease: 'back.out(2)' });
  };
  $('#cheeseIt').onclick = () => { cheesed = true; $('#slice').classList.add('on'); if (rm) loop(); };
  $('#toBun').onclick = () => {
    made++;
    if (made === 1) { build.length = 0; build.push('patty', 'cheese'); } else build.push('patty', 'cheese');
    changed();
    $('#pattyCount').textContent = `${made} ${made === 1 ? 'patty' : 'patties'} on your bun. Smash another, or carry on down.`;
    const done = () => { flat = 0; flipped = false; cheesed = false; $('#slice').classList.remove('on'); if (rm) loop(); };
    if (rm || !gs) { done(); return; }
    gs.timeline().to('.griddle canvas, #slice', { x: '110%', rotation: 20, duration: .45, ease: 'power2.in', onComplete: done }).set('.griddle canvas, #slice', { x: 0, rotation: 0 }).from(cv, { y: -300, duration: .4, ease: 'bounce.out' });
  };
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !running) { running = true; loop(); } else if (!e.isIntersecting) running = false; })).observe(cv);

  /* ---------- sauce ---------- */
  const bc = $('#bun'), s = bc.getContext('2d');
  const SAUCES = [['House', '#e8793a'], ['Mustard', '#f2b705'], ['Ketchup', '#c8231a'], ['Green hot', '#6f9d2c']];
  let sauce = SAUCES[0][1], last = null, ink = false;
  function bun() {
    s.clearRect(0, 0, 600, 600);
    s.fillStyle = '#d58f36'; s.beginPath(); s.arc(300, 300, 288, 0, 7); s.fill();
    s.fillStyle = '#f4cf85'; s.beginPath(); s.arc(300, 300, 262, 0, 7); s.fill();
    for (let i = 0; i < 520; i++) { const a = rnd(i) * 7, d = Math.sqrt(rnd(i + 3)) * 250; s.fillStyle = i % 2 ? 'rgba(196,138,60,.35)' : 'rgba(255,236,190,.7)'; s.beginPath(); s.arc(300 + Math.cos(a) * d, 300 + Math.sin(a) * d, 2 + rnd(i + 8) * 5, 0, 7); s.fill(); }
    s.lineWidth = 8; s.strokeStyle = '#25120a'; s.beginPath(); s.arc(300, 300, 289, 0, 7); s.stroke();
  }
  function squeeze(x, y) {
    s.lineCap = s.lineJoin = 'round';
    const from = last || [x - .1, y];
    s.save(); s.beginPath(); s.arc(300, 300, 280, 0, 7); s.clip();
    s.strokeStyle = sauce; s.lineWidth = 26; s.shadowColor = 'rgba(60,20,0,.35)'; s.shadowBlur = 6; s.shadowOffsetY = 4;
    s.beginPath(); s.moveTo(...from); s.lineTo(x, y); s.stroke();
    s.shadowColor = 'transparent'; s.strokeStyle = 'rgba(255,255,255,.35)'; s.lineWidth = 6;
    s.beginPath(); s.moveTo(from[0] - 5, from[1] - 5); s.lineTo(x - 5, y - 5); s.stroke();
    s.restore(); last = [x, y];
  }
  const pt = e => { const r = bc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 600]; };
  bc.addEventListener('pointerdown', e => { ink = true; last = null; bc.setPointerCapture(e.pointerId); squeeze(...pt(e)); });
  bc.addEventListener('pointermove', e => ink && squeeze(...pt(e)));
  bc.addEventListener('pointerup', () => ink = false); bc.addEventListener('pointercancel', () => ink = false);
  SAUCES.forEach(([n, c], i) => {
    const b = el('button', 'bottle', `<i style="--c:${c}"></i>${n}`); b.type = 'button'; b.setAttribute('aria-pressed', !i);
    b.onclick = () => { sauce = c; $$('.bottle').forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#bottles').append(b);
  });
  $('#wipe').onclick = bun;
  bun();

  /* ---------- unwrap and bite ---------- */
  const stage = $('#eatStage'), eatBtn = $('#eatBtn'), eatNote = $('#eatNote');
  const BITES = [[78, 40], [22, 52], [76, 68], [28, 28], [56, 46], [42, 66], [50, 30]];
  let wrapped = true, bite = 0;
  function eat(e) {
    if (wrapped) { wrapped = false; stage.classList.add('open'); eatBtn.textContent = 'Take a bite'; eatNote.textContent = 'Go on. Tap the burger.'; return; }
    if (bite >= BITES.length) { bite = 0; $$('.bite, .crumb', stage).forEach(b => b.remove()); wrapped = true; stage.classList.remove('open', 'gone'); eatBtn.textContent = 'Unwrap it'; eatNote.textContent = 'A fresh one. Tap the paper.'; return; }
    let [x, y] = BITES[bite];
    if (e && e.currentTarget === stage) { const r = stage.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * 100; y = (e.clientY - r.top) / r.height * 100; }
    const b = el('i', 'bite'); b.style.left = x + '%'; b.style.top = y + '%'; stage.append(b);
    bite++;
    if (!rm && gs) {
      gs.fromTo('#eatStack', { x: -12 }, { x: 0, duration: .5, ease: 'elastic.out(1.5,.3)' });
      for (let i = 0; i < 9; i++) { const c = el('i', 'crumb'); c.style.left = x + '%'; c.style.top = y + '%'; stage.append(c); gs.to(c, { x: (Math.random() - .5) * 160, y: 130 + Math.random() * 200, rotation: 300, opacity: 0, duration: .9, ease: 'power1.in', onComplete: () => c.remove() }); }
    }
    eatNote.textContent = ['One. Oh.', 'Two. Sauce on your chin.', 'Three. No talking.', 'Four. Past the point of manners.', 'Five. The napkins are gone.', 'Six. Last corner.', 'Gone.'][bite - 1];
    if (bite >= BITES.length) { stage.classList.add('gone'); eatBtn.textContent = 'Make another'; }
  }
  stage.addEventListener('click', eat); eatBtn.addEventListener('click', () => eat());

  /* ---------- fries ---------- */
  const sticks = $('#sticks');
  for (let i = 0; i < 26; i++) { const f = el('i'); f.style.cssText = `left:${4 + i * 3.4 + rnd(i) * 4}%;height:${48 + rnd(i + 2) * 46}%;rotate:${(i - 13) * 1.5 + (rnd(i + 7) - .5) * 14}deg;z-index:${rnd(i + 4) * 9 | 0}`; sticks.append(f); }
  let salt = 0;
  $('#shakeFries').onclick = () => {
    salt++;
    $('#saltNote').textContent = ['A pinch. Timid.', 'Getting somewhere.', 'Perfect. Stop there.', 'You kept going.', 'This is a salt lick with potato in it.'][Math.min(4, salt - 1)];
    if (rm || !gs) return;
    const box = $('#fryBox');
    gs.fromTo(box, { rotation: -7 }, { rotation: 0, duration: .8, ease: 'elastic.out(1.4,.25)' });
    gs.fromTo('#sticks i', { y: -26 }, { y: 0, duration: .6, ease: 'bounce.out', stagger: { each: .008, from: 'random' } });
    for (let i = 0; i < 45; i++) { const g2 = el('i', 'grain'); g2.style.left = 15 + Math.random() * 70 + '%'; box.append(g2); gs.fromTo(g2, { y: -30 - Math.random() * 90 }, { y: box.clientHeight * (.25 + Math.random() * .3), x: (Math.random() - .5) * 60, opacity: 0, duration: .8 + Math.random() * .4, ease: 'power1.in', onComplete: () => g2.remove() }); }
  };

  /* ---------- shake ---------- */
  const FLAVORS = [['Vanilla', '#f6e6bd'], ['Chocolate', '#8a5233'], ['Strawberry', '#f08ca0'], ['Pistachio', '#b9d48a']];
  let fill = 0, pouring = false, pr = 0;
  const milk = $('#milk');
  FLAVORS.forEach(([n, c], i) => {
    const b = el('button', 'flavor', n); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-pressed', !i);
    b.onclick = () => { $('.glass-wrap').style.setProperty('--milk', c); $$('.flavor').forEach(x => x.setAttribute('aria-pressed', x === b)); fill = 0; level(); $('#pourNote').textContent = `Empty glass, ${n.toLowerCase()} ready.`; };
    $('#flavors').append(b);
  });
  const level = () => { milk.style.height = Math.min(100, fill) + '%'; };
  function pourLoop() {
    if (!pouring) return;
    fill = Math.min(112, fill + .7); level();
    if (fill >= 112) { stopPour(); return; }
    pr = requestAnimationFrame(pourLoop);
  }
  const lever = $('#lever');
  const startPour = e => { e.preventDefault(); if (fill >= 100) { fill = 0; level(); $('#cream').classList.remove('on'); } pouring = true; $('.glass-wrap').classList.add('pouring'); cancelAnimationFrame(pr); if (rm) { fill = 82; level(); stopPour(); } else pourLoop(); };
  function stopPour() {
    if (!pouring) return; pouring = false; $('.glass-wrap').classList.remove('pouring');
    const note = $('#pourNote');
    if (fill > 100) note.textContent = 'Over the top. That one is on the house floor.';
    else if (Math.abs(fill - 82) < 5) { note.textContent = 'Right on the line. You can work weekends.'; $('#cream').classList.add('on'); }
    else note.textContent = fill < 82 ? 'Short pour. Hold it again.' : 'A hair over. Nobody will complain.';
  }
  lever.addEventListener('pointerdown', startPour); lever.addEventListener('contextmenu', e => e.preventDefault());
  lever.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) startPour(e); });
  lever.addEventListener('keyup', stopPour);
  addEventListener('pointerup', stopPour); addEventListener('pointercancel', stopPour);

  /* ---------- order ---------- */
  $('#fire').onclick = () => {
    const who = $('#who').value.trim() || 'friend';
    $('#fired').textContent = `Order up for ${who}. Listen for your name.`;
    if (rm || !gs) return;
    gs.timeline().to('#ticket', { y: -50, rotation: -3, duration: .25 }).to('#ticket', { y: 34, rotation: 2, duration: .22, ease: 'power4.in' }).to('.spike-area', { x: -8, yoyo: true, repeat: 5, duration: .04 });
  };

  /* ---------- placemat game ---------- */
  const BURGER = '<svg viewBox="0 0 60 60" aria-label="burger"><path d="M8 26q0-18 22-18t22 18z" fill="#e9a54a" stroke="#25120a" stroke-width="3"/><path d="M6 31h48v7H6z" fill="#6b3418" stroke="#25120a" stroke-width="3"/><path d="M10 42h40q0 10-10 10H20q-10 0-10-10z" fill="#e9a54a" stroke="#25120a" stroke-width="3"/></svg>';
  const FRIES = '<svg viewBox="0 0 60 60" aria-label="fries"><path d="M17 30l-4-22h8l3 22M27 30V4h8v26M38 30l4-24h8l-5 24" fill="#ffc21f" stroke="#25120a" stroke-width="3"/><path d="M10 26h40l-6 28H16z" fill="#e1341e" stroke="#25120a" stroke-width="3"/></svg>';
  const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let board = Array(9).fill(''), over = false;
  const cells = board.map((_, i) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', `Square ${i + 1}`); b.onclick = () => move(i); $('#xo').append(b); return b; });
  const won = p => WINS.some(w => w.every(i => board[i] === p));
  const put = (i, p) => { board[i] = p; cells[i].innerHTML = p === 'b' ? BURGER : FRIES; };
  function move(i) {
    if (over) { board = Array(9).fill(''); cells.forEach(c => c.innerHTML = ''); over = false; $('#xoNote').textContent = 'Your move.'; return; }
    if (board[i]) return;
    put(i, 'b');
    if (won('b')) return end('Burgers win. As they should.');
    const free = board.map((v, n) => v ? -1 : n).filter(n => n >= 0);
    if (!free.length) return end('A draw. Share the meal.');
    const finds = p => free.find(n => { board[n] = p; const w = won(p); board[n] = ''; return w; });
    const pick = finds('f') ?? finds('b') ?? (free.includes(4) ? 4 : free[Math.random() * free.length | 0]);
    put(pick, 'f');
    if (won('f')) return end('Fries win. Tap a square to go again.');
    if (board.every(Boolean)) end('A draw. Share the meal.');
  }
  function end(msg) { over = true; $('#xoNote').textContent = msg + (msg.includes('again') ? '' : ' Tap to reset.'); }

  /* ---------- movement ---------- */
  const words = ['Smash it', '★', 'Stack it', '★', 'Sauce it', '★', 'Bite it', '★'];
  $('#bandRun').innerHTML = Array(4).fill(words.map(w => `<span>${w}</span>`).join('')).join('');
  if (!rm && gs) {
    gs.to('#bandRun', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: '+=2600', scrub: .6 } });
    gs.fromTo('.crust img', { scale: 1.25, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.crust', start: 'top bottom', end: 'bottom top', scrub: true } });
    gs.from('.board li', { x: -80, opacity: 0, stagger: .07, duration: .6, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.board', start: 'top 82%' } });
    gs.from('.napkins figure', { y: 90, rotation: i => (i - 1) * 18, opacity: 0, stagger: .1, duration: .9, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.napkins', start: 'top 80%' } });
  }
  const bar = () => $('.top').classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', bar, { passive: true }); bar();

  /* ---------- reveal: the bun opens ---------- */
  const clap = $('.clap');
  $('.seeds', clap).innerHTML = dots(40, (a, b) => `<ellipse cx="${20 + a * 360}" cy="${30 + b * 120}" rx="4" ry="7" transform="rotate(${a * 180} ${20 + a * 360} ${30 + b * 120})"/>`, 31);
  const done = () => { root.classList.remove('bunned'); clap.remove(); window.__ready = true; };
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  fonts.then(() => {
    if (rm || !gs || !root.classList.contains('bunned') || scrollY > 60) { hero.draw(); done(); return; }
    gs.timeline({ delay: .35 })
      .to(clap.children, { y: i => i ? -14 : 14, duration: .18, ease: 'power1.in' })
      .to('.clap-top', { yPercent: -115, duration: .7, ease: 'power3.inOut' })
      .to('.clap-bot', { yPercent: 115, duration: .7, ease: 'power3.inOut' }, '<')
      .add(() => hero.draw(true), '-=.45')
      .from('.hero h1 span', { x: i => i % 2 ? 300 : -300, opacity: 0, duration: .6, stagger: .12, ease: 'back.out(1.4)' }, '<')
      .add(done, '+=.1');
  });
  addEventListener('load', () => window.ScrollTrigger && window.ScrollTrigger.refresh());
})();
