// The programming classes of Full Sail University's Computer Science associate degree, in the order they are taken.
// Class names, months and descriptions: catalog.fullsail.edu. This app is not made by or connected to Full Sail.
export type ModuleType = 'PG1' | 'PG2' | 'SYSTEMS' | 'PROJECT' | 'DSA' | 'SE' | 'EXPERT';

export interface Course {
  id: ModuleType;
  name: string;
  month: string;
  kid: string;     // what this class is, for an 8-year-old
  skill: string;   // badge at the end
  lessons: string[];
}

export const courses: Course[] = [
  {
    id: 'PG1', name: 'Programming I', month: 'Month 3', skill: 'Robot Talker',
    kid: 'Learn to talk to Robo. Robo does exactly what you say, so you learn to say it clearly.',
    lessons: ['lesson-1', 'lesson-2', 'lesson-math', 'lesson-input', 'lesson-3', 'lesson-4', 'lesson-control-2', 'lesson-6',
      'lesson-functions-2', 'lesson-7', 'lesson-arrays', 'lesson-5', 'lesson-structs', 'lesson-9'],
  },
  {
    id: 'PG2', name: 'Programming II', month: 'Month 4', skill: 'Idea Builder',
    kid: 'Teach Robo to sort, to search, to remember things in files, and to build families of toys.',
    lessons: ['lesson-recursion', 'lesson-sorting', 'lesson-binary-search', 'lesson-8', 'lesson-classes-2', 'lesson-inheritance', 'lesson-file-io'],
  },
  {
    id: 'SYSTEMS', name: 'Systems Programming', month: 'Month 5', skill: 'Memory Keeper',
    kid: "Look inside Robo's head. See where every box really lives, and learn to clean up after yourself.",
    lessons: ['lesson-bits', 'lesson-pointers', 'lesson-memory', 'lesson-memory-sys', 'lesson-rule3', 'lesson-abstract',
      'lesson-templates', 'lesson-lambdas', 'lesson-errors'],
  },
  {
    id: 'PROJECT', name: 'Project and Portfolio I', month: 'Month 6', skill: 'Maker',
    kid: 'Put the pieces together and make something that moves by itself.',
    lessons: ['lesson-life'],
  },
  {
    id: 'DSA', name: 'Data Structures and Algorithms', month: 'Month 7', skill: 'Puzzle Master',
    kid: 'Different ways to put toys away, so you can find them fast. That is all this class is. Really.',
    lessons: ['lesson-big-o', 'lesson-dynarray', 'lesson-linked-list', 'lesson-dlist', 'lesson-stack-queue', 'lesson-hash', 'lesson-sets',
      'lesson-merge', 'lesson-trees', 'lesson-bst', 'lesson-heap', 'lesson-huffman', 'lesson-graphs', 'lesson-bfs-dfs', 'lesson-pick'],
  },
  {
    id: 'SE', name: 'Software Engineering', month: 'Month 8', skill: 'Team Player',
    kid: 'Find mistakes, prove your code works, and leave the room tidy for your friends.',
    lessons: ['lesson-debugging', 'lesson-testing', 'lesson-refactoring'],
  },
  {
    id: 'EXPERT', name: 'Expert C++', month: 'After the degree', skill: 'Expert',
    kid: 'The dark corners: toys that clean up by themselves, hidden holes, and many robots at once.',
    lessons: ['lesson-raii', 'lesson-unique', 'lesson-shared', 'lesson-danger', 'lesson-threads', 'lesson-locks', 'lesson-dijkstra'],
  },
];

// Plain names: you see exactly what you are studying.
export const names: Record<string, string> = {
  'lesson-1': 'Printing text (cout)', 'lesson-2': 'Variables and types', 'lesson-math': 'Math and remainder (%)', 'lesson-input': 'Reading input (cin)',
  'lesson-3': 'If / else and logic', 'lesson-4': 'For and while loops', 'lesson-control-2': 'Switch, do-while, break', 'lesson-6': 'Functions',
  'lesson-functions-2': 'References, const, scope', 'lesson-7': 'Strings', 'lesson-arrays': 'Arrays', 'lesson-5': 'Vectors', 'lesson-structs': 'Structs',
  'lesson-9': 'Classes and objects', 'lesson-recursion': 'Recursion', 'lesson-sorting': 'Sorting: swap and bubble sort', 'lesson-binary-search': 'Binary search',
  'lesson-8': 'Maps (key and value)', 'lesson-classes-2': 'Encapsulation (private / public)', 'lesson-inheritance': 'Inheritance and override', 'lesson-file-io': 'File input / output',
  'lesson-bits': 'Bits and binary', 'lesson-pointers': 'Pointers', 'lesson-memory': 'Dynamic memory (new / delete)', 'lesson-memory-sys': 'Stack and heap memory',
  'lesson-rule3': 'Rule of Three (deep copy)', 'lesson-abstract': 'Abstract classes and polymorphism', 'lesson-templates': 'Templates', 'lesson-lambdas': 'Lambdas (functional programming)',
  'lesson-errors': 'Exceptions (try / catch)', 'lesson-life': 'Project: Game of Life', 'lesson-big-o': 'Big O (how slow is it?)', 'lesson-dynarray': 'Build your own vector',
  'lesson-linked-list': 'Linked lists', 'lesson-dlist': 'Doubly linked lists', 'lesson-stack-queue': 'Stacks and queues', 'lesson-hash': 'Hash tables', 'lesson-sets': 'Sets',
  'lesson-merge': 'Merge sort', 'lesson-trees': 'Trees', 'lesson-bst': 'Binary search trees', 'lesson-heap': 'Heaps and priority queues', 'lesson-huffman': 'Huffman compression',
  'lesson-graphs': 'Graphs', 'lesson-bfs-dfs': 'Graph search: BFS and DFS', 'lesson-pick': 'Choosing the right data structure', 'lesson-debugging': 'Debugging', 'lesson-testing': 'Testing',
  'lesson-refactoring': 'Refactoring (clean code)', 'lesson-raii': 'RAII (cleaning up by itself)', 'lesson-unique': 'unique_ptr and move', 'lesson-shared': 'shared_ptr and weak_ptr',
  'lesson-danger': 'Undefined behavior', 'lesson-threads': 'Threads and data races', 'lesson-locks': 'Mutex, deadlock, async', 'lesson-dijkstra': "Dijkstra's shortest path",
};
