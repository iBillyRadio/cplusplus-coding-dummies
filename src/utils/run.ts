import type { Problem } from '../data/practice';
import { webRun, webWorks } from './webcpp';
import { program, readTests, sameText, type TestResult } from './harness';

export interface RunResult { ok: boolean; stage: 'compile' | 'run' | 'none'; out: string; error: string; ms: number }

const post = async (body: object) => {
  const r = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-cpp-dummies': '1' }, body: JSON.stringify(body) });
  if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw new Error('no runner');
  return r.json();
};

/** the C++ compiler of this computer, else the one inside the web page, or null (an old browser) */
export const WEB = 'the compiler in this page';
let asked: Promise<string | null> | undefined;
export const compiler = () => (asked ??= post({ ping: true }).then(r => r.tool as string | null, () => null).then(t => t ?? (webWorks() ? WEB : null)));

export const run = async (code: string, stdin = ''): Promise<RunResult> => await compiler() === WEB ? webRun(code, stdin) :
  post({ code, stdin }).catch(() => ({ ok: false, stage: 'none', out: '', error: 'The C++ runner does not answer. Is "npm run dev" still running?', ms: 0 }));

export interface Verdict { tests: TestResult[]; error: string; all: boolean }

export const judge = async (p: Problem, code: string): Promise<Verdict> => {
  if (p.pattern !== 'stdin') {
    const r = await run(program(p, code));
    const tests = r.stage === 'run' ? readTests(p, r.out) : [];
    return { tests, error: r.error, all: tests.length > 0 && tests.every(t => t.state === 'good') };
  }
  const tests: TestResult[] = [];
  let error = '';
  for (const [name, input, want] of p.tests) {
    const r = await run(code, input);
    if (r.stage !== 'run') return { tests: [], error: r.error, all: false };
    if (r.error) error = r.error;
    tests.push({ name, state: r.error ? 'crash' : sameText(r.out, want) ? 'good' : 'bad', got: r.out.trim(), want, said: '' });
  }
  return { tests, error, all: tests.every(t => t.state === 'good') };
};
