#!/bin/sh
# Installs Expo and every library at versions that match each other.
set -e
npm install expo@latest
npx expo install react react-dom react-native react-native-web expo-router expo-linking \
  expo-constants expo-status-bar react-native-safe-area-context react-native-screens \
  expo-notifications expo-camera react-native-svg react-native-qrcode-svg \
  @react-native-async-storage/async-storage @expo/vector-icons
npx expo install typescript @types/react -- --save-dev
echo "Done. Run: npx expo start"
