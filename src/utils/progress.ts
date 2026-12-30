import { useSyncExternalStore } from 'react';
import { lessons, oldOrder } from '../data/lessons';
import { merge } from './keep';
import { levelNow, wholeList, type Got } from '../data/gauge';

interface Again { box: number; due: string }   // the more often you solve it, the later it comes back
export interface GaugeResult { date: string; got: Got; py: boolean; before?: number }
export interface ExamResult { exam: string; date: string; n: number; right: number; by: Record<number, [right: number, of: number]> }
export interface Certs { done: string[]; labs: string[]; miss: string[]; exams: ExamResult[] }
export interface Progress { certs: Certs; bugs: string[]; pats: Record<string, Again>; revisit: string[]; gauge?: GaugeResult; done: string[]; stage: Record<string, number>; quiz: string[]; xp: number; streak: number; last: string; gym: Record<string, Again> }

const KEY = 'cpp-dummies';   // the old name of the site. Never change it: everybody would lose their progress
export const day = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const WAIT = [1, 3, 7, 14, 30];

const load = (): Progress => {
  const fresh: Progress = { certs: { done: [], labs: [], miss: [], exams: [] }, bugs: [], pats: {}, revisit: [], done: [], stage: {}, quiz: [], xp: 0, streak: 0, last: '', gym: {} };
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return { ...fresh, ...JSON.parse(saved) };
    // the first version saved only "how far" in its own order of lessons
    const n = parseInt(localStorage.getItem('unlockedLessonIndex') ?? '0', 10) || 0;
    fresh.done = oldOrder.slice(0, n);
    fresh.xp = fresh.done.length * 50;
    for (const l of lessons) { const s = parseInt(localStorage.getItem(`lesson_stage_${l.id}`) ?? '', 10); if (s > 0 && s < l.stages.length) fresh.stage[l.id] = s; }
  } catch { /* private window: play without saving */ }
  return fresh;
};

let now = load();
const ears = new Set<() => void>();
const change = (p: Partial<Progress>) => {
  now = { ...now, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* not saved */ }
  ears.forEach(f => f());
};
export const useProgress = () => useSyncExternalStore(f => { ears.add(f); return () => ears.delete(f); }, () => now);

const earn = (xp: number): Partial<Progress> => ({ xp: now.xp + xp, last: day(), streak: now.last === day() ? now.streak : now.last === day(-1) ? now.streak + 1 : 1 });
export const progress = {
  /** from another device: the best of both */
  add: (b: Partial<Progress>) => { change(merge(now, b)); return now; },
  stage: (id: string, n: number) => change({ stage: { ...now.stage, [id]: n } }),
  gauge: (got: Got, py: boolean) => change({ ...earn(now.gauge ? 10 : 30), revisit: wholeList(got),
    gauge: { date: day(), got, py, before: now.gauge && levelNow(now.gauge.got) } }),
  python: () => { if (now.gauge) change({ gauge: { ...now.gauge, py: true } }); },
  know: (ids: string[]) => change({ done: [...new Set([...now.done, ...ids])] }),
  finish: (id: string) => { const { [id]: _, ...stage } = now.stage; void _; change({ ...(now.done.includes(id) ? earn(5) : { ...earn(50), done: [...now.done, id] }), stage, revisit: now.revisit.filter(x => x !== id) }); },
  quiz: (id: string) => { if (!now.quiz.includes(id)) change({ ...earn(10), quiz: [...now.quiz, id] }); },
  spot: () => change(earn(5)),
  bug: (id: string) => { if (!now.bugs.includes(id)) change({ ...earn(20), bugs: [...now.bugs, id] }); },
  /** a pattern you know comes back later, one you missed comes back today */
  pattern: (id: string, right: boolean) => { const box = right ? Math.min((now.pats[id]?.box ?? -1) + 1, WAIT.length - 1) : 0; change({ ...(right ? earn(5) : {}), pats: { ...now.pats, [id]: { box, due: right ? day(WAIT[box]) : day() } } }); },
  certLesson: (id: string) => { const c = now.certs; change(c.done.includes(id) ? earn(5) : { ...earn(30), certs: { ...c, done: [...c.done, id] } }); },
  certLab: (id: string) => { const c = now.certs; change(c.labs.includes(id) ? earn(5) : { ...earn(20), certs: { ...c, labs: [...c.labs, id] } }); },
  /** a wrong answer goes on the list, a right one takes it off */
  certAnswers: (all: [id: string, right: boolean][]) => { const c = now.certs, good = new Set(all.filter(x => x[1]).map(x => x[0]));
    change({ certs: { ...c, miss: [...new Set([...c.miss, ...all.filter(x => !x[1]).map(x => x[0])])].filter(x => !good.has(x)) } }); },
  certExam: (r: ExamResult) => change({ ...earn(r.n > 40 ? 60 : 20), certs: { ...now.certs, exams: [...now.certs.exams, r].slice(-60) } }),
  /** alone = solved from the empty page */
  solved: (id: string, xp: number) => {
    const old = now.gym[id];
    if (old && old.due > day()) return change(earn(5));
    const box = Math.min(old ? old.box + 1 : 0, WAIT.length - 1);
    change({ ...earn(old ? 20 : xp), gym: { ...now.gym, [id]: { box, due: day(WAIT[box]) } } });
  },
};
export const streakNow = (p: Progress) => (p.last === day() || p.last === day(-1) ? p.streak : 0);
export const level = (xp: number) => { const n = Math.floor(Math.sqrt(xp / 60)); return { n: n + 1, part: (xp - n * n * 60) / ((n + 1) ** 2 * 60 - n * n * 60), next: (n + 1) ** 2 * 60 }; };

export const draft = {
  all: () => { const o: Record<string, string> = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith('draft_')) o[k.slice(6)] = localStorage.getItem(k)!; } } catch { /* nothing saved */ } return o; },
  /** what is being written on this device stays */
  add: (d: Record<string, string>) => { for (const [k, v] of Object.entries(d)) if (draft.get(k, '') === '') draft.set(k, v); },
  get: (k: string, empty: string) => { try { return localStorage.getItem('draft_' + k) ?? empty; } catch { return empty; } },
  set: (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem('draft_' + k); else localStorage.setItem('draft_' + k, v); } catch { /* not saved */ } },
};
