import Slider from '@react-native-community/slider';
import type { ReactNode } from 'react';
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { testVibration } from '../alerts/vibrator';
import { speak } from '../alerts/voice';
import { announcementText } from '../core/format';
import { MAX_INTENSITY, MIN_INTENSITY, vibrationBand } from '../core/vibration';
import { RADIUS_OPTIONS, settingsStore, updateSettings } from '../data/settings';
import { engineStore, refreshRadars, type PermissionLevel } from '../engine/engine';
import { THEME_OPTIONS } from '../theme/preference';
import { radius, TOUCH_TARGET, type Colors } from '../theme/tokens';
import { makeStyles, useTheme } from '../theme/useTheme';

/** An iOS page sheet starts below the status bar; on Android it covers the whole screen. */
const SHEET_EDGES: Edge[] = Platform.OS === 'ios' ? ['bottom'] : ['top', 'bottom'];

interface Props {
  visible: boolean;
  onClose: () => void;
}

const PERMISSION_LABEL: Record<PermissionLevel, { text: string; color: keyof Colors }> = {
  always: { text: 'Siempre (funciona bloqueado)', color: 'ok' },
  foreground: { text: 'Solo con la app abierta', color: 'caution' },
  denied: { text: 'Denegado', color: 'danger' },
  undetermined: { text: 'Sin determinar', color: 'textSecondary' },
};

export function SettingsSheet({ visible, onClose }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const settings = settingsStore.use((s) => s);
  const { radarCount, refreshing, refreshError, lastFetchAt, permission, fix } = engineStore.use((s) => s);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen} edges={SHEET_EDGES}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Ajustes</Text>
          <Pressable style={styles.doneButton} onPress={onClose} accessibilityRole="button">
            <Text style={styles.done}>Hecho</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Section title="Apariencia">
            <Segmented
              options={THEME_OPTIONS}
              value={settings.theme}
              onChange={(theme) => updateSettings({ theme })}
            />
            <Footer>Automático usa el modo claro u oscuro del móvil. De noche, el oscuro deslumbra menos.</Footer>
          </Section>

          <Section title="Vibración">
            <ToggleRow
              label="Vibrar al acercarse"
              value={settings.vibrationEnabled}
              onChange={(v) => updateSettings({ vibrationEnabled: v })}
            />
            {settings.vibrationEnabled && (
              <>
                {Platform.OS === 'android' && (
                  <>
                    <View style={styles.row}>
                      <Text style={styles.label}>Potencia</Text>
                      <Text style={styles.value}>{Math.round(settings.vibrationIntensity * 100)}%</Text>
                    </View>
                    <Slider
                      minimumValue={MIN_INTENSITY}
                      maximumValue={MAX_INTENSITY}
                      step={0.05}
                      value={settings.vibrationIntensity}
                      onSlidingComplete={(v) => updateSettings({ vibrationIntensity: v })}
                      minimumTrackTintColor={colors.accent}
                      maximumTrackTintColor={colors.border}
                      thumbTintColor={colors.accent}
                    />
                  </>
                )}
                <Pressable
                  style={styles.button}
                  onPress={() => testVibration(vibrationBand(100, settingsStore.get().vibrationIntensity))}
                >
                  <Text style={styles.buttonText}>Probar vibración</Text>
                </Pressable>
              </>
            )}
            <Footer>
              {Platform.OS === 'ios'
                ? 'En iPhone la vibración siempre usa la máxima potencia del sistema (no se puede regular); cuanto más cerca del radar, más frecuente.'
                : 'Más cerca del radar = vibración más frecuente. Por debajo de 50 m es casi continua.'}
            </Footer>
          </Section>

          <Section title="Voz">
            <ToggleRow
              label="Avisar por voz"
              value={settings.voiceEnabled}
              onChange={(v) => updateSettings({ voiceEnabled: v })}
            />
            <Pressable style={styles.button} onPress={() => speak(announcementText(500, 80))}>
              <Text style={styles.buttonText}>Probar voz</Text>
            </Pressable>
            <Footer>Un único aviso cuando se detecta el radar, p. ej. “Radar a 500 metros, límite 80”.</Footer>
          </Section>

          <Section title="Radio de alerta">
            <Segmented
              options={RADIUS_OPTIONS.map((r) => ({ value: r, label: `${r} m` }))}
              value={settings.alertRadius}
              onChange={(alertRadius) => updateSettings({ alertRadius })}
            />
          </Section>

          <Section title="Filtro de carril">
            <ToggleRow
              label="Ignorar radares del sentido contrario"
              value={settings.laneFilterEnabled}
              onChange={(v) => updateSettings({ laneFilterEnabled: v })}
            />
            <Footer>Solo afecta a radares con dirección registrada en OpenStreetMap.</Footer>
          </Section>

          <Section title="Radares">
            <View style={styles.row}>
              <Text style={styles.label}>Guardados</Text>
              <Text style={styles.value}>{radarCount}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Última descarga</Text>
              <Text style={styles.value}>
                {lastFetchAt ? new Date(lastFetchAt).toLocaleDateString('es-ES') : 'Nunca'}
              </Text>
            </View>
            <Pressable
              style={[styles.button, (!fix || refreshing) && styles.buttonDisabled]}
              disabled={!fix || refreshing}
              onPress={() => fix && refreshRadars(fix)}
            >
              <Text style={styles.buttonText}>{refreshing ? 'Descargando…' : 'Actualizar ahora'}</Text>
            </Pressable>
            {refreshError && <Footer isError>{refreshError}</Footer>}
            <Footer>Se actualizan solos cada 7 días o al alejarte más de 40 km.</Footer>
          </Section>

          <Section title="Ubicación">
            <View style={styles.row}>
              <Text style={styles.label}>Permiso</Text>
              <View style={styles.permission}>
                <View style={[styles.dot, { backgroundColor: colors[PERMISSION_LABEL[permission].color] }]} />
                <Text style={styles.value}>{PERMISSION_LABEL[permission].text}</Text>
              </View>
            </View>
            {permission !== 'always' && (
              <Pressable style={styles.button} onPress={() => Linking.openSettings()}>
                <Text style={styles.buttonText}>Abrir ajustes del sistema</Text>
              </Pressable>
            )}
          </Section>

          <Text style={styles.attribution}>
            Datos de radares y mapa © colaboradores de OpenStreetMap (licencia ODbL). Teselas de OpenFreeMap.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

interface SegmentedProps<T> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

function Segmented<T extends string | number>({ options, value, onChange }: SegmentedProps<T>) {
  const styles = useStyles();
  return (
    <View style={styles.segmented}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[styles.segment, selected && styles.segmentActive]}
            onPress={() => onChange(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, styles.flex]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.accent, false: colors.border }} thumbColor={colors.background} />
    </View>
  );
}

function Footer({ children, isError = false }: { children: ReactNode; isError?: boolean }) {
  const styles = useStyles();
  return <Text style={[styles.footer, isError && styles.footerError]}>{children}</Text>;
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 4,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
    doneButton: { minHeight: TOUCH_TARGET, minWidth: TOUCH_TARGET, alignItems: 'flex-end', justifyContent: 'center' },
    done: { fontSize: 16, fontWeight: '600', color: colors.text },
    content: { padding: 16, gap: 24, paddingBottom: 40 },
    section: { gap: 8 },
    sectionTitle: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginLeft: 4 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.border,
      boxShadow: colors.cardShadow,
      padding: 16,
      gap: 16,
    },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    flex: { flex: 1 },
    label: { fontSize: 16, color: colors.text },
    permission: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    value: { fontSize: 16, color: colors.textSecondary, flexShrink: 1, fontVariant: ['tabular-nums'] },
    footer: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
    footerError: { color: colors.danger },
    button: {
      backgroundColor: colors.background,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: TOUCH_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { fontSize: 16, fontWeight: '600', color: colors.text },
    segmented: {
      flexDirection: 'row',
      backgroundColor: colors.background,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 4,
    },
    segment: {
      flex: 1,
      minHeight: TOUCH_TARGET,
      borderRadius: radius.small,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentActive: { backgroundColor: colors.accent },
    segmentText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    segmentTextActive: { color: colors.onAccent },
    attribution: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 12 },
  }),
);
