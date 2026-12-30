import { useEffect, useState } from 'react';
import { ArrowRight, Gauge } from 'lucide-react';
import { faster } from '../data/faster';
import type { Problem } from '../data/practice';
import { grows, speeds, type Grow } from '../data/speed';
import steps from '../data/steps.json';
import { measure, type Measured } from '../utils/speed';
import { toolsIn } from '../utils/toolsin';
import { Card, Head } from './ui';

export const ToolChips = ({ code }: { code: string }) => { const t = toolsIn(code);
  return t.length ? <span className="flex flex-wrap gap-2">{t.map(x => <a key={x.id} href={'#/tools/' + x.id} className="rounded-lg bg-zinc-800 px-3 py-1 font-mono text-sm text-orange-200 hover:bg-zinc-700">{x.name}</a>)}</span> : null; };

const said = (n: number) => n.toLocaleString('en-US');
/** real step counts, side by side */
export const Bars = ({ rows, names }: { rows: [number, number, number?][]; names?: [string, string] }) => { const top = Math.max(...rows.flatMap(r => [r[1], r[2] ?? 0]));
  return <div className="grid gap-2" role="table" aria-label="Steps">{rows.map(([n, a, b]) => <div key={n} role="row" className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-sm"><span role="cell" className="font-mono text-zinc-300">{said(n)}</span><span role="cell" className="min-w-0">
    <span className="flex items-center gap-2"><span className="h-3 shrink-0 rounded bg-orange-500" style={{ width: `${Math.max(1, (a / top) * 60)}%` }} /><span className="font-mono">{said(a)}</span></span>
    {b !== undefined && <span className="mt-1 flex items-center gap-2"><span className="h-3 shrink-0 rounded bg-green-500" style={{ width: `${Math.max(1, (b / top) * 60)}%` }} /><span className="font-mono text-green-200">{said(b)}</span></span>}</span></div>)}
    {names && <p className="text-sm"><span className="mr-2 inline-block size-3 rounded bg-orange-500" />{names[0]}<span className="ml-5 mr-2 inline-block size-3 rounded bg-green-500" />{names[1]}</p>}</div>; };

const ours = (id: string) => new Map((steps as unknown as Record<string, [number, number][]>)[id] ?? []);
/** first guess, then see: what does the learner's own code cost? */
export const HowFast = ({ p, code }: { p: Problem; code: string }) => {
  const s = speeds[p.id], [m, setM] = useState<Measured | null | undefined>(undefined), [guess, setGuess] = useState<Grow | null>(null);
  useEffect(() => { if (!s) return; let on = true; void measure(p, code).catch(() => null).then(x => { if (on) setM(x); }); return () => { on = false; }; }, [p, code, s]);
  if (!s) return null;
  if (m === null) return <Card><Head>What does yours cost?</Head><p className="text-lg">Our step counter can not read this code, it is written in a special way. So count yourself: which loops stand inside each other? The usual way costs {p.cost}.</p></Card>;
  const can: Grow[] = s.small ? [0, 2, 4, 6] : [1, 2, 3, 4];
  const best = ours(p.id), rows = m?.points.map(([n, k]): [number, number, number?] => [n, k, best.get(n)]), last = rows?.filter(r => r[2]).at(-1), times = last ? last[1] / last[2]! : 1;
  const good = !!m && m.grow <= s.goal, near = !!m && m.grow === 3 && s.goal === 2, card = faster.find(f => f.id === p.id);
  return <Card className={guess === null || !m ? 'border-orange-500!' : good ? 'border-green-500!' : 'border-orange-500!'}><Head><Gauge size={18} className="mr-2 inline" />How fast is yours?</Head>
    {guess === null ? <><p className="mb-3 text-lg">It is right. Now the question every interviewer asks: <b>what does it cost?</b> Look at your loops and guess. n is the number of things.</p><div className="flex flex-wrap gap-2">{can.map(g => <button key={g} onClick={() => setGuess(g)} className="rounded-xl border border-zinc-600 bg-zinc-900 px-4 py-2 font-mono text-lg hover:bg-zinc-800">{grows[g][0]}</button>)}</div></>
      : !m ? <p role="status" className="text-lg">Counting the steps of your code...</p>
      : <div role="status" className="grid grid-cols-1 gap-4"><p className="text-lg">{guess === m.grow ? <b className="text-green-300">Your guess was right! </b> : <>You said {grows[guess][0]}. </>}We ran your code and counted: it grows like <b className="font-mono text-orange-200">{grows[m.grow][0]}</b>. {grows[m.grow][1]} {grows[m.grow][2]}</p>
        <div><p className="mb-2 text-sm text-zinc-400">How many things, and how many steps your code took:</p><Bars rows={rows!.slice(-5)} names={['yours', 'the usual way']} />{m.capped && <p className="mt-2 text-sm">After that we stopped it. It was more than 4 million steps.</p>}</div>
        {good ? <p className="text-lg"><b className="text-green-300">{m.grow < s.goal ? 'Wow, that grows even slower than the usual way!' : 'That is as good as the usual best way.'}</b> {times > 4 ? `It takes about ${Math.round(times)} times as many steps as ours, but it grows the same. In Big O that counts as equal.` : 'In an interview, say it before they ask.'} {s.best && m.grow >= s.goal && s.best}</p>
          : near ? <p className="text-lg"><b className="text-green-300">Very close!</b> O(n log n) is nearly always quick enough to pass. But they will ask: can you do it in O(n)? Think about this: {p.plan[2]}</p>
          : <div className="grid grid-cols-1 gap-3"><p className="text-lg"><b className="text-orange-300">Right, and it counts! But there is a quicker way: {grows[s.goal][0]}.</b> With many things, a real test would say Time Limit Exceeded.</p><p className="text-lg"><b className="text-orange-300">What hurts: </b>{p.plan[2]}</p><div><p className="mb-2">These tools could help:</p><ToolChips code={p.answer} /></div><p className="text-lg">Change your code and run it again. This box counts again, too.</p>{card && <a className="inline-flex items-center gap-2 text-orange-300 underline" href={'#/faster/' + p.id}>Show me step by step how to make this one faster<ArrowRight size={16} /></a>}</div>}
        <details><summary className="cursor-pointer font-bold">And how much room?</summary><p className="mt-2 text-lg">Time is only half of the answer. Room means: how many extra boxes did you make? The usual way: {p.cost}. If you used a map or a second row, that is O(n) room. A few single boxes are O(1).</p></details></div>}</Card>;
};
