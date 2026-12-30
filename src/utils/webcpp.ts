// The C++ compiler inside the web page, for visitors without a compiler. The files are in public/cpp/v1.
import type { RunResult } from './run';

const LIMIT_MS = 8000, MAX_OUT = 200_000;
const base = () => new URL('/cpp/v1/', location.href).href;
// needs shared memory (threads) and the new way of exceptions: Chrome and Edge 137, Firefox 131, Safari 18.4
const tryTable = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 8, 1, 6, 0, 31, 64, 0, 11, 11]);
export const webWorks = () => typeof SharedArrayBuffer !== 'undefined' && crossOriginIsolated && typeof DecompressionStream !== 'undefined' && WebAssembly.validate(tryTable);

/** how far the first download is: 0 to 1, null = nothing to wait for */
export interface Load { share: number | null; failed?: string }
let state: Load = { share: null };
const all = new Set<() => void>();
const say = (s: Load) => { state = s; all.forEach(f => f()); };
export const loading = { get: () => state, on: (f: () => void) => { all.add(f); return () => { all.delete(f); }; } };

type Made = { module?: WebAssembly.Module; error?: string };
let worker: Worker | undefined, count = 0;
const waiting = new Map<number, (m: Made) => void>();
const giveUp = (error: string) => { worker?.terminate(); worker = undefined; say({ share: null, failed: error }); waiting.forEach(f => f({ error })); waiting.clear(); };
const start = () => {
  if (worker) return worker;
  say({ share: 0 });
  const w = worker = new Worker(base() + 'compile.js', { type: 'module' });
  w.onerror = () => giveUp('The compiler could not start.');
  w.onmessage = ({ data: d }) => {
    if (d.share !== undefined) say({ share: d.share });
    else if (d.ready) say({ share: null });
    else if (d.failed) giveUp(d.failed);
    else { waiting.get(d.id)?.(d); waiting.delete(d.id); }
  };
  return w;
};
let last: { code: string; made: Promise<Made> } | undefined;   // the same code again (other input) needs no new compiling
const make = (code: string) => {
  if (last?.code === code && worker) return last.made;
  const made = new Promise<Made>(done => { const id = ++count, w = start(); waiting.set(id, done); w.postMessage({ id, code }); });
  last = { code, made };
  return made;
};

const why = (code: number | string, text: string): string => {
  if (code === 'late') return 'late';
  if (text === 'thrown') return 'Something was thrown, and nobody caught it. Where is the catch?';
  if (/call stack|too much recursion/i.test(text)) return 'It asked and asked and never stopped (stack overflow). Does your recursion have a first kid who just knows?';
  if (/divi(de|sion) by zero|integer divide/i.test(text)) return 'It tried to share between zero kids (divide by zero).';
  if (/out of bounds/i.test(text)) return 'It went to a house that is not there. Look for an empty note (nullptr) or a box number that is too big.';
  if (code === -1) return 'It stopped itself. Maybe an empty note (nullptr), a box number that is too big, an empty stack or queue, or an assert that was not true.';
  return code ? `The program ended with code ${code}.` : '';
};

const start1 = (module: WebAssembly.Module, stdin: string) => new Promise<RunResult>(done => {
  const box = new SharedArrayBuffer(16 + MAX_OUT), memory = new WebAssembly.Memory({ initial: 256, maximum: 4096, shared: true }), workers: Worker[] = [];
  const began = performance.now();
  const end = (code: number | string, text: string, ms = performance.now() - began) => {
    clearTimeout(timer); workers.forEach(w => w.terminate());
    const n = Math.min(new Int32Array(box, 0, 1)[0], MAX_OUT), out = new TextDecoder().decode(new Uint8Array(box, 16, n).slice()), e = why(code, text);
    done({ ok: !e, stage: 'run', out, error: e === 'late' ? 'Time is up! It takes too long. Does a loop never stop, or do you do the same work again and again?' : e, ms: Math.round(ms) });
  };
  const timer = setTimeout(() => end('late', ''), LIMIT_MS);
  const add = (extra: object) => {
    if (workers.length > 64) return end(-1, 'too many threads');
    const w = new Worker(base() + 'run.js'); workers.push(w);
    w.onmessage = ({ data: d }) => { if (d.spawn) add({ tid: d.spawn, arg: d.arg }); else if (d.end) end(d.code, d.why, d.ms); };
    w.onerror = e => end(-1, e.message);
    w.postMessage({ module, memory, box, stdin, ...extra });
  };
  add({});
});

let queue: Promise<unknown> = Promise.resolve();
export const webRun = (code: string, stdin: string): Promise<RunResult> => {
  const mine = queue.then(async (): Promise<RunResult> => {
    if (!/\bmain\s*\(/.test(code)) return { ok: false, stage: 'compile', out: '', error: 'There is no int main(). Robo does not know where to start.', ms: 0 };
    const m = await make(code);
    if (m.module) return start1(m.module, stdin);
    if (!worker) { last = undefined; return { ok: false, stage: 'none', out: '', error: `${m.error} Check your internet and try again.`, ms: 0 }; }
    const text = m.error ?? '', lines = text.split('\n').filter(l => /error:/.test(l)).slice(0, 6).map(l => l.replace(/^main\.cpp:(\d+):\d+: /, 'line $1: '));
    return { ok: false, stage: 'compile', out: '', error: lines.join('\n') || text.slice(0, 800), ms: 0 };
  });
  queue = mine.catch(() => {});
  return mine;
};
