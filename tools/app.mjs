// Opens the app in its own window, like any other program. The helper behind it stops by itself when the window has been closed for a while.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5173, URL_ = `http://localhost:${PORT}/`;   // always the same address: the saved progress belongs to it
const QUIET_MS = 10 * 60_000;
process.chdir(root);

const running = async () => { try { return (await (await fetch(URL_, { signal: AbortSignal.timeout(1500) })).text()).includes('<title>ABCplusplus'); } catch { return false; } };

/** a window without tabs in the usual browser, so that the progress is the same as in the browser */
const show = () => {
  if (process.argv.includes('--no-window')) return;
  let id = '';
  try { id = execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\Shell\\Associations\\UrlAssociations\\http\\UserChoice', '/v', 'ProgId'], { encoding: 'utf8', windowsHide: true }); } catch { /* not known */ }
  const at = id.includes('ChromeHTML') ? 'Google/Chrome/Application/chrome.exe' : id.includes('MSEdge') ? 'Microsoft/Edge/Application/msedge.exe' : '';
  const exe = at && [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, at)).find(existsSync);
  if (exe) spawn(exe, [`--app=${URL_}`], { detached: true, stdio: 'ignore' }).unref();
  else spawn('explorer.exe', [URL_], { detached: true, stdio: 'ignore' }).unref();
};

try {
  if (await running()) show();
  else {
    const { createServer } = await import('vite');
    const server = await createServer({ root, server: { port: PORT, strictPort: true, open: false } });
    await server.listen();
    show();
    let last = Date.now();
    setInterval(async () => {
      if (server.ws.clients.size) last = Date.now();
      else if (Date.now() - last > QUIET_MS) { await server.close(); process.exit(0); }
    }, 15_000);
  }
} catch (e) {
  // there is no window to write to, so say it in a file that opens by itself
  const log = path.join(root, 'app-error.log');
  writeFileSync(log, `The app could not start.\n\n${e?.stack ?? e}\n\nDouble-click START.bat one time, it installs what is missing. Then try again.\n`);
  if (!process.argv.includes('--no-window')) spawn('notepad.exe', [log], { detached: true, stdio: 'ignore' }).unref();
  process.exitCode = 1;
}
