import { useEffect, useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandaloneDisplay() {
  if (typeof window === 'undefined') return false
  const mq = window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = 'standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  return mq || iosStandalone
}

function isIosSafari() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const webkit = /WebKit/i.test(ua)
  const chromeOrCriOS = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)
  return iOS && webkit && !chromeOrCriOS
}

/** زر تثبيت التطبيق على صفحة الدخول — أندرويد/كروم + تعليمات آيفون */
export function InstallAppButton({ className }: { className?: string }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [iosHelp, setIosHelp] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (isStandaloneDisplay()) {
      setInstalled(true)
      return
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed) {
    return (
      <p className={cn('rounded-xl bg-success/10 px-3 py-2 text-center text-sm font-semibold text-success', className)}>
        التطبيق متثبت على الجهاز ✅
      </p>
    )
  }

  const installChrome = async () => {
    if (!deferred || busy) return
    setBusy(true)
    try {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') setInstalled(true)
      setDeferred(null)
    } finally {
      setBusy(false)
    }
  }

  if (deferred) {
    return (
      <Button
        type="button"
        variant="outline"
        className={cn('h-11 w-full rounded-xl border-primary/30 bg-primary/5 text-primary hover:bg-primary/10', className)}
        disabled={busy}
        onClick={() => void installChrome()}
      >
        <Download className="size-4" />
        {busy ? 'جاري التثبيت...' : 'ثبّت التطبيق على الجهاز'}
      </Button>
    )
  }

  if (isIosSafari()) {
    return (
      <div className={cn('grid gap-2', className)}>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
          onClick={() => setIosHelp((v) => !v)}
        >
          <Share className="size-4" />
          ثبّت التطبيق على الآيفون
        </Button>
        {iosHelp ? (
          <ol className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5 text-start text-xs font-semibold leading-6 text-muted-foreground">
            <li>1) دوس على زر المشاركة (□↑) تحت في سفاري</li>
            <li>2) اختار «إضافة إلى الشاشة الرئيسية»</li>
            <li>3) دوس «إضافة» — هتظهر أيقونة الغندور</li>
          </ol>
        ) : null}
      </div>
    )
  }

  // متصفح يدعم التثبيت لاحقًا أو سطح مكتب بدون prompt لسه
  return (
    <p className={cn('text-center text-xs font-semibold text-muted-foreground', className)}>
      من الموبايل: قائمة المتصفح ← تثبيت التطبيق / إضافة للشاشة الرئيسية
    </p>
  )
}
