import { Grid, Card, CardContent, Typography, Stack, Box, Chip } from '@mui/material';
import { Shimmer } from '../common/Shimmer.jsx';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';

const SummaryCard = ({ icon, accent, label, value, helper }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 2.4 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.2 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            background: `${accent}1a`,
            color: accent,
          }}
        >
          {icon}
        </Box>
        <Typography variant="overline" color="text.secondary">
          {label}
        </Typography>
      </Stack>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: '1.7rem',
          color: 'secondary.main',
          lineHeight: 1.1,
        }}
      >
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.6 }}>
        {helper}
      </Typography>
    </CardContent>
  </Card>
);

export const VaultSummary = ({ rows, loading }) => {
  if (loading) {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={6} md={3} key={i}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 2.4 }}>
                <Shimmer height={28} width={28} radius={14} />
                <Box sx={{ mt: 1.5 }}>
                  <Shimmer height={16} width="60%" />
                </Box>
                <Box sx={{ mt: 1.2 }}>
                  <Shimmer height={28} width="40%" />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  const total = rows.length;
  const action = rows.filter((r) => r.status === 'attention').length;
  const optimal = rows.filter((r) => r.status === 'optimal').length;
  const watch = rows.filter((r) => r.status === 'watch').length;

  return (
    <Grid container spacing={2}>
      <Grid item xs={6} md={3}>
        <SummaryCard
          icon={<ShieldRoundedIcon />}
          accent="#00796b"
          label="Sealed records"
          value={total}
          helper="Each lab, panel & note is custody-locked."
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <SummaryCard
          icon={<CheckCircleRoundedIcon />}
          accent="#2e7d57"
          label="In custody band"
          value={`${optimal}/${total}`}
          helper="Metrics trending within target range."
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <SummaryCard
          icon={<WarningAmberRoundedIcon />}
          accent="#f59f00"
          label="On watch"
          value={watch}
          helper="Drifting metrics flagged by Care."
        />
      </Grid>
      <Grid item xs={6} md={3}>
        <SummaryCard
          icon={<InsightsRoundedIcon />}
          accent="#d64545"
          label="Action queued"
          value={action}
          helper="Specialist actions opened automatically."
        />
      </Grid>
    </Grid>
  );
};
