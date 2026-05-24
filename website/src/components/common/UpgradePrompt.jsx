import { Card, CardContent, Stack, Box, Typography, Button, Chip } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

import { useSubscription, TIERS } from '../../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../../i18n/tiers.js';

const TIER_ICONS = {
  AutoAwesomeRounded: AutoAwesomeRoundedIcon,
  BoltRounded: BoltRoundedIcon,
  GroupsRounded: GroupsRoundedIcon,
};

const formatINR = (n) => `₹ ${n.toLocaleString('en-IN')}`;

/**
 * Shows a teaser lock card when the current tier doesn't include the feature.
 * Children render normally when the feature is available.
 */
export const UpgradePrompt = ({
  requires = 'individual',
  title,
  description,
  perks = [],
  ctaLabel,
  children,
  compact = false,
}) => {
  const { hasTierAtLeast } = useSubscription();
  const { t } = useTranslation();
  const requiredMeta = TIERS[requires] || TIERS.individual;
  const requiredCopy = useTierCopy(requiredMeta.id);

  if (hasTierAtLeast(requires)) return children;

  const Icon = TIER_ICONS[requiredMeta.icon] || BoltRoundedIcon;

  return (
    <Card
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(155deg, ${requiredMeta.color} 0%, #00332d 110%)`,
        color: 'white',
        border: 'none',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -80,
          top: -80,
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }}
      />
      <CardContent sx={{ p: { xs: 2.5, md: compact ? 2.5 : 3.5 }, position: 'relative' }}>
        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1.5 }}>
          <Chip
            icon={<LockRoundedIcon sx={{ fontSize: 14, color: 'white !important' }} />}
            label={t('upgrade.unlockWith', { tier: requiredCopy.short })}
            size="small"
            sx={{ background: 'rgba(255,255,255,0.18)', color: 'white', fontWeight: 700 }}
          />
          <Chip
            icon={<Icon sx={{ fontSize: 14, color: 'white !important' }} />}
            label={t('upgrade.perMonth', { price: formatINR(requiredMeta.priceMonthly) })}
            size="small"
            sx={{ background: 'rgba(255,255,255,0.18)', color: 'white', fontWeight: 700 }}
          />
        </Stack>
        <Typography
          sx={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontWeight: 700,
            fontSize: { xs: '1.4rem', md: compact ? '1.4rem' : '1.7rem' },
            lineHeight: 1.15,
            mb: 1,
          }}
        >
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', mb: 2 }}>
            {description}
          </Typography>
        )}
        {perks.length > 0 && (
          <Stack spacing={0.8} sx={{ mb: 2 }}>
            {perks.map((perk) => (
              <Stack key={perk} direction="row" spacing={1} alignItems="flex-start">
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    mt: '8px',
                    borderRadius: '50%',
                    background: '#a7ffeb',
                    flexShrink: 0,
                  }}
                />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)' }}>
                  {perk}
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2}>
          <Button
            component={RouterLink}
            to="/pricing"
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            sx={{
              background: '#ffffff',
              color: requiredMeta.color,
              fontWeight: 700,
              '&:hover': { background: '#e0f2f1' },
            }}
          >
            {ctaLabel || t('upgrade.tryFree', { tier: requiredCopy.short })}
          </Button>
          <Button
            component={RouterLink}
            to="/pricing"
            variant="text"
            sx={{
              color: 'rgba(255,255,255,0.86)',
              '&:hover': { background: 'rgba(255,255,255,0.08)' },
            }}
          >
            {t('upgrade.compare')}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};
