import { useTranslation } from 'react-i18next';

/**
 * Returns localised copy for a tier — name, short label, tagline — so we never
 * duplicate strings between the SubscriptionContext (palette + features only)
 * and `assets/lang/*.json`.
 */
export const useTierCopy = (tierId) => {
  const { t } = useTranslation();
  return {
    name: t(`tiers.${tierId}.name`),
    short: t(`tiers.${tierId}.short`),
    tagline: t(`tiers.${tierId}.tagline`),
  };
};
