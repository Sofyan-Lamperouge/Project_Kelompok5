import { supabase } from '../lib/supabase';
import {
  ActiveSession,
  AttendanceReceipt,
  AttendanceRecord,
  BuildingGeo,
} from '../data/absen';

/** Galat dari fungsi database. `code` = teks exception-nya (mis. "qr_expired"), lihat ABSEN_ERRORS. */
export class AttendanceError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.name = 'AttendanceError';
    this.code = code.trim();
  }
}

/** Embed many-to-one dari PostgREST kadang bertipe array; ambil elemen pertamanya. */
export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export interface LocationFix {
  lat: number;
  lng: number;
  accuracy: number | null;
  /** Android menandai lokasi dari aplikasi "mock location". */
  mocked: boolean;
}

/** Koordinat + radius semua gedung (untuk menentukan apakah mahasiswa sedang di dalam gedung). */
export async function fetchBuildingGeos(): Promise<BuildingGeo[]> {
  const { data, error } = await supabase
    .from('buildings')
    .select('key, name, latitude, longitude, radius_m')
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);

  return (data ?? []).map((b) => ({
    key: b.key as string,
    name: b.name as string,
    latitude: (b.latitude as number | null) ?? null,
    longitude: (b.longitude as number | null) ?? null,
    radiusM: b.radius_m as number,
  }));
}

interface ActiveSessionRow {
  id: string;
  kegiatan: string;
  tutor: string | null;
  building_key: string;
  mulai: string;
  selesai: string;
}

/** Sesi yang sedang berlangsung menurut JAM SERVER (fungsi get_active_sessions). */
export async function fetchActiveSessions(): Promise<ActiveSession[]> {
  const { data, error } = await supabase.rpc('get_active_sessions');
  if (error) throw new Error(error.message);

  return ((data ?? []) as ActiveSessionRow[]).map((s) => ({
    id: s.id,
    kegiatan: s.kegiatan,
    tutor: s.tutor ?? '-',
    buildingKey: s.building_key,
    mulai: s.mulai,
    selesai: s.selesai,
    attended: false,
  }));
}

interface HistoryRow {
  id: string;
  session_id: string;
  scanned_at: string;
  attendance_sessions:
    | { kegiatan: string; tutors: { nama: string } | { nama: string }[] | null }
    | { kegiatan: string; tutors: { nama: string } | { nama: string }[] | null }[]
    | null;
}

/** Riwayat absen milik user (50 terbaru). */
export async function fetchMyAttendance(userId: string): Promise<AttendanceRecord[]> {
  const { data, error } = await supabase
    .from('attendances')
    .select('id, session_id, scanned_at, attendance_sessions(kegiatan, tutors(nama))')
    .eq('user_id', userId)
    .order('scanned_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as HistoryRow[]).map((r) => {
    const session = one(r.attendance_sessions);
    const tutor = one(session?.tutors);
    return {
      id: r.id,
      sessionId: r.session_id,
      scannedAt: r.scanned_at,
      kegiatan: session?.kegiatan ?? 'Kegiatan',
      tutor: tutor?.nama ?? '-',
    };
  });
}

/** Kirim hasil scan QR + lokasi. Semua pemeriksaan (QR, waktu, jarak) dilakukan server. */
export async function submitAttendance(payload: string, fix: LocationFix): Promise<AttendanceReceipt> {
  const { data, error } = await supabase.rpc('submit_attendance', {
    p_payload: payload,
    p_lat: fix.lat,
    p_lng: fix.lng,
    p_accuracy: fix.accuracy,
    p_mocked: fix.mocked,
  });
  if (error) throw new AttendanceError(error.message);

  const r = data as { kegiatan: string; tutor: string | null; gedung: string; waktu: string };
  return { kegiatan: r.kegiatan, tutor: r.tutor ?? '-', gedung: r.gedung, waktu: r.waktu };
}
