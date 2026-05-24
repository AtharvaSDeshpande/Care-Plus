import { Alert, AlertTitle, Button, Stack } from '@mui/material';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';

export const ErrorPanel = ({ error, onRetry, title = 'Sync interrupted' }) => (
  <Alert
    severity="error"
    variant="outlined"
    sx={{
      borderRadius: 3,
      alignItems: 'flex-start',
      background: 'rgba(214, 69, 69, 0.04)',
    }}
    action={
      onRetry ? (
        <Button
          color="error"
          size="small"
          startIcon={<ReplayRoundedIcon />}
          onClick={onRetry}
        >
          Retry
        </Button>
      ) : null
    }
  >
    <AlertTitle sx={{ fontWeight: 600 }}>{title}</AlertTitle>
    <Stack spacing={0.5}>
      <span>{error?.message || 'Care could not complete the request.'}</span>
      <span style={{ fontSize: 12, opacity: 0.7 }}>
        Your data is safe — Care retries from a cached snapshot on the next sync.
      </span>
    </Stack>
  </Alert>
);
