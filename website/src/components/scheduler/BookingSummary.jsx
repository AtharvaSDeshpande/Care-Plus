import { Card, CardContent, Stack, Typography, Box, Chip, Button, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import PaymentRoundedIcon from '@mui/icons-material/PaymentRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import SavingsRoundedIcon from '@mui/icons-material/SavingsRounded';
import { format } from 'date-fns';

import { useSubscription } from '../../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../../i18n/tiers.js';

const Row = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1.5} alignItems="flex-start">
    <Box sx={{ mt: 0.4, color: 'primary.main' }}>{icon}</Box>
    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'text.secondary',
        }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'secondary.main' }}>
        {value}
      </Typography>
    </Box>
  </Stack>
);

const formatINR = (n) => `₹ ${n.toLocaleString('en-IN')}`;

const VISIT_TYPE_ICON = {
  home: <HomeRoundedIcon fontSize="small" />,
  online: <VideoCallRoundedIcon fontSize="small" />,
  clinic: <LocalHospitalRoundedIcon fontSize="small" />,
};

export const BookingSummary = ({
  visitType = 'home',
  service,
  date,
  slot,
  profile,
  clinic,
  onConfirm,
  submitting,
  disabled,
}) => {
  const { t } = useTranslation();
  const { tier, hasFeature } = useSubscription();
  const pulseCopy = useTierCopy('individual');
  const currentCopy = useTierCopy(tier);

  const visitTypeLabel = t(`pages.book.visitLabel.${visitType}`);
  const whereLabel = t(`pages.book.summary.${visitType === 'online' ? 'how' : visitType === 'clinic' ? 'clinic' : 'where'}`);
  const cancelHelper = t(`pages.book.summary.cancel.${visitType}`);

  const consultsIncluded =
    hasFeature('unlimited-consults') && (service?.kind === 'doctor' || visitType === 'online');

  const buildWhereValue = () => {
    if (visitType === 'online') return t('pages.book.summary.videoCallNote');
    if (visitType === 'clinic') {
      if (!clinic) return t('pages.book.summary.pickService');
      return `${clinic.name} · ${clinic.address}`;
    }
    if (!profile) return '—';
    return `${profile.city} · ${t('pages.book.summary.concierge')}`;
  };

  // Plan-included consults take precedence over the zero-fee case so a
  // Lab-Sample pickup (priceFrom: 0) doesn't get mislabelled as "included in
  // your plan" — its tests are billed separately. The zero label clarifies
  // that the visit/pickup is free for everyone, not gated by a membership.
  const resolveFeeLabel = () => {
    if (!service) return { label: '—', color: 'secondary.main' };
    if (consultsIncluded) {
      return {
        label: t('pages.book.summary.included', { tier: currentCopy.name }),
        color: 'success.main',
      };
    }
    if (service.priceFrom === 0) {
      return { label: t('pages.book.summary.freeHomePickup'), color: 'success.main' };
    }
    if (service.priceFrom != null) {
      const value =
        service.kind === 'doctor'
          ? formatINR(service.priceFrom)
          : `From ${formatINR(service.priceFrom)}`;
      return { label: value, color: 'secondary.main' };
    }
    return { label: '—', color: 'secondary.main' };
  };

  const { label: feeLabel, color: feeColor } = resolveFeeLabel();

  // Show pay-as-you-go saving nudge to Spark users with a real fee on the table.
  const showFreeNudge =
    tier === 'free' && service && service.priceFrom && service.priceFrom > 0;

  return (
    <Card sx={{ position: { xs: 'static', md: 'sticky' }, top: { md: 96 } }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.4 }}>
          <Typography variant="overline" color="text.secondary">
            {t('pages.book.summary.your')}
          </Typography>
          <Chip
            icon={VISIT_TYPE_ICON[visitType]}
            label={visitTypeLabel}
            size="small"
            sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700 }}
          />
        </Stack>

        <Typography variant="h4" sx={{ mb: 2 }}>
          {service?.name || t('pages.book.summary.pickService')}
        </Typography>

        <Stack spacing={2}>
          <Row
            icon={<EventRoundedIcon fontSize="small" />}
            label={t('pages.book.summary.when')}
            value={
              slot && date
                ? `${format(new Date(date), 'EEE, d MMM')} · ${slot.time}`
                : t('pages.book.summary.pickDateSlot')
            }
          />
          <Row
            icon={<LocationOnRoundedIcon fontSize="small" />}
            label={whereLabel}
            value={buildWhereValue()}
          />
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box sx={{ mt: 0.4, color: 'primary.main' }}>
              <PaymentRoundedIcon fontSize="small" />
            </Box>
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'text.secondary',
                }}
              >
                {t('pages.book.summary.fee')}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: feeColor }}>
                {feeLabel}
              </Typography>
              {tier === 'free' && service && service.priceFrom > 0 && (
                <Typography variant="caption" color="text.secondary">
                  {t('pages.book.summary.paygSub')}
                </Typography>
              )}
              {service && service.priceFrom === 0 && (
                <Typography variant="caption" color="text.secondary">
                  {t('pages.book.summary.testsBilledSeparately')}
                </Typography>
              )}
            </Box>
          </Stack>
        </Stack>

        {showFreeNudge && (
          <Box
            sx={{
              mt: 2,
              p: 1.6,
              borderRadius: 2,
              background: 'rgba(0,121,107,0.06)',
              border: '1px dashed rgba(0,121,107,0.3)',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <SavingsRoundedIcon sx={{ color: 'primary.main', fontSize: 18, mt: 0.2 }} />
              <Box>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                  {t('pages.book.summary.saveTitle', {
                    amount: service.priceFrom.toLocaleString('en-IN'),
                  })}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t('pages.book.summary.saveBody')}{' '}
                  <Box
                    component={RouterLink}
                    to="/pricing"
                    sx={{ color: 'primary.dark', fontWeight: 700, textDecoration: 'none' }}
                  >
                    {t('pages.book.summary.seePulseLink')}
                  </Box>
                </Typography>
              </Box>
            </Stack>
          </Box>
        )}

        <Divider sx={{ my: 2.5 }} />

        <Stack direction="row" spacing={1.2} alignItems="flex-start" sx={{ mb: 1.4 }}>
          <VerifiedUserRoundedIcon sx={{ color: 'success.main', fontSize: 18, mt: 0.2 }} />
          <Typography variant="caption" color="text.secondary">
            {cancelHelper}
          </Typography>
        </Stack>

        <Button
          fullWidth
          size="large"
          variant="contained"
          disabled={disabled || submitting}
          onClick={onConfirm}
        >
          {submitting
            ? t('pages.book.summary.confirming')
            : t('pages.book.summary.confirm', { label: visitTypeLabel.toLowerCase() })}
        </Button>
      </CardContent>
    </Card>
  );
};
