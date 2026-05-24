import { Box, Container, Grid, Stack, Typography, Card, CardContent, Avatar, Rating, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';

const STORIES = [
  {
    name: 'Priya M.',
    city: 'Whitefield, Bengaluru',
    role: 'Product Manager · mom of two',
    avatarColor: '#00796b',
    rating: 5,
    badge: 'Family plan',
    quote:
      'Booked a paediatrician home visit at 9 PM for my son. Doctor reached in 38 minutes, no panic, no ER trip. Worth every rupee.',
  },
  {
    name: 'Rahul S.',
    city: 'Andheri, Mumbai',
    role: 'Software engineer',
    avatarColor: '#5e35b1',
    rating: 5,
    badge: 'Lab tests',
    quote:
      'Late-night lab pickup is a game-changer. I do my fasting tests at 8 AM at home, reports on WhatsApp by lunch. No queues, ever.',
  },
  {
    name: 'Anjali D.',
    city: 'DLF Phase 3, Gurugram',
    role: 'Caring for elderly parents',
    avatarColor: '#d64545',
    rating: 5,
    badge: 'Parent care',
    quote:
      'My parents are in Jaipur. Care sends a familiar nurse, shares vitals on my phone, and I can call the doctor anytime. Peace of mind.',
  },
  {
    name: 'Vikram T.',
    city: 'HiTech City, Hyderabad',
    role: 'Founder · long hours',
    avatarColor: '#f59f00',
    rating: 5,
    badge: 'Health checkup',
    quote:
      'Full-body checkup at home, video call with the doctor to walk through the report. Took 40 minutes total. This is the future.',
  },
];

const StoryCard = ({ story, idx }) => (
  <motion.div
    initial={{ opacity: 0, y: 22 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.5, delay: idx * 0.06 }}
    style={{ height: '100%' }}
  >
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
          <FormatQuoteRoundedIcon sx={{ color: 'primary.main', opacity: 0.18, fontSize: 36 }} />
          <Chip
            label={story.badge}
            size="small"
            sx={{
              background: 'rgba(0,121,107,0.1)',
              color: 'primary.dark',
              fontWeight: 600,
              height: 22,
              fontSize: 11,
            }}
          />
        </Stack>
        <Rating
          value={story.rating}
          readOnly
          size="small"
          sx={{ color: '#f59f00', mb: 1.5 }}
        />
        <Typography variant="body1" sx={{ color: 'secondary.main', lineHeight: 1.55 }}>
          &ldquo;{story.quote}&rdquo;
        </Typography>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 2.5 }}>
          <Avatar
            sx={{
              width: 42,
              height: 42,
              bgcolor: story.avatarColor,
              fontWeight: 700,
            }}
          >
            {story.name[0]}
          </Avatar>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {story.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {story.role} · {story.city}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  </motion.div>
);

export const Testimonials = () => (
  <Box sx={{ py: { xs: 8, md: 12 }, background: '#f5f7f8' }}>
    <Container maxWidth="lg">
      <Stack alignItems="center" spacing={1.4} sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          Real Indian families
        </Typography>
        <Typography
          variant="h2"
          sx={{ color: 'secondary.main', maxWidth: 720, fontSize: { xs: '1.8rem', md: '2.4rem' } }}
        >
          You&apos;re in good company.
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560 }}>
          From new parents in Bengaluru to founders in Hyderabad — here&apos;s why people made
          Care a part of their week.
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 2, md: 2.5 }}>
        {STORIES.map((story, idx) => (
          <Grid item xs={12} sm={6} md={3} key={story.name}>
            <StoryCard story={story} idx={idx} />
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);
