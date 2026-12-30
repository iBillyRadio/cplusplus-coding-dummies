import type { ExamContent, ExamId } from './types';

// Facts from comptia.org and the objective lists there. Look again when you change something, and change CHECKED.
export const CHECKED = '2026-12-30';

export interface ExamFacts {
  id: ExamId; name: string; code: string; list: string; launched: string;
  ends: string; endsText: string;      // ends: from when on the page warns
  pass: number; topics: number; kid: string; site: string; note?: string;
  load: () => Promise<{ default: ExamContent }>;
}

export const exams: ExamFacts[] = [
  { id: 'core1', name: 'A+ Core 1', code: '220-1201', list: 'V15, document 4.0', launched: 'March 25, 2025', ends: '2028-03-01', endsText: 'about 2028 (estimate by CompTIA)', pass: 675, topics: 27,
    kid: 'The things you can touch: laptops, cables, printers, Wi-Fi boxes. And what to do when they break.', site: 'https://www.comptia.org/en-us/certifications/a/',
    note: 'You need Core 1 and Core 2 for the A+ certificate, both from the same version.', load: () => import('./core1') },
  { id: 'core2', name: 'A+ Core 2', code: '220-1202', list: 'V15, document 4.0', launched: 'March 25, 2025', ends: '2028-03-01', endsText: 'about 2028 (estimate by CompTIA)', pass: 700, topics: 36,
    kid: 'The things inside the screen: Windows, Mac, Linux, bad programs, and how to be nice to the person who needs help.', site: 'https://www.comptia.org/en-us/certifications/a/',
    note: 'You need Core 1 and Core 2 for the A+ certificate, both from the same version.', load: () => import('./core2') },
  { id: 'net', name: 'Network+', code: 'N10-009', list: 'V9, document 6.0', launched: 'June 20, 2024', ends: '2027-06-01', endsText: 'about 2027 (estimate by CompTIA)', pass: 720, topics: 25,
    kid: 'How computers send letters to each other, and how to find the place where a letter gets lost.', site: 'https://www.comptia.org/en-us/certifications/network/', load: () => import('./net') },
  { id: 'sec', name: 'Security+', code: 'SY0-801', list: 'V8, document 2.0', launched: 'November 17, 2026', ends: '2029-11-01', endsText: 'about 2029 (estimate by CompTIA)', pass: 750, topics: 27,
    kid: 'How to keep the bad guys out, notice them when they get in, and clean up afterwards.', site: 'https://www.comptia.org/en-us/certifications/security/',
    note: 'This is the new Security+. The old one, SY0-701, ends on June 11, 2027 in English. Many books and videos still teach the old one.', load: () => import('./sec') },
];
