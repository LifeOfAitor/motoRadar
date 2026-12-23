/** Every colour in the app lives here (a test rejects loose colours in screens). */
export interface Colors {
  background: string;
  surface: string;
  border: string;
  text: string;
  textSecondary: string;
  /** Fills and selected controls. Never text: pastel accents don't reach AA. */
  accent: string;
  onAccent: string;
  danger: string;
  alertBackground: string;
  /** Status icons and dots, always next to a text that says the same. */
  ok: string;
  caution: string;
  radar: string;
  onRadar: string;
  onDanger: string;
  backdrop: string;
  cardShadow: string;
}

export interface MapColors {
  land: string;
  park: string;
  water: string;
  building: string;
  road: string;
  roadMinor: string;
  roadCasing: string;
  rail: string;
  label: string;
  labelHalo: string;
}

export interface Theme {
  name: ThemeName;
  isDark: boolean;
  colors: Colors;
  map: MapColors;
}

export type ThemeName = 'rice' | 'diorama';

/** Dark mode: Catppuccin Mocha, 1 px borders and no shadows. */
const rice: Theme = {
  name: 'rice',
  isDark: true,
  colors: {
    background: '#1e1e2e',
    surface: '#313244',
    border: '#6c7086',
    text: '#cdd6f4',
    textSecondary: '#a6adc8',
    accent: '#cba6f7',
    onAccent: '#11111b',
    danger: '#f38ba8',
    alertBackground: '#3e2e40',
    ok: '#a6e3a1',
    caution: '#f9e2af',
    radar: '#fab387',
    onRadar: '#11111b',
    onDanger: '#11111b',
    backdrop: 'rgba(17, 17, 27, 0.6)',
    cardShadow: 'none',
  },
  map: {
    land: '#1e1e2e',
    park: '#22282f',
    water: '#11111b',
    building: '#262637',
    road: '#585b70',
    roadMinor: '#45475a',
    roadCasing: '#181825',
    rail: '#313244',
    label: '#cdd6f4',
    labelHalo: '#11111b',
  },
};

/** Light mode: warm paper, brown ink, pastel blocks and long soft shadows. */
const diorama: Theme = {
  name: 'diorama',
  isDark: false,
  colors: {
    background: '#f3ede4',
    surface: '#e8dfd2',
    border: '#cfc4b4',
    text: '#3b3a36',
    textSecondary: '#68635b',
    accent: '#d4876a',
    onAccent: '#2f2b28',
    danger: '#a63a28',
    alertBackground: '#eddfd5',
    ok: '#8fa58b',
    caution: '#f2c98a',
    radar: '#d4876a',
    onRadar: '#2f2b28',
    onDanger: '#f3ede4',
    backdrop: 'rgba(47, 43, 40, 0.25)',
    cardShadow: '0 8px 24px rgba(47, 43, 40, 0.15)',
  },
  map: {
    land: '#f3ede4',
    park: '#d5dccb',
    water: '#a9c4d6',
    building: '#e8dfd2',
    road: '#fffaf2',
    roadMinor: '#fbf5ec',
    roadCasing: '#cfc4b4',
    rail: '#d9cfc0',
    label: '#3b3a36',
    labelHalo: '#f3ede4',
  },
};

export const themes: Record<ThemeName, Theme> = { rice, diorama };

/** A speed-limit sign looks like the real one in both modes. */
export const roadSign = { ring: '#c1121f', face: '#ffffff', digits: '#111111' };

/** Two radii for the whole app: small controls, and cards or buttons. */
export const radius = { small: 8, large: 12 };

/** Minimum touch target. */
export const TOUCH_TARGET = 44;

/** Tint of system notifications; keep in sync with `expo-notifications` in app.json. */
export const NOTIFICATION_COLOR = diorama.colors.accent;
