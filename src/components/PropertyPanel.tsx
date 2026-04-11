import React from 'react';
import type { RelationProperties } from '@/math/types';

const PropertyRow: React.FC<{ label: string; value: boolean }> = ({ label, value }) => (
  <div className="property-item">
    <span>{label}</span>
    <span className={`tag ${value ? 'good' : 'bad'}`}>{value ? 'Yes' : 'No'}</span>
  </div>
);

export const PropertyPanel: React.FC<{
  title: string;
  properties: RelationProperties;
}> = ({ title, properties }) => (
  <div className="property-card">
    <h4>{title}</h4>
    <div className="property-grid">
      <PropertyRow label="Reflexive" value={properties.reflexive} />
      <PropertyRow label="Irreflexive" value={properties.irreflexive} />
      <PropertyRow label="Symmetric" value={properties.symmetric} />
      <PropertyRow label="Antisymmetric" value={properties.antisymmetric} />
      <PropertyRow label="Transitive" value={properties.transitive} />
    </div>
  </div>
);
