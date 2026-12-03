import { describe, expect, it } from 'vitest';
import { analyzeRequest } from './analyzer';

describe('analyzeRequest', () => {
  it('flags vague terms and missing decisions for "Build a modern website quickly"', () => {
    const result = analyzeRequest('Build a modern website quickly');

    expect(result.originalRequest).toBe('Build a modern website quickly');
    expect(result.clarityLabel).toBe('Needs Clarification');
    expect(result.clarityScore).toBeLessThan(42);

    const unclearQuotes = result.auditItems
      .filter((i) => i.status === 'unclear')
      .map((i) => i.quote?.toLowerCase());
    expect(unclearQuotes).toContain('modern');
    expect(unclearQuotes).toContain('quickly');

    const confirmedQuotes = result.auditItems
      .filter((i) => i.status === 'confirmed')
      .map((i) => i.quote?.toLowerCase());
    expect(confirmedQuotes).toContain('website');

    const missingCount = result.auditItems.filter((i) => i.status === 'missing').length;
    expect(missingCount).toBeGreaterThanOrEqual(5);

    const pagesField = result.briefFields.find((f) => f.id === 'field-pages-scope');
    expect(pagesField?.isTbc).toBe(true);
    expect(pagesField?.value).toContain('To be confirmed');

    expect(result.questions.length).toBeGreaterThan(0);
    expect(result.questions[0].priority).toBe('high');
  });

  it('extracts confirmed deliverables, dates, budgets, tech, and ownership without inventing facts', () => {
    const input =
      'Build a 3-page portfolio website in React and Tailwind CSS (Home, Projects, Contact). Our designer has Figma mockups ready and we will provide all copy. Launch deadline is June 30, fixed budget of $3,000. Acceptance criteria: passes Lighthouse accessibility >= 90 and includes two rounds of revisions.';
    const result = analyzeRequest(input);

    expect(result.clarityScore).toBeGreaterThanOrEqual(72);
    expect(result.clarityLabel).toBe('Ready to Scope');

    const confirmed = result.auditItems.filter((i) => i.status === 'confirmed');
    expect(confirmed.some((i) => /3-page/i.test(i.quote || ''))).toBe(true);
    expect(confirmed.some((i) => /React/i.test(i.quote || ''))).toBe(true);
    expect(confirmed.some((i) => /\$3,000/i.test(i.quote || ''))).toBe(true);

    const timelineField = result.briefFields.find((f) => f.id === 'field-timeline');
    expect(timelineField?.isTbc).toBe(false);
    expect(timelineField?.value).toMatch(/June 30/i);
  });

  it('produces non-overlapping spans that reconstruct the exact original request', () => {
    const input =
      'Hi team, we need a 5-page marketing website built in Next.js with a contact form and Stripe checkout. We want to launch by May 15. Keep it sleek and mobile-friendly.';
    const result = analyzeRequest(input);

    const reconstructed = result.spans.map((s) => s.text).join('');
    expect(reconstructed).toBe(input);
  });

  it('handles non-USD budgets and vague comparative references cleanly', () => {
    const input =
      'Looking for a mobile app similar to Linear with user login and dark mode. Budget is around €2,500 and we need it ASAP.';
    const result = analyzeRequest(input);

    const unclearQuotes = result.auditItems
      .filter((i) => i.status === 'unclear')
      .map((i) => i.quote?.toLowerCase());
    expect(unclearQuotes).toContain('similar to linear');
    expect(unclearQuotes).toContain('asap');

    const confirmedQuotes = result.auditItems
      .filter((i) => i.status === 'confirmed')
      .map((i) => i.quote?.toLowerCase());
    expect(confirmedQuotes).toContain('mobile app');
    expect(confirmedQuotes).toContain('user login');
    expect(confirmedQuotes).toContain('dark mode');
  });

  it('handles whitespace-only or punctuation-only input safely without crashing', () => {
    const result = analyzeRequest('   ???   ');
    expect(result.originalRequest).toBe('???');
    expect(result.spans.map((s) => s.text).join('')).toBe('???');
    expect(result.clarityLabel).toBe('Needs Clarification');
    expect(result.briefFields.every((f) => f.isTbc)).toBe(true);
  });
});
