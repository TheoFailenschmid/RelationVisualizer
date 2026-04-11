import type { Relation } from './types';
import { makeRelation, pairKey, relationToPairs } from './relation';

export const reflexiveClosure = (setIds: string[], relation: Relation): Relation => {
  const pairSet = new Set(relation.pairSet);
  for (const id of setIds) {
    pairSet.add(pairKey(id, id));
  }
  return makeRelation(relationToPairs(pairSet));
};

export const symmetricClosure = (relation: Relation): Relation => {
  const pairSet = new Set(relation.pairSet);
  for (const [a, b] of relation.pairs) {
    pairSet.add(pairKey(b, a));
  }
  return makeRelation(relationToPairs(pairSet));
};

export const transitiveClosure = (setIds: string[], relation: Relation): Relation => {
  const size = setIds.length;
  const index = new Map<string, number>();
  setIds.forEach((id, i) => index.set(id, i));

  const reach: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  for (const [a, b] of relation.pairs) {
    const i = index.get(a);
    const j = index.get(b);
    if (i !== undefined && j !== undefined) {
      const row = reach[i];
      if (row) row[j] = true;
    }
  }

  for (let k = 0; k < size; k += 1) {
    const rowK = reach[k];
    if (!rowK) continue;
    for (let i = 0; i < size; i += 1) {
      const rowI = reach[i];
      if (!rowI || !rowI[k]) continue;
      for (let j = 0; j < size; j += 1) {
        if (rowK[j]) rowI[j] = true;
      }
    }
  }

  const pairs: Array<[string, string]> = [];
  for (let i = 0; i < size; i += 1) {
    const row = reach[i];
    const from = setIds[i];
    if (!row || from === undefined) continue;
    for (let j = 0; j < size; j += 1) {
      if (!row[j]) continue;
      const to = setIds[j];
      if (to !== undefined) pairs.push([from, to]);
    }
  }

  return makeRelation(pairs);
};
