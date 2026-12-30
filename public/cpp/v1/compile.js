// Turns C++ into WebAssembly inside the web page. Runs as its own worker, so the page stays quick.
const here = new URL('./', import.meta.url).href;
const realFetch = fetch.bind(globalThis), got = {};
let kit, total;   // no await out here: messages that come early would get lost
/** a big packed file: from the store of the browser, or from the web with progress */
const packed = async name => {
  const url = here + name + '.bin', store = await caches.open('cpp-v1').catch(() => null);
  const old = await store?.match(url).catch(() => null);
  if (old) return new Response(old.body.pipeThrough(new DecompressionStream('gzip')));
  const r = await realFetch(url); if (!r.ok) throw new Error('The download did not work (' + r.status + ').');
  const parts = []; let n = 0;
  for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got[name] = n += value.length; postMessage({ share: Object.values(got).reduce((a, b) => a + b, 0) / total }); }
  const all = new Blob(parts); if (all.size !== kit.files[name]) throw new Error('The download stopped in the middle.');
  await store?.put(url, new Response(all)).catch(() => {});   // no room? then it is only loaded again next time
  return new Response(all.stream().pipeThrough(new DecompressionStream('gzip')));
};
// the compiler asks for its own files with fetch: hand it the packed ones
globalThis.fetch = async (url, o) => {
  const name = String(url).split('/').pop();
  if (!kit.files[name]) return realFetch(url, o);
  return new Response((await packed(name)).body, { headers: { 'Content-Type': name.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' } });
};
const quiet = said => ({ fetchProgress() {}, stdout: b => { if (b) said.push(b.slice()); }, stderr: b => { if (b) said.push(b.slice()); } });
const text = said => said.map(b => new TextDecoder().decode(b)).join('');
let llvm, pch;
const ready = (async () => {
  kit = await (await realFetch(here + 'kit.json')).json(); total = Object.values(kit.files).reduce((a, b) => a + b, 0);
  const [m, p] = await Promise.all([import(here + 'bundle.js').then(async m => { await m.runLLVM(null, {}, { fetchProgress() {} }); return m.runLLVM; }), packed('std.pch').then(r => r.arrayBuffer())]);
  llvm = m; pch = new Uint8Array(p); postMessage({ ready: true });
})();
ready.catch(e => postMessage({ failed: String(e.message ?? e) }));
let queue = ready.catch(() => {});
onmessage = ({ data: { id, code } }) => { queue = queue.then(async () => {
  const said = [];
  try {
    let f = await llvm(kit.cc, { 'main.cpp': code, 'std.h': kit.head, 'std.pch': pch, tmp: {} }, quiet(said));
    f = await llvm(kit.ld, { tmp: f.tmp }, quiet(said));
    postMessage({ id, module: await WebAssembly.compile(f['a.wasm']) });
  } catch (e) { postMessage({ id, error: text(said) || String(e.message ?? e) }); }
}); };
