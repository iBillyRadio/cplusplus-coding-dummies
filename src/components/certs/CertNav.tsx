import { ArrowLeft, Award, Calculator, CheckCircle, Circle, FlaskConical, Plug, Timer } from 'lucide-react';
import { exams, type ExamFacts } from '../../data/certs/exams';
import { useExam } from '../../utils/certs';
import { useProgress } from '../../utils/progress';
import { NavLink as Link } from '../ui';

const Lessons = ({ e, here }: { e: ExamFacts; here: string }) => {
  const c = useExam(e.id), done = useProgress().certs.done;
  if (!c || c === 'error') return null;
  return <div className="space-y-1 border-l border-zinc-600 pl-2">
    <Link to={`/certs/${e.id}/labs`} here={here}><FlaskConical size={15} />Labs</Link>
    <Link to={`/certs/${e.id}/exam`} here={here}><Timer size={15} />Practice exam</Link>
    {c.domains.map(d => <details key={d.n} open={d.lessons.some(l => here === `/certs/${e.id}/${l.code}`) || undefined} className="pt-1">
      <summary className="cursor-pointer px-3 py-1 text-sm font-bold text-zinc-300">{d.name} <span className="font-normal text-zinc-400">{d.lessons.filter(l => done.includes(`${e.id}/${l.code}`)).length}/{d.lessons.length}</span></summary>
      {d.lessons.map(l => <Link key={l.code} to={`/certs/${e.id}/${l.code}`} here={here}>{done.includes(`${e.id}/${l.code}`) ? <CheckCircle size={15} className="shrink-0 text-green-400" aria-label="done" /> : <Circle size={15} className="shrink-0 text-zinc-500" />}{l.name}</Link>)}
    </details>)}
  </div>;
};

export const CertNav = ({ here }: { here: string }) => <nav className="space-y-1">
  <Link to="/map" here={here}><ArrowLeft size={16} />Back to C++</Link>
  <Link to="/certs" here={here}><Award size={16} />IT certificates</Link>
  {exams.map(e => <div key={e.id} className="space-y-1"><Link to={`/certs/${e.id}`} here={here}><b>{e.name}</b><span className="ml-auto text-xs opacity-80">{e.code}</span></Link>{here.startsWith(`/certs/${e.id}`) && <Lessons e={e} here={here} />}</div>)}
  <Link to="/certs/ports" here={here}><Plug size={16} />Port trainer</Link>
  <Link to="/certs/subnets" here={here}><Calculator size={16} />Subnet trainer</Link>
</nav>;
