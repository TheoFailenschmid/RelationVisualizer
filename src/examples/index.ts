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

export const defaultExample = closureConstructExamples[0];
