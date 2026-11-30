import React, { useRef } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRIMARY = '#0A704A';

export default function AbsensiScreen() {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const hasScanned = useRef(false);
  const hasCameraPermission = permission?.granted === true;

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (hasScanned.current) return;

    hasScanned.current = true;
    Alert.alert('QR Code berhasil dipindai', data, [
      { text: 'OK', onPress: () => { hasScanned.current = false; } },
    ]);
  };

  return (
    <View style={styles.container}>
      {hasCameraPermission ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={handleBarcodeScanned}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.cameraPlaceholder]} />
      )}

      <View
        style={[
          styles.overlay,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View style={styles.heading}>
          <Text style={styles.title}>Absensi QR</Text>
          <Text style={styles.subtitle}>Arahkan kamera ke kode QR untuk memindainya.</Text>
        </View>

        {hasCameraPermission ? (
          <View style={styles.scanGuide}>
            <View style={styles.frame} />
            <Text style={styles.hint}>Posisikan QR di dalam bingkai</Text>
          </View>
        ) : (
          <View style={styles.permissionCard}>
            <Text style={styles.permissionTitle}>Izin kamera diperlukan</Text>
            <Text style={styles.permissionText}>
              Izinkan akses kamera agar aplikasi dapat memindai kode QR absensi.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                permission?.canAskAgain === false
                  ? void Linking.openSettings()
                  : void requestPermission()
              }
              style={styles.permissionButton}
            >
              <Text style={styles.permissionButtonText}>
                {permission?.canAskAgain === false ? 'Buka Pengaturan' : 'Izinkan Kamera'}
              </Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footer}>Pemindai hanya membaca QR Code.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07130E' },
  cameraPlaceholder: { backgroundColor: '#07130E' },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
  },
  heading: { alignItems: 'center', gap: 8 },
  title: { color: '#FFFFFF', fontSize: 26, fontWeight: '700' },
  subtitle: { color: '#E5F3EC', fontSize: 14, textAlign: 'center' },
  scanGuide: { alignItems: 'center', gap: 20 },
  frame: {
    width: 260,
    height: 260,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(10, 112, 74, 0.08)',
  },
  hint: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  permissionCard: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  permissionTitle: { color: '#17211C', fontSize: 18, fontWeight: '700' },
  permissionText: { color: '#5D6A63', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  permissionButton: {
    marginTop: 4,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    paddingHorizontal: 22,
    paddingVertical: 13,
  },
  permissionButtonText: { color: '#FFFFFF', fontWeight: '700' },
  footer: { color: '#E5F3EC', fontSize: 12 },
});
