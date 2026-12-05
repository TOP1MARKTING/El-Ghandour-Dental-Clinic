import { useEffect, useState } from 'react'
import { Check, Download, Monitor, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PC_APP_DOWNLOAD_URL, PC_APP_FILE_NAME } from '@/lib/app-downloads'
import { cn } from '@/lib/utils'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface NavigatorStandalone extends Navigator {
  standalone?: boolean
}

/** زر تحميل التطبيق على صفحة الدخول — أندرويد (تثبيت تلقائي أو APK)، وآيفون إضافة أيقونة للشاشة الرئيسية، وخانة للكمبيوتر */
export function InstallAppButton({ className }: { className?: string }) {
  const [iosHelp, setIosHelp] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  // standalone / already installed: على الآيفون التطبيق بيتفتح بملء الشاشة من غير شريط المتصفح
  const [isStandalone, setIsStandalone] = useState(false)
  const [ios, setIos] = useState(false)

  useEffect(() => {
    const nav = window.navigator as NavigatorStandalone
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
    const isIos = /iphone|ipad|ipod/i.test(nav.userAgent)
    setIsStandalone(standalone)
    setIos(isIos)
    // على الآيفون الخطوات تظهر لوحدها: آبل ما بتسمحش بإضافة تلقائية، فدي أقرب تجربة ممكنة
    if (isIos && !standalone) setIosHelp(true)

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setIsStandalone(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const installAndroid = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      await deferredPrompt.userChoice
      setDeferredPrompt(null)
    }
  }

  const androidButton = (
    <Button
      type="button"
      variant="outline"
      className="h-8 w-full gap-1 rounded-md border-primary/30 bg-primary/5 px-1.5 text-[11px] font-semibold text-primary hover:bg-primary/10"
      onClick={deferredPrompt ? installAndroid : undefined}
    >
      <Download className="size-3 shrink-0" />
      {isStandalone ? 'متثبّت بالفعل' : deferredPrompt ? 'تثبيت التطبيق' : 'تطبيق أندرويد'}
    </Button>
  )

  return (
    <div className={cn('grid gap-1.5', className)}>
      {/* زرارين صغيرين جنب بعض */}
      <div className="grid grid-cols-2 gap-1.5">
        {deferredPrompt || isStandalone ? (
          androidButton
        ) : (
          <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
            {androidButton}
          </a>
        )}
        <Button
          type="button"
          variant="outline"
          className="h-8 w-full gap-1 rounded-md border-sky-300/50 bg-sky-50 px-1.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100"
          onClick={() => {
            if (!isStandalone) setIosHelp((v) => !v)
          }}
        >
          {isStandalone ? <Check className="size-3 shrink-0" /> : <Plus className="size-3 shrink-0" />}
          {isStandalone ? 'متثبّت ✔' : 'تطبيق آيفون'}
        </Button>
      </div>

      {ios && iosHelp && !isStandalone ? (
        <ol className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-start text-[10px] font-semibold leading-4.5 text-muted-foreground">
          <li>1) افتح الموقع من Safari على الآيفون</li>
          <li>2) دوس على زر المشاركة (□↑)</li>
          <li>3) اختار «إضافة إلى الشاشة الرئيسية»</li>
          <li>4) دوس «إضافة» — هتظهر أيقونة الغندور وتفتح من غير شريط المتصفح</li>
        </ol>
      ) : null}

      {/* زرار الكمبيوتر — زي الأندرويد والآيفون بس تحتهم */}
      <a href={PC_APP_DOWNLOAD_URL} download={PC_APP_FILE_NAME} target="_blank" rel="noopener noreferrer">
        <Button
          type="button"
          variant="outline"
          className="h-8 w-full gap-1 rounded-md border-violet-300/50 bg-violet-50 px-1.5 text-[11px] font-semibold text-violet-700 hover:bg-violet-100"
        >
          <Monitor className="size-3 shrink-0" />
          تطبيق الكمبيوتر
        </Button>
      </a>
    </div>
  )
}
