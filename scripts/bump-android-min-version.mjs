/**
 * أول ما تعمل تحديث وتبني APK جديد:
 * 1) زوّد versionCode في android/app/build.gradle
 * 2) شغّل: node scripts/bump-android-min-version.mjs
 * 3) ارفع الـ APK الجديد لـ download-cdn/downloads ثم: npm run apps:upload
 * 4) ادفع على GitHub — الموقع هيقرأ app-version.json والأندرويد القديم هيتقفل
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const file = resolve('public/app-version.json')
const raw = JSON.parse(readFileSync(file, 'utf8'))
const next = Number(raw.minAndroidVersionCode || 1) + 1
raw.minAndroidVersionCode = next
raw.latestAndroidVersionName = String(raw.latestAndroidVersionName || '1.0')
raw.forceAndroidUpdate = true
raw.message =
  raw.message || 'فيه نسخة جديدة من تطبيق العيادة — نزّل التحديث عشان تقدر تكمّل الشغل'
writeFileSync(file, `${JSON.stringify(raw, null, 2)}\n`)
console.log(`minAndroidVersionCode -> ${next}`)
console.log('تأكد إن versionCode في android/app/build.gradle بقى نفس الرقم أو أعلى، وابنِ APK جديد.')
