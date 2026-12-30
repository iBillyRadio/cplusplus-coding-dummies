// Moving pictures. Each one really runs the algorithm and takes a photo after every step.
export type Tone = 'now' | 'good' | 'off' | 'look';
export interface Node { id: string; label: string; x: number; y: number; tone?: Tone; tag?: string; round?: boolean }
export type Edge = [from: string, to: string, tone?: Tone, label?: string];
export interface Frame { cap: string; nodes: Node[]; edges?: Edge[] }

type Marks = Record<number, Tone>;
type Tags = Record<number, string>;
/** a row of boxes in the middle of the picture (640 wide) */
const row = (v: (string | number)[], tones: Marks = {}, tags: Tags = {}, y = 130, ids?: string[], key = 'b'): Node[] => {
  const gap = Math.min(70, 600 / Math.max(v.length, 1)), x0 = 320 - ((v.length - 1) * gap) / 2;
  return v.map((l, i) => ({ id: ids?.[i] ?? key + i, label: String(l), x: x0 + i * gap, y, tone: tones[i], tag: tags[i] }));
};
const range = (from: number, to: number, t: Tone): Marks => Object.fromEntries(Array.from({ length: Math.max(0, to - from) }, (_, i) => [from + i, t]));

interface T { v: number; l?: T; r?: T }
const drawTree = (t: T | undefined, tone: Record<number, Tone> = {}, tag: Record<number, string> = {}): { nodes: Node[]; edges: Edge[] } => {
  const nodes: Node[] = [], edges: Edge[] = [];
  const go = (n: T | undefined, x: number, y: number, w: number, up?: string) => {
    if (!n) return;
    const id = 't' + n.v;
    nodes.push({ id, label: String(n.v), x, y, tone: tone[n.v], tag: tag[n.v], round: true });
    if (up) edges.push([up, id]);
    go(n.l, x - w, y + 68, w / 2, id); go(n.r, x + w, y + 68, w / 2, id);
  };
  go(t, 320, 38, 150);
  return { nodes, edges };
};

const loop = (): Frame[] => {
  const f: Frame[] = [];
  for (let i = 0; i < 4; i++) f.push({ cap: `i is ${i}. Is ${i} smaller than 4? Yes. Do it! Then i++.`, nodes: row(['hop', 'hop', 'hop', 'hop'].slice(0, i + 1), { [i]: 'now' }, { [i]: `i = ${i}` }) });
  f.push({ cap: 'i is 4. Is 4 smaller than 4? No. The loop is over.', nodes: row(['hop', 'hop', 'hop', 'hop'], range(0, 4, 'good')) });
  return f;
};
const biggest = (): Frame[] => {
  const v = [5, 8, 2, 9]; let best = 0;
  const f: Frame[] = [{ cap: 'Start: the first toy is the best so far.', nodes: row(v, { 0: 'good' }, { 0: 'best' }) }];
  for (let i = 1; i < v.length; i++) {
    const wins = v[i] > v[best];
    f.push({ cap: `Is ${v[i]} bigger than ${v[best]}? ${wins ? 'Yes! Remember it.' : 'No. Walk on.'}`, nodes: row(v, { [best]: 'good', [i]: 'now' }, { [best]: 'best', [i]: 'i' }) });
    if (wins) best = i;
  }
  f.push({ cap: `Done. The biggest is ${v[best]}. We looked at each toy one time.`, nodes: row(v, { [best]: 'good' }, { [best]: 'best' }) });
  return f;
};
const recursion = (): Frame[] => {
  const f: Frame[] = [], pile: Node[] = [];
  const pic = (cap: string) => f.push({ cap, nodes: pile.map(n => ({ ...n })) });
  const fact = (n: number): number => {
    const k: Node = { id: 'k' + n, label: `f(${n})`, x: 200, y: 230 - pile.length * 52, tone: 'now' };
    pile.forEach(p => (p.tone = 'off')); pile.push(k);
    if (n === 1) { k.tone = 'good'; k.tag = 'I know! 1'; pic('f(1) is the first kid who just knows. The asking stops here.'); pile.pop(); return 1; }
    k.tag = `${n} × ?`; pic(`f(${n}) says: I need f(${n - 1}) first. I wait.`);
    const below = fact(n - 1); k.tone = 'good'; k.tag = `${n} × ${below} = ${n * below}`;
    pic(`f(${n - 1}) answered ${below}. So f(${n}) is ${n} × ${below} = ${n * below}.`);
    pile.pop(); return n * below;
  };
  const a = fact(4);
  f.push({ cap: `All the kids are done. The answer is ${a}.`, nodes: [{ id: 'k4', label: String(a), x: 320, y: 130, tone: 'good' }] });
  return f;
};
const bubble = (): Frame[] => {
  const v = [5, 2, 8, 1], ids = ['a', 'b', 'c', 'd'];
  const f: Frame[] = [{ cap: 'We want small to big. We only ever look at two neighbors.', nodes: row(v, {}, {}, 130, ids) }];
  for (let end = v.length; end > 1; end--) {
    for (let i = 0; i + 1 < end; i++) {
      const swap = v[i] > v[i + 1];
      f.push({ cap: `${v[i]} and ${v[i + 1]}: ${swap ? 'wrong way around. Swap!' : 'fine. Leave them.'}`, nodes: row(v, { ...range(end, v.length, 'good'), [i]: 'now', [i + 1]: 'now' }, {}, 130, ids) });
      if (swap) {
        [v[i], v[i + 1]] = [v[i + 1], v[i]]; [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
        f.push({ cap: 'Swapped.', nodes: row(v, { ...range(end, v.length, 'good'), [i]: 'now', [i + 1]: 'now' }, {}, 130, ids) });
      }
    }
    f.push({ cap: `${v[end - 1]} is in its place. It never moves again.`, nodes: row(v, range(end - 1, v.length, 'good'), {}, 130, ids) });
  }
  f.push({ cap: 'All in order!', nodes: row(v, range(0, v.length, 'good'), {}, 130, ids) });
  return f;
};
const binary = (): Frame[] => {
  const v = [1, 3, 4, 6, 8, 9, 12, 15], want = 9; let L = 0, R = v.length - 1;
  const f: Frame[] = [{ cap: `Find ${want}. The row is sorted.`, nodes: row(v, {}, { 0: 'L', [R]: 'R' }) }];
  for (;;) {
    const m = L + ((R - L) >> 1), off = { ...range(0, L, 'off'), ...range(R + 1, v.length, 'off') };
    if (v[m] === want) { f.push({ cap: `The middle is ${v[m]}. Found it! Only ${f.length} looks for ${v.length} boxes.`, nodes: row(v, { ...off, [m]: 'good' }, { [m]: 'here!' }) }); return f; }
    f.push({ cap: `The middle is ${v[m]}. ${want} is ${want > v[m] ? 'bigger: throw away the left side' : 'smaller: throw away the right side'}.`, nodes: row(v, { ...off, [m]: 'now' }, { [L]: 'L', [R]: 'R', [m]: 'mid' }) });
    if (want > v[m]) L = m + 1; else R = m - 1;
  }
};
const pointers = (): Frame[] => {
  const score = (l: string, tone?: Tone): Node => ({ id: 's', label: l, x: 430, y: 130, tone, tag: 'score' });
  const p = (tone?: Tone): Node => ({ id: 'p', label: 'p', x: 210, y: 130, tone, tag: 'a note' });
  return [
    { cap: 'int score = 5;   A box with 5 in it. Every box has an address, like a house.', nodes: [score('5', 'now')] },
    { cap: 'int* p = &score;   p is a note. On it is written WHERE score lives.', nodes: [p('now'), score('5')], edges: [['p', 's', 'now']] },
    { cap: '*p = 9;   Walk to that house and put 9 inside.', nodes: [p(), score('9', 'now')], edges: [['p', 's', 'now']] },
    { cap: 'cout << score;   It says 9! There is only one box. p only knows the way.', nodes: [p(), score('9', 'good')], edges: [['p', 's']] },
  ];
};
const copies = (): Frame[] => {
  const a: Node = { id: 'a', label: 'a', x: 190, y: 70 }, b: Node = { id: 'b', label: 'b', x: 190, y: 200 };
  return [
    { cap: 'Toy box a holds a note. The note leads to a 5.', nodes: [a, { id: 'x', label: '5', x: 450, y: 70 }], edges: [['a', 'x']] },
    { cap: 'The lazy copy: b copies only the NOTE. Now both go to the same 5!', nodes: [a, { ...b, tone: 'look' }, { id: 'x', label: '5', x: 450, y: 70, tone: 'look' }], edges: [['a', 'x'], ['b', 'x', 'look']] },
    { cap: 'a cleans up and throws the 5 away. b now points at nothing. Crash!', nodes: [{ ...a, tone: 'off' }, { ...b, tone: 'look' }, { id: 'x', label: '?', x: 450, y: 70, tone: 'off' }], edges: [['b', 'x', 'look']] },
    { cap: 'The honest copy: b gets its OWN new box with a 5 in it.', nodes: [a, { ...b, tone: 'good' }, { id: 'x', label: '5', x: 450, y: 70 }, { id: 'y', label: '5', x: 450, y: 200, tone: 'good' }], edges: [['a', 'x'], ['b', 'y', 'good']] },
  ];
};
const life = (): Frame[] => {
  let g = ['00000', '00100', '00100', '00100', '00000'].map(r => [...r].map(Number));
  const around = (r: number, c: number) => { let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && g[r + a]?.[c + b]) n++; return n; };
  const pic = (cap: string, count = false): Frame => ({ cap, nodes: g.flatMap((l, r) => l.map((v, c): Node => ({ id: `${r}${c}`, label: count ? String(around(r, c)) : '', x: 224 + c * 48, y: 36 + r * 48, tone: v ? 'good' : undefined }))) });
  const f = [pic('Orange squares are alive.')];
  for (let k = 0; k < 3; k++) {
    f.push(pic('Count the living neighbors of every square. 3: alive next time. 2: stays as it is. Else: empty.', true));
    g = g.map((l, r) => l.map((v, c) => (around(r, c) === 3 || (v && around(r, c) === 2) ? 1 : 0)));
    f.push(pic('The next day. It moves!'));
  }
  return f;
};
const bigO = (): Frame[] => [2, 4, 8, 16].map(n => {
  const bars: [string, string, number][] = [['one', 'O(1)', 1], ['log', 'O(log n)', Math.log2(n)], ['n', 'O(n)', n], ['sq', 'O(n²)', n * n]];
  return { cap: `${n} toys. ${n * n} steps if you compare each with each, but only ${Math.log2(n)} if you can throw half away each time.`,
    nodes: bars.map(([id, name, steps], i): Node => ({ id, label: String(steps), x: 110 + i * 140, y: 215 - Math.min(170, steps * 0.67), tone: i === 3 ? 'look' : i < 2 ? 'good' : 'now', tag: name })) };
});
const grow = (): Frame[] => {
  const f: Frame[] = []; let cap = 2; const v: number[] = [];
  const pic = (t: string, m: Marks = {}) => f.push({ cap: t, nodes: row([...v, ...Array(cap - v.length).fill('')], m) });
  pic('A house with 2 rooms. Nobody lives here yet.');
  for (const x of [5, 8, 2, 7, 4]) {
    if (v.length === cap) {
      pic(`${x} wants to come in, but it is FULL.`, range(0, cap, 'look'));
      const old = row(v, range(0, v.length, 'off'), {}, 70, undefined, 'old'); cap *= 2;
      f.push({ cap: `Build a new house, twice as big: ${cap} rooms. Carry everybody over.`, nodes: [...old, ...row([...v, ...Array(cap - v.length).fill('')], range(0, v.length, 'now'), {}, 190)] });
    }
    v.push(x); pic(`${x} moves in. Size ${v.length}, room for ${cap}.`, { [v.length - 1]: 'now' });
  }
  return f;
};
const chain = (v: (string | number)[], tones: Marks = {}, tags: Tags = {}): Frame => {
  const n = row(v, tones, tags).map((b, i, all) => ({ ...b, id: 'n' + b.label, x: 320 + (i - (all.length - 1) / 2) * 120 }));
  return { cap: '', nodes: n, edges: n.slice(1).map((b, i) => [n[i].id, b.id]) };
};
const linked = (): Frame[] => [
  { ...chain([3, 7, 9], {}, { 0: 'head' }), cap: 'A treasure hunt. Each toy has a note: where the next one is.' },
  { ...chain([3, 7, 9], { 0: 'now' }, { 0: 'curr' }), cap: 'To get to 9 you must start at the head...' },
  { ...chain([3, 7, 9], { 1: 'now' }, { 1: 'curr' }), cap: '...and follow the notes. curr = curr->next;' },
  (() => { const c = chain([3, 7, 9], { 0: 'now' }); return { cap: 'Put 5 between 3 and 7. FIRST 5 gets a note to 7. Else we lose the rest!', nodes: [...c.nodes, { id: 'n5', label: '5', x: 260, y: 215, tone: 'now' as Tone }], edges: [...c.edges!, ['n5', 'n7', 'now'] as Edge] }; })(),
  { ...chain([3, 5, 7, 9], { 1: 'good' }), cap: 'Then 3 gets a note to 5. Nobody had to move!' },
];
const doubly = (): Frame[] => {
  const two = (f: Frame): Frame => ({ ...f, edges: f.edges!.flatMap(([a, b]): Edge[] => [[a, b], [b, a]]) });
  const c = chain([1, 2, 3], { 1: 'look' }, { 1: 'n' }), away = c.nodes.map(n => n.id === 'n2' ? { ...n, y: 215, tone: 'off' as Tone } : n);
  return [
    { ...two(chain([1, 2, 3])), cap: 'Everybody holds two hands: next and prev.' },
    { ...two(c), cap: '2 wants to leave.' },
    { cap: 'n->prev->next = n->next;   1 now holds the hand of 3.', nodes: away, edges: [['n1', 'n3', 'now'], ['n3', 'n2'], ['n2', 'n1']] },
    { cap: 'n->next->prev = n->prev;   And 3 holds the hand of 1. Done, in two steps.', nodes: away, edges: [['n1', 'n3', 'good'], ['n3', 'n1', 'good']] },
  ];
};
const stackQueue = (): Frame[] => {
  const st: number[] = [], qu: number[] = [], f: Frame[] = [];
  const pic = (cap: string) => f.push({ cap, nodes: [...st.map((x, i): Node => ({ id: 's' + x, label: String(x), x: 160, y: 210 - i * 50, tag: i === st.length - 1 ? 'top' : '', tone: i === st.length - 1 ? 'now' : undefined })),
    ...qu.map((x, i): Node => ({ id: 'q' + x, label: String(x), x: 360 + i * 70, y: 160, tag: i === 0 ? 'front' : '', tone: i === 0 ? 'now' : undefined }))] });
  for (const x of [1, 2, 3]) { st.push(x); qu.push(x); pic(`${x} comes. Left: a pile of plates. Right: a line of kids.`); }
  while (st.length) { const a = st.pop(), b = qu.shift(); pic(`One leaves! The pile gives ${a} (last in, first out). The line gives ${b} (first in, first out).`); }
  return f;
};
const hashing = (): Frame[] => {
  const hooks: number[][] = [[], [], [], [], []], f: Frame[] = [];
  const pic = (cap: string, hit?: number, n?: number) => f.push({ cap, nodes: hooks.flatMap((l, h): Node[] => [{ id: 'h' + h, label: String(h), x: 100 + h * 110, y: 50, tone: h === hit ? 'now' : undefined, tag: 'hook' },
    ...l.map((x, i): Node => ({ id: 'c' + x, label: String(x), x: 100 + h * 110, y: 120 + i * 58, tone: x === n ? 'now' : undefined, round: true }))]) });
  pic('5 coat hooks. The rule: number % 5.');
  for (const x of [12, 8, 20, 17]) { const h = x % 5, busy = hooks[h].length; hooks[h].push(x); pic(`${x} % 5 = ${h}. Hang it on hook ${h}.${busy ? ' Somebody hangs there already: a collision. No problem, hang it below.' : ''}`, h, x); }
  pic('Where is 8? Do not search! 8 % 5 = 3. Go straight to hook 3.', 3, 8);
  return f;
};
const sets = (): Frame[] => {
  const seen: string[] = [], f: Frame[] = [];
  for (const x of ['cat', 'dog', 'cat', 'fox', 'dog']) {
    const twin = seen.includes(x); if (!twin) seen.push(x);
    f.push({ cap: twin ? `${x} again? It is already in the book. Nothing happens.` : `${x} is new. Put it in the book.`, nodes: row(seen, { [seen.indexOf(x)]: twin ? 'look' : 'good' }) });
  }
  return f;
};
const mergeSort = (): Frame[] => {
  const pic = (cap: string, rows: number[][][], tone?: Tone): Frame => ({ cap, nodes: rows.flatMap((groups, r) => {
    const all = groups.flat().length + groups.length - 1; let k = 0;
    return groups.flatMap(g => { const out = g.map((x): Node => ({ id: `${r}-${x}`, label: String(x), x: 320 + (k++ - (all - 1) / 2) * 52, y: 34 + r * 48, tone: r === rows.length - 1 ? tone ?? 'now' : 'off' })); k++; return out; });
  }) });
  const a = [[7, 2, 9, 4]], b = [[7, 2], [9, 4]], c = [[7], [2], [9], [4]], d = [[2, 7], [4, 9]];
  return [pic('A messy pile. Sorting it at once is hard.', [a]), pic('Cut it in half.', [a, b]), pic('And in half again. One card alone is ALWAYS sorted!', [a, b, c], 'good'),
    pic('Now zip two and two: always take the smaller one.', [a, b, c, d]), pic('Is 2 or 4 smaller? Take 2. 7 or 4? Take 4. And so on.', [a, b, c, d, [[2, 4]]]), pic('Sorted!', [a, b, c, d, [[2, 4, 7, 9]]], 'good')];
};
const demo: T = { v: 3, l: { v: 9 }, r: { v: 20, l: { v: 15 }, r: { v: 7 } } };
const depth = (): Frame[] => {
  const f: Frame[] = [{ cap: 'How deep is this tree? Everybody asks their children.', ...drawTree(demo) }], tag: Record<number, string> = {};
  const go = (n?: T): number => {
    if (!n) return 0;
    f.push({ cap: `${n.v} asks its children.`, ...drawTree(demo, { [n.v]: 'now' }, { ...tag }) });
    const d = 1 + Math.max(go(n.l), go(n.r)); tag[n.v] = String(d);
    f.push({ cap: `${n.v} says: the bigger answer below me, plus 1 for me = ${d}.`, ...drawTree(demo, { [n.v]: 'good' }, { ...tag }) });
    return d;
  };
  go(demo); return f;
};
const bst = (): Frame[] => {
  let root: T | undefined; const f: Frame[] = [];
  for (const v of [8, 3, 10, 1, 6]) {
    if (!root) { root = { v }; f.push({ cap: `${v} is first. It is the root.`, ...drawTree(root, { [v]: 'good' }) }); continue; }
    let n: T = root;
    for (;;) {
      const left: boolean = v < n.v, kid: T | undefined = left ? n.l : n.r;
      f.push({ cap: `${v} comes to ${n.v}. ${left ? 'Smaller: go left.' : 'Bigger: go right.'}`, ...drawTree(root, { [n.v]: 'now' }) });
      if (!kid) { if (left) n.l = { v }; else n.r = { v }; break; }
      n = kid;
    }
    f.push({ cap: `An empty place. ${v} lives here now.`, ...drawTree(root, { [v]: 'good' }) });
  }
  const said: number[] = [], done: Record<number, Tone> = {};
  const walk = (n?: T) => { if (!n) return; walk(n.l); said.push(n.v); done[n.v] = 'good'; f.push({ cap: `Left, me, right: ${said.join(' ')}`, ...drawTree(root, { ...done, [n.v]: 'now' }) }); walk(n.r); };
  walk(root); return f;
};
const heapTree = (h: number[], i = 0): T | undefined => (i < h.length ? { v: h[i], l: heapTree(h, 2 * i + 1), r: heapTree(h, 2 * i + 2) } : undefined);
const heap = (): Frame[] => {
  const h: number[] = [], f: Frame[] = [];
  const pic = (cap: string, t: Record<number, Tone> = {}) => f.push({ cap, ...drawTree(heapTree(h), t) });
  for (const x of [5, 8, 9, 2]) {
    h.push(x); let i = h.length - 1; pic(`${x} sits down at the next free place.`, { [x]: 'now' });
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (h[i] >= h[p]) { pic(`Is ${x} smaller than its parent ${h[p]}? No. Stay.`, { [x]: 'good' }); break; }
      pic(`${x} is smaller than its parent ${h[p]}. Swap!`, { [x]: 'now', [h[p]]: 'look' });
      [h[i], h[p]] = [h[p], h[i]]; i = p; pic(`${x} climbs up.`, { [x]: 'now' });
    }
  }
  const top = h[0]; h[0] = h.pop()!; pic(`Take the smallest: ${top}. The last one jumps to the top.`, { [h[0]]: 'now' });
  for (let i = 0; ;) {
    let s = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && h[c] < h[s]) s = c;
    if (s === i) break;
    [h[i], h[s]] = [h[s], h[i]]; i = s; pic(`${h[s]} is too big up there. Swap it with its smaller child.`, { [h[s]]: 'now' });
  }
  pic(`Now ${h[0]} is on top. The smallest is always there, ready.`, { [h[0]]: 'good' });
  return f;
};
const huffman = (): Frame[] => [
  { cap: 'banana: count the letters. a comes 3 times, n 2 times, b 1 time.', nodes: row(['a 3', 'n 2', 'b 1'], {}, {}, 130, ['a', 'n', 'b']) },
  { cap: 'Take the two smallest, b and n. Give them one parent: 1 + 2 = 3.', nodes: [{ id: 'a', label: 'a 3', x: 200, y: 120 }, { id: 'p', label: '3', x: 420, y: 100, tone: 'now' }, { id: 'n', label: 'n 2', x: 360, y: 190 }, { id: 'b', label: 'b 1', x: 480, y: 190 }], edges: [['p', 'n'], ['p', 'b']] },
  { cap: 'Two are left. They get a parent, too: 6. That is the whole word.', nodes: [{ id: 'r', label: '6', x: 310, y: 40, tone: 'now' }, { id: 'a', label: 'a 3', x: 200, y: 120 }, { id: 'p', label: '3', x: 420, y: 120 }, { id: 'n', label: 'n 2', x: 360, y: 205 }, { id: 'b', label: 'b 1', x: 480, y: 205 }], edges: [['r', 'a'], ['r', 'p'], ['p', 'n'], ['p', 'b']] },
  { cap: 'Left is 0, right is 1. So a = 0, n = 10, b = 11. The one that comes most is the shortest!', nodes: [{ id: 'r', label: '6', x: 310, y: 40 }, { id: 'a', label: 'a', x: 200, y: 120, tone: 'good', tag: '0' }, { id: 'p', label: '3', x: 420, y: 120 }, { id: 'n', label: 'n', x: 360, y: 205, tone: 'good', tag: '10' }, { id: 'b', label: 'b', x: 480, y: 205, tone: 'good', tag: '11' }], edges: [['r', 'a'], ['r', 'p'], ['p', 'n'], ['p', 'b']] },
];
const at: [number, number][] = [[120, 130], [260, 50], [260, 210], [400, 130], [540, 130]];
const links: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];
const net = (tone: Marks = {}, tag: Tags = {}, upto = links.length): { nodes: Node[]; edges: Edge[] } => ({
  nodes: at.map(([x, y], i) => ({ id: 'g' + i, label: String(i), x, y, tone: tone[i], tag: tag[i], round: true })), edges: links.slice(0, upto).map(([a, b]) => ['g' + a, 'g' + b]) });
const graph = (): Frame[] => [{ cap: 'Five kids. Nobody knows anybody.', ...net({}, {}, 0) }, ...links.map(([a, b], i): Frame => ({ cap: `${a} and ${b} become friends. Write ${b} in the list of ${a}, and ${a} in the list of ${b}.`, ...net({ [a]: 'now', [b]: 'now' }, {}, i + 1) }))];
const search = (): Frame[] => {
  const next = (n: number) => links.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])), f: Frame[] = [];
  const dist: Record<number, number> = { 0: 0 }, q = [0];
  const colors = (n: number): Marks => ({ ...Object.fromEntries(Object.keys(dist).map(k => [k, 'good'])), [n]: 'now' });
  const tags = () => Object.fromEntries(Object.entries(dist).map(([k, v]) => [k, `step ${v}`]));
  f.push({ cap: 'BFS is water. It starts at 0 and flows to all neighbors at the same time.', ...net({ 0: 'now' }, tags()) });
  while (q.length) { const n = q.shift()!, fresh = next(n).filter(x => !(x in dist)); fresh.forEach(x => { dist[x] = dist[n] + 1; q.push(x); }); f.push({ cap: `Take ${n} from the queue. ${fresh.length ? `New rooms: ${fresh.join(', ')}.` : 'No new rooms.'} Waiting: ${q.join(', ') || 'nobody'}.`, ...net(colors(n), tags()) }); }
  const seen: number[] = [];
  const dfs = (n: number) => {
    seen.push(n); f.push({ cap: `DFS is a brave mouse. It runs as deep as it can: ${seen.join(' → ')}`, ...net({ ...Object.fromEntries(seen.map(k => [k, 'good' as Tone])), [n]: 'now' }) });
    next(n).filter(x => !seen.includes(x)).forEach(x => { if (!seen.includes(x)) dfs(x); });
  };
  dfs(0); return f;
};
// ---- interview patterns
const pairHash = (): Frame[] => {
  const v = [2, 11, 7, 15], hung: number[] = [], f: Frame[] = [];
  for (let i = 0; i < v.length; i++) {
    const need = 9 - v[i], hit = hung.includes(need);
    f.push({ cap: `Target 9. I have ${v[i]}. I need ${need}. ${hit ? 'It hangs here! Found the pair.' : `Not on the hooks. Hang up ${v[i]}.`}`, nodes: [...row(v, { [i]: hit ? 'good' : 'now' }, {}, 70), ...row(hung, hit ? { [hung.indexOf(need)]: 'good' } : {}, {}, 200, hung.map(x => 'h' + x))] });
    if (hit) break; hung.push(v[i]);
  }
  return f;
};
const twoEnds = (): Frame[] => {
  const v = [1, 3, 4, 8, 13], want = 11; let L = 0, R = v.length - 1; const f: Frame[] = [];
  while (L < R) {
    const s = v[L] + v[R], off = { ...range(0, L, 'off'), ...range(R + 1, v.length, 'off') }, t: Tone = s === want ? 'good' : 'now';
    f.push({ cap: `${v[L]} + ${v[R]} = ${s}. ${s === want ? 'That is it!' : s < want ? 'Too little: left finger goes right.' : 'Too much: right finger goes left.'}`, nodes: row(v, { ...off, [L]: t, [R]: t }, { [L]: 'L', [R]: 'R' }) });
    if (s === want) break; if (s < want) L++; else R--;
  }
  return f;
};
const windowed = (): Frame[] => {
  const s = [...'abcbad'], f: Frame[] = []; let L = 0, best = 0;
  for (let R = 0; R < s.length; R++) {
    while (s.slice(L, R).includes(s[R])) { f.push({ cap: `${s[R]} comes in, but there is a ${s[R]} already. Throw out ${s[L]} on the left.`, nodes: row(s, { ...range(L, R + 1, 'look') }, { [L]: 'L', [R]: 'R' }) }); L++; }
    best = Math.max(best, R - L + 1); f.push({ cap: `No twins in the frame. It is ${R - L + 1} long. Best so far: ${best}.`, nodes: row(s, range(L, R + 1, 'good'), L === R ? { [L]: 'L R' } : { [L]: 'L', [R]: 'R' }) });
  }
  return f;
};
const prefix = (): Frame[] => {
  const v = [3, 1, 4, 2, 5], sums = [0], f: Frame[] = [];
  v.forEach((x, i) => { sums.push(sums[i] + x); f.push({ cap: `${sums[i]} + ${x} = ${sums[i + 1]}. Write it down below.`, nodes: [...row(v, { [i]: 'now' }, {}, 80), ...row(sums, { [i + 1]: 'now' }, {}, 190, undefined, 'p')] }); });
  f.push({ cap: `The piece 4 + 2 + 5? Late minus early: ${sums[5]} - ${sums[2]} = ${sums[5] - sums[2]}. No adding needed!`, nodes: [...row(v, range(2, 5, 'good'), {}, 80), ...row(sums, { 2: 'look', 5: 'good' }, {}, 190, undefined, 'p')] });
  return f;
};
const brackets = (): Frame[] => {
  const s = [...'{[]}'], open: string[] = [], f: Frame[] = [];
  s.forEach((c, i) => { const shut = ']})'.includes(c); if (shut) open.pop(); else open.push(c);
    f.push({ cap: shut ? `${c} closes a door. Does it fit the one on top? Yes. Take that one off.` : `${c} opens a door. Put it on the pile.`, nodes: [...row(s, { [i]: 'now' }, {}, 60), ...open.map((o, k): Node => ({ id: 'o' + k, label: o, x: 320, y: 225 - k * 50, tone: 'good' }))] }); });
  f.push({ cap: 'The pile is empty at the end. Every door is closed. True!', nodes: row(s, range(0, 4, 'good'), {}, 60) });
  return f;
};
const bags = (): Frame[] => {
  const v = ['car', 'doll', 'ball'], now: string[] = [], f: Frame[] = []; let n = 0;
  const go = (i: number) => {
    if (i === v.length) { n++; f.push({ cap: `Bag number ${n}: ${now.length ? now.join(', ') : 'empty'}. Then go back and choose the other way.`, nodes: row(v, Object.fromEntries(v.map((x, k) => [k, now.includes(x) ? 'good' : 'off'])), Object.fromEntries(v.map((x, k) => [k, now.includes(x) ? 'in' : 'out']))) }); return; }
    now.push(v[i]); go(i + 1); now.pop(); go(i + 1);
  };
  go(0); return f;
};
const stairs = (): Frame[] => {
  const w = [1, 1], f: Frame[] = [{ cap: 'Ways to stand on stair 0 and on stair 1: only one each.', nodes: row(['1', '1', '', '', '', ''], { 0: 'good', 1: 'good' }) }];
  for (let i = 2; i < 6; i++) { w.push(w[i - 1] + w[i - 2]); f.push({ cap: `Stair ${i}: I came from stair ${i - 1} or from ${i - 2}. ${w[i - 1]} + ${w[i - 2]} = ${w[i]} ways. Write it down!`, nodes: row([...w, ...Array(6 - w.length).fill('')], { [i - 1]: 'look', [i - 2]: 'look', [i]: 'now' }) }); }
  return f;
};
const glue = (): Frame[] => {
  const t = [[1, 3], [2, 6], [8, 10]], show = (x: number[]) => `${x[0]}-${x[1]}`, out: number[][] = [], f: Frame[] = [{ cap: 'Three play times, sorted by when they start.', nodes: row(t.map(show), {}, {}, 80) }];
  t.forEach((x, i) => { const last = out.at(-1), touch = last && x[0] <= last[1]; let cap = `${show(x)} starts after the last one is over. A new one.`;
    if (touch) { cap = `${x[0]} comes before ${last[1]} is over. Glue them together!`; last[1] = Math.max(last[1], x[1]); } else out.push([...x]);
    f.push({ cap: i ? cap : 'The first one just goes down.', nodes: [...row(t.map(show), { [i]: 'now' }, {}, 80), ...row(out.map(show), { [out.length - 1]: 'good' }, {}, 190, undefined, 'o')] }); });
  return f;
};
const turnAround = (): Frame[] => {
  const n = (k: number, name?: string): Node => ({ id: 'w' + k, label: String(k), x: 80 + k * 120, y: 130, tag: name, tone: name === 'curr' ? 'now' : name === 'prev' ? 'good' : undefined });
  return [
    { cap: 'Remember who comes after me, or the rest of the train is lost!', nodes: [n(1, 'curr'), n(2, 'after'), n(3), n(4)], edges: [['w1', 'w2'], ['w2', 'w3'], ['w3', 'w4']] },
    { cap: '1 lets go of 2. Everybody takes one step.', nodes: [n(1, 'prev'), n(2, 'curr'), n(3, 'after'), n(4)], edges: [['w2', 'w3'], ['w3', 'w4']] },
    { cap: '2 now holds 1. One step.', nodes: [n(1), n(2, 'prev'), n(3, 'curr'), n(4, 'after')], edges: [['w2', 'w1', 'good'], ['w3', 'w4']] },
    { cap: '3 now holds 2. One step.', nodes: [n(1), n(2), n(3, 'prev'), n(4, 'curr')], edges: [['w2', 'w1', 'good'], ['w3', 'w2', 'good']] },
    { cap: '4 holds 3. There is nobody left. prev is the new head!', nodes: [n(1), n(2), n(3), n(4, 'prev')], edges: [['w2', 'w1', 'good'], ['w3', 'w2', 'good'], ['w4', 'w3', 'good']] },
  ];
};

const cheapFirst = (): Frame[] => {
  const v = [1, 2, 4, 7]; let left = 8, n = 0;
  const f: Frame[] = [{ cap: 'You have 8 coins and want as many toys as possible. Put the prices in order first.', nodes: row(v) }];
  v.forEach((x, i) => { const fits = x <= left; if (fits) { left -= x; n++; }
    f.push({ cap: fits ? `The cheapest one left costs ${x}. Take it! Now you have ${left} ${left === 1 ? 'coin' : 'coins'} left.` : `${x} is too much for ${left}. Everything after it costs even more. Stop!`, nodes: row(v, { ...range(0, i, 'good'), [i]: fits ? 'now' : 'look' }, { [i]: fits ? 'take' : 'too much' }) }); });
  f.push({ cap: `${n} toys. No other choice can give you more, because you never took a dear one when a cheap one was there.`, nodes: row(v, { ...range(0, n, 'good'), ...range(n, v.length, 'off') }) });
  return f;
};
const dressing = (): Frame[] => {
  const spot: Record<string, [number, number]> = { socks: [100, 75], pants: [100, 205], shoes: [320, 140], 'go out': [540, 140] }, ways = [['socks', 'shoes'], ['pants', 'shoes'], ['shoes', 'go out']];
  const waits: Record<string, number> = { socks: 0, pants: 0, shoes: 2, 'go out': 1 }, done: string[] = [], line = ['socks', 'pants'], f: Frame[] = [];
  const pic = (cap: string, now?: string) => f.push({ cap, nodes: Object.entries(spot).map(([id, [x, y]]): Node => ({ id, label: id, x, y, tone: id === now ? 'now' : done.includes(id) ? 'good' : undefined, tag: done.includes(id) ? 'done' : `waits for ${waits[id]}` })), edges: ways.filter(([a]) => !done.includes(a)).map(([a, b]): Edge => [a, b, a === now ? 'now' : undefined]) });
  pic('An arrow means: this one comes first. Count for each thing how many it waits for.');
  while (line.length) { const x = line.shift()!; pic(`"${x}" waits for nobody. Do it now.`, x); done.push(x);
    for (const [a, b] of ways) if (a === x) { waits[b]--; if (!waits[b]) line.push(b); pic(waits[b] ? `Cross out its arrow. "${b}" still waits for ${waits[b]}.` : `Cross out its arrow. Now "${b}" waits for nobody. It goes in the line.`); } }
  pic('All done! If things waited for each other in a circle, some would never get to 0.');
  return f;
};
const bosses = (): Frame[] => {
  type Spot = [number, number, string?]; // the last one: whom does this kid listen to?
  const pic = (cap: string, at: Record<string, Spot>, tones: Record<string, Tone> = {}): Frame => ({ cap, nodes: Object.entries(at).map(([id, [x, y, up]]) => ({ id, label: id, x, y, tone: tones[id], tag: up ? undefined : 'boss' })), edges: Object.entries(at).filter(([, s]) => s[2]).map(([id, s]): Edge => [id, s[2]!, tones[id]]) });
  const two: Record<string, Spot> = { Ana: [100, 210, 'Ben'], Ben: [240, 80], Cem: [390, 210, 'Dia'], Dia: [540, 80] };
  const one: Record<string, Spot> = { Ana: [100, 220, 'Ben'], Ben: [240, 140, 'Dia'], Cem: [390, 220, 'Dia'], Dia: [540, 60] };
  const flat: Record<string, Spot> = { Ana: [100, 220, 'Dia'], Ben: [240, 90, 'Dia'], Cem: [390, 220, 'Dia'], Dia: [540, 60] };
  return [
    pic('Four kids. Nobody knows anybody, so everybody is their own boss. 4 groups.', { Ana: [100, 140], Ben: [240, 140], Cem: [390, 140], Dia: [540, 140] }),
    pic('Ana and Ben become friends. Ana now listens to Ben. 3 groups.', { Ana: [100, 210, 'Ben'], Ben: [240, 80], Cem: [390, 80], Dia: [540, 80] }, { Ana: 'now', Ben: 'now' }),
    pic('Cem and Dia become friends. Cem listens to Dia. 2 groups.', two, { Cem: 'now', Dia: 'now' }),
    pic('Are Ana and Cem in one group? Ask up to the top: Ben and Dia. Two bosses, so no.', two, { Ana: 'look', Ben: 'look', Cem: 'look', Dia: 'look' }),
    pic('Ana and Cem become friends. Only the two BOSSES are tied: Ben listens to Dia. 1 group.', one, { Ben: 'now', Dia: 'now' }),
    pic('Ana asks up: Ben, then Dia. Next time it should be quicker, so Ana remembers Dia. A shortcut!', flat, { Ana: 'now', Dia: 'now' }),
    pic('Everybody has the same boss at the top now. Same boss, same group.', flat, { Ana: 'good', Ben: 'good', Cem: 'good', Dia: 'good' }),
  ];
};
const letters = (): Frame[] => {
  const spot: Record<string, [number, number]> = { '': [320, 35], c: [200, 95], ca: [200, 155], car: [130, 218], cat: [270, 218], d: [440, 95], do: [440, 155] };
  const count: Record<string, number> = { '': 0 }, f: Frame[] = [];
  const pic = (cap: string, way = '', tone: Tone = 'now') => f.push({ cap, nodes: Object.keys(count).map((id): Node => ({ id: 'l' + id, label: id.slice(-1) || '*', x: spot[id][0], y: spot[id][1], round: true, tone: id && way.startsWith(id) ? tone : undefined, tag: id ? String(count[id]) : 'root' })), edges: Object.keys(count).filter(Boolean).map((id): Edge => ['l' + id.slice(0, -1), 'l' + id, way.startsWith(id) ? tone : undefined]) });
  pic('A tree of letters. At the start there is only the root. We put in: car, cat, do.');
  for (const [w, say] of [['car', 'car walks down: c, a, r. It builds the way and leaves a 1 at each letter.'], ['cat', 'cat goes the SAME way for c and a. They now say 2. Only the t is new.'], ['do', 'do starts with another letter, so it gets its own way.']]) {
    for (let i = 1; i <= w.length; i++) count[w.slice(0, i)] = (count[w.slice(0, i)] ?? 0) + 1;
    pic(say, w);
  }
  pic('How many words start with "ca"? Go to c...', 'c', 'good'); pic('...and to a. It says 2. Done, after two steps, even with a million words.', 'ca', 'good');
  pic('And "cow"? c is there, but from c no way goes to o. So nobody: 0.', 'c', 'look');
  return f;
};

// ---- expert
const doorShuts = (): Frame[] => {
  const pic = (cap: string, line: number, door?: Tone, label = ''): Frame => ({ cap, nodes: [...['{', 'Door d;', 'play', '}', 'go on'].map((l, i): Node => ({ id: 'l' + i, label: l, x: 160, y: 40 + i * 48, tone: i === line ? 'now' : undefined })), ...(door ? [{ id: 'd', label, x: 460, y: 130, tone: door, tag: 'the door' }] : [])] });
  return [pic('Robo goes into the room.', 0), pic('Door d; The door is made, and it opens.', 1, 'good', 'open'), pic('Robo plays. The door is still open.', 2, 'good', 'open'), pic('The } is the end of the room. The door shuts BY ITSELF. Nobody had to remember it.', 3, 'look', 'shut'), pic('Robo goes on. Nothing is left lying around.', 4)];
};
const oneOwner = (): Frame[] => {
  const pic = (cap: string, who?: 'p' | 'q'): Frame => ({ cap, nodes: [{ id: 'p', label: 'p', x: 170, y: 70, tone: who === 'p' ? 'good' : 'off', tag: who === 'p' ? 'owner' : 'empty' }, { id: 'q', label: 'q', x: 170, y: 200, tone: who === 'q' ? 'good' : 'off', tag: who === 'q' ? 'owner' : 'empty' }, ...(who ? [{ id: 'x', label: '5', x: 460, y: 135, tone: 'now' as Tone, round: true }] : [])], edges: who ? [[who, 'x', 'good']] : [] });
  return [pic('p holds the only string to the balloon.', 'p'), pic('auto q = p;   Not allowed! There is only one string. It does not compile.', 'p'), pic('auto q = move(p);   p hands the string over. The balloon did not move, only the owner changed.', 'q'), pic('q leaves the room. The balloon is cleaned up by itself. No delete.')];
};
const lastOne = (): Frame[] => {
  const pic = (cap: string, inside: string[]): Frame => ({ cap, nodes: [...inside.map((k): Node => ({ id: k, label: k, x: 170, y: 60 + 'abc'.indexOf(k) * 75, tone: 'good' })), { id: 'x', label: inside.length ? 'light on' : 'light off', x: 460, y: 135, tone: inside.length ? 'now' : 'off', tag: `count ${inside.length}` }], edges: inside.map((k): Edge => [k, 'x', 'good']) });
  return [pic('a makes the thing. One owner.', ['a']), pic('auto b = a;   One more kid in the room. The counter says 2.', ['a', 'b']), pic('c comes, too.', ['a', 'b', 'c']), pic('a leaves. The light stays on, others still need it.', ['b', 'c']), pic('b leaves.', ['c']), pic('c was the last one. The counter is 0, and the light goes off.', [])];
};
const hole = (): Frame[] => {
  const old = (t: Tone = 'good') => row([1, 2, 3], range(0, 3, t), {}, 70, undefined, 'old');
  const note = (t: Tone): Node => ({ id: 'n', label: 'first', x: 90, y: 150, tone: t });
  return [
    { cap: 'int& first = v[0];   first is a note to box number 0.', nodes: [...old(), note('now')], edges: [['n', 'old0', 'now']] },
    { cap: 'v.push_back(4);   The row is full. It moves to a bigger house!', nodes: [...old('off'), note('now'), ...row([1, 2, 3, 4], range(0, 4, 'good'), {}, 220, undefined, 'new')], edges: [['n', 'old0', 'now']] },
    { cap: 'The old house is torn down. But the note still says the OLD address.', nodes: [...old('off').map(n => ({ ...n, label: '?' })), note('look'), ...row([1, 2, 3, 4], range(0, 4, 'good'), {}, 220, undefined, 'new')], edges: [['n', 'old0', 'look']] },
    { cap: 'int first = v[0];   A copy has its own box. The row may move as often as it likes.', nodes: [{ ...note('good'), label: '1', tag: 'first' }, ...row([1, 2, 3, 4], range(0, 4, 'good'), {}, 220, undefined, 'new')] },
  ];
};
const race = (): Frame[] => {
  const pic = (cap: string, box: number, a: string, b: string, on: 'a' | 'b' | 'ab' | '', bad = false): Frame => ({ cap, nodes: [{ id: 'a', label: a, x: 130, y: 135, tone: on.includes('a') ? 'now' : undefined, tag: 'Robo A' }, { id: 'x', label: String(box), x: 320, y: 135, tone: bad ? 'look' : 'good', tag: 'the box' }, { id: 'b', label: b, x: 510, y: 135, tone: on.includes('b') ? 'now' : undefined, tag: 'Robo B' }] });
  return [pic('Two robots want to add 1. The box says 5. In the end it should be 7.', 5, '-', '-', ''), pic('A looks into the box: 5.', 5, 'sees 5', '-', 'a'), pic('B looks, too, before A is done: 5.', 5, 'sees 5', 'sees 5', 'b'), pic('A adds one and writes 6.', 6, 'wrote 6', 'sees 5', 'a'), pic('B also adds one to ITS 5, and writes 6.', 6, 'wrote 6', 'wrote 6', 'b'), pic('It says 6, not 7. One count is lost! That is a data race.', 6, 'wrote 6', 'wrote 6', '', true), pic('With atomic<int> nobody can come in between: 5, 6, 7.', 7, 'done', 'done', '')];
};
const keys = (): Frame[] => {
  const mia: Node = { id: 'm', label: 'Mia', x: 130, y: 135 }, tom: Node = { id: 't', label: 'Tom', x: 510, y: 135 };
  const red: Node = { id: 'r', label: 'red', x: 320, y: 60 }, blue: Node = { id: 'b', label: 'blue', x: 320, y: 210 };
  return [{ cap: 'Two keys. Both kids need both keys.', nodes: [mia, tom, red, blue] },
    { cap: 'Mia takes the red one. At the same time Tom takes the blue one.', nodes: [mia, tom, { ...red, tone: 'good' }, { ...blue, tone: 'good' }], edges: [['m', 'r', 'good'], ['t', 'b', 'good']] },
    { cap: 'Mia waits for blue. Tom waits for red. Nobody lets go. Deadlock!', nodes: [{ ...mia, tone: 'look' }, { ...tom, tone: 'look' }, red, blue], edges: [['m', 'r', 'good'], ['t', 'b', 'good'], ['m', 'b', 'look'], ['t', 'r', 'look']] },
    { cap: 'scoped_lock takes both at once. Mia has both, Tom waits at the door.', nodes: [{ ...mia, tone: 'good' }, { ...tom, tone: 'off' }, red, blue], edges: [['m', 'r', 'good'], ['m', 'b', 'good']] },
    { cap: 'Mia is done and gives both back. Now it is the turn of Tom.', nodes: [{ ...mia, tone: 'off' }, { ...tom, tone: 'good' }, red, blue], edges: [['t', 'r', 'good'], ['t', 'b', 'good']] }];
};
const dijkstra = (): Frame[] => {
  const spot: [number, number][] = [[110, 135], [330, 50], [330, 215], [540, 215]], ways: [number, number, number][] = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5]];
  const dist = [0, Infinity, Infinity, Infinity], done = new Set<number>(), f: Frame[] = []; let heap: [number, number][] = [[0, 0]];
  const pic = (cap: string, now?: number, via?: number) => f.push({ cap, nodes: spot.map(([x, y], i) => ({ id: 'g' + i, label: String(i), x, y, round: true, tone: i === now ? 'now' : done.has(i) ? 'good' : undefined, tag: dist[i] === Infinity ? '?' : `${dist[i]} mi` })), edges: ways.map(([a, b, w]): Edge => ['g' + a, 'g' + b, now !== undefined && via !== undefined && [a, b].includes(now) && [a, b].includes(via) ? 'now' : undefined, String(w)]) });
  pic('Four towns. The numbers on the roads are miles. How far is everything from town 0?');
  while (heap.length) {
    heap = heap.sort((a, b) => a[0] - b[0]); const [d, u] = heap.shift()!;
    if (d > dist[u]) { pic(`Town ${u} comes out again with ${d}. That is an old, longer way. Skip it.`); continue; }
    pic(`The nearest one in the heap is town ${u}, ${d} miles. That is its shortest way for sure.`, u); done.add(u);
    for (const [a, b, w] of ways) { const v = a === u ? b : b === u ? a : -1; if (v < 0 || done.has(v)) continue;
      const better = d + w < dist[v], before = dist[v]; if (better) { dist[v] = d + w; heap.push([d + w, v]); }
      pic(better ? `To town ${v} over here: ${d} + ${w} = ${d + w}. ${before === Infinity ? 'First way we know.' : `Better than ${before}!`} Write it down.` : `To town ${v}: ${d} + ${w} is not better than ${before}.`, u, v); }
  }
  pic('Done! Look at town 1: the way over town 2 is shorter than the straight road.');
  return f;
};

/** lesson id or pattern id -> its picture */
export const visuals: Record<string, () => Frame[]> = {
  'lesson-4': loop, 'lesson-arrays': biggest, 'lesson-recursion': recursion, 'lesson-sorting': bubble, 'lesson-binary-search': binary, 'lesson-pointers': pointers, 'lesson-rule3': copies,
  'lesson-life': life, 'lesson-big-o': bigO, 'lesson-dynarray': grow, 'lesson-linked-list': linked, 'lesson-dlist': doubly, 'lesson-stack-queue': stackQueue, 'lesson-hash': hashing, 'lesson-sets': sets,
  'lesson-merge': mergeSort, 'lesson-trees': depth, 'lesson-bst': bst, 'lesson-heap': heap, 'lesson-huffman': huffman, 'lesson-graphs': graph, 'lesson-bfs-dfs': search, 'lesson-pick': pairHash,
  'lesson-raii': doorShuts, 'lesson-unique': oneOwner, 'lesson-shared': lastOne, 'lesson-danger': hole, 'lesson-threads': race, 'lesson-locks': keys, 'lesson-dijkstra': dijkstra,
  hash: pairHash, two: twoEnds, window: windowed, prefix, stack: brackets, binary, list: turnAround, tree: depth, graph: search, heap, back: bags, dp: stairs, greedy: cheapFirst, intervals: glue, topo: dressing, union: bosses, trie: letters,
};
