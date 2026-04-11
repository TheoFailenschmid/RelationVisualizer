import type { Relation, ClosureTask } from './types';
import { pairKey } from './relation';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from './closures';
import { composeRelations } from './composition';

export type EdgeCheckResult = {
  correct: Set<string>;
  extra: Set<string>;
  missing: Set<string>;
};

export const compareEdgeSets = (answer: Set<string>, correct: Set<string>): EdgeCheckResult => {
  const correctSet = new Set<string>();
  const extra = new Set<string>();
  const missing = new Set<string>();

  for (const key of answer) {
    if (correct.has(key)) correctSet.add(key);
    else extra.add(key);
  }

  for (const key of correct) {
    if (!answer.has(key)) missing.add(key);
  }

  return { correct: correctSet, extra, missing };
};

export const requiredClosureEdges = (task: ClosureTask, setIds: string[], relation: Relation): Set<string> => {
  const closure =
    task === 'reflexive'
      ? reflexiveClosure(setIds, relation)
      : task === 'symmetric'
      ? symmetricClosure(relation)
      : transitiveClosure(setIds, relation);

  const needed = new Set<string>();
  for (const [a, b] of closure.pairs) {
    const key = pairKey(a, b);
    if (!relation.pairSet.has(key)) needed.add(key);
  }
  return needed;
};

export const checkClosureAnswer = (
  task: ClosureTask,
  setIds: string[],
  relation: Relation,
  answer: Set<string>
): EdgeCheckResult => {
  const needed = requiredClosureEdges(task, setIds, relation);
  return compareEdgeSets(answer, needed);
};

export const checkCompositionAnswer = (
  R: Relation,
  S: Relation,
  answer: Set<string>
): EdgeCheckResult => {
  const composition = composeRelations(R, S);
  return compareEdgeSets(answer, composition.pairSet);
};
