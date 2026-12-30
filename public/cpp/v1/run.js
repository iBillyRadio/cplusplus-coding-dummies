// Runs one compiled C++ program, or one more thread of it. Everything it says goes into a shared box, in the right order.
class Stop extends Error { constructor(code) { super('stop'); this.code = code; } }
onmessage = async ({ data: { module, memory, box, stdin, tid, arg } }) => {
  const head = new Int32Array(box, 0, 4), page = new Uint8Array(box, 16);   // head: how much was said, last thread number
  const dv = () => new DataView(memory.buffer), bytes = (p, n) => new Uint8Array(memory.buffer, p, n), str = (p, n) => new TextDecoder().decode(bytes(p, n).slice());
  const say = b => { const at = Atomics.add(head, 0, b.length); if (at + b.length > page.length) throw new Stop('late'); page.set(b, at); };
  const input = new TextEncoder().encode(stdin ?? ''); let read = 0;
  const files = new Map(), open = new Map(); let nextFd = 4;   // files live only as long as the program
  const grow = (f, n) => { if (n > f.data.length) { const d = new Uint8Array(Math.max(n, f.data.length * 2)); d.set(f.data); f.data = d; } f.size = Math.max(f.size, n); };
  const each = (p, n, fn) => { let sum = 0; for (let i = 0; i < n; i++) { const at = dv().getUint32(p + i * 8, true), len = dv().getUint32(p + i * 8 + 4, true), k = fn(at, len); sum += k; if (k < len) break; } return sum; };
  const put32 = (p, v) => (dv().setUint32(p, v, true), 0), put64 = (p, v) => (dv().setBigUint64(p, BigInt(v), true), 0);
  const now = id => BigInt(Math.round((id === 0 ? Date.now() : performance.timeOrigin + performance.now()) * 1e6));
  const stat = (p, type, size) => { bytes(p, 64).fill(0); dv().setUint8(p + 16, type); put64(p + 24, 1); return put64(p + 32, size); };
  const wasi = {
    args_sizes_get: (a, b) => put32(a, 0) || put32(b, 0), args_get: () => 0, environ_sizes_get: (a, b) => put32(a, 0) || put32(b, 0), environ_get: () => 0,
    clock_time_get: (id, _, p) => put64(p, now(id)), clock_res_get: (_, p) => put64(p, 1000), sched_yield: () => 0,
    random_get: (p, n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(b.subarray(i, i + 65536)); bytes(p, n).set(b); return 0; },
    proc_exit: c => { throw new Stop(c); },
    fd_write: (fd, p, n, out) => { const f = open.get(fd); if (fd > 2 && !f) return 8;
      return put32(out, each(p, n, (at, len) => { const b = bytes(at, len).slice(); if (!f) say(b); else { if (f.add) f.at = f.file.size; grow(f.file, f.at + len); f.file.data.set(b, f.at); f.at += len; } return len; })); },
    fd_read: (fd, p, n, out) => { const f = open.get(fd); if (fd && !f) return 8;
      return put32(out, each(p, n, (at, len) => { const b = f ? f.file.data.subarray(f.at, Math.min(f.at + len, f.file.size)) : input.subarray(read, read + len); bytes(at, b.length).set(b); if (f) f.at += b.length; else read += b.length; return b.length; })); },
    fd_seek: (fd, off, how, out) => { const f = open.get(fd); if (!f) return fd < 3 ? 70 : 8; f.at = Number(off) + (how === 0 ? 0 : how === 1 ? f.at : f.file.size); return put64(out, f.at); },
    fd_close: fd => { open.delete(fd); return 0; }, fd_fdstat_set_flags: () => 0,
    fd_fdstat_get: (fd, p) => { if (fd > 3 && !open.has(fd)) return 8; bytes(p, 24).fill(0); dv().setUint8(p, fd < 3 ? 2 : fd === 3 ? 3 : 4); put64(p + 8, (1n << 30n) - 1n); return put64(p + 16, (1n << 30n) - 1n); },
    fd_filestat_get: (fd, p) => fd > 3 && !open.has(fd) ? 8 : stat(p, fd < 3 ? 2 : fd === 3 ? 3 : 4, open.get(fd)?.file.size ?? 0),
    fd_prestat_get: (fd, p) => fd === 3 ? put32(p, 0) || put32(p + 4, 1) : 8, fd_prestat_dir_name: (fd, p) => { bytes(p, 1)[0] = 47; return 0; },
    path_open: (_d, _l, p, n, how, _r, _i, flags, out) => { const name = str(p, n).replace(/^[./]+/, ''); let file = files.get(name);
      if (!file) { if (!(how & 1)) return 44; files.set(name, file = { data: new Uint8Array(256), size: 0 }); } else if (how & 4) return 20;
      if (how & 8) file.size = 0; open.set(nextFd, { file, at: 0, add: !!(flags & 1) }); return put32(out, nextFd++); },
    path_filestat_get: (_d, _f, p, n, out) => { const f = files.get(str(p, n).replace(/^[./]+/, '')); return f ? stat(out, 4, f.size) : 44; },
    path_unlink_file: (_d, p, n) => files.delete(str(p, n).replace(/^[./]+/, '')) ? 0 : 44,
    poll_oneoff: (inp, out, n, count) => { let ns = 0n; for (let i = 0; i < n; i++) if (dv().getUint8(inp + i * 48 + 8) === 0) { const t = dv().getBigUint64(inp + i * 48 + 24, true); ns = dv().getUint16(inp + i * 48 + 40, true) & 1 ? t - now(dv().getUint32(inp + i * 48 + 16, true)) : t; }
      if (ns > 0n) Atomics.wait(head, 3, 0, Number(ns) / 1e6); bytes(out, 32).set(bytes(inp, 8).slice()); bytes(out + 8, 24).fill(0); return put32(count, 1); },
  };
  const imports = { env: { memory }, wasi_snapshot_preview1: {}, wasi: { 'thread-spawn': a => { const t = Atomics.add(head, 1, 1) + 1; postMessage({ spawn: t, arg: a }); return t; } } };
  for (const i of WebAssembly.Module.imports(module)) if (i.module === 'wasi_snapshot_preview1') imports.wasi_snapshot_preview1[i.name] = wasi[i.name] ?? (() => 52);
  const start = performance.now(), end = (code, why = '') => postMessage({ end: true, code, why, ms: Math.round(performance.now() - start) });
  try {
    const { exports: x } = await WebAssembly.instantiate(module, imports);
    if (tid) { x.wasi_thread_start(tid, arg); return; }   // a thread that is done just ends, main says when all is over
    x._start(); end(0);
  } catch (e) { if (e instanceof Stop) end(e.code); else end(-1, e instanceof WebAssembly.Exception ? 'thrown' : String(e.message ?? e)); }
};
