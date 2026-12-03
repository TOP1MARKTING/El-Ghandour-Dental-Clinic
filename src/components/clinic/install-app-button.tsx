import { useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function isIosDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return iOS
}

/** زر تحميل التطبيق على صفحة الدخول — أندرويد APK، وآيفون إضافة للشاشة الرئيسية */
export function InstallAppButton({ className }: { className?: string }) {
  const [iosHelp, setIosHelp] = useState(false)

  if (isIosDevice()) {
    return (
      <div className={cn('grid gap-1', className)}>
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full gap-1.5 rounded-lg border-primary/30 bg-primary/5 text-sm text-primary hover:bg-primary/10"
          onClick={() => setIosHelp((v) => !v)}
        >
          <Share className="size-3.5" />
          إضافة التطبيق على الشاشة الرئيسية
        </Button>
        {iosHelp ? (
          <ol className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-start text-[11px] font-semibold leading-5 text-muted-foreground">
            <li>1) دوس على زر المشاركة (□↑) تحت في سفاري</li>
            <li>2) اختار «إضافة إلى الشاشة الرئيسية»</li>
            <li>3) دوس «إضافة» — هتظهر أيقونة الغندور وتفتح من غير شريط المتصفح</li>
          </ol>
        ) : null}
      </div>
    )
  }

  return (
    <div className={cn('grid gap-1', className)}>
      <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full gap-1.5 rounded-lg border-primary/30 bg-primary/5 text-sm text-primary hover:bg-primary/10"
        >
          <Download className="size-3.5" />
          تحميل تطبيق أندرويد
        </Button>
      </a>
      <p className="text-center text-[10px] font-semibold text-muted-foreground">
        بينزّل ملف APK وتثبّته على الموبايل زي أي تطبيق
      </p>
    </div>
  )
}
