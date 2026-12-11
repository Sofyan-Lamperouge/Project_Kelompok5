const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Mendukung aset model TensorFlow Lite
config.resolver.assetExts = [
  ...new Set([
    ...config.resolver.assetExts,
    'tflite',
  ]),
];

module.exports = config;