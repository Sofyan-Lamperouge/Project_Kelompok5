import {
  AI_INPUT_SIZE,
  TFIDF_CONFIG,
} from './config';

import type {
  PreprocessingResult,
} from './types';

/**
 * Validasi metadata TF-IDF.
 */
export function validateTfidfConfig(): void {
  const config = TFIDF_CONFIG;

  if (config.input_size !== AI_INPUT_SIZE) {
    throw new Error('Ukuran input TF-IDF tidak sesuai.');
  }

  if (config.idf.length !== config.input_size) {
    throw new Error('Jumlah bobot IDF tidak sesuai.');
  }

  if (
    Object.keys(config.vocab).length !== config.input_size
  ) {
    throw new Error('Jumlah vocabulary tidak sesuai.');
  }

  const indices = Object.values(config.vocab);

  if (
    new Set(indices).size !== config.input_size ||
    indices.some(
      (index) =>
        !Number.isInteger(index) ||
        index < 0 ||
        index >= config.input_size
    )
  ) {
    throw new Error('Index vocabulary tidak valid.');
  }

  if (
    config.idf.some(
      (value) => !Number.isFinite(value) || value <= 0
    )
  ) {
    throw new Error('Bobot IDF tidak valid.');
  }

  if (
    config.lowercase !== true ||
    config.token_pattern !== '(?u)\\b\\w\\w+\\b' ||
    config.ngram_range.length !== 2 ||
    config.ngram_range[0] !== 1 ||
    config.ngram_range[1] !== 2 ||
    config.norm !== 'l2' ||
    config.use_idf !== true ||
    config.sublinear_tf !== false ||
    config.binary !== false
  ) {
    throw new Error(
      'Konfigurasi TF-IDF tidak didukung.'
    );
  }
}

/**
 * Normalisasi teks.
 */
export function normalizeText(text: string): string {
  return text.trim().toLowerCase();
}

/**
 * Tokenisasi yang mengikuti pola sklearn:
 * (?u)\b\w\w+\b
 *
 * Token minimal terdiri dari dua karakter.
 */
export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);

  return (
    normalized.match(/[\p{L}\p{N}_]{2,}/gu) ?? []
  );
}

/**
 * Menghasilkan unigram dan bigram.
 */
export function generateNgrams(
  tokens: string[]
): string[] {
  const ngrams: string[] = [...tokens];

  for (let i = 0; i < tokens.length - 1; i++) {
    ngrams.push(
      `${tokens[i]} ${tokens[i + 1]}`
    );
  }

  return ngrams;
}

/**
 * Menghitung frekuensi kemunculan fitur.
 */
function countFeatures(
  ngrams: string[]
): Map<number, number> {
  const counts = new Map<number, number>();

  const vocabulary = TFIDF_CONFIG.vocab;

  for (const term of ngrams) {
    if (
      !Object.prototype.hasOwnProperty.call(
        vocabulary,
        term
      )
    ) {
      continue;
    }

    const index = vocabulary[term];

    const currentCount = counts.get(index) ?? 0;

    counts.set(index, currentCount + 1);
  }

  return counts;
}

/**
 * Normalisasi L2 pada vektor TF-IDF.
 */
export function normalizeL2(
  vector: Float32Array
): Float32Array {
  let sumSquares = 0;

  for (let i = 0; i < vector.length; i++) {
    sumSquares += vector[i] * vector[i];
  }

  const norm = Math.sqrt(sumSquares);

  if (norm === 0) {
    return vector;
  }

  for (let i = 0; i < vector.length; i++) {
    vector[i] = vector[i] / norm;
  }

  return vector;
}

/**
 * Mengubah teks menjadi vektor TF-IDF.
 */
export function preprocessComplaint(
  text: string
): PreprocessingResult {
  const tokens = tokenize(text);

  const ngrams = generateNgrams(tokens);

  const counts = countFeatures(ngrams);

  const vector = new Float32Array(
    TFIDF_CONFIG.input_size
  );

  // TF dikalikan dengan IDF hasil training.
  for (const [index, count] of counts) {
    const idf = TFIDF_CONFIG.idf[index];

    vector[index] = count * idf;
  }

  normalizeL2(vector);

  return {
    vector,
    tokens,
    matchedFeatures: counts.size,
    isEmpty: counts.size === 0,
  };
}