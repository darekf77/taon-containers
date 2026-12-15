import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.domain.example.isomorphic-lib-v21',
  appName: 'Isomorphic Lib v21',
  webDir: '.taon/release-manual/mobile-dist',

  android: {
    path: 'native/android',
  },

  ios: {
    path: 'native/ios',
  },
};

export default config;
