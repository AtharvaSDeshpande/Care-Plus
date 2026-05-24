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
  Button,
  Divider,
} from '@mui/material';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';

import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { UpgradePrompt } from '../components/common/UpgradePrompt.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchJournalPost } from '../api/index.js';

export default function JournalPost() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { data: post, loading, error, reload } = useMockResource(
    () => fetchJournalPost(slug),
    [slug]
  );

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 }, px: { xs: 2, md: 4 } }}>
        <Button
          component={RouterLink}
          to="/journal"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ mb: 2 }}
        >
          {t('pages.journal.back')}
        </Button>
        <ErrorPanel
          error={error}
          onRetry={reload}
          title={t('pages.journal.notFoundTitle')}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 }, px: { xs: 2, md: 4 } }}>
      <Button
        component={RouterLink}
        to="/journal"
        startIcon={<ArrowBackRoundedIcon />}
        sx={{ mb: 2 }}
      >
        Back to Journal
      </Button>

      {loading || !post ? (
        <Stack spacing={2}>
          <Shimmer height={32} width="40%" />
          <Shimmer height={40} width="90%" />
          <Shimmer height={20} width="70%" />
          <Box sx={{ height: 240, background: 'rgba(38,50,56,0.06)', borderRadius: 3, mt: 2 }} />
          <Shimmer height={14} />
          <Shimmer height={14} />
          <Shimmer height={14} width="80%" />
        </Stack>
      ) : (
        <Stack spacing={3}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Chip
              label={post.category}
              sx={{
                background: 'rgba(0,121,107,0.1)',
                color: 'primary.dark',
                fontWeight: 700,
              }}
            />
            <Stack direction="row" spacing={0.4} alignItems="center" sx={{ color: 'text.secondary' }}>
              <AccessTimeRoundedIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption">{post.readMinutes} min read</Typography>
            </Stack>
            <Typography variant="caption" color="text.secondary">
              · {new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </Typography>
          </Stack>

          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              fontSize: { xs: '1.8rem', md: '2.4rem' },
              lineHeight: 1.18,
              color: 'secondary.main',
              letterSpacing: '-0.01em',
            }}
          >
            {post.title}
          </Typography>

          <Stack direction="row" spacing={1.8} alignItems="center">
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: post.author.color,
                fontWeight: 700,
              }}
            >
              {post.author.avatar}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {post.author.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {post.author.credential}
              </Typography>
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <Button
              size="small"
              startIcon={<BookmarkBorderRoundedIcon />}
              sx={{ color: 'text.secondary' }}
            >
              Save
            </Button>
            <Button
              size="small"
              startIcon={<ShareRoundedIcon />}
              sx={{ color: 'text.secondary' }}
            >
              Share
            </Button>
          </Stack>

          <Box
            sx={{
              borderRadius: 3,
              background: `linear-gradient(135deg, ${post.author.color}22 0%, ${post.author.color}55 100%)`,
              height: { xs: 200, md: 280 },
              display: 'grid',
              placeItems: 'center',
              fontSize: { xs: '5rem', md: '7rem' },
            }}
          >
            {post.coverEmoji}
          </Box>

          <Stack spacing={2.2}>
            {post.content.map((para, i) => (
              <Typography
                key={i}
                variant="body1"
                sx={{
                  fontSize: { xs: '1.02rem', md: '1.08rem' },
                  lineHeight: 1.7,
                  color: 'text.primary',
                }}
              >
                {para}
              </Typography>
            ))}
          </Stack>

          {/* Pulse-tier hook: AI lab translator */}
          <Box sx={{ mt: 2 }}>
            <UpgradePrompt
              requires="individual"
              compact
              title={t('pages.journal.translatorTitle')}
              description={t('pages.journal.translatorBody')}
              perks={t('pages.journal.translatorPerks', { returnObjects: true })}
              ctaLabel={t('pages.journal.translatorCTA')}
            >
              {/* No children for paid users — section just disappears */}
              <></>
            </UpgradePrompt>
          </Box>

          {post.related && post.related.length > 0 && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography variant="overline" color="text.secondary">
                More from {post.category}
              </Typography>
              <Grid container spacing={2}>
                {post.related.map((r) => (
                  <Grid item xs={12} sm={6} key={r.slug}>
                    <Card
                      component={RouterLink}
                      to={`/journal/${r.slug}`}
                      sx={{
                        textDecoration: 'none',
                        color: 'inherit',
                        display: 'block',
                        transition: 'transform 200ms ease',
                        '&:hover': { transform: 'translateY(-3px)' },
                      }}
                    >
                      <CardContent sx={{ p: 2.2 }}>
                        <Stack direction="row" spacing={1.6} alignItems="flex-start">
                          <Box
                            sx={{
                              fontSize: '2.2rem',
                              width: 56,
                              height: 56,
                              flexShrink: 0,
                              borderRadius: 2,
                              background: `linear-gradient(135deg, ${r.author.color}22, ${r.author.color}55)`,
                              display: 'grid',
                              placeItems: 'center',
                            }}
                          >
                            {r.coverEmoji}
                          </Box>
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                              {r.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {r.author.name} · {r.readMinutes} min read
                            </Typography>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </Stack>
      )}
    </Container>
  );
}
