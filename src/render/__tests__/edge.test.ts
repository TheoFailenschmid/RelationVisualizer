import { describe, expect, it } from 'vitest';
import { edgePath } from '@/render/edge';
import type { LayoutNode } from '@/layout/types';

describe('edgePath', () => {
  const a: LayoutNode = { id: 'a', label: 'a', x: 50, y: 50, labelDx: 0, labelDy: 0 };
  const b: LayoutNode = { id: 'b', label: 'b', x: 150, y: 80, labelDx: 0, labelDy: 0 };

  it('separates opposite-direction arrows', () => {
    const pathAB = edgePath(a, b, true, 1);
    const pathBA = edgePath(b, a, true, -1);
    expect(pathAB).not.toEqual(pathBA);
  });

  it('offsets derived edges away from originals', () => {
    const base = edgePath(a, b, false, 0, undefined, 0);
    const derived = edgePath(a, b, false, 0, undefined, 0.2);
    expect(base).not.toEqual(derived);
  });
});
