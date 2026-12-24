import type { CapacitorConfig } from '@capacitor/cli';

const devServerUrl = process.env.TAON_CAPACITOR_DEV_SERVER_URL;

const installLocally = process.env.TAON_CAPACITOR_INSTALL_LOCALLY === 'true';

const enableDebugging = !!devServerUrl || installLocally;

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

  // server: { DOES NOT WORK
  //   // fake real domain on device
  //   hostname: '',
  //   androidScheme: 'https',
  // },

  includePlugins: [],

  loggingBehavior: enableDebugging ? 'production' : 'none',

  plugins: {
    CapacitorHttp: {
      enabled: !devServerUrl,
    },
  },

  android: {
    path: 'native/android',
    webContentsDebuggingEnabled: enableDebugging,
  },

  ios: {
    path: 'native/ios',
    webContentsDebuggingEnabled: enableDebugging,
  },
};

export default config;
