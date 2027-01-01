import React, { useLayoutEffect, useRef, useState } from 'react';
import Nav from '../Nav.jsx';
import { projects } from '../data.js';

export default function Project({ project: p, engine, onContact, onBack }) {
  const root = useRef(null), [wide, setWide] = useState(false);
  useLayoutEffect(() => { engine.setPage({ root: root.current, field: { media: p.gallery, back: onBack } }); }, [engine, p, onBack]);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const toggle = () => { engine.widen(!wide); setWide(!wide); };
  return (
    <main ref={root} className={'project' + (wide ? ' wide' : '')}>
      <Nav current="projects" onContact={onContact} />
      <article className="panel" data-own data-ui inert={wide ? '' : undefined}>
        <div className="panel-text">
          <h1>{p.name}</h1>
          <p className="type">{p.type || 'Discipline to be added'}</p>
          <p className="about">{p.text || 'Project text to be added.'}</p>
          {p.partners && <><h2>Creative partners</h2><ul>{p.partners.map((n) => <li key={n}>{n}</li>)}</ul></>}
        </div>
        <div className="panel-links">
          {p.link ? <a href={p.link} target="_blank" rel="noreferrer">View Project</a> : <button type="button" onClick={toggle}>View Project</button>}
          <a href={`#project-${next.id}`}>Next</a>
        </div>
      </article>
      <button type="button" className="back" data-own data-ui onClick={toggle} tabIndex={wide ? 0 : -1}>Show details</button>
      <p className="sr">Drag, scroll or use the left and right arrow keys to move through the pictures.</p>
    </main>
  );
}
