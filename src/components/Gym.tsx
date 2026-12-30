import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, CheckCircle, Circle, Eye, Lightbulb, ListOrdered, Play, RotateCcw } from 'lucide-react';
import { patterns, problems, spots, type Problem } from '../data/practice';
import { names } from '../data/courses';
import { day, draft, progress, useProgress } from '../utils/progress';
import { compiler, judge, type Verdict } from '../utils/run';
import { coachProblem, type Advice } from '../utils/coach';
import { CoachCard } from './Coach';
import { OwnWay } from './OwnWay';
import { speeds } from '../data/speed';
import { HowFast, ToolChips } from './Speed';
import { Btn, Card, Code, Head, Loading, StepPlayer } from './ui';

import { indent, plain, pseudo } from '../data/pseudo';
import { limits } from '../data/testpage';
import { Order, Own, Plain } from './Pseudo';
import { Verdicts } from './TestPage';

const Editor = lazy(() => import('./Editor'));
const shuffle = <T,>(a: readonly T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const pat = (id: string) => patterns.find(p => p.id === id)!;
// these two often work together, so it would not be fair to make you choose
const TWINS = [['graph', 'tree'], ['heap', 'hash'], ['graph', 'union'], ['graph', 'topo'], ['intervals', 'greedy'], ['trie', 'hash'], ['trie', 'tree'], ['dp', 'greedy']];
/** the right pattern between three others, always in the same mixed order for this render */
const choices = (right: string) => { const a = shuffle([right, ...shuffle(patterns.filter(p => p.id !== right && p.id !== 'stdin' && !TWINS.some(t => t.includes(right) && t.includes(p.id)))).slice(0, 3).map(p => p.id)]); return a; };

/** choose a pattern: every choice says what it does, and a wrong one says why it does not fit */
const Choose = ({ ids, right, why, onRight }: { ids: string[]; right: string; why: string; onRight: () => void }) => {
  const [tried, setTried] = useState<string[]>([]);
  const last = tried.at(-1), won = last === right;
  return <div>
    <div className="grid gap-2">{ids.map(id => { const t = pat(id), was = tried.includes(id);
      return <button key={id} disabled={won || was} onClick={() => { setTried([...tried, id]); if (id === right) onRight(); }}
        className={`rounded-xl border px-4 py-3 text-left ${was ? (id === right ? 'border-green-500 bg-green-950' : 'border-red-500 bg-red-950') : 'border-zinc-600 bg-zinc-900 enabled:hover:bg-zinc-800'}`}><b className="block text-lg">{t.name.split(':')[0]}</b><span className="text-zinc-300">{t.job}</span></button>; })}</div>
    <div aria-live="polite" className="mt-3 text-lg">{last && (won ? <p><b className="text-green-300">Yes!</b> {why}</p>
      : <p><b className="text-red-300">Not this one.</b> You take {pat(last).name.split(':')[0]} when the question says things like: {pat(last).clues}. Is that in this question?</p>)}</div>
  </div>;
};

export const Gym = () => {
  const p = useProgress(), due = problems.filter(x => p.gym[x.id] && p.gym[x.id].due <= day());
  return <div className="mx-auto max-w-5xl">
    <h1 className="text-3xl font-extrabold sm:text-4xl">Interview gym</h1>
    <Card className="my-5"><div className="space-y-3 text-lg">
      <p>You can know every data structure and still get stuck on LeetCode. That is normal! School teaches you the tools. The question never tells you WHICH tool.</p>
      <p>So here you train that one thing: read, spot the pattern, then build. Every problem goes the same way:</p>
      <ol className="ml-6 list-decimal space-y-1"><li><b>Spot</b> the pattern. No code yet.</li><li><b>Plan</b> in small words: by hand, the slow way, what hurts, the trick.</li><li><b>Pseudocode</b>: the plan line by line, in normal words. <a className="text-orange-300 underline" href="#/pseudo">Never done that? Start here.</a></li><li><b>Fill the gaps</b> in the code.</li><li><b>Alone</b>, from an empty page. Only this counts as solved.</li></ol>
      <p>Solved problems come back after 1, 3, 7, 14 and 30 days, so they stay in your head.</p></div></Card>
    {due.length > 0 && <Card className="mb-5 border-orange-500!"><Head>Again today</Head><div className="flex flex-wrap gap-2">{due.map(d => <a key={d.id} href={`#/gym/${d.id}`} className="rounded-lg bg-orange-800 px-3 py-2 font-bold hover:bg-orange-700">{d.title}</a>)}</div></Card>}
    <div className="grid gap-4 md:grid-cols-2">{patterns.map(t => { const all = problems.filter(x => x.pattern === t.id);
      return <Card key={t.id}>
        <a href={`#/gym/pattern/${t.id}`} className="text-lg font-bold text-orange-300 underline">{t.name}</a>
        <p className="my-2 text-zinc-300">{t.kid}</p>
        {all.map(x => <a key={x.id} href={`#/gym/${x.id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-zinc-800">{p.gym[x.id] ? <CheckCircle size={16} className="shrink-0 text-green-400" aria-label="solved" /> : <Circle size={16} className="shrink-0 text-zinc-500" />}{x.title}<span className="ml-auto text-sm text-zinc-400">{x.level}</span></a>)}
      </Card>; })}</div>
  </div>;
};

export const PatternView = ({ id }: { id: string }) => { const t = pat(id);
  return <div className="mx-auto grid max-w-4xl gap-5">
    <h1 className="text-3xl font-extrabold">{t.name}</h1>
    <Card><p className="text-xl">{t.kid}</p></Card>
    <Card><Head>Words in the question that whisper it</Head><p className="text-lg">{t.clues}</p></Card>
    {id !== 'stdin' && <Card><Head>Watch it move</Head><StepPlayer id={id} /></Card>}
    <Card><Head>The shape to know by heart</Head><Code>{t.shape}</Code></Card>
    <Card><Head>It is built from</Head><p className="flex flex-wrap gap-2">{t.lessons.map(l => <a key={l} href={`#/learn/${l}`} className="rounded-lg bg-zinc-800 px-3 py-1 hover:bg-zinc-700">{names[l]}</a>)}</p></Card>
    <Card><Head>Now you</Head>{problems.filter(x => x.pattern === id).map(x => <a key={x.id} href={`#/gym/${x.id}`} className="block py-1 text-lg text-orange-300 underline">{x.title}</a>)}</Card>
  </div>; };

const LABEL = { good: 'Right', bad: 'Wrong', slow: 'Right, but too slow', crash: 'It broke here', never: 'Not reached' };
const Results = ({ v, inside }: { v: Verdict; inside?: boolean }) => <div role={inside ? undefined : 'status'} className="grid gap-2">
  {v.error && <pre className="overflow-auto whitespace-pre-wrap rounded-xl border border-red-500 bg-red-950 p-3 font-mono text-sm">{v.error}</pre>}
  {v.tests.map((t, i) => <div key={i} className={`rounded-xl border p-3 ${t.state === 'good' ? 'border-green-600 bg-green-950' : 'border-red-500 bg-red-950'}`}>
    <b>{LABEL[t.state]}</b>: <span className="font-mono text-sm">{t.name}</span>
    {t.state === 'bad' && <pre className="mt-1 whitespace-pre-wrap font-mono text-sm">yours: {t.got || '(nothing)'}{'\n'}right: {t.want || '(nothing)'}</pre>}
    {t.state === 'slow' && <p className="text-sm">Do you do the same work again and again? Look for a loop in a loop.</p>}
    {t.said && <pre className="mt-1 whitespace-pre-wrap font-mono text-xs text-zinc-300">you printed: {t.said}</pre>}
  </div>)}
</div>;

/** the words a real test page uses */
const verdict = (v: Verdict) => {
  if (v.all) return 'Accepted';
  const t = v.tests.find(x => x.state !== 'good');
  if (!t) return 'Compile Error';
  return t.state === 'bad' ? 'Wrong Answer' : t.state === 'slow' || v.error.startsWith('Time is up') ? 'Time Limit Exceeded' : 'Runtime Error';
};
/** like on a real test: only the verdict, and help if you ask for it */
const Real = ({ v, sample }: { v: Verdict; sample: boolean }) => { const w = verdict(v), good = v.tests.filter(t => t.state === 'good').length;
  return <div role="status" className={`rounded-xl border p-4 ${v.all ? 'border-green-600 bg-green-950' : 'border-red-500 bg-red-950'}`}>
    <p className="text-xl font-bold">{w}</p>
    {w === 'Compile Error' ? <pre className="mt-2 whitespace-pre-wrap font-mono text-sm">{v.error}</pre> : <p>{good} of {v.tests.length} {sample ? 'sample tests' : 'tests, hidden ones too'}</p>}
    {sample && v.all && <p className="mt-2">Good, but that was only the test you can see. Think of mean ones: empty, one, twins, below zero. Then press Submit.</p>}
    {!v.all && <details className="mt-3"><summary className="cursor-pointer font-bold">What does that mean?</summary><div className="mt-2"><Verdicts only={w} /></div></details>}
    {!v.all && v.tests.length > 0 && <details className="mt-3"><summary className="cursor-pointer font-bold">{sample ? 'Show me the test' : 'Show me the hidden test (a real test may not do this)'}</summary><div className="mt-2"><Results inside v={{ ...v, tests: v.tests.filter(t => t.state !== 'good').slice(0, 1) }} /></div></details>}
  </div>; };

/** the plan as comments inside the empty function */
const noted = (p: Problem) => { const pad = p.pattern === 'stdin' ? 2 : 4, all = pseudo[p.id].map(l => ' '.repeat(pad + indent(l)) + '// ' + plain(l)).join('\n');
  return p.pattern === 'stdin' ? p.start.replace('  \n', () => all + '\n') : p.start.replace(/\n {4}\n/, () => '\n' + all + '\n'); };

const Solve = ({ p, start, name, onAll, real }: { p: Problem; start: string; name: string; onAll: (code: string) => void; real?: boolean }) => {
  const key = `gym_${p.id}_${name}`;
  const [code, setCode] = useState(() => draft.get(key, start));
  const [v, setV] = useState<Verdict | null>(null);
  const [sample, setSample] = useState(false);
  const [busy, setBusy] = useState(false), [help, setHelp] = useState<{ a: Advice; code: string } | null>(null), [asking, setAsking] = useState(false), [line, setLine] = useState<number>();
  const [cc, setCc] = useState<string | null | undefined>(undefined);
  useEffect(() => { void compiler().then(setCc); }, []);
  const edit = (c: string) => { setCode(c); setLine(undefined); draft.set(key, c === start ? null : c); };
  const go = async (one = false) => {
    if (busy || !cc) return;
    setHelp(null); setLine(undefined);
    if (code.includes('___')) return setV({ tests: [], all: false, error: 'There is still a gap: ___' });
    setBusy(true); const r = await judge(one ? { ...p, tests: p.tests.slice(0, 1) } : p, code); setBusy(false); setSample(one); setV(r); if (r.all && !one) onAll(code);
    if (!r.all && !real) await coach(r);
  };
  const coach = async (r: Verdict) => { if (asking) return; setAsking(true); const a = await coachProblem(p, code, r).catch(() => null); setAsking(false); if (a) { setHelp({ a, code }); setLine(a.line); } };
  return <div className="grid gap-3">
    <div className="h-[52vh]"><Suspense fallback={<p>Loading...</p>}><Editor code={code} line={line} onChange={edit} onRun={() => void go(real)} /></Suspense></div>
    <div className="flex flex-wrap gap-2">{real && <Btn plain onClick={() => void go(true)} disabled={busy || !cc}><Play size={18} />{busy ? 'Working...' : 'Run'}</Btn>}<Btn onClick={() => void go()} disabled={busy || !cc}>{real ? <><Check size={18} />Submit</> : <><Play size={18} />{busy ? 'Working...' : 'Run all tests'}</>}</Btn><Btn plain onClick={() => { if (code === start || confirm('Start again? What you typed goes away.')) { edit(start); setV(null); } }}><RotateCcw size={18} />Start again</Btn>
      {name === 'alone' && <Btn plain onClick={() => { if (code === start || confirm('This replaces what you typed. Okay?')) edit(noted(p)); }}><ListOrdered size={18} />Put in the pseudocode as comments</Btn>}</div>
    <Loading />
    {cc === null && <p className="rounded-xl border border-orange-500 bg-black p-3">This browser is too old to run C++, so the tests can not run. Update it (Chrome, Edge, Firefox or Safari). Or on your own computer: install Visual Studio with C++, or g++, and start the app with <code>npm run dev</code>.</p>}
    {v && real && <Real v={v} sample={sample} />}
    {v && real && !v.all && !help && <div><Btn plain disabled={asking} onClick={() => void coach(v)}><Lightbulb size={18} />{asking ? 'Looking at your code...' : 'Help me find it (a real test will not)'}</Btn></div>}
    {asking && !real && <p role="status" className="text-lg text-zinc-200">Looking at what your code did...</p>}
    {help && <CoachCard key={help.code + help.a.title} a={help.a} code={help.code} word={v && verdict(v) !== 'Compile Error' && !v.error ? verdict(v) : undefined} onLine={setLine} />}
    {v && !real && !v.all && help && v.tests.length > 0 && v.tests.every(t => t.state === 'good' || t.state === 'slow') && <HowFast key={help.code} p={p} code={help.code} />}
    {v && !real && (help && !v.tests.length ? null : <Results v={help ? { ...v, error: '' } : v} />)}
  </div>;
};

const Ask = ({ p, hide }: { p: Problem; hide?: boolean }) => <Card>
  <p className="mb-2 text-sm text-zinc-400">{p.level}{!hide && ` · the real one: ${p.like}`}</p>
  <p className="text-lg">{p.ask}</p>
  {!hide && <p className="mt-3 text-lg text-orange-200">In small words: {p.kid}</p>}
  <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-zinc-900 p-3 font-mono text-sm">{p.example}</pre>
  <p className="mt-3 text-sm font-bold">Constraints{!hide && <a className="ml-2 font-normal text-orange-300 underline" href="#/testpage">What is that?</a>}</p>
  <ul className="ml-5 list-disc font-mono text-sm text-zinc-200">{limits[p.id].map(l => <li key={l}>{l}</li>)}</ul>
</Card>;

const STEPS = ['Spot', 'Plan', 'Pseudocode', 'Fill the gaps', 'Alone'];
export const ProblemView = ({ p, alone }: { p: Problem; alone?: boolean }) => {
  const [step, setStep] = useState(alone ? 4 : 0);
  const [spotted, setSpotted] = useState(false);
  const [plan, setPlan] = useState(1);
  const [ordered, setOrdered] = useState(false);
  const [won, setWon] = useState(false), [mine, setMine] = useState('');
  const c = useMemo(() => choices(p.pattern), [p]);
  const saved = useProgress().gym[p.id];
  const nextOne = problems[problems.indexOf(p) + 1];
  const show = (n: number) => { setStep(n); setWon(false); };
  return <div className="mx-auto max-w-6xl">
    <h1 className="text-3xl font-extrabold">{p.title}</h1>
    <div className="my-4 flex flex-wrap items-center gap-2">{STEPS.map((s, i) => <button key={s} aria-current={i === step} onClick={() => show(i)} className={`rounded-xl px-4 py-2 font-bold ${i === step ? 'bg-orange-700' : 'bg-zinc-900 hover:bg-zinc-800'}`}>{i + 1}. {s}</button>)}
      {saved && <span className="flex items-center gap-1 text-green-300"><Check size={18} />Solved. It comes back on {saved.due}.</span>}</div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="grid content-start gap-4"><Ask p={p} />
        {step >= 3 && won && <Card className="border-green-500!"><Head>{step === 4 ? 'Solved, all by yourself!' : 'All tests are green!'}</Head><p className="mb-3">{step === 4 && speeds[p.id] ? 'Say out loud, like in an interview, what your code does and why it is right. And what does it cost? Guess below!' : `Say it out loud, like in an interview: it costs ${p.cost}. Why?`}</p>{step === 4 && <Usual p={p} />}
          {step === 3 ? <Btn onClick={() => show(4)}>Now alone<ArrowRight size={18} /></Btn> : <Btn onClick={() => { location.hash = nextOne ? '/gym/' + nextOne.id : '/test'; }}>Next problem<ArrowRight size={18} /></Btn>}</Card>}
        {step === 4 && won && <HowFast key={mine} p={p} code={mine} />}
        {step >= 2 && <Card><details><summary className="cursor-pointer font-bold">Look at the plan again</summary><Plan p={p} n={5} /></details></Card>}
        {step >= 3 && <Card><details open={step === 3}><summary className="mb-2 cursor-pointer font-bold">The pseudocode</summary><Plain lines={pseudo[p.id]} /></details></Card>}
        {step === 4 && <Card><details><summary className="cursor-pointer font-bold"><Eye size={16} className="inline" /> I give up for today, show me</summary><p className="my-2 text-zinc-300">That is okay! Read it, close it, and write it from memory.</p><Code>{p.answer}</Code></details></Card>}
      </div>
      <div>
        {step === 0 && <Card><Head>Which pattern do you smell?</Head>
          {p.pattern === 'stdin' ? <><p className="mb-3 text-lg">{pat('stdin').kid}</p><Btn onClick={() => show(1)}>To the plan<ArrowRight size={18} /></Btn></>
            : <><p className="mb-3 text-lg">Do not think about code yet. Which one could help here?</p><Choose ids={c} right={p.pattern} why={`Clue words: ${pat(p.pattern).clues}.`} onRight={() => { if (!spotted) progress.spot(); setSpotted(true); }} />{spotted && <Btn onClick={() => show(1)}>To the plan<ArrowRight size={18} /></Btn>}</>}</Card>}
        {step === 1 && <Card><Plan p={p} n={plan} /><div className="mt-4">{plan < 5 ? <Btn onClick={() => setPlan(plan + 1)}>And then?<ArrowRight size={18} /></Btn> : <Btn onClick={() => show(2)}>Write the pseudocode<ArrowRight size={18} /></Btn>}</div></Card>}
        {step === 2 && <div className="grid gap-4"><Card><Head>First you</Head><Own id={p.id} /></Card><Card><Head>Now put this plan in order</Head><Order lines={pseudo[p.id]} onDone={() => setOrdered(true)} />
          <div className="mt-4"><Btn plain={!ordered} onClick={() => show(3)}>{ordered ? 'Turn it into C++' : 'Skip to the code'}<ArrowRight size={18} /></Btn></div></Card></div>}
        {step === 3 && <Solve key="gaps" name="gaps" p={p} start={p.gaps} onAll={() => setWon(true)} />}
        {step === 4 && <Solve key="alone" name="alone" p={p} start={p.start} onAll={code => { setMine(code); setWon(true); progress.solved(p.id, p.level === 'Easy' ? 60 : 100); draft.set(`gym_${p.id}_alone`, null); }} />}
      </div>
    </div>
  </div>;
};
/** any way that passes the tests counts. This is the one the problem wanted to train */
const Usual = ({ p }: { p: Problem }) => <details className="mb-3"><summary className="cursor-pointer font-bold text-orange-300">Did you do it another way? It counts! Compare it with the usual way</summary>
  <OwnWay wanted={<>{pat(p.pattern).name}. {p.plan[3]}</>} code={p.answer} why={`It costs ${p.cost}. What does yours cost? If both cost the same, both are great answers. In an interview, say both ways out loud: that shows more than one right answer.`} /></details>;
const Plan = ({ p, n }: { p: Problem; n: number }) => <ol className="mt-2 space-y-3">{['By hand', 'The slow way', 'What hurts', 'The trick'].slice(0, n).map((t, i) => <li key={t} className="text-lg"><b className="text-orange-300">{t}.</b> {p.plan[i]}</li>)}
  {n >= 5 && <li className="text-lg"><b className="text-orange-300">Careful.</b> {p.traps}</li>}
  {n >= 4 && <li><p className="mb-2 text-zinc-300">From the toolbox (look what they cost!):</p><ToolChips code={p.answer} /></li>}</ol>;

export const Spot = () => {
  const [list, setList] = useState(() => shuffle(spots));
  const [i, setI] = useState(0), [ok, setOk] = useState(false), [missed, setMissed] = useState(0);
  const s = list[i], c = useMemo(() => (s ? choices(s.pattern) : []), [s]);
  const on = (n: number) => { setOk(false); setI(n); document.querySelector('main')?.scrollTo(0, 0); };
  const again = () => { setList([...list, s]); setMissed(missed + 1); setOk(true); };
  const [before, after] = s ? s.q.split(s.clue) : [];
  return <div className="mx-auto max-w-3xl">
    <h1 className="text-3xl font-extrabold">Spot the pattern</h1>
    <details className="my-4 text-lg text-zinc-200" open={i === 0}><summary className="cursor-pointer font-bold">New here? What is a pattern?</summary>
      <p className="mt-2">A pattern is a way to solve a puzzle that works for many puzzles. There are only about {patterns.length - 1} of them. Interview questions are the same few puzzles in new clothes.</p>
      <p className="mt-2">Read the question. Look at the example and solve it with your eyes. Then ask: which of the four would help me do that? You write no code, and a wrong guess costs nothing.</p></details>
    {s ? <Card>
      <p className="mb-2 text-sm text-zinc-400">{i + 1} of {list.length}</p>
      <p className="text-2xl font-bold">{ok ? <>{before}<mark className="rounded bg-orange-700 px-1 text-white">{s.clue}</mark>{after}</> : s.q}</p>
      <div className="my-4 rounded-xl bg-zinc-900 p-4"><p className="mb-1 text-sm text-orange-300">For example</p><p className="text-lg">{s.example}</p></div>
      <Choose key={i} ids={c} right={s.pattern} why={s.because} onRight={() => { if (!ok) progress.spot(); setOk(true); }} />
      {ok ? <div className="mt-4 grid gap-4">
        <div className="rounded-xl border border-green-600 p-4"><p className="mb-1 font-bold text-green-300">How {pat(s.pattern).name.split(':')[0]} solves it</p><p className="text-lg">{s.how}</p></div>
        <p className="text-zinc-300">The orange words in the question gave it away. Next time, look for words like: {pat(s.pattern).clues}.</p>
        <details><summary className="cursor-pointer font-bold text-orange-300">Show me this pattern moving</summary><div className="mt-3"><StepPlayer key={i} id={s.pattern} /></div></details>
        <div className="flex flex-wrap items-center gap-4"><Btn onClick={() => on(i + 1)}>Next<ArrowRight size={18} /></Btn><a className="text-orange-300 underline" href={'#/gym/pattern/' + s.pattern}>Learn more about it</a></div>
      </div> : <div className="mt-4"><Btn plain onClick={again}>I do not know. Explain it to me</Btn></div>}
    </Card>
      : <Card><Head>You did all of them!</Head><p className="mb-3">{missed ? `You asked for help ${missed} times, and those came back later.` : 'Without asking for help once!'}</p><Btn onClick={() => { setList(shuffle(spots)); setMissed(0); on(0); }}>Once more</Btn></Card>}
  </div>;
};

const MIN = 25;
export const Interview = () => {
  const [p, setP] = useState<Problem | null>(null), [left, setLeft] = useState(MIN * 60), [won, setWon] = useState(false), [seen, setSeen] = useState(false), [mine, setMine] = useState('');
  const ticking = p !== null && !won && !seen;
  useEffect(() => { if (!ticking) return; const end = Date.now() + left * 1000, t = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 1000); return () => clearInterval(t);
    // the end time is fixed when the clock starts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticking]);
  const start = () => { const q = shuffle(problems.filter(x => x !== p))[0]; draft.set(`gym_${q.id}_test`, null); setP(q); setLeft(MIN * 60); setWon(false); setSeen(false); };
  if (!p) return <div className="mx-auto max-w-3xl"><h1 className="mb-5 text-3xl font-extrabold">Practice interview</h1><Card><div className="space-y-3 text-lg">
    <p>It works like a real test page: <b>Run</b> tries the one test you can see, <b>Submit</b> tries the hidden ones too. <a className="text-orange-300 underline" href="#/testpage">Never seen such a page? Look here first.</a></p>
    <p>One problem you do not choose. {MIN} minutes. Nobody tells you the pattern. Talk out loud while you think!</p>
    <ol className="ml-6 list-decimal"><li>Say the question again in your own words.</li><li>Do the example by hand.</li><li>Ask: can it be empty? Below zero? Are there twins? Very many?</li><li>Say the slow way and what it costs.</li><li>Say what hurts, and which pattern helps.</li><li>Write the plan in pseudocode, one small step per line.</li><li>Turn it into C++. Walk through it with the example.</li></ol>
    <p className="text-zinc-300">Clock at zero? Nothing bad happens. Go on.</p></div><div className="mt-4"><Btn onClick={start}>Start the clock</Btn></div></Card></div>;
  return <div className="mx-auto max-w-6xl">
    <div className="mb-4 flex items-center gap-4"><h1 className="text-3xl font-extrabold">Practice interview</h1><span role="timer" className={`font-mono text-2xl ${left < 300 ? 'text-orange-300' : ''}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span></div>
    <div className="grid gap-5 lg:grid-cols-2"><div className="grid content-start gap-4"><Ask p={p} hide={!won && !seen} />
      {won || seen ? <Card><Head>{won ? `Solved in ${Math.max(1, MIN - Math.floor(left / 60))} minutes!` : 'Next time!'}</Head><p>The pattern was: <a className="text-orange-300 underline" href={'#/gym/pattern/' + p.pattern}>{pat(p.pattern).name}</a>. The usual way costs {p.cost}.</p><Plan p={p} n={5} /><div className="mt-3"><Plain lines={pseudo[p.id]} /></div>{won && <Usual p={p} />}{seen && <div className="mt-3"><Code>{p.answer}</Code></div>}<div className="mt-4"><Btn onClick={start}>Another one</Btn></div></Card>
        : <Card><details><summary className="cursor-pointer font-bold">I am stuck. A small push?</summary><p className="mt-2">What hurts in the slow way: {p.plan[2]}</p></details><div className="mt-3"><Btn plain onClick={() => setSeen(true)}>Stop and show me</Btn></div></Card>}{won && <HowFast key={mine} p={p} code={mine} />}</div>
      <Solve key={p.id} name="test" real p={p} start={p.start} onAll={code => { if (!won && !seen) progress.solved(p.id, 100); setMine(code); setWon(true); }} /></div>
  </div>;
};
