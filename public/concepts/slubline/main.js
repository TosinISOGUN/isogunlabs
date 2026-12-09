(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const sm = (a, b, t) => ease(clamp((t - a) / (b - a)));
  const phone = matchMedia('(max-width: 760px)'), fine = matchMedia('(pointer: fine)');

  if (root.classList.contains('opening')) setTimeout(() => root.classList.remove('opening'), 2300);

  /* GSAP, ScrollTrigger and Lenis load when first needed (at once on desktop, on first scroll on phones) */
  let gs, ST, lenis, vendorP;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const loadVendor = () => vendorP || (vendorP = load('vendor/gsap.min.js').then(() => load('vendor/ScrollTrigger.min.js')).then(() => {
    gs = window.gsap; ST = window.ScrollTrigger; gs.registerPlugin(ST);
    if (rm || !fine.matches) return;
    return load('vendor/lenis.min.js').then(() => {
      lenis = window.__lenis = new window.Lenis({ lerp: .1 });
      lenis.on('scroll', () => ST.update());
      gs.ticker.add(t => lenis.raf(t * 1000));
      gs.ticker.lagSmoothing(0);
    });
  }).catch(() => {}));
  if (!rm && !phone.matches) loadVendor();

  const scrollToY = y => lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
  const links = $('#links'), menuBtn = $('.menu-btn');
  const closeMenu = () => { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); closeMenu();
    scrollToY(t.getBoundingClientRect().top + scrollY);
  }));
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- header ---------- */
  const top = $('.top'), hero = $('.hero');
  let lastY = scrollY;
  const head = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > hero.offsetHeight - 70 || links.classList.contains('open'));
    top.classList.toggle('away', y > hero.offsetHeight && y > lastY + 2 && !links.classList.contains('open'));
    if (y < lastY - 2) top.classList.remove('away');
    lastY = y;
  };
  addEventListener('scroll', head, { passive: true }); head();
  menuBtn.addEventListener('click', head);

  /* ---------- form, chips and the footer sample ---------- */
  const CLOTH = {
    'Pinch-pleat drapes': ['#cdbb9c', 'none', 'Oat linen, pinch pleat'],
    'Roman shade': ['#f1e9da', 'repeating-linear-gradient(90deg, transparent 0 14px, #9c4c2a 14px 17px, transparent 17px 21px, #9c4c2a 21px 22px, transparent 22px 34px)', 'Rust ticking, flat fold'],
    'Shutters': ['#ece7dd', 'repeating-linear-gradient(180deg, rgba(0,0,0,.08) 0 2px, transparent 2px 16px)', 'Painted poplar, 3½ in louvres'],
    'Sheers': ['#f6f2ea', 'none', 'Ivory voile, ripple fold'],
    'Not sure yet': ['#9fc7c1', 'none', 'A bag of samples, haint blue on top']
  };
  const cloth = $('#cloth'), sample = $('#sample');
  const setSample = style => { const c = CLOTH[style] || CLOTH['Not sure yet']; cloth.style.setProperty('--c', c[0]); cloth.style.setProperty('--pat', c[1]); sample.textContent = c[2]; };
  const setChip = (name, label) => { $$(`[data-name="${name}"] button`).forEach(x => x.setAttribute('aria-pressed', x.textContent === label)); if (name === 'style') setSample(label); };
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    setChip(box.dataset.name, b.textContent);
  }));
  setSample('Pinch-pleat drapes');
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), count = parseInt($('#count').value, 10);
    const style = $('[data-name="style"] [aria-pressed="true"]').textContent;
    const room = $('[data-name="room"] [aria-pressed="true"]').textContent.toLowerCase();
    const bring = { 'Pinch-pleat drapes': 'linens and lining samples for pinch-pleat drapes', 'Roman shade': 'stripes and solids for a Roman shade', 'Shutters': 'louvre sizes and paint chips for shutters', 'Sheers': 'a stack of voiles for sheers', 'Not sure yet': 'a little of everything' }[style];
    const where = room === 'the whole house' ? 'the whole house' : `the ${room}`;
    $('#sent').textContent = n
      ? `Thanks, ${n}. We will bring ${bring} for ${where}${count > 0 ? `, and measure all ${count} window${count === 1 ? '' : 's'}` : ''}. We will call to pick a weekday that suits you.`
      : 'Add your first name and we will call to set up a visit.';
  });

  /* ---------- the window ---------- */
  const scene = $('#scene'), drL = $('#drL'), drR = $('#drR'), roman = $('#roman'), shutL = $('#shutL'), shutR = $('#shutR'), sheer = $('#sheer'), glow = $('#glow'), tag = $('#tag');
  const kinds = $$('#kinds li'), steps = $$('.steps button');
  const N = 6, F = 3.2;
  roman.innerHTML = '<div class="head"></div>' + Array.from({ length: N }, (_, i) => `<div class="fold" style="z-index:${N - i}"></div>`).join('');
  const folds = $$('.fold', roman);
  const louvL = $('.louv', shutL), louvR = $('.louv', shutR);
  const STEP_P = [.09, .34, .6, .84];
  let cur = 0, active = -1;

  const setActive = j => {
    if (j === active) return; active = j;
    kinds.forEach((li, k) => li.classList.toggle('on', k === j));
    steps.forEach((b, k) => b.setAttribute('aria-current', k === j));
    tag.textContent = kinds[j].dataset.tag;
  };
  const show = (el, on, op) => { el.style.visibility = on ? 'visible' : 'hidden'; el.style.opacity = op == null ? '' : op.toFixed(3); };

  const render = p => {
    const k = Math.min(3, Math.floor(p / .25)), t = (p - k * .25) / .25;
    let light = 1, striped = false;

    /* 1 drapes: closed at the start, then stay open at the sides and frame the rest */
    const cD = k === 0 ? 1 - sm(.42, .86, t) : 0;
    const dw = (15 + 35.5 * cD).toFixed(3) + '%', per = (34 + 58 * cD).toFixed(1) + 'px';
    for (const d of [drL, drR]) { d.style.width = dw; d.style.setProperty('--per', per); }
    if (k === 0) light = 1 - .85 * cD;

    /* 2 roman shade: lowers, holds, folds up */
    if (k === 1 || (k === 2 && t < .18)) {
      const o = k === 2 ? 1 : (t < .3 ? 1 - sm(0, .26, t) : sm(.46, .86, t));
      const band = 100 / N * (1 - o) + F * o;
      folds.forEach((f, i) => { f.style.top = (i * band).toFixed(3) + '%'; f.style.height = (band + .7).toFixed(3) + '%'; });
      roman.style.setProperty('--o', o.toFixed(3));
      show(roman, true, k === 2 ? 1 - sm(0, .18, t) : sm(0, .05, t));
      if (k === 1) light = 1 - .8 * (1 - o);
    } else show(roman, false);

    /* 3 shutters: swing shut, tilt the louvres, swing open */
    if (k === 2 || (k === 3 && t < .16)) {
      let s, tilt;
      if (k === 3) { s = 1; tilt = 1; }
      else if (t < .3) { s = 1 - sm(0, .26, t); tilt = 0; }
      else { tilt = sm(.36, .56, t); s = sm(.64, .9, t); }
      const solid = (18 * (1 - .82 * tilt)).toFixed(2) + 'px';
      louvL.style.setProperty('--solid', solid); louvR.style.setProperty('--solid', solid);
      shutL.style.transform = `perspective(1100px) rotateY(${(-104 * s).toFixed(2)}deg)`;
      shutR.style.transform = `perspective(1100px) rotateY(${(104 * s).toFixed(2)}deg)`;
      const op = k === 3 ? 1 - sm(0, .16, t) : sm(0, .06, t);
      show(shutL, true, op); show(shutR, true, op);
      if (k === 2) { light = .12 + .5 * tilt * (1 - s) + .88 * s; striped = tilt > .05 && s < .5; }
    } else { show(shutL, false); show(shutR, false); }

    /* 4 sheers: traverse across from the right, then draw back */
    if (k === 3) {
      const c = t < .35 ? sm(.04, .3, t) : 1 - sm(.52, .9, t);
      sheer.style.transform = `scaleX(${(.16 + .84 * c).toFixed(4)})`;
      show(sheer, true, sm(0, .05, t));
      light = 1 - .4 * c;
    } else show(sheer, false);

    scene.style.setProperty('--light', light.toFixed(3));
    glow.classList.toggle('striped', striped);
    setActive(k);
  };
  window.__windowTo = p => { cur = clamp(p); render(cur); };

  let st = null;
  steps.forEach(b => b.addEventListener('click', () => {
    const j = +b.dataset.i;
    if (!st) { cur = STEP_P[j]; render(cur); return; }
    scrollToY(st.start + STEP_P[j] * (st.end - st.start) + 1);
  }));
  $('#pick').addEventListener('click', () => {
    setChip('style', kinds[Math.max(active, 0)].dataset.style);
    scrollToY($('#measure').getBoundingClientRect().top + scrollY);
  });

  /* ---------- footer tape measure ---------- */
  const tape = $('#tape'), foot = $('.foot');
  tape.innerHTML = Array.from({ length: 40 }, (_, i) => `<span style="left:${(i + 1) * 96}px">${i + 1}</span>`).join('');
  if (!rm) addEventListener('scroll', () => {
    const r = foot.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) tape.style.setProperty('--tx', (-Math.max(0, r.top) * .6 - 40).toFixed(1) + 'px');
  }, { passive: true });

  /* ---------- start the window after first paint ---------- */
  const startWindow = () => {
    if (rm || !gs || !ST) { cur = rm ? .16 : 0; render(cur); window.__ready = true; return; }
    st = ST.create({
      trigger: '.win-sec', start: 'top top', end: () => '+=' + innerHeight * 3.4, pin: '.stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onUpdate: self => { cur = self.progress; render(cur); }, onRefresh: self => { cur = self.progress; render(cur); }
    });
    const target = location.hash && $(location.hash);
    if (target && target.compareDocumentPosition($('.stage')) & Node.DOCUMENT_POSITION_PRECEDING) scrollTo(0, target.getBoundingClientRect().top + scrollY);
    window.__ready = true;
  };
  render(rm ? .16 : 0);
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(() => rm ? startWindow() : loadVendor().then(startWindow)); };
  if (rm) afterLoad(go);
  else if (phone.matches) {
    afterLoad(() => idle(() => { if (!started) window.__ready = true; }, { timeout: 2500 }));
    addEventListener('touchstart', go, { passive: true, once: true });
    addEventListener('scroll', go, { passive: true, once: true });
  } else afterLoad(() => idle(go, { timeout: 1500 }));
})();
