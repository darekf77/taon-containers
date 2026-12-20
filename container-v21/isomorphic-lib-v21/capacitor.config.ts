import type { CapacitorConfig } from '@capacitor/cli';

const devServerUrl = process.env.TAON_CAPACITOR_DEV_SERVER_URL;

const config: CapacitorConfig = {
  ...(devServerUrl
    ? {
        server: {
          url: devServerUrl,
          cleartext: true,
        },
      }
    : {}),

  appId: 'com.domain.example.isomorphiclibv21',
  appName: 'IsomorphicLibV21',
  webDir: '.taon/release-manual/mobile-dist',

  includePlugins: [],

  plugins: {
    CapacitorHttp: {
      enabled: !devServerUrl,
    },
  },

  android: {
    path: 'native/android',
  },

  ios: {
    path: 'native/ios',
  },
};

export default config;
