import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { courses, names } from '../data/courses';
import { kid } from '../data/kid';
import { patterns } from '../data/practice';
import { lessons } from '../data/lessons';
import { useProgress } from '../utils/progress';
import { Btn, Card } from './ui';

interface Spot { x: number; y: number; name: string; href: string; needs: [string, string][] }
const W = 196, H = 46, COLS = 5, GX = 222, GY = 74;
const spots = new Map<string, Spot>(), bands: { y: number; name: string; kid: string }[] = [];
let y = 0;
for (const b of [...courses.map(c => ({ name: `${c.name}`, kid: c.kid, items: c.lessons.map(id => ({ id, name: names[id], href: '/learn/' + id, needs: kid[id].needs })) })),
  { name: 'Interview gym', kid: 'All the pieces come together. Every pattern is made of things you know.', items: patterns.map(p => ({ id: 'p-' + p.id, name: p.name.split(':')[0], href: '/gym/pattern/' + p.id, needs: p.lessons.map((l): [string, string] => [l, '']) })) }]) {
  bands.push({ y, name: b.name, kid: b.kid }); y += 58;
  b.items.forEach((it, i) => spots.set(it.id, { ...it, x: 12 + (i % COLS) * GX, y: y + Math.floor(i / COLS) * GY }));
  y += Math.ceil(b.items.length / COLS) * GY + 26;
}
const all = [...spots];

export const MapView = () => {
  const p = useProgress();
  const next = lessons.find(l => !p.done.includes(l.id));
  const [pick, setPick] = useState(next?.id ?? 'p-hash');
  const s = spots.get(pick)!, opens = all.filter(([, o]) => o.needs.some(([n]) => n === pick));
  const near = new Set([...s.needs.map(n => n[0]), ...opens.map(o => o[0])]);
  const line = (a: string, b: string) => { const f = spots.get(a)!, t = spots.get(b)!, same = f.y === t.y, x1 = f.x + W / 2, x2 = t.x + W / 2;
    return same ? `M${x1} ${f.y} C${x1} ${f.y - 24} ${x2} ${t.y - 24} ${x2} ${t.y}` : `M${x1} ${f.y + H} C${x1} ${f.y + H + 34} ${x2} ${t.y - 34} ${x2} ${t.y}`; };
  return <div className="mx-auto max-w-6xl">
    <h1 className="text-3xl font-extrabold sm:text-4xl">How it all connects</h1>
    <p className="my-3 text-lg text-zinc-200">Nothing here is alone. Touch a box: <span className="text-green-300">green lines</span> come from what you need first, <span className="text-orange-300">orange lines</span> go to what it opens.</p>
    {!p.gauge && <p className="mb-3 text-lg text-zinc-200">Learned some C++ before, or took a break? <a className="text-orange-300 underline" href="#/where">Find out where you are</a>, then you do not have to start at zero.</p>}
    <Card className="sticky top-0 z-10 mb-4 p-4!">
      <div className="flex flex-wrap items-center gap-3"><b className="text-xl">{s.name}</b><Btn onClick={() => { location.hash = s.href; }}>{pick === next?.id && p.done.length === 0 ? 'Start here' : pick === next?.id ? 'Go on here' : 'Open'}<ArrowRight size={18} /></Btn></div>
      <p className="mt-2 text-sm text-zinc-300">{s.needs.length ? s.needs.map(([n, why]) => `${names[n]}${why ? ': ' + why : ''}`).join(' · ') : 'You need nothing for this one. Just start.'}</p>
    </Card>
    <div className="overflow-x-auto rounded-2xl border border-zinc-600 bg-black">
      <svg viewBox={`0 0 ${COLS * GX} ${y}`} className="block w-full min-w-200">
        {s.needs.map(([n]) => <path key={'a' + n} d={line(n, pick)} fill="none" stroke="#4ade80" strokeWidth="3" />)}
        {opens.map(([id]) => <path key={'b' + id} d={line(pick, id)} fill="none" stroke="#fb923c" strokeWidth="3" />)}
        {bands.map(b => <g key={b.name} stroke="#000" strokeWidth="6" paintOrder="stroke"><text x="14" y={b.y + 26} fill="#fdba74" fontSize="18" fontWeight="800">{b.name}</text><text x="14" y={b.y + 45} fill="#a1a1aa" fontSize="13">{b.kid}</text></g>)}
        {all.map(([id, o]) => { const done = p.done.includes(id), me = id === pick;
          return <g key={id} role="button" tabIndex={0} aria-label={o.name + (done ? ', done' : '')} aria-pressed={me} onClick={() => setPick(id)} onDoubleClick={() => { location.hash = o.href; }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPick(id); } }} className="cursor-pointer">
            <rect x={o.x} y={o.y} width={W} height={H} rx="10" fill={me ? '#c2410c' : done ? '#14532d' : '#27272a'} stroke={me ? '#fdba74' : near.has(id) ? '#fafafa' : '#52525b'} strokeWidth={me || near.has(id) ? 2 : 1} />
            <text x={o.x + W / 2} y={o.y + H / 2} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={o.name.length > 27 ? 11.5 : 13.5} fontWeight="600">{o.name}</text></g>; })}
      </svg>
    </div>
  </div>;
};
