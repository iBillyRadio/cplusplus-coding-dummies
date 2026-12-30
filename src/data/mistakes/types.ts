// Typical wrong ways. npm run test:coach really runs them and writes down what they answer (sign).
// Does a learner's code answer exactly the same? Then we know which mistake it is.
export interface Mistake {
  name: string;                    // short: 'You stop one step too early'
  code: string;                    // gym: the whole wrong solution. lesson: what stands at "your code here"
  sees: string;                    // what happens and why, in small words, with the picture from the lesson
  ask: { q: string; a: [right: string, string, string]; why: string };   // a question that lets the learner find the repair alone
  lesson: string;                  // where this piece is explained
  also?: string;                   // regex on the code without spaces, if two mistakes give the same answers
  lucky?: boolean;                 // may say the right thing by luck (bad memory): then "also" alone decides
  sign?: string;                   // written by the tool, never by hand
}
