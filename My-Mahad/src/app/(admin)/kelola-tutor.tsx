import React, { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, FlatList, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Chip, ErrorBox } from '../../components/atoms/AdminUI';
import { AdminTutorCard } from '../../components/molecules/AdminTutorCard';
import { AdminTutorDetail } from '../../components/organisms/AdminTutorDetail';
import { AdminTutorFormModal } from '../../components/organisms/AdminTutorFormModal';
import { C } from '../../constants/kelola-tutor-theme';
import { useTutorList } from '../../hooks/use-kelola-tutor';
import { deleteTutor, type Tutor, type TutorListItem } from '../../services/kelola-tutor-service';
import { confirm, errMsg, toast } from '../../utils/notify';

export default function KelolaTutorScreen() {
  const t = useTutorList(10);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formTutor, setFormTutor] = useState<Tutor | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!selectedId) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      backToList();
      return true;
    });
    return () => sub.remove();
  }, [selectedId]);

  function backToList() {
    setSelectedId(null);
    t.reload();
  }

  function openForm(tutor: Tutor | null) {
    setFormTutor(tutor);
    setFormOpen(true);
  }

  async function onDelete(item: TutorListItem) {
    const ok = await confirm(
      'Hapus tutor?',
      `"${item.nama}" beserta seluruh jadwalnya akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
    );
    if (!ok) return;
    try {
      await deleteTutor(item.id);
      toast.success('Tutor berhasil dihapus');
      t.reload();
    } catch (e) {
      toast.error(errMsg(e));
    }
  }

  return (
    <View style={s.container}>
      {selectedId ? (
        <AdminTutorDetail
          tutorId={selectedId}
          version={version}
          onBack={backToList}
          onEdit={(tutor) => openForm(tutor)}
          onDeleted={backToList}
        />
      ) : (
        <>
          <View style={s.top}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Kelola Tutor</Text>
              <Text style={s.sub}>{t.total} tutor terdaftar</Text>
            </View>
            <Button title="+ Tambah Tutor" onPress={() => openForm(null)} />
          </View>

          <TextInput
            value={t.search}
            onChangeText={t.setSearch}
            placeholder="Cari nama atau email…"
            placeholderTextColor={C.muted}
            autoCapitalize="none"
            style={s.search}
          />

          <View style={s.chips}>
            <Chip label="Semua" active={t.status === 'semua'} onPress={() => t.setStatus('semua')} />
            <Chip label="Aktif" active={t.status === 'aktif'} onPress={() => t.setStatus('aktif')} />
            <Chip label="Nonaktif" active={t.status === 'nonaktif'} onPress={() => t.setStatus('nonaktif')} />
          </View>

          {t.error ? (
            <ErrorBox message={t.error} onRetry={t.reload} />
          ) : (
            <FlatList
              data={t.items}
              keyExtractor={(i) => i.id}
              contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
              refreshControl={<RefreshControl refreshing={t.refreshing} onRefresh={t.refresh} tintColor={C.primary} />}
              renderItem={({ item }) => (
                <AdminTutorCard
                  item={item}
                  onPress={() => setSelectedId(item.id)}
                  onEdit={() => openForm(item)}
                  onDelete={() => onDelete(item)}
                />
              )}
              ListEmptyComponent={
                t.loading ? (
                  <ActivityIndicator style={{ marginTop: 40 }} color={C.primary} />
                ) : (
                  <Text style={s.empty}>
                    {t.search || t.status !== 'semua' ? 'Tidak ada tutor yang cocok dengan filter.' : 'Belum ada tutor.'}
                  </Text>
                )
              }
            />
          )}

          <View style={s.pager}>
            <Button title="‹ Sebelumnya" variant="outline" disabled={t.page <= 1 || t.loading} onPress={() => t.setPage(t.page - 1)} />
            <Text style={{ color: C.muted }}>{t.page} / {t.totalPages}</Text>
            <Button title="Berikutnya ›" variant="outline" disabled={t.page >= t.totalPages || t.loading} onPress={() => t.setPage(t.page + 1)} />
          </View>
        </>
      )}

      <AdminTutorFormModal
        visible={formOpen}
        tutor={formTutor}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          t.reload();
          setVersion((v) => v + 1);
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', padding: 16, paddingTop: 24, paddingBottom: 12, gap: 12 },
  title: { fontSize: 22, fontWeight: '800', color: C.text },
  sub: { fontSize: 13, color: C.muted, marginTop: 2 },
  search: {
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    backgroundColor: C.card,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: C.text,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40, fontSize: 14 },
  pager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: C.border,
    backgroundColor: C.card,
  },
});