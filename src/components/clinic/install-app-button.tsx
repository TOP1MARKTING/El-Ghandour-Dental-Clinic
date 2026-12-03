import { useState } from 'react'
import { Download, Monitor, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** زر تحميل التطبيق على صفحة الدخول — أندرويد APK، وآيفون إضافة للشاشة الرئيسية، وخانة للكمبيوتر */
export function InstallAppButton({ className }: { className?: string }) {
  const [iosHelp, setIosHelp] = useState(false)
  const [androidHelp, setAndroidHelp] = useState(false)

  return (
    <div className={cn('grid gap-1.5', className)}>
      {/* زرارين صغيرين جنب بعض */}
      <div className="grid grid-cols-2 gap-1.5">
        <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
          <Button
            type="button"
            variant="outline"
            className="h-8 w-full gap-1 rounded-md border-primary/30 bg-primary/5 px-1.5 text-[11px] font-semibold text-primary hover:bg-primary/10"
            onClick={() => setAndroidHelp((v) => !v)}
          >
            <Download className="size-3 shrink-0" />
            تطبيق أندرويد
          </Button>
        </a>
        <Button
          type="button"
          variant="outline"
          className="h-8 w-full gap-1 rounded-md border-sky-300/50 bg-sky-50 px-1.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100"
          onClick={() => setIosHelp((v) => !v)}
        >
          <Share className="size-3 shrink-0" />
          تطبيق آيفون
        </Button>
      </div>

      {androidHelp ? (
        <p className="text-center text-[10px] font-semibold text-muted-foreground">
          بينزّل ملف APK وتثبّته على الموبايل زي أي تطبيق
        </p>
      ) : null}

      {iosHelp ? (
        <ol className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-start text-[10px] font-semibold leading-4.5 text-muted-foreground">
          <li>1) افتح الموقع من Safari على الآيفون</li>
          <li>2) دوس على زر المشاركة (□↑)</li>
          <li>3) اختار «إضافة إلى الشاشة الرئيسية»</li>
          <li>4) دوس «إضافة» — هتظهر أيقونة الغندور وتفتح من غير شريط المتصفح</li>
        </ol>
      ) : null}

      {/* زرار الكمبيوتر — زي الأندرويد والآيفون بس تحتهم */}
      <a href="/downloads/pc/ElGhandour-clinic-setup.exe" download="ElGhandour-clinic-setup.exe">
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
