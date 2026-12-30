import type { Domain } from '../types';
import { lessons as a } from './d2a';
import { lessons as b } from './d2b';

export const d2: Domain = {
  n: 2, name: 'Security', weight: 28, kid: 'Locks, guards and secret languages: how to keep the bad guys out and clean up if one got in.',
  lessons: [...a, ...b],
};
