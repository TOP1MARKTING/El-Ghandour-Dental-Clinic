import { Link } from '@tanstack/react-router'
import { useState, type ReactNode } from 'react'
import { Ban, Pencil, Stethoscope, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { ToothIcon } from '@/components/clinic/dental-icons'
import { actorLabel } from '@/lib/auth-context'
import { errorText } from '@/lib/api-errors'
import { useCancelPayment, useUpdatePaymentAmount } from '@/lib/clinic-hooks'
import { groupByDay, money, timeLabel, withWeekday } from '@/lib/format'
import { cn } from '@/lib/utils'
import { isActivePayment } from '@/lib/clinic-api'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { inputClass } from '@/components/clinic/form-layout'
import type { Payment, PaymentKind } from '@/types'

export const KIND_LABEL: Record<PaymentKind, string> = {
  كشف: 'كشف',
  علاج: 'علاج',
  دفعة: 'دفعة من الباقي',
}

const KIND_STYLE: Record<PaymentKind, { icon: ReactNode; tone: string }> = {
  كشف: { icon: <Stethoscope className="size-4" />, tone: 'bg-sky-500/15 text-sky-700' },
  علاج: { icon: <ToothIcon className="size-4" />, tone: 'bg-teal-500/15 text-teal-700' },
  دفعة: { icon: <Wallet className="size-4" />, tone: 'bg-emerald-500/15 text-emerald-700' },
}

export type KindFilter = PaymentKind | 'all'

export const KIND_FILTERS: { id: KindFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'كشف', label: 'كشف' },
  { id: 'علاج', label: 'علاج' },
  { id: 'دفعة', label: 'من الباقي' },
]

export function KindFilterTabs({
  value,
  onChange,
  payments,
}: {
  value: KindFilter
  onChange: (v: KindFilter) => void
  payments: Payment[]
}) {
  return (
    <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted/70 p-1 max-sm:w-full sm:flex">
      {KIND_FILTERS.map((f) => {
        const count = f.id === 'all' ? payments.length : payments.filter((p) => p.kind === f.id).length
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange(f.id)}
            className={cn(
              'min-h-8 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition sm:px-2.5',
              value === f.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
            )}
          >
            {f.label}
            {count ? <span className="ms-1 text-[10px] opacity-70">{count}</span> : null}
          </button>
        )
      })}
    </div>
  )
}

/** دفعات متجمعة باليوم — كل يوم ومجموعه */
export function PaymentList({
  payments,
  dayHeaders = true,
  nameOf = (p) => p.patient,
  twoColumns = false,
  className,
  allowCancel = false,
}: {
  payments: Payment[]
  dayHeaders?: boolean
  nameOf?: (p: Payment) => string
  /** الأيام تتوزع على عمودين في الشاشات الكبيرة */
  twoColumns?: boolean
  className?: string
  allowCancel?: boolean
}) {
  return (
    <div className={cn('grid grid-cols-1 content-start items-start gap-3', twoColumns && 'lg:grid-cols-2', className)}>
      {groupByDay(payments, (p) => p.createdAt ?? 0).map((group) => (
        <div key={group.key}>
          {dayHeaders ? (
            <p className="mb-1.5 flex items-center justify-between text-xs font-bold text-muted-foreground">
              <span>{group.label}</span>
              <span className="text-success">
                {money(group.items.filter(isActivePayment).reduce((s, p) => s + p.amount, 0))}
              </span>
            </p>
          ) : null}
          <ul className="divide-y divide-border/60 overflow-hidden rounded-xl border border-border/60 bg-card">
            {group.items.map((p) => {
              const cancelled = Boolean(p.cancelled)
              return (
                <li key={p.id} className={cn('flex items-center gap-3 px-3 py-2', cancelled && 'opacity-60')}>
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', KIND_STYLE[p.kind].tone)}>
                    {KIND_STYLE[p.kind].icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/patients/$patientId"
                      params={{ patientId: p.patientId }}
                      className="block truncate text-sm font-semibold hover:text-primary"
                    >
                      {nameOf(p) || 'مريض محذوف'}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      {[
                        KIND_LABEL[p.kind],
                        cancelled ? 'ملغاة' : '',
                        p.note,
                        p.method && p.method !== 'نقدي' ? p.method : '',
                        p.by ? `بواسطة ${actorLabel(p.by)}` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p
                      className={cn(
                        'font-display text-sm font-semibold',
                        cancelled ? 'text-muted-foreground line-through' : 'text-success',
                      )}
                    >
                      +{money(p.amount)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {cancelled && p.cancelledAt
                        ? `اتلغت ${timeLabel(p.cancelledAt)}`
                        : p.createdAt
                          ? timeLabel(p.createdAt)
                          : withWeekday(p.date, p.createdAt)}
                    </p>
                  </div>
                  {allowCancel && !cancelled ? <PaymentActions payment={p} /> : null}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

function PaymentActions({ payment }: { payment: Payment }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <EditPaymentButton payment={payment} />
      <CancelPaymentButton paymentId={payment.id} amount={payment.amount} />
    </div>
  )
}

export function CancelPaymentButton({ paymentId, amount }: { paymentId: string; amount: number }) {
  const cancel = useCancelPayment()

  const run = async () => {
    if (!window.confirm(`تلغي الدفعة ${money(amount)}؟\nهتتشال من الدخل وهتفضل ظاهرة في السجل.\nهيبعت تنبيه للدكتور.`)) return
    try {
      await cancel.mutateAsync(paymentId)
      toast.success('اتلغت الدفعة ✅')
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الإلغاء'))
    }
  }

  return (
    <button
      type="button"
      onClick={() => void run()}
      disabled={cancel.isPending}
      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-40"
      title="إلغاء الدفعة الغلط"
      aria-label="إلغاء الدفعة"
    >
      <Ban className="size-3.5" />
      إلغاء
    </button>
  )
}

export function EditPaymentButton({ payment }: { payment: Payment }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(String(payment.amount))
  const update = useUpdatePaymentAmount()

  const save = async () => {
    const amount = Math.round(Number(value || 0))
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error('أدخل مبلغ صحيح')
      return
    }
    if (amount === payment.amount) {
      setOpen(false)
      return
    }
    try {
      await update.mutateAsync({ paymentId: payment.id, amount })
      toast.success(`اتعدّل المبلغ إلى ${money(amount)} ✅`)
      setOpen(false)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء التعديل'))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (v) setValue(String(payment.amount))
      }}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100"
        title="تعديل مبلغ الدفعة"
        aria-label="تعديل الدفعة"
      >
        <Pencil className="size-3.5" />
        تعديل
      </button>
      <DialogContent dir="rtl" className="rounded-3xl">
        <DialogHeader className="text-right">
          <DialogTitle>تعديل الدفعة</DialogTitle>
          <DialogDescription>
            المريض: {payment.patient || '—'} · المبلغ الحالي {money(payment.amount)}. التعديل هيبعت تنبيه للدكتور.
          </DialogDescription>
        </DialogHeader>
        <label className="grid gap-1.5 text-sm font-semibold">
          المبلغ الجديد
          <input
            className={inputClass}
            type="number"
            min="1"
            step="1"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
          />
        </label>
        <DialogFooter className="gap-2 sm:flex-row-reverse">
          <Button onClick={() => void save()} disabled={update.isPending}>
            {update.isPending ? 'جاري الحفظ...' : 'حفظ التعديل'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline">إلغاء</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
