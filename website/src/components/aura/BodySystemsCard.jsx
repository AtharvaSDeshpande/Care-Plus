import {
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
  Box,
  Chip,
  Tooltip,
} from '@mui/material';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import BoltRounded from '@mui/icons-material/BoltRounded';
import PsychologyRounded from '@mui/icons-material/PsychologyRounded';
import AirRounded from '@mui/icons-material/AirRounded';
import ShieldRounded from '@mui/icons-material/ShieldRounded';
import AccessibilityNewRounded from '@mui/icons-material/AccessibilityNewRounded';
import BedtimeRounded from '@mui/icons-material/BedtimeRounded';
import RestaurantRounded from '@mui/icons-material/RestaurantRounded';
import { Shimmer } from '../common/Shimmer.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { formatDistanceToNow } from 'date-fns';

const ICONS = {
  FavoriteRounded,
  BoltRounded,
  PsychologyRounded,
  AirRounded,
  ShieldRounded,
  AccessibilityNewRounded,
  BedtimeRounded,
  RestaurantRounded,
};

const STATE_META = {
  optimal: { color: '#2e7d57', label: 'Optimal', tint: 'rgba(46,125,87,0.12)' },
  monitoring: { color: '#00796b', label: 'Monitoring', tint: 'rgba(0,121,107,0.12)' },
  watch: { color: '#f59f00', label: 'Watch', tint: 'rgba(245,159,0,0.16)' },
  attention: { color: '#d64545', label: 'Action', tint: 'rgba(214,69,69,0.14)' },
};

const SystemTile = ({ system }) => {
  const Icon = ICONS[system.icon] || FavoriteRounded;
  const meta = STATE_META[system.state] || STATE_META.monitoring;
  return (
    <Tooltip
      arrow
      placement="top"
      title={
        <Box>
          <Typography variant="caption" sx={{ display: 'block', fontWeight: 600 }}>
            {system.name} · {meta.label}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', opacity: 0.84, mt: 0.4 }}>
            {system.summary}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', mt: 0.4, opacity: 0.7 }}>
            Reviewed {formatDistanceToNow(new Date(system.lastReviewed), { addSuffix: true })}
          </Typography>
        </Box>
      }
    >
      <Box
        sx={{
          p: 2,
          borderRadius: 2.5,
          border: '1px solid',
          borderColor: meta.tint,
          background: `linear-gradient(180deg, ${meta.tint} 0%, rgba(255,255,255,0.6) 100%)`,
          height: '100%',
          cursor: 'pointer',
          transition: 'transform 180ms ease, box-shadow 180ms ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 14px 30px -20px rgba(38,50,56,0.4)',
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: 'white',
              color: meta.color,
              boxShadow: '0 4px 14px -8px rgba(38,50,56,0.4)',
            }}
          >
            <Icon fontSize="small" />
          </Box>
          <Chip
            size="small"
            label={meta.label}
            sx={{
              background: 'white',
              color: meta.color,
              fontWeight: 700,
              border: `1px solid ${meta.color}33`,
            }}
          />
        </Stack>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'secondary.main' }}>
          {system.name}
        </Typography>
        <Stack direction="row" alignItems="baseline" spacing={1}>
          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontSize: '1.4rem',
              fontWeight: 700,
              color: meta.color,
            }}
          >
            {system.score}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            / 100
          </Typography>
        </Stack>
      </Box>
    </Tooltip>
  );
};

export const BodySystemsCard = ({ systems, loading, error }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="flex-start"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="overline" color="text.secondary">
            Human Heatmap
          </Typography>
          <Typography variant="h4">Body Systems · live custody view</Typography>
        </Box>
        <Chip
          size="small"
          label="8 systems tracked"
          sx={{ background: 'rgba(0,121,107,0.08)', color: 'primary.dark', fontWeight: 600 }}
        />
      </Stack>
      {loading && (
        <Grid container spacing={1.5}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={6} sm={4} md={3} key={i}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  background: 'rgba(236,239,241,0.4)',
                  height: 132,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Shimmer height={28} width={28} radius={14} />
                <Shimmer height={16} width="80%" />
                <Shimmer height={20} width="40%" />
              </Box>
            </Grid>
          ))}
        </Grid>
      )}
      {!loading && systems && systems.length === 0 && (
        <EmptyState
          title="Body systems not synced yet"
          description="Pair a wearable or import your latest panel — Care will build your heatmap within 60 seconds."
          actionLabel="Pair a device"
        />
      )}
      {!loading && systems && systems.length > 0 && (
        <Grid container spacing={1.5}>
          {systems.map((sys) => (
            <Grid item xs={6} sm={4} md={3} key={sys.key}>
              <SystemTile system={sys} />
            </Grid>
          ))}
        </Grid>
      )}
    </CardContent>
  </Card>
);
