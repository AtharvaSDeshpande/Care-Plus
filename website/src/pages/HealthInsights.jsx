import { Container, Grid, Card, CardContent, Stack, Box, Typography, Chip, LinearProgress, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BedtimeRoundedIcon from '@mui/icons-material/BedtimeRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import SpaRoundedIcon from '@mui/icons-material/SpaRounded';
import DirectionsWalkRoundedIcon from '@mui/icons-material/DirectionsWalkRounded';
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchInsights } from '../api/index.js';

const ICONS = {
  BedtimeRounded: BedtimeRoundedIcon,
  RestaurantRounded: RestaurantRoundedIcon,
  SpaRounded: SpaRoundedIcon,
  WaterDropRounded: WaterDropRoundedIcon,
  DirectionsWalkRoundedIcon,
};

const TONE_META = {
  positive: { bg: 'rgba(46,125,87,0.12)', color: '#1b5e3b' },
  warn: { bg: 'rgba(245,159,0,0.16)', color: '#a36a00' },
};

const SummaryCard = ({ summary }) => (
  <Card
    sx={{
      background: 'linear-gradient(150deg, #00574c 0%, #00332d 80%)',
      color: 'white',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box sx={{ position: 'absolute', right: -60, top: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(77,182,172,0.18)' }} />
    <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative' }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <TrendingUpRoundedIcon />
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.84)' }}>
          This week
        </Typography>
      </Stack>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: { xs: '2.2rem', md: '2.6rem' },
          mt: 1,
        }}
      >
        You&apos;re trending {summary.band}
      </Typography>
      <Chip
        label={`+${summary.delta} score this week`}
        sx={{ background: 'rgba(255,255,255,0.16)', color: 'white', fontWeight: 700, mt: 1 }}
      />
      <Typography variant="body2" sx={{ mt: 2, color: 'rgba(255,255,255,0.84)' }}>
        {summary.hint}
      </Typography>
    </CardContent>
  </Card>
);

const InsightCard = ({ insight }) => {
  const Icon = ICONS[insight.icon] || SpaRoundedIcon;
  const tone = TONE_META[insight.tone] || TONE_META.positive;
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'grid',
              placeItems: 'center',
              background: tone.bg,
              color: tone.color,
              flexShrink: 0,
            }}
          >
            <Icon />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Typography variant="h5" sx={{ fontSize: '1.05rem' }}>
                {insight.headline}
              </Typography>
              <Chip
                size="small"
                label={insight.impact}
                sx={{ background: tone.bg, color: tone.color, fontWeight: 700, ml: 1 }}
              />
            </Stack>
            <Typography variant="body2" sx={{ mt: 1 }}>
              {insight.body}
            </Typography>
            {insight.action && (
              <Typography
                variant="body2"
                sx={{ mt: 1.2, fontWeight: 600, color: 'primary.dark' }}
              >
                → {insight.action}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

const InsightSkeleton = () => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: 3 }}>
      <Stack direction="row" spacing={1.5}>
        <Shimmer width={44} height={44} radius={12} />
        <Stack spacing={1} sx={{ flex: 1 }}>
          <Shimmer height={18} width="70%" />
          <Shimmer height={14} width="100%" />
          <Shimmer height={14} width="85%" />
        </Stack>
      </Stack>
    </CardContent>
  </Card>
);

export default function HealthInsights() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useMockResource(fetchInsights, []);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.insights.eyebrow')}
        title={t('pages.insights.title')}
        chip={t('pages.insights.chip')}
        description={t('pages.insights.description')}
        action={
          <Button
            variant="outlined"
            size="small"
            component={RouterLink}
            to="/health"
            endIcon={<ArrowForwardRoundedIcon />}
          >
            {t('pages.insights.seeDashboard')}
          </Button>
        }
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          {loading || !data ? (
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={1.5}>
                  <Shimmer width={120} height={14} />
                  <Shimmer width="80%" height={32} />
                  <Shimmer width="50%" height={20} />
                  <Shimmer width="100%" height={14} />
                  <Shimmer width="90%" height={14} />
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <SummaryCard summary={data.weeklySummary} />
          )}
        </Grid>

        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <EmojiEventsRoundedIcon sx={{ color: '#f59f00' }} />
                <Typography variant="overline" color="text.secondary">
                  Recent achievements
                </Typography>
              </Stack>
              {loading || !data ? (
                <Stack spacing={1.4}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Shimmer key={i} height={36} radius={10} />
                  ))}
                </Stack>
              ) : (
                <Stack spacing={1.4}>
                  {data.achievements.map((a) => (
                    <Stack
                      key={a.id}
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      sx={{
                        p: 1.4,
                        borderRadius: 2,
                        background: 'rgba(236,239,241,0.5)',
                      }}
                    >
                      <Box sx={{ fontSize: 22 }}>{a.emoji}</Box>
                      <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1 }}>
                        {a.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(a.earnedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Insights for you
          </Typography>
          <Grid container spacing={2}>
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Grid item xs={12} md={6} key={i}>
                    <InsightSkeleton />
                  </Grid>
                ))
              : data?.insights.map((insight) => (
                  <Grid item xs={12} md={6} key={insight.key}>
                    <InsightCard insight={insight} />
                  </Grid>
                ))}
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Weekly goals
                  </Typography>
                  <Typography variant="h4">Tiny wins, every week</Typography>
                </Box>
                <Chip size="small" label="Resets every Monday" sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 600 }} />
              </Stack>
              <Stack spacing={2}>
                {(loading ? Array.from({ length: 4 }) : data.weeklyGoals).map((goal, i) => (
                  <Box key={goal?.id || i}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {goal?.label || <Shimmer width="60%" height={14} />}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {goal?.progress != null ? `${goal.progress}%` : ''}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={goal?.progress || 0}
                      sx={{
                        height: 8,
                        '& .MuiLinearProgress-bar': {
                          background: goal?.progress >= 80
                            ? 'linear-gradient(90deg, #4db6ac, #00796b)'
                            : goal?.progress >= 50
                              ? '#00796b'
                              : '#f59f00',
                        },
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
