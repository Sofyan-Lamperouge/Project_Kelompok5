import type {
  TfidfConfig,
  LabelConfig,
} from './types';

export const AI_MODEL_VERSION = '2.0.0';

export const AI_INPUT_SIZE = 1500;

export const AI_JENIS_OUTPUT_SIZE = 7;

export const AI_PRIORITAS_OUTPUT_SIZE = 3;

// Threshold awal untuk rekomendasi AI.
// Akan dievaluasi pada tahap pengujian.
export const AI_CONFIDENCE_THRESHOLD = 0.6;

// Metadata hasil preprocessing Python
export const TFIDF_CONFIG: TfidfConfig =
  require('../../assets/ai/tfidf.json');

export const LABEL_CONFIG: LabelConfig =
  require('../../assets/ai/labels.json');

// Aset model TensorFlow Lite
export const AI_MODEL_ASSETS = {
  jenis: require('../../assets/ai/jenis.tflite'),
  prioritas: require('../../assets/ai/prioritas.tflite'),
} as const;