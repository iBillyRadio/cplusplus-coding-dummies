import type { Lesson } from './lessons';
import type { Kid } from './kid';
import { lesson } from './newLessons';
import { top } from './stage';

const r = String.raw;
const door = 'struct Door {\n  Door() { cout << "open "; }\n  ~Door() { cout << "shut "; }\n};\n\n';
const main = 'int main() {\n', end = '  return 0;\n}';
const roads = '  // roads[a] = {b, length}\n  vector<vector<pair<int, int>>> roads = {{{1, 4}, {2, 1}}, {{0, 4}, {2, 2}, {3, 5}}, {{0, 1}, {1, 2}}, {{1, 5}}};\n';
const heapLine = 'priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;';

export const expertLessons: Lesson[] = [
  lesson('lesson-raii', 'RAII', 'The Door That Shuts Itself', 'Clean up without thinking of it.',
    'Resource Acquisition Is Initialization: a resource is tied to the lifetime of an object. The destructor frees it at the end of the scope, also when an exception is thrown.',
    '{\n  ofstream file("diary.txt"); // opens\n  file << "Dear diary";\n}                             // closes by itself', 'vector, string, fstream, unique_ptr and lock_guard all work like this. In an interview say: "RAII, so it cannot leak."', [
      ['Write the destructor `~Door()`. It prints `shut `.', top() + 'struct Door {\n', '};\n\nint main() {\n  {\n    Door d;\n    cout << "in ";\n  }\n  cout << "out";\n' + end, '~Door() { cout << "shut "; }', 'in shut out', '`~Door() { cout << "shut "; }`'],
      ['Make a `Door` called `d` inside the inner { }. Watch when it shuts!', top() + door + main + '  {\n', '    cout << "in ";\n  }\n  cout << "out";\n' + end, 'Door d;', 'open in shut out', '`Door d;` No ( ) needed.', [r`Doord\{\};`]],
      ['Now something goes wrong: throw a `runtime_error("fire")`. Does the door still shut?', top('stdexcept') + door + 'void risky() {\n  Door d;\n', '}\n\nint main() {\n  try {\n    risky();\n  } catch (exception& e) {\n    cout << e.what();\n  }\n' + end, 'throw runtime_error("fire");', 'open shut fire', '`throw runtime_error("fire");`'],
    ]),
  lesson('lesson-unique', 'unique_ptr', 'One Kid Holds the Balloon', 'One owner, and move.',
    'std::unique_ptr has exclusive ownership. It cannot be copied, only moved. It costs nothing extra compared to a raw pointer.',
    'auto p = make_unique<int>(5);\nauto q = move(p); // now q has it, p is empty', 'Take unique_ptr first, always. Take shared_ptr only if there really are several owners.', [
      ['Make a `unique_ptr<int>` called `p` with a 5 in it. Use `make_unique`.', top('memory') + main, '  cout << *p;\n' + end, 'unique_ptr<int> p = make_unique<int>(5);', '5', '`unique_ptr<int> p = make_unique<int>(5);` or shorter with `auto p`.', [r`autop=make_unique<int>\(5\);`]],
      ['Hand the balloon from `p` over to a new `q`. Use `move`.', top('memory', 'utility') + main + '  auto p = make_unique<int>(5);\n', '  cout << (p ? "p has it " : "p is empty ") << *q;\n' + end, 'auto q = move(p);', 'p is empty 5', '`auto q = move(p);` Without move it does not compile: there is only one balloon!', [r`unique_ptr<int>q(=move\(p\)|\(move\(p\)\));`]],
      ['`eat` wants to own the food. Call it and give it `p`.', top('memory', 'utility') + 'void eat(unique_ptr<int> food) { cout << "yum " << *food; }\n\n' + main + '  auto p = make_unique<int>(3);\n', '  cout << (p ? " still here" : " gone");\n' + end, 'eat(move(p));', 'yum 3 gone', '`eat(move(p));`'],
    ]),
  lesson('lesson-shared', 'shared_ptr', 'The Last One Turns Off the Light', 'Many owners, and a counter.',
    'std::shared_ptr is reference counted. The object is destroyed when the last owner is gone. Cycles never reach zero, so break them with std::weak_ptr.',
    'auto a = make_shared<int>(1);\nauto b = a;          // 2 owners\ncout << a.use_count();', 'The counter itself is safe with threads, but the thing inside is not.', [
      ['Let `b` own the same box as `a`.', top('memory') + main + '  auto a = make_shared<int>(7);\n', '  cout << a.use_count() << *b;\n' + end, 'auto b = a;', '27', '`auto b = a;` Here a copy is allowed.', [r`shared_ptr<int>b(=a|\(a\));`]],
      ['Let `b` leave the room: `reset` it.', top('memory') + main + '  auto a = make_shared<int>(7);\n  auto b = a;\n', '  cout << a.use_count();\n' + end, 'b.reset();', '1', '`b.reset();`', [r`b=nullptr;`]],
      ['Make a `weak_ptr<int>` called `w` to `a`. It may look, but it is not counted.', top('memory') + main + '  auto a = make_shared<int>(7);\n', '  cout << a.use_count();\n  if (auto p = w.lock()) cout << *p;\n' + end, 'weak_ptr<int> w = a;', '17', '`weak_ptr<int> w = a;`', [r`weak_ptr<int>w\(a\);`]],
    ]),
  lesson('lesson-danger', 'Undefined behavior', 'The Floor With Hidden Holes', 'When C++ promises nothing.',
    'Undefined behavior: the standard puts no requirements on the program. Typical causes: out-of-bounds access, dangling references, iterator invalidation, signed overflow, deleting through a base without a virtual destructor.',
    'v[99]     // no promise, maybe garbage\nv.at(99)  // throws out_of_range, you see it at once', 'Compile with -fsanitize=address,undefined (Visual Studio: /fsanitize=address). It finds most of these holes for you.', [
      ['Print box number 5 of `v`, but the safe way, with `.at`. There are only 3 boxes!', top('vector', 'stdexcept') + main + '  vector<int> v = {1, 2, 3};\n  try {\n', '  } catch (out_of_range&) {\n    cout << "too far!";\n  }\n' + end, 'cout << v.at(5);', 'too far!', '`cout << v.at(5);` With v[5] nobody would warn you.', [r`v\.at\(5\);`]],
      ['`v` will grow and may move to another house. So keep a COPY of `v[0]` in an `int` called `first`, not a reference.', top('vector') + main + '  vector<int> v = {1, 2, 3};\n', '  v.push_back(4);\n  cout << first;\n' + end, 'int first = v[0];', '1', '`int first = v[0];` With `int&` it would point to the old house.', [r`intfirst(=v\.(front\(\)|at\(0\))|\{v\[0\]\});`], true],
      ['A `Dog` is deleted through an `Animal*`. Give `Animal` a virtual destructor, so that the dog cleans up, too.', top() + 'struct Animal {\n', '};\n\nstruct Dog : Animal {\n  ~Dog() { cout << "dog cleaned up"; }\n};\n\nint main() {\n  Animal* a = new Dog();\n  delete a;\n' + end, 'virtual ~Animal() {}', 'dog cleaned up', '`virtual ~Animal() {}`', [r`virtual~Animal\(\)=default;`]],
    ]),
  lesson('lesson-threads', 'Threads', 'Two Robots at Once', 'More workers, new trouble.',
    'std::thread runs a function concurrently. Unsynchronized access to the same memory, with at least one write, is a data race and undefined behavior.',
    'thread t(work); // a second robot starts\nt.join();       // wait until it is done', 'If you forget join, the program stops with a crash. In C++20 jthread joins by itself.', [
      ['Start a `thread` called `t` that does `work`. Then wait for it with `join`.', top('thread') + 'void work() { cout << "beep "; }\n\n' + main, '  cout << "done";\n' + end, 'thread t(work); t.join();', 'beep done', '`thread t(work);` and then `t.join();`', [r`thread(t\{work\}|t=thread\(work\));t\.join\(\);`]],
      ['Robot `a` fills `x`. Start a robot `b` that fills `y` in the same way. Each has its own box, so nobody is in the way.', top('thread', 'functional') + 'void pour(int& box, int n) { box = n * 10; }\n\n' + main + '  int x = 0, y = 0;\n  thread a(pour, ref(x), 1);\n', '  a.join();\n  b.join();\n  cout << x << y;\n' + end, 'thread b(pour, ref(y), 2);', '1020', '`thread b(pour, ref(y), 2);` ref says: the real box, not a copy.'],
      ['Both robots count in the same box. Make `total` an `atomic<int>` that starts at 0.', top('thread', 'atomic') + '', '\nvoid add() {\n  for (int i = 0; i < 1000; i++) total++;\n}\n\nint main() {\n  thread a(add), b(add);\n  a.join();\n  b.join();\n  cout << total;\n' + end, 'atomic<int> total{0};', '2000', '`atomic<int> total{0};`', [r`atomic<int>total(\(0\)|=0|\{\})?;`, r`atomic_inttotal(\{0\}|\(0\)|=0)?;`]],
    ]),
  lesson('lesson-locks', 'Mutex and deadlock', 'One Key for the Bathroom', 'Only one at a time.',
    'A mutex gives mutual exclusion. Locks should be held through RAII wrappers. Deadlock needs a circular wait; a fixed lock order or std::scoped_lock prevents it.',
    'lock_guard<mutex> lock(m); // takes the key\n// ... only I am in here ...\n// the } gives the key back', 'Hold the key as short as you can. Everybody else is waiting in front of the door.', [
      ['Take the key `m` with a `lock_guard`, before `total` is touched.', top('thread', 'mutex') + 'int total = 0;\nmutex m;\n\nvoid add() {\n  for (int i = 0; i < 1000; i++) {\n', '    total++;\n  }\n}\n\nint main() {\n  thread a(add), b(add);\n  a.join();\n  b.join();\n  cout << total;\n' + end, 'lock_guard<mutex> lock(m);', '2000', '`lock_guard<mutex> lock(m);`', [r`(lock_guard|scoped_lock|unique_lock)(<mutex>)?\w+[({]m[)}];`], true],
      ['Mia gives Tom a coin, and Tom gives Mia one, at the same time. Take BOTH keys in one go with `scoped_lock`.', top('thread', 'mutex', 'functional') + 'struct Piggy { int coins; mutex key; };\n\nvoid give(Piggy& from, Piggy& to) {\n', '  from.coins--;\n  to.coins++;\n}\n\nint main() {\n  Piggy mia{5, {}}, tom{5, {}};\n  thread a(give, ref(mia), ref(tom)), b(give, ref(tom), ref(mia));\n  a.join();\n  b.join();\n  cout << mia.coins << tom.coins;\n' + end, 'scoped_lock both(from.key, to.key);', '55', '`scoped_lock both(from.key, to.key);`', [r`scoped_lock(<mutex,mutex>)?\w+[({](from\.key,to\.key|to\.key,from\.key)[)}];`], true],
      ['Often you do not need a key at all: ask a robot and pick up the answer later. Start `square` with 6 through `async` and keep the promise in `f`.', top('future') + 'int square(int n) { return n * n; }\n\n' + main, '  cout << f.get();\n' + end, 'future<int> f = async(square, 6);', '36', '`future<int> f = async(square, 6);` or `auto f`.', [r`(auto|future<int>)f=async\((launch::async,)?square,6\);`]],
    ]),
  lesson('lesson-dijkstra', 'Dijkstra', 'The Smart Water', 'The shortest way when roads have lengths.',
    'Dijkstra finds shortest paths from one source with non-negative edge weights, in O((V + E) log V) with a binary heap.',
    'auto [d, town] = pq.top(); pq.pop();\nif (d > dist[town]) continue; // an old, longer way', 'All roads equally long? Plain BFS is enough. A road below zero? Dijkstra is wrong, take Bellman-Ford.', [
      ['Make the heap `pq` for pairs (length, town), with the SMALLEST on top.', top('queue', 'vector', 'functional') + main, '  pq.push({7, 1});\n  pq.push({2, 3});\n  cout << pq.top().first << pq.top().second;\n' + end, heapLine, '23', '`' + heapLine + '` Learn it by heart!', [r`priority_queue<pair<int,int>,vector<pair<int,int>>,greater<>>pq;`]],
      ['The start is town 0. Its way is 0 long. Write that in `dist`, and put it in the heap.', top('queue', 'vector', 'functional') + main + '  vector<int> dist(4, 1000000);\n  ' + heapLine + '\n', '  cout << dist[0] << pq.size() << pq.top().second;\n' + end, 'dist[0] = 0; pq.push({0, 0});', '010', '`dist[0] = 0;` and then `pq.push({0, 0});`', [r`pq\.(push\(\{0,0\}\)|emplace\(0,0\));dist\[0\]=0;`, r`dist\[0\]=0;pq\.emplace\(0,0\);`]],
      ['A road from `town` to `next` is `len` long. If `d + len` is shorter than `dist[next]`, write it down and push `{d + len, next}`.', top('queue', 'vector', 'functional') + main + roads + '  vector<int> dist(4, 1000000);\n  ' + heapLine + '\n  dist[0] = 0;\n  pq.push({0, 0});\n  while (!pq.empty()) {\n    auto [d, town] = pq.top();\n    pq.pop();\n    if (d > dist[town]) continue;\n    for (auto [next, len] : roads[town]) {\n', '    }\n  }\n  for (int x : dist) cout << x << " ";\n' + end, 'if (d + len < dist[next]) { dist[next] = d + len; pq.push({dist[next], next}); }', '0 3 1 8', '`if (d + len < dist[next]) { dist[next] = d + len; pq.push({dist[next], next}); }`', [r`if\((d\+len<dist\[next\]|dist\[next\]>d\+len)\)\{dist\[next\]=d\+len;pq\.(push\(\{|emplace\()(d\+len|dist\[next\]),next`]],
    ]),
];

export const expertKid: Record<string, Kid> = {
  'lesson-raii': {
    say: ['You know that new needs a delete. But what if you forget? Or something goes wrong in the middle and Robo runs away?', 'So let us build a door that shuts itself. When you go in, it opens. When you leave the room, it shuts. You can not forget it, because you do not do it!',
      'In C++ the room is everything between { and }. At the } every toy in the room says goodbye: its destructor runs. So we let the destructor clean up.', 'Even if there is a fire and Robo runs out of the room, the door still shuts behind Robo. The big name for this is RAII. A silly name for a great idea.'],
    words: [['scope', 'the room between { and }'], ['destructor', 'the goodbye of a toy'], ['RAII', 'the toy cleans up when it says goodbye']],
    needs: [['lesson-classes-2', 'You wrote a destructor there. Now you see what it is really good for.'], ['lesson-memory', 'new and delete: this is how you never forget the delete.'], ['lesson-errors', 'A throw runs out of the room. The door shuts anyway.']],
    stuck: ['I never call the destructor. How can it run?', 'That is the trick! Robo calls it for you, at the }. Put a cout in it and watch. Two toys in one room? The last one that came says goodbye first.'],
    steps: ['Teach the door to shut when it says goodbye.', 'Put a door in the inner room. When does it shut?', 'Shout fire! See that the door still shuts.'],
    quiz: { q: 'When does the door shut?', a: ['When I call delete', 'At the } of its room', 'When the program ends'], right: 1, why: 'At the }, always, even if something was thrown.' },
  },
  'lesson-unique': {
    say: ['There is one balloon. Mia holds the string. If Mia lets go, it flies away. So exactly one kid is in charge.', 'unique_ptr is that string. It points to a thing, and it is the ONLY one. When it goes away, it cleans up the thing. No delete!',
      'Can Tom copy the string? No! There is only one balloon. But Mia can hand it over. In C++ that is called move. Then Tom has it, and the hand of Mia is empty.', 'So move does not carry the balloon anywhere. It only changes who holds the string.'],
    words: [['unique_ptr', 'the only string to a thing'], ['make_unique', 'make a thing and hold its string'], ['move', 'hand it over, my hand is empty then'], ['owner', 'the one who must clean up']],
    needs: [['lesson-pointers', 'It is a pointer. The star works the same way.'], ['lesson-raii', 'It cleans up at the }, like the door.'], ['lesson-rule3', 'Copying a pointer was trouble. So here copying is simply forbidden.']],
    stuck: ['It says "attempting to reference a deleted function". What?', 'That is how the compiler says: you tried to copy a unique_ptr. Look for the line with = or a function call, and ask: do I want to hand it over? Then write move( ). Or only look at it? Then give the function a & instead.'],
    steps: ['Make a balloon with a 5 on it. p holds the string.', 'Hand it from p to q.', 'Give the food to eat. After that it is gone.'],
    quiz: { q: 'After   auto q = move(p);   what is in p?', a: ['Nothing, it is empty', 'The same as in q', 'A copy'], right: 0, why: 'One balloon, one string. Now q has it. Do not use *p after that!' },
  },
  'lesson-shared': {
    say: ['Many kids play in one room. Who turns off the light? The last one who leaves!', 'For that, somebody must count: 3 kids inside, 2, 1, 0. At 0 the light goes off. shared_ptr does exactly that. It counts who still needs the thing.',
      'A copy is allowed here. It means: one more kid in the room.', 'But careful: Mia says "I leave when Tom leaves". Tom says "I leave when Mia leaves". Now they stay forever, and the light is never turned off! So one of them only gets a weak_ptr: it may look into the room, but it is not counted.'],
    words: [['shared_ptr', 'a string that many may hold'], ['use_count', 'how many hold it right now'], ['weak_ptr', 'may look, is not counted'], ['cycle', 'two that wait for each other forever']],
    needs: [['lesson-unique', 'The same idea, but with more than one owner.'], ['lesson-graphs', 'In a graph things point at each other in circles. That is where weak_ptr helps.']],
    steps: ['b comes into the room, too.', 'b leaves the room.', 'w may only look through the window.'],
    quiz: { q: 'When is the thing in a shared_ptr cleaned up?', a: ['When the first owner is gone', 'When the last owner is gone', 'Never'], right: 1, why: 'The last one turns off the light.' },
  },
  'lesson-danger': {
    say: ['Most mistakes in C++ are friendly. Robo stops and shouts. But some are sneaky: Robo says nothing and goes on with garbage.', 'Think of a floor with hidden holes. You walk over it today, and nothing happens. Tomorrow you fall. The big name is "undefined behavior". It means: C++ promises you nothing.',
      'Where are the holes? A box number that is too big. A note to a house that is gone. A note into a vector that moved to a bigger house. A number that got too big for its int.', 'The good news: there are only a few kinds of holes, and there are flashlights. .at( ) checks the box number. And the sanitizer is a tool that finds holes while your program runs.'],
    words: [['undefined behavior', 'C++ promises nothing'], ['dangling', 'a note to something that is gone'], ['invalidated', 'the vector moved, your old note is wrong'], ['sanitizer', 'a flashlight that finds the holes']],
    needs: [['lesson-dynarray', 'You built it yourself: when it is full, the row moves to a bigger house.'], ['lesson-memory-sys', 'Plates on the stack are gone when the function ends.'], ['lesson-abstract', 'Deleting a child through a parent needs a virtual destructor.']],
    stuck: ['But it worked on my computer!', 'That is what makes it so mean. Undefined does not mean "it breaks". It means "anything", and that can look right for a year. So do not ask "did it work?" Ask "does C++ promise it?"'],
    steps: ['Look into a box that is not there, but the safe way.', 'Keep a copy, because the row will move.', 'Make sure the dog can say goodbye, too.'],
    quiz: { q: 'Your program reads one box too far and prints the right answer. Is it okay?', a: ['Yes, it works', 'No, that was only luck', 'Only on Windows'], right: 1, why: 'C++ never promised it. Tomorrow it may print garbage or crash.' },
  },
  'lesson-threads': {
    say: ['Until now there was one Robo. Now you get a second one, and both work at the same time! That is a thread.', 'You say what it should do, and it runs off. At the end you must wait for it. That is join: "Come back, then we go home together."',
      'It works great when each robot has its own box. But what if both count in the SAME box?', 'Robo A looks: 5. Robo B looks: 5. A writes 6. B writes 6. Two robots counted, but it only went up by one! That is a data race. An atomic box repairs it: only one robot at a time can touch it.'],
    words: [['thread', 'one more robot that works at the same time'], ['join', 'wait until it is done'], ['data race', 'two at the same box, and one of them writes'], ['atomic', 'a box that is touched in one single step']],
    needs: [['lesson-lambdas', 'You give a thread a function. Often that is a lambda.'], ['lesson-functions-2', 'References: both robots get the real box, and that is where the trouble starts.'], ['lesson-danger', 'A data race is one of the hidden holes.']],
    stuck: ['count++ is only one step. How can somebody get in between?', 'For you it is one step. For Robo it is three: look into the box, add one, put it back. Play it with a friend and a piece of paper: both read the number at the same time, then both write. Now you see it.'],
    steps: ['Start a second robot, and wait for it.', 'Two robots, two boxes. Nobody is in the way.', 'Two robots, one box. Make it a safe one.'],
    quiz: { q: 'What happens if you forget join?', a: ['The robot works faster', 'The program crashes at the end of the room', 'Nothing'], right: 1, why: 'A thread that nobody waited for stops the whole program.' },
  },
  'lesson-locks': {
    say: ['One bathroom, one key. Who has the key may go in. All others wait at the door. That is a mutex.', 'What if you go home with the key in your pocket? Then all wait forever! So we use lock_guard. It takes the key, and at the } it gives it back by itself. Like the door that shuts itself.',
      'Now two keys. Mia has the red one and waits for the blue one. Tom has the blue one and waits for the red one. Both wait. Forever. That is a deadlock.', 'The way out is easy: everybody takes the keys in the same order, first red, then blue. Or take both at once with scoped_lock.'],
    words: [['mutex', 'a key, only one can have it'], ['lock_guard', 'takes the key and gives it back by itself'], ['deadlock', 'two wait for each other forever'], ['future', 'a ticket: pick up the answer later']],
    needs: [['lesson-threads', 'Without a second robot nobody needs a key.'], ['lesson-raii', 'lock_guard is the door that shuts itself, with a key.']],
    steps: ['Take the key before you touch the box.', 'Take both keys in one go, so nobody waits forever.', 'Ask a robot now, pick up the answer later.'],
    quiz: { q: 'How do you avoid a deadlock?', a: ['Everybody takes the keys in the same order', 'Use more keys', 'Let one robot sleep a little'], right: 0, why: 'Then nobody can hold what the other one needs while waiting for them. scoped_lock does it for you.' },
  },
  'lesson-dijkstra': {
    say: ['You know the water: it flows one room further each time. That finds the fewest STEPS. But what if one road is 1 mile long, and another one 100?', 'Then the water is still flowing, but it needs longer for long roads. The town that gets wet next is always the one with the shortest way so far.',
      'And "always give me the smallest one" is a heap! So Dijkstra is only this: BFS, but with a heap instead of a line.', 'Take the nearest town. Look at its roads. Is the way over here shorter than what we knew? Write down the better number. Go on until the heap is empty.'],
    words: [['weight', 'how long a road is'], ['dist', 'the shortest way I know so far'], ['relax', 'I found a shorter way, write it down']],
    needs: [['lesson-bfs-dfs', 'The same loop: take one out, look at the neighbors.'], ['lesson-heap', 'The heap gives you the nearest town every time.'], ['lesson-graphs', 'The towns and roads are a graph.']],
    stuck: ['A town can be in the heap two times. Is that not wrong?', 'It is fine! The first time was with a longer way, then we found a shorter one. The shorter one comes out first. When the old one comes out later, we see it is longer than dist and skip it. That is the line with continue.'],
    steps: ['Make a heap that always gives the nearest town.', 'Start at town 0. The way there is 0 long.', 'Found a shorter way? Write it down and go on from there.'],
    quiz: { q: 'When does Dijkstra give a wrong answer?', a: ['With many towns', 'When a road is longer than 100', 'When a road has a length below zero'], right: 2, why: 'It trusts that going further never makes a way shorter. A road below zero breaks that.' },
  },
};
