import { Grid, Box, Typography, Stack, Chip, Tooltip } from '@mui/material';
import { motion } from 'framer-motion';
import NightsStayRoundedIcon from '@mui/icons-material/NightsStayRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import { Shimmer } from '../common/Shimmer.jsx';
import { EmptyState } from '../common/EmptyState.jsx';

const MotionBox = motion(Box);

const formatTime = (time) => {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hr = ((h + 11) % 12) + 1;
  return `${hr}:${m.toString().padStart(2, '0')} ${period}`;
};

const partOfDay = (time) => {
  const [h] = time.split(':').map(Number);
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  if (h < 20) return 'Evening';
  return 'Night';
};

export const SlotGrid = ({ slots, loading, value, onChange, visitType = 'home' }) => {
  if (loading) {
    return (
      <Grid container spacing={1.4}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Grid item xs={6} sm={4} md={3} key={i}>
            <Box
              sx={{
                p: 1.6,
                borderRadius: 2,
                background: 'rgba(236,239,241,0.4)',
                height: 92,
              }}
            >
              <Shimmer height={16} width="60%" />
              <Box sx={{ mt: 1 }}>
                <Shimmer height={12} width="80%" />
              </Box>
              <Box sx={{ mt: 1 }}>
                <Shimmer height={12} width="40%" />
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    );
  }

  const available = slots?.filter((s) => s.remaining > 0) || [];

  if (!available.length) {
    return (
      <EmptyState
        title="No open slots for this day"
        description="Try a different date or visit type — we open new windows every 30 minutes."
        actionLabel="Pick a different day"
      />
    );
  }

  return (
    <Grid container spacing={1.4}>
      {slots.map((slot) => {
        const isFull = slot.remaining === 0;
        const selected = value === slot.id;
        return (
          <Grid item xs={6} sm={4} md={3} key={slot.id}>
            <Tooltip
              arrow
              placement="top"
              title={
                <Stack spacing={0.3}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {slot.specialist}
                  </Typography>
                  <Typography variant="caption">{slot.modality}</Typography>
                </Stack>
              }
            >
              <MotionBox
                role="button"
                tabIndex={isFull ? -1 : 0}
                aria-disabled={isFull}
                onClick={() => !isFull && onChange(slot.id)}
                onKeyDown={(e) => {
                  if (!isFull && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onChange(slot.id);
                  }
                }}
                whileHover={!isFull ? { y: -3 } : {}}
                transition={{ duration: 0.16 }}
                sx={{
                  p: 1.6,
                  borderRadius: 2,
                  cursor: isFull ? 'not-allowed' : 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1.5px solid',
                  borderColor: selected ? 'primary.main' : 'transparent',
                  background: isFull
                    ? 'rgba(236,239,241,0.5)'
                    : selected
                      ? 'rgba(0,121,107,0.08)'
                      : 'white',
                  opacity: isFull ? 0.55 : 1,
                  boxShadow: selected ? '0 14px 30px -22px rgba(0,121,107,0.55)' : 'none',
                  transition: 'all 180ms ease',
                  outline: 'none',
                  '&:focus-visible': { boxShadow: '0 0 0 3px rgba(0,121,107,0.25)' },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography
                    sx={{
                      fontFamily: '"Space Grotesk", sans-serif',
                      fontWeight: 700,
                      fontSize: '1.05rem',
                      color: 'secondary.main',
                    }}
                  >
                    {formatTime(slot.time)}
                  </Typography>
                  {visitType === 'home' && slot.isLateHome && !isFull && (
                    <Chip
                      icon={<NightsStayRoundedIcon sx={{ fontSize: 14, color: '#a36a00 !important' }} />}
                      label="Night"
                      size="small"
                      sx={{
                        background: 'rgba(245,159,0,0.16)',
                        color: '#a36a00',
                        fontWeight: 700,
                        height: 22,
                      }}
                    />
                  )}
                  {visitType !== 'home' && !isFull && (
                    <Chip
                      icon={<LightModeRoundedIcon sx={{ fontSize: 14, color: '#00574c !important' }} />}
                      label={partOfDay(slot.time)}
                      size="small"
                      sx={{
                        background: 'rgba(0,121,107,0.08)',
                        color: 'primary.dark',
                        fontWeight: 600,
                        height: 22,
                      }}
                    />
                  )}
                </Stack>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.6 }}>
                  {slot.modality}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    mt: 0.4,
                    fontWeight: 600,
                    color: isFull ? 'error.main' : 'primary.dark',
                  }}
                >
                  {isFull ? 'Full' : `${slot.remaining} of ${slot.capacity} open`}
                </Typography>
              </MotionBox>
            </Tooltip>
          </Grid>
        );
      })}
    </Grid>
  );
};
