// npm run test:coach [gym|lessons] [id]: really runs every typical mistake, writes down its answers, and checks that the coach will know it again.
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { closeRunner, runCpp } from './cppRunner';
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = <T>(f: string) => vite.ssrLoadModule(f) as Promise<T>;
const { gymMistakes } = await load<typeof import('../src/data/mistakes/gym')>('/src/data/mistakes/gym.ts');
const { lessonMistakes } = await load<typeof import('../src/data/mistakes/lessons')>('/src/data/mistakes/lessons.ts');
const { problems } = await load<typeof import('../src/data/practice')>('/src/data/practice.ts');
const { lessons } = await load<typeof import('../src/data/lessons')>('/src/data/lessons.ts');
const { courses, names } = await load<typeof import('../src/data/courses')>('/src/data/courses.ts');
const { HERE } = await load<typeof import('../src/data/stage')>('/src/data/stage.ts');
const { program, readTests, sameSaid, sameText } = await load<typeof import('../src/utils/harness')>('/src/utils/harness.ts');
const { signOf } = await load<typeof import('../src/utils/coach')>('/src/utils/coach.ts');
const { accepts } = await load<typeof import('../src/utils/validation')>('/src/utils/validation.ts');
const { mask } = await load<typeof import('../src/utils/trace')>('/src/utils/trace.ts');
const [kind, one] = process.argv.slice(2), FILE = 'src/data/mistakes/signs.json', got: Record<string, string> = {}, bad: string[] = [], jobs: (() => Promise<void>)[] = [];
const must = (ok: unknown, what: string) => { if (!ok) bad.push(what); };
if (kind !== 'lessons') {
  Object.keys(gymMistakes).forEach(id => must(problems.some(p => p.id === id), `gym ${id}: no such problem`));
  for (const p of problems) { const ms = gymMistakes[p.id] ?? []; if (!one) must(ms.length >= 3, `gym ${p.id}: only ${ms.length} mistakes`); if (one && one !== p.id) continue;
    ms.forEach((m, i) => jobs.push(async () => {
      if (p.pattern === 'stdin') { const tests = []; for (const [name, input, want] of p.tests) { const r = await runCpp(m.code, input); if (r.stage !== 'run') return void bad.push(`gym ${p.id} ${i}: does not compile: ${r.error}`); tests.push({ name, state: r.error ? 'crash' as const : sameText(r.out, want) ? 'good' as const : 'bad' as const, got: r.out.trim(), want, said: '' }); } got[`gym/${p.id}/${i}`] = signOf({ tests, error: '', all: false }); return; }
      const r = await runCpp(program(p, m.code)); if (r.stage !== 'run') return void bad.push(`gym ${p.id} ${i} "${m.name}": does not compile: ${r.error}`);
      const tests = readTests(p, r.out); must(tests.some(t => t.state !== 'good'), `gym ${p.id} ${i} "${m.name}": all tests are green. Add a test to practice.ts that catches it, or take another mistake`); got[`gym/${p.id}/${i}`] = signOf({ tests, error: r.error, all: false }); })); }
}
if (kind !== 'gym') {
  const dsa = courses.find(c => c.id === 'DSA')!.lessons;
  for (const l of lessons) for (const s of l.stages) { const key = `${l.id}#${s.step}`, ms = lessonMistakes[key] ?? []; if (!one && dsa.includes(l.id)) must(ms.length >= 2, `lesson ${key}: only ${ms.length} mistakes`); if (one && !key.startsWith(one)) continue;
    ms.forEach((m, i) => jobs.push(async () => { const code = s.codeTemplate.replace(HERE, () => m.code), r = await runCpp(code, s.stdin);
      must(m.lucky ? !accepts(code, s.solution) && m.also : !(accepts(code, s.solution) && (!r.ok || !s.prints)) && !(r.ok && sameSaid(r.out, s.prints ?? '')), `lesson ${key} ${i} "${m.name}": would be accepted as right`); got[`lessons/${key}/${i}`] = r.stage === 'compile' ? 'compile' : r.error ? 'crash' : r.out.replace(/\s/g, ''); if (r.stage === 'compile') must(m.also, `lesson ${key} ${i}: does not compile, so it needs "also"`); })); }
}
const it = jobs.values(); await Promise.all([1, 2, 3].map(async () => { for (const j of it) await j(); }));
for (const [k, all, code] of [['gym', gymMistakes, (_: string, c: string) => c], ['lessons', lessonMistakes, (key: string, c: string) => { const [id, n] = key.split('#'), s = lessons.find(l => l.id === id)?.stages.find(x => String(x.step) === n); return s ? s.codeTemplate.replace(HERE, () => c) : c; }]] as const) for (const [id, ms] of Object.entries(all)) ms.forEach((m, i) => { const sign = got[`${k}/${id}/${i}`]; if (sign === undefined) return; const at = `${k} ${id} ${i} "${m.name}"`;
  const tight = mask(code(id, m.code)).replace(/\s+/g, ''), hits = (x: typeof m) => !x.also || new RegExp(x.also).test(tight), same = ms.map((x, j) => ({ x, j })).filter(({ j }) => got[`${k}/${id}/${j}`] === sign);
  must(hits(m), `${at}: "also" does not fit its own code (compare without spaces, texts are blanked)`); const first = same.find(({ x }) => x.also && hits(x)) ?? same.find(({ x }) => hits(x)); must(first?.j === i, `${at}: gives the same answers as "${first?.x.name}". Add a test in practice.ts that tells them apart (gym), or "also"`);
  must(names[m.lesson], `${at}: unknown lesson ${m.lesson}`); must(new Set(m.ask.a).size === 3 && m.sees.length > 40 && m.ask.why.length > 20 && m.name.length < 60, `${at}: texts`); must(!/[\u2013\u2014]/.test(JSON.stringify(m)), `${at}: long dash`); });
const old = JSON.parse(readFileSync(FILE, 'utf8')) as Record<string, string>, keep = Object.fromEntries(Object.entries(old).filter(([k]) => { const [a, id, i] = k.split('/'); return ((a === 'gym' ? gymMistakes : lessonMistakes)[id]?.length ?? 0) > +i; }));
writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.entries({ ...keep, ...got }).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + '\n');
await closeRunner(); await vite.close(); bad.forEach(b => console.log('BAD  ' + b.slice(0, 500))); console.log(`${jobs.length} mistakes tried. ` + (bad.length ? `${bad.length} problems` : 'all good')); process.exit(bad.length ? 1 : 0);
