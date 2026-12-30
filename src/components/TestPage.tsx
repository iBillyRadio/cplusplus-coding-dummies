import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { pages, quizzes, speed, verdicts } from '../data/testpage';
import { progress } from '../utils/progress';
import { Btn, Card, Code, Head, Quiz } from './ui';

const Mock = ({ page }: { page: typeof pages[number] }) => {
  const [n, setN] = useState(0), t = page.parts[n];
  return <div>
    <p className="mb-3 text-lg">{page.intro}</p>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="grid min-w-0 content-start grid-cols-1 gap-1 rounded-xl border border-zinc-600 bg-zinc-900 p-2">{page.parts.map((x, i) => <button key={x.name} aria-pressed={i === n} aria-label={x.name} onClick={() => setN(i)}
        className={`flex gap-3 rounded-lg border-2 px-3 py-2 text-left ${i === n ? 'border-orange-500 bg-black' : 'border-transparent hover:border-zinc-600'}`}><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${i === n ? 'bg-orange-700' : 'bg-zinc-700'}`}>{i + 1}</span>
        <span className={`min-w-0 whitespace-pre-wrap wrap-anywhere ${x.code ? 'font-mono text-sm' : ''}`}>{x.show}</span></button>)}</div>
      <div className="lg:sticky lg:top-4 lg:self-start" aria-live="polite"><div className="rounded-xl border-2 border-orange-500 p-4"><p className="mb-2 text-xl font-bold text-orange-300">{n + 1}. {t.name}</p><p className="text-lg">{t.tell}</p><p className="mt-3 text-lg"><b className="text-green-300">What you do: </b>{t.todo}</p>
        <div className="mt-4 flex gap-2"><Btn plain disabled={n === 0} onClick={() => setN(n - 1)}>Back</Btn><Btn disabled={n === page.parts.length - 1} onClick={() => setN(n + 1)}>Next part<ArrowRight size={18} /></Btn></div></div></div>
    </div></div>;
};

export const Verdicts = ({ only }: { only?: string }) => <div className="grid gap-3">{verdicts.filter(v => !only || v.word === only).map(v => <div key={v.word} className="rounded-xl bg-zinc-900 p-4">
  <p className={`text-lg font-bold ${v.word === 'Accepted' ? 'text-green-300' : 'text-red-300'}`}>{v.word}</p><p className="text-lg">{v.kid}</p><ul className="ml-5 mt-2 list-disc text-zinc-300">{v.look.map(l => <li key={l}>{l}</li>)}</ul></div>)}</div>;

export const TestPageView = () => {
  const [k, setK] = useState(0);
  return <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5">
    <h1 className="text-3xl font-extrabold sm:text-4xl">How to read the test page</h1>
    <Card><div className="space-y-3 text-xl leading-relaxed">
      <p>You know how to swim. Then somebody throws you into a pool where all the signs are in another language. That is how LeetCode and HackerRank feel the first time.</p>
      <p>It is not that you can not code. Nobody told you what the page wants! So let us walk over the page together, one piece at a time.</p></div></Card>
    <Card><Head>Touch a part, and it tells you what it is</Head>
      <div className="mb-4 flex flex-wrap gap-2">{pages.map((p, i) => <button key={p.id} aria-pressed={k === i} onClick={() => setK(i)} className={`rounded-xl px-4 py-2 font-bold ${k === i ? 'bg-orange-700' : 'bg-zinc-800 hover:bg-zinc-700'}`}>{p.name}</button>)}</div>
      <Mock key={k} page={pages[k]} /><p className="mt-3 text-sm text-zinc-400">These are our own drawings to practice with. The real sites look a little different, and they move their buttons sometimes.</p></Card>
    <Card><Head>Read the first line of the function</Head><Code>{'vector<int>   twoSum   ( vector<int>& nums,  int target )'}</Code>
      <div className="mt-3 space-y-2 text-lg"><p><b className="text-orange-300">vector&lt;int&gt;</b> in front: what you must give back. Here a row of whole numbers. void would mean: give nothing back, change the row itself.</p>
        <p><b className="text-orange-300">twoSum</b>: the name the hidden main calls. Never change it.</p><p><b className="text-orange-300">nums, target</b>: your boxes. They are already full when you start.</p>
        <p><b className="text-orange-300">&amp;</b>: you get the real row, not a copy. Nothing special to do.</p><p><b className="text-orange-300">ListNode*</b> or <b className="text-orange-300">TreeNode*</b>: a linked list or a tree. The struct stands above it in a comment. It is already there, do not write it again!</p></div></Card>
    <Card><Head>The constraints tell you which pattern to use</Head><p className="mb-3 text-lg">Find the longest length n. Then look here. A computer does very roughly 100 million small steps in a second.</p>
      <div className="grid gap-2">{speed.map(s => <div key={s[0]} className="grid gap-1 rounded-xl bg-zinc-900 p-3 sm:grid-cols-[11rem_12rem_1fr]"><b className="font-mono">{s[0]}</b><span className="font-mono text-orange-200">{s[2]}</span><span>{s[3]}</span></div>)}</div>
      <p className="mt-3 text-lg">And how big are the numbers? An int ends near 2 billion (2 * 10^9). If you add or multiply many big ones, use long long.</p></Card>
    <Card><Head>What the red words mean, and what to do</Head><Verdicts /></Card>
    <Card><Head>Mean little tests to try before you submit</Head><ul className="ml-6 list-disc space-y-1 text-lg"><li>Nothing at all: an empty row. (Only if the constraints allow 0.)</li><li>Only one thing.</li><li>All the same: [5, 5, 5].</li><li>Numbers below zero.</li><li>The answer is the very first or the very last one.</li><li>There is no answer.</li></ul></Card>
    <Card><Head>Your first five minutes</Head><ol className="ml-6 list-decimal space-y-2 text-lg"><li>Read the rules of the test. May you look things up? Use your own editor? Some tests notice when you leave the page.</li><li>Is there a practice question? Do it, just to learn the buttons.</li><li>Read all questions. Start with the easiest.</li><li>Read only: description, first example, constraints. In this order.</li><li>Function or whole program? return or cout?</li><li>Solve the example by hand. Spot the pattern. Write your <a className="text-orange-300 underline" href="#/pseudo">pseudocode</a>.</li><li>Now write code. Run, mean tests, Submit.</li></ol></Card>
    {quizzes.map((q, i) => <Card key={q.q}><Head>Question {i + 1} of {quizzes.length}</Head><Quiz {...q} onRight={() => progress.quiz('tp-' + i)} /></Card>)}
    <Card><Head>Now try it for real</Head><p className="mb-4 text-lg">The practice interview looks and acts like a real test: constraints, Run, Submit, hidden tests, and the real red words. But when it turns red, you can ask what it means.</p><Btn onClick={() => { location.hash = '/test'; }}>To the practice interview<ArrowRight size={18} /></Btn></Card>
  </div>;
};
