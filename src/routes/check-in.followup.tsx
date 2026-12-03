import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, ExternalLink, Plus, UserRoundSearch, X } from 'lucide-react'
import { toast } from 'sonner'
import { errorText } from '@/lib/api-errors'
import { Field } from '@/components/clinic/ui'
import { FormPage, inputClass } from '@/components/clinic/form-layout'
import { PatientSearchPicker } from '@/components/clinic/patient-search-picker'
import { ChargeFields, useChargeForm } from '@/components/clinic/charge-fields'
import { PatientTimeline } from '@/components/clinic/patient-timeline'
import { Button } from '@/components/ui/button'
import { useCheckInFollowup, usePatients, useTodayKey } from '@/lib/clinic-hooks'
import { money, paidAtFromDayKey } from '@/lib/format'
import { patientBalance } from '@/lib/pricing'
import { doctorById, type DoctorId } from '@/lib/doctors'
import { DoctorPicker } from '@/components/clinic/doctors'
import { ArabicDatePicker } from '@/components/clinic/appointments'
import { NursePicker, requireNurseName, useSelectedNurse } from '@/components/clinic/nurse-picker'
import { cn } from '@/lib/utils'
import type { Patient } from '@/types'

type FollowupSearch = { patient?: string; checkup?: boolean }

export const Route = createFileRoute('/check-in/followup')({
  validateSearch: (s: Record<string, unknown>): FollowupSearch => {
    const patient = typeof s['patient'] === 'string' ? s['patient'] : undefined
    const checkup = s['checkup'] === true || s['checkup'] === 'true' || s['checkup'] === 1
    return {
      ...(patient ? { patient } : {}),
      ...(checkup ? { checkup: true } : {}),
    }
  },
  head: () => ({
    meta: [
      { title: 'متابعة مريض — عيادة الغندور' },
      { name: 'description', content: 'تسجيل حضور مريض سابق في الدور.' },
      { property: 'og:title', content: 'متابعة مريض — عيادة الغندور' },
      { property: 'og:description', content: 'تسجيل حضور مريض سابق في الدور.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: CheckInFollowup,
})

function CheckInFollowup() {
  const { patient: initialPatient, checkup } = Route.useSearch()
  const nav = useNavigate()
  const checkIn = useCheckInFollowup()
  const { data: patients = [] } = usePatients()
  const [patientId, setPatientId] = useState(initialPatient ?? '')
  const [oldPaid, setOldPaid] = useState('')
  const today = useTodayKey()
  const [oldPaidDay, setOldPaidDay] = useState(today)
  const [showNew, setShowNew] = useState(Boolean(checkup))
  const [saving, setSaving] = useState(false)
  const [doctor, setDoctor] = useState<DoctorId | ''>('')
  const nursePick = useSelectedNurse()
  const form = useChargeForm()

  const selected = useMemo(() => patients.find((p) => p.id === patientId) ?? null, [patients, patientId])
  const oldRemaining = selected ? patientBalance(selected) : 0
  const selectedDoctor = selected?.doctor

  const toggleNew = (open: boolean) => {
    setShowNew(open)
    if (!open) {
      form.setTreatment('')
      form.setPaid('')
      form.setDiscount(0)
    }
  }

  useEffect(() => {
    if (initialPatient) setPatientId(initialPatient)
  }, [initialPatient])

  useEffect(() => {
    setOldPaid('')
    setOldPaidDay(today)
    if (!checkup) toggleNew(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, today])

  useEffect(() => {
    if (!checkup || !patientId) return
    setShowNew(true)
    form.setTreatment('كشف')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkup, patientId])

  useEffect(() => {
    setDoctor(selectedDoctor ?? '')
  }, [patientId, selectedDoctor])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (saving) return
    if (!patientId || !selected) {
      toast.error('اختار المريض من البحث أولاً')
      return
    }
    const reason = form.treatment.trim()
    const { charge, paidN } = form
    if (showNew && !reason) {
      toast.error('اختار الحاجة الجديدة')
      return
    }
    const oldPaidN = Number(oldPaid || 0)
    if (charge.base <= 0 && paidN > 0) {
      toast.error('حط إجمالي السعر الأول')
      return
    }
    if (paidN > charge.final) {
      toast.error('المدفوع أكبر من الإجمالي')
      return
    }
    if (oldPaidN < 0 || oldPaidN > oldRemaining) {
      toast.error('المدفوع من الحساب القديم أكبر من اللي عليه')
      return
    }
    const nurse = requireNurseName(nursePick.nurse, nursePick.nurses)
    if (!nurse.ok) {
      toast.error(nurse.error)
      return
    }
    setSaving(true)
    try {
      await checkIn.mutateAsync({
        patientId,
        byName: nurse.name,
        ...(doctor ? { doctor } : {}),
        ...(reason ? { reason, isNewTreatment: true } : {}),
        ...(charge.base > 0
          ? {
              charge: {
                basePrice: charge.base,
                ...(form.discount ? { discountPercent: form.discount } : {}),
                ...(form.discountFixed ? { discountAmount: form.discountFixed } : {}),
                paidToday: paidN,
              },
            }
          : {}),
        ...(oldPaidN > 0
          ? { oldPayment: oldPaidN, oldPaymentAtMs: paidAtFromDayKey(oldPaidDay, today) }
          : {}),
      })
      const withDoctor = doctor ? ` مع ${doctorById(doctor).short}` : ''
      toast.success(
        oldPaidN > 0
          ? `اتسجل إنه جه النهاردة${withDoctor} ودفع ${money(oldPaidN)} ✅`
          : `اتسجل إنه جه النهاردة${withDoctor} ✅`,
      )
      void nav({ to: '/', replace: true })
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء التسجيل'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPage
      mode="compact"
      icon={<UserRoundSearch className="size-4" />}
      title="متابعة مريض"
      description="اختار المريض — هتشوف عمل إيه قبل كده وعليه كام"
      submitLabel={saving ? 'جاري التسجيل...' : 'تسجيل الحضور وإعطاء رقم'}
      submitDisabled={saving || !nursePick.ready}
      onSubmit={submit}
      wide={!!selected}
    >
      <NursePicker
        value={nursePick.nurse}
        onChange={nursePick.setNurse}
        nurses={nursePick.nurses}
        className="col-span-full"
      />

      <Field dense label="المريض" className="col-span-full">
        <PatientSearchPicker value={patientId} onChange={setPatientId} required minimal />
      </Field>

      {selected ? (
        <>
          <div className="col-span-full grid content-start gap-2.5 lg:col-span-1">
            <PatientSummary patient={selected} remaining={oldRemaining} />
            <Field
              dense
              label="هيدخل لمين النهاردة"
              {...(doctor && doctor !== selected.doctor
                ? { hint: `دكتوره المتابع ${doctorById(selected.doctor).short}` }
                : {})}
            >
              <DoctorPicker value={doctor} onChange={setDoctor} />
            </Field>
            <OldBalance
              oldPaid={oldPaid}
              setOldPaid={setOldPaid}
              remaining={oldRemaining}
              paidDay={oldPaidDay}
              setPaidDay={setOldPaidDay}
            />

            <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-muted-foreground">
                  {showNew ? 'كان بيعمل' : 'هيكمل على'}
                </p>
                <p className={cn('truncate font-semibold', showNew && 'text-muted-foreground line-through')}>
                  {selected.problem?.trim() || 'متابعة'}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant={showNew ? 'default' : 'outline'}
                className="h-9 shrink-0 rounded-xl"
                onClick={() => toggleNew(!showNew)}
              >
                {showNew ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showNew ? 'إلغاء الجديدة' : 'حاجة جديدة'}
              </Button>
            </div>

            {showNew ? (
              <ChargeFields
                form={form}
                treatmentLabel="هيعمل إيه النهاردة"
                treatmentName="reason"
                treatmentPlaceholder="اختار الخدمة"
                priceRequired={false}
              />
            ) : null}
          </div>

          <section className="col-span-full rounded-2xl border border-border/70 bg-muted/25 p-3 lg:col-span-1 lg:self-start">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">سجل المريض — نفس اللي عند الدكتور</p>
              <Link
                to="/patients/$patientId"
                params={{ patientId: selected.id }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                السجل كامل
              </Link>
            </div>
            <PatientTimeline patient={selected} />
          </section>
        </>
      ) : null}
    </FormPage>
  )
}

function PatientSummary({ patient: p, remaining }: { patient: Patient; remaining: number }) {
  return (
    <section className="grid content-start gap-2.5 rounded-2xl border border-border/70 bg-muted/25 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="inline-flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarClock className="size-3.5" />
          {p.lastVisit ? `آخر زيارة: ${p.lastVisit}` : 'أول مرة يتابع'}
        </p>
        <Link
          to="/patients/$patientId"
          params={{ patientId: p.id }}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
        >
          الملف كامل
          <ExternalLink className="size-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <MiniStat label="الإجمالي" value={money(p.total)} />
        <MiniStat label="المدفوع" value={money(p.paid)} tone="text-success" />
        <MiniStat
          label="الباقي"
          value={remaining > 0 ? money(remaining) : 'خالص'}
          tone={remaining > 0 ? 'text-warning' : 'text-success'}
        />
      </div>
    </section>
  )
}

function OldBalance({
  remaining,
  oldPaid,
  setOldPaid,
  paidDay,
  setPaidDay,
}: {
  remaining: number
  oldPaid: string
  setOldPaid: (v: string) => void
  paidDay: string
  setPaidDay: (v: string) => void
}) {
  if (remaining <= 0) {
    return (
      <p className="inline-flex items-center gap-1.5 rounded-xl border border-success/25 bg-success/5 px-3 py-2.5 text-sm font-semibold text-success">
        <CheckCircle2 className="size-4" />
        مفيش عليه فلوس قديمة
      </p>
    )
  }

  return (
    <div className="grid gap-1.5 rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm font-semibold">
      <label htmlFor="old-paid">
        هيدفع من اللي عليه؟ <span className="text-xs font-normal text-muted-foreground">(اختياري)</span>
      </label>
      <div className="relative">
        <input
          id="old-paid"
          className={cn(inputClass, 'bg-card pl-16')}
          type="number"
          min="0"
          max={remaining}
          step="1"
          value={oldPaid}
          onChange={(e) => setOldPaid(e.target.value)}
          placeholder="0"
        />
        <button
          type="button"
          onClick={() => setOldPaid(String(remaining))}
          className="absolute left-1.5 top-1/2 h-10 -translate-y-1/2 rounded-lg bg-primary/10 px-2.5 text-xs font-semibold text-primary"
        >
          الكل
        </button>
      </div>
      <div className="grid gap-1 text-xs font-semibold">
        تاريخ الدفع
        <ArabicDatePicker past value={paidDay} onChange={setPaidDay} className="h-9 bg-card text-sm" />
      </div>
      <p className="text-[11px] font-normal text-muted-foreground">بيتحسب في دخل يوم الدفع، مش تاريخ الحساب القديم</p>
    </div>
  )
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-card px-2.5 py-2 text-center">
      <p className="truncate text-[11px] font-semibold text-muted-foreground">{label}</p>
      <p className={cn('font-display truncate font-semibold', tone)}>{value}</p>
    </div>
  )
}