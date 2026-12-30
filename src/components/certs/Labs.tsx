import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Check, CheckCircle, Circle, RotateCcw } from 'lucide-react';
import type { ExamFacts } from '../../data/certs/exams';
import type { Lab } from '../../data/certs/types';
import { mix } from '../../utils/certs';
import { progress, useProgress } from '../../utils/progress';
import { Btn, Card, Head, Tick } from '../ui';
import { Ask } from './Ask';

const KIND = { order: 'Put in order', match: 'Find the partner', shell: 'Type commands' };
type Of<K> = Extract<Lab, { kind: K }>;
interface Play<K> { lab: Of<K>; seed: string; exam?: boolean; done: (share: number) => void }
const right = 'border-green-500 bg-green-950', wrong = 'border-red-500 bg-red-950', plain = 'border-zinc-600 bg-zinc-900';

const Order = ({ lab, seed, exam, done }: Play<'order'>) => {
  const [list, setList] = useState(() => { const m = mix(lab.steps.map((_, i) => i), seed); return m.every((x, i) => x === i) ? m.reverse() : m; }), [shown, setShown] = useState(false);
  const move = (i: number, by: number) => { const l = [...list]; [l[i], l[i + by]] = [l[i + by], l[i]]; setList(l); setShown(false); };
  const good = list.filter((x, i) => x === i).length;
  return <><ol className="mb-4 grid gap-2">{list.map((s, i) => <li key={s} className={`flex items-center gap-3 rounded-xl border p-2 pl-4 ${shown && !exam ? (s === i ? right : wrong) : plain}`}><b className="w-6 text-zinc-400">{i + 1}</b><span className="flex-1 text-lg"><Tick>{lab.steps[s]}</Tick></span>
    <button aria-label={`Move up: ${lab.steps[s]}`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg bg-zinc-800 p-2 hover:bg-zinc-700 disabled:opacity-30"><ArrowUp size={18} /></button><button aria-label={`Move down: ${lab.steps[s]}`} disabled={i === list.length - 1} onClick={() => move(i, 1)} className="rounded-lg bg-zinc-800 p-2 hover:bg-zinc-700 disabled:opacity-30"><ArrowDown size={18} /></button></li>)}</ol>
    <Btn onClick={() => { setShown(true); done(good / list.length); }}>{exam ? 'Save my order' : 'Check'}</Btn>{shown && !exam && good < list.length && <p aria-live="polite" className="mt-3 text-lg">{good} of {list.length} are in the right place. Move the red ones.</p>}</>;
};

const Match = ({ lab, seed, exam, done }: Play<'match'>) => {
  const [pick, setPick] = useState<Record<string, string>>({}), [shown, setShown] = useState(false);
  const [items] = useState(() => mix(lab.items, seed)), [choices] = useState(() => mix(lab.choices, seed + 'c'));
  const good = items.filter(([a, b]) => pick[a] === b).length;
  return <><div className="mb-4 grid gap-2">{items.map(([a, b]) => <label key={a} className={`grid items-center gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_16rem] ${shown && !exam ? (pick[a] === b ? right : wrong) : plain}`}><span className="text-lg"><Tick>{a}</Tick></span>
    <select value={pick[a] ?? ''} onChange={ev => { setPick({ ...pick, [a]: ev.target.value }); setShown(false); }} className="w-full min-w-0 rounded-lg border border-zinc-500 bg-zinc-800 p-2 text-base"><option value="">Choose...</option>{choices.map(c => <option key={c}>{c}</option>)}</select></label>)}</div>
    <Btn disabled={items.some(([a]) => !pick[a])} onClick={() => { setShown(true); done(good / items.length); }}>{exam ? 'Save my choices' : 'Check'}</Btn>{shown && !exam && good < items.length && <p aria-live="polite" className="mt-3 text-lg">{good} of {items.length} are right. Change the red ones.</p>}</>;
};

const Shell = ({ lab, seed, exam, done }: Play<'shell'>) => {
  const [lines, setLines] = useState<[string, string][]>([]), [text, setText] = useState(''), [ready, setReady] = useState(false), [choice, setChoice] = useState<number>();
  const send = (ev: FormEvent) => { ev.preventDefault(); const cmd = text.trim().replace(/\s+/g, ' '); if (!cmd) return; setText(''); if (cmd.toLowerCase() === 'clear' || cmd.toLowerCase() === 'cls') return setLines([]);
    const known = lab.says[cmd.toLowerCase()]; setLines([...lines, [cmd, cmd.toLowerCase() === 'help' ? 'You can use:\n' + Object.keys(lab.says).map(c => '  ' + c).join('\n') : known ?? `Nothing here for "${cmd}". Type help to see what you can use.`]]); };
  return <><div className="mb-4 overflow-x-auto rounded-xl border border-zinc-700 bg-zinc-950 p-4 font-mono text-sm leading-relaxed">
    <p className="mb-2 font-sans text-zinc-400">Type <b className="text-orange-200">help</b> to see what you can use here.</p>
    {lines.map(([c, out], i) => <div key={i} className="mb-2"><p className="text-orange-200">{lab.prompt} {c}</p><pre className="whitespace-pre text-zinc-100">{out}</pre></div>)}
    <form onSubmit={send} className="flex items-center gap-2"><span className="shrink-0 text-orange-200">{lab.prompt}</span><input aria-label="Command" value={text} onChange={ev => setText(ev.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-zinc-600" placeholder="type a command, then Enter" /><button className="rounded bg-zinc-800 px-3 py-1 font-sans hover:bg-zinc-700">Enter</button></form></div>
    {ready ? <Ask q={lab.ask} seed={seed} {...(exam ? { chosen: choice, choose: (i: number) => { setChoice(i); done(i === 0 ? 1 : 0); } } : { onPick: (ok: boolean) => done(ok ? 1 : 0) })} /> : <Btn disabled={!lines.length} onClick={() => setReady(true)}>I found something<ArrowRight size={18} /></Btn>}</>;
};

export const LabPlay = ({ lab, ...p }: { lab: Lab; seed: string; exam?: boolean; done: (share: number) => void }) =>
  lab.kind === 'order' ? <Order lab={lab} {...p} /> : lab.kind === 'match' ? <Match lab={lab} {...p} /> : <Shell lab={lab} {...p} />;

export const LabList = ({ e, labs }: { e: ExamFacts; labs: Lab[] }) => {
  const done = useProgress().certs.labs;
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">{e.name}: labs</h1><p className="text-lg text-zinc-200">The real exam often starts with practical tasks: "do it", not "click A". Here you practice that. Nothing can break, so just try.</p>
    <Card><div className="grid gap-1">{labs.map(l => <a key={l.id} href={`#/certs/${e.id}/labs/${l.id}`} className="flex items-center gap-3 rounded-lg px-2 py-3 text-lg hover:bg-zinc-800">{done.includes(`${e.id}/${l.id}`) ? <CheckCircle size={18} className="shrink-0 text-green-400" aria-label="done" /> : <Circle size={18} className="shrink-0 text-zinc-500" />}<span className="flex-1">{l.name}</span><span className="text-sm text-zinc-400">{KIND[l.kind]}</span></a>)}</div></Card></div>;
};

export const LabPage = ({ e, lab, next }: { e: ExamFacts; lab: Lab; next?: string }) => {
  const [round, setRound] = useState(0), [share, setShare] = useState<number | null>(null);
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><div><p className="text-zinc-300">{e.name} · {KIND[lab.kind]}</p><h1 className="text-3xl font-extrabold">{lab.name}</h1></div>
    <Card><Head>Your task</Head><p className="mb-4 text-lg"><Tick>{lab.task}</Tick></p><LabPlay key={round} lab={lab} seed={lab.id + round} done={s => { setShare(s); if (s === 1) progress.certLab(`${e.id}/${lab.id}`); }} /></Card>
    {share === 1 && <Card className="border-green-500!"><p className="mb-2 flex items-center gap-2 text-xl font-bold"><Check className="text-green-400" />Done!</p><p className="text-lg"><Tick>{lab.why}</Tick></p></Card>}
    <Card><p className="mb-3 text-zinc-300">Belongs to: {lab.codes.map((c, i) => <span key={c}>{i > 0 && ', '}<a className="text-orange-300 underline" href={`#/certs/${e.id}/${c}`}>lesson {c}</a></span>)}</p><div className="flex flex-wrap gap-2">{next && <Btn plain={share !== 1} onClick={() => { location.hash = `/certs/${e.id}/labs/${next}`; }}>Next lab<ArrowRight size={18} /></Btn>}<Btn plain onClick={() => { setRound(round + 1); setShare(null); }}><RotateCcw size={18} />Start this one again</Btn></div></Card></div>;
};
