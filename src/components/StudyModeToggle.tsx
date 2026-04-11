import React from 'react';
import type { StudyMode } from '@/parser/types';

export const StudyModeToggle: React.FC<{
  mode: StudyMode;
  onChange: (mode: StudyMode) => void;
}> = ({ mode, onChange }) => (
  <div className="study-toggle">
    <span>Study:</span>
    <button
      type="button"
      className={mode === 'practice' ? 'active' : ''}
      onClick={() => onChange('practice')}
    >
      Practice
    </button>
    <button
      type="button"
      className={mode === 'review' ? 'active' : ''}
      onClick={() => onChange('review')}
    >
      Review
    </button>
  </div>
);
