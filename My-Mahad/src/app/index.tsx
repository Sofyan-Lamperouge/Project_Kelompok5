import { StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Colors } from '../styles/colors';
import { useAuth } from '../context/AuthContext';
import { AppButton } from '../components/atoms/AppButton';
import { AppText } from '../components/atoms/AppText';

export default function Index() {
  const { session, pending, loading, restoreError, retryRestore } = useAuth();

  // Tunggu pemulihan sesi tersimpan agar tidak "berkedip" ke halaman login.
  if (loading) return null;

  // Sesi tersimpan ada, tetapi server tidak terjangkau: jangan logout, beri kesempatan mencoba lagi.
  if (restoreError) {
    return (
      <View style={styles.center}>
        <AppText weight="bold" style={styles.title}>Tidak dapat terhubung</AppText>
        <AppText variant="caption" style={styles.message}>
          Periksa koneksi internet Anda, lalu coba lagi. Anda tidak perlu login ulang.
        </AppText>
        <AppButton label="Coba lagi" onPress={() => void retryRestore()} />
      </View>
    );
  }

  if (session) {
    return <Redirect href={session.role === 'admin' ? '/(admin)/dashboard' : '/(tabs)/beranda'} />;
  }
  // Login Google berhasil tetapi NIM & nama belum diisi
  if (pending) return <Redirect href="/(auth)/lengkapi-data" />;

  return <Redirect href="/(auth)/login" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 32,
    backgroundColor: Colors.surface,
  },
  title: { fontSize: 18, color: Colors.textPrimary },
  message: { textAlign: 'center', marginBottom: 8 },
});
