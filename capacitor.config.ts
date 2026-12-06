import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.woofdoku.app',
  appName: '汪汪數獨',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFF9F0',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#FFF9F0',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#FFF9F0',
      overlaysWebView: false,
    },
  },
};

export default config;
