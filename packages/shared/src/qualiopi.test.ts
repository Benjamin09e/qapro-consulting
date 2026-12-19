import { describe, expect, it } from 'vitest';
import {
  QUALIOPI_INDICATORS_SEED,
  applicationCreateSchema,
  computeSelfAssessmentScore,
  escapeCsvCell,
  escapeRegex,
  jobCreateSchema,
  siteAuditCreateSchema,
  slugify,
} from './index';

describe('Qualiopi & shared utils', () => {
  it('contains all 33 Qualiopi indicators', () => {
    expect(QUALIOPI_INDICATORS_SEED).toHaveLength(33);
  });

  it('computes self-assessment score accurately and excludes NA-only criteria', () => {
    const { overallScore, byCriterion } = computeSelfAssessmentScore({
      '1': 'yes',
      '2': 'partial',
      '3': 'no',
      '13': 'na',
    });
    expect(byCriterion[0]?.score).toBe(50);
    expect(byCriterion[2]?.applicable).toBe(0);
    expect(overallScore).toBe(50);
  });

  it('slugifies French titles', () => {
    expect(slugify('Automaticien Playwright / TypeScript (H/F)')).toBe(
      'automaticien-playwright-typescript-h-f',
    );
  });

  it('neutralizes CSV formula injection', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell('normal text')).toBe('normal text');
  });

  it('escapes regex metacharacters safely', () => {
    expect(escapeRegex('C++ / [QA] (Paris)')).toBe('C\\+\\+ / \\[QA\\] \\(Paris\\)');
  });

  it('allows empty optional tjmExpected in applications', () => {
    const parsed = applicationCreateSchema.parse({
      fullName: 'Alice Martin',
      email: 'alice@example.fr',
      tjmExpected: '',
      rgpdConsent: true,
    });
    expect(parsed.tjmExpected).toBeUndefined();
  });

  it('rejects job where tjmMax < tjmMin', () => {
    const res = jobCreateSchema.safeParse({
      title: 'Test Lead QA',
      description: 'Description suffisamment longue pour la validation.',
      skills: ['Playwright'],
      duration: '6to12m',
      location: 'Paris',
      mode: 'hybrid',
      tjmMin: 700,
      tjmMax: 500,
    });
    expect(res.success).toBe(false);
  });

  it('rejects non-http(s) URLs in site audit requests', () => {
    const res = siteAuditCreateSchema.safeParse({
      organizationName: 'CFA Test',
      websiteUrl: 'javascript:alert(1)',
      email: 'dir@cfa.fr',
      rgpdConsent: true,
    });
    expect(res.success).toBe(false);
  });
});
