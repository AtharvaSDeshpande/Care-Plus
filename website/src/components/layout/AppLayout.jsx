import { useState } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Outlet, useLocation } from 'react-router-dom';

import { TopNav } from './TopNav.jsx';
import { HealthNavigator, SIDEBAR_WIDTH } from './HealthNavigator.jsx';
import { PWAUpdateBanner } from '../pwa/PWAUpdateBanner.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

const profileFromUser = (user) => {
  if (!user) return null;
  const initials = (user.name || user.email || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return {
    id: user.id,
    name: user.name || user.email,
    initials,
    plan:
      user.tier === 'individual'
        ? 'CarePlus Pulse'
        : user.tier === 'family'
          ? 'CarePlus Constellation'
          : 'CarePlus Spark',
    city: user.city,
  };
};

export const AppLayout = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const { pathname } = useLocation();
  const showSidebar = pathname !== '/';
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user } = useAuth();
  const profile = profileFromUser(user);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopNav profile={profile} onOpenSidebar={() => setMobileOpen(true)} />
      <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
        {showSidebar && isDesktop && <HealthNavigator variant="permanent" />}
        {showSidebar && !isDesktop && (
          <HealthNavigator
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
          />
        )}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            width: showSidebar && isDesktop ? `calc(100% - ${SIDEBAR_WIDTH}px)` : '100%',
            background: pathname === '/' ? 'transparent' : 'background.default',
            // `clip` keeps wider-than-main visuals contained without breaking
            // `position: sticky` for descendants. `hidden` would promote
            // <main> to a scroll container and detach sticky elements from
            // the viewport.
            overflowX: 'clip',
          }}
        >
          <Outlet context={{ profile }} />
        </Box>
      </Box>
      <PWAUpdateBanner />
    </Box>
  );
};
