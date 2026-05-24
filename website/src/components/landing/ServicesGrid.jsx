import { Box, Container, Grid, Stack, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import BiotechRoundedIcon from '@mui/icons-material/BiotechRounded';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';

const MotionBox = motion(Box);

const BADGE_COLORS = {
  Free: { bg: 'rgba(245,159,0,0.16)', fg: '#a36a00' },
  Popular: { bg: 'rgba(58,134,255,0.14)', fg: '#1e4ec8' },
  Pulse: { bg: 'rgba(0,121,107,0.14)', fg: '#00574c' },
  Family: { bg: 'rgba(94,53,177,0.14)', fg: '#3e1f8b' },
  New: { bg: 'rgba(0,121,107,0.14)', fg: '#00574c' },
};

const SERVICES = [
  {
    icon: AutoAwesomeRoundedIcon,
    label: 'Daily Spark',
    helper: '60-sec quiz · streak · free forever',
    to: '/spark',
    accent: '#f59f00',
    badge: 'Free',
  },
  {
    icon: MenuBookRoundedIcon,
    label: 'Care Journal',
    helper: 'Articles by Care doctors',
    to: '/journal',
    accent: '#5e35b1',
  },
  {
    icon: BiotechRoundedIcon,
    label: 'Book a visit',
    helper: 'Home / online / clinic — pay-as-you-go',
    to: '/book',
    accent: '#00796b',
  },
  {
    icon: VideoCallRoundedIcon,
    label: 'Talk to a doctor',
    helper: 'Verified specialists · video or chat',
    to: '/talk-to-doctor',
    accent: '#3a86ff',
    badge: 'Popular',
  },
  {
    icon: FitnessCenterRoundedIcon,
    label: 'Care Forge',
    helper: 'AI fitness coach · adapts every week',
    to: '/forge',
    accent: '#00574c',
    badge: 'Pulse',
  },
  {
    icon: RestaurantRoundedIcon,
    label: 'Care Plate',
    helper: 'AI diet tracker · 4,000+ Indian foods',
    to: '/plate',
    accent: '#bf360c',
    badge: 'Pulse',
  },
  {
    icon: GroupsRoundedIcon,
    label: 'Family hub',
    helper: 'Weekly challenges + parent care',
    to: '/family',
    accent: '#5e35b1',
    badge: 'Family',
  },
  {
    icon: MonitorHeartRoundedIcon,
    label: 'My health',
    helper: 'Live dashboard, refreshed minutely',
    to: '/health',
    accent: '#d64545',
  },
];

const Tile = ({ service, idx }) => {
  const Icon = service.icon;
  return (
    <MotionBox
      component={RouterLink}
      to={service.to}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4, delay: idx * 0.04 }}
      whileHover={{ y: -4 }}
      sx={{
        textDecoration: 'none',
        display: 'block',
        height: '100%',
        background: 'white',
        borderRadius: 3,
        border: '1px solid rgba(38,50,56,0.06)',
        p: { xs: 1.8, md: 2.2 },
        cursor: 'pointer',
        position: 'relative',
        transition: 'box-shadow 200ms ease, border-color 200ms ease',
        '&:hover': {
          borderColor: `${service.accent}33`,
          boxShadow: `0 18px 36px -22px ${service.accent}55`,
        },
      }}
    >
      {service.badge && (
        <Chip
          label={service.badge}
          size="small"
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            height: 20,
            fontSize: 10,
            fontWeight: 700,
            background: BADGE_COLORS[service.badge]?.bg || 'rgba(245,159,0,0.16)',
            color: BADGE_COLORS[service.badge]?.fg || '#a36a00',
          }}
        />
      )}
      <Stack alignItems="flex-start" spacing={1.4}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            background: `${service.accent}14`,
            color: service.accent,
          }}
        >
          <Icon />
        </Box>
        <Box>
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 700, color: 'secondary.main', lineHeight: 1.2 }}
          >
            {service.label}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 0.4 }}
          >
            {service.helper}
          </Typography>
        </Box>
      </Stack>
    </MotionBox>
  );
};

export const ServicesGrid = () => (
  <Box sx={{ py: { xs: 6, md: 10 }, background: '#f5f7f8' }}>
    <Container maxWidth="lg">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'flex-end' }}
        sx={{ mb: { xs: 3, md: 4 } }}
      >
        <Box>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            What you can do
          </Typography>
          <Typography
            variant="h2"
            sx={{ color: 'secondary.main', fontSize: { xs: '1.8rem', md: '2.2rem' }, mt: 0.5 }}
          >
            One app for everything health.
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 340 }}>
          Tap any service to book. We come to your home — no queues, no waiting rooms.
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 1.4, md: 2 }}>
        {SERVICES.map((service, idx) => (
          <Grid item xs={6} sm={4} md={3} key={service.label}>
            <Tile service={service} idx={idx} />
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);
