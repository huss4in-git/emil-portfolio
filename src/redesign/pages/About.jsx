import React, { useLayoutEffect, useRef } from 'react';
import Nav from '../Nav.jsx';
import Footer from '../Footer.jsx';
import { about, aboutMedia, portrait } from '../data.js';

const type = (vw) => ({ lines: about.hero, size: Math.max(27, Math.min(64, vw * 0.04)), leading: 1.2 });
// each role carries its first letter in braille, like the loader
const BRAILLE = { a: '1', b: '1,2', c: '1,4', d: '1,4,5', e: '1,5', f: '1,2,4', g: '1,2,4,5', h: '1,2,5', i: '2,4', j: '2,4,5', k: '1,3', l: '1,2,3', m: '1,3,4', n: '1,3,4,5', o: '1,3,5', p: '1,2,3,4', q: '1,2,3,4,5', r: '1,2,3,5', s: '2,3,4', t: '2,3,4,5', u: '1,3,6', v: '1,2,3,6', w: '2,4,5,6', x: '1,3,4,6', y: '1,3,4,5,6', z: '1,3,5,6' };

export default function About({ engine, onContact }) {
  const root = useRef(null);
  useLayoutEffect(() => { engine.setPage({ root: root.current, gallery: { media: aboutMedia, type } }); }, [engine]);
  return <>
    <h1 className="sr">About Emil Hassan. {about.hero.join(' ')}</h1>
    <div className="hero" />
    <main ref={root} className="inner over">
      <Nav current="about" onContact={onContact} />
      <section className="lead"><p>{about.lead.map((l, i) => <span key={i}>{l} </span>)}</p></section>

      <section className="split"><h2>Background</h2>
        <div data-reveal>{about.background.map((t) => <p key={t}>{t}</p>)}
          <figure><div className="shot" data-src={portrait}><img src={portrait} alt="Emil Hassan" /></div><figcaption>Emil Hassan,<br />Kerala, India</figcaption></figure></div>
      </section>

      <section className="split"><div data-rule className="top" /><h2>What I do</h2>
        <ul className="services">{about.services.map(([t, d, k], i) => <li key={t}>{i > 0 && <div data-rule className="soft" />}<h3>{t}</h3><p>{d}</p><small>{k}</small></li>)}</ul>
      </section>

      <section className="dark"><div data-fill="#141416" className="bg" />
        <h2 className="big" data-reveal>Experience</h2>
        {about.roles.map(([co, role, when, where, pts]) => (
          <div className="role" key={co}><div data-rule className="top" />
            <div className="who"><div data-live><h3>{co}</h3><p>{role}</p><p className="dim">{when}</p><p className="dim">{where}</p></div></div>
            <ul>{pts.map((t, i) => <li key={t}>{i > 0 && <div data-rule />}<p>{t}</p>{i === 0 && <i data-dots={BRAILLE[co[0].toLowerCase()]} />}</li>)}</ul>
          </div>))}
      </section>

      <section className="split last"><h2>Outside the brief</h2>
        <div><ul className="outside" data-reveal>{about.outside.map((t) => <li key={t}>{t}</li>)}</ul>
          <button type="button" className="cta" data-line onClick={onContact}>Say Hello</button></div>
      </section>
      <Footer />
    </main>
  </>;
}
