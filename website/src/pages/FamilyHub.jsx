import {
  Container,
  Grid,
  Card,
  CardContent,
  Stack,
  Box,
  Typography,
  Chip,
  LinearProgress,
  Avatar,
  Button,
  Divider,
} from '@mui/material';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { ErrorPanel } from '../components/common/ErrorPanel.jsx';
import { Shimmer } from '../components/common/Shimmer.jsx';
import { UpgradePrompt } from '../components/common/UpgradePrompt.jsx';
import { useMockResource } from '../hooks/useMockResource.js';
import { fetchFamilyHub } from '../api/index.js';

const formatDateShort = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const MemberCard = ({ member }) => (
  <Card
    sx={{
      height: '100%',
      transition: 'transform 200ms ease',
      '&:hover': { transform: 'translateY(-3px)' },
    }}
  >
    <CardContent sx={{ p: { xs: 2, md: 2.4 } }}>
      <Stack direction="row" spacing={1.4} alignItems="center" sx={{ mb: 2 }}>
        <Avatar
          sx={{
            width: 44,
            height: 44,
            bgcolor: member.color,
            fontWeight: 700,
          }}
        >
          {member.name[0]}
        </Avatar>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
            {member.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {member.relation}
          </Typography>
        </Box>
      </Stack>
      <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mb: 0.6 }}>
        <Typography
          sx={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontWeight: 700,
            fontSize: '2rem',
            color: member.color,
            lineHeight: 1,
          }}
        >
          {member.score}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          / 100
        </Typography>
      </Stack>
      <Chip
        label={member.band}
        size="small"
        sx={{
          background: `${member.color}1a`,
          color: member.color,
          fontWeight: 700,
        }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.6 }}>
        {member.nextEvent}
      </Typography>
    </CardContent>
  </Card>
);

const QuestCard = ({ quest }) => {
  const pct = (quest.progress / quest.target) * 100;
  return (
    <Card
      sx={{
        background: 'linear-gradient(150deg, #5e35b1 0%, #311b92 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -50,
          top: -50,
          width: 220,
          height: 220,
          borderRadius: '50%',
          background: 'rgba(167,255,235,0.10)',
        }}
      />
      <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative' }}>
        <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1 }}>
          <EmojiEventsRoundedIcon sx={{ color: '#ffd180' }} />
          <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.84)' }}>
            Constellation Quest · ends {formatDateShort(quest.endsAt)}
          </Typography>
        </Stack>
        <Typography
          sx={{
            fontFamily: '"Space Grotesk", sans-serif',
            fontWeight: 700,
            fontSize: { xs: '1.6rem', md: '2rem' },
            lineHeight: 1.15,
          }}
        >
          {quest.name}
        </Typography>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 1.4 }}>
          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              fontSize: '1.4rem',
            }}
          >
            {quest.progress.toLocaleString('en-IN')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.78)' }}>
            / {quest.target.toLocaleString('en-IN')}
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, pct)}
          sx={{
            height: 10,
            mt: 1,
            mb: 2.5,
            background: 'rgba(255,255,255,0.18)',
            '& .MuiLinearProgress-bar': {
              background: 'linear-gradient(90deg, #ffd180, #ffab00)',
            },
          }}
        />
        <Stack spacing={1}>
          {quest.leaderboard.map((row) => (
            <Stack
              key={row.id}
              direction="row"
              spacing={1.2}
              alignItems="center"
              sx={{
                p: 1.2,
                borderRadius: 2,
                background: row.name === 'You' ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)',
              }}
            >
              <Box sx={{ fontSize: 18 }}>{row.emoji}</Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: row.name === 'You' ? 700 : 500, flexGrow: 1 }}
              >
                {row.name}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: '#a7ffeb' }}>
                {row.steps.toLocaleString('en-IN')} steps
              </Typography>
            </Stack>
          ))}
        </Stack>
        <Chip
          icon={<EmojiEventsRoundedIcon sx={{ fontSize: 14, color: '#ffd180 !important' }} />}
          label={`+${quest.rewardXP} XP for the family if you finish`}
          sx={{
            mt: 2.5,
            background: 'rgba(255,255,255,0.16)',
            color: 'white',
            fontWeight: 700,
          }}
        />
      </CardContent>
    </Card>
  );
};

const ForesightCard = ({ foresight }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 2 }}>
        <Avatar sx={{ bgcolor: 'rgba(94,53,177,0.12)', color: '#5e35b1', width: 36, height: 36 }}>
          <SmartToyRoundedIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Family Foresight · next 90 days
          </Typography>
          <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
            {foresight.headline}
          </Typography>
        </Box>
      </Stack>
      <Stack spacing={1.6}>
        {foresight.items.map((item, i) => (
          <Box
            key={i}
            sx={{
              p: 2,
              borderRadius: 2,
              background: 'rgba(94,53,177,0.06)',
              borderLeft: '3px solid #5e35b1',
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 0.6 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {item.who} · {item.risk}
              </Typography>
              <Chip
                size="small"
                label={`${Math.round(item.likelihood * 100)}% likely`}
                sx={{
                  background: item.likelihood > 0.5 ? 'rgba(245,159,0,0.16)' : 'rgba(94,53,177,0.16)',
                  color: item.likelihood > 0.5 ? '#a36a00' : '#5e35b1',
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.6 }}>
              {item.window}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              <Box component="span" sx={{ color: 'primary.dark', fontWeight: 700 }}>
                What helps →
              </Box>{' '}
              {item.mitigation}
            </Typography>
          </Box>
        ))}
      </Stack>
    </CardContent>
  </Card>
);

const ParentCareCard = ({ parentCare }) => (
  <Card>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mb: 1.5 }}>
        <Avatar sx={{ bgcolor: 'rgba(245,159,0,0.16)', color: '#a36a00', width: 36, height: 36 }}>
          <LocalHospitalRoundedIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography variant="overline" color="text.secondary">
            Parent Care
          </Typography>
          <Typography variant="h4" sx={{ fontSize: '1.05rem' }}>
            Your care manager
          </Typography>
        </Box>
      </Stack>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
        {parentCare.caregiverName}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Next home visit · {formatDateShort(parentCare.nextHomeVisit)}
      </Typography>
      <Divider sx={{ my: 2 }} />
      <Typography variant="overline" color="text.secondary">
        Last visit summary
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.6 }}>
        {parentCare.lastVisitSummary}
      </Typography>
      <Button
        fullWidth
        variant="contained"
        startIcon={<WhatsAppIcon />}
        sx={{
          mt: 2.5,
          background: '#25D366',
          color: 'white',
          '&:hover': { background: '#128c4a' },
        }}
        href={`https://wa.me/${parentCare.whatsapp.replace(/[^0-9]/g, '')}`}
        target="_blank"
        rel="noopener"
      >
        WhatsApp the care manager
      </Button>
    </CardContent>
  </Card>
);

const EmergencyQRCard = ({ qr }) => (
  <Card sx={{ background: 'linear-gradient(150deg, #b71c1c 0%, #7f1414 100%)', color: 'white' }}>
    <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box
          sx={{
            width: 88,
            height: 88,
            borderRadius: 2,
            background: '#fff',
            display: 'grid',
            placeItems: 'center',
            color: '#7f1414',
            flexShrink: 0,
          }}
        >
          <QrCode2RoundedIcon sx={{ fontSize: 64 }} />
        </Box>
        <Box>
          <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.84)' }}>
            Family Emergency QR
          </Typography>
          <Typography
            sx={{
              fontFamily: '"Space Grotesk", sans-serif',
              fontWeight: 700,
              fontSize: '1.1rem',
            }}
          >
            ID · {qr.id}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', mt: 0.6 }}>
            Stick this on the fridge, paste in school bags, save in your wallet. Scanning shows
            blood group, allergies, meds & emergency contacts for all {qr.coversMembers} members.
          </Typography>
          <Button
            size="small"
            variant="outlined"
            sx={{
              mt: 1.4,
              borderColor: 'rgba(255,255,255,0.4)',
              color: 'white',
              '&:hover': { borderColor: 'white', background: 'rgba(255,255,255,0.08)' },
            }}
          >
            Download printable card
          </Button>
        </Box>
      </Stack>
    </CardContent>
  </Card>
);

function FamilyContent() {
  const { data, loading, error, reload } = useMockResource(fetchFamilyHub, []);

  if (error) return <ErrorPanel error={error} onRetry={reload} />;

  if (loading || !data) {
    return (
      <Grid container spacing={2.5}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={6} md={3} key={i}>
            <Card>
              <CardContent sx={{ p: 2.4 }}>
                <Shimmer height={44} width={44} radius={22} />
                <Box sx={{ mt: 1.5 }}>
                  <Shimmer height={20} width="70%" />
                </Box>
                <Box sx={{ mt: 1 }}>
                  <Shimmer height={28} width="40%" />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        {data.members.map((m) => (
          <Grid item xs={6} md={3} key={m.id}>
            <MemberCard member={m} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <QuestCard quest={data.constellationQuest} />
        </Grid>
        <Grid item xs={12} md={6}>
          <ForesightCard foresight={data.familyForesight} />
        </Grid>
        <Grid item xs={12} md={6}>
          <ParentCareCard parentCare={data.parentCare} />
        </Grid>
        <Grid item xs={12} md={6}>
          <EmergencyQRCard qr={data.emergencyQR} />
        </Grid>
      </Grid>
    </Stack>
  );
}

export default function FamilyHub() {
  const { t } = useTranslation();
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 5 }, px: { xs: 2, md: 4 } }}>
      <SectionHeader
        eyebrow={t('pages.family.eyebrow')}
        title={t('pages.family.title')}
        chip={t('pages.family.chip')}
        description={t('pages.family.description')}
        action={
          <Chip
            icon={<GroupsRoundedIcon sx={{ fontSize: 16, color: '#5e35b1 !important' }} />}
            label={t('pages.family.membersChip')}
            sx={{ background: 'rgba(94,53,177,0.12)', color: '#5e35b1', fontWeight: 700 }}
          />
        }
      />

      <UpgradePrompt
        requires="family"
        title={t('pages.family.upgradeTitle')}
        description={t('pages.family.upgradeBody')}
        perks={t('pages.family.upgradePerks', { returnObjects: true })}
        ctaLabel={t('pages.family.upgradeCTA')}
      >
        <FamilyContent />
      </UpgradePrompt>
    </Container>
  );
}
