import { Card, CardContent, Stack, Typography, Button, Box, Chip, Avatar } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import NightsStayRoundedIcon from '@mui/icons-material/NightsStayRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

export const DailyBriefing = ({ profile }) => (
  <Card
    sx={{
      height: '100%',
      background: 'linear-gradient(155deg, #00574c 0%, #00332d 75%)',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        right: -60,
        top: -60,
        width: 220,
        height: 220,
        borderRadius: '50%',
        background: 'rgba(77,182,172,0.18)',
      }}
    />
    <CardContent sx={{ p: { xs: 2.5, md: 3 }, position: 'relative', height: '100%' }}>
      <Stack direction="row" spacing={1.4} alignItems="center" sx={{ mb: 1.5 }}>
        <Avatar sx={{ width: 36, height: 36, bgcolor: 'rgba(255,255,255,0.16)' }}>
          <SmartToyRoundedIcon fontSize="small" />
        </Avatar>
        <Box>
          <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.78)' }}>
            Care Briefing · 06:42
          </Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Good morning{profile ? `, ${profile.name.split(' ')[0]}` : ''}
          </Typography>
        </Box>
      </Stack>

      <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)' }}>
        Two custody signals shifted overnight. Your evening cortisol is trending high —
        we&apos;ve drafted a 25-minute Night-Shift session. One tap to confirm.
      </Typography>

      <Stack spacing={1.2} sx={{ mt: 2 }}>
        <Chip
          icon={<NightsStayRoundedIcon sx={{ color: 'white !important' }} />}
          label="Cortisol recovery · 21:30 tonight"
          sx={{
            justifyContent: 'flex-start',
            background: 'rgba(255,255,255,0.12)',
            color: 'white',
            fontWeight: 600,
            px: 1,
          }}
        />
        <Chip
          icon={<ScienceRoundedIcon sx={{ color: 'white !important' }} />}
          label="Metabolic panel due in 6 days"
          sx={{
            justifyContent: 'flex-start',
            background: 'rgba(255,255,255,0.12)',
            color: 'white',
            fontWeight: 600,
            px: 1,
          }}
        />
      </Stack>

      <Button
        component={RouterLink}
        to="/book"
        fullWidth
        endIcon={<ArrowForwardRoundedIcon />}
        sx={{
          mt: 3,
          background: '#ffffff',
          color: '#004d40',
          fontWeight: 700,
          '&:hover': { background: '#e0f2f1' },
        }}
      >
        Open Night-Shift booking
      </Button>
    </CardContent>
  </Card>
);
