/*
 * THE GLASS.
 * The whole page is painted on one canvas, then a small WebGL shader bends it:
 * a rounded glass edge along the top and bottom of the screen, a ripple on every click,
 * and frosted grain behind the project panel. The real HTML stays on top, invisible,
 * so links, selection and screen readers keep working.
 * Based on Emil's own prototype (Emil_Hassan.html + selected-works.html).
 */

/* FEEL: tweak these */
const PARALLAX = 38;                     // how far gallery tiles follow the cursor, px
const FRICTION = 0.93;                   // glide after a drag (closer to 1 = longer)
const DRIFT = 0.06;                      // slow idle movement of the gallery (it holds still while you scroll)
const HERO_SPEED = 0.28;                 // how fast the photos move up while the page slides over them (1 = with the page)
const HERO_SHADE = 0.27;                 // how dark the background behind them gets
const RIPPLE_TIME = 1300;                // ms
const RIPPLE_BEND = 62;                  // strength of the distortion, px
const GLASS_HEIGHT = 72;                 // edge glass at the top and bottom, px (measured from gionatannese.com)
const GLASS_FRINGE = 0.21;               // width of the rainbow inside it, share of the bend
const RIPPLE_TINT = [0.09, 0.07, 0.66];  // colour dark areas take inside a click ripple
const GLASS_BLUR = 39;                    // project panel: how soft the pictures are behind the glass
const GLASS_TINT = 'rgba(240,240,240,.108)';   // project panel: the pale tint of the glass
const WORKS_WEIGHT = 0.2;                // selected works with a mouse: how closely they follow the scroll; lower = floatier
const WORKS_LAND = 10;                   // selected works with a mouse: how fast they land on a project; higher = quicker
const SWIPE_LAND = 6.5;                  // selected works on phones: the same, after a swipe; higher = quicker
const SWIPE_LENGTH = 0.62;               // selected works on phones: finger travel for one whole project, share of the screen
const COLOR_IN = 950, COLOR_OUT = 800;   // selected works: black and white to colour and back, ms
const FROST_IN = 850, FROST_OUT = 650;   // ms

const PAPER = '#fff', INK = '#141416', MAX = 4;
const SANS = '"Helvetica Now Display","Helvetica Neue",Helvetica,Arial,sans-serif';
const SERIF = '"EB Garamond",Georgia,serif';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (n, m) => ((n % m) + m) % m;
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const rand = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- pictures ---------- */
const pictures = new Map();
function picture(src) {
  if (!pictures.has(src)) {
    const video = /\.(mp4|webm)$/i.test(src), el = document.createElement(video ? 'video' : 'img');
    if (video) { el.muted = el.loop = el.playsInline = el.autoplay = true; el.src = src; el.play().catch(() => {}); } else el.src = src;
    pictures.set(src, el);
  }
  return pictures.get(src);
}
// phones: keep a ready-to-draw copy at the size a phone can show, so nothing is decoded or shrunk while scrolling
function lighten(src) {
  const m = picture(src), w = m.naturalWidth, h = m.naturalHeight; if (!w || m.getContext) return;
  const f = Math.min(1, 800 / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, c.width, c.height); pictures.set(src, c);
}
const widthOf = (m) => m.videoWidth || m.naturalWidth || (m.getContext ? m.width : 0);
const heightOf = (m) => m.videoHeight || m.naturalHeight || (m.getContext ? m.height : 0);
// the same picture in black and white, made once
function gray(src) {
  if (src[0] === '#') { const n = parseInt(src.slice(1), 16), v = Math.round((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11); return `#${v.toString(16).padStart(2, '0').repeat(3)}`; }
  const key = 'bw:' + src; if (pictures.has(key)) return key;
  const m = picture(src), w = widthOf(m); if (!w || m.videoWidth) return src;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = heightOf(m);
  g.drawImage(m, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height);
  pictures.set(key, c); return key;
}

function cover(g, src, x, y, w, h, zoom = 1, ox = 0, oy = 0) {
  if (src[0] === '#') { g.fillStyle = src; g.fillRect(x, y, w, h); return true; }
  const m = picture(src), mw = widthOf(m), mh = heightOf(m);
  if (!mw) { g.fillStyle = '#e4e4e4'; g.fillRect(x, y, w, h); return false; }
  const f = Math.max(w / mw, h / mh) * zoom, sw = w / f, sh = h / f;
  const sx = clamp((mw - sw) / 2 - ox / f, 0, mw - sw), sy = clamp((mh - sh) / 2 - oy / f, 0, mh - sh);
  g.drawImage(m, sx, sy, sw, sh, x, y, w, h);
  return true;
}

// three box blurs by hand, so it looks the same in every browser (Safari has no canvas blur)
function boxBlur(d, w, h, r) {
  const tmp = new Float32Array(d.length);
  const pass = (from, to, len, lines, step, stride) => {
    for (let l = 0; l < lines; l++) for (let c = 0; c < 4; c++) {
      const at = (i) => from[l * stride + clamp(i, 0, len - 1) * step + c];
      let sum = 0; for (let i = -r; i <= r; i++) sum += at(i);
      for (let i = 0; i < len; i++) { to[l * stride + i * step + c] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); }
    }
  };
  for (let i = 0; i < 3; i++) { pass(d, tmp, w, h, 4, w * 4); pass(tmp, d, h, w, w * 4, 4); }
}
// a blurred copy, with room around it (pad) so the edges melt too
const blurs = new Map();
function blurred(src, w, h, radius, pad, scale) {
  const key = `${src.length > 200 ? src.slice(-60) + src.length : src}|${w | 0}|${h | 0}|${radius}|${pad}`;
  if (blurs.has(key)) return blurs.get(key);
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round((w + pad * 2) * scale)); c.height = Math.max(2, Math.round((h + pad * 2) * scale));
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!cover(g, src, pad * scale, pad * scale, w * scale, h * scale)) return c;
  try {
    const im = g.getImageData(0, 0, c.width, c.height), f = new Float32Array(im.data.length);
    for (let i = 0; i < f.length; i += 4) { const a = im.data[i + 3] / 255; f[i] = im.data[i] * a; f[i + 1] = im.data[i + 1] * a; f[i + 2] = im.data[i + 2] * a; f[i + 3] = a; }
    boxBlur(f, c.width, c.height, Math.max(1, Math.round(radius * scale)));
    for (let i = 0; i < f.length; i += 4) { const a = f[i + 3] || 1; im.data[i] = f[i] / a; im.data[i + 1] = f[i + 1] / a; im.data[i + 2] = f[i + 2] / a; im.data[i + 3] = f[i + 3] * 255; }
    g.putImageData(im, 0, 0);
  } catch (e) { /* picture from another site: stays sharp */ }
  // hand over a plain copy: the one above lives in main memory and would be sent to the graphics chip again on every draw
  const out = document.createElement('canvas'); out.width = c.width; out.height = c.height; out.getContext('2d').drawImage(c, 0, 0);
  if (blurs.size > 160) blurs.clear();
  blurs.set(key, out); return out;
}

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FRAG = `precision highp float;
varying vec2 uv; uniform sampler2D tex; uniform vec2 size; uniform vec4 rip[${MAX}]; uniform vec3 tint;
uniform float bend, lens, fringe; uniform vec4 panel, navBox, footBox; uniform sampler2D navTex, footTex;
uniform sampler2D labTex; uniform vec4 lab; uniform vec2 labX;   // sideways labels on phones: top, width, height, strength; left edges
float ink2d(sampler2D t, vec4 b, vec2 p){ vec2 q = (p - b.xy)/b.zw; return b.z > 0. && q.x >= 0. && q.x <= 1. && q.y >= 0. && q.y <= 1. ? texture2D(t, q).a : 0.; }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// one wavefront of water, for the click ripple
float crest(float s, float wid, float wobble, float power, vec2 dir, inout vec2 off, inout vec2 split){
  float x = s/wid, ring = exp(-x*x);
  off += -dir*ring*sin(x*3.4 + wobble)*bend*power;
  split += dir*ring*power*5.;
  return ring;
}
// the edge glass: a quarter-circle bevel. It only bends vertically: at the very edge you see
// what lies one full glass height further in, and it flattens out to nothing at the inner side.
float bevel(float d){ float u = clamp(1. - d/lens, 0., 1.); return lens*(1. - sqrt(max(0., 1. - u*u))); }
vec2 mirror(vec2 v){ return 1. - abs(1. - abs(v)); }
// the page, with the sideways labels on it: black on light, white on dark
vec3 see(vec2 p){
  vec2 m = mirror(p/size); vec3 c = texture2D(tex, m).rgb; if(lab.w <= 0.) return c;
  vec2 q = m*size; float v = (q.y - lab.x)/lab.z, l = (q.x - labX.x)/lab.y, r = (q.x - labX.y)/lab.y, a = 0.;
  if(v < 0. || v > 1.) return c;
  if(l >= 0. && l <= 1.) a = texture2D(labTex, vec2(l*.5, v)).a; else if(r >= 0. && r <= 1.) a = texture2D(labTex, vec2(.5 + r*.5, v)).a;
  if(a <= 0.) return c;
  float g = 1. - dot(c, vec3(.3,.59,.11)); for(int i=0;i<4;i++) g = g < .5 ? 2.*g*g : 1. - 2.*(1.-g)*(1.-g);
  return mix(c, vec3(g), a*lab.w);
}
void main(){
  vec2 px = uv*size, off = vec2(0.), split = vec2(0.); float ink = 0.;
  for(int i=0;i<${MAX};i++){
    vec4 r = rip[i]; if(r.w <= 0.) continue;
    float t = r.z, R = r.w*(1.-pow(1.-t,2.2)), fade = 1.-smoothstep(.55,1.,t);
    vec2 d = px - r.xy; float len = max(length(d), .001); vec2 dir = d/len;
    float wid = 26. + 46.*t, inside = 1.-smoothstep(R-wid, R+wid*.4, len);
    float ring = crest(len-R, wid, sin(atan(d.y,d.x)*7. + t*9.)*.7, fade, dir, off, split);
    off -= d*.07*inside*fade;
    ink = max(ink, max(inside*.8, ring)*fade*smoothstep(0.,.08,t));
  }
  // frosted project panel: already blurred on the canvas, only the grain is added here
  bool frost = px.x > panel.x && px.x < panel.x+panel.z && px.y > panel.y && px.y < panel.y+panel.w;
  if(frost){ off = vec2(0.); split = vec2(0.); ink = 0.; }
  vec3 col = vec3(0.), sum = vec3(0.);
  vec2 q = px + off; bool still = dot(split,split) + dot(off,off) < 1e-8;   // no click ripple here: one look per step is enough
  float t = frost ? 0. : bevel(px.y), b = frost ? 0. : bevel(size.y - px.y);
  if(t + b > .01){
    // edge glass: light spreads into a soft rainbow, red a little lower and blue a little higher
    for(int k=0;k<20;k++){
      float s = (float(k)/19. - .5)*2.;                             // -1 blue side .. 1 red side
      vec3 w = (s - vec3(.067,0.,-.072)/fringe)/(vec3(.130,.117,.140)/fringe); w = max(vec3(0.), 1. - w*w);
      float dy = fract(float(k)*.618) - .5;                         // tiny vertical shifts keep the steep part smooth
      float t2 = bevel(max(0., px.y + dy)), b2 = bevel(max(0., size.y - px.y - dy));
      vec2 p2 = q + vec2(0., dy + t2 - b2 + s*fringe*(t2 + b2));
      col += w*(still ? see(p2) : vec3(see(p2+split).r, see(p2).g, see(p2-split).b)); sum += w;
    }
    col /= sum;
  } else if(still) col = see(q);
  else for(int k=-1;k<=1;k++){
    vec2 p2 = q + (frost ? vec2(0.) : vec2(float(k)*.35, float(k)*.7)*step(.01, dot(off,off)));
    col += vec3(see(p2+split).r, see(p2).g, see(p2-split).b)/3.;
  }
  float dark = 1. - dot(col, vec3(.299,.587,.114));
  col = mix(col, tint, ink*smoothstep(.25,.95,dark));
  if(frost){
    vec2 at = (px - panel.xy)/panel.zw, cell = floor(px*2.);
    float lum = 1. - dark, n = hash(cell)*.55 + hash(floor(px)+5.3)*.45, g = hash(cell+13.1);
    // keeps the text readable when a very dark picture drifts underneath it
    float wideGlass = step(size.x - 1., panel.z);
    float room = (1.-wideGlass)*smoothstep(.2,.55,at.x)*smoothstep(.48,.74,at.y)*(1.-smoothstep(.83,.95,at.y));
    float low = mix(mix(.56,.4,(1.-wideGlass)*smoothstep(.84,1.,at.x)), .27, room), d = low - lum;
    d = .41*(d + sqrt(d*d + .004)); col = mix(col, vec3(1.), d/(1. - lum + .001)); lum += d;
    col += (n - .5)*.075*smoothstep(.02,.3,1. - lum);
    col += step(.985, g)*.1*smoothstep(.55,.75,lum)*smoothstep(.02,.1,1. - lum);     // light specks in the pale parts
    col -= step(.6, hash(floor(px*.5)+2.7))*step(.92, g)*.1*(1. - smoothstep(.36,.55,lum));                        // dark specks in the deep parts
  }
  col = mix(col, vec3(.078,.078,.086), ink2d(footTex, footBox, px));
  float m = ink2d(navTex, navBox, px); col = mix(col, 1. - col, m);     // the menu inverts over what is behind it
  gl_FragColor = vec4(col,1.);
}`;

export function createEngine({ view, pill, site }) {
  // On touch screens the page scrolls inside #site (html.inner in styles.css). If the document itself scrolled, Safari's
  // address bar would shrink and grow with it, and everything painted here freezes while that happens.
  const inner = document.documentElement.classList.contains('inner'), pane = inner ? site : document.scrollingElement;
  const scrolled = () => pane.scrollTop;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = document.createElement('canvas');
  const ctx = scene.getContext('2d');
  let vw, vh, dpr = Math.min(devicePixelRatio || 1, 2), page = null, alive = true, small = false;
  let words = [], shots = [], rules = [], fills = [], dots = [], live = [];
  let born = performance.now(), lastDraw = 0, veil = 0, veilTo = 0, veilDone = null;
  let px = -1, py = -1, tx = 0, ty = 0, mx = 0, my = 0, overUI = false;
  const off = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };

  /* ---------- WebGL ---------- */
  const gl = view.getContext('webgl', { antialias: false, alpha: false });
  let uni = null, ripples = [];
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    uni = Object.fromEntries(['size', 'rip', 'tint', 'bend', 'lens', 'fringe', 'panel', 'navBox', 'footBox', 'navTex', 'footTex', 'labTex', 'lab', 'labX'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  }
  /* menu and footer: sharp, above the glass, and drawn in the same frame as the page so they can't slip against it */
  const bars = ['.nav', 'footer'].map((sel, i) => {
    const bar = { sel, el: null, c: document.createElement('canvas'), x: 0, w: 0, h: 0, unit: i + 1, tex: null };
    if (gl) { bar.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, bar.tex);
      for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.activeTexture(gl.TEXTURE0); }
    return bar;
  });
  const labels = { tex: null, key: '', top: 0, w: 1, h: 1, left: 0, right: 0, on: false };   // see sideLabels
  if (gl) { labels.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, labels.tex);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.activeTexture(gl.TEXTURE0); }
  let hovered = null;
  function paintBar(bar) {
    const el = (bar.el = page?.root?.querySelector(bar.sel) || null); if (!el) { bar.w = 0; return; }
    const R = el.getBoundingClientRect(), g = bar.c.getContext('2d'), range = document.createRange();
    bar.c.width = Math.max(1, Math.round(R.width * dpr)); bar.c.height = Math.max(1, Math.round(R.height * dpr));
    bar.x = R.left; bar.w = bar.c.width / dpr; bar.h = bar.c.height / dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = bar.sel === '.nav' ? '#fff' : INK; g.textBaseline = 'alphabetic';
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = walk.nextNode())) {
      if (!n.textContent.trim()) continue;
      const cs = getComputedStyle(n.parentElement), link = n.parentElement.closest('a'); range.selectNodeContents(n);
      const q = range.getBoundingClientRect(); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const t = g.measureText(n.textContent), base = Math.round((q.top - R.top + (q.height - t.fontBoundingBoxAscent - t.fontBoundingBoxDescent) / 2 + t.fontBoundingBoxAscent) * dpr) / dpr;
      g.fillText(n.textContent, q.left - R.left, base, q.width + 2);
      if (link && (link === hovered || link.hasAttribute('aria-current'))) g.fillRect(q.left - R.left, base + 4, q.width, 1);
    }
    el.querySelectorAll('[data-rule]').forEach((l) => { const q = l.getBoundingClientRect(); g.fillRect(q.left - R.left, Math.round(q.top - R.top), q.width, 1); });
    if (gl) { gl.activeTexture(gl.TEXTURE0 + bar.unit); gl.bindTexture(gl.TEXTURE_2D, bar.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bar.c); gl.activeTexture(gl.TEXTURE0); }
  }
  const barY = (bar) => Math.round(bar.el.getBoundingClientRect().top * dpr) / dpr;

  const flat = gl ? null : view.getContext('2d');   // no WebGL: same page, no bending

  function present(now) {
    if (!gl) {
      flat.drawImage(scene, 0, 0);
      bars.forEach((b) => { if (!b.w) return; flat.globalCompositeOperation = b.sel === '.nav' ? 'difference' : 'source-over'; flat.drawImage(b.c, Math.round(b.x * dpr), Math.round(barY(b) * dpr)); });
      flat.globalCompositeOperation = 'source-over'; return;
    }
    ripples = ripples.filter((r) => now - r.at < RIPPLE_TIME);
    const data = new Float32Array(MAX * 4);
    ripples.forEach((r, i) => data.set([r.x, r.y, (now - r.at) / RIPPLE_TIME, Math.min(720, Math.max(vw, vh) * 0.55)], i * 4));
    gl.viewport(0, 0, view.width, view.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene);
    gl.uniform2f(uni.size, vw, vh); gl.uniform4fv(uni.rip, data); gl.uniform3fv(uni.tint, RIPPLE_TINT);
    gl.uniform1f(uni.bend, RIPPLE_BEND); gl.uniform1f(uni.lens, GLASS_HEIGHT); gl.uniform1f(uni.fringe, GLASS_FRINGE);
    bars.forEach((b, i) => { const n = i ? 'foot' : 'nav'; gl.uniform1i(uni[n + 'Tex'], b.unit); if (b.w) gl.uniform4f(uni[n + 'Box'], b.x, barY(b), b.w, b.h); else gl.uniform4f(uni[n + 'Box'], 0, 0, 0, 0); });
    gl.uniform1i(uni.labTex, 3); gl.uniform4f(uni.lab, labels.top, labels.w, labels.h, labels.on ? 1 - smooth(veil) : 0); gl.uniform2f(uni.labX, labels.left, labels.right);
    const p = page?.field ? panelRect() : [0, 0, 0, 0]; gl.uniform4f(uni.panel, ...p);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function ripple(x, y) {
    if (calm) return;
    ripples.push({ x, y, at: performance.now() }); if (ripples.length > MAX) ripples.shift();
  }

  /* ---------- endless gallery (Home and About heroes) ---------- */
  const SHAPES = [[0.62, 0.5], [0.46, 0.7], [0.55, 0.55], [0.74, 0.48], [0.4, 0.5], [0.66, 0.66]];
  let tiles = [], W, H, cw, ch;
  const pan = { x: 0, y: 0, cx: 0, cy: 0, vx: 0, vy: 0 };
  let press = 1, dragging = false, lx, ly;

  function build() {
    vw = innerWidth; vh = inner ? site.clientHeight : innerHeight; small = vw < 700; labels.key = '';
    document.documentElement.style.setProperty('--vh', vh / 100 + 'px');   // the HTML uses exactly the same height
    scene.width = view.width = Math.round(vw * dpr); scene.height = view.height = Math.round(vh * dpr);
    const list = page?.gallery?.media; tiles = []; if (!list) return;
    cw = small ? 300 : clamp(vw / 3.3, 390, 560); ch = small ? 300 : 345;
    const bw = small ? 210 : 370, bh = small ? 230 : 340, reach = small ? 18 : PARALLAX;
    const cols = Math.ceil(vw / cw) + 3, rows = Math.ceil(vh / ch) + 3; W = cols * cw; H = rows * ch;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const seed = r * cols + c + 1, index = mod(c * 5 + r * 7 + (r >> 1), list.length), depth = 0.3 + rand(seed) * 0.7;
      const shape = SHAPES[mod(index + r, SHAPES.length)], scale = 0.72 + depth * 0.34, gap = reach * 2 + 18;
      const src = list[index], m = src[0] === '#' ? null : picture(src), ratio = m && widthOf(m) ? widthOf(m) / heightOf(m) : 0;
      let w = shape[0] * bw * scale, h = shape[1] * bh * scale;
      if (ratio) { const area = w * h; w = Math.sqrt(area * ratio); h = w / ratio; }   // pictures keep their own shape
      const fit = Math.min(1, (cw - gap) / w, (ch - gap) / h); w *= fit; h *= fit;
      tiles.push({ src, w, h, depth, reach, delay: rand(seed + 9) * 500,
        x: c * cw + gap / 2 + rand(seed + 40) * (cw - gap - w),
        y: r * ch + gap / 2 + rand(seed + 80) * (ch - gap - h) + mod(c * 0.41, 1) * ch });
    }
    tiles.sort((a, b) => a.depth - b.depth);
  }
  function drawGallery(now) {
    press += ((dragging && !calm ? 0.95 : 1) - press) * 0.07;
    for (const t of tiles) {
      let x = mod(t.x + pan.cx + cw, W) - cw - mx * t.depth * t.reach, y = mod(t.y + pan.cy + ch, H) - ch - my * t.depth * t.reach;
      let a = calm ? 1 : clamp((now - born - t.delay) / 1600, 0, 1); a = 1 - Math.pow(1 - a, 3); if (!a) continue;
      const k = (0.9 + 0.1 * a) * press, w = t.w * k, h = t.h * k; x += (t.w - w) / 2; y += (t.h - h) / 2;
      if (x > vw || y > vh || x + w < 0 || y + h < 0) continue;
      ctx.globalAlpha = a;
      cover(ctx, t.src, x, y, w, h, 1.12, (mx * 5 * t.depth + clamp(pan.vx * 0.12, -3, 3)) * 2, (my * 5 * t.depth + clamp(pan.vy * 0.12, -3, 3)) * 2);
    }
    ctx.globalAlpha = 1;
    // the words invert over whatever passes under them
    const { lines, size, leading } = page.gallery.type(vw), fs = size, lh = fs * leading;
    ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `400 ${fs}px ${SERIF}`;
    lines.forEach((l, i) => ctx.fillText(l, vw / 2, vh / 2 + (i - (lines.length - 1) / 2) * lh));
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- selected works (Home) ---------- */
  const touch = matchMedia('(hover: none)').matches;
  let shown = null, lastScroll = 0;
  const lift = new WeakMap();
  function unit() { return small ? Math.min(vw / 390, vh / 760) : Math.min(vw / 1280, vh / 720); }
  // On phones a swipe in here moves exactly one project (see swipe); everywhere else the phone scrolls as usual.
  // With a mouse, the pictures land on the next project when scrolling stops, in the direction you were scrolling, never back.
  let dir = 1, prevY = 0, lastInput = 0, touching = false;
  let goal = null, pace = 0, bias = 0, mine = -1;
  function release() {                                   // the visitor takes over: go on from what is on screen
    if (inner) return;
    if (goal !== null && page?.works) { const box = page.works.root.getBoundingClientRect(), last = page.works.items.length - 1; bias = shown - clamp(-box.top / (box.height - vh), 0, 1) * last; }
    goal = null;
  }
  function land(now, progress, last) {
    if (goal !== null || touching || dragging || progress <= 0 || progress >= 1 || now - Math.max(lastInput, lastScroll) <= 130) return;
    const p = progress * last;
    goal = clamp(dir > 0 ? Math.ceil(p - 0.05) : Math.floor(p + 0.05), 0, last);
  }
  // a soft spring without overshoot, exact for any frame length
  function spring(dt, power) {
    const t = dt / 1000, x = shown - goal, c = pace + power * x, e = Math.exp(-power * t);
    shown = goal + (x + c * t) * e; pace = (pace - power * c * t) * e;
    if (Math.abs(shown - goal) < 0.0005 && Math.abs(pace) < 0.005) { shown = goal; pace = 0; }
  }

  // phones: while the works fill the screen, the finger moves the pictures and letting go lands on the next project, never further.
  // Swiping up from the first project or down from the last one is left to the phone, so leaving feels like any other page.
  let grab = null, near = 0, gap = 1, pinned = false, part = 0, count = 0, quiet = 0;     // part = scroll position inside the works, in projects
  const swiped = new WeakSet();
  function swipe(el) {
    if (!inner || swiped.has(el)) return; swiped.add(el);
    el.addEventListener('touchstart', (e) => {
      grab = null; if (!pinned || e.touches.length > 1 || shown === null) return;
      const y = e.touches[0].clientY; grab = { y, at: y, from: shown, base: goal ?? Math.round(shown), t: e.timeStamp, v: 0, moved: 0, own: null };
    }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      const g = grab; if (!g || g.own === false) return;
      if (e.touches.length > 1) { drop(0); return; }
      const y = e.touches[0].clientY, d = g.y - y; if (!d) return;
      if (g.own === null) {
        const there = Math.abs(g.from - g.base) < 0.05 && Math.abs(part - g.base) < 0.03;
        g.own = !(there && ((d < 0 && g.base === 0) || (d > 0 && g.base === count))); if (!g.own) { goal = null; pace = 0; return; }
      }
      if (e.cancelable) { e.preventDefault(); g.held = true; }
      const dt = Math.max(1, e.timeStamp - g.t); g.v += ((g.at - y) / dt - g.v) * 0.5; g.at = y; g.t = e.timeStamp; g.moved = d / (vh * SWIPE_LENGTH);
    }, { passive: false });
    el.addEventListener('touchend', (e) => drop(e.timeStamp), { passive: true }); el.addEventListener('touchcancel', () => drop(0), { passive: true });
  }
  function drop(time) {
    const g = grab; grab = null; if (!g?.own) return;
    const v = time && time - g.t < 80 ? (g.v * 1000) / (vh * SWIPE_LENGTH) : 0, want = g.moved + v * 0.12;     // projects per second; a quick flick counts for more
    goal = clamp(g.base + (Math.abs(want) > 0.16 ? Math.sign(want) : 0), 0, count);
    const most = SWIPE_LAND * Math.abs(goal - shown); pace = clamp(v, -most, most); quiet = performance.now();
  }
  function follow(now, dt, box, span, target, last) {
    const was = part, inside = target > 0 && target < last; part = target; count = last; pinned = box.top <= 1 && box.bottom >= vh - 1; gap = pinned ? 0 : box.top > 1 ? box.top / vh : (box.bottom - vh) / vh;     // how far the works still are from filling the screen, below 0 = past them
    if (!Number.isFinite(shown) || shown === null) { shown = target; pace = 0; }
    if (grab?.own) { const to = clamp(grab.from + grab.moved, Math.max(0, grab.base - 1), Math.min(last, grab.base + 1)); shown += (to - shown) * (1 - Math.pow(0.4, dt / 16.7)); }
    else if (grab && grab.own === null) pace = 0;         // a finger resting on the screen
    else if (grab || (touching && goal === null)) shown += (target - shown) * (1 - Math.pow(0.6, dt / 16.7));     // the finger is scrolling the page itself, on its way in or out
    else {
      if (goal !== null && !inside && Math.abs(target - goal) > 0.5 && Math.abs(target - shown) > 0.5) goal = null;     // somewhere else altogether
      if (goal !== null && now - quiet > 600 && Math.abs(target - goal) > 0.03) goal = null;                            // moved by something other than a finger
      if (goal === null && inside) {                      // glided in from above or below: stop at the first project you meet, with a little give
        // (a swipe that began with that project all but in place was meant for the next one)
        goal = near > 0 && (was <= 0 || target > 0.1) ? 1 : near < 0 && (was >= last || target < last - 0.1) ? last - 1 : was <= 0 ? 0 : was >= last ? last : Math.round(target);
        near = 0; quiet = now; pace = was <= 0 ? 0.8 : was >= last ? -0.8 : 0;
      }
      if (goal === null) { shown = target; pace = 0; } else if (calm) { shown = goal; pace = 0; } else if (shown !== goal || pace) { spring(dt, SWIPE_LAND); quiet = now; }
    }
    if (grab ? grab.held : goal !== null) {               // keep the real scroll position on the picture you see; this also stops the phone's own glide
      const y = scrolled() + box.top + clamp(shown, 0, last) * span; if (Math.abs(y - scrolled()) > 0.75) { pane.scrollTo(0, y); quiet = now; }
    }
  }
  // black and white to colour: a circle with a soft white rim grows from the bottom of the picture
  const color = new WeakMap(), sheet = document.createElement('canvas');
  function drawTile(src, x, y, w, h, t) {
    if (t >= 1) { cover(ctx, src, x, y, w, h); return; }
    if (t > 0) { const x1 = snap(x + w), y1 = snap(y + h); x = snap(x); y = snap(y); w = x1 - x; h = y1 - y; }   // whole pixels, so no outline shows through
    cover(ctx, gray(src), x, y, w, h); if (t <= 0) return;
    const e = smooth(t), size = Math.hypot(w / 2, h), rim = size * 0.34 * Math.min(1, 0.25 + e * 2), R = e * (size + rim * 1.5), out = R + rim * 0.5;
    const cx = w / 2, at = (v) => clamp(v / out, 0, 1), W2 = Math.ceil(w * dpr), H2 = Math.ceil(h * dpr);
    if (sheet.width < W2 || sheet.height < H2) { sheet.width = Math.max(sheet.width, W2); sheet.height = Math.max(sheet.height, H2); }
    const g = sheet.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'copy';
    cover(g, src, 0, 0, w, h, 1 + 0.1 * (1 - e)); g.globalCompositeOperation = 'destination-in';
    let m = g.createRadialGradient(cx, h, 0, cx, h, out);
    m.addColorStop(0, '#000'); m.addColorStop(at(R - rim * 1.2), '#000'); m.addColorStop(at(R - rim * 0.2), 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(sheet, 0, 0, W2, H2, x, y, W2 / dpr, H2 / dpr);
    m = ctx.createRadialGradient(x + cx, y + h, 0, x + cx, y + h, out);
    for (const [v, a] of [[-1.5, 0], [-1.05, 0.35], [-0.65, 0.9], [-0.4, 1], [-0.1, 0.85], [0.2, 0.35], [0.5, 0]]) m.addColorStop(at(R + rim * v), `rgba(255,255,255,${a})`);
    ctx.fillStyle = m; ctx.fillRect(x, y, w, h); ctx.restore();
  }
  function drawWorks(now, dt) {
    const { root, items, hits } = page.works, box = root.getBoundingClientRect(), last = items.length - 1;
    const progress = clamp(-box.top / (box.height - vh), 0, 1), target = progress * last;
    const span = (box.height - vh) / last, before = shown;
    if (inner) follow(now, dt, box, span, target, last);
    else {
      land(now, progress, last);
      if (goal !== null && (progress <= 0 || progress >= 1) && Math.abs(target - goal) > 0.01) release();
      bias *= Math.exp(-dt / 220); if (Math.abs(bias) < 0.001) bias = 0;
      if (!Number.isFinite(shown) || shown === null || calm) { shown = goal ?? target; pace = 0; }
      else if (goal !== null) spring(dt, WORKS_LAND);
      else { shown += (target + bias - shown) * (1 - Math.pow(1 - WORKS_WEIGHT, dt / 16.7)); pace = dt ? ((shown - before) / dt) * 1000 : 0; }
      if (goal !== null && !touching && now - Math.max(lastInput, lastScroll) > 130) {
        const y = scrolled() + box.top + shown * span; if (Math.abs(y - scrolled()) > 0.75) { pane.scrollTo(0, y); mine = scrolled(); }
      }
    }
    const active = Math.round(shown);
    hits.forEach((el, i) => { const is = i === active && Math.abs(shown - i) < 0.3; if (el.dataset.on !== String(is)) { el.dataset.on = is; el.tabIndex = is ? 0 : -1; } });
    const oy = clamp(box.top, 0, vh * 2) + Math.min(0, box.bottom - vh);   // the pinned screen, as it enters and leaves
    if (box.bottom < 0 || oy >= vh) return false;
    const k = unit(), cy0 = snap(oy) + vh * (small ? 0.48 : 0.5); let over = false;
    const order = items.map((_, i) => i).sort((a, b) => Math.abs(b - shown) - Math.abs(a - shown));
    for (const i of order) {
      const d = i - shown, a = Math.abs(d); if (a > 1.6) continue;
      const near = Math.min(a, 1), cy = cy0 + Math.sign(d) * (near * (small ? 0.45 : 0.46) + Math.max(a - 1, 0) * 0.4) * vh;
      const s = k * (1 - near * 0.45), soft = smooth(near * 1.5), alpha = 1 - near * 0.4;
      const tiles = (small && items[i].phone) || items[i].tiles; let here = hits[i].matches(':focus-visible') || (touch && a < 0.06 && Math.abs(oy) < vh * 0.3), tone = color.get(items[i]) || 0;
      for (const t of tiles) {
        const [src, x0, y0, w0, h0] = t; let x = vw / 2 + x0 * s, y = cy + y0 * s, w = w0 * s, h = h0 * s;
        const hit = a < 0.25 && !overUI && px >= x && px <= x + w && py >= y && py <= y + h; if (hit) over = here = true;
        const l = (lift.get(t) || 0) + ((hit ? 1 : 0) - (lift.get(t) || 0)) * 0.12; lift.set(t, l);
        x -= w * 0.02 * l; y -= h * 0.02 * l; w *= 1 + 0.04 * l; h *= 1 + 0.04 * l;
        if (y > vh + 40 || y + h < -40) continue;
        if (soft > 0.01) { const pad = 26; ctx.globalAlpha = alpha * Math.min(1, soft * 3);
          const f = s; ctx.drawImage(blurred(gray(src), w0, h0, 7, pad, 0.3), x - pad * f, y - pad * f, w + pad * 2 * f, h + pad * 2 * f); }
        ctx.globalAlpha = alpha * (1 - soft); if (soft < 0.99) drawTile(src, x, y, w, h, tone);
      }
      color.set(items[i], calm ? +here : clamp(tone + (here ? dt / COLOR_IN : -dt / COLOR_OUT), 0, 1));
    }
    ctx.globalAlpha = 1;
    // number and name roll like a counter
    const fs = clamp(vw * 0.0245, 18, 40), lh = fs * 1.15, step = Math.floor(shown), r = step + clamp((shown - step - 0.3) / 0.4, 0, 1);
    const all = '/' + String(items.length).padStart(2, '0');
    if (small) { sideLabels(items, all, r, cy0); return over && 'View project'; }
    const ly0 = cy0, m = vw * 0.058;
    ctx.save(); ctx.beginPath(); ctx.rect(0, ly0 - lh / 2, vw, lh); ctx.clip();
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.font = `400 ${fs}px ${SANS}`; ctx.textAlign = 'left';
    const nw = ctx.measureText('02').width;
    ctx.textAlign = 'left'; ctx.fillText(all, m + nw, ly0 + fs * 0.04);
    items.forEach((p, i) => { const y = ly0 + (i - r) * lh + fs * 0.04; if (Math.abs(i - r) > 1.1) return;
      ctx.textAlign = 'right'; ctx.fillText(String(i + 1).padStart(2, '0'), m + nw, y);
      ctx.textAlign = 'right'; ctx.fillText(p.name.toUpperCase(), vw - m, y); });
    ctx.restore();
    return over && 'View project';
  }

  // phones: number and name stand sideways at the edges: black on the page, white over dark pictures
  const strip = document.createElement('canvas'), letters = document.createElement('canvas');
  function sideLabels(items, all, r, y) {
    const fs = clamp(vw * 0.077, 24, 40), lh = Math.ceil(fs * 1.15), len = Math.min(vh, Math.ceil(fs * 10)), W2 = Math.round(lh * dpr), H2 = Math.round(len * dpr);
    const number = (g) => { g.textAlign = 'left'; const nw = g.measureText('02').width, x0 = -(nw + g.measureText(all).width) / 2; g.fillText(all, x0 + nw, fs * 0.04);
      g.textAlign = 'right'; items.forEach((p, i) => { if (Math.abs(i - r) <= 1.1) g.fillText(String(i + 1).padStart(2, '0'), x0 + nw, (i - r) * lh + fs * 0.04); }); };
    const name = (g) => { g.textAlign = 'center'; items.forEach((p, i) => { if (Math.abs(i - r) <= 1.1) g.fillText(p.name.toUpperCase(), 0, (i - r) * lh + fs * 0.04); }); };
    if (gl) {                                            // only the letters are drawn here, and only when they roll; the shader turns them black or white
      const at = (x) => Math.round((x - lh / 2) * dpr) / dpr, key = r.toFixed(3);
      Object.assign(labels, { on: true, top: Math.round((y - len / 2) * dpr) / dpr, w: W2 / dpr, h: H2 / dpr, left: at(24), right: at(vw - 24) });
      if (labels.key === key) return; labels.key = key;
      if (letters.width !== W2 * 2 || letters.height !== H2) { letters.width = W2 * 2; letters.height = H2; }
      const l = letters.getContext('2d'); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, W2 * 2, H2);
      [number, name].forEach((draw, i) => { l.save(); l.beginPath(); l.rect(i * W2, 0, W2, H2); l.clip(); l.setTransform(dpr, 0, 0, dpr, i * W2, 0); l.translate(lh / 2, len / 2); l.rotate(-Math.PI / 2);
        l.fillStyle = '#000'; l.textBaseline = 'middle'; l.font = `400 ${fs}px ${SANS}`; draw(l); l.restore(); });
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, labels.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters); gl.activeTexture(gl.TEXTURE0); return;
    }
    const side = (x, draw) => {
      const X = Math.round((x - lh / 2) * dpr), Y = Math.round((y - len / 2) * dpr);
      for (const c of [strip, letters]) { c.width = W2; c.height = H2; }
      const l = letters.getContext('2d'), g = strip.getContext('2d');
      l.setTransform(dpr, 0, 0, dpr, 0, 0); l.translate(lh / 2, len / 2); l.rotate(-Math.PI / 2); l.fillStyle = '#000'; l.textBaseline = 'middle'; l.font = `400 ${fs}px ${SANS}`; draw(l);
      g.fillStyle = PAPER; g.fillRect(0, 0, W2, H2); g.drawImage(scene, -X, -Y);                       // what lies under the words
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W2, H2);     // without its colour
      g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W2, H2);        // the other way round
      g.globalCompositeOperation = 'overlay'; for (let i = 0; i < 4; i++) g.drawImage(strip, 0, 0);     // and close to pure black or white
      g.globalCompositeOperation = 'destination-in'; g.drawImage(letters, 0, 0);
      ctx.drawImage(strip, X / dpr, Y / dpr, W2 / dpr, H2 / dpr);
    };
    side(24, number); side(vw - 24, name);
  }

  /* ---------- project page: pictures drift behind frosted glass ---------- */
  const SLOTS = [[355, 170, 356, 200], [203, 460, 316, 178], [987, 163, 331, 186], [746, 412, 368, 207],
    [1560, 178, 350, 197], [1310, 452, 340, 191], [2110, 160, 340, 191], [1880, 418, 330, 186]];
  const WORLD = 2450; let wide = 0, wideTo = 0, fx = 0, fcx = 0, fv = 0;
  function panelRect() {
    const slide = 1 - smooth(1 - wide);
const w = Math.max(vw * 0.4, 400), y = vh * 0.189 - Math.max(0, clamp(vw * 0.049, 24, 76) - 34);   // same as .panel in styles.css
    return small ? [0, vh * 0.42 + (vh * 0.58 + 30) * slide, vw, vh * 0.58] : [-(w + 30) * slide, y, w, vh - y];   // 30 = room for the shadow
  }
  function drawField() {
    wide += (wideTo - wide) * (calm ? 1 : 0.08);
    if (!dragging) { fx += fv; fv *= FRICTION; if (!calm) fx -= 0.35; }
    fcx += (fx - fcx) * (calm ? 1 : 0.1);
    const media = page.field.media, k = small ? (vh * 0.44) / 540 : (vw / 1200 + vh / 675) / 2, world = WORLD * k;
    const y0 = small ? vh * 0.09 - 163 * k * 0.6 : vh / 2 - 337.5 * k, list = [];
    SLOTS.forEach(([x, y, w, h], i) => {
      const depth = 0.5 + rand(i + 3) * 0.5, src = media[i % media.length];
      let ww = w * k, hh = h * k; const m = src[0] === '#' ? null : picture(src);
      if (m && widthOf(m) && widthOf(m) / heightOf(m) < 1.3) { const r = widthOf(m) / heightOf(m); ww = hh * 1.12 * r; hh *= 1.12; }
      const X = mod(x * k + fcx + ww + 160, world) - ww - 160 - mx * depth * 16, Y = y0 + y * k - my * depth * 10;
      list.push({ src, X, Y, ww, hh, w, h });
    });
    for (const t of list) if (t.X < vw && t.X + t.ww > 0) cover(ctx, t.src, t.X, t.Y, t.ww, t.hh);
    const [x, y, w, h] = panelRect(); if (x + w < -29 || y > vh + 29) return;
    ctx.drawImage(panelShadow(w, h), x - 60, y - 60, w + 120, h + 120);
    ctx.save(); panelPath(ctx, x, y, w, h); ctx.clip(); ctx.fillStyle = PAPER; ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'multiply';
    const soft = GLASS_BLUR * k, pad = soft * 3, lift2 = small ? vh * 0.36 : 0;               // on phones the glow is pulled down into the panel
    for (const t of list) if (t.X - pad < x + w && t.X + t.ww + pad > x) ctx.drawImage(blurred(t.src, t.ww, t.hh, soft, pad, 0.15), t.X - pad, t.Y - pad + lift2, t.ww + pad * 2, t.hh + pad * 2);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = small ? 'rgba(248,248,248,.4)' : GLASS_TINT; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  // square on the left and at the bottom, where the glass runs off the screen
  function panelPath(c, x, y, w, h) {
    const r = small ? 0 : 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath();
  }
  let shade = null, shadeKey = '';
  function panelShadow(w, h) {
    const key = [w, h, dpr].join(); if (key === shadeKey) return shade;
    shadeKey = key; shade = document.createElement('canvas'); shade.width = Math.ceil((w + 120) * dpr); shade.height = Math.ceil((h + 120) * dpr);
    const c = shade.getContext('2d'); c.scale(dpr, dpr); c.shadowColor = 'rgba(0,0,0,.085)'; c.shadowBlur = 26 * dpr; c.fillStyle = PAPER;
    c.beginPath(); c.rect(-200, 60, w + 260, h + 200); c.fill();        // carries on past the left and bottom of the screen
    return shade;
  }

  /* ---------- mirror of the HTML ---------- */
  const hovers = new WeakMap();
  function measure() {
    words = []; shots = []; rules = []; fills = []; dots = []; live = [];
    const root = page?.root; if (!root) return; bars.forEach(paintBar);
    const sy = scrolled(), range = document.createRange(), pins = new Map();
    // things inside [data-live] move on their own (sticky), so they are placed relative to it
    const pin = (el, r) => {
      const host = el.closest('[data-live]'); if (!host) return { x: r.left, y: r.top + sy, w: r.width, h: r.height };
      if (!pins.has(host)) { const p = { el: host, y: 0 }; pins.set(host, p); live.push(p); }
      return { x: r.left, y: r.top - host.getBoundingClientRect().top, w: r.width, h: r.height, pin: pins.get(host) };
    };
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = walk.nextNode())) {
      const el = n.parentElement; if (!n.textContent.trim() || el.closest('.sr,.nav,footer,[data-own]')) continue;
      const cs = getComputedStyle(el), font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, color = cs.getPropertyValue('--c').trim() || INK;
      const link = el.closest('a,button'), reveal = !!el.closest('[data-reveal]');
      for (const m of n.textContent.matchAll(/[^\s-]*-|[^\s-]+/g)) {
        range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        words.push({ text: m[0], font, color, spacing: cs.letterSpacing, link, reveal, line: !!el.closest('[data-line]'), ...pin(el, range.getBoundingClientRect()) });
      }
    }
    root.querySelectorAll('.shot').forEach((el) => { const m = el.querySelector('img,video'); shots.push({ el, src: el.dataset.src || m?.src, link: el.closest('a'), t: hovers.get(el) || 0, ...pin(el, el.getBoundingClientRect()) }); });
    root.querySelectorAll('[data-rule]:not(footer *)').forEach((el) => rules.push({ color: getComputedStyle(el).getPropertyValue('--rule').trim() || INK, ...pin(el, el.getBoundingClientRect()) }));
    root.querySelectorAll('[data-fill]').forEach((el) => fills.push({ color: el.dataset.fill, ...pin(el, el.getBoundingClientRect()) }));
    root.querySelectorAll('[data-dots]').forEach((el) => dots.push({ on: el.dataset.dots.split(',').map(Number), ...pin(el, el.getBoundingClientRect()) }));
  }
  function drawPage(dt) {
    const sy = snap(scrolled()); let over = false;
    for (const p of live) p.y = snap(p.el.getBoundingClientRect().top);
    const top = (i) => (i.pin ? i.pin.y + snap(i.y) : snap(i.y) - sy), seen = (y, h) => y < vh + 60 && y + h > -60;
    for (const f of fills) { const y = top(f); if (seen(y, f.h)) { ctx.fillStyle = f.color; ctx.fillRect(f.x, y, f.w, f.h); } }
    for (const s of shots) {
      const y = top(s), hit = s.link && !overUI && px >= s.x && px <= s.x + s.w && py >= y && py <= y + s.h; if (hit) over = 'View project';
      s.t = clamp(s.t + (hit || s.link?.matches(':focus-visible') ? dt / FROST_IN : -dt / FROST_OUT), 0, 1); hovers.set(s.el, s.t);
      if (!seen(y, s.h) || !s.src) continue;
      cover(ctx, s.src, s.x, y, s.w, s.h); if (!s.t) continue;
      const e = smooth(s.t); ctx.save(); ctx.beginPath(); ctx.rect(s.x, y, s.w, s.h); ctx.clip();
      ctx.globalAlpha = smooth(e * 2); ctx.drawImage(blurred(s.src, s.w, s.h, 6, 0, 0.33), s.x, y, s.w, s.h);
      ctx.globalAlpha = smooth(e * 2 - 1); ctx.drawImage(blurred(s.src, s.w, s.h, 21, 0, 0.33), s.x, y, s.w, s.h);
      ctx.globalAlpha = e; const g = ctx.createLinearGradient(s.x, y, s.x + s.w, y + s.h);
      g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,.22)');
      ctx.fillStyle = g; ctx.fillRect(s.x, y, s.w, s.h); ctx.fillStyle = grain; ctx.fillRect(s.x, y, s.w, s.h);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.strokeRect(s.x + 0.5, y + 0.5, s.w - 1, s.h - 1); ctx.restore();
    }
    for (const r of rules) { const y = top(r); if (seen(y, 1)) { ctx.fillStyle = r.color; ctx.fillRect(r.x, Math.round(y * dpr) / dpr, r.w, 1); } }
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    for (const w of words) {
      const y = top(w); if (!seen(y, w.h)) continue;
      ctx.font = w.font; if ('letterSpacing' in ctx) ctx.letterSpacing = w.spacing === 'normal' ? '0px' : w.spacing;
      const t = ctx.measureText(w.text), base = y + (w.h - t.fontBoundingBoxAscent - t.fontBoundingBoxDescent) / 2 + t.fontBoundingBoxAscent;
      // words arrive one after another as they are scrolled into view
      ctx.globalAlpha = w.reveal && !calm ? 0.1 + 0.9 * smooth((vh * 0.94 - y - (w.x / vw) * vh * 0.05) / (vh * 0.2)) : 1;
      ctx.fillStyle = w.color; ctx.fillText(w.text, w.x, snap(base), w.w + 2);
      if (w.line !== !!w.link?.matches(':hover') && w.link) ctx.fillRect(w.x, base + parseFloat(w.font.split(' ')[1]) * 0.18, w.w, 1);
    }
    ctx.globalAlpha = 1; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    for (const d of dots) { const y = top(d); if (!seen(y, d.h)) continue; const u = d.w / 2;
      for (let i = 1; i <= 6; i++) { ctx.fillStyle = d.on.includes(i) ? '#fff' : 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.arc(d.x + (i > 3 ? 1.5 : 0.5) * u, y + (((i - 1) % 3) + 0.5) * u, u * 0.34, 0, 7); ctx.fill(); } }
    return over;
  }
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), im = g.createImageData(160, 160);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; im.data.set([v, v, v, Math.random() * 22], i); }
    g.putImageData(im, 0, 0); return ctx.createPattern(c, 'repeat'); })();

  /* ---------- the "View project" label trails the cursor ---------- */
  let pillX = 0, pillY = 0, pillA = 0;
  function drawPill(label, dt) {
    if (label && px >= 0) { if (pillA < 0.01) { pillX = px; pillY = py; } }
    if (px >= 0) { const k = calm ? 1 : 1 - Math.pow(0.82, dt / 16.7); pillX += (px - pillX) * k; pillY += (py - pillY) * k; }
    pillA += ((label ? 1 : 0) - pillA) * (calm ? 1 : 1 - Math.pow(0.86, dt / 16.7));
    pill.style.opacity = pillA.toFixed(3); pill.style.visibility = pillA > 0.01 ? 'visible' : 'hidden';
    pill.style.transform = `translate3d(${pillX}px,${pillY}px,0) translate(-50%,-50%) scale(${0.8 + 0.2 * pillA})`;
  }

  const snap = (v) => Math.round(v * dpr) / dpr;   // whole device pixels, so everything moves as one piece

  /* ---------- every frame ---------- */
  let slow = 0;
  function frame(now) {
    if (!alive) return; requestAnimationFrame(frame); if (!page || !vw || !vh) return;   // hidden tabs can have no size at all
    const raw = now - lastDraw, dt = Math.min(50, raw); lastDraw = now;
    slow = raw < 200 && raw > 27 ? slow + 1 : Math.max(0, slow - 2);          // weak graphics: draw fewer pixels
    if (slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); slow = 0; build(); bars.forEach(paintBar); }
    labels.on = false;
    const sy = snap(scrolled()), hold = !dragging && page.gallery && (sy > 1 || now - lastScroll < 160);
    if (hold) { pan.vx = pan.vy = 0; pan.x = pan.cx; pan.y = pan.cy; }
    else if (!dragging && page.gallery) { pan.x += pan.vx; pan.y += pan.vy; pan.vx *= FRICTION; pan.vy *= FRICTION; if (!calm) { pan.x -= DRIFT * (dt / 16.7); pan.y -= DRIFT * 0.5 * (dt / 16.7); } }
    if (!hold) { mx += (tx - mx) * 0.028; my += (ty - my) * 0.028; }
    pan.cx += (pan.x - pan.cx) * (calm ? 1 : 0.085); pan.cy += (pan.y - pan.cy) * (calm ? 1 : 0.085);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, vw, vh);
    let label = false;
    if (page.field) drawField();
    else {
      const p = page.gallery ? clamp(sy / vh, 0, 1) : 1;
      if (p < 1) {   // the photos stay as they are and move up slowly; the page slides over them
        const edge = vh - sy;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, vw, edge); ctx.clip();
        const m = HERO_SHADE * smooth(p), y0 = vh * (0.17 - 2.1 * (p - 0.4)), g = ctx.createLinearGradient(0, y0, 0, y0 + vh * 0.45);
        for (const k of [0, 0.25, 0.5, 0.75, 1]) g.addColorStop(k, `rgba(0,0,0,${(m * smooth(k)).toFixed(4)})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, vw, edge);
        ctx.translate(0, -snap(sy * HERO_SPEED)); drawGallery(now); ctx.restore();
      }
      const top = page.gallery ? vh - sy : 0; ctx.fillStyle = PAPER; if (top < vh) ctx.fillRect(0, Math.max(0, top), vw, vh);
      if (page.works) label = drawWorks(now, dt) || label;
      label = drawPage(dt) || label;
    }
    if (veil !== veilTo) { const s = dt / (veilTo ? 300 : 650); veil = veilTo > veil ? Math.min(1, veil + s) : Math.max(0, veil - s); if (veil === veilTo && veilDone) { const f = veilDone; veilDone = null; f(); } }
    if (veil) { ctx.globalAlpha = smooth(veil); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, vw, vh); ctx.globalAlpha = 1; }
    drawPill(label, dt); present(now);
  }

  /* ---------- input ---------- */
  const free = (t) => t instanceof Element && !t.closest('a,button,[data-ui]');   // empty page, not a control
  let tap = null;
  on(window, 'pointerdown', (e) => {
    tap = free(e.target) ? { x: e.clientX, y: e.clientY } : null;
    if (!tap || e.button) return;
    if (page?.field || (page?.gallery && e.clientY < vh - scrolled())) { dragging = true; lx = e.clientX; ly = e.clientY; pan.vx = pan.vy = fv = 0; document.documentElement.classList.add('dragging'); }
  });
  on(window, 'pointermove', (e) => {
    const h = e.target instanceof Element ? e.target.closest('.nav a, footer a') : null;
    if (h !== hovered) { hovered = h; bars.forEach(paintBar); }
    overUI = e.target instanceof Element && !!e.target.closest('[data-ui]');
    if (e.pointerType !== 'touch') { px = e.clientX; py = e.clientY; if (!calm && vw && vh) { tx = (px / vw) * 2 - 1; ty = (py / vh) * 2 - 1; } }
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    if (page.field) { fx += dx * 1.2; fv = calm ? 0 : dx * 0.7; } else { pan.x += dx; if (e.pointerType !== 'touch') pan.y += dy; pan.vx = calm ? 0 : dx * 0.6; pan.vy = calm || e.pointerType === 'touch' ? 0 : dy * 0.6; }
  });
  const end = (e) => {
    if (tap && e.type === 'pointerup' && page?.drop && e.clientY < vh - scrolled() && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 7) ripple(e.clientX, e.clientY);
    tap = null; dragging = false; document.documentElement.classList.remove('dragging');
  };
  on(window, 'pointerup', end); on(window, 'pointercancel', end);
  on(document.documentElement, 'pointerleave', () => { px = py = -1; });
  for (const e of ['wheel', 'keydown', 'pointerdown', 'touchstart', 'touchmove']) on(window, e, () => { lastInput = performance.now(); release(); }, { passive: true });
  on(window, 'touchstart', () => { touching = true; near = !pinned && Math.abs(gap) < 0.15 ? Math.sign(gap) : 0; }, { passive: true });
  for (const e of ['touchend', 'touchcancel']) on(window, e, () => { touching = false; lastInput = performance.now(); }, { passive: true });
  on(inner ? site : window, 'scroll', () => { const y = scrolled(), own = Math.abs(y - mine) < 1.5; mine = -1; if (!own) { if (Math.abs(y - prevY) > 0.5) dir = Math.sign(y - prevY); lastScroll = performance.now(); release(); } prevY = y; }, { passive: true });
  on(window, 'wheel', (e) => {
    if (e.ctrlKey || !page || document.documentElement.classList.contains('contact')) return;
    if (page.field) { if (e.target.closest?.('.panel-text') && small) return; e.preventDefault(); fx -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.9; }
    else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (page.gallery && scrolled() < 2) { e.preventDefault(); pan.x -= e.deltaX * 0.6; } }
  }, { passive: false });
  on(window, 'keydown', (e) => {
    const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!k || !page) return;
    if (page.field) { if (calm) fx += k * 160; else fv = k * 14; } else if (page.gallery && scrolled() < vh) { if (calm) pan.x += k * 120; else pan.vx = k * 9; }
  });
  let timer; const again = () => { clearTimeout(timer); timer = setTimeout(() => { build(); measure(); }, 120); };
  on(window, 'resize', () => { if (innerWidth !== vw || (inner ? site.clientHeight : innerHeight) !== vh) again(); }); on(document.fonts, 'loadingdone', again);
  requestAnimationFrame(frame);

  return {
    ripple, measure,
    setPage(next) {                                // called by every page once its HTML is in place
      page = next; shown = goal = grab = null; bias = pace = part = near = 0; gap = 1; pinned = false; if (next.works) swipe(next.works.root); wide = wideTo = 0; fx = fcx = fv = 0; pan.vx = pan.vy = 0; born = performance.now();
      const all = [...(next.gallery?.media || []), ...(next.field?.media || []), ...(next.works?.items.flatMap((i) => i.tiles.map((t) => t[0])) || [])].filter((s) => s[0] !== '#');
      build(); measure();
      Promise.all(all.map((s) => picture(s).decode?.().catch(() => {}))).then(() => { if (page !== next) return; if (small && touch) new Set(all).forEach(lighten); build(); measure();
        // black and white copies and their soft versions, one per turn, ready before they are needed
        const jobs = (next.works?.items || []).flatMap((p) => ((small && p.phone) || p.tiles).map(([src, , , w, h]) => () => blurred(gray(src), w, h, 7, 26, 0.3)));
        const work = () => { if (!alive || page !== next || !jobs.length) return; jobs.shift()(); setTimeout(work, 24); }; work(); });
    },
    intro() { born = performance.now(); },
    widen(v) { wideTo = v ? 1 : 0; },
    cover(done) { if (calm) { done(); return; } veilTo = 1; veilDone = done; if (veil === 1) { veilDone = null; done(); } },
    uncover() { veilTo = 0; if (calm) veil = 0; },
    destroy() { alive = false; off.forEach((f) => f()); },
  };
}
