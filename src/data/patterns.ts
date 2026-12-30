// Patterns inside the lessons, and patterns people mix up. The patterns themselves are in practice.ts.
import type { Pattern } from './practice';

/** in a lesson: "with what you just learned you can already solve THIS kind of question" */
export interface Corner {
  pattern: Pattern['id'];
  say: string;        // the bridge from this lesson to the pattern, 2 or 3 small sentences
  q: string;          // a tiny interview question in own words
  clue: string;       // the words in q that whisper it (exactly as in q)
  not: [string, string];   // two other pattern ids to choose from, clearly wrong here
  why: string;        // why this pattern, and why not the more tempting other one
}
export const corners: Record<string, Corner[]> = {};

/** two patterns that look alike: how to tell them apart */
export interface Pair { a: Pattern['id']; b: Pattern['id']; tell: string; ask: [question: string, right: 'a' | 'b', why: string][] }
export const pairs: Pair[] = [];
