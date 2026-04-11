import React from 'react';

export const ArrowMarkers: React.FC<{ idPrefix: string; accent: string; stroke: string }> = ({
  idPrefix,
  accent,
  stroke
}) => (
  <defs>
    <marker
      id={`${idPrefix}-arrow`}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 0 L 10 5 L 0 10 z" fill={stroke} />
    </marker>
    <marker
      id={`${idPrefix}-arrow-accent`}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 0 0 L 10 5 L 0 10 z" fill={accent} />
    </marker>
  </defs>
);
