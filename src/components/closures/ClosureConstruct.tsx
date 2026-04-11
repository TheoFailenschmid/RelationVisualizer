import React, { useEffect, useMemo, useState } from 'react';
import type { NormalizedClosureConstructInput, StudyMode } from '@/parser/types';
import { defaultReveal } from '@/state/studyMode';
import { layoutPreset } from '@/layout/presets';
import { graphPanelSize } from '@/layout/scale';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from '@/math/closures';
import { pairKey, parsePairKey } from '@/math/relation';
import { RelationGraph, type EdgeSpec } from '@/components/RelationGraph';
import { NODE_RADIUS } from '@/render/edge';

const BASE_PANEL_WIDTH = 360;
const BASE_PANEL_HEIGHT = 280;
const GAP = 36;

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const buildEdges = (
  pairs: Array<[string, string]>,
  tone: EdgeSpec['tone'],
  kind?: EdgeSpec['kind']
): EdgeSpec[] => pairs.map(([from, to]) => ({ from, to, tone, kind }));

const computeClosure = (
  task: NormalizedClosureConstructInput['task'],
  setIds: string[],
  relation: { pairs: Array<[string, string]>; pairSet: Set<string> }
) => {
  if (task === 'reflexive') return reflexiveClosure(setIds, relation);
  if (task === 'symmetric') return symmetricClosure(relation);
  return transitiveClosure(setIds, relation);
};

export const ClosureConstruct: React.FC<{
  data: NormalizedClosureConstructInput;
  svgRef: React.RefObject<SVGSVGElement>;
  studyMode: StudyMode;
}> = ({ data, svgRef, studyMode }) => {
  const [answerEdges, setAnswerEdges] = useState<Set<string>>(new Set());
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [checkMode, setCheckMode] = useState(false);
  const [showSolution, setShowSolution] = useState(defaultReveal(studyMode));
  const [showOnlyOriginal, setShowOnlyOriginal] = useState(false);

  useEffect(() => {
    setAnswerEdges(new Set());
    setSelectedNode(null);
    setCheckMode(false);
    setShowSolution(defaultReveal(studyMode));
    setShowOnlyOriginal(false);
  }, [data, studyMode]);

  const setIds = data.nodes.map((n) => n.id);
  const closure = useMemo(() => computeClosure(data.task, setIds, data.relation), [data, setIds]);

  const requiredAdded = useMemo(() => {
    const needed: Array<[string, string]> = [];
    for (const [a, b] of closure.pairs) {
      if (!data.relation.pairSet.has(pairKey(a, b))) {
        needed.push([a, b]);
      }
    }
    return needed;
  }, [closure, data.relation.pairSet]);

  const requiredSet = useMemo(() => new Set(requiredAdded.map(([a, b]) => pairKey(a, b))), [requiredAdded]);

  const handleNodeClick = (id: string) => {
    if (selectedNode === null) {
      setSelectedNode(id);
      return;
    }
    const from = selectedNode;
    const to = id;
    setSelectedNode(null);
    const key = pairKey(from, to);
    if (data.relation.pairSet.has(key)) return; // already in given relation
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

  const removeAnswerEdge = (from: string, to: string) => {
    const key = pairKey(from, to);
    setAnswerEdges((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  const correctEdges = Array.from(answerEdges)
    .filter((key) => requiredSet.has(key))
    .map(parsePairKey);
  const extraEdges = Array.from(answerEdges)
    .filter((key) => !requiredSet.has(key))
    .map(parsePairKey);
  const missingEdges = requiredAdded.filter(([a, b]) => !answerEdges.has(pairKey(a, b)));

  const panelSize = graphPanelSize(data.nodes.length, BASE_PANEL_WIDTH, BASE_PANEL_HEIGHT);
  const panelWidth = panelSize.width;
  const panelHeight = panelSize.height;
  const layout = layoutPreset(data.layoutPreset, data.nodes, panelWidth, panelHeight, data.seed);

  const baseEdges = buildEdges(data.relation.pairs, 'primary', 'original');

  const answerEdgeSpecs: EdgeSpec[] = checkMode
    ? [
        ...buildEdges(correctEdges, 'good', 'answer'),
        ...buildEdges(extraEdges, 'accent', 'answer'),
        ...buildEdges(missingEdges, 'accent', 'missing').map((edge) => ({
          ...edge,
          dashed: true
        }))
      ]
    : buildEdges(Array.from(answerEdges).map(parsePairKey), 'accent', 'answer');

  const answerEdgesClickable = answerEdgeSpecs.map((edge) => ({
    ...edge,
    onClick: edge.kind === 'missing' ? undefined : () => removeAnswerEdge(edge.from, edge.to)
  }));

  const solutionEdges: EdgeSpec[] = [
    ...buildEdges(data.relation.pairs, 'primary', 'original'),
    ...buildEdges(requiredAdded, 'accent', 'derived').map((edge) => ({ ...edge, dashed: true }))
  ];

  const showAnswer = !showOnlyOriginal;
  const showSolutionPanel = showAnswer && showSolution;
  const width = panelWidth * 2 + GAP;
  const height = showSolutionPanel ? panelHeight * 2 + GAP : panelHeight;

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar composition-toolbar">
        <div className="toolbar-buttons">
          <button type="button" onClick={() => setCheckMode((prev) => !prev)}>
            {checkMode ? 'Hide check' : 'Check answer'}
          </button>
          <button type="button" onClick={() => setShowSolution((prev) => !prev)}>
            {showSolution ? 'Hide solution' : 'Reveal correct closure'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswerEdges(new Set());
              setSelectedNode(null);
              setCheckMode(false);
            }}
          >
            Reset answer
          </button>
          <button type="button" onClick={() => setShowOnlyOriginal((prev) => !prev)}>
            {showOnlyOriginal ? 'Show answer panel' : 'Show only original'}
          </button>
        </div>
        <div className="small-note">Click two nodes to add an edge. Click an edge to remove it.</div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
      >
        <RelationGraph
          layout={layout}
          edges={baseEdges}
          title="Given relation"
          markerId="closure-given"
          accent={accent}
          stroke={stroke}
          good={good}
        />
        {showAnswer && (
          <RelationGraph
            layout={layout}
            edges={[...baseEdges, ...answerEdgesClickable]}
            title="Your closure"
            markerId="closure-answer"
            accent={accent}
            stroke={stroke}
            good={good}
            offsetX={panelWidth + GAP}
          />
        )}
        {showAnswer && selectedNode && (
          <circle
            cx={(layout.nodes.find((n) => n.id === selectedNode)?.x ?? 0) + panelWidth + GAP}
            cy={layout.nodes.find((n) => n.id === selectedNode)?.y ?? 0}
            r={NODE_RADIUS + 3}
            fill="none"
            stroke={accent}
            strokeWidth={1.6}
          />
        )}
        {showSolutionPanel && (
          <RelationGraph
            layout={layout}
            edges={solutionEdges}
            title="Correct closure"
            markerId="closure-solution"
            accent={accent}
            stroke={stroke}
            good={good}
            offsetX={panelWidth + GAP}
            offsetY={panelHeight + GAP}
          />
        )}
        {showAnswer && (
          <g>
            {layout.nodes.map((node) => (
              <circle
                key={`hit-${node.id}`}
                cx={node.x + panelWidth + GAP}
                cy={node.y}
                r={NODE_RADIUS}
                fill="transparent"
                onClick={() => handleNodeClick(node.id)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </g>
        )}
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
