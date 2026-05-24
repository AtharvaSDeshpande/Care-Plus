import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  LinearProgress,
  Button,
  Avatar,
} from '@mui/material';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import HotelRoundedIcon from '@mui/icons-material/HotelRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import HourglassEmptyRoundedIcon from '@mui/icons-material/HourglassEmptyRounded';

import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { UpgradePrompt } from '../components/common/UpgradePrompt.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchForgePlan } from '../api/index.js';

const STATUS_META = {
  done: { color: '#2e7d57', label: 'Done', Icon: CheckCircleRoundedIcon },
  today: { color: '#f59f00', label: 'Today', Icon: PlayArrowRoundedIcon },
  pending: { color: '#546e7a', label: 'Up next', Icon: HourglassEmptyRoundedIcon },
  rest: { color: '#3a86ff', label: 'Rest', Icon: HotelRoundedIcon },
};

const TONE_META = {
  positive: { bg: 'rgba(46,125,87,0.12)', color: '#1b5e3b' },
  warn: { bg: 'rgba(245,159,0,0.16)', color: '#a36a00' },
};

const TodayCard = ({ workout }) => (
  <Card
    sx={{
      background: 'linear-gradient(150deg, #00574c 0%, #00332d 90%)',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        right: -80,
        top: -60,
        width: 240,
        height: 240,
        borderRadius: '50%',
        background: 'rgba(167,255,235,0.12)',
      }}
    />
    <CardContent sx={{ p: { xs: 2.5, md: 3.5 }, position: 'relative' }}>
      <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1 }}>
        <FitnessCenterRoundedIcon />
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.84)' }}>
          Today’s workout · {workout.minutes} min
        </Typography>
      </Stack>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: { xs: '1.6rem', md: '2rem' },
          lineHeight: 1.15,
        }}
      >
        {workout.name}
      </Typography>
      <Chip
        label={`Intensity · ${workout.intensity}`}
        size="small"
        sx={{
          mt: 1.4,
          background: 'rgba(255,255,255,0.16)',
          color: 'white',
          fontWeight: 700,
        }}
      />

      <Box
        sx={{
          mt: 2.5,
          p: 1.8,
          borderRadius: 2,
          background: 'rgba(0,0,0,0.18)',
          borderLeft: '3px solid #a7ffeb',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.6 }}>
          <SmartToyRoundedIcon sx={{ fontSize: 16, color: '#a7ffeb' }} />
          <Typography variant="caption" sx={{ color: '#a7ffeb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Coach AI note
          </Typography>
        </Stack>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)' }}>
          {workout.coachNote}
        </Typography>
      </Box>

      <Stack spacing={1} sx={{ mt: 2.5 }}>
        {workout.blocks.map((block, i) => (
          <Stack
            key={i}
            direction="row"
            spacing={1.4}
            alignItems="center"
            sx={{
              p: 1.4,
              borderRadius: 2,
              background:
                block.kind === 'warmup' || block.kind === 'cooldown'
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(255,255,255,0.14)',
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'rgba(167,255,235,0.18)',
                color: '#a7ffeb',
                display: 'grid',
                placeItems: 'center',
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {i + 1}
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {block.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                {block.reps}
              </Typography>
            </Box>
            <Chip
              label={`${block.minutes} min`}
              size="small"
              sx={{
                background: 'rgba(0,0,0,0.18)',
                color: '#a7ffeb',
                fontWeight: 700,
              }}
            />
          </Stack>
        ))}
      </Stack>

      <Button
        fullWidth
        variant="contained"
        startIcon={<PlayArrowRoundedIcon />}
        sx={{
          mt: 3,
          background: '#fff',
          color: '#00574c',
          fontWeight: 700,
          '&:hover': { background: '#e0f2f1' },
        }}
      >
        Start workout
      </Button>
    </CardContent>
  </Card>
);

const WeekPlan = ({ days }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
          This week’s plan
        </Typography>
        <Chip
          size="small"
          icon={<LocalFireDepartmentRoundedIcon sx={{ fontSize: 14, color: '#e64a19 !important' }} />}
          label="3 / 5 done"
          sx={{ background: 'rgba(230,74,25,0.1)', color: '#bf360c', fontWeight: 700 }}
        />
      </Stack>
      <Stack spacing={1.2}>
        {days.map((d) => {
          const meta = STATUS_META[d.status] || STATUS_META.pending;
          const StatusIcon = meta.Icon;
          return (
            <Stack
              key={d.day}
              direction="row"
              spacing={1.4}
              alignItems="center"
              sx={{
                p: 1.4,
                borderRadius: 2,
                background:
                  d.status === 'today'
                    ? 'rgba(245,159,0,0.08)'
                    : 'rgba(236,239,241,0.5)',
                border: d.status === 'today' ? '1.5px solid rgba(245,159,0,0.45)' : '1px solid transparent',
              }}
            >
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  background: `${meta.color}1a`,
                  color: meta.color,
                  flexShrink: 0,
                }}
              >
                <StatusIcon fontSize="small" />
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {d.day} · {d.focus}
                </Typography>
                {d.minutes > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {d.minutes} min
                  </Typography>
                )}
              </Box>
              <Chip
                label={meta.label}
                size="small"
                sx={{
                  background: `${meta.color}1a`,
                  color: meta.color,
                  fontWeight: 700,
                }}
              />
            </Stack>
          );
        })}
      </Stack>
    </CardContent>
  </Card>
);

const AIInsightsCard = ({ insights }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 2 }}>
        <Avatar sx={{ bgcolor: 'rgba(0,121,107,0.12)', color: 'primary.main', width: 34, height: 34 }}>
          <SmartToyRoundedIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Coach AI · this week
          </Typography>
          <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
            What I’m noticing
          </Typography>
        </Box>
      </Stack>
      <Stack spacing={1.4}>
        {insights.map((insight, i) => {
          const tone = TONE_META[insight.tone] || TONE_META.positive;
          return (
            <Box
              key={i}
              sx={{
                p: 1.4,
                borderRadius: 2,
                background: tone.bg,
                borderLeft: `3px solid ${tone.color}`,
              }}
            >
              <Typography variant="body2" sx={{ color: tone.color, fontWeight: 500 }}>
                {insight.text}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </CardContent>
  </Card>
);

const ProgressCard = ({ progress }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
          Weekly progress
        </Typography>
        <Chip
          size="small"
          icon={<EmojiEventsRoundedIcon sx={{ fontSize: 14, color: '#f59f00 !important' }} />}
          label={`${progress.weeklyMinutes} / ${progress.weeklyTargetMinutes} min`}
          sx={{ background: 'rgba(245,159,0,0.12)', color: '#a36a00', fontWeight: 700 }}
        />
      </Stack>
      <LinearProgress
        variant="determinate"
        value={(progress.weeklyMinutes / progress.weeklyTargetMinutes) * 100}
        sx={{
          height: 8,
          mb: 2,
          '& .MuiLinearProgress-bar': { background: 'linear-gradient(90deg, #4db6ac, #00796b)' },
        }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {progress.caloriesBurned} calories burned this week
      </Typography>

      <Typography variant="overline" color="text.secondary">
        Personal bests
      </Typography>
      <Stack spacing={1.2} sx={{ mt: 1 }}>
        {progress.personalBests.map((pb) => (
          <Stack
            key={pb.metric}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ p: 1.4, borderRadius: 2, background: 'rgba(236,239,241,0.5)' }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {pb.metric}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {pb.improvedBy}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
              {pb.value}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </CardContent>
  </Card>
);

function ForgeContent() {
  const { data, loading, error, reload } = useMockResource(fetchForgePlan, []);

  if (error) return <ErrorPanel error={error} onRetry={reload} />;

  if (loading || !data) {
    return (
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Shimmer height={20} width="50%" />
              <Box sx={{ mt: 2 }}>
                <Shimmer height={32} width="80%" />
              </Box>
              <Box sx={{ mt: 2 }}>
                <Shimmer height={60} radius={12} />
              </Box>
              <Box sx={{ mt: 2 }}>
                <Shimmer height={40} radius={12} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Shimmer height={18} width="40%" />
              <Box sx={{ mt: 2 }}>
                <Shimmer height={32} radius={10} />
              </Box>
              <Box sx={{ mt: 1 }}>
                <Shimmer height={32} radius={10} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12} md={7}>
        <TodayCard workout={data.todayWorkout} />
      </Grid>
      <Grid item xs={12} md={5}>
        <Stack spacing={2.5}>
          <WeekPlan days={data.weekPlan} />
          <AIInsightsCard insights={data.aiInsights} />
        </Stack>
      </Grid>
      <Grid item xs={12} md={7}>
        <ProgressCard progress={data.progress} />
      </Grid>
      <Grid item xs={12} md={5}>
        <Card sx={{ height: '100%' }}>
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1.4 }}>
              <Avatar sx={{ bgcolor: 'rgba(94,53,177,0.12)', color: '#5e35b1', width: 36, height: 36 }}>
                <SmartToyRoundedIcon />
              </Avatar>
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Program
                </Typography>
                <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
                  {data.programName}
                </Typography>
              </Box>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Coached by {data.coach}. Week {data.week} of {data.totalWeeks}. Plan adapts
              every Sunday based on your sleep, soreness, and last week’s output.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
              <Chip
                size="small"
                icon={<LocalFireDepartmentRoundedIcon sx={{ fontSize: 14, color: '#e64a19 !important' }} />}
                label={`${data.streakDays}-day streak`}
                sx={{ background: 'rgba(230,74,25,0.1)', color: '#bf360c', fontWeight: 700 }}
              />
              <Chip
                size="small"
                label={`Week ${data.week} of ${data.totalWeeks}`}
                sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700 }}
              />
            </Stack>
            <Button fullWidth variant="outlined" sx={{ mt: 2.5 }}>
              Adjust my program
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default function Forge() {
  const { t } = useTranslation();

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.forge.eyebrow')}
        title={t('pages.forge.title')}
        chip={t('pages.forge.chip')}
        description={t('pages.forge.description')}
      />

      <UpgradePrompt
        requires="individual"
        title={t('pages.forge.upgradeTitle')}
        description={t('pages.forge.upgradeBody')}
        perks={t('pages.forge.upgradePerks', { returnObjects: true })}
      >
        <ForgeContent />
      </UpgradePrompt>
    </Container>
  );
}
