import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Typography,
  Box,
} from '@mui/material';
import IosShareRoundedIcon from '@mui/icons-material/IosShareRounded';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';

const Step = ({ index, icon, title, body }) => (
  <Stack direction="row" spacing={1.6} alignItems="flex-start">
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: 'rgba(0,121,107,0.1)',
        color: 'primary.main',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        fontWeight: 700,
      }}
    >
      {index}
    </Box>
    <Stack spacing={0.3} sx={{ flexGrow: 1 }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Box sx={{ color: 'primary.main' }}>{icon}</Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </Stack>
      <Typography variant="body2">{body}</Typography>
    </Stack>
  </Stack>
);

export const IosInstallDialog = ({ open, onClose }) => (
  <Dialog
    open={open}
    onClose={onClose}
    PaperProps={{ sx: { borderRadius: 3, p: 1 } }}
    maxWidth="xs"
    fullWidth
  >
    <DialogTitle sx={{ pb: 0.5 }}>Add Care to your Home Screen</DialogTitle>
    <DialogContent>
      <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
        On iPhone &amp; iPad, install Care straight from Safari in three quick steps.
      </Typography>
      <Stack spacing={2.4}>
        <Step
          index={1}
          icon={<IosShareRoundedIcon />}
          title="Tap the Share button"
          body="It's the square with an upward arrow at the bottom of Safari."
        />
        <Step
          index={2}
          icon={<AddBoxOutlinedIcon />}
          title="Choose “Add to Home Screen”"
          body="Scroll down in the share sheet — Care will appear with its app icon ready to drop in."
        />
        <Step
          index={3}
          icon={<CheckCircleRoundedIcon />}
          title="Confirm in the top right"
          body="Care installs in seconds and opens like any native app — full-screen, offline-ready."
        />
      </Stack>
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}>
      <Button onClick={onClose} variant="contained" fullWidth>
        Got it
      </Button>
    </DialogActions>
  </Dialog>
);
