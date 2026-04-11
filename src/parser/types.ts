import type {
  ClosureLayoutPreset,
  ClosureTask,
  LabelValue,
  NodeLabel,
  Relation,
  RelationPropertyKey,
  StructureLayoutPreset
} from '@/math/types';

export type { ClosureTask };

export type Family = 'closures' | 'composition' | 'structures';

export type StudyMode = 'practice' | 'review';


export type ClosureConstructInput = {
  family: 'closures';
  submode: 'construct';
  task: ClosureTask;
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  layoutPreset?: ClosureLayoutPreset;
  seed?: number;
};

export type ClosureMultipleChoiceOption = {
  id: string;
  relation: Array<[LabelValue, LabelValue]>;
};

export type ClosureMultipleChoiceInput = {
  family: 'closures';
  submode: 'multiple-choice';
  task: ClosureTask;
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  correctOptionId: string;
  options: ClosureMultipleChoiceOption[];
  layoutPreset?: ClosureLayoutPreset;
  seed?: number;
};

export type ClosureReviewInput = {
  family: 'closures';
  submode: 'review';
  task: ClosureTask;
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  layoutPreset?: ClosureLayoutPreset;
  seed?: number;
};

export type CompositionConstructInput = {
  family: 'composition';
  submode: 'construct';
  X: LabelValue[];
  Y: LabelValue[];
  Z: LabelValue[];
  R: Array<[LabelValue, LabelValue]>;
  S: Array<[LabelValue, LabelValue]>;
  allowTraceAssist?: boolean;
};

export type CompositionMultipleChoiceOption = {
  id: string;
  relation: Array<[LabelValue, LabelValue]>;
};

export type CompositionMultipleChoiceInput = {
  family: 'composition';
  submode: 'multiple-choice';
  X: LabelValue[];
  Y: LabelValue[];
  Z: LabelValue[];
  R: Array<[LabelValue, LabelValue]>;
  S: Array<[LabelValue, LabelValue]>;
  correctOptionId: string;
  options: CompositionMultipleChoiceOption[];
  prompt?: string;
};

export type CompositionReviewInput = {
  family: 'composition';
  submode: 'review';
  X: LabelValue[];
  Y: LabelValue[];
  Z: LabelValue[];
  R: Array<[LabelValue, LabelValue]>;
  S: Array<[LabelValue, LabelValue]>;
};

export type StructuresTrueFalseInput = {
  family: 'structures';
  submode: 'true-false';
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  askAboutSquaredRelation?: boolean;
  properties?: RelationPropertyKey[];
  squaredProperties?: RelationPropertyKey[];
  layoutPreset?: StructureLayoutPreset;
  seed?: number;
};

export type StructuresMultipleChoiceOption = {
  id: string;
  relation: Array<[LabelValue, LabelValue]>;
};

export type StructuresMultipleChoiceInput = {
  family: 'structures';
  submode: 'multiple-choice';
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  correctOptionId: string;
  options: StructuresMultipleChoiceOption[];
  prompt?: string;
  derivedTask?: 'square-relation' | 'none';
  layoutPreset?: StructureLayoutPreset;
  seed?: number;
};

export type StructuresReviewInput = {
  family: 'structures';
  submode: 'review';
  set: LabelValue[];
  relation: Array<[LabelValue, LabelValue]>;
  showSquaredRelation?: boolean;
  layoutPreset?: StructureLayoutPreset;
  seed?: number;
};

export type RawInput =
  | ClosureConstructInput
  | ClosureMultipleChoiceInput
  | ClosureReviewInput
  | CompositionConstructInput
  | CompositionMultipleChoiceInput
  | CompositionReviewInput
  | StructuresTrueFalseInput
  | StructuresMultipleChoiceInput
  | StructuresReviewInput;

export type NormalizedClosureConstructInput = {
  family: 'closures';
  submode: 'construct';
  task: ClosureTask;
  nodes: NodeLabel[];
  relation: Relation;
  layoutPreset: ClosureLayoutPreset;
  seed: number;
};

export type NormalizedClosureMultipleChoiceOption = {
  id: string;
  relation: Relation;
};

export type NormalizedClosureMultipleChoiceInput = {
  family: 'closures';
  submode: 'multiple-choice';
  task: ClosureTask;
  nodes: NodeLabel[];
  relation: Relation;
  correctOptionId: string;
  options: NormalizedClosureMultipleChoiceOption[];
  layoutPreset: ClosureLayoutPreset;
  seed: number;
};

export type NormalizedClosureReviewInput = {
  family: 'closures';
  submode: 'review';
  task: ClosureTask;
  nodes: NodeLabel[];
  relation: Relation;
  layoutPreset: ClosureLayoutPreset;
  seed: number;
};

export type NormalizedCompositionConstructInput = {
  family: 'composition';
  submode: 'construct';
  X: NodeLabel[];
  Y: NodeLabel[];
  Z: NodeLabel[];
  R: Relation;
  S: Relation;
  allowTraceAssist: boolean;
};

export type NormalizedCompositionMultipleChoiceOption = {
  id: string;
  relation: Relation;
};

export type NormalizedCompositionMultipleChoiceInput = {
  family: 'composition';
  submode: 'multiple-choice';
  X: NodeLabel[];
  Y: NodeLabel[];
  Z: NodeLabel[];
  R: Relation;
  S: Relation;
  correctOptionId: string;
  options: NormalizedCompositionMultipleChoiceOption[];
  prompt: string;
};

export type NormalizedCompositionReviewInput = {
  family: 'composition';
  submode: 'review';
  X: NodeLabel[];
  Y: NodeLabel[];
  Z: NodeLabel[];
  R: Relation;
  S: Relation;
};

export type NormalizedStructuresTrueFalseInput = {
  family: 'structures';
  submode: 'true-false';
  nodes: NodeLabel[];
  relation: Relation;
  askAboutSquaredRelation: boolean;
  properties: RelationPropertyKey[];
  squaredProperties: RelationPropertyKey[];
  layoutPreset: StructureLayoutPreset;
  seed: number;
};

export type NormalizedStructuresMultipleChoiceOption = {
  id: string;
  relation: Relation;
};

export type NormalizedStructuresMultipleChoiceInput = {
  family: 'structures';
  submode: 'multiple-choice';
  nodes: NodeLabel[];
  relation: Relation;
  correctOptionId: string;
  options: NormalizedStructuresMultipleChoiceOption[];
  prompt: string;
  derivedTask: 'square-relation' | 'none';
  layoutPreset: StructureLayoutPreset;
  seed: number;
};

export type NormalizedStructuresReviewInput = {
  family: 'structures';
  submode: 'review';
  nodes: NodeLabel[];
  relation: Relation;
  showSquaredRelation: boolean;
  layoutPreset: StructureLayoutPreset;
  seed: number;
};

export type NormalizedInput =
  | NormalizedClosureConstructInput
  | NormalizedClosureMultipleChoiceInput
  | NormalizedClosureReviewInput
  | NormalizedCompositionConstructInput
  | NormalizedCompositionMultipleChoiceInput
  | NormalizedCompositionReviewInput
  | NormalizedStructuresTrueFalseInput
  | NormalizedStructuresMultipleChoiceInput
  | NormalizedStructuresReviewInput;

export type ParseResult<T> =
  | { ok: true; data: T; warnings: string[] }
  | { ok: false; errors: string[] };
