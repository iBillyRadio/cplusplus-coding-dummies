// npm test: every lesson and every problem is tried for real. Answers must compile, say the right thing and be accepted;
// an untouched lesson or an unfinished problem must NOT be accepted.
import { createServer } from 'vite';
import { closeRunner, getTool, runCpp } from './cppRunner';

const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = <T>(f: string) => vite.ssrLoadModule(f) as Promise<T>;
const { lessons } = await load<typeof import('../src/data/lessons')>('/src/data/lessons.ts');
const { HERE } = await load<typeof import('../src/data/stage')>('/src/data/stage.ts');
const { courses, names } = await load<typeof import('../src/data/courses')>('/src/data/courses.ts');
const { kid } = await load<typeof import('../src/data/kid')>('/src/data/kid.ts');
const { problems, patterns, spots } = await load<typeof import('../src/data/practice')>('/src/data/practice.ts');
const { pseudo } = await load<typeof import('../src/data/pseudo')>('/src/data/pseudo.ts');
const { limits } = await load<typeof import('../src/data/testpage')>('/src/data/testpage.ts');
const { areas } = await load<typeof import('../src/data/gauge')>('/src/data/gauge.ts');
const { accepts } = await load<typeof import('../src/utils/validation')>('/src/utils/validation.ts');
const { program, readTests, sameText, sameSaid } = await load<typeof import('../src/utils/harness')>('/src/utils/harness.ts');

const bad: string[] = [];
const must = (ok: unknown, what: string) => { if (!ok) bad.push(what); };
const only = process.argv[2];   // lessons | gym | nothing = both

const ids = courses.flatMap(c => c.lessons);
must(new Set(ids).size === ids.length, 'a lesson is listed twice');
ids.forEach((id, i) => {
  must(names[id], `${id}: no plain name`);
  must(kid[id], `${id}: no story`);
  kid[id]?.needs.forEach(([n]) => must(ids.indexOf(n) >= 0 && ids.indexOf(n) < i, `${id} needs ${n}, but that comes later`));
});
problems.forEach(p => must(pseudo[p.id]?.length > 3, `${p.id}: no pseudocode`) ?? must(limits[p.id]?.length, `${p.id}: no constraints`));
problems.forEach(p => must(patterns.some(x => x.id === p.pattern), `${p.id}: unknown pattern`));
patterns.forEach(p => { must(problems.some(x => x.pattern === p.id), `${p.id}: no problem`); p.lessons.forEach(l => must(ids.includes(l), `${p.id}: unknown lesson ${l}`)); });
spots.forEach(s => must(patterns.some(p => p.id === s.pattern) && s.q.split(s.clue).length === 2, `spot "${s.q}": unknown pattern or clue`));

const jobs: (() => Promise<void>)[] = [];
if (only !== 'gym') for (const l of lessons) for (const s of l.stages) {
  const at = `${l.id} step ${s.step}`;
  must(!accepts(s.codeTemplate, s.solution), `${at}: accepted without doing anything`);
  must(s.answer && s.prints, `${at}: no answer`);
  const code = s.full ?? s.codeTemplate.replace(HERE, () => s.answer!);
  must(accepts(code, s.solution), `${at}: the right answer is not accepted`);
  jobs.push(async () => { const r = await runCpp(code, s.stdin); must(r.ok && sameSaid(r.out, s.prints ?? ''), `${at}: wanted "${s.prints}", got "${r.out}" ${r.error}`); });
  if (!s.strict) jobs.push(async () => { const r = await runCpp(s.codeTemplate, s.stdin); must(!(r.ok && sameSaid(r.out, s.prints ?? '')), `${at}: says the right thing without the answer, mark it strict`); });
}
if (only !== 'lessons') for (const p of problems) {
  must(p.gaps.split('___').length > 2, `${p.id}: fewer than 2 gaps`);
  jobs.push(async () => {
    if (p.pattern === 'stdin') {
      for (const [n, i, want] of p.tests) { const r = await runCpp(p.answer, i); must(r.ok && sameText(r.out, want), `${p.id} "${n}": got "${r.out}" ${r.error}`); }
      return;
    }
    const r = await runCpp(program(p, p.answer));
    const t = readTests(p, r.out);
    must(r.ok && t.every(x => x.state === 'good'), `${p.id}: ${r.error} ${JSON.stringify(t.filter(x => x.state !== 'good'))}`);
  });
}
const asked = areas.flatMap(a => a.lessons);
ids.filter(i => i !== 'lesson-life').forEach(i => must(asked.filter(x => x === i).length === 1, `${i}: not in exactly one topic of the test`));
if (only !== 'lessons') areas.forEach(a => a.qs.forEach((q, i) => {
  must((!q.lesson || a.lessons.includes(q.lesson)) && new Set(q.a).size === 3, `test ${a.id} ${i}: lesson or answers`);
  if (q.code && !q.noRun) jobs.push(async () => {
    const r = await runCpp(`${['iostream', 'vector', 'string', 'map', 'set', 'stack', 'queue', 'stdexcept', 'memory'].map(h => `#include <${h}>`).join('\n')}\nusing namespace std;\n${q.pre ?? ''}\nint main() {\n${q.code}\n}\n`);
    must(q.fails ? r.stage === 'compile' : r.ok && r.out.trim() === q.a[0], `test ${a.id} ${i}: wanted "${q.a[0]}", got "${r.out}" ${r.error}`);
  });
}));
const tool = await getTool();
console.log(tool ? `${jobs.length} programs with ${tool.name}` : 'NO C++ COMPILER: only the texts were checked');
if (tool) { const next = jobs.values(); await Promise.all([1, 2, 3, 4].map(async () => { for (const j of next) await j(); })); }
await closeRunner();
await vite.close();
bad.forEach(b => console.log('BAD  ' + b));
console.log(bad.length ? `${bad.length} problems` : 'all good');
process.exit(bad.length ? 1 : 0);
