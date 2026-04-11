import React, { useMemo, useRef } from 'react';
import { FamilySwitcher } from '@/components/FamilySwitcher';
import { SubmodeSwitcher } from '@/components/SubmodeSwitcher';
import { StudyModeToggle } from '@/components/StudyModeToggle';
import { JsonEditor } from '@/components/JsonEditor';
import { ControlsPanel } from '@/components/ControlsPanel';
import { ExportButtons } from '@/components/ExportButtons';
import { ExampleList } from '@/components/ExampleList';
import { useAppState } from '@/state/useAppState';
import type { NormalizedInput } from '@/parser';
import { ClosureConstruct } from '@/components/closures/ClosureConstruct';
import { ClosureMultipleChoice } from '@/components/closures/ClosureMultipleChoice';
import { ClosureReview } from '@/components/closures/ClosureReview';
import { CompositionConstruct } from '@/components/composition/CompositionConstruct';
import { CompositionMultipleChoice } from '@/components/composition/CompositionMultipleChoice';
import { CompositionReview } from '@/components/composition/CompositionReview';
import { StructuresTrueFalse } from '@/components/structures/StructuresTrueFalse';
import { StructuresMultipleChoice } from '@/components/structures/StructuresMultipleChoice';
import { StructuresReview } from '@/components/structures/StructuresReview';

const App: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const {
    jsonText,
    setJsonText,
    parseResult,
    activeFamily,
    activeSubmode,
    updateField,
    loadExample,
    switchFamily,
    switchSubmode,
    presets,
    studyMode,
    setStudyMode
  } = useAppState();

  const data: NormalizedInput | null = parseResult.ok ? parseResult.data : null;
  const errors = parseResult.ok ? [] : parseResult.errors;
  const warnings = parseResult.ok ? parseResult.warnings : [];

  const activePresets = presets[activeFamily][activeSubmode] ?? [];

  const diagram = useMemo(() => {
    if (!data) return null;
    if (data.family === 'closures') {
      if (data.submode === 'construct')
        return <ClosureConstruct data={data} svgRef={svgRef} studyMode={studyMode} />;
      if (data.submode === 'multiple-choice')
        return <ClosureMultipleChoice data={data} svgRef={svgRef} studyMode={studyMode} />;
      return <ClosureReview data={data} svgRef={svgRef} />;
    }
    if (data.family === 'composition') {
      if (data.submode === 'construct')
        return <CompositionConstruct data={data} svgRef={svgRef} studyMode={studyMode} />;
      if (data.submode === 'multiple-choice')
        return <CompositionMultipleChoice data={data} svgRef={svgRef} studyMode={studyMode} />;
      return <CompositionReview data={data} svgRef={svgRef} />;
    }
    if (data.submode === 'true-false')
      return <StructuresTrueFalse data={data} svgRef={svgRef} studyMode={studyMode} />;
    if (data.submode === 'multiple-choice')
      return <StructuresMultipleChoice data={data} svgRef={svgRef} studyMode={studyMode} />;
    return <StructuresReview data={data} svgRef={svgRef} />;
  }, [data, studyMode]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-row">
          <h1 className="title">DASGraph — Discrete Relation Practice</h1>
          <StudyModeToggle mode={studyMode} onChange={setStudyMode} />
        </div>
        <FamilySwitcher family={activeFamily} onChange={switchFamily} />
        <SubmodeSwitcher family={activeFamily} submode={activeSubmode} onChange={switchSubmode} />
      </header>
      <div className="content">
        <div className="left-panel">
          <JsonEditor value={jsonText} onChange={setJsonText} errors={errors} warnings={warnings} />
          <ControlsPanel data={data} onUpdate={updateField} />
          <ExampleList
            family={activeFamily}
            submode={activeSubmode}
            presets={activePresets}
            onSelect={loadExample}
          />
        </div>
        <div className="right-panel">
          <div className="diagram-toolbar">
            <ExportButtons svgRef={svgRef} disabled={!data} />
          </div>
          {diagram ?? (
            <div className="section">
              <h3>Diagram</h3>
              <div className="small-note">Valid JSON is required to render diagrams.</div>
            </div>
          )}
        </div>
      </div>
      <div className="watermark" aria-hidden="true">
        Enes Mete
      </div>
    </div>
  );
};

export default App;
