import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { HARI_LABEL, HARI_NUMBERS, HARI_SHORT } from '../../data/tutors';
import { useKelolaTutor, TutorTab } from '../../hooks/use-kelola-tutor';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { AdminScheduleCard } from '../../components/molecules/AdminScheduleCard';
import { AdminStatCard } from '../../components/molecules/AdminStatCard';
import { AdminTutorCard } from '../../components/molecules/AdminTutorCard';
import { ChoiceChips } from '../../components/molecules/ChoiceChips';
import { ConfirmDialog } from '../../components/molecules/ConfirmDialog';
import { EmptyState } from '../../components/molecules/EmptyState';
import { ErrorBanner } from '../../components/molecules/ErrorBanner';
import { SectionHeader } from '../../components/molecules/SectionHeader';
import { SegmentedTabs } from '../../components/molecules/SegmentedTabs';
import { AdminPageShell } from '../../components/organisms/AdminPageShell';
import { ScheduleFormSheet } from '../../components/organisms/ScheduleFormSheet';
import { TutorFormSheet } from '../../components/organisms/TutorFormSheet';

const TAB_OPTIONS = [
  { key: 'tutor', label: 'Daftar Tutor' },
  { key: 'jadwal', label: 'Jadwal' },
] as const satisfies readonly { key: TutorTab; label: string }[];

/** Kunci khusus untuk chip "Semua tutor" (ChoiceChips tidak menerima null sebagai kunci). */
const ALL_TUTORS = 'all';

export default function KelolaTutorScreen() {
  const h = useKelolaTutor();

  const tutorFilterOptions = useMemo(
    () => [{ key: ALL_TUTORS, label: 'Semua tutor' }, ...h.tutors.map((t) => ({ key: t.id, label: t.nama }))],
    [h.tutors],
  );

  const dayOptions = HARI_NUMBERS.map((n) => ({ key: n as number, label: HARI_SHORT[n] }));

  return (
    <>
      <AdminPageShell title="Kelola Tutor" subtitle="Kelola pembimbing dan jadwal kegiatan Mahad.">
        <View style={styles.stack}>
          {h.loadError ? (
            <ErrorBanner
              title="Data tutor belum bisa dimuat"
              message={h.loadError}
              actionLabel="Coba lagi"
              onPressAction={() => void h.reload()}
            />
          ) : null}
          {h.actionError ? <ErrorBanner title="Aksi gagal" message={h.actionError} onClose={h.dismissActionError} /> : null}

          {/* ---- Ringkasan ---- */}
          <View style={styles.grid}>
            <View style={styles.cell}>
              <AdminStatCard iconName="account-group-outline" label="Total tutor" value={h.stats.total} />
            </View>
            <View style={styles.cell}>
              <AdminStatCard iconName="account-check-outline" label="Tutor aktif" value={h.stats.aktif} />
            </View>
            <View style={styles.cell}>
              <AdminStatCard iconName="account-off-outline" label="Nonaktif" value={h.stats.nonaktif} tone="warning" />
            </View>
            <View style={styles.cell}>
              <AdminStatCard iconName="calendar-month-outline" label="Total jadwal" value={h.stats.jadwal} />
            </View>
          </View>

          <SegmentedTabs options={TAB_OPTIONS} value={h.tab} onChange={h.setTab} />

          {h.loading && h.tutors.length === 0 ? (
            <View style={styles.center}>
              <ActivityIndicator color={Colors.primary} size="large" />
            </View>
          ) : null}

          {/* ================= TAB DAFTAR TUTOR ================= */}
          {h.tab === 'tutor' && !(h.loading && h.tutors.length === 0) ? (
            <>
              <AppInput
                iconName="magnify"
                placeholder="Cari tutor…"
                value={h.query}
                onChangeText={h.setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                accessibilityLabel="Cari tutor"
              />
              <AppButton label="Tambah Tutor" iconName="plus" iconPosition="left" onPress={h.openAddTutor} fullWidth />

              {h.tutors.length === 0 ? (
                <EmptyState iconName="account-tie" title="Belum ada tutor" message="Tekan “Tambah Tutor” untuk menambahkan pembimbing pertama." />
              ) : h.filteredTutors.length === 0 ? (
                <EmptyState iconName="account-search-outline" title="Tutor tidak ditemukan" message={`Tidak ada tutor dengan nama “${h.query.trim()}”.`} />
              ) : (
                h.filteredTutors.map((t) => (
                  <AdminTutorCard
                    key={t.id}
                    nama={t.nama}
                    aktif={t.aktif}
                    jadwalCount={t.jadwal.length}
                    onEdit={() => h.openEditTutor(t)}
                  />
                ))
              )}
            </>
          ) : null}

          {/* ================= TAB JADWAL ================= */}
          {h.tab === 'jadwal' && !(h.loading && h.tutors.length === 0) ? (
            <>
              <ChoiceChips
                options={tutorFilterOptions}
                value={h.filterTutorId ?? ALL_TUTORS}
                onChange={(key) => h.setFilterTutorId(key === ALL_TUTORS ? null : key)}
              />
              <ChoiceChips options={dayOptions} value={h.filterDay} onChange={h.setFilterDay} />
              <AppButton label="Tambah Jadwal" iconName="plus" iconPosition="left" onPress={h.openAddSchedule} fullWidth />

              <SectionHeader title={HARI_LABEL[h.filterDay]} overline={`${h.scheduleItems.length} kegiatan`} />

              {h.scheduleItems.length === 0 ? (
                <EmptyState
                  iconName="calendar-blank-outline"
                  title="Belum ada jadwal"
                  message={`Tidak ada kegiatan pada hari ${HARI_LABEL[h.filterDay]}.`}
                />
              ) : (
                h.scheduleItems.map((s) => (
                  <AdminScheduleCard
                    key={s.id}
                    mulai={s.mulai}
                    selesai={s.selesai}
                    kegiatan={s.kegiatan}
                    tutor={s.tutorNama}
                    onEdit={() => h.openEditSchedule(s)}
                    onDelete={() => h.askDelete(s)}
                  />
                ))
              )}

              <View style={styles.note}>
                <MaterialCommunityIcons name="information-outline" size={16} color={Colors.primary} />
                <AppText variant="caption" style={styles.noteText}>
                  Jadwal yang disimpan akan ditampilkan pada Info Tutor mahasiswa.
                </AppText>
              </View>
            </>
          ) : null}
        </View>
      </AdminPageShell>

      <TutorFormSheet
        visible={h.tutorSheet.open}
        editing={h.tutorSheet.editing}
        onClose={h.closeTutorSheet}
        onSubmit={h.saveTutor}
      />
      <ScheduleFormSheet
        visible={h.scheduleSheet.open}
        tutors={h.tutors}
        editing={h.scheduleSheet.editing}
        defaultTutorId={h.filterTutorId}
        defaultHari={h.filterDay}
        onClose={h.closeScheduleSheet}
        onSubmit={h.saveSchedule}
      />
      <ConfirmDialog
        visible={!!h.deleting}
        tone="danger"
        iconName="trash-can-outline"
        title="Hapus jadwal?"
        message={
          h.deleting
            ? `Jadwal “${h.deleting.kegiatan || 'Kegiatan'}” (${HARI_LABEL[h.deleting.hari]}, ${h.deleting.mulai} – ${h.deleting.selesai}) akan dihapus dan tidak tampil lagi di Info Tutor mahasiswa.`
            : ''
        }
        confirmLabel={h.deletingBusy ? 'Menghapus…' : 'Hapus'}
        onConfirm={() => void h.confirmDelete()}
        onCancel={h.cancelDelete}
      />
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  center: { paddingVertical: 40, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  cell: { width: '48%' },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  noteText: { flex: 1, color: Colors.primary },
});