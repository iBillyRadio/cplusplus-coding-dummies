/** the code without comments, spaces and std::, but with the "words" untouched */
export const normalizeCode = (code: string): string =>
  code.replace(/"(?:[^"\\\n]|\\.)*"|\/\/.*|\/\*[\s\S]*?\*\/|\s+|std::/g, m => (m[0] === '"' ? m : ''));

const withoutComments = (code: string): string =>
  code.replace(/"(?:[^"\\\n]|\\.)*"|\/\/.*|\/\*[\s\S]*?\*\//g, m => (m[0] === '"' ? m : ''));

/**
 * Is one of the solutions in the code?
 *  plain text   - compared without spaces
 *  "regex:..."  - on the code as written
 *  "tight:..."  - on the code without spaces
 */
export const accepts = (code: string, solution: string | string[]): boolean => {
  const tight = normalizeCode(code), clean = withoutComments(code);
  return [solution].flat().some(s =>
    s.startsWith('regex:') ? new RegExp(s.slice(6)).test(clean)
      : s.startsWith('tight:') ? new RegExp(s.slice(6)).test(tight)
        : tight.includes(normalizeCode(s)));
};
