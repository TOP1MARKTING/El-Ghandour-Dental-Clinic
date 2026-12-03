import type { CapacitorConfig } from '@capacitor/cli'

/**
 * غلاف أندرويد يفتح موقع العيادة اللايف داخل WebView.
 * البرانش android-apk للتجربة — مش مربوط بنشر Vercel على main.
 */
const config: CapacitorConfig = {
  appId: 'com.elghandour.dentalclinic',
  appName: 'عيادة الغندور',
  webDir: 'www',
  server: {
    url: 'https://elghandourrdentalclinic.vercel.app',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#f3f6fb',
  },
}

export default config
