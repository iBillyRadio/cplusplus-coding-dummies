import type { Mistake } from './types';
import signs from './signs.json';

const all = signs as Record<string, string>;
export const sign = (kind: string, list: Record<string, Mistake[]>): Record<string, Mistake[]> =>
  Object.fromEntries(Object.entries(list).map(([id, ms]) => [id, ms.map((m, i) => ({ ...m, sign: all[`${kind}/${id}/${i}`] }))]));
