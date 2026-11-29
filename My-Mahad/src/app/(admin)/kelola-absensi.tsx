import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { isBuildingConfigured } from '../../data/absen';
import { DURASI_OPTIONS, useKelolaAbsensi } from '../../hooks/use-kelola-absensi';
import { formatClock, formatDateTime } from '../../utils/format-time';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { ChoiceChips } from '../../components/molecules/ChoiceChips';
import { EmptyState } from '../../components/molecules/EmptyState';
import { ErrorBanner } from '../../components/molecules/ErrorBanner';
import { SectionHeader } from '../../components/molecules/SectionHeader';
import { AdminPageShell } from '../../components/organisms/AdminPageShell';
import { AdminQrModal } from '../../components/organisms/AdminQrModal';

type Phase = 'berlangsung' | 'selesai' | 'terjadwal';

const PHASE_LABEL: Record<Phase, string> = {
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  terjadwal: 'Terjadwal',
};

/** Status hanya untuk tampilan (jam HP). Keputusan sebenarnya selalu di server. */
function phaseOf(mulai: string, selesai: string, now = Date.now()): Phase {
  if (now < new Date(mulai).getTime()) return 'terjadwal';
  if (now > new Date(selesai).getTime()) return 'selesai';
  return 'berlangsung';
}

export default function KelolaAbsensiScreen() {
  const h = useKelolaAbsensi();

  return (
    <>
      <AdminPageShell title="Kelola Absensi" subtitle="Buka sesi dan tampilkan QR untuk mahasiswa">
        <View style={styles.stack}>
          {h.loadError ? (
            <ErrorBanner
              title="Data absensi belum bisa dimuat"
              message={h.loadError}
              actionLabel="Coba lagi"
              onPressAction={() => void h.reload()}
            />
          ) : null}

          {/* ---- Form buka sesi ---- */}
          <View style={styles.card}>
            <AppText weight="bold" style={styles.cardTitle}>Buka Sesi Baru</AppText>

            <AppInput
              iconName="clipboard-text-outline"
              placeholder="Nama kegiatan, mis. Kajian Kitab Fiqih"
              value={h.kegiatan}
              onChangeText={h.setKegiatan}
              editable={!h.creating}
              returnKeyType="done"
            />

            <AppText variant="label">Tutor</AppText>
            {h.tutors.length === 0 ? (
              <AppText variant="caption">Belum ada tutor aktif. Tambahkan dulu di tabel tutors.</AppText>
            ) : (
              <ChoiceChips
                options={h.tutors.map((t) => ({ key: t.id, label: t.nama }))}
                value={h.tutorId}
                onChange={h.setTutorId}
              />
            )}

            <AppText variant="label">Gedung</AppText>
            <ChoiceChips
              options={h.buildings.map((b) => ({
                key: b.key,
                label: isBuildingConfigured(b) ? b.name : `${b.name} (lokasi belum diatur)`,
                disabled: !isBuildingConfigured(b),
              }))}
              value={h.buildingKey}
              onChange={h.setBuildingKey}
            />

            <AppText variant="label">Durasi sesi</AppText>
            <ChoiceChips
              options={DURASI_OPTIONS.map((m) => ({ key: m as number, label: `${m} menit` }))}
              value={h.menit}
              onChange={h.setMenit}
            />

            {h.formError ? (
              <AppText variant="caption" accessibilityLiveRegion="polite" style={styles.error}>{h.formError}</AppText>
            ) : null}

            <AppButton
              label="Buka Sesi & Tampilkan QR"
              iconName="qrcode"
              iconPosition="left"
              onPress={() => void h.create()}
              loading={h.creating}
              fullWidth
            />
          </View>

          {/* ---- Daftar sesi ---- */}
          <SectionHeader title="Sesi Terbaru" />
          {h.loading && h.sessions.length === 0 ? (
            <View style={styles.center}>
              <ActivityIndicator color={Colors.primary} size="large" />
            </View>
          ) : h.sessions.length === 0 ? (
            <EmptyState
              iconName="qrcode-scan"
              title="Belum ada sesi"
              message="Sesi yang Anda buka akan muncul di sini beserta jumlah yang hadir."
            />
          ) : (
            h.sessions.map((s) => {
              const phase = phaseOf(s.mulai, s.selesai);
              const live = phase === 'berlangsung';
              return (
                <View key={s.id} style={styles.card}>
                  <View style={styles.row}>
                    <AppText weight="bold" style={styles.sessionTitle}>{s.kegiatan}</AppText>
                    <AppText
                      weight="bold"
                      style={[styles.phase, live ? styles.phaseLive : styles.phaseDone]}
                    >
                      {PHASE_LABEL[phase]}
                    </AppText>
                  </View>
                  <AppText variant="caption">{s.tutor} · {s.gedung}</AppText>
                  <AppText variant="caption">
                    {formatDateTime(s.mulai)} – {formatClock(s.selesai)} · {s.hadir} hadir
                  </AppText>
                  <AppButton
                    label={live ? 'Tampilkan QR & Kehadiran' : 'Lihat Kehadiran'}
                    iconName={live ? 'qrcode' : 'account-check-outline'}
                    iconPosition="left"
                    size="sm"
                    onPress={() => h.openSession(s)}
                    style={styles.sessionButton}
                  />
                </View>
              );
            })
          )}
        </View>
      </AdminPageShell>

      <AdminQrModal session={h.selected} onClose={h.closeSession} />
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  center: { paddingVertical: 40, alignItems: 'center' },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 10,
    ...Shadow.soft,
  },
  cardTitle: { fontSize: 16 },
  error: { color: Colors.danger },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sessionTitle: { fontSize: 16, flex: 1 },
  phase: { fontSize: 11, borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 3, overflow: 'hidden' },
  phaseLive: { color: Colors.primary, backgroundColor: Colors.primaryLight },
  phaseDone: { color: Colors.textSecondary, backgroundColor: '#EDF1EF' },
  sessionButton: { alignSelf: 'flex-start' },
});
