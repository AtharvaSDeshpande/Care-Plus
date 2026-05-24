import { Box, Container, Stack, Typography, Divider } from '@mui/material';

const PARTNERS = [
  'Apollo Diagnostics',
  'Thyrocare',
  '1mg',
  'Practo',
  'Tata 1mg',
  'Manipal Labs',
];

const TRUST_BADGES = [
  { label: 'ABDM Certified', sub: 'Govt. of India' },
  { label: 'ISO 27001', sub: 'Data security' },
  { label: 'NABL Labs', sub: 'Accredited partners' },
  { label: 'Pay via UPI', sub: 'GPay · PhonePe · Paytm' },
];

export const TrustStrip = () => (
  <Box sx={{ py: { xs: 3.5, md: 4.5 }, background: '#ffffff', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
    <Container maxWidth="lg">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={{ xs: 2.5, md: 4 }}
        alignItems={{ md: 'center' }}
      >
        <Typography
          variant="overline"
          sx={{ color: 'text.secondary', whiteSpace: 'nowrap', letterSpacing: '0.16em' }}
        >
          Trusted partners
        </Typography>
        <Stack
          direction="row"
          spacing={{ xs: 2, md: 3.5 }}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          sx={{ flexGrow: 1, rowGap: 1 }}
        >
          {PARTNERS.map((p) => (
            <Typography
              key={p}
              variant="subtitle1"
              sx={{
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 600,
                color: 'text.secondary',
                fontSize: { xs: '0.85rem', md: '0.95rem' },
                opacity: 0.78,
              }}
            >
              {p}
            </Typography>
          ))}
        </Stack>
      </Stack>
      <Divider sx={{ my: { xs: 2, md: 2.5 } }} />
      <Stack
        direction="row"
        spacing={{ xs: 2.5, md: 5 }}
        flexWrap="wrap"
        useFlexGap
        sx={{ rowGap: 1.5 }}
      >
        {TRUST_BADGES.map((b) => (
          <Stack key={b.label} spacing={0}>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 700, color: 'primary.dark' }}
            >
              {b.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {b.sub}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Container>
  </Box>
);
