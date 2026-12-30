import { useState } from 'react';
import type { Q } from '../../data/certs/types';
import { mix } from '../../utils/certs';
import { Code, Tick } from '../ui';

/** one question. Without onPick (exam) it only remembers the choice, with it (learning) it explains. */
export const Ask = ({ q, seed, onPick, chosen, choose }: { q: Q; seed: string; onPick?: (right: boolean) => void; chosen?: number; choose?: (i: number) => void }) => {
  const [pick, setPick] = useState<number | null>(null);
  const learn = !!onPick, now = learn ? pick : chosen ?? null;
  const look = (i: number) => {
    if (learn && pick !== null) return i === 0 ? 'border-green-500 bg-green-950' : i === pick ? 'border-red-500 bg-red-950' : 'border-zinc-700 bg-zinc-900 text-zinc-400';
    return now === i ? 'border-orange-400 bg-orange-950' : 'border-zinc-600 bg-zinc-900 hover:bg-zinc-800';
  };
  return <div>
    <p className="mb-3 text-xl"><Tick>{q.q}</Tick></p>{q.pre && <div className="mb-3"><Code>{q.pre}</Code></div>}
    <div className="grid gap-2">{mix([0, 1, 2, 3], seed + q.q).map(i => <button key={i} aria-pressed={now === i} disabled={learn && pick !== null} onClick={() => { if (!learn) return choose?.(i); setPick(i); onPick(i === 0); }} className={`rounded-xl border px-4 py-3 text-left text-lg ${look(i)}`}><Tick>{q.a[i]}</Tick></button>)}</div>
    {learn && <p aria-live="polite" className="mt-3 text-lg text-zinc-200">{pick !== null && <><b className={pick === 0 ? 'text-green-300' : 'text-red-300'}>{pick === 0 ? 'Yes! ' : 'Not that one. '}</b><Tick>{q.why}</Tick></>}</p>}
  </div>;
};
