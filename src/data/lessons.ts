import { courses, type ModuleType } from './courses';
import { firstSteps } from './firstSteps';
import { expertLessons } from './expertLessons';
import { newLessons } from './newLessons';

export type { ModuleType };

export interface Stage {
  step: number;
  instruction: string;
  codeTemplate: string;
  solution: string | string[];
  hint: string;
  answer?: string;   // new lessons: what goes in the gap
  prints?: string;   // what the finished program says
  full?: string;     // the finished program, if there is no gap to fill
  stdin?: string;    // what the test types
  strict?: boolean;  // the output is right even without the answer, so the text must be checked
}

export interface Lesson {
  id: string;
  title: string;
  module: ModuleType;
  concept: string;
  description: string;
  intro: {
    story: string;       // Modern/Layman explanation
    exampleCode: string; // Muscle memory code block
    efficiencyTip?: string; // Optional Big O / STL tip
  };
  stages: Stage[];
}

const firstLessons: Omit<Lesson, 'stages'>[] = [
  {
    id: 'lesson-1',
    title: 'Output',
    module: 'PG1',
    concept: 'The Voice',
    description: "Computers are silent until we give them a voice. In C++, we use `cout` to speak.",
    intro: {
      story: "Imagine your program is a mute robot. It might be doing genius calculations, but unless it speaks, you'll never know. `cout` (Reference: Character Output) is how you hand the robot a microphone.",
      exampleCode: "cout << \"I can speak!\";",
      efficiencyTip: "Printing to screen is actually slow (relatively speaking)! In competitive programming, we use `\\n` instead of `endl` because `endl` forces a 'flush' which takes extra time."
    },
  },
  {
    id: 'lesson-2',
    title: 'Variables',
    module: 'PG1',
    concept: 'The Box',
    description: "Variables are named storage containers. C++ is 'strongly typed', meaning specific boxes for specific shapes.",
    intro: {
      story: "You have a lot of stuff to store. You wouldn't put soup in a cardboard box, right? C++ is strict about this. `int` is for whole numbers, `double` is for decimals, and `string` is for text. Pick the right box for the job.",
      exampleCode: "int health = 100;\nstring hero = \"Geralt\";",
      efficiencyTip: "Choosing the smallest type used to matter for memory (like `short` vs `int`), but nowadays for standard logical variables, just use `int`. Processors are optimized for it."
    },
  },
  {
    id: 'lesson-input',
    title: 'Input',
    module: 'PG1',
    concept: 'The Ear',
    description: "Programs need to listen. `cin` allows us to take input from the keyboard to variables.",
    intro: {
      story: "A conversation is a two-way street. `cin` (Character Input) is the ear of your program. It pauses the Matrix and waits for the user to type something. The arrows `>>` point WHERE the data goes.",
      exampleCode: "int age;\ncin >> age;",
      efficiencyTip: "When taking huge amounts of input (like 100,000 numbers), turn off 'unsync with stdio' to make C++ input faster than Python or Java."
    },
  },
  {
    id: 'lesson-3',
    title: 'Conditionals',
    module: 'PG1',
    concept: 'The Fork',
    description: "Data comes down the wire and logic decides where it goes.",
    intro: {
      story: "Life is full of choices. 'If' I have money, I buy pizza. 'Else', I eat leftovers. Your code needs to make these same decisions. We use `if`, `else`, and logic gates like `&&` (AND) and `||` (OR).",
      exampleCode: "if (hasKey) {\n  openDoor();\n} else {\n  cout << \"Locked\";\n}",
      efficiencyTip: "Order matters! In `if (A && B)`, if A is false, the computer doesn't even bother checking B. Put the cheapest or mostly-likely-to-fail check first."
    },
  },
  {
    id: 'lesson-4',
    title: 'Loops',
    module: 'PG1',
    concept: 'The Cycle',
    description: "Algorithms often require visiting every item or repeating until done.",
    intro: {
      story: "Don't repeat yourself (DRY). If you need to do something 100 times, don't write 100 lines of code. Write a loop.\n\nUse `for` when you know the count.\nUse `while` when you don't.",
      exampleCode: "// 1. For Loop (Count to 5)\nfor(int i=0; i<5; i++) {\n  cout << i << \" \";\n}\n\n// 2. While Loop (Run until done)\nwhile(fuel > 0) {\n  drive();\n  fuel--;\n}",
      efficiencyTip: "Prefix increment `++i` is slightly preferred over `i++` in complex C++ iterators, but for simple integers, the compiler optimizes them to be identical."
    },
  },
  {
    id: 'lesson-control-2',
    title: 'Advanced Control',
    module: 'PG1',
    concept: 'The Switch',
    description: "Handling complex choices and guaranteed execution loops.",
    intro: {
      story: "Sometimes an `if/else` chain gets too messy. A `switch` is cleaner for specific values.\n\nA `do-while` loop is special: it always runs at least once before checking the condition.",
      exampleCode: "// 1. Switch (Cleaner if/else)\nswitch(choice) {\n  case 1: play(); break;\n  case 2: quit(); break;\n  default: cout << \"Invalid\";\n}\n\n// 2. Do-While (Run at least once)\ndo {\n  input = readKey();\n} while (input != 'x');",
    },
  },
  {
    id: 'lesson-5',
    title: 'Vectors',
    module: 'PG1',
    concept: 'The Shelf',
    description: "Resizing arrays. Essential for LeetCode dynamic problems.",
    intro: {
      story: "Old-school arrays are rigid; you set the size and you're stuck. `std::vector` is a magic backpack that grows as you shove more stuff into it. It's the most used container in modern C++.",
      exampleCode: "vector<int> nums = {1, 2, 3};\nnums.push_back(4); // Now it has 4 elements!",
      efficiencyTip: "Vectors prefer to be contiguous in memory. This makes them CPU cache-friendly and extremely fast to iterate over compared to lists."
    },
  },
  {
    id: 'lesson-6',
    title: 'Functions',
    module: 'PG1',
    concept: 'The Recipe',
    description: "Breaking big problems into small, testable chunks.",
    intro: {
      story: "A 1000-line main function is a nightmare. Functions let you package code into reusable 'spells'. You define the spell once, give it a name, and cast it whenever you need it.",
      exampleCode: "int heal(int hp) {\n  return hp + 10;\n}\n\n// Usage: hp = heal(hp);",
    },
  },
  {
    id: 'lesson-functions-2',
    title: 'Advanced Functions',
    module: 'PG1',
    concept: 'The Link',
    description: "Scope, References, and Globals. Control exactly what your function can see and touch.",
    intro: {
      story: "Variables have a 'territory'. A local variable lives in its function and dies when the function ends. A Reference (`&`) is a tunnel to a variable outside the function, letting you change the original.",
      exampleCode: "void swap(int& a, int& b) {\n  int t = a; a = b; b = t;\n}",
    },
  },
  {
    id: 'lesson-7',
    title: 'Strings',
    module: 'PG1',
    concept: 'The Chain',
    description: "Text processing is the core of many algorithms(Palindromes, Anagrams).",
    intro: {
      story: "Strings are just fancy arrays of characters. They can be added together (`+`), sliced (`substr`), and searched. Mastering strings is mastering communication.",
      exampleCode: "string s = \"Loading...\";\ns += \" Done\";",
    },
  },
  {
    id: 'lesson-8',
    title: 'Maps',
    module: 'DSA',
    concept: 'The Dictionary',
    description: "O(1) lookups. The secret weapon for 50% of interview questions (Two Sum, Frequency Count).",
    intro: {
      story: "A dictionary connects a word (Key) to a definition (Value). A Map does exactly the same. You give it a magic key, and it instantly gives you the stored value, no matter how much data you have.",
      exampleCode: "map<string, int> scores;\nscores[\"Player1\"] = 9000;",
      efficiencyTip: "`unordered_map` is O(1) mostly, while `map` is O(log n). If order doesn't matter, use `unordered_map` for speed."
    },
  },
  {
    id: 'lesson-structs',
    title: 'Structs',
    module: 'PG1',
    concept: 'The Bundle',
    description: "Grouping related variables together. The precursor to Classes.",
    intro: {
      story: "Instead of carrying a sword, a shield, and a potion separately, put them all in an 'Inventory' bag. A Struct groups variables under one name to keep things organized.",
      exampleCode: "struct Player {\n  string name;\n  int hp;\n};",
      efficiencyTip: "Structs are just classes where everything is 'public' by default."
    },
  },
  {
    id: 'lesson-9',
    title: 'Classes',
    module: 'PG2',
    concept: 'The Blueprint',
    description: "Custom data structures. Essential for Linked Lists and Trees.",
    intro: {
      story: "Structs are just for data. Classes are for data + behavior. A 'Car' class doesn't just have 'fuel', it also has 'drive()'. This is the blueprint for creating objects.",
      exampleCode: "class Car {\n  void drive() {\n    cout << \"Vroom\";\n  }\n};",
      efficiencyTip: "Keep your data private and your functions public. This is called Encapsulation."
    },
  },
  {
    id: 'lesson-pointers',
    title: 'Pointers',
    module: 'PG2',
    concept: 'The Compass',
    description: "Variables store data, pointers store where that data lives.",
    intro: {
      story: "A pointer is not the house; it's the address of the house written on a piece of paper. If you follow the address, you find the house. Using pointers, we can share massive objects without copying them.",
      exampleCode: "int money = 100;\nint* ptr = &money;\n*ptr = 200; // Changes money to 200",
      efficiencyTip: "Dereferencing a pointer is fast, but chasing a long chain of pointers (pointer chasing) can cause cache misses."
    },
  },
  {
    id: 'lesson-memory',
    title: 'Dynamic Memory',
    module: 'PG2',
    concept: 'The Heap',
    description: "Allocating memory manually allows for flexible storage that outlives functions.",
    intro: {
      story: "Sometimes you don't know how much memory you need until the program runs. The 'Heap' is a giant free store of memory. You ask for a chunk (`new`), use it, and then give it back (`delete`).",
      exampleCode: "int* bigData = new int[1000];\n// ... use it ...\ndelete[] bigData;",
      efficiencyTip: "Forgetting to `delete` causes Memory Leaks. Modern C++ uses `unique_ptr` and `shared_ptr` to handle this automatically."
    },
  },
  {
    id: 'lesson-classes-2',
    title: 'Encapsulation',
    module: 'PG2',
    concept: 'The Vault',
    description: "Protecting your data. Use getters, setters, and destructors.",
    intro: {
      story: "You wouldn't let a stranger reach into your wallet. You hand them cash. Classes are similar: variables are private (the wallet), and methods are public (handing cash). This protects data from being messed up.",
      exampleCode: "class Bank {\n  private: int balance;\n  public: void deposit(int amt) {\n    balance += amt;\n  }\n};",
    },

  },
  {
    id: 'lesson-inheritance',
    title: 'Inheritance',
    module: 'PG2',
    concept: 'The Hierarchy',
    description: "Don't reinvent the wheel. Extend existing classes to build powerful hierarchies.",
    intro: {
      story: "A 'Dog' IS-A 'Animal'. It gets all the Animal features for free, but adds barking. Inheritance lets you build on top of what exists without copy-pasting code.",
      exampleCode: "class Dog : public Animal {\n  void speak() override {\n    cout << \"Woof\";\n  }\n};",
      efficiencyTip: "Virtual functions add a tiny bit of overhead (vtable lookup) but are essential for polymorphism."
    },

  },
  {
    id: 'lesson-abstract',
    title: 'Abstract Classes',
    module: 'SYSTEMS',
    concept: 'The Contract',

    description: "Interfaces allow us to define WHAT something does without defining HOW. Essential for large systems.",
    intro: {
      story: "A 'Shape' is an abstract idea. You can't draw just 'a Shape'; you draw a Circle or a Square. Abstract classes define the required methods (the contract), but leave the details to the specific children.",
      exampleCode: "class Shape {\n  virtual void draw() = 0; // Pure Virtual\n};",
    },
  },
  {
    id: 'lesson-errors',
    title: 'Error Handling',
    module: 'SYSTEMS',
    concept: 'The Safety Net',
    description: "Things break. Good robust code anticipates failure and handles it gracefully.",
    intro: {
      story: "Sometimes things go wrong—files don't exist, internet goes down. Exceptions allow your program to scream 'HELP!' and jump to a safety net (`catch` block) instead of crashing immediately.",
      exampleCode: "try {\n  openFile(\"ghost.txt\");\n} catch (exception& e) {\n  cout << \"File needed!\";\n}",
    },
  },
  {
    id: 'lesson-memory-sys',
    title: 'Memory Model',
    module: 'SYSTEMS',
    concept: 'The Stack & Heap',
    description: "Understanding where variables live is crucial for performance and avoiding crashes.",
    intro: {
      story: "The Stack is like a pile of plates—fast, easy, but small. The Heap is like a giant warehouse—huge, but you have to drive there to get stuff. Local variables go on the Stack; `new` goes on the Heap.",
      exampleCode: "int stackVar = 10; // Fast\nint* heapVar = new int(10); // Manual",
    },
  },
  {
    id: 'lesson-file-io',
    title: 'File I/O',
    module: 'SYSTEMS',
    concept: 'Persistence',
    description: "Data lost when the program ends is useless. Save it to files.",
    intro: {
      story: "RAM is amnesiac; it forgets everything when the power goes out. Files are the long-term memory. Reading and writing text files is how you make your data survive a reboot.",
      exampleCode: "ofstream save(\"game.txt\");\nsave << \"Score: 100\";",
    },
  },
  {
    id: 'lesson-big-o',
    title: 'Big O Complexity',
    module: 'DSA',
    concept: 'Efficiency',
    description: "Measuring how code slows down as data grows. O(1) is instant, O(n) is linear.",
    intro: {
      story: "If you have 10 friends, finding one takes 10 seconds. If you have 1,000,000, does it take 1,000,000 seconds? Big O notation measures how your algorithm 'scales up' as the work gets harder.",
      exampleCode: "// O(n) - Linear\nfor (int i = 0; i < n; i++) { ... }",
      efficiencyTip: "Memorize: O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n)."
    },
  },
  {
    id: 'lesson-linked-list',
    title: 'Linked Lists',
    module: 'DSA',
    concept: 'The Chain',
    description: "Nodes linked together. Dynamic size, but O(n) access. The hello world of data structures.",
    intro: {
      story: "Arrays are neighbors in a long apartment block. Linked Lists are a scavenger hunt: each item holding the address to the next one. Great for adding/removing items, terrible for jumping to the 5th item instantly.",
      exampleCode: "Node* head = new Node(1);\nhead->next = new Node(2);",
    },
  },
  {
    id: 'lesson-sorting',
    title: 'Sorting',
    module: 'DSA',
    concept: 'Order from Chaos',
    description: "Organizing data makes searching faster. Bubble sort is easiest, `sort` is fastest.",
    intro: {
      story: "It's hard to find a name in a shuffled phone book. Sorting organizes data so we can find things instantly. `std::sort` is a highly optimized mix of QuickSort, HeapSort, and InsertionSort.",
      exampleCode: "vector<int> v = {3, 1, 2};\nsort(v.begin(), v.end()); // {1, 2, 3}",
      efficiencyTip: "Never write your own sort in a real app. `std::sort` is O(n log n) and beaten by almost nothing manually written."
    },
  },
  {
    id: 'lesson-trees',
    title: 'Trees',
    module: 'DSA',
    concept: 'The Hierarchy',
    description: "Hierarchical data. Binary Search Trees (BST) allow fast O(log n) lookups.",
    intro: {
      story: "Filesystems, HTML DOMs, and Organization Charts are all Trees. A root node branches into children. In a BST, everything smaller is on the left, everything larger is on the right.",
      exampleCode: "if (val < root->val) goLeft();\nelse goRight();",
    },
  },
  {
    id: 'lesson-debugging',
    title: 'Debugging',
    module: 'SE',
    concept: 'The Detective',
    description: "Code rarely works the first time. Reading error messages and fixing logic is 90% of the job.",
    intro: {
      story: "Programming is 10% writing code and 90% figuring out why it doesn't work. Debugging is the art of acting like a detective in a crime movie where you are also the murderer.",
      exampleCode: "cout << \"DEBUG: x is \" << x << endl;",
    },
  },
  {
    id: 'lesson-testing',
    title: 'Testing',
    module: 'SE',
    concept: 'The Guard',
    description: "Prove your code works. Write assertions that fail if the code is wrong.",
    intro: {
      story: "Don't just 'hope' it works. Prove it. Tests are safety rails. They ensure that when you fix a bug today, you don't accidentally break something else tomorrow.",
      exampleCode: "assert(add(2, 2) == 4);\n// Crashes if false",
    },
  },
  {
    id: 'lesson-refactoring',
    title: 'Refactoring',
    module: 'SE',
    concept: 'The Cleanup',
    description: "Make code cleaner without changing what it does. Rename variables to be descriptive.",
    intro: {
      story: "Your code works, but it looks like a mess. Refactoring is cleaning up the kitchen after cooking. You aren't making new food, just organizing so the next person (or you in 6 months) doesn't scream.",
      exampleCode: "// Before\nint x = 86400;\n// After\nint secondsInDay = 86400;",
    },
  },
  {
    id: 'lesson-sets',
    title: 'Sets',
    module: 'DSA',
    concept: 'The Unique Collection',
    description: "Keep only unique items. 'set' is sorted (O(log n)), 'unordered_set' is fast (O(1)).",
    intro: {
      story: "A Club Guest List where everyone can only enter once. If you try to add 'John' twice, the Set says 'He's already here' and does nothing. Perfect for deduplication.",
      exampleCode: "set<int> present;\npresent.insert(1);\npresent.insert(1); // Ignored",
    },
  },
  {
    id: 'lesson-stack-queue',
    title: 'Stacks & Queues',
    module: 'DSA',
    concept: 'Order Matters',
    description: "LIFO (Stack) for backtracking/parsing. FIFO (Queue) for scheduling/BFS.",
    intro: {
      story: "A Stack is a stack of pancakes (eat the top one first). A Queue is a line at the DMV (first come, first served). Simple rules, but they power everything from browser history to printer jobs.",
      exampleCode: "stack.push(1); stack.pop(); // LIFO\nqueue.push(1); queue.pop(); // FIFO",
    },
  },
  {
    id: 'lesson-recursion',
    title: 'Recursion',
    module: 'DSA',
    concept: 'The Mirror',
    description: "A function that calls itself. The key to Trees, Graphs, and Dynamic Programming.",
    intro: {
      story: "To understand recursion, you must first understand recursion. It's a function that calls itself to solve a smaller version of the problem, until it hits a simple 'Base Case'.",
      exampleCode: "void dive(int depth) {\n  if (depth == 0) return;\n  dive(depth - 1);\n}",
    },
  },
  {
    id: 'lesson-binary-search',
    title: 'Binary Search',
    module: 'DSA',
    concept: 'The Divider',
    description: "Don't scan the whole list. Cut it in half every time. O(log n).",
    intro: {
      story: "Guess a number between 1 and 100. '50?' 'Higher.' '75?' 'Lower.' You just eliminated half the possibilities. That's Binary Search. It searches billions of items in mere steps.",
      exampleCode: "while (L <= R) {\n  mid = L + (R-L)/2;\n  if (arr[mid] < target) L = mid + 1;\n}",
    },
  },
  {
    id: 'lesson-bfs-dfs',
    title: 'BFS / DFS',
    module: 'DSA',
    concept: 'The Explorer',
    description: "How to visit every node in a maze (Graph/Tree). BFS uses Queue, DFS uses Stack/Recursion.",
    intro: {
      story: "BFS works like water spreading out evenly (level by level). DFS works like a maze runner going as deep as possible before backtracking. Use BFS for 'Shortest Path'.",
      exampleCode: "queue<int> q;\nq.push(start);\nwhile (!q.empty()) { ... }",
    },
  }
];

/** the order lessons had before they followed the degree: old saved progress was a number in this list */
export const oldOrder = firstLessons.map(l => l.id);

const all = new Map([...firstLessons.map(l => ({ ...l, stages: firstSteps[l.id] })), ...newLessons, ...expertLessons].map(l => [l.id, l]));

/** every lesson, in the order of the degree */
export const lessons: Lesson[] = courses.flatMap(c => c.lessons.map(id => ({ ...all.get(id)!, module: c.id })));
