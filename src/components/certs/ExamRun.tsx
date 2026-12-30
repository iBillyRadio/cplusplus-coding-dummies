import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag, RotateCcw, Timer } from 'lucide-react';
import type { ExamFacts } from '../../data/certs/exams';
import type { ExamContent } from '../../data/certs/types';
import { draw, mix, questions } from '../../utils/certs';
import { day, draft, progress, type ExamResult } from '../../utils/progress';
import { Btn, Card, Code, Head, Tick } from '../ui';
import { Ask } from './Ask';
import { LabPlay } from './Labs';

/** one running test: kept in the browser, so closing the page does not lose it */
interface Run { seed: string; ids: string[]; labs: string[]; pick: Record<string, number>; lab: Record<string, number>; flag: string[]; at: number; end: number }
const SIZES = [{ n: 20, labs: 0, min: 20, name: 'Short test', text: '20 questions, 20 minutes' }, { n: 87, labs: 3, min: 90, name: 'Full practice exam', text: '90 tasks, 90 minutes, like the real one' }];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export const ExamRun = ({ e, c }: { e: ExamFacts; c: ExamContent }) => {
  const key = 'certrun_' + e.id, all = questions(e.id, c), byId = new Map(all.map(a => [a.id, a]));
  const [run, setRun] = useState<Run | null>(() => { try { const r: Run | null = JSON.parse(draft.get(key, 'null')); return r && r.ids.every(i => byId.has(i)) && r.labs.every(i => c.labs.some(l => l.id === i)) ? r : null; } catch { return null; } });
  const [left, setLeft] = useState<number | null>(null), [over, setOver] = useState<{ run: Run; r: ExamResult } | null>(null), [sure, setSure] = useState(false);
  const keep = (r: Run) => { setRun(r); draft.set(key, JSON.stringify(r)); };
  const start = (s: typeof SIZES[0]) => {
    const seed = String(Math.random()); let last: string[] = []; try { last = JSON.parse(draft.get('certlast_' + e.id, '[]')); } catch { /* a new start */ }
    const ids = draw(all, c, s.n, seed, last).map(a => a.id); draft.set('certlast_' + e.id, JSON.stringify([...ids, ...last].slice(0, Math.floor(all.length / 2))));
    setOver(null); setSure(false); setLeft(null);
    keep({ seed, ids, labs: mix(c.labs, seed).slice(0, s.labs).map(l => l.id), pick: {}, lab: {}, flag: [], at: 0, end: Date.now() + s.min * 60000 });
  };
  const finish = (r: Run) => {
    const by: ExamResult['by'] = {}, add = (d: number, ok: boolean) => { const x = by[d] ?? [0, 0]; by[d] = [x[0] + +ok, x[1] + 1]; };
    r.ids.forEach(i => add(byId.get(i)!.domain, r.pick[i] === 0));
    r.labs.forEach(i => add(+c.labs.find(l => l.id === i)!.codes[0].split('.')[0], r.lab[i] === 1));
    const res: ExamResult = { exam: e.id, date: day(), n: r.ids.length + r.labs.length, right: Object.values(by).reduce((s, x) => s + x[0], 0), by };
    progress.certAnswers(r.ids.map(i => [i, r.pick[i] === 0])); progress.certExam(res);
    draft.set(key, null); setRun(null); setOver({ run: r, r: res }); document.querySelector('main')?.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { const s = Math.ceil((run.end - Date.now()) / 1000); setLeft(Math.max(0, s)); if (s <= 0) finish(run); }, 500);
    return () => clearInterval(t);
  });

  if (over) { const { run: r, r: x } = over, p = Math.round((x.right / x.n) * 100), miss = r.ids.filter(i => r.pick[i] !== 0);
    return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">{p >= 85 ? 'Very good!' : p >= 70 ? 'Close!' : 'Now you know what to learn.'}</h1>
      <Card><p className="text-5xl font-extrabold text-orange-400">{p}%</p><p className="my-2 text-lg">{x.right} of {x.n} right. Our goal is 85%, twice, on different days.</p><p className="text-sm text-zinc-400">This is not a CompTIA score. They use a scale to 900 and do not say how it is counted.</p>
        <div className="mt-4 grid gap-3">{c.domains.filter(d => x.by[d.n]).map(d => { const [a, b] = x.by[d.n], s = Math.round((a / b) * 100); return <div key={d.n}><div className="flex justify-between gap-3"><span>{d.name}</span><span className="shrink-0 text-zinc-300">{a} of {b}</span></div><div className="mt-1 h-3 rounded bg-zinc-800"><div className={`h-3 rounded ${s >= 85 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${s}%` }} /></div></div>; })}</div>
        <div className="mt-5 flex flex-wrap gap-2">{miss.length > 0 && <Btn onClick={() => { location.hash = `/certs/${e.id}/misses`; }}><RotateCcw size={18} />Fix my mistakes</Btn>}<Btn plain onClick={() => setOver(null)}>New test</Btn></div></Card>
      {r.labs.length > 0 && <Card><Head>Practical tasks</Head>{r.labs.map(i => { const l = c.labs.find(y => y.id === i)!; return <p key={i} className="py-1"><b className={r.lab[i] === 1 ? 'text-green-300' : 'text-red-300'}>{r.lab[i] === 1 ? 'Right' : r.lab[i] === undefined ? 'Not done' : 'Not all right'}</b> · <a className="text-orange-300 underline" href={`#/certs/${e.id}/labs/${i}`}>{l.name}</a></p>; })}</Card>}
      {miss.length > 0 && <Card><details><summary className="cursor-pointer text-lg font-bold">What you missed, and why ({miss.length})</summary><div className="mt-4 grid grid-cols-1 gap-5">{miss.map(i => { const { q, code } = byId.get(i)!, m = r.pick[i]; return <div key={i} className="border-b border-zinc-800 pb-4"><p className="mb-2 text-lg"><Tick>{q.q}</Tick></p>{q.pre && <Code>{q.pre}</Code>}<p className="text-red-300">{m === undefined ? 'You left it empty.' : <>You said: <Tick>{q.a[m]}</Tick></>}</p><p className="text-green-300">Right: <Tick>{q.a[0]}</Tick></p><p className="mt-1 text-zinc-200"><Tick>{q.why}</Tick></p><a className="text-orange-300 underline" href={`#/certs/${e.id}/${code}`}>Lesson {code}</a></div>; })}</div></details></Card>}</div>; }

  if (!run) return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">{e.name}: practice exam</h1>
    <Card><div className="space-y-3 text-lg"><p>The questions come from all parts, as many from each part as in the real exam. You see right and wrong only at the end, like there.</p><p>A good plan: skip what is hard, put a flag on it, come back later. Never leave one empty: a guess costs nothing.</p></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{SIZES.map(s => <button key={s.n} onClick={() => start(s)} className="rounded-xl border border-zinc-600 bg-zinc-900 p-4 text-left hover:bg-zinc-800"><b className="block text-xl text-orange-300">{s.name}</b>{s.text}</button>)}</div></Card></div>;

  const list = [...run.labs, ...run.ids], id = list[run.at], a = byId.get(id), lab = c.labs.find(l => l.id === id), has = (i: string) => run.pick[i] !== undefined || run.lab[i] !== undefined;
  const open = list.filter(i => !has(i)).length, move = (at: number) => { setSure(false); keep({ ...run, at }); };
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4">
    <div className="flex items-center justify-between gap-3"><h1 className="text-xl font-extrabold">{e.name} · {run.at + 1} of {list.length}</h1><span role="timer" className={`flex items-center gap-2 rounded-lg bg-black px-3 py-2 font-mono text-lg ${left !== null && left < 300 ? 'text-red-300' : ''}`}><Timer size={18} />{left === null ? '...' : clock(left)}</span></div>
    <Card>{a ? <Ask key={id} q={a.q} seed={run.seed} chosen={run.pick[id]} choose={i => keep({ ...run, pick: { ...run.pick, [id]: i } })} /> : lab && <><Head>{lab.name}</Head><p className="mb-4 text-lg"><Tick>{lab.task}</Tick></p><LabPlay key={id} lab={lab} seed={run.seed} exam done={s => keep({ ...run, lab: { ...run.lab, [id]: s } })} />{has(id) && <p className="mt-3 text-zinc-300">Saved. You can do it again until the end, the last one counts.</p>}</>}</Card>
    <div className="flex flex-wrap items-center gap-2"><Btn plain disabled={run.at === 0} onClick={() => move(run.at - 1)}><ArrowLeft size={18} />Back</Btn><Btn disabled={run.at === list.length - 1} onClick={() => move(run.at + 1)}>Next<ArrowRight size={18} /></Btn>
      <Btn plain onClick={() => keep({ ...run, flag: run.flag.includes(id) ? run.flag.filter(x => x !== id) : [...run.flag, id] })}><Flag size={18} className={run.flag.includes(id) ? 'text-orange-400' : ''} />{run.flag.includes(id) ? 'Take the flag off' : 'Flag it'}</Btn>
      <span className="ml-auto"><Btn plain onClick={() => (open && !sure ? setSure(true) : finish(run))}>{sure ? `${open} are empty. End anyway?` : 'End the test'}</Btn></span></div>
    <Card className="p-4!"><div className="flex flex-wrap gap-1.5">{list.map((i, n) => <button key={i} aria-label={`Go to ${n + 1}${has(i) ? ', answered' : ''}${run.flag.includes(i) ? ', flagged' : ''}`} onClick={() => move(n)} className={`relative h-9 w-9 rounded-lg text-sm ${n === run.at ? 'bg-orange-700 font-bold' : has(i) ? 'bg-zinc-600' : 'bg-zinc-900 text-zinc-300'}`}>{n + 1}{run.flag.includes(i) && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-orange-400" />}</button>)}</div></Card>
  </div>;
};
