import React, { useEffect, useMemo, useState } from 'react';
import type { NormalizedClosureMultipleChoiceInput, StudyMode } from '@/parser/types';
import { defaultReveal } from '@/state/studyMode';
import { layoutPreset } from '@/layout/presets';
import { graphPanelSize } from '@/layout/scale';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from '@/math/closures';
import { RelationGraph } from '@/components/RelationGraph';

const BASE_PANEL_WIDTH = 260;
const BASE_PANEL_HEIGHT = 210;

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const computeClosure = (
  task: NormalizedClosureMultipleChoiceInput['task'],
  setIds: string[],
  relation: { pairs: Array<[string, string]>; pairSet: Set<string> }
) => {
  if (task === 'reflexive') return reflexiveClosure(setIds, relation);
  if (task === 'symmetric') return symmetricClosure(relation);
  return transitiveClosure(setIds, relation);
};

export const ClosureMultipleChoice: React.FC<{
  data: NormalizedClosureMultipleChoiceInput;
  svgRef: React.RefObject<SVGSVGElement>;
  studyMode: StudyMode;
}> = ({ data, svgRef, studyMode }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [showSolution, setShowSolution] = useState(defaultReveal(studyMode));

  useEffect(() => {
    setSelected(null);
    setChecked(false);
    setShowSolution(defaultReveal(studyMode));
  }, [data, studyMode]);

  const setIds = data.nodes.map((n) => n.id);
  const correctClosure = useMemo(() => computeClosure(data.task, setIds, data.relation), [data, setIds]);

  const panelSize = graphPanelSize(data.nodes.length, BASE_PANEL_WIDTH, BASE_PANEL_HEIGHT);
  const layout = layoutPreset(data.layoutPreset, data.nodes, panelSize.width, panelSize.height, data.seed);

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar composition-toolbar">
        <div className="toolbar-buttons">
          <button type="button" onClick={() => setChecked((prev) => !prev)}>
            {checked ? 'Hide check' : 'Check answer'}
          </button>
          <button type="button" onClick={() => setShowSolution((prev) => !prev)}>
            {showSolution ? 'Hide solution' : 'Reveal solution'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setChecked(false);
            }}
          >
            Reset selection
          </button>
        </div>
        <div className="small-note">Choose the {data.task} closure.</div>
      </div>

      <div className="mc-grid">
        <div className="mc-given">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${panelSize.width} ${panelSize.height}`}
            width={panelSize.width}
            height={panelSize.height}
            preserveAspectRatio="xMidYMid meet"
          >
            <RelationGraph
              layout={layout}
              edges={data.relation.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
              title="Given relation"
              markerId="closure-mc-given"
              accent={accent}
              stroke={stroke}
              good={good}
            />
          </svg>
        </div>
        <div className="mc-options">
          {data.options.map((option, idx) => {
            const optionLayout = layoutPreset(
              data.layoutPreset,
              data.nodes,
              panelSize.width,
              panelSize.height,
              data.seed + idx * 13
            );
            const isSelected = selected === option.id;
            const isCorrect = option.id === data.correctOptionId;
            const showFeedback = checked || showSolution;
            const statusClass = showFeedback ? (isCorrect ? 'correct' : isSelected ? 'wrong' : '') : '';
            return (
              <button
                key={option.id}
                type="button"
                className={`mc-option ${isSelected ? 'selected' : ''} ${statusClass}`}
                onClick={() => setSelected(option.id)}
              >
                <div className="mc-option-title">Option {option.id}</div>
                <svg
                  viewBox={`0 0 ${panelSize.width} ${panelSize.height}`}
                  width={panelSize.width}
                  height={panelSize.height}
                  preserveAspectRatio="xMidYMid meet"
                >
                  <RelationGraph
                    layout={optionLayout}
                    edges={option.relation.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
                    markerId={`closure-option-${option.id}`}
                    accent={accent}
                    stroke={stroke}
                    good={good}
                  />
                </svg>
              </button>
            );
          })}
        </div>
      </div>

      {showSolution && (
        <div className="section">
          <h3>Computed closure (for review)</h3>
          <div className="small-note">
            The correct closure has {correctClosure.pairs.length} pairs.
          </div>
        </div>
      )}
    </div>
  );
};
