import type { Mistake } from './types';
import { lessonsA } from './lessonsA';
import { lessonsB } from './lessonsB';
import { sign } from './signs';

const list: Record<string, Mistake[]> = { ...lessonsA, ...lessonsB };
export const lessonMistakes = sign('lessons', list);
