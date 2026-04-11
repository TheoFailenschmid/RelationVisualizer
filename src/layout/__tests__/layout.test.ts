import { describe, expect, it } from 'vitest';
import { layoutPreset } from '@/layout/presets';

const nodes = [
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' }
];

describe('layout presets', () => {
  it('is deterministic for the same seed', () => {
    const first = layoutPreset('irregular-exam', nodes, 300, 200, 5);
    const second = layoutPreset('irregular-exam', nodes, 300, 200, 5);
    expect(second).toEqual(first);
  });

  it('centers labels by default', () => {
    const layout = layoutPreset('compact-exam', nodes, 300, 200, 1);
    for (const node of layout.nodes) {
      expect(node.labelDx).toBe(0);
      expect(node.labelDy).toBe(0);
    }
  });
});
