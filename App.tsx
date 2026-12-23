import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useNativeColorScheme, useTheme } from './src/theme/useTheme';
import { MainScreen } from './src/ui/MainScreen';

export default function App() {
  useNativeColorScheme();
  const { isDark } = useTheme();
  return (
    <SafeAreaProvider>
      <MainScreen />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </SafeAreaProvider>
  );
}
