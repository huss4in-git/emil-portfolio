import React, { useLayoutEffect, useRef } from 'react';
import Nav from '../Nav.jsx';
import Footer from '../Footer.jsx';
import { heroMedia, selected } from '../data.js';

const SCROLL_PER_PROJECT = 90; // % of the screen; higher = slower (phones: --per in styles.css)
const type = (vw) => ({ lines: ['EmilHassan'], size: Math.max(56, Math.min(150, vw * 0.078)), leading: 1 });

export default function Home({ engine, onContact }) {
  const root = useRef(null), works = useRef(null);
  useLayoutEffect(() => {
    engine.setPage({ root: root.current, drop: true, gallery: { media: heroMedia, type },
      works: { root: works.current, items: selected, hits: [...works.current.querySelectorAll('a')] } });
  }, [engine]);
  return <>
    <h1 className="sr">Emil Hassan</h1>
    <div className="hero" />
    <main ref={root}>
      <Nav current="home" onContact={onContact} />
      <section className="statement"><p>Making good ideas bigger,<br /> better, bolder and real in all the<br /> right ways.</p></section>
      <section className="works" ref={works} aria-label="Selected works" style={{ height: `calc(var(--vh, 1vh) * (100 + ${selected.length} * var(--per, ${SCROLL_PER_PROJECT})))` }}>
        <h2 className="sr">Selected works</h2>
        {selected.map((p, i) => <i key={p.id} className="stop" style={{ '--i': i / (selected.length - 1) }} />)}
        <div className="pin">{selected.map((p) => <a key={p.id} href={`#project-${p.id}`} aria-label={`View ${p.name}`} data-on="false" />)}</div>
      </section>
      <Footer />
    </main>
  </>;
}
