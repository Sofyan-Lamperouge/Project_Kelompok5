import React, { useCallback } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../styles/colors';
import { Radius, Shadow } from '../styles/tokens';
import { HARI_LABEL } from '../data/tutors';
import { useTutors } from '../hooks/use-tutors';
import { getInitials } from '../utils/get-initials';
import { AppText } from '../components/atoms/AppText';
import { EmptyState } from '../components/molecules/EmptyState';
import { ErrorBanner } from '../components/molecules/ErrorBanner';
import { ScreenHeader } from '../components/molecules/ScreenHeader';
import { SectionHeader } from '../components/molecules/SectionHeader';
import { RequireAuth } from '../components/organisms/RequireAuth';

export default function TutorScreen() {
  return (
    <RequireAuth role="mahasiswa">
      <TutorContent />
    </RequireAuth>
  );
}

function TutorContent() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { tutors, today, todayItems, loading, refreshing, error, reload, refresh } = useTutors();

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/beranda');
  }, [router]);

  const showList = !loading && !error && tutors.length > 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={Colors.primary} colors={[Colors.primary]} />}
      >
        <ScreenHeader title="Info Tutor" onBack={goBack} />

        <View style={styles.stack}>
          {loading ? (
            <View style={styles.card}>
              <ActivityIndicator color={Colors.primary} />
              <AppText variant="caption" style={styles.center}>Memuat data tutor…</AppText>
            </View>
          ) : null}

          {error ? (
            <ErrorBanner
              title="Data tutor belum bisa dimuat"
              message={error}
              actionLabel="Coba lagi"
              onPressAction={() => void reload()}
            />
          ) : null}

          {!loading && !error && tutors.length === 0 ? (
            <EmptyState
              iconName="account-tie"
              title="Belum ada data tutor"
              message="Informasi pembimbing dan jadwalnya akan tampil di sini setelah ditambahkan oleh admin."
            />
          ) : null}

          {showList ? (
            <>
              {/* ---- Jadwal hari ini ---- */}
              <SectionHeader title="Jadwal Hari Ini" overline={HARI_LABEL[today]} />
              {todayItems.length === 0 ? (
                <View style={styles.card}>
                  <AppText variant="caption">Tidak ada kegiatan terjadwal hari ini.</AppText>
                </View>
              ) : (
                todayItems.map((item) => (
                  <View key={item.id} style={styles.todayRow}>
                    <View style={styles.timeBadge}>
                      <AppText weight="bold" style={styles.timeText}>{item.mulai}</AppText>
                      <AppText variant="caption" style={styles.timeEnd}>{item.selesai}</AppText>
                    </View>
                    <View style={styles.flex}>
                      <AppText weight="bold">{item.kegiatan || 'Kegiatan'}</AppText>
                      <AppText variant="caption">{item.tutor}</AppText>
                    </View>
                  </View>
                ))
              )}

              {/* ---- Daftar tutor ---- */}
              <SectionHeader title="Daftar Tutor" overline={`${tutors.length} pembimbing`} />
              {tutors.map((tutor) => (
                <View key={tutor.id} style={styles.card}>
                  <View style={styles.tutorHead}>
                    <View style={styles.avatar}>
                      <AppText weight="bold" style={styles.avatarText}>{getInitials(tutor.nama)}</AppText>
                    </View>
                    <View style={styles.flex}>
                      <AppText weight="bold" style={styles.tutorName}>{tutor.nama}</AppText>
                      <AppText variant="caption">
                        {tutor.jadwal.length > 0 ? `${tutor.jadwal.length} jadwal per pekan` : 'Jadwal belum tersedia'}
                      </AppText>
                    </View>
                  </View>

                  {tutor.jadwal.map((j) => {
                    const isToday = j.hari === today;
                    return (
                      <View key={j.id} style={[styles.scheduleRow, isToday && styles.scheduleToday]}>
                        <MaterialCommunityIcons
                          name={isToday ? 'calendar-check' : 'calendar-blank-outline'}
                          size={18}
                          color={isToday ? Colors.primary : Colors.textSecondary}
                        />
                        <View style={styles.flex}>
                          <AppText weight="bold" style={styles.scheduleDay}>
                            {HARI_LABEL[j.hari] ?? `Hari ${j.hari}`} · {j.mulai} – {j.selesai}
                          </AppText>
                          {j.kegiatan ? <AppText variant="caption">{j.kegiatan}</AppText> : null}
                        </View>
                        {isToday ? <AppText variant="overline" style={styles.todayTag}>Hari ini</AppText> : null}
                      </View>
                    );
                  })}
                </View>
              ))}
            </>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  stack: { marginTop: 18, gap: 14 },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 10,
    ...Shadow.soft,
  },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 14,
    ...Shadow.soft,
  },
  timeBadge: {
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  timeText: { color: Colors.primary, fontSize: 14 },
  timeEnd: { color: Colors.primary },
  tutorHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Colors.primary, fontSize: 16 },
  tutorName: { fontSize: 16 },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: Colors.surface,
  },
  scheduleToday: { backgroundColor: Colors.primaryLight },
  scheduleDay: { fontSize: 13 },
  todayTag: { color: Colors.primary },
});
