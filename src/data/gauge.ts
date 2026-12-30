// "Where am I?" The first answer is always the right one, the page mixes them.
// Questions with code are really run by npm test: the right answer must be what the program says.
import { courses } from './courses';

export interface GaugeQ { lesson?: string; noRun?: boolean; q?: string; pre?: string; code?: string; fails?: boolean; a: [string, string, string]; why: string }
export interface Area { id: string; name: string; lessons: string[]; py: string; teach?: string; links?: [string, string][]; qs: [GaugeQ, GaugeQ, GaugeQ] }

const topics: Area[] = [
  { id: 'basics', name: 'Boxes, math and talking', lessons: ['lesson-1', 'lesson-2', 'lesson-math', 'lesson-input'],
    py: 'Python guesses the kind of box, C++ wants to hear it: int x = 5; And 7 / 2 is 3 here, not 3.5. For 3.5 write 7.0 / 2. Every line ends with a ;', qs: [
      { lesson: 'lesson-2', code: 'int a = 5;\nint b = a;\na = 9;\ncout << b;', a: ['5', '9', '14'], why: 'b got a copy of the 5. Changing a later does not touch b.' },
      { lesson: 'lesson-math', code: 'cout << 7 / 2 << " " << 7 % 2;', a: ['3 1', '3.5 1', '3 0'], why: 'Two whole numbers give a whole number: 3. And % is what is left over: 1.' },
      { lesson: 'lesson-math', code: 'double x = 7 / 2;\ncout << x;', a: ['3', '3.5', '4'], why: '7 / 2 is done first, with whole numbers. The 3 then goes into x. Write 7.0 / 2 for 3.5.' }] },
  { id: 'flow', name: 'If and loops', lessons: ['lesson-3', 'lesson-4', 'lesson-control-2'],
    py: 'range(3) is for (int i = 0; i < 3; i++). The { } say what is inside, not the spaces. "and", "or", "not" are usually written &&, ||, !. There is no elif, write else if.', qs: [
      { lesson: 'lesson-4', code: 'for (int i = 0; i < 3; i++) {\n  cout << i;\n}', a: ['012', '123', '0123'], why: 'It starts at 0 and stops before 3.' },
      { lesson: 'lesson-3', code: 'int x = 3;\nif (x = 5) cout << "yes";\nelse cout << "no";', a: ['yes', 'no', 'It does not compile'], why: 'One = puts 5 in x, and 5 counts as true. To ask, you need two: x == 5.' },
      { lesson: 'lesson-control-2', code: 'int day = 1;\nswitch (day) {\n  case 1: cout << "Mon";\n  case 2: cout << "Tue";\n}', a: ['MonTue', 'Mon', 'Tue'], why: 'There is no break, so it falls through into case 2.' }] },
  { id: 'functions', name: 'Functions', lessons: ['lesson-6', 'lesson-functions-2'],
    py: 'No def: you write what comes out, int add(int a, int b). And a vector is COPIED when you give it to a function, unless you write &. In Python a list was never copied.', qs: [
      { lesson: 'lesson-6', pre: 'int twice(int n) { return n * 2; }', code: 'cout << twice(4) + 1;', a: ['9', '10', '8'], why: 'twice(4) becomes 8. Then + 1.' },
      { lesson: 'lesson-functions-2', pre: 'void grow(int n) { n = n + 1; }', code: 'int age = 8;\ngrow(age);\ncout << age;', a: ['8', '9', '1'], why: 'grow only got a copy. The real age did not change.' },
      { lesson: 'lesson-functions-2', pre: 'void grow(int& n) { n = n + 1; }', code: 'int age = 8;\ngrow(age);\ncout << age;', a: ['9', '8', 'It does not compile'], why: 'The & gives the real box, not a copy.' }] },
  { id: 'rows', name: 'Words, arrays and vectors', lessons: ['lesson-7', 'lesson-arrays', 'lesson-5'],
    py: 'list is vector<int>, append is push_back, len(v) is v.size(). There is no v[-1], write v.back(). And s[1:4] is s.substr(1, 3): start and HOW MANY, not start and end.', qs: [
      { lesson: 'lesson-arrays', code: 'int v[4] = {4, 7, 1, 9};\ncout << v[1];', a: ['7', '4', '1'], why: 'The first box is number 0. So number 1 is the 7.' },
      { lesson: 'lesson-5', code: 'vector<int> v = {4, 7};\nv.push_back(1);\ncout << v.size() << " " << v.back();', a: ['3 1', '2 7', '3 4'], why: 'push_back puts it at the end. Now there are 3, and the last one is 1.' },
      { lesson: 'lesson-7', code: 'string s = "robot";\ncout << s.substr(1, 3);', a: ['obo', 'ob', 'rob'], why: 'Start at letter number 1 and take 3 letters.' }] },
  { id: 'classes', name: 'Structs and classes', lessons: ['lesson-structs', 'lesson-9', 'lesson-classes-2'],
    py: '__init__ is a function with the name of the class. You do not write self. Private is really private here, not only an underscore. And the class ends with };', qs: [
      { lesson: 'lesson-structs', pre: 'struct Toy { string name; int price; };', code: 'Toy t = {"car", 5};\nt.price += 2;\ncout << t.price;', a: ['7', '5', 'car7'], why: 'The dot opens one box of the toy. 5 + 2 is 7.' },
      { lesson: 'lesson-9', pre: 'class Dog {\npublic:\n  Dog() { cout << "hi "; }\n  void bark() { cout << "woof"; }\n};', code: 'Dog d;\nd.bark();', a: ['hi woof', 'woof', 'woof hi'], why: 'The constructor runs by itself when the dog is made.' },
      { lesson: 'lesson-classes-2', pre: 'class Bank {\n  int coins = 5;\n};', code: 'Bank b;\ncout << b.coins;', fails: true, a: ['It does not compile', '5', '0'], why: 'In a class everything is private until you write public:' }] },
  { id: 'algos', name: 'Recursion, searching and sorting', lessons: ['lesson-recursion', 'lesson-sorting', 'lesson-binary-search', 'lesson-merge'],
    py: 'sorted(v) is sort(v.begin(), v.end()), and it changes v itself. Python stops deep recursion with a nice message. C++ just falls over.', qs: [
      { lesson: 'lesson-recursion', pre: 'void f(int n) {\n  if (n == 0) return;\n  cout << n;\n  f(n - 1);\n}', code: 'f(3);', a: ['321', '123', '3210'], why: 'It says 3, then asks f(2), which says 2, and so on. At 0 it stops without saying anything.' },
      { lesson: 'lesson-binary-search', q: 'A sorted row has 1000 numbers. How many looks does binary search need, at most?', a: ['About 10', 'About 500', '1000'], why: 'Each look throws half away: 1000, 500, 250... After 10 there is nothing left.' },
      { lesson: 'lesson-merge', q: 'Why is merge sort so much faster than bubble sort for a million numbers?', a: ['It cuts in halves: n log n steps, not n times n', 'It uses less memory', 'It skips numbers that look right'], why: 'n log n is about 20 million steps. n times n is a million million.' }] },
  { id: 'memory', name: 'Pointers and memory', lessons: ['lesson-pointers', 'lesson-memory', 'lesson-memory-sys', 'lesson-rule3'],
    py: 'Python cleaned up for you. Here everything you make with new must get a delete, or you use vector and unique_ptr, which clean up by themselves. This is what gets rusty first, so do not worry.', qs: [
      { lesson: 'lesson-pointers', code: 'int x = 5;\nint* p = &x;\n*p = 8;\ncout << x;', a: ['8', '5', 'A long strange address'], why: 'p knows where x lives. *p walks there and puts 8 inside.' },
      { lesson: 'lesson-memory', q: 'You wrote: int* v = new int[10];   How do you give it back?', a: ['delete[] v;', 'delete v;', 'It cleans itself up'], why: 'new with [ ] needs delete with [ ].' },
      { lesson: 'lesson-memory-sys', q: 'A function makes int x = 5; and gives back &x, its address. What is wrong?', a: ['x is gone when the function ends', 'You can not take the address of an int', 'Nothing, that is fine'], why: 'x lives on the stack. When the function is done, its plates are cleared away, and the note leads to nothing.' }] },
  { id: 'oop', name: 'Inheritance and virtual', lessons: ['lesson-inheritance', 'lesson-abstract'],
    py: 'In Python the child always wins. In C++ it only wins through a pointer or & if the parent wrote virtual. Write override in the child, then the compiler helps you.', qs: [
      { lesson: 'lesson-inheritance', pre: 'struct Animal { int legs = 4; };\nstruct Dog : Animal { string name = "Rex"; };', code: 'Dog d;\ncout << d.name << d.legs;', a: ['Rex4', 'Rex', 'It does not compile'], why: 'A Dog has everything an Animal has, and more.' },
      { lesson: 'lesson-abstract', q: 'class Shape has   virtual void draw() = 0;   What can you NOT do?', a: ['Make a plain Shape', 'Make a class Circle from it', 'Keep a Circle behind a Shape*'], why: '= 0 means: every child must say how. A plain Shape does not know how to draw.' },
      { lesson: 'lesson-inheritance', pre: 'struct Animal { void speak() { cout << "..."; } };\nstruct Dog : Animal { void speak() { cout << "woof"; } };', code: 'Dog d;\nAnimal* a = &d;\na->speak();', a: ['...', 'woof', 'It does not compile'], why: 'There is no virtual. So C++ looks at the kind of the pointer, and that says Animal.' }] },
  { id: 'tools', name: 'Lambdas, errors, bits and templates', lessons: ['lesson-bits', 'lesson-templates', 'lesson-lambdas', 'lesson-errors', 'lesson-file-io'],
    py: 'lambda x: x * 2 is [](int x) { return x * 2; }. raise is throw, except is catch. A list with mixed things does not exist: vector<int> holds only ints.', qs: [
      { lesson: 'lesson-lambdas', code: 'auto add = [](int a, int b) { return a + b; };\ncout << add(2, 3);', a: ['5', '23', 'It does not compile'], why: 'A lambda is a small function in a box called add.' },
      { lesson: 'lesson-errors', code: 'try {\n  throw runtime_error("oops");\n  cout << "A";\n} catch (exception& e) {\n  cout << e.what();\n}', a: ['oops', 'Aoops', 'A'], why: 'throw jumps right into the net. The A is never reached.' },
      { lesson: 'lesson-bits', code: 'cout << (5 & 4) << " " << (1 << 3);', a: ['4 8', '9 3', '1 13'], why: '5 is 101 and 4 is 100. Both have the switch for 4 on. And 1 moved 3 places to the left is 8.' }] },
  { id: 'maps', name: 'Maps, sets and hash tables', lessons: ['lesson-8', 'lesson-hash', 'lesson-sets'],
    py: 'dict is unordered_map, set is unordered_set. "x in d" is d.count(x). Careful: m["cat"] in C++ quietly makes a new box with 0 if there is none. Python would complain.', qs: [
      { lesson: 'lesson-8', code: 'map<string, int> m;\nm["cat"]++;\nm["cat"]++;\ncout << m["cat"];', a: ['2', '1', 'It breaks, there is no cat yet'], why: 'The first [ ] makes a new box with 0 in it. Then it counts.' },
      { lesson: 'lesson-sets', code: 'set<int> s = {3, 1, 3, 2};\ncout << s.size() << " " << *s.begin();', a: ['3 1', '4 3', '3 3'], why: 'The second 3 is not kept. And a set stands in order, so the first one is 1.' },
      { lesson: 'lesson-hash', q: 'Two names get the same hook in a hash table. What happens?', a: ['Both hang there, and it looks through the few on that hook', 'The second one replaces the first', 'The program breaks'], why: 'That is a collision. It is normal, and with enough hooks it stays quick.' }] },
  { id: 'lists', name: 'Lists, stacks and queues', lessons: ['lesson-dynarray', 'lesson-linked-list', 'lesson-dlist', 'lesson-stack-queue'],
    py: 'You used a list as a stack, and deque as a queue. Here they are stack and queue. pop() gives nothing back! First look with top() or front(), then pop().', qs: [
      { lesson: 'lesson-stack-queue', code: 'stack<int> s;\ns.push(1);\ns.push(2);\ns.push(3);\ns.pop();\ncout << s.top();', a: ['2', '3', '1'], why: 'The last one in, 3, goes out first. Now 2 is on top.' },
      { lesson: 'lesson-linked-list', pre: 'struct Node { int val; Node* next; };', code: 'Node c{3, nullptr};\nNode b{2, &c};\nNode a{1, &b};\ncout << a.next->next->val;', a: ['3', '2', '1'], why: 'From a one step to b, one more step to c. c holds 3.' },
      { lesson: 'lesson-dynarray', q: 'A vector is full and you push one more. What does it do?', a: ['It gets a bigger place and moves everything there', 'It throws the oldest one out', 'It puts a link to a second row'], why: 'That one push is slow, but it happens rarely. So push_back is still quick on average.' }] },
  { id: 'trees', name: 'Trees, heaps and graphs', lessons: ['lesson-trees', 'lesson-bst', 'lesson-heap', 'lesson-huffman', 'lesson-graphs', 'lesson-bfs-dfs'],
    py: "Python's heapq has the SMALLEST on top. priority_queue in C++ has the BIGGEST on top. For the smallest you write priority_queue<int, vector<int>, greater<int>>.", qs: [
      { lesson: 'lesson-bst', q: 'A binary search tree has 10 on top. You look for 7. Where do you go first?', a: ['Left', 'Right', 'You must look at both sides'], why: 'Smaller ones live on the left.' },
      { lesson: 'lesson-heap', code: 'priority_queue<int> q;\nq.push(3);\nq.push(9);\nq.push(5);\ncout << q.top();', a: ['9', '3', '5'], why: 'Without anything extra, the biggest is on top.' },
      { lesson: 'lesson-bfs-dfs', q: 'You need the fewest steps out of a maze. What do you take?', a: ['BFS with a queue', 'DFS with recursion', 'Binary search'], why: 'BFS looks at everything 1 step away, then 2 steps. The first time it sees the door is the shortest way.' }] },
  { id: 'cost', name: 'Big O and choosing the right one', lessons: ['lesson-big-o', 'lesson-pick'],
    py: 'The Big O is the same as in Python, so this should come back quickly. "x in list" was O(n) there, too!', qs: [
      { lesson: 'lesson-big-o', q: 'A loop in a loop. Both go over all n things. What does it cost?', a: ['O(n²)', 'O(n)', 'O(log n)'], why: 'For each of the n, you do n more.' },
      { lesson: 'lesson-big-o', q: 'One loop over n things. When it is done, a second loop over n things. What does it cost?', a: ['O(n)', 'O(n²)', 'O(2ⁿ)'], why: 'They stand next to each other, not inside. n + n is still like n.' },
      { lesson: 'lesson-pick', q: 'You look up phone numbers by name, all day long. The order does not matter. What do you take?', a: ['unordered_map', 'vector', 'stack'], why: 'Find something by its name again and again: hash map, O(1) on average.' }] },
  { id: 'habits', name: 'Finding mistakes and clean code', lessons: ['lesson-debugging', 'lesson-testing', 'lesson-refactoring'],
    py: 'Python says "index out of range". C++ may say nothing and give you garbage. So check your loop ends twice.', qs: [
      { lesson: 'lesson-debugging', q: 'vector<int> v has 3 numbers. What is wrong with   for (int i = 0; i <= v.size(); i++) cout << v[i];', a: ['It goes one box too far', 'It leaves out the last one', 'Nothing'], why: 'The boxes are 0, 1, 2. With <= it also opens box 3.' },
      { lesson: 'lesson-testing', q: 'You wrote a function that finds the biggest number. Which tests are the best?', a: ['Only one number, all below zero, twins', '[1,2,3], [4,5,6] and [7,8,9]', 'One very long row'], why: 'Mistakes hide at the edges. Three normal rows all test the same thing.' },
      { lesson: 'lesson-refactoring', q: 'Say it shorter:   if (done == true) return true; else return false;', a: ['return done;', 'return true;', 'return !done;'], why: 'done already is a yes or no.' }] },
  { id: 'patterns', name: 'Hard interview patterns', lessons: ['lesson-dijkstra'], links: [['Sliding window', '/gym/pattern/window'], ['Dynamic programming', '/gym/pattern/dp'], ['BFS and DFS', '/gym/pattern/graph'], ['All patterns', '/gym']],
    teach: 'Roads of different length? Plain BFS counts steps, not miles. Dijkstra is BFS with a heap instead of a line: always go on from the place that is the nearest so far. The first time you take a place out of the heap, you have its shortest way. (No road may have a length below zero.)',
    py: 'The patterns are the same in every language. Only heapq and priority_queue are upside down from each other.', qs: [
      { q: 'Find the longest piece of a text in which no letter comes twice. n is 100,000. What do you take?', a: ['Sliding window', 'Try every piece', 'Sort the letters'], why: 'Longest piece in a row: a frame that grows on the right and shrinks on the left. Every letter goes in once and out once, O(n).' },
      { q: 'Coins of 1, 3 and 4. Pay 6 with the fewest coins. Somebody says: "Always take the biggest coin first."', a: ['Wrong here: that gives 3 coins, but 3 + 3 is 2. Use dynamic programming', 'Right, that is always the best way', 'Wrong: binary search finds it'], why: '4 + 1 + 1 is three coins, 3 + 3 is two. The best for 6 is built from the best for 5, 3 and 2.' },
      { lesson: 'lesson-dijkstra', q: 'Towns with roads of DIFFERENT lengths. You want the shortest way. What do you take?', a: ['Dijkstra: always go on from the nearest town, with a heap', 'BFS with a plain queue', 'DFS, and take the first way it finds'], why: 'Plain BFS thinks every road is equally long. With different lengths you need the heap.' }] },
  { id: 'modern', name: 'Smart pointers and moving', lessons: ['lesson-raii', 'lesson-unique', 'lesson-shared'],
    teach: 'A smart pointer is a note that cleans up after itself. unique_ptr: only ONE note to the box. You can not copy it, only hand it over with move. Then the old note is empty. shared_ptr: many notes to one box, and it counts them. The last one turns off the light. This trick, where the destructor cleans up at the closing }, is called RAII. With it you almost never write delete.',
    py: 'Python counts the notes for you, always. shared_ptr is the same idea. unique_ptr is new for you: one owner, and nobody else.', qs: [
      { lesson: 'lesson-raii', pre: 'struct Door { ~Door() { cout << "shut "; } };', code: '{\n  Door d;\n  cout << "in ";\n}\ncout << "out";', a: ['in shut out', 'in out shut', 'in out'], why: 'd is gone at its closing }. That is when the destructor runs, before "out".' },
      { lesson: 'lesson-unique', code: 'auto p = make_unique<int>(5);\nauto q = move(p);\ncout << (p ? "p has it" : "p is empty") << ", " << *q;', a: ['p is empty, 5', 'p has it, 5', 'It does not compile'], why: 'Only one may own it. move hands it over to q, and p is empty after that.' },
      { lesson: 'lesson-shared', code: 'auto a = make_shared<int>(1);\nauto b = a;\n{\n  auto c = a;\n}\ncout << a.use_count();', a: ['2', '3', '1'], why: 'a and b are there. c came too, but it was gone at the }.' }] },
  { id: 'danger', name: 'Hidden dangers', lessons: ['lesson-danger'],
    teach: 'Undefined behavior means: C++ promises nothing. It may work today and break tomorrow. The usual ones: a box number that is too big, a note to something that is gone, a note into a vector that has grown since, an int that got too big, and deleting a child through a parent without a virtual destructor. Compile with warnings on (/W4 or -Wall -Wextra), and let -fsanitize=address,undefined find them (in Visual Studio: /fsanitize=address).',
    py: 'Python stops and tells you. C++ goes on as if nothing happened. That is the biggest change in your head: no error does NOT mean it is right.', qs: [
      { lesson: 'lesson-danger', noRun: true, q: 'What does this say?', code: 'vector<int> v = {1, 2, 3};\nint& first = v[0];\nv.push_back(4);\ncout << first;', a: ['Nobody can promise anything', 'Always 1', 'It does not compile'], why: 'push_back may move everything to a bigger place. Then first still points to the old place, which is gone.' },
      { lesson: 'lesson-danger', noRun: true, q: 'Animal has no virtual destructor. What is wrong here?', code: 'Animal* a = new Dog();\ndelete a;', a: ['It is undefined, and the things of Dog may never be cleaned up', 'Nothing, delete knows it is a Dog', 'You need delete[]'], why: 'A parent class that you delete through a pointer needs   virtual ~Animal() {}.' },
      { lesson: 'lesson-danger', noRun: true, q: 'What does C++ promise here?', code: 'int x = 2147483647;  // the biggest int\nx = x + 1;', a: ['Nothing, it is undefined', 'x is then the smallest int', 'x becomes a long long by itself'], why: 'Only unsigned numbers are allowed to go around in a circle. For int use long long BEFORE it gets too big.' }] },
  { id: 'threads', name: 'Many things at the same time', lessons: ['lesson-threads', 'lesson-locks'],
    teach: 'A thread is one more worker. Two workers at the same box get in each other\'s way: both read 5, both write 6, and one count is lost. That is a data race. A mutex is a key to the room: only who has the key may go in (use lock_guard, it gives the key back by itself). For a single number, atomic<int> is enough. Do you need two keys? Everybody takes them in the same order, or use scoped_lock with both.',
    py: 'Python usually lets only one thread run Python code at a time (the GIL). In C++ they really all run at once, so you must watch out yourself.', qs: [
      { lesson: 'lesson-threads', q: 'Two threads each do count++ a thousand times. count is a normal int, and it starts at 0. What is in it at the end?', a: ['Nobody can promise it', 'Always 2000', 'Always 1000'], why: 'count++ is really three steps: read, add, write. The two workers get in between each other. That is a data race.' },
      { lesson: 'lesson-locks', q: 'How do you repair that?', a: ['With atomic<int>, or a mutex around it', 'Make count a global variable', 'Give one of the threads a short sleep'], why: 'atomic makes the three steps one. A mutex lets only one worker in. A sleep only hides the problem.' },
      { lesson: 'lesson-locks', q: 'Worker A has key 1 and waits for key 2. Worker B has key 2 and waits for key 1. What happens?', a: ['Both wait forever', 'The faster one gets both', 'C++ throws an exception'], why: 'That is a deadlock. Everybody must take the keys in the same order.' }] },
];

export const levels = [
  { name: 'Beginner', kid: 'You can make small programs.', ids: ['basics', 'flow', 'functions', 'rows'] },
  { name: 'Intermediate', kid: 'You can build things out of classes, and you know the everyday tools.', ids: ['classes', 'algos', 'maps', 'cost', 'habits'] },
  { name: 'Advanced', kid: 'You know what happens inside, and you know your data structures.', ids: ['memory', 'oop', 'tools', 'lists', 'trees'] },
  { name: 'Expert', kid: 'You know the dark corners that many working programmers get wrong.', ids: ['patterns', 'modern', 'danger', 'threads'] },
];
/** all topics, from beginner to expert */
export const areas: Area[] = levels.flatMap(l => l.ids.map(id => topics.find(t => t.id === id)!));
export const levelOf = (a: Area) => levels.findIndex(l => l.ids.includes(a.id));
export type Got = Record<string, boolean>;   // 'basics-0' -> right?
/** two questions for each topic, and a third unless both were wrong */
export const nextUp = (got: Got): [Area, number] | null => {
  for (const a of areas) {
    const [x, y, z] = [0, 1, 2].map(i => got[`${a.id}-${i}`]);
    if (x === undefined) return [a, 0];
    if (y === undefined) return [a, 1];
    if (z === undefined && (x || y)) return [a, 2];
  }
  return null;
};
export type State = 'solid' | 'rusty' | 'new' | 'later';
export const stateOf = (a: Area, got: Got): State => { if (got[a.id + '-0'] === undefined) return 'later'; const n = [0, 1, 2].filter(i => got[`${a.id}-${i}`]).length; return n === 3 ? 'solid' : n ? 'rusty' : 'new'; };
/** rusty: only what was missed. new: the whole topic */
export const revisit = (a: Area, got: Got): string[] => { const s = stateOf(a, got); return s === 'solid' || s === 'later' ? [] : s === 'new' ? a.lessons : [...new Set(a.qs.filter((_, i) => got[`${a.id}-${i}`] === false).flatMap(q => q.lesson ?? []))]; };
const order = courses.flatMap(c => c.lessons);
/** everything to look at again, in the order in which it is taught */
export const wholeList = (got: Got) => areas.flatMap(a => revisit(a, got)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
/** a level is passed with 7 of 10 right answers. You are at the first one you did not pass. */
export const share = (l: number, got: Got) => { const a = areas.filter(x => levelOf(x) === l); return a.reduce((n, x) => n + [0, 1, 2].filter(i => got[`${x.id}-${i}`]).length, 0) / (a.length * 3); };
export const levelNow = (got: Got) => { const i = levels.findIndex((_, l) => share(l, got) < 0.7); return i < 0 ? levels.length : i; };
export const shown = (q: GaugeQ) => [q.pre, q.code].filter(Boolean).join('\n\n');
