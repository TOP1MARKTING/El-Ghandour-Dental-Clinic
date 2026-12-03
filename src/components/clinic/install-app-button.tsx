import { useState } from 'react'
import { Download, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** زر تحميل التطبيق على صفحة الدخول — أندرويد APK، وآيفون إضافة للشاشة الرئيسية */
export function InstallAppButton({ className }: { className?: string }) {
  const [iosHelp, setIosHelp] = useState(false)
  const [androidHelp, setAndroidHelp] = useState(false)

  return (
    <div className={cn('grid gap-1.5', className)}>
      <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full gap-1.5 rounded-lg border-primary/30 bg-primary/5 text-sm text-primary hover:bg-primary/10"
          onClick={() => setAndroidHelp((v) => !v)}
        >
          <Download className="size-3.5" />
          تحميل تطبيق أندرويد
        </Button>
      </a>
      {androidHelp ? (
        <p className="text-center text-[10px] font-semibold text-muted-foreground">
          بينزّل ملف APK وتثبّته على الموبايل زي أي تطبيق
        </p>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-1.5 rounded-lg border-sky-300/50 bg-sky-50 text-sm text-sky-700 hover:bg-sky-100"
        onClick={() => setIosHelp((v) => !v)}
      >
        <Share className="size-3.5" />
        إضافة التطبيق على الشاشة الرئيسية (آيفون)
      </Button>
      {iosHelp ? (
        <ol className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-start text-[11px] font-semibold leading-5 text-muted-foreground">
          <li>1) افتح الموقع من Safari على الآيفون</li>
          <li>2) دوس على زر المشاركة (□↑)</li>
          <li>3) اختار «إضافة إلى الشاشة الرئيسية»</li>
          <li>4) دوس «إضافة» — هتظهر أيقونة الغندور وتفتح من غير شريط المتصفح</li>
        </ol>
      ) : null}
    </div>
  )
}
