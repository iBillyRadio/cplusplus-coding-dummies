// Binary search, linked lists, trees, graphs.
import type { Mistake } from './types';
import { inClass, oops } from './make';

const find = inClass('int find(vector<int>& v, int target)');
const slowest = inClass('int slowest(vector<int>& piles, int h)');
const reverse = inClass('ListNode* reverse(ListNode* head)');
const circle = inClass('bool hasCircle(ListNode* head)');
const depth = inClass('int depth(TreeNode* root)');
const bst = inClass('bool isBST(TreeNode* n, long long low = LLONG_MIN, long long high = LLONG_MAX)');
const levels = inClass('vector<vector<int>> floors(TreeNode* root)');
const islands = inClass('int islands(vector<string>& g)');
const maze = inClass('int steps(vector<string>& g)');

const flood = (test: string, mark: string, ways: string) => islands(`int count = 0;
for (int r = 0; r < (int)g.size(); r++)
  for (int c = 0; c < (int)g[0].size(); c++)
    if (g[r][c] == '1') { count++; sink(g, r, c); }
return count;
}
void sink(vector<string>& g, int r, int c) {
  if (${test}) return;
${mark}  ${ways}`);
const EDGES = "r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()", FOUR = 'sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);';

const water = (o: { first?: string; empty?: string; dirs?: string; n?: number; test?: string; end?: string }) => maze(`int H = g.size(), W = g[0].size();
vector<vector<int>> dist(H, vector<int>(W, ${o.empty ?? '-1'}));
queue<pair<int,int>> q;
q.push({0, 0});
dist[0][0] = ${o.first ?? '0'};
${o.dirs ?? 'int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};'}
while (!q.empty()) {
  auto [r, c] = q.front(); q.pop();
  for (int k = 0; k < ${o.n ?? 4}; k++) {
    int a = r + dr[k], b = c + dc[k];
    if (${o.test ?? "a < 0 || b < 0 || a >= H || b >= W || g[a][b] == '#' || dist[a][b] != -1"}) continue;
    dist[a][b] = dist[r][c] + 1;
    q.push({a, b});
  }
}
return dist[H - 1][W - 1];`);

export const gymB: Record<string, Mistake[]> = {
  find: [
    oops('You stop when one box is left', find(`int L = 0, R = (int)v.size() - 1;
while (L < R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return mid;
  if (v[mid] < target) L = mid + 1;
  else R = mid - 1;
}
return -1;`),
      'When both fingers stand on the same box, your loop ends. But nobody has looked into this last box! In [7] you look for 7, there is only one box, and you say -1.',
      'Both fingers point to the same box. How many boxes are still possible?', ['One, and you have to look at it', 'None', 'Two'],
      'The search is only over when the fingers have walked past each other. Look at the sign in your while.', 'lesson-binary-search'),
    oops('You keep the middle, so you never get done', find(`int L = 0, R = (int)v.size() - 1;
while (L <= R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return mid;
  if (v[mid] < target) L = mid;
  else R = mid;
}
return -1;`),
      'You looked at the middle and it is wrong. But you keep it in the game. When only one or two boxes are left, the middle is the same again and again, and Robo runs in circles for ever.',
      'You looked at the middle box and it was not the right one. Is it still possible?', ['No, so step past it', 'Yes, look again later', 'Only if the row is long'],
      'Each round must throw away at least one box, the one you just looked at. Then the search always ends.', 'lesson-binary-search'),
    oops('You throw away the wrong half', find(`int L = 0, R = (int)v.size() - 1;
while (L <= R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return mid;
  if (v[mid] < target) R = mid - 1;
  else L = mid + 1;
}
return -1;`),
      'You look for 6 in [1, 4, 6, 9]. The middle is 4, that is too small. Then you go left, where the numbers are even smaller.',
      'The middle is smaller than what you look for. On which side can it be?', ['On the right', 'On the left', 'On both sides'],
      'It is the game "higher, lower". Robo says "higher!", so everything on the left can go. Which finger has to move then?', 'lesson-binary-search'),
    oops('Your right finger stands behind the row', find(`int L = 0, R = v.size();
while (L <= R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return mid;
  if (v[mid] < target) L = mid + 1;
  else R = mid - 1;
}
return -1;`),
      'The row [1, 4, 6, 9] has 4 boxes, but the last one has the number 3. Your right finger starts at 4, where there is no box. With an empty row you look right into the nothing, and it breaks.',
      'A row has 4 boxes. Which number does the last one have?', ['3', '4', '5'],
      'We count from 0. So the last number is always a little smaller than the size.', 'lesson-arrays'),
    oops('Not found, but you still name a place', find(`int L = 0, R = (int)v.size() - 1;
while (L <= R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return mid;
  if (v[mid] < target) L = mid + 1;
  else R = mid - 1;
}
return L;`),
      'You look for 5 in [1, 4, 6, 9]. It is not there. But you give back the place where the search ended, and that is 2. The one who asked now thinks the 5 is on place 2.',
      'What does the question want when the number is not there?', ['A special sign for "not here"', 'The nearest place', 'The last place'],
      'Read the question again, it says exactly which number means "not here". When the loop is over, you know that for sure.', 'lesson-binary-search'),
    oops('You say the number, not its place', find(`int L = 0, R = (int)v.size() - 1;
while (L <= R) {
  int mid = L + (R - L) / 2;
  if (v[mid] == target) return v[mid];
  if (v[mid] < target) L = mid + 1;
  else R = mid - 1;
}
return -1;`),
      'You found it! But then you give back what is IN the box. "Where is the 6?" and you answer "6". The right answer is 2, the place.',
      'Which box of yours holds the place you are looking at?', ['The one with the middle', 'The one with the target', 'The row itself'],
      'The name of the row with [ ] opens a box and takes out the number. The place is what you put between the [ ].', 'lesson-arrays'),
  ],
  slowest: [
    oops('You forget the last little rest of a pile', slowest(`int L = 1, R = *max_element(piles.begin(), piles.end());
while (L < R) {
  int mid = L + (R - L) / 2;
  long long hours = 0;
  for (int p : piles) hours += p / mid;
  if (hours <= h) R = mid;
  else L = mid + 1;
}
return L;`),
      'A pile with 7 bananas at speed 4: Robo says 7 / 4 is 1. But after one hour 3 bananas are still there, and they need one more hour. So you think you are faster than you are.',
      '7 bananas, 4 each hour. How many hours do you need?', ['2', '1', '3'],
      'Robo always rounds down when it shares whole numbers. Here you have to round UP. Think about what you can add before you share.', 'lesson-math'),
    oops('Right, but too slow: you try every speed', slowest(`int s = 1;
while (true) {
  long long hours = 0;
  for (int p : piles) hours += (p + (long long)s - 1) / s;
  if (hours <= h) return s;
  s++;
}`),
      'You try speed 1, then 2, then 3. Your answer is right. But with a pile of 1,000,000,000 bananas you need 500 million tries before one works.',
      'Speed 6 is fast enough. What do you know about 7, 8 and 9?', ['They work, too', 'They could be too slow', 'Nothing'],
      'So the speeds are in order: first all that are too slow, then all that work. In something that is in order you can search with halves.', 'lesson-big-o'),
    oops('You go to the wrong side', slowest(`int L = 1, R = *max_element(piles.begin(), piles.end());
while (L < R) {
  int mid = L + (R - L) / 2;
  long long hours = 0;
  for (int p : piles) hours += (p + (long long)mid - 1) / mid;
  if (hours <= h) L = mid + 1;
  else R = mid;
}
return L;`),
      'This speed is fast enough, and then you look for an even FASTER one. But the question wants the slowest speed that still works.',
      'Speed 6 works. Where can a better answer be?', ['At 6 or lower', 'Only above 6', 'Nowhere'],
      'Better means slower here. So keep this one and look at the lower half.', 'lesson-binary-search'),
    oops('You share all bananas by all hours', slowest(`long long all = 0;
for (int p : piles) all += p;
return (all + h - 1) / h;`),
      'You put all bananas on one big pile. But in one hour you may eat from ONE pile only. For [30, 11, 23, 4, 20] in 5 hours you say 18. Then the pile with 30 needs two hours, and you are late.',
      'A pile is empty after half an hour. What do you do with the rest of the hour?', ['Nothing, you wait for the next hour', 'You start the next pile', 'You go faster'],
      'So each pile needs its own whole hours. Try one speed, count the hours for each pile, and then look if it is enough.', 'lesson-math'),
    oops('You throw away an answer that works', slowest(`int L = 1, R = *max_element(piles.begin(), piles.end());
while (L < R) {
  int mid = L + (R - L) / 2;
  long long hours = 0;
  for (int p : piles) hours += (p + (long long)mid - 1) / mid;
  if (hours <= h) R = mid - 1;
  else L = mid + 1;
}
return L;`),
      'The middle works, and you put your right finger one place below it. So this speed is out of the game. With [4] in 2 hours speed 2 works and is the best one, but you threw it away and say 1.',
      'This speed works. Could it be the final answer?', ['Yes, so it has to stay in the game', 'No, never', 'Only if it is 1'],
      'When you look for one exact number, the middle can go. When you look for the smallest that works, a working middle must stay.', 'lesson-binary-search'),
    oops('Exactly in time is too late for you', slowest(`int L = 1, R = *max_element(piles.begin(), piles.end());
while (L < R) {
  int mid = L + (R - L) / 2;
  long long hours = 0;
  for (int p : piles) hours += (p + (long long)mid - 1) / mid;
  if (hours < h) R = mid;
  else L = mid + 1;
}
return L;`),
      'You have 8 hours. A speed that needs exactly 8 hours is fine. But you only take it if it needs less than 8. So your answer is too fast.',
      'You have 8 hours and you need 8 hours. Are you done in time?', ['Yes, just in time', 'No, too late', 'Only with luck'],
      '"Within 8 hours" means 8 is still good. Look at the sign where you compare the hours.', 'lesson-3'),
  ],
  'reverse-list': [
    oops('You give back the empty note', reverse(`ListNode* prev = nullptr;
ListNode* curr = head;
while (curr) {
  ListNode* after = curr->next;
  curr->next = prev;
  prev = curr;
  curr = after;
}
return curr;`),
      'You turned every arrow the right way. But the loop only ends when curr points to nothing. And exactly this nothing is what you give back. The whole turned train stands there and nobody knows where.',
      'The loop is over. Which helper stands on the last wagon?', ['The one that walks one step behind', 'The one that ran out of the train', 'The old head'],
      'The last wagon is the new front. One of your helpers was always one step behind, so it stands there now.', 'lesson-linked-list'),
    oops('You give back the old front', reverse(`ListNode* prev = nullptr;
ListNode* curr = head;
while (curr) {
  ListNode* after = curr->next;
  curr->next = prev;
  prev = curr;
  curr = after;
}
return head;`),
      'You turned the train around: 3, 2, 1. But head still stands on wagon 1, and that is the END now. If you start walking there, you see only the 1.',
      'The train is turned around. What is the old first wagon now?', ['The last one', 'Still the first one', 'Gone'],
      'You need the wagon that was last before. Who stands there when the loop is over?', 'lesson-linked-list', 'returnhead;'),
    oops('You lose the rest of the train', reverse(`ListNode* prev = nullptr;
ListNode* curr = head;
while (curr) {
  curr->next = prev;
  prev = curr;
  curr = curr->next;
}
return prev;`),
      'You turn the arrow of wagon 1, and then you want to walk on along this arrow. But it points backward now! Wagons 2 and 3 roll away, and you only have the 1.',
      'What do you have to do before you turn an arrow?', ['Remember who comes after', 'Take the wagon out', 'Count the wagons'],
      'After turning, nobody knows the way forward any more. So you need a third helper that keeps it.', 'lesson-linked-list', 'curr=curr->next;'),
    oops('You remember too late', reverse(`ListNode* prev = nullptr;
ListNode* curr = head;
while (curr) {
  curr->next = prev;
  ListNode* after = curr->next;
  prev = curr;
  curr = after;
}
return prev;`),
      'You have a helper called after, very good. But you turn the arrow first and look at it second. Then after shows backward, and the rest of the train is lost.',
      'When is the old way forward still written on the wagon?', ['Before you turn the arrow', 'After you turn the arrow', 'Always'],
      'It is like writing down an address before you erase it. You have all the right lines, only their order is wrong.', 'lesson-linked-list', 'curr->next=prev;ListNode\\*\\w+=curr->next'),
    oops('Your train goes in a circle at the end', reverse(`ListNode* prev = head;
ListNode* curr = head;
while (curr) {
  ListNode* after = curr->next;
  curr->next = prev;
  prev = curr;
  curr = after;
}
return prev;`),
      'Your first helper starts on wagon 1. So wagon 1 gets an arrow to itself! If you walk the new train you hear 3, 2, 1, 1, 1, 1 and it never ends.',
      'Wagon 1 is the last one at the end. Whose hand should it hold?', ['Nobody', 'Its own', 'The hand of wagon 3'],
      'There is nobody before the first wagon. So what should the "before" helper hold when you start?', 'lesson-pointers'),
    oops('You stop at the last wagon', reverse(`ListNode* prev = nullptr;
ListNode* curr = head;
while (curr->next) {
  ListNode* after = curr->next;
  curr->next = prev;
  prev = curr;
  curr = after;
}
return prev;`),
      'You ask if there is somebody after this wagon. The last wagon has nobody after it, so the loop ends and its arrow is never turned. You get 2, 1 and the 3 is missing. An empty train even breaks your code.',
      'How long do you have to go on?', ['As long as you stand on a wagon', 'As long as there is one more after you', 'Exactly three times'],
      'Also the last wagon has an arrow to turn. And if there is no wagon at all, you should not even begin.', 'lesson-linked-list'),
  ],
  circle: [
    oops('The rabbit jumps into the nothing', circle(`ListNode* slow = head;
ListNode* fast = head;
while (fast) {
  slow = slow->next;
  fast = fast->next->next;
  if (slow == fast) return true;
}
return false;`),
      'The rabbit takes two steps at once. You only ask if the rabbit stands on a wagon. With 3 wagons it stands on the last one, the first step goes to nothing, and the second step breaks.',
      'What must be there so that the rabbit can jump two steps?', ['Its own wagon and the next one', 'Only its own wagon', 'The first wagon'],
      'Two steps need two questions. And the order counts: first ask for the near one, then for the far one.', 'lesson-linked-list'),
    oops('They meet before the race begins', circle(`ListNode* slow = head;
ListNode* fast = head;
while (fast && fast->next) {
  if (slow == fast) return true;
  slow = slow->next;
  fast = fast->next->next;
}
return false;`),
      'Turtle and rabbit both start on the first wagon. You compare them right away, they stand together, and you shout "circle!". You say that for nearly every train.',
      'When does a meeting really prove that there is a circle?', ['When both have run already', 'At the start', 'When the rabbit is at the end'],
      'At the start they are always together. So let them move first in each round, and ask after that.', 'lesson-linked-list', 'if\\(slow==fast\\)returntrue;slow='),
    oops('Your rabbit is as slow as the turtle', circle(`ListNode* slow = head;
ListNode* fast = head;
while (fast && fast->next) {
  slow = slow->next;
  fast = fast->next;
  if (slow == fast) return true;
}
return false;`),
      'Both take one step in each round. So they are always on the same wagon, and you always say "circle". Even 1, 2, 3, 4 is a circle for you.',
      'Why does the rabbit catch the turtle in a circle?', ['It gets one step closer in every round', 'It starts first', 'It waits at the start'],
      'The rabbit has to be faster, or a meeting means nothing at all.', 'lesson-linked-list', 'fast=fast->next;'),
    oops('You compare the numbers, not the wagons', circle(`ListNode* slow = head;
ListNode* fast = head;
while (fast && fast->next) {
  slow = slow->next;
  fast = fast->next->next;
  if (fast && slow->val == fast->val) return true;
}
return false;`),
      'You ask if both wagons carry the same number. But two different wagons can both carry a 7. In [7, 7, 7, 7] there is no circle, and you say there is one.',
      'What does it mean that turtle and rabbit meet?', ['They stand on the very same wagon', 'Their wagons carry the same number', 'They stand side by side'],
      'A pointer is an address. Two notes with the same address mean the same house. What stands in the house does not matter.', 'lesson-pointers'),
    oops('You wait for the first wagon to come again', circle(`if (!head) return false;
ListNode* curr = head->next;
while (curr) {
  if (curr == head) return true;
  curr = curr->next;
}
return false;`),
      'You walk until you see the first wagon again. But the circle can begin later: 1, 2, 3 and back to 2. Then you run 2, 3, 2, 3 for ever and never see the 1.',
      'To which wagon can the last one point back?', ['To any wagon', 'Only to the first one', 'Only to the one before it'],
      'You can not know where the circle begins. But a faster friend on the same track will find you anywhere.', 'lesson-linked-list'),
    oops('You give up after the first round', circle(`ListNode* slow = head;
ListNode* fast = head;
while (fast && fast->next) {
  slow = slow->next;
  fast = fast->next->next;
  if (slow == fast) return true;
  else return false;
}
return false;`),
      'After one round they have not met, and you already say "no circle". But the rabbit often needs a few rounds to catch the turtle.',
      'When do you know for sure that there is no circle?', ['When the rabbit comes to the end', 'When they do not meet at once', 'After three rounds'],
      'A track with an end is no circle. As long as the rabbit can still run, you have to wait with the no.', 'lesson-6'),
  ],
  depth: [
    oops('You take the shorter side', depth(`if (!root) return 0;
return 1 + min(depth(root->left), depth(root->right));`),
      'You ask both children and keep the SMALLER answer. In [3, 9, 20, -, -, 15, 7] the left side has 1 floor and the right side has 2. You take the 1, and the deepest floor is lost.',
      'A house has a low part and a high part. How high is the house?', ['As high as its highest part', 'As high as its lowest part', 'Both parts together'],
      'The question wants the LONGEST way down. So which of the two answers do you keep?', 'lesson-trees'),
    oops('Nobody counts themselves', depth(`if (!root) return 0;
return max(depth(root->left), depth(root->right));`),
      'The empty places say 0. The node above takes the bigger of 0 and 0, that is 0, and passes it up. So the whole tree says 0, because no one ever adds a floor.',
      'Your two children have told you their depth. What is yours?', ['The bigger one, and me on top', 'Just the bigger one', 'The two together'],
      'You are a floor of your own! Every node has to add itself.', 'lesson-recursion'),
    oops('You count all nodes, not the floors', depth(`if (!root) return 0;
return 1 + depth(root->left) + depth(root->right);`),
      'You add the left side AND the right side. That is how many nodes the tree has: 5. But floors that lie side by side are only one floor. The tree has 3.',
      'Left has 1 floor, right has 2 floors, and you stand on top. How many floors?', ['3', '4', '2'],
      'Two parts side by side do not make the house higher. Only the higher one counts.', 'lesson-trees'),
    oops('You only walk down on the left', depth(`if (!root) return 0;
return 1 + depth(root->left);`),
      'You ask only the left child. In [1, -, 2] there is nobody on the left, but there is a 2 on the right. You never look there.',
      'On which side can the deepest node be?', ['On both sides, so ask both', 'Always on the left', 'Always on the right'],
      'A tree node has two children. A good tree answer nearly always needs both of them.', 'lesson-trees'),
    oops('Your empty tree has a floor', depth(`if (!root) return 1;
return 1 + max(depth(root->left), depth(root->right));`),
      'You say 1 when there is nobody. So below every leaf you count one more floor that is not there. A tree with 3 floors gets 4.',
      'There is no tree at all. How many floors does it have?', ['0', '1', 'That is a mistake'],
      'The smallest question gives the start value for all the others. If it is wrong by 1, everything is wrong by 1.', 'lesson-recursion'),
    oops('You forget that the tree can be empty', depth(`if (!root->left && !root->right) return 1;
int a = root->left ? depth(root->left) : 0;
int b = root->right ? depth(root->right) : 0;
return 1 + max(a, b);`),
      'You start by asking the root for its children. But if there is no tree, root is an empty note. You ask nobody for the way, and it breaks.',
      'What should be the very first question in a tree function?', ['Is there a node here at all?', 'Is there a left child?', 'Is it a leaf?'],
      'If you ask this first, the empty tree is safe. And you do not need the special case for a leaf any more.', 'lesson-pointers'),
  ],
  'is-bst': [
    oops('You only look at parent and child', bst(`if (!n) return true;
if (n->left && n->left->val >= n->val) return false;
if (n->right && n->right->val <= n->val) return false;
return isBST(n->left) && isBST(n->right);`),
      'In [5, 1, 8, -, -, 4, 9] the 4 is left of 8, and that looks fine. But the 4 stands on the right side of 5, where everybody must be bigger than 5. You did not see that.',
      'Who has a rule for a node deep down in the tree?', ['Everybody above it', 'Only its parent', 'Only the root'],
      'Nearly everyone makes this mistake once. A child must get the rules of all its grandparents, too: not lower than this, not higher than that.', 'lesson-bst'),
    oops('Twins are allowed in your tree', bst(`if (!n) return true;
if (n->val < low || n->val > high) return false;
return isBST(n->left, low, n->val) && isBST(n->right, n->val, high);`),
      'In [2, 2] the left child is as big as its parent. The question says "strictly smaller", so the same number is not allowed. You let it pass.',
      'The fence is at 2. May the number 2 go through?', ['No, it has to be really smaller or bigger', 'Yes', 'Only on the left'],
      'Strictly is a little word with a big meaning: the same number is already wrong.', 'lesson-3'),
    oops('Your fences are too low for the biggest number', bst(`return check(n, INT_MIN, INT_MAX);
}
bool check(TreeNode* n, int low, int high) {
  if (!n) return true;
  if (n->val <= low || n->val >= high) return false;
  return check(n->left, low, n->val) && check(n->right, n->val, high);`),
      'You start with the smallest and the biggest int as fences. But a node may hold exactly the biggest int. Then it touches your fence, and you say no to a good tree.',
      'What kind of start fence is safe?', ['One that no node can ever reach', 'The biggest int', '0'],
      'There is a bigger kind of number box in C++. Its ends lie far outside of everything that fits into an int.', 'lesson-2'),
    oops('One good side is enough for you', bst(`if (!n) return true;
if (n->val <= low || n->val >= high) return false;
return isBST(n->left, low, n->val) || isBST(n->right, n->val, high);`),
      'You ask the left side OR the right side. In [5, 1, 8, -, -, 4, 9] the left side is fine, so you say yes and do not even listen to the right side.',
      'When is the whole tree right?', ['When both sides are right', 'When one side is right', 'When the root is right'],
      'One rotten side makes the whole tree wrong. Which of the two signs means "and"?', 'lesson-3'),
    oops('You give the fences to the wrong child', bst(`if (!n) return true;
if (n->val <= low || n->val >= high) return false;
return isBST(n->left, n->val, high) && isBST(n->right, low, n->val);`),
      'You tell the left child: be bigger than me. And the right one: be smaller. That is the wrong way around, so even the good tree [2, 1, 3] gets a no.',
      'You go to the left child. Which fence is new?', ['The upper one: it must stay below me', 'The lower one: it must stay above me', 'None'],
      'Small left, big right. Going left puts a new roof over you. Going right puts a new floor under you.', 'lesson-bst'),
  ],
  levels: [
    oops('Your floor grows while you count it', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
  vector<int> floor;
  for (int i = 0; i < (int)q.size(); i++) {
    TreeNode* t = q.front(); q.pop();
    floor.push_back(t->val);
    if (t->left) q.push(t->left);
    if (t->right) q.push(t->right);
  }
  all.push_back(floor);
}
return all;`),
      'You ask in every step how long the line is. But while you work, people leave in front and children join at the back. So the number changes all the time, and the floors get mixed up.',
      'When does the line hold exactly the people of one floor?', ['Before you take out the first one', 'In the middle of the work', 'After the children joined'],
      'Count one time, write the number down, and then do exactly that many. The children wait for the next round.', 'lesson-bfs-dfs'),
    oops('Every node gets its own floor', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
  TreeNode* t = q.front(); q.pop();
  all.push_back({t->val});
  if (t->left) q.push(t->left);
  if (t->right) q.push(t->right);
}
return all;`),
      'The order is right: 3, 9, 20, 15, 7. But 9 and 20 live on the same floor and should stand in one row. You make a new row for each one.',
      'At the start of a floor, what does the length of the line tell you?', ['How many live on this floor', 'How many floors there are', 'How big the numbers are'],
      'If you know how many belong together, you can take exactly that many out before you close the row.', 'lesson-bfs-dfs'),
    oops('You put an empty note in the line', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
q.push(root);
while (!q.empty()) {
  int n = q.size();
  vector<int> floor;
  while (n-- > 0) {
    TreeNode* t = q.front(); q.pop();
    floor.push_back(t->val);
    if (t->left) q.push(t->left);
    if (t->right) q.push(t->right);
  }
  all.push_back(floor);
}
return all;`),
      'You check the children, very good. But you put the root in the line without asking. If the tree is empty, the first one in the line is nobody, and you ask nobody for a number.',
      'Who may join the line?', ['Only a node that is really there', 'Everybody, also an empty note', 'Only the leaves'],
      'What you already do for the children, the root needs as well.', 'lesson-pointers'),
    oops('You read from right to left', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
  int n = q.size();
  vector<int> floor;
  while (n-- > 0) {
    TreeNode* t = q.front(); q.pop();
    floor.push_back(t->val);
    if (t->right) q.push(t->right);
    if (t->left) q.push(t->left);
  }
  all.push_back(floor);
}
return all;`),
      'You say 20 and then 9. The right child joins the line first, so it also comes out first. The question wants each floor from left to right.',
      'In a line at the ice cream truck, who gets ice cream first?', ['The one who joined first', 'The one who joined last', 'The biggest one'],
      'So the order in which the children join is the order in which you will read them.', 'lesson-stack-queue'),
    oops('Empty children join the line', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
if (root) q.push(root);
while (!q.empty()) {
  int n = q.size();
  vector<int> floor;
  while (n-- > 0) {
    TreeNode* t = q.front(); q.pop();
    floor.push_back(t->val);
    q.push(t->left);
    q.push(t->right);
  }
  all.push_back(floor);
}
return all;`),
      'The 9 has no children. You still put its left and right note in the line, and both are empty. When it is their turn, you ask nobody for a number, and it breaks.',
      'A node has no left child. What should happen on the left?', ['Nothing joins the line', 'An empty note joins the line', 'The search is over'],
      'You checked the root before it joined. Every child needs the same little question.', 'lesson-pointers'),
    oops('You never empty your basket', levels(`vector<vector<int>> all;
queue<TreeNode*> q;
if (root) q.push(root);
vector<int> floor;
while (!q.empty()) {
  int n = q.size();
  while (n-- > 0) {
    TreeNode* t = q.front(); q.pop();
    floor.push_back(t->val);
    if (t->left) q.push(t->left);
    if (t->right) q.push(t->right);
  }
  all.push_back(floor);
}
return all;`),
      'You use the same basket for all floors. The second floor still has the 3 in it: 3, 9, 20. The third floor has everybody.',
      'What does a new floor begin with?', ['An empty basket', 'The basket from the floor above', 'A copy of all'],
      'Look where your basket is made. If it is made before the big loop, there is only one for all floors.', 'lesson-functions-2'),
  ],
  islands: [
    oops('You count the land, not the islands', islands(`int count = 0;
for (int r = 0; r < (int)g.size(); r++)
  for (int c = 0; c < (int)g[0].size(); c++)
    if (g[r][c] == '1') count++;
return count;`),
      'Every piece of land gives one point. In 110 / 000 / 011 there are 4 pieces of land, but only 2 islands, because neighbors belong together.',
      'You found new land and counted one. What must happen with the rest of this island?', ['It must not be counted again', 'It must be counted, too', 'It must be bigger than one'],
      'So before you fly on, walk over the whole island and leave a mark on it, or sink it.', 'lesson-bfs-dfs'),
    oops('Corners are a bridge for you', flood(`${EDGES} || g[r][c] != '1'`, "  g[r][c] = '0';\n", `for (int a = -1; a <= 1; a++)
    for (int b = -1; b <= 1; b++) sink(g, r + a, c + b);`),
      'You walk in 8 directions, also over the corners. In 10 / 01 the two pieces only touch at a corner. You make one island out of them, but it should be two.',
      'In how many directions may you walk?', ['4: up, down, left, right', '8, corners too', '2: right and down'],
      'The question says exactly how land is connected. Read this line in every grid puzzle.', 'lesson-graphs'),
    oops('No marks, so you walk in circles', flood(`${EDGES} || g[r][c] != '1'`, '', FOUR),
      'You walk to the land next door. From there you walk back, because it still looks like new land. Then forward again, and back again, until Robo runs out of paper.',
      'How can you see that you were already here?', ['You change the box when you step on it', 'You count your steps', 'You only walk one time'],
      'Leave a bread crumb, or sink the land under your feet, before you ask the neighbors.', 'lesson-bfs-dfs'),
    oops('You look over the edge before you ask', flood("g[r][c] != '1' || r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size()", "  g[r][c] = '0';\n", FOUR),
      'You have all the right questions, but first you look into the box and then you ask if the box is there. Above the first row there is no box. So it breaks at the edge of the map.',
      'You ask several things in a row with "or". When does Robo stop reading?', ['At the first yes', 'Always at the end', 'At the first no'],
      'So the question about the edge can protect the look into the box, but only if it comes first.', 'lesson-arrays', "''\\|\\|r<0"),
    oops('You only walk right and down', flood(`${EDGES} || g[r][c] != '1'`, "  g[r][c] = '0';\n", 'sink(g, r + 1, c); sink(g, r, c + 1);'),
      'You come from the top left, so right and down seems enough. But look at 01 / 11: you go down from the 1 on top, and the last piece is on the LEFT. You miss it and count it as a new island.',
      'Can an island turn back to the left or go up again?', ['Yes, it can have any shape', 'No, never', 'Only if it is big'],
      'Your search over the map goes right and down. But inside an island you must look at all four sides.', 'lesson-graphs'),
  ],
  maze: [
    oops('You count the rooms, not the steps', water({ first: '1' }),
      'You give the first room the number 1. Then the way over 3 rooms gets a 3. But from room 1 to room 3 you only take 2 steps.',
      'You stand in the first room and have not moved. How many steps did you take?', ['0', '1', '-1'],
      'With one single room you are already there. The start value should be right for this case, too.', 'lesson-bfs-dfs'),
    oops('You find A way, but not the shortest', maze(`vector<vector<bool>> seen(g.size(), vector<bool>(g[0].size(), false));
return go(g, 0, 0, 0, seen);
}
int go(vector<string>& g, int r, int c, int n, vector<vector<bool>>& seen) {
  if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] == '#' || seen[r][c]) return -1;
  if (r == (int)g.size() - 1 && c == (int)g[0].size() - 1) return n;
  seen[r][c] = true;
  int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
  for (int k = 0; k < 4; k++) {
    int got = go(g, r + dr[k], c + dc[k], n + 1, seen);
    if (got != -1) return got;
  }
  return -1;`),
      'You run like a brave kid: always on, until you stand at the door. In an open 3 x 3 room you take a long walk around and say 8. The short way has 4 steps.',
      'Which way of searching looks at all near rooms first?', ['Water that spreads: BFS with a queue', 'The brave kid: DFS', 'Both are the same'],
      'With water, the first time you touch a room is always the shortest way to it.', 'lesson-bfs-dfs'),
    oops('Your sign for "never been there" is a real number', water({ empty: '0', test: "a < 0 || b < 0 || a >= H || b >= W || g[a][b] == '#' || dist[a][b] != 0" }),
      'Every room begins with 0, and 0 should mean "nobody was here". But 0 steps is also a real answer! When there is no way to the door, you say 0 steps, as if you were there already.',
      'What is a good sign for "never been here"?', ['A number that no real way can have', '0', '1'],
      'A way can have 0, 1 or 100 steps, but never less than nothing. And the question even tells you what to say when there is no way.', 'lesson-bfs-dfs'),
    oops('You look over the edge before you ask', water({ test: "g[a][b] == '#' || a < 0 || b < 0 || a >= H || b >= W || dist[a][b] != -1" }),
      'You look into the room first, and only then you ask if it is still on the map. Left of the first room there is no room. So it breaks at once.',
      'What do you have to know before you look into a room?', ['That the room is on the map', 'That it is no wall', 'That you were not there yet'],
      'Robo reads the questions from left to right and stops at the first yes. So the edge comes first.', 'lesson-arrays'),
    oops('You sneak around the corners', water({ dirs: 'int dr[] = {1, -1, 0, 0, 1, 1, -1, -1}, dc[] = {0, 0, 1, -1, 1, -1, 1, -1};', n: 8 }),
      'You also walk over the corners. In the little room you say 1 step, straight across. But you may only go up, down, left and right, and that takes 2.',
      'How many neighbors does a room have in this maze?', ['4', '8', '2'],
      'The question names the moves in brackets. Each move needs exactly one pair of numbers in your list.', 'lesson-graphs'),
    oops('You walk through walls', water({ test: 'a < 0 || b < 0 || a >= H || b >= W || dist[a][b] != -1' }),
      'You check the edge of the map and your bread crumbs. But you never ask if there is a wall. So for you there is always a way, even when the door is walled in.',
      'Which rooms may the water not flow into?', ['Outside, already wet, or a wall', 'Only outside', 'Only already wet'],
      'Three questions for each neighbor. Two of them you have already.', 'lesson-graphs'),
  ],
};
