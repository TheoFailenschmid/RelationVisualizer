import React from 'react';

export const JsonEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
  errors: string[];
  warnings: string[];
}> = ({ value, onChange, errors, warnings }) => (
  <div className="section">
    <h3>JSON Input</h3>
    <textarea
      className="json-editor"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      spellCheck={false}
    />
    {errors.length > 0 && (
      <ul className="error-list">
        {errors.map((error, idx) => (
          <li key={idx}>{error}</li>
        ))}
      </ul>
    )}
    {warnings.length > 0 && (
      <ul className="warning-list">
        {warnings.map((warning, idx) => (
          <li key={idx}>{warning}</li>
        ))}
      </ul>
    )}
  </div>
);
