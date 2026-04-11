import type { Relation, RelationProperties } from './types';
import { pairKey } from './relation';

export const relationProperties = (setIds: string[], relation: Relation): RelationProperties => {
  const pairSet = relation.pairSet;
  const reflexive = setIds.every((id) => pairSet.has(pairKey(id, id)));
  const irreflexive = setIds.every((id) => !pairSet.has(pairKey(id, id)));

  let symmetric = true;
  let antisymmetric = true;
  for (const [a, b] of relation.pairs) {
    if (!pairSet.has(pairKey(b, a))) {
      symmetric = false;
    }
    if (a !== b && pairSet.has(pairKey(b, a))) {
      antisymmetric = false;
    }
  }

  let transitive = true;
  const adjacency = new Map<string, Set<string>>();
  for (const [a, b] of relation.pairs) {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    adjacency.get(a)!.add(b);
  }

  for (const [a, bs] of adjacency.entries()) {
    for (const b of bs) {
      const cs = adjacency.get(b);
      if (!cs) continue;
      for (const c of cs) {
        if (!pairSet.has(pairKey(a, c))) {
          transitive = false;
          break;
        }
      }
      if (!transitive) break;
    }
    if (!transitive) break;
  }

  return { reflexive, irreflexive, symmetric, antisymmetric, transitive };
};
