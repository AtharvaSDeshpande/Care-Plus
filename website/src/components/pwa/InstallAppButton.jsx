import { useState } from 'react';
import { Button, Tooltip, Snackbar, Alert } from '@mui/material';
import InstallMobileRoundedIcon from '@mui/icons-material/InstallMobileRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';

import { useInstallPrompt } from '../../hooks/useInstallPrompt.js';
import { IosInstallDialog } from './IosInstallDialog.jsx';

export const InstallAppButton = ({
  variant = 'outlined',
  size = 'small',
  fullWidth = false,
  hideWhenUnavailable = false,
  label = 'Get the app',
  installedLabel = 'App installed',
  sx,
}) => {
  const { canInstall, installed, iosInstructionsAvailable, prompt } = useInstallPrompt();
  const [iosOpen, setIosOpen] = useState(false);
  const [snack, setSnack] = useState(null);

  if (installed) {
    return (
      <Tooltip title="Care Care is installed on this device">
        <Button
          variant="text"
          size={size}
          startIcon={<CheckCircleRoundedIcon />}
          disabled
          sx={{ color: 'success.main !important', ...sx }}
        >
          {installedLabel}
        </Button>
      </Tooltip>
    );
  }

  // Nothing to offer: not installable, not iOS — hide if requested
  if (!canInstall && !iosInstructionsAvailable && hideWhenUnavailable) {
    return null;
  }

  const onClick = async () => {
    if (canInstall) {
      const outcome = await prompt();
      if (outcome === 'dismissed') {
        setSnack({
          severity: 'info',
          message: 'No worries — you can install Care any time from the menu.',
        });
      } else if (outcome === 'accepted') {
        setSnack({
          severity: 'success',
          message: 'Welcome to Care. Launch the app from your home screen.',
        });
      }
      return;
    }
    if (iosInstructionsAvailable) {
      setIosOpen(true);
      return;
    }
    setSnack({
      severity: 'info',
      message:
        'Your browser will let you install Care once it has fully loaded. Try again in a moment.',
    });
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        startIcon={<InstallMobileRoundedIcon />}
        onClick={onClick}
        sx={sx}
      >
        {label}
      </Button>
      <IosInstallDialog open={iosOpen} onClose={() => setIosOpen(false)} />
      <Snackbar
        open={Boolean(snack)}
        autoHideDuration={4500}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        onClose={() => setSnack(null)}
      >
        <Alert
          severity={snack?.severity || 'info'}
          variant="filled"
          onClose={() => setSnack(null)}
          sx={{ borderRadius: 2 }}
        >
          {snack?.message}
        </Alert>
      </Snackbar>
    </>
  );
};
