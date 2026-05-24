import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Skeleton,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import TrendingFlatRoundedIcon from '@mui/icons-material/TrendingFlatRounded';
import { format } from 'date-fns';

import { Sparkline } from '../common/Sparkline.jsx';
import { EmptyState } from '../common/EmptyState.jsx';
import { Shimmer } from '../common/Shimmer.jsx';

const STATUS_META = {
  optimal: { label: 'Optimal', color: '#2e7d57', tint: 'rgba(46,125,87,0.12)' },
  watch: { label: 'Watch', color: '#f59f00', tint: 'rgba(245,159,0,0.16)' },
  attention: { label: 'Action', color: '#d64545', tint: 'rgba(214,69,69,0.14)' },
};

const DIRECTION_META = {
  up: { color: '#d64545', icon: ArrowUpwardRoundedIcon, label: 'Up' },
  down: { color: '#2e7d57', icon: ArrowDownwardRoundedIcon, label: 'Down' },
  flat: { color: '#546e7a', icon: TrendingFlatRoundedIcon, label: 'Stable' },
};

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'attention', label: 'Action' },
  { value: 'watch', label: 'Watch' },
  { value: 'optimal', label: 'Optimal' },
];

const SkeletonRow = () => (
  <TableRow>
    {Array.from({ length: 6 }).map((_, i) => (
      <TableCell key={i}>
        <Shimmer height={14} width={i === 0 ? '70%' : '60%'} />
      </TableCell>
    ))}
  </TableRow>
);

export const VaultTable = ({ rows, loading }) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (!rows) return [];
    return rows.filter((row) => {
      const matchesQuery =
        !query ||
        row.metric.toLowerCase().includes(query.toLowerCase()) ||
        row.lab.toLowerCase().includes(query.toLowerCase()) ||
        row.reportType.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === 'all' || row.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [rows, query, filter]);

  return (
    <Card>
      <CardContent sx={{ p: { xs: 1.5, md: 2.5 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              Diagnostic Library · {rows?.length ?? '—'} entries
            </Typography>
            <Typography variant="h4">Trend-first vault</Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField
              size="small"
              placeholder="Search metric, lab, panel..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: { sm: 260 } }}
            />
            <ToggleButtonGroup
              value={filter}
              exclusive
              size="small"
              onChange={(_, value) => value && setFilter(value)}
              sx={{
                '& .MuiToggleButton-root': {
                  border: '1px solid rgba(38,50,56,0.12)',
                  textTransform: 'none',
                  px: 1.6,
                  fontWeight: 600,
                  color: 'text.secondary',
                  '&.Mui-selected': {
                    background: 'rgba(0,121,107,0.12)',
                    color: 'primary.dark',
                    borderColor: 'rgba(0,121,107,0.4)',
                  },
                },
              }}
            >
              {FILTERS.map((f) => (
                <ToggleButton key={f.value} value={f.value}>
                  {f.label}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Stack>
        </Stack>

        <TableContainer
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            overflowX: 'auto',
          }}
        >
          <Table sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>Metric</TableCell>
                <TableCell>Latest</TableCell>
                <TableCell>Trend (8 readings)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Report</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading &&
                Array.from({ length: 5 }).map((_, idx) => <SkeletonRow key={idx} />)}

              {!loading &&
                filtered.map((row) => {
                  const status = STATUS_META[row.status] || STATUS_META.optimal;
                  const dir = DIRECTION_META[row.direction] || DIRECTION_META.flat;
                  const DirIcon = dir.icon;
                  return (
                    <TableRow
                      key={row.id}
                      sx={{
                        '&:hover': { background: 'rgba(0,121,107,0.04)' },
                      }}
                    >
                      <TableCell>
                        <Stack spacing={0.3}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {row.metric}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Target {row.target[0]}–{row.target[1]} {row.unit}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.8} alignItems="baseline">
                          <Typography
                            sx={{
                              fontFamily: '"Space Grotesk", sans-serif',
                              fontWeight: 700,
                              color: status.color,
                            }}
                          >
                            {row.latest}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.unit}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Sparkline
                            data={row.series}
                            color={status.color}
                            target={row.target}
                            width={130}
                            height={36}
                          />
                          <Chip
                            size="small"
                            icon={<DirIcon sx={{ fontSize: 14 }} />}
                            label={dir.label}
                            sx={{
                              background: `${dir.color}1a`,
                              color: dir.color,
                              fontWeight: 700,
                            }}
                          />
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={status.label}
                          sx={{
                            background: status.tint,
                            color: status.color,
                            fontWeight: 700,
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.3}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {row.reportType}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.lab} · {format(new Date(row.collectedAt), 'd MMM yyyy')}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.4} justifyContent="flex-end">
                          <Tooltip title="Download PDF">
                            <IconButton size="small" sx={{ color: 'text.secondary' }}>
                              <DownloadRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Share with specialist">
                            <IconButton size="small" sx={{ color: 'text.secondary' }}>
                              <ShareRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>

          {!loading && filtered.length === 0 && (
            <Box sx={{ p: 3 }}>
              <EmptyState
                title="No matching reports"
                description="Try widening the filter or clearing the search to see your full vault."
                actionLabel="Clear filters"
                onAction={() => {
                  setQuery('');
                  setFilter('all');
                }}
              />
            </Box>
          )}
        </TableContainer>

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            All reports are sealed with end-to-end custody. Sharing creates a 24-hour consent token.
          </Typography>
          <Button size="small" startIcon={<DownloadRoundedIcon />}>
            Export vault (ZIP)
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};
