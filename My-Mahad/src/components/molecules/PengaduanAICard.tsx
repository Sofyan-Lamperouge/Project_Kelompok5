import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';
import type { useAIPengaduan } from '../../hooks/use-ai-pengaduan';

interface Props {
  description: string;
  selectedCategory: string;
  ai: ReturnType<typeof useAIPengaduan>;
  disabled: boolean;
  onAnalyze: () => Promise<unknown>;
  onApply: () => void;
}

export default function PengaduanAICard({ description, selectedCategory, ai, disabled, onAnalyze, onApply }: Props) {
  const result = ai.isResultCurrent(description) ? ai.result : null;
  const blocked = disabled || ai.isLoading || !description.trim();
  const applied = result !== null && selectedCategory === result.jenis.label;

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <MaterialCommunityIcons name="creation" size={22} color={Colors.primary} />
        <Text style={styles.title}>Asisten AI Pengaduan</Text>
      </View>
      <Text style={styles.body}>Analisis deskripsi untuk mendapatkan rekomendasi jenis fasilitas. Kamu tetap dapat memilih jenis secara manual.</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: blocked, busy: ai.isLoading }} disabled={blocked} onPress={() => { void onAnalyze(); }} style={[styles.button, blocked && styles.disabled]}>
        {ai.isLoading ? <ActivityIndicator color="#FFFFFF" /> : <MaterialCommunityIcons name="creation" size={18} color="#FFFFFF" />}
        <Text style={styles.buttonText}>{ai.isLoading ? 'Menganalisis...' : result ? 'Analisis ulang' : 'Analisis dengan AI'}</Text>
      </Pressable>
      {ai.isError && <Text accessibilityLiveRegion="polite" style={styles.warning}>{ai.error}</Text>}
      {ai.isEmpty && <Text accessibilityLiveRegion="polite" style={styles.warning}>AI belum mengenali deskripsi ini. Pilih jenis secara manual.</Text>}
      {result && (
        <View style={styles.result} accessibilityLiveRegion="polite">
          <Text style={styles.body}>Rekomendasi jenis fasilitas</Text>
          <Text style={styles.category}>{result.jenis.label}</Text>
          <Text style={styles.body}>Confidence model: {Math.round(result.jenis.confidence * 100)}%</Text>
          {!ai.isJenisConfident && <Text style={styles.warning}>Confidence rendah. Periksa kembali rekomendasi ini.</Text>}
          <Pressable accessibilityRole="button" disabled={disabled || ai.isLoading || applied} accessibilityState={{ disabled: disabled || ai.isLoading || applied }} onPress={onApply} style={[styles.apply, (disabled || ai.isLoading) && styles.disabled]}>
            <Text style={styles.applyText}>{applied ? 'Jenis sudah dipilih' : 'Gunakan rekomendasi'}</Text>
          </Pressable>
          {result.jenis.label === 'Lainnya' && <Text style={styles.body}>Isi nama fasilitas lainnya jika memilih kategori Lainnya.</Text>}
        </View>
      )}
      <Text style={styles.safety}>Jika ada bahaya langsung, segera hubungi petugas asrama. Jangan menunggu hasil AI.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.primaryLight, borderColor: Colors.border, borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 18, gap: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: Colors.primaryDark, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  body: { color: Colors.textSecondary, fontSize: 13, lineHeight: 19 },
  button: { backgroundColor: Colors.primary, borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  disabled: { opacity: 0.5 },
  result: { backgroundColor: Colors.card, borderRadius: 10, padding: 12, gap: 7 },
  category: { color: Colors.primaryDark, fontSize: 18, fontWeight: '700' },
  apply: { borderColor: Colors.primary, borderWidth: 1, borderRadius: 8, padding: 10, alignItems: 'center' },
  applyText: { color: Colors.primaryDark, fontWeight: '600', fontSize: 13 },
  warning: { color: '#92400E', fontSize: 13, lineHeight: 19 },
  safety: { color: Colors.textPrimary, fontSize: 12, lineHeight: 18 },
});
