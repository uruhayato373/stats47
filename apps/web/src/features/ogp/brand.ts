import { BRAND_PRIMARY } from '@stats47/types';

export const BRAND = {
  primary: BRAND_PRIMARY,
  primaryDark: '#263C9F',
  secondary: '#9CC8ED',
  success: '#10B981',
  ink: '#18283C',
  muted: '#475569',
  mutedLight: '#94A3B8',
  line: '#CBD5E1',
  wash: '#E2E8F0',
  paper: '#F8FAFC',
  white: '#FFFFFF',
  vermilion: '#E63946',
} as const;

/** External link cards share the pop note-cover palette, without changing internal thumbnails. */
export const LINK_CARD_PALETTE = {
  background:'#fff5cc',
  accent:'#ffcf38',
  paper:'#fffdf3',
  ink:'#182c50',
  ribbon:'#6637b8',
  white:BRAND.white,
} as const;

export const OGP_SURFACE = {
  whiteOverlay: 'rgba(255,255,255,0.85)',
  paperOverlay: 'rgba(248,250,252,0.92)',
} as const;

export const OGP_SHADOW = {
  centerPanel: '0 0 40px rgba(24,40,60,0.08)',
  raisedCard: '0 10px 32px rgba(24,40,60,0.10)',
  softCard: '0 8px 28px rgba(24,40,60,0.1)',
  subtleCard: '0 6px 20px rgba(24,40,60,0.06)',
} as const;

const OGP_MAP_BLUE_PALETTE: string[] = [
  '#EFF6FF',
  '#DBEAFE',
  '#BFDBFE',
  '#93C5FD',
  '#60A5FA',
  '#3B82F6',
  '#1D4ED8',
];

export const OGP_MAP = {
  baseFill: BRAND.line,
  stroke: BRAND.white,
  bluePalette: OGP_MAP_BLUE_PALETTE,
} as const;

/** 商品OGP: 全面背景画像の上に敷く左側可読性スクリーン (ink基調)。 */
export const OGP_PRODUCT_SCRIM = {
  leftGradient:
    'linear-gradient(90deg, rgba(24,40,60,0.95) 0%, rgba(24,40,60,0.88) 62%, rgba(24,40,60,0) 100%)',
} as const;

export const FONT = {
  sansJP: '"Noto Sans JP", sans-serif',
  mono: '"JetBrains Mono", monospace',
  display: '"Archivo Black", sans-serif',
} as const;
