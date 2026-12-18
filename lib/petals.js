// "Flower shower": a short fall of petals over the wedding photos when a package is chosen.
// Each petal is filled with a piece of the resort's own aisle photo (the petals strewn on the
// aisle), so the colours are real. Canvas 2D, runs ~1.4s, then the canvas clears and stops.

let pattern = null;
let loading = null;
const load = (src) => {
  if (pattern || loading) return loading;
  loading = new Promise((res) => {
    const img = new Image();
    img.src = src;
    img.decode().then(() => {
      const c = document.createElement('canvas');
      const sw = img.naturalWidth * 0.3; const sh = img.naturalHeight * 0.2;
      c.width = 160; c.height = 110;
      c.getContext('2d').drawImage(img, img.naturalWidth * 0.36, img.naturalHeight * 0.78, sw, sh, 0, 0, 160, 110);
      pattern = c; res();
    }).catch(() => res());
  });
  return loading;
};

export const preparePetals = (src) => load(src);

export async function shower(canvas, src) {
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await load(src);
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 1.25);
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const fill = pattern ? ctx.createPattern(pattern, 'repeat') : '#f3d6d6';
  const petals = Array.from({ length: 10 }, (_, i) => ({
    x: (i / 10) * r.width + Math.random() * 40, y: -30 - Math.random() * r.height * 0.4,
    s: 9 + Math.random() * 9, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 6,
    vy: r.height * (0.55 + Math.random() * 0.35), sway: 14 + Math.random() * 22, ph: Math.random() * 6.28,
  }));
  const t0 = performance.now(); const DUR = 1400;
  const frame = (now) => {
    const t = (now - t0) / 1000; const p = (now - t0) / DUR;
    ctx.clearRect(0, 0, r.width, r.height);
    if (p >= 1) return;
    ctx.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1;
    petals.forEach((q) => {
      const x = q.x + Math.sin(q.ph + t * 3) * q.sway; const y = q.y + q.vy * t * 1.15;
      ctx.save(); ctx.translate(x, y); ctx.rotate(q.rot + q.vr * t);
      ctx.beginPath(); ctx.moveTo(0, -q.s);
      ctx.bezierCurveTo(q.s * 0.9, -q.s * 0.5, q.s * 0.7, q.s * 0.7, 0, q.s);
      ctx.bezierCurveTo(-q.s * 0.7, q.s * 0.7, -q.s * 0.9, -q.s * 0.5, 0, -q.s);
      ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(120,80,70,.25)'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.restore();
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
