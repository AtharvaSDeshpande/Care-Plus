import { useEffect, useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
  Button,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Snackbar,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { fetchNurses, createNurseAccount } from '../api/admin.js';

const SPECS = ['general', 'paediatric', 'elderly', 'critical', 'mother-baby'];
const EMPTY = {
  name: '',
  email: '',
  password: '',
  phone: '',
  certification: 'BSc Nursing',
  specialization: 'general',
  experienceYears: 1,
  languages: '',
  serviceCity: 'Bengaluru',
};

export default function AdminNurses() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [snack, setSnack] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const reload = async () => {
    try {
      const data = await fetchNurses();
      setItems(data?.items || []);
    } catch (err) {
      setError(err);
    }
  };
  useEffect(() => {
    reload();
  }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      await createNurseAccount({
        ...form,
        experienceYears: Number(form.experienceYears) || 1,
        languages: form.languages
          ? form.languages.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      });
      setSnack({ severity: 'success', message: `Nurse account created for ${form.email}` });
      setForm(EMPTY);
      setCreating(false);
      reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Admin"
        title="Nurses directory"
        chip="care-nurses-manage"
        description="Provision home-visit nurses. They fulfil bookings but cannot read patient reports — that boundary is enforced server-side."
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" size="small" startIcon={<RefreshRoundedIcon />} onClick={reload}>
              Refresh
            </Button>
            <Button variant="contained" size="small" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
              Add nurse
            </Button>
          </Stack>
        }
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Card>
        <CardContent sx={{ p: 0, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>Nurse</TableCell>
                <TableCell>Certification</TableCell>
                <TableCell>Specialization</TableCell>
                <TableCell>Experience</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Languages</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((n) => (
                <TableRow key={n.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {n.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {n.email}
                    </Typography>
                  </TableCell>
                  <TableCell>{n.certification}</TableCell>
                  <TableCell>
                    <Chip
                      label={n.specialization}
                      size="small"
                      sx={{ background: 'rgba(0,121,107,0.08)', color: 'primary.dark', fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>{n.experienceYears} yrs</TableCell>
                  <TableCell>{n.serviceCity}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.4} flexWrap="wrap" useFlexGap>
                      {(n.languages || []).map((l) => (
                        <Chip key={l} label={l} size="small" sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', height: 22, fontSize: 11 }} />
                      ))}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={creating} onClose={() => setCreating(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add a new nurse</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Full name" size="small" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Email" size="small" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField label="Temporary password" size="small" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <TextField label="Phone" size="small" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField label="Certification" size="small" value={form.certification} onChange={(e) => setForm({ ...form, certification: e.target.value })} />
            <TextField
              select
              label="Specialization"
              size="small"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            >
              {SPECS.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
            <Stack direction="row" spacing={2}>
              <TextField label="Experience (yrs)" size="small" type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} fullWidth />
              <TextField label="Service city" size="small" value={form.serviceCity} onChange={(e) => setForm({ ...form, serviceCity: e.target.value })} fullWidth />
            </Stack>
            <TextField label="Languages (comma separated)" size="small" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>Cancel</Button>
          <Button onClick={submit} variant="contained" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create nurse'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={4000}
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
