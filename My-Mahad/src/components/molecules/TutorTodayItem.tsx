import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { AppText } from '../atoms/AppText';

interface TutorTodayItemProps {
  mulai: string;
  selesai: string;
  kegiatan: string | null;
  tutor: string;
}

/** Satu baris kegiatan di bagian "Jadwal Hari Ini". */
export function TutorTodayItem({ mulai, selesai, kegiatan, tutor }: TutorTodayItemProps) {
  const title = kegiatan || 'Kegiatan';
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${title}, ${tutor}, pukul ${mulai} sampai ${selesai}`}
    >
      <View style={styles.time}>
        <AppText weight="bold" style={styles.start}>{mulai}</AppText>
        <AppText variant="caption" style={styles.end}>{selesai}</AppText>
      </View>
      <View style={styles.texts}>
        <AppText weight="bold" numberOfLines={1}>{title}</AppText>
        <AppText variant="caption" numberOfLines={1}>{tutor}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 14,
    ...Shadow.soft,
  },
  time: {
    alignItems: 'center',
    minWidth: 58,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  start: { color: Colors.primary, fontSize: 14, lineHeight: 18 },
  end: { color: Colors.textSecondary, fontSize: 11 },
  texts: { flex: 1 },
});