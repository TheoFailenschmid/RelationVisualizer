import type { ParseResult, NormalizedInput } from './types';
import { validateInput } from './validate';

export const parseInput = (text: string): ParseResult<NormalizedInput> => {
  try {
    const raw = JSON.parse(text);
    return validateInput(raw);
  } catch (error) {
    return { ok: false, errors: ['Invalid JSON syntax.'] };
  }
};

export * from './types';
