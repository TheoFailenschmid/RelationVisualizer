import type {
  StructuresTrueFalseInput,
  StructuresMultipleChoiceInput,
  StructuresReviewInput
} from '@/parser/types';

export const structuresTrueFalseExamples: Array<{
  id: string;
  title: string;
  data: StructuresTrueFalseInput;
}> = [
  {
    id: 'structures-true-false',
    title: 'True/False on R and R ∘ R',
    data: {
      family: 'structures',
      submode: 'true-false',
      set: ['1', '2', '3', '4', '5', '6', '7', '8'],
      relation: [
        ['1', '2'],
        ['2', '3'],
        ['3', '4']
      ],
      askAboutSquaredRelation: true,
      layoutPreset: 'polygon',
      seed: 7
    }
  }
];

export const structuresMultipleChoiceExamples: Array<{
  id: string;
  title: string;
  data: StructuresMultipleChoiceInput;
}> = [
  {
    id: 'structures-mc-square',
    title: 'Choose the graph for R ∘ R',
    data: {
      family: 'structures',
      submode: 'multiple-choice',
      prompt: 'Choose the correct graph for R ∘ R.',
      set: ['1', '2', '3', '4'],
      relation: [
        ['1', '2'],
        ['2', '3']
      ],
      correctOptionId: 'B',
      options: [
        { id: 'A', relation: [['1', '2'], ['2', '3']] },
        { id: 'B', relation: [['1', '3']] },
        { id: 'C', relation: [['3', '1']] },
        { id: 'D', relation: [['1', '1'], ['2', '2']] }
      ],
      derivedTask: 'square-relation',
      layoutPreset: 'irregular-exam',
      seed: 12
    }
  }
];

export const structuresReviewExamples: Array<{
  id: string;
  title: string;
  data: StructuresReviewInput;
}> = [
  {
    id: 'structures-review',
    title: 'Review structure and squared relation',
    data: {
      family: 'structures',
      submode: 'review',
      set: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
      relation: [
        ['a', 'b'],
        ['b', 'c'],
        ['c', 'd'],
        ['d', 'e'],
        ['e', 'f'],
        ['f', 'g'],
        ['g', 'a']
      ],
      showSquaredRelation: true,
      layoutPreset: 'ring-with-chords',
      seed: 19
    }
  }
];
