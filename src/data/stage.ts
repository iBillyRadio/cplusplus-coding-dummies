import type { Stage } from './lessons';

export const HERE = '// your code here';
export type S = [task: string, before: string, after: string, answer: string, prints: string, hint: string, tight?: string[], strict?: boolean, stdin?: string];

/** answer goes where HERE stands; prints = what the finished program must say; tight = other ways to write it (regex on code without spaces) */
export const stage = (s: S, i: number): Stage => ({
  step: i + 1, instruction: s[0], codeTemplate: `${s[1]}  ${HERE}\n${s[2]}`, answer: s[3], prints: s[4], strict: s[7], stdin: s[8], hint: s[5],
  solution: [s[3], ...(s[6] ?? []).map(p => 'tight:' + p)],
});
export const top = (...inc: string[]) => ['iostream', ...inc].map(x => `#include <${x}>\n`).join('') + 'using namespace std;\n\n';
