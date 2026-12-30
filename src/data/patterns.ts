// Patterns inside the lessons, and patterns people mix up. The patterns themselves are in practice.ts.
import type { Pattern } from './practice';

/** in a lesson: "with what you just learned you can already solve THIS kind of question" */
export interface Corner {
  pattern: Pattern['id'];
  say: string;        // the bridge from this lesson to the pattern, 2 or 3 small sentences
  q: string;          // a tiny interview question in own words
  clue: string;       // the words in q that whisper it (exactly as in q)
  not: [string, string];   // two other pattern ids to choose from, clearly wrong here
  why: string;        // why this pattern, and why not the more tempting other one
}
export const corners: Record<string, Corner[]> = {
  // ---- before the data structures class
  'lesson-4': [
    { pattern: 'window', say: 'You can walk along a row with a loop now. Imagine a picture frame that walks along with you. One thing comes in on the right, one falls out on the left.',
      q: 'On which 3 days in a row did you sell the most lemonade?', clue: '3 days in a row', not: ['stack', 'tree'],
      why: 'A piece with a fixed length moves along the row: that is a frame. Two loops would work too, but they add the same middle days again and again.' },
  ],
  'lesson-7': [
    { pattern: 'two', say: 'A string is a row of letters, and each letter has a number. So you can put one finger on the first letter and one on the last.',
      q: 'Is this word the same when you read it from the back?', clue: 'from the back', not: ['heap', 'binary'],
      why: 'You compare first with last, then both fingers walk to the middle. You do not need a second, turned-around copy.' },
    { pattern: 'window', say: 'A piece of a string is still a string. When a question asks for the longest or shortest PIECE, let a frame slide over the letters.',
      q: 'What is the longest piece of this text without a space in it?', clue: 'longest piece', not: ['graph', 'dp'],
      why: 'The frame grows on the right as long as all is fine. A space comes in? Start the frame after it. You never go back, so one walk is enough.' },
  ],
  'lesson-arrays': [
    { pattern: 'prefix', say: 'You can add up a row now. Here is a small extra: write the total down after every step. Later that saves you all the adding.',
      q: 'You get many questions like: how many steps did I walk from day 3 to day 9?', clue: 'from day 3 to day 9', not: ['stack', 'back'],
      why: 'The total after day 9 minus the total after day 2 is the answer. A loop for each question would add the same days again and again.' },
    { pattern: 'greedy', say: 'You walked along and remembered the biggest one so far. "The best so far" is a real pattern, and many interview questions are only that.',
      q: 'You see the prices day after day. What was the cheapest price so far, each day?', clue: 'cheapest price so far', not: ['graph', 'union'],
      why: 'One box remembers the best so far, and every day you compare with it once. You never have to look back at the old days.' },
  ],
  'lesson-5': [
    { pattern: 'stack', say: 'push_back puts something at the end, pop_back takes the last one off. So a vector can be a pile of plates!',
      q: 'You draw lines on a tablet. The undo button takes away the last line.', clue: 'takes away the last line', not: ['binary', 'intervals'],
      why: 'The last one in is the first one out: a pile. You only ever touch the end of the vector, never the middle.' },
  ],
  'lesson-recursion': [
    { pattern: 'dp', say: 'A function that asks itself often asks the same thing many times. Write each answer down, and it is quick. That has a scary name: dynamic programming.',
      q: 'You climb 40 stairs, one or two at a time. How many ways are there?', clue: 'How many ways', not: ['two', 'trie'],
      why: 'The ways to stair 40 are the ways to 39 plus the ways to 38. Asking without writing down takes hundreds of millions of questions. Writing down takes 40.' },
    { pattern: 'back', say: 'Recursion can also try things out: choose something, ask yourself to go on, and take it back. So you see every way.',
      q: 'Write down all orders in which 3 friends can stand in a line.', clue: 'all orders', not: ['prefix', 'binary'],
      why: 'You need every order, not a number or the best one. So: choose a friend, go on, send the friend back, choose the next.' },
  ],
  'lesson-sorting': [
    { pattern: 'intervals', say: 'Sorting is often the first step of something bigger. Things with a start and an end get easy as soon as they are in order.',
      q: 'Do any two of these birthday parties overlap?', clue: 'overlap', not: ['tree', 'stack'],
      why: 'Sort the parties by start. Then each one only has to look at its neighbor. Without sorting you compare every party with every other one.' },
    { pattern: 'greedy', say: 'When things are in order, the best one stands at the front. Sometimes that is all: take it, take the next, and never look back.',
      q: 'You have 10 minutes. How many of these songs can you hear at most, if you may choose freely?', clue: 'How many of these songs can you hear at most', not: ['graph', 'trie'],
      why: 'The shortest songs first. A short song never spoils anything for later. You do not have to try all mixes.' },
  ],
  'lesson-binary-search': [
    { pattern: 'binary', say: 'You can find a number in a sorted row. But the trick can do more: you can also play "higher, lower" with the ANSWER.',
      q: 'What is the smallest truck that can still carry all boxes in 5 trips?', clue: 'smallest truck that can still', not: ['stack', 'back'],
      why: 'If a truck is big enough, every bigger one is too. So the answers are in order: no, no, YES, YES. Look in the middle and throw half away.' },
  ],
  'lesson-8': [
    { pattern: 'hash', say: 'A map remembers something under a name. That is the most useful trick in all interviews: write down what you saw, and find it again at once.',
      q: 'Which word comes most often in this story?', clue: 'comes most often', not: ['binary', 'list'],
      why: 'One counter for each word, and one walk through the story. Without the map you would read the whole story again for each word.' },
  ],
  'lesson-bits': [
    { pattern: 'back', say: 'Three switches can stand in 8 ways, from 000 to 111. Each way says for each toy: in the bag, or not. So counting from 0 to 7 shows you every bag!',
      q: 'Show all possible bags you can pack with 3 toys, the empty one too.', clue: 'all possible bags', not: ['two', 'heap'],
      why: 'Each toy is in or out, and you want all of it. You can do it with switches, or with choose, go, undo. Both try every way.' },
  ],
  'lesson-lambdas': [
    { pattern: 'intervals', say: 'You can tell sort HOW to put things in order now. For times that is gold: by start, or by end, as you need it.',
      q: 'These meetings are mixed up. Glue those together that touch each other.', clue: 'meetings', not: ['tree', 'hash'],
      why: 'A little lambda sorts them by their start. After that you only compare each one with the last one you wrote down.' },
  ],
  'lesson-life': [
    { pattern: 'graph', say: 'You looked at the neighbors of a square, and you were careful at the edge. Map questions in interviews are exactly that, only you walk on from neighbor to neighbor.',
      q: 'How big is the lake on this map of water and land?', clue: 'on this map', not: ['prefix', 'heap'],
      why: 'Start at one water square and flow to all water around it, and from there again. Mark each square, so you never count it twice.' },
  ],
  // ---- data structures and algorithms
  'lesson-big-o': [
    { pattern: 'hash', say: 'Now you can see that a loop in a loop is slow. The most common cure: do not search the same row again and again, write down what you saw.',
      q: 'Among 100,000 numbers, is there any that comes twice?', clue: 'comes twice', not: ['back', 'tree'],
      why: 'Each with each is ten thousand million steps at worst. With coat hooks it is one walk: "Is it hanging there already?"' },
    { pattern: 'binary', say: 'O(log n) means: throw half away each time. If a question wants O(log n), it nearly shouts the name of the pattern.',
      q: 'Find a number in a sorted row in O(log n).', clue: 'O(log n)', not: ['window', 'greedy'],
      why: 'Only halving is that quick. A walk along the row, with one finger or a frame, looks at every number, and that is O(n).' },
  ],
  'lesson-dynarray': [
    { pattern: 'stack', say: 'Your own vector is quick at the end and slow at the front. So it is perfect when you only need the LAST thing.',
      q: 'Are all brackets in this line of code matching, the last opened one closed first?', clue: 'last opened one closed first', not: ['binary', 'prefix'],
      why: 'Put open ones at the end, take them off at the end. That costs nearly nothing, because nobody else has to move.' },
    { pattern: 'two', say: 'In a row you can jump to any place at once. So you can have two fingers at the same time, one at each end.',
      q: 'Turn this row around in place, without a second row.', clue: 'in place', not: ['heap', 'graph'],
      why: 'Swap the first and the last, then step to the middle. A second row would work, but the question does not allow it.' },
  ],
  'lesson-linked-list': [
    { pattern: 'list', say: 'A chain only knows who comes next. So you always need little helpers: who was before, who is here, who comes after.',
      q: 'Turn a linked list around.', clue: 'linked list', not: ['binary', 'window'],
      why: 'First remember "after", then turn the arrow. You can not jump to the middle or the end of a chain, so tricks with place numbers do not work here.' },
    { pattern: 'list', say: 'Here is a helper pair to remember for ever: a turtle with one step and a rabbit with two steps.',
      q: 'Which node is in the middle of this chain, if you may walk along it only one time?', clue: 'middle of this chain', not: ['heap', 'intervals'],
      why: 'When the rabbit is at the end, the turtle has gone half the way. You did not have to count first and then walk again.' },
  ],
  'lesson-dlist': [
    { pattern: 'list', say: 'With two hands, a wagon can leave without help: its neighbors take each other by the hand. Nobody has to be searched.',
      q: 'You are given one node of a chain with next and prev. Take it out.', clue: 'chain with next and prev', not: ['prefix', 'dp'],
      why: 'It is all about changing two arrows in the right order. You know both neighbors, so it is done in two steps.' },
    { pattern: 'two', say: 'You can walk this chain from both ends. So the old trick with two fingers works here as well!',
      q: 'Is this doubly linked chain the same from both ends?', clue: 'from both ends', not: ['heap', 'trie'],
      why: 'One finger starts at the head, one at the tail. Compare, then one goes next and the other goes prev, until they meet.' },
  ],
  'lesson-stack-queue': [
    { pattern: 'stack', say: 'A pile is for everything where the LAST one matters first. If somebody waits for a partner, let them wait on the pile.',
      q: 'For each day: how long until a warmer day comes?', clue: 'until a warmer day comes', not: ['union', 'trie'],
      why: 'Cold days wait on the pile. A warm day comes and answers all that are colder, from the top down. Looking ahead for each day would be a loop in a loop.' },
    { pattern: 'graph', say: 'A line of kids is for "near ones first". Put your neighbors in the line, then their neighbors. That is how water flows.',
      q: 'What are the fewest steps from the door to the treasure in this maze?', clue: 'fewest steps', not: ['greedy', 'prefix'],
      why: 'With a queue you see all rooms with 1 step before those with 2 steps. So the first time you stand at the treasure, it is the shortest way.' },
  ],
  'lesson-hash': [
    { pattern: 'hash', say: 'You know now why coat hooks are so quick. In interviews you ask: what do I search again and again? THAT you hang on a hook.',
      q: 'Which two numbers in this mixed-up list make 100 together?', clue: 'two numbers', not: ['tree', 'intervals'],
      why: 'At 30 you need a 70. "Did I see a 70?" is one grab. The list is mixed up, so two fingers from the ends would not know where to go.' },
    { pattern: 'prefix', say: 'Hooks can also remember totals. The total up to here, minus an older total, is the piece in between.',
      q: 'How many pieces of this row have the sum 10? Some numbers are below zero.', clue: 'have the sum 10', not: ['heap', 'list'],
      why: 'You have the total 25 now? Then ask how often you had 15 before. A sliding frame does not work, because numbers below zero make it wobble.' },
  ],
  'lesson-sets': [
    { pattern: 'hash', say: 'A set only answers one question: "Is it in there?" But that one question comes up everywhere.',
      q: 'Which names stand on both guest lists?', clue: 'on both guest lists', not: ['back', 'stack'],
      why: 'Put the first list in a set. Then ask for each name of the second list: are you in there? One walk for each list, nothing more.' },
    { pattern: 'window', say: 'A set can also know what is inside your frame right now. Something comes in: insert. Something falls out: erase.',
      q: 'What is the longest run of songs next to each other with no song twice?', clue: 'next to each other', not: ['tree', 'topo'],
      why: 'The frame grows on the right. A twin wants to come in? Take songs out on the left until it is gone. The set tells you at once if there is a twin.' },
  ],
  'lesson-merge': [
    { pattern: 'two', say: 'When you put two sorted piles together, you had a finger on each pile and always took the smaller card. Keep those two fingers in your head!',
      q: 'Here are two sorted rows. Which numbers are in both, without extra room?', clue: 'two sorted rows', not: ['heap', 'back'],
      why: 'One finger for each row. The smaller number takes a step. Both the same? Found one. A set would work, but it needs extra room.' },
    { pattern: 'intervals', say: 'Sorting costs O(n log n), and that is cheap. If a question gets easy in the right order, sort first!',
      q: 'You get 100,000 bookings with a start and an end. Is any table booked twice at the same time?', clue: 'a start and an end', not: ['trie', 'list'],
      why: 'Sort by start, then look only at neighbors. Comparing every booking with every other one would take far too long.' },
  ],
  'lesson-trees': [
    { pattern: 'tree', say: 'Every child in a tree is the top of its own small tree. So you ask both children the same question, and put their answers together.',
      q: 'How many leaves does this tree have?', clue: 'this tree', not: ['window', 'binary'],
      why: 'Am I a leaf? Then I say 1. Else: the leaves on the left plus the leaves on the right. Three lines, and it works for a tree of any size.' },
    { pattern: 'trie', say: 'What if the boxes of a tree hold letters? Then each way down spells a word. Words that start the same share their way.',
      q: 'Which words in this big list start with "tre"?', clue: 'start with', not: ['heap', 'two'],
      why: 'Go down t, r, e, and everything below begins like that. You do not even look at all the other words.' },
  ],
  'lesson-bst': [
    { pattern: 'tree', say: 'Small on the left, big on the right, for everybody. A question about it is still a tree question: ask left, ask right.',
      q: 'Is this tree a real search tree, all the way down?', clue: 'search tree', not: ['prefix', 'greedy'],
      why: 'Each child gets a fence from above: bigger than this, smaller than that. Looking only at your own two children is not enough.' },
    { pattern: 'binary', say: 'When you look for something in a search tree, you throw one side away at each step. You know that from somewhere: higher, lower!',
      q: 'A sorted row never changes. Find where 500 would belong, as fast as you can.', clue: 'sorted row', not: ['back', 'union'],
      why: 'It is sorted already, so look in the middle and forget one half. Building a tree first would only cost extra time and room.' },
  ],
  'lesson-heap': [
    { pattern: 'heap', say: 'The bag always gives you the smallest first. So keep only your K best ones in it, and the worst of them is on top, ready to be thrown out.',
      q: 'Who are the 3 fastest runners out of a million?', clue: '3 fastest', not: ['trie', 'list'],
      why: 'You keep only 3 runners at any time. Sorting the whole million would work, but you would put many in order that nobody asked for.' },
    { pattern: 'heap', say: 'The bag is also right when new things keep coming, and you always need the most important one next.',
      q: 'A hospital always calls the most serious patient next, and new ones come in all the time.', clue: 'always calls the most serious patient next', not: ['window', 'prefix'],
      why: 'A sorted list would have to be sorted again for each new patient. The bag only lets the new one climb to its place.' },
  ],
  'lesson-huffman': [
    { pattern: 'heap', say: 'You took the two smallest again and again, and put the new one back. Whenever you read "always the two smallest", think of the bag.',
      q: 'Glue all sticks into one. Each time glue the two shortest ones that are there now.', clue: 'two shortest ones that are there now', not: ['binary', 'hash'],
      why: 'The glued stick goes back and changes who is shortest. The bag always knows. Sorting only once at the start would soon be out of date.' },
    { pattern: 'trie', say: 'The code tree has a way for each letter, and no code is the start of another one. A tree where the WAY is the word has its own name: trie.',
      q: 'Is any secret code in this list the beginning of another code?', clue: 'the beginning of another', not: ['dp', 'two'],
      why: 'Put the codes in a tree, sign by sign, with a flag at each end. If you pass a flag on your way down, one code is the beginning of yours.' },
  ],
  'lesson-graphs': [
    { pattern: 'topo', say: 'Some arrows mean "this one first". Then you do not look for a way, you look for an order.',
      q: 'You must learn some lessons before others. In which order do you go?', clue: 'before others', not: ['two', 'heap'],
      why: 'Count how many each one still waits for. Start with a zero, cross out its arrows, and take the next zero.' },
    { pattern: 'union', say: 'Some questions only ask WHO belongs together, while new friendships keep coming in. Then a boss for each group is enough.',
      q: 'After each new friendship: are Ana and Ben in the same group now?', clue: 'in the same group now', not: ['binary', 'stack'],
      why: 'Same boss at the top means same group. You could walk through all friends each time, but the bosses answer in a few steps.' },
  ],
  'lesson-bfs-dfs': [
    { pattern: 'graph', say: 'Water for "fewest steps", the brave mouse for "can I get there at all?". Maps, mazes and friends are all rooms with doors.',
      q: 'A rumor spreads from friend to friend, one step each day. On which day does Mia hear it?', clue: 'spreads from friend to friend', not: ['stack', 'intervals'],
      why: 'Day after day, ring after ring: that is water, a queue. The mouse would find Mia too, but maybe over a much longer way.' },
    { pattern: 'back', say: 'The mouse runs deep and comes back. If it also wipes out its bread crumbs on the way back, it can try EVERY way.',
      q: 'Show all the ways through this small maze.', clue: 'all the ways', not: ['hash', 'binary'],
      why: 'Water finds one shortest way. Here you want every single one: go in, come back, wipe out the crumb, try the next door.' },
  ],
  'lesson-pick': [
    { pattern: 'hash', say: 'Ask: what do I do MOST? If the answer is "I look something up", you already have your pattern.',
      q: 'You scan a million bar codes, and each time you must say the price at once.', clue: 'say the price at once', not: ['back', 'dp'],
      why: 'You know the code and want what belongs to it: a coat hook. Nobody asked for an order, so nothing has to be sorted.' },
    { pattern: 'heap', say: 'If the answer is "I always take the best one, and new ones keep coming", you want the bag.',
      q: 'Print jobs keep coming in. The most important one is always printed next.', clue: 'most important one is always', not: ['two', 'prefix'],
      why: 'Only the top one matters, over and over. Hooks can not tell you who is the most important, and sorting each time is too much work.' },
  ],
  // ---- expert
  'lesson-dijkstra': [
    { pattern: 'heap', say: 'The heart of this lesson was: always go on from the nearest town. "Always the smallest next" is the job of the bag.',
      q: 'Every road has a length in miles. Which town that you know is the nearest one, again and again?', clue: 'nearest one, again and again', not: ['trie', 'two'],
      why: 'New ways keep coming in, and you always want the shortest one. The bag gives it to you without sorting everything again.' },
    { pattern: 'graph', say: 'If every road is equally long, you do not need Dijkstra at all. A simple line of kids is enough.',
      q: 'Each bus ride costs one ticket. What is the smallest number of tickets to the beach?', clue: 'Each bus ride costs one ticket', not: ['union', 'greedy'],
      why: 'Every step costs the same, so the near ones come first by themselves: BFS with a queue. The bag is only needed when roads have different lengths.' },
  ],
};

/** two patterns that look alike: how to tell them apart */
export interface Pair { a: Pattern['id']; b: Pattern['id']; tell: string; ask: [question: string, right: 'a' | 'b', why: string][] }
export const pairs: Pair[] = [
  { a: 'hash', b: 'two', tell: 'Is the row in order? Then two fingers. Is it mixed up? Then coat hooks.', ask: [
    ['A mixed-up list. Which two numbers make 50?', 'a', 'Nothing is in order, so a finger would not know where to go. Hang up what you saw.'],
    ['A sorted list. Which two numbers make 50, without extra room?', 'b', 'Too little: left finger up. Too much: right finger down. That works because it is sorted.'],
    ['Does any name come twice in this mixed-up guest list?', 'a', '"Did I see you before?" is one grab on the hooks.'],
    ['Is this word the same from the front and from the back?', 'b', 'Compare the two ends and walk to the middle. You have nothing to remember.']] },
  { a: 'window', b: 'prefix', tell: 'Do I look for the best piece, or do I ask for the sum of many given pieces? The best: a frame. Many sums, or numbers below zero: totals.', ask: [
    ['The longest piece of a row with a sum of at most 20. All numbers are above zero.', 'a', 'Grow on the right, shrink on the left when it is too much. Numbers above zero make that safe.'],
    ['Ten thousand questions: what is the sum from place i to place j?', 'b', 'Write the totals down one time. Then each question is only one minus.'],
    ['How many pieces have exactly the sum 7? Numbers can be below zero.', 'b', 'With numbers below zero, a longer frame can get smaller. So the frame does not know when to shrink. Earlier totals do.'],
    ['The best 7 days next to each other.', 'a', 'The length is fixed. Slide the frame: one day in, one day out.']] },
  { a: 'window', b: 'two', tell: 'What matters: everything BETWEEN the two fingers, or only the two things they point at? All between: a frame. Only the two: two pointers.', ask: [
    ['The longest piece of a text with at most 3 different letters.', 'a', 'All letters inside count. Both ends walk in the same direction.'],
    ['Two people who are exactly 300 pounds together, in a row sorted by weight.', 'b', 'Only the two people count, not those between them. The fingers walk toward each other.'],
    ['Turn a row around in place.', 'b', 'You swap the two ends, then step to the middle.'],
    ['The shortest piece of a row with a sum of at least 100, all numbers above zero.', 'a', 'The sum is made of everything in the frame.']] },
  { a: 'dp', b: 'greedy', tell: 'Can the best choice right now spoil something later? If yes, write down all small answers. If never, just take it.', ask: [
    ['Coins of 1, 3 and 4. Pay 6 with the fewest coins.', 'a', 'Taking the 4 first gives 4 + 1 + 1. But 3 + 3 is better! The quick choice spoiled it.'],
    ['You have 30 coins. Buy as many toys as you can.', 'b', 'The cheapest first. That leaves the most money for later, so it never hurts.'],
    ['Rob no two neighbors, and get the most candy.', 'a', 'A full house now can lock an even fuller one next to it. So compare take and skip, and write it down.'],
    ['Buy once and sell once later. What is the most you can win?', 'b', 'Only the cheapest day so far matters. No earlier choice locks anything.']] },
  { a: 'dp', b: 'back', tell: 'Do they want a number, or do they want to SEE every way? A number (how many, the best): write small answers down. Every way: try them all.', ask: [
    ['How many ways are there up 50 stairs?', 'a', 'Only the number. There are far too many ways to walk them all.'],
    ['Print every way up 5 stairs.', 'b', 'They want to see each one. So you must really go each way.'],
    ['Show all bags you can pack with 4 toys.', 'b', '"Show all": choose, go, undo.'],
    ['What is the most worth you can carry in a bag for 20 pounds?', 'a', 'Only the best number. Many bags end with the same rest, so do not work that out twice.']] },
  { a: 'graph', b: 'tree', tell: 'Can I come to the same place over two different ways? Then you need bread crumbs: BFS or DFS. In a tree there is only one way down.', ask: [
    ['Rooms with many doors. Can you get from the kitchen to the attic?', 'a', 'Doors can lead you around in circles. Mark where you have been.'],
    ['How deep is this family tree, from the top down?', 'b', 'Every child has one place, and no way leads back up. Ask left, ask right.'],
    ['The fewest train rides from town A to town B.', 'a', 'Trains go in all directions, and "fewest" means water with a queue.'],
    ['Are the left and the right half of this binary tree the same?', 'b', 'Compare the tops, then ask the same about their children.']] },
  { a: 'heap', b: 'greedy', tell: 'Do new things come in while I work? Then I need the bag. Is everything there from the start? Then sort one time and walk along.', ask: [
    ['Always treat the most serious patient. New ones come in all day.', 'a', 'After each new patient the order can change. The bag takes care of it.'],
    ['All toy prices are known. Buy as many as you can.', 'b', 'Nothing new comes in. Sort one time, then take from the front.'],
    ['Tie the two shortest ropes together, put the new rope back, again and again.', 'a', 'The new rope is a new thing! Your sorted list would be out of date after one step.'],
    ['All children and all cookies are known. Make as many children happy as possible.', 'b', 'Sort both one time and walk along both rows.']] },
  { a: 'stack', b: 'two', tell: 'Do I need the one that came LAST, or the two ENDS? The last one: a pile. Both ends: two fingers.', ask: [
    ['Are the brackets ( [ ] ) closed in the right order?', 'a', 'A closing one must fit the last open one. That one lies on top.'],
    ['Is "level" the same from front to back?', 'b', 'Compare the first with the last, then step to the middle.'],
    ['For each tower: the next taller one on its right.', 'a', 'Small towers wait on the pile until a taller one comes and answers them.'],
    ['Swap the first and the last, the second and the second to last, and so on.', 'b', 'You always touch the two ends of what is left.']] },
  { a: 'binary', b: 'hash', tell: 'Is it sorted, or are the ANSWERS in order (no, no, yes, yes)? Then halve it. Do I only ask "is exactly this one there"? Then hooks.', ask: [
    ['A sorted row of a million numbers. Find 777, without extra room.', 'a', 'It is sorted already. About 20 looks, and no extra box.'],
    ['Numbers come in mixed up. For each one say if it was there before.', 'b', 'Nothing is sorted, and new ones keep coming. One grab on the hooks for each.'],
    ['The smallest bus that brings everybody home in 4 trips.', 'a', 'Too small, too small, fits, fits: the answers are in order. Look in the middle.'],
    ['In a sorted row, find the first number that is bigger than 100.', 'a', 'Hooks only know exactly the same number. "The first bigger one" needs the order.']] },
  { a: 'union', b: 'graph', tell: 'Do I only ask "same group?", while connections keep coming in? Then bosses. Do I need the way itself, or the number of steps? Then walk.', ask: [
    ['Cables are plugged in one by one. After each one: are computer 1 and 9 connected?', 'a', 'You are asked again and again while it grows. The bosses answer in a few steps.'],
    ['The fewest cables a message must go through from computer 1 to 9.', 'b', 'A boss knows who belongs together, but not how far it is. That is water: BFS.'],
    ['Which new road was the first one to close a circle?', 'a', 'Before you build it, both ends have the same boss already.'],
    ['Fire spreads one tree each minute. When does it reach the house?', 'b', 'You count rounds from the start. So walk ring by ring.']] },
  { a: 'topo', b: 'graph', tell: 'Do the arrows mean "must come first"? Then I look for an order. Do they mean "I can go there"? Then I look for a way.', ask: [
    ['Shirt before jacket, socks before shoes. In which order do you get dressed?', 'a', '"Before" makes an order. Start with something that waits for nobody.'],
    ['One-way streets. Can you drive from home to school?', 'b', 'You want a way from one place to another. Walk and mark.'],
    ['Lessons need other lessons first. Can anybody ever finish them all?', 'a', 'If some wait for each other in a circle, they never get free. Counting to zero shows it.'],
    ['How many islands are on this map?', 'b', 'Nothing must come first. You only walk over what belongs together.']] },
  { a: 'trie', b: 'hash', tell: 'Do I know the whole word, or only how it begins? The whole word: hooks. Only the beginning: the tree of letters.', ask: [
    ['Show every name that begins with "Jo".', 'a', 'Walk to J, then to o. Everything below fits. The hook of "Jo" would be empty.'],
    ['Is "robot" in this list of words?', 'b', 'The whole word is known. One grab is enough.'],
    ['How often does each word come in this book?', 'b', 'One counter for each whole word.'],
    ['While somebody types, suggest words after each letter.', 'a', 'Each new letter is only one more step down.']] },
  { a: 'intervals', b: 'greedy', tell: 'Does each thing have a start AND an end? Then sort by them and look who touches. Is each thing only one number? Then take the best one first.', ask: [
    ['Meetings from 9 to 10, 9 to 12, 11 to 13. Glue together what touches.', 'a', 'Start and end, so sort by start and compare with the last one.'],
    ['You have 60 minutes and a list of games with their lengths. How many can you play?', 'b', 'Only one number for each game, the length. The shortest first.'],
    ['When is the swimming pool empty, if you know when each guest comes and goes?', 'a', 'Comes and goes is start and end. Glue them, and look at the holes in between.'],
    ['Give sweets to as many children as you can. Each one wants a certain number.', 'b', 'One number for each child. Start with the one who wants the fewest.']] },
  { a: 'graph', b: 'back', tell: 'Is ONE way (or the shortest one) enough, or do they want EVERY way? One: mark and never come back. Every: take your marks away again.', ask: [
    ['The shortest way out of the maze.', 'a', 'Water finds it, and no room is visited twice.'],
    ['Show all ways out of a small maze.', 'b', 'A room can belong to many ways. So wipe out your crumb when you go back.'],
    ['Fill in a crossword with words from a list, and change your mind if you get stuck.', 'b', 'Try, go on, undo. That is backtracking.'],
    ['How many rooms can you reach from here?', 'a', 'Walk in, mark, count. Once for each room is enough.']] },
  { a: 'heap', b: 'hash', tell: 'Do I ask "who is the biggest or smallest?", or "where is exactly this one?" Biggest or smallest: the bag. Exactly this one: hooks.', ask: [
    ['The 10 highest scores out of a million.', 'a', 'Keep the best 10 in the bag. Hooks do not know who is higher.'],
    ['What is the score of the player Mia?', 'b', 'You know the name. Go straight to its hook.'],
    ['How often does each letter come in a text?', 'b', 'One counter for each letter.'],
    ['Numbers keep coming. After each one say the smallest that is still there, and take it out.', 'a', 'The smallest is always on top of the bag.']] },
];
