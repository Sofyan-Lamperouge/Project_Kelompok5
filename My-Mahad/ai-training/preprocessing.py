import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

SEED = 42
MAX_FEATURES = 1500
BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / 'dataset'
OUTPUT_DIR = BASE_DIR / 'output'
LABEL_JENIS = {name: i for i, name in enumerate([
    'Tempat Tidur', 'Meja Belajar', 'Pintu / Jendela', 'Lemari',
    'Lampu', 'Kamar Mandi', 'Lainnya'])}
LABEL_PRIORITAS = {'rendah': 0, 'sedang': 1, 'tinggi': 2}


def load_dataset():
    df = pd.read_csv(DATASET_DIR / 'complaints.csv', encoding='utf-8-sig')
    required = ['text', 'kategori', 'prioritas', 'group_id', 'source']
    if not set(required).issubset(df.columns):
        raise ValueError('Kolom dataset tidak lengkap')
    df = df[required].copy()
    if df.isna().any().any():
        raise ValueError('Dataset mengandung nilai kosong')
    for col in required:
        df[col] = df[col].astype(str).str.strip()
        if df[col].eq('').any():
            raise ValueError(f'Kolom {col} mengandung nilai kosong')
    df['text'] = df['text'].str.lower()
    if not set(df.kategori).issubset(LABEL_JENIS) or not set(df.prioritas).issubset(LABEL_PRIORITAS):
        raise ValueError('Label tidak valid')
    if (df.groupby('group_id')[['kategori', 'prioritas']].nunique() > 1).any().any():
        raise ValueError('Label tidak konsisten dalam group_id')
    if (df.groupby('text')['group_id'].nunique() > 1).any():
        raise ValueError('Teks identik ditemukan pada kelompok berbeda')
    return df.drop_duplicates(['text', 'group_id']).reset_index(drop=True)


def split_dataset(df):
    rng = np.random.default_rng(SEED)
    groups = [[], [], []]
    for kategori in LABEL_JENIS:
        for prioritas in LABEL_PRIORITAS:
            ids = sorted(df.loc[(df.kategori == kategori) & (df.prioritas == prioritas), 'group_id'].unique())
            if len(ids) < 5:
                raise ValueError(f'Group kurang: {kategori}, {prioritas}')
            rng.shuffle(ids)
            n = max(1, round(len(ids) * .2))
            groups[0].extend(ids[:-2*n])
            groups[1].extend(ids[-2*n:-n])
            groups[2].extend(ids[-n:])
    a, b, c = map(set, groups)
    if a & b or a & c or b & c:
        raise ValueError('Group leakage')
    splits = [df[df.group_id.isin(g)].sample(frac=1, random_state=SEED).reset_index(drop=True) for g in groups]
    if sum(map(len, splits)) != len(df):
        raise ValueError('Split tidak mencakup seluruh data')
    return splits


def save_json(name, data):
    (OUTPUT_DIR / name).write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding='utf-8')


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    df = load_dataset()
    train, val, test = split_dataset(df)
    vectorizer = TfidfVectorizer(max_features=MAX_FEATURES, lowercase=True,
        token_pattern=r'(?u)\b\w\w+\b', ngram_range=(1, 2), norm='l2',
        use_idf=True, smooth_idf=True, sublinear_tf=False, dtype=np.float32)
    vectorizer.fit(train.text)
    arrays = {}
    print('PREPROCESSING AI MY-MAHAD V2')
    print(f'Total data: {len(df)} | Total group: {df.group_id.nunique()}')
    for name, part, filename in zip(('train', 'val', 'test'), (train, val, test), ('train.csv', 'validation.csv', 'test.csv')):
        x = vectorizer.transform(part.text).toarray().astype(np.float32)
        arrays[f'X_{name}'] = x
        arrays[f'y_{name}_jenis'] = part.kategori.map(LABEL_JENIS).to_numpy(dtype=np.int32)
        arrays[f'y_{name}_prioritas'] = part.prioritas.map(LABEL_PRIORITAS).to_numpy(dtype=np.int32)
        part.to_csv(DATASET_DIR / filename, index=False, encoding='utf-8-sig')
        print(f'{name}: {x.shape} | groups: {part.group_id.nunique()} | zero vectors: {(np.linalg.norm(x, axis=1) == 0).sum()}')
        print(pd.crosstab(part.kategori, part.prioritas))
    np.savez_compressed(OUTPUT_DIR / 'preprocessed_data.npz', **arrays)
    joblib.dump(vectorizer, OUTPUT_DIR / 'tfidf_vectorizer.joblib')
    save_json('tfidf.json', {
        'vocab': {k: int(v) for k, v in vectorizer.vocabulary_.items()},
        'idf': vectorizer.idf_.tolist(), 'input_size': len(vectorizer.vocabulary_),
        'max_features': MAX_FEATURES, 'lowercase': True,
        'token_pattern': vectorizer.token_pattern, 'ngram_range': [1, 2],
        'norm': 'l2', 'use_idf': True, 'smooth_idf': True,
        'sublinear_tf': False, 'binary': False})
    save_json('labels.json', {'jenis': LABEL_JENIS, 'prioritas': LABEL_PRIORITAS})
    print(f'Jumlah fitur: {len(vectorizer.vocabulary_)}')
    print('PREPROCESSING V2 BERHASIL')


if __name__ == '__main__':
    main()
