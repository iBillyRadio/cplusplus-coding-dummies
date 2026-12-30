// Puts the learner's Solution into a small program that tries every test and says what came out.
import type { Problem } from '../data/practice';

const HEAD = String.raw`#include <iostream>
#include <vector>
#include <string>
#include <map>
#include <unordered_map>
#include <set>
#include <unordered_set>
#include <stack>
#include <queue>
#include <deque>
#include <list>
#include <algorithm>
#include <functional>
#include <numeric>
#include <utility>
#include <cmath>
#include <climits>
#include <cctype>
#include <chrono>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int x = 0, ListNode* n = nullptr) : val(x), next(n) {} };
struct TreeNode { int val; TreeNode* left; TreeNode* right; TreeNode(int x = 0) : val(x), left(nullptr), right(nullptr) {} };
`;
const USER = '#line 1 "main.cpp"\n';
const TAIL = String.raw`
#line 1 "tests"
namespace lab {
const int N = INT_MIN;
ListNode* train(vector<int> v) { ListNode* h = nullptr; for (int i = (int)v.size() - 1; i >= 0; i--) h = new ListNode(v[i], h); return h; }
vector<int> row(ListNode* h) { vector<int> v; for (int i = 0; h && i < 1000; i++, h = h->next) v.push_back(h->val); return v; }
TreeNode* tree(vector<int> v) {
  if (v.empty()) return nullptr;
  TreeNode* root = new TreeNode(v[0]); queue<TreeNode*> q; q.push(root);
  for (size_t i = 1; i < v.size();) {
    TreeNode* t = q.front(); q.pop();
    if (v[i] != N) { t->left = new TreeNode(v[i]); q.push(t->left); } i++;
    if (i < v.size()) { if (v[i] != N) { t->right = new TreeNode(v[i]); q.push(t->right); } i++; }
  }
  return root;
}
vector<vector<int>> inOrder(vector<vector<int>> v) { for (auto& x : v) sort(x.begin(), x.end()); sort(v.begin(), v.end()); return v; }
string show(bool b) { return b ? "true" : "false"; }
string show(int x) { return to_string(x); }
string show(const string& s) { return s; }
template <class T> string show(const vector<T>& v) { string s = "["; for (size_t i = 0; i < v.size() && i < 20; i++) s += (i ? ", " : "") + show(v[i]); return s + (v.size() > 20 ? ", ...]" : "]"); }
template <class F, class R> void check(int i, F f, R want) {
  cout << "@@start " << i << endl;
  auto a = chrono::steady_clock::now(); R got = f();
  long long ms = chrono::duration_cast<chrono::milliseconds>(chrono::steady_clock::now() - a).count();
  cout << "\n@@" << (got == want ? (ms > 1000 ? "slow" : "good") : "bad") << " " << i << " " << show(got) << "@@" << show(want) << endl;
}
}
using namespace lab;
int main() {
`;

/** extra goes before the learner's code, the line numbers stay right */
export const program = (p: Problem, code: string, extra = '') => p.pattern === 'stdin' ? (extra && extra + USER) + code :
  HEAD + extra + USER + code + TAIL + p.tests.map(([, call, want], i) => `  check(${i}, [&] { ${call} }, ${want});`).join('\n') + '\n  return 0;\n}\n';

export interface TestResult { name: string; state: 'good' | 'bad' | 'slow' | 'crash' | 'never'; got: string; want: string; said: string }

/** reads what the test program said */
export const readTests = (p: Problem, out: string): TestResult[] => p.tests.map(([name], i) => {
  const from = out.indexOf(`@@start ${i}\n`);
  if (from < 0) return { name, state: 'never', got: '', want: '', said: '' };
  const part = out.slice(from + `@@start ${i}\n`.length);
  const m = part.match(new RegExp(`\\n@@(good|bad|slow) ${i} (.*?)@@(.*)`));
  if (!m) return { name, state: 'crash', got: '', want: '', said: part.trim().slice(0, 500) };
  return { name, state: m[1] as TestResult['state'], got: m[2], want: m[3], said: part.slice(0, m.index).trim().slice(0, 500) };
});

/** in a lesson spaces and new lines do not matter; * = it only has to say something */
export const sameSaid = (a: string, b: string) => b === '*' ? a.trim() !== '' : a.replace(/\s/g, '') === b.replace(/\s/g, '');
export const sameText = (a: string, b: string) => a.trim().replace(/[ \t]+\n/g, '\n') === b.trim();
