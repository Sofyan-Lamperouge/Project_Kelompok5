"""My-Mahad V2: train two TF-IDF classifiers using saved group splits."""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import json
from pathlib import Path
import numpy as np
import tensorflow as tf
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay, accuracy_score, precision_score, recall_score, f1_score

SEED = 42
EPOCHS = 100
BATCH_SIZE = 32
PATIENCE = 15
LEARNING_RATE = 0.001
MODEL_VERSION = '2.0.0'
OUTPUT = Path(__file__).resolve().parent / 'output'


def save_json(name, value):
    (OUTPUT / name).write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding='utf-8')


def load_data():
    with np.load(OUTPUT / 'preprocessed_data.npz', allow_pickle=False) as archive:
        data = {k: archive[k] for k in archive.files}
    labels = json.loads((OUTPUT / 'labels.json').read_text(encoding='utf-8'))
    for split in ('train', 'val', 'test'):
        x = data[f'X_{split}']
        if x.ndim != 2 or x.shape[1] != data['X_train'].shape[1] or not np.isfinite(x).all():
            raise ValueError(f'Invalid features: {split}')
        for name in ('jenis', 'prioritas'):
            y = data[f'y_{split}_{name}']
            if y.shape != (len(x),) or set(np.unique(y)) != set(labels[name].values()):
                raise ValueError(f'Invalid labels: {split}/{name}')
    return data, labels


def build_model(input_size, num_classes):
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(input_size,), dtype=tf.float32),
        tf.keras.layers.Dense(64, activation='relu'),
        tf.keras.layers.Dropout(0.2),
        tf.keras.layers.Dense(32, activation='relu'),
        tf.keras.layers.Dense(num_classes, activation='softmax'),
    ])
    model.compile(optimizer=tf.keras.optimizers.Adam(learning_rate=LEARNING_RATE),
                  loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    return model


def plot_history(history, name):
    for metric in ('accuracy', 'loss'):
        fig, ax = plt.subplots(figsize=(9, 5))
        epochs = range(1, len(history[metric]) + 1)
        ax.plot(epochs, history[metric], label='Training', color='#0E7A4A')
        ax.plot(epochs, history['val_' + metric], label='Validation', color='#D4AF37')
        ax.set(title=f'{metric.title()} - {name} V2', xlabel='Epoch', ylabel=metric.title())
        ax.legend()
        ax.grid(alpha=.2)
        fig.tight_layout()
        fig.savefig(OUTPUT / f'{metric}_{name}.png', dpi=200)
        plt.close(fig)


def evaluate(model, x, y, mapping, name, split):
    names = sorted(mapping, key=mapping.get)
    ids = [mapping[n] for n in names]
    probabilities = model.predict(x, verbose=0)
    pred = probabilities.argmax(axis=1)
    cm = confusion_matrix(y, pred, labels=ids)
    metrics = {
        'accuracy': float(accuracy_score(y, pred)),
        'precision_macro': float(precision_score(y, pred, labels=ids, average='macro', zero_division=0)),
        'recall_macro': float(recall_score(y, pred, labels=ids, average='macro', zero_division=0)),
        'macro_f1': float(f1_score(y, pred, labels=ids, average='macro', zero_division=0)),
        'loss': float(model.evaluate(x, y, verbose=0)[0]),
        'n_samples': int(len(y)),
        'labels': mapping,
        'classification_report': classification_report(y, pred, labels=ids, target_names=names, output_dict=True, zero_division=0),
        'confusion_matrix': cm.tolist(),
    }
    if name == 'prioritas':
        high, low = mapping['tinggi'], mapping['rendah']
        metrics['high_priority_recall'] = float(recall_score(y, pred, labels=[high], average='macro', zero_division=0))
        metrics['high_predicted_as_low'] = int(np.sum((y == high) & (pred == low)))
        metrics['n_high'] = int(np.sum(y == high))
    print(f'\n{name.upper()} - {split.upper()}')
    print(classification_report(y, pred, labels=ids, target_names=names, zero_division=0))
    fig, ax = plt.subplots(figsize=(10, 8))
    ConfusionMatrixDisplay(cm, display_labels=names).plot(ax=ax, cmap='Greens', xticks_rotation=45, colorbar=False)
    ax.set_title(f'{name.title()} V2 - {split}')
    fig.tight_layout()
    suffix = '' if split == 'test' else '_validation'
    fig.savefig(OUTPUT / f'confusion_matrix_{name}{suffix}.png', dpi=200)
    plt.close(fig)
    return metrics


def train_model(name, data, mapping):
    tf.keras.backend.clear_session()
    tf.keras.utils.set_random_seed(SEED)
    model = build_model(data['X_train'].shape[1], len(mapping))
    weights = {mapping['rendah']: 1., mapping['sedang']: 1., mapping['tinggi']: 1.5} if name == 'prioritas' else None
    print(f'\nTRAINING MODEL {name.upper()} V2')
    model.summary()
    history = model.fit(data['X_train'], data[f'y_train_{name}'],
                        validation_data=(data['X_val'], data[f'y_val_{name}']),
                        epochs=EPOCHS, batch_size=BATCH_SIZE, class_weight=weights,
                        callbacks=[tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=PATIENCE, restore_best_weights=True, verbose=1)], verbose=1)
    model.save(OUTPUT / f'{name}.keras')
    h = {k: [float(v) for v in values] for k, values in history.history.items()}
    save_json(f'history_{name}.json', h)
    plot_history(h, name)
    val = evaluate(model, data['X_val'], data[f'y_val_{name}'], mapping, name, 'validation')
    test = evaluate(model, data['X_test'], data[f'y_test_{name}'], mapping, name, 'test')
    metrics = dict(test, model=name, model_version=MODEL_VERSION, n_test=test['n_samples'], test_loss=test['loss'],
                   validation=val, epochs_trained=len(h['loss']), best_epoch=int(np.argmin(h['val_loss'])+1),
                   input_size=int(data['X_train'].shape[1]), num_classes=len(mapping), class_weight=weights,
                   data_source='sintetis', split='group-stratified')
    save_json(f'metrics_{name}.json', metrics)
    return metrics


def main():
    data, labels = load_data()
    print(f'AI MY-MAHAD V2 | TensorFlow {tf.__version__}')
    for split in ('train', 'val', 'test'):
        print(f'{split}: {data[f"X_{split}"].shape}')
    jenis = train_model('jenis', data, labels['jenis'])
    prioritas = train_model('prioritas', data, labels['prioritas'])
    summary = {'model_version': MODEL_VERSION, 'architecture': 'TF-IDF unigram + bigram / Dense64 / Dropout0.2 / Dense32 / Softmax',
               'jenis': {k: jenis[k] for k in ('accuracy', 'macro_f1', 'n_test')},
               'prioritas': {k: prioritas[k] for k in ('accuracy', 'macro_f1', 'high_priority_recall', 'high_predicted_as_low', 'n_high', 'n_test')}}
    save_json('training_summary.json', summary)
    print('\nTRAINING SELESAI V2\n' + '=' * 55)
    print(f"Model Jenis Accuracy     : {jenis['accuracy']:.2%}")
    print(f"Model Jenis Macro F1     : {jenis['macro_f1']:.2%}")
    print(f"Model Prioritas Accuracy : {prioritas['accuracy']:.2%}")
    print(f"Model Prioritas Macro F1 : {prioritas['macro_f1']:.2%}")
    print(f"High Priority Recall     : {prioritas['high_priority_recall']:.2%}")
    print(f"High Predicted as Low    : {prioritas['high_predicted_as_low']} / {prioritas['n_high']}")
    print(f"Output: {OUTPUT}")


if __name__ == '__main__':
    main()
