import {
  Box,
  Container,
  Stack,
  Typography,
  Button,
  Chip,
  Grid,
  Avatar,
  AvatarGroup,
  Rating,
} from '@mui/material';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import { InstallAppButton } from '../pwa/InstallAppButton.jsx';

const MotionBox = motion(Box);

const AVATARS = [
  { name: 'Priya', color: '#00796b' },
  { name: 'Rahul', color: '#d64545' },
  { name: 'Aanya', color: '#5e35b1' },
  { name: 'Vikram', color: '#f59f00' },
];

const FloatingChip = ({ icon, top, label, value, delay, ...pos }) => (
  <MotionBox
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    sx={{
      position: 'absolute',
      display: { xs: 'none', sm: 'flex' },
      ...pos,
      px: 1.6,
      py: 1,
      borderRadius: 2.5,
      background: 'rgba(255,255,255,0.96)',
      backdropFilter: 'blur(8px)',
      boxShadow: '0 12px 32px -16px rgba(38,50,56,0.4)',
      border: '1px solid rgba(38,50,56,0.06)',
      alignItems: 'center',
      gap: 1,
      minWidth: 150,
      maxWidth: 'calc(100% + 16px)',
    }}
  >
    <Avatar
      sx={{
        width: 30,
        height: 30,
        bgcolor: 'rgba(0,121,107,0.1)',
        color: 'primary.main',
      }}
    >
      {icon}
    </Avatar>
    <Box>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          color: 'text.secondary',
          lineHeight: 1,
          fontSize: 10,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </Typography>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
        {value}
      </Typography>
    </Box>
  </MotionBox>
);

export const Hero = () => (
  <Box
    sx={{
      position: 'relative',
      overflow: 'hidden',
      pt: { xs: 6, md: 10 },
      pb: { xs: 8, md: 12 },
      background:
        'radial-gradient(1100px 600px at 90% -10%, rgba(0,121,107,0.18), transparent 60%), radial-gradient(900px 500px at -10% 110%, rgba(38,50,56,0.08), transparent 60%), #ffffff',
    }}
  >
    <Container maxWidth="lg">
      <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
        <Grid item xs={12} md={6.5}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Chip
              icon={
                <FavoriteRoundedIcon
                  sx={{ fontSize: 16, color: 'primary.main !important' }}
                />
              }
              label="14 days free · No card needed"
              sx={{
                px: 1.2,
                py: 2,
                fontWeight: 600,
                background: 'rgba(0,121,107,0.08)',
                color: 'primary.dark',
                border: '1px solid rgba(0,121,107,0.18)',
                mb: 3,
              }}
            />
            <Typography
              variant="h1"
              color="secondary.main"
              sx={{ fontSize: { xs: '2.2rem', md: '3.4rem' } }}
            >
              Your family&apos;s health,
              <br />
              <Box component="span" sx={{ color: 'primary.main' }}>
                sorted in one app.
              </Box>
            </Typography>
            <Typography
              variant="body1"
              sx={{
                mt: 2.5,
                fontSize: '1.08rem',
                color: 'text.secondary',
                maxWidth: 540,
              }}
            >
              Lab tests at home, doctor video calls in 5 minutes, medicines delivered, and
              late-night visits — all from one app, on your schedule.
            </Typography>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.2}
              sx={{ mt: 3.5 }}
              useFlexGap
              flexWrap="wrap"
            >
              <Button
                variant="contained"
                size="large"
                component={RouterLink}
                to="/book"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{ px: 3, fontSize: '1rem' }}
              >
                Book a home visit
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<WhatsAppIcon />}
                href="https://wa.me/919876543210?text=Hi%20Care%2C%20I%27d%20like%20to%20know%20more"
                target="_blank"
                rel="noopener"
                sx={{
                  px: 3,
                  borderColor: '#25D366',
                  color: '#128c4a',
                  '&:hover': {
                    borderColor: '#128c4a',
                    background: 'rgba(37,211,102,0.06)',
                  },
                }}
              >
                Chat on WhatsApp
              </Button>
              <InstallAppButton
                variant="text"
                size="large"
                label="Get the app"
                sx={{ color: 'primary.dark' }}
              />
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1.5, sm: 3 }}
              sx={{ mt: 4 }}
              alignItems={{ sm: 'center' }}
            >
              <Stack direction="row" spacing={1.2} alignItems="center">
                <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 32, height: 32, fontSize: 13, fontWeight: 700, border: '2px solid white' } }}>
                  {AVATARS.map((a) => (
                    <Avatar key={a.name} sx={{ bgcolor: a.color }}>
                      {a.name[0]}
                    </Avatar>
                  ))}
                </AvatarGroup>
                <Box>
                  <Stack direction="row" spacing={0.6} alignItems="center">
                    <Rating
                      value={4.9}
                      precision={0.1}
                      readOnly
                      size="small"
                      sx={{ color: '#f59f00' }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      4.9
                    </Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">
                    Loved by 12,400+ families across India
                  </Typography>
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ color: 'text.secondary' }}>
                <LocationOnRoundedIcon sx={{ color: 'primary.main', fontSize: 18 }} />
                <Typography variant="body2">
                  Bengaluru · Mumbai · Delhi NCR · Hyderabad · Pune
                </Typography>
              </Stack>
            </Stack>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={5.5}>
          <Box sx={{ position: 'relative', mx: 'auto', maxWidth: { xs: 300, md: 440 } }}>
            <MotionBox
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              sx={{
                aspectRatio: '1 / 1',
                borderRadius: '50%',
                position: 'relative',
                background:
                  'conic-gradient(from 130deg at 50% 50%, #00796b 0deg, #4db6ac 120deg, #b2dfdb 240deg, #00796b 360deg)',
                p: '2px',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 30% 28%, #ffffff 0%, #e0f2f1 45%, #80cbc4 100%)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    inset: '12%',
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle at 60% 40%, rgba(255,255,255,0.96) 0%, rgba(178,223,219,0.9) 65%, rgba(0,121,107,0.4) 100%)',
                    animation: 'care-pulse 6s ease-in-out infinite',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    inset: '26%',
                    borderRadius: '50%',
                    background:
                      'linear-gradient(140deg, #004d40 0%, #00796b 60%, #26a69a 100%)',
                    boxShadow:
                      'inset 0 0 60px rgba(0,0,0,0.18), 0 30px 60px -28px rgba(0,77,64,0.6)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'white',
                  }}
                >
                  <Stack alignItems="center" spacing={0.6}>
                    <VerifiedRoundedIcon sx={{ color: '#a7ffeb' }} />
                    <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.78)' }}>
                      Your health score
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: '"Space Grotesk", sans-serif',
                        fontWeight: 700,
                        fontSize: { xs: '3rem', md: '3.6rem' },
                        lineHeight: 1,
                      }}
                    >
                      87
                    </Typography>
                    <Chip
                      size="small"
                      label="Healthy"
                      sx={{
                        background: 'rgba(255,255,255,0.18)',
                        color: 'white',
                        fontWeight: 700,
                        backdropFilter: 'blur(4px)',
                      }}
                    />
                  </Stack>
                </Box>
              </Box>
            </MotionBox>

            <FloatingChip
              icon={<FavoriteRoundedIcon fontSize="small" />}
              label="Heart"
              value="Normal"
              delay={0.25}
              top="6%"
              left="-6%"
            />
            <FloatingChip
              icon={<VerifiedRoundedIcon fontSize="small" />}
              label="Doctor"
              value="Dr. Mehta · 9 min"
              delay={0.35}
              top="44%"
              right="-8%"
            />
            <FloatingChip
              icon={<LocationOnRoundedIcon fontSize="small" />}
              label="Lab arrival"
              value="Today, 9:30 PM"
              delay={0.45}
              bottom="6%"
              left="4%"
            />
          </Box>
        </Grid>
      </Grid>
    </Container>
  </Box>
);
