import type { Relation } from './types';
import { makeRelation } from './relation';

export const transposeRelation = (relation: Relation): Relation => {
  const pairs = relation.pairs.map(([a, b]) => [b, a] as [string, string]);
  return makeRelation(pairs);
};
