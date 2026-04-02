import { describe, it, expect } from 'vitest';
import { applyDecisions, filterHallucinatedSuggestions } from './ai.service';

describe('applyDecisions', () => {
  const text = 'The cat sat on the mat. The dog barked loudly. The bird flew away.';

  it('replaces approved suggestion', () => {
    const decisions = [
      { action: 'approve', original: 'The cat sat on the mat.', proposed: 'The cat lounged on the mat.' },
    ];
    const result = applyDecisions(text, decisions);
    expect(result).toBe('The cat lounged on the mat. The dog barked loudly. The bird flew away.');
  });

  it('ignores rejected suggestions', () => {
    const decisions = [
      { action: 'reject', original: 'The cat sat on the mat.', proposed: 'The cat lounged on the mat.' },
    ];
    const result = applyDecisions(text, decisions);
    expect(result).toBe(text);
  });

  it('is idempotent — applying twice yields same result as once', () => {
    const decisions = [
      { action: 'approve', original: 'The cat sat on the mat.', proposed: 'The cat lounged on the mat.' },
    ];
    const first = applyDecisions(text, decisions);
    const second = applyDecisions(first, decisions);
    expect(second).toBe(first);
  });

  it('handles original not found in text gracefully', () => {
    const decisions = [
      { action: 'approve', original: 'This sentence does not exist.', proposed: 'Replacement.' },
    ];
    const result = applyDecisions(text, decisions);
    expect(result).toBe(text);
  });
});

describe('filterHallucinatedSuggestions', () => {
  const text = 'The cat sat on the mat. The dog barked loudly.';

  const makeSuggestion = (sid: string, original: string) => ({
    sid,
    original,
    proposed: 'improved version',
    rationale: 'because',
  });

  it('keeps suggestions whose original exists verbatim in the text', () => {
    const suggestions = [makeSuggestion('s1', 'The cat sat on the mat.')];
    const result = filterHallucinatedSuggestions(text, suggestions);
    expect(result).toHaveLength(1);
    expect(result[0].sid).toBe('s1');
  });

  it('removes suggestions with hallucinated original text', () => {
    const suggestions = [
      makeSuggestion('s1', 'He ran fast through the forest.'),
      makeSuggestion('s2', 'The cat sat on the mat.'),
    ];
    const result = filterHallucinatedSuggestions(text, suggestions);
    expect(result).toHaveLength(1);
    expect(result[0].sid).toBe('s2');
  });

  it('returns empty array when all suggestions are hallucinated', () => {
    const suggestions = [
      makeSuggestion('s1', 'This does not exist.'),
      makeSuggestion('s2', 'Neither does this.'),
    ];
    const result = filterHallucinatedSuggestions(text, suggestions);
    expect(result).toHaveLength(0);
  });

  it('returns empty array for gibberish input with hallucinated suggestions', () => {
    const suggestions = [
      makeSuggestion('s1', 'He ran fast through the forest.'),
    ];
    const result = filterHallucinatedSuggestions('asdjnasjldnasld', suggestions);
    expect(result).toHaveLength(0);
  });
});
