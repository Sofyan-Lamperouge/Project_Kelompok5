import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { AdminSession, Attendee, absenErrorMessage } from '../../data/absen';
import { AttendanceError } from '../../services/attendance-service';
import { fetchAttendees, fetchSessionQr } from '../../services/attendance-admin-service';
import { formatClock } from '../../utils/format-time';
import { AppText } from '../atoms/AppText';

interface AdminQrModalProps {
  session: AdminSession | null;
  onClose: () => void;
}

const BUCKET_SECONDS = 30; // sama dengan floor(epoch / 30) di fungsi get_attendance_qr
const QR_SIZE = 250;

/** Ms sampai pergantian token berikutnya (+ jeda kecil agar server sudah masuk bucket baru). */
const msUntilNextBucket = () => (BUCKET_SECONDS - ((Date.now() / 1000) % BUCKET_SECONDS)) * 1000 + 800;

/**
 * Layar penuh untuk admin: QR absen yang diperbarui otomatis tiap 30 detik + daftar yang sudah hadir.
 * Untuk sesi yang sudah berakhir hanya daftar kehadiran yang tampil (server menolak QR-nya).
 */
export function AdminQrModal({ session, onClose }: AdminQrModalProps) {
  const insets = useSafeAreaInsets();
  const sessionId = session?.id ?? null;

  const [qr, setQr] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [seconds, setSeconds] = useState(BUCKET_SECONDS);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setQr(null);
    setQrError(null);
    setAttendees([]);
    setLoading(true);

    const tick = async () => {
      let stop = false;
      try {
        const value = await fetchSessionQr(sessionId);
        if (!cancelled) {
          setQr(value);
          setQrError(null);
        }
      } catch (e) {
        const code = e instanceof AttendanceError ? e.code : '';
        // Sesi sudah berakhir / tidak ada / bukan admin: tidak perlu mencoba lagi tiap 30 detik.
        stop = code === 'session_inactive' || code === 'session_not_found' || code === 'not_admin';
        if (!cancelled) {
          setQr(null);
          setQrError(absenErrorMessage(code));
        }
      }
      try {
        const list = await fetchAttendees(sessionId);
        if (!cancelled) setAttendees(list);
      } catch {
        // daftar akan dicoba lagi pada pergantian token berikutnya
      }
      if (!cancelled) setLoading(false);
      if (!cancelled && !stop) timer = setTimeout(tick, msUntilNextBucket());
    };

    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [sessionId]);

  // Hitung mundur sampai QR berganti.
  useEffect(() => {
    if (!qr) return;
    const update = () => setSeconds(BUCKET_SECONDS - (Math.floor(Date.now() / 1000) % BUCKET_SECONDS));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [qr]);

  return (
    <Modal visible={!!session} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <AppText weight="bold" style={styles.title} numberOfLines={2}>{session?.kegiatan}</AppText>
            <AppText variant="caption">
              {session?.tutor} · {session?.gedung}
              {session ? ` · ${formatClock(session.mulai)}–${formatClock(session.selesai)}` : ''}
            </AppText>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Tutup"
            style={styles.close}
          >
            <MaterialCommunityIcons name="close" size={22} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.qrCard}>
            {qr ? (
              <>
                <QRCode value={qr} size={QR_SIZE} color="#0B1410" backgroundColor="#FFFFFF" />
                <AppText weight="bold" style={styles.countdown}>Diperbarui dalam {seconds} dtk</AppText>
                <AppText variant="caption" style={styles.center}>
                  Tampilkan di layar yang terlihat peserta. QR berganti otomatis, jadi foto lama tidak berlaku.
                </AppText>
              </>
            ) : loading ? (
              <ActivityIndicator color={Colors.primary} size="large" />
            ) : (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons name="qrcode-remove" size={44} color={Colors.textSecondary} />
                <AppText weight="bold" style={styles.center}>QR tidak tersedia</AppText>
                <AppText variant="caption" style={styles.center}>{qrError}</AppText>
              </View>
            )}
          </View>

          <View style={styles.attendHeader}>
            <AppText weight="bold" style={styles.attendTitle}>Sudah hadir</AppText>
            <AppText weight="bold" style={styles.attendCount}>{attendees.length}</AppText>
          </View>

          {attendees.length === 0 ? (
            <AppText variant="caption" style={styles.center}>Belum ada yang absen.</AppText>
          ) : (
            attendees.map((a, i) => (
              <View key={a.id} style={styles.attendeeRow}>
                <AppText weight="bold" style={styles.index}>{i + 1}</AppText>
                <View style={styles.flex}>
                  <AppText weight="bold">{a.nama}</AppText>
                  <AppText variant="caption">
                    {a.nim}
                    {a.distanceM != null ? ` · ${Math.round(a.distanceM)} m dari titik gedung` : ''}
                  </AppText>
                </View>
                <AppText variant="caption">{formatClock(a.scannedAt)}</AppText>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 18, lineHeight: 24 },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    ...Shadow.soft,
  },
  scroll: { paddingHorizontal: 20, gap: 12 },
  qrCard: {
    alignItems: 'center',
    gap: 12,
    minHeight: 330,
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: 20,
    ...Shadow.soft,
  },
  countdown: { color: Colors.primary, fontSize: 15 },
  errorBox: { alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  attendHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  attendTitle: { fontSize: 16 },
  attendCount: {
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  attendeeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 12,
  },
  index: { width: 22, textAlign: 'center', color: Colors.textSecondary },
});
