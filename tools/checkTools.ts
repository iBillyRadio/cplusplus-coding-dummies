// npm run test:tools: the toolbox programs say what we promise, slow answers are right but really slow, and "How fast is mine?" tells the truth.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { closeRunner, runCpp } from './cppRunner';
const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = <T>(f: string) => vite.ssrLoadModule(f) as Promise<T>;
const { tools, reach } = await load<typeof import('../src/data/tools')>('/src/data/tools.ts'), { faster } = await load<typeof import('../src/data/faster')>('/src/data/faster.ts'), { speeds, grows } = await load<typeof import('../src/data/speed')>('/src/data/speed.ts');
const { measure } = await load<typeof import('../src/utils/speed')>('/src/utils/speed.ts'), { problems, patterns } = await load<typeof import('../src/data/practice')>('/src/data/practice.ts'), { program, readTests } = await load<typeof import('../src/utils/harness')>('/src/utils/harness.ts');
const bad: string[] = [], must = (ok: unknown, what: string) => { if (!ok) bad.push(what); }, jobs: (() => Promise<void>)[] = [], counts: Record<string, [number, number][]> = {}, FILE = 'src/data/steps.json';
const has = (id: string) => tools.some(t => t.id === id), show = (m: Awaited<ReturnType<typeof measure>>) => (m ? `${grows[m.grow][0]} ${m.points.map(p => p.join(':')).join(' ')}` : 'not measured');
must(new Set(tools.map(t => t.id)).size === tools.length, 'a tool is there twice');
for (const t of tools) { t.patterns.forEach(p => must(patterns.some(x => x.id === p), `${t.id}: unknown pattern ${p}`));
  jobs.push(async () => { const r = await runCpp(`${['iostream', 'vector', 'string', 'map', 'set', 'unordered_map', 'unordered_set', 'stack', 'queue', 'deque', 'algorithm', 'numeric', 'functional', 'cmath', 'cctype'].map(h => `#include <${h}>`).join('\n')}\nusing namespace std;\nint main() {\n${t.code}\n}\n`); must(r.ok && r.out.trim() === t.prints, `tool ${t.id}: wanted "${t.prints}", got "${r.out}" ${r.error}`); }); }
for (const r of reach) must(has(r.right) && r.not.every(has) && new Set([r.right, ...r.not]).size === 3, `reach "${r.q}"`);
for (const p of problems) { const s = speeds[p.id]; if (!s) { must(p.pattern === 'stdin' || p.id === 'subsets', `${p.id}: no speed`); continue; }
  jobs.push(async () => { const m = await measure(p, p.answer, runCpp); must(m?.grow === s.goal, `${p.id}: our answer should be ${grows[s.goal][0]}, but: ${show(m)}`); if (m) counts[p.id] = m.points; }); }
for (const f of faster) { const p = problems.find(x => x.id === f.id)!; must(p && f.tools.every(has), `faster ${f.id}: unknown`); must(new Set(f.hurt).size === 3 && new Set(f.tool).size === 3, `faster ${f.id}: choices`);
  jobs.push(async () => { const r = await runCpp(program({ ...p, tests: p.tests.filter(t => !/\d{5}/.test(t[1])) }, f.slow)), t = readTests({ ...p, tests: p.tests.filter(x => !/\d{5}/.test(x[1])) }, r.out); must(r.ok && t.every(x => x.state === 'good' || x.state === 'slow'), `faster ${f.id}: the slow one must be right: ${r.error} ${JSON.stringify(t.filter(x => x.state !== 'good')).slice(0, 200)}`);
    const m = await measure(p, f.slow, runCpp); must(m && m.grow > speeds[p.id].goal, `faster ${f.id}: the slow one is not slow: ${show(m)}`); if (m) counts['slow/' + f.id] = m.points; }); }
/** other ways people write it. [problem, code, what it really costs] */
const more: [string, string, number][] = [
  ['twins', 'class Solution {\npublic:\n  bool hasTwin(vector<int>& nums) {\n    sort(nums.begin(), nums.end());\n    for (int i = 1; i < (int)nums.size(); i++) if (nums[i] == nums[i - 1]) return true;\n    return false;\n  }\n};', 3],
  ['twins', 'class Solution {\npublic:\n  bool hasTwin(vector<int>& nums) {\n    for (int x : nums) if (count(nums.begin(), nums.end(), x) > 1) return true;\n    return false;\n  }\n};', 4],
  ['twins', 'class Solution {\npublic:\n  bool hasTwin(vector<int>& nums) {\n    set<int> seen;\n    for (int x : nums) { if (seen.count(x)) return true; seen.insert(x); }\n    return false;\n  }\n};', 3],
  ['find', 'class Solution {\npublic:\n  int find(vector<int>& v, int target) {\n    auto it = lower_bound(v.begin(), v.end(), target);\n    return it != v.end() && *it == target ? it - v.begin() : -1;\n  }\n};', 1],
  ['find', 'class Solution {\npublic:\n  int look(vector<int> v, int t, int a, int b) {\n    if (a > b) return -1;\n    int m = (a + b) / 2;\n    if (v[m] == t) return m;\n    return v[m] < t ? look(v, t, m + 1, b) : look(v, t, a, m - 1);\n  }\n  int find(vector<int>& v, int target) { return look(v, target, 0, (int)v.size() - 1); }\n};', 3],
  ['kth', 'class Solution {\npublic:\n  int kth(vector<int>& v, int k) {\n    nth_element(v.begin(), v.begin() + k - 1, v.end(), greater<int>());\n    return v[k - 1];\n  }\n};', 2],
  ['kth', 'class Solution {\npublic:\n  int kth(vector<int>& v, int k) {\n    std::sort(v.rbegin(), v.rend());\n    return v[k - 1];\n  }\n};', 3],
  ['robber', 'class Solution {\npublic:\n  int go(vector<int>& v, int i) {\n    if (i >= (int)v.size()) return 0;\n    return max(go(v, i + 1), v[i] + go(v, i + 2));\n  }\n  int candy(vector<int>& v) { return go(v, 0); }\n};', 6],
  ['robber', 'class Solution {\npublic:\n  unordered_map<int, int> memo;\n  int go(vector<int>& v, int i) {\n    if (i >= (int)v.size()) return 0;\n    if (memo.count(i)) return memo[i];\n    return memo[i] = max(go(v, i + 1), v[i] + go(v, i + 2));\n  }\n  int candy(vector<int>& v) { memo.clear(); return go(v, 0); }\n};', 2],
  ['best-k', 'class Solution {\npublic:\n  int bestDays(vector<int>& v, int k) {\n    int best = INT_MIN;\n    for (int i = 0; i + k <= (int)v.size(); i++) best = max(best, accumulate(v.begin() + i, v.begin() + i + k, 0));\n    return best;\n  }\n};', 4],
  ['stock', 'class Solution {\npublic:\n  int profit(vector<int>& prices) {\n    int low = prices[0], best = 0;\n    for (int i = 0; i < (int)prices.size(); i++) {\n      if (prices[i] < low) low = prices[i];\n      else if (prices[i] - low > best) best = prices[i] - low;\n    }\n    return best;\n  }\n};', 2],
];
more.forEach(([id, code, want], i) => jobs.push(async () => { const m = await measure(problems.find(p => p.id === id)!, code, runCpp); must(m?.grow === want, `other way ${i} (${id}): should be ${grows[want][0]}, but: ${show(m)}`); }));
const it = jobs.values(); await Promise.all([1, 2, 3].map(async () => { for (const j of it) await j(); }));
await closeRunner(); await vite.close(); const now = JSON.stringify(Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1)))) + '\n';
if (!bad.length && (!existsSync(FILE) || readFileSync(FILE, 'utf8').replace(/\r/g, '') !== now)) { writeFileSync(FILE, now); console.log('new step counts written'); }
bad.forEach(b => console.log('BAD  ' + b.slice(0, 700))); console.log(`${jobs.length} programs, ${tools.length} tools, ${faster.length} slow ones: ${bad.length ? bad.length + ' problems' : 'all good'}`); process.exit(bad.length ? 1 : 0);
