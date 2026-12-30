// npm run test:calm: the coach must never blame good code. Every right answer, lesson program and repaired bug goes through the quick look.
import { createServer } from 'vite';
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = <T>(f: string) => vite.ssrLoadModule(f) as Promise<T>;
const { smells } = await load<typeof import('../src/utils/coach')>('/src/utils/coach.ts'), { problems } = await load<typeof import('../src/data/practice')>('/src/data/practice.ts'), { lessons } = await load<typeof import('../src/data/lessons')>('/src/data/lessons.ts'), { bugs } = await load<typeof import('../src/data/bugs')>('/src/data/bugs.ts');
const all: [string, string][] = [...problems.map((p): [string, string] => [p.id, p.answer]), ...lessons.flatMap(l => l.stages.filter(s => s.answer).map((s): [string, string] => [`${l.id}#${s.step}`, s.answer!])), ...bugs.map((b): [string, string] => [b.id, b.fixed]),
  ['if call', 'if (root) q.push(root);'], ['while call', 'while (next(a)) go(b);'], ['do', 'do {\n  n--;\n} while (n > 0);'], ['list', 'while (curr = curr->next) go();'.replace('curr = ', 'curr != ')]];
let bad = 0; for (const [n, c] of all) { const s = smells(c); if (s) { bad++; console.log('BAD ', n, s.line, s.title, '|', c.split('\n')[(s.line ?? 1) - 1]); } }
for (const [n, c] of [['if ;', 'if (a > 0);\n  b++;'], ['for ;', 'for (int i = 0; i < 3; i++);\n  b++;'], ['while ;', 'while (f(a));\n  b++;'], ['one =', 'if (a = 4) b++;'], ['==', 'a == 5;'], ['true', 'while (true) {\n  a++;\n}']]) if (!smells(c)) { bad++; console.log('BAD  does not see:', n); }
console.log(`${all.length} good programs: ${bad ? bad + ' problems' : 'none blamed'}`); await vite.close(); process.exit(bad ? 1 : 0);
