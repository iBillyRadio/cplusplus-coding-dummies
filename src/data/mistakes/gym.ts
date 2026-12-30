import type { Mistake } from './types';
import { sign } from './signs';

const list: Record<string, Mistake[]> = {};
export const gymMistakes = sign('gym', list);
