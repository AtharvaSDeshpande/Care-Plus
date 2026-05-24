import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Button,
  Switch,
  Divider,
  TextField,
  MenuItem,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchSettings } from '../api/index.js';
import { changeLanguage, SUPPORTED_LANGUAGES } from '../i18n/index.js';

const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune'];

const SectionCard = ({ icon: Icon, title, children, eyebrow }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1.4} alignItems="center" sx={{ mb: 1 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            background: 'rgba(0,121,107,0.1)',
            color: 'primary.main',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Icon />
        </Box>
        <Box>
          {eyebrow && (
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ display: 'block', lineHeight: 1.1 }}
            >
              {eyebrow}
            </Typography>
          )}
          <Typography variant="h5" sx={{ fontSize: '1.05rem' }}>
            {title}
          </Typography>
        </Box>
      </Stack>
      <Divider sx={{ my: 2 }} />
      {children}
    </CardContent>
  </Card>
);

const ToggleRow = ({ label, helper, checked }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.8 }}>
    <Box sx={{ pr: 2 }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Box>
    <Switch defaultChecked={checked} color="primary" />
  </Stack>
);

const LanguageCard = () => {
  const { t, i18n } = useTranslation();
  return (
    <SectionCard
      icon={LanguageRoundedIcon}
      eyebrow={t('pages.settings.language.eyebrow')}
      title={t('pages.settings.language.title')}
    >
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('pages.settings.language.helper')}
      </Typography>
      <TextField
        select
        size="small"
        fullWidth
        value={i18n.resolvedLanguage || 'en'}
        onChange={(e) => changeLanguage(e.target.value)}
      >
        {SUPPORTED_LANGUAGES.map((lng) => (
          <MenuItem key={lng.code} value={lng.code}>
            {t(`pages.settings.language.labels.${lng.code}`, lng.label)}
          </MenuItem>
        ))}
      </TextField>
    </SectionCard>
  );
};

export default function Settings() {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useMockResource(fetchSettings, []);

  const notificationRows = t('pages.settings.notifications.rows', { returnObjects: true }) || [];
  const privacyRows = t('pages.settings.privacy.rows', { returnObjects: true }) || [];

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.settings.eyebrow')}
        title={t('pages.settings.title')}
        chip={t('pages.settings.chip')}
        description={t('pages.settings.description')}
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      {loading || !data ? (
        <Grid container spacing={2.5}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid item xs={12} md={6} key={i}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Stack spacing={1.6}>
                    <Shimmer height={28} width="40%" />
                    <Shimmer height={48} radius={12} />
                    <Shimmer height={48} radius={12} />
                    <Shimmer height={48} radius={12} />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <SectionCard
              icon={PersonRoundedIcon}
              eyebrow={t('pages.settings.profile.eyebrow')}
              title={t('pages.settings.profile.title')}
            >
              <Stack spacing={2}>
                <TextField
                  label={t('pages.settings.fields.phone')}
                  defaultValue={data.profile.phone}
                  fullWidth
                  size="small"
                />
                <TextField
                  label={t('pages.settings.fields.email')}
                  defaultValue={data.profile.email}
                  fullWidth
                  size="small"
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    select
                    label={t('pages.settings.fields.city')}
                    defaultValue={data.profile.city}
                    fullWidth
                    size="small"
                  >
                    {CITIES.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label={t('pages.settings.fields.preferredLanguage')}
                    defaultValue={data.profile.language}
                    fullWidth
                    size="small"
                  >
                    {['English', 'Hindi', 'Kannada', 'Tamil', 'Telugu', 'Marathi', 'Bengali'].map(
                      (l) => (
                        <MenuItem key={l} value={l}>
                          {l}
                        </MenuItem>
                      )
                    )}
                  </TextField>
                </Stack>
                <Button variant="contained" sx={{ alignSelf: 'flex-start' }}>
                  {t('pages.settings.profile.save')}
                </Button>
              </Stack>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <SectionCard
              icon={WorkspacePremiumRoundedIcon}
              eyebrow={t('pages.settings.membership.eyebrow')}
              title={t('pages.settings.membership.title', { plan: data.plan.name })}
            >
              <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                <Chip
                  label={t('pages.settings.membership.renews', {
                    date: new Date(data.plan.renewsOn).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    }),
                  })}
                  sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 600 }}
                />
                <Chip
                  label={t('pages.settings.membership.members', { count: data.plan.members })}
                  sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', fontWeight: 600 }}
                />
              </Stack>
              <Typography variant="body2" sx={{ mb: 2 }}>
                {t('pages.settings.membership.body')}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button variant="contained" component={RouterLink} to="/pricing">
                  {t('pages.settings.membership.change')}
                </Button>
                <Button variant="outlined" color="inherit">
                  {t('pages.settings.membership.invoices')}
                </Button>
              </Stack>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <LanguageCard />
          </Grid>

          <Grid item xs={12} md={6}>
            <SectionCard
              icon={NotificationsRoundedIcon}
              eyebrow={t('pages.settings.notifications.eyebrow')}
              title={t('pages.settings.notifications.title')}
            >
              <Stack divider={<Divider />}>
                {notificationRows.map((row, i) => {
                  const flagKeys = [
                    'bookingReminders',
                    'weeklyDigest',
                    'familyAlerts',
                    'marketing',
                  ];
                  return (
                    <ToggleRow
                      key={row.label}
                      label={row.label}
                      helper={row.helper}
                      checked={Boolean(data.notifications[flagKeys[i]])}
                    />
                  );
                })}
              </Stack>
            </SectionCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <SectionCard
              icon={ShieldRoundedIcon}
              eyebrow={t('pages.settings.privacy.eyebrow')}
              title={t('pages.settings.privacy.title')}
            >
              <Stack divider={<Divider />}>
                {privacyRows.map((row, i) => {
                  const flagKeys = ['shareWithFamily', 'anonymisedResearch', 'twoFactor'];
                  return (
                    <ToggleRow
                      key={row.label}
                      label={row.label}
                      helper={row.helper}
                      checked={Boolean(data.privacy[flagKeys[i]])}
                    />
                  );
                })}
              </Stack>
              <Divider sx={{ my: 2 }} />
              <Button
                variant="text"
                startIcon={<LogoutRoundedIcon />}
                sx={{ color: 'error.main' }}
              >
                {t('pages.settings.privacy.signOut')}
              </Button>
            </SectionCard>
          </Grid>
        </Grid>
      )}
    </Container>
  );
}
