import type { Relation } from './types';
import { makeRelation, pairKey, parsePairKey } from './relation';

export const composeRelations = (R: Relation, S: Relation): Relation => {
  const leftMap = new Map<string, Set<string>>();
  for (const [a, b] of R.pairs) {
    if (!leftMap.has(a)) leftMap.set(a, new Set());
    leftMap.get(a)!.add(b);
  }

  const rightMap = new Map<string, Set<string>>();
  for (const [b, c] of S.pairs) {
    if (!rightMap.has(b)) rightMap.set(b, new Set());
    rightMap.get(b)!.add(c);
  }

  const pairSet = new Set<string>();
  for (const [a, bs] of leftMap.entries()) {
    for (const b of bs) {
      const cs = rightMap.get(b);
      if (!cs) continue;
      for (const c of cs) {
        pairSet.add(pairKey(a, c));
      }
    }
  }

  const pairs: Array<[string, string]> = [];
  for (const key of pairSet) {
    pairs.push(parsePairKey(key));
  }
  return makeRelation(pairs);
};
