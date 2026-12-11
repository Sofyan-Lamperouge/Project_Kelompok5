import {
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  analyzeComplaint,
  initializeAI,
  AI_CONFIDENCE_THRESHOLD,
} from '../ai';

import type {
  ComplaintAIResult,
} from '../ai';

export type AIAnalysisStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'empty'
  | 'error';

export function useAIPengaduan() {
  const [result, setResult] =
    useState<ComplaintAIResult | null>(null);

  const [status, setStatus] =
    useState<AIAnalysisStatus>('idle');

  const [error, setError] =
    useState<string | null>(null);

  const [isModelReady, setIsModelReady] =
    useState(false);

  const [analyzedDescription, setAnalyzedDescription] =
    useState<string | null>(null);

  const mountedRef = useRef(true);

  const requestIdRef = useRef(0);

  /**
   * Lifecycle custom hook.
   */
  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  /**
   * Memuat model AI terlebih dahulu.
   */
  const prepareModel = useCallback(
    async (): Promise<boolean> => {
      try {
        await initializeAI();

        if (mountedRef.current) {
          setIsModelReady(true);
        }

        return true;
      } catch {
        if (mountedRef.current) {
          setIsModelReady(false);
        }

        return false;
      }
    },
    []
  );

  /**
   * Menjalankan analisis pengaduan.
   */
  const analyze = useCallback(
    async (
      description: string
    ): Promise<ComplaintAIResult | null> => {
      if (!mountedRef.current) {
        return null;
      }

      const requestId = ++requestIdRef.current;

      const text = description.trim();

      setError(null);
      setResult(null);
      setAnalyzedDescription(null);

      if (!text) {
        setStatus('empty');

        return null;
      }

      setStatus('loading');

      try {
        const prediction =
          await analyzeComplaint(text);

        // Abaikan hasil analisis yang sudah tidak relevan.
        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return null;
        }

        if (!prediction) {
          setStatus('empty');

          return null;
        }

        setResult(prediction);
        setAnalyzedDescription(text);
        setIsModelReady(true);
        setStatus('success');

        return prediction;
      } catch {
        if (
          !mountedRef.current ||
          requestId !== requestIdRef.current
        ) {
          return null;
        }

        setResult(null);
        setAnalyzedDescription(null);
        setStatus('error');

        setError(
          'Analisis AI gagal. ' +
          'Silakan lanjutkan pengaduan secara manual.'
        );

        return null;
      }
    },
    []
  );

  /**
   * Menghapus hasil analisis sebelumnya.
   */
  const reset = useCallback(() => {
    requestIdRef.current += 1;

    setResult(null);
    setError(null);
    setAnalyzedDescription(null);
    setStatus('idle');
  }, []);

  /**
   * Memastikan hasil AI sesuai dengan
   * deskripsi pengaduan terbaru.
   */
  const isResultCurrent = useCallback(
    (description: string): boolean => {
      return (
        result !== null &&
        analyzedDescription !== null &&
        analyzedDescription === description.trim()
      );
    },
    [result, analyzedDescription]
  );

  /**
   * Status confidence berdasarkan threshold.
   */
  const isJenisConfident =
    result !== null &&
    result.jenis.confidence >= AI_CONFIDENCE_THRESHOLD;

  const isPrioritasConfident =
    result !== null &&
    result.prioritas.confidence >= AI_CONFIDENCE_THRESHOLD;

  return {
    // Data hasil analisis
    result,
    status,
    error,
    analyzedDescription,

    // Status AI
    isModelReady,
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isEmpty: status === 'empty',
    isError: status === 'error',

    // Confidence
    isJenisConfident,
    isPrioritasConfident,

    // Actions
    prepareModel,
    analyze,
    reset,
    isResultCurrent,
  };
}