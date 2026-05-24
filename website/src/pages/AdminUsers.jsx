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
  IconButton,
  Tooltip,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import {
  fetchUsers,
  fetchRoles,
  createUser,
  setUserRole,
  deactivateUser,
} from '../api/users.js';
import { useAuth } from '../contexts/AuthContext.jsx';

const ROLE_BADGE = {
  'care-owner': { color: '#5e35b1', bg: 'rgba(94,53,177,0.12)' },
  'care-admin': { color: '#00574c', bg: 'rgba(0,121,107,0.12)' },
  'care-moderator': { color: '#a36a00', bg: 'rgba(245,159,0,0.16)' },
  'care-doctor': { color: '#d64545', bg: 'rgba(214,69,69,0.12)' },
  'care-lab': { color: '#3a86ff', bg: 'rgba(58,134,255,0.12)' },
  'care-member': { color: '#455a64', bg: 'rgba(38,50,56,0.06)' },
};

export default function AdminUsers() {
  const { user, hasRole } = useAuth();
  const [items, setItems] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState(null);
  const [snack, setSnack] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'care-member' });

  const reload = async () => {
    try {
      const [u, r] = await Promise.all([fetchUsers({ pageSize: 50 }), fetchRoles()]);
      setItems(u.items || []);
      setRoles(r.items || []);
    } catch (err) {
      setError(err);
    }
  };
  useEffect(() => {
    reload();
  }, []);

  const onCreate = async () => {
    try {
      await createUser(form);
      setCreating(false);
      setForm({ name: '', email: '', password: '', role: 'care-member' });
      setSnack({ severity: 'success', message: `Created ${form.email}` });
      reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  const onChangeRole = async (id, role) => {
    try {
      await setUserRole(id, role);
      setSnack({ severity: 'success', message: `Role updated to ${role}` });
      reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  const onDeactivate = async (id) => {
    try {
      await deactivateUser(id);
      setSnack({ severity: 'success', message: 'User deactivated' });
      reload();
    } catch (err) {
      setSnack({ severity: 'error', message: err.message });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Admin"
        title="Users & roles"
        chip={user?.role}
        description="Add new users, change roles, deactivate. Roles and permissions are seeded — every code starts with care-."
        action={
          <Stack direction="row" spacing={1}>
            <Button startIcon={<RefreshRoundedIcon />} variant="outlined" size="small" onClick={reload}>
              Refresh
            </Button>
            <Button
              startIcon={<AddRoundedIcon />}
              variant="contained"
              size="small"
              onClick={() => setCreating(true)}
            >
              Add user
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
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Tier</TableCell>
                <TableCell>Active</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((u) => {
                const badge = ROLE_BADGE[u.role] || ROLE_BADGE['care-member'];
                return (
                  <TableRow key={u._id} hover>
                    <TableCell>{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <TextField
                        select
                        size="small"
                        value={u.role || 'care-member'}
                        onChange={(e) => onChangeRole(u._id, e.target.value)}
                        disabled={u._id === user.id}
                        sx={{ minWidth: 160 }}
                      >
                        {roles.map((r) => (
                          <MenuItem
                            key={r.name}
                            value={r.name}
                            disabled={r.name === 'care-owner' && !hasRole('care-owner')}
                          >
                            <Chip
                              label={r.name}
                              size="small"
                              sx={{
                                background: (ROLE_BADGE[r.name] || badge).bg,
                                color: (ROLE_BADGE[r.name] || badge).color,
                                fontWeight: 700,
                              }}
                            />
                          </MenuItem>
                        ))}
                      </TextField>
                    </TableCell>
                    <TableCell>{u.tier}</TableCell>
                    <TableCell>{u.isActive ? 'Yes' : 'No'}</TableCell>
                    <TableCell align="right">
                      <Tooltip title="Deactivate">
                        <span>
                          <IconButton
                            color="error"
                            size="small"
                            disabled={u._id === user.id || u.role === 'care-owner'}
                            onClick={() => onDeactivate(u._id)}
                          >
                            <BlockRoundedIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={creating} onClose={() => setCreating(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add a new user</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Full name"
              size="small"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Email"
              size="small"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <TextField
              label="Temporary password"
              size="small"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <TextField
              select
              label="Role"
              size="small"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {roles.map((r) => (
                <MenuItem
                  key={r.name}
                  value={r.name}
                  disabled={r.name === 'care-owner' && !hasRole('care-owner')}
                >
                  {r.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreating(false)}>Cancel</Button>
          <Button onClick={onCreate} variant="contained">
            Create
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
