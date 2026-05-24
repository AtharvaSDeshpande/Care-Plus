import { Box, Container, Grid, Button } from '@mui/material';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { HealthScoreGauge } from '../components/aura/HealthScoreGauge.jsx';
import { BodySystemsCard } from '../components/aura/BodySystemsCard.jsx';
import { VitalsStrip } from '../components/aura/VitalsStrip.jsx';
import { DailyBriefing } from '../components/aura/DailyBriefing.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import {
  fetchHealthScore,
  fetchBodySystems,
  fetchDailyVitals,
} from '../api/index.js';

export default function AuraDashboard() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const score = useMockResource(fetchHealthScore, []);
  const systems = useMockResource(fetchBodySystems, []);
  const vitals = useMockResource(fetchDailyVitals, []);

  const reloadAll = () => {
    score.reload();
    systems.reload();
    vitals.reload();
  };

  const firstName = profile?.name ? `, ${profile.name.split(' ')[0]}` : '';

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.dashboard.eyebrow')}
        title={t('pages.dashboard.title', { name: firstName })}
        chip={t('pages.dashboard.chip')}
        description={t('pages.dashboard.description')}
        action={
          <Button
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<RefreshRoundedIcon />}
            onClick={reloadAll}
          >
            {t('pages.dashboard.actionRefresh')}
          </Button>
        }
      />

      {score.error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={score.error} onRetry={score.reload} />
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <HealthScoreGauge data={score.data} loading={score.loading} />
        </Grid>
        <Grid item xs={12} md={4}>
          <DailyBriefing profile={profile} />
        </Grid>
        <Grid item xs={12}>
          <VitalsStrip vitals={vitals.data} loading={vitals.loading} />
        </Grid>
        <Grid item xs={12}>
          {systems.error ? (
            <ErrorPanel error={systems.error} onRetry={systems.reload} />
          ) : (
            <BodySystemsCard
              systems={systems.data}
              loading={systems.loading}
              error={systems.error}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}
