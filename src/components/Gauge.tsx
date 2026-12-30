import { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { areas, levelNow, levelOf, levels, nextUp, share, shown, stateOf, wholeList, type Got, type State } from '../data/gauge';
import { names } from '../data/courses';
import { draft, progress, useProgress, type GaugeResult } from '../utils/progress';
import { Btn, Card, Code, Head } from './ui';

const LOOK: Record<State, [string, string]> = { solid: ['Solid', 'bg-green-900 text-green-200'], rusty: ['Rusty', 'bg-orange-900 text-orange-200'], new: ['Start fresh', 'bg-red-950 text-red-200'], later: ['Not asked yet', 'bg-zinc-700 text-zinc-200'] };
/** mixes the answers, always the same way for one question in one visit */
const luck = (s: string) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; };
const half = (): { got: Got; py: boolean } | null => { try { return JSON.parse(draft.get('gauge', 'null')); } catch { return null; } };

export const GaugeView = () => {
  const saved = useProgress().gauge;
  const [open] = useState(half);
  const [got, setGot] = useState<Got | null>(null), [py, setPy] = useState(open?.py ?? saved?.py ?? false);
  const up = got && nextUp(got), key = up ? `${up[0].id}-${up[1]}` : '';
  const q = up?.[0].qs[up[1]];
  const [seed] = useState(() => String(Math.random())), [ready, setReady] = useState(0);
  const mixed = [0, 1, 2].sort((a, b) => luck(seed + key + a) - luck(seed + key + b));
  const keep = (g: Got, end = false) => {
    if (nextUp(g) && !end) { setGot(g); draft.set('gauge', JSON.stringify({ got: g, py })); return; }
    draft.set('gauge', null); setGot(null); progress.gauge(g, py);
    document.querySelector('main')?.scrollTo(0, 0);
  };
  const lv = up ? levelOf(up[0]) : 0;
  const begin = (g: Got) => { const n = nextUp(g); setReady(n ? levelOf(n[0]) : 0); setGot(g); };

  if (up && got && lv > ready) { const s = Math.round(share(lv - 1, got) * 100);
    return <div className="mx-auto max-w-3xl"><h1 className="mb-5 text-3xl font-extrabold">{levels[lv - 1].name}: done!</h1>
      <Card><p className="text-2xl font-bold">{s}% right</p><p className="my-3 text-lg">{s >= 70 ? `That level is yours. Next comes ${levels[lv].name}. It gets harder now!` : `This is where your rust is. The next level, ${levels[lv].name}, is harder. You can stop here and get your list, or go on out of curiosity.`}</p>
        <div className="flex flex-wrap gap-2"><Btn plain={s < 70} onClick={() => setReady(lv)}>Go on to {levels[lv].name}<ArrowRight size={18} /></Btn><Btn plain={s >= 70} onClick={() => keep(got, true)}>Stop here and show my list</Btn></div></Card></div>; }

  if (up && q) { const at = areas.indexOf(up[0]);
    return <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-extrabold">Where am I?</h1>
      <div className="my-4 h-2 rounded bg-zinc-900" role="progressbar" aria-valuenow={at} aria-valuemin={0} aria-valuemax={areas.length} aria-label="Topics done"><div className="h-2 rounded bg-orange-500" style={{ width: `${((at + up[1] / 3) / areas.length) * 100}%` }} /></div>
      <Card><p className="mb-3 text-sm text-zinc-400"><b className="text-orange-300">{levels[lv].name}</b> · topic {at + 1} of {areas.length}: {up[0].name}</p>
        <p className="mb-3 text-xl">{q.q ?? 'What does this say?'}</p>{q.code && <Code>{shown(q)}</Code>}
        <div className="mt-4 grid gap-2">{mixed.map(i => <button key={key + i} onClick={() => keep({ ...got, [key]: i === 0 })} className="rounded-xl border border-zinc-600 bg-zinc-900 px-4 py-3 text-left text-lg hover:bg-zinc-800">{q.a[i]}</button>)}
          <button onClick={() => keep({ ...got, [key]: false })} className="rounded-xl border border-dashed border-zinc-500 px-4 py-3 text-left text-lg text-zinc-300 hover:bg-zinc-800">I do not know (any more)</button></div>
        <p className="mt-4 text-zinc-400">Do not guess. "I do not know" gives you a better plan.</p></Card>
      <div className="mt-4"><Btn plain onClick={() => keep(got!, true)}>Stop here and show my list</Btn></div>
    </div>; }

  if (saved) return <Result r={saved} again={() => begin({})} />;
  return <div className="mx-auto max-w-3xl">
    <h1 className="mb-5 text-3xl font-extrabold">Where am I?</h1>
    <Card><div className="space-y-3 text-lg"><p>Did you learn some C++ before? Took a break? Did another language for a while? Then you do not have to start at zero. Let us see what is still in your head.</p>
      <p>It climbs from {levels.map(l => l.name).join(' to ')}. {areas.length} topics, 2 or 3 short questions each, and you can stop after every level. The whole climb takes about 20 to 25 minutes. No clock, and you can close it and go on later.</p><p>At the end you get a list: what is solid, what is rusty, and what to look at first.</p><p className="text-zinc-300">Brand new to coding? Skip this and <a className="text-orange-300 underline" href="#/learn/lesson-1">start with lesson 1</a>.</p>
      <label className="flex items-center gap-3 rounded-xl bg-zinc-900 p-3"><input type="checkbox" checked={py} onChange={e => setPy(e.target.checked)} className="size-5 accent-orange-600" />I come from Python. Show me what is different in C++.</label></div>
      <div className="mt-4 flex flex-wrap gap-2">{open && <Btn onClick={() => begin(open.got)}>Go on where I stopped<ArrowRight size={18} /></Btn>}<Btn plain={!!open} onClick={() => begin({})}>Start<ArrowRight size={18} /></Btn></div></Card>
  </div>;
};

const Result = ({ r, again }: { r: GaugeResult; again: () => void }) => {
  const p = useProgress();
  const all = areas.map(a => ({ a, s: stateOf(a, r.got) }));
  const at = levelNow(r.got), name = (n: number) => levels[Math.min(n, levels.length - 1)].name;
  const count = (s: State) => all.filter(x => x.s === s).length;
  const todo = wholeList(r.got), left = todo.filter(l => p.revisit.includes(l));
  const known = all.filter(x => x.s === 'solid').flatMap(x => x.a.lessons).filter(l => !p.done.includes(l));
  const misses = all.flatMap(({ a }) => a.qs.map((q, i) => ({ q, a, id: `${a.id}-${i}` }))).filter(x => r.got[x.id] === false);
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5">
    <h1 className="text-3xl font-extrabold">Where you are</h1>
    <Card><p className="text-lg text-zinc-300">Your level</p><p className="mb-1 text-4xl font-extrabold text-orange-400">{name(at)}</p><p className="mb-4 text-lg">{at >= levels.length ? 'You passed all four levels!' : at === 0 ? 'Everybody starts here. Get the first level right, and the rest stands on it.' : `You passed ${levels.slice(0, at).map(l => l.name).join(' and ')}. ${levels[at].name} is what you are working on now.`}</p>
      <div className="mb-4 grid gap-2">{levels.map((l, i) => { const seen = all.some(x => levelOf(x.a) === i && x.s !== 'later'), s = Math.round(share(i, r.got) * 100);
        return <div key={l.name} className="grid grid-cols-[8rem_1fr_4rem] items-center gap-3"><b>{l.name}</b><div className="h-3 rounded bg-zinc-800"><div className={`h-3 rounded ${s >= 70 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${s}%` }} /></div><span className="text-right text-zinc-300">{seen ? s + '%' : 'later'}</span></div>; })}</div>
      <p className="text-xl font-bold">{count('solid')} solid, {count('rusty')} rusty, {count('new')} to start fresh</p>
      <p className="mt-2 text-lg">{!count('rusty') && !count('new') ? 'Nothing you were asked is rusty! Your next step is the interview gym.' : at === 0 && count('new') >= count('solid') ? 'Most of it is new or gone, and that is okay. Go from the top, one lesson after the other.' : 'You do not need to start again. Only polish what is on your list. Rust comes off much faster than learning it new.'}</p>
      <p className="mt-2 text-sm text-zinc-400">From {r.date}.{r.before !== undefined && ` The time before: ${name(r.before)}.`} A few questions can not see everything. If a "solid" topic feels strange, look at it anyway.</p></Card>
    {todo.length > 0 && <Card className="border-orange-500!"><Head>Your list, in this order</Head>
      {left.length === 0 ? <p className="text-lg text-green-300">You did the whole list! Take the test again and see.</p> : <><p className="mb-3 text-lg">{left.length} of {todo.length} to go. They also have an orange arrow in the menu until you finish them.</p>
        <Btn onClick={() => { location.hash = '/learn/' + left[0]; }}>Start with: {names[left[0]]}<ArrowRight size={18} /></Btn></>}
      <ol className="mt-4 grid gap-1 sm:grid-cols-2">{todo.map(l => <li key={l}><a href={'#/learn/' + l} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-zinc-800">{p.revisit.includes(l) ? <RotateCcw size={16} className="shrink-0 text-orange-400" aria-label="to do" /> : <Check size={16} className="shrink-0 text-green-400" aria-label="done" />}{names[l]}</a></li>)}</ol></Card>}
    <Card><Head>Topic by topic</Head><div className="grid gap-3">{all.map(({ a, s }) => <div key={a.id} className="rounded-xl bg-zinc-900 p-3"><p className="text-sm text-zinc-400">{levels[levelOf(a)].name}</p><div className="flex items-center justify-between gap-3"><b className="text-lg">{a.name}</b><span className={`shrink-0 rounded-lg px-3 py-1 text-sm font-bold ${LOOK[s][1]}`}>{LOOK[s][0]}</span></div>
      {a.teach && (s === 'rusty' || s === 'new') && <><p className="mt-2 text-zinc-200"><b className="text-orange-300">In short: </b>{a.teach}</p>{a.links ? <p className="mt-2 flex flex-wrap gap-3">{a.links.map(([n, h]) => <a key={h} className="text-orange-300 underline" href={'#' + h}>{n}</a>)}</p> : <p className="mt-1 text-sm text-zinc-400">There is no full lesson for this one yet.</p>}</>}
      {r.py && (s === 'rusty' || s === 'new') && <p className="mt-2 text-zinc-200"><b className="text-orange-300">Coming from Python: </b>{a.py}</p>}</div>)}</div>
      {!r.py && <div className="mt-3"><Btn plain onClick={() => progress.python()}>I come from Python, show me the differences</Btn></div>}</Card>
    {misses.length > 0 && <Card><details><summary className="cursor-pointer text-lg font-bold">What you missed, and why ({misses.length})</summary><div className="mt-4 grid grid-cols-1 gap-5">{misses.map(({ q, id }) => <div key={id} className="border-b border-zinc-800 pb-4"><p className="mb-2 text-lg">{q.q ?? 'What does this say?'}</p>{q.code && <Code>{shown(q)}</Code>}<p className="mt-2 text-lg"><b className="text-green-300">{q.a[0]}</b>. {q.why}</p>{q.lesson && <a className="text-orange-300 underline" href={'#/learn/' + q.lesson}>{names[q.lesson]}</a>}</div>)}</div></details></Card>}
    <Card><Head>Now check your fingers</Head><p className="mb-3 text-lg">Knowing the answer when you see it is easier than typing it yourself. After a break, the typing is what is rusty. Try these three from an empty page. If you get stuck, that is good to know, too!</p>
      <div className="flex flex-wrap gap-2">{([['hr-sum', 'Read and add numbers'], ['twins', 'Is there a twin?'], ['find', 'Binary search']] as const).map(([id, n]) => <Btn key={id} plain onClick={() => { location.hash = `/gym/${id}/alone`; }}>{p.gym[id] && <Check size={18} className="text-green-400" />}{n}</Btn>)}</div></Card>
    <Card><div className="flex flex-wrap gap-2">{known.length > 0 && <Btn plain onClick={() => progress.know(known)}><Check size={18} />Tick off the {known.length} lessons I know</Btn>}<Btn plain onClick={again}><RotateCcw size={18} />Take the test again</Btn></div></Card>
  </div>;
};
