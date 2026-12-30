// "Watch your own code run": puts a small reporter before every line of the learner's code.
// The reporter says which line comes next and what is in every box. The code itself stays as it is.

export interface Box { name: string; value: string; size?: number }
export interface Step { line: number; boxes: Box[]; said: string }
export interface Trace { steps: Step[]; endless: boolean; total: number }

const MAX = 900, ENDLESS = 300_000;
export const REPORTER = String.raw`
#include <iostream>
#include <string>
#include <sstream>
#include <vector>
#include <iterator>
#include <type_traits>
#include <cstdlib>
namespace robo_ {
struct No {};
inline long long& count() { static long long n = 0; return n; }
inline std::string safe(std::string s) { std::string o; for (char c : s) { if (c == '|' ) o += '/'; else if (c == '\n') o += "\\n"; else if ((unsigned char)c < 32) o += '?'; else o += c; } return o; }
template <class T> std::string v(const T& x, int deep = 0);
template <class T> concept Row = requires(const T& x) { std::begin(x); std::end(x); };
template <class T> std::string node(const T* p) {
  if constexpr (requires { p->val; }) return v(p->val, 2); else if constexpr (requires { p->data; }) return v(p->data, 2); else return "";
}
template <class T> std::string v(const T& x, int deep) {
  if constexpr (std::is_same_v<T, bool>) return x ? "true" : "false";
  else if constexpr (std::is_same_v<T, char>) return x ? std::string("'") + x + "'" : "'\\0'";
  else if constexpr (std::is_arithmetic_v<T>) { std::ostringstream o; o << +x; return o.str(); }
  else if constexpr (std::is_same_v<T, std::string>) return "\"" + (x.size() > 40 ? x.substr(0, 40) + "..." : x) + "\"";
  else if constexpr (std::is_pointer_v<T>) {
    using P = std::remove_cv_t<std::remove_pointer_t<T>>;
    if (!x) return "nullptr";
    if constexpr (std::is_class_v<P>) {
#ifdef ROBO_NODES
      if constexpr (std::is_same_v<P, ListNode>) { std::string s; const ListNode* p = x; int n = 0; for (; p && n < 8; p = p->next, n++) s += (n ? " -> " : "") + std::to_string(p->val); return s + (p ? " -> ..." : ""); }
#endif
      std::string s = node(x); return s.empty() ? "" : "node " + s;
    } else return "";
  }
  else if constexpr (Row<T>) {
    if (deep > 2) return "[...]";
    std::string s = "["; int n = 0; bool cut = false;
    for (auto it = std::begin(x); it != std::end(x); ++it) { if (n >= (deep ? 8 : 16)) { cut = true; break; } using E = std::remove_cv_t<std::remove_reference_t<decltype(*it)>>; std::string e; if constexpr (std::is_same_v<T, std::vector<bool>>) e = bool(*it) ? "1" : "0"; else e = v<E>(*it, deep + 1); s += (n++ ? ", " : "") + e; }
    return s + (cut ? ", ...]" : "]");
  }
  else if constexpr (requires { x.first; x.second; }) return "(" + v(x.first, deep + 1) + ", " + v(x.second, deep + 1) + ")";
  else if constexpr (requires { x.top(); x.size(); }) return x.empty() ? "empty" : "top " + v(x.top(), deep + 1) + ", " + std::to_string(x.size()) + " inside";
  else if constexpr (requires { x.front(); x.size(); }) return x.empty() ? "empty" : "front " + v(x.front(), deep + 1) + ", " + std::to_string(x.size()) + " inside";
  else if constexpr (std::is_class_v<T>) return node(&x);
  else return "";
}
template <class T> void one(std::string& o, const char*& names, const T& x) {
  std::string name; while (*names && *names != ',') name += *names++; if (*names) names++;
  if constexpr (std::is_function_v<T> || std::is_member_pointer_v<T>) return;
  else { std::string s = safe(v(x)); if (s.empty()) return; o += "|" + name; if constexpr (requires { x.size(); }) o += "#" + std::to_string(x.size()); else if constexpr (std::is_array_v<T>) o += "#" + std::to_string(std::extent_v<T>); o += "=" + s; }
}
template <class... T> void at(int line, const char* names, const T&... x) {
  long long n = ++count();
  if (n > ${ENDLESS}) { std::cout << "\n@@endless" << std::endl; std::_Exit(0); }
  if (n > ${MAX}) return;
  std::string o = "\n@@t" + std::to_string(line); (one(o, names, x), ...);
  std::cout << o << std::endl;
}
struct Bye { ~Bye() { std::cout << "\n@@total " << count() << std::endl; } };
inline Bye bye;
}
`;

/** comments and texts become spaces, everything stays in its place */
export const mask = (code: string) => code.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\/\/.*|\/\*[\s\S]*?\*\/|^[ \t]*#.*$/gm, m => m[0] === '"' || m[0] === "'" ? m[0] + ' '.repeat(Math.max(0, m.length - 2)) + m[0] : m.replace(/[^\n]/g, ' '));

const NOT_TYPES = /^(return|delete|new|else|goto|throw|using|typedef|case|default|break|continue|if|for|while|do|switch|try|catch|cout|cin|public|private|protected|friend|template|namespace|struct|class|enum|operator|co_\w+)$/;

/** the code with reporters, or null if it is written in a way this small reader does not know */
export const instrument = (code: string): string | null => {
  const s = mask(code), n = s.length, put: [number, string][] = [];
  const lineAt = (() => { const starts = [0]; for (let i = 0; i < n; i++) if (s[i] === '\n') starts.push(i + 1); return (p: number) => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (starts[m] <= p) a = m; else b = m - 1; } return a + 1; }; })();
  const PAIR: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const gap = (p: number) => { while (p < n && /\s/.test(s[p])) p++; return p; };
  const close = (p: number): number => { const stack = [PAIR[s[p]]]; for (let i = p + 1; i < n; i++) { if (PAIR[s[i]]) stack.push(PAIR[s[i]]); else if (s[i] === stack.at(-1)) { stack.pop(); if (!stack.length) return i; } else if (')]}'.includes(s[i])) break; } throw new Error('brackets'); };
  const word = (p: number) => /^[A-Za-z_]\w*/.exec(s.slice(p, p + 60))?.[0] ?? '';
  type Vars = string[];

  /** the names a declaration makes, like "int a = 1, b" */
  const declared = (text: string): Vars => {
    const m = /^\s*(?:(?:const|static|constexpr|unsigned|signed|long|short|inline)\s+)*((?:std::)?[A-Za-z_]\w*)/.exec(text);
    if (!m || NOT_TYPES.test(m[1])) return [];
    let p = m[0].length;
    if (/^\s*</.test(text.slice(p))) { let d = 0; for (p = text.indexOf('<', p); p < text.length; p++) { if (text[p] === '<') d++; else if (text[p] === '>' && --d === 0) { p++; break; } else if (';(){'.includes(text[p]) && text[p] !== '(') return []; } }
    const both = /^\s*&?\s*\[([\w\s,]+)\]/.exec(text.slice(p));
    if (m[1] === 'auto' && both) return both[1].split(',').map(x => x.trim());
    const out: Vars = [];
    if (/^(?:long|int|double|unsigned|short|char)\b/.test(text.slice(p).trimStart())) p += /^\s*\w+/.exec(text.slice(p))![0].length;
    for (;;) {
      const d = /^\s*(?:const\s+)?([*&]*)\s*(?:const\s+)?([A-Za-z_]\w*)\s*(.?)/.exec(text.slice(p));
      if (!d || (d[3] && !'=({;,[:'.includes(d[3])) || NOT_TYPES.test(d[2])) break;
      if (!out.length && !d[1] && p === m[0].length && !/^\s/.test(text.slice(p))) break;   // "foo(" is a call
      if (!(d[1].includes('*') && (d[3] === '' || d[3] === ';' || d[3] === ','))) out.push(d[2]);   // an arrow that points nowhere yet is not safe to look at
      let q = p + d[0].length - (d[3] ? 1 : 0), depth = 0;
      for (; q < text.length; q++) { if ('([{<'.includes(text[q])) depth++; else if (')]}>'.includes(text[q])) depth--; else if (text[q] === ',' && depth <= 0) break; }
      if (q >= text.length || d[3] === ':') break;
      p = q + 1;
    }
    return out;
  };
  const params = (text: string): Vars => { const parts: string[] = []; let d = 0, last = 0; for (let i = 0; i <= text.length; i++) { if (i === text.length || (text[i] === ',' && d === 0)) { parts.push(text.slice(last, i)); last = i + 1; } else if ('(<[{'.includes(text[i])) d++; else if (')>]}'.includes(text[i])) d--; } return parts.flatMap(x => declared(x + ';').length ? declared(x + ' = 0') : declared(x + ' = 0')).filter(Boolean); };
  const mark = (p: number, vars: Vars) => { const u = [...new Set([...vars].reverse())].slice(0, 12).reverse(); put.push([p, `robo_::at(${lineAt(p)}, "${u.join(',')}"${u.map(x => ', ' + x).join('')}); `]); };

  /** parts like [&](int x) { ... } inside a statement */
  const lambdas = (from: number, to: number, vars: Vars) => {
    for (let i = from; i < to; i++) if (s[i] === '[' && /^\[\s*&\s*\]\s*\(/.test(s.slice(i, i + 40))) {
      const a = s.indexOf('(', i), b = close(a); let c = b + 1; while (c < to && s[c] !== '{') { if (s[c] === ';' || s[c] === ',') break; c++; }
      if (s[c] !== '{') continue;
      block(c, [...vars, ...params(s.slice(a + 1, b))]); i = close(c);
    }
  };
  const drop = (vars: Vars, text: string) => { for (const m of text.matchAll(/\bdelete\s*(?:\[\s*\])?\s*([A-Za-z_]\w*)/g)) for (let i; (i = vars.indexOf(m[1])) >= 0;) vars.splice(i, 1); };

  /** reads one statement at p, gives back where the next one starts. vars grows with what is declared. */
  const statement = (p: number, vars: Vars, report = true): number => {
    p = gap(p);
    if (s[p] === '{') { block(p, vars); return close(p) + 1; }
    if (s[p] === ';') return p + 1;
    const w = word(p), label = /^(?:case\b[^:;{}]*(?:::[^:;{}]*)*|default\s*):/.exec(s.slice(p, p + 200));
    if (label) return p + label[0].length;
    if (w === 'else') throw new Error('else');
    if (report) mark(p, vars);
    const body = (q: number, inner: Vars): number => { q = gap(q); if (s[q] === '{') { block(q, inner); return close(q) + 1; } if (s[q] === ';') return q + 1; put.push([q, '{ ']); const e = statement(q, [...inner]); put.push([e, ' }']); return e; };
    if (w === 'if' || w === 'while' || w === 'for' || w === 'switch') {
      const a = s.indexOf('(', p), b = close(a), head = s.slice(a + 1, b), inner = [...vars];
      if (w === 'for') inner.push(...declared(head.includes(';') ? head.slice(0, head.indexOf(';') + 1) : head)); else if (head.includes(';')) inner.push(...declared(head.slice(0, head.indexOf(';') + 1))); else if (/^\s*(auto|\w+\s*\*)\s*\w+\s*=[^=]/.test(head)) inner.push(...declared(head));
      let e = body(b + 1, inner);
      if (w === 'if' && word(gap(e)) === 'else') { const q = gap(e) + 4; if (word(gap(q)) === 'if') { put.push([gap(q), '{ ']); e = statement(q, [...vars], false); put.push([e, ' }']); } else e = body(q, [...vars]); }
      return e;
    }
    if (w === 'do') { const e = body(p + 2, [...vars]), a = s.indexOf('(', e); return s.indexOf(';', close(a)) + 1; }
    if (w === 'try') { let e = body(p + 3, [...vars]); while (word(gap(e)) === 'catch') e = body(close(s.indexOf('(', e)) + 1, [...vars]); return e; }
    if (w === 'struct' || w === 'class' || w === 'enum') { const b = s.indexOf('{', p), e = s.indexOf(';', p); return b >= 0 && b < e ? s.indexOf(';', close(b)) + 1 : e + 1; }
    let i = p; for (; i < n && s[i] !== ';'; i++) { if (PAIR[s[i]]) i = close(i); else if (s[i] === '}') throw new Error('end'); }
    if (i >= n) throw new Error('end');
    lambdas(p, i, vars); const text = s.slice(p, i + 1); drop(vars, text); vars.push(...declared(text));
    return i + 1;
  };
  const block = (p: number, outer: Vars) => { const end = close(p), vars = [...outer]; let q = gap(p + 1); while (q < end) q = gap(statement(q, vars)); };

  /** the outside: functions, classes, boxes for everybody */
  const outside = (from: number, to: number, vars: Vars) => {
    const later: [number, Vars][] = [];
    for (let p = gap(from); p < to; p = gap(p)) {
      const acc = /^(public|private|protected)\s*:/.exec(s.slice(p, p + 20)); if (acc) { p += acc[0].length; continue; }
      if (s[p] === ';' || s[p] === '}') { p++; continue; }
      let i = p, brace = -1, paren = -1;
      for (; i < to; i++) { if (s[i] === ';') break; if (s[i] === '(') { if (paren < 0) paren = i; i = close(i); } else if (s[i] === '[') i = close(i); else if (s[i] === '{') { brace = i; break; } }
      const head = s.slice(p, brace < 0 ? i : brace);
      if (brace < 0) { if (paren < 0 && !/^\s*(using|typedef|struct|class|enum|template)\b/.test(head)) vars.push(...declared(head + ';')); p = i + 1; continue; }
      const end = close(brace);
      if (/^\s*(?:template\s*<[^{]*>\s*)?(struct|class|namespace)\b/.test(head) && paren < 0) outside(brace + 1, end, [...vars]);
      else if (paren >= 0 && !/=\s*$/.test(head)) { const own = close(paren), after = s.slice(own + 1, brace); if (!/^\s*:/.test(after) && !/\boperator\b|~|\bconstexpr\b/.test(head)) later.push([brace, params(s.slice(paren + 1, own))]); }
      else if (!/^\s*enum\b/.test(head)) { vars.push(...declared(head + ';')); p = s.indexOf(';', end) + 1 || end + 1; continue; }
      p = end + 1;
    }
    for (const [b, ps] of later) block(b, [...vars, ...ps]);
  };
  try { outside(0, n, []); } catch { return null; }
  if (!put.length) return null;
  let out = '', at = 0;
  for (const [p, t] of put.map((x, i) => [...x, i] as const).sort((a, b) => a[0] - b[0] || a[2] - b[2])) { out += code.slice(at, p) + t; at = p; }
  return out + code.slice(at);
};

export const readTrace = (out: string): Trace => {
  const steps: Step[] = []; let endless = false, total = 0;
  for (const raw of out.split('\n')) {
    const m = /^@@t(\d+)((?:\|.*)?)$/.exec(raw);
    if (m) steps.push({ line: +m[1], said: '', boxes: m[2].split('|').slice(1).map(x => { const d = /^(\w+)(?:#(\d+))?=(.*)$/.exec(x); return d ? { name: d[1], value: d[3], ...(d[2] ? { size: +d[2] } : {}) } : null; }).filter(x => x !== null) });
    else if (raw === '@@endless') endless = true;
    else if (raw.startsWith('@@total ')) total = +raw.slice(8);
    else if (raw && !raw.startsWith('@@') && steps.length) steps.at(-1)!.said += raw + '\n';
  }
  return { steps, endless, total: total || steps.length };
};

/** does a ; stand right after the ( ) of this if, for or while? (not: if (a) f(b);) */
export const cutOff = (line: string, words = 'if|for|while') => {
  const m = new RegExp(`\\b(?:${words})\\s*\\(`).exec(line); if (!m) return false;
  let deep = 1, i = m.index + m[0].length; for (; i < line.length && deep; i++) deep += line[i] === '(' ? 1 : line[i] === ')' ? -1 : 0;
  return !deep && /^\s*;/.test(line.slice(i));
};
