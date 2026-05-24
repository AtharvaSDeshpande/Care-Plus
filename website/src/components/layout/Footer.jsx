import { Box, Container, Grid, Typography, Stack, Link, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Logo } from './Logo.jsx';

const COLS = [
  {
    title: 'Spark · Free',
    links: [
      { label: 'Daily Spark quiz', to: '/spark' },
      { label: 'Care Journal', to: '/journal' },
      { label: 'Book a visit', to: '/book' },
      { label: 'Talk to a doctor', to: '/talk-to-doctor' },
      { label: 'Emergency help', to: '/emergency' },
    ],
  },
  {
    title: 'Pulse · AI',
    links: [
      { label: 'Care Forge — fitness', to: '/forge' },
      { label: 'Care Plate — diet', to: '/plate' },
      { label: 'Health insights', to: '/insights' },
      { label: 'My health dashboard', to: '/health' },
      { label: 'My reports', to: '/reports' },
    ],
  },
  {
    title: 'Constellation · Family',
    links: [
      { label: 'Family hub', to: '/family' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Settings & privacy', to: '/settings' },
      { label: 'WhatsApp support', href: 'https://wa.me/919876543210' },
      { label: 'Refund policy', href: '#' },
    ],
  },
];

export const Footer = () => (
  <Box component="footer" sx={{ background: '#0e1c20', color: 'rgba(255,255,255,0.78)' }}>
    <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Logo />
          <Typography variant="body2" sx={{ mt: 2, color: 'rgba(255,255,255,0.6)', maxWidth: 320 }}>
            Doctors, lab tests and medicines — at your home, on your time. Built in India
            for Indian families.
          </Typography>
        </Grid>
        {COLS.map((col) => (
          <Grid item xs={6} md={2} key={col.title}>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              {col.title}
            </Typography>
            <Stack spacing={1} sx={{ mt: 1.4 }}>
              {col.links.map((link) =>
                link.to ? (
                  <Link
                    key={link.label}
                    component={RouterLink}
                    to={link.to}
                    underline="hover"
                    sx={{ color: 'rgba(255,255,255,0.78)', fontSize: 14 }}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    target={link.href?.startsWith('http') ? '_blank' : undefined}
                    rel={link.href?.startsWith('http') ? 'noopener' : undefined}
                    underline="hover"
                    sx={{ color: 'rgba(255,255,255,0.78)', fontSize: 14 }}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </Stack>
          </Grid>
        ))}
        <Grid item xs={12} md={2}>
          <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.5)' }}>
            Contact
          </Typography>
          <Stack spacing={1} sx={{ mt: 1.4 }}>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>
              concierge@Care.health
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>
              +91 80 4960 0099
            </Typography>
          </Stack>
        </Grid>
      </Grid>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 4 }} />
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)' }}>
          © {new Date().getFullYear()} Care Care Healthcare Pvt. Ltd.
        </Typography>
        <Stack direction="row" spacing={3}>
          <Link href="#" underline="hover" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
            Privacy
          </Link>
          <Link href="#" underline="hover" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
            ABDM Compliance
          </Link>
          <Link href="#" underline="hover" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>
            Terms
          </Link>
        </Stack>
      </Stack>
    </Container>
  </Box>
);
