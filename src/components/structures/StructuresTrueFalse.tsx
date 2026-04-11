import React, { useEffect, useMemo, useState } from 'react';
import type { NormalizedStructuresTrueFalseInput, StudyMode } from '@/parser/types';
import { defaultReveal } from '@/state/studyMode';
import type { RelationPropertyKey } from '@/math/types';
import { layoutPreset } from '@/layout/presets';
import { graphPanelSize } from '@/layout/scale';
import { relationProperties } from '@/math/properties';
import { composeRelations } from '@/math/composition';
import { RelationGraph } from '@/components/RelationGraph';

const BASE_PANEL_WIDTH = 360;
const BASE_PANEL_HEIGHT = 280;
const GAP = 36;

const stroke = '#111111';
const accent = '#b22c2c';
const good = '#1f6f1f';

const propertyLabel: Record<RelationPropertyKey, string> = {
  reflexive: 'reflexive',
  irreflexive: 'antireflexive',
  symmetric: 'symmetric',
  antisymmetric: 'antisymmetric',
  transitive: 'transitive'
};

type AnswerValue = boolean | null;

type Question = {
  id: string;
  label: string;
  correct: boolean;
};

export const StructuresTrueFalse: React.FC<{
  data: NormalizedStructuresTrueFalseInput;
  svgRef: React.RefObject<SVGSVGElement>;
  studyMode: StudyMode;
}> = ({ data, svgRef, studyMode }) => {
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [checked, setChecked] = useState(false);
  const [showCorrect, setShowCorrect] = useState(defaultReveal(studyMode));
  const [showSquaredGraph, setShowSquaredGraph] = useState(false);

  useEffect(() => {
    setAnswers({});
    setChecked(false);
    setShowCorrect(defaultReveal(studyMode));
    setShowSquaredGraph(false);
  }, [data, studyMode]);

  const setIds = data.nodes.map((n) => n.id);
  const squared = composeRelations(data.relation, data.relation);

  const propsR = relationProperties(setIds, data.relation);
  const propsR2 = relationProperties(setIds, squared);

  const questions: Question[] = useMemo(() => {
    const items: Question[] = data.properties.map((key) => ({
      id: `R:${key}`,
      label: `R is ${propertyLabel[key]}.`,
      correct: propsR[key]
    }));
    if (data.askAboutSquaredRelation) {
      data.squaredProperties.forEach((key) => {
        items.push({
          id: `R2:${key}`,
          label: `R ∘ R is ${propertyLabel[key]}.`,
          correct: propsR2[key]
        });
      });
    }
    return items;
  }, [data.properties, data.squaredProperties, data.askAboutSquaredRelation, propsR, propsR2]);

  const setAnswer = (id: string, value: boolean) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const panelSize = graphPanelSize(data.nodes.length, BASE_PANEL_WIDTH, BASE_PANEL_HEIGHT);
  const layout = layoutPreset(data.layoutPreset, data.nodes, panelSize.width, panelSize.height, data.seed);
  const width = panelSize.width * (showSquaredGraph ? 2 : 1) + (showSquaredGraph ? GAP : 0);
  const height = panelSize.height;

  return (
    <div className="diagram-card">
      <div className="diagram-toolbar composition-toolbar">
        <div className="toolbar-buttons">
          <button type="button" onClick={() => setChecked((prev) => !prev)}>
            {checked ? 'Hide check' : 'Check answers'}
          </button>
          <button type="button" onClick={() => setShowCorrect((prev) => !prev)}>
            {showCorrect ? 'Hide answers' : 'Reveal answers'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setChecked(false);
            }}
          >
            Reset
          </button>
          {data.askAboutSquaredRelation && (
            <button type="button" onClick={() => setShowSquaredGraph((prev) => !prev)}>
              {showSquaredGraph ? 'Hide R ∘ R graph' : 'Show R ∘ R graph'}
            </button>
          )}
        </div>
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
          markerId="structure-truefalse-R"
          accent={accent}
          stroke={stroke}
          good={good}
        />
        {showSquaredGraph && (
          <RelationGraph
            layout={layout}
            edges={squared.pairs.map(([from, to]) => ({ from, to, tone: 'primary' }))}
            title="R ∘ R"
            markerId="structure-truefalse-R2"
            accent={accent}
            stroke={stroke}
            good={good}
            offsetX={panelSize.width + GAP}
          />
        )}
      </svg>

      <div className="tf-list">
        {questions.map((q) => {
          const answer = answers[q.id] ?? null;
          const showFeedback = checked || showCorrect;
          const isCorrect = answer === q.correct;
          return (
            <div key={q.id} className={`tf-item ${showFeedback ? (isCorrect ? 'correct' : 'wrong') : ''}`}>
              <span>{q.label}</span>
              <div className="tf-controls">
                <button
                  type="button"
                  className={answer === true ? 'selected' : ''}
                  onClick={() => setAnswer(q.id, true)}
                >
                  T
                </button>
                <button
                  type="button"
                  className={answer === false ? 'selected' : ''}
                  onClick={() => setAnswer(q.id, false)}
                >
                  F
                </button>
              </div>
              {showFeedback && (
                <span className="tf-feedback">{q.correct ? 'T' : 'F'}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
