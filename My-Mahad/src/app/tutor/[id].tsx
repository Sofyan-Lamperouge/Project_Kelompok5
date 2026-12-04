import React, { useCallback } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import { Radius, Shadow } from '../../styles/tokens';
import { HARI_LABEL } from '../../data/tutors';
import { useTutorDetail } from '../../hooks/use-tutor-detail';
import { getInitials } from '../../utils/get-initials';
import { AppText } from '../../components/atoms/AppText';
import { StatusChip } from '../../components/atoms/StatusChip';
import { EmptyState } from '../../components/molecules/EmptyState';
import { ErrorBanner } from '../../components/molecules/ErrorBanner';
import { ScreenHeader } from '../../components/molecules/ScreenHeader';
import { SectionHeader } from '../../components/molecules/SectionHeader';
import { TutorScheduleItem } from '../../components/molecules/TutorScheduleItem';
import { RequireAuth } from '../../components/organisms/RequireAuth';

export default function TutorDetailScreen() {
  return (
    <RequireAuth role="mahasiswa">
      <TutorDetailContent />
    </RequireAuth>
  );
}

function TutorDetailContent() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tutor, today, loading, error, reload } = useTutorDetail(id);

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/tutor');
  }, [router]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Detail Tutor" onBack={goBack} />

        <View style={styles.stack}>
          {loading ? (
            <View style={styles.loadingCard}>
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

          {!loading && !error && !tutor ? (
            <EmptyState
              iconName="account-off-outline"
              title="Tutor tidak ditemukan"
              message="Data tutor ini tidak tersedia atau sudah tidak aktif."
            />
          ) : null}

          {tutor ? (
            <>
              {/* ---- Profil ---- */}
              <View style={styles.profile}>
                <View style={styles.avatar}>
                  <AppText weight="bold" style={styles.avatarText}>{getInitials(tutor.nama)}</AppText>
                </View>
                <AppText weight="bold" style={styles.name}>{tutor.nama}</AppText>
                <StatusChip label="Pembimbing Mahad" tone="warning" />
              </View>

              {/* ---- Jadwal mengajar ---- */}
              <View>
                <SectionHeader title="Jadwal Mengajar" />
                <AppText variant="caption" style={styles.sectionNote}>Jadwal rutin setiap pekan</AppText>
              </View>

              {tutor.jadwal.length === 0 ? (
                <EmptyState
                  iconName="calendar-blank-outline"
                  title="Jadwal belum tersedia"
                  message="Tutor ini belum memiliki jadwal mengajar."
                />
              ) : (
                tutor.jadwal.map((j) => (
                  <TutorScheduleItem
                    key={j.id}
                    hariLabel={HARI_LABEL[j.hari] ?? `Hari ${j.hari}`}
                    kegiatan={j.kegiatan}
                    mulai={j.mulai}
                    selesai={j.selesai}
                    isToday={j.hari === today}
                  />
                ))
              )}

              <View style={styles.note}>
                <MaterialCommunityIcons name="information-outline" size={16} color={Colors.primary} />
                <AppText variant="caption" style={styles.noteText}>
                  Jadwal dapat berubah sesuai kebijakan pengurus Mahad.
                </AppText>
              </View>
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
  center: { textAlign: 'center' },
  loadingCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 10,
    ...Shadow.soft,
  },
  profile: {
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    paddingVertical: 24,
    paddingHorizontal: 16,
    ...Shadow.soft,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: Colors.primary, fontSize: 28 },
  name: { fontSize: 18, lineHeight: 24, textAlign: 'center', marginTop: 4 },
  sectionNote: { marginTop: -8 },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  noteText: { flex: 1, color: Colors.primary },
});