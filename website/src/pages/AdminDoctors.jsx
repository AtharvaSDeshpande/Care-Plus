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
import { createDoctorAccount } from '../api/admin.js';
import { fetchDoctors } from '../api/doctors.js';

const EMPTY = {
  name: '',
  email: '',
  password: '',
  phone: '',
  specialty: '',
  licenseNumber: '',
  experienceYears: 1,
  consultFee: 499,
  hospital: '',
  languages: '',
};

export default function AdminDoctors() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [snack, setSnack] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const reload = async () => {
    try {
      setItems(await fetchDoctors());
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
      await createDoctorAccount({
        ...form,
        experienceYears: Number(form.experienceYears) || 1,
        consultFee: Number(form.consultFee) || 499,
        languages: form.languages
          ? form.languages.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      });
      setSnack({ severity: 'success', message: `Doctor account created for ${form.email}` });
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
        title="Doctors directory"
        chip="care-doctors-manage"
        description="Provision verified doctors. The system creates a User with role care-doctor and the matching Doctor profile in one step."
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" size="small" startIcon={<RefreshRoundedIcon />} onClick={reload}>
              Refresh
            </Button>
            <Button variant="contained" size="small" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
              Add doctor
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
                <TableCell>Doctor</TableCell>
                <TableCell>Specialty</TableCell>
                <TableCell>Experience</TableCell>
                <TableCell>Hospital</TableCell>
                <TableCell>Fee</TableCell>
                <TableCell>Languages</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((d) => (
                <TableRow key={d.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {d.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{d.specialty}</TableCell>
                  <TableCell>{d.experienceYears} yrs · ★ {d.rating}</TableCell>
                  <TableCell>{d.hospital || '—'}</TableCell>
                  <TableCell>₹ {d.feeINR}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.4} flexWrap="wrap" useFlexGap>
                      {(d.languages || []).map((l) => (
                        <Chip
                          key={l}
                          label={l}
                          size="small"
                          sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', height: 22, fontSize: 11 }}
                        />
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
        <DialogTitle>Add a new doctor</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Full name" size="small" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Email" size="small" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField label="Temporary password" size="small" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <TextField label="Phone" size="small" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField label="Specialty" size="small" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
            <TextField label="License number" size="small" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="Experience (yrs)" size="small" type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} fullWidth />
              <TextField label="Consult fee (₹)" size="small" type="number" value={form.consultFee} onChange={(e) => setForm({ ...form, consultFee: e.target.value })} fullWidth />
            </Stack>
            <TextField label="Hospital" size="small" value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} />
            <TextField label="Languages (comma separated)" size="small" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>Cancel</Button>
          <Button onClick={submit} variant="contained" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create doctor'}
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
