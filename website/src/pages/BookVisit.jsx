import { useEffect, useMemo, useState } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
  Snackbar,
  Alert,
  Chip,
  Divider,
} from '@mui/material';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { VisitTypePicker } from '../components/scheduler/VisitTypePicker.jsx';
import { ServicePicker } from '../components/scheduler/ServicePicker.jsx';
import { SlotGrid } from '../components/scheduler/SlotGrid.jsx';
import { BookingSummary } from '../components/scheduler/BookingSummary.jsx';
import { ClinicPicker } from '../components/scheduler/ClinicPicker.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import {
  fetchBookingOptions,
  fetchClinics,
  fetchVisitTypes,
  submitBooking,
} from '../api/index.js';

const toISODate = (date) => {
  if (!date) return null;
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
};

const Step = ({ index, label, sublabel, children, action }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.4} alignItems="center">
          <Box
            sx={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'rgba(0,121,107,0.12)',
              color: 'primary.dark',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              fontSize: 13,
              flexShrink: 0,
            }}
          >
            {index}
          </Box>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Step {index}
            </Typography>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.1rem', md: '1.2rem' } }}>
              {label}
            </Typography>
            {sublabel && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {sublabel}
              </Typography>
            )}
          </Box>
        </Stack>
        {action}
      </Stack>
      {children}
    </CardContent>
  </Card>
);

const VISIT_HINT_BY_TYPE = {
  home: 'A verified doctor or lab partner comes to your door — 9 AM to 11 PM, every day.',
  online: 'Pick a 30-minute window between 7 AM and 11 PM. Video room opens 5 min before.',
  clinic: 'Reserve a clinic slot in advance and walk in without waiting.',
};

const VISIT_LABEL = { home: 'Home visit', online: 'Online consult', clinic: 'Clinic visit' };

export default function BookVisit() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialType = ['home', 'online', 'clinic'].includes(searchParams.get('type'))
    ? searchParams.get('type')
    : 'home';

  const [visitType, setVisitType] = useState(initialType);
  const [date, setDate] = useState(new Date());
  const [clinicId, setClinicId] = useState(null);
  const [serviceId, setServiceId] = useState(null);
  const [slotId, setSlotId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState(null);

  const isoDate = useMemo(() => toISODate(date), [date]);

  // Keep ?type=X in the URL so users can deep-link / share / refresh into a mode.
  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (next.get('type') !== visitType) {
      next.set('type', visitType);
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitType]);

  const visitTypes = useMockResource(fetchVisitTypes, []);
  const clinics = useMockResource(fetchClinics, []);
  const booking = useMockResource(
    () => fetchBookingOptions({ visitType, date: isoDate, clinicId }),
    [visitType, isoDate, clinicId]
  );

  // Reset downstream selections when mode/date/clinic changes.
  useEffect(() => {
    setSlotId(null);
  }, [visitType, isoDate, clinicId]);

  useEffect(() => {
    setServiceId(null);
    if (visitType !== 'clinic') setClinicId(null);
  }, [visitType]);

  const service = booking.data?.services.find((s) => s.id === serviceId);
  const slot = booking.data?.slots.find((s) => s.id === slotId);
  const clinic = clinics.data?.find((c) => c.id === clinicId);

  const needsClinic = visitType === 'clinic';
  const canConfirm = Boolean(service && slot && (!needsClinic || clinicId));

  const confirm = async () => {
    if (!canConfirm) return;
    setSubmitting(true);
    try {
      const result = await submitBooking({
        visitType,
        service: service.name,
        date: isoDate,
        time: slot.time,
        specialist: slot.specialist,
        clinic: clinic?.name,
      });
      const where =
        visitType === 'online'
          ? 'on the video link we just sent you'
          : visitType === 'clinic'
            ? `at ${clinic.name}`
            : `at your home`;
      setSnack({
        severity: 'success',
        message: `Booking ${result.confirmationId} confirmed · ${slot.specialist} ${where} at ${slot.time}.`,
      });
      setSlotId(null);
      booking.reload();
    } catch (err) {
      setSnack({
        severity: 'error',
        message: err.message || 'Could not confirm. Concierge has been notified.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.book.eyebrow')}
        title={t('pages.book.title')}
        chip={t(`pages.book.visitLabel.${visitType}`)}
        description={t('pages.book.description')}
      />

      {booking.error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={booking.error} onRetry={booking.reload} />
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Stack spacing={2.5}>
            <Step
              index={1}
              label="Choose how you want to meet"
              sublabel={VISIT_HINT_BY_TYPE[visitType]}
            >
              <VisitTypePicker
                visitTypes={visitTypes.data || []}
                value={visitType}
                onChange={setVisitType}
              />
            </Step>

            {needsClinic && (
              <Step
                index={2}
                label="Pick a clinic near you"
                sublabel="Sorted by distance from your saved address"
              >
                <ClinicPicker
                  clinics={clinics.data}
                  loading={clinics.loading}
                  value={clinicId}
                  onChange={setClinicId}
                />
              </Step>
            )}

            <Step
              index={needsClinic ? 3 : 2}
              label="What do you need?"
              sublabel="Pick one service — you can add more after booking"
            >
              <ServicePicker
                services={booking.data?.services || []}
                value={serviceId}
                onChange={setServiceId}
              />
            </Step>

            <Step
              index={needsClinic ? 4 : 3}
              label="Pick a date & time"
              action={
                <DatePicker
                  value={date}
                  onChange={(d) => d && setDate(d)}
                  disablePast
                  slotProps={{
                    textField: {
                      size: 'small',
                      sx: { minWidth: 220 },
                    },
                  }}
                />
              }
            >
              <SlotGrid
                slots={booking.data?.slots}
                loading={booking.loading}
                value={slotId}
                onChange={setSlotId}
                visitType={visitType}
              />
              <Divider sx={{ my: 2 }} />
              <Stack direction="row" spacing={1} alignItems="center" color="text.secondary">
                <EventAvailableRoundedIcon fontSize="small" sx={{ color: 'primary.main' }} />
                <Typography variant="caption">
                  Slot windows update live as people book. We hold your selection for 5 minutes.
                </Typography>
              </Stack>
            </Step>
          </Stack>
        </Grid>
        <Grid item xs={12} md={4}>
          <BookingSummary
            visitType={visitType}
            service={service}
            date={isoDate}
            slot={slot}
            profile={profile}
            clinic={clinic}
            onConfirm={confirm}
            submitting={submitting}
            disabled={!canConfirm}
          />
        </Grid>
      </Grid>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={5200}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        onClose={() => setSnack(null)}
      >
        <Alert
          severity={snack?.severity || 'info'}
          variant="filled"
          onClose={() => setSnack(null)}
          sx={{ borderRadius: 2 }}
        >
          {snack?.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
