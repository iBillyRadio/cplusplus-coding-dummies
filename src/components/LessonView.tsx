import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import type { Lesson } from '../data/lessons';
import { courses, names } from '../data/courses';
import { kid } from '../data/kid';
import { patterns } from '../data/practice';
import { bugs } from '../data/bugs';
import { corners } from '../data/patterns';
import { CornerCard } from './Patterns';
import { HERE } from '../data/stage';
import { visuals } from '../data/visuals';
import { judgeWay } from '../utils/ways';
import { draft, progress, useProgress } from '../utils/progress';
import { compiler, run } from '../utils/run';
import { coachLesson, onlyLuck, type Advice } from '../utils/coach';
import { CoachCard } from './Coach';
import { OwnWay } from './OwnWay';
import { Btn, Card, Code, Head, Loading, Quiz, Speak, StepPlayer, Tick } from './ui';

const Editor = lazy(() => import('./Editor'));

const MORE: Record<string, [string, string, string]> = {
  'lesson-big-o': ['Take answers that are right but slow, find what hurts, and make them quick. The computer counts the steps for you.', '/faster', 'Make it faster'],
  'lesson-pick': ['C++ has finished tools for nearly everything. Train which one to reach for, and what it costs.', '/tools', 'The toolbox (STL)'],
};

export const LessonView = ({ lesson, next }: { lesson: Lesson; next?: string }) => {
  const p = useProgress();
  const [tab, setTab] = useState<'learn' | 'code'>('learn');
  const course = courses.find(c => c.id === lesson.module)!;
  const go = (t: 'learn' | 'code') => { setTab(t); document.querySelector('main')?.scrollTo(0, 0); };
  return <div className="mx-auto max-w-5xl">
    <p className="text-sm text-zinc-300">{course.name}</p>
    <h1 className="text-3xl font-extrabold sm:text-4xl">{names[lesson.id]}</h1>
    <div className="my-5 flex gap-2" role="tablist">
      {(['learn', 'code'] as const).map((t, i) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => go(t)}
        className={`rounded-xl px-5 py-2 font-bold ${tab === t ? 'bg-orange-700' : 'bg-zinc-900 text-zinc-200 hover:bg-zinc-800'}`}>{i + 1}. {t === 'learn' ? 'Learn' : 'Write code'}</button>)}
      {p.done.includes(lesson.id) && <span className="ml-auto flex items-center gap-1 text-green-300"><Check size={18} />Done</span>}
    </div>
    {tab === 'learn' ? <Learn lesson={lesson} onCode={() => go('code')} /> : <Write lesson={lesson} next={next} />}
  </div>;
};

const Learn = ({ lesson, onCode }: { lesson: Lesson; onCode: () => void }) => {
  const k = kid[lesson.id], p = useProgress(), missing = k.needs.filter(([n]) => !p.done.includes(n));
  const opens = Object.entries(kid).filter(([, o]) => o.needs.some(([n]) => n === lesson.id)).map(([id]) => id);
  const inGym = patterns.filter(x => x.lessons.includes(lesson.id));
  return <div className="grid gap-5">
    <Card>
      <div className="space-y-4 text-xl leading-relaxed">{k.say.map(s => <p key={s}>{s}</p>)}</div>
      <div className="mt-5"><Speak text={k.say.join(' ')} /></div>
    </Card>
    {k.needs.length > 0 && <Card><Head>You already know half of this</Head>
      <ul className="space-y-2">{k.needs.map(([n, why]) => <li key={n}><a className="font-bold text-orange-300 underline" href={'#/learn/' + n}>{names[n]}</a>: {why}</li>)}</ul>
      {missing.length > 0 && <p className="mt-3 text-sm text-zinc-400">You have not finished {missing.map(([n]) => names[n]).join(' and ')} here yet. You may stay anyway!</p>}
    </Card>}
    {visuals[lesson.id] && <Card><Head>Watch it move</Head><StepPlayer id={lesson.id} /></Card>}
    <Card><Head>Big words, small meaning</Head><dl className="grid gap-2 sm:grid-cols-2">{k.words.map(([w, m]) => <div key={w}><dt className="inline font-mono font-bold">{w}</dt><dd className="inline text-zinc-300"> = {m}</dd></div>)}</dl></Card>
    <Card><Head>How it looks in C++</Head><Code>{lesson.intro.exampleCode}</Code></Card>
    {k.stuck && <Card className="border-orange-500!"><Head>This is where many people give up</Head><p className="mb-2 text-lg">"{k.stuck[0]}"</p><p className="text-lg text-zinc-200">{k.stuck[1]}</p></Card>}
    {(corners[lesson.id] ?? []).map(c => <CornerCard key={c.q} c={c} />)}
    {MORE[lesson.id] && <Card className="border-orange-500!"><Head>Interviews ask for this</Head><p className="mb-3 text-lg">{MORE[lesson.id][0]}</p><a className="font-bold text-orange-300 underline" href={'#' + MORE[lesson.id][1]}>{MORE[lesson.id][2]}</a></Card>}
    {bugs.filter(b => b.lesson === lesson.id).length > 0 && <Card><Head>Break it on purpose</Head><p className="mb-3 text-lg">Everybody gets errors. Meet the ones of this lesson now, on purpose, then they can not scare you later.</p><div className="flex flex-wrap gap-2">{bugs.filter(b => b.lesson === lesson.id).map(b => <a key={b.id} href={'#/debug/' + b.id} className="rounded-lg bg-zinc-800 px-3 py-2 font-bold hover:bg-zinc-700">{p.bugs.includes(b.id) && <Check size={16} className="mr-1 inline text-green-400" />}{b.title}</a>)}</div></Card>}
    <Card><Head>Quick question</Head><Quiz {...k.quiz} onRight={() => progress.quiz(lesson.id)} /></Card>
    <Card><details><summary className="cursor-pointer font-bold">The grown-up words, for tests and interviews</summary><p className="mt-3 text-zinc-300">{lesson.intro.story}</p><p className="mt-3 text-zinc-300"><Tick>{lesson.intro.efficiencyTip ?? ''}</Tick></p></details></Card>
    {(opens.length > 0 || inGym.length > 0) && <Card><Head>What this opens for you</Head><p className="flex flex-wrap gap-2">
      {opens.map(o => <a key={o} href={'#/learn/' + o} className="rounded-lg bg-zinc-800 px-3 py-1 hover:bg-zinc-700">{names[o]}</a>)}
      {inGym.map(g => <a key={g.id} href={'#/gym/pattern/' + g.id} className="rounded-lg bg-orange-900 px-3 py-1 hover:bg-orange-800">Gym: {g.name}</a>)}</p></Card>}
    <div className="py-4 text-center"><Btn onClick={onCode}>Now you! Write the code<ArrowRight size={18} /></Btn></div>
  </div>;
};

const Write = ({ lesson, next }: { lesson: Lesson; next?: string }) => {
  const p = useProgress(), k = kid[lesson.id];
  const [n, setN] = useState(() => Math.min(p.stage[lesson.id] ?? 0, lesson.stages.length - 1));
  const stage = lesson.stages[n], key = `${lesson.id}_${n}`;
  const [code, setCode] = useState(() => draft.get(key, stage.codeTemplate));
  const [tries, setTries] = useState(0);
  const [say, setSay] = useState<{ ok: boolean; text: string; own?: { note?: string }; unsure?: boolean } | null>(null);
  const [out, setOut] = useState<{ text: string; bad: boolean } | null>(null);
  const [typed, setTyped] = useState(''), [help, setHelp] = useState<{ a: Advice; code: string } | null>(null), [asking, setAsking] = useState(false), [line, setLine] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [cc, setCc] = useState<string | null>(null);
  useEffect(() => { void compiler().then(setCc); }, []);
  const edit = (c: string) => { setCode(c); draft.set(key, c === stage.codeTemplate ? null : c); if (say) setSay(null); setLine(undefined); };
  const move = (to: number) => { const s = lesson.stages[to]; setN(to); setCode(draft.get(`${lesson.id}_${to}`, s.codeTemplate)); setTries(0); setSay(null); setOut(null); setHelp(null); setLine(undefined); };
  const canRun = cc !== null && /\bmain\s*\(/.test(code);

  const go = async (check: boolean) => {
    if (busy) return;
    setBusy(true); setOut(null); setHelp(null); setLine(undefined);
    const r = (await compiler()) !== null && /\bmain\s*\(/.test(code) ? await run(code, (check && stage.stdin) || typed || stage.stdin) : null;
    setBusy(false);
    if (r) setOut({ text: r.error ? `${r.out}\n${r.error}`.trim() : r.out || '(Robo said nothing)', bad: !!r.error });
    const coach = async () => { if (!r) return; setAsking(true); const a = await coachLesson(lesson.id, n + 1, stage, code, r).catch(() => null); setAsking(false); if (a) { setHelp({ a, code }); setLine(a.line); } };
    if (!check) { if (r && !r.ok) await coach(); return; }
    if (stage.prints && r && !r.ok) { setTries(tries + 1); setSay({ ok: false, text: r.stage === 'compile' ? 'Robo can not read this yet.' : 'It starts, but then something goes wrong.' }); return void await coach(); }
    // solved is solved, whatever way it was. Only luck does not count
    const way = judgeWay(lesson.id, stage, code, r, !!typed && !stage.stdin, !!r?.ok && await onlyLuck(lesson.id, n + 1, code));
    if (way.kind === 'lesson') return setSay({ ok: true, text: 'Yes! That is right.' });
    if (way.kind === 'own') return setSay({ ok: true, text: 'Solved! You did it your own way, and it works, so it counts.', own: way });
    if (way.kind === 'unsure') { setTries(tries + 1); setSay({ ok: false, unsure: true, text: `Robo says the right words. But he said them before you started, too, so I can not see yet if your way does the job. This step is about: ${k.steps[n]}` }); return void await coach(); }
    setTries(tries + 1);
    setSay({ ok: false, text: tries === 0 ? `Not yet. Think again: ${k.steps[n]}` : `Hint: ${stage.hint}` });
    await coach();
  };
  const on = () => { if (n + 1 < lesson.stages.length) { progress.stage(lesson.id, n + 1); move(n + 1); } else { progress.finish(lesson.id); location.hash = next ? '/learn/' + next : '/gym'; } };
  const answer = stage.answer;

  return <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
    <div className="grid content-start gap-4">
      <Card>
        <div className="mb-3 flex gap-2">{lesson.stages.map((s, i) => <button key={s.step} onClick={() => move(i)} aria-current={i === n} className={`rounded-lg px-3 py-1 text-sm font-bold ${i === n ? 'bg-orange-700' : 'bg-zinc-800'}`}>Step {i + 1}</button>)}</div>
        <p className="mb-3 text-xl">{k.steps[n]}</p>
        <p className="text-zinc-300"><Tick>{stage.instruction}</Tick></p>
      </Card>
      {say && <div role="status" className={`rounded-2xl border p-4 ${say.ok ? 'border-green-500 bg-green-950' : say.unsure ? 'border-orange-500 bg-orange-950' : 'border-red-500 bg-red-950'}`}>
        <p className="text-lg"><Tick>{say.text}</Tick></p>
        {say.own && answer && <OwnWay note={say.own.note} wanted={<Tick>{stage.instruction}</Tick>} code={answer} />}
        {say.ok && <div className="mt-3 flex flex-wrap gap-2"><Btn onClick={on}>{n + 1 < lesson.stages.length ? 'Next step' : 'Finish'}<ArrowRight size={18} /></Btn>{say.own && <Btn plain onClick={() => setSay(null)}>Try it the lesson's way, too</Btn>}</div>}
      </div>}
      {asking && <p role="status" className="text-lg text-zinc-200">Looking at what your code did...</p>}
      {help && !say?.ok && <CoachCard key={help.code + help.a.title} a={help.a} code={help.code} onLine={setLine} />}
      {out && !help?.a.raw && <Card className="p-4!"><p className="mb-2 text-sm text-zinc-400">What Robo says</p><pre className={`max-h-60 overflow-auto whitespace-pre-wrap font-mono text-sm ${out.bad ? 'text-red-300' : 'text-green-300'}`}>{out.text}</pre></Card>}
      {tries >= 3 && !say?.ok && answer && <Card><p className="mb-2">Three tries! Here is one way. Read it, then type it yourself. Your fingers learn too.</p><Code>{answer}</Code></Card>}
      <Loading />
      {cc === null && <p className="text-sm text-zinc-300">This browser is too old to run C++, so only the text is checked. Update it, and the code really runs. Or: with <code>npm run dev</code> and a compiler on your computer, the code really runs.</p>}
    </div>
    <div className="flex flex-col gap-3">
      <div className="h-[55vh]"><Suspense fallback={<p>Loading...</p>}><Editor code={code} line={line} onChange={edit} onRun={() => void go(true)} /></Suspense></div>
      {canRun && /\bcin\b|getline/.test(code) && <label className="text-sm">What you type while it runs{stage.stdin && ` (empty: ${stage.stdin})`}<textarea value={typed} onChange={e => setTyped(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-zinc-600 bg-black p-2 font-mono" /></label>}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => void go(true)} disabled={busy}><Check size={18} />{busy ? 'Working...' : 'Check it'}</Btn>
        {canRun && <Btn plain onClick={() => void go(false)} disabled={busy}><Play size={18} />Only run it</Btn>}
        <Btn plain onClick={() => { if (!code.includes(HERE) && code !== stage.codeTemplate && !confirm('Start this step again? What you typed goes away.')) return; edit(stage.codeTemplate); }}><RotateCcw size={18} />Start again</Btn>
      </div>
    </div>
  </div>;
};
