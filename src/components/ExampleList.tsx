import React from 'react';
import type { Family } from '@/parser/types';
import type { ExamplePreset } from '@/examples';

export const ExampleList: React.FC<{
  family: Family;
  submode: string;
  presets: ExamplePreset[];
  onSelect: (preset: ExamplePreset) => void;
}> = ({ family, submode, presets, onSelect }) => (
  <div className="section">
    <h3>Examples</h3>
    <div className="examples">
      {presets.map((preset) => (
        <button key={preset.id} type="button" onClick={() => onSelect(preset)}>
          {preset.title}
        </button>
      ))}
    </div>
    <div className="small-note">
      Family: {family} · Submode: {submode}
    </div>
  </div>
);
