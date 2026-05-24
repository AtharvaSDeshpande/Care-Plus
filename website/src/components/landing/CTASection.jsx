import { Box, Container, Stack, Typography, Button, Grid, Divider } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

const STATS = [
  { value: '38 min', label: 'Avg doctor at your door' },
  { value: '12,400+', label: 'Indian families on Care' },
  { value: '4.9★', label: 'On Play Store & App Store' },
  { value: '5 cities', label: 'And growing every month' },
];

export const CTASection = () => (
  <Box
    sx={{
      py: { xs: 8, md: 12 },
      background:
        'linear-gradient(150deg, #00332d 0%, #00574c 55%, #004d40 100%)',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        right: -120,
        top: -80,
        width: 380,
        height: 380,
        borderRadius: '50%',
        background: 'rgba(77,182,172,0.18)',
        filter: 'blur(20px)',
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        left: -100,
        bottom: -100,
        width: 320,
        height: 320,
        borderRadius: '50%',
        background: 'rgba(38,166,154,0.15)',
        filter: 'blur(20px)',
      }}
    />
    <Container maxWidth="lg" sx={{ position: 'relative' }}>
      <Grid container spacing={4} alignItems="center">
        <Grid item xs={12} md={7}>
          <Typography variant="h2" sx={{ color: 'white', maxWidth: 560 }}>
            Ready to put your family&apos;s health
            <br />
            <Box component="span" sx={{ color: '#a7ffeb' }}>
              on autopilot?
            </Box>
          </Typography>
          <Typography variant="body1" sx={{ mt: 2, color: 'rgba(255,255,255,0.78)', maxWidth: 520 }}>
            Try Care free for 14 days. No card needed. Book your first home visit in under
            a minute.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button
              component={RouterLink}
              to="/book"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardRoundedIcon />}
              sx={{
                background: '#ffffff',
                color: '#004d40',
                '&:hover': { background: '#e0f2f1' },
              }}
            >
              Start free — book my first visit
            </Button>
            <Button
              component={RouterLink}
              to="/health"
              variant="outlined"
              size="large"
              sx={{
                borderColor: 'rgba(255,255,255,0.4)',
                color: 'white',
                '&:hover': { borderColor: 'white', background: 'rgba(255,255,255,0.06)' },
              }}
            >
              See a sample dashboard
            </Button>
          </Stack>
        </Grid>
        <Grid item xs={12} md={5}>
          <Box
            sx={{
              p: 3,
              borderRadius: 4,
              background: 'rgba(255,255,255,0.06)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <Grid container spacing={2}>
              {STATS.map((stat, idx) => (
                <Grid item xs={6} key={stat.label}>
                  <Stack spacing={0.5}>
                    <Typography
                      sx={{
                        fontFamily: '"Space Grotesk", sans-serif',
                        fontSize: '2.2rem',
                        fontWeight: 700,
                        color: '#a7ffeb',
                        lineHeight: 1,
                      }}
                    >
                      {stat.value}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                      {stat.label}
                    </Typography>
                  </Stack>
                  {idx < STATS.length - 2 && (
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mt: 2 }} />
                  )}
                </Grid>
              ))}
            </Grid>
          </Box>
        </Grid>
      </Grid>
    </Container>
  </Box>
);
