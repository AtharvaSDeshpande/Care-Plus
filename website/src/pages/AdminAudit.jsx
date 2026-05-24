import { useEffect, useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Button,
} from '@mui/material';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { fetchAuditLogs } from '../api/admin.js';

const OUTCOME = {
  allow: { color: '#1b5e3b', bg: 'rgba(46,125,87,0.14)' },
  deny: { color: '#a02828', bg: 'rgba(214,69,69,0.14)' },
};

export default function AdminAudit() {
  const [filter, setFilter] = useState({ outcome: '', action: '' });
  const [data, setData] = useState({ items: [], total: 0 });
  const [error, setError] = useState(null);

  const reload = async () => {
    try {
      const r = await fetchAuditLogs({ ...filter, pageSize: 100 });
      setData(r);
    } catch (err) {
      setError(err);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter.outcome, filter.action]);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow="Admin"
        title="Audit log"
        chip="care-audit-read"
        description="Every report read, consent grant, role change, and denied permission attempt — append-only."
        action={
          <Button startIcon={<RefreshRoundedIcon />} variant="outlined" size="small" onClick={reload}>
            Refresh
          </Button>
        }
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              label="Action contains"
              size="small"
              value={filter.action}
              onChange={(e) => setFilter({ ...filter, action: e.target.value })}
              sx={{ minWidth: 220 }}
            />
            <TextField
              select
              size="small"
              label="Outcome"
              value={filter.outcome}
              onChange={(e) => setFilter({ ...filter, outcome: e.target.value })}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="allow">Allow</MenuItem>
              <MenuItem value="deny">Deny</MenuItem>
            </TextField>
            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
              {data.total} entries
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 0, overflowX: 'auto' }}>
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>When</TableCell>
                <TableCell>Actor</TableCell>
                <TableCell>Action</TableCell>
                <TableCell>Resource</TableCell>
                <TableCell>Outcome</TableCell>
                <TableCell>Reason</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((row) => {
                const meta = OUTCOME[row.outcome] || OUTCOME.allow;
                return (
                  <TableRow key={row._id} hover>
                    <TableCell>{new Date(row.at).toLocaleString()}</TableCell>
                    <TableCell>
                      {row.actor?.name || '—'}
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {row.actorRole}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.action}
                        size="small"
                        sx={{ background: 'rgba(38,50,56,0.06)', color: 'text.secondary', fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell>
                      {row.resource}
                      {row.resourceId && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                          {row.resourceId}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.outcome}
                        size="small"
                        sx={{ background: meta.bg, color: meta.color, fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>{row.reason || '—'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Container>
  );
}
