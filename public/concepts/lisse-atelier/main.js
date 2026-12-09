/* Lisse Atelier: WebGL silk, blur-to-sharp glass hero, silk veil that lifts away */
(() => {
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  $('.yr').textContent = new Date().getFullYear();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------- menu ---------- */
  const menuBtn = $('.nav__menu'), menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* ---------- form (nothing is sent) ---------- */
  const form = $('.form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    $('.form__ok').hidden = false;
    form.querySelector('button').disabled = true;
  });

  /* ================= SILK (WebGL) ================= */
  const canvas = $('.silk__c');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const VS = `attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  const FS = `precision highp float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uPtr;uniform vec2 uVel;uniform float uAmp;uniform float uLift;uniform vec3 uMid;uniform float uScale;
varying vec2 vUv;
vec2 hsh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(dot(hsh(i),f),dot(hsh(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(hsh(i+vec2(0,1)),f-vec2(0,1)),dot(hsh(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float height(vec2 p){
 float t=uTime;
 vec2 rp=mat2(.82,-.57,.57,.82)*p;
 vec2 q=rp+.5*vec2(nz(rp*.7+t*.05),nz(rp*.7-t*.04+7.1));
 float h=sin(q.x*2.4+sin(q.y*.9+t*.2)*1.3+t*.42)*.55;
 h+=sin(q.x*4.6+q.y*.6-t*.35+1.7)*.2*uAmp;
 h+=sin(q.x*1.1-q.y*1.7+t*.25+3.1)*.3*uAmp;
 h+=nz(q*vec2(2.6,.9)+t*.1)*.2;
 vec2 d=p-uPtr;float r=length(d);float sp=length(uVel);
 vec2 vd=sp>1e-4?uVel/sp:vec2(.8,.6);
 float al=dot(d,vd);
 h+=exp(-r*r*2.6)*(.35+min(sp*5.,1.6))*sin(al*5.5-t*2.2)*.55;
 return h;}
void main(){
 vec2 uv=vUv;float asp=uRes.x/uRes.y;
 vec2 p=vec2((uv.x-.5)*asp,uv.y-.5)*uScale;
 float e=.006*uScale;
 float h=height(p),hx=height(p+vec2(e,0.)),hy=height(p+vec2(0.,e));
 vec3 n=normalize(vec3(-(hx-h)/e*.3,-(hy-h)/e*.3,1.));
 vec3 L=normalize(vec3(-.5,.62,.6));
 float dif=clamp(dot(n,L),0.,1.);
 vec3 H=normalize(L+vec3(0.,0.,1.));
 float nh=clamp(dot(n,H),0.,1.);
 float spec=pow(nh,60.);float sheen=pow(nh,7.);
 vec3 dark=uMid*vec3(.56,.5,.45);vec3 light=mix(uMid,vec3(1.,.985,.96),.6);
 vec3 col=mix(dark,uMid,smoothstep(.12,.8,dif));
 col=mix(col,light,smoothstep(.8,1.,dif));
 col+=sheen*.16*vec3(1.,.95,.88)+spec*.5;
 col*=1.-.18*length(uv-.5);
 float edge=mix(-.16,1.22,uLift)+.05*sin(uv.x*6.5+uTime*1.3)+.025*sin(uv.x*15.-uTime*2.1);
 float below=uv.y-edge;
 vec3 ivory=vec3(.965,.941,.902);
 col*=mix(.5,1.,smoothstep(0.,.14,below));
 col+=vec3(1.,.97,.92)*.35*(1.-smoothstep(0.,.012,abs(below-.018)));
 vec3 bg=ivory*(1.-(1.-smoothstep(-.1,0.,-below))*0.);
 bg=ivory*(1.-.22*smoothstep(-.09,0.,below));
 col=mix(bg,col,smoothstep(0.,.004,below));
 gl_FragColor=vec4(col,1.);}`;

  /* compile off the main thread where the browser allows it (KHR_parallel_shader_compile);
     nothing touches the program until it reports done, so the first frame never blocks */
  let prog = null, U = {}, glReady = false, glBad = false, shaders = [];
  const PCX = gl && gl.getExtension('KHR_parallel_shader_compile');
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); shaders.push(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
  }
  function finishGL() {
    if (glReady) return true;
    if (PCX && !gl.getProgramParameter(prog, PCX.COMPLETION_STATUS_KHR)) return false;
    if (glBad) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glBad = true; shaders.forEach(s => console.error(gl.getShaderInfoLog(s))); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uTime', 'uPtr', 'uVel', 'uAmp', 'uLift', 'uMid', 'uScale'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
    canvas.classList.add('is-on');
    return (glReady = true);
  }

  const S = { amp: 1, lift: 0, mid: [0.88, 0.78, 0.62], scale: 2.4 };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, manual: 0, last: -10 };
  let W = 0, H = 0;
  function resize() {
    if (!gl) return;
    const phone = innerWidth < 700;
    const r = Math.min(devicePixelRatio || 1, phone ? 1.25 : 1.5) * (phone ? 0.85 : 1);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
    gl.viewport(0, 0, canvas.width, canvas.height);
    S.scale = phone ? 2.6 : 3.0;
  }
  const toP = (cx, cy) => [((cx / W) - 0.5) * (W / H) * S.scale, (0.5 - cy / H) * S.scale];

  let t0 = performance.now(), silkOn = true;
  function draw() {
    if (!gl || !silkOn || !finishGL()) return;
    const t = (performance.now() - t0) / 1000;
    if (!ptr.manual && t - ptr.last > 1.6) {
      const asp = W / H;
      ptr.tx = Math.sin(t * 0.33) * 0.55 * asp * S.scale * 0.5;
      ptr.ty = Math.sin(t * 0.47 + 1) * 0.35 * S.scale * 0.5;
    }
    const px = ptr.x, py = ptr.y;
    ptr.x += (ptr.tx - ptr.x) * 0.08; ptr.y += (ptr.ty - ptr.y) * 0.08;
    ptr.vx += ((ptr.x - px) - ptr.vx) * 0.2; ptr.vy += ((ptr.y - py) - ptr.vy) * 0.2;
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, t);
    gl.uniform2f(U.uPtr, ptr.x, ptr.y);
    gl.uniform2f(U.uVel, ptr.vx * 6, ptr.vy * 6);
    gl.uniform1f(U.uAmp, S.amp);
    gl.uniform1f(U.uLift, S.lift);
    gl.uniform3f(U.uMid, S.mid[0], S.mid[1], S.mid[2]);
    gl.uniform1f(U.uScale, S.scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  resize();

  if (RM || !window.gsap) {
    const once = () => { if (gl && !glBad && !finishGL()) return requestAnimationFrame(once); draw(); };
    once();
    addEventListener('resize', () => { resize(); draw(); });
    window.__ready = Promise.resolve();
    return;
  }

  /* pointer and touch push the folds */
  const onMove = (x, y) => { const p = toP(x, y); ptr.tx = p[0]; ptr.ty = p[1]; ptr.last = (performance.now() - t0) / 1000; };
  addEventListener('pointermove', e => { if (!ptr.manual) onMove(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t && !ptr.manual) onMove(t.clientX, t.clientY); }, { passive: true });

  /* recorder hook: sweep the silk along screen points over dur seconds */
  window.__silkSweep = (pts, dur = 2) => {
    ptr.manual = 1;
    const o = { i: 0 };
    gsap.to(o, {
      i: pts.length - 1, duration: dur, ease: 'sine.inOut',
      onUpdate: () => {
        const k = Math.floor(o.i), f = o.i - k, a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)];
        const p = toP(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); ptr.tx = p[0]; ptr.ty = p[1];
      },
      onComplete: () => { ptr.manual = 0; ptr.last = (performance.now() - t0) / 1000; }
    });
  };

  gsap.registerPlugin(ScrollTrigger);
  // one refresh, ours, once fonts and the hero image are in (skips the second full refresh on window load)
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(draw);
  scrollTo(0, 0);

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6 });
  }));

  addEventListener('resize', () => { resize(); });

  /* ---------- veil: silk billows, words, then the cloth lifts ---------- */
  const MIDS = [[0.88, 0.78, 0.62], [0.78, 0.6, 0.4], [0.9, 0.74, 0.68]];
  const veil = { p: 0 };
  const setMid = p => {
    const k = p < 0.5 ? 0 : 1, f = p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5;
    for (let i = 0; i < 3; i++) S.mid[i] = lerp(MIDS[k][i], MIDS[k + 1][i], f);
  };
  const veilTL = gsap.timeline({
    scrollTrigger: { trigger: '.veil', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.6), pin: true, scrub: true, invalidateOnRefresh: true }
  });
  veilTL
    .to(veil, { p: 1, duration: 1, ease: 'none', onUpdate: () => { setMid(clamp(veil.p / 0.72)); S.amp = 1 + Math.sin(clamp(veil.p / 0.72) * Math.PI) * 1.4; } }, 0)
    .fromTo('.w1', { opacity: 0, yPercent: 40, filter: 'blur(14px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.1, ease: 'power2.out' }, 0.04)
    .to('.w1', { opacity: 0, yPercent: -30, filter: 'blur(10px)', duration: 0.08 }, 0.22)
    .fromTo('.w2', { opacity: 0, yPercent: 40, filter: 'blur(14px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.1, ease: 'power2.out' }, 0.28)
    .to('.w2', { opacity: 0, yPercent: -30, filter: 'blur(10px)', duration: 0.08 }, 0.44)
    .fromTo('.w3', { opacity: 0, scale: 0.86, filter: 'blur(16px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.12, ease: 'power2.out' }, 0.5)
    .to('.w3', { opacity: 0, yPercent: -60, duration: 0.12, ease: 'power1.in' }, 0.74)
    .fromTo(S, { lift: 0 }, { lift: 1, duration: 0.26, ease: 'power2.in' }, 0.74);
  const veilST = veilTL.scrollTrigger;
  window.__veilEnd = () => veilST.end;
  ScrollTrigger.create({
    trigger: '.methods', start: 'top 40%',
    onEnter: () => { silkOn = false; $('.silk').classList.add('is-off'); },
    onLeaveBack: () => { silkOn = true; $('.silk').classList.remove('is-off'); }
  });

  /* ---------- nav and phone bar ---------- */
  const nav = $('.nav'), bar = $('.bar');
  let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    const end = veilST.end - 10;
    nav.classList.toggle('is-solid', scroll > end);
    if (scroll > 60 && scroll > lastY + 2) nav.classList.add('is-hidden');
    if (scroll < lastY - 2) nav.classList.remove('is-hidden');
    const book = $('#book').getBoundingClientRect().top;
    bar.classList.toggle('is-on', scroll > end + innerHeight * 0.5 && book > innerHeight * 0.4);
    lastY = scroll;
  });

  /* ---------- methods: sticky arch crossfade ---------- */
  const archImgs = $$('.arch__img');
  archImgs.forEach((im, i) => gsap.set(im, { opacity: i ? 0 : 1, scale: i ? 1.08 : 1 }));
  let cur = 0;
  $$('.m').forEach((m, i) => {
    ScrollTrigger.create({
      trigger: m, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => {
        if (!self.isActive || i === cur) return;
        gsap.to(archImgs[cur], { opacity: 0, scale: 1.04, duration: 0.9, ease: 'power2.out' });
        gsap.fromTo(archImgs[i], { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out' });
        cur = i;
      }
    });
    gsap.from(m, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 88%' } });
  });

  /* ---------- small reveals ---------- */
  $$('.methods .h2, .shade .h2, .process .h2, .book .h2').forEach(el => gsap.from(el, { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.from('.swatches li', { y: 60, opacity: 0, stagger: 0.07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.swatches', start: 'top 90%' } });
  gsap.fromTo('.shade__img img', { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.shade', start: 'top bottom', end: 'bottom top', scrub: true } });
  const path = $('.process__line path');
  if (path) {
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.process', start: 'top 70%', end: 'center 50%', scrub: true } });
  }
  gsap.from('.steps li', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
  gsap.fromTo('.studio__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.studio__card', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.studio', start: 'top 50%' } });
  gsap.from('.q', { y: 50, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 75%' } });
  gsap.from('.foot__word', { yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  /* ---------- blur to sharp reveal ---------- */
  const heroImg = $('.glass__arch img');
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('italic 500 100px Cormorant'), document.fonts.load('400 100px Cormorant'), document.fonts.load('400 16px Jost')]),
    new Promise(r => setTimeout(r, 2500))
  ]);
  const imgReady = heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve();
  lenis.stop();
  window.__ready = new Promise(resolve => {
    Promise.all([fontsReady, imgReady]).then(() => {
      ScrollTrigger.refresh();
      root.classList.add('is-in');
      gsap.timeline({ onComplete: () => { lenis.start(); resolve(); } })
        .fromTo('.silk__c', { filter: 'blur(28px)', scale: 1.12 }, { filter: 'blur(0px)', scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'filter,transform' }, 0)
        .from('.glass', { y: 50, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.1)
        .fromTo('.glass__arch img', { filter: 'blur(14px)', scale: 1.18 }, { filter: 'blur(0px)', scale: 1, duration: 1.7, ease: 'expo.out', clearProps: 'filter' }, 0.15)
        .fromTo('.hero__title .l', { filter: 'blur(8px)', letterSpacing: '0.14em', opacity: 0.3 }, { filter: 'blur(0px)', letterSpacing: '-0.02em', opacity: 1, duration: 1.4, stagger: 0.14, ease: 'expo.out', clearProps: 'filter,letterSpacing' }, 0.25)
        .from('.hero__text, .hero__cta, .glass .eyebrow', { y: 18, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.6)
        .from('.nav, .hero__hint', { opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.7);
    });
  });
})();
