// How to read the page of a coding test. The two pages below are our own drawings, not copies of a real site.

/** "Constraints" of every gym problem, the way test pages write them */
export const limits: Record<string, string[]> = {
  'two-sum': ['2 <= nums.length <= 2 * 10^5', '-10^9 <= nums[i] <= 10^9', 'Exactly one answer exists.'],
  twins: ['0 <= nums.length <= 2 * 10^5', '-10^9 <= nums[i] <= 10^9'],
  anagram: ['1 <= s.length, t.length <= 5 * 10^4', 's and t have only lowercase letters.'],
  groups: ['0 <= words.length <= 10^4', '1 <= words[i].length <= 100', 'Only lowercase letters.'],
  palindrome: ['1 <= s.length <= 2 * 10^5', 's has only normal keyboard characters.'],
  'pair-sorted': ['2 <= v.length <= 3 * 10^4', 'v is sorted from small to big.', 'Exactly one answer exists.'],
  'best-k': ['1 <= k <= v.length <= 10^6', '-1000 <= v[i] <= 1000'],
  'no-repeat': ['0 <= s.length <= 5 * 10^4'],
  'pieces-k': ['1 <= nums.length <= 2 * 10^5', '-1000 <= nums[i] <= 1000'],
  brackets: ['1 <= s.length <= 10^4', 's has only the characters ()[]{}.'],
  warmer: ['1 <= t.length <= 2 * 10^5', '0 <= t[i] <= 2 * 10^5'],
  find: ['0 <= v.length <= 10^4', 'v is sorted, and no number comes twice.'],
  slowest: ['1 <= piles.length <= h <= 10^9', 'piles.length <= 10^4', '1 <= piles[i] <= 10^9'],
  'reverse-list': ['0 <= number of nodes <= 5000'],
  circle: ['0 <= number of nodes <= 10^4'],
  depth: ['0 <= number of nodes <= 10^4'],
  'is-bst': ['1 <= number of nodes <= 10^4', '-2^31 <= val <= 2^31 - 1'],
  levels: ['0 <= number of nodes <= 2000'],
  islands: ['1 <= rows, columns <= 300', "Each box is '0' or '1'."],
  maze: ['1 <= rows, columns <= 100', "Each box is '.' or '#'."],
  kth: ['1 <= k <= v.length <= 10^5', '-10^4 <= v[i] <= 10^4'],
  'top-often': ['1 <= v.length <= 10^5', '1 <= k <= number of different values'],
  subsets: ['0 <= v.length <= 10', 'All numbers are different.'],
  stairs: ['1 <= n <= 45'],
  robber: ['0 <= v.length <= 100', '0 <= v[i] <= 400'],
  coins: ['1 <= coins.length <= 12', '1 <= coins[i] <= 10^9', '0 <= amount <= 10^4'],
  stock: ['1 <= prices.length <= 2 * 10^5', '0 <= prices[i] <= 2 * 10^5'],
  'merge-times': ['1 <= t.length <= 10^4', '0 <= start <= end <= 10^4'],
  rooms: ['0 <= t.length <= 10^5', '0 <= start < end <= 10^9'],
  'what-first': ['1 <= n <= 10^5', '0 <= rules.length <= 2 * 10^5', '0 <= a, b < n, and a != b', 'If there is an order, there is only one.'],
  'build-days': ['1 <= n <= 10^5', '0 <= rules.length <= 2 * 10^5', '0 <= a, b < n, and a != b'],
  'friend-groups': ['1 <= n <= 10^5', '0 <= friends.length <= 2 * 10^5', '0 <= a, b < n'],
  'extra-road': ['1 <= n <= 10^5', '0 <= roads.length <= 2 * 10^5', '0 <= a, b < n, and a != b'],
  'word-starts': ['0 <= words.length <= 5 * 10^4', '1 <= starts.length <= 5 * 10^4', '1 <= length of each string <= 20', 'Only lowercase letters.'],
  'short-names': ['0 <= nicks.length <= 5 * 10^4', '1 <= words.length <= 5 * 10^4', '1 <= length of each string <= 25', 'Only lowercase letters.'],
  'hr-sum': ['0 <= n <= 10^5', '0 <= each number <= 2 * 10^9'],
  'hr-words': ['0 <= number of words <= 10^5', 'Words are separated by one space.'],
};

export interface Part { name: string; show: string; code?: boolean; tell: string; todo: string }
export const pages: { id: string; name: string; intro: string; parts: Part[] }[] = [
  { id: 'leet', name: 'LeetCode kind', intro: 'You only write ONE function. The site calls it for you.', parts: [
    { name: 'Title and level', show: '217. Is there a twin?     Easy', tell: 'The name of the puzzle and how hard they think it is. "Easy" means easy for people who know the pattern already. Do not feel bad!', todo: 'Read it, then forget it.' },
    { name: 'Description', show: 'Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.', tell: 'The puzzle in grown-up words. "Integer array" is a row of whole numbers. "Distinct" means all are different. The most important word is RETURN: it says what must come out.', todo: 'Say it again in your own small words. What goes in? What comes out?' },
    { name: 'Examples', show: 'Example 1:\nInput: nums = [1,2,3,1]\nOutput: true\nExplanation: 1 appears twice.', code: true, tell: 'A finished puzzle. Input is what goes in, Output is the right answer. You do NOT read this input yourself. The site puts it into the box called nums.', todo: 'Cover the output with your hand. Solve it with your finger. Then look.' },
    { name: 'Constraints', show: 'Constraints:\n1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9', code: true, tell: 'Looks like scary math, but it is only two promises: how LONG the row can be, and how BIG the numbers can be. 10^5 is a 1 with 5 zeros: 100,000. This is a secret hint: with 100,000 numbers, a loop in a loop is too slow!', todo: 'Find the longest length. It tells you how fast you must be (see the table below).' },
    { name: 'Follow-up', show: 'Follow-up: Could you do it without extra memory?', tell: 'A bonus question. You do not need it to pass.', todo: 'Skip it. Come back when you are done.' },
    { name: 'The empty function', show: 'class Solution {\npublic:\n  bool containsTwin(vector<int>& nums) {\n    \n  }\n};', code: true, tell: 'Your code goes in the gap, nowhere else. class Solution is only the wrapping paper. bool in front: you must return true or false. nums is the row, already filled. There is no main, because the site has its own hidden main that calls your function.', todo: 'Do not change the name or the ( ). Do not use cin. Use return, not cout.' },
    { name: 'Testcase', show: 'Testcase:\nnums = [1,2,3,1]', code: true, tell: 'The inputs that Run will try. You may type your own here!', todo: 'Add mean ones: one number, twins at the end, numbers below zero.' },
    { name: 'Run', show: '[ Run ]', tell: 'Tries your code with the few tests you can see. Nobody counts it. Press it as often as you like.', todo: 'Green here does not mean you are done!' },
    { name: 'Submit', show: '[ Submit ]', tell: 'Tries MANY hidden tests: empty rows, huge rows, strange numbers. All must be right. It often stops at the first one that fails, and shows you which one.', todo: 'Press it when your own mean tests are green.' },
  ] },
  { id: 'hacker', name: 'HackerRank kind', intro: 'Sometimes one function, sometimes the whole program. Look first: is there a main, and is it full or empty?', parts: [
    { name: 'The clock', show: 'Time left: 58:12          Question 1 of 3', tell: 'The clock is for the whole test, not for one question. Often you can jump between questions.', todo: 'First read ALL questions for two minutes. Start with the easiest.' },
    { name: 'The story', show: 'Mia runs a toy shop. Every day she writes down how many toys she sold. She would like to know the total. Help her!', tell: 'Often a long story about shops, birds or parties. Most of it is wrapping paper. The puzzle is one line in there.', todo: 'Cross out the story. What is left? "Add the numbers."' },
    { name: 'Function Description', show: 'Function Description\nComplete the function totalToys.\ntotalToys has the following parameter:\n  int sold[n]: toys sold each day\nReturns\n  long: the total', code: true, tell: 'If you see this, you write only one function, like on LeetCode. Parameter = what you get. Returns = what must come out. "long" is a hint: the answer can be too big for an int!', todo: 'Find the word Returns. That is your goal.' },
    { name: 'Input Format', show: 'Input Format\nThe first line contains an integer n.\nThe second line contains n space-separated integers.', code: true, tell: 'It says how the raw text looks when it comes in. First how many, then the numbers. If the page already has a full main, that main reads it and you can skip this. If main is EMPTY, you must read it yourself with cin.', todo: 'One cin for each thing it says, in the same order: cin >> n; then a loop of n times cin >> x;' },
    { name: 'Constraints', show: 'Constraints\n1 <= n <= 10^5\n0 <= sold[i] <= 10^9', code: true, tell: 'How many and how big. Here 100,000 days with 1,000,000,000 toys each: the sum does not fit in an int (an int ends near 2 billion).', todo: 'Many things added together? Use long long.' },
    { name: 'Sample Input 0', show: 'Sample Input 0\n3\n1 2 3', code: true, tell: 'They count from 0, so this is the first example. The 3 is NOT part of the row. It only says: three numbers are coming!', todo: 'Point at each number and say which line of Input Format it is.' },
    { name: 'Sample Output 0', show: 'Sample Output 0\n6', code: true, tell: 'EXACTLY what must come out. Not "The total is 6". Only 6. A computer compares it, letter by letter.', todo: 'Take out all your extra cout lines before you submit.' },
    { name: 'The strange main', show: 'int main() {\n  ofstream fout(getenv("OUTPUT_PATH"));\n  string n_temp;\n  getline(cin, n_temp);\n  ...\n  fout << result << "\\n";\n}', code: true, tell: 'This looks horrible, and you do not have to understand it! It reads the input, calls your function, and writes your answer into a file for the judge. It is their machine, not yours.', todo: 'Do not touch it. Scroll UP to the empty function. Only write there.' },
    { name: 'Custom input', show: '[ ] Test against custom input', tell: 'Tick it and type your own input, in the same shape as Sample Input.', todo: 'Try the smallest one: n = 1. Then one with only zeros.' },
    { name: 'Run Code and Submit Code', show: '[ Run Code ]     [ Submit Code ]', tell: 'Run Code tries the samples. Submit Code tries the hidden tests too. Hidden ones only say right or wrong, you can not look inside. Often you get points for each test that is right, so half a solution is better than nothing!', todo: 'No good idea? Submit the slow way first. Then make it faster.' },
  ] },
];

/** the longest length -> what you can afford. A rule of thumb: about 100 million small steps in one second. */
export const speed: [upTo: string, words: string, cost: string, means: string][] = [
  ['n <= 20', 'tiny', 'O(2^n)', 'You may try everything. Backtracking.'],
  ['n <= 500', 'small', 'O(n^3)', 'Even three loops in each other.'],
  ['n <= 5,000', 'medium', 'O(n^2)', 'A loop in a loop is okay.'],
  ['n <= 10^5 or 10^6', 'big', 'O(n) or O(n log n)', 'One loop, a hash map, two pointers, a window, a heap, or sort first.'],
  ['n <= 10^9 or more', 'giant', 'O(log n) or O(1)', 'You can not even look at all of them. Binary search or math.'],
];

export const verdicts: { word: string; kid: string; look: string[] }[] = [
  { word: 'Accepted', kid: 'All tests are right. Hooray! ("Beats 40%" is only about speed. Ignore it, it jumps around.)', look: ['Say what it costs in Big O.', 'Do it again in three days, from an empty page.'] },
  { word: 'Compile Error', kid: 'The computer can not read your code. No test was tried.', look: ['Look at the FIRST error only. The others often go away with it.', 'It has a line number. The mistake is on that line or the line above.', 'A missing ; or } or a wrong name.'] },
  { word: 'Wrong Answer', kid: 'It ran to the end, but the answer is not right.', look: ['Take the input that failed and walk through your code with your finger.', 'Empty? Only one? Twins? Below zero? The very first or last one?', 'A number too big for int? Use long long.'] },
  { word: 'Time Limit Exceeded', kid: 'Too slow, or it never stops.', look: ['Does your while loop really move on each time?', 'Look at the constraints. Do you have a loop in a loop with 100,000 things?', 'What do you search again and again? Write it down in a hash map.'] },
  { word: 'Runtime Error', kid: 'It started, and then it fell down.', look: ['A box number that is too big: v[v.size()].', 'An empty note: node->next when node is nullptr.', 'top() or front() of something empty, or dividing by 0.', 'Recursion without a base case.'] },
  { word: 'Memory Limit Exceeded', kid: 'You used too many boxes.', look: ['Do you make a copy in every step? Pass it with &.', 'Does your queue put the same room in twice? Mark it when you put it in.'] },
];

export const quizzes: { q: string; a: [string, string, string]; right: 0 | 1 | 2; why: string }[] = [
  { q: 'The page shows: vector<int> twoSum(vector<int>& nums, int target). What must your code give back?', a: ['One number', 'A row of numbers', 'It must print something'], right: 1, why: 'Look at the word in FRONT of the name. vector<int> is a row of whole numbers.' },
  { q: 'Constraints: 1 <= n <= 10^5. Your plan is a loop in a loop. Good idea?', a: ['No, that is 10,000,000,000 steps', 'Yes, computers are fast', 'It does not matter'], right: 0, why: '100,000 times 100,000. That is Time Limit Exceeded. You need one loop, or sort.' },
  { q: 'Sample Input is:   4  and on the next line   7 7 1 2.   What is the 4?', a: ['The first number of the row', 'The answer', 'How many numbers are coming'], right: 2, why: 'The first number often only counts. Read it into n, then read n numbers.' },
  { q: 'Run is green. Submit says Wrong Answer. What happened?', a: ['The site is broken', 'A hidden test tried something you did not think of', 'You must press Submit again'], right: 1, why: 'Run only tries what you can see. Try empty, one, twins, below zero, very big.' },
  { q: 'You are on the LeetCode kind and see no main. Where does your input come from?', a: ['I read it with cin', 'It is already in the ( ) of the function', 'I type it into the code'], right: 1, why: 'The hidden main calls your function and fills the boxes in the ( ). So: no cin, and return instead of cout.' },
  { q: 'It says: Runtime Error. Which line looks dangerous?', a: ['int sum = 0;', 'return best;', 'cout << v[v.size()];'], right: 2, why: 'A row of 3 has the boxes 0, 1 and 2. Box number 3 is not there.' },
];
