import { Box, Stack, Typography, Chip, Card, CardContent, Skeleton } from '@mui/material';
import { motion } from 'framer-motion';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import { Shimmer } from '../common/Shimmer.jsx';

const RADIUS = 86;
const CIRC = 2 * Math.PI * RADIUS;

const START_ANGLE = 135;

const Gauge = ({ score, band }) => {
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <Box
      sx={{
        position: 'relative',
        width: { xs: 180, sm: 200, md: 220 },
        height: { xs: 180, sm: 200, md: 220 },
        flexShrink: 0,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 220 220">
        <defs>
          <linearGradient id="gauge-bg" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#eceff1" />
            <stop offset="100%" stopColor="#cfd8dc" />
          </linearGradient>
          <linearGradient id="gauge-fg" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#4db6ac" />
            <stop offset="55%" stopColor="#00796b" />
            <stop offset="100%" stopColor="#004d40" />
          </linearGradient>
        </defs>
        <g transform={`rotate(${START_ANGLE} 110 110)`}>
          <circle
            cx="110"
            cy="110"
            r={RADIUS}
            fill="none"
            stroke="url(#gauge-bg)"
            strokeWidth="18"
            strokeLinecap="round"
            strokeDasharray={`${CIRC * 0.75} ${CIRC}`}
          />
          <motion.circle
            cx="110"
            cy="110"
            r={RADIUS}
            fill="none"
            stroke="url(#gauge-fg)"
            strokeWidth="18"
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${CIRC}` }}
            animate={{ strokeDasharray: `${CIRC * 0.75 * pct} ${CIRC}` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </g>
      </svg>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Stack alignItems="center" spacing={0.2}>
          <Typography variant="overline" color="text.secondary">
            Custody Score
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              fontSize: { xs: '2.6rem', sm: '3rem', md: '3.4rem' },
              color: 'secondary.main',
              lineHeight: 1,
            }}
          >
            {score}
          </Typography>
          <Chip
            label={band}
            size="small"
            sx={{
              background: 'rgba(0,121,107,0.1)',
              color: 'primary.dark',
              fontWeight: 700,
              mt: 0.5,
            }}
          />
        </Stack>
      </Box>
    </Box>
  );
};

export const HealthScoreGauge = ({ data, loading }) => {
  if (loading || !data) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent
          sx={{
            p: { xs: 2.5, md: 3 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 2, md: 3 },
            alignItems: { xs: 'flex-start', sm: 'center' },
          }}
        >
          <Skeleton
            variant="circular"
            sx={{
              width: { xs: 180, sm: 200, md: 220 },
              height: { xs: 180, sm: 200, md: 220 },
              flexShrink: 0,
              mx: { xs: 'auto', sm: 0 },
            }}
          />
          <Stack spacing={1.5} sx={{ flexGrow: 1, width: '100%' }}>
            <Shimmer height={20} width="50%" />
            <Shimmer height={14} width="70%" />
            <Shimmer height={14} width="60%" />
            <Shimmer height={14} width="65%" />
          </Stack>
        </CardContent>
      </Card>
    );
  }

  const positive = data.delta >= 0;

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 2, sm: 3 }}
          alignItems={{ xs: 'center', sm: 'flex-start' }}
        >
          <Gauge score={data.score} band={data.band} />
          <Stack spacing={1.5} sx={{ flex: 1, mt: { sm: 1 } }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                icon={
                  positive ? (
                    <ArrowUpwardRoundedIcon sx={{ fontSize: 14 }} />
                  ) : (
                    <ArrowDownwardRoundedIcon sx={{ fontSize: 14 }} />
                  )
                }
                label={`${positive ? '+' : ''}${data.delta} this week`}
                sx={{
                  background: positive ? 'rgba(46,125,87,0.12)' : 'rgba(214,69,69,0.12)',
                  color: positive ? '#1b5e3b' : '#a02828',
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography variant="h4">What&apos;s moving the needle</Typography>
            <Stack spacing={1.2}>
              {data.drivers.map((driver) => (
                <Stack
                  key={driver.label}
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{
                    py: 1,
                    px: 1.4,
                    borderRadius: 1.5,
                    background: 'rgba(236,239,241,0.5)',
                  }}
                >
                  <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                    {driver.label}
                  </Typography>
                  <Chip
                    label={driver.impact}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      background: driver.impact.startsWith('-')
                        ? 'rgba(214,69,69,0.12)'
                        : 'rgba(0,121,107,0.12)',
                      color: driver.impact.startsWith('-') ? '#a02828' : '#00574c',
                    }}
                  />
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};
