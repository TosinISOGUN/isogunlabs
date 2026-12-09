/* Pale Mint Dental: circle-grow intro, a liquid glass lens over a drawn scene, pinned word swap */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- form (nothing is sent) ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    $('.form__ok').hidden = false; form.querySelector('button').disabled = true;
  });

  /* ================= THE SCENE (a 2D canvas the glass bends) ================= */
  const stage = $('.stage'), view = $('.stage__view'), canvas = $('.stage__gl');
  const SCENES = [
    { word: 'open wide.', img: 'hero' },
    { word: 'check-ups.', img: 'stage' },
    { word: 'aligners.', img: 'aligner' },
    { word: 'whitening.', img: 'retainer' }
  ];
  /* the photo panel is never more than ~1000 device px tall, so the 900 files are enough;
     decode() keeps the decode off the main thread before the first drawImage */
  const IM = {};
  const loadImg = k => IM[k] || (IM[k] = new Promise(res => {
    const im = new Image(); im.decoding = 'async'; im.src = `img/${k}-900.webp`;
    (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })).then(() => res(im), () => res(null));
  }));
  const isPort = (w, h) => h > w * 1.1;
  const wordY = (w, h) => isPort(w, h) ? 0.49 : 0.47;

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function drawScene(c, i, w, h, im) {
    const s = Math.min(w, h), port = isPort(w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e3f0eb'); g.addColorStop(1, '#c5dcd4');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    /* a faint tile wall: straight lines show the bend best */
    const T = Math.round(s / 7.5);
    c.strokeStyle = 'rgba(18,53,47,.08)'; c.lineWidth = Math.max(1, s / 700);
    c.beginPath();
    for (let x = (w / 2) % T; x < w; x += T) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = (h * wordY(w, h)) % T; y < h; y += T) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    /* the photo panel */
    const pw = port ? w * 0.66 : w * 0.24, ph = port ? h * 0.3 : h * 0.74;
    const px = port ? (w - pw) / 2 : w * 0.62, py = port ? h * 0.1 : h * 0.12;
    /* soft shadow from stacked translucent shapes (shadowBlur on a canvas this size costs a long task) */
    c.fillStyle = 'rgba(18,53,47,.022)';
    for (let k = 1; k <= 8; k++) { const o = s * 0.006 * k; rr(c, px - o * 0.6, py + s * 0.012 + o * 0.2, pw + o * 1.2, ph + o * 1.1, s * 0.035 + o); c.fill(); }
    rr(c, px, py, pw, ph, s * 0.035); c.fillStyle = '#d6e7e1'; c.fill();
    if (im) {
      c.save(); rr(c, px, py, pw, ph, s * 0.035); c.clip();
      const k = Math.max(pw / im.naturalWidth, ph / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
      c.drawImage(im, px + (pw - iw) / 2, py + (ph - ih) * 0.5, iw, ih);
      c.restore();
    }
    /* the word, sized to fit */
    const word = SCENES[i].word;
    c.font = 'italic 400 100px "Instrument Serif"';
    const m = c.measureText(word).width / 100;
    const size = Math.min(port ? w * 0.3 : w * 0.2, (w * 0.92) / m);
    c.font = `italic 400 ${size}px "Instrument Serif"`;
    c.fillStyle = '#12352f'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText(word, w / 2, h * wordY(w, h) + size * 0.22);
  }

  /* ================= LIQUID GLASS (WebGL) ================= */
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const VS = 'attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
varying vec2 vUv;
uniform sampler2D uA,uB;
uniform float uMix,uK,uZoom,uRad;
uniform vec2 uRes,uC,uHalf;
float sdB(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 T(vec2 p){return vec2(p.x/uRes.x,1.-p.y/uRes.y);}
vec3 S(vec2 p){vec2 t=clamp(T(p),0.,1.);return mix(texture2D(uA,t).rgb,texture2D(uB,t).rgb,uMix);}
void main(){
 vec2 p=vec2(vUv.x,1.-vUv.y)*uRes;
 vec3 col=S(p);
 if(uHalf.x<1.){gl_FragColor=vec4(col,1.);return;}
 vec2 d=p-uC;
 float sd=sdB(d,uHalf,uRad);
 float sh=sdB(d-vec2(0.,18.*uK),uHalf,uRad);
 col*=1.-.16*exp(-max(sh,0.)/(26.*uK))*smoothstep(-2.*uK,2.*uK,sd);
 if(sd<2.*uK){
  float ew=max(min(uHalf.x,uHalf.y)*.46,8.*uK);
  float e=clamp(-sd/ew,0.,1.);
  vec2 h=vec2(1.,0.);
  vec2 n=normalize(vec2(sdB(d+h.xy,uHalf,uRad)-sdB(d-h.xy,uHalf,uRad),sdB(d+h.yx,uHalf,uRad)-sdB(d-h.yx,uHalf,uRad))+1e-6);
  float bend=pow(1.-e,2.6);
  vec2 q=uC+d/uZoom-n*bend*ew*.6;
  vec2 cs=n*ew*(.004+.035*bend);
  vec3 g=vec3(S(q+cs).r,S(q).g,S(q-cs).b);
  g=mix(g,vec3(.97,1.,.985),.05+.12*bend);
  vec2 L=normalize(vec2(-.55,-.85));
  float rim=pow(1.-e,8.);
  g+=pow(max(dot(n,L),0.),2.)*rim*.8;
  g+=pow(max(dot(n,-L),0.),3.)*rim*.3;
  g+=smoothstep(1.6*uK,0.,abs(sd+1.4*uK))*.4;
  col=mix(col,g,smoothstep(1.2*uK,-1.2*uK,sd));
 }
 gl_FragColor=vec4(col,1.);
}`;

  /* compile without blocking (KHR_parallel_shader_compile); nothing touches the program until it is done */
  let U = {}, glOK = false, glBad = !gl, prog = null, texA = null, texB = null, painted = false;
  const shaders = [], PCX = gl && gl.getExtension('KHR_parallel_shader_compile');
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); shaders.push(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
  }
  function mkTex() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([220, 236, 230, 255]));
    return t;
  }
  function finishGL() {
    if (glOK || glBad) return glOK;
    if (PCX && !gl.getProgramParameter(prog, PCX.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glBad = true; shaders.forEach(s => console.error(gl.getShaderInfoLog(s))); fallback(); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uA', 'uB', 'uMix', 'uK', 'uZoom', 'uRad', 'uRes', 'uC', 'uHalf'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
    gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    texA = mkTex(); texB = mkTex();
    glOK = true;
    if (painted) paint(aIdx, texA).then(() => canvas.classList.add('is-on'));
    return true;
  }

  /* the 2D scene canvas; shown as-is if WebGL is missing */
  const cv = document.createElement('canvas'), cx = cv.getContext('2d');
  let W = 1, H = 1, sc = 1;
  function fallback() { if (cv.parentNode) return; view.appendChild(cv); canvas.remove(); }
  function sizeAll() {
    W = stage.clientWidth; H = stage.clientHeight;
    sc = Math.min(devicePixelRatio || 1, 1.35) * (W < 700 ? 0.85 : 1);
    canvas.width = cv.width = Math.round(W * sc); canvas.height = cv.height = Math.round(H * sc);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function paint(i, tex) {
    return loadImg(SCENES[i].img).then(im => {
      drawScene(cx, i, cv.width, cv.height, im);
      if (glOK && tex) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); }
    });
  }

  /* scene queue: always settles on the latest wanted scene, one cross-fade at a time */
  const mix = { v: 0 };
  let aIdx = 0, want = 0, busy = false;
  function pump() {
    if (busy || want === aIdx || !glOK) return;
    busy = true; const i = want;
    paint(i, texB).then(() => {
      gsap.fromTo(mix, { v: 0 }, { v: 1, duration: 0.6, ease: 'power2.inOut', onComplete: () => {
        [texA, texB] = [texB, texA]; mix.v = 0; aIdx = i; busy = false; pump();
      } });
    });
  }
  const setScene = i => { want = i; if (glBad) { aIdx = i; paint(i); } else pump(); };

  /* lens state (css px) */
  const Lz = { x: 0, y: 0, tx: 0, ty: 0, grow: 0 };
  let P = 0, lastInput = -1e9, autoT = 0, prevNow = performance.now();
  const aim = (x, y) => { const r = stage.getBoundingClientRect(); Lz.tx = x - r.left; Lz.ty = y - r.top; lastInput = performance.now(); };
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim(e.clientX, e.clientY); });
  stage.addEventListener('pointerdown', e => { if (!e.target.closest('a, button')) aim(e.clientX, e.clientY); });

  function frame() {
    if (!finishGL()) return;
    const r = stage.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const now = performance.now(), dt = Math.min(0.05, (now - prevNow) / 1000); prevNow = now;
    const wy = wordY(W, H);
    if (!RM && now - lastInput > 2200) {
      autoT += dt;
      Lz.tx = W * (0.5 + 0.3 * Math.sin(autoT * 0.45)); Lz.ty = H * (wy + 0.1 * Math.sin(autoT * 0.8 + 1));
    }
    Lz.x += (Lz.tx - Lz.x) * 0.1; Lz.y += (Lz.ty - Lz.y) * 0.1;
    const m = smooth(clamp((P - 0.06) / 0.22));
    const port = isPort(W, H);
    const R = clamp(Math.min(W, H) * 0.17, 72, 170) * Lz.grow;
    const pw = port ? W * 0.45 : Math.min(W * 0.4, 620), ph = port ? H * 0.085 : Math.min(H * 0.16, 150);
    const hx = lerp(R, pw * Lz.grow, m), hy = lerp(R, ph * Lz.grow, m);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform2f(U.uC, lerp(Lz.x, W / 2, m) * sc, lerp(Lz.y, H * wy, m) * sc);
    gl.uniform2f(U.uHalf, hx * sc, hy * sc);
    gl.uniform1f(U.uRad, Math.min(hx, hy) * sc);
    gl.uniform1f(U.uK, sc);
    gl.uniform1f(U.uZoom, lerp(1.16, 1.08, m));
    gl.uniform1f(U.uMix, mix.v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* recorder hook: move the glass to a point (stage px) */
  window.__lensTo = (x, y, dur = 1.2) => { Lz.tx = x; Lz.ty = y; lastInput = performance.now() + dur * 1000; };

  /* wait (briefly) for the program, then for the fonts the scene draws with */
  const glReady = new Promise(res => {
    const t0 = performance.now();
    const tick = () => (finishGL() || glBad || performance.now() - t0 > 2500) ? res() : requestAnimationFrame(tick);
    tick();
  });
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('italic 400 100px "Instrument Serif"'), document.fonts.load('600 40px Jakarta'), document.fonts.load('400 16px Jakarta')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  sizeAll();
  Lz.x = Lz.tx = W * 0.5; Lz.y = Lz.ty = H * wordY(W, H);

  let lastW = innerWidth, lastH = innerHeight, rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (Math.abs(innerWidth - lastW) < 1 && Math.abs(innerHeight - lastH) < 120) return;
      lastW = innerWidth; lastH = innerHeight;
      sizeAll(); paint(aIdx, texA);
    }, 150);
  });

  /* ================= treatments: the active row swaps the photo (both modes) ================= */
  const txItems = $$('.tx__item'), txImgs = $$('.care__frame img');
  function setTx(i) { txItems.forEach((el, k) => el.classList.toggle('is-on', k === i)); txImgs.forEach((el, k) => el.classList.toggle('is-on', k === i)); }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  /* created after the pin, so their positions include the pin spacing */
  const makeTx = () => txItems.forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top 62%', end: 'bottom 62%', onToggle: s => { if (s.isActive) setTx(i); } }));

  const nav = $('.nav'), bar = $('.bar'), book = $('#book');

  if (RM) {
    /* still: no pin, no circle grow, the lens rests on the word */
    Lz.grow = 1; P = 0; makeTx();
    Promise.all([glReady, fontsReady]).then(() => paint(0, texA)).then(() => {
      painted = true; gsap.ticker.add(frame);
      if (glBad) fallback(); else if (glOK) canvas.classList.add('is-on');
      root.classList.add('is-in'); ScrollTrigger.refresh();
    });
    addEventListener('scroll', () => bar.classList.toggle('is-on', scrollY > innerHeight * 0.8 && book.getBoundingClientRect().top > innerHeight * 0.5), { passive: true });
    window.__ready = Promise.resolve();
    return;
  }

  /* ================= scroll ================= */
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(frame);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -80 });
  }));

  /* the pinned stage: lens becomes a pill, the word and photo change */
  const card = $('.card'), caps = $$('.cap'), hint = $('.stage__hint');
  let capOn = -1, introDone = false;
  function showCap(i) {
    if (i === capOn) return; capOn = i;
    caps.forEach((c, k) => { if (k !== i) gsap.to(c, { autoAlpha: 0, y: -10, duration: 0.3, overwrite: true }); });
    if (i >= 0) gsap.fromTo(caps[i], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.55, delay: 0.15, ease: 'expo.out', overwrite: true });
  }
  const pin = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: '+=260%', pin: true,
    onUpdate: s => {
      P = s.progress;
      const i = P < 0.32 ? 0 : P < 0.55 ? 1 : P < 0.78 ? 2 : 3;
      setScene(i); showCap(i - 1);
      if (introDone) { const f = clamp(P / 0.16); gsap.set([card, hint], { autoAlpha: 1 - f, y: -24 * f }); }
    }
  });
  makeTx();

  /* ---------- nav and bar ---------- */
  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    if (scroll > 120 && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    bar.classList.toggle('is-on', scroll > pin.end - innerHeight * 0.4 && book.getBoundingClientRect().top > innerHeight * 0.5);
    lastSY = scroll;
  });

  /* ---------- reveals ---------- */
  gsap.from('.intro__text', { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.intro', start: 'top 75%' } });
  gsap.from('.care__frame', { clipPath: 'circle(0% at 50% 60%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.care', start: 'top 70%' } });
  gsap.from('.care__list > .eyebrow, .care__list > .h2', { y: 30, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.care', start: 'top 70%' } });
  if (innerWidth >= 900) gsap.from('.visit__img', { scale: 1.12, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.visit__scene', start: 'top 80%' } });
  gsap.from('.step', { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.visit__scene', start: 'top 60%' } });
  gsap.from('.q', { y: 60, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.book__info > *, .form', { y: 30, opacity: 0, stagger: 0.07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 75%' } });
  gsap.from('.foot__word', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 90%' } });

  /* ================= intro: circle grow, then the glass appears ================= */
  window.__ready = new Promise(resolve => {
    Promise.all([glReady, fontsReady]).then(() => paint(0, texA)).then(() => {
      painted = true;
      if (glBad) fallback(); else if (glOK) canvas.classList.add('is-on');
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      ['stage', 'aligner', 'retainer'].forEach(loadImg);
      gsap.timeline({ onComplete: () => { introDone = true; lenis.start(); resolve(); } })
        .fromTo(view, { clipPath: 'circle(0% at 50% 46%)' }, { clipPath: 'circle(150% at 50% 46%)', duration: 1.5, ease: 'expo.inOut' }, 0)
        .from('.nav', { top: -70, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'top,opacity' }, 0.7)
        .to(Lz, { grow: 1, duration: 1.1, ease: 'back.out(1.6)' }, 0.9)
        .from(card, { y: 40, opacity: 0, duration: 1, ease: 'expo.out' }, 1.0)
        .from(hint, { opacity: 0, duration: 0.8 }, 1.4);
    });
  });
})();
