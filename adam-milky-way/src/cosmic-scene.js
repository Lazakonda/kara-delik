/* Original, dependency-free WebGL scene; no photo assets, trackers, or network calls. */
const vertex = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0., 1.); }
`;

const fragment = `
precision highp float;
uniform vec2 u_size;
uniform vec2 u_offset;
uniform float u_time;
uniform float u_narrow;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
     mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p) {
  mat2 spin = mat2(.8,.6,-.6,.8);
  float f = .52*noise(p);
  p = spin*p*2.05+11.;
  f += .27*noise(p);
  p = spin*p*2.02+13.;
  f += .13*noise(p);
  p = spin*p*2.03+7.;
  return f+.08*noise(p);
}
vec3 stars(vec2 p, float grain, float threshold, float reach) {
  vec2 uv = p*grain, id = floor(uv), f = fract(uv);
  float h = hash(id+grain);
  vec2 at = .16+.68*vec2(hash(id+5.1), hash(id+7.3));
  float d = length(f-at);
  float flicker = .85 + .15*sin(u_time*(.12+h*.2)+h*145.);
  float glow = exp(-d*d/reach)*smoothstep(threshold,1.,h)*flicker;
  vec3 tint = mix(vec3(.43,.56,.88),vec3(1.,.82,.6),hash(id+17.5));
  return tint*glow;
}
vec3 sky(vec2 p) {
  vec2 a = mat2(.87,-.49,.49,.87)*p;
  float mid = .045*sin(5.*a.x) + .038*cos(9.*a.x);
  float taper = exp(-abs(a.x-.12)*.7);
  float grit = cloud(a*vec2(7.,14.) + vec2(21.,2.));
  float ridge = exp(-abs(a.y-mid + (grit-.48)*.13)*13.5)*taper;
  float gas = cloud(a*vec2(11.,23.) + vec2(3.,29.));
  float soot = smoothstep(.34,.72, cloud(a*vec2(23.,40.) + vec2(9.,2.)));
  float dust = pow(ridge,1.4)*pow(max(.02, gas),1.7)*(1.-.66*soot);
  vec3 mixed = mix(vec3(.20,.34,.61), vec3(.72,.32,.28), smoothstep(.27,.72,grit));
  vec3 c = vec3(.008,.012,.023)+mixed*dust*.85;
  c += pow(ridge,5.)*max(0.,gas-.42)*vec3(.66,.46,.30);
  c += stars(p+vec2(.001*u_time,0.),128.,.87,.010) * (.25+.49*ridge);
  c += stars(p-vec2(.00034*u_time,.00011*u_time),68.,.93,.008)*.82;
  c += stars(p*1.03,238.,.78,.023)*ridge*.16;
  return c;
}
vec3 planet(vec2 p, vec2 at, float radius, vec3 hue, float seed) {
  vec2 v = (p-at)/radius;
  float rr = dot(v,v);
  float limb = (1.-smoothstep(.91,1.035,rr));
  if (rr > 1.1) return vec3(0.);
  float z = sqrt(max(0.,1.-rr));
  vec3 n = vec3(v,z);
  float illumination = pow(max(0.,dot(n,normalize(vec3(-.72,.46,.35)))),1.5);
  float bands = cloud(vec2(v.x*2.6+seed+u_time*.01, v.y*8.4+z));
  float wrinkles = .72+.28*sin(30.*v.y+bands*5.+seed);
  return limb*(hue*(.045+illumination*(.52+bands*.4))*wrinkles
    + pow(1.-z,4.)*illumination*vec3(.10,.18,.30));
}
void main() {
  vec2 p = (gl_FragCoord.xy-.5*u_size)/u_size.y;
  float aspect = u_size.x/u_size.y;
  vec2 center = vec2(mix(aspect*.19,aspect*.13,u_narrow), mix(-.009,-.065,u_narrow));
  center += u_offset*.027;
  vec2 q = p-center;
  float d = length(q);
  float rs = .082+u_narrow*.014;
  float gravity = (.0053+u_narrow*.0012)/(dot(q,q)+.012);
  vec2 bent = p + gravity*q + u_offset*.045;
  vec3 c = sky(bent);
  c += planet(p, vec2(-aspect*.28+.027*sin(u_time*.018),.238+.012*cos(u_time*.021))+u_offset*.038,
    .051+u_narrow*.004, vec3(.22,.29,.38), 13.);
  c += planet(p, vec2(aspect*.36+.027*sin(u_time*.012),-.29+.015*cos(u_time*.014))+u_offset*.012,
    .020+u_narrow*.008, vec3(.32,.20,.16), 27.);
  float halo = exp(-max(0.,d-rs)*20.)*smoothstep(rs*.88,rs*1.4,d);
  c += halo*vec3(.078,.039,.028);
  float photon = exp(-pow((d-rs*1.014)/.0030,2.));
  float angle = atan(q.y,q.x);
  float oblique = .22 + .78*smoothstep(-.9,.85,q.x/max(rs,d));
  c = mix(vec3(.0011,.0018,.0030),c,smoothstep(rs*.98,rs*1.045,d));
  c += photon * (.15+.32*oblique) * vec3(1.,.55,.24);
  vec2 disk = mat2(.99,-.09,.09,.99)*q;
  float incline = .255 + u_narrow*.012;
  vec2 diskPlane = vec2(disk.x,disk.y/incline);
  float r = length(diskPlane);
  float theta = atan(diskPlane.y,diskPlane.x);
  float drift = u_time*.065;
  float colorShift = .57 + .43*smoothstep(-rs*1.4,rs*1.6,disk.x);
  float turbulence = cloud(vec2(r*162.+4.*sin(theta*2.-drift),theta*5.+drift));
  float streak = .55+.45*sin(r*424.+theta*8.+turbulence*5.-drift*2.);
  float diskDensity = smoothstep(rs*.99,rs*1.21,r)
    * exp(-(r-rs)*9.3)*(1.-smoothstep(rs*2.85,rs*4.55,r));
  float facing = smoothstep(rs*1.02,rs*1.25,d);
  if (disk.y < 0.) facing = max(facing,smoothstep(.003,.018,-disk.y));
  float heat = diskDensity*(.44+.52*turbulence+.28*streak)*facing*colorShift;
  vec3 fire = mix(vec3(.89,.22,.084),vec3(1.,.83,.58),smoothstep(.18,.72,heat));
  c = c*(1.-.61*heat)+fire*heat*1.48;
  // Approximated tertiary image: upper arc depicts light from the obscured far side.
  float ax = disk.x/(rs*1.72);
  float cap = sqrt(max(0.,1.-ax*ax));
  float ly = rs*(1.05*cap + .16);
  float arcEdge = exp(-pow((disk.y-ly)/(rs*.072+rs*.035*abs(ax)),2.));
  float arcFine = exp(-pow((disk.y-ly*.927)/(rs*.019+.001),2.));
  float arcGlow = exp(-pow((disk.y-ly)/(rs*.27),2.));
  float taper = (1.-smoothstep(.66,1.11,abs(ax)));
  float hotShift = .37 + .63*smoothstep(-.64,.85,ax);
  float wisp = .71+.29*noise(vec2(ax*57.-drift, disk.y*310.+7.));
  c += taper*hotShift*wisp * (arcEdge*vec3(.88,.36,.12)*.79
    +arcFine*vec3(.78,.60,.41)*.45+arcGlow*vec3(.20,.079,.034));
  float lower = exp(-pow((disk.y+ly*.83)/(rs*.10),2.));
  c += lower*taper*hotShift*.19*vec3(.70,.24,.14);
  c += exp(-pow((disk.y + .019)/(rs*.65 + .012),2.))
    *exp(-d*11.)*smoothstep(rs*.96,rs*1.33,d)*vec3(.24,.091,.036);
  float vignette = clamp(1.06-.59*length(vec2(p.x/max(.55,aspect*.64),p.y*1.34)),.51,1.);
  c *= vignette;
  c = 1.-exp(-c*1.43);
  c = pow(max(c,vec3(0.)),vec3(.91));
  gl_FragColor=vec4(c,1.);
}
`;

function programFor(gl) {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.useProgram(prog);
  const pos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  return { prog, buf, uniforms: Object.fromEntries(['size','offset','time','narrow'].map(k =>
    [k, gl.getUniformLocation(prog, 'u_'+k)])) };
}

const mounted = new WeakMap();

/** Import cosmic-scene.css once. Optional anchor pauses animation outside its section. */
export function mountCosmicScene({ host = document.body, anchor = null } = {}) {
  if (!host) return null;
  const current = mounted.get(host);
  if (current) return current;
  const scene = document.createElement('div');
  scene.className = 'adam-cosmic-scene';
  scene.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  scene.append(canvas);
  host.prepend(scene);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 660px)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const doc = host.ownerDocument;
  let gl, program;
  let movie = null;
  let raf = 0, last = 0, lifetime = 0, active = false, visible = true, disposed = false;
  let manual = false, x = 0, y = 0, tx = 0, ty = 0;
  let lastWidth = 0, lastHeight = 0, observer;
  function valid() { return !disposed && active && program && !gl.isContextLost(); }
  function resize() {
    const { width, height } = scene.getBoundingClientRect();
    if (!width || !height) return false;
    const maxPixels = narrow.matches ? 290000 : 650000;
    const scale = Math.min(window.devicePixelRatio || 1, 1.15, Math.sqrt(maxPixels/(width*height)));
    const w = Math.max(1, Math.round(width*scale)), h = Math.max(1, Math.round(height*scale));
    if (w !== lastWidth || h !== lastHeight) {
      canvas.width = lastWidth = w;
      canvas.height = lastHeight = h;
      gl.viewport(0,0,w,h);
    }
    return true;
  }
  function paint() {
    if (!valid() || !resize()) return;
    const u = program.uniforms;
    gl.uniform2f(u.size, lastWidth,lastHeight);
    gl.uniform2f(u.offset, x, y);
    gl.uniform1f(u.time, lifetime);
    gl.uniform1f(u.narrow, Number(narrow.matches));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    doc.documentElement.classList.add('adam-cosmic-ready');
  }
  function canRun() {
    return valid() && !manual && visible && !doc.hidden && !motion.matches;
  }
  function tick(now) {
    raf = 0;
    if (!canRun()) return;
    if (!last) last = now;
    const delta = now-last;
    if (delta >= (narrow.matches ? 39 : 30)) {
      last = now;
      lifetime += Math.min(delta,80)/1000;
      x += (tx-x)*.079;
      y += (ty-y)*.079;
      paint();
    }
    raf = requestAnimationFrame(tick);
  }
  function resetPointer() { tx = ty = 0; }
  const backgroundMovie = () => {
    if (movie) return movie;
    movie = doc.createElement('video');
    movie.className = 'adam-cosmic-film';
    movie.setAttribute('aria-hidden', 'true');
    movie.muted = true;
    movie.defaultMuted = true;
    movie.playsInline = true;
    movie.loop = true;
    movie.preload = 'none';
    movie.hidden = true;
    movie.addEventListener('playing', () => {
      if (!disposed && !active && !manual && visible && !doc.hidden && !motion.matches) movie.hidden = false;
    });
    scene.append(movie);
    return movie;
  };
  function manageFallback() {
    const canPlay = !disposed && !active && !manual && visible && !doc.hidden && !motion.matches;
    scene.classList.toggle('cosmic-cell-fallback', !active);
    if (!canPlay) {
      if (movie) {
        movie.pause();
        // Preserve the settled frame during a manual pause, not on mode/visibility changes.
        if (active || motion.matches || disposed) movie.hidden = true;
      }
      return;
    }
    const video = backgroundMovie();
    const basename = narrow.matches ? 'cosmic-tall.webm' : 'cosmic-wide.webm';
    const src = new URL('./' + basename + '?v=53', import.meta.url).href;
    if (video.src !== src) {
      video.hidden = true;
      video.src = src;
    }
    video.play()?.catch(() => { video.hidden = true; });
  }
  function manage() {
    if (raf) cancelAnimationFrame(raf);
    raf = last = 0;
    if (motion.matches) x = y = tx = ty = 0;
    if (!doc.hidden && visible) paint();
    if (canRun()) raf = requestAnimationFrame(tick);
    manageFallback();
  }
  function cursor(event) {
    if (!pointer.matches || !canRun()) return;
    tx = (event.clientX / Math.max(1, window.innerWidth) - .5)*2;
    ty = (.5 - event.clientY / Math.max(1, window.innerHeight))*2;
  }
  function initialize() {
    try {
      gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power' });
      program = gl && programFor(gl);
      active = Boolean(program);
    } catch { active = false; }
    manage();
  }
  function lose(event) {
    event.preventDefault();
    active = false;
    lastWidth = lastHeight = 0;
    doc.documentElement.classList.remove('adam-cosmic-ready');
    manage();
  }
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      manage();
    }, { threshold: 0 });
    observer.observe(anchor || scene);
  }
  doc.addEventListener('visibilitychange', manage);
  window.addEventListener('resize', manage, { passive: true });
  window.addEventListener('pointermove', cursor, { passive: true });
  window.addEventListener('blur', resetPointer);
  motion.addEventListener?.('change', manage);
  canvas.addEventListener('webglcontextlost', lose);
  canvas.addEventListener('webglcontextrestored', initialize);
  initialize();
  const controls = {
    pause() { manual = true; manage(); },
    resume() { manual = false; manage(); },
    destroy() {
      if (disposed) return;
      disposed = true;
      manage();
      observer?.disconnect();
      doc.removeEventListener('visibilitychange', manage);
      window.removeEventListener('resize', manage);
      window.removeEventListener('pointermove', cursor);
      window.removeEventListener('blur', resetPointer);
      motion.removeEventListener?.('change', manage);
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('webglcontextrestored', initialize);
      if (program && gl && !gl.isContextLost()) {
        gl.deleteBuffer(program.buf);
        gl.deleteProgram(program.prog);
      }
      if (movie) { movie.pause(); movie.removeAttribute('src'); movie.load(); }
      scene.remove();
      doc.documentElement.classList.remove('adam-cosmic-ready');
      mounted.delete(host);
    },
  };
  mounted.set(host, controls);
  return controls;
}
