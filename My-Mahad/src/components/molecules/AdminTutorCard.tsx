import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { getInitials } from '../../utils/get-initials';
import { AppText } from '../atoms/AppText';

interface AdminTutorCardProps {
  nama: string;
  aktif: boolean;
  jadwalCount: number;
  onEdit: () => void;
}

/** Satu tutor di tab "Daftar Tutor" admin: inisial, nama, status aktif, tombol Edit. */
export function AdminTutorCard({ nama, aktif, jadwalCount, onEdit }: AdminTutorCardProps) {
  return (
    <View style={[styles.card, !aktif && styles.cardInactive]}>
      <View style={styles.top}>
        <View style={[styles.avatar, !aktif && styles.avatarInactive]}>
          <AppText weight="bold" style={[styles.avatarText, !aktif && styles.mutedText]}>{getInitials(nama)}</AppText>
        </View>
        <View style={styles.texts}>
          <AppText weight="bold" numberOfLines={1}>{nama}</AppText>
          <AppText variant="caption">{jadwalCount > 0 ? `${jadwalCount} jadwal per pekan` : 'Belum ada jadwal'}</AppText>
        </View>
      </View>

      <View style={styles.bottom}>
        <View style={styles.status}>
          <View style={[styles.dot, aktif ? styles.dotOn : styles.dotOff]} />
          <AppText weight="bold" style={[styles.statusText, aktif ? styles.onText : styles.mutedText]}>
            {aktif ? 'Aktif' : 'Nonaktif'}
          </AppText>
        </View>
        <Pressable
          onPress={onEdit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${nama}`}
          style={styles.action}
        >
          <MaterialCommunityIcons name="pencil-outline" size={15} color={Colors.primary} />
          <AppText weight="bold" style={styles.editText}>Edit</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.card, borderRadius: Radius.md, padding: 14, gap: 12, ...Shadow.soft },
  cardInactive: { opacity: 0.85 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInactive: { backgroundColor: '#EDF1EF' },
  avatarText: { color: Colors.primary, fontSize: 15 },
  texts: { flex: 1 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotOn: { backgroundColor: Colors.primary },
  dotOff: { backgroundColor: Colors.textSecondary },
  statusText: { fontSize: 12 },
  onText: { color: Colors.primary },
  mutedText: { color: Colors.textSecondary },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editText: { color: Colors.primary, fontSize: 12 },
});