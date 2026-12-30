import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { mix, ports, randomNet, type Net } from '../../utils/certs';
import { progress } from '../../utils/progress';
import { Btn, Card, Head } from '../ui';

interface PortQ { row: typeof ports[0]; byPort: boolean; a: string[] }
const portQ = (not?: string): PortQ => {
  const list = ports.filter(p => p[0] !== not), row = list[Math.floor(Math.random() * list.length)], byPort = Math.random() < 0.5, side = byPort ? 0 : 1;
  const others = [...new Set(mix(ports.filter(p => p[1] !== row[1]).map(p => p[side]), String(Math.random())))].slice(0, 3);
  return { row, byPort, a: mix([row[side], ...others], String(Math.random())) };
};
export const PortTrainer = () => {
  const [q, setQ] = useState(portQ), [pick, setPick] = useState<string | null>(null), [n, setN] = useState([0, 0]);
  const want = q.row[q.byPort ? 0 : 1];
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">Port trainer</h1><p className="text-lg text-zinc-200">A port is a door number. The address finds the house, the port finds the right door. Do a few every day until you do not have to think.</p>
    <Card><p className="mb-4 text-2xl font-bold">{q.byPort ? <>Who lives behind door <span className="text-orange-400">{q.row[1]}</span>?</> : <>Which door does <span className="text-orange-400">{q.row[0]}</span> use?</>}</p>
      <div className="grid gap-2 sm:grid-cols-2">{q.a.map(x => <button key={x} disabled={pick !== null} onClick={() => { setPick(x); setN([n[0] + +(x === want), n[1] + 1]); if (x === want && (n[0] + 1) % 10 === 0) progress.spot(); }} className={`rounded-xl border px-4 py-3 text-left text-lg ${pick === null ? 'border-zinc-600 bg-zinc-900 hover:bg-zinc-800' : x === want ? 'border-green-500 bg-green-950' : x === pick ? 'border-red-500 bg-red-950' : 'border-zinc-700 bg-zinc-900 text-zinc-400'}`}>{x}</button>)}</div>
      <p aria-live="polite" className="my-3 min-h-7 text-lg">{pick !== null && <>{pick === want ? 'Yes! ' : 'No. '}{q.row[0]} is {q.row[1]}: {q.row[2]}.</>}</p>
      <div className="flex items-center justify-between"><Btn disabled={pick === null} onClick={() => { setQ(portQ(q.row[0])); setPick(null); }}>Next<ArrowRight size={18} /></Btn><span className="text-zinc-300">{n[0]} of {n[1]} right</span></div></Card>
    <Card><details><summary className="cursor-pointer text-lg font-bold">Show me the whole list</summary><dl className="mt-3 divide-y divide-zinc-800">{ports.map(([a, b, t]) => <div key={a} className="grid grid-cols-[4.5rem_1fr] gap-3 py-2"><dt className="font-mono text-orange-200">{b}</dt><dd><b>{a}</b>: {t}</dd></div>)}</dl></details></Card></div>;
};

const FIELDS: [keyof Net, string][] = [['mask', 'Subnet mask'], ['network', 'Network address'], ['first', 'First address for a device'], ['last', 'Last address for a device'], ['broadcast', 'Broadcast address'], ['hosts', 'How many devices fit']];
export const SubnetTrainer = () => {
  const [hard, setHard] = useState(false), [n, setN] = useState(() => randomNet(false)), [got, setGot] = useState<Record<string, string>>({}), [shown, setShown] = useState(false), [help, setHelp] = useState(false), [won, setWon] = useState(0);
  const fresh = (h: boolean) => { setN(randomNet(h)); setGot({}); setShown(false); setHelp(false); };
  const ok = (k: keyof Net) => (got[k] ?? '').trim().replace(/,/g, '') === String(n[k]);
  const all = FIELDS.every(([k]) => ok(k)), start = Math.floor(n.value / n.block) * n.block, spot = ['first', 'second', 'third', 'fourth'][n.octet - 1];
  const check = (ev: FormEvent) => { ev.preventDefault(); if (all && !(shown && all)) { setWon(won + 1); if (!help) progress.spot(); } setShown(true); };
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">Subnet trainer</h1><p className="text-lg text-zinc-200">A street is cut into blocks of the same size. You get one house number and have to say: which block is it in, where does the block start, and where does it end?</p>
    <Card><p className="mb-4 text-2xl font-bold">A device has <span className="text-orange-400">{n.ip}/{n.bits}</span></p>
      <form onSubmit={check} className="grid gap-2">{FIELDS.map(([k, name]) => <label key={k} className={`grid items-center gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_14rem] ${!shown ? 'border-zinc-600 bg-zinc-900' : ok(k) ? 'border-green-500 bg-green-950' : 'border-red-500 bg-red-950'}`}><span className="text-lg">{name}</span><input value={got[k] ?? ''} onChange={ev => { setGot({ ...got, [k]: ev.target.value }); setShown(false); }} inputMode="decimal" autoComplete="off" className="w-full rounded-lg border border-zinc-500 bg-zinc-800 p-2 font-mono" /></label>)}
        <p aria-live="polite" className="min-h-7 text-lg">{shown && (all ? 'All right! Next one.' : 'Look at the red ones again, or let me show you the way.')}</p>
        <div className="flex flex-wrap items-center gap-2"><button className="rounded-xl bg-orange-700 px-4 py-2 font-bold text-white hover:bg-orange-600">Check</button><Btn plain onClick={() => setHelp(true)}>Show me the way</Btn><Btn plain onClick={() => fresh(hard)}>Next one<ArrowRight size={18} /></Btn><span className="ml-auto text-zinc-300">{won} solved</span></div></form>
      <label className="mt-4 flex items-center gap-3"><input type="checkbox" checked={hard} onChange={ev => { setHard(ev.target.checked); fresh(ev.target.checked); }} className="size-5 accent-orange-600" />Harder: also /17 to /23</label></Card>
    {help && <Card className="border-orange-500!"><Head>The way, step by step</Head><ol className="list-decimal space-y-2 pl-6 text-lg">
      <li>/{n.bits} means: {n.bits} ones, then zeros. The mask changes in the {spot} number. The mask is {n.mask}.</li>
      <li>Block size: 256 - {256 - n.block} = {n.block}. {n.octet === 4 ? '' : `So the blocks jump by ${n.block} in the ${spot} number.`}</li>
      <li>Count in steps of {n.block}: {start > 0 ? `... ${Math.max(0, start - n.block)}, ` : ''}{start}, {start + n.block}{start + n.block > 255 ? ' (that is already over)' : ''}. The {spot} number is {n.value}, so it sits in the block that starts at {start}.</li>
      <li>The network address is the start: {n.network}.</li><li>The broadcast is the very last one, right before the next block: {n.broadcast}.</li>
      <li>Devices get everything between: {n.first} to {n.last}.</li><li>How many? 32 - {n.bits} = {32 - n.bits} zeros. 2 to the power of {32 - n.bits} is {(n.hosts + 2).toLocaleString('en-US')}. Minus the two special ones: {n.hosts.toLocaleString('en-US')}.</li></ol></Card>}</div>;
};
