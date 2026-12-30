import { useEffect, useState } from 'react';
import { lessons } from './data/lessons';
import { patterns, problems } from './data/practice';
import { Layout } from './components/Layout';
import { LessonView } from './components/LessonView';
import { Gym, Interview, PatternView, ProblemView, Spot } from './components/Gym';
import { PseudoView } from './components/Pseudo';
import { TestPageView } from './components/TestPage';
import { GaugeView } from './components/Gauge';
import { MapView } from './components/MapView';
import { DebugView } from './components/Debug';
import { PatternDrill } from './components/Patterns';
import { CompaniesView, FasterView, ToolsView } from './components/Tools';
import { KeepView } from './components/Keep';
import { AboutView } from './components/About';
import { ErrorsView } from './components/Errors';
import { CertsView } from './components/certs/Certs';

const place = () => location.hash.slice(1) || '/map';

const screen = (here: string) => {
  const [, page, id, more, last] = here.split('/');
  if (page === 'learn') { const i = lessons.findIndex(l => l.id === id); if (i >= 0) return <LessonView lesson={lessons[i]} next={lessons[i + 1]?.id} />; }
  if (page === 'gym') {
    if (id === 'pattern' && patterns.some(p => p.id === more)) return <PatternView id={more} />;
    const p = problems.find(x => x.id === id);
    return p ? <ProblemView p={p} alone={more === 'alone'} /> : <Gym />;
  }
  if (page === 'pseudo') return <PseudoView />;
  if (page === 'testpage') return <TestPageView />;
  if (page === 'where') return <GaugeView />;
  if (page === 'certs') return <CertsView a={id} b={more} c={last} />;
  if (page === 'debug') return <DebugView id={id} />;
  if (page === 'drill') return <PatternDrill />;
  if (page === 'errors') return <ErrorsView key={id} id={id} />;
  if (page === 'tools') return <ToolsView key={id} id={id} />;
  if (page === 'faster') return <FasterView id={id} />;
  if (page === 'companies') return <CompaniesView />;
  if (page === 'save') return <KeepView />;
  if (page === 'about') return <AboutView />;
  if (page === 'spot') return <Spot />;
  if (page === 'test') return <Interview />;
  return <MapView />;
};

export default function App() {
  const [here, setHere] = useState(place);
  useEffect(() => { const f = () => setHere(place()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return <Layout here={here}>{screen(here)}</Layout>;
}
