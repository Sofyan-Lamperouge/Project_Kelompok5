import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AdminSession, Attendee } from '../../data/absen';
import { useKelolaAbsensi } from '../../hooks/use-kelola-absensi';
import { fetchAttendees } from '../../services/attendance-admin-service';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { formatClock, formatDateTime } from '../../utils/format-time';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { EmptyState } from '../../components/molecules/EmptyState';
import { ErrorBanner } from '../../components/molecules/ErrorBanner';
import { SectionHeader } from '../../components/molecules/SectionHeader';
import { AdminPageShell } from '../../components/organisms/AdminPageShell';

export default function RekapAbsensiScreen() {
  const h = useKelolaAbsensi();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [attendeesError, setAttendeesError] = useState<string | null>(null);
  const [attendeesRetry, setAttendeesRetry] = useState(0);

  useEffect(() => {
    if (!selectedSessionId) {
      setAttendees([]);
      setAttendeesError(null);
      return;
    }

    let active = true;
    setAttendees([]);
    setAttendeesError(null);
    setAttendeesLoading(true);

    void fetchAttendees(selectedSessionId)
      .then((result) => {
        if (active) setAttendees(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setAttendeesError(error instanceof Error ? error.message : 'Gagal memuat daftar kehadiran.');
        }
      })
      .finally(() => {
        if (active) setAttendeesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedSessionId, attendeesRetry]);

  const todayKey = new Date().toDateString();
  const todaySessions = h.sessions.filter((session) => new Date(session.mulai).toDateString() === todayKey);
  const recentSessions = h.sessions.filter((session) => new Date(session.mulai).toDateString() !== todayKey);
  const totalCheckIns = todaySessions.reduce((total, session) => total + session.hadir, 0);

  const renderSession = (session: AdminSession) => {
    const expanded = selectedSessionId === session.id;

    return (
      <View key={session.id} style={styles.sessionCard}>
        <View style={styles.sessionHeading}>
          <AppText weight="bold" style={styles.sessionTitle}>{session.kegiatan}</AppText>
          <AppText weight="bold" style={styles.attendanceCount}>{session.hadir} hadir</AppText>
        </View>
        <AppText variant="caption">{session.tutor} · {session.gedung}</AppText>
        <AppText variant="caption">
          {formatDateTime(session.mulai)} – {formatClock(session.selesai)}
        </AppText>
        <AppButton
          label={expanded ? 'Tutup daftar kehadiran' : 'Lihat kehadiran'}
          iconName={expanded ? 'chevron-up' : 'account-check-outline'}
          iconPosition="left"
          size="sm"
          onPress={() => setSelectedSessionId(expanded ? null : session.id)}
          style={styles.attendeesButton}
        />

        {expanded ? (
          <View style={styles.attendees}>
            {attendeesLoading ? (
              <ActivityIndicator color={Colors.primary} />
            ) : attendeesError ? (
              <ErrorBanner
                title="Daftar kehadiran belum bisa dimuat"
                message={attendeesError}
                actionLabel="Coba lagi"
                onPressAction={() => setAttendeesRetry((retry) => retry + 1)}
              />
            ) : attendees.length === 0 ? (
              <AppText variant="caption">Belum ada mahasiswa yang absen pada sesi ini.</AppText>
            ) : (
              attendees.map((attendee, index) => (
                <View key={attendee.id} style={styles.attendeeRow}>
                  <AppText weight="bold" style={styles.attendeeIndex}>{index + 1}</AppText>
                  <View style={styles.attendeeInfo}>
                    <AppText weight="bold">{attendee.nama}</AppText>
                    <AppText variant="caption">
                      {attendee.nim}
                      {attendee.distanceM != null
                        ? ` · ${Math.round(attendee.distanceM)} m dari gedung`
                        : ''}
                    </AppText>
                  </View>
                  <AppText variant="caption">{formatClock(attendee.scannedAt)}</AppText>
                </View>
              ))
            )}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <AdminPageShell
      title="Rekap Absensi"
      subtitle={new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date())}
    >
      <View style={styles.stack}>
        {h.loadError ? (
          <ErrorBanner
            title="Data sesi absensi belum bisa dimuat"
            message={h.loadError}
            actionLabel="Coba lagi"
            onPressAction={() => void h.reload()}
          />
        ) : null}

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <AppText variant="caption">Sesi hari ini</AppText>
            <AppText weight="bold" style={styles.summaryValue}>
              {h.loading && h.sessions.length === 0 ? '—' : todaySessions.length}
            </AppText>
          </View>
          <View style={styles.summaryCard}>
            <AppText variant="caption">Total presensi</AppText>
            <AppText weight="bold" style={styles.summaryValue}>
              {h.loading && h.sessions.length === 0 ? '—' : totalCheckIns}
            </AppText>
          </View>
        </View>

        <SectionHeader title="Sesi Hari Ini" />
        {h.loading && h.sessions.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator color={Colors.primary} size="large" />
          </View>
        ) : todaySessions.length === 0 ? (
          <EmptyState
            iconName="qrcode-scan"
            title="Belum ada sesi hari ini"
            message="Sesi absensi yang dibuat hari ini akan muncul di sini."
          />
        ) : (
          todaySessions.map(renderSession)
        )}

        {recentSessions.length > 0 ? (
          <>
            <SectionHeader title="Sesi Sebelumnya" />
            {recentSessions.map(renderSession)}
          </>
        ) : null}
      </View>
    </AdminPageShell>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  loading: { paddingVertical: 36, alignItems: 'center' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  summaryCard: {
    flex: 1,
    gap: 6,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    ...Shadow.soft,
  },
  summaryValue: { color: Colors.primary, fontSize: 24 },
  sessionCard: {
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    ...Shadow.soft,
  },
  sessionHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  sessionTitle: { flex: 1, fontSize: 16 },
  attendanceCount: {
    color: Colors.primary,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
    fontSize: 12,
  },
  attendeesButton: { alignSelf: 'flex-start', marginTop: 4 },
  attendees: { gap: 10, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 12 },
  attendeeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  attendeeIndex: { width: 24, textAlign: 'center', color: Colors.textSecondary },
  attendeeInfo: { flex: 1 },
});
