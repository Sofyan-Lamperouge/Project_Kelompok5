import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { getInitials } from '../../utils/get-initials';
import { AppText } from '../atoms/AppText';
import { PressableScale } from '../atoms/PressableScale';

interface TutorListItemProps {
  nama: string;
  jadwalCount: number;
  onPress: () => void;
}

/** Satu tutor di "Daftar Tutor": avatar inisial, nama, jumlah jadwal. Ketuk → detail. */
export function TutorListItem({ nama, jadwalCount, onPress }: TutorListItemProps) {
  const info = jadwalCount > 0 ? `${jadwalCount} jadwal per pekan` : 'Jadwal belum tersedia';
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${nama}. ${info}. Lihat detail`}
      style={styles.card}
      contentStyle={styles.content}
    >
      <View style={styles.avatar}>
        <AppText weight="bold" style={styles.avatarText}>{getInitials(nama)}</AppText>
      </View>
      <View style={styles.texts}>
        <AppText weight="bold" numberOfLines={1}>{nama}</AppText>
        <AppText variant="caption" style={styles.info}>{info}</AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.card, borderRadius: Radius.md, ...Shadow.soft },
  content: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Colors.primary, fontSize: 15 },
  texts: { flex: 1 },
  info: { color: Colors.primary, marginTop: 2 },
});