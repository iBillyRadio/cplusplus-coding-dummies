// npm run test:certs [core1|core2|net|sec]: is every objective there, are the questions and labs complete?
import type { ExamContent, ExamId } from '../src/data/certs/types';
import { exams } from '../src/data/certs/exams';

const weights: Record<ExamId, number[]> = { core1: [13, 23, 25, 11, 28], core2: [28, 28, 23, 21], net: [23, 20, 19, 14, 24], sec: [16, 24, 19, 27, 14] };
const counts: Record<ExamId, number[]> = { core1: [3, 8, 8, 2, 6], core2: [11, 11, 4, 10], net: [8, 4, 5, 3, 5], sec: [3, 6, 4, 8, 6] };
const bad: string[] = [];
const must = (ok: unknown, what: string) => { if (!ok) bad.push(what); };
const only = process.argv[2];
const order = exams.map(e => e.id), codes = (id: ExamId) => counts[id].flatMap((n, d) => Array.from({ length: n }, (_, i) => `${id}/${d + 1}.${i + 1}`));
const all = order.flatMap(codes);

for (const e of exams.filter(x => !only || x.id === only)) {
  let content: ExamContent;
  try { content = (await e.load()).default; } catch (x) { bad.push(`${e.id}: can not load: ${(x as Error).message.split('\n')[0]}`); continue; }
  const { domains, labs } = content;
  must(domains.map(d => d.weight).join() === weights[e.id].join(), `${e.id}: weights`);
  const found = domains.flatMap(d => d.lessons.map(l => `${e.id}/${l.code}`));
  must(found.join() === codes(e.id).join(), `${e.id}: lessons are ${found.join(' ')}`);
  must(found.length === e.topics, `${e.id}: number of topics on the front page`);
  const seen = new Set<string>();
  let n = 0, longest = 0;
  const question = (q: ExamContent['domains'][0]['lessons'][0]['qs'][0], at: string) => {
    n++;
    must(q.a.length === 4 && new Set(q.a.map(x => x.trim().toLowerCase())).size === 4, `${at}: four different answers needed`);
    must(!seen.has(q.q + (q.pre ?? '')), `${at}: asked twice`); seen.add(q.q + (q.pre ?? ''));
    must(q.why.length > 25, `${at}: say why`);
    must(!q.a.some(x => /all of the above|none of the above|both a and b/i.test(x)), `${at}: answers get mixed, no "all of the above"`);
    if (q.a[0].length > Math.max(...q.a.slice(1).map(x => x.length)) * 1.15) longest++;
  };
  for (const d of domains) for (const l of d.lessons) {
    const at = `${e.id}/${l.code}`, me = all.indexOf(at);
    must(l.qs.length >= 8, `${at}: only ${l.qs.length} questions`);
    must(l.parts.length >= 2 && l.parts.every(p => p.t || p.rows?.length), `${at}: parts`);
    must(l.story.length > 120 && l.trick && l.job && l.trap && l.name.length <= 60, `${at}: story, trick, job, trap or name`);
    l.needs.forEach(x => must(all.indexOf(x) >= 0 && all.indexOf(x) < me, `${at} needs ${x}, but that comes later or is unknown`));
    l.qs.forEach((q, i) => question(q, `${at} question ${i + 1}`));
    const text = JSON.stringify(l); must(!/[\u2013\u2014]/.test(text), `${at}: long dash, write a normal sentence`);
  }
  must(longest <= n * 0.4, `${e.id}: in ${longest} of ${n} questions the right answer is clearly the longest one, that gives it away`);
  must(labs.length >= 8 && new Set(labs.map(l => l.id)).size === labs.length, `${e.id}: ${labs.length} labs`);
  for (const l of labs) {
    const at = `${e.id} lab ${l.id}`;
    must(l.codes.length && l.codes.every(c => found.includes(`${e.id}/${c}`)), `${at}: codes`);
    if (l.kind === 'order') must(l.steps.length >= 4 && new Set(l.steps).size === l.steps.length, `${at}: steps`);
    if (l.kind === 'match') { must(l.items.length >= 4 && l.items.every(i => l.choices.includes(i[1])) && new Set(l.items.map(i => i[0])).size === l.items.length, `${at}: items`); must(new Set(l.choices).size === l.choices.length, `${at}: choices`); }
    if (l.kind === 'shell') { must(Object.keys(l.says).length >= 3 && Object.keys(l.says).every(c => c === c.toLowerCase().trim()), `${at}: commands in small letters, 3 or more`); question(l.ask, at); }
  }
  console.log(`${e.id}: ${found.length} lessons, ${n} questions, ${labs.length} labs, right answer longest in ${longest}`);
}
bad.forEach(b => console.log('BAD  ' + b));
console.log(bad.length ? `${bad.length} problems` : 'all good');
process.exit(bad.length ? 1 : 0);
