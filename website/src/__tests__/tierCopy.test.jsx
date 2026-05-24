import { renderHook } from '@testing-library/react';
import '../i18n/index.js'; // initialise i18next with bundled translations
import { useTierCopy } from '../i18n/tiers.js';

describe('useTierCopy', () => {
  it.each([
    ['free', 'Spark'],
    ['individual', 'Pulse'],
    ['family', 'Constellation'],
  ])('returns short label for %s', (id, expectedShort) => {
    const { result } = renderHook(() => useTierCopy(id));
    expect(result.current.short).toBe(expectedShort);
    expect(result.current.name).toMatch(/CarePlus/);
    expect(result.current.tagline.length).toBeGreaterThan(0);
  });
});
