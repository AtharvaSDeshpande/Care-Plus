import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Stack,
  Typography,
  TextField,
  Button,
  Alert,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Logo } from '../components/layout/Logo.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Signup() {
  const { t } = useTranslation();
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Bengaluru' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signup(form);
      navigate('/health', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        py: 6,
        background:
          'radial-gradient(900px 500px at 90% 0%, rgba(0,121,107,0.18), transparent 60%), radial-gradient(900px 500px at -10% 110%, rgba(38,50,56,0.08), transparent 60%), #f5f7f8',
      }}
    >
      <Container maxWidth="sm">
        <Stack alignItems="center" sx={{ mb: 4 }}>
          <Logo />
        </Stack>
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Typography variant="overline" color="primary.main">
              Start free
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 700,
                fontSize: { xs: '1.6rem', md: '1.9rem' },
                mt: 0.5,
                color: 'secondary.main',
              }}
            >
              Create your CarePlus account
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              14 days of Pulse on us. No card needed. Cancel any time — your reports stay yours.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Stack component="form" spacing={2} onSubmit={submit} autoComplete="off">
              <TextField
                label="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                size="small"
              />
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                size="small"
              />
              <TextField
                label="Password (min 8 chars)"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                size="small"
              />
              <TextField
                label="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                size="small"
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={submitting}
                sx={{ mt: 1 }}
              >
                {submitting ? 'Creating account…' : 'Create my account'}
              </Button>
            </Stack>

            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" color="text.secondary" align="center">
              Already have an account?{' '}
              <Box component={RouterLink} to="/login" sx={{ color: 'primary.dark', fontWeight: 700, textDecoration: 'none' }}>
                Log in
              </Box>
            </Typography>
          </CardContent>
        </Card>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
          By creating an account you agree to our terms and the privacy policy. Your medical reports
          are visible only to you, the assigned doctor, and the lab — never to admins.
        </Typography>
      </Container>
    </Box>
  );
}
