import React from 'react';
import type { NormalizedStructuresReviewInput } from '@/parser/types';
import { layoutPreset } from '@/layout/presets';
import { graphPanelSize } from '@/layout/scale';
import { composeRelations } from '@/math/composition';
import { RelationGraph } from '@/components/RelationGraph';

const BASE_PANEL_WIDTH = 360;
const BASE_PANEL_HEIGHT = 280;
const GAP = 36;

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

export const StructuresReview: React.FC<{
  data: NormalizedStructuresReviewInput;
  svgRef: React.RefObject<SVGSVGElement>;
}> = ({ data, svgRef }) => {
  const panelSize = graphPanelSize(data.nodes.length, BASE_PANEL_WIDTH, BASE_PANEL_HEIGHT);
  const layout = layoutPreset(data.layoutPreset, data.nodes, panelSize.width, panelSize.height, data.seed);
  const squared = composeRelations(data.relation, data.relation);
  const width = panelSize.width * (data.showSquaredRelation ? 2 : 1) + (data.showSquaredRelation ? GAP : 0);
  const height = panelSize.height;

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar">
        <span>Review structure</span>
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
          title="Relation R"
          markerId="structure-review-R"
          accent={accent}
          stroke={stroke}
          good={good}
        />
        {data.showSquaredRelation && (
          <RelationGraph
            layout={layout}
            edges={squared.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
            title="R ∘ R"
            markerId="structure-review-R2"
            accent={accent}
            stroke={stroke}
            good={good}
            offsetX={panelSize.width + GAP}
          />
        )}
      </svg>
    </div>
  );
};
