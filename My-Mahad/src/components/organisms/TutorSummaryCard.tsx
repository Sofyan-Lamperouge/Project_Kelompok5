import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Gradients } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { AppText } from '../atoms/AppText';

interface TutorSummaryCardProps {
  tutorCount: number;
  todayCount: number;
}

/** Kartu hijau di atas halaman Info Tutor: jumlah tutor aktif & kegiatan hari ini. */
export function TutorSummaryCard({ tutorCount, todayCount }: TutorSummaryCardProps) {
  return (
    <LinearGradient colors={Gradients.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, Shadow.medium]}>
      <MaterialCommunityIcons name="school-outline" size={22} color={Colors.accentLight} />
      <AppText weight="bold" style={styles.title}>Pembimbing Mahad</AppText>
      <AppText variant="caption" style={styles.subtitle}>Kenali tutor dan jadwal kegiatan asrama Anda.</AppText>

      <View style={styles.divider} />

      <View style={styles.stats}>
        <View style={styles.stat}>
          <AppText weight="bold" style={styles.value}>{tutorCount}</AppText>
          <AppText variant="caption" style={styles.label}>Tutor aktif</AppText>
        </View>
        <View style={styles.stat}>
          <AppText weight="bold" style={styles.value}>{todayCount}</AppText>
          <AppText variant="caption" style={styles.label}>Kegiatan hari ini</AppText>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, padding: 18, gap: 4 },
  title: { color: Colors.textLight, fontSize: 16, lineHeight: 22, marginTop: 6 },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(255,255,255,0.35)', marginVertical: 12 },
  stats: { flexDirection: 'row' },
  stat: { flex: 1 },
  value: { color: Colors.textLight, fontSize: 24, lineHeight: 30 },
  label: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
});