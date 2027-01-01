import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './styles.css';
import './font.js';
import { createEngine } from './engine.js';
import { runLoader } from './loader.js';
import { projects } from './data.js';
import Contact from './Contact.jsx';
import Home from './pages/Home.jsx';
import Projects from './pages/Projects.jsx';
import Project from './pages/Project.jsx';
import About from './pages/About.jsx';

// #home, #projects, #about, #project-subspace
const read = () => {
  const h = location.hash.slice(1);
  if (h.startsWith('project-') && projects.some((p) => 'project-' + p.id === h)) return h;
  return ['projects', 'about'].includes(h) ? h : 'home';
};

export default function App() {
  const view = useRef(null), site = useRef(null), pill = useRef(null), engine = useRef(null);
  const [route, setRoute] = useState(read), [ready, setReady] = useState(false), [leaving, setLeaving] = useState(false), [contact, setContact] = useState(false);
  const now = useRef(route), scrollBoth = (y) => { scrollTo(0, y); site.current?.scrollTo(0, y); }, toTop = () => scrollBoth(0);
  const from = useRef({ route: 'projects', y: 0 }), goBack = useRef(false);      // the page a project was opened from, and how far down it was

  useEffect(() => {
    document.documentElement.classList.remove('pre');
    document.documentElement.classList.toggle('inner', matchMedia('(hover: none) and (pointer: coarse)').matches);   // touch: the page scrolls inside #site, see engine.js
    history.scrollRestoration = 'manual'; toTop();
    const e = (engine.current = createEngine({ view: view.current, pill: pill.current, site: site.current })); setReady(true);
    let stop; document.fonts.load('400 80px "EB Garamond"').catch(() => {}).then(() => { stop = runLoader(() => e.intro()); });
    return () => { stop?.(); e.destroy(); };
  }, []);

  // fade the page out, swap it, fade back in
  useEffect(() => {
    const change = () => {
      const next = read(); if (next === now.current) { toTop(); return; }
      const inside = (r) => r.startsWith('project-'), returning = goBack.current; goBack.current = false;
      if (inside(next) && !inside(now.current)) from.current = { route: now.current, y: Math.max(scrollY, site.current?.scrollTop || 0) };
      restore.current = returning ? from.current.y : 0;
      now.current = next; setLeaving(true);
      engine.current.cover(() => { toTop(); setRoute(now.current); setLeaving(false); });
    };
    addEventListener('hashchange', change); return () => removeEventListener('hashchange', change);
  }, []);
  const restore = useRef(0);
  useLayoutEffect(() => { if (!ready) return; if (restore.current) { scrollBoth(restore.current); restore.current = 0; } engine.current.uncover(); }, [route, ready]);
  const back = useCallback(() => { goBack.current = true; location.hash = from.current.route; }, []);

  const open = useCallback((e) => { e?.preventDefault(); setContact(true); }, []);
  const props = { engine: engine.current, onContact: open };
  const project = projects.find((p) => 'project-' + p.id === route);

  return <>
    <canvas id="view" ref={view} aria-hidden="true" />
    <div id="site" ref={site} className={leaving ? 'leaving' : ''} inert={contact ? '' : undefined}>
      {ready && (project ? <Project key={route} project={project} onBack={back} {...props} />
        : route === 'projects' ? <Projects {...props} />
        : route === 'about' ? <About {...props} />
        : <Home {...props} />)}
    </div>
    <div id="pill" ref={pill} aria-hidden="true">View project</div>
    <Contact open={contact} onClose={() => setContact(false)} />
  </>;
}
