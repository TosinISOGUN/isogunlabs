/* Ridgeline and Slate: shutter reveal, rain on glass (WebGL), squeegee scroll that clears to the roofline */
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

  /* ---------- services rail buttons ---------- */
  const rail = $('.rail');
  $$('.rail__btn').forEach(b => b.addEventListener('click', () => {
    const w = rail.querySelector('.panel').getBoundingClientRect().width + 20;
    rail.scrollBy({ left: w * Number(b.dataset.dir), behavior: RM ? 'auto' : 'smooth' });
  }));

  /* ================= RAIN ON GLASS ================= */
  const hero = $('.hero'), canvas = $('.hero__gl'), squeegee = $('.squeegee');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  const VS = 'attribute vec2 a;varying vec2 vUv;void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
varying vec2 vUv;
uniform sampler2D uSharp,uBlur,uWipe;
uniform vec2 uRes,uImg;
uniform float uT,uClear,uRain,uFocus,uSc;
vec3 H3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
vec2 cover(vec2 uv){float ra=uRes.x/uRes.y,ia=uImg.x/uImg.y;vec2 s=ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.);
 vec2 c=clamp(vec2(.5,1.-uFocus),s*.5,1.-s*.5);return (uv-.5)*s+c;}
/* still beads that appear and evaporate */
vec3 beads(vec2 q,float t,float sc){
 q*=sc;vec2 id=floor(q);vec2 f=fract(q)-.5;vec3 r=H3(id);
 vec2 p=(r.xy-.5)*.7;float life=fract(t*.05+r.z);
 float s=mix(.1,.24,r.y)*smoothstep(0.,.06,life)*smoothstep(1.,.7,life)*step(.35,r.z);
 vec2 d=f-p;float m=smoothstep(s,s*.55,length(d));
 return vec3(d/max(s,1e-4)*m,m);}
/* drops that slide down, leaving beads and a clear streak behind them */
vec4 slide(vec2 q,float t,float sc){
 vec2 cs=vec2(1.,2.6)/sc;vec2 g=q/cs;
 g.y+=H3(vec2(floor(g.x),4.)).x*13.;
 vec2 id=floor(g);vec2 f=fract(g);vec3 r=H3(id+vec2(11.,7.));
 float ph=fract(t*(.16+.18*r.x)+r.y);
 float y=1.15-ph*1.3;
 float x=.5+(r.z-.5)*.5+sin(ph*14.+r.x*6.)*.05*(1.-ph);
 float on=step(.25,r.x);
 vec2 dv=(f-vec2(x,y))*cs;float R=cs.x*(.11+.07*r.x);
 float m=smoothstep(R,R*.5,length(dv*vec2(1.,.8)))*on;
 vec2 n=dv/R*m;
 float ab=f.y-y;
 float tl=smoothstep(0.,.02,ab)*smoothstep(.55,0.,ab)*on;
 vec2 tv=vec2((f.x-x)*cs.x,(fract(f.y*12.)-.5)*cs.y/12.);
 float tR=max(R*.32*(1.-ab*1.2),0.);
 float tm=smoothstep(tR,tR*.4,length(tv))*tl;
 vec2 tn=tv/max(tR,1e-4)*tm;
 float st=smoothstep(R*1.1,R*.4,abs((f.x-x)*cs.x))*smoothstep(0.,.03,ab)*smoothstep(.9,0.,ab)*on;
 return vec4(n+tn,max(m,tm),st);}
void main(){
 vec2 uv=vUv;float asp=uRes.x/uRes.y;vec2 q=vec2(uv.x*asp,uv.y);float t=uT;
 vec4 a=slide(q,t,uSc);vec4 b=slide(q+vec2(.31,.17),t*1.07,uSc*1.6);
 vec3 s1=beads(q,t,uSc*5.);vec3 s2=beads(q+.37,t*1.2,uSc*8.);
 float wipe=smoothstep(.22,.85,texture2D(uWipe,uv).r);
 float top=1.-uv.y;
 float line=step(.001,uClear)*smoothstep(uClear+.004,uClear-.012,top);
 float rain=uRain*(1.-clamp(max(wipe,line),0.,1.));
 float m=max(max(a.z,b.z),max(s1.z,s2.z))*rain;
 vec2 n=(a.xy+b.xy+s1.xy+s2.xy)*rain;
 float fog=rain*(1.-max(a.w,b.w)*.85)*.9;
 vec2 cu=cover(uv);
 vec3 base=mix(texture2D(uSharp,cu).rgb,texture2D(uBlur,cu).rgb,fog);
 base=mix(base,base*vec3(.86,.92,1.)+.035,fog*.6);
 vec2 n0=n/max(m,1e-3);
 vec3 dc=texture2D(uSharp,cover(uv-n*.04*vec2(1./asp,1.))).rgb;
 float rim=smoothstep(.55,1.,length(n0));
 dc*=1.-rim*.4;
 float spec=pow(max(dot(normalize(n0+1e-4),normalize(vec2(-.4,.9))),0.),6.)*smoothstep(.3,.85,length(n0))*.5;
 vec3 col=mix(base,dc+spec,m);
 gl_FragColor=vec4(col,1.);
}`;

  let U = {}, glOK = false, glBad = !gl, prog = null, tex = {};
  const shaders = [], PCX = gl && gl.getExtension('KHR_parallel_shader_compile');
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); shaders.push(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
  }
  const mkTex = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 50, 62, 255]));
    return t;
  };
  const upload = (t, src) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  function finishGL() {
    if (glOK || glBad) return glOK;
    if (PCX && !gl.getProgramParameter(prog, PCX.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { glBad = true; shaders.forEach(s => console.error(gl.getShaderInfoLog(s))); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uSharp', 'uBlur', 'uWipe', 'uRes', 'uImg', 'uT', 'uClear', 'uRain', 'uFocus', 'uSc'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
    gl.uniform1i(U.uSharp, 0); gl.uniform1i(U.uBlur, 1); gl.uniform1i(U.uWipe, 2);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    tex.sharp = mkTex(); tex.blur = mkTex(); tex.wipe = mkTex();
    glOK = true;
    if (imgs) { upload(tex.sharp, imgs[0]); upload(tex.blur, imgs[1]); }
    return true;
  }

  /* images: the phone gets the portrait crop */
  const portrait = innerWidth / innerHeight < 0.8;
  const SRC = portrait ? ['img/hero-portrait.webp', 'img/hero-portrait-blur.webp'] : ['img/hero-1800.webp', 'img/hero-blur.webp'];
  const IMG_SIZE = portrait ? [900, 1600] : [1800, 2700];
  const FOCUS = portrait ? 0.6 : 0.62;
  let imgs = null;
  const load = src => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.src = src; (im.decode ? im.decode() : new Promise((a, b) => { im.onload = a; im.onerror = b; })).then(() => res(im), () => res(null)); });
  const imgsReady = Promise.all(SRC.map(load)).then(list => { if (list.every(Boolean)) { imgs = list; if (glOK) { upload(tex.sharp, imgs[0]); upload(tex.blur, imgs[1]); } } });

  /* the wipe mask: a small canvas the pointer paints white; it fogs back to black over time */
  const wc = document.createElement('canvas'), wx = wc.getContext('2d');
  let W = 1, H = 1, sc = 1;
  function size() {
    W = hero.clientWidth; H = hero.clientHeight;
    sc = Math.min(devicePixelRatio || 1, 1.5) * (W < 700 ? 0.8 : 1);
    canvas.width = Math.round(W * sc); canvas.height = Math.round(H * sc);
    wc.width = 160; wc.height = Math.max(40, Math.round(160 * H / W));
    wx.fillStyle = '#000'; wx.fillRect(0, 0, wc.width, wc.height);
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  let last = null, lastInput = -1e9;
  function paint(x, y) {
    const px = x / W * wc.width, py = y / H * wc.height;
    wx.strokeStyle = '#fff'; wx.lineCap = 'round'; wx.lineJoin = 'round'; wx.lineWidth = wc.width * (W < 700 ? 0.2 : 0.13);
    wx.beginPath(); wx.moveTo(last ? last[0] : px, last ? last[1] : py); wx.lineTo(px, py); wx.stroke();
    last = [px, py];
  }
  const local = (cx, cy) => { const r = hero.getBoundingClientRect(); return [cx - r.left, cy - r.top]; };
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; lastInput = performance.now(); paint(...local(e.clientX, e.clientY)); });
  hero.addEventListener('pointerleave', () => { last = null; });
  hero.addEventListener('touchstart', e => { const t = e.touches[0]; if (!t) return; last = null; lastInput = performance.now(); paint(...local(t.clientX, t.clientY)); }, { passive: true });
  hero.addEventListener('touchmove', e => { const t = e.touches[0]; if (!t) return; lastInput = performance.now(); paint(...local(t.clientX, t.clientY)); }, { passive: true });
  hero.addEventListener('touchend', () => { last = null; }, { passive: true });

  /* idle: a hand-like wipe across the glass every few seconds, so phones see it too */
  let autoBusy = false;
  function autoWipe() {
    if (autoBusy || !window.gsap) return; autoBusy = true; last = null;
    const k = { v: 0 }, y0 = 0.28 + Math.random() * 0.18, dir = Math.random() < 0.5 ? 1 : -1;
    gsap.to(k, { v: 1, duration: 1.1, ease: 'power1.inOut', onUpdate: () => {
      const s = dir > 0 ? k.v : 1 - k.v;
      paint(W * (0.12 + 0.76 * s), H * (y0 + Math.sin(s * Math.PI) * -0.08 + s * 0.06));
    }, onComplete: () => { last = null; autoBusy = false; } });
  }
  window.__wipe = autoWipe;

  let P = 0, clearV = 0, t0 = performance.now(), frozen = RM ? 7.3 : null, lastFade = performance.now();
  function frame() {
    if (!finishGL()) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const now = performance.now();
    if (now - lastFade > 33) { wx.fillStyle = 'rgba(0,0,0,0.02)'; wx.fillRect(0, 0, wc.width, wc.height); lastFade = now; }
    if (!RM && P < 0.04 && now - lastInput > 3200 && !autoBusy && now - t0 > 2500) { lastInput = now; autoWipe(); }
    gl.activeTexture(gl.TEXTURE2); upload(tex.wipe, wc);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.sharp);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.blur);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform2f(U.uImg, IMG_SIZE[0], IMG_SIZE[1]);
    gl.uniform1f(U.uFocus, FOCUS);
    gl.uniform1f(U.uSc, W < 700 ? 6 : 7.5);
    gl.uniform1f(U.uT, frozen !== null ? frozen : (now - t0) / 1000);
    gl.uniform1f(U.uClear, clearV);
    gl.uniform1f(U.uRain, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.classList.contains('is-on') && imgs) canvas.classList.add('is-on');
  }

  /* hooks */
  window.__clearTo = v => { clearV = v; };

  size();
  let lastW = innerWidth, rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - lastW) < 1 && W === hero.clientWidth && Math.abs(H - hero.clientHeight) < 120) return; lastW = innerWidth; size(); }, 150); });

  const glReady = new Promise(res => { const s = performance.now(); const tick = () => (finishGL() || glBad || performance.now() - s > 2500) ? res() : requestAnimationFrame(tick); tick(); });
  const fontsReady = Promise.race([
    Promise.all([document.fonts.load('900 100px Archivo'), document.fonts.load('700 12px "JB Mono"')]),
    new Promise(r => setTimeout(r, 2500))
  ]);

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });
  const nav = $('.nav'), bar = $('.bar'), inspect = $('#inspect');

  if (RM) {
    gsap.ticker.add(frame);
    Promise.all([glReady, fontsReady, imgsReady]).then(() => { root.classList.add('is-in'); ScrollTrigger.refresh(); });
    addEventListener('scroll', () => {
      nav.classList.toggle('is-solid', scrollY > innerHeight * 0.8);
      bar.classList.toggle('is-on', scrollY > innerHeight * 0.8 && inspect.getBoundingClientRect().top > innerHeight * 0.5);
    }, { passive: true });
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
    e.preventDefault(); lenis.scrollTo(id === '#top' ? 0 : t, { duration: 1.6, offset: id === '#top' ? 0 : -70 });
  }));

  /* the pinned hero: the squeegee comes down and clears the glass to the roofline, the headline changes */
  const lineA = $$('.hero__line--a > span'), lineB = $$('.hero__line--b > span');
  gsap.set('.hero__line--b', { visibility: 'visible' });
  gsap.set(lineB, { yPercent: 110, opacity: 0 });
  const swap = gsap.timeline({ paused: true })
    .to(lineA, { yPercent: -110, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power2.in' }, 0)
    .to(lineB, { yPercent: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: 'power2.out' }, 0.35);
  let introDone = false;
  const pin = ScrollTrigger.create({
    trigger: hero, start: 'top top', end: '+=140%', pin: true,
    onUpdate: s => {
      P = s.progress;
      clearV = smooth(clamp((P - 0.08) / 0.62));
      gsap.set(squeegee, { y: clearV * H, opacity: clearV > 0.001 && clearV < 0.999 ? 1 : 0 });
      if (introDone) swap.progress(clamp((P - 0.45) / 0.3));
    }
  });

  /* strip marquee */
  const track = $('.strip__track');
  gsap.to(track, { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });

  /* nav and bar */
  let lastSY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-solid', scroll > pin.end - 60);
    if (scroll > pin.end && scroll > lastSY + 2) nav.classList.add('is-hidden');
    if (scroll < lastSY - 2) nav.classList.remove('is-hidden');
    bar.classList.toggle('is-on', scroll > pin.end - innerHeight * 0.3 && inspect.getBoundingClientRect().top > innerHeight * 0.5);
    lastSY = scroll;
  });

  /* reveals */
  gsap.from('.services__head > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.services', start: 'top 75%' } });
  gsap.from('.panel', { x: 80, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.rail', start: 'top 80%' } });
  gsap.from('.process__fig', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: '.process', start: 'top 70%' } });
  gsap.from('.log li', { x: -30, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.log', start: 'top 75%' } });
  gsap.from('.swatch', { y: 70, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.swatches', start: 'top 80%' } });
  gsap.from('.q', { y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.words', start: 'top 80%' } });
  gsap.from('.inspect__grid > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.inspect', start: 'top 75%' } });
  gsap.from('.foot__phone', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
  gsap.from('.foot__tape', { backgroundPositionX: -200, duration: 2, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ================= intro: shutter blinds ================= */
  window.__ready = new Promise(resolve => {
    Promise.all([glReady, fontsReady, imgsReady]).then(() => {
      root.classList.add('is-in');
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { introDone = true; lenis.start(); resolve(); } })
        .to('.shutters i', { scaleY: 0, duration: 0.75, ease: 'power3.inOut', stagger: 0.07 }, 0)
        .from('.nav', { opacity: 0, duration: 0.8 }, 0.5)
        .from(lineA, { yPercent: 100, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'expo.out' }, 0.7)
        .from('.hero__tag, .hero__row > *', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' }, 0.95)
        .set('.shutters', { display: 'none' });
    });
  });
})();
