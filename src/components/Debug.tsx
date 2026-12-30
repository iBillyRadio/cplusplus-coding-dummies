import { lazy, Suspense, useState } from 'react';
import { ArrowRight, Bug as BugIcon, CheckCircle, Circle, Play, RotateCcw } from 'lucide-react';
import { bugs, type Bug } from '../data/bugs';
import { names } from '../data/courses';
import { errorWords, wordFor } from '../data/errors';
import { explain } from '../utils/explain';
import { draft, progress, useProgress } from '../utils/progress';
import { run, type RunResult } from '../utils/run';
import { wroteAnswer } from '../utils/ways';
import { normalizeCode } from '../utils/validation';
import { Meaning } from './Coach';
import { OwnWay } from './OwnWay';
import { Btn, Card, Head, Loading, Quiz } from './ui';

const Editor = lazy(() => import('./Editor'));

export const DebugView = ({ id }: { id?: string }) => { const b = bugs.find(x => x.id === id); return b ? <One key={b.id} b={b} /> : <List />; };

const List = () => { const done = useProgress().bugs, next = bugs.find(b => !done.includes(b.id));
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">Debugging gym</h1>
    <Card><div className="space-y-3 text-lg"><p>Every programmer makes mistakes, all day long. Good ones are not the ones who make none. They are the ones who can read what the computer says and find the place fast.</p><p>So here everything is broken on purpose. Run it, read the real message, repair it. After that you know this error, and it can never scare you again.</p><p className="text-zinc-300">This is also how you work well with AI: it writes code quickly, and some of it is wrong. Somebody has to see that. That is you.</p></div>
      <div className="mt-4 flex flex-wrap items-center gap-3">{next ? <Btn onClick={() => { location.hash = '/debug/' + next.id; }}>{done.length ? 'Go on' : 'Start'}: {next.title}<ArrowRight size={18} /></Btn> : <b className="text-green-300">You repaired all of them!</b>}<a className="text-orange-300 underline" href="#/errors">All error words</a></div></Card>
    <Card><div className="grid gap-1 sm:grid-cols-2">{bugs.map(b => <a key={b.id} href={'#/debug/' + b.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-zinc-800">{done.includes(b.id) ? <CheckCircle size={17} className="shrink-0 text-green-400" aria-label="repaired" /> : <Circle size={17} className="shrink-0 text-zinc-500" />}<span className="min-w-0"><b className="block">{b.title}</b><span className="text-sm text-zinc-400">{names[b.lesson]}</span></span></a>)}</div></Card></div>; };

const One = ({ b }: { b: Bug }) => {
  const key = 'bug_' + b.id, next = bugs[bugs.indexOf(b) + 1], word = errorWords.find(e => e.id === b.word)!;
  const [code, setCode] = useState(() => draft.get(key, b.code)), [r, setR] = useState<{ r: RunResult; code: string } | null>(null), [busy, setBusy] = useState(false), [read, setRead] = useState(false), [tries, setTries] = useState(0);
  const edit = (c: string) => { setCode(c); draft.set(key, c === b.code ? null : c); };
  const go = async () => { if (busy) return; setBusy(true); const x = await run(code); setBusy(false); setR({ r: x, code }); if (x.ok && x.out.trim() === b.prints) progress.bug(b.id); else if (code !== b.code) setTries(tries + 1); };
  const won = !!r?.r.ok && r.r.out.trim() === b.prints, own = r?.code === b.code, e = r?.r.stage === 'compile' ? explain(r.r.error, r.code) : null;
  const [right, wrong1, wrong2] = b.ask.a, at = b.id.length % 3, mixed = [wrong1, wrong2]; mixed.splice(at, 0, right);
  return <div className="mx-auto max-w-6xl"><p className="flex items-center gap-2 text-zinc-300"><BugIcon size={16} />Debugging gym</p><h1 className="mb-4 text-3xl font-extrabold">{b.title}</h1>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2"><div className="grid min-w-0 content-start gap-4">
      <Card><p className="text-lg">{b.goal}</p><p className="mt-2 text-zinc-300">But it is broken. {r ? '' : 'Do not repair anything yet. Run it first and look what happens.'}</p></Card>
      {r && <Card className={won ? 'border-green-500!' : 'border-red-700!'}><Head>{won ? 'Repaired!' : r.r.stage === 'compile' ? 'It can not even start' : r.r.error ? 'It starts, and then it breaks' : 'It runs, but it says the wrong thing'}</Head>
        {r.r.error && <pre className="mb-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-red-800 bg-red-950 p-2 font-mono text-xs">{r.r.error.slice(0, 900)}</pre>}{(r.r.stage === 'run') && <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-900 p-3 font-mono text-sm">Robo says: {r.r.out.slice(0, 200) || '(nothing)'}{'\n'}right is:  {b.prints}</pre>}
        {won && <><p className="my-3 text-lg">You read it, you found it, you repaired it. That is debugging.</p>{r && normalizeCode(r.code) !== normalizeCode(b.fixed) && <details className="mb-3" open={wroteAnswer(r.code, b.code, b.prints, b.fixed)}><summary className="cursor-pointer font-bold text-orange-300">You repaired it your own way. It counts! See ours</summary><OwnWay note={wroteAnswer(r.code, b.code, b.prints, b.fixed) ? 'You wrote the answer down yourself. It says the right thing today. But the program does not find it by itself any more, so the bug is only hidden.' : undefined} wanted={b.ask.why} code={b.fixed} why="Look at both. Which one would still be right if the numbers change?" /></details>}<div className="flex flex-wrap gap-2">{next ? <Btn onClick={() => { location.hash = '/debug/' + next.id; }}>Next: {next.title}<ArrowRight size={18} /></Btn> : <Btn onClick={() => { location.hash = '/debug'; }}>All done!</Btn>}</div></>}</Card>}
      {r && !won && <Card><Head>First read, then repair</Head><Quiz q={b.ask.q} a={mixed} right={at} why={b.ask.why + ' Now repair it.'} onRight={() => setRead(true)} /></Card>}
      {r && (read || won) && <Meaning e={own || won ? word : wordFor(r.r.error) ?? word} open={!won} />}
      {r && !won && !own && e && <Card><Head>What Robo stumbles over now</Head><p className="text-lg">Line {e.line}: {e.what}</p><p className="mt-1 text-zinc-300">{e.todo}</p></Card>}
      {!won && tries >= 3 && <Card><details><summary className="cursor-pointer font-bold">Three tries. Show me one way</summary><pre className="mt-3 overflow-x-auto rounded-xl bg-zinc-950 p-3 font-mono text-sm">{b.fixed}</pre></details></Card>}
    </div>
    <div className="grid min-w-0 content-start gap-3"><div className="h-[50vh]"><Suspense fallback={<p>Loading...</p>}><Editor code={code} line={own || !e ? undefined : e.line} onChange={edit} onRun={() => void go()} /></Suspense></div>
      <div className="flex flex-wrap gap-2"><Btn disabled={busy} onClick={() => void go()}><Play size={18} />{busy ? 'Working...' : 'Run it'}</Btn><Btn plain onClick={() => { edit(b.code); setR(null); }}><RotateCcw size={18} />Break it again</Btn></div><Loading /></div></div></div>;
};
