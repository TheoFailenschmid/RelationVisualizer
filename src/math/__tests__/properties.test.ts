import { describe, expect, it } from 'vitest';
import { makeRelation } from '@/math/relation';
import { relationProperties } from '@/math/properties';

describe('relation properties', () => {
  it('detects reflexive and symmetric', () => {
    const relation = makeRelation([
      ['1', '1'],
      ['2', '2'],
      ['1', '2'],
      ['2', '1']
    ]);
    const props = relationProperties(['1', '2'], relation);
    expect(props.reflexive).toBe(true);
    expect(props.symmetric).toBe(true);
    expect(props.antisymmetric).toBe(false);
  });

  it('detects transitive', () => {
    const relation = makeRelation([
      ['a', 'b'],
      ['b', 'c'],
      ['a', 'c']
    ]);
    const props = relationProperties(['a', 'b', 'c'], relation);
    expect(props.transitive).toBe(true);
  });
});
