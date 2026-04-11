import type { LayoutNode, LayoutResult } from './types';
import type { NodeLabel } from '@/math/types';
import { seeded } from './rng';

const baseLabelOffset = (x: number, y: number, cx: number, cy: number) => {
  return { labelDx: 0, labelDy: 0 };
};

const layoutCircle = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number,
  jitter = 0.04,
  radiusScale = 0.38
): LayoutResult => {
  const rng = seeded(seed, 'circle');
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * radiusScale;
  const start = rng() * Math.PI * 2;
  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const angle = start + (idx / nodes.length) * Math.PI * 2;
    const jitterR = 1 + (rng() - 0.5) * jitter;
    const x = cx + Math.cos(angle) * radius * jitterR;
    const y = cy + Math.sin(angle) * radius * jitterR;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });
  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutPolygon = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'polygon');
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.4;
  const start = rng() * Math.PI * 2;
  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const angle = start + (idx / nodes.length) * Math.PI * 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });
  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutDistortedCircle = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'distorted');
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.38;
  const start = rng() * Math.PI * 2;
  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const angle = start + (idx / nodes.length) * Math.PI * 2;
    const radial = radius * (0.8 + rng() * 0.45);
    const x = cx + Math.cos(angle + (rng() - 0.5) * 0.25) * radial;
    const y = cy + Math.sin(angle + (rng() - 0.5) * 0.25) * radial;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });
  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutCompactExam = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'compact');
  const cols = Math.ceil(Math.sqrt(nodes.length));
  const rows = Math.ceil(nodes.length / cols);
  const marginX = width * 0.18;
  const marginY = height * 0.18;
  const gridW = width - marginX * 2;
  const gridH = height - marginY * 2;
  const dx = cols > 1 ? gridW / (cols - 1) : 0;
  const dy = rows > 1 ? gridH / (rows - 1) : 0;
  const cx = width / 2;
  const cy = height / 2;

  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const jitterX = (rng() - 0.5) * dx * 0.15;
    const jitterY = (rng() - 0.5) * dy * 0.15;
    const x = marginX + col * dx + jitterX;
    const y = marginY + row * dy + jitterY;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });

  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutIrregularExam = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'irregular');
  const cx = width / 2;
  const cy = height / 2;
  const radiusX = width * 0.38;
  const radiusY = height * 0.3;
  const start = rng() * Math.PI * 2;

  const positions: LayoutNode[] = nodes.map((node, idx) => {
    // Subtle angular and radial jitter keeps the exam-like irregularity without random chaos.
    const baseAngle = start + (idx / nodes.length) * Math.PI * 2;
    const angle = baseAngle + (rng() - 0.5) * 0.4;
    const rX = radiusX * (0.8 + rng() * 0.4);
    const rY = radiusY * (0.7 + rng() * 0.5);
    const x = cx + Math.cos(angle) * rX;
    const y = cy + Math.sin(angle) * rY;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });

  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutAsymmetric = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'asymmetric');
  const cx = width / 2;
  const cy = height / 2;
  const radiusX = width * 0.35;
  const radiusY = height * 0.25;
  const start = rng() * Math.PI * 1.5;

  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const angle = start + (idx / nodes.length) * Math.PI * 1.5;
    const x = cx + Math.cos(angle) * radiusX + width * 0.08;
    const y = cy + Math.sin(angle) * radiusY - height * 0.06;
    const jitterX = (rng() - 0.5) * width * 0.05;
    const jitterY = (rng() - 0.5) * height * 0.05;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x: x + jitterX, y: y + jitterY, labelDx, labelDy };
  });

  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutClustered = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  const rng = seeded(seed, 'clustered');
  const cx = width / 2;
  const cy = height / 2;
  // A small number of cluster centers keeps clusters readable and deterministic.
  const clusters = Math.max(2, Math.min(3, Math.round(nodes.length / 3)));
  const centers = Array.from({ length: clusters }, (_, i) => {
    const angle = (i / clusters) * Math.PI * 2 + rng();
    return {
      x: cx + Math.cos(angle) * width * 0.22,
      y: cy + Math.sin(angle) * height * 0.18
    };
  });

  const positions: LayoutNode[] = nodes.map((node, idx) => {
    const center = centers[idx % centers.length] ?? { x: cx, y: cy };
    const x = center.x + (rng() - 0.5) * width * 0.12;
    const y = center.y + (rng() - 0.5) * height * 0.12;
    const { labelDx, labelDy } = baseLabelOffset(x, y, cx, cy);
    return { ...node, x, y, labelDx, labelDy };
  });

  return { nodes: positions, width, height, centerX: cx, centerY: cy };
};

const layoutQuasiCircular = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => layoutCircle(nodes, width, height, seed, 0.08, 0.37);

const layoutRingWithChords = (
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => layoutCircle(nodes, width, height, seed, 0.02, 0.42);

export const layoutPreset = (
  preset: string,
  nodes: NodeLabel[],
  width: number,
  height: number,
  seed: number
): LayoutResult => {
  if (nodes.length === 0) {
    return { nodes: [], width, height, centerX: width / 2, centerY: height / 2 };
  }
  switch (preset) {
    case 'circle':
      return layoutCircle(nodes, width, height, seed, 0, 0.4);
    case 'polygon':
      return layoutPolygon(nodes, width, height, seed);
    case 'distorted-circle':
      return layoutDistortedCircle(nodes, width, height, seed);
    case 'ring-with-chords':
      return layoutRingWithChords(nodes, width, height, seed);
    case 'compact-exam':
      return layoutCompactExam(nodes, width, height, seed);
    case 'irregular-exam':
      return layoutIrregularExam(nodes, width, height, seed);
    case 'quasi-circular':
      return layoutQuasiCircular(nodes, width, height, seed);
    case 'asymmetric':
      return layoutAsymmetric(nodes, width, height, seed);
    case 'clustered':
      return layoutClustered(nodes, width, height, seed);
    default:
      return layoutIrregularExam(nodes, width, height, seed);
  }
};
