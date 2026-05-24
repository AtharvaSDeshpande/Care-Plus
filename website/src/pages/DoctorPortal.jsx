import { useEffect, useState } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Tabs,
  Tab,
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
import { Link as RouterLink } from 'react-router-dom';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import {
  fetchDoctorSummary,
  fetchDoctorAppointmentsToday,
  fetchDoctorAppointmentsUpcoming,
  fetchDoctorAppointmentsPast,
  writeBookingNotes,
} from '../api/doctorPortal.js';

const STATUS_BADGE = {
  scheduled: { color: '#00574c', bg: 'rgba(0,121,107,0.12)' },
  'in-progress': { color: '#a36a00', bg: 'rgba(245,159,0,0.16)' },
  completed: { color: '#1b5e3b', bg: 'rgba(46,125,87,0.14)' },
  cancelled: { color: '#a02828', bg: 'rgba(214,69,69,0.14)' },
  'no-show': { color: '#455a64', bg: 'rgba(38,50,56,0.08)' },
};

const KPICard = ({ label, value, color }) => (
  <Card>
    <CardContent sx={{ p: 2.5 }}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: '2rem',
          color: color || 'secondary.main',
          lineHeight: 1,
          mt: 0.4,
        }}
      >
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const AppointmentTable = ({ items, onNotes }) => (
  <Card>
    <CardContent sx={{ p: 0, overflowX: 'auto' }}>
      <Table sx={{ minWidth: 760 }}>
        <TableHead>
          <TableRow>
            <TableCell>Time</TableCell>
            <TableCell>Patient</TableCell>
            <TableCell>Visit</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Where</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                  No appointments here.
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
                    {a.scheduledFor ? format(new Date(a.scheduledFor), 'd MMM, HH:mm') : a.timeSlot}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {a.confirmationId}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    component={RouterLink}
                    to={a.subject ? `/doctor/patients/${a.subject.id}` : '#'}
                    sx={{ fontWeight: 600, color: 'primary.dark', textDecoration: 'none' }}
                  >
                    {a.subject?.name || '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {a.subject?.email || ''}
                  </Typography>
                </TableCell>
                <TableCell>
                  {a.service}
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    {a.visitType}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={a.status} size="small" sx={{ background: badge.bg, color: badge.color, fontWeight: 700 }} />
                </TableCell>
                <TableCell>{a.clinicName || (a.visitType === 'online' ? 'Video room' : 'At-home')}</TableCell>
                <TableCell align="right">
                  <Button size="small" variant="outlined" onClick={() => onNotes(a)}>
                    Notes
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

export default function DoctorPortal() {
  const summary = useMockResource(fetchDoctorSummary, []);
  const [tab, setTab] = useState('today');
  const today = useMockResource(fetchDoctorAppointmentsToday, []);
  const upcoming = useMockResource(fetchDoctorAppointmentsUpcoming, []);
  const past = useMockResource(fetchDoctorAppointmentsPast, []);

  const list = tab === 'today' ? today : tab === 'upcoming' ? upcoming : past;
  const items = list.data?.items || [];

  const [notesTarget, setNotesTarget] = useState(null);
  const [noteForm, setNoteForm] = useState({ notes: '', status: 'in-progress' });
  const [snack, setSnack] = useState(null);

  useEffect(() => {
    if (notesTarget) setNoteForm({ notes: '', status: notesTarget.status });
  }, [notesTarget]);

  const submitNotes = async () => {
    try {
      await writeBookingNotes(notesTarget.id, noteForm);
      setSnack({ severity: 'success', message: 'Notes saved' });
      setNotesTarget(null);
      list.reload?.();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Doctor portal"
        title="Today's schedule"
        chip="care-doctor"
        description="Your day at a glance — appointments, patient panel, and clinical notes. Reports remain consent-gated."
        action={
          <Button component={RouterLink} to="/doctor/patients" variant="outlined" size="small">
            My patients
          </Button>
        }
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} md={3}>
          <KPICard label="Today" value={summary.data?.today ?? '—'} />
        </Grid>
        <Grid item xs={6} md={3}>
          <KPICard label="Completed today" value={summary.data?.completedToday ?? '—'} color="success.main" />
        </Grid>
        <Grid item xs={6} md={3}>
          <KPICard label="Upcoming" value={summary.data?.upcoming ?? '—'} color="warning.main" />
        </Grid>
        <Grid item xs={6} md={3}>
          <KPICard label="Patients" value={summary.data?.patients ?? '—'} color="primary.dark" />
        </Grid>
      </Grid>

      {list.error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={list.error} onRetry={list.reload} />
        </Box>
      )}

      <Card sx={{ mb: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2 }}>
          <Tab value="today" label={`Today (${today.data?.items?.length ?? 0})`} />
          <Tab value="upcoming" label={`Upcoming (${upcoming.data?.items?.length ?? 0})`} />
          <Tab value="past" label={`Past (${past.data?.items?.length ?? 0})`} />
        </Tabs>
      </Card>

      <AppointmentTable items={items} onNotes={(a) => setNotesTarget(a)} />

      <Dialog open={Boolean(notesTarget)} onClose={() => setNotesTarget(null)} fullWidth maxWidth="sm">
        <DialogTitle>Clinical notes</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Notes are appended with a timestamp. They are visible only to you and the patient.
            </Typography>
            <TextField
              label="Notes"
              size="small"
              multiline
              rows={5}
              value={noteForm.notes}
              onChange={(e) => setNoteForm({ ...noteForm, notes: e.target.value })}
            />
            <TextField
              select
              label="Status"
              size="small"
              value={noteForm.status}
              onChange={(e) => setNoteForm({ ...noteForm, status: e.target.value })}
            >
              {['scheduled', 'in-progress', 'completed', 'cancelled', 'no-show'].map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotesTarget(null)}>Cancel</Button>
          <Button onClick={submitNotes} variant="contained" disabled={!noteForm.notes}>
            Save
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
