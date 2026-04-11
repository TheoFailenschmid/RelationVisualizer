import React from 'react';
import type { LayoutResult, LayoutNode } from '@/layout/types';
import { ArrowMarkers } from '@/render/markers';
import { edgePath, NODE_RADIUS } from '@/render/edge';
import { pairKey } from '@/math/relation';

export type EdgeSpec = {
  from: string;
  to: string;
  tone: 'primary' | 'accent' | 'good';
  dashed?: boolean;
  onClick?: () => void;
  kind?: 'original' | 'derived' | 'answer' | 'missing';
};

export const RelationGraph: React.FC<{
  layout: LayoutResult;
  edges: EdgeSpec[];
  title?: string;
  markerId: string;
  accent: string;
  stroke: string;
  good?: string;
  offsetX?: number;
  offsetY?: number;
}> = ({ layout, edges, title, markerId, accent, stroke, good = '#1f6f1f', offsetX = 0, offsetY = 0 }) => {
  const nodeMap = new Map<string, LayoutNode>();
  layout.nodes.forEach((node) => nodeMap.set(node.id, node));

  const edgeGroups = new Map<string, EdgeSpec[]>();
  edges.forEach((edge) => {
    const key = pairKey(edge.from, edge.to);
    const list = edgeGroups.get(key) ?? [];
    list.push(edge);
    edgeGroups.set(key, list);
  });

  const edgeSet = new Set(edges.map((edge) => pairKey(edge.from, edge.to)));

  const hasOpposite = (from: string, to: string) => edgeSet.has(pairKey(to, from));

  const signFor = (from: string, to: string) => {
    if (!hasOpposite(from, to)) return 0;
    return from < to ? 1 : -1;
  };

  const toneColor = (tone: EdgeSpec['tone']) => {
    if (tone === 'accent') return accent;
    if (tone === 'good') return good;
    return stroke;
  };

  const markerFor = (tone: EdgeSpec['tone']) => {
    if (tone === 'accent') return `${markerId}-arrow-accent`;
    if (tone === 'good') return `${markerId}-arrow-good`;
    return `${markerId}-arrow`;
  };

  return (
    <g transform={`translate(${offsetX}, ${offsetY})`}>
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
      {title && (
        <text x={layout.width / 2} y={18} textAnchor="middle" fontSize={12} fill={stroke}>
          {title}
        </text>
      )}
      {edges.map((edge, idx) => {
        const from = nodeMap.get(edge.from);
        const to = nodeMap.get(edge.to);
        if (!from || !to) return null;

        const groupKey = pairKey(edge.from, edge.to);
        const group = edgeGroups.get(groupKey) ?? [];
        const parallelTotal = group.length;
        const parallelIndex = group.indexOf(edge);
        const parallelOffset = parallelTotal > 1 ? (parallelIndex - (parallelTotal - 1) / 2) * 0.18 : 0;

        const derivedOffset = edge.kind === 'derived' || edge.kind === 'missing' ? 0.12 : 0;
        const extraOffset = (parallelOffset + derivedOffset) * (signFor(edge.from, edge.to) || 1);

        const path = edgePath(
          from,
          to,
          hasOpposite(edge.from, edge.to),
          signFor(edge.from, edge.to),
          undefined,
          extraOffset
        );
        const tone = toneColor(edge.tone);
        const marker = markerFor(edge.tone);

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
              stroke={tone}
              strokeWidth={1.2}
              strokeDasharray={edge.dashed ? '4 3' : undefined}
              markerEnd={`url(#${marker})`}
              style={edge.onClick ? { cursor: 'pointer' } : undefined}
            />
          </g>
        );
      })}
      {layout.nodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r={NODE_RADIUS} fill="#fff" stroke={stroke} strokeWidth={1.2} />
          <text
            x={node.x}
            y={node.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={12}
            fill={stroke}
          >
            {node.label}
          </text>
        </g>
      ))}
    </g>
  );
};
