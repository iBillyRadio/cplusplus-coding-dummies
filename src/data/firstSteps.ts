// The three code steps of the first 33 lessons. Every one is a whole program that says something, so it can really be checked.
import type { Stage } from './lessons';
import { stage, top, type S } from './stage';

const r = String.raw;
const main = 'int main() {\n', end = '  return 0;\n}';
/** a program with a mistake in it: broken, repaired, what it says then */
const fix = (task: string, broken: string, fixed: string, prints: string, hint: string, tight: string, show: string, strict = false) =>
  ({ instruction: task, codeTemplate: broken, full: fixed, prints, hint, solution: ['tight:' + tight], answer: show, strict });
const inFront = 'struct Node { int data; Node* next; };\n\n';
const treeNode = 'struct Node { int val; Node* left; Node* right; Node(int v) : val(v), left(nullptr), right(nullptr) {} };\n\n';

const steps: Record<string, (S | Omit<Stage, 'step'>)[]> = {
  'lesson-1': [
    ['Print `Hello World`.', top() + main, end, 'cout << "Hello World";', 'Hello World', '`cout << "Hello World";`'],
    ['Print `C++` on the next line.', top() + main + '  cout << "Hello\\n";\n', end, 'cout << "C++";', 'Hello\nC++', '`cout << "C++";`'],
    ['Print `Level` and `Up` in one line of code, with `<<` two times.', top() + main, end, 'cout << "Level" << "Up";', 'LevelUp', '`cout << "Level" << "Up";`'],
  ],
  'lesson-2': [
    ['Make an `int` called `xp` and put `0` in it.', top() + main, '  cout << xp;\n' + end, 'int xp = 0;', '0', '`int xp = 0;`'],
    ['Put `10` in `xp`.', top() + main + '  int xp = 0;\n', '  cout << xp;\n' + end, 'xp = 10;', '10', '`xp = 10;` No `int` this time, the box is already there.'],
    ['Print what is inside `xp`.', top() + main + '  int xp = 10;\n', end, 'cout << xp;', '10', '`cout << xp;` No quotes!'],
  ],
  'lesson-input': [
    ['Read a number into `score`. (The test types 42.)', top() + main + '  int score = 0;\n', '  cout << "You said " << score;\n' + end, 'cin >> score;', 'You said 42', '`cin >> score;`', [], false, '42'],
    ['Read `width`, then `height`. (The test types 6 and 7.)', top() + main + '  int width = 0, height = 0;\n', '  cout << width << " x " << height;\n' + end, 'cin >> width >> height;', '6 x 7', '`cin >> width >> height;`', [r`cin>>width;cin>>height;`], false, '6 7'],
    ['Print `Enter age: ` and then read `age`. (The test types 8.)', top() + main + '  int age = 0;\n', '  cout << age;\n' + end, 'cout << "Enter age: "; cin >> age;', 'Enter age: 8', '`cout << "Enter age: ";` and then `cin >> age;`', [], false, '8'],
  ],
  'lesson-3': [
    ['If `health` is 0, print `Game Over`.', top() + main + '  int health = 0;\n', end, 'if (health == 0) { cout << "Game Over"; }', 'Game Over', '`if (health == 0) { cout << "Game Over"; }` Two = signs ask a question.', [r`if\(health(==0|<=0|<1)\)\{?cout<<"Game Over"`]],
    ['If `coins` is more than 10, print `Rich`. If not, print `Poor`.', top() + main + '  int coins = 5;\n', end, 'if (coins > 10) { cout << "Rich"; } else { cout << "Poor"; }', 'Poor', '`if (coins > 10) { cout << "Rich"; } else { cout << "Poor"; }`', [r`if\(coins>10\)\{?cout<<"Rich"(<<endl)?;\}?else\{?cout<<"Poor"`]],
    ['If `level` is more than 5 AND `key` is true, print `Enter`. Use `&&`.', top() + main + '  int level = 10;\n  bool key = true;\n', end, 'if (level > 5 && key) { cout << "Enter"; }', 'Enter', '`if (level > 5 && key) { cout << "Enter"; }`', [r`if\((level>5&&key(==true)?|key(==true)?&&level>5)\)\{?cout<<"Enter"`]],
  ],
  'lesson-4': [
    ['Write a `for` loop that prints 0 to 9.', top() + main, end, 'for (int i = 0; i < 10; i++) { cout << i; }', '0123456789', '`for (int i = 0; i < 10; i++) { cout << i; }`', [r`for\(int(\w+)=0;\1(<10|<=9);(\1\+\+|\+\+\1)\)\{?cout<<\1`]],
    ['Inside the loop: add `i` to `sum`.', top() + main + '  int sum = 0;\n  for (int i = 1; i <= 5; i++) {\n', '  }\n  cout << sum;\n' + end, 'sum += i;', '15', '`sum += i;`', [r`sum=(sum\+i|i\+sum);`]],
    ['Inside the loop: print `fuel`, then make it 1 smaller. Forget that, and the loop never stops!', top() + main + '  int fuel = 5;\n  while (fuel > 0) {\n', '  }\n' + end, 'cout << fuel; fuel--;', '54321', '`cout << fuel;` and then `fuel--;`', [r`cout<<fuel(<<("[^"]*"|endl))?;(fuel--|--fuel|fuel-=1|fuel=fuel-1);`]],
  ],
  'lesson-control-2': [
    ['Case 1 prints `Mon`, case 2 prints `Tue`. Each one ends with `break;`.', top() + 'void say(int day) {\n  switch (day) {\n', '  }\n}\n\nint main() {\n  say(1);\n  say(2);\n' + end, 'case 1: cout << "Mon"; break; case 2: cout << "Tue"; break;', 'MonTue', '`case 1: cout << "Mon"; break;` and the same for case 2.'],
    ['Inside the loop: print `retry`, then make it 1 smaller.', top() + main + '  int retry = 3;\n  do {\n', '  } while (retry > 0);\n' + end, 'cout << retry; retry--;', '321', '`cout << retry;` and then `retry--;`', [r`cout<<retry(<<("[^"]*"|endl))?;(--retry|retry-=1|retry=retry-1);`]],
    ['Leave the loop when `i` is 5, before it is printed.', top() + main + '  for (int i = 0; i < 10; i++) {\n', '    cout << i;\n  }\n' + end, 'if (i == 5) break;', '01234', '`if (i == 5) break;`', [r`if\(i(==|>=)5\)\{?break;`]],
  ],
  'lesson-6': [
    ['Write a function `void sayHi()` that prints `Hi`. Below, `main` calls it two times.', top(), '\nint main() {\n  sayHi();\n  sayHi();\n' + end, 'void sayHi() { cout << "Hi"; }', 'HiHi', '`void sayHi() { cout << "Hi"; }`'],
    ['Return `a + b`.', top() + 'int add(int a, int b) {\n', '}\n\nint main() {\n  cout << add(5, 10);\n' + end, 'return a + b;', '15', '`return a + b;`', [r`returnb\+a;`]],
    ['Return true if `n` is even.', top() + 'bool isEven(int n) {\n', '}\n\nint main() {\n  cout << isEven(4) << isEven(7);\n' + end, 'return n % 2 == 0;', '10', '`return n % 2 == 0;`', [r`return!\(n%2\);`]],
  ],
  'lesson-functions-2': [
    ['Write `void doublePoints(int &score)`. It makes the real score two times as big.', top(), '\nint main() {\n  int s = 10;\n  doublePoints(s);\n  cout << s;\n' + end, 'void doublePoints(int &score) { score *= 2; }', '20', '`void doublePoints(int &score) { score *= 2; }` Without the & you only double a copy.', [r`voiddoublePoints\(int&(\w+)\)\{\1(\*=2|=\1\*2|=2\*\1|\+=\1);\}`]],
    ['If `score` is more than `MAX_SCORE`, print `Win`. Do not make `MAX_SCORE` again.', top() + 'const int MAX_SCORE = 100;\n\nvoid check(int score) {\n', '}\n\nint main() {\n  check(50);\n  check(150);\n' + end, 'if (score > MAX_SCORE) { cout << "Win"; }', 'Win', '`if (score > MAX_SCORE) { cout << "Win"; }`', [r`if\((score>MAX_SCORE|MAX_SCORE<score)\)\{?cout<<"Win"`]],
    ['Write `void printName(const string &name)`. It prints the name.', top('string'), '\nint main() {\n  string kid = "Mia";\n  printName(kid);\n' + end, 'void printName(const string &name) { cout << name; }', 'Mia', '`void printName(const string &name) { cout << name; }`', [r`voidprintName\((conststring|stringconst)&(\w+)\)\{cout<<\2`]],
  ],
  'lesson-7': [
    ['Make a string `s`: `first`, a space, and `last`.', top('string') + main + '  string first = "John";\n  string last = "Doe";\n', '  cout << s;\n' + end, 'string s = first + " " + last;', 'John Doe', '`string s = first + " " + last;`'],
    ['Print the first letter of `s`.', top('string') + main + '  string s = "Code";\n', end, 'cout << s[0];', 'C', '`cout << s[0];` The first letter has number 0.', [r`cout<<s\.(front\(\)|at\(0\))`]],
    ['Cut out `World` and put it in a string `sub`. Start at 6, take 5.', top('string') + main + '  string text = "Hello World";\n', '  cout << sub;\n' + end, 'string sub = text.substr(6, 5);', 'World', '`string sub = text.substr(6, 5);`', [r`stringsub=text\.substr\(6\);`]],
  ],
  'lesson-5': [
    ['Make an empty vector of `int` called `nums`. Then push 100 into it.', top('vector') + main, '  cout << nums.size() << " " << nums[0];\n' + end, 'vector<int> nums; nums.push_back(100);', '1 100', '`vector<int> nums;` and then `nums.push_back(100);`', [r`vector<int>nums=?\{100\};`]],
    ['Print the first and the last one of `prices`.', top('vector') + main + '  vector<int> prices = {10, 50, 90};\n', end, 'cout << prices[0] << prices[2];', '1090', '`cout << prices[0] << prices[2];`', [r`cout<<prices(\[0\]|\.front\(\))(<<"[^"]*"|<<endl)?(;cout)?<<prices(\[2\]|\.back\(\)|\[prices\.size\(\)-1\])`]],
    ['Inside the loop: print this one.', top('vector') + main + '  vector<int> data = {1, 2, 3, 4};\n  for (int i = 0; i < (int)data.size(); i++) {\n', '  }\n' + end, 'cout << data[i];', '1234', '`cout << data[i];`'],
  ],
  'lesson-structs': [
    ['Write a struct `Stats` with `int health` and `int mana`.', top(), '\nint main() {\n  Stats s;\n  s.health = 7;\n  s.mana = 3;\n  cout << s.health << s.mana;\n' + end, 'struct Stats { int health; int mana; };', '73', '`struct Stats { int health; int mana; };` Do not forget the ; at the end.'],
    ['Make a `Stats` called `player` and set its `health` to 100.', top() + 'struct Stats { int health; int mana; };\n\n' + main, '  cout << player.health;\n' + end, 'Stats player; player.health = 100;', '100', '`Stats player;` and then `player.health = 100;`'],
    ['Make a `Stats` called `enemy` with 50 health and 10 mana, in one line.', top() + 'struct Stats { int health; int mana; };\n\n' + main, '  cout << enemy.health << " " << enemy.mana;\n' + end, 'Stats enemy = {50, 10};', '50 10', '`Stats enemy = {50, 10};`', [r`Statsenemy\{50,10\};`]],
  ],
  'lesson-9': [
    ['Write a class `Node` with a public `int val`.', top(), '\nint main() {\n  Node n;\n  n.val = 4;\n  cout << n.val;\n' + end, 'class Node { public: int val; };', '4', '`class Node { public: int val; };` Without `public:` nobody outside may touch val.'],
    ['Write the constructor: it takes `int v` and puts it in `val`.', top() + 'class Node {\npublic:\n  int val;\n', '};\n\nint main() {\n  Node n(8);\n  cout << n.val;\n' + end, 'Node(int v) { val = v; }', '8', '`Node(int v) { val = v; }`', [r`Node\(int(\w+)\):val\(\1\)\{\}`], true],
    ['Make a `Node` called `head` with a 5 in it.', top() + 'class Node {\npublic:\n  int val;\n  Node(int v) { val = v; }\n};\n\n' + main, '  cout << head.val;\n' + end, 'Node head(5);', '5', '`Node head(5);`', [r`Nodehead(=Node\(5\)|=?\{5\}|=5);`]],
  ],
  'lesson-recursion': [
    ['If `n` is 0, return. This is the base case.', top() + 'void run(int n) {\n', '  cout << n;\n  run(n - 1);\n}\n\nint main() {\n  run(3);\n' + end, 'if (n == 0) return;', '321', '`if (n == 0) return;`', [r`if\((n<=0|n<1|!n)\)\{?return;`]],
    ['Call `run` again with a number that is one smaller.', top() + 'void run(int n) {\n  if (n == 0) return;\n  cout << n;\n', '}\n\nint main() {\n  run(3);\n' + end, 'run(n - 1);', '321', '`run(n - 1);`'],
    ['Return `n` times the answer of `fact(n - 1)`.', top() + 'int fact(int n) {\n  if (n <= 1) return 1;\n', '}\n\nint main() {\n  cout << fact(5);\n' + end, 'return n * fact(n - 1);', '120', '`return n * fact(n - 1);`', [r`returnfact\(n-1\)\*n;`]],
  ],
  'lesson-sorting': [
    ['Swap `a` and `b` with a third box called `temp`.', top() + main + '  int a = 1, b = 2;\n', '  cout << a << b;\n' + end, 'int temp = a; a = b; b = temp;', '21', '`int temp = a; a = b; b = temp;`', [r`int(\w+)=b;b=a;a=\1;`, r`swap\((a,b|b,a)\);`]],
    ['If `arr[0]` is bigger than `arr[1]`, swap them.', top() + main + '  int arr[] = {5, 1};\n', '  cout << arr[0] << arr[1];\n' + end, 'if (arr[0] > arr[1]) { int t = arr[0]; arr[0] = arr[1]; arr[1] = t; }', '15', '`if (arr[0] > arr[1]) { int t = arr[0]; arr[0] = arr[1]; arr[1] = t; }`', [r`if\(arr\[0\]>arr\[1\]\)\{?swap\(arr\[0\],arr\[1\]\);`]],
    ['Sort `v` with `sort`.', top('vector', 'algorithm') + main + '  vector<int> v = {3, 1, 2};\n', '  for (int x : v) cout << x;\n' + end, 'sort(v.begin(), v.end());', '123', '`sort(v.begin(), v.end());`'],
  ],
  'lesson-binary-search': [
    ['Put the middle of `L` and `R` in an `int` called `mid`.', top() + main + '  int L = 0, R = 10;\n', '  cout << mid;\n' + end, 'int mid = L + (R - L) / 2;', '5', '`int mid = L + (R - L) / 2;` It is safer than (L + R) / 2, which can get too big for an int.', [r`intmid=\((L\+R|R\+L)\)/2;`]],
    ['Write only the top line of the loop: go on while `L <= R`.', top() + main + '  int v[] = {1, 3, 5, 8, 9};\n  int L = 0, R = 4, target = 8, found = -1;\n', '  {\n    int mid = L + (R - L) / 2;\n    if (v[mid] == target) { found = mid; break; }\n    if (v[mid] < target) L = mid + 1;\n    else R = mid - 1;\n  }\n  cout << found;\n' + end, 'while (L <= R)', '3', '`while (L <= R)` No ; here, the { } comes next.', [r`while\(R>=L\)`]],
    ['If `val` is smaller than `target`, move `L` to `mid + 1`.', top() + main + '  int val = 5, target = 10, L = 0, mid = 5;\n', '  cout << L;\n' + end, 'if (val < target) L = mid + 1;', '6', '`if (val < target) L = mid + 1;`', [r`if\((val<target|target>val)\)\{?L=mid\+1;`]],
  ],
  'lesson-8': [
    ['Make a `map` from `string` to `int` called `counts`.', top('map', 'string') + main, '  counts["pear"] = 2;\n  cout << counts["pear"];\n' + end, 'map<string, int> counts;', '2', '`map<string, int> counts;`'],
    ['Set `"apple"` to 1. Then add one more.', top('map', 'string') + main + '  map<string, int> counts;\n', '  cout << counts["apple"];\n' + end, 'counts["apple"] = 1; counts["apple"]++;', '2', '`counts["apple"] = 1;` and then `counts["apple"]++;`', [r`counts\["apple"\]=1;(\+\+counts\["apple"\]|counts\["apple"\]\+=1|counts\["apple"\]=counts\["apple"\]\+1);`]],
    ['If `"banana"` is in the map, print `Yes`. Use `.count()`.', top('map', 'string') + main + '  map<string, int> counts;\n  counts["banana"] = 3;\n', end, 'if (counts.count("banana")) { cout << "Yes"; }', 'Yes', '`if (counts.count("banana")) { cout << "Yes"; }`', [r`if\((counts\.count\("banana"\)(>0|==1|!=0)?|counts\.contains\("banana"\)|counts\.find\("banana"\)!=counts\.end\(\))\)\{?cout<<"Yes"`]],
  ],
  'lesson-classes-2': [
    ['Lock `int secret = 7` up as private. Then write a public `void reveal()` that prints it.', top() + 'class Box {\n', '};\n\nint main() {\n  Box b;\n  b.reveal();\n' + end, 'private: int secret = 7; public: void reveal() { cout << secret; }', '7', '`private: int secret = 7;` and then `public: void reveal() { cout << secret; }`', [r`intsecret=?\{?7\}?;public:voidreveal\(\)(const)?\{cout<<secret`]],
    ['Write `void setAge(int a)` and `int getAge()` for the private `age`.', top() + 'class Person {\n  int age = 0;\npublic:\n', '};\n\nint main() {\n  Person p;\n  p.setAge(8);\n  cout << p.getAge();\n' + end, 'void setAge(int a) { age = a; } int getAge() { return age; }', '8', '`void setAge(int a) { age = a; }` and `int getAge() { return age; }`'],
    ['Write the destructor `~Log()`. It prints `End`.', top() + 'class Log {\npublic:\n', '};\n\nint main() {\n  Log l;\n  cout << "Start ";\n' + end, '~Log() { cout << "End"; }', 'Start End', '`~Log() { cout << "End"; }`'],
  ],
  'lesson-inheritance': [
    ['Write a class `Dog` that is an `Animal`.', top() + 'class Animal {\npublic:\n  int legs = 4;\n};\n\n', '\nint main() {\n  Dog d;\n  cout << d.legs;\n' + end, 'class Dog : public Animal {};', '4', '`class Dog : public Animal {};`'],
    ['Write `virtual void speak()` in `Animal`. It prints `Noise`.', top() + 'class Animal {\npublic:\n', '};\n\nclass Fish : public Animal {\npublic:\n  void speak() override { cout << "Blub"; }\n};\n\nint main() {\n  Animal a;\n  Fish f;\n  Animal* p = &f;\n  a.speak();\n  p->speak();\n' + end, 'virtual void speak() { cout << "Noise"; }', 'NoiseBlub', '`virtual void speak() { cout << "Noise"; }`'],
    ['Let `Dog` do it its own way: override `speak` and print `Woof`.', top() + 'class Animal {\npublic:\n  virtual void speak() { cout << "Noise"; }\n};\n\nclass Dog : public Animal {\npublic:\n', '};\n\nint main() {\n  Dog d;\n  Animal* a = &d;\n  a->speak();\n' + end, 'void speak() override { cout << "Woof"; }', 'Woof', '`void speak() override { cout << "Woof"; }`', [r`voidspeak\(\)\{cout<<"Woof"`]],
  ],
  'lesson-file-io': [
    ['Open `data.txt` to write in it: an `ofstream` called `file`.', top('fstream') + main, '  cout << file.is_open();\n' + end, 'ofstream file("data.txt");', '1', '`ofstream file("data.txt");`'],
    ['Write `Hello` into the file.', top('fstream', 'string') + main + '  ofstream file("data.txt");\n', '  file.close();\n  ifstream check("data.txt");\n  string s;\n  check >> s;\n  cout << s;\n' + end, 'file << "Hello";', 'Hello', '`file << "Hello";`'],
    ['Open `data.txt` to read, with an `ifstream` called `in`. Then read the word into `s`.', top('fstream', 'string') + main + '  ofstream("data.txt") << "Hello";\n  string s;\n', '  cout << s;\n' + end, 'ifstream in("data.txt"); in >> s;', 'Hello', '`ifstream in("data.txt");` and then `in >> s;`', [r`ifstreamin\("data\.txt"\);getline\(in,s\);`]],
  ],
  'lesson-pointers': [
    ['Print the address of `score` with `&`. It looks strange, and it can be another one each time. That is fine!', top() + main + '  int score = 10;\n', end, 'cout << &score;', '*', '`cout << &score;`', [], true],
    ['Make a pointer `p` to `score`.', top() + main + '  int score = 10;\n', '  cout << *p;\n' + end, 'int* p = &score;', '10', '`int* p = &score;`'],
    ['Put 50 in `score`, but only use `p`.', top() + main + '  int score = 10;\n  int* p = &score;\n', '  cout << score;\n' + end, '*p = 50;', '50', '`*p = 50;` The star means: walk to that house.'],
  ],
  'lesson-memory': [
    ['Ask for one new `int` with `new` and keep its address in a pointer `p`.', top() + main, '  *p = 3;\n  cout << *p;\n  delete p;\n' + end, 'int* p = new int;', '3', '`int* p = new int;`', [r`int\*p=newint(\(\d*\)|\{\d*\});`]],
    ['Put 100 in the new box, print it, and then delete it.', top() + main + '  int* p = new int;\n', end, '*p = 100; cout << *p; delete p;', '100', '`*p = 100;` then `cout << *p;` then `delete p;`', [r`\*p=100;cout<<\*p(<<endl)?;deletep;`]],
    ['Ask for a row of 10 `int` called `arr`. Put 7 in the last box and print it. Then take the row away with `delete[]`.', top() + main, end, 'int* arr = new int[10]; arr[9] = 7; cout << arr[9]; delete[] arr;', '7', '`int* arr = new int[10]; arr[9] = 7; cout << arr[9]; delete[] arr;`'],
  ],
  'lesson-memory-sys': [
    ['Make a normal array `arr` of 5 `int`. It lives on the stack.', top() + main, '  cout << sizeof(arr) / sizeof(arr[0]);\n' + end, 'int arr[5];', '5', '`int arr[5];`', [r`intarr\[5\]=?\{[\d,]*\};`]],
    ['Make a row `arr` of 5 `int` with `new`. It lives on the heap.', top() + main, '  arr[4] = 9;\n  cout << arr[4];\n  delete[] arr;\n' + end, 'int* arr = new int[5];', '9', '`int* arr = new int[5];`', [r`int\*arr=newint\[5\](\(\)|\{[\d,]*\});`]],
    ['Call `func`. Its `x` comes, and is gone by itself when `func` is done.', top() + 'void func() {\n  int x = 10;\n  cout << x;\n}\n\n' + main, end, 'func();', '10', '`func();`'],
  ],
  'lesson-abstract': [
    ['Say that every `Shape` must have `draw`: make it `virtual` and `= 0`.', top() + 'class Shape {\npublic:\n', '};\n\nclass Dot : public Shape {\npublic:\n  void draw() override { cout << "."; }\n};\n\nint main() {\n  Dot d;\n  Shape& s = d;\n  s.draw();\n' + end, 'virtual void draw() = 0;', '.', '`virtual void draw() = 0;`'],
    ['Write a class `Circle` that is a `Shape`. Its `draw` prints `O`.', top() + 'class Shape {\npublic:\n  virtual void draw() = 0;\n};\n\n', '\nint main() {\n  Circle c;\n  Shape& s = c;\n  s.draw();\n' + end, 'class Circle : public Shape { public: void draw() override { cout << "O"; } };', 'O', '`class Circle : public Shape { public: void draw() override { cout << "O"; } };`', [r`classCircle:publicShape\{public:voiddraw\(\)\{cout<<"O"`]],
    ['Make a `Shape*` called `s` that points to a new `Circle`.', top() + 'class Shape {\npublic:\n  virtual void draw() = 0;\n  virtual ~Shape() {}\n};\n\nclass Circle : public Shape {\npublic:\n  void draw() override { cout << "O"; }\n};\n\n' + main, '  s->draw();\n  delete s;\n' + end, 'Shape* s = new Circle();', 'O', '`Shape* s = new Circle();`', [r`Shape\*s=newCircle(\{\})?;`]],
  ],
  'lesson-errors': [
    ['If `input` is below 0, throw `-1`.', top() + 'void check(int input) {\n', '}\n\nint main() {\n  try {\n    check(-5);\n    cout << "nobody threw";\n  } catch (int e) {\n    cout << "caught " << e;\n  }\n' + end, 'if (input < 0) throw -1;', 'caught -1', '`if (input < 0) throw -1;`', [r`if\((input<0|0>input)\)\{?throw(-1|\(-1\));`]],
    ['Put `risky();` in a `try` block. Then `catch (int e)` and print `Error`.', top() + 'void risky() { throw 1; }\n\n' + main, end, 'try { risky(); } catch (int e) { cout << "Error"; }', 'Error', '`try { risky(); } catch (int e) { cout << "Error"; }`', [r`try\{risky\(\);\}catch\((int\w*|\.\.\.)\)\{cout<<"Error"`]],
    ['Catch the `exception` by reference, call it `e`, and print `e.what()`.', top('stdexcept') + main + '  try {\n    throw runtime_error("Fail");\n  }\n', end, 'catch (const exception& e) { cout << e.what(); }', 'Fail', '`catch (const exception& e) { cout << e.what(); }`', [r`catch\((const)?(exception|runtime_error)&(\w+)\)\{cout<<\3\.what\(\)`]],
  ],
  'lesson-big-o': [
    ['O(n): write a loop that runs `n` times. Inside: `steps++;`', top() + 'int steps = 0;\n\nvoid once(int n) {\n', '}\n\nint main() {\n  once(5);\n  cout << steps;\n' + end, 'for (int i = 0; i < n; i++) { steps++; }', '5', '`for (int i = 0; i < n; i++) { steps++; }`', [r`for\(int(\w+)=0;\1<n;(\1\+\+|\+\+\1)\)\{?(steps\+\+|\+\+steps);`]],
    ['O(n²): a loop in a loop, both `n` times. In the inner one: `steps++;`', top() + 'int steps = 0;\n\nvoid everybody(int n) {\n', '}\n\nint main() {\n  everybody(5);\n  cout << steps;\n' + end, 'for (int i = 0; i < n; i++) { for (int j = 0; j < n; j++) { steps++; } }', '25', '`for (int i = 0; i < n; i++) { for (int j = 0; j < n; j++) { steps++; } }`', [r`for\(int(\w+)=0;\1<n;(\1\+\+|\+\+\1)\)\{?for\(int(\w+)=0;\3<n;(\3\+\+|\+\+\3)\)\{?(steps\+\+|\+\+steps);`]],
    ['O(log n): start `i` at 1 and DOUBLE it each time, while `i < n`. Inside: `steps++;` Only 10 steps for 1000!', top() + 'int steps = 0;\n\nvoid doubling(int n) {\n', '}\n\nint main() {\n  doubling(1000);\n  cout << steps;\n' + end, 'for (int i = 1; i < n; i *= 2) { steps++; }', '10', '`for (int i = 1; i < n; i *= 2) { steps++; }`', [r`for\(int(\w+)=1;\1<n;\1(\*=2|=\1\*2)\)\{?(steps\+\+|\+\+steps);`]],
  ],
  'lesson-linked-list': [
    ['Write a struct `Node` with `int data` and `Node* next`.', top(), '\nint main() {\n  Node b{2, nullptr};\n  Node a{1, &b};\n  cout << a.next->data;\n' + end, 'struct Node { int data; Node* next; };', '2', '`struct Node { int data; Node* next; };`'],
    ['Let `n1` point to `n2`: write the address of `n2` in `n1.next`.', top() + inFront + main + '  Node n1{1, nullptr}, n2{2, nullptr};\n', '  if (n1.next) cout << n1.next->data;\n' + end, 'n1.next = &n2;', '2', '`n1.next = &n2;`'],
    ['Inside the loop: walk to the next node.', top() + inFront + main + '  Node c{3, nullptr}, b{2, &c}, a{1, &b};\n  Node* curr = &a;\n  while (curr != nullptr) {\n    cout << curr->data;\n', '  }\n' + end, 'curr = curr->next;', '123', '`curr = curr->next;`'],
  ],
  'lesson-stack-queue': [
    ['Make a `stack<int>` called `s`. Push 1, then push 2.', top('stack') + main, '  cout << s.top() << s.size();\n' + end, 'stack<int> s; s.push(1); s.push(2);', '22', '`stack<int> s; s.push(1); s.push(2);`'],
    ['Print the top of `s`. Then take it off.', top('stack') + main + '  stack<int> s;\n  s.push(7);\n  s.push(9);\n', '  cout << s.top();\n' + end, 'cout << s.top(); s.pop();', '97', '`cout << s.top();` and then `s.pop();`'],
    ['Make a `queue<int>` called `q`. Push 1, then push 2. Print the one in front.', top('queue') + main, end, 'queue<int> q; q.push(1); q.push(2); cout << q.front();', '1', '`queue<int> q; q.push(1); q.push(2); cout << q.front();`'],
  ],
  'lesson-sets': [
    ['Make a `set<int>` called `s` and insert 5.', top('set') + main, '  cout << s.size();\n  s.insert(5);\n  cout << s.size() << s.count(5);\n' + end, 'set<int> s; s.insert(5);', '111', '`set<int> s;` and then `s.insert(5);`', [r`set<int>s=?\{5\};`]],
    ['If 5 is in `s`, print `Found`.', top('set') + main + '  set<int> s = {3, 5};\n', end, 'if (s.count(5)) cout << "Found";', 'Found', '`if (s.count(5)) cout << "Found";`', [r`if\((s\.count\(5\)(>0|==1|!=0)?|s\.contains\(5\)|s\.find\(5\)!=s\.end\(\))\)\{?cout<<"Found"`]],
    ['Make an `unordered_set<int>` called `fast`.', top('unordered_set') + main, '  fast.insert(4);\n  cout << fast.count(4);\n' + end, 'unordered_set<int> fast;', '1', '`unordered_set<int> fast;`'],
  ],
  'lesson-trees': [
    ['Write a struct `Node` with `int val`, `Node* left` and `Node* right`.', top(), '\nint main() {\n  Node kid{5, nullptr, nullptr};\n  Node root{10, &kid, nullptr};\n  cout << root.left->val;\n' + end, 'struct Node { int val; Node* left; Node* right; };', '5', '`struct Node { int val; Node* left; Node* right; };`'],
    ['Make a new `Node*` called `root` with 10. Give it a new left child with 5.', top() + treeNode + main, '  cout << root->val << " " << root->left->val;\n' + end, 'Node* root = new Node(10); root->left = new Node(5);', '10 5', '`Node* root = new Node(10);` and then `root->left = new Node(5);`'],
    ['If `val` is smaller than `root->val`, print `Left`. If not, print `Right`.', top() + treeNode + main + '  Node* root = new Node(10);\n  int val = 7;\n', end, 'if (val < root->val) cout << "Left"; else cout << "Right";', 'Left', '`if (val < root->val) cout << "Left"; else cout << "Right";`', [r`if\((val<root->val|root->val>val)\)\{?cout<<"Left"(<<endl)?;\}?else\{?cout<<"Right"`]],
  ],
  'lesson-bfs-dfs': [
    ['Make a `queue<int>` called `q` and push `start`.', top('queue') + main + '  int start = 0;\n', '  cout << q.size() << q.front();\n' + end, 'queue<int> q; q.push(start);', '10', '`queue<int> q; q.push(start);`'],
    ['Write only the top line of the loop: go on while `q` is NOT empty.', top('queue') + main + '  queue<int> q;\n  q.push(4);\n  q.push(6);\n', '  {\n    cout << q.front();\n    q.pop();\n  }\n' + end, 'while (!q.empty())', '46', '`while (!q.empty())`', [r`while\(q\.size\(\)(>0|!=0)?\)`]],
    ['Take the front one: put it in an `int` called `curr`, then pop.', top('queue', 'vector') + main + '  vector<vector<int>> next = {{1, 2}, {3}, {}, {}};\n  queue<int> q;\n  q.push(0);\n  while (!q.empty()) {\n', '    cout << curr;\n    for (int n : next[curr]) q.push(n);\n  }\n' + end, 'int curr = q.front(); q.pop();', '0123', '`int curr = q.front();` and then `q.pop();`'],
  ],
  'lesson-debugging': [
    fix('This does not compile. One `;` is missing. Put it in.', top() + main + '  int x = 10\n  cout << x;\n' + end, top() + main + '  int x = 10;\n  cout << x;\n' + end, '10', 'Look behind the 10: `int x = 10;`', r`intx=10;`, 'int x = 10;'),
    fix('This should print 01234, but it prints nothing. Repair the question in the loop.', top() + main + '  for (int i = 0; i > 5; i++) {\n    cout << i;\n  }\n' + end, top() + main + '  for (int i = 0; i < 5; i++) {\n    cout << i;\n  }\n' + end, '01234', 'Is 0 bigger than 5? No, so it stops at once. `i < 5`', r`for\(inti=0;i(<5|<=4);`, 'for (int i = 0; i < 5; i++)'),
    fix('There are 3 boxes: 0, 1 and 2. This also looks in box 3! Repair the loop.', top() + main + '  int arr[3] = {1, 2, 3};\n  for (int i = 0; i <= 3; i++) {\n    cout << arr[i] << " ";\n  }\n' + end, top() + main + '  int arr[3] = {1, 2, 3};\n  for (int i = 0; i < 3; i++) {\n    cout << arr[i] << " ";\n  }\n' + end, '1 2 3', '`i < 3`', r`for\(inti=0;i(<3|<=2);`, 'for (int i = 0; i < 3; i++)'),
  ],
  'lesson-testing': [
    fix('Include `<cassert>` at the top. Then write `assert(true);` before the last `cout`.', '#include <iostream>\n// include cassert here\nusing namespace std;\n\n' + main + '  // your assert here\n  cout << "All tests are fine";\n' + end, '#include <iostream>\n#include <cassert>\nusing namespace std;\n\n' + main + '  assert(true);\n  cout << "All tests are fine";\n' + end, 'All tests are fine', '`#include <cassert>` at the top and `assert(true);` in main.', r`#include<cassert>.*assert\(true\);`, '#include <cassert>\n\nassert(true);', true),
    ['Assert that `add(2, 3)` is 5.', top('cassert') + 'int add(int a, int b) { return a + b; }\n\n' + main, '  cout << "All tests are fine";\n' + end, 'assert(add(2, 3) == 5);', 'All tests are fine', '`assert(add(2, 3) == 5);`', [r`assert\(5==add\(2,3\)\);`], true],
    ['Assert that `items` is not empty.', top('cassert', 'vector') + main + '  vector<int> items = {1};\n', '  cout << "All tests are fine";\n' + end, 'assert(items.size() > 0);', 'All tests are fine', '`assert(items.size() > 0);`', [r`assert\((!items\.empty\(\)|items\.size\(\)(!=0|>=1)?)\);`], true],
  ],
  'lesson-refactoring': [
    fix('What is `n`? Nobody knows! Call it `health`, everywhere.', top() + main + '  int n = 100;\n  cout << n;\n' + end, top() + main + '  int health = 100;\n  cout << health;\n' + end, '100', 'Change it in both places: `int health = 100;` and `cout << health;`', r`inthealth=100;cout<<health`, 'int health = 100;\ncout << health;', true),
    fix('Give 3.14 a name: `const double PI = 3.14;` Then use `PI` for the area.', top() + main + '  double area = 3.14 * 5 * 5;\n  cout << area;\n' + end, top() + main + '  const double PI = 3.14;\n  double area = PI * 5 * 5;\n  cout << area;\n' + end, '78.5', '`const double PI = 3.14;` and then `double area = PI * 5 * 5;`', r`constdoublePI=3\.14(159\d*)?;.*area=(PI\*5\*5|5\*5\*PI|5\*PI\*5);`, 'const double PI = 3.14;\ndouble area = PI * 5 * 5;', true),
    fix('`isDead` already is a yes or no. Take away the `== true`.', top() + main + '  bool isDead = true;\n  if (isDead == true) {\n    cout << "Game Over";\n  }\n' + end, top() + main + '  bool isDead = true;\n  if (isDead) {\n    cout << "Game Over";\n  }\n' + end, 'Game Over', '`if (isDead)`', r`if\(isDead\)`, 'if (isDead)', true),
  ],
};
export const firstSteps: Record<string, Stage[]> = Object.fromEntries(Object.entries(steps).map(([id, l]) => [id, l.map((s, i) => (Array.isArray(s) ? stage(s, i) : { ...s, step: i + 1 }))]));
