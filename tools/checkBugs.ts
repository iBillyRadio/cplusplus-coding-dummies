// npm run test:bugs: every broken program must really break the way it says, and the repaired one must say the right thing
import { bugs } from '../src/data/bugs';
import { names } from '../src/data/courses';
import { errorWords, wordFor } from '../src/data/errors';
import { closeRunner, runCpp } from './cppRunner';
const bad: string[] = [], must = (ok: unknown, t: string) => { if (!ok) bad.push(t); }, it = bugs.values();
for (const e of errorWords) { must(names[e.lesson], `${e.id}: lesson`); e.real.forEach(r => must(new RegExp(e.match, 'i').test(r), `${e.id}: does not know its own message "${r}"`)); }
must(new Set(bugs.map(b => b.id)).size === bugs.length, 'ids');
await Promise.all([1, 2, 3].map(async () => { for (const b of it) {
  must(names[b.lesson] && errorWords.some(e => e.id === b.word) && new Set(b.ask.a).size === 3, `${b.id}: lesson, word or answers`);
  const r = await runCpp(b.code), f = await runCpp(b.fixed), how = r.stage === 'compile' ? 'compile' : /^Time is up/.test(r.error) ? 'endless' : r.error ? 'crash' : 'wrong';
  must(how === b.how && !(r.ok && r.out.trim() === b.prints), `${b.id}: should be ${b.how}, is ${how}: ${r.out.slice(0, 80)} ${r.error.slice(0, 200)}`);
  must(f.ok && f.out.trim() === b.prints, `${b.id}: repaired says "${f.out}" ${f.error}`);
  if (process.env.SHOW) console.log(b.id, '|', r.error.split('\n')[0].slice(0, 110), '| word:', wordFor(r.error)?.id, 'wanted', b.word);
} }));
await closeRunner(); bad.forEach(b => console.log('BAD  ' + b)); console.log(`${bugs.length} broken programs, ${errorWords.length} error words: ${bad.length ? bad.length + ' problems' : 'all good'}`); process.exit(bad.length ? 1 : 0);
