import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ExternalLink, Wrench } from 'lucide-react';
import { CHECKED, companies, NOT_READ, plan } from '../data/companies';
import { faster, ladder } from '../data/faster';
import { patterns, problems } from '../data/practice';
import { grows, speeds } from '../data/speed';
import steps from '../data/steps.json';
import { COUNTED, groups, reach, tools, type Tool } from '../data/tools';
import { mix } from '../utils/certs';
import { progress, useProgress } from '../utils/progress';
import { Bars } from './Speed';
import { Btn, Card, Code, Head, Quiz } from './ui';

const mixed = (a: string[], seed: string) => { const m = mix(a, seed); return { a: m, right: m.indexOf(a[0]) }; };
const tool = (id: string) => tools.find(t => t.id === id)!;

const One = ({ t, open }: { t: Tool; open: boolean }) => <details id={'tool-' + t.id} open={open} className="min-w-0 scroll-mt-6 rounded-2xl border border-zinc-600 bg-black p-4">
  <summary className="cursor-pointer"><b className="font-mono text-lg text-orange-200">{t.name}</b><span className="ml-3 text-zinc-300">{t.kid}</span></summary>
  <div className="mt-4 grid grid-cols-1 gap-3"><p><b className="text-orange-300">Take it when: </b>{t.when}</p><p><b className="text-orange-300">What it costs: </b>{t.cost}</p><p><b className="text-red-300">Careful: </b>{t.trap}</p>
    <div className="min-w-0"><Code>{t.code}</Code><p className="mt-2 font-mono text-sm text-green-300">says: {t.prints}</p></div>
    <p className="text-sm text-zinc-300">We saw it in {t.seen[1] < 1 ? 'fewer than 1' : `about ${t.seen[1]}`} of 100 solutions{t.seen[0] > 0 && `, and in about ${t.seen[0]} of 100 for the famous questions`}.</p>
    {t.patterns.length > 0 && <p className="flex flex-wrap gap-2">{t.patterns.map(p => <a key={p} href={'#/gym/pattern/' + p} className="rounded-lg bg-zinc-800 px-3 py-1 text-sm hover:bg-zinc-700">{patterns.find(x => x.id === p)!.name.split(':')[0]}</a>)}</p>}</div></details>;

const Reach = () => {
  const [seed, setSeed] = useState(() => String(Math.random())), list = useMemo(() => mix(reach, seed).slice(0, 8), [seed]), [at, setAt] = useState(0), [ok, setOk] = useState(false), q = list[at];
  return <Card className="border-orange-500!"><Head>Which one do you reach for?</Head>{!q ? <><p className="mb-3 text-lg">Eight done! Tomorrow again, then your hand finds them by itself.</p><Btn onClick={() => { setSeed(String(Math.random())); setAt(0); setOk(false); }}>Eight more</Btn></>
    : <><p className="mb-2 text-sm text-zinc-400">{at + 1} of {list.length}</p><Quiz key={q.q} q={q.q} {...mixed([q.right, ...q.not].map(i => tool(i).name), q.q)} why={q.why} onRight={() => { setOk(true); progress.quiz('reach-' + reach.indexOf(q)); }} />{ok && <Btn onClick={() => { setAt(at + 1); setOk(false); }}>Next<ArrowRight size={18} /></Btn>}</>}</Card>;
};

export const ToolsView = ({ id }: { id?: string }) => {
  useEffect(() => { if (id) document.getElementById('tool-' + id)?.scrollIntoView({ block: 'start' }); }, [id]);
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold sm:text-4xl"><Wrench className="mr-2 inline" />The toolbox (STL)</h1>
    <Card><div className="space-y-3 text-lg"><p>C++ comes with a big box full of finished tools. It is called the STL. In an interview you may use it, and you should: nobody wants to watch you build a hammer.</p><p>But you must know two things about every tool: <b>when to take it</b> and <b>what it costs</b>.</p></div>
      <details className="mt-3 text-zinc-300"><summary className="cursor-pointer font-bold">How do we know which ones matter?</summary><p className="mt-2">No company tells people which functions it likes best. So we counted. In {COUNTED.date} we looked through {COUNTED.all.toLocaleString('en-US')} C++ solutions for LeetCode questions that one author has published, and extra at {COUNTED.famous} very famous questions among them. Another person may write it a bit differently, so take the numbers as a hint, not as a law. The order on this page is our own advice.</p></details></Card>
    <Reach />
    {([1, 2, 3] as const).map(g => <section key={g} className="grid grid-cols-1 gap-3"><h2 className="text-xl font-bold text-orange-400">{groups[g]}</h2>{tools.filter(t => t.group === g).map(t => <One key={t.id} t={t} open={t.id === id} />)}</section>)}</div>;
};

const count = steps as unknown as Record<string, [number, number][]>;
const FasterOne = ({ id }: { id: string }) => {
  const f = faster.find(x => x.id === id)!, p = problems.find(x => x.id === id)!, next = faster[faster.indexOf(f) + 1], [step, setStep] = useState(0), quick = new Map(count[id]), slow = count['slow/' + id], rows = slow.map(([n, k]): [number, number, number?] => [n, k, quick.get(n)]).slice(-4);
  const went = slow.length > 1 ? grows[id === 'stairs' ? 6 : id === 'find' ? 2 : 4][0] : '';
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><p className="text-zinc-300"><a className="underline" href="#/faster">Make it faster</a></p><h1 className="text-3xl font-extrabold">{p.title}</h1>
    <Card><p className="text-lg">{p.ask}</p><p className="mb-3 mt-4">This answer is <b className="text-green-300">right</b>. But it is slow, about <b className="font-mono">{went}</b>.</p><Code>{f.slow}</Code></Card>
    <Card><Head>1. What hurts?</Head><Quiz q="Which work is too much here?" {...mixed(f.hurt, id + 'h')} why={f.hurtWhy} onRight={() => setStep(s => Math.max(s, 1))} /></Card>
    {step >= 1 && <Card><Head>2. What do you take instead?</Head><Quiz q="Which idea makes this work go away?" {...mixed(f.tool, id + 't')} why={f.toolWhy} onRight={() => { setStep(s => Math.max(s, 2)); progress.quiz('fast-' + id); }} /></Card>}
    {step >= 2 && <><Card className="border-green-500!"><Head>3. See the difference</Head><p className="mb-3 text-lg">We really ran both and counted the steps. On the left is how many things there were.</p><Bars rows={rows} names={['slow', `quick, ${grows[speeds[id].goal][0]}`]} /><p className="mt-4 text-xl"><b className="text-orange-300">Keep this: </b>{f.rule}</p></Card>
      <Card><Head>4. Now you</Head><p className="mb-3 text-lg">Write the quick one yourself. The gym counts your steps, too.</p><div className="mb-4"><p className="mb-2 text-sm text-zinc-400">From the toolbox:</p><span className="flex flex-wrap gap-2">{f.tools.map(t => <a key={t} href={'#/tools/' + t} className="rounded-lg bg-zinc-800 px-3 py-1 font-mono text-sm text-orange-200 hover:bg-zinc-700">{tool(t).name}</a>)}</span></div>
        <div className="flex flex-wrap gap-2"><Btn onClick={() => { location.hash = `/gym/${id}/alone`; }}>Write it<ArrowRight size={18} /></Btn>{next && <Btn plain onClick={() => { location.hash = '/faster/' + next.id; }}>Next one</Btn>}</div>
        <details className="mt-4"><summary className="cursor-pointer font-bold">Show me the quick one</summary><div className="mt-3"><Code>{p.answer}</Code></div></details></Card></>}</div>;
};
export const FasterView = ({ id }: { id?: string }) => { const done = useProgress().quiz;
  if (id && faster.some(f => f.id === id)) return <FasterOne key={id} id={id} />;
  const next = faster.find(f => !done.includes('fast-' + f.id)) ?? faster[0];
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold sm:text-4xl">Make it faster (Big O)</h1>
    <Card><div className="space-y-3 text-lg"><p>First make it work. Then make it quick. In an interview you say both out loud: "This works, and it costs O(n²). Now let me make it better."</p><p>Making it quicker is not magic. It is always the same question: <b>which work do I do again and again?</b></p></div><div className="mt-4"><Btn onClick={() => { location.hash = '/faster/' + next.id; }}>Start: {problems.find(p => p.id === next.id)!.title}<ArrowRight size={18} /></Btn></div></Card>
    <Card><Head>Six steps from slow to quick</Head><ol className="grid grid-cols-1 gap-3">{ladder.map(([a, b], i) => <li key={a} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-orange-700 font-bold">{i + 1}</span><span className="min-w-0 text-lg"><b>{a}.</b> {b}</span></li>)}</ol></Card>
    <Card><Head>What the O words mean</Head><div className="grid grid-cols-1 gap-2">{grows.map(g => <div key={g[0]} className="grid grid-cols-1 gap-1 rounded-xl bg-zinc-900 p-3 sm:grid-cols-[8rem_1fr]"><b className="font-mono text-orange-200">{g[0]}</b><span>{g[1]} {g[2]}</span></div>)}</div></Card>
    <Card><Head>{faster.length} slow answers to repair</Head><div className="grid gap-1 sm:grid-cols-2">{faster.map(f => { const p = problems.find(x => x.id === f.id)!; return <a key={f.id} href={'#/faster/' + f.id} className="rounded-lg px-2 py-2 hover:bg-zinc-800">{done.includes('fast-' + f.id) && <Check size={16} className="mr-1 inline text-green-400" aria-label="done" />}<b>{p.title}</b><span className="mt-1 block"><ToolNames ids={f.tools} /></span></a>; })}</div></Card></div>;
};
const ToolNames = ({ ids }: { ids: string[] }) => <span className="font-mono text-sm text-zinc-400">{ids.map(i => tool(i).name).join(', ')}</span>;

export const CompaniesView = () => <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold sm:text-4xl">What the big companies want</h1>
  <Card><div className="space-y-3 text-lg"><p>You do not have to guess. Many companies write down how their coding interviews work. We read their own pages on {CHECKED} and tell you in small words what is there.</p><p className="text-zinc-300">Rules change, and every team is a bit different. Before your interview, open the link and read it yourself, and ask your recruiter: which language, how long, which tools, is AI allowed?</p></div></Card>
  <Card className="border-orange-500!"><Head>So this is your plan</Head><ol className="grid grid-cols-1 gap-3">{plan.map(([what, why, to, link], i) => <li key={what} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-orange-700 font-bold">{i + 1}</span><span className="min-w-0"><b className="text-lg">{what}</b><span className="block text-zinc-300">{why}</span><a className="text-orange-300 underline" href={'#' + to}>{link}</a></span></li>)}</ol></Card>
  {companies.map(c => <Card key={c.name}><Head>{c.name}</Head><ul className="ml-5 list-disc space-y-1 text-lg">{c.facts.map(f => <li key={f}>{f}</li>)}</ul>{c.note && <p className="mt-2 text-sm text-zinc-400">{c.note}</p>}<p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">{c.links.map(([n, u]) => <a key={u} href={u} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-orange-300 underline">{n}<ExternalLink size={14} /></a>)}</p></Card>)}
  <Card><p className="text-zinc-300">{NOT_READ}</p><p className="mt-3 text-sm text-zinc-400">This site is not made by or connected to any of these companies. Their names belong to them.</p></Card></div>;
