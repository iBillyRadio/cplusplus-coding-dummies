// The CompTIA section: own lessons and own questions for the topics on CompTIA's public objective lists.
// Never copy a sentence of CompTIA's training, of a book, or a question from a real exam.
export type ExamId = 'core1' | 'core2' | 'net' | 'sec';

/** The first answer is always the right one, the page mixes them. `pre` is shown as a screen: a log, a command, a table. */
export interface Q { q: string; pre?: string; a: [string, string, string, string]; why: string }

export interface Part {
  h: string;                  // short heading
  t?: string;                 // one or two short paragraphs, `code` allowed, \n\n between paragraphs
  rows?: [string, string][];  // what it is called | what it means in plain words
}

export interface CertLesson {
  code: string;               // number of the objective, like '2.1'
  name: string;               // plain name: you see exactly what you are studying
  story: string;              // the idea for an 8-year-old, one picture from daily life
  parts: Part[];              // everything the objective lists, in small pieces
  trick: string;              // how to remember it
  job: string;                // where you meet it at work
  trap: string;               // what the exam likes to mix up
  needs: string[];            // earlier lessons it stands on, like 'core1/2.1'
  qs: Q[];                    // 8 or more
}

export interface Domain { n: number; name: string; weight: number; kid: string; lessons: CertLesson[] }

interface LabBase { id: string; name: string; codes: string[]; task: string; why: string }
export type Lab =
  | LabBase & { kind: 'order'; steps: string[] }                                       // written in the right order, the page mixes them
  | LabBase & { kind: 'match'; choices: string[]; items: [string, string][] }          // [thing, right choice]
  | LabBase & { kind: 'shell'; prompt: string; says: Record<string, string>; ask: Q }; // type commands, read, then decide

export interface ExamContent { domains: Domain[]; labs: Lab[] }
