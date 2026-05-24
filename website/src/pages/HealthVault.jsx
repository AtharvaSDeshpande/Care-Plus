import { Box, Container, Stack, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { VaultSummary } from '../components/vault/VaultSummary.jsx';
import { VaultTable } from '../components/vault/VaultTable.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchVaultReports } from '../api/index.js';

export default function HealthVault() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useMockResource(fetchVaultReports, []);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.vault.eyebrow')}
        title={t('pages.vault.title')}
        chip={t('pages.vault.chip')}
        description={t('pages.vault.description')}
        action={
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshRoundedIcon />}
              onClick={reload}
            >
              {t('common.refresh')}
            </Button>
          </Stack>
        }
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Box sx={{ mb: 3 }}>
        <VaultSummary rows={data || []} loading={loading} />
      </Box>

      <VaultTable rows={data} loading={loading} />
    </Container>
  );
}
