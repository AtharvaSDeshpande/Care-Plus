import { renderHook, act } from '@testing-library/react';
import { SubscriptionProvider, useSubscription, TIERS } from '../contexts/SubscriptionContext.jsx';

describe('SubscriptionContext', () => {
  beforeEach(() => localStorage.clear());

  it('defaults to free tier', () => {
    const { result } = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    expect(result.current.tier).toBe('free');
    expect(result.current.meta.id).toBe('free');
  });

  it('hasFeature reflects tier capabilities', () => {
    const { result } = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    expect(result.current.hasFeature('daily-spark')).toBe(true);
    expect(result.current.hasFeature('forge')).toBe(false);
    act(() => result.current.setTier('individual'));
    expect(result.current.hasFeature('forge')).toBe(true);
    expect(result.current.hasFeature('family-hub')).toBe(false);
  });

  it('hasTierAtLeast compares the rank ladder', () => {
    const { result } = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    act(() => result.current.setTier('individual'));
    expect(result.current.hasTierAtLeast('free')).toBe(true);
    expect(result.current.hasTierAtLeast('individual')).toBe(true);
    expect(result.current.hasTierAtLeast('family')).toBe(false);
    act(() => result.current.setTier('family'));
    expect(result.current.hasTierAtLeast('family')).toBe(true);
  });

  it('canUpgradeTo points at the next tier and null at family', () => {
    const { result } = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    expect(result.current.canUpgradeTo()?.id).toBe('individual');
    act(() => result.current.setTier('individual'));
    expect(result.current.canUpgradeTo()?.id).toBe('family');
    act(() => result.current.setTier('family'));
    expect(result.current.canUpgradeTo()).toBe(null);
  });

  it('persists the tier across remounts (via localStorage)', () => {
    const first = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    act(() => first.result.current.setTier('family'));
    first.unmount();
    const second = renderHook(() => useSubscription(), { wrapper: SubscriptionProvider });
    expect(second.result.current.tier).toBe('family');
  });

  it('exposes the canonical tier registry', () => {
    expect(Object.keys(TIERS).sort()).toEqual(['family', 'free', 'individual']);
    expect(TIERS.family.members).toBe(4);
  });
});
