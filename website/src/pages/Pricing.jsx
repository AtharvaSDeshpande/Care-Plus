import { Container, Box, Grid, Card, CardContent, Stack, Typography, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { TierBadge } from '../components/common/TierBadge.jsx';
import { MembershipPlans } from '../components/landing/MembershipPlans.jsx';
import { FAQ } from '../components/landing/FAQ.jsx';
import { useSubscription, TIERS, TIER_ORDER } from '../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../i18n/tiers.js';

/**
 * Feature comparison matrix.
 *
 * Values are kept here (not in lang JSON) because:
 *  - they're mostly numbers + booleans, not translatable copy
 *  - the human label per row IS translatable, so it lives in en.json under
 *    `pages.pricing.features.<key>` — we look it up by key at render time
 */
const FEATURE_ROWS = [
  { key: 'spark',         free: true,        individual: true,           family: true },
  { key: 'journal',       free: true,        individual: true,           family: true },
  { key: 'payg',          free: 'perVisit',  individual: 'included',     family: 'included' },
  { key: 'clinicPricing', free: true,        individual: true,           family: true },
  { key: 'vault',         free: true,        individual: true,           family: true },
  { key: 'consults',      free: 'paygRange', individual: 'unlimited',    family: 'unlimitedAll' },
  { key: 'forge',         free: false,       individual: true,           family: true },
  { key: 'plate',         free: false,       individual: true,           family: true },
  { key: 'foresight',     free: 'preview',   individual: 'full',         family: 'fullFamily' },
  { key: 'translate',     free: 'preview',   individual: true,           family: true },
  { key: 'freezes',       free: false,       individual: '2pm',          family: '4pmpm' },
  { key: 'priorityNight', free: false,       individual: true,           family: true },
  { key: 'members',       free: 'justYou',   individual: 'justYou',      family: 'upTo4' },
  { key: 'quest',         free: false,       individual: false,          family: true },
  { key: 'parentCare',    free: false,       individual: false,          family: true },
  { key: 'qr',            free: false,       individual: false,          family: true },
  { key: 'vaccines',      free: false,       individual: false,          family: true },
  { key: 'moneyBack',     free: 'dash',      individual: '14days',       family: '14days' },
];

const CellValue = ({ value, accent, t }) => {
  if (value === true) {
    return <CheckCircleRoundedIcon sx={{ color: accent, fontSize: 22 }} />;
  }
  if (value === false) {
    return <CancelRoundedIcon sx={{ color: 'text.disabled', fontSize: 22 }} />;
  }
  return (
    <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main' }}>
      {t(`pages.pricing.values.${value}`)}
    </Typography>
  );
};

const TierColumnChip = ({ tierId }) => {
  const copy = useTierCopy(tierId);
  const meta = TIERS[tierId];
  return (
    <Chip
      label={copy.short}
      size="small"
      sx={{
        background: meta.accent,
        color: meta.color,
        fontWeight: 700,
      }}
    />
  );
};

export default function Pricing() {
  const { t } = useTranslation();
  const { tier } = useSubscription();

  return (
    <Box sx={{ background: '#ffffff' }}>
      <Container maxWidth="xl" sx={{ pt: { xs: 4, md: 5 }, pb: 1, px: { xs: 2, md: 4 } }}>
        <SectionHeader
          eyebrow={t('pages.pricing.eyebrow')}
          title={t('pages.pricing.title')}
          description={t('pages.pricing.description')}
          action={
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="caption" color="text.secondary">
                {t('pages.pricing.yourPlanLabel')}
              </Typography>
              <TierBadge tier={tier} />
            </Stack>
          }
        />
      </Container>

      <MembershipPlans />

      <Box sx={{ py: { xs: 6, md: 10 }, background: '#f5f7f8' }}>
        <Container maxWidth="lg">
          <Stack alignItems="center" spacing={1.4} sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="overline" sx={{ color: 'primary.main' }}>
              {t('pages.pricing.compareEyebrow')}
            </Typography>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: '1.7rem', md: '2.1rem' }, color: 'secondary.main' }}
            >
              {t('pages.pricing.compareTitle')}
            </Typography>
          </Stack>
          <Card>
            <CardContent sx={{ p: 0, overflowX: 'auto' }}>
              <Box sx={{ minWidth: 720 }}>
                <Grid
                  container
                  sx={{
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    background: 'rgba(236,239,241,0.4)',
                    py: 1.6,
                    px: { xs: 2, md: 3 },
                  }}
                >
                  <Grid item xs={4.5}>
                    <Typography variant="overline" color="text.secondary">
                      {t('pages.pricing.feature')}
                    </Typography>
                  </Grid>
                  {TIER_ORDER.map((tierId) => (
                    <Grid item xs={2.5} key={tierId} sx={{ textAlign: 'center' }}>
                      <TierColumnChip tierId={tierId} />
                    </Grid>
                  ))}
                </Grid>
                {FEATURE_ROWS.map((row, idx) => (
                  <Grid
                    container
                    key={row.key}
                    alignItems="center"
                    sx={{
                      py: 1.4,
                      px: { xs: 2, md: 3 },
                      borderBottom: idx === FEATURE_ROWS.length - 1 ? 'none' : '1px solid',
                      borderColor: 'divider',
                      '&:hover': { background: 'rgba(236,239,241,0.3)' },
                    }}
                  >
                    <Grid item xs={4.5}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {t(`pages.pricing.features.${row.key}`)}
                      </Typography>
                    </Grid>
                    {TIER_ORDER.map((tierId) => (
                      <Grid item xs={2.5} key={tierId} sx={{ textAlign: 'center' }}>
                        <CellValue value={row[tierId]} accent={TIERS[tierId].color} t={t} />
                      </Grid>
                    ))}
                  </Grid>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>

      <FAQ />
    </Box>
  );
}
