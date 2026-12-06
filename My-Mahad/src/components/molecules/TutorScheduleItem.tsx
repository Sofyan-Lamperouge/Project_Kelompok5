import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { AppText } from '../atoms/AppText';

interface TutorScheduleItemProps {
  hariLabel: string;
  kegiatan: string | null;
  mulai: string;
  selesai: string;
  isToday: boolean;
}

/** Satu jadwal rutin di halaman detail tutor: hari, kegiatan, jam. */
export function TutorScheduleItem({ hariLabel, kegiatan, mulai, selesai, isToday }: TutorScheduleItemProps) {
  const title = kegiatan || 'Kegiatan';
  return (
    <View
      style={[styles.card, isToday && styles.cardToday]}
      accessible
      accessibilityLabel={`${hariLabel}${isToday ? ', hari ini' : ''}. ${title}, pukul ${mulai} sampai ${selesai}`}
    >
      <View style={styles.top}>
        <AppText weight="bold" style={styles.day}>{hariLabel}</AppText>
        {isToday ? <AppText weight="bold" style={styles.todayTag}>Hari ini</AppText> : null}
      </View>
      <AppText weight="bold" style={styles.title}>{title}</AppText>
      <View style={styles.timeRow}>
        <MaterialCommunityIcons name="clock-outline" size={14} color={Colors.textSecondary} />
        <AppText variant="caption" style={styles.time}>{mulai} – {selesai}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    ...Shadow.soft,
  },
  cardToday: { borderColor: 'rgba(14,122,74,0.35)' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  day: { color: Colors.primary, fontSize: 13 },
  todayTag: { color: Colors.primary, fontSize: 11 },
  title: { fontSize: 15, lineHeight: 21 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  time: { fontSize: 12 },
});