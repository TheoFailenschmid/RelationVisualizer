export type LabelValue = string | number;

export type NodeLabel = {
  id: string;
  label: string;
};

export type RelationPair = [string, string];

export type Relation = {
  pairs: RelationPair[];
  pairSet: Set<string>;
};

export type RelationProperties = {
  reflexive: boolean;
  irreflexive: boolean;
  symmetric: boolean;
  antisymmetric: boolean;
  transitive: boolean;
};

export type RelationPropertyKey =
  | 'reflexive'
  | 'irreflexive'
  | 'symmetric'
  | 'antisymmetric'
  | 'transitive';

export type ClosureView = 'reflexive' | 'symmetric' | 'transitive';

export type ClosureTask = 'reflexive' | 'symmetric' | 'transitive';

export type ClosureLayoutPreset =
  | 'irregular-exam'
  | 'compact-exam'
  | 'quasi-circular'
  | 'asymmetric'
  | 'clustered';

export type StructureLayoutPreset =
  | 'circle'
  | 'polygon'
  | 'distorted-circle'
  | 'ring-with-chords'
  | 'compact-exam'
  | 'irregular-exam';
