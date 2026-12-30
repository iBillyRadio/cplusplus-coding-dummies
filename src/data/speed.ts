// For "How fast is mine?": one big input per problem that grows with n, made so that the slow way really is slow on it.
/** 0 = always the same, 1 = log n, 2 = n, 3 = n log n, 4 = n², 5 = n³, 6 = doubles every time */
export type Grow = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const grows: [name: string, kid: string, twice: string][] = [
  ['O(1)', 'It does not matter how many things there are.', 'Twice as many things: the same work.'],
  ['O(log n)', 'Every step throws half of it away.', 'Twice as many things: only one little step more.'],
  ['O(n)', 'You touch every thing once, or a few times.', 'Twice as many things: twice the work.'],
  ['O(n log n)', 'Like sorting: a little more than once per thing.', 'Twice as many things: a bit more than twice the work.'],
  ['O(n²)', 'For every thing you look at all the others again.', 'Twice as many things: FOUR times the work.'],
  ['O(n³)', 'Three loops in each other.', 'Twice as many things: EIGHT times the work.'],
  ['O(2ⁿ)', 'You try everything.', 'ONE more thing: about twice the work. That explodes.'],
];
const row = (f: string) => `vector<int> v(n); for (int i = 0; i < n; i++) v[i] = ${f}; `, name = 'auto name = [](int i) { string s(8, char(97)); for (int k = 0; k < 8; k++) { s[k] = char(97 + i % 26); i /= 26; } return s; }; ';
const side = 'int a = (int)sqrt((double)n); n = a * a; ', chain = 'vector<vector<int>> r; for (int i = 1; i < n; i++) r.push_back({i, i - 1}); ', star = 'vector<vector<int>> r; for (int i = 1; i < n; i++) r.push_back({0, i}); ';
export interface Speed { goal: Grow; make: string; call: string; small?: boolean; best?: string }
export const speeds: Record<string, Speed> = {
  'two-sum': { goal: 2, make: row('i'), call: 'twoSum(v, 2 * n - 3)' },
  twins: { goal: 2, make: row('i'), call: 'hasTwin(v)' },
  anagram: { goal: 2, make: 'string s(n, char(97)); for (int i = 0; i < n; i++) s[i] = char(97 + i % 26); string t = s; ', call: 'sameLetters(s, t)' },
  groups: { goal: 2, make: `vector<string> w; ${name}for (int i = 0; i < n; i++) w.push_back(name(i)); `, call: 'families(w)' },
  palindrome: { goal: 2, make: 'string s(n, char(97)); ', call: 'isPalindrome(s)' },
  'pair-sorted': { goal: 2, make: row('i'), call: 'pairSorted(v, 2 * n - 3)' },
  'best-k': { goal: 2, make: row('1'), call: 'bestDays(v, n / 2)' },
  'no-repeat': { goal: 2, make: 'string s(n, char(33)); for (int i = 0; i < n; i++) s[i] = char(33 + i % 90); ', call: 'longestPiece(s)' },
  'pieces-k': { goal: 2, make: row('1'), call: 'countPieces(v, n)' },
  brackets: { goal: 2, make: 'string s = string(n / 2, char(40)) + string(n / 2, char(41)); ', call: 'matches(s)' },
  warmer: { goal: 2, make: row('n - i'), call: 'waitDays(v)' },
  find: { goal: 1, make: row('i'), call: 'find(v, n)' },
  slowest: { goal: 2, make: row('1000000'), call: 'slowest(v, 2 * n)' },
  'reverse-list': { goal: 2, make: `${row('i')}ListNode* h = train(v); `, call: 'reverse(h)' },
  circle: { goal: 2, make: `${row('i')}ListNode* h = train(v); `, call: 'hasCircle(h)' },
  depth: { goal: 2, make: `${row('1')}TreeNode* t = tree(v); `, call: 'depth(t)' },
  'is-bst': { goal: 2, make: 'function<TreeNode*(int, int)> grow = [&](int a, int b) -> TreeNode* { if (a > b) return nullptr; int m = (a + b) / 2; TreeNode* t = new TreeNode(m); t->left = grow(a, m - 1); t->right = grow(m + 1, b); return t; }; TreeNode* t = grow(1, n); ', call: 'isBST(t)' },
  levels: { goal: 2, make: `${row('1')}TreeNode* t = tree(v); `, call: 'floors(t)' },
  islands: { goal: 2, make: `${side}vector<string> g(a, string(a, char(49))); `, call: 'islands(g)' },
  maze: { goal: 2, make: `${side}vector<string> g(a, string(a, char(46))); `, call: 'steps(g)' },
  kth: { goal: 3, make: row('i'), call: 'kth(v, n / 2)', best: 'With nth_element it can even be O(n) on average. Say that in the interview!' },
  'top-often': { goal: 3, make: row('i % (n / 2)'), call: 'topOften(v, n / 4)', best: 'With one basket per "how often" it can even be O(n). Say that in the interview!' },
  stairs: { goal: 2, small: true, make: '', call: 'ways(n)' },
  robber: { goal: 2, small: true, make: row('1 + i % 7'), call: 'candy(v)' },
  coins: { goal: 2, small: true, make: 'vector<int> v = {1, 3, 4}; ', call: 'fewest(v, n)' },
  stock: { goal: 2, make: row('i'), call: 'profit(v)' },
  'merge-times': { goal: 3, make: 'vector<vector<int>> t; for (int i = n; i > 0; i--) t.push_back({2 * i, 2 * i + 1}); ', call: 'glue(t)' },
  rooms: { goal: 3, make: 'vector<vector<int>> t; for (int i = 0; i < n; i++) t.push_back({i, i + n}); ', call: 'rooms(t)' },
  'what-first': { goal: 2, make: chain, call: 'order(n, r)' },
  'build-days': { goal: 2, make: chain, call: 'days(n, r)' },
  'friend-groups': { goal: 2, make: star, call: 'groups(n, r)' },
  'extra-road': { goal: 2, make: `${star}r.push_back({1, 2}); `, call: 'extra(n, r)' },
  'word-starts': { goal: 2, make: `vector<string> w, s; ${name}for (int i = 0; i < n; i++) { w.push_back(name(i)); s.push_back(name(i).substr(0, 4)); } `, call: 'countStarts(w, s)' },
  'short-names': { goal: 2, make: `vector<string> w, s; ${name}for (int i = 0; i < n; i++) { w.push_back(name(i) + "z"); s.push_back(name(i)); } `, call: 'shorten(w, s)' },
};
