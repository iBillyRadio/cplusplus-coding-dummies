import { useState, type ReactNode } from 'react';
import { CheckCircle, Circle, Compass, RotateCcw, Dumbbell, Eye, Flame, ListOrdered, Repeat, Award, Bug, CircleHelp, Map as MapIcon, ScanSearch, Menu, Terminal, Timer, X, Building2, Gauge, Wrench, Heart } from 'lucide-react';
import { courses, names } from '../data/courses';
import { CertNav } from './certs/CertNav';
import { NavLink as Link } from './ui';
import { day, level, streakNow, useProgress } from '../utils/progress';

export const Layout = ({ here, children }: { here: string; children: ReactNode }) => {
  const p = useProgress(), lv = level(p.xp), streak = streakNow(p);
  const [openAt, setOpenAt] = useState('');   // a click on a link closes the menu
  const open = openAt === here;
  const due = Object.values(p.gym).filter(g => g.due <= day()).length;
  return <div className="flex h-full bg-zinc-700">
    <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpenAt(open ? '' : here)} className="fixed right-3 top-3 z-30 rounded-lg bg-orange-700 p-2 lg:hidden">{open ? <X /> : <Menu />}</button>
    <aside className={`${open ? 'fixed inset-0 z-20 w-full' : 'hidden'} overflow-y-auto border-r border-zinc-600 bg-zinc-800 p-4 lg:static lg:block lg:w-76 lg:shrink-0`}>
      <a href="#/map" className="mb-4 flex items-center gap-3 text-lg font-bold"><span className="rounded-lg bg-orange-600 p-2"><Terminal size={22} /></span>ABCplusplus</a>
      <div className="mb-4 rounded-xl bg-black p-3 text-sm">
        <div className="flex justify-between"><b>Level {lv.n}</b><span className="flex items-center gap-1"><Flame size={16} className={streak ? 'text-orange-400' : 'text-zinc-500'} />{streak} {streak === 1 ? 'day' : 'days'} in a row</span></div>
        <div className="my-2 h-2 rounded bg-zinc-700"><div className="h-2 rounded bg-orange-500" style={{ width: `${lv.part * 100}%` }} /></div>
        <span className="text-zinc-400">{p.xp} of {lv.next} points</span>
        <a href="#/save" className="mt-1 block text-orange-300 underline">Take my progress with me</a>
      </div>
      {here.startsWith('/certs') ? <CertNav here={here} /> : <nav className="space-y-1">
        <Link to="/certs" here={here}><Award size={16} />IT certificates (CompTIA)</Link>
        <Link to="/map" here={here}><MapIcon size={16} />How it all connects</Link>
        <Link to="/where" here={here}><Compass size={16} />Where am I?</Link>
        <Link to="/pseudo" here={here}><ListOrdered size={16} />Pseudocode</Link>
        <Link to="/gym" here={here}><Dumbbell size={16} />Interview gym{due > 0 && <span className="ml-auto rounded bg-orange-600 px-2 text-xs">{due} today</span>}</Link>
        <Link to="/drill" here={here}><Repeat size={16} />Pattern training</Link>
        <Link to="/spot" here={here}><Eye size={16} />Spot the pattern</Link>
        <Link to="/faster" here={here}><Gauge size={16} />Make it faster (Big O)</Link>
        <Link to="/tools" here={here}><Wrench size={16} />The toolbox (STL)</Link>
        <Link to="/companies" here={here}><Building2 size={16} />What the big companies want</Link>
        <Link to="/testpage" here={here}><ScanSearch size={16} />How to read the test page</Link>
        <Link to="/debug" here={here}><Bug size={16} />Debugging gym</Link>
        <Link to="/errors" here={here}><CircleHelp size={16} />What does this error mean?</Link>
        <Link to="/test" here={here}><Timer size={16} />Practice interview</Link>
        {courses.map(c => { const n = c.lessons.filter(l => p.done.includes(l)).length;
          return <details key={c.id} open={c.lessons.some(l => here === '/learn/' + l) || undefined} className="pt-2">
            <summary className="cursor-pointer px-3 py-1 text-sm font-bold text-zinc-300">{c.name} <span className="font-normal text-zinc-400">{n}/{c.lessons.length}</span></summary>
            {c.lessons.map(l => <Link key={l} to={'/learn/' + l} here={here}>{p.revisit.includes(l) ? <RotateCcw size={15} className="shrink-0 text-orange-400" aria-label="look at it again" /> : p.done.includes(l) ? <CheckCircle size={15} className="shrink-0 text-green-400" aria-label="done" /> : <Circle size={15} className="shrink-0 text-zinc-500" />}{names[l]}</Link>)}
          </details>; })}
      </nav>}
      {!here.startsWith('/certs') && <div className="mt-6 border-t border-zinc-600 pt-3"><Link to="/about" here={here}><Heart size={16} />About me</Link></div>}
      {!here.startsWith('/certs') && <p className="mt-3 text-xs text-zinc-400">Follows the order of the programming classes in Full Sail University's Computer Science associate degree, then goes on to Expert C++. Not made by or connected to Full Sail.</p>}
    </aside>
    <main key={here} className="min-w-0 flex-1 overflow-y-auto p-4 pt-14 lg:p-8">{children}</main>
  </div>;
};
