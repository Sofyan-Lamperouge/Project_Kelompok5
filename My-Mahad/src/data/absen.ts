/** Tipe dan pesan untuk fitur Absensi (data asli dari Supabase lewat services/attendance-*.ts). */

export interface ActiveSession {
  id: string;
  kegiatan: string;
  tutor: string;
  buildingKey: string;
  mulai: string; // ISO
  selesai: string; // ISO
  /** Sudah absen di sesi ini (diisi hook dari riwayat). */
  attended: boolean;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  scannedAt: string; // ISO
  kegiatan: string;
  tutor: string;
}

export interface AttendanceReceipt {
  kegiatan: string;
  tutor: string;
  gedung: string;
  waktu: string; // ISO
}

export interface BuildingGeo {
  key: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
  radiusM: number;
}

/** Gedung yang koordinatnya sudah diisi (syarat agar absen bisa diperiksa). */
export const isBuildingConfigured = (b: BuildingGeo): b is BuildingGeo & { latitude: number; longitude: number } =>
  b.latitude != null && b.longitude != null;

/** Sesi absen untuk layar admin. */
export interface AdminSession {
  id: string;
  kegiatan: string;
  tutor: string;
  gedung: string;
  buildingKey: string;
  mulai: string;
  selesai: string;
  hadir: number;
}

export interface Attendee {
  id: string;
  nim: string;
  nama: string;
  scannedAt: string;
  distanceM: number | null;
}

/** Awalan isi QR dari get_attendance_qr: "ABS1:<id-sesi>:<token>". */
export const QR_PREFIX = 'ABS1:';

/** Kode galat dari fungsi database (submit_attendance, get_attendance_qr, dll.) → pesan untuk pengguna. */
export const ABSEN_ERRORS: Record<string, string> = {
  invalid_qr: 'QR tidak dikenali. Scan QR absen yang ditampilkan admin.',
  qr_expired: 'QR sudah kedaluwarsa. Scan ulang QR yang sedang tampil.',
  session_not_found: 'Sesi absen tidak ditemukan.',
  session_inactive: 'Sesi absen ini belum dibuka atau sudah berakhir.',
  mock_location: 'Lokasi palsu (mock location) terdeteksi. Matikan aplikasi lokasi palsu lalu coba lagi.',
  location_required: 'Lokasi belum tersedia. Izinkan akses lokasi lalu coba lagi.',
  location_unreadable: 'Lokasi Anda belum bisa dibaca. Pastikan GPS aktif dan coba lagi di area terbuka.',
  location_inaccurate: 'Sinyal GPS kurang akurat. Pindah ke area terbuka lalu coba lagi.',
  building_not_configured: 'Lokasi gedung belum diatur. Hubungi admin.',
  outside_area: 'Anda berada di luar area gedung kegiatan.',
  already_attended: 'Anda sudah absen untuk sesi ini.',
  profile_not_found: 'Profil akun tidak ditemukan. Hubungi admin.',
  not_authenticated: 'Sesi login berakhir. Silakan login ulang.',
  not_admin: 'Hanya admin yang dapat melakukan ini.',
  invalid_duration: 'Durasi sesi tidak valid.',
  gps_off: 'GPS belum aktif. Nyalakan lokasi di pengaturan HP lalu coba lagi.',
  load_failed: 'Data absen belum bisa dimuat. Periksa koneksi internet lalu coba lagi.',
};

const FALLBACK = 'Terjadi kesalahan. Periksa koneksi internet lalu coba lagi.';

export function absenErrorMessage(code: string): string {
  return ABSEN_ERRORS[code.trim()] ?? FALLBACK;
}
