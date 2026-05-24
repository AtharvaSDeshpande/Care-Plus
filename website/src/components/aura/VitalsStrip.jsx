import { Card, CardContent, Grid, Stack, Typography, Box, LinearProgress } from '@mui/material';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import BedtimeRoundedIcon from '@mui/icons-material/BedtimeRounded';
import DirectionsWalkRoundedIcon from '@mui/icons-material/DirectionsWalkRounded';
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded';
import SpaRoundedIcon from '@mui/icons-material/SpaRounded';
import { Shimmer } from '../common/Shimmer.jsx';

const tile = (icon, label, value, unit, accent, progress) => ({
  icon,
  label,
  value,
  unit,
  accent,
  progress,
});

export const VitalsStrip = ({ vitals, loading }) => {
  if (loading || !vitals) {
    return (
      <Card>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Grid container spacing={1.5}>
            {Array.from({ length: 7 }).map((_, i) => (
              <Grid item xs={6} sm={4} md={12 / 7} key={i}>
                <Stack spacing={1} sx={{ p: 1.5, borderRadius: 2, background: 'rgba(236,239,241,0.4)' }}>
                  <Shimmer width={28} height={28} radius={14} />
                  <Shimmer height={14} width="60%" />
                  <Shimmer height={20} width="80%" />
                </Stack>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    );
  }

  const cards = [
    tile(<FavoriteRoundedIcon />, 'Resting HR', vitals.heartRate, 'bpm', '#d64545', vitals.heartRate),
    tile(<BoltRoundedIcon />, 'HRV', vitals.hrv, 'ms', '#00796b', vitals.hrv),
    tile(<AirRoundedIcon />, 'SpO₂', vitals.spo2, '%', '#3a86ff', vitals.spo2),
    tile(<BedtimeRoundedIcon />, 'Sleep', vitals.sleepHours, 'h', '#5e35b1', vitals.sleepHours * 12),
    tile(<DirectionsWalkRoundedIcon />, 'Steps', vitals.steps.toLocaleString(), '', '#f59f00', (vitals.steps / 12000) * 100),
    tile(<WaterDropRoundedIcon />, 'Hydration', vitals.hydration, '%', '#0288d1', vitals.hydration),
    tile(<SpaRoundedIcon />, 'Stress', vitals.stress, '/100', '#2e7d57', 100 - vitals.stress),
  ];

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              Live Vitals · streaming
            </Typography>
            <Typography variant="h4">Today&apos;s readiness {vitals.readiness}/100</Typography>
          </Box>
          <Box sx={{ minWidth: 220, width: { xs: '100%', sm: 'auto' } }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mb: 0.4 }}
            >
              Readiness band
            </Typography>
            <LinearProgress
              variant="determinate"
              value={vitals.readiness}
              sx={{
                height: 10,
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(90deg, #4db6ac 0%, #00796b 60%, #004d40 100%)',
                },
              }}
            />
          </Box>
        </Stack>
        <Grid container spacing={1.5}>
          {cards.map((c) => (
            <Grid item xs={6} sm={4} md={12 / 7} key={c.label}>
              <Stack
                spacing={0.6}
                sx={{
                  p: 1.6,
                  borderRadius: 2,
                  background: 'rgba(236,239,241,0.4)',
                  border: '1px solid rgba(38,50,56,0.04)',
                  height: '100%',
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'white',
                    color: c.accent,
                  }}
                >
                  {c.icon}
                </Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: 10 }}>
                  {c.label}
                </Typography>
                <Typography
                  variant="h5"
                  sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}
                >
                  {c.value}
                  {c.unit && (
                    <Typography component="span" variant="caption" sx={{ ml: 0.4, color: 'text.secondary' }}>
                      {c.unit}
                    </Typography>
                  )}
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={Math.max(8, Math.min(100, c.progress))}
                  sx={{
                    height: 4,
                    '& .MuiLinearProgress-bar': { background: c.accent },
                  }}
                />
              </Stack>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};
