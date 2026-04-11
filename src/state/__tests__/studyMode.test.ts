import { describe, expect, it } from 'vitest';
import { defaultReveal } from '@/state/studyMode';

describe('study mode defaults', () => {
  it('hides solutions in practice', () => {
    expect(defaultReveal('practice')).toBe(false);
  });

  it('reveals solutions in review', () => {
    expect(defaultReveal('review')).toBe(true);
  });
});
