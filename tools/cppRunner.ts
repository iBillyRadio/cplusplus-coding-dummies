// Compiles and runs C++ with the compiler of this computer (Visual Studio, g++ or clang++).
// Used by `npm run dev` / `npm run preview` (POST /api/run) and by `npm test`. It only listens to this app on this computer.
import { execFile, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Connect, Plugin } from 'vite';

export interface RunResult { ok: boolean; stage: 'compile' | 'run' | 'none'; out: string; error: string; ms: number }

const HEADERS = ['iostream', 'vector', 'string', 'map', 'unordered_map', 'set', 'unordered_set', 'stack', 'queue', 'deque', 'list', 'algorithm', 'functional', 'numeric',
  'utility', 'tuple', 'array', 'memory', 'fstream', 'sstream', 'iomanip', 'cmath', 'climits', 'cctype', 'cassert', 'stdexcept', 'exception', 'bitset', 'chrono', 'thread', 'mutex', 'atomic', 'future'];
const LIMIT_MS = 8000, MAX_OUT = 200_000;

type Tool = { name: string; home: string; build: (dir: string) => Promise<string | null> };
const sh = (cmd: string, args: string[], cwd: string, env = process.env) =>
  new Promise<{ code: number; text: string }>(done => execFile(cmd, args, { cwd, env, windowsHide: true, timeout: 40_000, maxBuffer: 4e6 },
    (e, out, err) => done({ code: e ? 1 : 0, text: out + err })));

async function findTool(): Promise<Tool | null> {
  const home = await mkdtemp(path.join(tmpdir(), 'cppdummies-'));
  await writeFile(path.join(home, 'pch.h'), HEADERS.map(h => `#include <${h}>\n`).join(''));
  if (process.platform === 'win32') {
    const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean) as string[];
    const bat = roots.flatMap(r => ['2026', '18', '2022', '2019'].flatMap(y => ['Community', 'Professional', 'Enterprise', 'BuildTools'].map(e =>
      path.join(r, 'Microsoft Visual Studio', y, e, 'VC', 'Auxiliary', 'Build', 'vcvars64.bat')))).find(existsSync);
    if (bat) {
      await writeFile(path.join(home, 'env.bat'), `@call "${bat}" >nul\r\n@set\r\n`);
      const { text } = await sh('cmd.exe', ['/d', '/c', '.\\env.bat'], home);
      const env = Object.fromEntries(text.split(/\r?\n/).map(l => l.split(/=(.*)/s).slice(0, 2)).filter(x => x.length === 2 && x[0]));
      const flags = ['/nologo', '/std:c++20', '/EHsc', '/O2', '/MD', '/W3', '/wd4267', '/wd4244', '/wd4018', '/D_ITERATOR_DEBUG_LEVEL=0', '/D_MSVC_STL_HARDENING=1', '/D_CRT_SECURE_NO_WARNINGS'];
      const cl = path.join(String(env.VCToolsInstallDir ?? ''), 'bin', 'Hostx64', 'x64', 'cl.exe');
      await writeFile(path.join(home, 'pch.cpp'), '#include "pch.h"\n');
      const pre = existsSync(cl) ? await sh(cl, [...flags, '/c', '/Ycpch.h', '/Fppch.pch', 'pch.cpp'], home, env) : { code: 1 };
      if (pre.code === 0) {
        return { name: 'Visual Studio', home, build: async dir => {
          const r = await sh(cl, [...flags, '/Yupch.h', '/FIpch.h', `/Fp${path.join(home, 'pch.pch')}`, `/I${home}`, 'main.cpp', path.join(home, 'pch.obj'), '/Fe:main.exe'], dir, env);
          return r.code === 0 ? null : r.text;
        } };
      }
    }
  }
  for (const cxx of ['g++', 'clang++']) {
    if ((await sh(cxx, ['--version'], home)).code === 0) {
      return { name: cxx, home, build: async dir => {
        const r = await sh(cxx, ['-std=c++20', '-O2', '-pthread', '-D_GLIBCXX_ASSERTIONS', '-include', path.join(home, 'pch.h'), 'main.cpp', '-o', 'main.exe'], dir);
        return r.code === 0 ? null : r.text;
      } };
    }
  }
  await rm(home, { recursive: true, force: true });
  return null;
}

let tool: Promise<Tool | null> | undefined;
export const getTool = () => (tool ??= findTool());

/** what a crash means, in small words */
const crash = (code: number | null, signal: string | null): string => {
  const c = code === null ? 0 : code >>> 0;
  if (c === 0xC00000FD) return 'It asked and asked and never stopped (stack overflow). Does your recursion have a first kid who just knows?';
  if (c === 0xC0000005 || signal === 'SIGSEGV') return 'It went to a house that is not there. Look for an empty note (nullptr) or a box number that is too big.';
  if (c === 0xC0000409 || c === 0x80000003 || c === 3 || signal === 'SIGABRT') return 'It stopped itself. Maybe a box number that is too big, an empty stack or queue, or an assert that was not true.';
  if (c === 0xC0000094 || signal === 'SIGFPE') return 'It tried to share between zero kids (divide by zero).';
  return code ? `The program ended with code ${code}.` : '';
};

export async function runCpp(code: string, stdin = ''): Promise<RunResult> {
  const t = await getTool();
  if (!t) return { ok: false, stage: 'none', out: '', error: 'No C++ compiler found on this computer.', ms: 0 };
  const dir = path.join(t.home, 'r' + Math.random().toString(36).slice(2));
  await mkdir(dir);
  try {
    await writeFile(path.join(dir, 'main.cpp'), code);
    const bad = await t.build(dir);
    if (bad !== null) {
      const lines = bad.split(/\r?\n/).filter(l => /error/i.test(l)).slice(0, 6).map(l => l.replace(/^.*?main\.cpp/, 'line '));
      return { ok: false, stage: 'compile', out: '', error: lines.join('\n') || bad.slice(0, 800), ms: 0 };
    }
    return await new Promise<RunResult>(done => {
      const start = Date.now();
      const p = spawn(path.join(dir, 'main.exe'), [], { cwd: dir, windowsHide: true });
      let out = '', late = false;
      const timer = setTimeout(() => { late = true; p.kill(); }, LIMIT_MS);
      const add = (d: Buffer) => { out += d; if (out.length > MAX_OUT) { late = true; p.kill(); } };
      p.stdout.on('data', add); p.stderr.on('data', add);
      p.on('error', e => { clearTimeout(timer); done({ ok: false, stage: 'run', out, error: String(e), ms: 0 }); });
      p.on('close', (c, s) => {
        clearTimeout(timer);
        const error = late ? 'Time is up! It takes too long. Does a loop never stop, or do you do the same work again and again?' : crash(c, s);
        done({ ok: !error, stage: 'run', out: out.slice(0, MAX_OUT).replace(/\r/g, ''), error, ms: Date.now() - start });
      });
      p.stdin.on('error', () => {});
      p.stdin.end(stdin);
    });
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(() => {});
  }
}

export async function closeRunner() {
  const t = await tool;
  if (t) await rm(t.home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(() => {});
}

const isHere = (req: IncomingMessage) => {
  const host = (req.headers.host ?? '').replace(/:\d+$/, '');
  const from = req.headers.origin;
  const ip = req.socket.remoteAddress ?? '';
  // other web pages must never be able to start programs here: right address, right page, and a header they can not send without asking
  return ['localhost', '127.0.0.1', '[::1]'].includes(host) && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip)
    && !!from && from.replace(/^https?:\/\//, '') === req.headers.host && req.headers['x-cpp-dummies'] === '1';
};

let queue: Promise<unknown> = Promise.resolve();
const handler: Connect.NextHandleFunction = (req, res: ServerResponse) => {
  const send = (status: number, body: unknown) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };
  if (req.method !== 'POST' || !isHere(req)) return send(403, { error: 'Only this app on this computer may run code.' });
  let body = '';
  req.on('data', d => { body += d; if (body.length > 200_000) req.destroy(); });
  req.on('end', () => {
    if (body === '{"ping":true}') return void getTool().then(t => send(200, { tool: t?.name ?? null }), () => send(200, { tool: null }));
    // one at a time, so that a hundred clicks do not start a hundred compilers
    queue = queue.then(async () => {
      try {
        const { code, stdin } = JSON.parse(body);
        send(200, await runCpp(String(code), String(stdin ?? '')));
      } catch (e) { send(500, { error: String(e) }); }
    });
  });
};

export const cppRunner = (): Plugin => ({
  name: 'cpp-runner',
  configureServer(s) { s.middlewares.use('/api/run', handler); void getTool(); s.httpServer?.once('close', () => void closeRunner()); },
  configurePreviewServer(s) { s.middlewares.use('/api/run', handler); void getTool(); s.httpServer.once('close', () => void closeRunner()); },
});
