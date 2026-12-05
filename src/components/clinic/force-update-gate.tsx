import { useEffect, useState, type ReactNode } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { AppDownloadCards } from '@/components/clinic/app-download-cards'
import { ToothIcon } from '@/components/clinic/dental-icons'
import { Button } from '@/components/ui/button'
import { isNativeAndroid, needsForcedAndroidUpdate, type AppVersionConfig } from '@/lib/app-version'

/**
 * على تطبيق الأندرويد فقط: لو النسخة الأصلية أقدم من minAndroidVersionCode
 * في public/app-version.json (بعد تحديث GitHub/Vercel) — يقفل الشغل ويعرض أزرار التحميل.
 */
export function ForceUpdateGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'ok' }
    | { status: 'blocked'; config: AppVersionConfig; installed: number }
  >(() => ({ status: isNativeAndroid() ? 'loading' : 'ok' }))

  const check = async () => {
    setState({ status: 'loading' })
    try {
      const result = await needsForcedAndroidUpdate()
      if (result.required) {
        setState({ status: 'blocked', config: result.config, installed: result.installed })
      } else {
        setState({ status: 'ok' })
      }
    } catch {
      // لو فشل الفحص، ما نقفّلش العيادة بالغلط
      setState({ status: 'ok' })
    }
  }

  useEffect(() => {
    void check()
  }, [])

  if (state.status === 'loading') {
    return (
      <div dir="rtl" className="grid min-h-dvh place-items-center bg-scene">
        <div className="animate-rise text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-clinic">
            <ToothIcon className="size-8" strokeWidth={1.6} />
          </span>
          <p className="mt-4 text-sm text-muted-foreground">جاري التأكد من نسخة التطبيق...</p>
        </div>
      </div>
    )
  }

  if (state.status === 'ok') return children

  const { config, installed } = state

  return (
    <div dir="rtl" className="flex min-h-dvh overflow-y-auto bg-scene px-4 py-6">
      <div className="m-auto w-full max-w-lg rounded-3xl border border-destructive/30 bg-card p-6 shadow-clinic sm:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
          <Download className="size-7" />
        </span>
        <h1 className="mt-4 text-center text-xl font-bold sm:text-2xl">لازم تنزّل التطبيق الجديد</h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-muted-foreground">{config.message}</p>
        <p className="mt-3 rounded-xl bg-muted/60 px-3 py-2 text-center text-xs font-semibold text-muted-foreground">
          نسختك الحالية: <span dir="ltr">{installed}</span>
          {' · '}
          المطلوب: <span dir="ltr">{config.minAndroidVersionCode}</span>
          {config.latestAndroidVersionName ? (
            <>
              {' '}
              (<span dir="ltr">{config.latestAndroidVersionName}</span>)
            </>
          ) : null}
        </p>

        <div className="mt-5">
          <AppDownloadCards />
        </div>

        <Button type="button" variant="outline" className="mt-4 h-11 w-full rounded-xl" onClick={() => void check()}>
          <RefreshCw className="size-4" />
          حدّثت التطبيق؟ اضغط للتأكد
        </Button>
        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          نزّل ملف الأندرويد وثبّته، وبعدين افتح التطبيق من الأيقونة الجديدة.
        </p>
      </div>
    </div>
  )
}
