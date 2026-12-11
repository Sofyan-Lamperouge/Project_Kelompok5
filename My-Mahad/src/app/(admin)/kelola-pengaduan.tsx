import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { COMPLAINT_STATUS_LABEL, ComplaintStatus } from '../../data/complaints';
import { getEffectivePriority, usePengaduanAdmin } from '../../hooks/use-pengaduan-admin';
import { AppButton } from '../../components/atoms/AppButton';
import { ErrorBanner } from '../../components/molecules/ErrorBanner';
import { ComplaintCard } from '../../components/molecules/ComplaintCard';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { SegmentedTabs } from '../../components/molecules/SegmentedTabs';
import { StatusBanner } from '../../components/molecules/StatusBanner';
import { AdminListShell } from '../../components/organisms/AdminListShell';
import { FadeInView } from '../../components/atoms/FadeInView';

import type { ComplaintPriority } from '../../ai/types';
import type { Complaint } from '../../data/complaints';
import { AppText } from '../../components/atoms/AppText';

type PriorityFilter = 'semua' | 'belum' | ComplaintPriority;
const PRIORITY_FILTERS: { key: PriorityFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' }, { key: 'tinggi', label: 'Tinggi' },
  { key: 'sedang', label: 'Sedang' }, { key: 'rendah', label: 'Rendah' },
  { key: 'belum', label: 'Belum diverifikasi' },
];

const FILTERS: readonly ComplaintStatus[] = ['baru', 'diproses', 'selesai'];

const EMPTY_MESSAGE: Record<ComplaintStatus, { title: string; message: string }> = {
  baru: { title: 'Tidak ada laporan baru', message: 'Semua laporan sudah ditangani. Kerja bagus!' },
  diproses: { title: 'Tidak ada laporan diproses', message: 'Laporan yang sedang ditangani akan muncul di sini.' },
  selesai: { title: 'Belum ada laporan selesai', message: 'Laporan yang sudah selesai akan muncul di sini.' },
};

export default function KelolaPengaduanScreen() {
  const {
    filter, setFilter, counts, items, pending, dialogOpen, notice, dismissNotice, error, dismissError,
    loading, loadError, reload, process, finish, cancel, confirm, reviewPriority, reviewingId,
  } = usePengaduanAdmin();

  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('semua');
  const [reviewTarget, setReviewTarget] = useState<{ complaint: Complaint; priority: ComplaintPriority } | null>(null);
  const visibleItems = items.filter((item) => priorityFilter === 'semua' ||
    (priorityFilter === 'belum' ? !(item.prioritas != null && item.reviewed_by && item.reviewed_at) : getEffectivePriority(item) === priorityFilter));
  const confirmReview = () => {
    if (!reviewTarget || reviewingId) return;
    const target = reviewTarget;
    setReviewTarget(null);
    void reviewPriority(target.complaint, target.priority);
  };
  const options = FILTERS.map((key) => ({ key, label: `${COMPLAINT_STATUS_LABEL[key]} (${counts[key]})` }));
  const processing = pending?.action === 'diproses';

  let empty: React.ReactElement;
  if (loading && items.length === 0) {
    empty = (
      <View style={styles.center}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  } else if (loadError) {
    empty = (
      <View style={styles.center}>
        <EmptyState iconName="database-alert-outline" title="Gagal memuat pengaduan" message={loadError} />
        <View style={styles.retry}>
          <AppButton label="Coba lagi" size="sm" onPress={reload} loading={loading} />
        </View>
      </View>
    );
  } else if (priorityFilter !== 'semua' && items.length > 0) {
    empty = <EmptyState iconName="message-check-outline" title="Tidak ada laporan sesuai filter" message="Coba pilih prioritas lain atau Semua." />;
  } else {
    empty = <EmptyState iconName="message-check-outline" {...EMPTY_MESSAGE[filter]} />;
  }

  return (
    <>
      <AdminListShell
        title="Kelola Pengaduan"
        subtitle="Tangani laporan fasilitas dari mahasiswa"
        header={
          <>
            <SegmentedTabs<ComplaintStatus> options={options} value={filter} onChange={setFilter} />
            <View style={styles.filterGroup}>
              <AppText weight="bold">Filter prioritas</AppText>
              <View style={styles.filters}>
                {PRIORITY_FILTERS.map((option) => (
                  <Pressable key={option.key} accessibilityRole="button" accessibilityState={{ selected: priorityFilter === option.key }}
                    onPress={() => setPriorityFilter(option.key)} style={[styles.filterChip, priorityFilter === option.key && styles.activeFilter]}>
                    <AppText style={{ color: priorityFilter === option.key ? Colors.primaryDark : Colors.textSecondary }}>{option.label}</AppText>
                  </Pressable>
                ))}
              </View>
              <AppText variant="caption">{visibleItems.length} laporan · Prioritas admin diutamakan; prediksi AI belum terverifikasi.</AppText>
            </View>
            {error ? <ErrorBanner title="Gagal menyimpan perubahan" message={error} onClose={dismissError} /> : null}
            {notice ? (
              <FadeInView distance={10} duration={300}>
                <StatusBanner title={notice.title} message={notice.message} onClose={dismissNotice} />
              </FadeInView>
            ) : null}
          </>
        }
        data={visibleItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ComplaintCard complaint={item} onProcess={process} onFinish={finish} onReview={(complaint, priority) => setReviewTarget({ complaint, priority })} reviewing={reviewingId === item.id} reviewDisabled={reviewingId !== null || dialogOpen || reviewTarget !== null} />}
        empty={empty}
      />

      <ConfirmDialog
        visible={reviewTarget !== null}
        iconName="check-circle-outline"
        title="Simpan prioritas final?"
        message={reviewTarget ? `Tetapkan prioritas ${reviewTarget.priority} untuk laporan ${reviewTarget.complaint.jenis} di ${reviewTarget.complaint.lokasi}? Prediksi asli AI tetap disimpan.` : ''}
        confirmLabel="Simpan"
        onConfirm={confirmReview}
        onCancel={() => setReviewTarget(null)}
      />
      <ConfirmDialog
        visible={dialogOpen}
        iconName={processing ? 'progress-wrench' : 'check-circle-outline'}
        title={processing ? 'Proses laporan ini?' : 'Tandai selesai?'}
        message={
          pending
            ? processing
              ? `Laporan ${pending.complaint.jenis} di ${pending.complaint.lokasi} akan ditandai sedang diproses.`
              : `Laporan ${pending.complaint.jenis} di ${pending.complaint.lokasi} akan ditandai selesai ditangani.`
            : ''
        }
        confirmLabel={processing ? 'Ya, Proses' : 'Ya, Selesai'}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: { paddingVertical: 40, alignItems: 'center' },
  retry: { marginTop: 16 },
  filterGroup: { gap: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: { borderWidth: 1, borderColor: Colors.border, borderRadius: 20, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center', backgroundColor: Colors.card },
  activeFilter: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
});
