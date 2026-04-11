import React from 'react';
import type { NormalizedClosureReviewInput } from '@/parser/types';
import { layoutPreset } from '@/layout/presets';
import { graphPanelSize } from '@/layout/scale';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from '@/math/closures';
import { RelationGraph } from '@/components/RelationGraph';

const BASE_PANEL_WIDTH = 360;
const BASE_PANEL_HEIGHT = 280;
const GAP = 36;

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const computeClosure = (
  task: NormalizedClosureReviewInput['task'],
  setIds: string[],
  relation: { pairs: Array<[string, string]>; pairSet: Set<string> }
) => {
  if (task === 'reflexive') return reflexiveClosure(setIds, relation);
  if (task === 'symmetric') return symmetricClosure(relation);
  return transitiveClosure(setIds, relation);
};

export const ClosureReview: React.FC<{
  data: NormalizedClosureReviewInput;
  svgRef: React.RefObject<SVGSVGElement>;
}> = ({ data, svgRef }) => {
  const setIds = data.nodes.map((n) => n.id);
  const closure = computeClosure(data.task, setIds, data.relation);
  const panelSize = graphPanelSize(data.nodes.length, BASE_PANEL_WIDTH, BASE_PANEL_HEIGHT);
  const layout = layoutPreset(data.layoutPreset, data.nodes, panelSize.width, panelSize.height, data.seed);
  const width = panelSize.width * 2 + GAP;
  const height = panelSize.height;

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar">
        <span>Review: {data.task} closure</span>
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
          edges={data.relation.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
          title="Given relation"
          markerId="closure-review-given"
          accent={accent}
          stroke={stroke}
          good={good}
        />
        <RelationGraph
          layout={layout}
          edges={closure.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
          title="Correct closure"
          markerId="closure-review-closure"
          accent={accent}
          stroke={stroke}
          good={good}
          offsetX={panelSize.width + GAP}
        />
      </svg>
    </div>
  );
};
