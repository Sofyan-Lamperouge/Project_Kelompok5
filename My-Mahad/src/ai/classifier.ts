import type {
  loadTensorflowModel,
} from 'react-native-fast-tflite';

import {
  AI_MODEL_VERSION,
  AI_INPUT_SIZE,
  AI_JENIS_OUTPUT_SIZE,
  AI_PRIORITAS_OUTPUT_SIZE,
  AI_MODEL_ASSETS,
  LABEL_CONFIG,
} from './config';

import {
  preprocessComplaint,
  validateTfidfConfig,
} from './preprocessing';

import type {
  ComplaintCategory,
  ComplaintPriority,
  ClassificationResult,
  ComplaintAIResult,
} from './types';

type TFLiteModel = Awaited<
  ReturnType<typeof loadTensorflowModel>
>;

interface LoadedModels {
  jenis: TFLiteModel;
  prioritas: TFLiteModel;
}

// Cache model agar tidak dimuat berulang kali.
let modelPromise: Promise<LoadedModels> | null = null;

/**
 * Validasi mapping label.
 */
function validateLabels<T extends string>(
  labels: Record<T, number>,
  expectedSize: number
): void {
  const indices = Object.values(labels) as number[];

  if (
    indices.length !== expectedSize ||
    new Set(indices).size !== expectedSize ||
    indices.some(
      (index) =>
        !Number.isInteger(index) ||
        index < 0 ||
        index >= expectedSize
    )
  ) {
    throw new Error('Mapping label AI tidak valid.');
  }
}

/**
 * Memuat kedua model TensorFlow Lite.
 */
export function initializeAI(): Promise<LoadedModels> {
  if (modelPromise) {
    return modelPromise;
  }

  modelPromise = (async () => {
    validateTfidfConfig();

    validateLabels(
      LABEL_CONFIG.jenis,
      AI_JENIS_OUTPUT_SIZE
    );

    validateLabels(
      LABEL_CONFIG.prioritas,
      AI_PRIORITAS_OUTPUT_SIZE
    );

    // Native module dimuat saat AI dibutuhkan.
    const { loadTensorflowModel: loadModel } =
      await import('react-native-fast-tflite');

    const jenis = await loadModel(
      AI_MODEL_ASSETS.jenis,
      []
    );

    const prioritas = await loadModel(
      AI_MODEL_ASSETS.prioritas,
      []
    );

    return {
      jenis,
      prioritas,
    };
  })().catch((error) => {
    // Memungkinkan percobaan ulang jika gagal.
    modelPromise = null;

    throw error;
  });

  return modelPromise;
}

/**
 * Mengubah Float32Array menjadi ArrayBuffer.
 */
function createInputBuffer(
  vector: Float32Array
): ArrayBuffer {
  if (vector.length !== AI_INPUT_SIZE) {
    throw new Error(
      'Dimensi input model AI tidak sesuai.'
    );
  }

  if (!vector.every(Number.isFinite)) {
    throw new Error('Vektor TF-IDF tidak valid.');
  }

  const buffer = new ArrayBuffer(vector.byteLength);

  new Float32Array(buffer).set(vector);

  return buffer;
}

/**
 * Membaca probabilitas output TensorFlow Lite.
 */
function readProbabilities(
  outputs: ArrayBuffer[],
  expectedSize: number
): number[] {
  if (outputs.length !== 1) {
    throw new Error(
      'Jumlah tensor output AI tidak sesuai.'
    );
  }

  const output = outputs[0];

  if (
    output.byteLength !==
    expectedSize * Float32Array.BYTES_PER_ELEMENT
  ) {
    throw new Error(
      'Ukuran tensor output AI tidak sesuai.'
    );
  }

  const probabilities = Array.from(
    new Float32Array(output)
  );

  if (
    probabilities.some(
      (value) =>
        !Number.isFinite(value) ||
        value < 0 ||
        value > 1
    )
  ) {
    throw new Error('Probabilitas AI tidak valid.');
  }

  const total = probabilities.reduce(
    (sum, value) => sum + value,
    0
  );

  if (Math.abs(total - 1) > 0.001) {
    throw new Error(
      'Jumlah probabilitas softmax tidak valid.'
    );
  }

  return probabilities;
}

/**
 * Mendapatkan index probabilitas tertinggi.
 */
function argmax(values: number[]): number {
  if (values.length === 0) {
    throw new Error('Output AI kosong.');
  }

  let maxIndex = 0;

  for (let i = 1; i < values.length; i++) {
    if (values[i] > values[maxIndex]) {
      maxIndex = i;
    }
  }

  return maxIndex;
}

/**
 * Mengubah probabilitas menjadi label prediksi.
 */
function decodePrediction<T extends string>(
  probabilities: number[],
  labels: Record<T, number>
): ClassificationResult<T> {
  const index = argmax(probabilities);

  const label = (Object.keys(labels) as T[])
    .find((key) => labels[key] === index);

  if (label === undefined) {
    throw new Error(
      'Label hasil prediksi tidak ditemukan.'
    );
  }

  return {
    label,
    confidence: probabilities[index],
    probabilities,
  };
}

/**
 * Menjalankan analisis jenis dan prioritas.
 *
 * Hasil null berarti teks tidak memiliki
 * fitur yang dikenali oleh vocabulary.
 */
async function runAnalysis(
  description: string
): Promise<ComplaintAIResult | null> {
  if (!description.trim()) {
    return null;
  }

  validateTfidfConfig();

  const preprocessing =
    preprocessComplaint(description);

  if (preprocessing.isEmpty) {
    return null;
  }

  const models = await initializeAI();

  const inputBuffer = createInputBuffer(
    preprocessing.vector
  );

  // Inferensi klasifikasi jenis.
  const jenisOutputs = await models.jenis.run([
    inputBuffer,
  ]);

  const jenisProbabilities = readProbabilities(
    jenisOutputs,
    AI_JENIS_OUTPUT_SIZE
  );

  // Inferensi klasifikasi prioritas.
  const prioritasOutputs =
    await models.prioritas.run([
      inputBuffer,
    ]);

  const prioritasProbabilities =
    readProbabilities(
      prioritasOutputs,
      AI_PRIORITAS_OUTPUT_SIZE
    );

  const jenis =
    decodePrediction<ComplaintCategory>(
      jenisProbabilities,
      LABEL_CONFIG.jenis
    );

  const prioritas =
    decodePrediction<ComplaintPriority>(
      prioritasProbabilities,
      LABEL_CONFIG.prioritas
    );

  return {
    jenis,
    prioritas,
    modelVersion: AI_MODEL_VERSION,
    analyzedAt: new Date().toISOString(),
  };
}

// Antrean untuk mencegah inferensi bersamaan
// pada interpreter TensorFlow Lite yang sama.
let inferenceQueue: Promise<void> =
  Promise.resolve();

/**
 * Public function untuk analisis pengaduan.
 */
export function analyzeComplaint(
  description: string
): Promise<ComplaintAIResult | null> {
  const task = inferenceQueue.then(
    () => runAnalysis(description)
  );

  inferenceQueue = task.then(
    () => undefined,
    () => undefined
  );

  return task;
}