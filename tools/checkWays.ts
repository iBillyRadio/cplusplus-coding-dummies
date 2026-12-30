// npm run test:ways: other good ways must count, wrong ones must not. Everything is really compiled and run.
import { createServer } from 'vite';
import { closeRunner, runCpp } from './cppRunner';
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = <T>(f: string) => vite.ssrLoadModule(f) as Promise<T>;
const { lessons } = await load<typeof import('../src/data/lessons')>('/src/data/lessons.ts'), { HERE } = await load<typeof import('../src/data/stage')>('/src/data/stage.ts');
const { judgeWay, wroteAnswer } = await load<typeof import('../src/utils/ways')>('/src/utils/ways.ts'), { otherWays } = await load<typeof import('../src/data/otherWays')>('/src/data/otherWays.ts');
const { lessonMistakes } = await load<typeof import('../src/data/mistakes/lessons')>('/src/data/mistakes/lessons.ts'), { onlyLuck } = await load<typeof import('../src/utils/coach')>('/src/utils/coach.ts');
const bad: string[] = [], jobs: (() => Promise<void>)[] = [], hit = new Set<string>();
type Swap = [from: string, to: string][];
const put = (t: string, x: string | Swap) => typeof x === 'string' ? t.replace(HERE, () => x) : x.reduce((c, [a, b]) => { if (!c.includes(a)) bad.push('not in the lesson: ' + a); return c.replace(a, () => b); }, t);
const inc = '#include <iostream>\n', gone = `  ${HERE}\n`;
const good: Record<string, (string | Swap)[]> = {
  'lesson-9#2': ['Node(int number) { val = number; }', 'Node(int val) { this->val = val; }', 'explicit Node(int v) : val{v} {}'],
  'lesson-pointers#1': ['cout << &score << endl;', 'int* p = &score;\n  cout << p;', 'auto p = &score; cout << "here: " << p << "\\n";', 'cout << "It lives at " << &score;', [[inc, inc + '#include <cstdio>\n'], [HERE, 'printf("%p", (void*)&score);']]],
  'lesson-rule3#1': ['~Box() { if (p) delete p; }', '~Box() {\n    if (p != nullptr) { delete p; }\n    p = nullptr;\n  }', '~Box() { delete p; p = nullptr; }', [[inc, inc + '#include <memory>\n'], ['int* p;', 'unique_ptr<int> p;'], ['Box(int v) { p = new int(v); }', 'Box(int v) : p(new int(v)) {}'], [HERE, '']]],
  'lesson-testing#1': [[['// include cassert here', '#include <assert.h>'], ['// your assert here', 'assert(1 + 1 == 2);']]],
  'lesson-testing#2': ['int r = add(2, 3);\n  assert(r == 5);', 'assert((add(2, 3) == 5) && "add is broken");', 'if (add(2, 3) != 5) { cout << "broken"; return 1; }'],
  'lesson-testing#3': ['assert(!items.empty() && "nothing here");', 'assert(items.size() == 1);', 'assert(0 < items.size());', 'assert(items.begin() != items.end());', 'if (items.empty()) return 1;'],
  'lesson-refactoring#1': [[['int n = 100', 'int playerHealth = 100'], ['<< n', '<< playerHealth']], [['int n = 100;', 'int health;\n  health = 100;'], ['<< n', '<< health']], [['int n = 100', 'int hp{100}'], ['<< n', '<< hp']]],
  'lesson-refactoring#2': [[['double area = 3.14', 'constexpr double kPi = 3.14;\n  double area = kPi']], [[inc, inc + '#define PI 3.14\n'], ['= 3.14', '= PI']], [['double area = 3.14 * 5 * 5', 'double pi = 3.14;\n  double area = 5 * 5 * pi']]],
  'lesson-refactoring#3': [[['if (isDead == true) {\n    cout << "Game Over";\n  }', 'cout << (isDead ? "Game Over" : "");']]],
  'lesson-danger#2': ['auto first = v[0];', 'const int first = v.front();', 'int first;\n  first = v[0];', 'int first = *v.begin();', 'v.reserve(10);\n  int& first = v[0];'],
  'lesson-locks#1': [[[gone, ''], ['total++;', 'm.lock();\n    total++;\n    m.unlock();']], [[gone, ''], ['  for (int', '  m.lock();\n  for (int'], ['total++;\n  }', 'total++;\n  }\n  m.unlock();']], [['#include <mutex>', '#include <mutex>\n#include <atomic>'], ['int total = 0', 'atomic<int> total{0}'], [HERE, '']]],
  'lesson-locks#2': [[[HERE, 'lock(from.key, to.key);\n  lock_guard<mutex> a(from.key, adopt_lock), b(to.key, adopt_lock);']], [[HERE, 'lock(from.key, to.key);'], ['to.coins++;', 'to.coins++;\n  from.key.unlock();\n  to.key.unlock();']], [[HERE, 'unique_lock<mutex> a(from.key, defer_lock), b(to.key, defer_lock);\n  lock(a, b);']], [['void give', 'mutex all;\n\nvoid give'], [HERE, 'lock_guard<mutex> g(all);']]],
};
/** says the right thing, but does not do the job */
const no: Record<string, (string | Swap)[]> = {
  'lesson-9#2': ['// nothing to do', 'int other = 8;'], 'lesson-pointers#1': ['cout << score;', 'cout << "&score";'], 'lesson-rule3#1': ['~Box() { }', '~Box() { p = nullptr; }'], 'lesson-testing#1': [[['// your assert here', '// assert(true);']]],
  'lesson-testing#2': ['add(2, 3);', 'assert(true);', 'static_assert(true);', 'cout << "";'], 'lesson-testing#3': ['assert(true);', 'items.size();'],
  'lesson-refactoring#1': [[['int n', 'int x'], ['<< n', '<< x']], [['int n = 100;', 'int health = 1; int n = 100;']]], 'lesson-refactoring#2': [[['3.14 * 5 * 5', '78.5']], [['double area', 'const double PI = 3.14;\n  double area']]],
  'lesson-refactoring#3': [[['== true', '!= false']], [['isDead == true', 'true']]], 'lesson-danger#2': ['int first = 1;'],
  'lesson-locks#1': ['lock_guard<mutex>(m);', 'mutex other;\n    lock_guard<mutex> l(other);', 'cout << "";'], 'lesson-locks#2': ['mutex mine;\n  lock_guard<mutex> g(mine);', 'cout << "";'],
};
const of = (key: string) => { const [id, n] = key.split('#'); return { id, s: lessons.find(l => l.id === id)!.stages[+n - 1] }; };
for (const [list, want] of [[good, true], [no, false]] as const) for (const [key, all] of Object.entries(list)) all.forEach((x, i) => jobs.push(async () => {
  const { id, s } = of(key), code = put(s.codeTemplate, x), r = await runCpp(code, s.stdin), w = judgeWay(id, s, code, r, false, r.ok && await onlyLuck(id, s.step, code)), ok = w.kind === 'own' || w.kind === 'lesson';
  if (want && w.kind === 'own' && w.note) hit.add(`${key}|${w.note}`);
  if (ok !== want) bad.push(`${key} ${want ? 'good' : 'wrong'} way ${i}: ${w.kind} | said ${r.out.slice(0, 60)} | ${r.error.slice(0, 200)}`);
}));
for (const l of lessons) for (const s of l.stages) { const key = `${l.id}#${s.step}`, full = s.full ?? s.codeTemplate.replace(HERE, () => s.answer!), said = { ok: true, out: s.prints === '*' ? 'x' : s.prints ?? '' };
  if (judgeWay(l.id, s, full, said, false, false).kind !== 'lesson') bad.push(`${key}: the lesson's own way is not known`);
  if (['own', 'lesson'].includes(judgeWay(l.id, s, s.codeTemplate, said, false, false).kind)) bad.push(`${key}: untouched, and it counts`);
  if (s.strict) { if (!good[key] || !no[key]) bad.push(`${key}: no other ways listed`); (lessonMistakes[key] ?? []).forEach(m => { if (['own', 'lesson'].includes(judgeWay(l.id, s, put(s.codeTemplate, m.code), said, false, !!m.lucky).kind)) bad.push(`${key}: counts a typical mistake: ${m.name}`); }); }
  if (!s.strict && s.answer && wroteAnswer(full, s.codeTemplate, s.prints!, s.full ?? s.answer)) bad.push(`${key}: says that our own answer was written down`);
}
const next = jobs.values(); await Promise.all([1, 2, 3].map(async () => { for (const j of next) await j(); }));
for (const [key, ways] of Object.entries(otherWays)) for (const [, note] of ways) if (!hit.has(`${key}|${note}`)) bad.push(`${key}: nobody tried this way: ${note.slice(0, 60)}`);
const add = lessons.flatMap(l => l.stages.map(s => ({ id: l.id, s }))).find(({ s }) => !s.strict && !s.full && /^\d+$/.test(s.prints ?? '') && !/cout/.test(s.answer ?? '') === false && !/<<\s*"?\d/.test(s.answer!))!;
const cheat = add.s.codeTemplate.replace(HERE, () => `cout << ${add.s.prints};`), w = judgeWay(add.id, add.s, cheat, { ok: true, out: add.s.prints! }, false, false);
if (w.kind !== 'own' || !w.note) bad.push(`${add.id}#${add.s.step}: a written down answer must count and be explained, but: ${JSON.stringify(w)}`);
await closeRunner(); await vite.close(); bad.forEach(b => console.log('BAD  ' + b)); console.log(`${jobs.length} programs, ${hit.size} other ways: ${bad.length ? bad.length + ' problems' : 'all good'}`); process.exit(bad.length ? 1 : 0);
