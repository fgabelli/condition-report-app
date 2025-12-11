import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.conditionreport.app',
  appName: 'Condition Report',
  webDir: 'dist/public',
  server: {
    // Per development, abilita live reload
    // url: 'http://192.168.1.x:3000',
    // cleartext: true
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    scheme: 'Condition Report',
    backgroundColor: '#ffffff',
  },
  plugins: {
    Camera: {
      // Permessi fotocamera
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#1e40af',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#1e40af',
    },
  },
};

export default config;
