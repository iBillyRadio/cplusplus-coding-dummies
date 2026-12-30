// There is more than one way. Decides if the learner's way counts, and what is different about it.
import type { Stage } from '../data/lessons';
import { otherWays } from '../data/otherWays';
import { sameSaid } from './harness';
import { accepts, normalizeCode } from './validation';

export type Way =
  | { kind: 'lesson' }                    // just like the lesson
  | { kind: 'own'; note?: string }        // another way, and it works: it counts
  | { kind: 'unsure' }                    // says the right thing, but it said that before, too
  | { kind: 'no' };

const literal = (code: string) => [...normalizeCode(code).matchAll(/cout((?:<<(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|-?[\d.]+|endl))+);/g)].map(m => m[0]);
/** wrote the answer down instead of letting the program find it */
export const wroteAnswer = (code: string, before: string, prints: string, ours = ''): boolean => {
  const own = (c: string) => literal(c).filter(l => !literal(before).includes(l));
  const text = (l: string[]) => l.join('').replace(/cout<<|<<|;|endl|\\n|["'\s]/g, ''), want = prints.replace(/["'\s]/g, '');
  return own(code).length > 0 && text(own(code)) === want && text(own(ours)) !== want;
};
const WROTE = 'You wrote the answer down yourself, and Robo only reads it out. It says the right thing today! But change one number at the top, and it is wrong. The way of this lesson finds the answer again every time.';

/** r = what the program did, or null if it could not run here */
export const judgeWay = (id: string, s: Stage, code: string, r: { ok: boolean; out: string } | null, typed: boolean, lucky: boolean): Way => {
  const right = !!r?.ok && !!s.prints && sameSaid(r.out, s.prints);
  if (accepts(code, s.solution) && (!r?.ok || !s.prints || typed || right)) return { kind: 'lesson' };
  if (!right || lucky || normalizeCode(code) === normalizeCode(s.codeTemplate)) return { kind: 'no' };
  if (!s.strict) return { kind: 'own', note: wroteAnswer(code, s.codeTemplate, s.prints!, s.full ?? s.answer) ? WROTE : undefined };
  const tight = normalizeCode(code), other = otherWays[`${id}#${s.step}`]?.find(([w]) => new RegExp(w).test(tight));
  return other ? { kind: 'own', note: other[1] } : { kind: 'unsure' };
};
