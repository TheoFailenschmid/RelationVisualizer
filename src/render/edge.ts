import type { LayoutNode } from '@/layout/types';

export const NODE_RADIUS = 12;

export type EdgePathOptions = {
  curvature: number;
  loopSize: number;
};

export const defaultEdgeOptions: EdgePathOptions = {
  curvature: 0.25,
  loopSize: 22
};

const shrinkPoint = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  shrink: number
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  return { x: x1 + ux * shrink, y: y1 + uy * shrink };
};

export const edgePath = (
  from: LayoutNode,
  to: LayoutNode,
  hasOpposite: boolean,
  sign: number,
  options: EdgePathOptions = defaultEdgeOptions,
  extraOffset = 0
): string => {
  if (from.id === to.id) {
    const loop = options.loopSize;
    const x = from.x;
    const y = from.y;
    const startX = x + NODE_RADIUS * 0.7;
    const startY = y - NODE_RADIUS * 0.7;
    const endX = x + NODE_RADIUS * 0.7;
    const endY = y + NODE_RADIUS * 0.7;
    const c1x = x + loop;
    const c1y = y - loop;
    const c2x = x + loop;
    const c2y = y + loop;
    return `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`;
  }

  const start = shrinkPoint(from.x, from.y, to.x, to.y, NODE_RADIUS + 2);
  const end = shrinkPoint(to.x, to.y, from.x, from.y, NODE_RADIUS + 6);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;
  const curveStrength = hasOpposite ? options.curvature * 2.4 : options.curvature;
  const offset = curveStrength * dist * sign + extraOffset * dist;
  const cx = (start.x + end.x) / 2 + nx * offset;
  const cy = (start.y + end.y) / 2 + ny * offset;

  return `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`;
};
