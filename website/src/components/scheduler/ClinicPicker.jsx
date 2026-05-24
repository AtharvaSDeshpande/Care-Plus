import { Box, Stack, Typography, Chip, Rating, Grid } from '@mui/material';
import { motion } from 'framer-motion';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import { Shimmer } from '../common/Shimmer.jsx';

const MotionBox = motion(Box);

const ClinicCard = ({ clinic, selected, onSelect }) => (
  <MotionBox
    role="button"
    tabIndex={0}
    onClick={() => onSelect(clinic.id)}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(clinic.id);
      }
    }}
    whileHover={{ y: -2 }}
    transition={{ duration: 0.16 }}
    sx={{
      cursor: 'pointer',
      p: { xs: 2, md: 2.2 },
      borderRadius: 2.5,
      border: '1.5px solid',
      borderColor: selected ? 'primary.main' : 'rgba(38,50,56,0.08)',
      background: selected ? 'rgba(0,121,107,0.06)' : 'white',
      transition: 'all 180ms ease',
      outline: 'none',
      '&:focus-visible': { boxShadow: '0 0 0 3px rgba(0,121,107,0.25)' },
      height: '100%',
    }}
  >
    <Stack direction="row" spacing={1.4} alignItems="flex-start">
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          background: selected ? 'primary.main' : 'rgba(0,121,107,0.1)',
          color: selected ? 'white' : 'primary.main',
          flexShrink: 0,
        }}
      >
        <PlaceRoundedIcon />
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, lineHeight: 1.2, color: 'secondary.main' }}
            noWrap
          >
            {clinic.name}
          </Typography>
          <Chip
            size="small"
            label={`${clinic.distanceKm} km`}
            sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700, height: 20, fontSize: 11 }}
          />
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3 }} noWrap>
          {clinic.address}
        </Typography>
        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mt: 0.8 }}>
          <Rating value={clinic.rating} precision={0.1} readOnly size="small" sx={{ color: '#f59f00' }} />
          <Typography variant="caption" sx={{ fontWeight: 700 }}>
            {clinic.rating}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            ({clinic.reviews.toLocaleString('en-IN')})
          </Typography>
        </Stack>
        <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 0.6, color: 'text.secondary' }}>
          <AccessTimeRoundedIcon sx={{ fontSize: 14 }} />
          <Typography variant="caption">{clinic.hours}</Typography>
        </Stack>
      </Box>
    </Stack>
  </MotionBox>
);

export const ClinicPicker = ({ clinics, loading, value, onChange }) => {
  if (loading) {
    return (
      <Grid container spacing={1.4}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={12} sm={6} key={i}>
            <Box sx={{ p: 2, borderRadius: 2.5, background: 'rgba(236,239,241,0.4)', height: 120 }}>
              <Stack direction="row" spacing={1.4}>
                <Shimmer width={40} height={40} radius={12} />
                <Stack spacing={1} sx={{ flex: 1 }}>
                  <Shimmer height={16} width="80%" />
                  <Shimmer height={12} width="60%" />
                  <Shimmer height={12} width="40%" />
                </Stack>
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    );
  }
  return (
    <Grid container spacing={1.4}>
      {clinics?.map((clinic) => (
        <Grid item xs={12} sm={6} key={clinic.id}>
          <ClinicCard
            clinic={clinic}
            selected={value === clinic.id}
            onSelect={onChange}
          />
        </Grid>
      ))}
    </Grid>
  );
};
