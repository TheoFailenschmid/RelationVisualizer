import { describe, expect, it } from 'vitest';
import { parseInput } from '@/parser';

const payload = {
  family: 'closures',
  submode: 'multiple-choice',
  task: 'transitive',
  set: ['1', '2', '3'],
  relation: [
    ['1', '2'],
    ['2', '3']
  ],
  correctOptionId: 'A',
  options: [
    { id: 'A', relation: [['1', '2'], ['2', '3']] },
    { id: 'B', relation: [['1', '2'], ['2', '3'], ['1', '3']] }
  ]
};

describe('parser validation warnings', () => {
  it('warns when marked correct option is wrong', () => {
    const result = parseInput(JSON.stringify(payload));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.warnings.length).toBeGreaterThan(0);
    }
  });
});
