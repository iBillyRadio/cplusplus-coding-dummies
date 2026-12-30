// The toolbox: what the C++ library gives you for free. All programs here are really run by "npm run test:tools".
export interface Tool {
  id: string; name: string; group: 1 | 2 | 3;
  seen: [famous: number, all: number];   // in how many of 100 solutions we counted it, see COUNTED
  kid: string; cost: string; when: string; trap: string;
  code: string; prints: string; patterns: string[];
}
export const COUNTED = { famous: 133, all: 3754, date: 'December 2026' };
export const groups = { 1: 'You need these in nearly every interview', 2: 'These save you ten lines and ten minutes', 3: 'Good to have when the right question comes' } as const;

export const tools: Tool[] = [
  { id: 'vector', name: 'vector', group: 1, seen: [76, 81], kid: 'A row of boxes that can grow. Every box has a number, and the first number is 0.', cost: 'v[i] is O(1). push_back at the end is O(1). Putting something in the front or the middle is O(n), because all the others must move over.', when: 'Nearly always. If you do not know what to take, take this.', trap: 'v[v.size()] is not there. And v.size() - 1 of an empty row is a giant number, so write (int)v.size() - 1.',
    code: 'vector<int> v = {3, 1};\nv.push_back(2);\ncout << v.size() << " " << v.back();', prints: '3 2', patterns: ['two', 'window', 'prefix', 'dp'] },
  { id: 'maxmin', name: 'max and min', group: 1, seen: [36, 38], kid: 'You show two numbers, and you get the bigger one back. Or the smaller one.', cost: 'O(1)', when: 'Whenever you keep "the best so far".', trap: 'Both must be the same kind of number. max(best, v.size()) does not work. Write max(best, (int)v.size()).',
    code: 'int best = 0;\nfor (int x : {4, 9, 2}) best = max(best, x);\ncout << best;', prints: '9', patterns: ['greedy', 'dp', 'window'] },
  { id: 'umap', name: 'unordered_map', group: 1, seen: [20, 19], kid: 'Coat hooks with names on them. You say the name and have the coat at once.', cost: 'Finding, putting in and taking out: O(1) on average. In the very worst case O(n).', when: 'You ask "where was it?" or "how often?" again and again.', trap: 'Only looking with m[x] already makes a new hook with 0 on it. If you only want to ask, use m.count(x).',
    code: 'unordered_map<char, int> often;\nfor (char c : string("banana")) often[c]++;\ncout << often[\'a\'] << often.count(\'z\');', prints: '30', patterns: ['hash', 'prefix'] },
  { id: 'uset', name: 'unordered_set', group: 1, seen: [9, 10], kid: 'A guest list. It only knows: is this one on it, yes or no?', cost: 'O(1) on average for insert, count and erase.', when: 'You ask "did I see this before?"', trap: 'There is no order in it, and no box number. The same thing goes in only once.',
    code: 'unordered_set<int> seen;\nfor (int x : {5, 7, 5}) seen.insert(x);\ncout << seen.size() << " " << seen.count(7);', prints: '2 1', patterns: ['hash', 'window', 'graph'] },
  { id: 'sort', name: 'sort', group: 1, seen: [11, 12], kid: 'It puts the whole row in order, from small to big.', cost: 'O(n log n)', when: 'Order would make the question easy: neighbors, pairs, times that overlap.', trap: 'You need both ends: v.begin() and v.end(). Your own rule must use < and never <=, or it can crash.',
    code: 'vector<int> v = {3, 1, 2};\nsort(v.begin(), v.end(), [](int a, int b) { return a > b; });\ncout << v[0] << v[1] << v[2];', prints: '321', patterns: ['two', 'intervals', 'greedy'] },
  { id: 'string', name: 'string and substr', group: 1, seen: [21, 27], kid: 'A row of letters. substr cuts a piece out.', cost: 's[i] is O(1). substr is O(length of the piece), because it makes a copy.', when: 'Words and texts.', trap: 's.substr(2, 3) means: start at 2 and take THREE letters. It does not mean from 2 to 3. In a loop, all those copies make you slow.',
    code: 'string s = "rainbow";\ncout << s.substr(4, 3) << " " << s.size();', prints: 'bow 7', patterns: ['window', 'two', 'trie'] },
  { id: 'pair', name: 'pair', group: 1, seen: [20, 16], kid: 'Two things in one bag. The first and the second.', cost: 'O(1)', when: 'Two things belong together: how often and what, row and column, start and end.', trap: 'Sorting looks at first before second. So put what you want to sort by in front.',
    code: 'pair<int, string> p = {7, "Mia"};\nauto [age, who] = p;\ncout << who << " " << age;', prints: 'Mia 7', patterns: ['heap', 'graph', 'intervals'] },
  { id: 'stack', name: 'stack', group: 1, seen: [5, 1], kid: 'A pile of plates. You only get the one on top.', cost: 'push, pop and top are O(1).', when: 'The last one you met is the first one you need: brackets, undo, "next bigger one".', trap: 'pop() gives you nothing back. First look with top(), then pop(). And never on an empty pile.',
    code: 'stack<int> s;\ns.push(1); s.push(2);\nint x = s.top(); s.pop();\ncout << x << s.top();', prints: '21', patterns: ['stack'] },
  { id: 'queue', name: 'queue', group: 1, seen: [8, 2], kid: 'People waiting in line. Who came first goes first.', cost: 'push, pop and front are O(1).', when: 'The shortest way in steps, floor by floor, who is ready next.', trap: 'It is front(), not top(). And mark a place as seen when you put it IN, or it comes in many times.',
    code: 'queue<int> q;\nq.push(1); q.push(2);\ncout << q.front(); q.pop();\ncout << q.front();', prints: '12', patterns: ['graph', 'topo'] },
  { id: 'pq', name: 'priority_queue', group: 1, seen: [8, 4], kid: 'A bag that always hands you the biggest one first.', cost: 'push and pop are O(log n). Looking at top is O(1).', when: '"The k biggest", "always the next smallest", "join many sorted rows".', trap: 'Without extra words the BIGGEST is on top. For the smallest you write priority_queue<int, vector<int>, greater<int>>.',
    code: 'priority_queue<int, vector<int>, greater<int>> small;\nfor (int x : {5, 1, 4}) small.push(x);\ncout << small.top();', prints: '1', patterns: ['heap'] },

  { id: 'bounds', name: 'lower_bound and upper_bound', group: 2, seen: [2, 4], kid: 'It opens a sorted book in the middle again and again, until it finds the place where x belongs.', cost: 'O(log n) on a sorted vector.', when: 'The row is sorted, and you look for the first one that is at least x (lower) or bigger than x (upper).', trap: 'It gives you a place, not a number. Take - v.begin() to get the box number. If the place is v.end(), nobody was big enough. For a set write s.lower_bound(x), or it is slow.',
    code: 'vector<int> v = {1, 3, 3, 7};\nauto a = lower_bound(v.begin(), v.end(), 3);\nauto b = upper_bound(v.begin(), v.end(), 3);\ncout << a - v.begin() << " " << b - a;', prints: '1 2', patterns: ['binary'] },
  { id: 'accumulate', name: 'accumulate', group: 2, seen: [4, 8], kid: 'It adds up the whole row for you.', cost: 'O(n)', when: 'You need the sum of everything one time.', trap: 'The number at the end decides the kind of the sum. For big sums write 0LL, or it runs over. In a loop it makes O(n²): then take prefix sums.',
    code: 'vector<int> v = {2, 3, 5};\ncout << accumulate(v.begin(), v.end(), 0LL);', prints: '10', patterns: ['prefix', 'window'] },
  { id: 'maxel', name: 'max_element and min_element', group: 2, seen: [1, 5], kid: 'It walks along the row and points at the biggest one.', cost: 'O(n)', when: 'You need the biggest of a whole row, or where it stands.', trap: 'It POINTS at it. Put a * in front to get the number. On an empty row there is nothing to point at.',
    code: 'vector<int> v = {4, 9, 2};\nauto it = max_element(v.begin(), v.end());\ncout << *it << " " << it - v.begin();', prints: '9 1', patterns: ['binary'] },
  { id: 'reverse', name: 'reverse', group: 2, seen: [6, 4], kid: 'It turns the row around. The last becomes the first.', cost: 'O(n)', when: 'You collected your answer from the back to the front.', trap: 'It changes the row itself and gives nothing back. So not: s = reverse(...).',
    code: 'string s = "abc";\nreverse(s.begin(), s.end());\ncout << s;', prints: 'cba', patterns: ['two'] },
  { id: 'swap', name: 'swap', group: 2, seen: [4, 6], kid: 'Two boxes trade what is inside.', cost: 'O(1), even for two whole vectors.', when: 'Turning around, sorting by hand, walking two rows at once.', trap: 'By hand you need a third box. a = b; b = a; loses one of them!',
    code: 'int a = 1, b = 2;\nswap(a, b);\ncout << a << b;', prints: '21', patterns: ['two', 'dp'] },
  { id: 'count', name: 'count and count_if', group: 2, seen: [1, 6], kid: 'It walks along the row and counts how many are like that.', cost: 'O(n)', when: 'You need to count one time.', trap: 'Counting inside a loop makes O(n²). If you count for many different things, make an unordered_map once.',
    code: 'vector<int> v = {1, 2, 2, 4};\ncout << count(v.begin(), v.end(), 2)\n     << count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });', prints: '23', patterns: ['hash'] },
  { id: 'textnum', name: 'to_string and stoi', group: 2, seen: [2, 3], kid: 'One makes a text out of a number, the other makes a number out of a text.', cost: 'O(number of digits)', when: 'You want to look at the digits, or you read numbers out of a text.', trap: 'stoi("cat") throws invalid_argument. That is the C++ way to say "value error". And "5" + "5" is "55".',
    code: 'string s = to_string(42) + "0";\ncout << stoi(s) + 1;', prints: '421', patterns: ['stdin'] },
  { id: 'letters', name: 'isalnum, isdigit, tolower', group: 2, seen: [2, 2], kid: 'Little questions about one letter: are you a number? And: be a small letter, please.', cost: 'O(1)', when: 'Texts with signs, numbers and big letters mixed up.', trap: 'tolower gives back a number. Put it in a char, or cout shows 97 and not a.',
    code: 'char c = tolower(\'A\');\ncout << c << (isdigit(\'7\') ? " yes" : " no");', prints: 'a yes', patterns: ['two', 'stack'] },
  { id: 'map', name: 'map and set', group: 2, seen: [3, 3], kid: 'Like the coat hooks and the guest list, but always in order.', cost: 'O(log n) for finding, putting in and taking out.', when: 'You need the names in order, the smallest one, or the next bigger one, while things come and go.', trap: 'If you do not need the order, the unordered ones are quicker.',
    code: 'map<string, int> age = {{"Tom", 8}, {"Ann", 9}};\nfor (auto& [who, n] : age) cout << who << n;', prints: 'Ann9Tom8', patterns: ['hash', 'stdin'] },
  { id: 'abs', name: 'abs', group: 2, seen: [4, 5], kid: 'It takes the minus away. How far is it from zero?', cost: 'O(1)', when: 'How far are two things from each other?', trap: 'v.size() - 5 can never go below zero, it jumps to a giant number. Make it an int first.',
    code: 'cout << abs(3 - 10);', prints: '7', patterns: ['two'] },

  { id: 'iota', name: 'iota', group: 3, seen: [5, 4], kid: 'It fills a row with 0, 1, 2, 3 and so on.', cost: 'O(n)', when: 'In union find everybody starts as their own boss. Or you want to sort box numbers and not the things.', trap: 'The number at the end is where it starts, not how many.',
    code: 'vector<int> boss(4);\niota(boss.begin(), boss.end(), 0);\ncout << boss[0] << boss[3];', prints: '03', patterns: ['union'] },
  { id: 'nth', name: 'nth_element', group: 3, seen: [3, 1], kid: 'It puts only ONE thing in its right place. Smaller ones go left of it, bigger ones go right, all mixed.', cost: 'O(n) on average', when: '"The k-th biggest", and nobody needs the rest in order.', trap: 'The rest is NOT sorted. And in an interview, say first how you would do it with a heap.',
    code: 'vector<int> v = {9, 1, 8, 2, 7};\nnth_element(v.begin(), v.begin() + 2, v.end());\ncout << v[2];', prints: '7', patterns: ['heap'] },
  { id: 'deque', name: 'deque', group: 3, seen: [2, 1], kid: 'A line where you can come and go at both ends.', cost: 'Both ends are O(1).', when: 'The biggest one inside a sliding window.', trap: 'If you only need one end, take a stack or a queue. That tells everybody what you mean.',
    code: 'deque<int> d = {2, 3};\nd.push_front(1);\nd.pop_back();\ncout << d.front() << d.back();', prints: '12', patterns: ['window'] },
  { id: 'unique', name: 'sort, unique, erase', group: 3, seen: [1, 1], kid: 'First put them in order. Then twins stand next to each other, and you throw one of them out.', cost: 'O(n log n) for the sorting', when: 'You want every thing only once, and in order.', trap: 'unique alone only pushes the good ones to the front. Without erase the rest is still there.',
    code: 'vector<int> v = {3, 1, 3};\nsort(v.begin(), v.end());\nv.erase(unique(v.begin(), v.end()), v.end());\ncout << v.size();', prints: '2', patterns: ['two'] },
  { id: 'gcd', name: 'gcd', group: 3, seen: [0, 1], kid: 'The biggest number that goes into both without a rest.', cost: 'O(log n)', when: 'Fractions, equal groups, things that repeat.', trap: 'It lives in <numeric>. The lcm is there, too.',
    code: 'cout << gcd(12, 18) << " " << lcm(4, 6);', prints: '6 12', patterns: [] },
];

/** which one do you reach for? */
export const reach: { q: string; right: string; not: [string, string]; why: string }[] = [
  { q: 'For every number you ask: did I see it before?', right: 'uset', not: ['vector', 'stack'], why: 'The guest list answers in O(1). In a vector you would walk along the whole row every time.' },
  { q: 'How often does every word come in this text?', right: 'umap', not: ['uset', 'pair'], why: 'A name and a number that belongs to it. The guest list only knows yes or no.' },
  { q: 'How often does every word come? Print it from A to Z.', right: 'map', not: ['umap', 'queue'], why: 'Here the order matters, and map keeps its names in order all the time.' },
  { q: 'The row is sorted. Where is the first number that is at least 50?', right: 'bounds', not: ['maxel', 'umap'], why: 'Sorted means: throw half away each time. O(log n), and it is one line.' },
  { q: 'Always take the smallest task next, while new tasks keep coming.', right: 'pq', not: ['sort', 'stack'], why: 'Sorting again after every new task is too much work. The heap needs only O(log n) each time.' },
  { q: 'Do the brackets in this text match?', right: 'stack', not: ['queue', 'uset'], why: 'The last one that opened must close first. That is a pile of plates.' },
  { q: 'What is the shortest way out of the maze, counted in steps?', right: 'queue', not: ['stack', 'sort'], why: 'First everything one step away, then two steps. First come, first served.' },
  { q: 'You need the sum of the whole row, one single time.', right: 'accumulate', not: ['count', 'umap'], why: 'One line, O(n). count would only say how many there are.' },
  { q: 'You have the start and the end of many meetings. Which ones overlap?', right: 'sort', not: ['uset', 'reverse'], why: 'After sorting by start, only neighbors can overlap.' },
  { q: 'You need the k-th biggest number, and nobody cares about the order of the rest.', right: 'nth', not: ['accumulate', 'map'], why: 'O(n) on average. A heap with k things is the other good answer.' },
  { q: 'Keep the best result you have seen up to now.', right: 'maxmin', not: ['pq', 'sort'], why: 'One box is enough: best = max(best, now). No need for a whole heap.' },
  { q: 'Where in this mixed-up row does the biggest number stand?', right: 'maxel', not: ['bounds', 'maxmin'], why: 'It points at the place. lower_bound only works on a sorted row.' },
  { q: 'Is "Race car!" the same from behind? Signs and big letters do not count.', right: 'letters', not: ['textnum', 'abs'], why: 'isalnum skips the signs, tolower makes the letters the same size. Then two fingers walk to the middle.' },
  { q: 'Put a number and a name together, and later sort by the number.', right: 'pair', not: ['string', 'stack'], why: 'pair<int, string> with the number in front. sort looks at first before second.' },
  { q: 'The numbers come one by one. After each one you need the next bigger one that is already there.', right: 'map', not: ['uset', 'vector'], why: 'A set stays in order, and s.upper_bound(x) is O(log n). The unordered one has no idea who is next.' },
  { q: 'In the beginning, everybody is their own boss: 0, 1, 2, 3 and so on.', right: 'iota', not: ['count', 'swap'], why: 'It fills the row by counting up. That is how union find starts.' },
  { q: 'A frame slides over the row. You take in on the right and throw out on the left, and you look at both ends.', right: 'deque', not: ['stack', 'pq'], why: 'Both ends in O(1). A stack has only one end.' },
  { q: 'You want to look at every digit of the number 90210.', right: 'textnum', not: ['gcd', 'reverse'], why: 'to_string makes a text of it, and then every digit has its own box.' },
  { q: 'Every number only once, and in order.', right: 'unique', not: ['reverse', 'accumulate'], why: 'sort, unique, erase. After sorting, twins are neighbors.' },
  { q: 'You only need a row of numbers that grows at the end.', right: 'vector', not: ['deque', 'map'], why: 'Take the simple one until you have a reason for another one.' },
];
