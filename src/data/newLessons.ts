import type { Lesson } from './lessons';
import { stage, top, type S } from './stage';

const r = String.raw;
export const lesson = (id: string, title: string, concept: string, description: string, story: string, exampleCode: string, efficiencyTip: string, stages: S[]): Lesson => ({
  id, title, module: 'PG1', concept, description, intro: { story, exampleCode, efficiencyTip }, stages: stages.map(stage),
});

const node = 'struct Node { int data; Node* next; Node* prev; };\n\n';
const tnode = 'struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };\n\n';

export const newLessons: Lesson[] = [
  lesson('lesson-math', 'Math', 'The Calculator', 'Add, multiply, share, and see what is left over.',
    'Arithmetic operators work on numeric types. Integer division truncates; the modulo operator gives the remainder.',
    'int each = 7 / 2; // 3\nint left = 7 % 2; // 1', 'number % 2 == 0 means even. number % 10 is the last digit. You will need both in interviews.', [
      ['Make an `int` called `sum` that is `a + b`.', top() + 'int main() {\n  int a = 3, b = 4;\n', '  cout << sum;\n  return 0;\n}', 'int sum = a + b;', '7', '`int sum = a + b;`', [r`intsum=b\+a;`]],
      ['7 cookies, 2 kids. Put what is left over in an `int` called `rest`. Use `%`.', top() + 'int main() {\n  int cookies = 7, kids = 2;\n', '  cout << rest;\n  return 0;\n}', 'int rest = cookies % kids;', '1', '`int rest = cookies % kids;`'],
      ['Add one to `coins` the short way.', top() + 'int main() {\n  int coins = 9;\n', '  cout << coins;\n  return 0;\n}', 'coins++;', '10', '`coins++;`', [r`\+\+coins;`, r`coins\+=1;`, r`coins=coins\+1;`]],
    ]),
  lesson('lesson-arrays', 'Arrays', 'The Row of Boxes', 'Many boxes, one name, numbers from 0.',
    'An array is a fixed-size block of contiguous memory. Indexing is O(1); going out of bounds is undefined behavior.',
    'int toys[3] = {5, 8, 2};\ncout << toys[0]; // 5', '"Remember the biggest so far" is the first interview pattern you learn. You will use it all the time.', [
      ['Put 7 in the first box of `toys`.', top() + 'int main() {\n  int toys[3] = {0, 0, 0};\n', '  cout << toys[0];\n  return 0;\n}', 'toys[0] = 7;', '7', 'The first box has number 0: `toys[0] = 7;`'],
      ['Write a loop that prints each of the 4 boxes.', top() + 'int main() {\n  int toys[4] = {5, 8, 2, 9};\n', '  return 0;\n}', 'for (int i = 0; i < 4; i++) { cout << toys[i]; }', '5829', '`for (int i = 0; i < 4; i++) { cout << toys[i]; }`', [r`for\(int(\w+)=0;\1<4;(\1\+\+|\+\+\1)\)\{?cout<<toys\[\1\]`]],
      ['Inside the loop: if this toy is bigger than `best`, remember it.', top() + 'int main() {\n  int toys[4] = {5, 8, 2, 9};\n  int best = toys[0];\n  for (int i = 1; i < 4; i++) {\n', '  }\n  cout << best;\n  return 0;\n}', 'if (toys[i] > best) { best = toys[i]; }', '9', '`if (toys[i] > best) { best = toys[i]; }`', [r`best=max\((best,toys\[i\]|toys\[i\],best)\);`, r`if\((toys\[i\]>=?best|best<=?toys\[i\])\)\{?best=toys\[i\];`]],
    ]),
  lesson('lesson-bits', 'Bits', 'The Light Switches', 'Numbers made of 0 and 1.',
    'Bitwise operators act on the binary representation of integers: shift, AND, OR, XOR.',
    'int one = 1 << 2;     // 4\nbool on = (5 & 4) != 0; // true', 'x ^ x is 0. That one fact solves the question "every number comes twice, except one".', [
      ['Slide a 1 to the left by 3 places and put it in an `int` called `x`.', top() + 'int main() {\n', '  cout << x;\n  return 0;\n}', 'int x = 1 << 3;', '8', '`int x = 1 << 3;`'],
      ['Turn on switch number 2 in `lights` with `|`.', top() + 'int main() {\n  int lights = 1;\n', '  cout << lights;\n  return 0;\n}', 'lights = lights | (1 << 2);', '5', '`lights = lights | (1 << 2);`', [r`lights\|=\(?1<<2\)?;`, r`lights\|=4;`, r`lights=lights\|(4|1<<2);`]],
      ['If switch number 1 is on in `lights`, print "On".', top() + 'int main() {\n  int lights = 6;\n', '  return 0;\n}', 'if (lights & (1 << 1)) { cout << "On"; }', 'On', '`if (lights & (1 << 1)) { cout << "On"; }`', [r`if\(\(?lights&(\(1<<1\)|2)\)?(!=0|>0)?\)\{?cout<<"On"`]],
    ]),
  lesson('lesson-rule3', 'Rule of Three', 'The Honest Twin', 'Copy what is inside, not only the address.',
    'A class that owns heap memory needs a destructor, a copy constructor and a copy assignment operator.',
    'Box(const Box& o) { p = new int(*o.p); } // new box, same thing inside', 'Modern C++: use vector, string and unique_ptr and you need none of the three. That is the Rule of Zero.', [
      ['Write the destructor `~Box()` that deletes `p`.', top() + 'class Box {\npublic:\n  int* p;\n  Box(int v) { p = new int(v); }\n', '};\n\nint main() {\n  Box b(5);\n  cout << *b.p;\n  return 0;\n}', '~Box() { delete p; }', '5', '`~Box() { delete p; }`', [], true],
      ['Write the copy constructor: `p` gets a NEW int with the value of `*o.p`.', top() + 'class Box {\npublic:\n  int* p;\n  Box(int v) { p = new int(v); }\n  ~Box() { delete p; }\n', '};\n\nint main() {\n  Box a(5);\n  Box b(a);\n  *b.p = 9;\n  cout << *a.p << *b.p;\n  return 0;\n}', 'Box(const Box& o) { p = new int(*o.p); }', '59', '`Box(const Box& o) { p = new int(*o.p); }`', [r`Box\(constBox&(\w+)\)(\{p=newint\(\*\(?\1\.p\)?\);|:p\(newint\(\*\1\.p\)\))`]],
      ['Inside `operator=`: copy the value of `*o.p` into your own box `*p`.', top() + 'class Box {\npublic:\n  int* p;\n  Box(int v) { p = new int(v); }\n  Box(const Box& o) { p = new int(*o.p); }\n  ~Box() { delete p; }\n  Box& operator=(const Box& o) {\n', '    return *this;\n  }\n};\n\nint main() {\n  Box a(5), b(1);\n  b = a;\n  cout << *b.p;\n  *b.p = 9;\n  cout << *a.p;\n  return 0;\n}', '*p = *o.p;', '55', '`*p = *o.p;`'],
    ]),
  lesson('lesson-templates', 'Templates', 'The Empty Spot', 'Write it once, use it for every type.',
    'Templates are compile-time generic code. The compiler makes one version for each type you use.',
    'template <typename T>\nT twice(T x) { return x + x; }', 'All of the standard library (vector, map, sort) is templates.', [
      ['Inside `biggest`: return the bigger of `a` and `b`.', top() + 'template <typename T>\nT biggest(T a, T b) {\n', '}\n\nint main() {\n  cout << biggest(3, 9) << biggest(\'a\', \'c\');\n  return 0;\n}', 'return a > b ? a : b;', '9c', '`return a > b ? a : b;` The ? means: is it true? Then a. If not, b.', [r`if\(a>=?b\)\{?returna;\}?(else)?\{?returnb;`, r`if\(a<=?b\)\{?returnb;\}?(else)?\{?returna;`, r`returnb>=?a\?b:a;`, r`returna<=?b\?b:a;`]],
      ['Put one box called `item`, of kind `T`, in the struct.', top() + 'template <typename T>\nstruct Box {\n', '};\n\nint main() {\n  Box<string> b;\n  b.item = "toy";\n  cout << b.item;\n  return 0;\n}', 'T item;', 'toy', '`T item;`'],
      ['Make a `Box` for `int`, called `b`, with 5 in its `item`.', top() + 'template <typename T>\nstruct Box { T item; };\n\nint main() {\n', '  cout << b.item;\n  return 0;\n}', 'Box<int> b; b.item = 5;', '5', '`Box<int> b; b.item = 5;`', [r`Box<int>b=?\{5\};`]],
    ]),
  lesson('lesson-lambdas', 'Lambdas', 'The Tiny Trick', 'Small functions without a name.',
    'A lambda is an anonymous function object. The capture list says which outside variables it can use.',
    'auto add1 = [](int x) { return x + 1; };\ncout << add1(4); // 5', 'In interviews you will use a lambda to sort by your own rule. Learn that one by heart.', [
      ['Make a lambda called `twice` that takes an `int x` and returns `x * 2`.', top() + 'int main() {\n', '  cout << twice(4);\n  return 0;\n}', 'auto twice = [](int x) { return x * 2; };', '8', '`auto twice = [](int x) { return x * 2; };`', [r`autotwice=\[[&=]?\]\(int(\w+)\)(->int)?\{return(\1\*2|2\*\1|\1\+\1);\};`]],
      ['Sort `v` with a lambda, biggest first.', top('vector', 'algorithm') + 'int main() {\n  vector<int> v = {3, 9, 5};\n', '  for (int x : v) cout << x;\n  return 0;\n}', 'sort(v.begin(), v.end(), [](int a, int b) { return a > b; });', '953', '`sort(v.begin(), v.end(), [](int a, int b) { return a > b; });`', [r`sort\(v\.begin\(\),v\.end\(\),\[[&=]?\]\((const)?int&?(\w+),(const)?int&?(\w+)\)(->bool)?\{return(\2>\4|\4<\2);\}\);`]],
      ['Make a lambda `add` that takes `int x`, has `bonus` in its backpack, and returns `x + bonus`.', top() + 'int main() {\n  int bonus = 10;\n', '  cout << add(5);\n  return 0;\n}', 'auto add = [bonus](int x) { return x + bonus; };', '15', '`auto add = [bonus](int x) { return x + bonus; };`', [r`autoadd=\[(&|=|&?bonus)\]\(int(\w+)\)(->int)?\{return(\2\+bonus|bonus\+\2);\};`]],
    ]),
  lesson('lesson-life', 'Game of Life', 'It Moves!', 'Squares that live, die and are born.',
    "Conway's Game of Life is a cellular automaton on a 2D grid. The next generation is written to a second buffer.",
    'if (n == 3 || (alive && n == 2)) next[r][c] = 1;', 'A 2D grid is one of the most common interview boards. Counting neighbors comes back in "count the islands".', [
      ['Make a grid: `vector<vector<int>>` called `grid`, 3 rows of 3 zeros.', top('vector') + 'int main() {\n', '  cout << grid.size() << grid[0].size() << grid[2][2];\n  return 0;\n}', 'vector<vector<int>> grid(3, vector<int>(3, 0));', '330', '`vector<vector<int>> grid(3, vector<int>(3, 0));`', [r`vector<vector<int>>grid(\(3,vector<int>\(3\)\)|=?\{\{0,0,0\},\{0,0,0\},\{0,0,0\}\});`]],
      ['Inside the loops: if `grid[r][c]` is 1, add one to `alive`.', top('vector') + 'int main() {\n  vector<vector<int>> grid = {{0,1,0},{0,1,0},{0,1,0}};\n  int alive = 0;\n  for (int r = 0; r < 3; r++) {\n    for (int c = 0; c < 3; c++) {\n', '    }\n  }\n  cout << alive;\n  return 0;\n}', 'if (grid[r][c] == 1) { alive++; }', '3', '`if (grid[r][c] == 1) { alive++; }`', [r`if\(grid\[r\]\[c\](==1)?\)\{?(alive\+\+|\+\+alive|alive\+=1);`, r`alive\+=grid\[r\]\[c\];`]],
      ['The rule: return true if `n` is 3, or if `alive` and `n` is 2.', top() + 'bool livesOn(bool alive, int n) {\n', '}\n\nint main() {\n  cout << livesOn(false, 3) << livesOn(true, 2) << livesOn(true, 5) << livesOn(false, 2);\n  return 0;\n}', 'return n == 3 || (alive && n == 2);', '1100', '`return n == 3 || (alive && n == 2);`', [r`return\(?n==3\)?\|\|\(?(alive&&n==2|n==2&&alive)\)?;`]],
    ]),
  lesson('lesson-dynarray', 'Dynamic Array', 'The Moving House', 'How a vector grows.',
    'A dynamic array keeps a pointer, a size and a capacity. Doubling the capacity makes push_back amortized O(1).',
    'if (size == capacity) {\n  // build twice as big, carry over, tear down\n}', 'Amortized O(1): once in a while it is slow, but on average it is one step.', [
      ['Return true if the row is full.', top() + 'bool isFull(int size, int capacity) {\n', '}\n\nint main() {\n  cout << isFull(4, 4) << isFull(3, 4);\n  return 0;\n}', 'return size == capacity;', '10', '`return size == capacity;`', [r`returncapacity==size;`, r`returnsize>=capacity;`]],
      ['Copy all `size` toys from `old` to `bigger` with a loop.', top() + 'int main() {\n  int size = 3;\n  int* old = new int[3]{5, 8, 2};\n  int* bigger = new int[6];\n', '  cout << bigger[0] << bigger[1] << bigger[2];\n  delete[] old;\n  delete[] bigger;\n  return 0;\n}', 'for (int i = 0; i < size; i++) { bigger[i] = old[i]; }', '582', '`for (int i = 0; i < size; i++) { bigger[i] = old[i]; }`', [r`for\(int(\w+)=0;\1<(size|3);(\1\+\+|\+\+\1)\)\{?bigger\[\1\]=old\[\1\];`]],
      ['Tear down the old row `data`, then let `data` point to `bigger`.', top() + 'int main() {\n  int* data = new int[2]{1, 2};\n  int* bigger = new int[4]{1, 2, 3, 0};\n', '  cout << data[2];\n  delete[] data;\n  return 0;\n}', 'delete[] data; data = bigger;', '3', '`delete[] data;` and then `data = bigger;`'],
    ]),
  lesson('lesson-dlist', 'Doubly Linked List', 'Holding Both Hands', 'Two notes in each node.',
    'Each node has next and prev pointers. Removing a known node is O(1).',
    'n->prev->next = n->next;\nn->next->prev = n->prev;', 'A doubly linked list and a hash map together make an LRU cache, a famous interview question.', [
      ['Define a struct `Node` with `int data`, `Node* next` and `Node* prev`.', top(), '\nint main() {\n  Node a{1, nullptr, nullptr};\n  Node b{2, nullptr, &a};\n  cout << b.prev->data;\n  return 0;\n}', 'struct Node { int data; Node* next; Node* prev; };', '1', '`struct Node { int data; Node* next; Node* prev; };`'],
      ['`n` leaves. Let the one before `n` point to the one after `n`.', top() + node + 'int main() {\n  Node a{1}, b{2}, c{3};\n  a.next = &b; b.prev = &a; b.next = &c; c.prev = &b;\n  Node* n = &b;\n', '  cout << a.next->data;\n  return 0;\n}', 'n->prev->next = n->next;', '3', '`n->prev->next = n->next;`'],
      ['Now let the one after `n` point back to the one before `n`.', top() + node + 'int main() {\n  Node a{1}, b{2}, c{3};\n  a.next = &b; b.prev = &a; b.next = &c; c.prev = &b;\n  Node* n = &b;\n  n->prev->next = n->next;\n', '  cout << c.prev->data;\n  return 0;\n}', 'n->next->prev = n->prev;', '1', '`n->next->prev = n->prev;`'],
    ]),
  lesson('lesson-hash', 'Hash Table', 'The Coat Hooks', 'A rule tells you which hook.',
    'A hash function maps keys to bucket indices. Lookup is O(1) on average, and O(n) in the worst case when everything collides.',
    'int hook = hash(name) % hooks;', 'When you look for the same kind of thing again and again, think: hash map. This is the most useful interview tool there is.', [
      ['Return the hook: `number % hooks`.', top() + 'int hookFor(int number, int hooks) {\n', '}\n\nint main() {\n  cout << hookFor(10, 7);\n  return 0;\n}', 'return number % hooks;', '3', '`return number % hooks;`'],
      ['Add every letter of `name` to `sum`.', top('string') + 'int main() {\n  string name = "abc";\n  int sum = 0;\n', '  cout << sum;\n  return 0;\n}', 'for (char c : name) { sum += c; }', '294', '`for (char c : name) { sum += c; }`', [r`for\((char|auto)&?(\w+):name\)\{?sum(\+=\2|=sum\+\2);`, r`for\((int|size_t)(\w+)=0;\2<name\.(size|length)\(\);(\2\+\+|\+\+\2)\)\{?sum(\+=|=sum\+)name\[\2\];`]],
      ['Hang `name` on hook number `h`: push it back into that bucket.', top('string', 'vector') + 'int main() {\n  vector<vector<string>> hooks(7);\n  string name = "Mia";\n  int h = 3;\n', '  cout << hooks[3][0];\n  return 0;\n}', 'hooks[h].push_back(name);', 'Mia', '`hooks[h].push_back(name);`'],
    ]),
  lesson('lesson-merge', 'Merge Sort', 'Half for a Friend', 'Cut it small, then zip it together.',
    'Merge sort is a stable divide-and-conquer sort, O(n log n) in every case, with O(n) extra space.',
    'sortPile(v, lo, mid);\nsortPile(v, mid + 1, hi);\nmerge(v, lo, mid, hi);', 'Quick sort is the other famous one: it does the work before cutting. Fast on average, O(n²) if it cuts badly.', [
      ['The base case: if there is one card or none (`lo >= hi`), return.', top() + 'int calls = 0;\nvoid cut(int lo, int hi) {\n  calls++;\n', '  int mid = lo + (hi - lo) / 2;\n  cut(lo, mid);\n  cut(mid + 1, hi);\n}\n\nint main() {\n  cut(0, 3);\n  cout << calls;\n  return 0;\n}', 'if (lo >= hi) return;', '7', '`if (lo >= hi) return;`', [r`if\((lo>=hi|hi<=lo|lo==hi)\)\{?return;`]],
      ['Find the middle and put it in an `int` called `mid`.', top() + 'int main() {\n  int lo = 2, hi = 11;\n', '  cout << mid;\n  return 0;\n}', 'int mid = lo + (hi - lo) / 2;', '6', '`int mid = lo + (hi - lo) / 2;`', [r`intmid=\((lo\+hi|hi\+lo)\)/2;`]],
      ['Zip: put the smaller of `a[i]` and `b[j]` in `out`, and move on in that pile.', top('vector') + 'int main() {\n  vector<int> a = {1, 5}, b = {2, 9}, out;\n  size_t i = 0, j = 0;\n  while (i < a.size() && j < b.size()) {\n', '  }\n  for (int x : out) cout << x;\n  return 0;\n}', 'if (a[i] <= b[j]) { out.push_back(a[i++]); } else { out.push_back(b[j++]); }', '125', '`if (a[i] <= b[j]) { out.push_back(a[i++]); } else { out.push_back(b[j++]); }`',
        [r`if\(a\[i\]<=?b\[j\]\)\{?out\.push_back\(a\[i(\+\+)?\]\);(i\+\+;|\+\+i;)?\}?else\{?out\.push_back\(b\[j(\+\+)?\]\);`]],
    ]),
  lesson('lesson-bst', 'Binary Search Tree', 'Left, Me, Right', 'Put numbers in, walk them out in order.',
    'Insert and search are O(h), with h the height: O(log n) when balanced, O(n) when it grows into a line. In-order traversal gives sorted output.',
    'void walk(Node* n) {\n  if (!n) return;\n  walk(n->left);\n  cout << n->val;\n  walk(n->right);\n}', 'If you put in 1, 2, 3, 4, 5 in order, the tree becomes one long line. Balanced trees (AVL, red-black) repair that.', [
      ['The empty place: if `n` is `nullptr`, return a new `Node` with `v`.', top() + tnode + 'Node* insert(Node* n, int v) {\n', '  if (v < n->val) n->left = insert(n->left, v);\n  else n->right = insert(n->right, v);\n  return n;\n}\n\nint main() {\n  Node* root = insert(nullptr, 8);\n  insert(root, 3);\n  cout << root->val << root->left->val;\n  return 0;\n}', 'if (n == nullptr) return new Node(v);', '83', '`if (n == nullptr) return new Node(v);`', [r`if\((!n|n==nullptr|nullptr==n|n==NULL)\)\{?returnnewNode\(v\);`]],
      ['If `v` is smaller than `n->val`, insert it on the left: `n->left = insert(...)`.', top() + tnode + 'Node* insert(Node* n, int v) {\n  if (!n) return new Node(v);\n', '  else n->right = insert(n->right, v);\n  return n;\n}\n\nint main() {\n  Node* root = insert(nullptr, 8);\n  insert(root, 3);\n  cout << root->left->val;\n  return 0;\n}', 'if (v < n->val) n->left = insert(n->left, v);', '3', '`if (v < n->val) n->left = insert(n->left, v);`', [r`if\((v<n->val|n->val>v)\)\{?n->left=insert\(n->left,v\);`]],
      ['The walk: first left, then print `n->val`, then right.', top() + tnode + 'void walk(Node* n) {\n  if (!n) return;\n', '}\n\nint main() {\n  Node* root = new Node(5);\n  root->left = new Node(2);\n  root->right = new Node(9);\n  walk(root);\n  return 0;\n}', 'walk(n->left); cout << n->val; walk(n->right);', '259', '`walk(n->left);` then `cout << n->val;` then `walk(n->right);`', [r`walk\(n->left\);cout<<n->val(<<("[^"]*"|endl))?;walk\(n->right\);`]],
    ]),
  lesson('lesson-heap', 'Heap', 'The Most Important First', 'The smallest is always on top.',
    'A binary heap is a complete tree in an array. Push and pop are O(log n), looking at the top is O(1).',
    'priority_queue<int, vector<int>, greater<int>> pq; // smallest on top', 'Without greater<int> the BIGGEST is on top. "Top K" in a question nearly always means: heap.', [
      ['Return the place of the parent of box `i`.', top() + 'int parent(int i) {\n', '}\n\nint main() {\n  cout << parent(1) << parent(2) << parent(5);\n  return 0;\n}', 'return (i - 1) / 2;', '002', '`return (i - 1) / 2;`'],
      ['Finish the loop: while `i > 0` and `h[i]` is smaller than its parent `h[p(i)]`, swap them, then `i = p(i)`.', top('vector', 'utility') + 'int p(int i) { return (i - 1) / 2; }\n\nint main() {\n  vector<int> h = {4, 7, 9, 1};\n  int i = 3;\n', '  cout << h[0];\n  return 0;\n}', 'while (i > 0 && h[i] < h[p(i)]) { swap(h[i], h[p(i)]); i = p(i); }', '1', '`while (i > 0 && h[i] < h[p(i)]) { swap(h[i], h[p(i)]); i = p(i); }`', [r`while\(i>0&&(h\[i\]<h\[p\(i\)\]|h\[p\(i\)\]>h\[i\])\)\{swap\((h\[i\],h\[p\(i\)\]|h\[p\(i\)\],h\[i\])\);i=p\(i\);\}`]],
      ['Make a `priority_queue<int>` called `pq`, push 3, then push 8.', top('queue') + 'int main() {\n', '  cout << pq.top();\n  return 0;\n}', 'priority_queue<int> pq; pq.push(3); pq.push(8);', '8', '`priority_queue<int> pq; pq.push(3); pq.push(8);`', [r`priority_queue<int>pq;pq\.(push|emplace)\(3\);pq\.(push|emplace)\(8\);`]],
    ]),
  lesson('lesson-huffman', 'Huffman', 'Short Codes', 'What comes often gets a short code.',
    'Huffman coding builds an optimal prefix code greedily with a min-heap, in O(n log n).',
    'map<char, int> count;\nfor (char c : text) count[c]++;', 'Counting letters with a map is step one of Huffman, and of a dozen interview questions.', [
      ['Count every letter of `text` in the map `count`.', top('map', 'string') + 'int main() {\n  string text = "banana";\n  map<char, int> count;\n', '  cout << count[\'a\'] << count[\'n\'] << count[\'b\'];\n  return 0;\n}', 'for (char c : text) { count[c]++; }', '321', '`for (char c : text) { count[c]++; }`', [r`for\((const)?(char|auto)&?(\w+):text\)\{?(count\[\3\]\+\+|\+\+count\[\3\]|count\[\3\]\+=1);`]],
      ['Take the smallest out of `pq`: put `pq.top()` in an `int` called `a`, then pop.', top('queue', 'vector') + 'int main() {\n  priority_queue<int, vector<int>, greater<int>> pq;\n  pq.push(5); pq.push(1); pq.push(3);\n', '  cout << a << pq.top();\n  return 0;\n}', 'int a = pq.top(); pq.pop();', '13', '`int a = pq.top(); pq.pop();`'],
      ['Walk down: `codes(n->left, code + "0")`, then the right side with "1".', top('string') + 'struct Node { char ch; Node* left; Node* right; };\n\nvoid codes(Node* n, string code) {\n  if (!n) return;\n  if (!n->left && !n->right) { cout << n->ch << code << " "; return; }\n', '}\n\nint main() {\n  Node a{\'a\', nullptr, nullptr}, b{\'b\', nullptr, nullptr}, c{\'c\', nullptr, nullptr};\n  Node bc{\'-\', &b, &c};\n  Node root{\'-\', &a, &bc};\n  codes(&root, "");\n  return 0;\n}', 'codes(n->left, code + "0"); codes(n->right, code + "1");', 'a0 b10 c11', '`codes(n->left, code + "0"); codes(n->right, code + "1");`'],
    ]),
  lesson('lesson-graphs', 'Graphs', 'Dots and Lines', 'Who is connected to whom?',
    'A graph is a set of vertices and edges. An adjacency list uses O(V + E) memory.',
    'vector<vector<int>> friends(4);\nfriends[0].push_back(1);\nfriends[1].push_back(0);', 'Cities, web pages, courses that need other courses: when things are connected, think graph.', [
      ['Make `friends`: a `vector<vector<int>>` with 4 empty lists.', top('vector') + 'int main() {\n', '  cout << friends.size();\n  return 0;\n}', 'vector<vector<int>> friends(4);', '4', '`vector<vector<int>> friends(4);`'],
      ['0 and 1 are friends. Put 1 in the list of 0, and 0 in the list of 1.', top('vector') + 'int main() {\n  vector<vector<int>> friends(4);\n', '  cout << friends[0][0] << friends[1][0];\n  return 0;\n}', 'friends[0].push_back(1); friends[1].push_back(0);', '10', '`friends[0].push_back(1); friends[1].push_back(0);`', [r`friends\[1\]\.push_back\(0\);friends\[0\]\.push_back\(1\);`]],
      ['Print every friend of 0 with a loop.', top('vector') + 'int main() {\n  vector<vector<int>> friends = {{1, 2}, {0}, {0, 3}, {2}};\n', '  return 0;\n}', 'for (int f : friends[0]) { cout << f; }', '12', '`for (int f : friends[0]) { cout << f; }`', [r`for\((int|auto)&?(\w+):friends\[0\]\)\{?cout<<\2`]],
    ]),
  lesson('lesson-pick', 'Choosing', 'The Right Toy Box', 'What do you do most?',
    'Choosing a data structure is a trade-off between the costs of the operations you use most.',
    'if (seen.count(x)) return true;\nseen.insert(x);', 'Next stop: the Interview gym. There you practice exactly this, until you see it at once.', [
      ['You look up ages by name, very often. Make the quickest: an `unordered_map` from `string` to `int` called `ages`.', top('unordered_map', 'string') + 'int main() {\n', '  ages["Mia"] = 8;\n  cout << ages["Mia"];\n  return 0;\n}', 'unordered_map<string, int> ages;', '8', '`unordered_map<string, int> ages;`'],
      ['Inside the loop: if `x` is already in `seen`, return true.', top('unordered_set', 'vector') + 'bool hasTwin(vector<int> v) {\n  unordered_set<int> seen;\n  for (int x : v) {\n', '    seen.insert(x);\n  }\n  return false;\n}\n\nint main() {\n  cout << hasTwin({1, 2, 1}) << hasTwin({1, 2, 3});\n  return 0;\n}', 'if (seen.count(x)) return true;', '10', '`if (seen.count(x)) return true;`', [r`if\((seen\.count\(x\)(>0|==1|!=0)?|seen\.contains\(x\)|seen\.find\(x\)!=seen\.end\(\))\)\{?returntrue;`]],
      ['Now you: remember `x` by putting it in `seen`.', top('unordered_set', 'vector') + 'bool hasTwin(vector<int> v) {\n  unordered_set<int> seen;\n  for (int x : v) {\n    if (seen.count(x)) return true;\n', '  }\n  return false;\n}\n\nint main() {\n  cout << hasTwin({1, 2, 1}) << hasTwin({1, 2, 3});\n  return 0;\n}', 'seen.insert(x);', '10', '`seen.insert(x);`', [r`seen\.emplace\(x\);`]],
    ]),
];
