import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Radar } from '../core/radar';
import { radius } from '../theme/tokens';
import { makeStyles, useTheme } from '../theme/useTheme';

interface Props {
  radar: Radar | null;
  onClose: () => void;
}

export function RadarDetailSheet({ radar, onClose }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={radar !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar" />
      {radar && (
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
          <View style={styles.handle} />
          <View style={styles.row}>
            <View style={styles.icon}>
              <Ionicons name="camera-outline" size={24} color={colors.onRadar} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.title}>Radar de velocidad</Text>
              {radar.speedLimit ? (
                <Text style={styles.limit}>Límite: {radar.speedLimit} km/h</Text>
              ) : (
                <Text style={styles.secondary}>Límite: no disponible</Text>
              )}
              <Text style={styles.secondary}>
                {radar.directions.length
                  ? `Dirección: ${radar.directions.map((d) => `${Math.round(d)}°`).join(' / ')}`
                  : 'Controla ambos sentidos (o sin dato de dirección)'}
              </Text>
            </View>
          </View>
          <Text style={styles.osm}>OpenStreetMap nodo {radar.id}</Text>
        </View>
      )}
    </Modal>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.backdrop },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.large,
      borderTopRightRadius: radius.large,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: colors.border,
      paddingHorizontal: 16,
      paddingTop: 8,
      gap: 16,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    row: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    icon: {
      width: 48,
      height: 48,
      borderRadius: radius.large,
      backgroundColor: colors.radar,
      alignItems: 'center',
      justifyContent: 'center',
    },
    texts: { flex: 1, gap: 4 },
    title: { fontSize: 16, fontWeight: '600', color: colors.text },
    limit: { fontSize: 20, fontWeight: '600', color: colors.danger },
    secondary: { fontSize: 14, color: colors.textSecondary },
    osm: { fontSize: 12, color: colors.textSecondary, textAlign: 'center' },
  }),
);
