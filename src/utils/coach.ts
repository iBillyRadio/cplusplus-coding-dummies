// Finds out what went wrong in the learner's code, why, and which small piece to learn again. It never gives the finished code away.
import type { Problem } from '../data/practice';
import type { Stage } from '../data/lessons';
import type { Mistake } from '../data/mistakes/types';
import { explain } from './explain';
import { program, sameSaid } from './harness';
import { run, type RunResult, type Verdict } from './run';
import { instrument, mask, readTrace, REPORTER, type Step, cutOff } from './trace';

export interface Advice {
  sure: boolean;            // true: we know it. false: a good guess
  title: string; text: string; todo?: string; line?: number; lesson?: string;
  mistake?: Mistake; steps?: Step[]; focus?: number; raw?: string; word?: string;   // raw = the compiler's own words, word = id in errors.ts
  test?: { name: string; got: string; want: string };
}

const num = (s: string | undefined) => (s !== undefined && /^-?\d+$/.test(s) ? Number(s) : null);
/** what a small expression like i + 1 or v.size() is worth right now */
const worth = (e: string, box: (n: string) => Step['boxes'][0] | undefined): number | null => {
  const t = e.replace(/\((?:int|size_t|long long)\)/g, '').replace(/([A-Za-z_]\w*)\s*\.\s*(?:size|length)\s*\(\s*\)/g, (_, n: string) => String(box(n)?.size ?? '?')).replace(/[A-Za-z_]\w*/g, n => String(num(box(n)?.value) ?? '?'));
  if (!/^[\d\s+\-*/()%]+$/.test(t)) return null;
  let i = 0; const skip = () => { while (t[i] === ' ') i++; };
  const atom = (): number => { skip(); if (t[i] === '-') { i++; return -atom(); } if (t[i] === '(') { i++; const v = sum(); skip(); i++; return v; } const m = /^\d+/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const prod = (): number => { let v = atom(); for (skip(); '*/%'.includes(t[i] ?? '?'); skip()) { const o = t[i++], w = atom(); if (o !== '*' && !w) throw 0; v = o === '*' ? v * w : o === '/' ? Math.trunc(v / w) : v % w; } return v; };
  const sum = (): number => { let v = prod(); for (skip(); '+-'.includes(t[i] ?? '?'); skip()) v = t[i++] === '+' ? v + prod() : v - prod(); return v; };
  try { return sum(); } catch { return null; }
};

const crashed = (steps: Step[], code: string, said: string): Advice => {
  const last = steps.at(-1), src = mask(code).split('\n'), box = (n: string) => last?.boxes.find(b => b.name === n);
  if (!last) return { sure: false, title: 'It breaks', text: said };
  const line = src[last.line - 1] ?? '', base = { sure: true, line: last.line, steps, focus: steps.length - 1 };
  if (/stack overflow/.test(said)) return { ...base, word: 'overflow-stack', title: 'It calls itself and never stops', text: 'Your function asks the next one, that one asks the next one, and nobody ever answers. Robo runs out of paper.', todo: 'Which question is so small that it can be answered at once? Write that one first, with a return. And every call must get closer to it.', lesson: 'lesson-recursion' };
  for (const m of line.matchAll(/([A-Za-z_]\w*)\s*\[([^[\]]+)\]/g)) { const b = box(m[1]), i = worth(m[2], box);
    if (b?.size !== undefined && i !== null && (i < 0 || i >= b.size)) return { ...base, word: 'range', title: `Box number ${i} is not there`, text: b.size === 0 ? `${m[1]} is empty at this moment, so there is no box to look into. You ask for ${m[1]}[${i}].` : `You ask for ${m[1]}[${m[2].trim()}], and that is ${m[1]}[${i}]. But ${m[1]} has ${b.size} ${b.size === 1 ? 'box, with the number 0' : `boxes, with the numbers 0 to ${b.size - 1}`}.`, todo: i === b.size ? 'You go exactly one step too far. Which sign in your loop decides when to stop: < or <=?' : i < 0 ? 'You go below zero. What must be true before you look to the left?' : 'Ask first if the number is small enough, then look.', lesson: 'lesson-arrays' }; }
  for (const m of line.matchAll(/([A-Za-z_]\w*)\s*->\s*(\w+)/g)) if (box(m[1])?.value === 'nullptr') return { ...base, word: 'segfault', title: `${m[1]} points to nothing here`, text: `${m[1]} is nullptr, an empty note. You ask it for ${m[2]}, but there is no house with that address.`, todo: `Ask first: is ${m[1]} there at all? An empty list or an empty tree is a typical case.`, lesson: 'lesson-pointers' };
  const far = /([A-Za-z_]\w*)\s*->\s*(\w+)\s*->/.exec(line); if (far) return { ...base, word: 'segfault', title: 'One arrow too far', text: `${far[1]} is there, but ${far[1]}->${far[2]} can be nullptr, an empty note. And you go right on from it.`, todo: `Before you go two steps, ask if the first step lands somewhere: ${far[1]}->${far[2]} must not be nullptr.`, lesson: 'lesson-linked-list' };
  for (const m of line.matchAll(/([A-Za-z_]\w*)\s*\.\s*(top|pop|front|back|pop_back)\s*\(/g)) { const b = box(m[1]); if (b && (b.value === 'empty' || b.size === 0)) return { ...base, word: 'abort', title: `${m[1]} is empty`, text: `You call ${m[1]}.${m[2]}(), but there is nothing inside any more.`, todo: `Ask ${m[1]}.empty() before you take something out.`, lesson: 'lesson-stack-queue' }; }
  const div = /[/%]\s*([A-Za-z_]\w*)/.exec(line); if (div && num(box(div[1])?.value) === 0) return { ...base, word: 'zero', title: 'You divide by zero', text: `${div[1]} is 0 here. Nobody can share between zero kids.`, todo: `What should happen when ${div[1]} is 0? Say that first.`, lesson: 'lesson-math' };
  const cry = /\bstoi|\bstod|\bstol/.test(line) ? 'value' : /\.at\s*\(/.test(line) ? 'range' : /\bthrow\b/.test(line) || /was thrown/.test(said) ? 'thrown' : '';
  if (cry) return { ...base, word: cry, title: 'Somebody cried for help, and nobody came', text: cry === 'value' ? 'This line should turn a text into a number, but the text is not a number. So it throws an exception, a cry for help.' : 'This line throws an exception, a cry for help. Nobody catches it, so the whole program stops.', todo: 'Which part could go wrong? Put a try around it, and say in the catch what should happen then. Or ask first if the value is good.', lesson: 'lesson-errors' };
  return { ...base, word: /empty note/.test(said) ? 'segfault' : 'abort', sure: false, title: `It breaks at line ${last.line}`, text: `Up to here everything worked. ${said}`, todo: 'Look at what is in the boxes at this moment, and read the line with these values instead of the names.' };
};

const endless = (steps: Step[], code: string): Advice => {
  const src = mask(code).split('\n'), tail = steps.slice(-120), end = tail.at(-1), base = { sure: true, steps, focus: Math.max(0, steps.length - 1) };
  const loop = end && [...new Set(tail.map(s => s.line))].map(l => { for (let i = l - 1; i >= 0; i--) if (/\b(while|for)\s*\(/.test(src[i])) return i + 1; return 0; }).filter(Boolean).sort((a, b) => a - b)[0];
  if (!end || !loop) return { ...base, sure: false, word: 'tle', title: 'It never stops', text: 'The same lines run again and again.', todo: 'What has to change so that it can end?' };
  const cond = /\b(?:while|for)\s*\((.*)\)/.exec(src[loop - 1])?.[1] ?? '', test = cond.includes(';') ? cond.split(';')[1] : cond;
  const names = [...new Set(test.match(/[A-Za-z_]\w*/g) ?? [])].filter(n => end.boxes.some(b => b.name === n)), same = tail.filter(s => s.line === end.line), back = same.at(-2);
  const val = (s: Step, n: string) => { const b = s.boxes.find(x => x.name === n); return b ? b.value + '#' + (b.size ?? '') : ''; };
  const still = back ? names.filter(n => val(back, n) === val(end, n)) : [];
  if (names.length && still.length === names.length) return { ...base, line: loop, word: 'tle', title: 'This loop never stops', text: `The loop goes on while ${test.trim() || 'true'}. But ${names.map(n => `${n} stays ${end.boxes.find(b => b.name === n)!.value}`).join(' and ')} in every round. So the answer to the question never changes.`, todo: `Who changes ${names.join(' or ')}? Every round must bring the loop closer to its end.`, lesson: 'lesson-4' };
  return { ...base, line: loop, word: 'tle', title: 'This loop never stops', text: `The loop goes on while ${test.trim() || 'true'}, and that stays true for ever.`, todo: 'Watch the boxes: do they walk toward the end, or away from it?', lesson: 'lesson-4' };
};

/** things many people do, that a compiler allows */
export const smells = (code: string): Advice | null => {
  const src = mask(code).split('\n'), whole = src.join('\n');
  for (const m of whole.matchAll(/\bwhile\s*\(\s*(?:true|1)\s*\)\s*\{|\bfor\s*\(\s*;\s*;\s*\)\s*\{/g)) {
    let deep = 1, e = m.index + m[0].length; for (; e < whole.length && deep; e++) deep += whole[e] === '{' ? 1 : whole[e] === '}' ? -1 : 0;
    if (!/\b(break|return|throw|goto|exit)\b/.test(whole.slice(m.index, e))) return { sure: true, line: whole.slice(0, m.index).split('\n').length, word: 'tle', title: 'This loop never stops', text: 'true is always true. So this loop goes on for ever, and nothing inside it says stop.', todo: 'When should it be over? Write that question into the ( ), or leave the loop with break or return.', lesson: 'lesson-4' };
  }
  for (const [i, l] of src.entries()) { const at = { sure: true, line: i + 1 };
    if (/\b(if|while)\s*\(\s*!?\w+(\[\w+\]|(->|\.)\w+)?\s*=\s*[^=]/.test(l) && !/\b(auto|int|\w+\s*\*)\s*\w+\s*=/.test(l)) return { ...at, title: 'One = puts something in', text: 'With one = you do not ask, you change the box. And then the answer is nearly always yes.', todo: 'To ask if two things are the same, write == with two of them.', lesson: 'lesson-3' };
    if (cutOff(l, 'if|for') || (cutOff(l, 'while') && !/\}\s*while/.test(l) && !src.slice(0, i).some(x => /\bdo\b/.test(x)))) return { ...at, title: 'A ; that cuts it off', text: 'Right after the ) stands a ; and that means: finished. What comes below does not belong to it any more.', todo: 'Take that ; away.', lesson: 'lesson-3' };
    if (/^\s*[\w.[\]>-]+\s*==\s*[^;]+;\s*$/.test(l)) return { ...at, title: 'Two == only ask', text: 'This line asks if both are the same, and then throws the answer away. Nothing changes.', todo: 'To put something in, write one =', lesson: 'lesson-3' };
    if (/\bfor\s*\(.*\)|\bwhile\s*\(/.test(l) && !/\{/.test(l) && /^\s*for|^\s*while/.test(l) && !/;\s*\S+.*;\s*$/.test(l.replace(/\(.*\)/, '')) && /^\s+\S/.test(src[i + 1] ?? '') && !/^\s*\{/.test(src[i + 1] ?? '')) { const w = (s: string) => /^\s*/.exec(s)![0].length, a = w(src[i + 1]); if (src[i + 2]?.trim() && w(src[i + 2]) === a && a > w(l) && !/^\s*(else|\})/.test(src[i + 2]) && !/\b(if|for|while)\b/.test(src[i + 1])) return { ...at, title: 'Only one line belongs to this loop', text: 'Without { } only the very next line is repeated. The other one runs one time, after the loop.', todo: 'Put { and } around everything that should be repeated.', lesson: 'lesson-4' }; } }
  return null;
};

const early = (steps: Step[], code: string): Advice | null => {
  const last = steps.at(-1); if (!last || steps.length < 2) return null;
  const src = mask(code).split('\n'); if (!/\breturn\b/.test(src[last.line - 1] ?? '')) return null;
  const width = (s: string) => /^\s*/.exec(s)![0].length; let i = last.line - 2, w = width(src[last.line - 1]);
  for (; i >= 0; i--) { if (!src[i].trim() || width(src[i]) >= w) continue; w = width(src[i]); if (/\b(for|while)\s*\(/.test(src[i])) break; if (/^\s*(\w+[\w\s<>,*&:]*)\s\w+\s*\(.*\{\s*$/.test(src[i]) && !/\bif\b|else/.test(src[i])) return null; }
  if (i < 0 || steps.filter(s => s.line === last.line).length > 1) return null;
  const inside = steps.filter(s => s.line === steps.find(x => x.line > i + 1 && x.line <= last.line)?.line).length;
  return inside === 1 && /\breturn\s+(false|true|-1|0|\w+)\s*;/.test(src[last.line - 1]) ? { sure: false, line: last.line, steps, focus: steps.length - 1, word: 'wrong', title: 'It answers in the very first round', text: 'return ends the whole function at once. Your loop had only looked at the first thing when it gave its answer.', todo: 'Which answer can you be sure about in the middle, and which one only after you have seen everything? That one belongs behind the loop.', lesson: 'lesson-6' } : null;
};

export const signOf = (v: Verdict) => v.tests.map(t => (t.state === 'bad' ? '=' + t.got : t.state)).join('|');
const clean = (out: string) => out.split('\n').filter(l => !l.startsWith('@@')).join('\n').trim();

const watch = async (make: (code: string, extra: string) => string, code: string, nodes: boolean, stdin?: string): Promise<{ r: RunResult; steps: Step[]; endless: boolean } | null> => {
  const c = instrument(code); if (!c) return null;
  const r = await run(make(c, (nodes ? '#define ROBO_NODES\n' : '') + REPORTER), stdin); if (r.stage !== 'run') return null;
  return { r, ...readTrace(r.out) };
};

const byMistake = (m: Mistake, w: { steps: Step[] } | null, focus?: number): Advice => ({ sure: true, title: m.name, text: m.sees, mistake: m, lesson: m.lesson, steps: w?.steps, focus });
const pick = async (load: () => Promise<Record<string, Mistake[]>>, id: string, sign: string, code: string) => {
  const list = (await load().catch(() => ({} as Record<string, Mistake[]>)))[id] ?? [], tight = mask(code).replace(/\s+/g, ''), has = (m: Mistake) => !m.also || new RegExp(m.also).test(tight);
  return list.find(m => m.lucky && has(m)) ?? list.find(m => m.sign === sign && m.also && has(m)) ?? list.find(m => m.sign === sign && has(m)) ?? null;
};

export const coachProblem = async (p: Problem, code: string, v: Verdict): Promise<Advice> => {
  if (!v.tests.length) { const e = explain(v.error, code); return e ? { sure: true, title: e.what, text: '', todo: e.todo, line: e.line, lesson: e.lesson, raw: e.raw } : { sure: false, title: 'It can not run yet', text: v.error }; }
  const i = v.tests.findIndex(t => t.state !== 'good'), t = v.tests[i], test = t.state === 'bad' ? { name: t.name, got: t.got, want: t.want } : { name: t.name, got: '', want: p.tests[i][2] };
  const smell = smells(code); if (smell) return { ...smell, test };
  const known = await pick(async () => (await import('../data/mistakes/gym')).gymMistakes, p.id, signOf(v), code);
  if (t.state === 'slow' || (t.state === 'crash' && /^Time is up/.test(v.error) && p.tests[i][1].length > 0 && !(await quickLoop(p, code, i)))) return known ? { ...byMistake(known, null), test } : { sure: false, word: 'tle', title: 'Right, but too slow', text: 'With a small row nobody notices. With a big one your code does the same work again and again.', todo: 'Look for a loop inside a loop. What do you look up every time, that you could write down once?', lesson: 'lesson-big-o', test };
  const one = { ...p, tests: [p.tests[i]] }, w = await watch((c, x) => program(one, c, x), code, p.pattern !== 'stdin', p.pattern === 'stdin' ? p.tests[i][1] : undefined);
  if (known) return { ...byMistake(known, w, w ? (t.state === 'crash' ? w.steps.length - 1 : 0) : undefined), line: w && t.state === 'crash' ? w.steps.at(-1)?.line : undefined, word: t.state === 'crash' && w ? (w.endless ? 'tle' : crashed(w.steps, code, w.r.error).word) : 'wrong', test };
  if (w && (w.endless || /^Time is up/.test(w.r.error))) return { ...endless(w.steps, code), test };
  if (w?.r.error) return { ...crashed(w.steps, code, w.r.error), test };
  const e = w && early(w.steps, code); if (e) return { ...e, test };
  return { sure: false, word: 'wrong', title: 'It runs, but the answer is not right yet', text: `For ${t.name} the right answer is ${test.want}, and yours is ${t.got || 'nothing'}.`, todo: 'Go through your steps below. Say before every step what SHOULD happen. The first time it does something else, you found it.', steps: w?.steps, focus: 0, test };
};
const quickLoop = async (p: Problem, code: string, i: number) => { const w = await watch((c, x) => program({ ...p, tests: [p.tests[i]] }, c, x), code, p.pattern !== 'stdin', p.pattern === 'stdin' ? p.tests[i][1] : undefined); return !!w && (w.endless || (/^Time is up/.test(w.r.error) && !/\d{4}/.test(p.tests[i][1]))); };

/** says the right thing, but only by luck: bad memory that nobody noticed this time */
export const onlyLuck = async (id: string, n: number, code: string) => !!(await pick(async () => (await import('../data/mistakes/lessons')).lessonMistakes, `${id}#${n}`, '', code))?.lucky;

export const coachLesson = async (id: string, n: number, s: Stage, code: string, r: RunResult): Promise<Advice | null> => {
  if (r.stage === 'none') return null;
  const key = `${id}#${n}`, load = async () => (await import('../data/mistakes/lessons')).lessonMistakes;
  if (r.stage === 'compile') { const e = explain(r.error, code), k = await pick(load, key, 'compile', code); if (k) return { ...byMistake(k, null), line: e?.line, raw: e?.raw }; return e && { sure: true, title: e.what, text: '', todo: e.todo, line: e.line, lesson: e.lesson, raw: e.raw }; }
  if (code.replace(/\s/g, '') === s.codeTemplate.replace(/\s/g, '')) return null;
  const test = s.prints && s.prints !== '*' ? { name: 'Robo says', got: r.out.trim(), want: s.prints } : undefined;
  const smell = smells(code); if (smell) return { ...smell, test };
  const known = await pick(load, key, r.error ? 'crash' : r.out.replace(/\s/g, ''), code);
  const w = /\b(thread|async)\b/.test(code) ? null : await watch((c, x) => x + '#line 1 "main.cpp"\n' + c, code, false, s.stdin);
  if (known) return { ...byMistake(known, w, r.error && w ? w.steps.length - 1 : 0), word: r.error && w ? (w.endless ? 'tle' : crashed(w.steps, code, w.r.error).word) : 'wrong', test };
  if (w && (w.endless || /^Time is up/.test(w.r.error))) return { ...endless(w.steps, code), test };
  if (w?.r.error) return { ...crashed(w.steps, code, w.r.error), test };
  if (!s.prints || sameSaid(clean(r.out), s.prints)) return null;
  return { sure: false, word: 'wrong', title: 'It runs, but it does not say the right thing yet', text: '', todo: 'Go through your steps below and look at the boxes. Where does something happen that you did not expect?', steps: w?.steps, focus: 0, test };
};
