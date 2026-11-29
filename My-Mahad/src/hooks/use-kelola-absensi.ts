import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AdminSession, BuildingGeo, absenErrorMessage, isBuildingConfigured } from '../data/absen';
import { Tutor } from '../data/tutors';
import { AttendanceError, fetchBuildingGeos } from '../services/attendance-service';
import { createSession, fetchRecentSessions } from '../services/attendance-admin-service';
import { fetchTutors } from '../services/tutors-service';

export const DURASI_OPTIONS = [60, 90, 120, 180] as const;

export function useKelolaAbsensi() {
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [buildings, setBuildings] = useState<BuildingGeo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [kegiatan, setKegiatan] = useState('');
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [buildingKey, setBuildingKey] = useState<string | null>(null);
  const [menit, setMenit] = useState<number>(90);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [selected, setSelected] = useState<AdminSession | null>(null);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [s, t, b] = await Promise.all([fetchRecentSessions(), fetchTutors(), fetchBuildingGeos()]);
      if (!mounted.current) return;
      setSessions(s);
      setTutors(t);
      setBuildings(b);
      // Pertahankan pilihan bila masih valid; kalau tidak, pilih yang pertama.
      setTutorId((prev) => (prev && t.some((x) => x.id === prev) ? prev : (t[0]?.id ?? null)));
      setBuildingKey((prev) => {
        const ok = b.filter(isBuildingConfigured);
        return prev && ok.some((x) => x.key === prev) ? prev : (ok[0]?.key ?? null);
      });
    } catch (e) {
      if (mounted.current) setLoadError(e instanceof Error ? e.message : 'Gagal memuat data absensi.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const create = useCallback(async () => {
    if (creating) return;
    const nama = kegiatan.trim();
    if (nama.length < 3) {
      setFormError('Nama kegiatan minimal 3 karakter.');
      return;
    }
    if (!tutorId) {
      setFormError('Pilih tutor terlebih dahulu.');
      return;
    }
    if (!buildingKey) {
      setFormError('Pilih gedung yang lokasinya sudah diatur.');
      return;
    }

    setFormError(null);
    setCreating(true);
    try {
      const id = await createSession({ kegiatan: nama, tutorId, buildingKey, menit });
      const fresh = await fetchRecentSessions();
      if (!mounted.current) return;
      setKegiatan('');
      setSessions(fresh);
      setSelected(fresh.find((s) => s.id === id) ?? null); // langsung tampilkan QR-nya
    } catch (e) {
      if (mounted.current) {
        setFormError(
          e instanceof AttendanceError ? absenErrorMessage(e.code) : 'Gagal membuka sesi. Periksa koneksi lalu coba lagi.',
        );
      }
    } finally {
      if (mounted.current) setCreating(false);
    }
  }, [creating, kegiatan, tutorId, buildingKey, menit]);

  return {
    sessions,
    tutors,
    buildings,
    loading,
    loadError,
    reload: load,
    kegiatan,
    setKegiatan,
    tutorId,
    setTutorId,
    buildingKey,
    setBuildingKey,
    menit,
    setMenit,
    creating,
    formError,
    create,
    selected,
    openSession: setSelected,
    closeSession: () => {
      setSelected(null);
      void load(); // jumlah hadir ikut diperbarui
    },
  };
}
