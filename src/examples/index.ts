import type { Family } from '@/parser/types';
import {
  closureConstructExamples,
  closureMultipleChoiceExamples,
  closureReviewExamples
} from './closures';
import {
  compositionConstructExamples,
  compositionMultipleChoiceExamples,
  compositionReviewExamples
} from './composition';
import {
  structuresTrueFalseExamples,
  structuresMultipleChoiceExamples,
  structuresReviewExamples
} from './structures';
import type { RawInput } from '@/parser/types';

export type ExamplePreset = {
  id: string;
  title: string;
  data: RawInput;
};

export type ExampleRegistry = Record<
  Family,
  Record<string, ExamplePreset[]>
>;

export const examplePresets: ExampleRegistry = {
  closures: {
    construct: closureConstructExamples,
    'multiple-choice': closureMultipleChoiceExamples,
    review: closureReviewExamples
  },
  composition: {
    construct: compositionConstructExamples,
    'multiple-choice': compositionMultipleChoiceExamples,
    review: compositionReviewExamples
  },
  structures: {
    'true-false': structuresTrueFalseExamples,
    'multiple-choice': structuresMultipleChoiceExamples,
    review: structuresReviewExamples
  }
};


const fallbackExample: ExamplePreset = {
  id: 'fallback',
  title: 'Default example',
  data: {
    family: 'closures',
    submode: 'construct',
    task: 'transitive',
    set: ['1', '2', '3'],
    relation: [
      ['1', '2'],
      ['2', '3']
    ],
    layoutPreset: 'irregular-exam',
    seed: 1
  }
};

export const defaultExample =
  closureConstructExamples[0] ??
  closureMultipleChoiceExamples[0] ??
  closureReviewExamples[0] ??
  compositionConstructExamples[0] ??
  compositionMultipleChoiceExamples[0] ??
  compositionReviewExamples[0] ??
  structuresTrueFalseExamples[0] ??
  structuresMultipleChoiceExamples[0] ??
  structuresReviewExamples[0] ??
  fallbackExample;

