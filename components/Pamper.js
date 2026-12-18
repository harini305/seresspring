'use client';
import { useEffect, useRef, useState } from 'react';
import { facilities, serenity } from '../lib/content';
import { onTouch } from '../lib/touch';
import { sWipe } from '../lib/sedge';
import { createRipple } from '../lib/ripple';

const WATER = [0.71, 0.84, 0.33, 0.17]; // pool ellipse in the springs photo: centre x, y (from top), radius x, y

export default function Pamper({ pick }) {
  const [t, setT] = useState(0);
  const main = useRef(null);
  const second = useRef(null);
  const host = useRef(null);
  const cv = useRef(null);
  const fx = useRef(null);
  const dlg = useRef(null);
  const f = facilities[t];

  const show = (k) => setT((cur) => {
    if (k === cur) return cur;
    fx.current && fx.current.hide();
    requestAnimationFrame(() => { sWipe(main.current, { dir: k > cur ? 1 : -1 }); setTimeout(() => sWipe(second.current, { dir: k > cur ? 1 : -1 }), 110); });
    return k;
  });

  // Pond Ripple only while the springs photo is showing and the section is near the screen.
  useEffect(() => {
    if (f.id !== 'springs') return undefined;
    let made = null;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !made && main.current) made = createRipple({ host: host.current, canvas: cv.current, img: main.current, water: WATER, pos: [0.62, 0.7] });
      if (!e.isIntersecting && made) made.hide();
      fx.current = made;
    }, { rootMargin: '200px' });
    io.observe(host.current);
    return () => { io.disconnect(); made && made.destroy(); fx.current = null; };
  }, [f.id]);

  return (
    <section className="sec pamper" id="pamper" aria-labelledby="pamper-h">
      <div className="in">
        <div className="pm-photos">
          <figure className="pm-main" ref={host} data-rp>
            <img ref={main} src={f.img} alt={f.alt} style={{ objectPosition: f.pos }} loading="lazy" decoding="async" />
            <canvas ref={cv} className="ripple" aria-hidden="true" />
          </figure>
          <figure className="pm-second" data-rp>
            <img ref={second} src={f.img2} alt={f.alt2} loading="lazy" decoding="async" />
          </figure>
        </div>
        <div className="pm-text">
          <h2 id="pamper-h" data-rv>Relax, unwind, indulge and re-energize</h2>
          <div className="tabs" role="tablist" aria-label="Wellness and leisure">
            {facilities.map((x, k) => (
              <button key={x.id} role="tab" id={`pm-tab-${x.id}`} aria-selected={k === t} aria-controls="pm-panel" className={k === t ? 'on' : ''} onClick={() => show(k)} {...onTouch(() => show(k))}>{x.name}</button>
            ))}
          </div>
          <div className="swap" id="pm-panel" role="tabpanel" aria-labelledby={`pm-tab-${f.id}`}>
            {facilities.map((x, k) => (
              <div key={x.id} className={k === t ? 'on' : ''} aria-hidden={k !== t}>
                <p>{x.text}</p>
                <p className="hours"><span>{x.id === 'spa' ? 'Booking' : 'Open'}</span> {x.hours}</p>
              </div>
            ))}
          </div>
          <div className="pkg">
            <p><b>{serenity.name}</b> · {serenity.term} from {serenity.price}</p>
            <div className="btns">
              <button className="btn ghost" onClick={() => { window.__lenis?.stop(); dlg.current.showModal(); }}>Inclusions</button>
              <a className="btn" href="#offers" onClick={() => pick(`Wellness: ${serenity.name}`)}>Enquire</a>
            </div>
          </div>
        </div>
      </div>
      <dialog ref={dlg} className="dlg" onClose={() => window.__lenis?.start()} aria-labelledby="ser-h" onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <h3 id="ser-h">{serenity.name}</h3>
        <p className="facts">{serenity.term} · from {serenity.price}</p>
        <ul>{serenity.items.map((i) => <li key={i}>{i}</li>)}</ul>
        <p className="note">{serenity.note}</p>
        <div className="btns">
          <a className="btn" href="#offers" onClick={() => { pick(`Wellness: ${serenity.name}`); dlg.current.close(); }}>Enquire</a>
          <button className="btn ghost" onClick={() => dlg.current.close()}>Close</button>
        </div>
      </dialog>
    </section>
  );
}
