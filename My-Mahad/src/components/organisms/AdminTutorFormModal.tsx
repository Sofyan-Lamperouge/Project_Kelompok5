import React, { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { C } from '../../constants/kelola-tutor-theme'
import {
  createTutor,
  removeTutorPhoto,
  updateTutor,
  uploadTutorPhoto,
  type Tutor,
  type TutorInput,
} from '../../services/kelola-tutor-service'
import { validateTutor, type FieldErrors } from '../../utils/kelola-tutor-validation'
import { errMsg, toast } from '../../utils/notify'
import { Button, Chip, TutorAvatar } from '../atoms/AdminUI'
import { AdminFormField } from '../molecules/AdminFormField'

interface Props {
  visible: boolean
  tutor: Tutor | null // null = mode tambah
  onClose: () => void
  onSaved: () => void
}

const EMPTY: TutorInput = {
  nama: '', email: '', no_hp: '', alamat: '', foto_url: null, spesialisasi: '', bio: '', status: 'aktif',
}

export function AdminTutorFormModal({ visible, tutor, onClose, onSaved }: Props) {
  const [v, setV] = useState<TutorInput>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors<TutorInput>>({})
  const [localUri, setLocalUri] = useState<string | null>(null) // foto baru, belum diupload
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!visible) return
    setErrors({})
    setLocalUri(null)
    setV(
      tutor
        ? {
            nama: tutor.nama,
            email: tutor.email,
            no_hp: tutor.no_hp ?? '',
            alamat: tutor.alamat ?? '',
            foto_url: tutor.foto_url,
            spesialisasi: tutor.spesialisasi ?? '',
            bio: tutor.bio ?? '',
            status: tutor.status,
          }
        : EMPTY
    )
  }, [visible, tutor])

  const set = <K extends keyof TutorInput>(k: K, val: TutorInput[K]) => setV((p) => ({ ...p, [k]: val }))

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) return toast.error('Izin akses galeri diperlukan untuk memilih foto')
    const res = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 })
    if (!res.canceled) setLocalUri(res.assets[0].uri)
  }

  function removePhoto() {
    setLocalUri(null)
    set('foto_url', null)
  }

  async function submit() {
    const errs = validateTutor(v)
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSaving(true)
    let uploaded: string | null = null
    try {
      let foto_url = v.foto_url
      if (localUri) {
        uploaded = await uploadTutorPhoto(localUri)
        foto_url = uploaded
      }
      const payload = { ...v, foto_url }
      if (tutor) await updateTutor(tutor.id, payload)
      else await createTutor(payload)

      toast.success(tutor ? 'Data tutor diperbarui' : 'Tutor berhasil ditambahkan')
      onSaved()
      onClose()
    } catch (e) {
      if (uploaded) await removeTutorPhoto(uploaded).catch(() => {}) // rollback upload
      toast.error(errMsg(e))
    } finally {
      setSaving(false)
    }
  }

  const preview = localUri ?? v.foto_url

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.overlay}>
        <View style={s.sheet}>
          <Text style={s.title}>{tutor ? 'Edit Tutor' : 'Tambah Tutor'}</Text>

          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={s.photoRow}>
              <TutorAvatar nama={v.nama || 'T'} uri={preview} size={80} />
              <View style={{ marginLeft: 16, gap: 8 }}>
                <Button title={preview ? 'Ganti foto' : 'Pilih foto'} variant="outline" onPress={pickPhoto} style={{ minHeight: 38 }} />
                {!!preview && (
                  <Pressable onPress={removePhoto}>
                    <Text style={{ color: C.danger, fontWeight: '600' }}>Hapus foto</Text>
                  </Pressable>
                )}
              </View>
            </View>

            <AdminFormField label="Nama" required value={v.nama} onChangeText={(t) => set('nama', t)} error={errors.nama} />
            <AdminFormField
              label="Email" required value={v.email} onChangeText={(t) => set('email', t)}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false} error={errors.email}
            />
            <AdminFormField
              label="No. HP" required value={v.no_hp} onChangeText={(t) => set('no_hp', t)}
              keyboardType="phone-pad" placeholder="081234567890" error={errors.no_hp}
            />
            <AdminFormField
              label="Spesialisasi / Mapel" required value={v.spesialisasi}
              onChangeText={(t) => set('spesialisasi', t)} error={errors.spesialisasi}
            />
            <AdminFormField label="Alamat" multiline value={v.alamat} onChangeText={(t) => set('alamat', t)} error={errors.alamat} />
            <AdminFormField
              label={`Bio (${v.bio.length}/500)`} multiline value={v.bio}
              onChangeText={(t) => set('bio', t)} error={errors.bio}
            />

            <Text style={s.label}>Status *</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              <Chip label="Aktif" active={v.status === 'aktif'} onPress={() => set('status', 'aktif')} />
              <Chip label="Nonaktif" active={v.status === 'nonaktif'} onPress={() => set('status', 'nonaktif')} />
            </View>
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Button title="Batal" variant="outline" onPress={onClose} disabled={saving} style={{ flex: 1 }} />
            <Button title={tutor ? 'Simpan Perubahan' : 'Simpan Tutor'} onPress={submit} loading={saving} style={{ flex: 1 }} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '92%' },
  title: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 14 },
  photoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: C.text, marginBottom: 6 },
})