import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { indent, plain, words, warmups } from '../data/pseudo';
import { draft, progress } from '../utils/progress';
import { Btn, Card, Code, Head, Quiz } from './ui';

/** the plan, with the steps moved in */
export const Plain = ({ lines }: { lines: string[] }) => <ol className="space-y-1 rounded-xl bg-zinc-900 p-4 text-lg">{lines.map((l, i) => <li key={i} style={{ marginLeft: indent(l) * 14 }}>{plain(l)}</li>)}</ol>;

/** put the mixed lines in the right order */
export const Order = ({ lines, onDone }: { lines: string[]; onDone: () => void }) => {
  const mix = () => { const a = lines.map((_, i) => i); do { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } while (a.every((x, i) => x === i)); return a; };
  const [left, setLeft] = useState(mix), [put, setPut] = useState<number[]>([]), [no, setNo] = useState<number | null>(null);
  // next in line, or one of the ~ lines that stand together with it
  const fits = (n: number) => {
    const first = Math.min(...left);
    if (plain(lines[n]) === plain(lines[first])) return true;
    return lines.slice(first, n + 1).every(l => l.startsWith('~')) && n > first;
  };
  const click = (n: number) => {
    if (!fits(n)) return setNo(n);
    const rest = left.filter(x => x !== n);
    setNo(null); setPut([...put, n]); setLeft(rest);
    if (!rest.length) onDone();
  };
  return <div>
    <p className="mb-2">Touch the lines in the right order. What happens first?</p>
    {put.length > 0 && <Plain lines={put.map(i => lines[i])} />}
    <div className="mt-3 grid gap-2">{left.map(n => <button key={n} onClick={() => click(n)} className={`rounded-xl border px-4 py-2 text-left text-lg ${no === n ? 'border-red-500 bg-red-950' : 'border-zinc-600 bg-zinc-900 hover:bg-zinc-800'}`}>{plain(lines[n])}</button>)}</div>
    <p aria-live="polite" className="mt-3 min-h-7 text-lg">{no !== null ? 'Not yet! Something else has to happen before that. Do the example with your finger: what do you need next?' : left.length ? '' : <span className="text-green-300">That is the whole plan. The lines that are moved in belong to the line above them.</span>}</p>
    {!left.length && <Btn plain onClick={() => { setLeft(mix()); setPut([]); }}><RotateCcw size={18} />Mix it again</Btn>}
  </div>;
};

/** first try it yourself; nobody grades this */
export const Own = ({ id }: { id: string }) => {
  const [text, setText] = useState(() => draft.get('own_' + id, ''));
  return <label className="block"><span className="mb-2 block">Try it in your own words first. One small step per line. Nobody grades this, it is your scratch paper.</span>
    <textarea value={text} rows={5} onChange={e => { setText(e.target.value); draft.set('own_' + id, e.target.value || null); }} placeholder={'for each number\n  if ...'} className="w-full rounded-xl border border-zinc-600 bg-zinc-900 p-3 text-lg" /></label>;
};

const Warm = ({ w }: { w: typeof warmups[number] }) => {
  const [ok, setOk] = useState(false);
  return <Card><Head>{w.title}</Head><p className="mb-3 rounded-xl bg-zinc-900 p-3 text-lg">{w.ask}</p>
    <Order lines={w.plan} onDone={() => { setOk(true); progress.quiz(w.id); }} />
    {ok && <div className="mt-4"><p className="mb-2 text-lg">Now look: each line of the plan became one line of C++. The hard thinking was already done!</p><Code>{w.cpp}</Code></div>}</Card>;
};

export const PseudoView = () => <div className="mx-auto grid max-w-4xl gap-5">
  <h1 className="text-3xl font-extrabold sm:text-4xl">Pseudocode: plan before you code</h1>
  <Card><div className="space-y-3 text-xl leading-relaxed">
    <p>Say it like "soo-doh code". Pseudo means "not real". So it is pretend code: your plan, in normal words.</p>
    <p>You build a LEGO castle. Do you grab any brick and hope? No. You look at the picture steps first. Pseudocode is your picture steps.</p>
    <p>Why does it help? Coding is two hard jobs at once: WHAT should happen, and HOW do I spell it in C++. Do both together and your head gets full. That is when people freeze. So do one job, then the other.</p>
    <p>There is no wrong spelling here. No ; and no {'{ }'}. No computer will ever read it. Only you.</p></div></Card>
  <Card><Head>How to get from a question to a plan</Head><ol className="ml-6 list-decimal space-y-3 text-lg">
    <li><b>Do it by hand.</b> Take the small example. Find the biggest of [3, 9, 5] with your finger. Go slowly!</li>
    <li><b>Say out loud what you did.</b> "I start with 3. I look at 9. It is bigger, so I remember 9. I look at 5. Not bigger."</li>
    <li><b>Make it work for ANY numbers.</b> Not "I look at 9", but "for each number". Not "I remember 9", but "best = this number".</li>
    <li><b>One small step per line.</b> Move a line in when it belongs to the line above.</li>
    <li><b>Test the plan with your finger.</b> Go line by line with the example. Is the answer right? Then try an empty row, or one with twins.</li>
    <li><b>Only now: C++.</b> Write each line as a // comment. Then put the code under it.</li></ol></Card>
  <Card><Head>You only need a few words</Head><div className="grid gap-3">{words.map(([s, c, w]) => <div key={s} className="grid gap-1 border-b border-zinc-800 pb-3 sm:grid-cols-3"><b className="text-lg">{s}</b><code className="font-mono text-orange-200">{c}</code><span className="text-zinc-300">{w}</span></div>)}</div></Card>
  <Card className="border-orange-500!"><Head>This is where many people get stuck</Head><div className="space-y-3 text-lg">
    <p><b>Too big:</b> "sort it and find the pair". How? If you can not do a line with your finger, cut it into smaller lines.</p>
    <p><b>Too small:</b> "int i equals zero semicolon". That is already C++. Say "for each number".</p>
    <p><b>Only for the example:</b> "if it is 9". What if there is no 9? Give it a name: "if it is bigger than best".</p>
    <p><b>Forgot what to remember:</b> ask yourself: what would I write on my hand while I do this? Each of those things is a variable.</p></div></Card>
  {warmups.map(w => <Warm key={w.id} w={w} />)}
  <Card><Head>Quick question</Head><Quiz q="Which one is good pseudocode?" a={['solve the problem', 'for each number: if it is even, add 1 to count', 'for (int i = 0; i < n; i++) if (v[i] % 2 == 0) c++;']} right={1} why="Small steps in normal words. The first one is too big, the last one is already C++." onRight={() => progress.quiz('ps-quiz')} /></Card>
  <Card><Head>Now with real interview questions</Head><p className="mb-4 text-lg">In the gym every problem has a pseudocode step before the code. In a real interview, write your plan down and explain it first. Then they can see how you think, even if the code is not finished.</p><Btn onClick={() => { location.hash = '/gym'; }}>To the gym<ArrowRight size={18} /></Btn></Card>
</div>;
