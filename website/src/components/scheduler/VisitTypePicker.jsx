import { Box, Grid, Stack, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';

const ICONS = {
  home: HomeRoundedIcon,
  video: VideoCallRoundedIcon,
  clinic: LocalHospitalRoundedIcon,
};

const MotionBox = motion(Box);

export const VisitTypePicker = ({ visitTypes = [], value, onChange }) => (
  <Grid container spacing={1.6}>
    {visitTypes.map((type) => {
      const Icon = ICONS[type.icon] || HomeRoundedIcon;
      const selected = value === type.id;
      return (
        <Grid item xs={12} sm={4} key={type.id}>
          <MotionBox
            role="button"
            tabIndex={0}
            onClick={() => onChange(type.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChange(type.id);
              }
            }}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            sx={{
              cursor: 'pointer',
              p: { xs: 2, md: 2.4 },
              borderRadius: 3,
              border: '1.5px solid',
              borderColor: selected ? 'primary.main' : 'rgba(38,50,56,0.08)',
              background: selected
                ? 'linear-gradient(160deg, rgba(0,121,107,0.08) 0%, rgba(0,121,107,0.02) 100%)'
                : 'white',
              transition: 'all 180ms ease',
              outline: 'none',
              '&:focus-visible': { boxShadow: '0 0 0 3px rgba(0,121,107,0.25)' },
              position: 'relative',
              height: '100%',
            }}
          >
            <Stack direction="row" spacing={1.6} alignItems="flex-start">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  display: 'grid',
                  placeItems: 'center',
                  background: selected ? 'primary.main' : 'rgba(0,121,107,0.1)',
                  color: selected ? 'white' : 'primary.main',
                  transition: 'all 180ms ease',
                  flexShrink: 0,
                }}
              >
                <Icon />
              </Box>
              <Box sx={{ flexGrow: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, color: 'secondary.main', lineHeight: 1.2 }}
                  >
                    {type.name}
                  </Typography>
                  <Chip
                    icon={<BoltRoundedIcon sx={{ fontSize: 13, color: 'primary.dark !important' }} />}
                    label={type.eta}
                    size="small"
                    sx={{
                      background: 'rgba(0,121,107,0.1)',
                      color: 'primary.dark',
                      fontWeight: 700,
                      height: 22,
                      fontSize: 11,
                      ml: 1,
                    }}
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                  {type.subtitle}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.8 }}>
                  {type.helper}
                </Typography>
              </Box>
            </Stack>
            {selected && (
              <Chip
                label="Selected"
                size="small"
                sx={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  bgcolor: 'primary.main',
                  color: 'white',
                  fontWeight: 700,
                  height: 22,
                }}
              />
            )}
          </MotionBox>
        </Grid>
      );
    })}
  </Grid>
);
