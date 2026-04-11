import React, { useId } from 'react';
import type { NormalizedCompositionReviewInput } from '@/parser/types';
import type { LayoutNode } from '@/layout/types';
import type { NodeLabel } from '@/math/types';
import { composeRelations } from '@/math/composition';
import { ArrowMarkers } from '@/render/markers';
import { NODE_RADIUS } from '@/render/edge';
import { mappingPanelSize } from '@/layout/scale';

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const BASE_PANEL_WIDTH = 300;
const BASE_PANEL_HEIGHT = 240;
const GAP = 30;

const topMargin = 32;
const bottomMargin = 24;

type Edge = [string, string];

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

const straightEdgePath = (from: LayoutNode, to: LayoutNode) => {
  const start = shrinkPoint(from.x, from.y, to.x, to.y, NODE_RADIUS + 2);
  const end = shrinkPoint(to.x, to.y, from.x, from.y, NODE_RADIUS + 6);
  return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
};

const computeColumnLayout = (
  labels: NodeLabel[],
  x: number,
  yTop: number,
  height: number
): LayoutNode[] => {
  if (labels.length === 0) return [];
  const gap = height / (labels.length + 1);
  return labels.map((node, idx) => ({
    ...node,
    x,
    y: yTop + gap * (idx + 1),
    labelDx: 0,
    labelDy: 0
  }));
};

const buildColumnOval = (
  nodes: LayoutNode[],
  cx: number,
  width: number,
  yTop: number,
  height: number
) => {
  const ys = nodes.map((n) => n.y);
  const minY = ys.length > 0 ? Math.min(...ys) : yTop + height * 0.25;
  const maxY = ys.length > 0 ? Math.max(...ys) : yTop + height * 0.75;
  const padding = 18;
  const ovalHeight = Math.max(maxY - minY + padding * 2, 80);
  return { cx, cy: (minY + maxY) / 2, rx: width / 2, ry: ovalHeight / 2 };
};

const renderPanel = (
  idPrefix: string,
  left: NodeLabel[],
  right: NodeLabel[],
  edges: Edge[],
  width: number,
  height: number,
  title: string
) => {
  const usableHeight = height - topMargin - bottomMargin;
  const leftX = width * 0.25;
  const rightX = width * 0.75;
  const yTop = topMargin;

  const leftNodes = computeColumnLayout(left, leftX, yTop, usableHeight);
  const rightNodes = computeColumnLayout(right, rightX, yTop, usableHeight);

  const leftOval = buildColumnOval(leftNodes, leftX, 84, yTop, usableHeight);
  const rightOval = buildColumnOval(rightNodes, rightX, 84, yTop, usableHeight);

  const nodeMap = new Map<string, LayoutNode>();
  leftNodes.forEach((n) => nodeMap.set(n.id, n));
  rightNodes.forEach((n) => nodeMap.set(n.id, n));

  return (
    <g>
      <text x={width / 2} y={16} textAnchor="middle" fontSize={12}>
        {title}
      </text>
      <ellipse cx={leftOval.cx} cy={leftOval.cy} rx={leftOval.rx} ry={leftOval.ry} fill="none" stroke={stroke} />
      <ellipse cx={rightOval.cx} cy={rightOval.cy} rx={rightOval.rx} ry={rightOval.ry} fill="none" stroke={stroke} />
      {edges.map(([from, to], idx) => {
        const source = nodeMap.get(from);
        const target = nodeMap.get(to);
        if (!source || !target) return null;
        const path = straightEdgePath(source, target);
        return (
          <path
            key={`${from}-${to}-${idx}`}
            d={path}
            fill="none"
            stroke={stroke}
            strokeWidth={1.1}
            markerEnd={`url(#${idPrefix}-arrow)`}
          />
        );
      })}
      {leftNodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={NODE_RADIUS} fill="#fff" stroke={stroke} strokeWidth={1.2} />
          <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="middle" fontSize={12}>
            {node.label}
          </text>
        </g>
      ))}
      {rightNodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={NODE_RADIUS} fill="#fff" stroke={stroke} strokeWidth={1.2} />
          <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="middle" fontSize={12}>
            {node.label}
          </text>
        </g>
      ))}
    </g>
  );
};

export const CompositionReview: React.FC<{
  data: NormalizedCompositionReviewInput;
  svgRef: React.RefObject<SVGSVGElement>;
}> = ({ data, svgRef }) => {
  const markerId = useId();
  const composition = composeRelations(data.R, data.S);
  const maxNodes = Math.max(data.X.length, data.Y.length, data.Z.length);
  const panelSize = mappingPanelSize(
    maxNodes,
    maxNodes,
    BASE_PANEL_WIDTH,
    BASE_PANEL_HEIGHT,
    topMargin,
    bottomMargin
  );
  const panelWidth = panelSize.width;
  const panelHeight = panelSize.height;
  const width = panelWidth * 3 + GAP * 2;
  const height = panelHeight;

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar">
        <span>Review composition</span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      >
        <ArrowMarkers idPrefix={markerId} accent={accent} stroke={stroke} />
        <defs>
          <marker
            id={`${markerId}-arrow-good`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={good} />
          </marker>
        </defs>
        <g transform={`translate(0, 0)`}>
          {renderPanel(markerId, data.X, data.Y, data.R.pairs, panelWidth, panelHeight, 'Relation R')}
        </g>
        <g transform={`translate(${panelWidth + GAP}, 0)`}>
          {renderPanel(
            markerId,
            data.Y,
            data.Z,
            data.S.pairs,
            panelWidth,
            panelHeight,
            'Relation S'
          )}
        </g>
        <g transform={`translate(${(panelWidth + GAP) * 2}, 0)`}>
          {renderPanel(
            markerId,
            data.X,
            data.Z,
            composition.pairs,
            panelWidth,
            panelHeight,
            'S ∘ R'
          )}
        </g>
      </svg>
    </div>
  );
};
