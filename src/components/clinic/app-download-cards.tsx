import { Monitor, Smartphone } from 'lucide-react'
import {
  ANDROID_APP_DOWNLOAD_URL,
  ANDROID_APP_FILE_NAME,
  PC_APP_DOWNLOAD_URL,
  PC_APP_FILE_NAME,
} from '@/lib/app-downloads'
import { cn } from '@/lib/utils'

export function AppDownloadCards({ className }: { className?: string }) {
  return (
    <div className={cn('grid grid-cols-2 gap-2.5', className)}>
      <a
        href={ANDROID_APP_DOWNLOAD_URL}
        download={ANDROID_APP_FILE_NAME}
        className="group flex flex-col items-center gap-1.5 rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-emerald-50 to-white px-3 py-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500/45 hover:shadow-md"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700 transition group-hover:bg-emerald-500/15">
          <Smartphone className="size-5" />
        </span>
        <span className="text-xs font-bold text-emerald-800">تطبيق أندرويد</span>
        <span className="text-[10px] font-medium text-emerald-700/70">APK · تحميل مباشر</span>
      </a>
      <a
        href={PC_APP_DOWNLOAD_URL}
        download={PC_APP_FILE_NAME}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col items-center gap-1.5 rounded-2xl border border-sky-500/25 bg-gradient-to-b from-sky-50 to-white px-3 py-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-sky-500/45 hover:shadow-md"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-sky-500/10 text-sky-700 transition group-hover:bg-sky-500/15">
          <Monitor className="size-5" />
        </span>
        <span className="text-xs font-bold text-sky-800">تطبيق الكمبيوتر</span>
        <span className="text-[10px] font-medium text-sky-700/70">Windows · ZIP</span>
      </a>
    </div>
  )
}
