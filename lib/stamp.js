// Prints a stone-chop impression of the SereS seal onto a canvas. The longer the press,
// the fuller the ink: low pressure leaves the grainy gaps of a real chop. Canvas 2D, drawn
// once per stamp (no loop).

let seal = null;
export async function loadSeal(src = '/img/seal.png') {
  if (seal) return seal;
  const img = new Image(); img.src = src; await img.decode(); seal = img; return img;
}

function noiseField(w, h, cells, rnd) {
  const s = document.createElement('canvas'); s.width = cells; s.height = cells;
  const sc = s.getContext('2d', { willReadFrequently: true }); const d = sc.createImageData(cells, cells);
  for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  sc.putImageData(d, 0, 0);
  const b = document.createElement('canvas'); b.width = w; b.height = h;
  const bc = b.getContext('2d', { willReadFrequently: true }); bc.imageSmoothingEnabled = true; bc.drawImage(s, 0, 0, w, h);
  return bc.getImageData(0, 0, w, h).data;
}

const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export function printSeal(canvas, { pressure = 1, seed = 7 } = {}) {
  if (!seal || !canvas) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)); const H = Math.max(1, Math.round(r.height * dpr));
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rnd = rng(seed * 9301 + 49297);
  // seal, slightly turned like a hand-pressed chop
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const oc = off.getContext('2d', { willReadFrequently: true });
  const k = Math.min(W / seal.naturalWidth, H / seal.naturalHeight) * 0.92;
  oc.translate(W / 2, H / 2); oc.rotate((rnd() - 0.5) * 0.12);
  oc.drawImage(seal, (-seal.naturalWidth * k) / 2, (-seal.naturalHeight * k) / 2, seal.naturalWidth * k, seal.naturalHeight * k);
  const img = oc.getImageData(0, 0, W, H); const px = img.data;
  const blot = noiseField(W, H, 14, rnd); const fine = noiseField(W, H, 90, rnd);
  const keep = 0.2 + pressure * 0.95;
  for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    const n = (blot[i] / 255) * 0.55 + (fine[i] / 255) * 0.45;
    if (n > keep) { px[i + 3] = 0; continue; }
    const ink = 0.78 + (fine[i] / 255) * 0.22;
    px[i] = Math.round(196 + 34 * ink); px[i + 1] = Math.round(42 + 18 * ink); px[i + 2] = Math.round(30 + 12 * ink);
    px[i + 3] = Math.round(px[i + 3] * (0.72 + 0.28 * ink) * Math.min(1, (keep - n) * 9));
  }
  ctx.clearRect(0, 0, W, H);
  ctx.putImageData(img, 0, 0);
}
