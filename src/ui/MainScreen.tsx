import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatSpeed } from '../core/format';
import type { Radar } from '../core/radar';
import { settingsStore, updateSettings } from '../data/settings';
import { engineStore, loadCacheInfo, refreshRadars, type PermissionLevel } from '../engine/engine';
import { startTracking } from '../engine/tracking';
import { AlertCard } from './AlertCard';
import { RadarDetailSheet } from './RadarDetailSheet';
import { RadarMap } from './RadarMap';
import { SettingsSheet } from './SettingsSheet';
import { radius, TOUCH_TARGET, type Colors } from '../theme/tokens';
import { makeStyles, useTheme } from '../theme/useTheme';

const STATUS: Record<PermissionLevel, { text: string; color: keyof Colors }> = {
  always: { text: 'GPS activo', color: 'ok' },
  foreground: { text: 'GPS solo con la app abierta', color: 'caution' },
  denied: { text: 'GPS denegado', color: 'danger' },
  undetermined: { text: 'Esperando permiso de GPS', color: 'textSecondary' },
};

export function MainScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [selectedRadar, setSelectedRadar] = useState<Radar | null>(null);
  const isAlert = engineStore.use((s) => s.alert !== null);
  const permission = engineStore.use((s) => s.permission);
  const radarCount = engineStore.use((s) => s.radarCount);

  // Always on: no start/stop button. Re-check permissions each time the app comes back,
  // in case the user just granted "Siempre" in the system settings.
  useEffect(() => {
    void loadCacheInfo();
    void startTracking();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void startTracking();
    });
    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaView style={[styles.screen, isAlert && styles.screenAlert]}>
      <View style={styles.topBar}>
        <RefreshButton />
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: colors[STATUS[permission].color] }]} />
          <Text style={styles.statusText} numberOfLines={1}>
            {STATUS[permission].text}
          </Text>
          {radarCount > 0 && <Text style={styles.count}>· {radarCount} radares</Text>}
        </View>
        <Pressable style={styles.iconButton} onPress={() => setSettingsVisible(true)} accessibilityLabel="Ajustes">
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <NoRadarsWarning />
        <AlertCard />
        <RadarMap onSelectRadar={setSelectedRadar} />
      </View>

      <BottomBar />

      <SettingsSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
      <RadarDetailSheet radar={selectedRadar} onClose={() => setSelectedRadar(null)} />
    </SafeAreaView>
  );
}

/** Without radars the app would look like it is protecting you while it can't. */
function NoRadarsWarning() {
  const styles = useStyles();
  const { colors } = useTheme();
  const radarCount = engineStore.use((s) => s.radarCount);
  const refreshing = engineStore.use((s) => s.refreshing);
  const refreshError = engineStore.use((s) => s.refreshError);
  if (radarCount > 0 || (!refreshing && !refreshError)) return null;
  return (
    <View style={[styles.warning, refreshing && styles.warningInfo]}>
      <Ionicons name={refreshing ? 'cloud-download-outline' : 'alert-circle-outline'} size={20} color={refreshing ? colors.text : colors.danger} />
      <Text style={styles.warningText}>
        {refreshing
          ? 'Descargando radares de OpenStreetMap…'
          : 'Sin radares descargados: los servidores no responden. Se reintentará en unos minutos, o pulsa el botón de actualizar.'}
      </Text>
    </View>
  );
}

function RefreshButton() {
  const styles = useStyles();
  const { colors } = useTheme();
  const refreshing = engineStore.use((s) => s.refreshing);
  const hasFix = engineStore.use((s) => s.fix !== null);
  if (refreshing) return <ActivityIndicator style={styles.iconButton} color={colors.text} />;
  return (
    <Pressable
      style={styles.iconButton}
      disabled={!hasFix}
      onPress={() => {
        const fix = engineStore.get().fix;
        if (fix) void refreshRadars(fix);
      }}
      accessibilityLabel="Actualizar radares"
    >
      <Ionicons name="refresh-outline" size={24} color={hasFix ? colors.text : colors.border} />
    </Pressable>
  );
}

function BottomBar() {
  const styles = useStyles();
  const { colors } = useTheme();
  const muted = settingsStore.use((s) => s.muted);
  const speed = engineStore.use((s) => s.fix?.speed ?? null);
  return (
    <View style={styles.bottomBar}>
      <Pressable
        style={[styles.muteButton, muted && styles.muteButtonOn]}
        onPress={() => updateSettings({ muted: !muted })}
        accessibilityRole="switch"
        accessibilityState={{ checked: muted }}
      >
        <Ionicons name={muted ? 'notifications-off-outline' : 'notifications-outline'} size={20} color={muted ? colors.onAccent : colors.text} />
        <Text style={[styles.muteText, muted && styles.muteTextOn]}>{muted ? 'Silenciado' : 'Avisos activos'}</Text>
      </Pressable>
      <Text style={styles.speed}>
        {formatSpeed(speed)} <Text style={styles.speedUnit}>km/h</Text>
      </Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    screenAlert: { backgroundColor: colors.alertBackground },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 8,
      paddingBottom: 4,
    },
    iconButton: { width: TOUCH_TARGET, height: TOUCH_TARGET, alignItems: 'center', justifyContent: 'center' },
    status: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    statusText: { fontSize: 14, color: colors.textSecondary, flexShrink: 1 },
    count: { fontSize: 14, color: colors.textSecondary },
    body: { flex: 1, paddingHorizontal: 16, gap: 16 },
    warning: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      padding: 12,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.danger,
      backgroundColor: colors.alertBackground,
    },
    warningInfo: { borderColor: colors.border, backgroundColor: colors.surface },
    warningText: { flex: 1, fontSize: 14, color: colors.text },
    bottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
    },
    muteButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: TOUCH_TARGET,
      paddingHorizontal: 16,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    muteButtonOn: { borderColor: colors.accent, backgroundColor: colors.accent },
    muteText: { fontSize: 14, fontWeight: '600', color: colors.text },
    muteTextOn: { color: colors.onAccent },
    speed: { fontSize: 28, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
    speedUnit: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  }),
);
