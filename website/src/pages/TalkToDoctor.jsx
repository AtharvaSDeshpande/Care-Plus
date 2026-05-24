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
  Avatar,
  Rating,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  InputAdornment,
  Divider,
} from '@mui/material';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import ChatBubbleRoundedIcon from '@mui/icons-material/ChatBubbleRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchDoctors, fetchSpecialties } from '../api/index.js';

const AVATAR_COLORS = ['#00796b', '#5e35b1', '#d64545', '#f59f00', '#2e7d57', '#3a86ff', '#ec407a'];

const DoctorCard = ({ doctor, hue }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: { xs: 2.4, md: 2.8 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Avatar
          sx={{
            width: 54,
            height: 54,
            bgcolor: hue,
            fontWeight: 700,
            fontSize: '1.1rem',
          }}
        >
          {doctor.initials}
        </Avatar>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={0.6} alignItems="center">
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {doctor.name}
            </Typography>
            <VerifiedRoundedIcon sx={{ color: 'primary.main', fontSize: 16 }} />
          </Stack>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
            {doctor.specialty} · {doctor.experienceYears} yrs · {doctor.hospital}
          </Typography>
          <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mt: 0.6 }}>
            <Rating value={doctor.rating} precision={0.1} readOnly size="small" sx={{ color: '#f59f00' }} />
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              {doctor.rating}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              ({doctor.reviews.toLocaleString('en-IN')} reviews)
            </Typography>
          </Stack>
        </Box>
      </Stack>

      <Stack direction="row" spacing={0.8} sx={{ mt: 1.8, flexWrap: 'wrap', rowGap: 0.6 }} useFlexGap>
        {doctor.languages.map((lang) => (
          <Chip
            key={lang}
            size="small"
            label={lang}
            sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', height: 22, fontSize: 11 }}
          />
        ))}
      </Stack>

      <Divider sx={{ my: 2 }} />

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="overline" color="text.secondary">
            Consult fee
          </Typography>
          <Typography variant="h5" sx={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
            ₹ {doctor.feeINR}
          </Typography>
        </Box>
        <Stack alignItems="flex-end" spacing={0.4}>
          {doctor.onlineNow ? (
            <Chip
              size="small"
              icon={<BoltRoundedIcon sx={{ color: '#2e7d57 !important', fontSize: 14 }} />}
              label={`Available in ${doctor.etaMinutes} min`}
              sx={{ background: 'rgba(46,125,87,0.14)', color: '#1b5e3b', fontWeight: 700 }}
            />
          ) : (
            <Chip
              size="small"
              label="Book a slot"
              sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', fontWeight: 600 }}
            />
          )}
        </Stack>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<VideoCallRoundedIcon />}
        >
          Video call
        </Button>
        <Button variant="outlined" startIcon={<ChatBubbleRoundedIcon />}>
          Chat
        </Button>
      </Stack>
    </CardContent>
  </Card>
);

const DoctorSkeleton = () => (
  <Card>
    <CardContent sx={{ p: 2.8 }}>
      <Stack direction="row" spacing={2}>
        <Shimmer width={54} height={54} radius={27} />
        <Stack spacing={1} sx={{ flex: 1 }}>
          <Shimmer height={18} width="60%" />
          <Shimmer height={12} width="80%" />
          <Shimmer height={14} width="40%" />
        </Stack>
      </Stack>
      <Box sx={{ mt: 2 }}>
        <Shimmer height={36} radius={18} />
      </Box>
    </CardContent>
  </Card>
);

export default function TalkToDoctor() {
  const { t } = useTranslation();
  const doctors = useMockResource(fetchDoctors, []);
  const specialties = useMockResource(fetchSpecialties, []);

  const [specialty, setSpecialty] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!doctors.data) return [];
    return doctors.data.filter((doc) => {
      const matchesSpecialty = specialty === 'all' || doc.specialtyId === specialty;
      const matchesQuery =
        !query ||
        doc.name.toLowerCase().includes(query.toLowerCase()) ||
        doc.specialty.toLowerCase().includes(query.toLowerCase()) ||
        doc.languages.join(' ').toLowerCase().includes(query.toLowerCase());
      return matchesSpecialty && matchesQuery;
    });
  }, [doctors.data, specialty, query]);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.doctor.eyebrow')}
        title={t('pages.doctor.title')}
        chip={t('pages.doctor.chip')}
        description={t('pages.doctor.description')}
      />

      {doctors.error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={doctors.error} onRetry={doctors.reload} />
        </Box>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <TextField
              size="small"
              fullWidth
              placeholder="Search by doctor, specialty, language…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { md: 360 } }}
            />
            <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
              <ToggleButtonGroup
                value={specialty}
                exclusive
                onChange={(_, v) => v && setSpecialty(v)}
                size="small"
                sx={{
                  flexWrap: 'nowrap',
                  '& .MuiToggleButton-root': {
                    border: '1px solid rgba(38,50,56,0.12)',
                    px: 1.6,
                    py: 0.6,
                    textTransform: 'none',
                    fontWeight: 600,
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                    '&.Mui-selected': {
                      background: 'rgba(0,121,107,0.12)',
                      color: 'primary.dark',
                      borderColor: 'rgba(0,121,107,0.4)',
                    },
                  },
                }}
              >
                <ToggleButton value="all">All</ToggleButton>
                {specialties.data?.map((s) => (
                  <ToggleButton key={s.id} value={s.id}>
                    {s.name}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {!doctors.loading && filtered.length === 0 && (
        <EmptyState
          title="No doctors match that filter"
          description="Try a different specialty or clear the search to see all available doctors."
          actionLabel="Clear filters"
          onAction={() => {
            setSpecialty('all');
            setQuery('');
          }}
        />
      )}

      <Grid container spacing={2}>
        {doctors.loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <DoctorSkeleton />
            </Grid>
          ))}
        {!doctors.loading &&
          filtered.map((doctor, i) => (
            <Grid item xs={12} sm={6} md={4} key={doctor.id}>
              <DoctorCard
                doctor={doctor}
                hue={AVATAR_COLORS[i % AVATAR_COLORS.length]}
              />
            </Grid>
          ))}
      </Grid>
    </Container>
  );
}
