import { Bell, Trash2 } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { formatArabicDateTime, money } from '@/lib/format'
import {
  useDeleteStaffAlert,
  useIsAdmin,
  useMarkAllStaffAlertsRead,
  useMarkStaffAlertRead,
  useStaffAlerts,
} from '@/lib/clinic-hooks'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function StaffAlertsBell({ className }: { className?: string }) {
  const admin = useIsAdmin()
  const { alerts, unread, isLoading } = useStaffAlerts()
  const markOne = useMarkStaffAlertRead()
  const markAll = useMarkAllStaffAlertsRead()
  const delOne = useDeleteStaffAlert()

  if (!admin) return null

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="تنبيهات الحسابات"
          className={cn(
            'relative grid size-11 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition active:scale-95',
            className,
          )}
        >
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="absolute -left-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          ) : null}
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        dir="rtl"
        className="flex w-[88%] max-w-sm flex-col gap-0 border-border bg-card p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3 pl-8">
          <div>
            <SheetTitle className="text-base">تنبيهات الحسابات</SheetTitle>
            <SheetDescription className="text-xs">تعديل أو إلغاء دفعات من الاستقبال</SheetDescription>
          </div>
          {unread > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-lg text-xs"
              disabled={markAll.isPending}
              onClick={() => void markAll.mutateAsync()}
            >
              تعليم الكل كمقروء
            </Button>
          ) : null}
        </div>

        <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
          {isLoading ? <p className="py-8 text-center text-sm text-muted-foreground">جاري التحميل...</p> : null}
          {!isLoading && alerts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">مفيش تنبيهات لسه</p>
          ) : null}
          {alerts.map((a) => (
            <div
              key={a.id}
              className={cn(
                'rounded-2xl border px-3 py-2.5',
                a.readAt ? 'border-border/60 bg-card' : 'border-primary/25 bg-primary/5',
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold">{a.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{a.body}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {a.createdAt ? formatArabicDateTime(new Date(a.createdAt)) : ''}
                    {a.amount != null ? ` · ${money(a.amount)}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {!a.readAt ? (
                    <button
                      type="button"
                      className="rounded-lg px-2 py-1 text-[11px] font-semibold text-primary hover:bg-primary/10"
                      disabled={markOne.isPending}
                      onClick={() => void markOne.mutateAsync(a.id)}
                    >
                      مقروء
                    </button>
                  ) : null}
                  <button
                    type="button"
                    aria-label="مسح التنبيه"
                    title="مسح التنبيه"
                    className="grid size-7 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                    disabled={delOne.isPending}
                    onClick={() => void delOne.mutateAsync(a.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              {a.patientId ? (
                <Link
                  to="/patients/$patientId"
                  params={{ patientId: a.patientId }}
                  className="mt-2 inline-flex text-xs font-semibold text-primary"
                  onClick={() => {
                    if (!a.readAt) void markOne.mutateAsync(a.id)
                  }}
                >
                  فتح ملف المريض
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}
