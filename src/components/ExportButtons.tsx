import React from 'react';
import { exportPng, exportSvg } from '@/render/export';

export const ExportButtons: React.FC<{
  svgRef: React.RefObject<SVGSVGElement>;
  disabled: boolean;
}> = ({ svgRef, disabled }) => {
  const handleSvg = () => {
    if (!svgRef.current) return;
    exportSvg(svgRef.current, 'relation-diagram.svg');
  };

  const handlePng = () => {
    if (!svgRef.current) return;
    exportPng(svgRef.current, 'relation-diagram.png');
  };

  return (
    <div className="export-buttons">
      <button type="button" onClick={handleSvg} disabled={disabled}>
        Export SVG
      </button>
      <button type="button" onClick={handlePng} disabled={disabled}>
        Export PNG
      </button>
    </div>
  );
};
