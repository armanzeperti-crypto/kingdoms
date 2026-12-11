import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ir.persianempire.shahanshah',
  appName: 'شاهنشاه: امپراتوری پارس',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0B0E14',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#D4AF37',
    },
  },
};

export default config;
