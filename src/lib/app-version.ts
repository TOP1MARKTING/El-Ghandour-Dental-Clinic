import { Capacitor } from '@capacitor/core'

export type AppVersionConfig = {
  minAndroidVersionCode: number
  latestAndroidVersionName: string
  forceAndroidUpdate: boolean
  message: string
}

const DEFAULT_CONFIG: AppVersionConfig = {
  minAndroidVersionCode: 1,
  latestAndroidVersionName: '1.0',
  forceAndroidUpdate: true,
  message: 'فيه نسخة جديدة من تطبيق العيادة — نزّل التحديث عشان تقدر تكمّل الشغل',
}

export function isNativeAndroid() {
  if (typeof window === 'undefined') return false
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'
  } catch {
    return false
  }
}

export async function getNativeAndroidVersionCode() {
  if (!isNativeAndroid()) return null
  try {
    const { App } = await import('@capacitor/app')
    const info = await App.getInfo()
    const build = Number(info.build)
    return Number.isFinite(build) && build > 0 ? build : null
  } catch {
    return null
  }
}

export async function fetchAppVersionConfig(): Promise<AppVersionConfig> {
  try {
    const res = await fetch(`/app-version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return DEFAULT_CONFIG
    const data = (await res.json()) as Partial<AppVersionConfig>
    const min = Number(data.minAndroidVersionCode)
    return {
      minAndroidVersionCode: Number.isFinite(min) && min > 0 ? Math.floor(min) : DEFAULT_CONFIG.minAndroidVersionCode,
      latestAndroidVersionName: String(data.latestAndroidVersionName || DEFAULT_CONFIG.latestAndroidVersionName),
      forceAndroidUpdate: data.forceAndroidUpdate !== false,
      message: String(data.message || DEFAULT_CONFIG.message),
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

/** هل التطبيق الأصلي قديم ولازم ينزل نسخة جديدة؟ */
export async function needsForcedAndroidUpdate() {
  if (!isNativeAndroid()) return { required: false as const }
  const [config, installed] = await Promise.all([fetchAppVersionConfig(), getNativeAndroidVersionCode()])
  if (!config.forceAndroidUpdate || installed == null) return { required: false as const, config, installed }
  if (installed >= config.minAndroidVersionCode) return { required: false as const, config, installed }
  return { required: true as const, config, installed }
}
