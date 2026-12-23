import type { ThemeName } from './tokens';

export type ThemePreference = 'auto' | 'light' | 'dark';

export const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'auto', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

/** Theme for the user's preference; "auto" follows the phone (light if it doesn't say). */
export function resolveTheme(preference: ThemePreference, system: string | null | undefined): ThemeName {
  const scheme = preference === 'auto' ? system : preference;
  return scheme === 'dark' ? 'rice' : 'diorama';
}
