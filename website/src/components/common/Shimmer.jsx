import { Box } from '@mui/material';

export const Shimmer = ({ width = '100%', height = 16, radius = 8, sx = {} }) => (
  <Box
    sx={{
      width,
      height,
      borderRadius: `${radius}px`,
      background:
        'linear-gradient(90deg, rgba(38,50,56,0.06) 0%, rgba(38,50,56,0.12) 40%, rgba(38,50,56,0.06) 80%)',
      backgroundSize: '800px 100%',
      animation: 'care-shimmer 1.4s linear infinite',
      ...sx,
    }}
  />
);

export const ShimmerStack = ({ rows = 3, gap = 1.2, lineHeight = 14, ...rest }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap }}>
    {Array.from({ length: rows }).map((_, idx) => (
      <Shimmer
        key={idx}
        height={lineHeight}
        width={`${100 - idx * 12}%`}
        {...rest}
      />
    ))}
  </Box>
);
