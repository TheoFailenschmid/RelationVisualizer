import type {
  ClosureConstructInput,
  ClosureMultipleChoiceInput,
  ClosureReviewInput,
  CompositionConstructInput,
  CompositionMultipleChoiceInput,
  CompositionReviewInput,
  StructuresMultipleChoiceInput,
  StructuresReviewInput,
  StructuresTrueFalseInput,
  NormalizedInput,
  NormalizedClosureConstructInput,
  NormalizedClosureMultipleChoiceInput,
  NormalizedClosureReviewInput,
  NormalizedCompositionConstructInput,
  NormalizedCompositionMultipleChoiceInput,
  NormalizedCompositionReviewInput,
  NormalizedStructuresTrueFalseInput,
  NormalizedStructuresMultipleChoiceInput,
  NormalizedStructuresReviewInput,
  ParseResult,
  ClosureTask
} from './types';
import { normalizePairs, normalizeSet } from '@/math/normalize';
import type {
  ClosureLayoutPreset,
  StructureLayoutPreset,
  RelationPropertyKey
} from '@/math/types';
import { reflexiveClosure, symmetricClosure, transitiveClosure } from '@/math/closures';
import { composeRelations } from '@/math/composition';

const closurePresets: ClosureLayoutPreset[] = [
  'irregular-exam',
  'compact-exam',
  'quasi-circular',
  'asymmetric',
  'clustered'
];

const structurePresets: StructureLayoutPreset[] = [
  'circle',
  'polygon',
  'distorted-circle',
  'ring-with-chords',
  'compact-exam',
  'irregular-exam'
];

const defaultProps: RelationPropertyKey[] = [
  'reflexive',
  'transitive',
  'antisymmetric',
  'irreflexive'
];

const isLabelArray = (value: unknown): value is Array<string | number> =>
  Array.isArray(value) && value.every((v) => typeof v === 'string' || typeof v === 'number');

const isPairArray = (value: unknown): value is Array<[string | number, string | number]> =>
  Array.isArray(value) &&
  value.every(
    (pair) =>
      Array.isArray(pair) &&
      pair.length === 2 &&
      (typeof pair[0] === 'string' || typeof pair[0] === 'number') &&
      (typeof pair[1] === 'string' || typeof pair[1] === 'number')
  );

const isOptionArray = (value: unknown): value is Array<{ id: string; relation: unknown }> =>
  Array.isArray(value) && value.every((opt) => opt && typeof opt.id === 'string' && 'relation' in opt);

const ensureNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const ensureBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const ensureString = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;

const ensureClosurePreset = (value: unknown, fallback: ClosureLayoutPreset): ClosureLayoutPreset => {
  return closurePresets.includes(value as ClosureLayoutPreset) ? (value as ClosureLayoutPreset) : fallback;
};

const ensureStructurePreset = (value: unknown, fallback: StructureLayoutPreset): StructureLayoutPreset => {
  return structurePresets.includes(value as StructureLayoutPreset)
    ? (value as StructureLayoutPreset)
    : fallback;
};

const ensureProperties = (
  value: unknown,
  fallback: RelationPropertyKey[]
): RelationPropertyKey[] => {
  if (!Array.isArray(value)) return fallback;
  const allowed: RelationPropertyKey[] = [
    'reflexive',
    'irreflexive',
    'symmetric',
    'antisymmetric',
    'transitive'
  ];
  const filtered = value.filter((item): item is RelationPropertyKey => allowed.includes(item));
  return filtered.length > 0 ? filtered : fallback;
};

const computeClosure = (task: ClosureTask, setIds: string[], relation: { pairs: Array<[string, string]>; pairSet: Set<string> }) => {
  if (task === 'reflexive') return reflexiveClosure(setIds, relation);
  if (task === 'symmetric') return symmetricClosure(relation);
  return transitiveClosure(setIds, relation);
};

export const validateInput = (raw: unknown): ParseResult<NormalizedInput> => {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, errors: ['JSON must be an object.'] };
  }

  const family = (raw as { family?: string }).family;
  const submode = (raw as { submode?: string }).submode;

  if (family === 'closures') {
    if (submode === 'construct') return validateClosureConstruct(raw as ClosureConstructInput);
    if (submode === 'multiple-choice') return validateClosureMultipleChoice(raw as ClosureMultipleChoiceInput);
    if (submode === 'review') return validateClosureReview(raw as ClosureReviewInput);
  }

  if (family === 'composition') {
    if (submode === 'construct') return validateCompositionConstruct(raw as CompositionConstructInput);
    if (submode === 'multiple-choice')
      return validateCompositionMultipleChoice(raw as CompositionMultipleChoiceInput);
    if (submode === 'review') return validateCompositionReview(raw as CompositionReviewInput);
  }

  if (family === 'structures') {
    if (submode === 'true-false') return validateStructuresTrueFalse(raw as StructuresTrueFalseInput);
    if (submode === 'multiple-choice')
      return validateStructuresMultipleChoice(raw as StructuresMultipleChoiceInput);
    if (submode === 'review') return validateStructuresReview(raw as StructuresReviewInput);
  }

  return { ok: false, errors: ['Missing or invalid "family" or "submode".'] };
};

const validateClosureConstruct = (raw: ClosureConstructInput): ParseResult<NormalizedClosureConstructInput> => {
  const errors: string[] = [];
  if (!isLabelArray(raw.set)) errors.push('"set" must be an array of strings or numbers.');
  if (!isPairArray(raw.relation)) errors.push('"relation" must be an array of 2-element arrays.');
  if (!raw.task || !['reflexive', 'symmetric', 'transitive'].includes(raw.task)) {
    errors.push('"task" must be one of "reflexive", "symmetric", "transitive".');
  }

  if (errors.length) return { ok: false, errors };

  const normalizedSet = normalizeSet(raw.set, 'set');
  errors.push(...normalizedSet.errors);

  const { relation, errors: relationErrors } = normalizePairs(
    raw.relation,
    normalizedSet,
    normalizedSet,
    'relation'
  );
  errors.push(...relationErrors);

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    data: {
      family: 'closures',
      submode: 'construct',
      task: raw.task,
      nodes: normalizedSet.nodes,
      relation,
      layoutPreset: ensureClosurePreset(raw.layoutPreset, 'irregular-exam'),
      seed: ensureNumber(raw.seed, 1)
    },
    warnings: []
  };
};

const validateClosureMultipleChoice = (raw: ClosureMultipleChoiceInput): ParseResult<NormalizedClosureMultipleChoiceInput> => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isLabelArray(raw.set)) errors.push('"set" must be an array of strings or numbers.');
  if (!isPairArray(raw.relation)) errors.push('"relation" must be an array of 2-element arrays.');
  if (!raw.task || !['reflexive', 'symmetric', 'transitive'].includes(raw.task)) {
    errors.push('"task" must be one of "reflexive", "symmetric", "transitive".');
  }
  if (!raw.correctOptionId || typeof raw.correctOptionId !== 'string') {
    errors.push('"correctOptionId" must be a string.');
  }
  if (!isOptionArray(raw.options)) errors.push('"options" must be an array of {id, relation}.');

  if (errors.length) return { ok: false, errors };

  const normalizedSet = normalizeSet(raw.set, 'set');
  errors.push(...normalizedSet.errors);

  const { relation, errors: relationErrors } = normalizePairs(
    raw.relation,
    normalizedSet,
    normalizedSet,
    'relation'
  );
  errors.push(...relationErrors);

  const options = raw.options.map((option, idx) => {
    if (!isPairArray(option.relation)) {
      errors.push(`Option ${option.id || idx + 1} relation must be a 2-element array list.`);
      return { id: option.id, relation: relation };
    }
    const { relation: optRel, errors: optErrors } = normalizePairs(
      option.relation,
      normalizedSet,
      normalizedSet,
      `option ${option.id}`
    );
    errors.push(...optErrors);
    return { id: option.id, relation: optRel };
  });

  if (errors.length) return { ok: false, errors };

  if (!options.some((opt) => opt.id === raw.correctOptionId)) {
    errors.push('"correctOptionId" does not match any option id.');
    return { ok: false, errors };
  }

  const setIds = normalizedSet.nodes.map((n) => n.id);
  const correctClosure = computeClosure(raw.task, setIds, relation);
  const markedOption = options.find((opt) => opt.id === raw.correctOptionId);
  if (markedOption && markedOption.relation.pairSet.size !== correctClosure.pairSet.size) {
    warnings.push('Marked correct option does not match the computed closure.');
  } else if (markedOption) {
    for (const key of correctClosure.pairSet) {
      if (!markedOption.relation.pairSet.has(key)) {
        warnings.push('Marked correct option does not match the computed closure.');
        break;
      }
    }
  }

  return {
    ok: true,
    data: {
      family: 'closures',
      submode: 'multiple-choice',
      task: raw.task,
      nodes: normalizedSet.nodes,
      relation,
      correctOptionId: raw.correctOptionId,
      options,
      layoutPreset: ensureClosurePreset(raw.layoutPreset, 'irregular-exam'),
      seed: ensureNumber(raw.seed, 1)
    },
    warnings
  };
};

const validateClosureReview = (raw: ClosureReviewInput): ParseResult<NormalizedClosureReviewInput> => {
  const base = validateClosureConstruct({
    family: 'closures',
    submode: 'construct',
    task: raw.task,
    set: raw.set,
    relation: raw.relation,
    layoutPreset: raw.layoutPreset,
    seed: raw.seed
  } as ClosureConstructInput);
  if (!base.ok) return base;
  return {
    ok: true,
    data: {
      family: 'closures',
      submode: 'review',
      task: base.data.task,
      nodes: base.data.nodes,
      relation: base.data.relation,
      layoutPreset: base.data.layoutPreset,
      seed: base.data.seed
    },
    warnings: base.warnings
  };
};

const validateCompositionConstruct = (raw: CompositionConstructInput): ParseResult<NormalizedCompositionConstructInput> => {
  const errors: string[] = [];
  if (!isLabelArray(raw.X)) errors.push('"X" must be an array of strings or numbers.');
  if (!isLabelArray(raw.Y)) errors.push('"Y" must be an array of strings or numbers.');
  if (!isLabelArray(raw.Z)) errors.push('"Z" must be an array of strings or numbers.');
  if (!isPairArray(raw.R)) errors.push('"R" must be an array of 2-element arrays.');
  if (!isPairArray(raw.S)) errors.push('"S" must be an array of 2-element arrays.');

  if (errors.length) return { ok: false, errors };

  const X = normalizeSet(raw.X, 'X');
  const Y = normalizeSet(raw.Y, 'Y');
  const Z = normalizeSet(raw.Z, 'Z');
  errors.push(...X.errors, ...Y.errors, ...Z.errors);

  const { relation: R, errors: Rerrors } = normalizePairs(raw.R, X, Y, 'R');
  const { relation: S, errors: Serrors } = normalizePairs(raw.S, Y, Z, 'S');
  errors.push(...Rerrors, ...Serrors);

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    data: {
      family: 'composition',
      submode: 'construct',
      X: X.nodes,
      Y: Y.nodes,
      Z: Z.nodes,
      R,
      S,
      allowTraceAssist: ensureBoolean(raw.allowTraceAssist, true)
    },
    warnings: []
  };
};

const validateCompositionMultipleChoice = (
  raw: CompositionMultipleChoiceInput
): ParseResult<NormalizedCompositionMultipleChoiceInput> => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isLabelArray(raw.X)) errors.push('"X" must be an array of strings or numbers.');
  if (!isLabelArray(raw.Y)) errors.push('"Y" must be an array of strings or numbers.');
  if (!isLabelArray(raw.Z)) errors.push('"Z" must be an array of strings or numbers.');
  if (!isPairArray(raw.R)) errors.push('"R" must be an array of 2-element arrays.');
  if (!isPairArray(raw.S)) errors.push('"S" must be an array of 2-element arrays.');
  if (!raw.correctOptionId || typeof raw.correctOptionId !== 'string') {
    errors.push('"correctOptionId" must be a string.');
  }
  if (!isOptionArray(raw.options)) errors.push('"options" must be an array of {id, relation}.');

  if (errors.length) return { ok: false, errors };

  const X = normalizeSet(raw.X, 'X');
  const Y = normalizeSet(raw.Y, 'Y');
  const Z = normalizeSet(raw.Z, 'Z');
  errors.push(...X.errors, ...Y.errors, ...Z.errors);

  const { relation: R, errors: Rerrors } = normalizePairs(raw.R, X, Y, 'R');
  const { relation: S, errors: Serrors } = normalizePairs(raw.S, Y, Z, 'S');
  errors.push(...Rerrors, ...Serrors);

  const options = raw.options.map((option, idx) => {
    if (!isPairArray(option.relation)) {
      errors.push(`Option ${option.id || idx + 1} relation must be a 2-element array list.`);
      return { id: option.id, relation: R };
    }
    const { relation: optRel, errors: optErrors } = normalizePairs(
      option.relation,
      X,
      Z,
      `option ${option.id}`
    );
    errors.push(...optErrors);
    return { id: option.id, relation: optRel };
  });

  if (errors.length) return { ok: false, errors };

  if (!options.some((opt) => opt.id === raw.correctOptionId)) {
    errors.push('"correctOptionId" does not match any option id.');
    return { ok: false, errors };
  }

  const composition = composeRelations(R, S);
  const markedOption = options.find((opt) => opt.id === raw.correctOptionId);
  if (markedOption && markedOption.relation.pairSet.size !== composition.pairSet.size) {
    warnings.push('Marked correct option does not match the computed composition.');
  } else if (markedOption) {
    for (const key of composition.pairSet) {
      if (!markedOption.relation.pairSet.has(key)) {
        warnings.push('Marked correct option does not match the computed composition.');
        break;
      }
    }
  }

  return {
    ok: true,
    data: {
      family: 'composition',
      submode: 'multiple-choice',
      X: X.nodes,
      Y: Y.nodes,
      Z: Z.nodes,
      R,
      S,
      correctOptionId: raw.correctOptionId,
      options,
      prompt: ensureString(raw.prompt, 'Choose the correct composition S ∘ R')
    },
    warnings
  };
};

const validateCompositionReview = (raw: CompositionReviewInput): ParseResult<NormalizedCompositionReviewInput> => {
  const base = validateCompositionConstruct({
    family: 'composition',
    submode: 'construct',
    X: raw.X,
    Y: raw.Y,
    Z: raw.Z,
    R: raw.R,
    S: raw.S
  } as CompositionConstructInput);
  if (!base.ok) return base;
  return {
    ok: true,
    data: {
      family: 'composition',
      submode: 'review',
      X: base.data.X,
      Y: base.data.Y,
      Z: base.data.Z,
      R: base.data.R,
      S: base.data.S
    },
    warnings: base.warnings
  };
};

const validateStructuresTrueFalse = (raw: StructuresTrueFalseInput): ParseResult<NormalizedStructuresTrueFalseInput> => {
  const errors: string[] = [];
  if (!isLabelArray(raw.set)) errors.push('"set" must be an array of strings or numbers.');
  if (!isPairArray(raw.relation)) errors.push('"relation" must be an array of 2-element arrays.');

  if (errors.length) return { ok: false, errors };

  const normalizedSet = normalizeSet(raw.set, 'set');
  errors.push(...normalizedSet.errors);

  const { relation, errors: relationErrors } = normalizePairs(
    raw.relation,
    normalizedSet,
    normalizedSet,
    'relation'
  );
  errors.push(...relationErrors);

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    data: {
      family: 'structures',
      submode: 'true-false',
      nodes: normalizedSet.nodes,
      relation,
      askAboutSquaredRelation: ensureBoolean(raw.askAboutSquaredRelation, false),
      properties: ensureProperties(raw.properties, defaultProps),
      squaredProperties: ensureProperties(raw.squaredProperties, [
        'reflexive',
        'transitive',
        'symmetric',
        'antisymmetric',
        'irreflexive'
      ]),
      layoutPreset: ensureStructurePreset(raw.layoutPreset, 'polygon'),
      seed: ensureNumber(raw.seed, 1)
    },
    warnings: []
  };
};

const validateStructuresMultipleChoice = (
  raw: StructuresMultipleChoiceInput
): ParseResult<NormalizedStructuresMultipleChoiceInput> => {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!isLabelArray(raw.set)) errors.push('"set" must be an array of strings or numbers.');
  if (!isPairArray(raw.relation)) errors.push('"relation" must be an array of 2-element arrays.');
  if (!raw.correctOptionId || typeof raw.correctOptionId !== 'string') {
    errors.push('"correctOptionId" must be a string.');
  }
  if (!isOptionArray(raw.options)) errors.push('"options" must be an array of {id, relation}.');

  if (errors.length) return { ok: false, errors };

  const normalizedSet = normalizeSet(raw.set, 'set');
  errors.push(...normalizedSet.errors);

  const { relation, errors: relationErrors } = normalizePairs(
    raw.relation,
    normalizedSet,
    normalizedSet,
    'relation'
  );
  errors.push(...relationErrors);

  const options = raw.options.map((option, idx) => {
    if (!isPairArray(option.relation)) {
      errors.push(`Option ${option.id || idx + 1} relation must be a 2-element array list.`);
      return { id: option.id, relation };
    }
    const { relation: optRel, errors: optErrors } = normalizePairs(
      option.relation,
      normalizedSet,
      normalizedSet,
      `option ${option.id}`
    );
    errors.push(...optErrors);
    return { id: option.id, relation: optRel };
  });

  if (errors.length) return { ok: false, errors };

  if (!options.some((opt) => opt.id === raw.correctOptionId)) {
    errors.push('"correctOptionId" does not match any option id.');
    return { ok: false, errors };
  }

  if (raw.derivedTask === 'square-relation') {
    const squared = composeRelations(relation, relation);
    const markedOption = options.find((opt) => opt.id === raw.correctOptionId);
    if (markedOption && markedOption.relation.pairSet.size !== squared.pairSet.size) {
      warnings.push('Marked correct option does not match the computed squared relation.');
    } else if (markedOption) {
      for (const key of squared.pairSet) {
        if (!markedOption.relation.pairSet.has(key)) {
          warnings.push('Marked correct option does not match the computed squared relation.');
          break;
        }
      }
    }
  }

  return {
    ok: true,
    data: {
      family: 'structures',
      submode: 'multiple-choice',
      nodes: normalizedSet.nodes,
      relation,
      correctOptionId: raw.correctOptionId,
      options,
      prompt: ensureString(raw.prompt, 'Choose the correct option.'),
      derivedTask: raw.derivedTask === 'square-relation' ? 'square-relation' : 'none',
      layoutPreset: ensureStructurePreset(raw.layoutPreset, 'polygon'),
      seed: ensureNumber(raw.seed, 1)
    },
    warnings
  };
};

const validateStructuresReview = (raw: StructuresReviewInput): ParseResult<NormalizedStructuresReviewInput> => {
  const base = validateStructuresTrueFalse({
    family: 'structures',
    submode: 'true-false',
    set: raw.set,
    relation: raw.relation,
    askAboutSquaredRelation: raw.showSquaredRelation,
    layoutPreset: raw.layoutPreset,
    seed: raw.seed
  } as StructuresTrueFalseInput);
  if (!base.ok) return base;
  return {
    ok: true,
    data: {
      family: 'structures',
      submode: 'review',
      nodes: base.data.nodes,
      relation: base.data.relation,
      showSquaredRelation: ensureBoolean(raw.showSquaredRelation, false),
      layoutPreset: base.data.layoutPreset,
      seed: base.data.seed
    },
    warnings: base.warnings
  };
};
