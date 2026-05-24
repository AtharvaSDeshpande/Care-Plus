import { Box, Stack, Typography, Chip } from '@mui/material';

export const SectionHeader = ({ eyebrow, title, description, chip, action }) => (
  <Stack
    direction={{ xs: 'column', md: 'row' }}
    spacing={2}
    alignItems={{ xs: 'flex-start', md: 'flex-end' }}
    justifyContent="space-between"
    sx={{ mb: { xs: 2.5, md: 3.5 } }}
  >
    <Box>
      {eyebrow && (
        <Typography
          variant="overline"
          sx={{ color: 'primary.main', display: 'block', mb: 0.5 }}
        >
          {eyebrow}
        </Typography>
      )}
      <Stack direction="row" alignItems="center" spacing={1.2}>
        <Typography variant="h2" sx={{ fontSize: { xs: '1.7rem', md: '2.1rem' } }}>
          {title}
        </Typography>
        {chip && (
          <Chip
            label={chip}
            color="primary"
            size="small"
            sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark' }}
            variant="filled"
          />
        )}
      </Stack>
      {description && (
        <Typography variant="body1" sx={{ mt: 1, color: 'text.secondary', maxWidth: 640 }}>
          {description}
        </Typography>
      )}
    </Box>
    {action}
  </Stack>
);
