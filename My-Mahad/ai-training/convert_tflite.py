"""Convert My-Mahad V2 Keras models and verify Float32 inference parity."""
import os
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '2')
import json
from pathlib import Path
import numpy as np
import tensorflow as tf

BASE = Path(__file__).resolve().parent
OUTPUT = BASE / 'output'
TOLERANCE = 1e-4


def read_json(name):
    return json.loads((OUTPUT / name).read_text(encoding='utf-8'))


def convert_and_check(name, x, y, labels):
    print(f'\nCONVERT MODEL {name.upper()}', flush=True)
    model = tf.keras.models.load_model(OUTPUT / f'{name}.keras', compile=False)
    if model.input_shape[-1] != x.shape[1] or model.output_shape[-1] != len(labels):
        raise ValueError(f'{name}: model shape does not match preprocessing/labels')
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = []
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS]
    content = converter.convert()
    interpreter = tf.lite.Interpreter(model_content=content, num_threads=1)
    interpreter.allocate_tensors()
    inp = interpreter.get_input_details()[0]
    out = interpreter.get_output_details()[0]
    if inp['dtype'] != np.float32 or out['dtype'] != np.float32:
        raise ValueError('Expected Float32 input/output')
    if tuple(inp['shape']) != (1, x.shape[1]) or tuple(out['shape']) != (1, len(labels)):
        raise ValueError('Unexpected TFLite tensor shape')
    keras_probs = np.asarray(model.predict(x, verbose=0))
    lite_probs = []
    for row in x:
        interpreter.set_tensor(inp['index'], row.reshape(1, -1))
        interpreter.invoke()
        lite_probs.append(interpreter.get_tensor(out['index'])[0].copy())
    lite_probs = np.asarray(lite_probs)
    if not np.isfinite(keras_probs).all() or not np.isfinite(lite_probs).all():
        raise ValueError('Non-finite model output')
    a, b = keras_probs.argmax(axis=1), lite_probs.argmax(axis=1)
    max_diff = float(np.max(np.abs(keras_probs - lite_probs)))
    agreement = float(np.mean(a == b))
    report = {
        'model': name, 'format': 'float32', 'n_test': len(x),
        'input_shape': inp['shape'].tolist(), 'output_shape': out['shape'].tolist(),
        'keras_accuracy': float(np.mean(a == y)),
        'tflite_accuracy': float(np.mean(b == y)),
        'prediction_agreement': agreement, 'max_probability_difference': max_diff,
        'size_bytes': len(content), 'pass': agreement == 1.0 and max_diff <= TOLERANCE,
    }
    if name == 'prioritas':
        high, low = labels['tinggi'], labels['rendah']
        mask = y == high
        report['high_priority_recall'] = float(np.mean(b[mask] == high)) if mask.any() else None
        report['high_predicted_as_low'] = int(np.sum(mask & (b == low)))
    print(f'Keras accuracy  : {report["keras_accuracy"]:.2%}')
    print(f'TFLite accuracy : {report["tflite_accuracy"]:.2%}')
    print(f'Agreement       : {agreement:.2%}')
    print(f'Max difference  : {max_diff:.8f}')
    print(f'Model size      : {len(content)/1024:.2f} KiB')
    print('PARITY PASS' if report['pass'] else 'PARITY FAILED')
    return content, report


def main():
    print(f'MY-MAHAD V2 | TensorFlow {tf.__version__}', flush=True)
    labels = read_json('labels.json')
    tfidf = read_json('tfidf.json')
    with np.load(OUTPUT / 'preprocessed_data.npz', allow_pickle=False) as data:
        x = np.asarray(data['X_test'], dtype=np.float32)
        if x.ndim != 2 or not len(x) or x.shape[1] != tfidf['input_size']:
            raise ValueError('Invalid test data/input size')
        if not np.isfinite(x).all():
            raise ValueError('Invalid test feature values')
        if tfidf['ngram_range'] != [1, 2]:
            raise ValueError('Expected V2 unigram + bigram preprocessing')
        results = {}
        models = {}
        for name in ('jenis', 'prioritas'):
            mapping = labels[name]
            if sorted(mapping.values()) != list(range(len(mapping))):
                raise ValueError(f'Invalid label mapping: {name}')
            y = data[f'y_test_{name}']
            if y.shape != (len(x),):
                raise ValueError(f'Invalid test labels: {name}')
            models[name], results[name] = convert_and_check(name, x, y, mapping)
    report = {'model_version': '2.0.0', 'tolerance': TOLERANCE, 'models': results}
    (OUTPUT / 'conversion_report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    if not all(r['pass'] for r in results.values()):
        raise SystemExit('Conversion parity failed. No new TFLite models published; check report.')
    for name, content in models.items():
        (OUTPUT / f'{name}.tflite').write_bytes(content)
    print('\nKONVERSI TFLITE BERHASIL')
    print(f'Output: {OUTPUT}')


if __name__ == '__main__':
    main()
