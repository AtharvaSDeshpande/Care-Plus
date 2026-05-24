import {
  Container,
  Card,
  CardContent,
  Stack,
  Typography,
  Box,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Button,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { format } from 'date-fns';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchDoctorPatients } from '../api/doctorPortal.js';

export default function DoctorPatients() {
  const { data, error, reload, loading } = useMockResource(fetchDoctorPatients, []);
  const items = data?.items || [];

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Doctor portal"
        title="My patients"
        chip="care-patients-read-mine"
        description="Everyone you've consulted at least once. Open a patient to see past visits and the reports you have permission to view."
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Card>
        <CardContent sx={{ p: 0, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Tier</TableCell>
                <TableCell>Consults</TableCell>
                <TableCell>Last seen</TableCell>
                <TableCell align="right">Open</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {!loading && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                      You don't have any patients yet. They appear here after their first appointment with you.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {items.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {p.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {p.email}
                    </Typography>
                  </TableCell>
                  <TableCell>{p.city || '—'}</TableCell>
                  <TableCell>
                    <Chip
                      label={p.tier}
                      size="small"
                      sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>{p.consultCount}</TableCell>
                  <TableCell>
                    {p.lastConsultAt ? format(new Date(p.lastConsultAt), 'd MMM yyyy') : '—'}
                  </TableCell>
                  <TableCell align="right">
                    <Button component={RouterLink} to={`/doctor/patients/${p.id}`} size="small" variant="outlined">
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Container>
  );
}
