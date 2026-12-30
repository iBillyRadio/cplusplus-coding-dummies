import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { visuals, type Tone } from '../data/visuals';
import { loading } from '../utils/webcpp';

/** only on the web page: the compiler comes once, then it stays in the browser */
export const Loading = () => {
  const s = useSyncExternalStore(loading.on, loading.get);
  if (s.share === null) return null;
  return <div role="status" className="rounded-xl border border-orange-500 bg-black p-3"><p className="mb-2">{s.share < 1 ? 'Getting the C++ compiler (44 MB). Only this first time, then your browser keeps it.' : 'Waking up the compiler...'}</p>
    <div className="h-2 rounded bg-zinc-800"><div className="h-2 rounded bg-orange-500" style={{ width: `${Math.round(s.share * 100)}%` }} /></div></div>;
};

export const NavLink = ({ to, here, children }: { to: string; here: string; children: ReactNode }) =>
  <a href={'#' + to} aria-current={here === to ? 'page' : undefined} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${here === to ? 'bg-orange-700 text-white' : 'text-zinc-200 hover:bg-zinc-700'}`}>{children}</a>;

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <section className={`min-w-0 rounded-2xl border border-zinc-600 bg-black p-5 shadow-xl ${className}`}>{children}</section>;

export const Head = ({ children }: { children: ReactNode }) => <h3 className="mb-3 text-lg font-bold text-orange-400">{children}</h3>;

export const Btn = ({ children, onClick, plain, disabled }: { children: ReactNode; onClick?: () => void; plain?: boolean; disabled?: boolean }) =>
  <button onClick={onClick} disabled={disabled} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 font-bold transition-colors disabled:opacity-40 ${plain ? 'border border-zinc-600 bg-zinc-900 text-zinc-100 hover:bg-zinc-800' : 'bg-orange-700 text-white hover:bg-orange-600'}`}>{children}</button>;

export const Code = ({ children }: { children: string }) =>
  <pre className="overflow-x-auto rounded-xl border border-zinc-700 bg-zinc-950 p-4 font-mono text-sm leading-relaxed text-zinc-100">{children}</pre>;

/** text with `code` in it */
export const Tick = ({ children }: { children: string }) => <>{children.split('`').map((s, i) => (i % 2 ? <code key={i} className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono break-words [overflow-wrap:anywhere] text-[.92em] text-orange-200">{s}</code> : s))}</>;

export const Speak = ({ text }: { text: string }) => {
  const [on, setOn] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), [text]);
  if (!('speechSynthesis' in window)) return null;
  const click = () => {
    speechSynthesis.cancel();
    if (on) return setOn(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.9; u.onend = u.onerror = () => setOn(false);
    speechSynthesis.speak(u); setOn(true);
  };
  return <Btn plain onClick={click}>{on ? <VolumeX size={18} /> : <Volume2 size={18} />}{on ? 'Stop' : 'Read it to me'}</Btn>;
};

/** three answers, tells you why */
export const Quiz = ({ q, a, right, why, onRight }: { q: string; a: string[]; right: number; why: string; onRight?: () => void }) => {
  const [pick, setPick] = useState<number | null>(null);
  return <div>
    <p className="mb-3 text-lg">{q}</p>
    <div className="grid gap-2">
      {a.map((t, i) => <button key={i} onClick={() => { if (pick === right) return; setPick(i); if (i === right) onRight?.(); }}
        className={`rounded-xl border px-4 py-3 text-left ${pick === i ? (i === right ? 'border-green-500 bg-green-950' : 'border-red-500 bg-red-950') : 'border-zinc-600 bg-zinc-900 hover:bg-zinc-800'}`}>{t}</button>)}
    </div>
    <p aria-live="polite" className="mt-3 min-h-6 text-zinc-300">{pick === null ? '' : pick === right ? `Yes! ${why}` : 'Not that one. Try again, it costs nothing.'}</p>
  </div>;
};

const COLOR: Record<Tone | 'none', [string, string, string]> = {
  none: ['#27272a', '#71717a', '#fff'], now: ['#c2410c', '#fdba74', '#fff'], good: ['#166534', '#86efac', '#fff'], look: ['#9f1239', '#fda4af', '#fff'], off: ['#18181b', '#3f3f46', '#71717a'],
};
export const StepPlayer = ({ id }: { id: string }) => {
  const frames = useMemo(() => visuals[id]?.() ?? [], [id]);
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const end = i >= frames.length - 1;
  useEffect(() => {
    if (!play || end) return;
    const t = setTimeout(() => setI(n => n + 1), 2200);
    return () => clearTimeout(t);
  }, [play, i, end]);
  if (!frames.length) return null;
  const f = frames[i], spot = new Map(f.nodes.map(n => [n.id, n]));
  const half = (n: { label: string }) => Math.max(23, n.label.length * 5 + 9);
  return <div>
    <svg viewBox="0 0 640 270" className="w-full rounded-xl bg-zinc-900" role="img" aria-label={f.cap}>
      <defs>{Object.entries(COLOR).map(([k, c]) => <marker key={k} id={'arrow-' + k} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill={c[1]} /></marker>)}</defs>
      {f.edges?.map(([a, b, tone, label]) => {
        const p = spot.get(a), q = spot.get(b);
        if (!p || !q) return null;
        const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
        const both = f.edges!.some(e => e[0] === b && e[1] === a), sx = both ? -uy * 7 : 0, sy = both ? ux * 7 : 0;
        const c = COLOR[tone ?? 'none'], out = p.round ? 22 : Math.abs(ux) > 0.6 ? half(p) : 22, back = q.round ? 22 : Math.abs(ux) > 0.6 ? half(q) + 2 : 24;
        return <g key={a + b}><line x1={p.x + ux * out + sx} y1={p.y + uy * out + sy} x2={q.x - ux * back + sx} y2={q.y - uy * back + sy} stroke={c[1]} strokeWidth="2.5" markerEnd={p.round ? undefined : `url(#arrow-${tone ?? 'none'})`} />
          {label && <text x={(p.x + q.x) / 2 - uy * 14} y={(p.y + q.y) / 2 + ux * 14} textAnchor="middle" dominantBaseline="central" fill="#d4d4d8" fontSize="15" fontWeight="700">{label}</text>}</g>;
      })}
      {f.nodes.map(n => { const c = COLOR[n.tone ?? 'none'], w = half(n);
        return <g key={n.id} className="move" style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
          {n.round ? <circle r="22" fill={c[0]} stroke={c[1]} strokeWidth="2" /> : <rect x={-w} y="-21" width={w * 2} height="42" rx="9" fill={c[0]} stroke={c[1]} strokeWidth="2" />}
          <text textAnchor="middle" dominantBaseline="central" fill={c[2]} fontSize="17" fontWeight="700">{n.label}</text>
          {n.tag && (n.round || id === 'lesson-recursion' ? <text x={w + 6} dominantBaseline="central" fill="#fdba74" fontSize="14">{n.tag}</text> : <text y="-31" textAnchor="middle" fill="#fdba74" fontSize="14">{n.tag}</text>)}
        </g>; })}
    </svg>
    <p aria-live="polite" className="mt-3 min-h-14 text-lg">{f.cap}</p>
    <div className="flex flex-wrap items-center gap-2">
      <Btn plain disabled={i === 0} onClick={() => { setPlay(false); setI(i - 1); }}><ChevronLeft size={18} />Back</Btn>
      <Btn disabled={end} onClick={() => { setPlay(false); setI(i + 1); }}>Next<ChevronRight size={18} /></Btn>
      <Btn plain onClick={() => { if (end) { setI(0); setPlay(true); } else setPlay(!play); }}>{end ? <><RotateCcw size={18} />Again</> : play ? <><Pause size={18} />Pause</> : <><Play size={18} />Play</>}</Btn>
      <span className="ml-auto text-sm text-zinc-400">{i + 1} of {frames.length}</span>
    </div>
  </div>;
};
