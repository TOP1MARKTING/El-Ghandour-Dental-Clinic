import { useState } from 'react'
import { Download, Monitor, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** زر تحميل التطبيق على صفحة الدخول — أندرويد APK، وآيفون إضافة للشاشة الرئيسية، وخانة للكمبيوتر */
export function InstallAppButton({ className }: { className?: string }) {
  const [iosHelp, setIosHelp] = useState(false)
  const [androidHelp, setAndroidHelp] = useState(false)

  return (
    <div className={cn('grid gap-2', className)}>
      {/* زرارين صغيرين جنب بعض */}
      <div className="grid grid-cols-2 gap-2">
        <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
          <Button
            type="button"
            variant="outline"
            className="h-9 w-full gap-1 rounded-lg border-primary/30 bg-primary/5 px-2 text-xs font-semibold text-primary hover:bg-primary/10"
            onClick={() => setAndroidHelp((v) => !v)}
          >
            <Download className="size-3.5 shrink-0" />
            تطبيق أندرويد
          </Button>
        </a>
        <Button
          type="button"
          variant="outline"
          className="h-9 w-full gap-1 rounded-lg border-sky-300/50 bg-sky-50 px-2 text-xs font-semibold text-sky-700 hover:bg-sky-100"
          onClick={() => setIosHelp((v) => !v)}
        >
          <Share className="size-3.5 shrink-0" />
          تطبيق آيفون
        </Button>
      </div>

      {androidHelp ? (
        <p className="text-center text-[10px] font-semibold text-muted-foreground">
          بينزّل ملف APK وتثبّته على الموبايل زي أي تطبيق
        </p>
      ) : null}

      {iosHelp ? (
        <ol className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-start text-[11px] font-semibold leading-5 text-muted-foreground">
          <li>1) افتح الموقع من Safari على الآيفون</li>
          <li>2) دوس على زر المشاركة (□↑)</li>
          <li>3) اختار «إضافة إلى الشاشة الرئيسية»</li>
          <li>4) دوس «إضافة» — هتظهر أيقونة الغندور وتفتح من غير شريط المتصفح</li>
        </ol>
      ) : null}

      {/* خانة الكمبيوتر — تطبيق ويندوز جاهز على هذا الجهاز */}
      <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-2.5 py-2">
        <Monitor className="size-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs font-bold text-foreground">تطبيق الكمبيوتر</p>
          <p className="text-[10px] font-semibold text-muted-foreground">
            ينزّل ملف التثبيت (exe) ويتثبّت على الجهاز كأي تطبيق
          </p>
        </div>
        <a
          href="/downloads/pc/ElGhandour-clinic-setup.exe"
          download="ElGhandour-clinic-setup.exe"
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          <Download className="size-3.5" />
          تحميل
        </a>
      </div>
    </div>
  )
}
