import { useEffect, useState } from 'react';
import { Snackbar, Alert, Button, Stack, Typography } from '@mui/material';
import { useRegisterSW } from 'virtual:pwa-register/react';

export const PWAUpdateBanner = () => {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      // Hourly check for updates so members on long-lived sessions stay current
      if (r) {
        setInterval(() => r.update(), 60 * 60 * 1000);
      }
    },
  });

  const [offlineShown, setOfflineShown] = useState(false);

  useEffect(() => {
    if (offlineReady) setOfflineShown(true);
  }, [offlineReady]);

  const close = () => {
    setOfflineReady(false);
    setOfflineShown(false);
  };

  return (
    <>
      <Snackbar
        open={offlineShown && !needRefresh}
        autoHideDuration={4200}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        onClose={close}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={close}
          sx={{ borderRadius: 2 }}
        >
          Care is ready offline. Your custody dashboard works even without signal.
        </Alert>
      </Snackbar>
      <Snackbar
        open={needRefresh}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert
          severity="info"
          variant="filled"
          sx={{ borderRadius: 2 }}
          action={
            <Stack direction="row" spacing={0.5}>
              <Button
                size="small"
                color="inherit"
                onClick={() => updateServiceWorker(true)}
              >
                Reload
              </Button>
              <Button
                size="small"
                color="inherit"
                onClick={() => setNeedRefresh(false)}
              >
                Later
              </Button>
            </Stack>
          }
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            A new Care build is ready
          </Typography>
        </Alert>
      </Snackbar>
    </>
  );
};
