import { describe, expect, it } from 'vitest';
import { makeRelation } from '@/math/relation';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from '@/math/closures';

const relation = makeRelation([
  ['1', '2'],
  ['2', '3']
]);

describe('closures', () => {
  it('computes reflexive closure', () => {
    const closure = reflexiveClosure(['1', '2', '3'], relation);
    expect(closure.pairSet.has('1\u00011')).toBe(true);
    expect(closure.pairSet.has('2\u00012')).toBe(true);
    expect(closure.pairSet.has('3\u00013')).toBe(true);
  });

  it('computes symmetric closure', () => {
    const closure = symmetricClosure(relation);
    expect(closure.pairSet.has('2\u00011')).toBe(true);
    expect(closure.pairSet.has('3\u00012')).toBe(true);
  });

  it('computes transitive closure', () => {
    const closure = transitiveClosure(['1', '2', '3'], relation);
    expect(closure.pairSet.has('1\u00013')).toBe(true);
  });
});
