import { Box, Stack, Typography, Button } from '@mui/material';
import InboxRoundedIcon from '@mui/icons-material/InboxRounded';

export const EmptyState = ({
  icon,
  title = 'Nothing to see here yet',
  description = 'Once Care has synced your data, it will appear here.',
  actionLabel,
  onAction,
}) => (
  <Stack
    alignItems="center"
    justifyContent="center"
    spacing={1.5}
    sx={{
      py: 6,
      px: 3,
      textAlign: 'center',
      border: '1px dashed',
      borderColor: 'divider',
      borderRadius: 3,
      background: 'rgba(236,239,241,0.35)',
    }}
  >
    <Box
      sx={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: 'rgba(0,121,107,0.08)',
        display: 'grid',
        placeItems: 'center',
        color: 'primary.main',
      }}
    >
      {icon || <InboxRoundedIcon />}
    </Box>
    <Typography variant="h5">{title}</Typography>
    <Typography variant="body2" sx={{ maxWidth: 360 }}>
      {description}
    </Typography>
    {actionLabel && (
      <Button variant="outlined" size="small" onClick={onAction} sx={{ mt: 1 }}>
        {actionLabel}
      </Button>
    )}
  </Stack>
);
