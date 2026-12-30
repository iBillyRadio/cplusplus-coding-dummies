import type { Mistake } from './types';

/** one mistake, in the order you would tell it */
export const oops = (name: string, code: string, sees: string, q: string, a: [string, string, string], why: string, lesson: string, also?: string): Mistake =>
  ({ name, code, sees, ask: { q, a, why }, lesson, also });

/** looks right on some computers, but only by luck */
export const byLuck = (m: Mistake): Mistake => ({ ...m, lucky: true });

/** puts the body of a function into the Solution class of the gym */
export const inClass = (sig: string) => (body: string) => `class Solution {\npublic:\n  ${sig} {\n    ${body.trim().replace(/\n/g, '\n    ')}\n  }\n};`;
