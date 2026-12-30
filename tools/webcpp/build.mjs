// Builds public/cpp/v1: the C++ compiler that runs inside the web page. Only needed again when the compiler itself changes.
//   node tools/webcpp/build.mjs <folder with bundle.js, llvm.core*.wasm and llvm-resources.tar>
// Compiler: npm @yowasp/clang 22.0.0-git20695-13 (Apache 2.0 with LLVM exception). Library: wasi-sdk 33 sysroot, put together by pack.py.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { pathToFileURL, fileURLToPath } from 'node:url';
const kit = process.argv[2].replace(/\\/g, '/'), out = fileURLToPath(new URL('../../public/cpp/v1/', import.meta.url));
const { runLLVM } = await import(pathToFileURL(kit + '/bundle.js').href);
const heads = 'iostream iomanip sstream fstream string string_view vector array map unordered_map set unordered_set stack queue deque list algorithm functional numeric utility memory stdexcept exception cmath climits cctype cstdlib cstdio cstring cstdint cassert ctime limits tuple optional random bitset chrono thread mutex atomic future'.split(' ');
const head = heads.map(h => `#include <${h}>\n`).join('');
const flags = '--target=wasm32-wasip1-threads -pthread -std=c++20 -O1 -fwasm-exceptions -mllvm -wasm-use-legacy-eh=false -D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST -fsanitize=null,return,bounds -fsanitize-trap=all -Wno-everything'.split(' ');
let said = ''; const add = b => { if (b) said += new TextDecoder().decode(b); }, o = { stdout: add, stderr: add, fetchProgress() {} };
const plan = async (args, files) => { said = ''; await runLLVM(['clang++', '-###', ...args], files, o); return said.split('\n').filter(l => l.startsWith(' "')).map(l => [...l.matchAll(/ (?:([^ "]+)|"((?:[^"\\$]|\\["\\$])*)")/g)].map(m => m[1] ?? m[2].replace(/\\(["$\\])/g, '$1')).filter((x, i) => i || x)); };
const [pre] = await plan(['-x', 'c++-header', 'std.h', ...flags, '-o', 'std.pch'], { 'std.h': head });
said = ''; const pch = (await runLLVM([...pre, '-fno-pch-timestamp'], { 'std.h': head, tmp: {} }, o).catch(e => { console.error(said); throw e; }))['std.pch'];
const [cc, ld] = await plan(['main.cpp', '-include-pch', 'std.pch', ...flags, '-lunwind', '-Wl,--import-memory,--export-memory,--shared-memory,--max-memory=268435456,--strip-all,-z,stack-size=8388608', '-o', 'a.wasm'], { 'main.cpp': '', 'std.h': head, 'std.pch': pch });
const save = (name, data) => { const z = gzipSync(data, { level: 9 }); writeFileSync(out + name + '.bin', z); return [name, z.length]; };
const files = Object.fromEntries([save('llvm.core.wasm', readFileSync(kit + '/llvm.core.wasm')), save('llvm-resources.tar', readFileSync(kit + '/llvm-resources.tar')), save('std.pch', pch)]);
for (const f of ['bundle.js', 'llvm.core2.wasm', 'llvm.core3.wasm', 'llvm.core4.wasm']) copyFileSync(kit + '/' + f, out + f);
writeFileSync(out + 'kit.json', JSON.stringify({ files, head, cc: cc.map(x => x.startsWith('/tmp/') ? '/tmp/main.o' : x), ld: ld.map(x => x.startsWith('/tmp/') ? '/tmp/main.o' : x) }, null, 1));
console.log(files, 'MB', Object.values(files).reduce((a, b) => a + b, 0) / 1e6);
