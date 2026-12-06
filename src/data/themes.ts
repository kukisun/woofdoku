export type ThemeId = 'cream' | 'matcha' | 'sakura' | 'night';

export interface AppTheme {
  id: ThemeId;
  nameZh: string;
  nameEn: string;
  price: number;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  border: string;
  regionBorder: string;
  cellGridLine: string;
  /** 9 soft, distinct region colors */
  regionColors: string[];
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'cream',
    nameZh: '燕麥奶舒芙蕾',
    nameEn: 'Warm Oat Cream',
    price: 0,
    isDark: false,
    bg: '#FFF9F0',
    surface: '#FFFFFF',
    surfaceMuted: '#F5EBDD',
    text: '#3A281D',
    textMuted: '#866E5E',
    primary: '#E07A3C',
    primaryText: '#FFFFFF',
    accent: '#F5B841',
    border: '#EADBC8',
    regionBorder: '#432D20',
    cellGridLine: 'rgba(67, 45, 32, 0.16)',
    regionColors: [
      '#FFD8BE', // Peach
      '#CDEAC0', // Sage mint
      '#C8E7FF', // Sky blue
      '#F9D5E5', // Soft rose
      '#FFF0B3', // Buttercup
      '#DDD3FA', // Lavender
      '#BBECE5', // Aqua
      '#F5D2B8', // Biscuit
      '#E3EBC3', // Pistachio
    ],
  },
  {
    id: 'matcha',
    nameZh: '抹茶公園散步',
    nameEn: 'Matcha Park',
    price: 120,
    isDark: false,
    bg: '#F4F8F1',
    surface: '#FFFFFF',
    surfaceMuted: '#E4EFE0',
    text: '#223526',
    textMuted: '#5C7761',
    primary: '#4B8B5C',
    primaryText: '#FFFFFF',
    accent: '#E09F3E',
    border: '#CFE0CC',
    regionBorder: '#243B29',
    cellGridLine: 'rgba(36, 59, 41, 0.16)',
    regionColors: [
      '#CBE8C3',
      '#F9E5B4',
      '#C9E4F5',
      '#F4CFC8',
      '#DED7F7',
      '#BCE6DC',
      '#F6D6B0',
      '#DCEAC0',
      '#F2D2E4',
    ],
  },
  {
    id: 'sakura',
    nameZh: '櫻花漫步午後',
    nameEn: 'Sakura Walk',
    price: 160,
    isDark: false,
    bg: '#FFF5F7',
    surface: '#FFFFFF',
    surfaceMuted: '#FCE6EB',
    text: '#41232C',
    textMuted: '#8D6470',
    primary: '#DF6888',
    primaryText: '#FFFFFF',
    accent: '#F2A65A',
    border: '#F2D3DC',
    regionBorder: '#4D2632',
    cellGridLine: 'rgba(77, 38, 50, 0.15)',
    regionColors: [
      '#FFD1DC',
      '#FFE5B8',
      '#D2EAF7',
      '#D7F0D3',
      '#E5D4FA',
      '#FFD9C7',
      '#C9EFEA',
      '#F6E8BE',
      '#F3CCE2',
    ],
  },
  {
    id: 'night',
    nameZh: '星空可可夜色',
    nameEn: 'Starry Cocoa Night',
    price: 200,
    isDark: true,
    bg: '#1A1614',
    surface: '#26201D',
    surfaceMuted: '#342B27',
    text: '#FAF2E8',
    textMuted: '#B7A496',
    primary: '#EE8F4E',
    primaryText: '#1A1614',
    accent: '#F6C25B',
    border: '#443731',
    regionBorder: '#F7E9DB',
    cellGridLine: 'rgba(247, 233, 219, 0.18)',
    regionColors: [
      '#5C3D34',
      '#344F3E',
      '#2E485C',
      '#5A3648',
      '#594B2B',
      '#443960',
      '#2B4E4B',
      '#5A4230',
      '#464E2E',
    ],
  },
];

export function getThemeById(id: ThemeId): AppTheme {
  return APP_THEMES.find((t) => t.id === id) ?? APP_THEMES[0];
}
