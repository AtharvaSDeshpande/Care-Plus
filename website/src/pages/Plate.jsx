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
  Divider,
} from '@mui/material';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CameraAltRoundedIcon from '@mui/icons-material/CameraAltRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';

import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { UpgradePrompt } from '../components/common/UpgradePrompt.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchPlateLog } from '../api/index.js';

const TONE_META = {
  positive: { bg: 'rgba(46,125,87,0.12)', color: '#1b5e3b' },
  warn: { bg: 'rgba(245,159,0,0.16)', color: '#a36a00' },
};

const MACRO_COLORS = {
  protein: '#d64545',
  carbs: '#f59f00',
  fat: '#5e35b1',
  fibre: '#2e7d57',
};

const MacroBar = ({ label, eaten, target, unit }) => {
  const pct = Math.min(100, (eaten / target) * 100);
  const color = MACRO_COLORS[label] || '#00796b';
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
          {eaten}{unit} / {target}{unit}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 8,
          '& .MuiLinearProgress-bar': { background: color },
        }}
      />
    </Box>
  );
};

const MealList = ({ meals }) => (
  <Stack spacing={1.6}>
    {meals.map((meal) => {
      const mealCals = meal.items.reduce((acc, it) => acc + it.calories, 0);
      return (
        <Card key={meal.id} sx={{ background: 'rgba(236,239,241,0.4)' }}>
          <CardContent sx={{ p: { xs: 1.8, md: 2.2 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {meal.label}
              </Typography>
              <Chip
                size="small"
                icon={<LocalFireDepartmentRoundedIcon sx={{ fontSize: 14, color: '#e64a19 !important' }} />}
                label={`${mealCals} kcal`}
                sx={{ background: 'rgba(230,74,25,0.1)', color: '#bf360c', fontWeight: 700 }}
              />
            </Stack>
            <Stack spacing={0.6}>
              {meal.items.map((item, i) => (
                <Stack
                  key={i}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ py: 0.4 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: 'text.disabled' }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.portion} · {item.protein}g protein
                      </Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                    {item.calories} kcal
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      );
    })}
  </Stack>
);

function PlateContent() {
  const { data, loading, error, reload } = useMockResource(fetchPlateLog, []);

  if (error) return <ErrorPanel error={error} onRetry={reload} />;

  if (loading || !data) {
    return (
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Shimmer height={18} width="40%" />
              <Box sx={{ mt: 2 }}>
                <Shimmer height={32} width="60%" />
              </Box>
              <Box sx={{ mt: 2 }}>
                <Shimmer height={8} radius={4} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Shimmer height={18} width="30%" />
              <Box sx={{ mt: 2 }}>
                <Shimmer height={60} radius={12} />
              </Box>
              <Box sx={{ mt: 1.4 }}>
                <Shimmer height={60} radius={12} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  const { today, weekly, aiInsights, suggestionsForTomorrow } = data;
  const calsLeft = Math.max(0, today.caloriesTarget - today.caloriesEaten);

  return (
    <Grid container spacing={2.5}>
      <Grid item xs={12} md={5}>
        <Stack spacing={2.5}>
          <Card
            sx={{
              background: 'linear-gradient(150deg, #fff3e0 0%, #ffe0b2 80%)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                right: -60,
                top: -60,
                width: 200,
                height: 200,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.4)',
              }}
            />
            <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative' }}>
              <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1 }}>
                <RestaurantRoundedIcon sx={{ color: '#bf360c' }} />
                <Typography variant="overline" sx={{ color: '#7a2900' }}>
                  Today’s plate
                </Typography>
              </Stack>
              <Typography
                sx={{
                  fontFamily: '"Space Grotesk", sans-serif',
                  fontWeight: 700,
                  fontSize: { xs: '2rem', md: '2.4rem' },
                  color: '#3e2723',
                  lineHeight: 1,
                }}
              >
                {today.caloriesEaten}
                <Typography
                  component="span"
                  sx={{
                    ml: 0.6,
                    fontFamily: '"Inter", sans-serif',
                    fontWeight: 500,
                    fontSize: '1rem',
                    color: 'rgba(62,39,35,0.65)',
                  }}
                >
                  / {today.caloriesTarget} kcal
                </Typography>
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, color: 'rgba(62,39,35,0.78)' }}>
                {calsLeft} kcal still to go today — Care suggests a protein-rich dinner.
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(today.caloriesEaten / today.caloriesTarget) * 100}
                sx={{
                  mt: 2,
                  height: 10,
                  background: 'rgba(255,255,255,0.6)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #f59f00, #bf360c)',
                  },
                }}
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<CameraAltRoundedIcon />}
                  sx={{
                    background: '#3e2723',
                    color: 'white',
                    '&:hover': { background: '#5d4037' },
                  }}
                >
                  Snap & log a meal
                </Button>
                <Button startIcon={<AddRoundedIcon />} sx={{ color: '#3e2723' }}>
                  Add manually
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
                  Macros
                </Typography>
                <Chip
                  size="small"
                  label={`${weekly.proteinAdherenceDays}/7 protein days`}
                  sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700 }}
                />
              </Stack>
              <Stack spacing={2}>
                {Object.entries(today.macros).map(([key, m]) => (
                  <MacroBar
                    key={key}
                    label={key}
                    eaten={m.eaten}
                    target={m.target}
                    unit={m.unit}
                  />
                ))}
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Stack direction="row" spacing={1.4} alignItems="center">
                <WaterDropRoundedIcon sx={{ color: '#0288d1' }} />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Hydration · {today.hydration.glasses}/{today.hydration.target} glasses
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={(today.hydration.glasses / today.hydration.target) * 100}
                    sx={{
                      height: 6,
                      mt: 0.6,
                      '& .MuiLinearProgress-bar': { background: '#0288d1' },
                    }}
                  />
                </Box>
                <Button size="small" startIcon={<AddRoundedIcon />} sx={{ color: '#0288d1' }}>
                  Glass
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>

      <Grid item xs={12} md={7}>
        <Stack spacing={2.5}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
                  Today’s meals
                </Typography>
                <Button size="small" startIcon={<AddRoundedIcon />}>
                  Add meal
                </Button>
              </Stack>
              <MealList meals={today.meals} />
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 2 }}>
                <Avatar
                  sx={{
                    bgcolor: 'rgba(94,53,177,0.12)',
                    color: '#5e35b1',
                    width: 36,
                    height: 36,
                  }}
                >
                  <SmartToyRoundedIcon fontSize="small" />
                </Avatar>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Plate AI · this week
                  </Typography>
                  <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
                    Tomorrow’s plate, drafted
                  </Typography>
                </Box>
              </Stack>
              <Stack spacing={1.4} sx={{ mb: 2 }}>
                {aiInsights.map((insight, i) => {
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

              <Typography variant="overline" color="text.secondary">
                Suggestions for tomorrow
              </Typography>
              <Stack spacing={1.4} sx={{ mt: 1 }}>
                {suggestionsForTomorrow.map((s, i) => (
                  <Stack
                    key={i}
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.4}
                    sx={{
                      p: 1.6,
                      borderRadius: 2,
                      background: 'rgba(236,239,241,0.5)',
                    }}
                  >
                    <Chip
                      label={s.meal}
                      size="small"
                      sx={{
                        background: 'white',
                        color: 'primary.dark',
                        fontWeight: 700,
                        alignSelf: 'flex-start',
                      }}
                    />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {s.suggestion}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {s.why}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>
    </Grid>
  );
}

export default function Plate() {
  const { t } = useTranslation();
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.plate.eyebrow')}
        title={t('pages.plate.title')}
        chip={t('pages.plate.chip')}
        description={t('pages.plate.description')}
      />

      <UpgradePrompt
        requires="individual"
        title={t('pages.plate.upgradeTitle')}
        description={t('pages.plate.upgradeBody')}
        perks={t('pages.plate.upgradePerks', { returnObjects: true })}
      >
        <PlateContent />
      </UpgradePrompt>
    </Container>
  );
}
