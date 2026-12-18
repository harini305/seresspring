import gsap from 'gsap';

// A short echo of the hero meander for photo swaps: the new photo arrives behind an S-shaped edge
// that travels across the frame in one direction. clip-path only (cheap), removed when done.
export function sWipe(el, { dir = 1, dur = 0.75 } = {}) {
  if (!el) return null;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'sine.out' });
  }
  const o = { p: 0 };
  const draw = () => {
    const pts = [];
    const x0 = dir > 0 ? 0 : 100;
    for (let k = 0; k <= 16; k++) {
      const y = (k / 16) * 100;
      const x = -14 + o.p * 128 + 7 * Math.sin((k / 16) * Math.PI * 2);
      pts.push(`${dir > 0 ? x : 100 - x}% ${y}%`);
    }
    el.style.clipPath = `polygon(${x0}% 0%, ${pts.join(', ')}, ${x0}% 100%)`;
  };
  draw();
  return gsap.to(o, { p: 1, duration: dur, ease: 'power2.inOut', onUpdate: draw, onComplete: () => { el.style.clipPath = ''; } });
}

// The quieter partner of sWipe for secondary photos: a composited fade-and-settle (opacity + transform only).
export function sFade(el, { delay = 0 } = {}) {
  if (!el) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return gsap.fromTo(el, { opacity: 0, scale: still ? 1 : 1.02 }, { opacity: 1, scale: 1, duration: still ? 0.4 : 0.6, delay, ease: 'power2.out', clearProps: 'opacity,transform' });
}
