// Typical wrong ways for the newer patterns: intervals, topological sort, union-find, trie.
import type { Mistake } from './types';

const S = (sig: string, body: string) => `class Solution {\npublic:\n  ${sig} {\n${body}\n  }\n};`;

const ROOMS = 'int rooms(vector<vector<int>>& t)', WHAT = 'vector<int> order(int n, vector<vector<int>>& rules)', DAYS = 'int days(int n, vector<vector<int>>& rules)';
const GROUPS = 'int groups(int n, vector<vector<int>>& friends)', ROAD = 'vector<int> extra(int n, vector<vector<int>>& roads)';
const STARTS = 'vector<int> countStarts(vector<string>& words, vector<string>& starts)', SHORT = 'vector<string> shorten(vector<string>& nicks, vector<string>& words)';

const lists = '    vector<int> starts, ends;\n    for (auto& x : t) { starts.push_back(x[0]); ends.push_back(x[1]); }\n';
const sorted = '    sort(starts.begin(), starts.end());\n    sort(ends.begin(), ends.end());\n';
const rules = '    vector<vector<int>> after(n);\n    vector<int> waits(n, 0);\n    for (auto& r : rules) {\n      after[r[0]].push_back(r[1]);\n      waits[r[1]]++;\n    }\n    queue<int> ready;\n';
const free = '    for (int i = 0; i < n; i++) if (waits[i] == 0) ready.push(i);\n';
const own = '    vector<int> boss(n);\n    for (int i = 0; i < n; i++) boss[i] = i;\n';
const find = '\n  }\n  int find(vector<int>& boss, int x) {\n    while (boss[x] != x) {\n      boss[x] = boss[boss[x]];\n      x = boss[x];\n    }\n    return x;';
const slowFind = '\n  }\n  int find(vector<int>& boss, int x) {\n    while (boss[x] != x) x = boss[x];\n    return x;';
const node = '    struct Node { Node* next[26] = {}; int count = 0; };\n    Node* root = new Node();\n';
const flag = '    struct Node { Node* next[26] = {}; bool flag = false; };\n    Node* root = new Node();\n';
const ask = "    vector<int> out;\n    for (string& s : starts) {\n      Node* at = root;\n      for (char c : s) if (at) at = at->next[c - 'a'];\n      out.push_back(at ? at->count : 0);\n    }\n    return out;";
const plant = "    for (string& n : nicks) {\n      Node* at = root;\n      for (char c : n) {\n        int k = c - 'a';\n        if (!at->next[k]) at->next[k] = new Node();\n        at = at->next[k];\n      }\n      at->flag = true;\n    }\n";

export const gymNew: Record<string, Mistake[]> = {
  rooms: [
    { name: 'A room is not free when one meeting just ended', lesson: 'lesson-3',
      code: S(ROOMS, lists + sorted + '    int gone = 0, busy = 0, best = 0;\n    for (int s : starts) {\n      while (ends[gone] < s) { gone++; busy--; }\n      busy++;\n      best = max(best, busy);\n    }\n    return best;'),
      sees: 'One meeting goes from 1 to 2, the next from 2 to 3. At 2 the first group walks out and the second walks in. Your code thinks the room is still taken at 2, so it opens a second one.',
      ask: { q: 'A meeting ends at 2 and another starts at 2. When you compare the end with the start, which cases mean "the room is free"?', a: ['The end is earlier, or exactly the same', 'Only if the end is earlier', 'Only if the end is later'], why: 'The question says: a meeting may start at the very moment another one ends. So "the same" belongs to "free". Look at the sign in your while.' } },
    { name: 'You say how many are there at the end', lesson: 'lesson-arrays',
      code: S(ROOMS, lists + sorted + '    int gone = 0, busy = 0;\n    for (int s : starts) {\n      while (ends[gone] <= s) { gone++; busy--; }\n      busy++;\n    }\n    return busy;'),
      sees: 'With [1,4] [2,5] [3,6] [9,10] three groups are there at 3. At 9 only one is there. You return the number from the last moment, 1. But you needed 3 rooms in the morning!',
      ask: { q: 'busy goes up and down all day. Which number of rooms do you have to rent?', a: ['The biggest number busy ever had', 'The number busy has in the evening', 'All the numbers of busy added together'], why: 'The fullest moment decides. So you need a second box that remembers the biggest one so far, just like when you look for the biggest toy.' } },
    { name: 'The starts and ends are not in order', lesson: 'lesson-sorting',
      code: S(ROOMS, lists + '    int gone = 0, busy = 0, best = 0;\n    for (int s : starts) {\n      while (ends[gone] <= s) { gone++; busy--; }\n      busy++;\n      best = max(best, busy);\n    }\n    return best;'),
      sees: 'The meetings come mixed up, like [5,6] [1,10] [2,3]. Your code walks through them as if time went 5, 1, 2. Time can not jump back! So it does not notice that one meeting was over before 5.',
      ask: { q: 'You walk through the day from morning to evening. What must be true for your two lists before you start?', a: ['Both go from early to late', 'Both are equally long', 'The longest meeting stands first'], why: 'You always look at the EARLIEST end that is left. That only works if the ends are in order, and the starts too.' } },
    { name: 'An empty day still gets a room', lesson: 'lesson-2',
      code: S(ROOMS, lists + sorted + '    int gone = 0, busy = 0, best = 1;\n    for (int s : starts) {\n      while (ends[gone] <= s) { gone++; busy--; }\n      busy++;\n      best = max(best, busy);\n    }\n    return best;'),
      sees: 'On a day without any meeting the loop never runs. So your start value comes out as the answer. You started with 1, and so you rent a room for nobody.',
      ask: { q: 'There are no meetings at all. What should best be, before you looked at anything?', a: ['0, because nobody needs a room yet', '1, because there is always one', 'The number of hours in a day'], why: 'A start value is the answer for "nothing seen yet". Try it out in your head: does it fit an empty list?' } },
  ],
  'what-first': [
    { name: 'Your arrows point the wrong way', lesson: 'lesson-graphs',
      code: S(WHAT, '    vector<vector<int>> after(n);\n    vector<int> waits(n, 0);\n    for (auto& r : rules) {\n      after[r[1]].push_back(r[0]);\n      waits[r[0]]++;\n    }\n    queue<int> ready;\n' + free + '    vector<int> out;\n    while (!ready.empty()) {\n      int job = ready.front(); ready.pop();\n      out.push_back(job);\n      for (int x : after[job]) {\n        waits[x]--;\n        if (waits[x] == 0) ready.push(x);\n      }\n    }\n    if ((int)out.size() < n) return {};\n    return out;'),
      sees: 'Your order comes out backward: 1, 3, 0, 2. It is right, but from the end to the start, like shoes first and then socks. You read the rule [a, b] the wrong way around.',
      ask: { q: 'The rule [2, 0] says: 2 must be done before 0. Who has to wait?', a: ['0 waits for 2', '2 waits for 0', 'Both wait for each other'], why: 'The second one in the rule waits. So the counter of the second one goes up, and it stands in the list of the first one.' } },
    { name: 'You hand in half a plan', lesson: 'lesson-graphs',
      code: S(WHAT, rules + free + '    vector<int> out;\n    while (!ready.empty()) {\n      int job = ready.front(); ready.pop();\n      out.push_back(job);\n      for (int x : after[job]) {\n        waits[x]--;\n        if (waits[x] == 0) ready.push(x);\n      }\n    }\n    return out;'),
      sees: 'With the rules [0,1] [1,2] [2,1] the jobs 1 and 2 wait for each other for ever. You do job 0, the line is empty, and you return [0]. But two jobs were never done!',
      ask: { q: 'Two jobs wait for each other. They never get into the line. How can you notice that at the end?', a: ['Fewer jobs are done than there are', 'The line is not empty', 'The same job stands in the answer twice'], why: 'Jobs in a circle never reach zero, so they are simply missing. Compare how many you did with how many there are.' } },
    { name: 'Only job 0 may begin', lesson: 'lesson-graphs',
      code: S(WHAT, rules + '    ready.push(0);\n    vector<int> out;\n    while (!ready.empty()) {\n      int job = ready.front(); ready.pop();\n      out.push_back(job);\n      for (int x : after[job]) {\n        waits[x]--;\n        if (waits[x] == 0) ready.push(x);\n      }\n    }\n    if ((int)out.size() < n) return {};\n    return out;'),
      sees: 'You put job 0 in the line and start. But with the rule [2,0], job 0 has to wait for 2! And nobody ever does 2, so it is missing at the end.',
      ask: { q: 'Which jobs may stand in the line at the very beginning?', a: ['Every job that waits for nobody', 'The job with the number 0', 'All jobs'], why: 'The number of a job says nothing. Look at the counters: a zero means free. There can be one, or many.' } },
    { name: 'Nobody crosses out the arrow', lesson: 'lesson-graphs',
      code: S(WHAT, rules + free + '    vector<int> out;\n    while (!ready.empty()) {\n      int job = ready.front(); ready.pop();\n      out.push_back(job);\n      for (int x : after[job])\n        if (waits[x] == 0) ready.push(x);\n    }\n    if ((int)out.size() < n) return {};\n    return out;'),
      sees: 'Job 2 is done. Job 0 waited only for it, so its counter was 1. But the counter still says 1, so job 0 never gets free. After the first round nothing happens any more.',
      ask: { q: 'You just finished a job. What changes for each job that was waiting for it?', a: ['It waits for one less', 'It waits for one more', 'Nothing changes'], why: 'The counter says how many it STILL waits for. Every finished job makes it smaller, and only then it is worth asking if it is zero.' } },
  ],
  'build-days': [
    { name: 'You count jobs, not days', lesson: 'lesson-bfs-dfs',
      code: S(DAYS, rules + free + '    int count = 0, done = 0;\n    while (!ready.empty()) {\n      count++;\n      int job = ready.front(); ready.pop();\n      done++;\n      for (int x : after[job]) {\n        waits[x]--;\n        if (waits[x] == 0) ready.push(x);\n      }\n    }\n    if (done < n) return -1;\n    return count;'),
      sees: 'Three jobs without rules can all be done on one day. You say 3. Your loop takes out ONE job and says "a day is over". But you have many helpers!',
      ask: { q: 'In the morning 3 jobs stand in the line. How many of them are done before the day is over?', a: ['All 3', 'Only the first one', 'As many as fit, nobody knows'], why: 'One day is one whole round: everybody who stands in the line in the morning. So a day needs its own small loop inside.' } },
    { name: 'The line changes while you count it', lesson: 'lesson-stack-queue',
      code: S(DAYS, rules + free + '    int count = 0, done = 0;\n    while (!ready.empty()) {\n      count++;\n      for (int i = 0; i < (int)ready.size(); i++) {\n        int job = ready.front(); ready.pop();\n        done++;\n        for (int x : after[job]) {\n          waits[x]--;\n          if (waits[x] == 0) ready.push(x);\n        }\n      }\n    }\n    if (done < n) return -1;\n    return count;'),
      sees: 'Three jobs stand in the line. You take one out: i is 1, and the size is 2. You take another: i is 2, and the size is 1. Stop! One is left over and gets its own day. Your loop asks for the size again and again, and it changes all the time.',
      ask: { q: 'When must you count how many jobs belong to today?', a: ['One time, before the day starts', 'After every job', 'In the evening'], why: 'While you work, jobs go out and new ones come in. Only the number from the morning is right for today. Write it in a box.' } },
    { name: 'Nobody notices the circle', lesson: 'lesson-graphs',
      code: S(DAYS, rules + free + '    int count = 0;\n    while (!ready.empty()) {\n      count++;\n      int today = ready.size();\n      while (today-- > 0) {\n        int job = ready.front(); ready.pop();\n        for (int x : after[job]) {\n          waits[x]--;\n          if (waits[x] == 0) ready.push(x);\n        }\n      }\n    }\n    return count;'),
      sees: 'With [0,1] [1,2] [2,1] you do job 0 on day 1, and then the line is empty. You say "done after 1 day". But 1 and 2 wait for each other and were never done.',
      ask: { q: 'The line is empty. How do you know if everything is really done?', a: ['I count each finished job and compare with n', 'An empty line always means done', 'I look if the last job is done'], why: 'An empty line only means: nobody is free. Jobs in a circle are stuck outside. A counter of finished jobs tells the truth.' } },
    { name: 'A job starts before all others are ready', lesson: 'lesson-graphs',
      code: S(DAYS, rules + '    vector<bool> seen(n, false);\n    for (int i = 0; i < n; i++) if (waits[i] == 0) { ready.push(i); seen[i] = true; }\n    int count = 0, done = 0;\n    while (!ready.empty()) {\n      count++;\n      int today = ready.size();\n      while (today-- > 0) {\n        int job = ready.front(); ready.pop();\n        done++;\n        for (int x : after[job]) {\n          if (!seen[x]) { seen[x] = true; ready.push(x); }\n        }\n      }\n    }\n    if (done < n) return -1;\n    return count;'),
      sees: 'With [0,1] [0,2] [1,2], job 2 needs both 0 and 1. As soon as 0 is done, you let 2 start. But 1 is not done yet! That is like putting on shoes when only one sock is on.',
      ask: { q: 'Job 2 waits for two jobs. One of them is done now. May job 2 go in the line?', a: ['No, first its counter must be 0', 'Yes, one is enough', 'Yes, if nobody has seen it before'], why: '"Seen" is right for finding a way through a maze. Here EVERYBODY it waits for must be done, and that is what the counter is for.' } },
  ],
  'friend-groups': [
    { name: 'Every friendship makes one group less', lesson: 'lesson-graphs',
      code: S(GROUPS, own + '    int count = n;\n    for (auto& f : friends) {\n      int a = find(boss, f[0]), b = find(boss, f[1]);\n      boss[a] = b;\n      count--;\n    }\n    return count;' + find),
      sees: 'With [0,1] [1,2] [2,0] all three are one group after two friendships. The third one joins nothing new. But you take away 1 again, and say 0 groups. Three children in no group at all?',
      ask: { q: 'Two children in the SAME group become friends. How many groups are there afterwards?', a: ['As many as before', 'One less', 'One more'], why: 'Only when two different groups become one, there is one less. So first compare the two bosses.' } },
    { name: 'You tie the children, not the bosses', lesson: 'lesson-graphs',
      code: S(GROUPS, own + '    int count = n;\n    for (auto& f : friends) {\n      int a = find(boss, f[0]), b = find(boss, f[1]);\n      if (a != b) {\n        boss[f[0]] = b;\n        count--;\n      }\n    }\n    return count;' + find),
      sees: '0 listens to 1. Now 0 meets 2, and you say "0 listens to 2". But then 0 has let go of 1! The old group is torn apart, and later 0 and 1 look like strangers.',
      ask: { q: 'Child 0 already listens to boss 1. Now this group joins the group of 2. Who has to listen to somebody new?', a: ['The boss of the group, 1', 'Child 0', 'Every child in the group'], why: 'If the boss listens to the new boss, everybody below comes along. If only a child changes, the others are left behind.' } },
    { name: 'You never take a shortcut', lesson: 'lesson-big-o',
      code: S(GROUPS, own + '    int count = n;\n    for (auto& f : friends) {\n      int a = find(boss, f[0]), b = find(boss, f[1]);\n      if (a != b) {\n        boss[a] = b;\n        count--;\n      }\n    }\n    return count;' + slowFind),
      sees: 'Your answers are right! But 0 listens to 1, 1 listens to 2, 2 listens to 3... With 100,000 children this gets one very long chain, and you walk all the way up again and again.',
      ask: { q: 'You just walked a long way up to the top boss. How is the next walk shorter?', a: ['Tie x closer to the top on the way', 'Walk down instead of up', 'Sort the children first'], why: 'You know something now that x did not know: somebody higher up. Write that into the box of x while you pass by.' } },
    { name: 'You only ask one step up', lesson: 'lesson-linked-list',
      code: S(GROUPS, own + '    int count = n;\n    for (auto& f : friends) {\n      int a = boss[f[0]], b = boss[f[1]];\n      if (a != b) {\n        boss[a] = b;\n        count--;\n      }\n    }\n    return count;'),
      sees: '0 listens to 1, and 1 listens to 2. You ask 0: "Who is your boss?" and hear 1. But the real boss is 2! So 0 and 2 look like strangers, although they are one group.',
      ask: { q: 'How do you know that you have reached the real boss?', a: ['A real boss listens only to itself', 'It is the first one I ask', 'It has the biggest number'], why: 'Everybody else listens to somebody. So go on asking, step by step, like in a linked list, until somebody says: I am my own boss.' } },
  ],
  'extra-road': [
    { name: 'A town with a road is not always connected', lesson: 'lesson-graphs',
      code: S(ROAD, '    vector<bool> seen(n, false);\n    for (auto& r : roads) {\n      if (seen[r[0]] && seen[r[1]]) return r;\n      seen[r[0]] = true;\n      seen[r[1]] = true;\n    }\n    return {};'),
      sees: 'With [0,1] [2,3] [1,2]: town 1 has a road, and town 2 has a road. So you call [1,2] extra. But 0 and 1 are on one island, 2 and 3 on another. This road is the only bridge!',
      ask: { q: 'Town 1 and town 2 both have a road already. What do you still have to know?', a: ['If they belong to the same group', 'How many roads each one has', 'Which town has the smaller number'], why: '"Has a road" is not "can reach the other". For that you ask who the boss of each group is.' } },
    { name: 'You return the last one, not the first', lesson: 'lesson-functions-2',
      code: S(ROAD, own + '    vector<int> found;\n    for (auto& r : roads) {\n      int a = find(boss, r[0]), b = find(boss, r[1]);\n      if (a == b) found = r;\n      boss[a] = b;\n    }\n    return found;' + find),
      sees: 'When two roads are extra, like [2,0] and later [3,0], you write down the first one, and then the second one on top of it. At the end only the last one is left. The question wants the first.',
      ask: { q: 'You found the first extra road. What is there left to do?', a: ['Nothing, I can give the answer at once', 'Look at the other roads, too', 'Take the road off the map'], why: 'The word is "first". As soon as you have it, no later road can change the answer.' } },
    { name: 'You only ask one step up', lesson: 'lesson-linked-list',
      code: S(ROAD, own + '    for (auto& r : roads) {\n      int a = boss[r[0]], b = boss[r[1]];\n      if (a == b) return r;\n      boss[a] = b;\n    }\n    return {};'),
      sees: '0 listens to 1, and 1 listens to 2. For the road [0,2] you ask 0 and hear 1. You ask 2 and hear 2. Not the same, so you think they are strangers. But 1 is not the real boss!',
      ask: { q: 'How far up do you have to ask?', a: ['Until somebody is their own boss', 'Exactly one step', 'Exactly two steps'], why: 'Groups grow, and so do the ways to the top. Only somebody who listens to nobody else is the real boss.' } },
    { name: 'You tie the towns, not the bosses', lesson: 'lesson-graphs',
      code: S(ROAD, own + '    for (auto& r : roads) {\n      int a = find(boss, r[0]), b = find(boss, r[1]);\n      if (a == b) return r;\n      boss[r[0]] = b;\n    }\n    return {};' + find),
      sees: 'With [0,1] [0,2] [1,2]: first 0 listens to 1. Then you change it, and 0 listens to 2. Now 1 is all alone again, although there is a road from 0 to 1. So you miss the extra road.',
      ask: { q: 'Two groups become one. Whose box do you change, so that nobody gets lost?', a: ['The box of one of the two bosses', 'The box of the town at the road', 'The boxes of both towns'], why: 'The boss takes the whole group along. A town that changes alone leaves its old friends behind.' } },
  ],
  'word-starts': [
    { name: 'You count one step too early', lesson: 'lesson-linked-list',
      code: S(STARTS, node + "    for (string& w : words) {\n      Node* at = root;\n      for (char c : w) {\n        int k = c - 'a';\n        if (!at->next[k]) at->next[k] = new Node();\n        at->count++;\n        at = at->next[k];\n      }\n    }\n" + ask),
      sees: 'For the word "go" you add 1 at the root, and then you step to g. You add 1 at g, and step to o. The o gets nothing! So "how many start with go" says 0.',
      ask: { q: 'The counter at the letter o should mean "so many words came by here". When do you add 1?', a: ['After I stepped onto the letter', 'Before I step onto the letter', 'Only at the root'], why: 'You put your mark where you stand. First go there, then add. Look at the order of your two lines.' } },
    { name: 'You build a new way over the old one', lesson: 'lesson-pointers',
      code: S(STARTS, node + "    for (string& w : words) {\n      Node* at = root;\n      for (char c : w) {\n        int k = c - 'a';\n        at->next[k] = new Node();\n        at = at->next[k];\n        at->count++;\n      }\n    }\n" + ask),
      sees: '"car" builds a way for c. Then "card" comes and builds a NEW way for c. The old one, with everything below it, is lost. At the end only the last word with c is still there.',
      ask: { q: 'You want to go to c, and there is already a way. What do you do?', a: ['Use the way that is there', 'Build a new one, to be safe', 'Start again at the root'], why: 'Sharing the way is the whole trick of this tree. You only build when there is nothing: look first.' } },
    { name: 'You count only whole words', lesson: 'lesson-4',
      code: S(STARTS, node + "    for (string& w : words) {\n      Node* at = root;\n      for (char c : w) {\n        int k = c - 'a';\n        if (!at->next[k]) at->next[k] = new Node();\n        at = at->next[k];\n      }\n      at->count++;\n    }\n" + ask),
      sees: 'Only the last letter of each word gets a 1. The question "how many start with ca" looks at the a, and there is a 0, because no word ENDS there.',
      ask: { q: 'The word "cat" walks c, a, t. For which starts must it be counted?', a: ['For c, for ca and for cat', 'Only for cat', 'Only for c'], why: 'It begins with all three. So it leaves a mark at every step on the way, not only at the end. In or after the loop: that is the difference.' } },
    { name: 'The way ends, but you still give a number', lesson: 'lesson-pointers',
      code: S(STARTS, node + "    for (string& w : words) {\n      Node* at = root;\n      for (char c : w) {\n        int k = c - 'a';\n        if (!at->next[k]) at->next[k] = new Node();\n        at = at->next[k];\n        at->count++;\n      }\n    }\n    vector<int> out;\n    for (string& s : starts) {\n      Node* at = root;\n      for (char c : s) {\n        if (!at->next[c - 'a']) break;\n        at = at->next[c - 'a'];\n      }\n      out.push_back(at->count);\n    }\n    return out;"),
      sees: 'You ask for "cow". There is a c, but no o after it. You stop at c and read its number: 3. But these three words start with c, not with cow!',
      ask: { q: 'There is no way for the next letter. What does that tell you?', a: ['No word begins like this, so 0', 'The number here is the answer', 'I have to skip this letter'], why: 'Only if you could walk ALL letters, the number at the end counts. Think about how you remember that you had to stop.' } },
  ],
  'short-names': [
    { name: 'You take the longest nickname', lesson: 'lesson-control-2',
      code: S(SHORT, flag + plant + "    vector<string> out;\n    for (string w : words) {\n      Node* at = root;\n      string best = w;\n      for (int i = 0; i < (int)w.size(); i++) {\n        at = at->next[w[i] - 'a'];\n        if (!at) break;\n        if (at->flag) best = w.substr(0, i + 1);\n      }\n      out.push_back(best);\n    }\n    return out;"),
      sees: 'For "aaab" there are the nicknames a, aa and aaa. You find a, and then you walk on. aa overwrites it, and then aaa. At the end you have the longest one.',
      ask: { q: 'You walk down from the first letter and meet a flag. Can there be a shorter nickname further down?', a: ['No, further down they only get longer', 'Yes, maybe', 'Only if the word is long'], why: 'Each step adds a letter. So the first flag is already the shortest, and you can stop walking.' } },
    { name: 'A way is not yet a nickname', lesson: 'lesson-trees',
      code: S(SHORT, flag + plant + "    vector<string> out;\n    for (string w : words) {\n      Node* at = root;\n      int i = 0;\n      while (i < (int)w.size() && at->next[w[i] - 'a']) {\n        at = at->next[w[i] - 'a'];\n        i++;\n      }\n      if (i > 0) w = w.substr(0, i);\n      out.push_back(w);\n    }\n    return out;"),
      sees: 'The only nickname is "cattle". For "catfish" you walk c, a, t, and then the way ends. You cut there and say "cat". But nobody ever gave you the nickname "cat"!',
      ask: { q: 'You stand at the t of c, a, t. How do you know if "cat" is a nickname, or only a part of a longer one?', a: ['By the flag that marks an end', 'By the ways that go on from here', 'By the number of letters'], why: 'Every nickname leaves a flag where it ends. No flag, no nickname, no matter how far you came.' } },
    { name: 'Words without a nickname get lost', lesson: 'lesson-4',
      code: S(SHORT, flag + plant + "    vector<string> out;\n    for (string w : words) {\n      Node* at = root;\n      for (int i = 0; i < (int)w.size(); i++) {\n        at = at->next[w[i] - 'a'];\n        if (!at) break;\n        if (at->flag) { out.push_back(w.substr(0, i + 1)); break; }\n      }\n    }\n    return out;"),
      sees: 'You write a word in the answer only when you meet a flag. "was" has no nickname, so it never gets written down. Four words went in, but only three come out.',
      ask: { q: 'How long is the new list compared to the old one?', a: ['Always the same', 'Shorter, if a word has no nickname', 'As long as the list of nicknames'], why: 'Every word comes out: either cut, or as it was. So the writing down has to happen for every word, no matter what the walk found.' } },
    { name: 'Every letter gets a flag', lesson: 'lesson-4',
      code: S(SHORT, flag + "    for (string& n : nicks) {\n      Node* at = root;\n      for (char c : n) {\n        int k = c - 'a';\n        if (!at->next[k]) at->next[k] = new Node();\n        at = at->next[k];\n        at->flag = true;\n      }\n    }\n    vector<string> out;\n    for (string w : words) {\n      Node* at = root;\n      for (int i = 0; i < (int)w.size(); i++) {\n        at = at->next[w[i] - 'a'];\n        if (!at) break;\n        if (at->flag) { w = w.substr(0, i + 1); break; }\n      }\n      out.push_back(w);\n    }\n    return out;"),
      sees: 'When you put in "cat", you put a flag at c, at a and at t. Then "cattle" comes, meets the flag at c at once, and becomes "c". But "c" was never a nickname.',
      ask: { q: 'You put the nickname "cat" into the tree. Where does its flag belong?', a: ['Only at the t', 'At c, a and t', 'At the root'], why: 'The flag says "a nickname ENDS here". That is true for one place only. So does that line belong inside the loop, or after it?' } },
  ],
};
