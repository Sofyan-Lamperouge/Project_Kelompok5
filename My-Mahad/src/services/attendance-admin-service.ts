import { supabase } from '../lib/supabase';
import { AdminSession, Attendee } from '../data/absen';
import { AttendanceError, one } from './attendance-service';

interface SessionRow {
  id: string;
  kegiatan: string;
  building_key: string;
  mulai: string;
  selesai: string;
  tutors: { nama: string } | { nama: string }[] | null;
  buildings: { name: string } | { name: string }[] | null;
  attendances: { count: number }[] | null;
}

/** 20 sesi terbaru beserta jumlah yang hadir. RLS: hanya admin yang boleh membaca seluruh attendances. */
export async function fetchRecentSessions(): Promise<AdminSession[]> {
  const { data, error } = await supabase
    .from('attendance_sessions')
    .select('id, kegiatan, building_key, mulai, selesai, tutors(nama), buildings(name), attendances(count)')
    .order('mulai', { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as SessionRow[]).map((s) => ({
    id: s.id,
    kegiatan: s.kegiatan,
    tutor: one(s.tutors)?.nama ?? '-',
    gedung: one(s.buildings)?.name ?? s.building_key,
    buildingKey: s.building_key,
    mulai: s.mulai,
    selesai: s.selesai,
    hadir: s.attendances?.[0]?.count ?? 0,
  }));
}

/** Jumlah mahasiswa unik yang sudah absen hari ini menurut waktu lokal perangkat. */
export async function fetchTodayAttendanceCount(): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const { data, error } = await supabase
    .from('attendances')
    .select('nim')
    .gte('scanned_at', start.toISOString())
    .lt('scanned_at', end.toISOString());
  if (error) throw new Error(error.message);

  return new Set((data ?? []).map((attendance) => attendance.nim)).size;
}

/** Buka sesi yang dimulai SEKARANG (jam server). Mengembalikan id sesi. */
export async function createSession(input: {
  kegiatan: string;
  tutorId: string;
  buildingKey: string;
  menit: number;
}): Promise<string> {
  const { data, error } = await supabase.rpc('create_attendance_session', {
    p_kegiatan: input.kegiatan,
    p_tutor_id: input.tutorId,
    p_building_key: input.buildingKey,
    p_menit: input.menit,
  });
  if (error) {
    // Pelanggaran CHECK (mis. kegiatan < 3 karakter) bukan kode kita; biarkan jatuh ke pesan umum.
    throw new AttendanceError(error.message);
  }
  return data as string;
}

/** Isi QR saat ini (berganti tiap 30 detik). Galat: not_admin, session_not_found, session_inactive. */
export async function fetchSessionQr(sessionId: string): Promise<string> {
  const { data, error } = await supabase.rpc('get_attendance_qr', { p_session: sessionId });
  if (error) throw new AttendanceError(error.message);
  return data as string;
}

interface AttendeeRow {
  id: string;
  nim: string;
  nama: string;
  scanned_at: string;
  distance_m: number | null;
}

export async function fetchAttendees(sessionId: string): Promise<Attendee[]> {
  const { data, error } = await supabase
    .from('attendances')
    .select('id, nim, nama, scanned_at, distance_m')
    .eq('session_id', sessionId)
    .order('scanned_at', { ascending: true });
  if (error) throw new Error(error.message);

  return ((data ?? []) as AttendeeRow[]).map((a) => ({
    id: a.id,
    nim: a.nim,
    nama: a.nama,
    scannedAt: a.scanned_at,
    distanceM: a.distance_m,
  }));
}
