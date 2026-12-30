import { useState } from 'react';
import { ArrowRight, Dumbbell } from 'lucide-react';
import { pairs, type Corner } from '../data/patterns';
import { patterns, spots } from '../data/practice';
import { mix } from '../utils/certs';
import { day, progress, useProgress } from '../utils/progress';
import { Btn, Card, Code, Head } from './ui';

const pat = (id: string) => patterns.find(p => p.id === id)!, short = (id: string) => pat(id).name.split(':')[0];
const Marked = ({ q, clue }: { q: string; clue: string }) => { const i = q.indexOf(clue); return i < 0 ? <>{q}</> : <>{q.slice(0, i)}<mark className="rounded bg-orange-700 px-1 text-white">{clue}</mark>{q.slice(i + clue.length)}</>; };

/** choose one pattern, one try, then the reason */
const Which = ({ ids, right, why, onPick }: { ids: string[]; right: string; why: string; onPick?: (ok: boolean) => void }) => {
  const [pick, setPick] = useState<string | null>(null);
  return <><div className="grid gap-2">{ids.map(id => <button key={id} disabled={pick !== null} onClick={() => { setPick(id); onPick?.(id === right); }} className={`rounded-xl border px-4 py-3 text-left ${pick === null ? 'border-zinc-600 bg-zinc-900 hover:bg-zinc-800' : id === right ? 'border-green-500 bg-green-950' : id === pick ? 'border-red-500 bg-red-950' : 'border-zinc-700 bg-zinc-900 text-zinc-400'}`}><b className="block text-lg">{short(id)}</b><span className="text-zinc-300">{pat(id).job}</span></button>)}</div>
    <p aria-live="polite" className="mt-3 text-lg">{pick !== null && <><b className={pick === right ? 'text-green-300' : 'text-red-300'}>{pick === right ? 'Yes! ' : `It is ${short(right)}. `}</b>{why}</>}</p></>;
};

/** inside a lesson: this is the question type you can solve now */
export const CornerCard = ({ c }: { c: Corner }) => { const [seen, setSeen] = useState(false);
  return <Card className="border-orange-500!"><Head>Pattern corner</Head><p className="mb-4 text-lg">{c.say}</p>
    <div className="rounded-xl bg-zinc-900 p-4"><p className="mb-1 text-sm text-orange-300">In an interview it sounds like this</p><p className="mb-3 text-lg font-bold">{seen ? <Marked q={c.q} clue={c.clue} /> : c.q}</p><p className="mb-2">Which pattern is that?</p><Which ids={mix([c.pattern, ...c.not], c.q)} right={c.pattern} why={c.why} onPick={ok => { setSeen(true); progress.pattern(c.pattern, ok); }} /></div>
    {seen && <div className="mt-4 space-y-3"><p><b className="text-orange-300">Words that whisper it: </b>{pat(c.pattern).clues}</p><p className="font-bold">The shape to know by heart</p><Code>{pat(c.pattern).shape}</Code><a className="inline-flex items-center gap-2 text-orange-300 underline" href={'#/gym/pattern/' + c.pattern}>Watch it move and try it<ArrowRight size={16} /></a></div>}</Card>; };

type Item = { kind: 'spot'; id: string; n: number } | { kind: 'pair'; n: number; k: number } | { kind: 'shape'; id: string; hide: number[] };
/** today's round: patterns that are due or new first, always mixed */
const round = (due: (id: string) => number): Item[] => {
  const seed = String(Math.random()), ids = mix(patterns.filter(p => p.id !== 'stdin').map(p => p.id), seed).sort((a, b) => due(a) - due(b)), out: Item[] = [];
  for (const id of ids.slice(0, 5)) { const all = spots.map((s, n) => ({ s, n })).filter(x => x.s.pattern === id); if (all.length) out.push({ kind: 'spot', id, n: mix(all, seed + id)[0].n }); }
  if (pairs.length) for (const n of mix(pairs.map((_, i) => i), seed + 'p').slice(0, 3)) out.push({ kind: 'pair', n, k: Math.floor(Math.random() * pairs[n].ask.length) });
  const hard = ids.slice(0, 2).map((id): Item => { const lines = pat(id).shape.split('\n'), can = lines.map((l, i) => ({ l, i })).filter(x => x.l.replace(/[\s{}]/g, '').length > 4).map(x => x.i); return { kind: 'shape', id, hide: mix(can, seed + id).slice(0, 2).sort((a, b) => a - b) }; });
  return [...mix(out, seed), ...hard];
};
const same = (a: string, b: string) => a.replace(/\/\/.*/, '').replace(/[\s{}]/g, '') === b.replace(/\/\/.*/, '').replace(/[\s{}]/g, '');

const Shape = ({ id, hide, onDone }: { id: string; hide: number[]; onDone: (ok: boolean) => void }) => {
  const lines = pat(id).shape.split('\n'), [got, setGot] = useState<Record<number, string>>({}), [shown, setShown] = useState(false), [said, setSaid] = useState<boolean | null>(null);
  const all = hide.every(i => same(got[i] ?? '', lines[i])), wrote = hide.every(i => (got[i] ?? '').trim()), tell = (ok: boolean) => { setSaid(ok); onDone(ok); };
  return <><p className="mb-1 text-xl font-bold">{short(id)}: write the missing lines from memory</p><p className="mb-3 text-zinc-300">{pat(id).kid}</p>
    <div className="overflow-x-auto rounded-xl border border-zinc-700 bg-zinc-950 p-4 font-mono text-sm leading-8">{lines.map((l, i) => hide.includes(i) ? <div key={i}><input aria-label={`Line ${i + 1}`} disabled={shown} value={got[i] ?? ''} onChange={e => setGot({ ...got, [i]: e.target.value })} spellCheck={false} autoCapitalize="none" autoComplete="off" style={{ marginLeft: `${/^\s*/.exec(l)![0].length}ch` }} className={`w-4/5 rounded border bg-zinc-900 px-2 py-0.5 ${!shown ? 'border-orange-500' : same(got[i] ?? '', l) ? 'border-green-500' : 'border-red-500'}`} />{shown && !same(got[i] ?? '', l) && <pre className="text-green-300">{l}</pre>}</div> : <pre key={i}>{l || ' '}</pre>)}</div>
    {!shown ? <div className="mt-3"><Btn onClick={() => { setShown(true); if (all || !wrote) tell(all); }}>Compare</Btn></div> : <div aria-live="polite" className="mt-3 text-lg">{all ? <b className="text-green-300">Exactly! Your fingers know it.</b> : said === null ? <><p className="mb-3">The green line is ours. There is more than one way to write it. Read both out loud: does yours do the same?</p><div className="flex flex-wrap gap-2"><Btn onClick={() => tell(true)}>Yes, mine does the same</Btn><Btn plain onClick={() => tell(false)}>No, not yet</Btn></div></> : said ? <p><b className="text-green-300">Then it counts!</b> Remember our way, too. You will see it often.</p> : <p>Say out loud what the green line does. It comes back soon.</p>}</div>}</>;
};

export const PatternDrill = () => {
  const p = useProgress(), [list, setList] = useState<Item[] | null>(null), [at, setAt] = useState(0), [did, setDid] = useState(false), [ok, setOk] = useState(0);
  const due = (id: string) => (p.pats[id] ? (p.pats[id].due <= day() ? 1 : 2 + p.pats[id].box) : 0), all = patterns.filter(x => x.id !== 'stdin');
  const start = () => { setList(round(due)); setAt(0); setOk(0); setDid(false); }, done = (id: string | null, good: boolean) => { setDid(true); if (good) setOk(ok + 1); if (id) progress.pattern(id, good); };
  const it = list?.[at];
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">Pattern training</h1>
    {!list ? <><Card><div className="space-y-3 text-lg"><p>In an interview nobody tells you which tool to take. You have to smell it. That does not come from reading, it comes from doing it often, a little every day, all mixed up.</p><p>One round is about 10 tasks and takes 5 to 8 minutes: <b>which pattern is it</b>, <b>this one or that one</b>, and <b>write the shape from memory</b>. What you miss comes back sooner.</p></div><div className="mt-4"><Btn onClick={start}><Dumbbell size={18} />Start today's round</Btn></div></Card>
      <Card><Head>How well each one sits</Head><div className="grid gap-2 sm:grid-cols-2">{all.map(x => { const b = p.pats[x.id]?.box; return <a key={x.id} href={'#/gym/pattern/' + x.id} className="rounded-lg px-2 py-1.5 hover:bg-zinc-800"><span className="flex justify-between gap-2"><b>{short(x.id)}</b><span className="shrink-0 text-sm text-zinc-400">{b === undefined ? 'new' : b >= 3 ? 'sits' : 'growing'}</span></span><span className="mt-1 block h-2 rounded bg-zinc-800"><span className={`block h-2 rounded ${b !== undefined && b >= 3 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${b === undefined ? 0 : (b + 1) * 20}%` }} /></span></a>; })}</div></Card></>
      : !it ? <Card><p className="text-2xl font-bold">{ok} of {list.length} right</p><p className="my-3 text-lg">{ok >= list.length - 1 ? 'Wow. Come back tomorrow, and it stays in your head.' : 'Good training! What you missed is first in line next time. Come back tomorrow: a little every day beats a lot once.'}</p><div className="flex flex-wrap gap-2"><Btn onClick={start}>One more round</Btn><Btn plain onClick={() => { location.hash = '/gym'; }}>To the interview gym</Btn></div></Card>
      : <Card><p className="mb-3 text-sm text-zinc-400">{at + 1} of {list.length}</p><div key={at}>
        {it.kind === 'spot' && (() => { const s = spots[it.n], ids = mix([s.pattern, ...mix(all.filter(x => x.id !== s.pattern && !pairs.some(q => (q.a === s.pattern && q.b === x.id) || (q.b === s.pattern && q.a === x.id))).map(x => x.id), s.q + at).slice(0, 3)], s.q); return <><p className="mb-2 text-xl font-bold">{did ? <Marked q={s.q} clue={s.clue} /> : s.q}</p><p className="mb-4 text-zinc-300">For example: {s.example}</p><Which ids={ids} right={s.pattern} why={s.because} onPick={g => done(s.pattern, g)} /></>; })()}
        {it.kind === 'pair' && (() => { const q = pairs[it.n], [text, r, why] = q.ask[it.k], right = r === 'a' ? q.a : q.b; return <><p className="mb-1 text-sm text-orange-300">This one or that one?</p><p className="mb-4 text-xl font-bold">{text}</p><Which ids={[q.a, q.b]} right={right} why={why} onPick={g => done(right, g)} />{did && <p className="mt-3 rounded-xl bg-zinc-900 p-3 text-lg"><b className="text-orange-300">How to tell them apart: </b>{q.tell}</p>}</>; })()}
        {it.kind === 'shape' && <Shape id={it.id} hide={it.hide} onDone={g => done(null, g)} />}</div>
        {did && <div className="mt-4"><Btn onClick={() => { setDid(false); setAt(at + 1); }}>{at + 1 < list.length ? 'Next' : 'Finish'}<ArrowRight size={18} /></Btn></div>}</Card>}
  </div>;
};
