import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { AppText } from '../atoms/AppText';

interface AdminScheduleCardProps {
  mulai: string;
  selesai: string;
  kegiatan: string | null;
  tutor: string;
  onEdit: () => void;
  onDelete: () => void;
}

/** Satu jadwal di tab "Jadwal" admin: jam, kegiatan, tutor, tombol Edit & Hapus. */
export function AdminScheduleCard({ mulai, selesai, kegiatan, tutor, onEdit, onDelete }: AdminScheduleCardProps) {
  const title = kegiatan || 'Kegiatan';
  return (
    <View style={styles.card}>
      <AppText weight="bold" style={styles.time}>{mulai} – {selesai}</AppText>
      <AppText weight="bold" style={styles.title}>{title}</AppText>
      <View style={styles.tutorRow}>
        <MaterialCommunityIcons name="account-outline" size={15} color={Colors.textSecondary} />
        <AppText variant="caption" style={styles.tutor}>{tutor}</AppText>
      </View>

      <View style={styles.divider} />

      <View style={styles.actions}>
        <Pressable onPress={onEdit} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Edit jadwal ${title}`} style={styles.action}>
          <MaterialCommunityIcons name="pencil-outline" size={15} color={Colors.primary} />
          <AppText weight="bold" style={[styles.actionText, { color: Colors.primary }]}>Edit</AppText>
        </Pressable>
        <Pressable onPress={onDelete} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Hapus jadwal ${title}`} style={styles.action}>
          <MaterialCommunityIcons name="trash-can-outline" size={15} color={Colors.danger} />
          <AppText weight="bold" style={[styles.actionText, { color: Colors.danger }]}>Hapus</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.card, borderRadius: Radius.md, padding: 14, gap: 4, ...Shadow.soft },
  time: { color: Colors.primary, fontSize: 12 },
  title: { fontSize: 16, lineHeight: 22 },
  tutorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  tutor: { fontSize: 12 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginVertical: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 12 },
});