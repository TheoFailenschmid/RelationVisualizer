import { describe, expect, it } from 'vitest';
import { makeRelation, pairKey } from '@/math/relation';
import { checkClosureAnswer, checkCompositionAnswer, requiredClosureEdges } from '@/math/checking';

const setIds = ['1', '2', '3'];
const relation = makeRelation([
  ['1', '2'],
  ['2', '3']
]);

describe('checking utilities', () => {
  it('computes required closure edges', () => {
    const required = requiredClosureEdges('transitive', setIds, relation);
    expect(required.has(pairKey('1', '3'))).toBe(true);
  });

  it('checks closure answers', () => {
    const answer = new Set([pairKey('1', '3')]);
    const result = checkClosureAnswer('transitive', setIds, relation, answer);
    expect(result.correct.size).toBe(1);
    expect(result.missing.size).toBe(0);
    expect(result.extra.size).toBe(0);
  });

  it('checks composition answers', () => {
    const R = makeRelation([
      ['a', '1'],
      ['b', '2']
    ]);
    const S = makeRelation([
      ['1', 'x'],
      ['2', 'y']
    ]);
    const answer = new Set([pairKey('a', 'x')]);
    const result = checkCompositionAnswer(R, S, answer);
    expect(result.correct.has(pairKey('a', 'x'))).toBe(true);
    expect(result.missing.has(pairKey('b', 'y'))).toBe(true);
  });
});
