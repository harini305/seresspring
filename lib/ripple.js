// Pond Ripple for the natural springs photo (adapted from the skill's hero-water-ripple snippet).
// Rings appear only inside the pool's water (an ellipse in photo coordinates) and the canvas is
// visible only while rings are alive; otherwise the plain <img> shows and nothing runs.

const MAX = 8;
const LIFE = 2.6;

const VERT = `attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uTex; uniform vec2 uCover; uniform vec2 uPos; uniform float uAspect;
uniform vec4 uRip[${MAX}]; uniform int uCount; uniform vec4 uWater;
void main(){
  vec2 img0 = vUv * uCover + (1.0 - uCover) * uPos;
  vec2 e = (img0 - uWater.xy) / uWater.zw;
  float water = 1.0 - smoothstep(0.75, 1.0, length(e));
  vec2 off = vec2(0.0); float light = 0.0;
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uCount) break;
    vec4 r = uRip[i];
    vec2 d = vUv - r.xy; d.x *= uAspect;
    float dist = length(d); float t = r.z;
    float k = dist - t * 0.22;
    float env = exp(-(k * k) / (0.0016 + t * 0.004));
    float fade = r.w * exp(-t * 1.6) * smoothstep(0.0, 0.06, t);
    float w = sin(k * 90.0) * env * fade;
    vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0); dir.x /= uAspect;
    off += dir * w * 0.009; light += w;
  }
  off *= water; light *= water;
  vec3 c = texture2D(uTex, (vUv + off) * uCover + (1.0 - uCover) * uPos).rgb;
  c += light * 0.06;
  gl_FragColor = vec4(c, 1.0);
}`;

export function createRipple({ host, canvas, img, water, pos }) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT); const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  const U = {}; ['uCover', 'uPos', 'uAspect', 'uRip', 'uCount', 'uWater'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
  const data = new Float32Array(MAX * 4);
  let ready = false; let iw = 1; let ih = 1; let W = 1; let H = 1;
  let ripples = []; let raf = 0; let shown = false;

  (async () => {
    try {
      await img.decode();
      const k = Math.min(1, 1024 / (img.naturalWidth || 1024));
      const bmp = await createImageBitmap(img, { imageOrientation: 'flipY', resizeWidth: Math.round((img.naturalWidth || 1024) * k), resizeHeight: Math.round((img.naturalHeight || 683) * k), resizeQuality: 'medium' });
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp);
      iw = bmp.width; ih = bmp.height; bmp.close && bmp.close(); ready = true;
    } catch { /* stays a still photo */ }
  })();

  const size = () => {
    const r = canvas.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = r.width; H = r.height;
    const w = Math.max(1, Math.round(W * dpr)); const h = Math.max(1, Math.round(H * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  };
  const cover = () => { const A = W / H; const a = iw / ih; return a > A ? [A / a, 1] : [1, a / A]; };
  const hide = () => { cancelAnimationFrame(raf); raf = 0; ripples = []; shown = false; canvas.style.opacity = '0'; };
  const frame = (now) => {
    raf = 0; const t = now / 1000;
    ripples = ripples.filter((r) => t - r.born < LIFE);
    if (!ripples.length) { hide(); return; }
    gl.uniform2fv(U.uCover, cover()); gl.uniform2f(U.uPos, pos[0], 1 - pos[1]); gl.uniform1f(U.uAspect, W / H);
    gl.uniform4f(U.uWater, water[0], 1 - water[1], water[2], water[3]);
    data.fill(0); ripples.forEach((r, i) => data.set([r.x, r.y, t - r.born, r.s], i * 4));
    gl.uniform4fv(U.uRip, data); gl.uniform1i(U.uCount, ripples.length);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!shown) { shown = true; canvas.style.opacity = '1'; }
    raf = requestAnimationFrame(frame);
  };
  // is a frame point (0..1, y up) over the water?
  const onWater = (x, y) => {
    const [cx, cy] = cover();
    const u = x * cx + (1 - cx) * pos[0]; const v = y * cy + (1 - cy) * (1 - pos[1]);
    return Math.hypot((u - water[0]) / water[2], (v - (1 - water[1])) / water[3]) < 0.95;
  };
  const drop = (clientX, clientY, s) => {
    if (!ready) return;
    if (!raf) size();
    const r = canvas.getBoundingClientRect();
    const x = (clientX - r.left) / r.width; const y = 1 - (clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1 || !onWater(x, y)) return;
    if (ripples.length >= MAX) ripples.shift();
    ripples.push({ x, y, born: performance.now() / 1000, s });
    if (!raf) raf = requestAnimationFrame(frame);
  };
  let last = null;
  const onDown = (e) => drop(e.clientX, e.clientY, 1);
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const now = performance.now();
    if (!last) { last = { x: e.clientX, y: e.clientY, t: now }; return; }
    const dt = now - last.t; if (dt < 90) return;
    const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y); const speed = dist / dt;
    last = { x: e.clientX, y: e.clientY, t: now };
    if (dist < 18 || speed < 0.2) return;
    drop(e.clientX, e.clientY, Math.min(0.5, 0.18 + speed * 0.14));
  };
  const onLeave = () => { last = null; };
  host.addEventListener('pointerdown', onDown, { passive: true });
  host.addEventListener('pointermove', onMove, { passive: true });
  host.addEventListener('pointerleave', onLeave, { passive: true });
  return {
    hide,
    destroy() {
      hide();
      host.removeEventListener('pointerdown', onDown); host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave);
      gl.deleteTexture(tex); gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    },
  };
}
