import type { Relation, RelationPair } from './types';

const SEP = '\u0001';

export const pairKey = (a: string, b: string) => `${a}${SEP}${b}`;

export const parsePairKey = (key: string): RelationPair => {
  const idx = key.indexOf(SEP);
  return [key.slice(0, idx), key.slice(idx + 1)];
};

export const makeRelation = (pairs: RelationPair[]): Relation => {
  const pairSet = new Set<string>();
  const unique: RelationPair[] = [];
  for (const [a, b] of pairs) {
    const key = pairKey(a, b);
    if (!pairSet.has(key)) {
      pairSet.add(key);
      unique.push([a, b]);
    }
  }
  return { pairs: unique, pairSet };
};

export const relationToPairs = (pairSet: Set<string>): RelationPair[] => {
  const pairs: RelationPair[] = [];
  for (const key of pairSet) {
    pairs.push(parsePairKey(key));
  }
  return pairs;
};
