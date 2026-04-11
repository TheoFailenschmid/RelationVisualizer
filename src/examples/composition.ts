import type {
  CompositionConstructInput,
  CompositionMultipleChoiceInput,
  CompositionReviewInput
} from '@/parser/types';

export const compositionConstructExamples: Array<{
  id: string;
  title: string;
  data: CompositionConstructInput;
}> = [
  {
    id: 'composition-construct-basic',
    title: 'Construct S ∘ R (trace it yourself)',
    data: {
      family: 'composition',
      submode: 'construct',
      X: ['1', '2', '3', '4'],
      Y: ['a', 'b', 'c'],
      Z: ['x', 'y', 'z'],
      R: [
        ['1', 'a'],
        ['2', 'b'],
        ['3', 'a'],
        ['4', 'c']
      ],
      S: [
        ['a', 'x'],
        ['b', 'z'],
        ['c', 'y']
      ],
      allowTraceAssist: true
    }
  }
];

export const compositionMultipleChoiceExamples: Array<{
  id: string;
  title: string;
  data: CompositionMultipleChoiceInput;
}> = [
  {
    id: 'composition-mc',
    title: 'Choose the correct composition',
    data: {
      family: 'composition',
      submode: 'multiple-choice',
      X: ['1', '2', '3'],
      Y: ['1', '2', '3'],
      Z: ['1', '2', '3'],
      R: [
        ['1', '2'],
        ['2', '3']
      ],
      S: [
        ['2', '1'],
        ['3', '2']
      ],
      correctOptionId: 'C',
      options: [
        { id: 'A', relation: [['1', '1']] },
        { id: 'B', relation: [['2', '2']] },
        { id: 'C', relation: [['1', '1'], ['2', '2']] },
        { id: 'D', relation: [['1', '2'], ['2', '1']] }
      ],
      prompt: 'Choose the correct S ∘ R.'
    }
  }
];

export const compositionReviewExamples: Array<{
  id: string;
  title: string;
  data: CompositionReviewInput;
}> = [
  {
    id: 'composition-review',
    title: 'Review composition',
    data: {
      family: 'composition',
      submode: 'review',
      X: ['p', 'q', 'r'],
      Y: ['u', 'v', 'w'],
      Z: ['m', 'n', 'o'],
      R: [
        ['p', 'u'],
        ['q', 'v']
      ],
      S: [
        ['u', 'n'],
        ['w', 'm']
      ]
    }
  }
];
