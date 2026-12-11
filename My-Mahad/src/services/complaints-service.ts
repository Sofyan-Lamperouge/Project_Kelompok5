import type { ComplaintAIResult, ComplaintPriority } from '../ai/types';
import { supabase } from '../lib/supabase';
import {
  Complaint,
  ComplaintStatus,
  JenisPengaduan,
} from '../data/complaints';
import { formatAgo } from '../utils/format-ago';

const PHOTO_BUCKET = 'complaint-photos';
const PHOTO_URL_EXPIRY = 60 * 60; // 1 jam

interface ComplaintRow {
  id: string;
  nama: string;
  nim: string;
  jenis: JenisPengaduan;
  jenis_lainnya: string | null;
  lokasi: string;
  deskripsi: string;
  status: ComplaintStatus;
  created_at: string;
  foto_path: string | null;
  jenis_ai: JenisPengaduan | null;
  prioritas_ai: ComplaintPriority | null;
  confidence_jenis: number | null;
  confidence_prioritas: number | null;
  ai_analyzed_at: string | null;
  ai_model_version: string | null;
  prioritas: ComplaintPriority | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
}

/**
 * Mengubah path foto menjadi signed URL.
 * Bucket bersifat private, jadi foto tidak menggunakan URL publik.
 */
async function buatFotoUrl(
  fotoPath: string | null
): Promise<string | null> {
  if (!fotoPath) return null;

  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(fotoPath, PHOTO_URL_EXPIRY);

  if (error) {
    console.error('Gagal membuat URL foto:', error.message);
    return null;
  }

  return data.signedUrl;
}

/**
 * Mengubah data database menjadi data Complaint.
 */
async function mapComplaint(c: ComplaintRow): Promise<Complaint> {
  const fotoUrl = await buatFotoUrl(c.foto_path);

  return {
    id: c.id,
    nama: c.nama,
    nim: c.nim,
    jenis: c.jenis,
    jenis_lainnya: c.jenis_lainnya,
    lokasi: c.lokasi,
    deskripsi: c.deskripsi,
    ago: formatAgo(c.created_at),
    status: c.status,
    foto_path: c.foto_path,
    fotoUrl,
    jenis_ai: c.jenis_ai,
    prioritas_ai: c.prioritas_ai,
    confidence_jenis: c.confidence_jenis,
    confidence_prioritas: c.confidence_prioritas,
    ai_analyzed_at: c.ai_analyzed_at,
    ai_model_version: c.ai_model_version,
    prioritas: c.prioritas,
    reviewed_by: c.reviewed_by,
    reviewed_at: c.reviewed_at,
  };
}

/**
 * Mengambil semua pengaduan.
 * Digunakan oleh admin.
 */
export async function fetchComplaints(): Promise<Complaint[]> {
  const { data, error } = await supabase
    .from('complaints')
    .select(
      'id, nama, nim, jenis, jenis_lainnya, lokasi, deskripsi, status, created_at, foto_path, jenis_ai, prioritas_ai, confidence_jenis, confidence_prioritas, ai_analyzed_at, ai_model_version, prioritas, reviewed_by, reviewed_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return Promise.all(
    ((data ?? []) as ComplaintRow[]).map(mapComplaint)
  );
}

/**
 * Mengambil riwayat pengaduan milik mahasiswa.
 */
export async function fetchMyComplaints(
  userId: string
): Promise<Complaint[]> {
  const { data, error } = await supabase
    .from('complaints')
    .select(
      'id, nama, nim, jenis, jenis_lainnya, lokasi, deskripsi, status, created_at, foto_path, jenis_ai, prioritas_ai, confidence_jenis, confidence_prioritas, ai_analyzed_at, ai_model_version, prioritas, reviewed_by, reviewed_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return Promise.all(
    ((data ?? []) as ComplaintRow[]).map(mapComplaint)
  );
}

/**
 * Memperbarui status pengaduan.
 */
export async function updateComplaintStatus(
  id: string,
  status: Exclude<ComplaintStatus, 'baru'>
): Promise<void> {
  const { error } = await supabase.rpc('set_complaint_status', {
    p_id: id,
    p_status: status,
  });

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Membuat pengaduan baru.
 */
export async function createComplaint(input: {
  nama: string;
  nim: string;
  user_id: string;
  jenis: string;
  jenis_lainnya?: string | null;
  lokasi: string;
  deskripsi: string;
  foto_path?: string | null;
  ai?: ComplaintAIResult | null;
}): Promise<void> {
  const { error } = await supabase
    .from('complaints')
    .insert({
      nama: input.nama,
      nim: input.nim,
      user_id: input.user_id,
      jenis: input.jenis,
      jenis_lainnya: input.jenis === 'Lainnya' ? input.jenis_lainnya?.trim() || null : null,
      lokasi: input.lokasi,
      deskripsi: input.deskripsi,
      foto_path: input.foto_path ?? null,
      jenis_ai: input.ai?.jenis.label ?? null,
      prioritas_ai: input.ai?.prioritas.label ?? null,
      confidence_jenis: input.ai?.jenis.confidence ?? null,
      confidence_prioritas: input.ai?.prioritas.confidence ?? null,
      ai_analyzed_at: input.ai?.analyzedAt ?? null,
      ai_model_version: input.ai?.modelVersion ?? null,
    });

  if (error) {
    throw new Error(error.message);
  }
}

/** Verifikasi prioritas melalui RPC; otorisasi dilakukan di database. */
export async function reviewComplaintPriority(
  id: string,
  priority: ComplaintPriority,
): Promise<void> {
  const { error } = await supabase.rpc('review_complaint_priority', {
    p_id: id,
    p_prioritas: priority,
  });
  if (error) throw new Error(error.message);
}
