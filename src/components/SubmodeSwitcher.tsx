import React from 'react';
import type { Family } from '@/parser/types';

const submodesByFamily: Record<Family, string[]> = {
  closures: ['construct', 'multiple-choice', 'review'],
  composition: ['construct', 'multiple-choice', 'review'],
  structures: ['true-false', 'multiple-choice', 'review']
};

const labelFor = (submode: string) =>
  submode
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export const SubmodeSwitcher: React.FC<{
  family: Family;
  submode: string;
  onChange: (submode: string) => void;
}> = ({ family, submode, onChange }) => (
  <div className="submode-switch" role="tablist" aria-label="Submode switch">
    {submodesByFamily[family].map((mode) => (
      <button
        key={mode}
        type="button"
        className={submode === mode ? 'active' : ''}
        onClick={() => onChange(mode)}
        role="tab"
        aria-selected={submode === mode}
      >
        {labelFor(mode)}
      </button>
    ))}
  </div>
);
