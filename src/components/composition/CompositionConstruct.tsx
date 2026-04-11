import React, { useEffect, useId, useMemo, useState } from 'react';
import type { NormalizedCompositionConstructInput, StudyMode } from '@/parser/types';
import type { LayoutNode } from '@/layout/types';
import type { NodeLabel } from '@/math/types';
import { composeRelations } from '@/math/composition';
import { pairKey, parsePairKey } from '@/math/relation';
import { sortPairs } from '@/math/normalize';
import { ArrowMarkers } from '@/render/markers';
import { NODE_RADIUS } from '@/render/edge';
import { mappingPanelSize } from '@/layout/scale';

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const BASE_PANEL_WIDTH = 360;
const BASE_PANEL_HEIGHT = 280;
const GAP = 36;

const topMargin = 36;
const bottomMargin = 24;

type StyledEdge = {
  from: string;
  to: string;
  tone: 'primary' | 'accent' | 'good';
  dashed?: boolean;
  onClick?: () => void;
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
  const padding = 20;
  const ovalHeight = Math.max(maxY - minY + padding * 2, 80);
  return { cx, cy: (minY + maxY) / 2, rx: width / 2, ry: ovalHeight / 2 };
};

const toneColor = (tone: StyledEdge['tone']) => {
  if (tone === 'accent') return accent;
  if (tone === 'good') return good;
  return stroke;
};

const toneMarker = (idPrefix: string, tone: StyledEdge['tone']) => {
  if (tone === 'good') return `${idPrefix}-arrow-good`;
  if (tone === 'accent') return `${idPrefix}-arrow-accent`;
  return `${idPrefix}-arrow`;
};

const renderEdges = (
  edges: StyledEdge[],
  nodeMap: Map<string, LayoutNode>,
  markerId: string
) => {
  return edges.map((edge, idx) => {
    const source = nodeMap.get(edge.from);
    const target = nodeMap.get(edge.to);
    if (!source || !target) return null;
    const path = straightEdgePath(source, target);
    const color = toneColor(edge.tone);
    const marker = toneMarker(markerId, edge.tone);
    return (
      <g key={`${edge.from}-${edge.to}-${idx}`}>
        {edge.onClick && (
          <path
            d={path}
            fill="none"
            stroke="transparent"
            strokeWidth={8}
            onClick={edge.onClick}
            style={{ cursor: 'pointer' }}
          />
        )}
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={1.1}
          strokeDasharray={edge.dashed ? '4 3' : undefined}
          markerEnd={`url(#${marker})`}
          style={edge.onClick ? { cursor: 'pointer' } : undefined}
        />
      </g>
    );
  });
};

const renderNodes = (
  nodes: LayoutNode[],
  highlight: Set<string>,
  selected: string | null,
  onClick?: (id: string) => void
) => (
  <>
    {nodes.map((node) => {
      const isSelected = selected === node.id;
      const isHighlight = highlight.has(node.id);
      const strokeColor = isSelected || isHighlight ? accent : stroke;
      const strokeWidth = isSelected ? 2 : 1.2;
      return (
        <g key={node.id} onClick={onClick ? () => onClick(node.id) : undefined}>
          <circle
            cx={node.x}
            cy={node.y}
            r={NODE_RADIUS}
            fill="#fff"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            style={onClick ? { cursor: 'pointer' } : undefined}
          />
          <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="middle" fontSize={12}>
            {node.label}
          </text>
        </g>
      );
    })}
  </>
);

export const CompositionConstruct: React.FC<{
  data: NormalizedCompositionConstructInput;
  svgRef: React.RefObject<SVGSVGElement>;
  studyMode: StudyMode;
}> = ({ data, svgRef, studyMode }) => {
  const markerId = useId();
  const [answerEdges, setAnswerEdges] = useState<Set<string>>(new Set());
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [checkMode, setCheckMode] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [traceMode, setTraceMode] = useState(false);
  const [traceX, setTraceX] = useState<string | null>(null);

  useEffect(() => {
    setAnswerEdges(new Set());
    setSelectedLeft(null);
    setCheckMode(false);
    setShowSolution(false);
    setTraceMode(false);
    setTraceX(null);
  }, [data, studyMode]);

  const composition = useMemo(() => composeRelations(data.R, data.S), [data.R, data.S]);

  const orderX = useMemo(() => new Map(data.X.map((n, i) => [n.id, i])), [data.X]);
  const orderZ = useMemo(() => new Map(data.Z.map((n, i) => [n.id, i])), [data.Z]);

  const answerPairs = useMemo(() => {
    const pairs = Array.from(answerEdges).map(parsePairKey);
    return sortPairs(pairs, orderX, orderZ);
  }, [answerEdges, orderX, orderZ]);

  const compPairs = useMemo(() => sortPairs([...composition.pairs], orderX, orderZ), [composition, orderX, orderZ]);

  const toggleAnswerEdge = (from: string, to: string) => {
    const key = pairKey(from, to);
    setAnswerEdges((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleRightClick = (id: string) => {
    if (!selectedLeft) return;
    toggleAnswerEdge(selectedLeft, id);
    setSelectedLeft(null);
  };

  const handleLeftClick = (id: string) => {
    setSelectedLeft((prev) => (prev === id ? null : id));
  };

  const compSet = composition.pairSet;
  const correctEdges = sortPairs(
    Array.from(answerEdges).filter((key) => compSet.has(key)).map(parsePairKey),
    orderX,
    orderZ
  );
  const extraEdges = sortPairs(
    Array.from(answerEdges).filter((key) => !compSet.has(key)).map(parsePairKey),
    orderX,
    orderZ
  );
  const missingEdges = sortPairs(
    Array.from(compSet).filter((key) => !answerEdges.has(key)).map(parsePairKey),
    orderX,
    orderZ
  );

  const traceY = new Set<string>();
  const traceZ = new Set<string>();
  const traceEdgesR: Array<[string, string]> = [];
  const traceEdgesS: Array<[string, string]> = [];

  if (traceMode && traceX) {
    for (const [x, y] of data.R.pairs) {
      if (x === traceX) {
        traceY.add(y);
        traceEdgesR.push([x, y]);
      }
    }
    for (const [y, z] of data.S.pairs) {
      if (traceY.has(y)) {
        traceZ.add(z);
        traceEdgesS.push([y, z]);
      }
    }
  }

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

  const width = panelWidth * 2 + GAP;
  const height = panelHeight * 2 + GAP;

  const panelLeftX = 0;
  const panelRightX = panelWidth + GAP;
  const panelTopY = 0;
  const panelBottomY = panelHeight + GAP;

  const renderPanel = (params: {
    title: string;
    left: NodeLabel[];
    right: NodeLabel[];
    edges: StyledEdge[];
    offsetX: number;
    offsetY: number;
    leftTitle?: string;
    rightTitle?: string;
    highlightLeft?: Set<string>;
    highlightRight?: Set<string>;
    selectedLeftId?: string | null;
    onLeftClick?: (id: string) => void;
    onRightClick?: (id: string) => void;
  }) => {
    const {
      title,
      left,
      right,
      edges,
      offsetX,
      offsetY,
      leftTitle,
      rightTitle,
      highlightLeft = new Set<string>(),
      highlightRight = new Set<string>(),
      selectedLeftId = null,
      onLeftClick,
      onRightClick
    } = params;

    const usableHeight = panelHeight - topMargin - bottomMargin;
    const leftX = offsetX + panelWidth * 0.25;
    const rightX = offsetX + panelWidth * 0.75;
    const yTop = offsetY + topMargin;

    const leftNodes = computeColumnLayout(left, leftX, yTop, usableHeight);
    const rightNodes = computeColumnLayout(right, rightX, yTop, usableHeight);

    const leftOval = buildColumnOval(leftNodes, leftX, 90, yTop, usableHeight);
    const rightOval = buildColumnOval(rightNodes, rightX, 90, yTop, usableHeight);

    const nodeMap = new Map<string, LayoutNode>();
    leftNodes.forEach((n) => nodeMap.set(n.id, n));
    rightNodes.forEach((n) => nodeMap.set(n.id, n));

    return (
      <g>
        <text x={offsetX + panelWidth / 2} y={offsetY + 18} textAnchor="middle" fontSize={12}>
          {title}
        </text>
        {leftTitle && (
          <text x={leftX} y={offsetY + 34} textAnchor="middle" fontSize={11}>
            {leftTitle}
          </text>
        )}
        {rightTitle && (
          <text x={rightX} y={offsetY + 34} textAnchor="middle" fontSize={11}>
            {rightTitle}
          </text>
        )}
        <ellipse
          cx={leftOval.cx}
          cy={leftOval.cy}
          rx={leftOval.rx}
          ry={leftOval.ry}
          fill="none"
          stroke={stroke}
        />
        <ellipse
          cx={rightOval.cx}
          cy={rightOval.cy}
          rx={rightOval.rx}
          ry={rightOval.ry}
          fill="none"
          stroke={stroke}
        />
        {renderEdges(edges, nodeMap, markerId)}
        {renderNodes(leftNodes, highlightLeft, selectedLeftId, onLeftClick)}
        {renderNodes(rightNodes, highlightRight, null, onRightClick)}
      </g>
    );
  };

  const baseREdges: StyledEdge[] = data.R.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }));
  const baseSEdges: StyledEdge[] = data.S.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }));

  const traceREdges: StyledEdge[] = traceEdgesR.map(([from, to]) => ({ from, to, tone: 'accent' }));
  const traceSEdges: StyledEdge[] = traceEdgesS.map(([from, to]) => ({ from, to, tone: 'accent' }));

  const answerEdgeStyles: StyledEdge[] = checkMode
    ? [
        ...correctEdges.map(([from, to]) => ({ from, to, tone: 'good' as const })),
        ...extraEdges.map(([from, to]) => ({ from, to, tone: 'accent' as const })),
        ...missingEdges.map(([from, to]) => ({ from, to, tone: 'accent' as const, dashed: true }))
      ]
    : answerPairs.map(([from, to]) => ({ from, to, tone: 'primary' as const }));

  const answerEdgeClickable = answerEdgeStyles.map((edge) => ({
    ...edge,
    onClick: edge.tone === 'accent' && edge.dashed ? undefined : () => toggleAnswerEdge(edge.from, edge.to)
  }));

  const solutionEdges: StyledEdge[] = compPairs.map(([from, to]) => ({
    from,
    to,
    tone: 'primary'
  }));

  const traceHighlightLeft = traceMode && traceX ? new Set([traceX]) : new Set<string>();

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar composition-toolbar">
        <div className="toolbar-buttons">
          <button
            type="button"
            className={traceMode ? 'active' : ''}
            onClick={() => {
              if (!data.allowTraceAssist) return;
              setTraceMode((prev) => !prev);
              setTraceX(null);
            }}
            disabled={!data.allowTraceAssist}
          >
            Trace mode
          </button>
          <button
            type="button"
            className={showSolution ? 'active' : ''}
            onClick={() => setShowSolution((prev) => !prev)}
          >
            {showSolution ? 'Hide composition' : 'Reveal composition'}
          </button>
          <button type="button" onClick={() => setCheckMode((prev) => !prev)}>
            {checkMode ? 'Hide check' : 'Check answer'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswerEdges(new Set());
              setSelectedLeft(null);
              setCheckMode(false);
            }}
          >
            Reset answer
          </button>
        </div>
        <div className="small-note">
          Click a node in X, then a node in Z to add an arrow. Click an arrow to remove it.
        </div>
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

        {renderPanel({
          title: 'Relation R (X → Y)',
          left: data.X,
          right: data.Y,
          edges: [...baseREdges, ...traceREdges],
          offsetX: panelLeftX,
          offsetY: panelTopY,
          leftTitle: 'Set X',
          rightTitle: 'Set Y',
          highlightLeft: traceHighlightLeft,
          highlightRight: traceY,
          selectedLeftId: traceMode ? traceX : null,
          onLeftClick: traceMode
            ? (id) => setTraceX((prev) => (prev === id ? null : id))
            : undefined
        })}

        {renderPanel({
          title: 'Relation S (Y → Z)',
          left: data.Y,
          right: data.Z,
          edges: [...baseSEdges, ...traceSEdges],
          offsetX: panelRightX,
          offsetY: panelTopY,
          leftTitle: 'Set Y',
          rightTitle: 'Set Z',
          highlightLeft: traceY,
          highlightRight: traceZ
        })}

        {renderPanel({
          title: 'Your answer: S ∘ R',
          left: data.X,
          right: data.Z,
          edges: answerEdgeClickable,
          offsetX: panelLeftX,
          offsetY: panelBottomY,
          leftTitle: 'Set X',
          rightTitle: 'Set Z',
          selectedLeftId: selectedLeft,
          onLeftClick: handleLeftClick,
          onRightClick: handleRightClick
        })}

        {showSolution &&
          renderPanel({
            title: 'Solution: S ∘ R',
            left: data.X,
            right: data.Z,
            edges: solutionEdges,
            offsetX: panelRightX,
            offsetY: panelBottomY,
            leftTitle: 'Set X',
            rightTitle: 'Set Z'
          })}
      </svg>

      {checkMode && (
        <div className="legend">
          <span className="legend-item">
            <span className="legend-swatch good" /> Correct
          </span>
          <span className="legend-item">
            <span className="legend-swatch accent" /> Extra
          </span>
          <span className="legend-item">
            <span className="legend-swatch accent dashed" /> Missing
          </span>
        </div>
      )}
    </div>
  );
};
