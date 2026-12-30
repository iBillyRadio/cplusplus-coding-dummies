import type { ReactNode } from 'react';
import { Code } from './ui';

/** it works, so it counts. And here is the way we wanted to show */
export const OwnWay = ({ note, wanted, code, why }: { note?: string; wanted: ReactNode; code: string; why?: ReactNode }) => <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-zinc-600 bg-zinc-950 p-4">
  {note && <p><b className="text-orange-300">Your way: </b>{note}</p>}
  <div><b className="text-orange-300">What we wanted to show you: </b>{wanted}</div>
  <div className="min-w-0"><Code>{code}</Code></div>
  <p className="text-zinc-300">{why ?? 'Why learn it when yours works? You will meet this way again in the next lessons and in the code of other people. Two ways in your head are better than one.'}</p>
</div>;
