import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'careplus:tier';

/**
 * Tier registry.
 *
 * Visible names + taglines live in `assets/lang/*.json` under `tiers.{id}.*` —
 * call `useTierMeta(tier)` (or read `t('tiers.<id>.name')`) to render localised
 * copy. We keep only the colour palette, price, icon, feature flags and member
 * count here so the context stays language-agnostic.
 */
export const TIERS = {
  free: {
    id: 'free',
    priceMonthly: 0,
    priceYearly: 0,
    color: '#546e7a',
    accent: 'rgba(84,110,122,0.12)',
    icon: 'AutoAwesomeRounded',
    members: 1,
    features: [
      'daily-spark',
      'journal',
      'pay-as-you-go',
      'foresight-preview',
      'lab-translate-preview',
      'basic-vitals',
    ],
  },
  individual: {
    id: 'individual',
    priceMonthly: 999,
    priceYearly: 9999,
    color: '#00796b',
    accent: 'rgba(0,121,107,0.12)',
    icon: 'BoltRounded',
    members: 1,
    features: [
      'daily-spark',
      'journal',
      'forge',
      'plate',
      'foresight',
      'lab-translate',
      'unlimited-consults',
      'streak-freeze',
      'priority-night-visits',
    ],
  },
  family: {
    id: 'family',
    priceMonthly: 2499,
    priceYearly: 24999,
    color: '#5e35b1',
    accent: 'rgba(94,53,177,0.12)',
    icon: 'GroupsRounded',
    members: 4,
    features: [
      'daily-spark',
      'journal',
      'forge',
      'plate',
      'foresight',
      'lab-translate',
      'unlimited-consults',
      'streak-freeze',
      'priority-night-visits',
      'family-hub',
      'constellation-quest',
      'parent-care',
      'family-foresight',
      'emergency-qr',
    ],
  },
};

export const TIER_ORDER = ['free', 'individual', 'family'];

const TIER_RANK = TIER_ORDER.reduce((acc, id, idx) => {
  acc[id] = idx;
  return acc;
}, {});

const SubscriptionContext = createContext({
  tier: 'free',
  meta: TIERS.free,
  setTier: () => {},
  hasFeature: () => false,
  hasTierAtLeast: () => false,
  canUpgradeTo: () => null,
});

const readPersistedTier = () => {
  if (typeof window === 'undefined') return 'free';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && TIERS[stored]) return stored;
  } catch (_) {
    // localStorage may be unavailable (e.g. private mode); fall through to default
  }
  return 'free';
};

export const SubscriptionProvider = ({ children }) => {
  const [tier, setTierState] = useState(readPersistedTier);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, tier);
    } catch (_) {
      // ignore — see readPersistedTier
    }
  }, [tier]);

  const value = useMemo(() => {
    const meta = TIERS[tier] || TIERS.free;
    const currentRank = TIER_RANK[tier] ?? 0;
    return {
      tier,
      meta,
      setTier: (next) => {
        if (TIERS[next]) setTierState(next);
      },
      hasFeature: (feature) => meta.features.includes(feature),
      hasTierAtLeast: (required) => currentRank >= (TIER_RANK[required] ?? 0),
      canUpgradeTo: () => {
        if (currentRank >= TIER_ORDER.length - 1) return null;
        return TIERS[TIER_ORDER[currentRank + 1]];
      },
    };
  }, [tier]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => useContext(SubscriptionContext);
