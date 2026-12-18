'use client';
import { useEffect, useRef, useState } from 'react';
import { weddings, weddingNote, venuesMeet, meetImgs } from '../lib/content';
import { onTouch } from '../lib/touch';
import { sWipe, sFade } from '../lib/sedge';
import { shower, preparePetals } from '../lib/petals';

export default function Celebrate({ pick }) {
  const [mode, setMode] = useState('wed');
  const [w, setW] = useState(0);
  const frames = useRef([]);
  const petals = useRef(null);
  const dlg = useRef(null);
  const imgs = mode === 'wed' ? weddings[w].imgs : meetImgs;

  const wipeAll = (dir = 1) => requestAnimationFrame(() => frames.current.forEach((el, n) => el && (n === 0 ? sWipe(el, { dir }) : sFade(el, { delay: 0.12 + n * 0.08 }))));
  const pickW = (k) => setW((cur) => {
    if (k === cur) return cur;
    wipeAll(k > cur ? 1 : -1);
    setTimeout(() => shower(petals.current, '/img/wed-aisle.webp'), 420);
    return k;
  });
  const pickMode = (m) => setMode((cur) => { if (m !== cur) wipeAll(m === 'meet' ? 1 : -1); return m; });
  const pk = weddings[w];
  const root = useRef(null);

  // decode every package and meeting photo (and the petal pattern) before the visitor reaches the section
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const all = [...weddings.flatMap((x) => x.imgs), ...meetImgs].map(([s]) => s);
      const go = () => { preparePetals('/img/wed-aisle.webp'); all.forEach((s) => { const i = new Image(); i.src = s; i.decode().catch(() => {}); }); };
      'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    }, { rootMargin: '900px 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="sec celebrate" id="celebrate" aria-labelledby="cel-h">
      <div className="in">
        <div className="cb-photos">
          {imgs.map(([s, a], n) => (
            <figure key={n} className={`ph ph${n}`} data-rp>
              <img ref={(el) => { frames.current[n] = el; }} src={s} alt={a} loading="lazy" decoding="async" />
            </figure>
          ))}
          <canvas ref={petals} className="petals" aria-hidden="true" />
        </div>
        <div className="cb-text">
          <div className="switch" role="tablist" aria-label="Celebrations">
            <button role="tab" aria-selected={mode === 'wed'} className={mode === 'wed' ? 'on' : ''} onClick={() => pickMode('wed')} {...onTouch(() => pickMode('wed'))}>Weddings</button>
            <button role="tab" aria-selected={mode === 'meet'} className={mode === 'meet' ? 'on' : ''} onClick={() => pickMode('meet')} {...onTouch(() => pickMode('meet'))}>Meetings &amp; events</button>
          </div>
          <div className="swap cb-swap">
            <div className={mode === 'wed' ? 'on' : ''} aria-hidden={mode !== 'wed'}>
              <h2 id="cel-h" data-rv>Celebrate above the Wos River</h2>
              <p>Exceptional easterly views over the Wos River, rice paddies and Mount Agung, with a wedding team that takes care of every detail.</p>
              <ul className="pkgs" role="listbox" aria-label="Wedding packages">
                {weddings.map((x, k) => (
                  <li key={x.id}>
                    <button role="option" aria-selected={k === w} className={k === w ? 'on' : ''} onClick={() => pickW(k)} {...onTouch(() => pickW(k))} tabIndex={mode === 'wed' ? 0 : -1}>
                      <span>{x.name}</span><b>{x.price}</b>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="incl">{pk.items.slice(0, 3).join(' · ')}</p>
              <div className="btns">
                <a className="btn" href="#offers" tabIndex={mode === 'wed' ? 0 : -1} onClick={() => pick(`Wedding: ${pk.name}`)}>Plan our wedding</a>
                <button className="btn ghost" tabIndex={mode === 'wed' ? 0 : -1} onClick={() => { window.__lenis?.stop(); dlg.current.showModal(); }}>All inclusions</button>
              </div>
            </div>
            <div className={mode === 'meet' ? 'on' : ''} aria-hidden={mode !== 'meet'}>
              <h2>Banquets, meetings and exhibitions</h2>
              <p>Experienced event planners stage banquets, exhibitions and meetings in Ubud, from boardroom sessions to galas across two ballrooms.</p>
              <ul className="pkgs static">
                {venuesMeet.map((x) => <li key={x.name}><span>{x.name}</span><b>{x.fact}</b></li>)}
              </ul>
              <div className="btns">
                <a className="btn" href="#offers" tabIndex={mode === 'meet' ? 0 : -1} onClick={() => pick('Meetings and events: request a quotation')}>Request a quotation</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <dialog ref={dlg} className="dlg" onClose={() => window.__lenis?.start()} aria-labelledby="wed-dlg-h" onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <h3 id="wed-dlg-h">{pk.name}</h3>
        <p className="facts">From {pk.price}</p>
        <ul>{pk.items.map((i) => <li key={i}>{i}</li>)}</ul>
        <p className="note">{weddingNote}</p>
        <div className="btns">
          <a className="btn" href="#offers" onClick={() => { pick(`Wedding: ${pk.name}`); dlg.current.close(); }}>Plan our wedding</a>
          <button className="btn ghost" onClick={() => dlg.current.close()}>Close</button>
        </div>
      </dialog>
    </section>
  );
}
