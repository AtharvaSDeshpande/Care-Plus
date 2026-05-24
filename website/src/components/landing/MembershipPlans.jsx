import { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Stack,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';

import { useSubscription, TIERS, TIER_ORDER } from '../../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../../i18n/tiers.js';

const TIER_ICONS = {
  AutoAwesomeRounded: AutoAwesomeRoundedIcon,
  BoltRounded: BoltRoundedIcon,
  GroupsRounded: GroupsRoundedIcon,
};

const formatINR = (n) => `₹ ${n.toLocaleString('en-IN')}`;

const TierCard = ({ tierId, freq, isCurrent, onSelect }) => {
  const { t } = useTranslation();
  const meta = TIERS[tierId];
  const copy = useTierCopy(tierId);
  const Icon = TIER_ICONS[meta.icon] || BoltRoundedIcon;
  const primary = tierId === 'individual';

  const display = (() => {
    if (meta.priceMonthly === 0) {
      return { price: '₹ 0', cadence: t('landing.membership.noPaymentNote') ? 'forever' : '', sub: t('landing.membership.noPaymentNote') };
    }
    if (freq === 'monthly') {
      return { price: formatINR(meta.priceMonthly), cadence: '/ month', sub: 'Billed monthly' };
    }
    return {
      price: formatINR(Math.round(meta.priceYearly / 12)),
      cadence: '/ month',
      sub: `${formatINR(meta.priceYearly)} billed yearly`,
    };
  })();

  const ctaLabel = isCurrent
    ? t('landing.membership.current')
    : t('landing.membership.switchTo', { tier: copy.short });

  const perks = t(`landing.membership.perks.${tierId}`, { returnObjects: true }) || [];

  return (
    <Card
      sx={{
        height: '100%',
        position: 'relative',
        background: primary
          ? `linear-gradient(150deg, ${meta.color} 0%, #003d35 100%)`
          : 'white',
        color: primary ? 'white' : 'inherit',
        transform: primary ? { md: 'translateY(-10px)' } : 'none',
        boxShadow: primary ? `0 24px 60px -24px ${meta.color}88` : undefined,
        border: isCurrent && !primary ? `2px solid ${meta.color}` : undefined,
      }}
    >
      {primary && (
        <Chip
          icon={<StarRoundedIcon sx={{ color: '#a7ffeb !important' }} />}
          label={t('common.perks.mostChosen')}
          size="small"
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'rgba(255,255,255,0.16)',
            color: 'white',
            fontWeight: 700,
          }}
        />
      )}
      {isCurrent && !primary && (
        <Chip
          label={t('common.perks.yourPlan')}
          size="small"
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: meta.accent,
            color: meta.color,
            fontWeight: 700,
          }}
        />
      )}
      <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1.4 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              background: primary ? 'rgba(255,255,255,0.16)' : meta.accent,
              color: primary ? 'white' : meta.color,
            }}
          >
            <Icon />
          </Box>
          <Box>
            <Typography variant="overline" sx={{ opacity: primary ? 0.84 : 0.62 }}>
              {copy.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: primary ? 0.84 : 0.7, lineHeight: 1.2 }}>
              {copy.tagline}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 2 }}>
          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              fontSize: { xs: '2.1rem', md: '2.5rem' },
              lineHeight: 1,
            }}
          >
            {display.price}
          </Typography>
          <Typography
            variant="body2"
            sx={{ opacity: primary ? 0.82 : 0.62, fontWeight: 500 }}
          >
            {display.cadence}
          </Typography>
        </Stack>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 0.4,
            color: primary ? 'rgba(255,255,255,0.78)' : 'text.secondary',
          }}
        >
          {display.sub}
        </Typography>

        {tierId !== 'free' && (
          <Chip
            label={t('landing.membership.trialChip')}
            size="small"
            sx={{
              mt: 2,
              background: primary ? 'rgba(255,255,255,0.16)' : meta.accent,
              color: primary ? 'white' : meta.color,
              fontWeight: 700,
            }}
          />
        )}

        <Divider
          sx={{
            my: 2.5,
            borderColor: primary ? 'rgba(255,255,255,0.18)' : undefined,
          }}
        />

        <Stack spacing={1.2}>
          {perks.map((perk) => (
            <Stack key={perk} direction="row" spacing={1.2} alignItems="flex-start">
              <CheckRoundedIcon
                fontSize="small"
                sx={{ mt: 0.2, color: primary ? '#a7ffeb' : meta.color }}
              />
              <Typography
                variant="body2"
                sx={{
                  color: primary ? 'rgba(255,255,255,0.92)' : 'text.primary',
                  lineHeight: 1.5,
                }}
              >
                {perk}
              </Typography>
            </Stack>
          ))}
        </Stack>

        <Button
          fullWidth
          size="large"
          variant={primary ? 'contained' : 'outlined'}
          onClick={() => onSelect(tierId)}
          disabled={isCurrent}
          sx={{
            mt: 3,
            background: primary ? '#ffffff' : undefined,
            color: meta.color,
            borderColor: primary ? 'transparent' : meta.color,
            '&:hover': {
              background: primary ? '#e0f2f1' : meta.accent,
            },
            '&.Mui-disabled': {
              background: primary ? 'rgba(255,255,255,0.6)' : undefined,
              color: meta.color,
              opacity: 0.7,
            },
          }}
        >
          {ctaLabel}
        </Button>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 1.4,
            textAlign: 'center',
            color: primary ? 'rgba(255,255,255,0.78)' : 'text.secondary',
          }}
        >
          {tierId === 'free'
            ? t('landing.membership.noPaymentNote')
            : t('landing.membership.moneyBackNote')}
        </Typography>
      </CardContent>
    </Card>
  );
};

export const MembershipPlans = () => {
  const { t } = useTranslation();
  const [freq, setFreq] = useState('monthly');
  const { tier, setTier } = useSubscription();

  const frequencies = [
    { value: 'monthly', label: t('landing.membership.monthly') },
    { value: 'yearly', label: t('landing.membership.yearly') },
  ];

  return (
    <Box id="plans" sx={{ py: { xs: 8, md: 12 }, background: '#ffffff' }}>
      <Container maxWidth="lg">
        <Stack alignItems="center" spacing={1.4} sx={{ textAlign: 'center', mb: { xs: 3, md: 5 } }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            {t('landing.membership.eyebrow')}
          </Typography>
          <Typography
            variant="h2"
            sx={{ color: 'secondary.main', maxWidth: 760, fontSize: { xs: '1.8rem', md: '2.4rem' } }}
          >
            {t('landing.membership.title')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 580 }}>
            {t('landing.membership.subtitle')}
          </Typography>
          <ToggleButtonGroup
            value={freq}
            exclusive
            size="small"
            onChange={(_, v) => v && setFreq(v)}
            sx={{
              mt: 2,
              background: 'rgba(236,239,241,0.55)',
              borderRadius: 999,
              p: 0.4,
              '& .MuiToggleButton-root': {
                border: 'none',
                borderRadius: 999,
                px: 2.4,
                py: 0.8,
                fontWeight: 600,
                color: 'text.secondary',
                '&.Mui-selected': {
                  background: 'white',
                  color: 'primary.dark',
                  boxShadow: '0 4px 14px -8px rgba(38,50,56,0.3)',
                },
              },
            }}
          >
            {frequencies.map((f) => (
              <ToggleButton key={f.value} value={f.value}>
                {f.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <Grid container spacing={2.5} alignItems="stretch" justifyContent="center">
          {TIER_ORDER.map((tierId) => (
            <Grid item xs={12} md={4} key={tierId}>
              <TierCard
                tierId={tierId}
                freq={freq}
                isCurrent={tier === tierId}
                onSelect={setTier}
              />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};
