(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = t => t * t * (3 - 2 * t);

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
    const y = scrollY, past = y > hero.offsetHeight - 70;
    top.classList.toggle('solid', past);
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
    const n = $('#name').value.trim(), from = $('#from').value.trim();
    const plan = $('[data-name="plan"] [aria-pressed="true"]').textContent;
    const hour = $('[data-name="hour"] [aria-pressed="true"]').textContent.toLowerCase();
    const what = { Buying: 'a home to buy', 'Renting first': 'a first-year rental', 'Selling back home too': 'a home here, timed with your sale back home' }[plan];
    $('#sent').textContent = n
      ? `Thanks, ${n}. We will call within a day about ${what}${from ? ', and the move from ' + from : ''}. Your first street videos will be filmed ${hour === 'after dark' ? 'after dark' : 'at ' + hour}.`
      : 'Add your first name and we will call you back.';
  });

  /* ---------- day to dusk ---------- */
  const stage = $('.stage'), dusk = $('.dusk'), stops = $$('#stops li'), pills = $$('.pills button'), clock = $('#clock');
  let active = -1;
  const setActive = j => {
    if (j === active) return; active = j;
    stops.forEach((li, k) => li.classList.toggle('on', k === j));
    pills.forEach((b, k) => b.setAttribute('aria-current', k === j));
  };
  const duskTo = p => {
    p = clamp(p);
    const m = smooth(clamp((p - .12) / .62));
    const g = Math.sin(Math.PI * clamp((p - .08) / .62));
    const sy = clamp((p - .05) / .55), so = Math.sin(Math.PI * clamp(p / .5)) * (1 - clamp((p - .34) / .12));
    const lit = .86 + .22 * smooth(clamp((p - .7) / .2));
    dusk.style.setProperty('--m', m.toFixed(4));
    stage.style.setProperty('--g', g.toFixed(3));
    stage.style.setProperty('--sy', sy.toFixed(3));
    stage.style.setProperty('--so', Math.max(0, so).toFixed(3));
    dusk.style.setProperty('--lit', lit.toFixed(3));
    const mins = Math.round(16 * 60 + 40 + clamp(p / .92) * 215), h = Math.floor(mins / 60), mm = mins % 60;
    clock.textContent = `${h > 12 ? h - 12 : h}:${String(mm).padStart(2, '0')}`;
    setActive(p < .34 ? 0 : p < .7 ? 1 : 2);
  };
  window.__duskTo = duskTo;
  duskTo(0);

  let st = null;
  const STOP_P = [.04, .5, .96];
  pills.forEach(b => b.addEventListener('click', () => {
    const j = +b.dataset.i;
    if (!st) { duskTo(STOP_P[j]); return; }
    scrollToY(st.start + STOP_P[j] * (st.end - st.start) + 1);
  }));
  $('#pick').addEventListener('click', () => {
    setChip('hour', stops[Math.max(active, 0)].dataset.hour);
    scrollToY($('#book').getBoundingClientRect().top + scrollY);
  });

  /* the pin waits until the page has painted */
  const startDusk = () => {
    if (rm || !gs || !ST) { window.__ready = true; return; }
    st = ST.create({
      trigger: '.hours', start: 'top top', end: () => '+=' + innerHeight * 3.6, pin: '.stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onUpdate: self => duskTo(self.progress), onRefresh: self => duskTo(self.progress)
    });
    window.__ready = true;
  };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(startDusk); };
  afterLoad(() => idle(go, { timeout: 1500 }));
  addEventListener('scroll', go, { passive: true, once: true });
})();
