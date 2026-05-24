import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  Divider,
  Chip,
  LinearProgress,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import MonitorHeartRoundedIcon from '@mui/icons-material/MonitorHeartRounded';
import FolderSharedRoundedIcon from '@mui/icons-material/FolderSharedRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';

import { useSubscription, TIERS, TIER_ORDER } from '../../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../../i18n/tiers.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import VaccinesRoundedIcon from '@mui/icons-material/VaccinesRounded';
import ScienceRoundedIcon from '@mui/icons-material/ScienceRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import StethoscopeRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import LocalPharmacyRoundedIcon from '@mui/icons-material/LocalPharmacyRounded';
import DesktopMacRoundedIcon from '@mui/icons-material/DesktopMacRounded';

export const SIDEBAR_WIDTH = 268;

/**
 * Sidebar items are *configurations*; user-visible labels resolve via i18n at
 * render time so changing language reflows the entire nav without re-mounting.
 */
const buildPrimaryNav = (t) => [
  { to: '/health', labelKey: 'nav.primary.myHealth', icon: MonitorHeartRoundedIcon, badge: t('common.perks.live') },
  { to: '/spark', labelKey: 'nav.primary.dailySpark', icon: AutoAwesomeRoundedIcon, badge: t('common.perks.free') },
  { to: '/book', labelKey: 'nav.primary.bookVisit', icon: EventAvailableRoundedIcon },
  { to: '/reports', labelKey: 'nav.primary.myReports', icon: FolderSharedRoundedIcon },
];

const FEATURE_NAV = [
  { to: '/journal', labelKey: 'nav.feature.journal', icon: MenuBookRoundedIcon, requires: 'free' },
  { to: '/forge', labelKey: 'nav.feature.forge', icon: FitnessCenterRoundedIcon, requires: 'individual' },
  { to: '/plate', labelKey: 'nav.feature.plate', icon: RestaurantRoundedIcon, requires: 'individual' },
  { to: '/family', labelKey: 'nav.feature.familyHub', icon: GroupsRoundedIcon, requires: 'family' },
];

const SECONDARY_NAV = [
  { to: '/insights', labelKey: 'nav.secondary.healthInsights', icon: InsightsRoundedIcon },
  { to: '/talk-to-doctor', labelKey: 'nav.secondary.talkToDoctor', icon: SupportAgentRoundedIcon },
  { to: '/emergency', labelKey: 'nav.secondary.emergencyHelp', icon: LocalHospitalRoundedIcon },
  { to: '/pricing', labelKey: 'nav.secondary.pricing', icon: WorkspacePremiumRoundedIcon },
  { to: '/settings', labelKey: 'nav.secondary.settings', icon: SettingsRoundedIcon },
];

/**
 * Role-specific nav. Each role gets a hand-picked menu of the screens that
 * are useful to them. The fallback (`care-member`, undefined) keeps the
 * existing member nav. Permissions still gate each route — this is just
 * which menu items are *shown*.
 */
const ROLE_NAV = {
  'care-owner': [
    { section: 'Admin', items: [
      { to: '/admin/users', label: 'Users & roles', icon: PeopleAltRoundedIcon },
      { to: '/admin/doctors', label: 'Doctors', icon: StethoscopeRoundedIcon },
      { to: '/admin/nurses', label: 'Nurses', icon: VaccinesRoundedIcon },
      { to: '/admin/labs', label: 'Labs', icon: ScienceRoundedIcon },
      { to: '/admin/audit', label: 'Audit log', icon: ReceiptLongRoundedIcon },
    ]},
  ],
  'care-admin': [
    { section: 'Admin', items: [
      { to: '/admin/users', label: 'Users & roles', icon: PeopleAltRoundedIcon },
      { to: '/admin/doctors', label: 'Doctors', icon: StethoscopeRoundedIcon },
      { to: '/admin/nurses', label: 'Nurses', icon: VaccinesRoundedIcon },
      { to: '/admin/labs', label: 'Labs', icon: ScienceRoundedIcon },
      { to: '/admin/audit', label: 'Audit log', icon: ReceiptLongRoundedIcon },
    ]},
  ],
  'care-doctor': [
    { section: 'Practice', items: [
      { to: '/doctor', label: "Today's schedule", icon: EventAvailableRoundedIcon },
      { to: '/doctor/patients', label: 'My patients', icon: PeopleAltRoundedIcon },
    ]},
    { section: 'Reference', items: [
      { to: '/journal', label: 'Care Journal', icon: MenuBookRoundedIcon },
    ]},
  ],
  'care-lab': [
    { section: 'Lab ops', items: [
      { to: '/lab', label: 'Pipeline', icon: ScienceRoundedIcon },
    ]},
  ],
  'care-nurse': [
    { section: 'Visits', items: [
      { to: '/lab', label: 'Assignments', icon: LocalPharmacyRoundedIcon },
    ]},
  ],
  'care-receptionist': [
    { section: 'Front desk', items: [
      { to: '/reception', label: "Today's bookings", icon: DesktopMacRoundedIcon },
    ]},
  ],
  'care-moderator': [
    { section: 'Editorial', items: [
      { to: '/journal', label: 'Care Journal', icon: MenuBookRoundedIcon },
      { to: '/spark', label: 'Daily Spark', icon: AutoAwesomeRoundedIcon },
    ]},
  ],
};

const TIER_RANK = TIER_ORDER.reduce((acc, id, idx) => {
  acc[id] = idx;
  return acc;
}, {});

const NavItem = ({ to, label, icon: Icon, badge, active, tierMeta, tierShort, locked }) => (
  <ListItemButton
    component={RouterLink}
    to={to}
    sx={{
      borderRadius: 2,
      mx: 1,
      mb: 0.4,
      px: 1.4,
      py: 1,
      color: active ? 'primary.dark' : 'text.secondary',
      background: active ? 'rgba(0,121,107,0.10)' : 'transparent',
      '&:hover': { background: 'rgba(0,121,107,0.08)' },
      transition: 'background 160ms ease, color 160ms ease',
      opacity: locked ? 0.78 : 1,
    }}
  >
    <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'text.secondary' }}>
      <Icon fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={label}
      primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 700 : 500 }}
    />
    {tierMeta && tierShort && (
      <Chip
        size="small"
        label={tierShort}
        sx={{
          height: 20,
          fontSize: 10,
          fontWeight: 700,
          background: tierMeta.accent,
          color: tierMeta.color,
        }}
      />
    )}
    {badge && !tierMeta && (
      <Chip
        size="small"
        label={badge}
        sx={{
          height: 20,
          fontSize: 10,
          fontWeight: 700,
          background:
            badge === 'Live' || badge === 'लाइव'
              ? alpha('#2e7d57', 0.14)
              : alpha('#00796b', 0.14),
          color: badge === 'Live' || badge === 'लाइव' ? '#1b5e3b' : '#00574c',
        }}
      />
    )}
  </ListItemButton>
);

const FeatureNavItem = ({ item, active }) => {
  const { t } = useTranslation();
  const requiredMeta = TIERS[item.requires];
  const tierCopy = useTierCopy(item.requires);
  return (
    <NavItem
      to={item.to}
      icon={item.icon}
      label={t(item.labelKey)}
      active={active}
      tierMeta={item.requires === 'free' ? null : requiredMeta}
      tierShort={item.requires === 'free' ? null : tierCopy.short}
    />
  );
};

const PrivacyCard = () => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        mx: 2,
        mt: 2,
        mb: 2,
        p: 2,
        borderRadius: 3,
        color: 'white',
        background:
          'linear-gradient(150deg, #00796b 0%, #004d40 65%, #102a26 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -30,
          top: -30,
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)',
        }}
      />
      <Stack direction="row" spacing={1} alignItems="center" sx={{ position: 'relative' }}>
        <ShieldRoundedIcon fontSize="small" />
        <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.85)' }}>
          {t('nav.sidebar.privacyEyebrow')}
        </Typography>
      </Stack>
      <Typography
        variant="subtitle1"
        sx={{ position: 'relative', mt: 1, fontWeight: 700, lineHeight: 1.25 }}
      >
        {t('nav.sidebar.privacyTitle')}
      </Typography>
      <Typography
        variant="caption"
        sx={{ position: 'relative', display: 'block', mt: 0.6, color: 'rgba(255,255,255,0.78)' }}
      >
        {t('nav.sidebar.privacyHelper')}
      </Typography>
      <Box sx={{ position: 'relative', mt: 1.4 }}>
        <LinearProgress
          variant="determinate"
          value={92}
          sx={{
            background: 'rgba(255,255,255,0.18)',
            '& .MuiLinearProgress-bar': { background: '#a7ffeb' },
          }}
        />
      </Box>
    </Box>
  );
};

const StaffNav = ({ groups, pathname }) => (
  <>
    {groups.map((group, gi) => (
      <Box key={group.section}>
        {gi > 0 && <Divider sx={{ mx: 2, my: 1.5 }} />}
        <Box sx={{ px: 3, pt: gi === 0 ? 3 : 0, pb: 0.5 }}>
          <Typography variant="overline" color="text.secondary">
            {group.section}
          </Typography>
        </Box>
        <List sx={{ px: 0.5, py: 0 }}>
          {group.items.map((item) => (
            <NavItem
              key={item.to + item.label}
              to={item.to}
              icon={item.icon}
              label={item.label}
              active={pathname === item.to || pathname.startsWith(`${item.to}/`)}
            />
          ))}
        </List>
      </Box>
    ))}
  </>
);

const NavigatorContent = () => {
  const { pathname } = useLocation();
  const { tier } = useSubscription();
  const { t } = useTranslation();
  const { user } = useAuth();
  const userTierIdx = TIER_RANK[tier] ?? 0;
  const primaryNav = buildPrimaryNav(t);
  const roleGroups = user?.role ? ROLE_NAV[user.role] : null;
  const isStaff = Boolean(roleGroups);

  // Layout strategy:
  //   - Outer box is a fixed-height flex column (matches drawer paper height).
  //   - Nav lists live inside a flex:1 scroll region with minHeight:0 so they
  //     can shrink/scroll instead of squashing siblings.
  //   - The Privacy card is the last flex item with flexShrink:0 so it always
  //     renders at its intended height and stays pinned to the bottom.
  return (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        background: 'linear-gradient(180deg, #ffffff 0%, #f7faf9 100%)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          // Hide native scrollbar but keep functionality
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(38,50,56,0.18)',
            borderRadius: 3,
          },
        }}
      >
        {isStaff ? (
          <StaffNav groups={roleGroups} pathname={pathname} />
        ) : (
          <>
            <Box sx={{ px: 3, pt: 3, pb: 1 }}>
              <Typography variant="overline" color="text.secondary">
                {t('nav.sidebar.menu')}
              </Typography>
            </Box>
            <List sx={{ px: 0.5, py: 0 }}>
              {primaryNav.map((item) => (
                <NavItem
                  key={item.labelKey}
                  to={item.to}
                  icon={item.icon}
                  badge={item.badge}
                  label={t(item.labelKey)}
                  active={pathname === item.to}
                />
              ))}
            </List>

            <Divider sx={{ mx: 2, my: 1.5 }} />
            <Box sx={{ px: 3, pb: 0.5 }}>
              <Typography variant="overline" color="text.secondary">
                {t('nav.sidebar.plansFeatures')}
              </Typography>
            </Box>
            <List sx={{ px: 0.5, py: 0 }}>
              {FEATURE_NAV.map((item) => {
                const requiredIdx = TIER_RANK[item.requires] ?? 0;
                const locked = requiredIdx > userTierIdx;
                return (
                  <FeatureNavItem
                    key={item.labelKey}
                    item={{ ...item, locked }}
                    active={pathname === item.to}
                  />
                );
              })}
            </List>

            <Divider sx={{ mx: 2, my: 1.5 }} />
            <Box sx={{ px: 3, pb: 0.5 }}>
              <Typography variant="overline" color="text.secondary">
                {t('nav.sidebar.quickAccess')}
              </Typography>
            </Box>
            <List sx={{ px: 0.5, pb: 1 }}>
              {SECONDARY_NAV.map((item) => (
                <NavItem
                  key={item.labelKey}
                  to={item.to}
                  icon={item.icon}
                  label={t(item.labelKey)}
                  active={pathname === item.to}
                />
              ))}
            </List>
          </>
        )}
      </Box>

      <Box sx={{ flexShrink: 0 }}>
        <PrivacyCard />
      </Box>
    </Box>
  );
};

export const HealthNavigator = ({ open, onClose, variant = 'permanent' }) => {
  const theme = useTheme();
  if (variant === 'permanent') {
    return (
      <Drawer
        variant="permanent"
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: SIDEBAR_WIDTH,
            boxSizing: 'border-box',
            top: 72,
            height: 'calc(100% - 72px)',
            background: 'transparent',
            borderRight: `1px solid ${alpha(theme.palette.secondary.main, 0.06)}`,
          },
        }}
        open
      >
        <NavigatorContent />
      </Drawer>
    );
  }
  return (
    <Drawer
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      PaperProps={{ sx: { width: SIDEBAR_WIDTH } }}
    >
      <NavigatorContent />
    </Drawer>
  );
};
