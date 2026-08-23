/**
 * Design tokens — extracted directly from the HouseOps Admin Portal Figma spec.
 *
 * Source of truth: the Figma CSS export shared for this project (sidebar,
 * topbar, cards, buttons, badges). Do not hand-tune these values without
 * checking against Figma first — see docs/DESIGN_SYSTEM.md.
 */

export const colors = {
  // Brand
  navy: '#1E3A5F', // sidebar bg, headings, primary buttons
  navyText: '#1E3A5F',
  gold: '#F4B400', // active nav state, avatar bg, accents
  goldTint15: 'rgba(244, 180, 0, 0.15)', // active nav row bg

  // Surfaces
  white: '#FFFFFF',
  appBg: '#F8FAFC', // main content area background
  cardBorder: 'rgba(30, 58, 95, 0.07)',
  cardBorderStrong: 'rgba(30, 58, 95, 0.15)',
  divider: 'rgba(30, 58, 95, 0.06)',
  divider2: 'rgba(30, 58, 95, 0.08)',

  // Sidebar (on navy)
  sidebarText: 'rgba(255, 255, 255, 0.65)',
  sidebarTextMuted: 'rgba(255, 255, 255, 0.4)',
  sidebarTextFaint: 'rgba(255, 255, 255, 0.3)',
  sidebarBorder: 'rgba(255, 255, 255, 0.08)',

  // Text
  textPrimary: '#1E3A5F',
  textSecondary: '#64748B',
  textMuted: '#90A1B9',
  textFaint: '#CAD5E2',

  // Status
  success: '#059669',
  successBg: '#ECFDF5',
  warning: '#D97706',
  warningBg: '#FFFBEB',
  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  info: '#1E3A5F',
  infoBg: '#EEF4FF',
} as const;

export const font = {
  family: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
  size: {
    xs: '10px', // eyebrow labels (OVERVIEW, APPLICANT)
    sm: '12px', // preview buttons, badges, section eyebrows
    base: '14px', // nav items, body, table cells
    lg: '16px', // logo wordmark
    xl: '18px', // page titles
  },
  weight: {
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 900, // used heavily for headings/eyebrows in this design
  },
  tracking: {
    normal: '0',
    wide: '0.25px',
    wider: '1px',
    widest: '1.2px',
  },
} as const;

export const radius = {
  sm: '8px',
  md: '16px', // cards
  lg: '20px', // buttons, nav items, inputs, editor panel
  full: '9999px', // avatars, badges, pills
} as const;

export const shadow = {
  card: '0px 1px 3px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)',
} as const;

export const layout = {
  sidebarWidth: '256px',
  topbarHeight: '69px',
  contentPadding: '24px',
} as const;

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;
