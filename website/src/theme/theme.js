import { createTheme, alpha } from '@mui/material/styles';

const PRIMARY = '#00796b';
const PRIMARY_DEEP = '#004d40';
const SECONDARY = '#263238';
const SLATE = '#455a64';
const SLATE_SOFT = '#eceff1';
const BG = '#f5f7f8';
const SURFACE = '#ffffff';
const ACCENT = '#26a69a';
const WARNING = '#f59f00';
const DANGER = '#d64545';

export const palette = {
  primary: PRIMARY,
  primaryDeep: PRIMARY_DEEP,
  secondary: SECONDARY,
  slate: SLATE,
  slateSoft: SLATE_SOFT,
  bg: BG,
  surface: SURFACE,
  accent: ACCENT,
  warning: WARNING,
  danger: DANGER,
};

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: PRIMARY,
      dark: PRIMARY_DEEP,
      light: '#4db6ac',
      contrastText: '#ffffff',
    },
    secondary: {
      main: SECONDARY,
      light: SLATE,
      dark: '#0f1d23',
      contrastText: '#ffffff',
    },
    success: { main: '#2e7d57' },
    warning: { main: WARNING },
    error: { main: DANGER },
    info: { main: '#3a86ff' },
    background: {
      default: BG,
      paper: SURFACE,
    },
    text: {
      primary: '#1a2a30',
      secondary: '#546e7a',
      disabled: '#90a4ae',
    },
    divider: alpha('#263238', 0.08),
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
    h1: {
      fontFamily: '"Space Grotesk", "Inter", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      fontSize: 'clamp(2.4rem, 5vw, 3.6rem)',
      lineHeight: 1.08,
    },
    h2: {
      fontFamily: '"Space Grotesk", "Inter", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      fontSize: 'clamp(1.9rem, 3.6vw, 2.6rem)',
      lineHeight: 1.15,
    },
    h3: {
      fontFamily: '"Space Grotesk", "Inter", sans-serif',
      fontWeight: 600,
      letterSpacing: '-0.01em',
      fontSize: '1.6rem',
    },
    h4: {
      fontFamily: '"Space Grotesk", "Inter", sans-serif',
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h5: { fontWeight: 600, fontSize: '1.05rem' },
    h6: { fontWeight: 600, fontSize: '0.95rem', letterSpacing: '0.02em' },
    subtitle1: { fontWeight: 500 },
    body1: { fontSize: '0.975rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.55, color: '#546e7a' },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
    overline: {
      fontWeight: 600,
      letterSpacing: '0.16em',
      fontSize: '0.72rem',
    },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 22,
          paddingBlock: 10,
          transition: 'all 200ms cubic-bezier(.22,.61,.36,1)',
        },
        containedPrimary: {
          background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DEEP} 100%)`,
          boxShadow: `0 8px 22px -10px ${alpha(PRIMARY, 0.6)}`,
          '&:hover': {
            background: `linear-gradient(135deg, ${PRIMARY_DEEP} 0%, ${PRIMARY} 100%)`,
            transform: 'translateY(-1px)',
            boxShadow: `0 14px 28px -12px ${alpha(PRIMARY, 0.55)}`,
          },
        },
        outlined: {
          borderWidth: 1.5,
          '&:hover': { borderWidth: 1.5 },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        rounded: { borderRadius: 18 },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          border: `1px solid ${alpha('#263238', 0.06)}`,
          boxShadow: '0 1px 0 rgba(38,50,56,0.02), 0 18px 40px -28px rgba(38,50,56,0.18)',
          transition: 'transform 220ms ease, box-shadow 220ms ease',
        },
      },
    },
    MuiAppBar: {
      defaultProps: { color: 'inherit', elevation: 0 },
      styleOverrides: {
        root: {
          background: alpha('#ffffff', 0.82),
          backdropFilter: 'saturate(180%) blur(14px)',
          WebkitBackdropFilter: 'saturate(180%) blur(14px)',
          borderBottom: `1px solid ${alpha('#263238', 0.06)}`,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 8 },
        outlined: { borderColor: alpha('#263238', 0.14) },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: SECONDARY,
          fontWeight: 500,
          fontSize: '0.78rem',
          paddingBlock: 6,
          paddingInline: 10,
          borderRadius: 8,
        },
        arrow: { color: SECONDARY },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontWeight: 600,
            color: SLATE,
            textTransform: 'uppercase',
            fontSize: '0.72rem',
            letterSpacing: '0.08em',
            background: alpha('#eceff1', 0.5),
            borderBottom: `1px solid ${alpha('#263238', 0.08)}`,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${alpha('#263238', 0.05)}` },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, height: 8, background: alpha('#263238', 0.08) },
        bar: { borderRadius: 999 },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 14 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { borderRight: `1px solid ${alpha('#263238', 0.06)}` },
      },
    },
  },
});
