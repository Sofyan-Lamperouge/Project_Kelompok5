import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import {
  ABSEN_ERRORS,
  ActiveSession,
  AttendanceReceipt,
  AttendanceRecord,
  BuildingGeo,
  QR_PREFIX,
  absenErrorMessage,
  isBuildingConfigured,
} from '../data/absen';
import {
  AttendanceError,
  LocationFix,
  fetchActiveSessions,
  fetchBuildingGeos,
  fetchMyAttendance,
  submitAttendance,
} from '../services/attendance-service';
import { distanceMeters } from '../utils/geo';

/** Keadaan lokasi mahasiswa terhadap gedung kegiatan. */
export type LocationState =
  | { status: 'checking' }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'error'; message: string }
  | { status: 'outside'; nearest: { name: string; distance: number }; buildingNames: string[] }
  | { status: 'inside'; building: { key: string; name: string }; distance: number };

export interface AbsenState {
  location: LocationState;
  /** Sesi berlangsung di gedung tempat mahasiswa berada. */
  sessions: ActiveSession[];
  history: AttendanceRecord[];
  loading: boolean;
  submitting: boolean;
  receipt: AttendanceReceipt | null;
  submitError: string | null;
  reload: () => Promise<void>;
  scan: (payload: string) => Promise<void>;
  dismissReceipt: () => void;
  dismissError: () => void;
}

const LOCATION_TIMEOUT_MS = 20_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}

async function ensurePermission(): Promise<{ granted: true } | { granted: false; canAskAgain: boolean }> {
  const current = await Location.getForegroundPermissionsAsync();
  if (current.granted) return { granted: true };
  if (current.canAskAgain) {
    const asked = await Location.requestForegroundPermissionsAsync();
    if (asked.granted) return { granted: true };
    return { granted: false, canAskAgain: asked.canAskAgain };
  }
  return { granted: false, canAskAgain: false };
}

async function getFix(): Promise<LocationFix> {
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return {
    lat: pos.coords.latitude,
    lng: pos.coords.longitude,
    accuracy: pos.coords.accuracy ?? null,
    mocked: pos.mocked === true, // hanya diisi di Android
  };
}

/** Tentukan apakah mahasiswa berada di dalam salah satu gedung (pemeriksaan awal di HP; keputusan akhir tetap di server). */
async function resolveLocation(geos: BuildingGeo[]): Promise<LocationState> {
  const perm = await ensurePermission();
  if (!perm.granted) return { status: 'denied', canAskAgain: perm.canAskAgain };

  if (!(await Location.hasServicesEnabledAsync())) {
    return { status: 'error', message: ABSEN_ERRORS.gps_off };
  }

  let fix: LocationFix;
  try {
    fix = await withTimeout(getFix(), LOCATION_TIMEOUT_MS);
  } catch {
    return { status: 'error', message: ABSEN_ERRORS.location_unreadable };
  }

  const configured = geos.filter(isBuildingConfigured);
  if (configured.length === 0) return { status: 'error', message: ABSEN_ERRORS.building_not_configured };

  const measured = configured
    .map((b) => ({ b, distance: distanceMeters(fix.lat, fix.lng, b.latitude, b.longitude) }))
    .sort((x, y) => x.distance - y.distance);
  const nearest = measured[0];

  if (nearest.distance <= nearest.b.radiusM) {
    return { status: 'inside', building: { key: nearest.b.key, name: nearest.b.name }, distance: nearest.distance };
  }
  return {
    status: 'outside',
    nearest: { name: nearest.b.name, distance: nearest.distance },
    buildingNames: configured.map((b) => b.name),
  };
}

export function useAbsen(): AbsenState {
  const { session } = useAuth();
  const userId = session?.id ?? null;

  const [location, setLocation] = useState<LocationState>({ status: 'checking' });
  const [rawSessions, setRawSessions] = useState<ActiveSession[]>([]);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<AttendanceReceipt | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const mounted = useRef(true);
  const busy = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  /** Sesi aktif + riwayat (tanpa mengukur lokasi). */
  const loadData = useCallback(async () => {
    if (!userId) return;
    const [active, hist] = await Promise.all([fetchActiveSessions(), fetchMyAttendance(userId)]);
    if (!mounted.current) return;
    setRawSessions(active);
    setHistory(hist);
  }, [userId]);

  const reload = useCallback(async () => {
    setLoading(true);
    setLocation({ status: 'checking' });
    try {
      const [geos] = await Promise.all([fetchBuildingGeos(), loadData()]);
      const next = await resolveLocation(geos);
      if (mounted.current) setLocation(next);
    } catch {
      if (mounted.current) setLocation({ status: 'error', message: ABSEN_ERRORS.load_failed });
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [loadData]);

  // Ukur ulang lokasi tiap halaman dibuka.
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const scan = useCallback(
    async (payload: string) => {
      if (busy.current) return;
      setReceipt(null);
      setSubmitError(null);

      // QR yang bukan QR absen tidak perlu dikirim ke server.
      if (!payload.startsWith(QR_PREFIX)) {
        setSubmitError(ABSEN_ERRORS.invalid_qr);
        return;
      }

      busy.current = true;
      setSubmitting(true);
      try {
        const perm = await ensurePermission();
        if (!perm.granted) throw new AttendanceError('location_required');

        // Lokasi diambil ulang SAAT scan (bukan memakai lokasi lama dari saat halaman dibuka).
        let fix: LocationFix;
        try {
          fix = await withTimeout(getFix(), LOCATION_TIMEOUT_MS);
        } catch {
          throw new AttendanceError('location_unreadable');
        }

        const result = await submitAttendance(payload, fix);
        if (mounted.current) setReceipt(result);
        await loadData().catch(() => undefined); // riwayat & tanda "sudah absen"
      } catch (e) {
        if (mounted.current) setSubmitError(absenErrorMessage(e instanceof AttendanceError ? e.code : ''));
      } finally {
        busy.current = false;
        if (mounted.current) setSubmitting(false);
      }
    },
    [loadData],
  );

  const attendedIds = useMemo(() => new Set(history.map((h) => h.sessionId)), [history]);

  const sessions = useMemo<ActiveSession[]>(
    () =>
      location.status === 'inside'
        ? rawSessions
            .filter((s) => s.buildingKey === location.building.key)
            .map((s) => ({ ...s, attended: attendedIds.has(s.id) }))
        : [],
    [location, rawSessions, attendedIds],
  );

  return {
    location,
    sessions,
    history,
    loading,
    submitting,
    receipt,
    submitError,
    reload,
    scan,
    dismissReceipt: () => setReceipt(null),
    dismissError: () => setSubmitError(null),
  };
}
