import { useMemo, useState } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  Avatar,
  TextField,
  InputAdornment,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';

import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchJournalPosts } from '../api/index.js';

const CATEGORIES = [
  'All',
  'Diabetes',
  'Heart Health',
  'Diet & Nutrition',
  'Mental Health',
  'Pregnancy & Family',
];

const PostCard = ({ post, featured = false }) => (
  <Card
    component={RouterLink}
    to={`/journal/${post.slug}`}
    sx={{
      textDecoration: 'none',
      color: 'inherit',
      height: '100%',
      display: 'block',
      transition: 'transform 200ms ease, box-shadow 200ms ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 18px 40px -22px rgba(38,50,56,0.3)',
      },
    }}
  >
    <Box
      sx={{
        height: featured ? { xs: 160, md: 200 } : 130,
        background: `linear-gradient(135deg, ${post.author.color}22 0%, ${post.author.color}55 100%)`,
        display: 'grid',
        placeItems: 'center',
        fontSize: featured ? '4.5rem' : '3rem',
      }}
    >
      {post.coverEmoji}
    </Box>
    <CardContent sx={{ p: { xs: 2.4, md: 2.8 } }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.2 }}>
        <Chip
          label={post.category}
          size="small"
          sx={{ background: 'rgba(0,121,107,0.1)', color: 'primary.dark', fontWeight: 600, height: 22 }}
        />
        <Stack direction="row" spacing={0.4} alignItems="center" sx={{ color: 'text.secondary' }}>
          <AccessTimeRoundedIcon sx={{ fontSize: 13 }} />
          <Typography variant="caption">{post.readMinutes} min read</Typography>
        </Stack>
      </Stack>
      <Typography
        variant={featured ? 'h3' : 'h5'}
        sx={{
          fontSize: featured ? { xs: '1.3rem', md: '1.55rem' } : '1.05rem',
          lineHeight: 1.25,
          mb: 1,
        }}
      >
        {post.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {post.excerpt}
      </Typography>
      <Stack direction="row" spacing={1.4} alignItems="center">
        <Avatar
          sx={{
            width: 32,
            height: 32,
            bgcolor: post.author.color,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          {post.author.avatar}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
            {post.author.name}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: 'block',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {post.author.credential}
          </Typography>
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

const SkeletonCard = ({ featured = false }) => (
  <Card sx={{ height: '100%' }}>
    <Box
      sx={{
        height: featured ? 200 : 130,
        background: 'rgba(38,50,56,0.06)',
      }}
    />
    <CardContent sx={{ p: 2.8 }}>
      <Shimmer height={14} width="40%" />
      <Box sx={{ mt: 1.5 }}>
        <Shimmer height={20} width="90%" />
      </Box>
      <Box sx={{ mt: 1 }}>
        <Shimmer height={14} width="70%" />
      </Box>
    </CardContent>
  </Card>
);

export default function Journal() {
  const { t } = useTranslation();
  const { data: posts, loading, error, reload } = useMockResource(fetchJournalPosts, []);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!posts) return [];
    return posts.filter((p) => {
      const matchesCat = category === 'All' || p.category === category;
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(query.toLowerCase()) ||
        p.tags.join(' ').toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [posts, category, query]);

  const [featured, ...rest] = filtered;

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.journal.eyebrow')}
        title={t('pages.journal.title')}
        chip={t('pages.journal.chip')}
        description={t('pages.journal.description')}
      />

      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorPanel error={error} onRetry={reload} />
        </Box>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 2.4 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <TextField
              size="small"
              placeholder="Search articles, tags, doctors…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { md: 360 } }}
            />
            <Box sx={{ overflowX: 'auto', maxWidth: '100%' }}>
              <ToggleButtonGroup
                value={category}
                exclusive
                size="small"
                onChange={(_, v) => v && setCategory(v)}
                sx={{
                  flexWrap: 'nowrap',
                  '& .MuiToggleButton-root': {
                    border: '1px solid rgba(38,50,56,0.12)',
                    px: 1.6,
                    py: 0.6,
                    textTransform: 'none',
                    fontWeight: 600,
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                    '&.Mui-selected': {
                      background: 'rgba(0,121,107,0.12)',
                      color: 'primary.dark',
                      borderColor: 'rgba(0,121,107,0.4)',
                    },
                  },
                }}
              >
                {CATEGORIES.map((c) => (
                  <ToggleButton key={c} value={c}>
                    {c}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {loading && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <SkeletonCard featured />
          </Grid>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <SkeletonCard />
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && filtered.length === 0 && (
        <EmptyState
          title="No articles match that"
          description="Try a different category or clear your search."
          actionLabel="Reset"
          onAction={() => {
            setCategory('All');
            setQuery('');
          }}
        />
      )}

      {!loading && filtered.length > 0 && (
        <Grid container spacing={2.5}>
          {featured && (
            <Grid item xs={12} md={6}>
              <PostCard post={featured} featured />
            </Grid>
          )}
          {rest.slice(0, 4).map((post) => (
            <Grid item xs={12} sm={6} md={3} key={post.slug}>
              <PostCard post={post} />
            </Grid>
          ))}
          {rest.slice(4).map((post) => (
            <Grid item xs={12} sm={6} md={4} key={post.slug}>
              <PostCard post={post} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
