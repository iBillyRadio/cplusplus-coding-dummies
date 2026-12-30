// "How fast is mine?": runs the learner's own code with more and more things and counts the steps.
// It counts every line, and also the work that is hidden inside the library (sort, find, erase, a heap, ...).
import type { Problem } from '../data/practice';
import { speeds, type Grow } from '../data/speed';
import { program } from './harness';
import { run } from './run';
import { instrument, mask } from './trace';

const CAP = 4_000_000, BIG = [100, 200, 400, 800, 1600, 3200], SMALL = [5, 10, 15, 20, 25, 30, 35, 40];
const LIB = { all: 'reverse accumulate max_element min_element minmax_element count count_if find find_if fill iota unique all_of any_of none_of is_sorted copy transform replace remove remove_if for_each'.split(' '), sort: ['sort', 'stable_sort'], log: ['lower_bound', 'upper_bound', 'binary_search', 'equal_range'] };
const NAMES = [...LIB.all, ...LIB.sort, ...LIB.log, 'nth_element'];
const wrap = (n: string, cost: string) => `struct ${n}_ { template <class I, class... R> decltype(auto) operator()(I a, I b, R&&... r) const { double n = (double)std::distance(a, b); add(${cost}); return std::${n}(a, b, std::forward<R>(r)...); } };`;
const COUNTER = `
namespace robo_ {
inline double& count() { static double n = 0; return n; }
inline void add(double k) { count() += k; if (count() > ${CAP}) { std::cout << "\\n@@cap" << std::endl; std::_Exit(0); } }
inline double lg(double n) { return n < 2 ? 1 : std::log2(n); }
template <class... T> inline void at(int, const char*, const T&...) { add(1); }
template <class T> inline void look(const T& x, bool moves) {
  if constexpr (requires { typename T::hasher; }) return;
  else if constexpr (requires { typename T::key_compare; } || requires { typename T::value_compare; }) add(lg((double)x.size()));
  else if constexpr (requires { x.size(); x.begin(); }) { if (moves) add((double)x.size()); }
}
${LIB.all.map(n => wrap(n, 'n')).join('\n')}
${LIB.sort.map(n => wrap(n, 'n * lg(n)')).join('\n')}
${LIB.log.map(n => wrap(n, 'lg(n)')).join('\n')}
struct nth_element_ { template <class I, class... R> void operator()(I a, I m, I b, R&&... r) const { add(2.0 * (double)std::distance(a, b)); std::nth_element(a, m, b, std::forward<R>(r)...); } };
}
`;

/** the same code, but it counts its steps. null = written in a way we can not read */
export const counted = (code: string): string | null => {
  const c = instrument(code); if (!c) return null;
  const clean = mask(code), own = new Set([...clean.matchAll(/([\w>&*\]])\s+[&*]?([a-z_]+)\s*\([^()]*\)\s*(?:const\s*)?\{/g)].map(m => m[2]));
  // a box can have the same name as a library function, like vector<int> count(26, 0)
  for (const m of clean.matchAll(/(?:>|\b(?:int|auto|string|bool|long|double|char|size_t))\s*[&*]?\s*([a-z_]+)\s*[({=;,[]/g)) own.add(m[1]);
  const maps = [...clean.matchAll(/(?<!\w)(?:multi)?map\s*<[^;=(){}]*>\s*&?\s*(\w+)/g)].map(m => m[1]);
  let out = c.replace(new RegExp(`(?<![\\w.>:])(?:std::)?(${NAMES.join('|')})\\s*\\(`, 'g'), (all, n: string) => (own.has(n) ? all : `robo_::${n}_{}(`));
  out = out.replace(/(?<![\w.>)\]])([A-Za-z_]\w*)\.(push|pop|insert|emplace|find|count|erase|substr|contains|lower_bound|upper_bound)\s*\((?!\s*\w+\.end\(\))/g, (_, x: string, f: string) => `(robo_::look(${x}, ${/^(push|pop|emplace)$/.test(f) ? 'false' : 'true'}), ${x}).${f}(`);
  for (const m of new Set(maps)) out = out.replace(new RegExp(`(?<![\\w.>"])${m}\\[`, 'g'), `(robo_::look(${m}, false), ${m})[`);
  // a row that is handed over without & is copied, all of it
  return out.replace(/\(([^(){};]*)\)\s*(?:const\s*)?\{/g, (all, ps: string) => all + ps.split(/,(?![^<]*>)/).map(p => /^\s*(?:const\s+)?(?:std::)?(?:vector\s*<.*>|string)\s+(\w+)\s*$/.exec(p)?.[1]).filter(Boolean).map(n => ` robo_::add((double)${n}.size());`).join(''));
};

export interface Measured { points: [n: number, steps: number][]; capped: boolean; grow: Grow }
/** from the last two sizes: how much more work do more things make? */
export const growth = (points: [number, number][], capped: boolean, small: boolean): Grow | null => {
  if (points.length < 2) return capped && small ? 6 : null;
  const [[n1, a], [n2, b]] = points.slice(-2), e = Math.log(b / a) / Math.log(n2 / n1);
  if (small && (capped || e > 3.4)) return 6;
  if (b - a < 0.5) return 0;
  return e < 0.45 ? 1 : e < 1.03 ? 2 : e < 1.5 ? 3 : e < 2.45 ? 4 : e < 3.4 ? 5 : 6;
};
export const measure = async (p: Problem, code: string, go = run): Promise<Measured | null> => {
  const s = speeds[p.id], c = s && counted(code); if (!c) return null;
  const call = `for (int n0 : {${(s.small ? SMALL : BIG).join(', ')}}) { int n = n0; ${s.make}robo_::count() = 0; (void)Solution().${s.call}; double k = robo_::count(); std::cout << "\\n@@n " << n << " " << (long long)k << std::endl; } return 0;`;
  const r = await go(program({ ...p, tests: [['speed', call, '0']] }, c, COUNTER)); if (r.stage !== 'run') return null;
  const points = [...r.out.matchAll(/^@@n (\d+) (\d+)/gm)].map((m): [number, number] => [+m[1], +m[2]]), capped = r.out.includes('@@cap') || /^Time is up/.test(r.error);
  if (r.error && !capped) return null;
  const grow = growth(points, capped, !!s.small); return grow === null ? null : { points, capped, grow };
};
