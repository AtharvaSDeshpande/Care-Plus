import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
  Chip,
  Avatar,
  Divider,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchDoctorPatient } from '../api/doctorPortal.js';

const STATUS_COLOR = {
  optimal: '#1b5e3b',
  watch: '#a36a00',
  attention: '#a02828',
};

export default function DoctorPatient() {
  const { id } = useParams();
  const { data, error, reload, loading } = useMockResource(() => fetchDoctorPatient(id), [id]);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <Button component={RouterLink} to="/doctor/patients" startIcon={<ArrowBackRoundedIcon />} sx={{ mb: 2 }}>
        Back to patients
      </Button>

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      {loading || !data ? (
        <Stack spacing={2}>
          <Shimmer height={56} radius={12} />
          <Shimmer height={160} radius={12} />
        </Stack>
      ) : (
        <>
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontWeight: 700 }}>
                  {data.patient?.name?.[0] || '?'}
                </Avatar>
                <Box>
                  <Typography variant="h4" sx={{ fontSize: '1.4rem' }}>
                    {data.patient?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {data.patient?.email} · {data.patient?.city} · {data.patient?.tier}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={7}>
              <Card>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography variant="h5" sx={{ fontSize: '1.05rem', mb: 1.5 }}>
                    Past appointments
                  </Typography>
                  <Stack divider={<Divider />} spacing={1.2}>
                    {data.bookings.length === 0 && (
                      <Typography variant="body2" color="text.secondary">
                        No prior visits with you.
                      </Typography>
                    )}
                    {data.bookings.map((b) => (
                      <Stack key={b.id} spacing={0.4} sx={{ py: 1 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {b.service}
                          </Typography>
                          <Chip label={b.status} size="small" sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', fontWeight: 600 }} />
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(b.scheduledFor), 'd MMM yyyy · HH:mm')} · {b.visitType}
                        </Typography>
                        {b.notes && (
                          <Box
                            sx={{
                              mt: 0.6,
                              p: 1.2,
                              borderRadius: 1.5,
                              background: 'rgba(0,121,107,0.04)',
                              borderLeft: '2px solid',
                              borderColor: 'primary.main',
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', color: 'text.primary' }}
                            >
                              {b.notes}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={5}>
              <Card>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="h5" sx={{ fontSize: '1.05rem' }}>
                      Reports you can view
                    </Typography>
                    <Chip
                      label={`${data.reports.length} accessible`}
                      size="small"
                      sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 700 }}
                    />
                  </Stack>
                  {data.reports.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Patient hasn't shared any reports with you. They can grant consent from their CarePlus Vault.
                    </Typography>
                  ) : (
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Metric</TableCell>
                          <TableCell>Latest</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>When</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.reports.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell>{r.metric}</TableCell>
                            <TableCell sx={{ color: STATUS_COLOR[r.status], fontWeight: 700 }}>
                              {r.latest} {r.unit}
                            </TableCell>
                            <TableCell>{r.status}</TableCell>
                            <TableCell>{format(new Date(r.collectedAt), 'd MMM yyyy')}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
}
