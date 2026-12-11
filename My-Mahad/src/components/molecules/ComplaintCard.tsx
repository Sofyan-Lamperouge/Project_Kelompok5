import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { COMPLAINT_STATUS_LABEL, Complaint, ComplaintStatus, JENIS_ICONS } from '../../data/complaints';
import { ActionButton } from '../atoms/ActionButton';
import { AppIcon } from '../atoms/AppIcon';
import { AppText } from '../atoms/AppText';
import { ChipTone, StatusChip } from '../atoms/StatusChip';
import { InfoRow } from './InfoRow';
import type { ComplaintPriority } from '../../ai/types';
import { getEffectivePriority } from '../../hooks/use-pengaduan-admin';

const PRIORITIES: ComplaintPriority[] = ['rendah', 'sedang', 'tinggi'];
const PRIORITY_TONE: Record<ComplaintPriority, ChipTone> = { rendah: 'success', sedang: 'warning', tinggi: 'danger' };
const labelPriority = (p?: ComplaintPriority | null) => p ? p.charAt(0).toUpperCase() + p.slice(1) : 'Belum ditentukan';
const confidence = (v?: number | null) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1 ? `${Math.round(v * 100)}%` : '—';

export const COMPLAINT_STATUS_TONE: Record<ComplaintStatus, ChipTone> = {
  baru: 'danger',
  diproses: 'warning',
  selesai: 'success',
};

interface ComplaintCardProps {
  complaint: Complaint;
  onProcess: (complaint: Complaint) => void;
  onFinish: (complaint: Complaint) => void;
  onReview: (complaint: Complaint, priority: ComplaintPriority) => void;
  reviewing: boolean;
  reviewDisabled: boolean;
}

/** Kartu laporan pengaduan. Aksi menyesuaikan status: Baru → Proses, Diproses → Tandai Selesai. */
export function ComplaintCard({ complaint, onProcess, onFinish, onReview, reviewing, reviewDisabled }: ComplaintCardProps) {
  const effective = getEffectivePriority(complaint);
  const verified = complaint.prioritas != null && !!complaint.reviewed_by && !!complaint.reviewed_at;
  return (
    <View style={[styles.card, Shadow.soft]}>
      <View style={styles.top}>
        <AppIcon name={JENIS_ICONS[complaint.jenis]} size={20} />
        <View style={styles.identity}>
          <AppText weight="bold" style={styles.title}>{complaint.jenis === 'Lainnya' && complaint.jenis_lainnya ? `Lainnya · ${complaint.jenis_lainnya}` : complaint.jenis}</AppText>
          <AppText variant="caption" numberOfLines={1}>{complaint.lokasi}</AppText>
        </View>
        <StatusChip label={COMPLAINT_STATUS_LABEL[complaint.status]} tone={COMPLAINT_STATUS_TONE[complaint.status]} />
      </View>

      <AppText style={styles.description}>{complaint.deskripsi}</AppText>

      <View style={styles.info}>
        <InfoRow iconName="account-outline" text={`${complaint.nama} · ${complaint.nim}`} />
        <InfoRow iconName="clock-outline" text={complaint.ago} />
      </View>

      <View style={styles.aiPanel}>
        <View style={styles.chips}>
          <StatusChip label={`Prioritas: ${labelPriority(effective)}`} tone={effective ? PRIORITY_TONE[effective] : 'neutral'} />
          <StatusChip label={verified ? 'Terverifikasi' : 'Belum diverifikasi'} tone={verified ? 'success' : 'neutral'} />
        </View>
        <AppText weight="bold">Analisis AI</AppText>
        <AppText variant="caption">Jenis AI: {complaint.jenis_ai ?? '—'} · Confidence: {confidence(complaint.confidence_jenis)}</AppText>
        <AppText variant="caption">Prioritas AI: {labelPriority(complaint.prioritas_ai)} · Confidence: {confidence(complaint.confidence_prioritas)}</AppText>
        {complaint.ai_model_version ? <AppText variant="caption">Versi model: {complaint.ai_model_version}</AppText> : null}
        <AppText variant="caption">Prioritas admin: {labelPriority(complaint.prioritas)}</AppText>
        {verified && complaint.reviewed_at ? <AppText variant="caption">Review terakhir: {new Date(complaint.reviewed_at).toLocaleString('id-ID')}</AppText> : null}
        <AppText variant="caption">Prediksi AI hanya rekomendasi dari perangkat mahasiswa. Periksa deskripsi dan kondisi fasilitas; jangan abaikan laporan berbahaya karena prioritas AI rendah.</AppText>
        <AppText weight="bold">{verified ? 'Ubah prioritas final' : 'Verifikasi prioritas'}</AppText>
        <View style={styles.chips}>
          {PRIORITIES.map((priority) => (
            <Pressable key={priority} disabled={reviewDisabled || reviewing}
              accessibilityRole="button" accessibilityState={{ disabled: reviewDisabled || reviewing, selected: complaint.prioritas === priority }}
              onPress={() => onReview(complaint, priority)}
              style={[styles.choice, complaint.prioritas === priority && styles.selected, (reviewDisabled || reviewing) && { opacity: 0.5 }]}>
              <AppText weight="bold" style={{ color: complaint.prioritas === priority ? Colors.primaryDark : Colors.textPrimary }}>{labelPriority(priority)}</AppText>
            </Pressable>
          ))}
        </View>
        {reviewing ? <ActivityIndicator color={Colors.primary} /> : null}
      </View>

      {complaint.status === 'baru' ? (
        <ActionButton
          label="Proses Laporan"
          iconName="progress-wrench"
          accessibilityLabel={`Proses laporan ${complaint.jenis} dari ${complaint.nama}`}
          onPress={() => onProcess(complaint)}
          style={styles.action}
        />
      ) : null}
      {complaint.status === 'diproses' ? (
        <ActionButton
          label="Tandai Selesai"
          iconName="check-circle-outline"
          accessibilityLabel={`Tandai selesai laporan ${complaint.jenis} dari ${complaint.nama}`}
          onPress={() => onFinish(complaint)}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  identity: { flex: 1 },
  title: { fontSize: 15, lineHeight: 20 },
  description: { fontSize: 13, lineHeight: 19, marginTop: 12, color: Colors.textPrimary },
  info: { gap: 8, marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  aiPanel: { marginTop: 14, padding: 12, gap: 8, backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  choice: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.card },
  selected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  action: { marginTop: 16 },
});
