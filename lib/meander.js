// "The Wos meander": the next hero photo flows in along a river channel shaped like the
// swash S of the SereS wordmark. Water runs along the channel (noise carried downstream),
// with a bright wet edge, then the banks overflow until the next photo fills the frame.
// One plain WebGL quad, drawn only while a change runs (no idle loop).

const VERT = `attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uA; uniform sampler2D uB;
uniform vec2 uCovA; uniform vec2 uCovB; uniform float uZoomA;
uniform float uP; uniform float uT; uniform float uAspect;
uniform float uAng; uniform float uMir; uniform float uDir; uniform vec2 uC;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
void main(){
  vec2 q = (vUv - uC) * vec2(uAspect, 1.0);
  float c = cos(uAng), s = sin(uAng);
  q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
  q.x *= uMir;
  float A = 0.16; float k = 3.14159 / 0.6;
  float L = 0.5 * length(vec2(uAspect, 1.0)) + 0.25;
  float along = clamp(q.y / L * 0.5 + 0.5, 0.0, 1.0);
  if (uDir < 0.0) along = 1.0 - along;
  float slope = A * k * cos(k * q.y);
  float d = abs(q.x - A * sin(k * q.y)) / sqrt(1.0 + slope * slope);
  float n = noise(vec2(along * 9.0 - uT * 2.4, d * 14.0)) * 0.6 + noise(vec2(along * 26.0 - uT * 4.0, d * 34.0)) * 0.4;
  float head = smoothstep(0.0, 0.5, uP) * 1.2;
  float w = mix(0.012, 1.35, smoothstep(0.16, 1.0, uP));
  float dd = d + (n - 0.5) * 0.05 * (1.0 - uP * 0.7);
  float front = smoothstep(head, head - 0.12, along + (n - 0.5) * 0.08);
  float inside = smoothstep(w, w - 0.03, dd) * front;
  float fade = 1.0 - smoothstep(0.82, 1.0, uP);
  float edge = smoothstep(0.045, 0.0, abs(dd - w)) * front * fade;
  float inner = inside * (1.0 - smoothstep(0.0, 0.18, w)) * fade;
  vec2 wob = (vec2(n, noise(vec2(along * 11.0 + 3.0, uT * 2.0))) - 0.5) * 0.018 * (edge + inner);
  vec2 ua = (vUv - 0.5) * uCovA / uZoomA + 0.5;
  vec2 ub = (vUv + wob - 0.5) * uCovB + 0.5;
  vec3 a = texture2D(uA, ua).rgb;
  vec3 b = texture2D(uB, ub).rgb;
  b = mix(b, b * vec3(0.84, 0.95, 0.97) + vec3(0.02, 0.05, 0.06), inner * 0.55);
  vec3 col = mix(a, b, clamp(inside, 0.0, 1.0));
  col = mix(col, col * vec3(0.8, 0.9, 0.92), edge * 0.35);
  col += edge * (0.12 + n * 0.16) * vec3(0.9, 0.98, 1.0);
  if (uP >= 1.0) col = texture2D(uB, (vUv - 0.5) * uCovB + 0.5).rgb;
  gl_FragColor = vec4(col, 1.0);
}`;

export function createMeander(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT); const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos'); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uA', 'uB', 'uCovA', 'uCovB', 'uZoomA', 'uP', 'uT', 'uAspect', 'uAng', 'uMir', 'uDir', 'uC'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
  const mkTex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; };
  let texA = mkTex(); let texB = mkTex();
  const dims = { A: [1, 1], B: [1, 1] };
  let srcA = '';
  gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);

  const size = () => {
    const r = canvas.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * dpr)); const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    return r.width / r.height;
  };
  const upload = async (tex, src, key) => {
    const img = new Image(); img.src = src; await img.decode();
    // decode only as many pixels as the canvas shows when the photo covers it (cheaper decode and upload)
    const iw = img.naturalWidth || 1; const ih = img.naturalHeight || 1;
    const cw = canvas.width || innerWidth; const ch = canvas.height || innerHeight;
    const k = Math.min(1, Math.max(cw / iw, ch / ih) * 1.04);
    const opts = { imageOrientation: 'flipY', resizeWidth: Math.round(iw * k), resizeHeight: Math.round(ih * k), resizeQuality: 'medium' };
    // from a Blob the browser decodes and resizes off the main thread; fall back to the <img>
    let bmp;
    try { bmp = await createImageBitmap(await (await fetch(src)).blob(), opts); } catch { bmp = await createImageBitmap(img, opts); }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp);
    dims[key] = [bmp.width, bmp.height]; bmp.close && bmp.close();
  };
  const cover = (iw, ih, A) => { const a = iw / ih; return a > A ? [A / a, 1] : [1, a / A]; };

  // warm up the shader once so the first change has no compile hitch
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  let raf = 0;
  let pending = '';
  return {
    async prepare(from, to) {
      size();
      if (srcA !== from) { await upload(texA, from, 'A'); srcA = from; }
      await upload(texB, to, 'B'); pending = to;
    },
    run({ zoom, ang, mir, dir, cx, cy, dur, onDone }) {
      const A = size();
      const t0 = performance.now();
      const frame = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in-out
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB);
        gl.uniform2fv(U.uCovA, cover(dims.A[0], dims.A[1], A)); gl.uniform2fv(U.uCovB, cover(dims.B[0], dims.B[1], A));
        gl.uniform1f(U.uZoomA, zoom); gl.uniform1f(U.uP, e); gl.uniform1f(U.uT, (now - t0) / 1000);
        gl.uniform1f(U.uAspect, A); gl.uniform1f(U.uAng, ang); gl.uniform1f(U.uMir, mir); gl.uniform1f(U.uDir, dir);
        gl.uniform2f(U.uC, cx, cy);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (p < 1) raf = requestAnimationFrame(frame);
        else { raf = 0; const t = texA; texA = texB; texB = t; dims.A = dims.B; srcA = pending; onDone && onDone(); }
      };
      raf = requestAnimationFrame(frame);
    },
    destroy() {
      cancelAnimationFrame(raf);
      gl.deleteTexture(texA); gl.deleteTexture(texB); gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    },
  };
}

// Points of the swash S in pixels, for the SVG fallback (no WebGL).
export function meanderPath(W, H, ang, mir, cx, cy) {
  const A = 0.16 * H; const k = Math.PI / (0.6 * H); const L = 0.5 * Math.hypot(W, H) + 0.25 * H;
  const c = Math.cos(ang); const s = Math.sin(ang); const pts = [];
  for (let y = -L; y <= L; y += L / 40) {
    const x = A * Math.sin(k * y) * mir;
    // inverse of the shader's rotation (frame y grows downward in SVG)
    const fx = c * x + s * y; const fy = -s * x + c * y;
    pts.push(`${(cx * W + fx).toFixed(1)},${((1 - cy) * H - fy).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}
