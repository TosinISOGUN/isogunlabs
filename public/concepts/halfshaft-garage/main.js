(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, rm = root.classList.contains('rm');
  const gs = window.gsap, ST = window.ScrollTrigger;
  if (gs && ST) gs.registerPlugin(ST);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- door opening: CSS runs it, this only tidies up ---------- */
  if (root.classList.contains('opening')) setTimeout(() => root.classList.remove('opening'), 2800);

  let lenis;
  if (!rm && window.Lenis && gs && matchMedia('(pointer: fine)').matches) {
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

  /* ---------- work order ---------- */
  const jobs = $$('.job');
  const names = () => jobs.filter(j => j.getAttribute('aria-pressed') === 'true').map(j => $('.jt', j).textContent.toLowerCase());
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const syncJobs = () => {
    const n = names();
    $('#sum').textContent = n.length ? `${n.length} ${n.length === 1 ? 'job' : 'jobs'} on the sheet: ${list(n)}.` : 'Nothing ticked yet.';
    $('#picked').textContent = n.length ? list(n) : 'nothing ticked';
  };
  jobs.forEach(j => j.addEventListener('click', () => { j.setAttribute('aria-pressed', j.getAttribute('aria-pressed') !== 'true'); syncJobs(); }));

  /* ---------- booking ---------- */
  $$('.chips').forEach(box => box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', box).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#name').value.trim(), from = $('[data-name="origin"] [aria-pressed="true"]').textContent;
    const car = { Germany: 'German', Sweden: 'Swedish', Italy: 'Italian', Britain: 'British' }[from];
    const what = names();
    $('#sent').textContent = n
      ? `Thanks, ${n}. ${car ? 'A ' + car + ' car' : 'Your car'}${what.length ? ' in for ' + list(what) : ''}. We will call today to set a time.`
      : 'Add your first name and we will call you back.';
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

  /* ---------- the drive ---------- */
  const drive = $('#drive'), track = $('#track'), far = $('.far'), lane = $('.lane'), car = $('.car');
  const stops = $$('.stop'), shop = $('.shop'), odo = $('#odo'), wheels = $$('.wheel');
  let geo = null, lastP = -1;

  const measure = () => {
    track.style.transform = 'none';
    const cr = car.getBoundingClientRect(), tr = track.getBoundingClientRect();
    const carFront = cr.left + cr.width * .82, carMid = cr.left + cr.width / 2;
    const sr = shop.getBoundingClientRect();
    const end = (sr.left - tr.left) + sr.width / 2 - carMid;
    const marks = stops.map(s => ({ x: (s.getBoundingClientRect().left - tr.left) - carFront, km: +s.dataset.km }));
    marks.push({ x: end, km: 104380 });
    geo = { end, marks, carFront, wheelR: cr.width / 360 * 27 };
  };

  const kmAt = x => {
    const m = geo.marks;
    if (x <= m[0].x) return 0;
    for (let i = 1; i < m.length; i++) if (x <= m[i].x) return m[i - 1].km + (m[i].km - m[i - 1].km) * (x - m[i - 1].x) / (m[i].x - m[i - 1].x);
    return m[m.length - 1].km;
  };

  const driveTo = p => {
    if (!geo) measure();
    p = clamp(p);
    const run = clamp(p / .9), ease = run < .5 ? 2 * run * run : 1 - Math.pow(-2 * run + 2, 2) / 2;
    const x = geo.end * (run * .85 + ease * .15);
    track.style.transform = `translate3d(${-x}px,0,0)`;
    far.style.transform = `translate3d(${-x * .25}px,0,0)`;
    lane.style.setProperty('--lx', `${-x}px`);
    const deg = x / geo.wheelR * 57.2958;
    wheels.forEach((w, i) => w.setAttribute('transform', `translate(${i ? 280 : 88} 102) rotate(${deg % 360})`));
    odo.textContent = String(Math.round(kmAt(x))).padStart(6, '0');
    geo.marks.slice(0, -1).forEach((m, i) => { const sx = m.x + geo.carFront - x; stops[i].classList.toggle('on', sx > innerWidth * -.25 && sx < innerWidth * .7); });
    shop.classList.toggle('open', p > .9);
    drive.classList.toggle('moved', p > .02);
    lastP = p;
  };
  window.__driveTo = driveTo;

  /* the pin waits until the page has painted and the door is up, so the first paint is not held back */
  const startDrive = () => {
    if (rm || !gs || !ST) { window.__ready = true; return; }
    measure(); driveTo(0);
    ST.create({
      trigger: drive, start: 'top top', end: () => '+=' + innerHeight * 4.2, pin: '.drive-stage', pinSpacing: true, scrub: true,
      invalidateOnRefresh: true, onRefresh: self => { measure(); driveTo(self.progress); }, onUpdate: self => driveTo(self.progress)
    });
    window.__ready = true;
  };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const afterLoad = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  let started = false;
  const go = () => { if (started) return; started = true; document.fonts.ready.then(startDrive); };
  afterLoad(() => idle(go, { timeout: 1500 }));
  addEventListener('scroll', go, { passive: true, once: true });
})();
