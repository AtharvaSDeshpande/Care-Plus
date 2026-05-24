import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export const Logo = ({ compact = false }) => {
  const { t } = useTranslation();
  return (
    <Stack direction="row" alignItems="center" spacing={1.2}>
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: '50%',
          position: 'relative',
          background:
            'radial-gradient(circle at 30% 30%, #4db6ac 0%, #00796b 55%, #004d40 100%)',
          boxShadow: '0 6px 18px -8px rgba(0,121,107,0.6)',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: -6,
            border: '1.4px dashed rgba(0,121,107,0.45)',
            borderRadius: '50%',
            animation: 'care-rotate 18s linear infinite',
          },
        }}
      />
      {!compact && (
        <Box>
          <Typography
            variant="h6"
            sx={{
              fontFamily: '"Space Grotesk", "Inter", sans-serif',
              letterSpacing: '-0.01em',
              fontSize: { xs: '0.98rem', md: '1.05rem' },
              color: 'secondary.main',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            {t('brand.name')}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontSize: '0.62rem',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            {t('brand.tagline')}
          </Typography>
        </Box>
      )}
    </Stack>
  );
};
