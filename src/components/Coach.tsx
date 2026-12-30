import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Lightbulb, Pause, Play, SkipForward } from 'lucide-react';
import { names } from '../data/courses';
import { errorWords, KINDS, wordFor, type ErrorWord } from '../data/errors';
import type { Advice } from '../utils/coach';
import type { Step } from '../utils/trace';
import { Btn, Card, Code, Head, Quiz } from './ui';

/** the real words stay, and here is what they mean */
export const Meaning = ({ e, open }: { e: ErrorWord; open?: boolean }) => <details open={open} className="rounded-xl border border-zinc-600 bg-zinc-900 p-3">
  <summary className="cursor-pointer font-bold">What does "{e.name}" mean?</summary>
  <div className="mt-3 space-y-3"><p className="text-sm text-zinc-400">{KINDS[e.kind][0]}: {KINDS[e.kind][1]}</p><p className="text-lg">{e.means}</p><p><b className="text-orange-300">Why does the computer mind? </b>{e.why}</p><div><p className="mb-1 text-sm text-zinc-400">On real computers it looks like this:</p>{e.real.slice(0, 2).map(r => <pre key={r} className="mb-1 overflow-x-auto whitespace-pre-wrap rounded bg-zinc-950 px-3 py-1.5 font-mono text-xs">{r}</pre>)}</div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div className="min-w-0"><p className="mb-1 text-sm text-red-300">Gives this error</p><Code>{e.bad}</Code></div><div className="min-w-0"><p className="mb-1 text-sm text-green-300">Works</p><Code>{e.good}</Code></div></div>
    {e.python && <p className="text-sm text-zinc-300">In Python: <span className="font-mono">{e.python}</span></p>}<a className="inline-block text-orange-300 underline" href={'#/errors/' + e.id}>All error words</a></div></details>;

/** a row as real boxes, with little fingers where the counting boxes point */
const Row = ({ b, fingers }: { b: Step['boxes'][0]; fingers: [string, number][] }) => {
  const cells = b.value.slice(1, -1).split(', ');
  return <div className="flex flex-wrap gap-1">{cells.map((c, i) => { const f = fingers.filter(x => x[1] === i).map(x => x[0]); return <span key={i} className="text-center"><span className={`block min-w-9 rounded border px-2 py-1 ${f.length ? 'border-orange-400 bg-orange-950' : 'border-zinc-600 bg-zinc-800'}`}>{c}</span><span className="block text-xs text-zinc-400">{c === '...' ? '' : i}{f.length > 0 && <b className="ml-1 text-orange-300">{f.join(' ')}</b>}</span></span>; })}</div>;
};

/** the learner's own code, step by step, with everything that is in the boxes */
export const Watch = ({ code, steps, focus, onLine }: { code: string; steps: Step[]; focus: number; onLine?: (line: number) => void }) => {
  const [i, setI] = useState(Math.min(focus, steps.length - 1)), [play, setPlay] = useState(false), end = i >= steps.length - 1;
  useEffect(() => { if (!play || end) return; const t = setTimeout(() => setI(n => n + 1), 1100); return () => clearTimeout(t); }, [play, i, end]);
  const s = steps[i], before = steps[i - 1], lines = code.split('\n');
  useEffect(() => { if (s) onLine?.(s.line); }, [s, onLine]);
  if (!s) return null;
  const from = Math.max(0, Math.min(s.line - 4, lines.length - 7)), used = new Set([...code.matchAll(/\[\s*(\w+)[^\]]*\]/g)].map(m => m[1]));
  const fingers = s.boxes.filter(b => used.has(b.name) && /^-?\d+$/.test(b.value)).map((b): [string, number] => [b.name, +b.value]);
  const said = steps.slice(0, i).map(x => x.said).join('').trimEnd();
  return <div>
    <pre className="overflow-x-auto rounded-xl border border-zinc-700 bg-zinc-950 py-2 font-mono text-sm leading-7">{lines.slice(from, from + 7).map((l, k) => { const n = from + k + 1, me = n === s.line; return <div key={n} className={`min-w-max px-3 ${me ? 'bg-orange-900 text-white' : 'text-zinc-300'}`}><span className="mr-3 inline-block w-6 text-right text-zinc-500">{n}</span>{me ? '▶ ' : '  '}{l}</div>; })}</pre>
    <p className="mt-2 text-sm text-zinc-300" aria-live="polite">Next comes line {s.line}. This is in the boxes right now:</p>
    <dl className="mt-2 grid gap-2">{s.boxes.length === 0 && <p className="text-zinc-400">No boxes yet.</p>}{s.boxes.map(b => { const old = before?.boxes.find(x => x.name === b.name), fresh = !!before && (!old || old.value !== b.value);
      return <div key={b.name} className={`flex flex-wrap items-start gap-x-3 rounded-lg px-3 py-1.5 font-mono text-sm ${fresh ? 'bg-orange-950 ring-1 ring-orange-500' : 'bg-zinc-900'}`}><dt className="min-w-14 py-1 font-bold text-orange-200">{b.name}</dt><dd className="min-w-0 flex-1 break-words py-0.5">{/^\[[^[\]("]+\]$/.test(b.value) ? <Row b={b} fingers={fingers} /> : b.value === '[]' ? 'empty row' : b.value}{fresh && old && !old.value.startsWith('[') && <span className="ml-2 text-zinc-400">(was {old.value})</span>}</dd></div>; })}</dl>
    {said && <p className="mt-2 font-mono text-sm text-green-300">said so far: {said.slice(-200)}</p>}
    <div className="mt-3 flex flex-wrap items-center gap-2"><Btn plain disabled={i === 0} onClick={() => { setPlay(false); setI(i - 1); }}><ChevronLeft size={18} />Back</Btn><Btn disabled={end} onClick={() => { setPlay(false); setI(i + 1); }}>Next<ChevronRight size={18} /></Btn>
      <Btn plain onClick={() => { if (end) setI(0); setPlay(end || !play); }}>{play && !end ? <><Pause size={18} />Pause</> : <><Play size={18} />{end ? 'From the start' : 'Play'}</>}</Btn>{!end && <Btn plain onClick={() => { setPlay(false); setI(steps.length - 1); }}><SkipForward size={18} />To the end</Btn>}<span className="ml-auto text-sm text-zinc-400">step {i + 1} of {steps.length}</span></div>
  </div>;
};

/** what went wrong, why, a question that leads to the repair. Never the finished code. */
export const CoachCard = ({ a, code, word, onLine }: { a: Advice; code: string; word?: string; onLine?: (line: number) => void }) => {
  const [hint, setHint] = useState(false), real = a.raw ?? '', e = real ? wordFor(real) : errorWords.find(x => x.id === a.word) ?? wordFor(word ?? ''), line = a.line ? code.split('\n')[a.line - 1] : undefined;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = top.current?.getBoundingClientRect(); if (b && (b.top > innerHeight - 160 || b.top < 0)) top.current!.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, []);
  return <Card className="border-orange-500!"><div ref={top} role="status" className="scroll-mt-6"><p className="mb-1 flex items-center gap-2 text-sm text-orange-300"><Lightbulb size={16} />{a.sure ? 'This is what happened' : 'Let us find it together'}</p>
    <h3 className="mb-2 text-xl font-bold">{a.title}</h3>{a.text && <p className="text-lg">{a.text}</p>}</div>
    {line !== undefined && <pre className="mt-3 overflow-x-auto rounded-lg border border-orange-700 bg-zinc-950 p-2 font-mono text-sm"><span className="mr-3 text-zinc-500">line {a.line}</span>{line.trim() || '(empty line)'}</pre>}
    {a.test && <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-zinc-900 p-3 font-mono text-sm">{a.test.name}{'\n'}yours: {a.test.got || '(nothing)'}{'\n'}right: {a.test.want || '(nothing)'}</pre>}
    <div className="mt-4 grid grid-cols-1 gap-3">
      {a.mistake ? <div className="rounded-xl border border-zinc-600 p-4"><Head>One question for you</Head><Quiz key={a.mistake.ask.q} q={a.mistake.ask.q} {...mixed(a.mistake.ask.a, a.mistake.ask.q)} why={a.mistake.ask.why + ' Now change it in your code.'} /></div>
        : a.todo && (hint || !a.sure || !!a.raw ? <p className="text-lg"><b className="text-orange-300">Now you: </b>{a.todo}</p> : <div><Btn plain onClick={() => setHint(true)}>Give me a small push</Btn></div>)}
      {real && <div><p className="mb-1 text-sm text-zinc-400">The real message. You will meet these words at work:</p><pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-red-800 bg-red-950 p-2 font-mono text-xs">{real}</pre></div>}
      {!real && e && <p>Programmers call this: <b className="text-orange-200">{e.name}</b>. Outside of this page it can look like this:<span className="mt-1 block overflow-x-auto rounded-lg border border-red-800 bg-red-950 p-2 font-mono text-xs">{e.real[0]}</span></p>}
      {e && <Meaning key={e.id} e={e} />}
      {!!a.steps?.length && <details open={!a.mistake} className="rounded-xl border border-zinc-600 p-3"><summary className="cursor-pointer font-bold">Watch your own code run</summary><div className="mt-3"><Watch key={a.title + a.steps.length} code={code} steps={a.steps} focus={a.focus ?? 0} onLine={onLine} /></div></details>}
      {a.lesson && names[a.lesson] && <a className="inline-flex items-center gap-2 text-orange-300 underline" href={'#/learn/' + a.lesson}>Look at this piece again: {names[a.lesson]}<ArrowRight size={16} /></a>}
    </div></Card>;
};
const mixed = (a: [string, string, string], seed: string) => { const k = seed.length % 3, l = [a[1], a[2]]; l.splice(k, 0, a[0]); return { a: l, right: k }; };
