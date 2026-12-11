export type ComplaintCategory =
  | 'Tempat Tidur'
  | 'Meja Belajar'
  | 'Pintu / Jendela'
  | 'Lemari'
  | 'Lampu'
  | 'Kamar Mandi'
  | 'Lainnya';

export type ComplaintPriority =
  | 'rendah'
  | 'sedang'
  | 'tinggi';

export interface TfidfConfig {
  vocab: Record<string, number>;
  idf: number[];
  input_size: number;
  max_features: number;
  lowercase: boolean;
  token_pattern: string;
  ngram_range: number[];
  norm: string;
  use_idf: boolean;
  smooth_idf: boolean;
  sublinear_tf: boolean;
  binary: boolean;
}

export interface LabelConfig {
  jenis: Record<ComplaintCategory, number>;
  prioritas: Record<ComplaintPriority, number>;
}

export interface PreprocessingResult {
  vector: Float32Array;
  tokens: string[];
  matchedFeatures: number;
  isEmpty: boolean;
}

export interface ClassificationResult<T> {
  label: T;
  confidence: number;
  probabilities: number[];
}

export interface ComplaintAIResult {
  jenis: ClassificationResult<ComplaintCategory>;
  prioritas: ClassificationResult<ComplaintPriority>;
  modelVersion: string;
  analyzedAt: string;
}