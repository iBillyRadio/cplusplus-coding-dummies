// Turns what a C++ compiler says (Visual Studio, clang, g++) into small words, with the line where the mistake really is.
import { cutOff, mask } from './trace';

export interface Explained { line: number; what: string; todo: string; lesson?: string; raw: string }

const plainType = (t: string) => t.replace(/std::|__cxx11::|__1::/g, '').replace(/basic_string<char[^>]*>*(?:,\s*allocator<char>\s*>)?/g, 'string').replace(/,\s*allocator<[^<>]*>\s*/g, '').replace(/const char\s*[[(*].*/, 'a text').trim();
const KNOWN: Record<string, string> = { Cout: 'cout', COUT: 'cout', Cin: 'cin', Int: 'int', String: 'string', Vector: 'vector', True: 'true', False: 'false', None: 'nullptr', null: 'nullptr', NULLPTR: 'nullptr', Return: 'return', If: 'if', For: 'for', While: 'while', Endl: 'endl', elif: 'else if', elseif: 'else if', print: 'cout <<', println: 'cout <<', printf: 'cout <<', input: 'cin >>', len: 'v.size()', boolean: 'bool', append: 'push_back', and_: '&&', def: 'the type of the answer, like int', self: 'this', let: 'int (or the type you need)', var: 'int (or auto)' };
const MEMBER: Record<string, string> = { push: 'push_back', add: 'push_back (vector) or insert (set, map)', append: 'push_back', length: 'size', len: 'size', pop: 'pop_back', contains: 'count', has: 'count', remove: 'erase', put: 'insert, or name[key] = value', get: 'at, or name[place]', peek: 'top (stack) or front (queue)', enqueue: 'push', dequeue: 'pop', isEmpty: 'empty', is_empty: 'empty', Push: 'push', charAt: 'name[place]' };

const near = (word: string, code: string): string | null => {
  const dist = (a: string, b: string) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + +(a[i - 1] !== b[j - 1])); return d[a.length][b.length]; };
  const words = [...new Set([...(mask(code).match(/[A-Za-z_]\w*/g) ?? []), 'cout', 'cin', 'endl', 'vector', 'string', 'return', 'while', 'push_back', 'size', 'nullptr', 'true', 'false'])].filter(w => w !== word && w.length > 1);
  const same = words.find(w => w.toLowerCase() === word.toLowerCase()); if (same) return same;
  return word.length < 3 ? null : words.map(w => [dist(w, word), w] as const).filter(x => x[0] <= (word.length > 5 ? 2 : 1)).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
};

/** brackets and quotes: compilers point far away, counting is better */
const brackets = (code: string): Explained | null => {
  const lines = code.split('\n');
  for (const [i, l] of lines.entries()) { const t = l.replace(/\/\/.*/, '').replace(/\\./g, '').replace(/'"'/g, ''); if (!/^\s*#/.test(l) && !l.includes('R"') && (t.match(/"/g) ?? []).length % 2) return { line: i + 1, what: 'A text starts with " but never ends.', todo: 'Put the second " where the text is over.', lesson: 'lesson-1', raw: '' }; }
  const s = mask(code), stack: [string, number][] = [], NAME: Record<string, string> = { '(': 'a round bracket (', '[': 'a square bracket [', '{': 'a curly bracket {' }, P: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let line = 1;
  for (const c of s) {
    if (c === '\n') line++;
    else if ('([{'.includes(c)) stack.push([c, line]);
    else if (P[c]) {
      const top = stack.at(-1);
      if (!top) return { line, what: `There is a ${c} too many. Nothing was opened for it.`, todo: `Take this ${c} away, or look if a { is missing further up.`, raw: '' };
      if (top[0] !== P[c]) return { line: top[1], what: `Here you open ${NAME[top[0]]} but it is not closed before the next ${c} comes.`, todo: `Every ${top[0]} needs its partner ${{ '(': ')', '[': ']', '{': '}' }[top[0]]}. Count them in this line.`, raw: '' };
      stack.pop();
    } else if (c === ';' && stack.at(-1)?.[0] === '(' && !/\bfor\s*\($/.test(s.slice(0, s.length).split('\n')[stack.at(-1)![1] - 1].split('(')[0] + '(') && !/for/.test(lines[stack.at(-1)![1] - 1])) return { line: stack.at(-1)![1], what: 'Here you open a round bracket ( and it is not closed.', todo: 'Put the ) where it belongs.', raw: '' };
  }
  const left = stack.at(-1);
  return left ? { line: left[1], what: `Here you open ${NAME[left[0]]} and it is never closed.`, todo: `Find the place where this part should end, and put a ${{ '(': ')', '[': ']', '{': '}' }[left[0]]} there. It helps to put things that belong together straight below each other.`, raw: '' } : null;
};

const lastWith = (list: string[], r: RegExp) => { for (let i = list.length - 1; i >= 0; i--) if (r.test(list[i])) return i; return -1; };

export const explain = (error: string, code: string): Explained | null => {
  const first = error.split('\n').find(l => /error/i.test(l)) ?? '', all = error;
  if (/There is no int main/.test(error)) return { line: 1, what: 'There is no int main().', todo: 'Robo always starts at int main(). Add it, and put your orders between its { and }.', lesson: 'lesson-1', raw: error };
  if (!first) return null;
  const bal = brackets(code); if (bal) return { ...bal, raw: first };
  const lines = code.split('\n'), tidy = mask(code).split('\n'), at = Number(/^line\s*[(:]?\s*(\d+)/.exec(first)?.[1] ?? 0);
  const L = Math.min(Math.max(at, 1), lines.length), here = tidy[L - 1] ?? '';
  const say = (what: string, todo: string, lesson?: string, line = L): Explained => ({ line, what, todo, lesson, raw: first });
  const m = (r: RegExp) => r.exec(first) ?? r.exec(all);

  // words of other languages or old habits first: one of them makes ten errors
  let x = /\bfor\s*\(\s*(\w+)\s+in\s+/.exec(here); if (x) return say('This is how Python writes a loop.', `In C++ it is: for (auto ${x[1]} : row) { ... }`, 'lesson-4');
  x = /\bfor\s*\(([^;()]*,[^;()]*)\)/.exec(here); if (x && /[<>]/.test(x[1])) return say('The three parts of a for loop stand between ; and not between commas.', 'Write: for (start; go on while; step)', 'lesson-4');
  if (/\belif\b/.test(here)) return say('elif is Python.', 'In C++ it is two words: else if', 'lesson-3');
  if (/&\s+&|\|\s+\|/.test(here)) return say('There is a space inside && or ||.', 'Write the two signs right next to each other.', 'lesson-3');
  if (/\bcin\s*<</.test(here)) return say('cin gives something to you, so the arrows point to your box.', 'Write cin >> name. Remember: cout << goes out, cin >> goes in.', 'lesson-input');
  if (/\bcout\s*>>/.test(here)) return say('cout talks, so the arrows point to cout.', 'Write cout << name. Remember: cout << goes out, cin >> goes in.', 'lesson-1');
  if (/=\s*'[^']{2,}'|\(\s*'[^']{2,}'|<<\s*'[^']{2,}'/.test(lines[L - 1])) return say("'...' is only for ONE letter.", 'A text needs "..." with two lines.', 'lesson-2');
  if (/=>|=</.test(here) && /if|while|for/.test(here)) return say('The signs are the wrong way round.', 'It is >= and <=. The = always comes last.', 'lesson-3');

  if (/function definition is not allowed here/.test(first)) return say('There is a function inside a function.', 'Put it outside, above main. Or is a } missing before it?', 'lesson-6');
  if (/type specifier/.test(first) && /^\s*\w+\s*\([^)]*\)\s*\{/.test(here)) return say('A function must say what it gives back.', 'Put the type in front: int, bool, string ... or void if it gives back nothing.', 'lesson-6');
  if ((x = m(/C2065: '(\w+)'|C3861: '(\w+)'|undeclared identifier '(\w+)'|'(\w+)' was not declared|unknown type name '(\w+)'|C2061: .*identifier '(\w+)'/))) {
    const w = x.slice(1).find(Boolean)!, k = KNOWN[w], n = k ? null : near(w, code), made = new RegExp(`\\b(?:int|auto|double|bool|string|char|size_t|long|vector<.*?>)[\\s*&]+(?:\\w+\\s*=[^;]*,\\s*)*${w}\\b`);
    const where = tidy.findIndex(l => made.test(l));
    if (k) return say(`C++ does not know the word ${w}.`, `Here it is called: ${k}`);
    if (where >= 0 && where + 1 !== L) return say(`${w} is not known at this place.`, where + 1 > L ? `You make ${w} later, in line ${where + 1}. A box must be made before you use it.` : `You make ${w} in line ${where + 1}, but between { and } only. After the } it is gone. Make it before the {.`, 'lesson-functions-2');
    return say(`Nobody told Robo what ${w} is.`, n ? `Did you mean ${n}? Look at every letter, big and small letters are different.` : `If it is a new box, make it first with its type, like int ${w} = 0; If not, look for a typing mistake.`, 'lesson-2');
  }
  if ((x = m(/C2039: '(\w+)': is not a member of '([^']+(?:'[^']*)?)'|no member named '(\w+)' in '([^']+)'|has no member named '(\w+)'/))) {
    const w = x[1] ?? x[3] ?? x[5], t = plainType(x[2] ?? x[4] ?? 'this'), k = MEMBER[w], stackish = /stack|queue/.test(t);
    return say(`A ${t} can not do "${w}".`, stackish && /push_back|append|add/.test(w) ? 'A stack or queue uses push.' : stackish && /peek|front|top/.test(w) ? 'A stack has top(), a queue has front().' : k && !(w === 'pop' && stackish) ? `Here it is called: ${k}` : 'Look at the spelling, and at what kind of box this is.', stackish ? 'lesson-stack-queue' : 'lesson-5');
  }
  if (/C2228|member reference type '.*\*' is a pointer|did you mean to use '->'|C2039.*\*/.test(all) && /\.\w+/.test(here)) return say('This is a pointer (a note with an address), not the thing itself.', 'With a pointer you write -> and not a dot, like node->next', 'lesson-pointers');
  if (/C2819|C2232|is not a pointer; did you mean to use '\.'|base operand of '->'/.test(all)) return say('This is the thing itself, not a pointer.', 'Here you write a dot and not ->', 'lesson-pointers');
  if ((/expected expression/.test(first) && /\belse\b/.test(here) || /C2181|'else' without a previous 'if'|C2059: syntax error: 'else'/.test(all)) && tidy.some(l => /\belse\b/.test(l))) {
    const e = tidy.findIndex((l, i) => i >= L - 3 && /\belse\b/.test(l)), semi = tidy.slice(0, e + 1).map(l => cutOff(l, 'if')).lastIndexOf(true);
    return semi >= 0 ? say('There is a ; right after the if ( ). So the if is already over.', 'Take that ; away.', 'lesson-3', semi + 1) : say('This else has no if that it belongs to.', 'Right before else must be the } of an if. If more than one line belongs to the if, put { } around them.', 'lesson-3', e + 1);
  }
  if (/C2628|C2236|expected ';' after (struct|class)|C3874.*should be 'int' instead/.test(all)) { const s = lastWith(tidy.slice(0, L), /^\s*\}\s*$/); return say('A struct or class ends with }; and the ; is missing.', 'Write }; at the end of it.', 'lesson-structs', s >= 0 ? s + 1 : L); }
  if (/C2146: syntax error: missing ';'|C2143: syntax error: missing ';'|expected ';'|C4430/.test(first)) {
    if (/C4430/.test(first) || /^\s*\w+\s*\([^)]*\)\s*\{/.test(here)) return say('A function must say what it gives back.', 'Put the type in front: int, bool, string ... or void if it gives back nothing.', 'lesson-6');
    let p = /expected ';' (after|at end)/.test(first) ? L - 1 : L - 2; if (/expected ';'/.test(first) && !/;\s*$/.test(here) && here.trim()) p = L - 1; while (p > 0 && !tidy[p].trim()) p--;
    if (/[;{}]\s*$/.test(tidy[p] ?? '')) p = L - 1;
    return say('An order ends with ; and here it is missing.', 'Put a ; at the end of this line.', 'lesson-1', p + 1);
  }
  if ((x = m(/C2660: '([^']+)': function does not take (\d+)|no matching function for call to '([^']+)'|too (few|many) arguments/))) return say(`You call ${x[1] ?? x[3] ?? 'the function'} with the wrong things in the ( ).`, 'Look at the first line of that function: how many things does it want, and which kind? Give it exactly these, in this order.', 'lesson-6');
  if (/C2562|void function '.*' should not return|return-statement with a value/.test(all)) return say('This function is void. That means: it gives nothing back.', 'Either take the value away after return, or change void to the type of your answer, like int.', 'lesson-6');
  if ((x = m(/C2440: '([^']+)': cannot convert from '([^']+)' to '([^']+)'/)) || (x = m(/(cannot initialize|no viable conversion|assigning|incompatible|cannot convert|invalid conversion)[^']*(?:[^']*'[^']*'[^']*?)??(?:from|of type|value of type) '([^']+)'[^']*(?:to|with|type)[^']*'([^']+)'/))) {
    let a = plainType(x[2]), b = plainType(x[3]); if (/cannot initialize/.test(x[1])) { const y = /variable of type '([^']+)' with an? \w+ of type '([^']+)'|return object of type '([^']+)' with an? \w+ of type '([^']+)'/.exec(all); if (y) { b = plainType(y[1] ?? y[3]); a = plainType(y[2] ?? y[4]); } }
    return say(/return/.test(here) ? `This function promised to give back: ${b}. But you give back: ${a}.` : `This box is for ${b}, but you put in ${a}.`, /\*/.test(b) && !/\*/.test(a) ? 'A pointer wants an address. Put & in front, like &name' : /return/.test(here) ? 'Give back the right thing. Is it the whole row, when only one number or one place was asked?' : 'Change the type of the box, or put in the right kind of thing.', /\*/.test(b + a) ? 'lesson-pointers' : 'lesson-2');
  }
  if (/C3892|C2166|cannot assign to variable|assignment of read-only|const-qualified/.test(all)) return say('This box is const. That means: never change it.', 'Take const away, or use another box.', 'lesson-functions-2');
  if (/C2248|is a private member|is private within/.test(all)) return say('This part of the class is private. Nobody from outside may touch it.', 'Use a public function of the class, or put it below public:', 'lesson-classes-2');
  if ((x = m(/redefinition of '(\w+)'|C2374: '(\w+)'|C2086: '[^']*?(\w+)'|C2371: '(\w+)'|redeclaration of '[^']*?(\w+)'/))) return say(`You make ${x.slice(1).find(Boolean)} two times.`, 'Write the type only the first time. After that only the name: a = 2; and not int a = 2;', 'lesson-2');
  if (/C2601|function definition is not allowed here/.test(all)) return say('There is a function inside a function.', 'Put it outside, above main. Or is a } missing before it?', 'lesson-6');
  if (/C2446|C2678|C2676|invalid operands|no match for 'operator|comparison between/.test(all)) return say('These two things do not fit together with this sign.', 'Look at both sides: is one a whole row and the other a number? Maybe you mean v[i], v.size(), or a value with *', 'lesson-2');
  if (/non-void function|C4716|control reaches end|C4715/.test(all)) return say('There is a way through this function that gives nothing back.', 'Every way needs a return. Often one is missing at the very end.', 'lesson-6');
  if (/C2059|expected expression|expected primary/.test(all)) return say('Robo stumbles over a sign here.', 'Look at this line and the one above: is something missing, or is there a sign too many?');
  return say('Robo can not read this line.', 'Compare it with the example in the lesson, sign by sign. The line above can be the one with the mistake, too.');
};
