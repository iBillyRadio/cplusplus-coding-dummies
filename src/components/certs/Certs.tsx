import { useState } from 'react';
import { ArrowRight, Check, CheckCircle, Circle, ExternalLink, FlaskConical, RotateCcw, Timer } from 'lucide-react';
import { CHECKED, exams, type ExamFacts } from '../../data/certs/exams';
import type { CertLesson, ExamContent } from '../../data/certs/types';
import { questions, useExam } from '../../utils/certs';
import { day, progress, useProgress, type ExamResult } from '../../utils/progress';
import { Btn, Card, Head, Speak, Tick } from '../ui';
import { Ask } from './Ask';
import { ExamRun } from './ExamRun';
import { LabList, LabPage } from './Labs';
import { PortTrainer, SubnetTrainer } from './Trainers';

const go = (to: string) => { location.hash = to; };
const long = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const GOAL = 85;
const pct = (r: ExamResult) => Math.round((r.right / r.n) * 100);

/** old material makes people fail, so the page says itself when somebody has to look again */
const Fresh = ({ e }: { e: ExamFacts }) => {
  const old = day() >= e.ends, dusty = day(-270) > CHECKED;
  if (!old && !dusty) return <p className="text-sm text-green-300">Current version · checked against CompTIA's own list on {long(CHECKED)}</p>;
  return <p role="alert" className="rounded-xl border border-orange-500 bg-orange-950 p-3">{old ? `The version ${e.code} may have ended by now.` : `We last checked this version on ${long(CHECKED)}.`} Before you study or pay, look at <a className="underline" href={e.site} target="_blank" rel="noreferrer">CompTIA's page</a> and compare the exam code.</p>;
};

const Home = () => {
  const c = useProgress().certs;
  return <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5">
    <h1 className="text-3xl font-extrabold sm:text-4xl">IT certificates</h1>
    <p className="text-lg text-zinc-200">Get ready for the three certificates many IT jobs ask for: CompTIA A+, Network+ and Security+. A+ is two exams, so there are four. Go from top to bottom: each one stands on the one before.</p>
    {exams.map((e, i) => { const n = c.done.filter(x => x.startsWith(e.id + '/')).length;
      return <Card key={e.id}><div className="flex flex-wrap items-baseline gap-3"><h2 className="text-2xl font-bold text-orange-400">{i + 1}. {e.name}</h2><span className="rounded bg-zinc-800 px-2 py-1 font-mono text-sm">{e.code}</span></div>
        <p className="my-2 text-lg">{e.kid}</p><Fresh e={e} />{e.note && <p className="mt-1 text-sm text-zinc-300">{e.note}</p>}
        <div className="my-3 h-2 rounded bg-zinc-800"><div className="h-2 rounded bg-orange-500" style={{ width: `${(n / e.topics) * 100}%` }} /></div>
        <div className="flex flex-wrap items-center gap-3"><Btn onClick={() => go(`/certs/${e.id}`)}>{n ? 'Go on' : 'Open'}<ArrowRight size={18} /></Btn><span className="text-zinc-300">{n} of {e.topics} lessons</span></div></Card>; })}
    <Card><Head>How to use this</Head><ol className="list-decimal space-y-2 pl-6 text-lg">
      <li>Do the lessons. Each one is one topic from CompTIA's own list, so nothing on the list is left out.</li>
      <li>Do the labs. The real exam also lets you do things, not only click answers.</li>
      <li>Do the port trainer and the subnet trainer for five minutes a day. These have to be fast.</li>
      <li>Take practice exams. Go back to what you missed. When you get {GOAL}% or more in two full ones, days apart, book the real one.</li></ol></Card>
    <Card><Head>What this is, and what it is not</Head><div className="space-y-2 text-zinc-200"><p>All lessons and questions here are our own. They follow the topics CompTIA publishes for everybody. They are not questions from the real exam, and nobody honest can promise you a pass.</p>
      <p>Stay away from sites that sell "real exam questions" (brain dumps). CompTIA takes certificates away for that.</p><p>This saves you the money for a course, but the exam voucher itself you buy from CompTIA. Look for student prices: if you have a school mail address, they can be much lower.</p>
      <p className="text-sm text-zinc-400">CompTIA, A+, Network+ and Security+ are trademarks of CompTIA. This site is not made by, connected to or approved by CompTIA.</p></div></Card>
  </div>;
};

const ExamHome = ({ e, c }: { e: ExamFacts; c: ExamContent }) => {
  const p = useProgress().certs, key = (l: CertLesson) => `${e.id}/${l.code}`;
  const all = c.domains.flatMap(d => d.lessons), next = all.find(l => !p.done.includes(key(l)));
  const tests = p.exams.filter(x => x.exam === e.id), full = tests.filter(x => x.n > 40).slice(-2), miss = p.miss.filter(m => m.startsWith(e.id + '/')).length;
  const ready = full.length === 2 && full.every(x => pct(x) >= GOAL) && full[0].date !== full[1].date;
  return <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5">
    <div className="flex flex-wrap items-baseline gap-3"><h1 className="text-3xl font-extrabold">{e.name}</h1><span className="rounded bg-black px-2 py-1 font-mono">{e.code}</span></div>
    <Fresh e={e} />
    <Card><div className="flex flex-wrap gap-2">{next && <Btn onClick={() => go(`/certs/${key(next)}`)}>{next === all[0] ? 'Start' : 'Go on'}: {next.name}<ArrowRight size={18} /></Btn>}
      <Btn plain={!!next} onClick={() => go(`/certs/${e.id}/exam`)}><Timer size={18} />Practice exam</Btn><Btn plain onClick={() => go(`/certs/${e.id}/labs`)}><FlaskConical size={18} />Labs</Btn>
      {miss > 0 && <Btn plain onClick={() => go(`/certs/${e.id}/misses`)}><RotateCcw size={18} />Fix my {miss} {miss === 1 ? 'mistake' : 'mistakes'}</Btn>}</div>
      {ready && <p className="mt-3 text-lg text-green-300">Two full practice exams with {GOAL}% or more. You are ready to book the real one!</p>}
      {tests.length > 0 && <p className="mt-3 text-zinc-300">Your last tests: {tests.slice(-6).map(t => `${pct(t)}%${t.n > 40 ? '' : ' (short)'}`).join(', ')}</p>}</Card>
    <Card><Head>The real exam</Head><dl className="grid gap-x-6 gap-y-1 sm:grid-cols-2">{[['Questions', 'up to 90, some are practical tasks'], ['Time', '90 minutes'], ['To pass', `${e.pass} on a scale from 100 to 900`], ['Our source', `CompTIA's list, ${e.list}`], ['Since', e.launched], ['Ends', e.endsText]].map(([a, b]) => <div key={a} className="flex gap-2"><dt className="text-zinc-400">{a}:</dt><dd>{b}</dd></div>)}</dl>
      <p className="mt-3 text-sm text-zinc-300">The scale is not a percentage, and CompTIA does not say how it counts. That is why we aim higher: {GOAL}% here. <a className="text-orange-300 underline" href={e.site} target="_blank" rel="noreferrer">Look at CompTIA's page<ExternalLink size={13} className="ml-1 inline" /></a></p>{e.note && <p className="mt-2 text-sm text-zinc-300">{e.note}</p>}</Card>
    {c.domains.map(d => <Card key={d.n}><div className="flex items-baseline justify-between gap-3"><h2 className="text-xl font-bold text-orange-400">{d.n}. {d.name}</h2><span className="shrink-0 text-zinc-300">{d.weight}% of the exam</span></div><p className="mb-3 text-zinc-300">{d.kid}</p>
      <div className="grid gap-1 sm:grid-cols-2">{d.lessons.map(l => <a key={l.code} href={`#/certs/${key(l)}`} className="flex items-center gap-2 rounded-lg px-2 py-2 hover:bg-zinc-800">{p.done.includes(key(l)) ? <CheckCircle size={17} className="shrink-0 text-green-400" aria-label="done" /> : <Circle size={17} className="shrink-0 text-zinc-500" />}<span className="w-9 shrink-0 font-mono text-sm text-zinc-400">{l.code}</span>{l.name}</a>)}</div></Card>)}
  </div>;
};

const Need = ({ id }: { id: string }) => {
  const [exam, code] = id.split('/'), e = exams.find(x => x.id === exam)!, c = useExam(e.id);
  const l = c && c !== 'error' ? c.domains.flatMap(d => d.lessons).find(x => x.code === code) : null;
  return <a className="rounded-lg bg-zinc-800 px-3 py-1.5 text-orange-200 hover:bg-zinc-700" href={`#/certs/${id}`}>{l?.name ?? '...'} <span className="text-sm text-zinc-400">{e.name}</span></a>;
};

const Paragraphs = ({ t }: { t: string }) => <>{t.split('\n\n').map((x, i) => <p key={i} className="mb-3 text-lg leading-relaxed"><Tick>{x}</Tick></p>)}</>;

const LessonPage = ({ e, c, l }: { e: ExamFacts; c: ExamContent; l: CertLesson }) => {
  const all = c.domains.flatMap(d => d.lessons), next = all[all.indexOf(l) + 1], id = `${e.id}/${l.code}`;
  const d = c.domains.find(x => x.lessons.includes(l))!, done = useProgress().certs.done.includes(id);
  const [at, setAt] = useState(-1), [right, setRight] = useState(0), [picked, setPicked] = useState(false), [round, setRound] = useState(0);
  const end = at >= l.qs.length;
  const forward = () => { if (at + 1 >= l.qs.length) progress.certLesson(id); setPicked(false); setAt(at + 1); };
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5">
    <div><p className="text-zinc-300">{e.name} · {d.name} · {l.code}</p><h1 className="text-3xl font-extrabold">{l.name}{done && <CheckCircle className="ml-2 inline text-green-400" aria-label="done" />}</h1></div>
    <Card><Head>The idea</Head><Paragraphs t={l.story} /><Speak text={l.story} /></Card>
    {l.needs.length > 0 && <Card><Head>You already know half of this</Head><div className="flex flex-wrap gap-2">{l.needs.map(n => <Need key={n} id={n} />)}</div></Card>}
    {l.parts.map(p => <Card key={p.h}><Head>{p.h}</Head>{p.t && <Paragraphs t={p.t} />}
      {p.rows && <dl className="divide-y divide-zinc-800">{p.rows.map(([a, b]) => <div key={a} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4"><dt className="font-bold text-orange-200"><Tick>{a}</Tick></dt><dd className="min-w-0 text-lg leading-snug"><Tick>{b}</Tick></dd></div>)}</dl>}</Card>)}
    <Card className="border-orange-500!"><dl className="space-y-3 text-lg">{[['Remember it like this', l.trick], ['At work', l.job], ['Watch out in the exam', l.trap]].map(([a, b]) => <div key={a}><dt className="font-bold text-orange-400">{a}</dt><dd><Tick>{b}</Tick></dd></div>)}</dl></Card>
    <Card><Head>Try it: {l.qs.length} questions</Head>
      {at < 0 ? <Btn onClick={() => setAt(0)}>Start<ArrowRight size={18} /></Btn> : end ? <><p className="mb-3 text-xl font-bold">{right} of {l.qs.length} right the first time.</p><p className="mb-4 text-lg">{right >= l.qs.length - 1 ? 'That one sits!' : 'What you missed is on your list. Read the part above once more, then try again.'}</p>
        <div className="flex flex-wrap gap-2">{next ? <Btn onClick={() => go(`/certs/${e.id}/${next.code}`)}>Next: {next.name}<ArrowRight size={18} /></Btn> : <Btn onClick={() => go(`/certs/${e.id}/exam`)}><Timer size={18} />To the practice exam</Btn>}<Btn plain onClick={() => { setAt(0); setRight(0); setRound(round + 1); }}><RotateCcw size={18} />Again</Btn></div></>
        : <><p className="mb-2 text-sm text-zinc-400">{at + 1} of {l.qs.length}</p><Ask key={`${round}-${at}`} q={l.qs[at]} seed={`${id}${round}${at}`} onPick={ok => { setPicked(true); if (ok) setRight(right + 1); progress.certAnswers([[`${id}#${at}`, ok]]); }} />{picked && <div className="mt-4"><Btn onClick={forward}>{at + 1 < l.qs.length ? 'Next question' : 'Finish'}<ArrowRight size={18} /></Btn></div>}</>}</Card>
  </div>;
};

const Misses = ({ e, c }: { e: ExamFacts; c: ExamContent }) => {
  const p = useProgress().certs;
  const [list] = useState(() => questions(e.id, c).filter(q => p.miss.includes(q.id))), [at, setAt] = useState(0), [picked, setPicked] = useState(false);
  const a = list[at];
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">Fix my mistakes</h1>
    <Card>{a ? <><p className="mb-2 text-sm text-zinc-400">{at + 1} of {list.length} · <a className="text-orange-300 underline" href={`#/certs/${e.id}/${a.code}`}>read lesson {a.code} again</a></p><Ask key={a.id} q={a.q} seed={a.id + list.length} onPick={ok => { setPicked(true); progress.certAnswers([[a.id, ok]]); }} />
      {picked && <div className="mt-4"><Btn onClick={() => { setPicked(false); setAt(at + 1); }}>Next<ArrowRight size={18} /></Btn></div>}</>
      : <><p className="mb-4 flex items-center gap-2 text-lg"><Check className="text-green-400" />{list.length ? 'That was the whole list. What you got right is gone from it.' : 'Nothing on the list. Well done!'}</p><Btn onClick={() => go(`/certs/${e.id}`)}>Back to {e.name}</Btn></>}</Card></div>;
};

const Inside = ({ e, b, sub }: { e: ExamFacts; b?: string; sub?: string }) => {
  const c = useExam(e.id);
  if (c === null) return <p className="text-lg">One moment...</p>;
  if (c === 'error') return <Card><p className="mb-3 text-lg">This part could not be loaded. Are you online?</p><Btn onClick={() => location.reload()}>Try again</Btn></Card>;
  const l = c.domains.flatMap(d => d.lessons).find(x => x.code === b), lab = b === 'labs' && c.labs.find(x => x.id === sub);
  if (l) return <LessonPage e={e} c={c} l={l} />;
  if (lab) return <LabPage key={lab.id} e={e} lab={lab} next={c.labs[c.labs.indexOf(lab) + 1]?.id} />;
  if (b === 'labs') return <LabList e={e} labs={c.labs} />;
  if (b === 'exam') return <ExamRun e={e} c={c} />;
  if (b === 'misses') return <Misses e={e} c={c} />;
  return <ExamHome e={e} c={c} />;
};

export const CertsView = ({ a, b, c }: { a?: string; b?: string; c?: string }) => {
  if (a === 'ports') return <PortTrainer />;
  if (a === 'subnets') return <SubnetTrainer />;
  const e = exams.find(x => x.id === a);
  return e ? <Inside e={e} b={b} sub={c} /> : <Home />;
};
