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
import { createLabAccount } from '../api/admin.js';
import { api } from '../api/_client.js';

const EMPTY = {
  name: '',
  email: '',
  password: '',
  phone: '',
  accreditationNumber: '',
  city: 'Bengaluru',
  services: '',
};

const fetchLabs = async () => {
  const data = await api.get('/api/labs');
  return data?.items || [];
};

export default function AdminLabs() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [snack, setSnack] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const reload = async () => {
    try {
      setItems(await fetchLabs());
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
      await createLabAccount({
        ...form,
        services: form.services
          ? form.services.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      });
      setSnack({ severity: 'success', message: `Lab account created for ${form.email}` });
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
        title="Labs directory"
        chip="care-labs-manage"
        description="Provision diagnostic labs. They can write reports but only ones tied to the bookings they fulfil."
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" size="small" startIcon={<RefreshRoundedIcon />} onClick={reload}>
              Refresh
            </Button>
            <Button variant="contained" size="small" startIcon={<AddRoundedIcon />} onClick={() => setCreating(true)}>
              Add lab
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
                <TableCell>Lab</TableCell>
                <TableCell>Accreditation</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Services</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((l) => (
                <TableRow key={l.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {l.name}
                    </Typography>
                  </TableCell>
                  <TableCell>{l.accreditationNumber}</TableCell>
                  <TableCell>{l.city}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.4} flexWrap="wrap" useFlexGap>
                      {(l.services || []).map((s) => (
                        <Chip key={s} label={s} size="small" sx={{ background: 'rgba(0,121,107,0.08)', color: 'primary.dark', fontWeight: 600 }} />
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
        <DialogTitle>Add a new lab</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Lab name" size="small" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <TextField label="Operator email" size="small" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <TextField label="Temporary password" size="small" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <TextField label="Phone" size="small" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <TextField label="Accreditation number" size="small" value={form.accreditationNumber} onChange={(e) => setForm({ ...form, accreditationNumber: e.target.value })} />
            <TextField label="City" size="small" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <TextField label="Services (comma separated, e.g. phlebotomy, imaging)" size="small" value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>Cancel</Button>
          <Button onClick={submit} variant="contained" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create lab'}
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
