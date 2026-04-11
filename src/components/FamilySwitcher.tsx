import React from 'react';
import type { Family } from '@/parser/types';

const labels: Record<Family, string> = {
  closures: 'Closures',
  composition: 'Composition',
  structures: 'Structures'
};

export const FamilySwitcher: React.FC<{
  family: Family;
  onChange: (family: Family) => void;
}> = ({ family, onChange }) => (
  <div className="mode-switch" role="tablist" aria-label="Family switch">
    {(Object.keys(labels) as Family[]).map((key) => (
      <button
        key={key}
        type="button"
        className={family === key ? 'active' : ''}
        onClick={() => onChange(key)}
        role="tab"
        aria-selected={family === key}
      >
        {labels[key]}
      </button>
    ))}
  </div>
);
