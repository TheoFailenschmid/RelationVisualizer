import type { LabelValue, NodeLabel, RelationPair } from './types';
import { makeRelation, pairKey } from './relation';
import type { Relation } from './types';

export type NormalizedSet = {
  nodes: NodeLabel[];
  idSet: Set<string>;
  order: Map<string, number>;
  errors: string[];
};

export const labelToId = (label: LabelValue): string => {
  if (typeof label === 'number') {
    return Number.isFinite(label) ? String(label) : 'NaN';
  }
  return String(label);
};

export const normalizeSet = (values: LabelValue[], labelName = 'set'): NormalizedSet => {
  const errors: string[] = [];
  const idSet = new Set<string>();
  const order = new Map<string, number>();
  const nodes: NodeLabel[] = [];

  values.forEach((value, idx) => {
    const id = labelToId(value);
    if (idSet.has(id)) {
      errors.push(`Duplicate element in ${labelName} after normalization: "${id}".`);
      return;
    }
    idSet.add(id);
    order.set(id, idx);
    nodes.push({ id, label: String(value) });
  });

  return { nodes, idSet, order, errors };
};

export const normalizePairs = (
  pairs: Array<[LabelValue, LabelValue]>,
  left: NormalizedSet,
  right: NormalizedSet,
  relationName = 'relation'
): { relation: Relation; errors: string[] } => {
  const errors: string[] = [];
  const normalized: RelationPair[] = [];

  pairs.forEach((pair, idx) => {
    if (!Array.isArray(pair) || pair.length !== 2) {
      errors.push(`Pair ${idx + 1} in ${relationName} must be a 2-element array.`);
      return;
    }
    const [rawLeft, rawRight] = pair;
    const leftId = labelToId(rawLeft);
    const rightId = labelToId(rawRight);
    if (!left.idSet.has(leftId)) {
      errors.push(`Left element "${leftId}" in ${relationName} is not in its set.`);
    }
    if (!right.idSet.has(rightId)) {
      errors.push(`Right element "${rightId}" in ${relationName} is not in its set.`);
    }
    normalized.push([leftId, rightId]);
  });

  const relation = makeRelation(sortPairs(normalized, left.order, right.order));
  return { relation, errors };
};

export const sortPairs = (
  pairs: RelationPair[],
  leftOrder: Map<string, number>,
  rightOrder: Map<string, number>
): RelationPair[] => {
  return [...pairs].sort((a, b) => {
    const leftA = leftOrder.get(a[0]) ?? 0;
    const leftB = leftOrder.get(b[0]) ?? 0;
    if (leftA !== leftB) return leftA - leftB;
    const rightA = rightOrder.get(a[1]) ?? 0;
    const rightB = rightOrder.get(b[1]) ?? 0;
    if (rightA !== rightB) return rightA - rightB;
    return pairKey(a[0], a[1]).localeCompare(pairKey(b[0], b[1]));
  });
};
