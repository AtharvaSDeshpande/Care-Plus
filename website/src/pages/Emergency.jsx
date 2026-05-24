import { Container, Grid, Card, CardContent, Stack, Box, Typography, Chip, Button, Avatar, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import LocalTaxiRoundedIcon from '@mui/icons-material/LocalTaxiRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import HealingRoundedIcon from '@mui/icons-material/HealingRounded';
import VaccinesRoundedIcon from '@mui/icons-material/VaccinesRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchEmergencyContacts } from '../api/index.js';

const TIP_ICONS = {
  'Chest pain or pressure': FavoriteRoundedIcon,
  'Severe bleeding': HealingRoundedIcon,
  'Allergic reaction': VaccinesRoundedIcon,
};

const SOSCard = ({ data }) => (
  <Card
    sx={{
      background: 'linear-gradient(150deg, #b71c1c 0%, #7f1414 100%)',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        right: -80,
        top: -80,
        width: 260,
        height: 260,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.10)',
      }}
    />
    <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative' }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <LocalHospitalRoundedIcon />
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.85)' }}>
          Emergency · 24×7
        </Typography>
      </Stack>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: { xs: '1.7rem', md: '2.1rem' },
          mt: 1,
          lineHeight: 1.15,
        }}
      >
        Tap once. We do the rest.
      </Typography>
      <Typography variant="body2" sx={{ mt: 1, color: 'rgba(255,255,255,0.84)' }}>
        Care will dispatch an ambulance, alert your family, and route you to the nearest
        available hospital with a bed.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.2} sx={{ mt: 2.5 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<LocalHospitalRoundedIcon />}
          href={`tel:${data?.ambulance || '108'}`}
          sx={{
            background: '#ffffff',
            color: '#b71c1c',
            fontWeight: 800,
            '&:hover': { background: '#ffe0e0' },
          }}
        >
          Call ambulance · {data?.ambulance}
        </Button>
        <Button
          variant="outlined"
          size="large"
          startIcon={<PhoneRoundedIcon />}
          href={`tel:${data?.sosNumber}`}
          sx={{
            borderColor: 'rgba(255,255,255,0.5)',
            color: 'white',
            '&:hover': { borderColor: 'white', background: 'rgba(255,255,255,0.08)' },
          }}
        >
          Talk to Care SOS
        </Button>
      </Stack>
    </CardContent>
  </Card>
);

const HospitalRow = ({ hospital }) => (
  <Stack
    direction={{ xs: 'column', sm: 'row' }}
    spacing={1.6}
    alignItems={{ sm: 'center' }}
    sx={{
      p: 1.8,
      borderRadius: 2,
      background: 'rgba(236,239,241,0.45)',
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 2,
        bgcolor: 'rgba(0,121,107,0.14)',
        color: 'primary.main',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <PlaceRoundedIcon />
    </Box>
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
        {hospital.name}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {hospital.distanceKm} km · ETA {hospital.etaMinutes} min · {hospital.beds}
      </Typography>
    </Box>
    <Stack direction="row" spacing={1}>
      <Button
        size="small"
        variant="outlined"
        startIcon={<PhoneRoundedIcon />}
        href={`tel:${hospital.phone}`}
      >
        Call
      </Button>
      <Button size="small" variant="contained" startIcon={<LocalTaxiRoundedIcon />}>
        Dispatch
      </Button>
    </Stack>
  </Stack>
);

export default function Emergency() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useMockResource(fetchEmergencyContacts, []);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.emergency.eyebrow')}
        title={t('pages.emergency.title')}
        chip={t('pages.emergency.chip')}
        description={t('pages.emergency.description')}
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          {loading || !data ? (
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={1.5}>
                  <Shimmer width="40%" height={16} />
                  <Shimmer width="60%" height={28} />
                  <Shimmer width="80%" height={14} />
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <SOSCard data={data} />
          )}
        </Grid>

        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h4">Nearest hospitals</Typography>
                <Chip
                  size="small"
                  label="Live availability"
                  sx={{ background: 'rgba(46,125,87,0.14)', color: '#1b5e3b', fontWeight: 700 }}
                />
              </Stack>
              <Stack spacing={1.4}>
                {loading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <Shimmer key={i} height={70} radius={12} />
                    ))
                  : data?.nearestHospitals.map((h) => <HospitalRow key={h.id} hospital={h} />)}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Emergency contacts
              </Typography>
              <Stack spacing={1.4}>
                {loading
                  ? Array.from({ length: 3 }).map((_, i) => (
                      <Shimmer key={i} height={56} radius={12} />
                    ))
                  : data?.familyContacts.map((c) => (
                      <Stack
                        key={c.id}
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        sx={{ p: 1.4, borderRadius: 2, background: 'rgba(236,239,241,0.5)' }}
                      >
                        <Avatar sx={{ bgcolor: 'primary.main', width: 38, height: 38, fontSize: 14 }}>
                          {c.name[0]}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {c.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {c.relation} · {c.phone}
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<PhoneRoundedIcon />}
                          href={`tel:${c.phone}`}
                        >
                          Call
                        </Button>
                      </Stack>
                    ))}
              </Stack>
              <Divider sx={{ my: 2.5 }} />
              <Button fullWidth variant="text" sx={{ color: 'primary.dark' }}>
                + Add a contact
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h4" sx={{ mb: 2 }}>
                Quick first-aid
              </Typography>
              <Grid container spacing={2}>
                {(loading ? Array.from({ length: 3 }) : data.firstAidTips).map((tip, i) => {
                  const Icon = TIP_ICONS[tip?.title] || HealingRoundedIcon;
                  return (
                    <Grid item xs={12} md={4} key={tip?.title || i}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2.5,
                          background: 'rgba(214,69,69,0.06)',
                          border: '1px solid rgba(214,69,69,0.12)',
                          height: '100%',
                        }}
                      >
                        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1 }}>
                          <Icon sx={{ color: '#a02828' }} />
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#7f1414' }}>
                            {tip?.title || <Shimmer width="60%" height={16} />}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ color: '#5a1010' }}>
                          {tip?.body || <Shimmer height={14} />}
                        </Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
