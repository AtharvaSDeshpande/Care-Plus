import { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Snackbar,
} from '@mui/material';
import { format } from 'date-fns';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import {
  fetchReceptionToday,
  createReceptionBooking,
  checkInBooking,
  cancelBooking,
} from '../api/reception.js';
import { fetchDoctors } from '../api/doctors.js';

const STATUS_BADGE = {
  scheduled: { color: '#00574c', bg: 'rgba(0,121,107,0.12)' },
  'in-progress': { color: '#a36a00', bg: 'rgba(245,159,0,0.16)' },
  completed: { color: '#1b5e3b', bg: 'rgba(46,125,87,0.14)' },
  cancelled: { color: '#a02828', bg: 'rgba(214,69,69,0.14)' },
  'no-show': { color: '#455a64', bg: 'rgba(38,50,56,0.08)' },
};

const EMPTY_BOOKING = {
  memberEmail: '',
  visitType: 'clinic',
  service: 'Walk-in consult',
  serviceKind: 'doctor',
  fee: 499,
  clinicName: 'CarePlus Clinic · Indiranagar',
  doctorId: '',
  scheduledFor: '',
  timeSlot: '',
};

export default function ReceptionistPortal() {
  const today = useMockResource(fetchReceptionToday, []);
  const doctors = useMockResource(fetchDoctors, []);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_BOOKING);
  const [submitting, setSubmitting] = useState(false);
  const [snack, setSnack] = useState(null);

  const items = today.data?.items || [];

  const submit = async () => {
    setSubmitting(true);
    try {
      // Combine date + time -> ISO
      const iso = new Date(`${form.scheduledFor}T${form.timeSlot}:00`).toISOString();
      await createReceptionBooking({
        memberEmail: form.memberEmail,
        visitType: form.visitType,
        service: form.service,
        serviceKind: form.serviceKind,
        fee: Number(form.fee) || 0,
        clinicName: form.clinicName,
        doctorId: form.doctorId || undefined,
        scheduledFor: iso,
        timeSlot: form.timeSlot,
      });
      setSnack({ severity: 'success', message: 'Booking created' });
      setForm(EMPTY_BOOKING);
      setCreating(false);
      today.reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const onCheckIn = async (id) => {
    try {
      await checkInBooking(id);
      setSnack({ severity: 'success', message: 'Checked in' });
      today.reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  const onCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await cancelBooking(id);
      setSnack({ severity: 'success', message: 'Booking cancelled' });
      today.reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Front desk"
        title="Today's appointments"
        chip="care-receptionist"
        description="Check patients in, book walk-ins, reschedule. Notes & medical records are not visible from this screen — privacy."
        action={
          <Stack direction="row" spacing={1}>
            <Button startIcon={<RefreshRoundedIcon />} variant="outlined" size="small" onClick={today.reload}>
              Refresh
            </Button>
            <Button startIcon={<AddRoundedIcon />} variant="contained" size="small" onClick={() => setCreating(true)}>
              New booking
            </Button>
          </Stack>
        }
      />

      {today.error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={today.error} onRetry={today.reload} />
        </Box>
      )}

      <Card>
        <CardContent sx={{ p: 0, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 820 }}>
            <TableHead>
              <TableRow>
                <TableCell>Time</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>Service</TableCell>
                <TableCell>Visit</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Fee</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                      No appointments scheduled for today yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {items.map((a) => {
                const badge = STATUS_BADGE[a.status] || STATUS_BADGE.scheduled;
                return (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {format(new Date(a.scheduledFor), 'HH:mm')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {a.confirmationId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {a.subject?.name || '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {a.subject?.email}
                      </Typography>
                      {a.subject?.phone && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {a.subject.phone}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{a.service}</TableCell>
                    <TableCell>{a.visitType}</TableCell>
                    <TableCell>
                      <Chip label={a.status} size="small" sx={{ background: badge.bg, color: badge.color, fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>₹ {a.fee}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.6} justifyContent="flex-end">
                        {a.status === 'scheduled' && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<EventAvailableRoundedIcon />}
                            onClick={() => onCheckIn(a.id)}
                          >
                            Check in
                          </Button>
                        )}
                        {a.status !== 'cancelled' && (
                          <Button size="small" color="error" onClick={() => onCancel(a.id)}>
                            Cancel
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={creating} onClose={() => setCreating(false)} fullWidth maxWidth="sm">
        <DialogTitle>New booking (walk-in)</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Member email"
              size="small"
              value={form.memberEmail}
              onChange={(e) => setForm({ ...form, memberEmail: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Visit type"
                size="small"
                value={form.visitType}
                onChange={(e) => setForm({ ...form, visitType: e.target.value })}
                fullWidth
              >
                {['home', 'online', 'clinic'].map((v) => (
                  <MenuItem key={v} value={v}>
                    {v}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Doctor (optional)"
                size="small"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                fullWidth
              >
                <MenuItem value="">— none —</MenuItem>
                {(doctors.data || []).map((d) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.name} · {d.specialty}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <TextField label="Service" size="small" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Date"
                type="date"
                size="small"
                value={form.scheduledFor}
                onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Time"
                type="time"
                size="small"
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField label="Fee (₹)" type="number" size="small" value={form.fee} onChange={(e) => setForm({ ...form, fee: e.target.value })} fullWidth />
              <TextField label="Clinic" size="small" value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} fullWidth />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>Cancel</Button>
          <Button onClick={submit} variant="contained" disabled={submitting}>
            {submitting ? 'Booking…' : 'Create booking'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={3500}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack?.severity || 'info'} onClose={() => setSnack(null)} variant="filled">
          {snack?.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
