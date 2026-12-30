import type { Mistake } from './types';
import { gymA } from './gymA';
import { gymB } from './gymB';
import { gymC } from './gymC';
import { gymNew } from './gymNew';
import { sign } from './signs';

const list: Record<string, Mistake[]> = { ...gymA, ...gymB, ...gymC, ...gymNew };
export const gymMistakes = sign('gym', list);
