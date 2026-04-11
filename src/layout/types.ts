import type { NodeLabel } from '@/math/types';

export type LayoutNode = NodeLabel & {
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
};

export type LayoutResult = {
  nodes: LayoutNode[];
  width: number;
  height: number;
  centerX: number;
  centerY: number;
};

export type LayoutInput = {
  nodes: NodeLabel[];
  width: number;
  height: number;
  preset: string;
  seed: number;
};
