import React from 'react';
import type { NormalizedInput } from '@/parser';
import type { ClosureLayoutPreset, StructureLayoutPreset } from '@/math/types';

const closurePresets: ClosureLayoutPreset[] = [
  'irregular-exam',
  'compact-exam',
  'quasi-circular',
  'asymmetric',
  'clustered'
];

const structurePresets: StructureLayoutPreset[] = [
  'circle',
  'polygon',
  'distorted-circle',
  'ring-with-chords',
  'compact-exam',
  'irregular-exam'
];

export const ControlsPanel: React.FC<{
  data: NormalizedInput | null;
  onUpdate: (patch: Record<string, unknown>) => void;
}> = ({ data, onUpdate }) => {
  if (!data) {
    return (
      <div className="section">
        <h3>Task Settings</h3>
        <div className="small-note">Fix JSON to enable controls.</div>
      </div>
    );
  }

  return (
    <div className="section">
      <h3>Task Settings</h3>
      <div className="controls">
        {data.family === 'closures' && (
          <>
            <label>
              Closure task
              <select value={data.task} onChange={(e) => onUpdate({ task: e.target.value })}>
                <option value="reflexive">reflexive</option>
                <option value="symmetric">symmetric</option>
                <option value="transitive">transitive</option>
              </select>
            </label>
            <label>
              Layout preset
              <select
                value={data.layoutPreset}
                onChange={(e) => onUpdate({ layoutPreset: e.target.value })}
              >
                {closurePresets.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Seed
              <input
                type="number"
                value={data.seed}
                onChange={(e) => onUpdate({ seed: Number(e.target.value) })}
              />
            </label>
          </>
        )}

        {data.family === 'composition' && data.submode === 'construct' && (
          <>
            <div className="control-row">
              <input
                id="composition-trace"
                type="checkbox"
                checked={data.allowTraceAssist}
                onChange={(e) => onUpdate({ allowTraceAssist: e.target.checked })}
              />
              <label htmlFor="composition-trace">Allow trace assist</label>
            </div>
          </>
        )}

        {data.family === 'structures' && (
          <>
            {data.submode === 'true-false' && (
              <div className="control-row">
                <input
                  id="structures-squared"
                  type="checkbox"
                  checked={data.askAboutSquaredRelation}
                  onChange={(e) => onUpdate({ askAboutSquaredRelation: e.target.checked })}
                />
                <label htmlFor="structures-squared">Ask about R ∘ R</label>
              </div>
            )}
            {'layoutPreset' in data && (
              <label>
                Layout preset
                <select
                  value={data.layoutPreset}
                  onChange={(e) => onUpdate({ layoutPreset: e.target.value })}
                >
                  {structurePresets.map((preset) => (
                    <option key={preset} value={preset}>
                      {preset}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {'seed' in data && (
              <label>
                Seed
                <input
                  type="number"
                  value={data.seed}
                  onChange={(e) => onUpdate({ seed: Number(e.target.value) })}
                />
              </label>
            )}
          </>
        )}
      </div>
    </div>
  );
};
