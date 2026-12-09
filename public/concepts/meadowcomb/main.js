/* Meadowcomb Day Spa: blur-to-sharp hero, honey then milk pour (WebGL SDF), expanding panels */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);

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

  /* ---------- treatments: expanding panels ---------- */
  const panels = $$('.panel');
  const openPanel = p => {
    panels.forEach(q => { const on = q === p; q.classList.toggle('is-open', on); q.querySelector('.panel__btn').setAttribute('aria-expanded', String(on)); });
    if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 750);
  };
  panels.forEach(p => {
    const b = p.querySelector('.panel__btn');
    b.addEventListener('click', () => openPanel(p));
    p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth >= 900) openPanel(p); });
  });

  /* split the hero wordmark into letters for the drip-in */
  const word = $('.hero__word');
  word.innerHTML = [...word.textContent].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join('');

  if (RM || !window.gsap) { root.classList.add('is-in'); window.__ready = Promise.resolve(); return; }

  /* ================= POUR (WebGL SDF) ================= */
  const stage = $('.pour'), canvas = $('.pour__gl');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  const ND = 14;
  const VS = 'attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uRes;uniform float uTime;
uniform vec4 uHS;uniform vec4 uMS;   // stream x, yTop, yBot, width
uniform vec2 uHL;uniform vec2 uML;   // level, pouring (0..1)
uniform vec3 uHD[${ND}];uniform vec3 uMD[${ND}];
varying vec2 vUv;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float stream(vec2 p,vec4 s,float ph){
 if(s.w<=0.||s.z<=s.y)return 1e5;
 float fall=clamp(p.y/uRes.y,0.,1.);
 float w=s.w*mix(1.,.55,sqrt(fall))*(1.+.07*sin(p.y*.045-uTime*7.+ph));
 float xc=s.x+sin(p.y*.011-uTime*2.2+ph)*s.w*.18;
 float dx=abs(p.x-xc)-w*.5;
 float dy=max(s.y-p.y,p.y-s.z);
 return length(max(vec2(dx,dy),0.))+min(max(dx,dy),0.);}
float pool(vec2 p,float lvl,float pour,float sx,float sw,float ph){
 if(lvl<=0.)return 1e5;
 float ax=abs(p.x-sx);
 float wv=5.*sin(p.x*.012+uTime*1.3+ph)+3.*sin(p.x*.029-uTime*2.+ph);
 wv+=pour*(sw*.9*exp(-ax*ax/(sw*sw*6.))+5.*sin(ax*.045-uTime*5.)*exp(-ax/(uRes.x*.25)));
 float ys=uRes.y-lvl-wv;
 return ys-p.y;}
float liquid(vec2 p,vec4 s,vec2 L,vec3 D[${ND}],float ph){
 float k=uRes.y*.025;
 float d=smin(stream(p,s,ph),pool(p,L.x,L.y,s.x,s.w,ph),k);
 for(int i=0;i<${ND};i++){vec3 q=D[i];if(q.z>0.){d=smin(d,length(p-q.xy)-q.z,k*.7);}}
 return d;}
float hgt(float d,float R){return sqrt(clamp(-d/R,0.,1.));}
vec4 shade(vec2 p,vec4 s,vec2 L,vec3 D[${ND}],float ph,vec3 thin,vec3 thick,float specK,float R){
 float d=liquid(p,s,L,D,ph);
 float a=clamp(.5-d/1.5,0.,1.);
 if(a<=0.)return vec4(0.);
 float e=2.;
 float h=hgt(d,R),hx=hgt(liquid(p+vec2(e,0.),s,L,D,ph),R),hy=hgt(liquid(p+vec2(0.,e),s,L,D,ph),R);
 vec3 n=normalize(vec3(-(hx-h)/e*R*.5,-(hy-h)/e*R*.5,1.));
 vec3 Ld=normalize(vec3(-.55,-.65,.75));
 float dif=clamp(dot(n,Ld),0.,1.);
 float sp=pow(clamp(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.,1.),specK);
 vec3 col=mix(thin,thick,smoothstep(0.,.95,h));
 col*=.78+.34*dif;
 col+=sp*.75+pow(1.-h,3.)*.06;
 return vec4(col,a);}
void main(){
 vec2 p=vec2(vUv.x,1.-vUv.y)*uRes;
 vec3 bg=vec3(.953,.914,.843);
 vec4 hc=shade(p,uHS,uHL,uHD,0.,vec3(.99,.80,.40),vec3(.79,.46,.11),20.,uRes.y*.022);
 float yf=clamp(p.y/uRes.y,0.,1.);
 float band=smoothstep(.62,1.,sin(p.y*.0055+p.x*.0021-uTime*.5)*.5+.5)*smoothstep(.2,.9,yf);
 hc.rgb=hc.rgb*mix(1.06,.8,yf)+vec3(1.,.82,.5)*band*.08;
 vec3 col=mix(bg,hc.rgb,hc.a);
 vec4 mc=shade(p,uMS,uML,uMD,2.1,vec3(.89,.87,.83),vec3(.984,.969,.937),18.,uRes.y*.03);
 col=mix(col,mc.rgb,mc.a);
 gl_FragColor=vec4(col,1.);}`;

  /* compile off the main thread where the browser allows it (KHR_parallel_shader_compile);
     nothing touches the program until it reports done, so no frame blocks on the compile */
  let U = {}, glOK = false, glBad = !gl, W = 1, H = 1, sc = 1, prog = null;
  const shaders = [], PCX = gl && gl.getExtension('KHR_parallel_shader_compile');
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); shaders.push(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
  }
  function finishGL() {
    if (glOK || glBad) return glOK;
    if (PCX && !gl.getProgramParameter(prog, PCX.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glBad = true; shaders.forEach(s => console.error(gl.getShaderInfoLog(s))); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uTime', 'uHS', 'uMS', 'uHL', 'uML', 'uHD', 'uMD'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
    canvas.classList.add('is-on');
    return (glOK = true);
  }
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight;
    sc = Math.min(devicePixelRatio || 1, 1.5) * (W < 700 ? 0.8 : 1);
    canvas.width = Math.round(W * sc); canvas.height = Math.round(H * sc);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    buildDrops();
  }

  /* deterministic splashes: every drop is a function of the stage progress, so scrubbing back works */
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let dropsH = [], dropsM = [];
  function makeDrops(seed, p0, p1) {
    const r = mulberry(seed), out = [];
    for (let i = 0; i < ND; i++) {
      out.push({ ps: p0 + (p1 - p0) * (i / ND) + r() * 0.012, vx: (r() - 0.5) * 2.2, vy: -(0.9 + r() * 1.4), rad: 0.5 + r() * 0.7 });
    }
    return out;
  }
  function buildDrops() { dropsH = makeDrops(11, 0.1, 0.84); dropsM = makeDrops(23, 0.1, 0.84); }

  const PH = W => ({ x: W < 700 ? 0.7 : 0.64 }), PM = W => ({ x: W < 700 ? 0.3 : 0.36 });
  const fillLevel = (hp) => smooth(clamp((hp - 0.08) / 0.78));
  function phase(sub, xFrac, widthK, drops, out, dArr) {
    const Hs = H * sc, Ws = W * sc;
    const x = xFrac * Ws, w = Math.min(Ws, Hs) * widthK;
    const yBot = sub <= 0 ? 0 : Hs * Math.pow(clamp(sub / 0.1), 2) * 1.05;
    const yTop = sub < 0.82 ? 0 : Hs * Math.pow(clamp((sub - 0.82) / 0.16), 2) * 1.05;
    const lvl = Hs * 1.1 * fillLevel(sub);
    const pouring = sub > 0.08 && sub < 0.9 ? Math.min(1, (sub - 0.08) / 0.05, (0.9 - sub) / 0.05) : 0;
    out.s = [x, yTop, Math.min(yBot, Hs - lvl + w), sub > 0 && yTop < Hs ? w : 0];
    out.l = [lvl, pouring];
    for (let i = 0; i < ND; i++) {
      const d = drops[i], k = i * 3;
      const dt = (sub - d.ps) * 6;
      dArr[k] = dArr[k + 1] = dArr[k + 2] = 0;
      if (pouring <= 0 || dt <= 0 || dt > 0.9) continue;
      const sy = Hs - lvl;
      const px = x + d.vx * w * 2.6 * dt;
      const py = sy + d.vy * Hs * 0.22 * dt + 0.5 * Hs * 0.62 * dt * dt;
      if (py > sy + w) continue;
      dArr[k] = px; dArr[k + 1] = py; dArr[k + 2] = w * 0.32 * d.rad * (1 - dt * 0.4);
    }
  }
  const HD = new Float32Array(ND * 3), MD = new Float32Array(ND * 3);
  const hs = {}, ms = {};
  let P = 0, t0 = performance.now();
  // stage progress map: honey 0..0.46, milk 0.52..0.96
  function update(p) {
    P = p;
    phase(clamp(p / 0.46), PH(W).x, 0.052, dropsH, hs, HD);
    phase(clamp((p - 0.5) / 0.44), PM(W).x, 0.064, dropsM, ms, MD);
  }
  function draw() {
    if (!finishGL()) return;
    const r = stage.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, (performance.now() - t0) / 1000);
    gl.uniform4fv(U.uHS, hs.s); gl.uniform4fv(U.uMS, ms.s);
    gl.uniform2fv(U.uHL, hs.l); gl.uniform2fv(U.uML, ms.l);
    gl.uniform3fv(U.uHD, HD); gl.uniform3fv(U.uMD, MD);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  gsap.registerPlugin(ScrollTrigger);
  // one refresh, ours, once fonts and the hero image are in (skips the second full refresh on window load)
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(draw);
  lenis.stop();
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));

  resize(); update(0);
  addEventListener('resize', () => { resize(); update(P); });

  const pst = { p: 0 };
  const pourTL = gsap.timeline({
    scrollTrigger: {
      trigger: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.4), pin: true, scrub: true, invalidateOnRefresh: true,
    }
  });
  pourTL
    .to(pst, { p: 1, duration: 1, ease: 'none', onUpdate: () => update(pst.p) }, 0)
    .to('.pt1', { opacity: 0, y: -40, duration: 0.07, ease: 'power1.in' }, 0.15)
    .fromTo('.pt2', { opacity: 0, yPercent: -30 }, { opacity: 1, yPercent: -50, duration: 0.07, ease: 'power2.out' }, 0.4)
    .to('.pt2', { opacity: 0, duration: 0.06 }, 0.62)
    .fromTo('.pt3', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' }, 0.9)
    .to({}, { duration: 0.05 });
  const pourST = pourTL.scrollTrigger;
  window.__pourEnd = () => pourST.end;
  window.__pourStart = () => pourST.start;

  /* ---------- nav and bar ---------- */
  const nav = $('.nav'), bar = $('.bar');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    const end = pourST.end - 10;
    nav.classList.toggle('is-solid', scroll > innerHeight - 70);
    if (scroll > 80 && scroll > lastY + 2) nav.classList.add('is-hidden');
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    const visit = $('#visit').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > end + innerHeight * 0.3 && visit > innerHeight * 0.4);
    lastY = scroll;
  });

  /* ---------- reveals ---------- */
  gsap.fromTo('.hero__img', { yPercent: 0 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.treat__head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.treat', start: 'top 75%' } });
  gsap.from('.panel', { y: 60, opacity: 0, stagger: 0.07, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });
  gsap.from('.noon .h2, .noon__list li', { y: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.noon', start: 'top 70%' } });
  gsap.fromTo('.noon__strip', { x: 0 }, { x: () => -Math.max(0, $('.noon__strip').scrollWidth - innerWidth) * 0.6, ease: 'none', scrollTrigger: { trigger: '.noon__strip', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  gsap.from('.q', { y: 50, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.visit .h2', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.visit', start: 'top 75%' } });
  $$('.drip').forEach(d => {
    const delay = parseFloat(getComputedStyle(d).getPropertyValue('--d')) || 0;
    gsap.timeline({ repeat: -1, delay, repeatDelay: 1.2 })
      .fromTo(d, { scaleY: 0.25 }, { scaleY: 1, duration: 2.2, ease: 'sine.inOut' })
      .to(d, { scaleY: 0.25, duration: 0.5, ease: 'power3.out' });
  });

  /* ---------- blur to sharp, letters drip in ---------- */
  const heroImg = $('.hero__img');
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('330 100px Fraunces'), document.fonts.load('italic 300 100px Fraunces'), document.fonts.load('400 16px "Instrument Sans"')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const imgReady = heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve();
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .fromTo(heroImg, { filter: 'blur(26px)', scale: 1.22 }, { filter: 'blur(0px)', scale: 1, duration: 2, ease: 'expo.out', clearProps: 'filter,scale' }, 0)
        .from('.hero__word .ch', { yPercent: -70, scaleY: 1.5, opacity: 0, filter: 'blur(8px)', duration: 1.3, stagger: 0.045, ease: 'expo.out', clearProps: 'filter' }, 0.25)
        .from('.hero__place, .hero__text, .hero__row .btn, .nav', { y: 14, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out' }, 0.8);
    });
  });
})();
