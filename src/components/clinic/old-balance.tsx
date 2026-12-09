import { useState } from 'react'
import { History } from 'lucide-react'
import { toast } from 'sonner'
import { ArabicDatePicker } from '@/components/clinic/appointments'
import { Field } from '@/components/clinic/ui'
import { inputClass } from '@/components/clinic/form-layout'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { NursePicker, requireNurseName, useSelectedNurse } from '@/components/clinic/nurse-picker'
import { errorText } from '@/lib/api-errors'
import { useAddOldBalance, useTodayKey } from '@/lib/clinic-hooks'
import { dayKey, money, paidAtFromDayKey } from '@/lib/format'
import { cn } from '@/lib/utils'

export function useOldBalanceForm() {
  const today = useTodayKey()
  const [label, setLabel] = useState('')
  const [total, setTotal] = useState('')
  const [paid, setPaid] = useState('')
  const [paidDay, setPaidDay] = useState(today || dayKey())
  const totalN = Math.round(Number(total || 0))
  const paidN = Math.round(Number(paid || 0))
  return {
    label,
    setLabel,
    total,
    setTotal,
    paid,
    setPaid,
    paidDay,
    setPaidDay,
    totalN,
    paidN,
    remaining: Math.max(0, totalN - paidN),
    /** "" لو الأرقام سليمة */
    error: totalN <= 0 ? 'اكتب إجمالي الحساب القديم' : paidN < 0 || paidN > totalN ? 'المدفوع أكبر من الإجمالي' : '',
    reset: () => {
      setLabel('')
      setTotal('')
      setPaid('')
      setPaidDay(dayKey())
    },
  }
}

export type OldBalanceForm = ReturnType<typeof useOldBalanceForm>

export function OldBalanceFields({ form }: { form: OldBalanceForm }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Field dense label="كان بيعمل إيه" hint="اختياري" className="col-span-2">
        <input
          className={cn(inputClass, 'bg-card')}
          value={form.label}
          onChange={(e) => form.setLabel(e.target.value)}
          placeholder="مثال: تقويم"
        />
      </Field>
      <Field dense label="الإجمالي">
        <input
          className={cn(inputClass, 'bg-card')}
          type="number"
          min="0"
          step="1"
          value={form.total}
          onChange={(e) => form.setTotal(e.target.value)}
          placeholder="0"
        />
      </Field>
      <Field dense label="المدفوع">
        <input
          className={cn(inputClass, 'bg-card')}
          type="number"
          min="0"
          step="1"
          value={form.paid}
          onChange={(e) => form.setPaid(e.target.value)}
          placeholder="0"
        />
      </Field>
      {form.paidN > 0 ? (
        <Field dense label="تاريخ الدفع (للدخل)" className="col-span-2">
          <ArabicDatePicker past value={form.paidDay} onChange={form.setPaidDay} className="h-10 bg-card" />
          <p className="mt-1 text-[11px] font-medium text-muted-foreground">
            المبلغ ده هينزل في حسابات اليوم اللي تختاره (نهاردة أو يوم سابق).
          </p>
        </Field>
      ) : null}
      <div className="col-span-2 flex items-center justify-between rounded-xl border border-border/70 bg-card px-3 py-2 text-sm font-semibold">
        <span className="text-muted-foreground">الباقي</span>
        <span className={cn('font-display', form.remaining > 0 ? 'text-warning' : 'text-success')}>
          {money(form.remaining)}
        </span>
      </div>
    </div>
  )
}

export function OldBalanceDialog({ patientId, patientName }: { patientId: string; patientName: string }) {
  const [open, setOpen] = useState(false)
  const add = useAddOldBalance()
  const form = useOldBalanceForm()
  const nursePick = useSelectedNurse()
  const today = useTodayKey()

  const save = async () => {
    if (form.error) {
      toast.error(form.error)
      return
    }
    const nurse = requireNurseName(nursePick.nurse, nursePick.nurses)
    if (!nurse.ok) {
      toast.error(nurse.error)
      return
    }
    try {
      await add.mutateAsync({
        patientId,
        patientName,
        label: form.label,
        total: form.totalN,
        paid: form.paidN,
        byName: nurse.name,
        ...(form.paidN > 0 ? { paidAtMs: paidAtFromDayKey(form.paidDay, today) } : {}),
      })
      toast.success(
        form.paidN > 0
          ? `اتسجل الحساب القديم · المدفوع ${money(form.paidN)} نزل في الدخل · الباقي ${money(form.remaining)}`
          : `اتسجل الحساب القديم · الباقي ${money(form.remaining)}`,
      )
      form.reset()
      setOpen(false)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الحفظ'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mt-2 h-10 w-full rounded-xl text-sm">
          <History className="size-4" />
          إضافة حساب قديم
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="rounded-3xl">
        <DialogHeader className="text-right">
          <DialogTitle>حساب قديم — {patientName}</DialogTitle>
          <DialogDescription>
            حساب من قبل السيستم. لو في مبلغ مدفوع، اختار يوم نزوله في الحسابات (نهاردة أو يوم تاني).
          </DialogDescription>
        </DialogHeader>
        <NursePicker value={nursePick.nurse} onChange={nursePick.setNurse} nurses={nursePick.nurses} />
        <OldBalanceFields form={form} />
        <DialogFooter className="gap-2 sm:flex-row-reverse">
          <Button onClick={() => void save()} disabled={add.isPending || !nursePick.ready}>
            {add.isPending ? 'جاري الحفظ...' : 'حفظ الحساب القديم'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline">إلغاء</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
