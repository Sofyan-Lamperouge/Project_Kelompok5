import type { ScheduleInput, TutorInput } from '../services/kelola-tutor-service'

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HP_RE = /^(\+62|62|0)8\d{8,12}$/
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function validateTutor(v: TutorInput): FieldErrors<TutorInput> {
  const e: FieldErrors<TutorInput> = {}
  if (v.nama.trim().length < 2) e.nama = 'Nama minimal 2 karakter'
  if (!v.email.trim()) e.email = 'Email wajib diisi'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Format email tidak valid'
  if (!v.no_hp.trim()) e.no_hp = 'No. HP wajib diisi'
  else if (!HP_RE.test(v.no_hp.trim())) e.no_hp = 'Format no. HP tidak valid (contoh: 081234567890)'
  if (!v.spesialisasi.trim()) e.spesialisasi = 'Spesialisasi wajib diisi'
  if (v.alamat.length > 255) e.alamat = 'Alamat maksimal 255 karakter'
  if (v.bio.length > 500) e.bio = 'Bio maksimal 500 karakter'
  return e
}

export function validateSchedule(v: ScheduleInput): FieldErrors<ScheduleInput> {
  const e: FieldErrors<ScheduleInput> = {}
  if (!TIME_RE.test(v.jam_mulai)) e.jam_mulai = 'Format HH:MM'
  if (!TIME_RE.test(v.jam_selesai)) e.jam_selesai = 'Format HH:MM'
  if (!e.jam_mulai && !e.jam_selesai && v.jam_selesai <= v.jam_mulai)
    e.jam_selesai = 'Harus setelah jam mulai'
  if (!v.mata_pelajaran.trim()) e.mata_pelajaran = 'Mata pelajaran wajib diisi'
  return e
}