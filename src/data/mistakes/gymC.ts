// Heap, backtracking, dynamic programming, greedy, HackerRank style.
import type { Mistake } from './types';
import { inClass, oops } from './make';

const kth = inClass('int kth(vector<int>& v, int k)');
const often = inClass('vector<int> topOften(vector<int>& v, int k)');
const subsets = inClass('vector<vector<int>> bags(vector<int>& v)');
const stairs = inClass('int ways(int n)');
const robber = inClass('int candy(vector<int>& v)');
const coins = inClass('int fewest(vector<int>& coins, int amount)');
const stock = inClass('int profit(vector<int>& prices)');
const merge = inClass('vector<vector<int>> glue(vector<vector<int>>& t)');

const bags = (body: string) => subsets(`all.clear(); now.clear();
go(v, 0);
return all;
}
vector<vector<int>> all;
vector<int> now;
void go(vector<int>& v, int i) {
  ${body}`);
const sum = (head: string, loop: string, end: string) => `#include <iostream>
using namespace std;

int main() {
  int n;
  cin >> n;
  ${head}
  ${loop}
  ${end}
  return 0;
}`;
const words = (body: string, inc = 'map') => `#include <iostream>
#include <${inc}>
#include <string>
using namespace std;

int main() {
  ${body.replace(/\n/g, '\n  ')}
  return 0;
}`;

export const gymC: Record<string, Mistake[]> = {
  kth: [
    oops('You throw out the best ones', kth(`priority_queue<int> best;
for (int x : v) {
  best.push(x);
  if ((int)best.size() > k) best.pop();
}
return best.top();`),
      'A normal heap has the BIGGEST on top, and pop takes away the top one. So each time you throw out the best and keep the small ones. For [3, 2, 1, 5, 6, 4] you say 2.',
      'You only want to keep the 2 best. Who has to go when a third one comes?', ['The smallest of the three', 'The biggest of the three', 'The newest one'],
      'Pop always takes the one on top. So the one that should go must be on top. There is a way to turn a heap around.', 'lesson-heap', 'priority_queue<int>\\w+;'),
    oops('Twins disappear', kth(`set<int> s(v.begin(), v.end());
auto it = s.rbegin();
for (int i = 1; i < k; i++) ++it;
return *it;`),
      'A set keeps every number only one time. In [7, 7, 3] the second biggest is again 7. But your set only knows 3 and 7, so you say 3.',
      'What does the question say about twins?', ['They count, each one has its own place', 'They count as one', 'They are not allowed'],
      'If two kids are both first, the next place is still place 3. So you need a toy box that keeps twins.', 'lesson-sets'),
    oops('You count from the small side', kth(`sort(v.begin(), v.end());
return v[k - 1];`),
      'After sorting, the smallest stands in front. You count k places from the front, so you get the second SMALLEST. For [3, 2, 1, 5, 6, 4] that is 2, but it should be 5.',
      'The row is sorted, small ones first. Where is the biggest?', ['At the very end', 'At the very front', 'In the middle'],
      'You can count from the back, or you can sort so that the biggest comes first.', 'lesson-sorting', '\\bsort\\('),
    oops('Your heap is one too small', kth(`priority_queue<int, vector<int>, greater<int>> best;
for (int x : v) {
  best.push(x);
  if ((int)best.size() >= k) best.pop();
}
return best.top();`),
      'You throw one out as soon as there are k in the heap. So only k - 1 stay. With k = 2 only the very biggest is left, and with k = 1 the heap is empty and it breaks.',
      'You want the 2 best. How many may stay in the heap?', ['2', '1', '3'],
      'Throw one out only if there are too many. Is "exactly k" already too many? Look at your sign.', 'lesson-heap'),
    oops('You take off one too many', kth(`priority_queue<int> all;
for (int x : v) all.push(x);
for (int i = 0; i < k; i++) all.pop();
return all.top();`),
      'Your biggest is on top, fine. For the 2nd biggest you take off 2, and then you look. But then you see number 3! With only one number the heap is even empty, and it breaks.',
      'You want to see place 2. How many have to go away before?', ['1', '2', '0'],
      'For the biggest one you take off nobody at all. For the next one, only the one in front of it.', 'lesson-heap', '\\w+\\.pop\\(\\);returnall|<k;\\w+\\+\\+\\)\\{?\\w+\\.pop'),
  ],
  'top-often': [
    oops('Your heap looks at the number, not at how often', often(`unordered_map<int, int> count;
for (int x : v) count[x]++;
priority_queue<pair<int,int>> pq;
for (auto& [value, n] : count) pq.push({value, n});
vector<int> out;
while (k-- > 0) { out.push_back(pq.top().first); pq.pop(); }
return out;`),
      'A heap of pairs looks at the FIRST thing in the pair. That is the number itself. So for [1, 1, 1, 2, 2, 3] you get 3 first, because 3 is the biggest number. But it comes only once.',
      'What decides who comes out first here?', ['How often it comes', 'How big the number is', 'Where it stands in the row'],
      'So this has to be the first thing in the pair. Do not forget to look at the right side of the pair afterwards.', 'lesson-heap'),
    oops('You say how often, not which one', often(`unordered_map<int, int> count;
for (int x : v) count[x]++;
priority_queue<pair<int,int>> pq;
for (auto& [value, n] : count) pq.push({n, value});
vector<int> out;
while (k-- > 0) { out.push_back(pq.top().first); pq.pop(); }
return out;`),
      'The right pair is on top. But you take the wrong half of it. "Which sticker do you have most of?" and you say "3 times". The answer is sticker number 1.',
      'In your pair the count comes first. Where is the number itself?', ['It is the second thing', 'It is also the first thing', 'It is lost'],
      'A pair has two pockets, first and second. The count was only there to put them in order.', 'lesson-heap'),
    oops('You always look at the same top', often(`unordered_map<int, int> count;
for (int x : v) count[x]++;
priority_queue<pair<int,int>> pq;
for (auto& [value, n] : count) pq.push({n, value});
vector<int> out;
while (k-- > 0) out.push_back(pq.top().second);
return out;`),
      'You look at the top k times. But looking does not change anything, so the same one is still there. You say 1 and 1, and it should be 1 and 2.',
      'What must happen before you can see the second best?', ['The best one has to be taken off', 'You have to wait', 'You have to look again'],
      'It is a pile: you only see the next pancake when the top one is gone.', 'lesson-stack-queue'),
    oops('The rarest comes first', often(`unordered_map<int, int> count;
for (int x : v) count[x]++;
priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;
for (auto& [value, n] : count) pq.push({n, value});
vector<int> out;
while (k-- > 0) { out.push_back(pq.top().second); pq.pop(); }
return out;`),
      'You turned the heap around, so the smallest count is on top. For [1, 1, 1, 2, 2, 3] you say 3 first, and that one comes only one time.',
      'You take from the top until you have k. What should be on top?', ['The one that comes most often', 'The one that comes least often', 'It does not matter'],
      'A turned heap is great when you throw out the worst. But here you COLLECT from the top. So which heap fits?', 'lesson-heap'),
    oops('You take the first k, not the best k', often(`map<int, int> count;
for (int x : v) count[x]++;
vector<int> out;
for (auto& [value, n] : count) {
  if ((int)out.size() < k) out.push_back(value);
}
return out;`),
      'You count everything correctly, but then you do not use the counts. You just take the first ones from the map, and a map puts the small numbers first. For [4, 5, 5] you say 4.',
      'You know how often each one comes. What is still missing?', ['Put them in order of how often', 'Count one more time', 'Sort the numbers'],
      'There are two jobs: "how often" and "who is best". You did the first one. You know a good tool for the second one, too.', 'lesson-heap'),
  ],
  subsets: [
    oops('You never take the toy out again', bags(`if (i == (int)v.size()) { all.push_back(now); return; }
  now.push_back(v[i]);
  go(v, i + 1);
  go(v, i + 1);`),
      'You put the toy in and try everything with it. Then you want to try everything WITHOUT it, but it is still in the bag. So the empty bag never comes.',
      'You come back from the way "with this toy". What must happen before the way "without"?', ['The toy has to come out again', 'A new bag has to be bought', 'Nothing'],
      'Three words: choose, go, undo. One of them is missing in your code.', 'lesson-recursion'),
    oops('You only try the way WITH the toy', bags(`if (i == (int)v.size()) { all.push_back(now); return; }
  now.push_back(v[i]);
  go(v, i + 1);
  now.pop_back();`),
      'Every toy goes in, and nobody is ever left at home. So you get only one bag, the full one: [1, 2].',
      'How many choices do you have for each toy?', ['Two: with it and without it', 'One: with it', 'As many as there are toys'],
      'You took the toy out again, that is right. Now somebody has to walk on without it.', 'lesson-recursion'),
    oops('You write down bags that are not ready', bags(`all.push_back(now);
  if (i == (int)v.size()) return;
  now.push_back(v[i]);
  go(v, i + 1);
  now.pop_back();
  go(v, i + 1);`),
      'You write down the bag at every stop. But on the way "without this toy" the bag does not change, so you write the same bag again. Two toys make 4 bags, and you have 7.',
      'When is a bag ready?', ['When you decided about every toy', 'After each toy', 'Before you start'],
      'Every toy gets one yes or no. Only after the last one the bag is done and may be written down.', 'lesson-recursion'),
    oops('You forgot the empty bag', bags(`if (i == (int)v.size()) {
    if (!now.empty()) all.push_back(now);
    return;
  }
  now.push_back(v[i]);
  go(v, i + 1);
  now.pop_back();
  go(v, i + 1);`),
      'You leave out the bag with nothing in it. But "leave every toy at home" is also a choice. For 4 toys there are 16 bags, and you have 15.',
      'How many bags can you pack with no toys at all?', ['One, the empty one', 'None', 'Two'],
      'Nothing is also a way to pack. In "all ways" puzzles the empty one nearly always counts.', 'lesson-recursion'),
    oops('You do not stop at the last toy', bags(`if (i == (int)v.size()) all.push_back(now);
  now.push_back(v[i]);
  go(v, i + 1);
  now.pop_back();
  go(v, i + 1);`),
      'When all toys are done, you write down the bag. Good! But then you go on and reach for the next toy. There is none, and it breaks.',
      'The bag is written down. What should this call do next?', ['Go back', 'Take the next toy', 'Start again from the first toy'],
      'The smallest case has two jobs: do the last thing, and then stop. Which word ends a function at once?', 'lesson-recursion'),
    oops('You only take toys that stand side by side', subsets(`vector<vector<int>> all;
all.push_back({});
for (int i = 0; i < (int)v.size(); i++) {
  vector<int> now;
  for (int j = i; j < (int)v.size(); j++) {
    now.push_back(v[j]);
    all.push_back(now);
  }
}
return all;`),
      'You start at each toy and take the ones after it, one by one. So [1, 2, 3] is there, but the bag [1, 3] without the 2 never comes. With 2 toys nobody sees it. With 4 toys you have 11 bags, not 16.',
      'Can you pack toy 1 and toy 3 and leave toy 2 at home?', ['Yes, each toy is free', 'No, they must stand side by side', 'Only if there are 3 toys'],
      'Two loops can only cut out pieces of the row. For free choices you need: this toy in or out, and then the same question for the next one.', 'lesson-recursion'),
  ],
  stairs: [
    oops('Right, but it asks the same thing a million times', stairs(`if (n <= 1) return 1;
return ways(n - 1) + ways(n - 2);`),
      'Your idea is exactly right! But ways(45) asks for 44 and 43, and 44 asks for 43 again. The same little questions come back billions of times, and Robo needs many seconds.',
      'Robo already knows the answer for stair 10. What would a smart kid do?', ['Write it down and use it again', 'Work it out again each time', 'Forget it'],
      'Start at the bottom and climb up. Then each stair is worked out only once, from the two below it.', 'lesson-recursion'),
    oops('You stop one stair too early', stairs(`int before = 1, now = 1;
for (int i = 2; i < n; i++) {
  int next = before + now;
  before = now;
  now = next;
}
return now;`),
      'Your loop ends before it does stair n. For 3 stairs you only work out stair 2 and say 2. But there are 3 ways.',
      'You want the answer for stair 3. Which stair must be the last one in your loop?', ['Stair 3', 'Stair 2', 'Stair 4'],
      'In a row the last box is one less than the size. But here you count stairs, and the last one counts, too.', 'lesson-4'),
    oops('You lose the old number before you use it', stairs(`int before = 1, now = 1;
for (int i = 2; i <= n; i++) {
  before = now;
  now = before + now;
}
return now;`),
      'You write the new number over the old one, and then you want to use the old one. It is gone. So you add the same number to itself, and it doubles each time: 1, 2, 4, 8.',
      'You have two boxes and both must change. What helps you not to lose anything?', ['A third box for the new number', 'Doing it faster', 'Only one box'],
      'It is like swapping two drinks: you need an extra cup. Work out the new one first, then move the others.', 'lesson-sorting'),
    oops('One stair has two ways for you', stairs(`int before = 1, now = 2;
for (int i = 3; i <= n; i++) {
  int next = before + now;
  before = now;
  now = next;
}
return now;`),
      'You start with stair 1 and stair 2 already done. That is fine for big numbers. But if there is only ONE stair, your loop does not run, and you say 2. There is just one way.',
      'What should you always try with your start values?', ['The smallest question that is allowed', 'Only the example', 'The biggest question'],
      'You can answer the tiny case first, or begin one stair lower so that it fits by itself.', 'lesson-recursion'),
    oops('It only looks as if the answer is n', stairs(`return n;`),
      'For 1, 2 and 3 stairs the answer really is 1, 2 and 3. That is a trap! For 4 stairs there are already 5 ways, and for 45 stairs there are more than a billion.',
      'To stand on stair 4, from where can your last jump come?', ['From stair 3 or from stair 2', 'Only from stair 3', 'From the ground'],
      'So the ways to stair 4 are the ways to those two stairs together. Always try one more number than the example shows.', 'lesson-recursion'),
  ],
  robber: [
    oops('You always take every second door', robber(`int even = 0, odd = 0;
for (int i = 0; i < (int)v.size(); i++) {
  if (i % 2 == 0) even += v[i];
  else odd += v[i];
}
return max(even, odd);`),
      'You take doors 0, 2, 4 or doors 1, 3, 5. But you may also skip TWO doors. In [5, 1, 1, 5] the best is the first and the last door, that is 10. You find only 6.',
      'What does the rule forbid?', ['Two doors right next to each other', 'Skipping more than one door', 'Taking the first and the last door'],
      'At each door you have a real choice: take it or leave it. Keep the better of the two.', 'lesson-recursion'),
    oops('You ring at every door', robber(`int all = 0;
for (int x : v) all += x;
return all;`),
      'You add up everything. That would be nice, but two doors side by side are not allowed. [2, 7, 9, 3, 1] gives 22 for you, and with the rule it is 12.',
      'You take the candy at this door. Which door may you not have taken?', ['The one just before it', 'All others', 'The first one'],
      'So when you take a door, you need to know the best result from two doors ago, not from one door ago.', 'lesson-arrays'),
    oops('You move your notes in the wrong order', robber(`int twoAgo = 0, oneAgo = 0;
for (int x : v) {
  int best = max(oneAgo, twoAgo + x);
  oneAgo = best;
  twoAgo = oneAgo;
}
return oneAgo;`),
      'You write the new number into oneAgo, and then you copy oneAgo into twoAgo. Now both hold the new number! The older one is lost, and the rule about neighbors is gone.',
      'Both notes move back by one door. Which one has to move first?', ['The older one', 'The newer one', 'It does not matter'],
      'First save what is still needed, then write over it. The older note takes over the old number of the newer one.', 'lesson-sorting', 'oneAgo=best;twoAgo=oneAgo'),
    oops('You forget that the street can be empty', robber(`vector<int> best(v.size() + 1, 0);
best[0] = v[0];
for (int i = 1; i < (int)v.size(); i++) {
  int take = v[i] + (i >= 2 ? best[i - 2] : 0);
  best[i] = max(best[i - 1], take);
}
return best[max(0, (int)v.size() - 1)];`),
      'Your plan is right. But the first thing you do is look behind door 0. If there is no house at all, there is no door 0, and it breaks.',
      'What should be the answer for a street without houses?', ['0', '1', 'It can not happen'],
      'Ask if the row is empty before you open the first box. Or begin with numbers that do not need any door.', 'lesson-arrays'),
    oops('You grab the biggest first', robber(`vector<pair<int,int>> order;
for (int i = 0; i < (int)v.size(); i++) order.push_back({v[i], i});
sort(order.rbegin(), order.rend());
vector<bool> taken(v.size() + 2, false);
int all = 0;
for (auto& [x, i] : order) {
  if (taken[i] || taken[i + 2]) continue;
  taken[i + 1] = true;
  all += x;
}
return all;`),
      'You take the biggest one and then the next one that is allowed. In [4, 5, 4] you grab the 5, and both 4s are forbidden now. But 4 + 4 would be 8.',
      'The biggest one now, is that always the best in the end?', ['No, it can block two others that are better together', 'Yes, always', 'Only in long streets'],
      'When a choice changes what you may do later, grabbing is dangerous. Then you compare for every door: with it, or without it.', 'lesson-recursion'),
  ],
  coins: [
    oops('You always take the biggest coin', coins(`sort(coins.rbegin(), coins.rend());
int count = 0;
for (int c : coins) {
  count += amount / c;
  amount %= c;
}
return amount == 0 ? count : -1;`),
      'That is how we pay in a shop, and it often works. But with coins 1, 3, 4 and 6 to pay you take 4 + 1 + 1. That is 3 coins. 3 + 3 is only 2.',
      'What is wrong with taking the biggest coin?', ['The rest that is left may need many small coins', 'It is too slow', 'Big coins are not allowed'],
      'So you may not choose too early. Work out the best for 1, for 2, for 3 and so on, and let every coin be the last one once.', 'lesson-recursion'),
    oops('You forget to say when it is impossible', coins(`vector<int> best(amount + 1, amount + 1);
best[0] = 0;
for (int a = 1; a <= amount; a++)
  for (int c : coins)
    if (c <= a) best[a] = min(best[a], best[a - c] + 1);
return best[amount];`),
      'You fill the row with a big number that means "not possible yet". That is smart. But for coins [2] and 3 to pay, this big number is still there at the end, and you give it back as if it were real coins.',
      'The big number is still in the last box. What does that tell you?', ['There is no way to pay it', 'You need that many coins', 'The loop was too short'],
      'Only you know what your secret sign means. Before you answer, turn it into the sign that the question wants.', 'lesson-3'),
    oops('Nobody can start, because 0 is not solved', coins(`vector<int> best(amount + 1, amount + 1);
for (int a = 1; a <= amount; a++)
  for (int c : coins)
    if (c <= a) best[a] = min(best[a], best[a - c] + 1);
return best[amount] > amount ? -1 : best[amount];`),
      'Every answer is built on a smaller one, down to 0. But the box for 0 also says "not possible". So all the others say it, too, and you always answer -1.',
      'How many coins do you need to pay nothing?', ['0', '1', 'It is not possible'],
      'This is the first stone of your tower. You have to put it there by hand, before the loops begin.', 'lesson-recursion'),
    oops('You use every coin only one time', coins(`vector<int> best(amount + 1, amount + 1);
best[0] = 0;
for (int c : coins)
  for (int a = amount; a >= c; a--)
    best[a] = min(best[a], best[a - c] + 1);
return best[amount] > amount ? -1 : best[amount];`),
      'You walk from the big amounts down to the small ones. Then the smaller box does not know this coin yet, so each coin is used once at most. For 11 you need the 5 two times, and you say -1.',
      'You have as many of each coin as you like. What should best(6) be allowed to use?', ['An answer that already has this coin in it', 'Only answers without this coin', 'Only full amounts'],
      'So the small amounts must be ready first. In which direction do you have to walk?', 'lesson-arrays'),
    oops('One single coin never fits exactly', coins(`vector<int> best(amount + 1, amount + 1);
best[0] = 0;
for (int a = 1; a <= amount; a++)
  for (int c : coins)
    if (c < a) best[a] = min(best[a], best[a - c] + 1);
return best[amount] > amount ? -1 : best[amount];`),
      'You only try a coin when it is smaller than the amount. To pay 5 with one 5 is not allowed for you. But everything starts with such a first coin, so nothing can ever be paid.',
      'You have to pay 5 and you hold a 5. Does it fit?', ['Yes, exactly', 'No, it must be smaller', 'Only with one more coin'],
      'The rest is 0 then, and you know the answer for 0. Look at the sign where you check if the coin fits.', 'lesson-3', 'if\\(c<a\\)|if\\(a>c\\)|if\\(a-c>0\\)'),
    oops('You count HOW MANY ways, not the fewest coins', coins(`vector<int> best(amount + 1, 0);
best[0] = 1;
for (int c : coins)
  for (int a = c; a <= amount; a++)
    best[a] += best[a - c];
return best[amount];`),
      'This is a good solution, but for another question: in how many ways can I pay? For [1, 2, 5] and 11 there are 11 ways. Here we want to know the smallest number of coins, and that is 3.',
      'You have the answers of the smaller amounts. What do you do with them for "fewest"?', ['Take the smallest one and add one coin', 'Add them all up', 'Take the biggest one'],
      '"How many ways" adds up. "Fewest" compares. The rest of the plan is the same, that is why they are easy to mix up.', 'lesson-recursion'),
  ],
  stock: [
    oops('You sell before you buy', stock(`int low = INT_MAX, high = INT_MIN;
for (int p : prices) {
  low = min(low, p);
  high = max(high, p);
}
return high - low;`),
      'You take the biggest price minus the smallest price. In [7, 1, 5, 3, 6, 4] that is 7 - 1 = 6. But the 7 was on day one, BEFORE the 1. You can not sell a toy that you do not have yet.',
      'You want to sell today. On which days could you have bought?', ['On an earlier day', 'On any day', 'On a later day'],
      'So for each day only the cheapest price SO FAR counts. Work out the win in every round, not at the end.', 'lesson-arrays'),
    oops('Right, but too slow: every day with every day', stock(`int best = 0;
for (int i = 0; i < (int)prices.size(); i++) {
  for (int j = i + 1; j < (int)prices.size(); j++) {
    best = max(best, prices[j] - prices[i]);
  }
}
return best;`),
      'You try each buying day with each later day. The answer is right. But 200,000 days make 20 billion pairs.',
      'You sell on day 100. Which of the 99 earlier days do you really need?', ['Only the cheapest one', 'All 99', 'The last one'],
      'And the cheapest so far is easy to carry with you while you walk along the days one time.', 'lesson-big-o'),
    oops('You sell even when you lose coins', stock(`int cheapest = prices[0], best = INT_MIN;
for (int i = 1; i < (int)prices.size(); i++) {
  best = max(best, prices[i] - cheapest);
  cheapest = min(cheapest, prices[i]);
}
return best;`),
      'In [9, 5, 1] the price only goes down. You still buy and sell, and you lose 4. But nobody makes you buy! Then you simply keep your coins.',
      'What is your win if you do nothing at all?', ['0', 'A minus number', 'The first price'],
      'So doing nothing is always possible. It is a good start value for your best.', 'lesson-arrays'),
    oops('You always sell on the next day', stock(`int best = 0;
for (int i = 1; i < (int)prices.size(); i++) {
  best = max(best, prices[i] - prices[i - 1]);
}
return best;`),
      'You only compare neighbors: buy today, sell tomorrow. In [7, 1, 5, 3, 6, 4] the best jump is from 1 to 5, that is 4. But if you wait until the 6, you win 5.',
      'How long may you keep the toy?', ['As long as you like', 'One day', 'Two days'],
      'So yesterday is not important. What was the cheapest price since the beginning?', 'lesson-arrays'),
    oops('You buy and sell many times', stock(`int all = 0;
for (int i = 1; i < (int)prices.size(); i++) {
  if (prices[i] > prices[i - 1]) all += prices[i] - prices[i - 1];
}
return all;`),
      'You collect every little step up: 4 and then 3, together 7. That is right for another puzzle, where you may trade each day. Here you may buy one time and sell one time.',
      'How many toys do you buy in this question?', ['One', 'One each day', 'As many as you like'],
      'There is a second puzzle with nearly the same name. Read how often you may buy before you begin.', 'lesson-arrays'),
    oops('Your cheapest starts at 0', stock(`int cheapest = 0, best = 0;
for (int p : prices) {
  cheapest = min(cheapest, p);
  best = max(best, p - cheapest);
}
return best;`),
      'You begin with "the cheapest price is 0". No real price is lower, so it stays 0 for ever. You think you got the toy for free, and your win is just the biggest price: 7.',
      'You look for the SMALLEST. What is a good start value?', ['Something very big, or the first price', '0', 'Something very small'],
      'The first real price has to push out the start value. When does a smaller one win against it?', 'lesson-arrays'),
  ],
  'merge-times': [
    oops('You did not put them in order first', merge(`vector<vector<int>> out;
for (auto& x : t) {
  if (!out.empty() && x[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], x[1]);
  else out.push_back(x);
}
return out;`),
      'Your gluing is right. But you take the times as they come. With [2, 3] and then [1, 10] you glue the end, but the start stays 2. The part from 1 to 2 is lost.',
      'You only compare with the last one. When is that enough?', ['When they are sorted by their start', 'Always', 'When there are only a few'],
      'In the right order nobody can come later who starts earlier. One line before the loop does it.', 'lesson-sorting'),
    oops('The new end pushes out a later one', merge(`sort(t.begin(), t.end());
vector<vector<int>> out;
for (auto& x : t) {
  if (!out.empty() && x[0] <= out.back()[1]) out.back()[1] = x[1];
  else out.push_back(x);
}
return out;`),
      'You play from 1 to 10. In the middle comes 2 to 3. You glue them and write down the new end, 3. Suddenly your long play time is over at 3!',
      'One ends at 10, the other one ends at 3. When does the glued one end?', ['At 10, the later one', 'At 3, the newer one', 'At 13'],
      'A short time can lie completely inside a long one. So the two ends have to be compared.', 'lesson-3'),
    oops('Touching is not enough for you', merge(`sort(t.begin(), t.end());
vector<vector<int>> out;
for (auto& x : t) {
  if (!out.empty() && x[0] < out.back()[1]) out.back()[1] = max(out.back()[1], x[1]);
  else out.push_back(x);
}
return out;`),
      'The first time ends at 4, the next one starts at 4. You keep them apart: [1, 4] and [4, 5]. But there is no break between them, and the question says that touching counts.',
      'One ends at 4 and the next starts at 4. How long is the break?', ['There is no break', '1 hour', 'You can not know'],
      'So the same number has to be glued, too. Look at the sign between the start and the end.', 'lesson-3'),
    oops('You compare with the wrong neighbor', merge(`sort(t.begin(), t.end());
vector<vector<int>> out;
for (int i = 0; i < (int)t.size(); i++) {
  if (i > 0 && t[i][0] <= t[i - 1][1]) out.back()[1] = max(out.back()[1], t[i][1]);
  else out.push_back(t[i]);
}
return out;`),
      'You compare with the time just before in the list. In [1, 10] [2, 3] [4, 5] you ask if 4 touches 3. No! But the long one goes until 10, and you already glued it.',
      'Who knows how long the play time goes on after gluing?', ['The last one in your answer row', 'The one just before in the list', 'The first one in the list'],
      'The answer row holds the glued times. The old list does not know about the glue.', 'lesson-sorting'),
    oops('You glue it and also keep it', merge(`sort(t.begin(), t.end());
vector<vector<int>> out;
for (auto& x : t) {
  if (!out.empty() && x[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], x[1]);
  out.push_back(x);
}
return out;`),
      'You glue [2, 6] to [1, 3] and get [1, 6]. That is right! But then you put [2, 6] in the row as well. Now it is there two times.',
      'A time was glued to the last one. Does it still need its own place?', ['No, it is part of the other one now', 'Yes, always', 'Only if it is long'],
      'There are two ways and only one of them may happen: glue, OR start a new one. Which little word is missing?', 'lesson-3'),
    oops('You look at the last one when there is none', merge(`sort(t.begin(), t.end());
vector<vector<int>> out;
for (auto& x : t) {
  if (x[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], x[1]);
  else out.push_back(x);
}
return out;`),
      'The first time comes, and you ask if it touches the last one in your answer row. But this row is still empty. There is no last one, and it breaks at once.',
      'What do you do with the very first play time?', ['Just put it in, there is nothing to compare', 'Compare it with itself', 'Skip it'],
      'Before you look at the last one, ask if there is one at all.', 'lesson-5'),
  ],
  'hr-sum': [
    oops('The number is too big for its box', sum('int sum = 0;', 'for (int i = 0; i < n; i++) {\n    int x;\n    cin >> x;\n    sum += x;\n  }', 'cout << sum << endl;'),
      'An int box ends at about 2 billion. Two times 2,000,000,000 does not fit any more. It runs over, like a glass with too much water, and suddenly there is a minus number in it.',
      'What do you do when a glass is too small?', ['Take a bigger one', 'Pour more slowly', 'Pour it out'],
      'C++ has a longer kind of box for whole numbers. You need it most for the box that collects everything.', 'lesson-2'),
    oops('You say more than the answer', sum('long long sum = 0;', 'for (int i = 0; i < n; i++) {\n    long long x;\n    cin >> x;\n    sum += x;\n  }', 'cout << "The sum is " << sum << endl;'),
      'Your number is right. But here no human reads the answer, a program does. It compares letter by letter. It waits for "6" and you say "The sum is 6".',
      'What may stand in the output?', ['Exactly what the question asks for', 'A friendly sentence', 'The input again'],
      'With friends you may say more. On these websites every extra word makes the answer wrong.', 'lesson-1'),
    oops('You add the "how many" number, too', sum('long long sum = n;', 'for (int i = 0; i < n; i++) {\n    long long x;\n    cin >> x;\n    sum += x;\n  }', 'cout << sum << endl;'),
      'The first number only says how many numbers come. It is not one of them. You put it in the sum at the start, so 3 numbers 1, 2, 3 give 9 and not 6.',
      'You have not read any number of the second line yet. What is the sum?', ['0', 'n', '1'],
      'The n is like the number on a box of toys: it tells you how many are inside, but it is no toy.', 'lesson-input'),
    oops('You read one number too many', sum('long long sum = 0, x = 0;', 'for (int i = 0; i <= n; i++) {\n    cin >> x;\n    sum += x;\n  }', 'cout << sum << endl;'),
      'You start at 0 and go up to n, and n counts, too. For n = 3 that is 0, 1, 2, 3: four rounds! In the last round nothing is left to read, so the old number stays in the box and is added again.',
      'You count 0, 1, 2, 3. How many rounds is that?', ['4', '3', '2'],
      'If you begin at 0, you have to stop before n. Look at the sign in your loop.', 'lesson-4'),
    oops('You talk in every round', sum('long long sum = 0;', 'for (int i = 0; i < n; i++) {\n    long long x;\n    cin >> x;\n    sum += x;\n    cout << sum << endl;\n  }', ''),
      'Your cout stands inside the loop. So Robo says 1, then 3, then 6. The question wants only the last one. And when no number comes, Robo says nothing at all.',
      'When do you know the whole sum?', ['After the loop', 'In every round', 'Before the loop'],
      'What stands between the { } of the loop is repeated. Where should the talking be, so that it happens one time?', 'lesson-4'),
    oops('You leave out one number', sum('long long sum = 0;', 'for (int i = 1; i < n; i++) {\n    long long x;\n    cin >> x;\n    sum += x;\n  }', 'cout << sum << endl;'),
      'You begin to count at 1 and stop before n. For n = 3 that is only 1 and 2, so two rounds. The last number is never read.',
      'You start at 1 and stop before 3. How many rounds is that?', ['2', '3', '4'],
      'Start at 0 and stop before n, or start at 1 and let n count, too. Do not mix the two.', 'lesson-4'),
  ],
  'hr-words': [
    oops('The words come in the order you met them', words(`vector<pair<string, int>> count;
string w;
while (cin >> w) {
  bool found = false;
  for (auto& p : count) if (p.first == w) { p.second++; found = true; }
  if (!found) count.push_back({w, 1});
}
for (auto& p : count) cout << p.first << " " << p.second << "\\n";`, 'vector'),
      'You count right. But you say "the" first, because it came first. The question wants the words like in a dictionary: cat, hat, the.',
      'Which toy box keeps its labels in alphabetical order all by itself?', ['A map', 'A vector', 'A stack'],
      'And it counts for you, too. Then you do not need the inner loop that searches for the word.', 'lesson-8'),
    oops('Your hooks have no order', words(`unordered_map<string, int> count;
string w;
while (cin >> w) count[w]++;
for (auto& [word, n] : count) cout << word << " " << n << "\\n";`, 'unordered_map'),
      'An unordered map is very fast, but it hangs the words up in any order it likes. The question wants them in alphabetical order.',
      'What does the word "unordered" tell you?', ['It promises no order', 'It sorts by itself', 'It is slower'],
      'It has a brother that always stays sorted. Take away one part of the name and think again.', 'lesson-8', 'unordered_map<'),
    oops('You read the whole line as one word', words(`map<string, int> count;
string w;
while (getline(cin, w)) count[w]++;
for (auto& [word, n] : count) cout << word << " " << n << "\\n";`),
      'getline takes everything up to the end of the line, spaces too. So "the cat the hat" is one single long word for you, and it comes 1 time.',
      'Which way of listening stops at every space?', ['cin with the two arrows', 'getline', 'cout'],
      'For whole sentences you take one, for single words the other. Here you want to count words.', 'lesson-input'),
    oops('You listen for only one word', words(`map<string, int> count;
string w;
cin >> w;
count[w]++;
for (auto& [word, n] : count) cout << word << " " << n << "\\n";`),
      'You read one time, so you only hear "the". The words cat and hat still wait, and nobody picks them up. And if there is no word at all, you count an empty one.',
      'Nobody tells you how many words come. How long do you listen?', ['As long as a word still comes', 'One time', 'Ten times'],
      'Reading a word is also a yes-or-no question for Robo: did it work? You can put that in a loop.', 'lesson-input'),
    oops('The last word is counted two times', words(`map<string, int> count;
string w;
while (!cin.eof()) {
  cin >> w;
  count[w]++;
}
for (auto& [word, n] : count) cout << word << " " << n << "\\n";`),
      'You ask "is it the end?" before you read. After "hat" there is still an invisible new line, so Robo says no. Then the reading fails, the old "hat" is still in the box, and you count it again.',
      'When do you know that no word is left?', ['When you try to read one and it does not work', 'Before you read', 'When the last word is read'],
      'So make the reading itself the question of your loop. Then you only count a word that really came.', 'lesson-input'),
    oops('Every word counts only one time', words(`map<string, int> count;
string w;
while (cin >> w) count[w] = 1;
for (auto& [word, n] : count) cout << word << " " << n << "\\n";`),
      'You put a 1 on the hook each time. When "the" comes again, you put a 1 there again. The hook forgets that there was a 1 before, so you never get to 2.',
      'The word comes for the second time. What happens with the number on its hook?', ['It gets one bigger', 'It becomes 1', 'It stays away'],
      'One = puts something new in the box. To count you have to use what is already there.', 'lesson-8'),
  ],
};
