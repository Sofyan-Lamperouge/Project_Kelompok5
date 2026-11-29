import React, { useEffect, useRef } from 'react';
import { Linking, Modal, Pressable, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../styles/colors';
import { Radius } from '../../styles/tokens';
import { AppButton } from '../atoms/AppButton';
import { AppText } from '../atoms/AppText';

interface QrScannerModalProps {
  visible: boolean;
  onClose: () => void;
  /** Dipanggil sekali dengan isi QR yang terbaca. */
  onScanned: (data: string) => void;
}

const FRAME = 240;

/** Pemindai QR memakai kamera belakang. Meminta izin kamera saat dibuka. */
export function QrScannerModal({ visible, onClose, onScanned }: QrScannerModalProps) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const handled = useRef(false);

  // Setiap dibuka, izinkan satu hasil scan baru.
  useEffect(() => {
    if (visible) handled.current = false;
  }, [visible]);

  useEffect(() => {
    if (visible && permission && !permission.granted && permission.canAskAgain) {
      void requestPermission();
    }
  }, [visible, permission, requestPermission]);

  const handleScan = ({ data }: { data: string }) => {
    if (handled.current) return; // kamera bisa memanggil berkali-kali untuk QR yang sama
    handled.current = true;
    onScanned(data);
  };

  const granted = permission?.granted === true;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.container}>
        {granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleScan}
          />
        ) : null}

        <View style={[styles.overlay, { paddingTop: insets.top + 72, paddingBottom: insets.bottom + 32 }]}>
          {granted ? (
            <View style={styles.center}>
              <View style={styles.frame} />
              <AppText weight="bold" style={styles.hint}>Arahkan kamera ke QR absen</AppText>
              <AppText variant="caption" style={styles.note}>QR di layar admin berganti tiap 30 detik.</AppText>
            </View>
          ) : (
            <View style={styles.center}>
              <MaterialCommunityIcons name="camera-off-outline" size={56} color={Colors.accentLight} />
              <AppText weight="bold" style={styles.hint}>Izin kamera diperlukan</AppText>
              <AppText variant="caption" style={styles.note}>Kamera dipakai hanya untuk memindai QR absen.</AppText>
              <View style={styles.permissionButton}>
                <AppButton
                  label={permission?.canAskAgain === false ? 'Buka Pengaturan' : 'Izinkan Kamera'}
                  onPress={() =>
                    permission?.canAskAgain === false ? void Linking.openSettings() : void requestPermission()
                  }
                />
              </View>
            </View>
          )}
        </View>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup pemindai"
          hitSlop={12}
          style={[styles.close, { top: insets.top + 12 }]}
        >
          <MaterialCommunityIcons name="close" size={24} color={Colors.textLight} />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1410' },
  overlay: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: FRAME,
    height: FRAME,
    borderRadius: Radius.lg,
    borderWidth: 3,
    borderColor: Colors.accentLight,
  },
  hint: { color: Colors.textLight, marginTop: 22, textAlign: 'center' },
  note: { color: Colors.textLight, opacity: 0.8, marginTop: 6, textAlign: 'center' },
  permissionButton: { marginTop: 20 },
  close: {
    position: 'absolute',
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
});
