import type { Domain } from '../types';
import { lessons as a } from './d1a';
import { lessons as b } from './d1b';

export const d1: Domain = {
  n: 1, name: 'Operating systems', weight: 28, kid: 'Windows, Mac and Linux: how to install them, where the switches are and which words they understand.',
  lessons: [...a, ...b],
};
