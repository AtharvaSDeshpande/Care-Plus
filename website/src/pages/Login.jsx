import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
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
import { Logo } from '../components/layout/Logo.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { homeForRole } from '../utils/roleHome.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const u = await login(email, password);
      // Route to wherever they were going if specified, else to the
      // role's natural home (members → /health, doctor → /doctor, etc.)
      const dest = next && next !== '/' ? next : homeForRole(u.role);
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed.');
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
              Welcome back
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
              Log in to CarePlus
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}

            <Stack component="form" spacing={2} sx={{ mt: 2 }} onSubmit={submit}>
              <TextField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                size="small"
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                size="small"
              />
              <Button type="submit" variant="contained" size="large" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Log in'}
              </Button>
            </Stack>

            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" color="text.secondary" align="center">
              New to CarePlus?{' '}
              <Box component={RouterLink} to="/signup" sx={{ color: 'primary.dark', fontWeight: 700, textDecoration: 'none' }}>
                Create an account
              </Box>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
