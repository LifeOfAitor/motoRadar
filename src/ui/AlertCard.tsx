import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { formatDistance } from '../core/format';
import { engineStore } from '../engine/engine';
import { radius, roadSign } from '../theme/tokens';
import { makeStyles, useTheme } from '../theme/useTheme';

export function AlertCard() {
  const styles = useStyles();
  const { colors } = useTheme();
  const alert = engineStore.use((s) => s.alert);

  if (!alert) {
    return (
      <View style={styles.card}>
        <Ionicons name="shield-checkmark-outline" size={32} color={colors.ok} />
        <Text style={styles.idle}>Sin radares próximos</Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.active]} accessibilityLiveRegion="polite">
      <Ionicons name="warning-outline" size={40} color={colors.danger} />
      <View style={styles.texts}>
        <Text style={styles.distance}>{formatDistance(alert.distance)}</Text>
        <Text style={styles.subtitle}>
          {alert.radar.speedLimit ? `Límite ${alert.radar.speedLimit} km/h` : 'Radar de velocidad'}
        </Text>
      </View>
      {alert.radar.speedLimit ? (
        <View style={styles.sign}>
          <Text style={styles.signText}>{alert.radar.speedLimit}</Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderRadius: radius.large,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      boxShadow: colors.cardShadow,
    },
    active: {
      borderColor: colors.danger,
    },
    idle: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
    texts: { flex: 1 },
    distance: {
      fontSize: 40,
      fontWeight: '600',
      color: colors.text,
      fontVariant: ['tabular-nums'],
    },
    subtitle: { fontSize: 14, color: colors.textSecondary },
    sign: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 6,
      borderColor: roadSign.ring,
      backgroundColor: roadSign.face,
      alignItems: 'center',
      justifyContent: 'center',
    },
    signText: { fontSize: 20, fontWeight: '600', color: roadSign.digits },
  }),
);
