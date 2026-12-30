// Hash map, two pointers, sliding window, prefix sums, stack.
import type { Mistake } from './types';
import { inClass, oops } from './make';

const twoSum = inClass('vector<int> twoSum(vector<int>& nums, int target)');
const twins = inClass('bool hasTwin(vector<int>& nums)');
const anagram = inClass('bool sameLetters(string s, string t)');
const groups = inClass('vector<int> families(vector<string>& words)');
const palin = inClass('bool isPalindrome(string s)');
const pair = inClass('vector<int> pairSorted(vector<int>& v, int target)');
const bestK = inClass('int bestDays(vector<int>& v, int k)');
const noRep = inClass('int longestPiece(string s)');
const pieces = inClass('int countPieces(vector<int>& nums, int k)');
const brackets = inClass('bool matches(string s)');
const warmer = inClass('vector<int> waitDays(vector<int>& t)');

export const gymA: Record<string, Mistake[]> = {
  'two-sum': [
    oops('You find the number itself as its partner', twoSum(`unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); i++) {
  seen[nums[i]] = i;
  int need = target - nums[i];
  if (seen.count(need)) return {seen[need], i};
}
return {};`),
      'You hang the number on its hook first, and then you look for the partner. With [3, 3] and target 6 you hang up the first 3, look for a 3, and find the very same 3 again. So you use one toy two times.',
      'At the moment you look for the partner, who may already hang on the hooks?', ['Only the numbers that came before this one', 'All numbers, this one too', 'Only the numbers that come after this one'],
      'If only the earlier ones hang there, a number can never meet itself. So think about the order: which of the two jobs comes first, looking or hanging up?', 'lesson-8'),
    oops('Right, but too slow: everyone asks everyone', twoSum(`for (int i = 0; i < (int)nums.size(); i++) {
  for (int j = i + 1; j < (int)nums.size(); j++) {
    if (nums[i] + nums[j] == target) return {i, j};
  }
}
return {};`),
      'Your answers are right! But each number walks past all the others. With 4 numbers that is quick. With 200,000 numbers it is about 20 billion looks, and Robo is busy for a long time.',
      'What do you search for again and again in the inner loop?', ['One exact number: the partner that is missing', 'The biggest number of the row', 'The place where the row ends'],
      'You know exactly which number you need. If you had written down every number with its place, you could grab it at once, without the inner loop.', 'lesson-8'),
    oops('The two places are the wrong way around', twoSum(`unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); i++) {
  int need = target - nums[i];
  if (seen.count(need)) return {i, seen[need]};
  seen[nums[i]] = i;
}
return {};`),
      'You found the right pair, well done. But the question wants the smaller place first. For [2, 7, 11, 15] you say 1, 0 and it should be 0, 1.',
      'You walk from left to right. Which of the two did you see first?', ['The one that already hangs on the hook', 'The one you stand on right now', 'You can not know that'],
      'Everything on the hooks came earlier, so its place is always the smaller number.', 'lesson-8'),
    oops('You give back the numbers, not their places', twoSum(`unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); i++) {
  int need = target - nums[i];
  if (seen.count(need)) return {need, nums[i]};
  seen[nums[i]] = i;
}
return {};`),
      'You say "2 and 7". But the question asks WHERE they stand: on place 0 and place 1. The search itself works.',
      'You wrote something down for each number on its hook. What is it?', ['The place where the number stands', 'How often the number came', 'The number that is still missing'],
      'The hook has the number on its label, and the place hangs on it. The place is what the question wants.', 'lesson-arrays'),
    oops('Label and coat are swapped on your hooks', twoSum(`unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); i++) {
  int need = target - nums[i];
  if (seen.count(need)) return {seen[need], i};
  seen[i] = nums[i];
}
return {};`),
      'You use the PLACE as the label and hang the number on it. Later you ask "is there a hook with the label 7?" but your labels are 0, 1, 2. So the partner is there and you never find it.',
      'A map can only be searched quickly by its label. What do you search for?', ['A number, the missing one', 'A place in the row', 'The target'],
      'What you search for must stand on the label. What you want to know about it hangs on the hook.', 'lesson-8'),
    oops('You only look at neighbors', twoSum(`for (int i = 0; i + 1 < (int)nums.size(); i++) {
  if (nums[i] + nums[i + 1] == target) return {i, i + 1};
}
return {};`),
      'You only add up numbers that stand side by side. In [-4, 8, 1, 4] the pair for 0 is -4 and 4. They stand at the two ends, so you never put them together.',
      'Does the question say that the two numbers stand next to each other?', ['No, they can be anywhere', 'Yes, always', 'Only if the row is short'],
      'So each number needs a way to ask about ALL the numbers before it, not only the one next door.', 'lesson-8'),
  ],
  twins: [
    oops('You say no after the very first number', twins(`unordered_set<int> seen;
for (int x : nums) {
  if (seen.count(x)) return true;
  else return false;
}
return false;`),
      'Return ends everything at once. You look at the first number, it is new, and you already shout "no twins!". In [1, 2, 3, 1] you never see the second 1.',
      'When can you be SURE that there is no twin?', ['After you have seen all the numbers', 'After the first number', 'After you have seen half of them'],
      'A yes is possible in the middle. A no is only sure at the very end. So where does the no belong?', 'lesson-6', 'elsereturnfalse|else\\{returnfalse'),
    oops('Every number is its own twin', twins(`for (int i = 0; i < (int)nums.size(); i++) {
  for (int j = 0; j < (int)nums.size(); j++) {
    if (nums[i] == nums[j]) return true;
  }
}
return false;`),
      'Your two fingers both start at place 0. So the first thing you compare is the first number with itself. Of course they are the same, and you say "twin!" even for [1, 2, 3].',
      'Where should the second finger start?', ['One place after the first finger', 'At the same place as the first finger', 'Always at the beginning'],
      'Then a number never meets itself, and each pair is looked at only once. After that, think about a sticker book, because two loops are slow.', 'lesson-4', 'for\\(.*for\\('),
    oops('You put it in the book and then find it there', twins(`unordered_set<int> seen;
for (int x : nums) {
  seen.insert(x);
  if (seen.count(x)) return true;
}
return false;`),
      'You put the sticker in the book first, and then you ask if it is in the book. It always is, you just put it there! So even [1, 2, 3] has a twin.',
      'What do you really want to ask about a number?', ['Was it here BEFORE now?', 'Is it here now?', 'Will it come later?'],
      'To ask about before, you must ask while the book does not know this number yet. Look at the order of your two lines.', 'lesson-sets', 'insert\\(x\\);if\\('),
    oops('Your sticker book stays empty', twins(`unordered_set<int> seen;
for (int x : nums) {
  if (seen.count(x)) return true;
}
return false;`),
      'You always look into the book, but you never put anything in. An empty book says "never seen" to everybody. So you never find a twin.',
      'What has to happen with a number that is NOT in the book yet?', ['It has to be written into the book', 'It has to be taken out of the row', 'Nothing at all'],
      'You can only remember what you wrote down. Each round needs a look and then a note.', 'lesson-sets'),
    oops('You only look at the neighbor', twins(`for (int i = 0; i + 1 < (int)nums.size(); i++) {
  if (nums[i] == nums[i + 1]) return true;
}
return false;`),
      'You compare each number with the one next door. In [1, 2, 3, 1] the two 1s stand far apart, so you miss them.',
      'When do twins always stand side by side?', ['Only when the row is sorted', 'Always', 'When the row is short'],
      'So there are two good ways: sort the row first, or remember everything you saw in a book.', 'lesson-sets'),
    oops('Right, but too slow: everyone asks everyone', twins(`for (int i = 0; i < (int)nums.size(); i++) {
  for (int j = i + 1; j < (int)nums.size(); j++) {
    if (nums[i] == nums[j]) return true;
  }
}
return false;`),
      'Your idea is right and the small tests are green. But every number is compared with all the others. For 200,000 numbers that is 20 billion looks.',
      'What does the inner loop try to find out?', ['Did I see this number before?', 'Which number is the biggest?', 'How long is the row?'],
      'A set answers exactly this question with one grab. Then you do not need the inner loop.', 'lesson-big-o'),
  ],
  anagram: [
    oops('You look WHICH letters, not HOW MANY', anagram(`if (s.size() != t.size()) return false;
set<char> a(s.begin(), s.end());
set<char> b(t.begin(), t.end());
return a == b;`),
      'A set keeps every letter only one time. "aab" and "abb" both become a and b, so they look the same to you. But one has two a and the other has two b.',
      'What must you know about each letter?', ['How many times it comes', 'Only if it is there', 'On which place it stands'],
      'Letter blocks are only used up correctly if the numbers fit. So you need something that counts.', 'lesson-8'),
    oops('You forgot that the words can be of different length', anagram(`vector<int> count(26, 0);
for (int i = 0; i < (int)s.size(); i++) {
  count[s[i] - 'a']++;
  count[t[i] - 'a']--;
}
for (int n : count) if (n != 0) return false;
return true;`),
      'You walk as far as the first word is long. With "a" and "ab" you look at one letter of each, all is fine, and you say yes. The extra b was never looked at.',
      'Can two words with a different number of letters be made of the same blocks?', ['No, never', 'Yes, if the first letters fit', 'Yes, if the second one is longer'],
      'This is one quick question that you can ask before you count anything.', 'lesson-7'),
    oops('You add both words', anagram(`if (s.size() != t.size()) return false;
vector<int> count(26, 0);
for (char c : s) count[c - 'a']++;
for (char c : t) count[c - 'a']++;
for (int n : count) if (n != 0) return false;
return true;`),
      'You put the blocks of the first word in the box, and then the blocks of the second word too. At the end the box is full, and you ask if it is empty. Even "tea" and "tea" gets a no.',
      'The first word puts blocks in the box. What should the second word do?', ['Take blocks out', 'Put more blocks in', 'Count its own length'],
      'If the second word takes out exactly what the first one put in, every counter is back at 0.', 'lesson-hash'),
    oops('You compare the order, too', anagram(`return s == t;`),
      'This asks if the words are exactly the same, letter by letter. "listen" and "silent" have the same blocks, only in another order. You say no, but it should be yes.',
      'What may be different between the two words?', ['The order of the letters', 'The number of the letters', 'Nothing at all'],
      'So you need to look at the words in a way where the order does not matter. Counting does that. Sorting both does it, too.', 'lesson-7'),
    oops('You say yes at the first counter that fits', anagram(`if (s.size() != t.size()) return false;
vector<int> count(26, 0);
for (char c : s) count[c - 'a']++;
for (char c : t) count[c - 'a']--;
for (int n : count) {
  if (n == 0) return true;
}
return false;`),
      'You find one counter that is 0 and stop at once with a yes. But "ab" and "cd" have many letters that never come, like x. Their counters are 0, too. That proves nothing.',
      'How many counters must be 0 for a yes?', ['All 26 of them', 'One is enough', 'More than half'],
      'One wrong counter is enough for a no. But a yes is only sure when you have seen them all.', 'lesson-6'),
  ],
  groups: [
    oops('The words in a family have different names', groups(`unordered_map<string, int> bag;
int biggest = 0;
for (string w : words) {
  biggest = max(biggest, ++bag[w]);
}
return {(int)bag.size(), biggest};`),
      'You use the word itself as the name of the bag. So "eat" gets one bag and "tea" gets another one. You end up with a bag for every word.',
      'What do "eat", "tea" and "ate" have in common that you can write on the bag?', ['Their letters in alphabetical order', 'Their first letter', 'Their length'],
      'eat, tea and ate all become aet. That is one name for the whole family.', 'lesson-sorting'),
    oops('You look before the word is in the bag', groups(`unordered_map<string, int> bag;
int biggest = 0;
for (string w : words) {
  sort(w.begin(), w.end());
  biggest = max(biggest, bag[w]);
  bag[w]++;
}
return {(int)bag.size(), biggest};`),
      'First you ask how full the bag is, and only then you put the word in. So you never see the last one. With one single word you say the fullest bag holds 0.',
      'When does the bag have its new, right number?', ['After the word went in', 'Before the word goes in', 'Only when all words are done'],
      'Put in first, then look. Or do both in one go: there is a ++ that adds first and then tells you.', 'lesson-8'),
    oops('You remember the last bag, not the fullest', groups(`unordered_map<string, int> bag;
int biggest = 0;
for (string w : words) {
  sort(w.begin(), w.end());
  biggest = ++bag[w];
}
return {(int)bag.size(), biggest};`),
      'Each word writes a new number into biggest, even a smaller one. The last word is "bat", its bag holds 1, and the 3 from before is gone.',
      'When may the new number push out the old one?', ['Only when it is bigger', 'Always', 'Only when it is smaller'],
      'That is "remember the biggest so far". You keep the old one until something better comes.', 'lesson-arrays'),
    oops('Your biggest starts too high', groups(`unordered_map<string, int> bag;
int biggest = 1;
for (string w : words) {
  sort(w.begin(), w.end());
  biggest = max(biggest, ++bag[w]);
}
return {(int)bag.size(), biggest};`),
      'You start with 1, because every bag has at least one word. That is clever, but when the list is empty there is no bag at all. Then you still say 1.',
      'How many words are in the fullest bag before the first word came?', ['None at all', 'One', 'You can not say'],
      'The start value is the answer for the empty list. Always check it with "nothing is there".', 'lesson-arrays'),
    oops('You count the words, not the bags', groups(`unordered_map<string, int> bag;
int biggest = 0;
for (string w : words) {
  sort(w.begin(), w.end());
  biggest = max(biggest, ++bag[w]);
}
return {(int)words.size(), biggest};`),
      'Your bags are right, and the biggest is right. But as the first number you say how many words there are: 6. There are only 3 bags.',
      'Who knows how many different families there are?', ['The map, it has one entry for each family', 'The list of words', 'The box with the biggest number'],
      'A map makes one entry for each new name. So the number of entries is the number of families.', 'lesson-8'),
  ],
  palindrome: [
    oops('You do not skip spaces and dots', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  if (tolower(s[L]) != tolower(s[R])) return false;
  L++;
  R--;
}
return true;`),
      'You compare everything, also spaces and dots. In "Never odd or even" one finger stands on r and the other one on a space. You say "not the same!" but a space should not count.',
      'One finger stands on a space. What should happen?', ['Only this finger takes a step', 'Both fingers take a step', 'The answer is no'],
      'The other finger still waits for its partner letter, so it has to stay where it is.', 'lesson-7'),
    oops('Big and small letters are different for you', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  if (!isalnum(s[L])) L++;
  else if (!isalnum(s[R])) R--;
  else if (s[L] != s[R]) return false;
  else { L++; R--; }
}
return true;`),
      'For Robo N and n are two different signs. "Never odd or even" begins with a big N and ends with a small n, so you say no right at the start.',
      'How can you compare two letters fairly?', ['Make both small first', 'Skip all the big ones', 'Compare only their places'],
      'If both are small, only the letter itself counts. There is a little helper for that in C++.', 'lesson-7'),
    oops('You skip the digits, too', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  if (!isalpha(s[L])) L++;
  else if (!isalpha(s[R])) R--;
  else if (tolower(s[L]) != tolower(s[R])) return false;
  else { L++; R--; }
}
return true;`),
      'You ask "is it a letter?" and skip everything else. In "0P" the 0 is thrown away, only P is left, and you say yes. But digits count in this question.',
      'Which signs may be skipped?', ['Those that are neither letter nor digit', 'All that are no letters', 'Only the spaces'],
      'C++ has one question for letters only, and another one for letters AND digits (alpha and numeric together).', 'lesson-7'),
    oops('You say yes after the first pair', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  if (!isalnum(s[L])) L++;
  else if (!isalnum(s[R])) R--;
  else if (tolower(s[L]) == tolower(s[R])) return true;
  else return false;
}
return true;`),
      'The first and the last letter fit, and you stop with a yes. In "abca" the a and the a fit, but b and c in the middle do not. You never looked there.',
      'What does one fitting pair tell you?', ['So far so good, look at the next pair', 'The whole word is the same backward', 'The word is too short'],
      'One bad pair is enough for a no. A yes needs all the pairs, so it is only sure when the fingers meet.', 'lesson-6'),
    oops('Only one of your fingers moves on', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  if (!isalnum(s[L])) L++;
  else if (!isalnum(s[R])) R--;
  else if (tolower(s[L]) != tolower(s[R])) return false;
  else L++;
}
return true;`),
      'When two letters fit, only the left finger takes a step. The right one stays on the last letter. So in "Never odd or even" you compare the n at the end with the N, then with the e, and that can not fit.',
      'Two letters are the same. Who is done with its letter?', ['Both fingers', 'Only the left finger', 'Nobody'],
      'Both letters are used up, so both fingers go on to the next pair.', 'lesson-arrays', 'elseL\\+\\+;\\}|else\\{L\\+\\+;\\}\\}'),
    oops('Your finger runs out of the word', palin(`int L = 0, R = (int)s.size() - 1;
while (L < R) {
  while (!isalnum(s[L])) L++;
  while (!isalnum(s[R])) R--;
  if (tolower(s[L]) != tolower(s[R])) return false;
  L++;
  R--;
}
return true;`),
      'Your little loops skip and skip until they find a letter. In ".," there is no letter at all. So the finger walks out of the word, and it breaks.',
      'What must the little skipping loops also ask?', ['Is my finger still before the other one?', 'Is the letter a big one?', 'How long is the word?'],
      'Every loop that moves a finger needs its own fence. The big loop only checks at the start of each round.', 'lesson-4'),
  ],
  'pair-sorted': [
    oops('Your fingers walk the wrong way', pair(`int L = 0, R = (int)v.size() - 1;
while (L < R) {
  int sum = v[L] + v[R];
  if (sum == target) return {L, R};
  if (sum < target) R--;
  else L++;
}
return {};`),
      'With [1, 3, 4, 8] and 11 you have 1 + 8 = 9. That is too little. Then you move the right finger down to 4, and the sum gets even smaller: 5.',
      'The sum is too small. Which finger can make it bigger?', ['The left one, by going up', 'The right one, by going down', 'Neither of them'],
      'The row is sorted. Going up from the left means bigger numbers, going down from the right means smaller ones.', 'lesson-arrays', '<target\\)\\{?R--|>target\\)\\{?L\\+\\+'),
    oops('You count the places from 1', pair(`int L = 0, R = (int)v.size() - 1;
while (L < R) {
  int sum = v[L] + v[R];
  if (sum == target) return {L + 1, R + 1};
  if (sum < target) L++;
  else R--;
}
return {};`),
      'You found the right pair. But you add 1 to both places. In this question the first place has the number 0, just like in C++.',
      'Which number does the first box of a row have here?', ['0', '1', 'That depends on the row'],
      'The famous website counts from 1 in this puzzle. Our question says "from 0". Read this line in every interview!', 'lesson-arrays'),
    oops('You give back the numbers, not their places', pair(`int L = 0, R = (int)v.size() - 1;
while (L < R) {
  int sum = v[L] + v[R];
  if (sum == target) return {v[L], v[R]};
  if (sum < target) L++;
  else R--;
}
return {};`),
      'You say "3 and 8". The question wants to know where they stand: on place 1 and place 3. Your walk with the two fingers is right.',
      'What do your boxes L and R hold?', ['Two places in the row', 'Two numbers from the row', 'The sum'],
      'L and R are the fingers, so they already are the places. To get a number you look into the row at that place.', 'lesson-arrays'),
    oops('Right, but too slow: you do not use "sorted"', pair(`for (int i = 0; i < (int)v.size(); i++) {
  for (int j = i + 1; j < (int)v.size(); j++) {
    if (v[i] + v[j] == target) return {i, j};
  }
}
return {};`),
      'Your answers are right. But you try every pair. With 200,000 numbers that is 20 billion pairs. The question gave you a present, and it is still in the box: the row is sorted.',
      'Smallest plus biggest number is too little. What do you know about the smallest one?', ['It fits with nobody, so forget it', 'It may still fit with another one', 'It is the answer'],
      'Even with the biggest partner it is not enough. So you throw it away after only one look. That is why two fingers are so fast.', 'lesson-big-o'),
    oops('Both fingers jump at the same time', pair(`int L = 0, R = (int)v.size() - 1;
while (L < R) {
  if (v[L] + v[R] == target) return {L, R};
  L++;
  R--;
}
return {};`),
      'If the sum does not fit, you move both fingers. In [1, 3, 4, 8] with 11 you try 1 + 8 and then 3 + 4. But the right pair is 3 + 8. You jumped over it.',
      'How many fingers should move after one try?', ['One, and the sum tells you which', 'Both', 'None'],
      'If the sum is too small, only one finger can help. The other one is still needed where it is.', 'lesson-arrays', 'L\\+\\+;R--;|R--;L\\+\\+;'),
    oops('You only look at neighbors', pair(`for (int i = 0; i + 1 < (int)v.size(); i++) {
  if (v[i] + v[i + 1] == target) return {i, i + 1};
}
return {};`),
      'You only add numbers that stand side by side. In [1, 3, 4, 8] the pair for 11 is 3 and 8, and there is a 4 between them.',
      'In a sorted row, where is a good place to start the two fingers?', ['One at each end', 'Both at the left end', 'Both in the middle'],
      'From the ends you can go both ways: make the sum bigger or make it smaller.', 'lesson-arrays'),
  ],
  'best-k': [
    oops('Your best starts at 0', bestK(`int sum = 0, best = 0;
for (int i = 0; i < (int)v.size(); i++) {
  sum += v[i];
  if (i >= k) sum -= v[i - k];
  if (i >= k - 1) best = max(best, sum);
}
return best;`),
      'Think of bad days: [-5, -2, -3]. The best single day is -2. But your best starts with 0, and no day can beat 0. So you say 0, and such a day never existed.',
      'What is a fair start value for the best?', ['The sum of the first real frame', '0', '1'],
      'Start with something that really is in the row. Then the answer is always real, too.', 'lesson-arrays'),
    oops('Nothing falls out of your frame', bestK(`int sum = 0;
for (int i = 0; i < k; i++) sum += v[i];
int best = sum;
for (int i = k; i < (int)v.size(); i++) {
  sum += v[i];
  best = max(best, sum);
}
return best;`),
      'You add the new day, but the old day stays in. So your frame gets longer and longer. For [1, 5, 2, 9, 1] you say 18, and that is the sum of all five days, not of two.',
      'The frame moves one step to the right. What happens on the left?', ['One day falls out, take it away', 'Nothing', 'Another day comes in'],
      'The frame must always hold exactly k days. One in means one out.', 'lesson-4'),
    oops('You stop one day too early', bestK(`int sum = 0;
for (int i = 0; i < k; i++) sum += v[i];
int best = sum;
for (int i = k; i < (int)v.size() - 1; i++) {
  sum += v[i] - v[i - k];
  best = max(best, sum);
}
return best;`),
      'Your loop ends before the last day comes in. In [1, 2, 8] with k = 2 the best frame is 2 + 8, at the very end. You never look at it.',
      'A row has 3 boxes. Which number does the last box have?', ['2', '3', '1'],
      'With "smaller than the size" you already stop at the last box. If you take one more away, the last box is lost.', 'lesson-arrays'),
    oops('Right, but too slow: you add everything again', bestK(`int best = INT_MIN;
for (int start = 0; start + k <= (int)v.size(); start++) {
  int sum = 0;
  for (int i = start; i < start + k; i++) sum += v[i];
  best = max(best, sum);
}
return best;`),
      'Your answers are right. But for each new start you add up all k days again. With k = 500,000 that is half a million additions, again and again, and most of them are the same as before.',
      'You move the frame by one day. How many days are different?', ['Two: one comes in, one goes out', 'All of them', 'Half of them'],
      'All the days in the middle stay the same. So keep the old sum and change only the two ends.', 'lesson-big-o'),
    oops('You say the last sum, not the best one', bestK(`int sum = 0;
for (int i = 0; i < k; i++) sum += v[i];
int best = sum;
for (int i = k; i < (int)v.size(); i++) {
  sum += v[i] - v[i - k];
  best = max(best, sum);
}
return sum;`),
      'You do all the work and even remember the best. But at the end you give back the box with the last frame. In [1, 5, 2, 9, 1] that is 9 + 1 = 10, and the best was 11.',
      'Which box did you fill just to answer the question?', ['The one for the best so far', 'The one for the frame right now', 'The one for the day'],
      'Two boxes, two jobs: one knows the frame of this moment, the other one remembers the record.', 'lesson-6'),
    oops('You forget the very first frame', bestK(`int sum = 0;
for (int i = 0; i < k; i++) sum += v[i];
int best = INT_MIN;
for (int i = k; i < (int)v.size(); i++) {
  sum += v[i] - v[i - k];
  best = max(best, sum);
}
return best;`),
      'You add up the first frame, but you never compare it. Only the frames after sliding count for you. With [4] and k = 1 there is no sliding at all, and a strange huge minus number comes out.',
      'The first frame is ready, before anything slides. What is it?', ['The best one so far', 'Not important', 'Always too small'],
      'If you have seen only one, it is the best so far. So it should already be in the box when the sliding begins.', 'lesson-arrays'),
  ],
  'no-repeat': [
    oops('You throw everything away and start new', noRep(`unordered_set<char> in;
int best = 0;
for (char c : s) {
  if (in.count(c)) in.clear();
  in.insert(c);
  best = max(best, (int)in.size());
}
return best;`),
      'When a twin comes, you empty the whole frame. In "dvdf" the second d comes and you throw away the v, too. But "vdf" was a good piece with 3 letters. You only find 2.',
      'A letter comes for the second time. Which letters really have to go?', ['Those on the left, up to its twin', 'All of them', 'Only the newest one'],
      'Everything after the old twin is still fine. Take away from the left, one by one, until the twin is out.', 'lesson-4'),
    oops('You shrink only one time', noRep(`unordered_set<char> in;
int L = 0, best = 0;
for (int R = 0; R < (int)s.size(); R++) {
  if (in.count(s[R])) in.erase(s[L++]);
  in.insert(s[R]);
  best = max(best, R - L + 1);
}
return best;`),
      'A twin comes in and you take away only one letter on the left. In "abba" the second b comes, you take away the a, but the first b is still in the frame. The frame is still broken.',
      'How long do you have to take letters away on the left?', ['As long as the twin is still inside', 'Exactly one time', 'Until the frame is empty'],
      'One time can be enough, or it can be five times. If something is repeated until it fits, which word do you need?', 'lesson-4'),
    oops('You count all the different letters of the word', noRep(`unordered_set<char> in;
for (char c : s) in.insert(c);
return in.size();`),
      'You count how many different letters the whole word has. "pwwkew" has p, w, k and e, so you say 4. But they never stand together in one piece without a second w.',
      'What does the question want?', ['One piece in a row, cut out of the word', 'Some letters picked from anywhere', 'The whole word'],
      'You may only cut two times: once on the left and once on the right. So you need a frame that slides.', 'lesson-7'),
    oops('Your length is one too small', noRep(`unordered_set<char> in;
int L = 0, best = 0;
for (int R = 0; R < (int)s.size(); R++) {
  while (in.count(s[R])) in.erase(s[L++]);
  in.insert(s[R]);
  best = max(best, R - L);
}
return best;`),
      'Your frame is right, but you count it wrong. For "abc" the left finger is on 0 and the right one on 2. You say 2 letters, but there are 3.',
      'Both fingers stand on the same letter. How many letters are in the frame?', ['1', '0', '2'],
      'Right minus left gives 0 here, but there is one letter. Something small is missing in your counting.', 'lesson-arrays'),
    oops('Your best starts too high', noRep(`unordered_set<char> in;
int L = 0, best = 1;
for (int R = 0; R < (int)s.size(); R++) {
  while (in.count(s[R])) in.erase(s[L++]);
  in.insert(s[R]);
  best = max(best, R - L + 1);
}
return best;`),
      'You start with 1, because one letter is always fine. But the word can be empty. Then there is no letter, and you still say 1.',
      'How long is the longest piece when nothing was seen yet?', ['0', '1', 'As long as the word'],
      'The start value is your answer for the empty word. The loop does not run even once there.', 'lesson-arrays'),
    oops('You measure only the last frame', noRep(`unordered_set<char> in;
int L = 0;
for (int R = 0; R < (int)s.size(); R++) {
  while (in.count(s[R])) in.erase(s[L++]);
  in.insert(s[R]);
}
return (int)s.size() - L;`),
      'You let the frame slide to the end, and then you measure it. In "abcabcbb" the frame at the end holds only one b. The long piece "abc" was at the start, and nobody wrote it down.',
      'When do you have to look how long the frame is?', ['In every round', 'Only at the end', 'Only at the start'],
      'The longest frame can come at any time. So compare it with the best so far, each time a letter came in.', 'lesson-arrays'),
  ],
  'pieces-k': [
    oops('The 0 at the start is missing', pieces(`unordered_map<int, int> seen;
int sum = 0, count = 0;
for (int x : nums) {
  sum += x;
  if (seen.count(sum - k)) count += seen[sum - k];
  seen[sum]++;
}
return count;`),
      'In [1, 1, 1] with k = 2 the first two numbers make 2. You ask: did I have 0 before? Yes, before the very first step! But you never wrote that down. So all pieces that begin at the start are lost.',
      'What is your sum before you took the first number?', ['0, and that counts as seen one time', 'It does not exist', 'It is k'],
      'Hang this one on the hooks before the walk begins. Then pieces from the start are found like all others.', 'lesson-hash'),
    oops('A sliding frame does not work here', pieces(`int L = 0, sum = 0, count = 0;
for (int R = 0; R < (int)nums.size(); R++) {
  sum += nums[R];
  while (L < R && sum > k) sum -= nums[L++];
  if (sum == k) count++;
}
return count;`),
      'The frame gets smaller when the sum is too big. That only works if every number makes the sum bigger. In [1, -1, 0] there is a minus number and a 0, so there are pieces that your frame jumps over.',
      'The sum is too big, and minus numbers may still come. Can you throw away the left side?', ['No, a minus number can still repair it', 'Yes, it only gets bigger', 'Yes, if the row is short'],
      'So the frame can not know what to do. But you can write down all the sums you had, and ask which early one fits.', 'lesson-hash'),
    oops('You count one, but there were more', pieces(`unordered_map<int, int> seen;
seen[0] = 1;
int sum = 0, count = 0;
for (int x : nums) {
  sum += x;
  if (seen.count(sum - k)) count++;
  seen[sum]++;
}
return count;`),
      'You find the early sum on the hook and add 1. But maybe you had this sum two or three times before. In [1, -1, 0] with 0 each of them is the start of its own piece.',
      'The hook says: this sum came 2 times before. How many pieces end here?', ['2, one for each time', 'Always 1', '0'],
      'You already count on the hooks how often each sum came. Now use that number.', 'lesson-hash'),
    oops('You hang up the sum before you look', pieces(`unordered_map<int, int> seen;
seen[0] = 1;
int sum = 0, count = 0;
for (int x : nums) {
  sum += x;
  seen[sum]++;
  if (seen.count(sum - k)) count += seen[sum - k];
}
return count;`),
      'When k is 0, you look for the same sum that you have right now. You just hung it up, so you find yourself. That is a piece with nothing in it, and it does not count.',
      'Which sums may hang on the hooks at the moment you look?', ['Only those from earlier steps', 'Also the one from right now', 'Only the first one'],
      'A piece needs an early end and a late end that are different. So look first and write down after that.', 'lesson-hash'),
    oops('Right, but too slow: every start with every end', pieces(`int count = 0;
for (int i = 0; i < (int)nums.size(); i++) {
  int sum = 0;
  for (int j = i; j < (int)nums.size(); j++) {
    sum += nums[j];
    if (sum == k) count++;
  }
}
return count;`),
      'Your answers are right. But for every start you walk to the end of the row again. With 200,000 numbers that is 20 billion steps.',
      'You know the sum up to here. What do you need to know about the past?', ['How often one exact sum came before', 'Every single number again', 'The biggest sum'],
      'A piece is a late sum minus an early sum. Which early sum you need is easy to work out, and hooks can find it at once.', 'lesson-big-o'),
    oops('Your minus is the wrong way around', pieces(`unordered_map<int, int> seen;
seen[0] = 1;
int sum = 0, count = 0;
for (int x : nums) {
  sum += x;
  if (seen.count(k - sum)) count += seen[k - sum];
  seen[sum]++;
}
return count;`),
      'You look for "k minus my sum". Try it: you have 3 now and you want a piece of 2. Then you need an early sum of 1, because 3 - 1 = 2. But you look for 2 - 3 = -1.',
      'A piece is late minus early, and it should be k. So what is early?', ['Late minus k', 'k minus late', 'Late plus k'],
      'Try it with small numbers on paper before you write it: late 3, k 2, early must be 1.', 'lesson-math'),
  ],
  brackets: [
    oops('You look at the top of an empty pile', brackets(`stack<char> open;
for (char c : s) {
  if (c == '(' || c == '[' || c == '{') open.push(c);
  else {
    char o = open.top();
    if (c == ')' && o != '(') return false;
    if (c == ']' && o != '[') return false;
    if (c == '}' && o != '{') return false;
    open.pop();
  }
}
return open.empty();`),
      'The text can begin with a closing bracket, like ")". Then your pile is still empty, and there is no plate on top to look at. The program breaks.',
      'A closing bracket comes and nothing is open. What does that mean?', ['The answer is no', 'The answer is yes', 'Just skip it'],
      'A door is closed that nobody opened. Ask if the pile is empty BEFORE you look at its top.', 'lesson-stack-queue'),
    oops('You forget doors that stay open', brackets(`stack<char> open;
for (char c : s) {
  if (c == '(') open.push(')');
  else if (c == '[') open.push(']');
  else if (c == '{') open.push('}');
  else {
    if (open.empty() || open.top() != c) return false;
    open.pop();
  }
}
return true;`),
      'After the loop you always say yes. With "((" nothing wrong happens inside the loop, but at the end two doors are still open.',
      'What must be true about the pile at the very end?', ['Nothing is left on it', 'One is left on it', 'It does not matter'],
      'Whatever still lies on the pile is a bracket that waits for its partner. The pile itself knows the answer.', 'lesson-stack-queue'),
    oops('You only count, but the order matters', brackets(`int a = 0, b = 0, c = 0;
for (char x : s) {
  if (x == '(') a++;
  if (x == ')') a--;
  if (x == '[') b++;
  if (x == ']') b--;
  if (x == '{') c++;
  if (x == '}') c--;
  if (a < 0 || b < 0 || c < 0) return false;
}
return a == 0 && b == 0 && c == 0;`),
      'You count each kind, and the numbers fit. But in "([)]" the round one is closed while the square one inside is still open. Your counters can not see that.',
      'Which bracket has to be closed first?', ['The one that was opened last', 'The one that was opened first', 'Any of them'],
      'So you must remember the ORDER of the open ones. Last one first: which toy box works like that?', 'lesson-stack-queue'),
    oops('You never take the finished one off', brackets(`stack<char> open;
for (char c : s) {
  if (c == '(') open.push(')');
  else if (c == '[') open.push(']');
  else if (c == '{') open.push('}');
  else {
    if (open.empty() || open.top() != c) return false;
  }
}
return open.empty();`),
      'The partner comes, it fits, and you leave it on the pile. In "{[]}" the square one still lies on top when the curly one wants to close. So you say no.',
      'Two partners found each other. What happens with the one on the pile?', ['It comes off', 'It stays there', 'It goes to the bottom'],
      'Only brackets that still wait may lie there. Looking at the top does not take it away, that is a job of its own.', 'lesson-stack-queue'),
    oops('All kinds of brackets are the same to you', brackets(`int open = 0;
for (char c : s) {
  if (c == '(' || c == '[' || c == '{') open++;
  else open--;
  if (open < 0) return false;
}
return open == 0;`),
      'You count one up for open and one down for closed. In "(]" that makes 0 and you say yes. But a round one can not be closed by a square one.',
      'What do you need to know about the last open bracket?', ['Of which kind it is', 'Only that there is one', 'On which place it stands'],
      'A number forgets the kind. So you need something that remembers the brackets themselves, the newest on top.', 'lesson-stack-queue'),
  ],
  warmer: [
    oops('For you the same temperature is warmer', warmer(`vector<int> days(t.size(), 0);
stack<int> waiting;
for (int i = 0; i < (int)t.size(); i++) {
  while (!waiting.empty() && t[i] >= t[waiting.top()]) {
    days[waiting.top()] = i - waiting.top();
    waiting.pop();
  }
  waiting.push(i);
}
return days;`),
      'In [30, 30, 31] the second day is 30, just like the first. You tell the first day: it got warmer after 1 day. But 30 is not warmer than 30.',
      'A day with exactly the same temperature comes. What does the waiting day do?', ['It goes on waiting', 'It is done', 'It gets a 0'],
      'Warmer means really more. Look at the sign with which you compare.', 'lesson-3'),
    oops('Right, but too slow: every day looks ahead', warmer(`vector<int> days(t.size(), 0);
for (int i = 0; i < (int)t.size(); i++) {
  for (int j = i + 1; j < (int)t.size(); j++) {
    if (t[j] > t[i]) {
      days[i] = j - i;
      break;
    }
  }
}
return days;`),
      'Your answers are right. But when it gets colder every day, each day walks to the end of the row and finds nothing. With 200,000 days that is 20 billion looks.',
      'Many days wait for a warmer one. How often should a new day be looked at?', ['One time, and it answers all who can stop waiting', 'One time by each waiting day', 'Only at the end'],
      'Turn it around: not every day searches, but the new warm day tells the waiting ones. They wait on a pile.', 'lesson-stack-queue'),
    oops('The warm day answers only one of the waiting', warmer(`vector<int> days(t.size(), 0);
stack<int> waiting;
for (int i = 0; i < (int)t.size(); i++) {
  if (!waiting.empty() && t[i] > t[waiting.top()]) {
    days[waiting.top()] = i - waiting.top();
    waiting.pop();
  }
  waiting.push(i);
}
return days;`),
      'In [60, 58, 65, 50] both 60 and 58 wait when 65 comes. You answer the 58 and then you go on. The 60 is still waiting and gets a 0.',
      'After you answered the one on top, who should be asked?', ['The next one on the pile, as long as it is colder', 'Nobody', 'The day after tomorrow'],
      'One warm day can free many. "Do it one time" and "do it as long as it fits" are two different words in C++.', 'lesson-4', 'if\\(!waiting\\.empty\\(\\)&&'),
    oops('You say how much warmer, not how many days', warmer(`vector<int> days(t.size(), 0);
stack<int> waiting;
for (int i = 0; i < (int)t.size(); i++) {
  while (!waiting.empty() && t[i] > t[waiting.top()]) {
    days[waiting.top()] = t[i] - t[waiting.top()];
    waiting.pop();
  }
  waiting.push(i);
}
return days;`),
      'From 60 to 65 you write down 5. That is 5 degrees. The question asks how many days it took, and that was 2.',
      'You know the number of today and the number of the waiting day. How long did it wait?', ['Today minus the waiting day', 'The two temperatures, one minus the other', 'Always 1'],
      'On your pile lie day numbers, not temperatures. That is exactly what you need here.', 'lesson-arrays'),
    oops('You only look at tomorrow', warmer(`vector<int> days(t.size(), 0);
for (int i = 0; i + 1 < (int)t.size(); i++) {
  if (t[i + 1] > t[i]) days[i] = 1;
}
return days;`),
      'You only ask: is it warmer tomorrow? For 60 tomorrow is 58, so you write 0. But the day after that has 65, so the answer is 2.',
      'Tomorrow is not warmer. What is true then?', ['It has to wait, a warmer day can still come', 'There is no warmer day', 'The answer is 1'],
      'So the day needs a place where it can wait until its warm day comes.', 'lesson-stack-queue'),
    oops('You write down which day, not how long', warmer(`vector<int> days(t.size(), 0);
stack<int> waiting;
for (int i = 0; i < (int)t.size(); i++) {
  while (!waiting.empty() && t[i] > t[waiting.top()]) {
    days[waiting.top()] = i;
    waiting.pop();
  }
  waiting.push(i);
}
return days;`),
      'For 58 you say 2, because the warm day is day number 2. But 58 itself was day 1, so it only had to wait 1 day.',
      'Your friend waits since day 1 and it is day 2 now. How long did your friend wait?', ['1 day', '2 days', '3 days'],
      'To know how long, you need both days: the one of now and the one when the waiting began.', 'lesson-math'),
  ],
};
