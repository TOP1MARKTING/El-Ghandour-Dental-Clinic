import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function isIosDevice() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return iOS
}

/** زر تحميل تطبيق أندرويد الحقيقي (APK) على صفحة الدخول */
export function InstallAppButton({ className }: { className?: string }) {
  if (isIosDevice()) {
    return (
      <p className={cn('rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5 text-center text-xs font-semibold leading-6 text-muted-foreground', className)}>
        على الآيفون مفيش تنزيل APK — التطبيق الرسمي للآيفون بييجي من App Store
      </p>
    )
  }

  return (
    <div className={cn('grid gap-1.5', className)}>
      <a href="/downloads/el-ghandour-clinic.apk" download="el-ghandour-clinic.apk">
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full rounded-xl border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"
        >
          <Download className="size-4" />
          تحميل تطبيق أندرويد
        </Button>
      </a>
      <p className="text-center text-[11px] font-semibold text-muted-foreground">
        بينزّل ملف APK وتثبّته على الموبايل زي أي تطبيق
      </p>
    </div>
  )
}
