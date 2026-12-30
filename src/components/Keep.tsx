import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { read, toCode } from '../utils/keep';
import { day, draft, progress, useProgress } from '../utils/progress';
import { Btn, Card, Head } from './ui';

export const KeepView = () => {
  const p = useProgress(), [code, setCode] = useState(''), [copied, setCopied] = useState(false), [text, setText] = useState(''), [say, setSay] = useState<{ ok: boolean; text: string } | null>(null), pick = useRef<HTMLInputElement>(null);
  useEffect(() => { let on = true; void toCode(p).then(c => { if (on) { setCode(c); setCopied(false); } }, () => { if (on) setCode(''); }); return () => { on = false; }; }, [p]);
  const save = () => { const u = URL.createObjectURL(new Blob([JSON.stringify({ app: 'ABCplusplus', v: 1, date: day(), progress: p, drafts: draft.all() }, null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `ABCplusplus-progress-${day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const load = async (t: string) => { const k = await read(t); if (!k) return setSay({ ok: false, text: 'I can not read that. Maybe a piece is missing. Copy the whole code again, from ABC1 to the very end. Nothing was changed.' });
    const was = p.done.length, now = progress.add(k.progress); draft.add(k.drafts); setText(''); setSay({ ok: true, text: `Welcome back! ${now.done.length} finished lessons, ${Object.keys(now.gym).length} solved gym problems and ${now.xp} points are here now${now.done.length > was ? `, ${now.done.length - was} lessons are new on this device` : ''}.` }); };
  return <div className="mx-auto grid max-w-3xl grid-cols-1 gap-5"><h1 className="text-3xl font-extrabold sm:text-4xl">Take my progress with me</h1>
    <Card><p className="text-lg">On this device everything is saved by itself, you do not have to do anything. But it lives only in this browser. A new phone, another browser or cleaned-out browser data means: it is gone. So here you can take it along.</p></Card>
    <Card><Head>1. Take it out here</Head><p className="mb-3 text-lg">Copy this code and send it to yourself. It is your score card: lessons, points, gym and exams. Your name is not in it.</p>
      <textarea readOnly aria-label="Your code" value={code} rows={3} onFocus={e => e.target.select()} className="w-full break-all rounded-xl border border-zinc-600 bg-zinc-950 p-3 font-mono text-sm" />
      <div className="mt-3 flex flex-wrap gap-2"><Btn disabled={!code} onClick={() => void navigator.clipboard.writeText(code).then(() => setCopied(true), () => setCopied(false))}>{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? 'Copied' : 'Copy the code'}</Btn><Btn plain onClick={save}><Download size={18} />Save as a file</Btn></div>
      <p className="mt-3 text-zinc-300">The file also has the code you were just writing in the lessons and the gym.</p></Card>
    <Card><Head>2. Put it in there</Head><p className="mb-3 text-lg">Open this page on the other device. Paste the code, or choose the file.</p>
      <textarea aria-label="Paste your code here" value={text} rows={3} placeholder="ABC1..." onChange={e => { setText(e.target.value); setSay(null); }} spellCheck={false} autoCapitalize="none" className="w-full break-all rounded-xl border border-zinc-600 bg-zinc-950 p-3 font-mono text-sm" />
      <div className="mt-3 flex flex-wrap gap-2"><Btn disabled={!text.trim()} onClick={() => void load(text)}>Load it</Btn><Btn plain onClick={() => pick.current?.click()}><Upload size={18} />Choose a file</Btn><input ref={pick} type="file" accept=".json,application/json" className="hidden" aria-label="Choose a file" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; if (f.size > 8_000_000) return setSay({ ok: false, text: 'This file is much too big, it can not be ours.' }); void f.text().then(load); }} /></div>
      {say && <p role="status" className={`mt-4 rounded-xl border p-3 text-lg ${say.ok ? 'border-green-500 bg-green-950' : 'border-red-500 bg-red-950'}`}>{say.text}</p>}
      <p className="mt-3 text-zinc-300">It only adds. If you did something on both devices, you keep both.</p></Card></div>;
};
