import { supabase } from '../lib/supabase'

/* ============================ TYPES ============================ */

export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'] as const
export type Hari = (typeof HARI)[number]
export type TutorStatus = 'aktif' | 'nonaktif'

export interface Tutor {
  id: string
  nama: string
  email: string
  no_hp: string | null
  alamat: string | null
  foto_url: string | null
  spesialisasi: string | null
  bio: string | null
  status: TutorStatus
  created_at: string
}

export interface TutorListItem extends Tutor {
  jumlah_jadwal: number
}

export interface TutorInput {
  nama: string
  email: string
  no_hp: string
  alamat: string
  foto_url: string | null
  spesialisasi: string
  bio: string
  status: TutorStatus
}

export interface TutorSchedule {
  id: string
  tutor_id: string
  hari: Hari
  jam_mulai: string // "HH:MM:SS" dari Postgres
  jam_selesai: string
  mata_pelajaran: string
  ruangan: string | null
  created_at: string
}

export interface ScheduleInput {
  hari: Hari
  jam_mulai: string // "HH:MM"
  jam_selesai: string
  mata_pelajaran: string
  ruangan: string
}

export interface TutorListParams {
  search: string
  status: TutorStatus | 'semua'
  page: number
  pageSize: number
}

/* ============================ HELPER ============================ */

const T_TUTOR = 'tutors'
const T_SCHEDULE = 'tutor_schedules'
const BUCKET = 'tutor-foto'
const MAX_FOTO = 2 * 1024 * 1024

function fail(err: { code?: string; message: string }): never {
  if (err.code === '23505') throw new Error('Email sudah terdaftar')
  if (err.code === '42501') throw new Error('Anda tidak memiliki izin untuk aksi ini')
  if (err.code === '23514') throw new Error('Data tidak memenuhi aturan database')
  throw new Error(err.message)
}

const blankToNull = (v?: string | null) => (v && v.trim() !== '' ? v.trim() : null)

function tutorPayload(v: TutorInput) {
  return {
    nama: v.nama.trim(),
    email: v.email.trim().toLowerCase(),
    no_hp: v.no_hp.trim(),
    alamat: blankToNull(v.alamat),
    foto_url: v.foto_url,
    spesialisasi: v.spesialisasi.trim(),
    bio: blankToNull(v.bio),
    status: v.status,
  }
}

/* ============================ FOTO ============================ */

export async function uploadTutorPhoto(uri: string): Promise<string> {
  const res = await fetch(uri)
  const buf = await res.arrayBuffer()
  if (buf.byteLength > MAX_FOTO) throw new Error('Ukuran foto maksimal 2 MB')

  const raw = (uri.split('?')[0].split('.').pop() || 'jpg').toLowerCase()
  const ext = raw === 'png' || raw === 'webp' ? raw : 'jpg'
  const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, buf, { contentType, upsert: false })
  if (error) throw new Error(`Gagal upload foto: ${error.message}`)
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

export async function removeTutorPhoto(url: string | null | undefined) {
  if (!url) return
  const marker = `/${BUCKET}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return
  await supabase.storage.from(BUCKET).remove([url.slice(idx + marker.length)])
}

/* ============================ TUTOR ============================ */

export async function fetchTutors({ search, status, page, pageSize }: TutorListParams) {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let q = supabase
    .from(T_TUTOR)
    .select(`*, ${T_SCHEDULE}(count)`, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (status !== 'semua') q = q.eq('status', status)

  const term = search.trim().replace(/[%,()*]/g, '')
  if (term) q = q.or(`nama.ilike.%${term}%,email.ilike.%${term}%`)

  const { data, error, count } = await q
  if (error) fail(error)

  const rows: TutorListItem[] = (data ?? []).map((r: any) => ({
    ...r,
    jumlah_jadwal: r[T_SCHEDULE]?.[0]?.count ?? 0,
  }))
  return { data: rows, total: count ?? 0 }
}

export async function fetchTutor(id: string): Promise<Tutor> {
  const { data, error } = await supabase.from(T_TUTOR).select('*').eq('id', id).single()
  if (error) fail(error)
  return data as Tutor
}

export async function createTutor(input: TutorInput) {
  const { error } = await supabase.from(T_TUTOR).insert(tutorPayload(input))
  if (error) fail(error)
}

export async function updateTutor(id: string, input: TutorInput) {
  const payload = tutorPayload(input)
  const { data: old } = await supabase.from(T_TUTOR).select('foto_url').eq('id', id).maybeSingle()

  const { data, error } = await supabase.from(T_TUTOR).update(payload).eq('id', id).select('id')
  if (error) fail(error)
  if (!data?.length) throw new Error('Tutor tidak ditemukan atau Anda tidak punya izin')

  if (old?.foto_url && old.foto_url !== payload.foto_url) await removeTutorPhoto(old.foto_url).catch(() => {})
}

/** Hard delete. Jadwal ikut terhapus lewat ON DELETE CASCADE. */
export async function deleteTutor(id: string) {
  const { data: old } = await supabase.from(T_TUTOR).select('foto_url').eq('id', id).maybeSingle()
  const { data, error } = await supabase.from(T_TUTOR).delete().eq('id', id).select('id')
  if (error) fail(error)
  if (!data?.length) throw new Error('Tutor tidak ditemukan atau Anda tidak punya izin')
  await removeTutorPhoto(old?.foto_url).catch(() => {})
}

/* ============================ JADWAL ============================ */

export async function fetchSchedules(tutorId: string): Promise<TutorSchedule[]> {
  const { data, error } = await supabase.from(T_SCHEDULE).select('*').eq('tutor_id', tutorId)
  if (error) fail(error)
  return ((data ?? []) as TutorSchedule[]).sort(
    (a, b) => HARI.indexOf(a.hari) - HARI.indexOf(b.hari) || a.jam_mulai.localeCompare(b.jam_mulai)
  )
}

async function assertNoOverlap(tutorId: string, v: ScheduleInput, excludeId?: string) {
  let q = supabase
    .from(T_SCHEDULE)
    .select('mata_pelajaran, jam_mulai, jam_selesai')
    .eq('tutor_id', tutorId)
    .eq('hari', v.hari)
    .lt('jam_mulai', v.jam_selesai) // existing.start < new.end
    .gt('jam_selesai', v.jam_mulai) // existing.end   > new.start
    .limit(1)
  if (excludeId) q = q.neq('id', excludeId)

  const { data, error } = await q
  if (error) fail(error)
  const o = data?.[0]
  if (o)
    throw new Error(
      `Jadwal bentrok dengan "${o.mata_pelajaran}" (${o.jam_mulai.slice(0, 5)}–${o.jam_selesai.slice(0, 5)})`
    )
}

const schedulePayload = (v: ScheduleInput) => ({
  hari: v.hari,
  jam_mulai: v.jam_mulai,
  jam_selesai: v.jam_selesai,
  mata_pelajaran: v.mata_pelajaran.trim(),
  ruangan: blankToNull(v.ruangan),
})

export async function createSchedule(tutorId: string, v: ScheduleInput) {
  await assertNoOverlap(tutorId, v)
  const { error } = await supabase.from(T_SCHEDULE).insert({ tutor_id: tutorId, ...schedulePayload(v) })
  if (error) fail(error)
}

export async function updateSchedule(id: string, tutorId: string, v: ScheduleInput) {
  await assertNoOverlap(tutorId, v, id)
  const { data, error } = await supabase
    .from(T_SCHEDULE)
    .update(schedulePayload(v))
    .eq('id', id)
    .eq('tutor_id', tutorId)
    .select('id')
  if (error) fail(error)
  if (!data?.length) throw new Error('Jadwal tidak ditemukan atau Anda tidak punya izin')
}

export async function deleteSchedule(id: string, tutorId: string) {
  const { data, error } = await supabase
    .from(T_SCHEDULE)
    .delete()
    .eq('id', id)
    .eq('tutor_id', tutorId)
    .select('id')
  if (error) fail(error)
  if (!data?.length) throw new Error('Jadwal tidak ditemukan atau Anda tidak punya izin')
}