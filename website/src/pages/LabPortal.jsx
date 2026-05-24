import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from '@mui/material';
import { format } from 'date-fns';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchLabSummary, fetchLabPending, fetchLabReports } from '../api/labPortal.js';

const Stat = ({ label, value, accent = 'primary.dark' }) => (
  <Card>
    <CardContent sx={{ p: 2.5 }}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography
        sx={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontWeight: 700,
          fontSize: '2rem',
          color: accent,
          lineHeight: 1,
          mt: 0.4,
        }}
      >
        {value ?? '—'}
      </Typography>
    </CardContent>
  </Card>
);

export default function LabPortal() {
  const summary = useMockResource(fetchLabSummary, []);
  const pending = useMockResource(fetchLabPending, []);
  const reports = useMockResource(fetchLabReports, []);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Lab portal"
        title="Today's pipeline"
        chip="care-lab"
        description="Pending sample collections, completed reports, and the bookings routed to your lab."
      />

      {(summary.error || pending.error || reports.error) && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel
            error={summary.error || pending.error || reports.error}
            onRetry={() => {
              summary.reload();
              pending.reload();
              reports.reload();
            }}
          />
        </Box>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} md={4}>
          <Stat label="Today's bookings" value={summary.data?.today} />
        </Grid>
        <Grid item xs={6} md={4}>
          <Stat label="Pending samples" value={summary.data?.pending} accent="warning.main" />
        </Grid>
        <Grid item xs={6} md={4}>
          <Stat label="Reports filed" value={summary.data?.completed} accent="success.main" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h5" sx={{ fontSize: '1.05rem', mb: 1.5 }}>
                Pending samples
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>When</TableCell>
                    <TableCell>Patient</TableCell>
                    <TableCell>Service</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(pending.data?.items || []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          No pending samples right now.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {(pending.data?.items || []).map((b) => (
                    <TableRow key={b.id} hover>
                      <TableCell>
                        {format(new Date(b.scheduledFor), 'd MMM, HH:mm')}
                      </TableCell>
                      <TableCell>{b.subject?.name || '—'}</TableCell>
                      <TableCell>{b.service}</TableCell>
                      <TableCell>
                        <Chip label={b.status} size="small" sx={{ background: 'rgba(245,159,0,0.16)', color: '#a36a00', fontWeight: 700 }} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h5" sx={{ fontSize: '1.05rem', mb: 1.5 }}>
                Recently filed reports
              </Typography>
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
                  {(reports.data?.items || []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4}>
                        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                          No reports filed yet.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                  {(reports.data?.items || []).map((r) => (
                    <TableRow key={r.id} hover>
                      <TableCell>{r.metric}</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{r.latest} {r.unit}</TableCell>
                      <TableCell>{r.status}</TableCell>
                      <TableCell>{format(new Date(r.collectedAt), 'd MMM yyyy')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
