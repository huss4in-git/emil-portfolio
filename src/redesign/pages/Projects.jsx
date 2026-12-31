import React, { useLayoutEffect, useRef } from 'react';
import Nav from '../Nav.jsx';
import Footer from '../Footer.jsx';
import { projects } from '../data.js';

export default function Projects({ engine, onContact }) {
  const root = useRef(null);
  useLayoutEffect(() => { engine.setPage({ root: root.current }); }, [engine]);
  return (
    <main ref={root} className="inner">
      <Nav current="projects" onContact={onContact} />
      <h1 className="intro">A selection of work across different disciplines.</h1>
      <div className="grid">{projects.map((p) => (
        <a className="card" key={p.id} href={`#project-${p.id}`}>
          <div className="shot"><img src={p.cover} alt="" /></div>
          <h2>{p.name}</h2><p>{p.type || 'Discipline to be added'}</p>
        </a>))}
      </div>
      <Footer />
    </main>
  );
}
