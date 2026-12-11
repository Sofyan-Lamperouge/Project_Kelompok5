import type { ComplaintPriority } from '../ai/types';

import { IconName } from '../components/atoms/AppIcon';

import { JENIS_BARANG } from '../constants/pengaduan';

export type JenisPengaduan = (typeof JENIS_BARANG)[number];

export const JENIS_ICONS: Record<JenisPengaduan, IconName> = {
  'Tempat Tidur': 'bed-outline',
  'Meja Belajar': 'table-furniture',
  'Pintu / Jendela': 'door',
  'Lemari': 'wardrobe-outline',
  'Lampu': 'lightbulb-outline',
  'Kamar Mandi': 'shower',
  'Lainnya': 'dots-horizontal',
};

export type ComplaintStatus = 'baru' | 'diproses' | 'selesai';

export const COMPLAINT_STATUS_LABEL: Record<ComplaintStatus, string> = {
  baru: 'Baru',
  diproses: 'Diproses',
  selesai: 'Selesai',
};

export interface Complaint {
  id: string;
  nama: string;
  nim: string;
  jenis: JenisPengaduan;
  jenis_lainnya?: string | null;
  lokasi: string;
  deskripsi: string;
  ago: string;
  status: ComplaintStatus;

  // Metadata AI dan review admin; opsional untuk data lama dan dummy.
  jenis_ai?: JenisPengaduan | null;
  prioritas_ai?: ComplaintPriority | null;
  confidence_jenis?: number | null;
  confidence_prioritas?: number | null;
  ai_analyzed_at?: string | null;
  ai_model_version?: string | null;
  prioritas?: ComplaintPriority | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;

  /** Lokasi file foto di Supabase Storage. */
  foto_path?: string | null;

  /** URL sementara untuk menampilkan foto. */
  fotoUrl?: string | null;
}

// Data contoh untuk kebutuhan tampilan.
export const INITIAL_COMPLAINTS: readonly Complaint[] = [
  {
    id: 'c1',
    nama: 'Rizal Hidayat',
    nim: '2201010021',
    jenis: 'Lampu',
    lokasi: 'Gedung Jadid · Kamar 204',
    deskripsi: 'Lampu kamar mati sejak kemarin malam. Saklar sudah dicoba tetapi tetap tidak menyala.',
    ago: '15 menit lalu',
    status: 'baru',
  },
  {
    id: 'c2',
    nama: 'Fatimah Azzahra',
    nim: '2201020034',
    jenis: 'Lainnya',
    jenis_lainnya: 'Kipas angin',
    lokasi: 'Gedung Qodim · Kamar 203',
    deskripsi: 'Kipas angin berbunyi keras dan sering mati sendiri saat malam hari.',
    ago: '1 jam lalu',
    status: 'baru',
  },
  {
    id: 'c3',
    nama: 'Dimas Pratama',
    nim: '2301010056',
    jenis: 'Kamar Mandi',
    lokasi: 'Gedung Jadid · Kamar mandi Lt. 3',
    deskripsi: 'Keran wastafel bocor dan air menggenang di lantai.',
    ago: '3 jam lalu',
    status: 'baru',
  },
  {
    id: 'c4',
    nama: 'Nabila Rahma',
    nim: '2201020012',
    jenis: 'Tempat Tidur',
    lokasi: 'Gedung Qodim · Kamar 305',
    deskripsi: 'Rangka tempat tidur atas goyang dan berderit saat dinaiki.',
    ago: 'Kemarin',
    status: 'diproses',
  },
  {
    id: 'c5',
    nama: 'Yusuf Maulana',
    nim: '2201010090',
    jenis: 'Pintu / Jendela',
    lokasi: 'Gedung Jadid · Kamar 411',
    deskripsi: 'Kunci pintu macet dan sulit dibuka dari luar.',
    ago: 'Kemarin',
    status: 'diproses',
  },
  {
    id: 'c6',
    nama: 'Salsabila Nur',
    nim: '2301020077',
    jenis: 'Lainnya',
    jenis_lainnya: 'Kursi belajar',
    lokasi: 'Gedung Qodim · Kamar 412',
    deskripsi: 'Kaki kursi belajar patah.',
    ago: '2 hari lalu',
    status: 'selesai',
  },
  {
    id: 'c7',
    nama: 'Hafidz Alfarizi',
    nim: '2201010005',
    jenis: 'Lampu',
    lokasi: 'Gedung Jadid · Koridor Lt. 5',
    deskripsi: 'Lampu koridor lantai 5 redup dan berkedip.',
    ago: '3 hari lalu',
    status: 'selesai',
  },
];