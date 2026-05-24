import { Card, CardContent, Grid, Stack, Typography, Chip, Box, Avatar, Rating } from '@mui/material';
import { motion } from 'framer-motion';
import { useSubscription } from '../../contexts/SubscriptionContext.jsx';
import BloodtypeRoundedIcon from '@mui/icons-material/BloodtypeRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import VaccinesRoundedIcon from '@mui/icons-material/VaccinesRounded';
import VideoCallRoundedIcon from '@mui/icons-material/VideoCallRounded';
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import ChildCareRoundedIcon from '@mui/icons-material/ChildCareRounded';
import SelfImprovementRoundedIcon from '@mui/icons-material/SelfImprovementRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import AccessibilityNewRoundedIcon from '@mui/icons-material/AccessibilityNewRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import LocalPharmacyRoundedIcon from '@mui/icons-material/LocalPharmacyRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import PregnantWomanRoundedIcon from '@mui/icons-material/PregnantWomanRounded';
import CameraOutdoorRoundedIcon from '@mui/icons-material/CameraOutdoorRounded';
import EmojiNatureRoundedIcon from '@mui/icons-material/EmojiNatureRounded';

const ICON_MAP = {
  bloodtype: BloodtypeRoundedIcon,
  heart: MonitorHeartRoundedIcon,
  syringe: VaccinesRoundedIcon,
  video: VideoCallRoundedIcon,
  stethoscope: MedicalServicesRoundedIcon,
  child: ChildCareRoundedIcon,
  mental: SelfImprovementRoundedIcon,
  diet: RestaurantRoundedIcon,
  report: DescriptionRoundedIcon,
  physio: AccessibilityNewRoundedIcon,
  iv: LocalPharmacyRoundedIcon,
  checkup: FactCheckRoundedIcon,
  female: PregnantWomanRoundedIcon,
  dental: EmojiNatureRoundedIcon,
  imaging: CameraOutdoorRoundedIcon,
  metabolic: MonitorHeartRoundedIcon,
  derm: EmojiNatureRoundedIcon,
  ortho: AccessibilityNewRoundedIcon,
  default: FavoriteRoundedIcon,
};

const MotionCard = motion(Card);

const formatINR = (n) => `₹ ${n.toLocaleString('en-IN')}`;

export const ServicePicker = ({ services = [], value, onChange }) => {
  const { tier, hasFeature } = useSubscription();
  const consultsIncluded = hasFeature('unlimited-consults');

  return (
    <Grid container spacing={1.6}>
      {services.map((service) => {
        const isDoctor = service.kind === 'doctor';
        const Icon = ICON_MAP[service.icon] || ICON_MAP.default;
        const selected = value === service.id;
        // `priceFrom === 0` describes a service with no in-person visit fee
        // (e.g. lab sample pickup at home — the tests themselves are billed
        // separately). It is NOT the same as "included in your plan", which
        // applies only to consults under the unlimited-consults entitlement.
        const priceLabel = (() => {
          if (service.priceFrom == null) return null;
          if (isDoctor && consultsIncluded) return 'Included in your plan';
          if (service.priceFrom === 0) return 'Free home pickup';
          return isDoctor ? formatINR(service.priceFrom) : `From ${formatINR(service.priceFrom)}`;
        })();
        return (
          <Grid item xs={12} sm={6} key={service.id}>
            <MotionCard
              onClick={() => onChange(service.id)}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              sx={{
                cursor: 'pointer',
                border: '1.5px solid',
                borderColor: selected ? 'primary.main' : 'transparent',
                background: selected ? 'rgba(0,121,107,0.06)' : 'white',
                transition: 'all 180ms ease',
                height: '100%',
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Stack direction="row" spacing={1.6} alignItems="flex-start">
                  {isDoctor ? (
                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        bgcolor: selected ? 'primary.main' : 'rgba(0,121,107,0.12)',
                        color: selected ? 'white' : 'primary.dark',
                        fontWeight: 700,
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      {service.initials}
                    </Avatar>
                  ) : (
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        display: 'grid',
                        placeItems: 'center',
                        background: selected ? 'primary.main' : 'rgba(0,121,107,0.1)',
                        color: selected ? 'white' : 'primary.main',
                        transition: 'all 180ms ease',
                        flexShrink: 0,
                      }}
                    >
                      <Icon />
                    </Box>
                  )}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, color: 'secondary.main', lineHeight: 1.25 }}
                    >
                      {service.name}
                    </Typography>
                    {isDoctor ? (
                      <Stack spacing={0.4} sx={{ mt: 0.4 }}>
                        <Typography variant="caption" color="text.secondary">
                          {service.subtitle}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Rating
                            value={service.rating}
                            precision={0.1}
                            readOnly
                            size="small"
                            sx={{ color: '#f59f00', fontSize: 14 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            ({service.reviews})
                          </Typography>
                        </Stack>
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3 }}>
                        {service.duration}
                      </Typography>
                    )}
                    {priceLabel && (
                      <Stack direction="row" spacing={0.8} alignItems="baseline" sx={{ mt: 0.6 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 700,
                            color: consultsIncluded && isDoctor ? 'success.main' : 'primary.dark',
                          }}
                        >
                          {priceLabel}
                        </Typography>
                        {isDoctor && !consultsIncluded && tier === 'free' && (
                          <Typography variant="caption" color="text.secondary">
                            · pay-as-you-go
                          </Typography>
                        )}
                      </Stack>
                    )}
                  </Box>
                  {selected && (
                    <Chip
                      size="small"
                      label="Selected"
                      sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 700, ml: 0.5 }}
                    />
                  )}
                </Stack>
              </CardContent>
            </MotionCard>
          </Grid>
        );
      })}
    </Grid>
  );
};
