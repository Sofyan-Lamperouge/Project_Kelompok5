import React, { useCallback } from 'react';
import { ActivityIndicator, Keyboard, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../styles/colors';
import { Radius, Shadow } from '../styles/tokens';
import { HARI_LABEL } from '../data/tutors';
import { useTutors } from '../hooks/use-tutors';
import { AppInput } from '../components/atoms/AppInput';
import { AppText } from '../components/atoms/AppText';
import { EmptyState } from '../components/molecules/EmptyState';
import { ErrorBanner } from '../components/molecules/ErrorBanner';
import { ScreenHeader } from '../components/molecules/ScreenHeader';
import { SectionHeader } from '../components/molecules/SectionHeader';
import { TutorListItem } from '../components/molecules/TutorListItem';
import { TutorTodayItem } from '../components/molecules/TutorTodayItem';
import { RequireAuth } from '../components/organisms/RequireAuth';
import { TutorSummaryCard } from '../components/organisms/TutorSummaryCard';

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
  const { tutors, filteredTutors, query, setQuery, today, todayItems, loading, refreshing, error, reload, refresh } =
    useTutors();

  const goBack = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/beranda');
  }, [router]);

  const openDetail = useCallback(
    (id: string) => router.push({ pathname: '/tutor/[id]', params: { id } }),
    [router],
  );

  const showContent = !loading && !error && tutors.length > 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={Colors.primary} colors={[Colors.primary]} />
        }
      >
        <ScreenHeader title="Info Tutor" onBack={goBack} />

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

          {!loading && !error && tutors.length === 0 ? (
            <EmptyState
              iconName="account-tie"
              title="Belum ada data tutor"
              message="Informasi pembimbing dan jadwalnya akan tampil di sini setelah ditambahkan oleh admin."
            />
          ) : null}

          {showContent ? (
            <>
              <TutorSummaryCard tutorCount={tutors.length} todayCount={todayItems.length} />

              {/* ---- Jadwal hari ini ---- */}
              <SectionHeader title="Jadwal Hari Ini" overline={HARI_LABEL[today]} />
              {todayItems.length === 0 ? (
                <View style={styles.infoCard}>
                  <AppText variant="caption" style={styles.center}>Tidak ada kegiatan terjadwal hari ini.</AppText>
                </View>
              ) : (
                todayItems.map((item) => (
                  <TutorTodayItem
                    key={item.id}
                    mulai={item.mulai}
                    selesai={item.selesai}
                    kegiatan={item.kegiatan}
                    tutor={item.tutor}
                  />
                ))
              )}

              {/* ---- Daftar tutor ---- */}
              <SectionHeader title="Daftar Tutor" overline={`${tutors.length} pembimbing`} />
              <AppInput
                iconName="magnify"
                placeholder="Cari nama tutor…"
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                onSubmitEditing={Keyboard.dismiss}
                accessibilityLabel="Cari nama tutor"
              />

              {filteredTutors.length === 0 ? (
                <EmptyState
                  iconName="account-search-outline"
                  title="Tutor tidak ditemukan"
                  message={`Tidak ada tutor dengan nama “${query.trim()}”.`}
                />
              ) : (
                filteredTutors.map((tutor) => (
                  <TutorListItem
                    key={tutor.id}
                    nama={tutor.nama}
                    jadwalCount={tutor.jadwal.length}
                    onPress={() => openDetail(tutor.id)}
                  />
                ))
              )}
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
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: 16,
    ...Shadow.soft,
  },
});