import { Box, Container, Grid, Stack, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import ChatBubbleRoundedIcon from '@mui/icons-material/ChatBubbleRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import DirectionsCarFilledRoundedIcon from '@mui/icons-material/DirectionsCarFilledRounded';

const STEPS = [
  {
    icon: ChatBubbleRoundedIcon,
    title: 'Tell us how you feel',
    body:
      'Type your symptom or pick a service — Care understands plain English and Hindi.',
    chip: 'Step 1',
  },
  {
    icon: EventAvailableRoundedIcon,
    title: 'Pick a time that suits you',
    body:
      'Mornings before office, lunch breaks, or 9 PM after the kids sleep — all slots are yours.',
    chip: 'Step 2',
  },
  {
    icon: DirectionsCarFilledRoundedIcon,
    title: 'We come to your door',
    body:
      'Verified doctors and lab partners arrive on time, with full track-on-map and OTP confirmation.',
    chip: 'Step 3',
  },
];

const MotionBox = motion(Box);

export const HowItWorks = () => (
  <Box sx={{ py: { xs: 8, md: 12 }, background: '#ffffff' }}>
    <Container maxWidth="lg">
      <Stack alignItems="center" spacing={1.4} sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          How it works
        </Typography>
        <Typography
          variant="h2"
          sx={{ color: 'secondary.main', maxWidth: 720, fontSize: { xs: '1.8rem', md: '2.4rem' } }}
        >
          Three taps. That&apos;s the whole booking.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540 }}>
          We built Care for the everyday rush of an Indian city — no calls, no follow-ups,
          no confusing prescriptions.
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 2.5, md: 3 }}>
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          return (
            <Grid item xs={12} md={4} key={step.title}>
              <MotionBox
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                sx={{
                  position: 'relative',
                  background: 'linear-gradient(180deg, #ffffff 0%, #f7faf9 100%)',
                  border: '1px solid rgba(38,50,56,0.06)',
                  borderRadius: 4,
                  p: { xs: 3, md: 3.5 },
                  height: '100%',
                  overflow: 'hidden',
                }}
              >
                <Typography
                  sx={{
                    position: 'absolute',
                    right: 18,
                    top: 12,
                    fontFamily: '"Space Grotesk", sans-serif',
                    fontSize: '4.5rem',
                    fontWeight: 700,
                    color: 'rgba(0,121,107,0.08)',
                    lineHeight: 1,
                  }}
                >
                  {idx + 1}
                </Typography>
                <Stack spacing={2} sx={{ position: 'relative' }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      display: 'grid',
                      placeItems: 'center',
                      background:
                        'linear-gradient(140deg, rgba(0,121,107,0.16) 0%, rgba(0,121,107,0.05) 100%)',
                      color: 'primary.main',
                    }}
                  >
                    <Icon fontSize="large" />
                  </Box>
                  <Chip
                    label={step.chip}
                    size="small"
                    sx={{
                      alignSelf: 'flex-start',
                      background: 'rgba(0,121,107,0.1)',
                      color: 'primary.dark',
                      fontWeight: 700,
                      fontSize: 11,
                      height: 22,
                    }}
                  />
                  <Typography variant="h4" sx={{ fontSize: '1.2rem' }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2">{step.body}</Typography>
                </Stack>
              </MotionBox>
            </Grid>
          );
        })}
      </Grid>
    </Container>
  </Box>
);
