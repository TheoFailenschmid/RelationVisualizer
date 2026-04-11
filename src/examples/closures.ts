import type {
  ClosureConstructInput,
  ClosureMultipleChoiceInput,
  ClosureReviewInput
} from '@/parser/types';

export const closureConstructExamples: Array<{ id: string; title: string; data: ClosureConstructInput }> = [
  {
    id: 'closure-construct-transitive',
    title: 'Construct transitive closure',
    data: {
      family: 'closures',
      submode: 'construct',
      task: 'transitive',
      set: ['1', '2', '3', '4', '5', '6'],
      relation: [
        ['1', '2'],
        ['2', '3'],
        ['3', '4'],
        ['4', '6'],
        ['6', '2']
      ],
      layoutPreset: 'irregular-exam',
      seed: 11
    }
  }
];

export const closureMultipleChoiceExamples: Array<{
  id: string;
  title: string;
  data: ClosureMultipleChoiceInput;
}> = [
  {
    id: 'closure-mc-reflexive',
    title: 'Choose the reflexive closure',
    data: {
      family: 'closures',
      submode: 'multiple-choice',
      task: 'reflexive',
      set: ['a', 'b', 'c', 'd'],
      relation: [
        ['a', 'b'],
        ['c', 'd']
      ],
      correctOptionId: 'B',
      options: [
        { id: 'A', relation: [['a', 'b'], ['c', 'd'], ['a', 'a']] },
        { id: 'B', relation: [['a', 'b'], ['c', 'd'], ['a', 'a'], ['b', 'b'], ['c', 'c'], ['d', 'd']] },
        { id: 'C', relation: [['a', 'b'], ['c', 'd'], ['b', 'b'], ['d', 'd']] },
        { id: 'D', relation: [['a', 'b'], ['c', 'd'], ['a', 'a'], ['c', 'c']] }
      ],
      layoutPreset: 'compact-exam',
      seed: 3
    }
  }
];

export const closureReviewExamples: Array<{ id: string; title: string; data: ClosureReviewInput }> = [
  {
    id: 'closure-review-symmetric',
    title: 'Review symmetric closure',
    data: {
      family: 'closures',
      submode: 'review',
      task: 'symmetric',
      set: ['1', '2', '3', '4', '5'],
      relation: [
        ['1', '2'],
        ['2', '4'],
        ['3', '5']
      ],
      layoutPreset: 'quasi-circular',
      seed: 9
    }
  }
];
