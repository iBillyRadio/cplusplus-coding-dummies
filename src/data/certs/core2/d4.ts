import type { Domain } from '../types';
import { lessons as a } from './d4a';
import { lessons as b } from './d4b';

export const d4: Domain = {
  n: 4, name: 'Operational procedures', weight: 21, kid: 'How good helpers work: write things down, make backups, stay safe, be kind and keep the rules.',
  lessons: [...a, ...b],
};
