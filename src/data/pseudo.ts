// Pseudocode: the plan in normal words, one small step per line. Two spaces = inside the line above.
// Lines that start with ~ stand next to each other and may change places.
const lines = (s: string) => s.trim().split('\n');

export const pseudo: Record<string, string[]> = Object.fromEntries(Object.entries({
  'two-sum': `
make an empty notebook: number -> its place
for each number, with its place
  need = target - this number
  if need is in the notebook
    return the place of need, and this place
  write this number and its place in the notebook`,
  twins: `
make an empty sticker book
for each number
  if it is already in the book
    return true
  put it in the book
return false`,
  anagram: `
if the words are not equally long, return false
make 26 counters, all 0
~for each letter of the first word: its counter + 1
~for each letter of the second word: its counter - 1
if any counter is not 0, return false
return true`,
  groups: `
~make an empty map: family name -> how many words
~biggest = 0
for each word
  family name = the letters of the word, sorted
  add 1 to that family
  if this family is bigger than biggest, remember its size
return how many families there are, and biggest`,
  palindrome: `
left finger on the first letter, right finger on the last
while left is before right
  if left is not a letter or digit, move left
  else if right is not a letter or digit, move right
  else if the two letters are different, return false
  else move both fingers to the middle
return true`,
  'pair-sorted': `
left finger on the first number, right finger on the last
while left is before right
  sum = both numbers together
  if sum is the target, return both places
  if sum is too small, move left up
  else move right down`,
  'best-k': `
sum = the first k numbers together
best = sum
for each number after the first k
  add it to sum, take away the one that fell out on the left
  if sum is bigger than best, best = sum
return best`,
  'no-repeat': `
~make an empty set: the letters in the frame
~left = 0, best = 0
for each letter, going right
  while this letter is already in the frame
    take the letter at left out, move left by one
  put this letter in the frame
  if the frame is longer than best, remember its length
return best`,
  'pieces-k': `
make an empty map: a sum -> how often I had it
write down: sum 0, one time
sum = 0, count = 0
for each number
  add it to sum
  add to count: how often I had (sum - k)
  write down that I had this sum one more time
return count`,
  brackets: `
make an empty pile
for each character
  if it opens
    put the bracket that closes it on the pile
  else
    if the pile is empty, or the top is another one, return false
    take the top off
return true if the pile is empty`,
  warmer: `
~make a row of answers, all 0
~make an empty pile of waiting days
for each day
  while somebody waits and today is warmer than the day on top
    the answer for the day on top = today - that day
    take it off the pile
  put today on the pile
return the answers`,
  find: `
L = first place, R = last place
while L is not past R
  mid = the place in the middle
  if the number at mid is the target, return mid
  if it is too small, L = mid + 1
  else R = mid - 1
return -1`,
  slowest: `
L = 1, R = the biggest pile
while L is smaller than R
  mid = the speed in the middle
  hours = for each pile, the hours it takes at speed mid, all added
  if hours is not more than h, R = mid
  else L = mid + 1
return L`,
  'reverse-list': `
before = nobody, here = the first wagon
while here is somebody
  after = the wagon behind here
  let here point to before
  before = here
  here = after
return before`,
  circle: `
turtle and rabbit both stand at the start
while the rabbit can take two steps
  turtle takes one step, rabbit takes two
  if they stand on the same place, return true
return false`,
  depth: `
if there is no node, return 0
~a = ask the left child: how deep are you?
~b = ask the right child: how deep are you?
return the bigger one of a and b, plus 1 for me`,
  'is-bst': `
if there is no node, return true
if my number is not between low and high, return false
~check the left child: low stays, high is now my number
~check the right child: low is now my number, high stays
return true only if both said true`,
  levels: `
make an empty line, put the root in it if there is one
while the line is not empty
  n = how many wait right now: that is one floor
  do this n times
    take the first one out of the line, write its number on this floor
    let its children join the line
  add this floor to the answer
return the answer`,
  islands: `
count = 0
for each box of the map
  if it is land
    add 1 to count
    sink the whole island, starting here
return count
to sink a box:
  if it is off the map or not land, stop
  make it water
  sink the 4 boxes around it`,
  maze: `
every room: steps = not visited
put the start in the line, its steps = 0
while the line is not empty
  take the first room out of the line
  for each of the 4 rooms around it
    if it is off the map, a wall or already visited, skip it
    its steps = the steps of this room + 1
    put it in the line
return the steps of the last room`,
  kth: `
make an empty heap with the smallest on top
for each number
  put it in the heap
  if there are more than k in the heap, throw the top out
return the top`,
  'top-often': `
count how often each value comes, in a map
put each (count, value) in a heap with the biggest on top
do this k times
  write down the value on top
  take it off
return what I wrote down`,
  subsets: `
to go on with toy number i:
  if there are no toys left, save a copy of the bag and stop
  put toy i in the bag
  go on with toy i + 1
  take toy i out again
  go on with toy i + 1, without it
start with an empty bag and toy 0`,
  stairs: `
before = 1, now = 1
for each stair from 2 to n
  next = before + now
  before = now
  now = next
return now`,
  robber: `
two doors ago = 0, one door ago = 0
for each house
  best = the bigger one: skip it (one door ago), or take it (two doors ago + candy)
  two doors ago = one door ago
  one door ago = best
return one door ago`,
  coins: `
make a row best[0 to amount], all "not possible"
best[0] = 0
for each amount a from 1 up to the end
  for each coin that is not bigger than a
    best[a] = the smaller one: best[a], or best[a - coin] + 1
if best[amount] is still "not possible", return -1
return best[amount]`,
  stock: `
cheapest = very big, best = 0
for each price
  if it is cheaper than cheapest, cheapest = price
  if price - cheapest is more than best, remember it as best
return best`,
  'merge-times': `
sort the times by when they start
make an empty list for the answer
for each time
  if it starts before the last one in the list is over
    the last one now ends at the later end of the two
  else
    add it to the list
return the list`,
  rooms: `
~make a list of all starts, and sort it
~make a list of all ends, and sort it
busy = 0, best = 0
for each start, from early to late
  as long as the earliest end is not later than this start
    busy - 1, and go on to the next end
  busy + 1
  if busy is more than best, best = busy
return best`,
  'what-first': `
for each rule "a before b"
~  write b in the list of a
~  b waits for one more
put every job that waits for nobody in the line
make an empty list for the answer
while the line is not empty
  take the first job out and write it in the answer
  for each job that comes after it
    it waits for one less
    if it waits for nobody now, put it in the line
if the answer has fewer than n jobs, return an empty list
return the answer`,
  'build-days': `
for each rule "a before b"
~  write b in the list of a
~  b waits for one more
put every job that waits for nobody in the line
days = 0, done = 0
while the line is not empty
  days + 1
  today = how many are in the line right now
  do this today times
    take the first job out, done + 1
    for each job that comes after it
      it waits for one less
      if it waits for nobody now, put it in the line
if done is less than n, return -1
return days`,
  'friend-groups': `
to find the boss of x:
  while x is not its own boss
    x now listens to the boss of its boss
    go up to that one
  return x
every child is its own boss, groups = n
for each friendship
  find the boss of the one and the boss of the other
  if they are not the same
    one boss now listens to the other, groups - 1
return groups`,
  'extra-road': `
to find the boss of x:
  while x is not its own boss
    x now listens to the boss of its boss
    go up to that one
  return x
every town is its own boss
for each road
  find the boss of the one town and the boss of the other
  if they are the same, return this road
  one boss now listens to the other
return an empty list`,
  'word-starts': `
make a tree of letters with only the root
for each word
  stand at the root
  for each letter of the word
    if there is no way for this letter, build one
    go there and add 1 to its counter
for each start
  stand at the root again
  follow its letters down, one by one
  if the way ended early, write down 0
  else write down the counter of the place where I stand
return all I wrote down`,
  'short-names': `
make a tree of letters with only the root
for each nickname
  walk down from the root, and build ways that are missing
  put a flag where the nickname ends
for each word
  stand at the root
  for each letter of the word
    if there is no way for this letter, stop
    go there
    if there is a flag, cut the word off here and stop
  write the word in the answer
return the answer`,
  'hr-sum': `
read n
sum = 0
do this n times
  read a number
  add it to sum
print sum`,
  'hr-words': `
make an empty map in alphabetical order: word -> count
while there is one more word to read
  add 1 to the count of that word
for each word in the map
  print the word and its count`,
}).map(([k, v]) => [k, lines(v)]));

export const indent = (l: string) => l.replace(/^~/, '').search(/\S/);
export const plain = (l: string) => l.replace(/^~/, '').trim();

/** the few words you need, next to C++ */
export const words: [say: string, cpp: string, when: string][] = [
  ['best = 0', 'int best = 0;', 'Remember something.'],
  ['if the coin is gold', 'if (coin == "gold")', 'Only sometimes.'],
  ['else', 'else', 'If not, do this.'],
  ['for each toy', 'for (int toy : toys)', 'Look at all of them, one by one.'],
  ['while there is cake', 'while (cake > 0)', 'Go on until something changes.'],
  ['add 1 to count', 'count++;', 'Count.'],
  ['put it on the pile', 'pile.push(x);', 'Use a stack, a map, a set... Say what it does, not how it is spelled.'],
  ['return best', 'return best;', 'This is my answer. I am done.'],
];

export const warmups: { id: string; title: string; ask: string; plan: string[]; cpp: string }[] = [
  { id: 'ps-biggest', title: '1. Find the biggest number', ask: '[3, 9, 5]  →  9', plan: lines(`
best = the first number
for each number
  if it is bigger than best
    best = this number
return best`), cpp: 'int biggest(vector<int>& v) {\n  int best = v[0];\n  for (int x : v) {\n    if (x > best) {\n      best = x;\n    }\n  }\n  return best;\n}' },
  { id: 'ps-count', title: '2. Count the red apples', ask: 'red, green, red  →  2', plan: lines(`
count = 0
for each apple
  if it is red
    add 1 to count
return count`), cpp: 'int redOnes(vector<string>& apples) {\n  int count = 0;\n  for (string& a : apples) {\n    if (a == "red") {\n      count++;\n    }\n  }\n  return count;\n}' },
  { id: 'ps-find', title: '3. Where is the key?', ask: '[sock, key, car], key  →  1, and -1 if it is not there', plan: lines(`
for each place in the row
  if the key is there
    return this place
return -1`), cpp: 'int whereIs(vector<string>& row, string key) {\n  for (int i = 0; i < (int)row.size(); i++) {\n    if (row[i] == key) {\n      return i;\n    }\n  }\n  return -1;\n}' },
];
