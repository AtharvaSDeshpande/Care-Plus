import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Stack,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  Typography,
  Tooltip,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import { Logo } from './Logo.jsx';
import { InstallAppButton } from '../pwa/InstallAppButton.jsx';
import { TierBadge } from '../common/TierBadge.jsx';
import { useSubscription } from '../../contexts/SubscriptionContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export const TopNav = ({ onOpenSidebar, profile }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { pathname } = useLocation();
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);
  const { tier } = useSubscription();
  const { t } = useTranslation();
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = async () => {
    setAnchor(null);
    await logout();
    navigate('/login', { replace: true });
  };

  const onLanding = pathname === '/';

  const navLinks = [
    { label: t('nav.topnav.myHealth'), to: '/health' },
    { label: t('nav.topnav.myReports'), to: '/reports' },
    { label: t('nav.topnav.bookVisit'), to: '/book' },
    { label: t('nav.topnav.pricing'), to: '/pricing' },
  ];

  return (
    <AppBar position="sticky" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
      <Toolbar
        sx={{
          minHeight: { xs: 60, md: 72 },
          gap: { xs: 1, md: 2 },
          px: { xs: 1.4, md: 3 },
        }}
      >
        {!onLanding && isMobile && (
          <IconButton edge="start" onClick={onOpenSidebar} aria-label={t('nav.sidebar.menu')} size="small">
            <MenuRoundedIcon />
          </IconButton>
        )}
        <Box
          component={RouterLink}
          to="/"
          sx={{ textDecoration: 'none', display: 'flex', minWidth: 0 }}
        >
          <Logo />
        </Box>

        {!isMobile && (
          <Stack direction="row" spacing={0.5} sx={{ ml: 3 }}>
            {navLinks.map((link) => {
              const active = pathname === link.to;
              return (
                <Button
                  key={link.to}
                  component={RouterLink}
                  to={link.to}
                  size="small"
                  sx={{
                    color: active ? 'primary.dark' : 'text.secondary',
                    fontWeight: active ? 700 : 500,
                    background: active ? 'rgba(0,121,107,0.08)' : 'transparent',
                    px: 1.6,
                    '&:hover': { background: 'rgba(0,121,107,0.08)', color: 'primary.dark' },
                  }}
                >
                  {link.label}
                </Button>
              );
            })}
          </Stack>
        )}

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={{ xs: 0.4, md: 1 }} alignItems="center">
          {!isMobile && (
            <Tooltip title={t('nav.topnav.search')}>
              <IconButton size="small" sx={{ color: 'text.secondary' }}>
                <SearchRoundedIcon />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title={t('nav.topnav.alerts')}>
            <IconButton size="small" sx={{ color: 'text.secondary' }}>
              <Badge color="primary" variant="dot" overlap="circular">
                <NotificationsNoneRoundedIcon />
              </Badge>
            </IconButton>
          </Tooltip>
          {!isMobile && (
            <InstallAppButton
              variant="outlined"
              size="small"
              hideWhenUnavailable
              sx={{
                ml: 0.5,
                borderColor: 'rgba(0,121,107,0.3)',
                color: 'primary.dark',
              }}
            />
          )}
          {!isMobile && (
            <Button
              variant="contained"
              size="small"
              component={RouterLink}
              to="/book"
              startIcon={<BoltRoundedIcon />}
              sx={{ ml: 1 }}
            >
              {t('nav.topnav.bookVisitCTA')}
            </Button>
          )}
          <IconButton
            onClick={(e) => setAnchor(e.currentTarget)}
            sx={{
              ml: 0.5,
              p: 0.4,
              border: '2px solid',
              borderColor: open ? 'primary.main' : 'transparent',
              transition: 'border-color 180ms ease',
            }}
            aria-label="Open profile menu"
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                fontSize: 14,
                fontWeight: 700,
                bgcolor: 'primary.main',
              }}
            >
              {profile?.initials || 'CP'}
            </Avatar>
          </IconButton>
        </Stack>

        <Menu
          anchorEl={anchor}
          open={open}
          onClose={() => setAnchor(null)}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.4,
              minWidth: 260,
              borderRadius: 2.5,
              boxShadow: '0 24px 60px -28px rgba(38,50,56,0.3)',
              border: '1px solid rgba(38,50,56,0.06)',
            },
          }}
        >
          <Box sx={{ px: 2, pt: 1.5, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ lineHeight: 1.2 }}>
              {profile?.name || t('nav.topnav.menuMember')}
            </Typography>
            <Stack direction="row" spacing={0.8} alignItems="center" sx={{ mt: 0.6 }}>
              <TierBadge tier={tier} />
              {tier !== 'family' && (
                <Box
                  component={RouterLink}
                  to="/pricing"
                  onClick={() => setAnchor(null)}
                  sx={{
                    fontSize: 11,
                    color: 'primary.dark',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  {t('nav.topnav.menuUpgrade')}
                </Box>
              )}
            </Stack>
            <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 1, color: 'success.main' }}>
              <VerifiedUserRoundedIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {t('nav.topnav.menuPrivate')}
              </Typography>
            </Stack>
          </Box>
          <Divider />
          <MenuItem onClick={() => setAnchor(null)} component={RouterLink} to="/health">
            {t('nav.topnav.menuMyHealth')}
          </MenuItem>
          <MenuItem onClick={() => setAnchor(null)} component={RouterLink} to="/reports">
            {t('nav.topnav.menuMyReports')}
          </MenuItem>
          <MenuItem onClick={() => setAnchor(null)} component={RouterLink} to="/book">
            {t('nav.topnav.menuBookVisit')}
          </MenuItem>
          <MenuItem onClick={() => setAnchor(null)} component={RouterLink} to="/settings">
            <SettingsRoundedIcon sx={{ mr: 1.4, fontSize: 18 }} />
            {t('nav.topnav.menuSettings')}
          </MenuItem>
          <Divider />
          <Box sx={{ px: 1.4, py: 1 }}>
            <InstallAppButton
              variant="outlined"
              size="small"
              fullWidth
              label={t('nav.topnav.menuInstall')}
              installedLabel={t('nav.topnav.menuInstalled')}
            />
          </Box>
          {authUser && ['care-owner', 'care-admin'].includes(authUser.role) && (
            <MenuItem onClick={() => setAnchor(null)} component={RouterLink} to="/admin/users">
              Admin · Users
            </MenuItem>
          )}
          <MenuItem onClick={handleLogout} sx={{ color: 'text.secondary' }}>
            <LogoutRoundedIcon sx={{ mr: 1.4, fontSize: 18 }} />
            {t('nav.topnav.menuSignOut')}
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};
