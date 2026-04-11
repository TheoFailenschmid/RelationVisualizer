import { describe, expect, it } from 'vitest';
import { makeRelation } from '@/math/relation';
import { composeRelations } from '@/math/composition';

describe('relation composition', () => {
  it('composes relations R and S', () => {
    const R = makeRelation([
      ['a', '1'],
      ['b', '2']
    ]);
    const S = makeRelation([
      ['1', 'x'],
      ['2', 'y']
    ]);

    const composed = composeRelations(R, S);
    expect(composed.pairSet.has('a\u0001x')).toBe(true);
    expect(composed.pairSet.has('b\u0001y')).toBe(true);
  });
});
