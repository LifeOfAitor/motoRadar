import { useEffect } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { settingsStore } from '../data/settings';
import { resolveTheme } from './preference';
import { themes, type Theme, type ThemeName } from './tokens';

export function useTheme(): Theme {
  const preference = settingsStore.use((s) => s.theme);
  return themes[resolveTheme(preference, useColorScheme())];
}

/** Makes native pieces (switches, dialogs) follow the preference too. Call once, at the root. */
export function useNativeColorScheme() {
  const preference = settingsStore.use((s) => s.theme);
  useEffect(() => {
    Appearance.setColorScheme(preference);
  }, [preference]);
}

/** Builds one style sheet per theme and returns a hook that picks the current one. */
export function makeStyles<T>(factory: (theme: Theme) => T): () => T {
  const sheets: Record<ThemeName, T> = { rice: factory(themes.rice), diorama: factory(themes.diorama) };
  return () => sheets[useTheme().name];
}
