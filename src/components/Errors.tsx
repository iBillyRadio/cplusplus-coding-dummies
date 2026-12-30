import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { names } from '../data/courses';
import { errorWords, KINDS, wordFor } from '../data/errors';
import { Card, Code, Head } from './ui';

const One = ({ e }: { e: typeof errorWords[0] }) => <div className="space-y-3"><p className="text-xl">{e.means}</p><p className="text-lg"><b className="text-orange-300">Why does the computer mind? </b>{e.why}</p>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div className="min-w-0"><p className="mb-1 text-sm text-red-300">Gives this error</p><Code>{e.bad}</Code></div><div className="min-w-0"><p className="mb-1 text-sm text-green-300">Works</p><Code>{e.good}</Code></div></div>
    <div><p className="mb-1 text-sm text-zinc-400">This is how it really looks:</p>{e.real.map(r => <pre key={r} className="mb-1 overflow-x-auto whitespace-pre-wrap rounded bg-zinc-900 px-3 py-1.5 font-mono text-xs">{r}</pre>)}</div>
    {e.python && <p>In Python: <span className="font-mono text-orange-200">{e.python}</span></p>}<a className="inline-flex items-center gap-2 text-orange-300 underline" href={'#/learn/' + e.lesson}>The lesson for it: {names[e.lesson]}<ArrowRight size={16} /></a></div>;

export const ErrorsView = ({ id }: { id?: string }) => {
  const [text, setText] = useState(''), hit = text.trim().length > 2 ? wordFor(text) : errorWords.find(e => e.id === id);
  return <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold">What does this error mean?</h1>
    <p className="text-lg text-zinc-200">Errors are not a bad grade. They are the computer telling you where to look, only in stiff words. Here are the words, and what they mean. Even people with 20 years of experience read them every day.</p>
    <Card><label className="font-bold">Paste an error here, C++ or from a test page<textarea value={text} onChange={x => setText(x.target.value)} rows={3} placeholder="error C2065: 'total': undeclared identifier" className="mt-2 w-full rounded-xl border border-zinc-500 bg-zinc-900 p-3 font-mono text-sm font-normal" /></label>
      <div aria-live="polite">{hit ? <div className="mt-4"><Head>{hit.name}</Head><One e={hit} /></div> : text.trim().length > 2 && <p className="mt-3 text-lg">I do not know this one yet. Read the first line only, look for the line number, and compare that line and the one above it with an example that works.</p>}</div></Card>
    <Card><Head>How to read any error</Head><ol className="list-decimal space-y-1 pl-6 text-lg"><li>Only the FIRST error counts. The others are often just its echo.</li><li>Find the line number. main.cpp:8:5 or main.cpp(8) means line 8.</li><li>Read the words after "error:". The rest is for the compiler.</li><li>Nothing wrong in that line? Look at the line above it.</li><li>Repair one thing, then run it again.</li></ol></Card>
    {(Object.keys(KINDS) as (keyof typeof KINDS)[]).map(k => <Card key={k}><Head>{KINDS[k][0]}</Head><p className="mb-3 text-zinc-300">{KINDS[k][1]}</p><div className="grid grid-cols-1 gap-2">{errorWords.filter(e => e.kind === k).map(e => <details key={e.id} className="rounded-xl bg-zinc-900 p-3"><summary className="cursor-pointer text-lg font-bold">{e.name}{e.python && <span className="ml-2 text-sm font-normal text-zinc-400">Python: {e.python}</span>}</summary><div className="mt-3"><One e={e} /></div></details>)}</div></Card>)}
  </div>;
};
