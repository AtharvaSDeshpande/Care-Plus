import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Button,
  LinearProgress,
  Avatar,
  IconButton,
} from '@mui/material';
import { motion } from 'framer-motion';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import AcUnitRoundedIcon from '@mui/icons-material/AcUnitRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { TierBadge } from '../components/common/TierBadge.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchDailySpark, fetchStreak } from '../api/index.js';
import { useSubscription } from '../contexts/SubscriptionContext.jsx';

const StreakRing = ({ days, freezes, hasFreeze }) => (
  <Box sx={{ position: 'relative', width: 130, height: 130 }}>
    <svg viewBox="0 0 130 130" width="130" height="130">
      <defs>
        <linearGradient id="streak-fire" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffb74d" />
          <stop offset="100%" stopColor="#e64a19" />
        </linearGradient>
      </defs>
      <circle cx="65" cy="65" r="56" stroke="rgba(38,50,56,0.08)" strokeWidth="10" fill="none" />
      <circle
        cx="65"
        cy="65"
        r="56"
        stroke="url(#streak-fire)"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${Math.min(days, 30) / 30 * (2 * Math.PI * 56)} ${2 * Math.PI * 56}`}
        transform="rotate(-90 65 65)"
      />
    </svg>
    <Stack
      sx={{ position: 'absolute', inset: 0 }}
      alignItems="center"
      justifyContent="center"
      spacing={0.2}
    >
      <LocalFireDepartmentRoundedIcon sx={{ color: '#e64a19', fontSize: 22 }} />
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: '1.8rem',
          color: 'secondary.main',
          lineHeight: 1,
        }}
      >
        {days}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        day streak
      </Typography>
    </Stack>
    {hasFreeze && freezes > 0 && (
      <Chip
        size="small"
        icon={<AcUnitRoundedIcon sx={{ fontSize: 12, color: '#0288d1 !important' }} />}
        label={`${freezes} freeze`}
        sx={{
          position: 'absolute',
          top: -4,
          right: -4,
          background: 'rgba(2,136,209,0.14)',
          color: '#01579b',
          fontWeight: 700,
          height: 22,
          fontSize: 11,
        }}
      />
    )}
  </Box>
);

const QuizCard = ({ quiz, onComplete }) => {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState({});
  const [done, setDone] = useState(false);

  const total = quiz?.questions?.length || 0;
  const current = quiz?.questions?.[step];
  const correctSoFar = useMemo(
    () => Object.entries(picks).filter(([qi, pi]) => quiz.questions[qi]?.correctIndex === pi).length,
    [picks, quiz]
  );

  if (!quiz) return null;

  const pick = (idx) => {
    if (picks[step] != null) return;
    setPicks((p) => ({ ...p, [step]: idx }));
  };
  const next = () => {
    if (step < total - 1) setStep(step + 1);
    else {
      setDone(true);
      onComplete?.(correctSoFar, total);
    }
  };
  const reset = () => {
    setStep(0);
    setPicks({});
    setDone(false);
  };

  const picked = picks[step];
  const isCorrect = picked === current?.correctIndex;

  if (done) {
    const score = correctSoFar;
    const xpEarned = score === total ? quiz.xp + 20 : score >= total - 1 ? quiz.xp : Math.round(quiz.xp * 0.4);
    return (
      <Card sx={{ background: 'linear-gradient(150deg, #00574c 0%, #00332d 80%)', color: 'white' }}>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1.4} alignItems="center">
              <EmojiEventsRoundedIcon sx={{ color: '#a7ffeb', fontSize: 28 }} />
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                Quiz complete
              </Typography>
            </Stack>
            <Typography
              sx={{
                fontFamily: '"Space Grotesk", sans-serif',
                fontWeight: 700,
                fontSize: { xs: '1.7rem', md: '2.1rem' },
              }}
            >
              {score}/{total} right · +{xpEarned} XP
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)' }}>
              {score === total
                ? 'Perfect score. You just extended your streak — see you tomorrow.'
                : score >= total - 1
                  ? 'Almost perfect. The explainers stay in your library for revision.'
                  : 'Good effort. The detailed explainers are in your library — read them and re-try tomorrow.'}
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} sx={{ mt: 1 }}>
              <Button
                onClick={reset}
                variant="contained"
                startIcon={<ReplayRoundedIcon />}
                sx={{ background: '#fff', color: '#00574c', '&:hover': { background: '#e0f2f1' } }}
              >
                Try again
              </Button>
              <Button
                variant="outlined"
                sx={{
                  borderColor: 'rgba(255,255,255,0.4)',
                  color: 'white',
                  '&:hover': { borderColor: 'white', background: 'rgba(255,255,255,0.06)' },
                }}
              >
                See explainer library
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box sx={{ fontSize: 28 }}>{quiz.coverEmoji}</Box>
            <Box>
              <Typography variant="overline" color="text.secondary">
                Daily Spark · {quiz.minutes} min · +{quiz.xp} XP
              </Typography>
              <Typography variant="h4" sx={{ fontSize: { xs: '1.1rem', md: '1.25rem' } }}>
                {quiz.title}
              </Typography>
            </Box>
          </Stack>
          <Chip
            label={`${step + 1} / ${total}`}
            size="small"
            sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700 }}
          />
        </Stack>

        <LinearProgress
          variant="determinate"
          value={((step + (picked != null ? 1 : 0)) / total) * 100}
          sx={{
            mb: 3,
            height: 6,
            '& .MuiLinearProgress-bar': {
              background: 'linear-gradient(90deg, #4db6ac, #00796b)',
            },
          }}
        />

        <Typography
          variant="h5"
          sx={{ fontSize: '1.1rem', lineHeight: 1.4, mb: 2.5 }}
        >
          {current.prompt}
        </Typography>

        <Stack spacing={1.2}>
          {current.options.map((opt, idx) => {
            const isPicked = picked === idx;
            const isCorrectAnswer = current.correctIndex === idx;
            const showResult = picked != null;
            return (
              <motion.div
                key={idx}
                whileHover={picked == null ? { x: 4 } : {}}
                whileTap={picked == null ? { scale: 0.99 } : {}}
              >
                <Box
                  onClick={() => pick(idx)}
                  role="button"
                  sx={{
                    p: 1.8,
                    borderRadius: 2.5,
                    cursor: picked == null ? 'pointer' : 'default',
                    border: '1.5px solid',
                    borderColor: showResult
                      ? isCorrectAnswer
                        ? 'success.main'
                        : isPicked
                          ? 'error.main'
                          : 'divider'
                      : isPicked
                        ? 'primary.main'
                        : 'divider',
                    background: showResult
                      ? isCorrectAnswer
                        ? 'rgba(46,125,87,0.08)'
                        : isPicked
                          ? 'rgba(214,69,69,0.08)'
                          : 'transparent'
                      : 'transparent',
                    transition: 'all 200ms ease',
                  }}
                >
                  <Stack direction="row" spacing={1.4} alignItems="center">
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: 'rgba(38,50,56,0.06)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'text.secondary',
                        flexShrink: 0,
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Box>
                    <Typography variant="body1" sx={{ flexGrow: 1, fontWeight: 500 }}>
                      {opt}
                    </Typography>
                    {showResult && isCorrectAnswer && (
                      <CheckCircleRoundedIcon sx={{ color: 'success.main' }} />
                    )}
                  </Stack>
                </Box>
              </motion.div>
            );
          })}
        </Stack>

        {picked != null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Box
              sx={{
                mt: 2.5,
                p: 2,
                borderRadius: 2,
                background: isCorrect ? 'rgba(46,125,87,0.08)' : 'rgba(245,159,0,0.08)',
                borderLeft: `3px solid ${isCorrect ? '#2e7d57' : '#a36a00'}`,
              }}
            >
              <Typography variant="overline" sx={{ color: isCorrect ? '#1b5e3b' : '#a36a00' }}>
                {isCorrect ? 'Right on' : 'Worth knowing'}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {current.explainer}
              </Typography>
            </Box>
          </motion.div>
        )}

        <Stack direction="row" justifyContent="flex-end" sx={{ mt: 3 }}>
          <Button
            onClick={next}
            disabled={picked == null}
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
          >
            {step === total - 1 ? 'Finish' : 'Next question'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

const LevelCard = ({ streak, tier }) => {
  if (!streak) {
    return (
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Shimmer height={20} width="40%" />
          <Box sx={{ mt: 2 }}>
            <Shimmer height={32} width="60%" />
          </Box>
          <Box sx={{ mt: 1.5 }}>
            <Shimmer height={8} radius={4} />
          </Box>
        </CardContent>
      </Card>
    );
  }
  const pct = (streak.xp / streak.nextLevelXp) * 100;
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Level {streak.level} · {streak.levelName}
            </Typography>
            <Typography variant="h4" sx={{ fontSize: '1.2rem', mt: 0.4 }}>
              {streak.xp} / {streak.nextLevelXp} XP
            </Typography>
          </Box>
          <TierBadge tier={tier} />
        </Stack>
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            height: 10,
            '& .MuiLinearProgress-bar': {
              background: 'linear-gradient(90deg, #4db6ac, #00796b)',
            },
          }}
        />
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          {streak.xpToNext} XP to next level · {streak.weeklyMinutes} min learnt this week
        </Typography>
      </CardContent>
    </Card>
  );
};

const BadgesCard = ({ badges }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.6 }}>
        <EmojiEventsRoundedIcon sx={{ color: '#f59f00' }} />
        <Typography variant="overline" color="text.secondary">
          Recent badges
        </Typography>
      </Stack>
      <Stack spacing={1.2}>
        {badges?.map((b) => (
          <Stack
            key={b.id}
            direction="row"
            spacing={1.4}
            alignItems="center"
            sx={{ p: 1.2, borderRadius: 2, background: 'rgba(236,239,241,0.5)' }}
          >
            <Box sx={{ fontSize: 24 }}>{b.emoji}</Box>
            <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1 }}>
              {b.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date(b.earnedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </CardContent>
  </Card>
);

const LeaderboardCard = ({ rows, tier }) => {
  const isLocked = tier === 'free';
  return (
    <Card sx={{ position: 'relative', overflow: 'hidden' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Weekly leaderboard
            </Typography>
            <Typography variant="h4" sx={{ fontSize: '1.1rem' }}>
              Friends & family
            </Typography>
          </Box>
          {isLocked && (
            <Chip
              icon={<LockRoundedIcon sx={{ fontSize: 12, color: '#5e35b1 !important' }} />}
              label="Family unlock"
              size="small"
              sx={{ background: 'rgba(94,53,177,0.12)', color: '#5e35b1', fontWeight: 700 }}
            />
          )}
        </Stack>
        <Stack spacing={1.2}>
          {rows?.map((r, i) => (
            <Stack
              key={r.id}
              direction="row"
              spacing={1.4}
              alignItems="center"
              sx={{
                p: 1.2,
                borderRadius: 2,
                background: r.you ? 'rgba(0,121,107,0.08)' : 'rgba(236,239,241,0.5)',
                filter: isLocked && !r.you && i > 0 ? 'blur(4px)' : 'none',
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, width: 22, color: 'text.secondary' }}
              >
                #{r.rank}
              </Typography>
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  bgcolor: r.you ? 'primary.main' : 'secondary.main',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {r.name[0]}
              </Avatar>
              <Typography
                variant="body2"
                sx={{ fontWeight: r.you ? 700 : 500, flexGrow: 1 }}
              >
                {r.name}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.dark' }}>
                {r.xp} XP
              </Typography>
            </Stack>
          ))}
        </Stack>
        {isLocked && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              See all family rankings with Constellation
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const HistoryStrip = ({ history, upcoming }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Typography variant="overline" color="text.secondary">
        This week’s Sparks
      </Typography>
      <Typography variant="h4" sx={{ fontSize: '1.1rem', mt: 0.4, mb: 2 }}>
        Catch up or peek ahead
      </Typography>
      <Stack
        direction="row"
        spacing={1.4}
        sx={{ overflowX: 'auto', pb: 1, '&::-webkit-scrollbar': { height: 4 } }}
      >
        {history?.map((q) => (
          <Box
            key={q.id}
            sx={{
              minWidth: 180,
              p: 1.5,
              borderRadius: 2.5,
              border: '1px solid',
              borderColor: q.completed ? 'rgba(0,121,107,0.3)' : 'divider',
              background: q.completed ? 'rgba(0,121,107,0.04)' : '#fff',
              cursor: 'pointer',
              transition: 'transform 180ms ease',
              '&:hover': { transform: 'translateY(-3px)' },
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
              <Box sx={{ fontSize: 22 }}>{q.coverEmoji}</Box>
              {q.completed ? (
                <CheckCircleRoundedIcon sx={{ color: 'success.main', fontSize: 18 }} />
              ) : (
                <Chip
                  label="Catch up"
                  size="small"
                  sx={{ height: 18, fontSize: 10, background: 'rgba(245,159,0,0.14)', color: '#a36a00' }}
                />
              )}
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {new Date(q.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 0.4 }}>
              {q.title}
            </Typography>
          </Box>
        ))}
        {upcoming?.map((q) => (
          <Box
            key={q.id}
            sx={{
              minWidth: 180,
              p: 1.5,
              borderRadius: 2.5,
              border: '1px dashed',
              borderColor: 'divider',
              background: 'rgba(236,239,241,0.4)',
              cursor: 'not-allowed',
              opacity: 0.7,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.8 }}>
              <Box sx={{ fontSize: 22, filter: 'grayscale(1)' }}>{q.coverEmoji}</Box>
              <LockRoundedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {new Date(q.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mt: 0.4, color: 'text.secondary' }}>
              {q.title}
            </Typography>
          </Box>
        ))}
      </Stack>
    </CardContent>
  </Card>
);

export default function DailySpark() {
  const { t } = useTranslation();
  const { data: spark, loading: sparkLoading, error: sparkError, reload } = useMockResource(
    fetchDailySpark,
    []
  );
  const { data: streak, loading: streakLoading } = useMockResource(fetchStreak, []);
  const { tier } = useSubscription();

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.spark.eyebrow')}
        title={t('pages.spark.title')}
        chip={t('pages.spark.chip')}
        description={t('pages.spark.description')}
        action={<TierBadge tier={tier} />}
      />

      {sparkError && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={sparkError} onRetry={reload} />
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Stack spacing={2.5}>
            {/* Streak hero */}
            <Card
              sx={{
                background: 'linear-gradient(150deg, #ffd180 0%, #ff8a65 100%)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  right: -50,
                  top: -50,
                  width: 200,
                  height: 200,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.18)',
                }}
              />
              <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative' }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={3}
                  alignItems={{ xs: 'center', sm: 'center' }}
                >
                  {streak ? (
                    <StreakRing
                      days={streak.currentStreak}
                      freezes={streak.freezesAvailable}
                      hasFreeze={tier !== 'free'}
                    />
                  ) : (
                    <Shimmer width={130} height={130} radius={65} />
                  )}
                  <Box sx={{ flexGrow: 1, color: '#3e2723' }}>
                    <Typography variant="overline" sx={{ color: 'rgba(62,39,35,0.65)' }}>
                      Your streak
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: '"Space Grotesk", sans-serif',
                        fontWeight: 700,
                        fontSize: { xs: '1.6rem', md: '2rem' },
                        mt: 0.4,
                        lineHeight: 1.15,
                      }}
                    >
                      Today’s Spark is ready — keep the flame alive 🔥
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1, color: 'rgba(62,39,35,0.8)' }}>
                      Longest streak: {streak?.longestStreak ?? '—'} days ·{' '}
                      {tier === 'free'
                        ? 'Upgrade to Pulse to bank streak freezes — never lose a streak.'
                        : `${streak?.freezesAvailable ?? 0} streak freezes ready.`}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            {/* Today's quiz */}
            {sparkLoading || !spark ? (
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Shimmer height={20} width="40%" />
                  <Box sx={{ mt: 2 }}>
                    <Shimmer height={28} width="80%" />
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Shimmer height={14} width="100%" />
                  </Box>
                </CardContent>
              </Card>
            ) : (
              <QuizCard quiz={spark.today} />
            )}

            <HistoryStrip history={spark?.history} upcoming={spark?.upcoming} />
          </Stack>
        </Grid>

        <Grid item xs={12} md={4}>
          <Stack spacing={2.5}>
            <LevelCard streak={streak} tier={tier} />
            <BadgesCard badges={streak?.recentBadges} />
            <LeaderboardCard rows={streak?.weeklyLeaderboard} tier={tier} />
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
}
