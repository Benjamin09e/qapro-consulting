import { describe, expect, it } from 'vitest';
import {
  QUALIOPI_INDICATORS_SEED,
  computeSelfAssessmentScore,
  slugify,
} from './index';

describe('Qualiopi & shared utils', () => {
  it('contains all 33 Qualiopi indicators', () => {
    expect(QUALIOPI_INDICATORS_SEED).toHaveLength(33);
  });

  it('computes self-assessment score accurately', () => {
    const { overallScore, byCriterion } = computeSelfAssessmentScore({
      '1': 'yes',
      '2': 'partial',
      '3': 'no',
    });
    expect(byCriterion[0]?.score).toBe(50);
    expect(overallScore).toBe(50);
  });

  it('slugifies French titles', () => {
    expect(slugify('Automaticien Playwright / TypeScript (H/F)')).toBe(
      'automaticien-playwright-typescript-h-f',
    );
  });
});
