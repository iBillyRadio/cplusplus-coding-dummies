// Take your progress with you: a short code or a file. No server, no account. Loading always ADDS, it never takes anything away.
import type { Progress } from './progress';

type Again = Progress['gym'][string];
type Dict = Record<string, unknown>;
const EXAMS = ['core1', 'core2', 'net', 'sec'];
const isObj = (x: unknown): x is Dict => typeof x === 'object' && x !== null && !Array.isArray(x);
const id = (x: unknown): x is string => typeof x === 'string' && /^[\w#.:/ -]{1,80}$/.test(x) && !['__proto__', 'constructor', 'prototype'].includes(x);
const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter(id))].slice(0, 3000) : []);
const num = (x: unknown, max: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(0, Math.floor(x))) : 0);
const date = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
const each = <T,>(x: unknown, f: (v: unknown) => T | null): Record<string, T> => Object.fromEntries((isObj(x) ? Object.entries(x).slice(0, 3000) : []).map(([k, v]) => [k, id(k) ? f(v) : null] as const).filter((e): e is [string, T] => e[1] !== null));
const again = (v: unknown): Again | null => (isObj(v) && date(v.due) ? { box: num(v.box, 4), due: v.due } : null);

/** somebody else's text can hold anything, so only what we know comes in */
export const clean = (x: unknown): Partial<Progress> | null => {
  if (!isObj(x) || !Array.isArray(x.done)) return null;
  const c = isObj(x.certs) ? x.certs : {}, g = x.gauge;
  return { done: ids(x.done), quiz: ids(x.quiz), bugs: ids(x.bugs), revisit: ids(x.revisit), xp: num(x.xp, 1e7), streak: num(x.streak, 5000), last: date(x.last) ? x.last : '',
    stage: each(x.stage, v => (typeof v === 'number' ? num(v, 9) : null)), gym: each(x.gym, again), pats: each(x.pats, again),
    ...(isObj(g) && date(g.date) && isObj(g.got) && typeof g.py === 'boolean' ? { gauge: { date: g.date, py: g.py, got: each(g.got, v => (typeof v === 'boolean' ? v : null)), ...(typeof g.before === 'number' ? { before: num(g.before, 100) } : {}) } as unknown as Progress['gauge'] } : {}),
    certs: { done: ids(c.done), labs: ids(c.labs), miss: ids(c.miss), exams: (Array.isArray(c.exams) ? c.exams : []).slice(-60).flatMap(e => (isObj(e) && typeof e.exam === 'string' && EXAMS.includes(e.exam) && date(e.date) && isObj(e.by) ? [{ exam: e.exam, date: e.date, n: num(e.n, 500), right: num(e.right, 500), by: Object.fromEntries(Object.entries(e.by).filter(([k, v]) => /^\d{1,2}$/.test(k) && Array.isArray(v) && v.length === 2).map(([k, v]) => [k, [num((v as unknown[])[0], 500), num((v as unknown[])[1], 500)]])) } as Progress['certs']['exams'][number]] : [])) } };
};
const both = (a: string[], b: string[] = []) => [...new Set([...a, ...b])];
const best = (a: Record<string, Again>, b: Record<string, Again> = {}) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) if (!o[k] || v.box > o[k].box || (v.box === o[k].box && v.due > o[k].due)) o[k] = v; return o; };

/** the best of both */
export const merge = (a: Progress, b: Partial<Progress>): Progress => {
  const done = both(a.done, b.done), stage = { ...b.stage, ...a.stage }; for (const [k, v] of Object.entries(b.stage ?? {})) stage[k] = Math.max(v, a.stage[k] ?? 0);
  for (const d of done) if (!(d in a.stage)) delete stage[d];
  const later = (b.last ?? '') > a.last, cd = both(a.certs.done, b.certs?.done), exams = [...a.certs.exams]; for (const e of b.certs?.exams ?? []) if (!exams.some(x => JSON.stringify(x) === JSON.stringify(e))) exams.push(e);
  return { ...a, done, stage, quiz: both(a.quiz, b.quiz), bugs: both(a.bugs, b.bugs), revisit: both(a.revisit, b.revisit), xp: Math.max(a.xp, b.xp ?? 0), last: later ? b.last! : a.last, streak: later ? b.streak ?? 0 : b.last === a.last ? Math.max(a.streak, b.streak ?? 0) : a.streak,
    gym: best(a.gym, b.gym), pats: best(a.pats, b.pats), gauge: b.gauge && (!a.gauge || b.gauge.date > a.gauge.date) ? b.gauge : a.gauge, certs: { done: cd, labs: both(a.certs.labs, b.certs?.labs), miss: both(a.certs.miss, b.certs?.miss), exams: exams.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)).slice(-60) } };
};

const through = async (data: Uint8Array, how: CompressionStream | DecompressionStream, max = 5_000_000) => {
  const r = new Blob([data as BlobPart]).stream().pipeThrough(how as unknown as ReadableWritablePair<Uint8Array, Uint8Array>).getReader(), parts: Uint8Array[] = []; let size = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; size += value.length; if (size > max) { void r.cancel(); throw new Error('too big'); } parts.push(value); }
  const all = new Uint8Array(size); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; } return all;
};
const HEAD = 'ABC1.';
export const toCode = async (p: Progress): Promise<string> => { const z = await through(new TextEncoder().encode(JSON.stringify(p)), new CompressionStream('deflate-raw')); let s = ''; for (const b of z) s += String.fromCharCode(b); return HEAD + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };

export interface Kept { progress: Partial<Progress>; drafts: Record<string, string> }
/** reads a code or the text of a file. null = that is not ours, or a piece is missing */
export const read = async (text: string): Promise<Kept | null> => {
  try {
    const t = text.trim();
    if (t.replace(/\s/g, '').startsWith(HEAD)) { const s = atob(t.replace(/\s/g, '').slice(HEAD.length).replace(/-/g, '+').replace(/_/g, '/')); const progress = clean(JSON.parse(new TextDecoder().decode(await through(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))))); return progress && { progress, drafts: {} }; }
    const x: unknown = JSON.parse(t); if (!isObj(x) || x.app !== 'ABCplusplus') return null;
    const progress = clean(x.progress); if (!progress) return null;
    return { progress, drafts: Object.fromEntries((isObj(x.drafts) ? Object.entries(x.drafts) : []).slice(0, 1000).filter((e): e is [string, string] => id(e[0]) && typeof e[1] === 'string' && e[1].length < 50_000)) };
  } catch { return null; }
};
