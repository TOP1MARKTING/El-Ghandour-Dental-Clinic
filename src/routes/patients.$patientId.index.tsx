import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { FormEvent, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  BadgePercent,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  MapPin,
  NotebookPen,
  Pencil,
  Phone,
  Stethoscope,
  Trash2,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { errorText } from '@/lib/api-errors'
import { dayKey, money, paidAtFromDayKey, withWeekday } from '@/lib/format'
import { patientBalance } from '@/lib/pricing'
import {
  useApplyPatientDiscount,
  useClinicSettings,
  useCreatePayment,
  useCreateVisit,
  useDeletePatient,
  usePatient,
  usePatientAppointments,
  usePatientPayments,
  usePatientVisits,
  useSetPatientDoctor,
  useTodayKey,
  useTodayQueue,
  useUpdatePatient,
} from '@/lib/clinic-hooks'
import { DOCTORS } from '@/lib/doctors'
import { DoctorBadge } from '@/components/clinic/doctors'
import {
  ArabicDatePicker,
  AppointmentBadges,
  AppointmentForm,
  daysUntilLabel,
  formatAppointmentDay,
  formatAppointmentTime,
} from '@/components/clinic/appointments'
import { PageSurface } from '@/components/clinic/app-shell'
import { EmptyState, Field, LoadingSkeleton } from '@/components/clinic/ui'
import { ChargeFields, useChargeForm } from '@/components/clinic/charge-fields'
import { areaClass, inputClass } from '@/components/clinic/form-layout'
import { ToothIcon } from '@/components/clinic/dental-icons'
import { OldBalanceDialog } from '@/components/clinic/old-balance'
import { NursePicker, requireNurseName, useSelectedNurse } from '@/components/clinic/nurse-picker'
import { PatientTimeline } from '@/components/clinic/patient-timeline'
import { splitReasons } from '@/components/clinic/reason-select'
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
import { cn } from '@/lib/utils'
import type { ClinicAppointment, Patient, Payment, Visit } from '@/types'

export const Route = createFileRoute('/patients/$patientId/')({
  head: () => ({
    meta: [
      { title: 'ملف المريض — عيادة الغندور' },
      { name: 'description', content: 'بيانات المريض وسجل العلاج والحساب.' },
      { property: 'og:title', content: 'ملف المريض — عيادة الغندور' },
      { property: 'og:description', content: 'بيانات المريض وسجل العلاج والحساب.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Profile,
})

function Profile() {
  const { patientId } = Route.useParams()
  const { data: p, isLoading, isError } = usePatient(patientId)
  const { data: visits = [] } = usePatientVisits(patientId)
  usePatientPayments(patientId)
  usePatientAppointments(patientId)
  if (isLoading) {
    return (
      <PageSurface>
        <LoadingSkeleton rows={6} />
      </PageSurface>
    )
  }

  if (isError || !p) {
    return (
      <PageSurface>
        <EmptyState
          title="ملف المريض غير موجود"
          action={
            <Button asChild>
              <Link to="/patients">رجوع للمرضى</Link>
            </Button>
          }
        />
      </PageSurface>
    )
  }

  return (
    <PageSurface className="flex flex-col lg:h-full lg:overflow-hidden">
      <ProfileHeader patient={p} />

      <div className="mt-3 grid items-start gap-3 sm:mt-4 sm:gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_250px] lg:grid-rows-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_300px]">
        <PatientTabs patient={p} visits={visits} />
        <aside className="max-lg:order-first lg:max-h-full lg:overflow-auto">
          <AccountCard patient={p} />
        </aside>
      </div>
    </PageSurface>
  )
}

type TabId = 'new' | 'history' | 'appointments'

function PatientTabs({ patient, visits }: { patient: Patient; visits: Visit[] }) {
  const patientId = patient.id
  const [tab, setTab] = useState<TabId>('history')
  const [formKey, setFormKey] = useState(0)
  const { data: payments = [], isLoading: paymentsLoading } = usePatientPayments(patientId)
  const upcoming = useUpcomingPatientAppointments(patientId)

  const tabs: { id: TabId; label: string; icon: ReactNode; count?: number }[] = [
    { id: 'appointments', label: 'المواعيد', icon: <CalendarDays className="size-4" />, count: upcoming.length },
    { id: 'new', label: 'علاج جديد', icon: <NotebookPen className="size-4" /> },
    { id: 'history', label: 'السجل', icon: <ToothIcon className="size-4" />, count: visits.length },
  ]

  return (
    <section className="glass overflow-hidden rounded-2xl lg:flex lg:max-h-full lg:flex-col">
      <div className="flex shrink-0 gap-1 border-b border-border bg-muted/40 p-1.5" role="tablist">
        {tabs.map((t) => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                'flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition max-sm:min-h-14 max-sm:flex-col max-sm:gap-0.5 max-sm:px-1 max-sm:text-xs',
                active ? 'surface-ink text-white shadow-clinic' : 'text-muted-foreground hover:bg-card hover:text-foreground',
              )}
            >
              {t.icon}
              <span className="truncate">{t.label}</span>
              {t.count ? (
                <span
                  className={cn(
                    'rounded-full px-1.5 text-[11px] leading-5',
                    active ? 'bg-white/20 text-white' : 'bg-card text-muted-foreground',
                  )}
                >
                  {t.count}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="p-3.5 sm:p-5 lg:min-h-0 lg:overflow-auto">
        {tab === 'new' ? (
          <AddTreatmentForm
            key={formKey}
            patientId={patientId}
            onSaved={() => {
              setFormKey((k) => k + 1)
              setTab('appointments')
            }}
          />
        ) : tab === 'history' ? (
          <PatientHistory
            patient={patient}
            visits={visits}
            payments={payments}
            paymentsLoading={paymentsLoading}
            onAdd={() => setTab('new')}
          />
        ) : (
          <AppointmentsPanel patientId={patientId} upcoming={upcoming} />
        )}
      </div>
    </section>
  )
}

function ProfileHeader({ patient: p }: { patient: Patient }) {
  const initials = p.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join(' ')

  return (
    <section className="glass rounded-2xl p-3.5 sm:p-4">
      <div className="flex items-start gap-3 sm:items-center sm:gap-4">
        <div className="surface-ink grid size-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold text-white shadow-clinic sm:size-14">
          {initials || <UserRound className="size-6" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="min-w-0 text-xl font-bold leading-snug sm:truncate sm:text-2xl">{p.name}</h1>
            {p.phone ? (
              <a
                href={`tel:${p.phone}`}
                dir="ltr"
                className="inline-flex items-center gap-1.5 text-xl font-bold leading-snug text-primary hover:underline sm:text-2xl"
              >
                <Phone className="size-4 sm:size-5" />
                {p.phone}
              </a>
            ) : null}
            {p.problem ? (
              <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                <ToothIcon className="size-3.5 shrink-0" />
                <span className="truncate">{p.problem}</span>
              </span>
            ) : null}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground sm:gap-x-4 sm:text-sm">
            <PatientDoctor patient={p} />
            {p.age ? (
              <span className="inline-flex items-center gap-1">
                <UserRound className="size-3.5 text-primary" />
                {p.age} سنة
              </span>
            ) : null}
            {p.address ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 text-primary" />
                {p.address}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3.5 text-primary" />
              {p.lastVisit ? `آخر زيارة: ${p.lastVisit}` : `مسجّل من ${withWeekday(p.registeredAt, p.createdAt)}`}
            </span>
          </p>
          {p.notes ? (
            <p className="mt-1.5 inline-flex max-w-full items-start gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[13px] text-amber-900">
              <NotebookPen className="mt-0.5 size-3.5 shrink-0" />
              <span className="whitespace-pre-line">{p.notes}</span>
            </p>
          ) : null}
        </div>

        <div className="-me-1 -mt-1 flex shrink-0 items-center sm:m-0 sm:gap-1">
          <Button asChild variant="ghost" className="size-10 rounded-xl px-0 text-muted-foreground sm:w-auto sm:px-3">
            <Link to="/patients" aria-label="رجوع للمرضى">
              <ArrowRight className="size-4" />
              <span className="max-sm:hidden">المرضى</span>
            </Link>
          </Button>
          <EditPatient patient={p} />
          <DeletePatient id={p.id} name={p.name} />
        </div>
      </div>
    </section>
  )
}

function PatientDoctor({ patient: p }: { patient: Patient }) {
  const move = useSetPatientDoctor()
  const other = DOCTORS.find((d) => d.id !== p.doctor)

  const transfer = async () => {
    if (!other || !window.confirm(`نقل ${p.name} لـ ${other.short}؟ مواعيده الجاية هتتنقل معاه`)) return
    try {
      await move.mutateAsync({ patientId: p.id, doctor: other.id })
      toast.success(`${p.name} بقى مريض ${other.short}`)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء النقل'))
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <DoctorBadge id={p.doctor} className="text-xs" />
      {other ? (
        <button
          type="button"
          onClick={() => void transfer()}
          disabled={move.isPending}
          className="rounded-lg px-1.5 py-0.5 text-xs font-semibold text-primary hover:bg-primary/10 disabled:opacity-50"
        >
          {move.isPending ? 'جاري النقل...' : `نقل لـ ${other.short}`}
        </button>
      ) : null}
    </span>
  )
}

function AccountCard({ patient: p }: { patient: Patient }) {
  const remaining = patientBalance(p)
  const next = useUpcomingPatientAppointments(p.id)[0]
  const canDiscount = p.total > 0

  return (
    <section className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="border-s-4 border-emerald-500 ps-2.5 font-bold">الحساب</h2>
        {p.total > 0 && remaining === 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success">
            <CheckCircle2 className="size-3.5" />
            خالص
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'mt-3 rounded-2xl border p-3 text-center sm:p-3.5',
          remaining > 0
            ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-white'
            : 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-white',
        )}
      >
        <p className="text-xs font-semibold text-muted-foreground">الباقي عليه</p>
        <p
          className={cn(
            'font-display mt-0.5 text-2xl font-semibold sm:mt-1 sm:text-3xl',
            remaining > 0 ? 'text-warning' : 'text-success',
          )}
        >
          {money(remaining)}
        </p>
      </div>

      <TodayStatus patient={p} />

      <dl className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-border/70 px-3 py-2">
          <dt className="text-[11px] font-semibold text-muted-foreground">الإجمالي</dt>
          <dd className="font-display font-semibold">{money(p.total)}</dd>
        </div>
        <div className="rounded-xl border border-border/70 px-3 py-2">
          <dt className="text-[11px] font-semibold text-muted-foreground">المدفوع</dt>
          <dd className="font-display font-semibold text-success">{money(p.paid)}</dd>
        </div>
      </dl>

      {canDiscount ? <AccountDiscountDialog patient={p} /> : null}
      <OldBalanceDialog patientId={p.id} patientName={p.name} />

      {next ? (
        <p className="mt-2 flex items-center gap-2 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground">
          <CalendarDays className="size-4 shrink-0" />
          الموعد الجاي: {formatAppointmentDay(next.date)}
          {next.time ? ` · ${formatAppointmentTime(next.time)}` : ''}
        </p>
      ) : null}

      {remaining > 0 ? <QuickCollect patientId={p.id} remaining={remaining} patientName={p.name} /> : null}
    </section>
  )
}

/** خصم بعد الكشف/الدفع — للدكتور والاستقبال من ملف المريض */
function AccountDiscountDialog({ patient: p }: { patient: Patient }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'amount' | 'percent'>('amount')
  const [value, setValue] = useState(0)
  const [note, setNote] = useState('')
  const apply = useApplyPatientDiscount()
  const nursePick = useSelectedNurse()
  const { settings } = useClinicSettings()
  const { data: visits = [] } = usePatientVisits(p.id)
  const lastVisit = visits.find((v) => (v.price ?? 0) > 0)
  const lastPrice = lastVisit?.price ?? 0
  const amountPresets = settings.discountAmountPresets.filter((a) => a > 0)
  const percentPresets = settings.discountPresets.filter((a) => a > 0)
  const preview =
    mode === 'amount'
      ? Math.min(value, lastPrice)
      : Math.min(Math.round((lastPrice * value) / 100), lastPrice)

  const save = async () => {
    if (!lastVisit || lastPrice <= 0) {
      toast.error('مفيش علاج على الملف يتخصم منه')
      return
    }
    if (preview <= 0) {
      toast.error('اختار مبلغ أو نسبة خصم')
      return
    }
    const nurse = requireNurseName(nursePick.nurse, nursePick.nurses)
    if (!nurse.ok) {
      toast.error(nurse.error)
      return
    }
    try {
      const result = await apply.mutateAsync({
        patientId: p.id,
        byName: nurse.name,
        ...(mode === 'amount' ? { amount: value } : { percent: value }),
        ...(note.trim() ? { note: note.trim() } : {}),
      })
      toast.success(
        result.remaining > 0
          ? `اتخصم ${money(result.amount)} · الباقي ${money(result.remaining)}`
          : `اتخصم ${money(result.amount)} · الحساب خالص أو فيه رصيد للجاي ✅`,
      )
      setValue(0)
      setNote('')
      setMode('amount')
      setOpen(false)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الخصم'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="mt-2 h-10 w-full rounded-xl text-sm">
          <BadgePercent className="size-4" />
          خصم على الحساب
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="rounded-3xl">
        <DialogHeader className="text-right">
          <DialogTitle>خصم — {p.name}</DialogTitle>
          <DialogDescription>
            بعد الكشف أو الدفع عادي. الخصم بيتطبق على آخر علاج
            {lastPrice > 0 ? ` (${money(lastPrice)})` : ''}.
          </DialogDescription>
        </DialogHeader>

        {!lastVisit ? (
          <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm font-semibold text-warning">
            مفيش علاج متسجل يتخصم منه — سجّل علاج الأول.
          </p>
        ) : (
          <div className="grid gap-3">
            <NursePicker value={nursePick.nurse} onChange={nursePick.setNurse} nurses={nursePick.nurses} />

            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
              <span className="me-1">جنيه</span>
              {amountPresets.map((a) => (
                <button
                  key={`a-${a}`}
                  type="button"
                  onClick={() => {
                    setMode('amount')
                    setValue(a)
                  }}
                  className={cn(
                    'min-h-10 rounded-xl border px-3.5 text-sm font-semibold transition',
                    mode === 'amount' && value === a
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/80 bg-card hover:border-primary/35',
                  )}
                >
                  {a} ج
                </button>
              ))}
              <div className="relative w-28">
                <input
                  className={cn(inputClass, 'h-10 bg-card pl-8')}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="مبلغ"
                  value={mode === 'amount' && value > 0 && !amountPresets.includes(value) ? value : ''}
                  onChange={(e) => {
                    setMode('amount')
                    setValue(Number(e.target.value || 0))
                  }}
                  aria-label="خصم بمبلغ"
                />
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  ج
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
              <span className="me-1">نسبة</span>
              {percentPresets.map((pct) => (
                <button
                  key={`p-${pct}`}
                  type="button"
                  onClick={() => {
                    setMode('percent')
                    setValue(pct)
                  }}
                  className={cn(
                    'min-h-10 rounded-xl border px-3.5 text-sm font-semibold transition',
                    mode === 'percent' && value === pct
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/80 bg-card hover:border-primary/35',
                  )}
                >
                  {pct}%
                </button>
              ))}
              <div className="relative w-24">
                <input
                  className={cn(inputClass, 'h-10 bg-card pl-8')}
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  placeholder="نسبة"
                  value={mode === 'percent' && value > 0 && !percentPresets.includes(value) ? value : ''}
                  onChange={(e) => {
                    setMode('percent')
                    setValue(Number(e.target.value || 0))
                  }}
                  aria-label="خصم بنسبة"
                />
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  %
                </span>
              </div>
            </div>

            <Field dense label="ملاحظة" hint="اختياري">
              <input
                className={inputClass}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثلاً: خصم بعد الدفع"
              />
            </Field>

            <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3 py-2 text-sm font-semibold">
              <span className="text-muted-foreground">هيتعمل خصم</span>
              <span className="font-display text-primary">{preview > 0 ? money(preview) : '—'}</span>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:flex-row-reverse">
          <Button
            onClick={() => void save()}
            disabled={apply.isPending || !nursePick.ready || !lastVisit || preview <= 0}
          >
            {apply.isPending ? 'جاري...' : 'تطبيق الخصم'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline">إلغاء</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** المريض جاي النهاردة يعمل إيه — من دور النهاردة */
function TodayStatus({ patient: p }: { patient: Patient }) {
  const { data: queue = [] } = useTodayQueue()
  const entry = queue.filter((q) => q.patientId === p.id && q.status !== 'ملغي').at(-1)
  if (!entry) return null

  const reason = entry.reason.trim()
  const action =
    !reason || reason === 'متابعة'
      ? 'متابعة'
      : reason.includes('كشف')
        ? 'هيكشف'
        : `هيعمل ${splitReasons(reason).join(' + ')}`
  const status =
    entry.status === 'في الانتظار'
      ? `مستني دوره (رقم ${entry.order})`
      : entry.status === 'بانتظار الحساب'
        ? 'خلّص — مستني الحساب'
        : 'خلّص النهاردة'

  return (
    <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
        <Stethoscope className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold text-primary">{action}</p>
        <p className="text-[11px] font-semibold text-muted-foreground">النهاردة · {status}</p>
      </div>
    </div>
  )
}

function AddTreatmentForm({ patientId, onSaved }: { patientId: string; onSaved: () => void }) {
  const create = useCreateVisit()
  const form = useChargeForm()
  const nursePick = useSelectedNurse()

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (create.isPending) return
    const nurse = requireNurseName(nursePick.nurse, nursePick.nurses)
    if (!nurse.ok) {
      toast.error(nurse.error)
      return
    }
    const { charge, paidN } = form
    if (!form.treatment) {
      toast.error('اختار نوع العلاج')
      return
    }
    if (charge.base <= 0) {
      toast.error(form.isAdmin ? 'أدخل سعر العلاج' : 'الخدمة دي مالهاش سعر — الدكتور يحدده من صفحة الأسعار')
      return
    }
    if (paidN > charge.final) {
      toast.error('المدفوع النهاردة أكبر من الإجمالي بعد الخصم')
      return
    }
    try {
      await create.mutateAsync({
        patientId,
        treatment: form.treatment,
        basePrice: charge.base,
        ...(form.discount ? { discountPercent: form.discount } : {}),
        ...(form.discountFixed ? { discountAmount: form.discountFixed } : {}),
        paidToday: paidN,
        byName: nurse.name,
      })
      toast.success(
        form.remaining > 0
          ? `اتسجل العلاج · الباقي ${money(form.remaining)} — احجزله الميعاد الجاي`
          : 'اتسجل العلاج ودفعه كله ✅ — احجزله الميعاد الجاي',
      )
      onSaved()
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الحفظ'))
    }
  }

  return (
    <form onSubmit={submit} className="@container grid gap-3">
      <NursePicker value={nursePick.nurse} onChange={nursePick.setNurse} nurses={nursePick.nurses} />
      <div className="grid gap-3 @xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] @xl:items-start">
        <ChargeFields
          form={form}
          treatmentLabel="اللي اتعمل"
          treatmentClassName="@xl:col-span-1"
          panelClassName="@xl:col-span-1"
        />
      </div>
      <div className="flex justify-end">
        <Button
          type="submit"
          className="h-11 w-full rounded-xl sm:h-10 sm:w-auto sm:min-w-44"
          disabled={create.isPending || !nursePick.ready}
        >
          <NotebookPen className="size-4" />
          {create.isPending ? 'جاري الحفظ...' : 'حفظ العلاج'}
        </Button>
      </div>
    </form>
  )
}

/** كل اللي حصل للمريض في خط زمني واحد: علاج، دفعات، مواعيد، وإمتى خلّص حسابه */
function PatientHistory({
  patient,
  visits,
  payments,
  paymentsLoading,
  onAdd,
}: {
  patient: Patient
  visits: Visit[]
  payments: Payment[]
  paymentsLoading: boolean
  onAdd: () => void
}) {
  const paidTotal = payments.reduce((s, x) => s + x.amount, 0)

  if (visits.length === 0 && payments.length === 0 && !paymentsLoading) {
    return (
      <div className="grid place-items-center py-10 text-center">
        <div className="grid size-12 place-items-center rounded-full bg-accent text-accent-foreground">
          <ToothIcon className="size-6" />
        </div>
        <p className="mt-3 text-sm font-semibold">لسه مفيش علاج متسجل</p>
        <Button variant="outline" className="mt-3 h-10 rounded-xl" onClick={onAdd}>
          <NotebookPen className="size-4" />
          سجّل أول علاج
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-muted px-3 py-1">
          {visits.length} {visits.length === 1 ? 'علاج' : 'علاجات'}
        </span>
        {paidTotal > 0 ? (
          <span className="rounded-full bg-success/10 px-3 py-1 text-success">دفع {money(paidTotal)}</span>
        ) : null}
      </div>
      <div className="pe-1">
        <PatientTimeline patient={patient} editable />
      </div>
    </div>
  )
}

function useUpcomingPatientAppointments(patientId: string) {
  const { data: appointments = [] } = usePatientAppointments(patientId)
  const today = dayKey()
  return appointments
    .filter((a) => a.status === 'upcoming' && a.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
}

function AppointmentsPanel({ patientId, upcoming }: { patientId: string; upcoming: ClinicAppointment[] }) {
  return (
    <div className="grid gap-3">
      {upcoming.length > 0 ? (
        <section className="rounded-2xl border border-violet-500/30 bg-gradient-to-l from-violet-500/15 to-fuchsia-500/10 p-2">
          <h3 className="mb-1.5 flex items-center gap-2 px-1 text-sm font-bold text-violet-800">
            <CalendarDays className="size-4" />
            {upcoming.length === 1 ? 'عنده ميعاد جاي' : `عنده ${upcoming.length} مواعيد جاية`}
          </h3>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {upcoming.map((a) => (
              <li key={a.id} className="flex items-center gap-2.5 rounded-xl bg-card/90 px-2.5 py-1.5 shadow-sm">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-600 text-white">
                  <CalendarDays className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">
                    {formatAppointmentDay(a.date)}
                    {a.time ? ` · ${formatAppointmentTime(a.time)}` : ''}
                  </p>
                  <div className="mt-0.5 flex flex-wrap gap-1">
                    <AppointmentBadges appointment={a} />
                  </div>
                  {a.note ? <p className="truncate text-xs text-muted-foreground">{a.note}</p> : null}
                </div>
                {daysUntilLabel(a.date) ? (
                  <span className="shrink-0 rounded-full bg-violet-600/10 px-2.5 py-1 text-xs font-bold text-violet-700">
                    {daysUntilLabel(a.date)}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div>
        <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold">
          <CalendarPlus className="size-4 text-primary" />
          حجز موعد متابعة
        </h3>
        <AppointmentForm patientId={patientId} />
      </div>
    </div>
  )
}

function QuickCollect({
  patientId,
  remaining,
  patientName,
}: {
  patientId: string
  remaining: number
  patientName: string
}) {
  const create = useCreatePayment()
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)
  const nursePick = useSelectedNurse()
  const today = useTodayKey()
  const [paidDay, setPaidDay] = useState(today)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    const nurse = requireNurseName(nursePick.nurse, nursePick.nurses)
    if (!nurse.ok) {
      toast.error(nurse.error)
      return
    }
    const value = Number(amount || 0)
    if (value <= 0) {
      toast.error('أدخل المبلغ المدفوع')
      return
    }
    if (value > remaining) {
      toast.error('المبلغ أكبر من الباقي')
      return
    }
    setSaving(true)
    try {
      await create.mutateAsync({
        patientId,
        amount: value,
        method: 'نقدي',
        byName: nurse.name,
        paidAtMs: paidAtFromDayKey(paidDay, today),
      })
      toast.success(`تم تحصيل ${money(value)} من ${patientName}`)
      setAmount('')
      setPaidDay(today)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء التحصيل'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 border-t border-border/70 pt-3">
      <p className="mb-1.5 text-sm font-semibold">دفع من الباقي</p>
      <NursePicker
        value={nursePick.nurse}
        onChange={nursePick.setNurse}
        nurses={nursePick.nurses}
        className="mb-2"
      />
      <div className="mb-2 grid gap-1 text-xs font-semibold">
        تاريخ الدفع
        <ArabicDatePicker past value={paidDay} onChange={setPaidDay} className="h-9 text-sm" />
      </div>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            className={cn(inputClass, 'pl-14')}
            type="number"
            min="1"
            max={remaining}
            step="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            aria-label="المبلغ"
          />
          <button
            type="button"
            onClick={() => setAmount(String(remaining))}
            className="absolute left-1.5 top-1/2 h-10 -translate-y-1/2 rounded-lg bg-primary/10 px-2.5 text-xs font-semibold text-primary"
          >
            الكل
          </button>
        </div>
        <Button type="submit" disabled={saving || !nursePick.ready} className="h-11 shrink-0 rounded-xl px-5 sm:h-10">
          {saving ? 'جاري...' : 'دفع'}
        </Button>
      </div>
    </form>
  )
}

function EditPatient({ patient: p }: { patient: Patient }) {
  const [open, setOpen] = useState(false)
  const save = useUpdatePatient()

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    try {
      await save.mutateAsync({
        id: p.id,
        name: String(data.get('name') ?? ''),
        phone: String(data.get('phone') ?? ''),
        age: Number(data.get('age') || 0),
        address: String(data.get('address') ?? ''),
        notes: String(data.get('notes') ?? ''),
      })
      toast.success('اتعدلت بيانات المريض ✅')
      setOpen(false)
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الحفظ'))
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="size-10 rounded-xl px-0 text-muted-foreground" aria-label="تعديل بيانات المريض">
          <Pencil className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="rounded-3xl">
        <DialogHeader className="text-right">
          <DialogTitle>تعديل بيانات {p.name}</DialogTitle>
          <DialogDescription>
            لو في علاج أو دفعة اتسجلت غلط، امسحها من «السجل» وسجلها تاني صح.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-2.5">
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            الاسم
            <input className={inputClass} name="name" required defaultValue={p.name} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            الموبايل
            <input className={inputClass} name="phone" required dir="ltr" inputMode="tel" defaultValue={p.phone} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            السن
            <input className={inputClass} name="age" type="number" min="0" defaultValue={p.age || ''} />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            العنوان
            <input className={inputClass} name="address" defaultValue={p.address} />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            ملاحظات
            <textarea className={cn(areaClass, 'min-h-20')} name="notes" defaultValue={p.notes ?? ''} />
          </label>
          <DialogFooter className="col-span-2 gap-2 sm:flex-row-reverse">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'جاري الحفظ...' : 'حفظ التعديل'}
            </Button>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                إلغاء
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeletePatient({ id, name }: { id: string; name: string }) {
  const nav = useNavigate()
  const remove = useDeletePatient()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="size-10 rounded-xl px-0 text-destructive hover:bg-rose-50 hover:text-destructive" aria-label="حذف المريض">
          <Trash2 className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="rounded-3xl">
        <DialogHeader className="text-right">
          <DialogTitle>هل أنت متأكد من حذف {name}؟</DialogTitle>
          <DialogDescription>هيتمسح الملف وسجل العلاج والدفعات نهائياً.</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:flex-row-reverse">
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={async () => {
              try {
                await remove.mutateAsync(id)
                toast.success('تم حذف المريض')
                void nav({ to: '/patients' })
              } catch (err) {
                toast.error(errorText(err, 'حصل خطأ أثناء الحذف'))
              }
            }}
          >
            حذف
          </Button>
          <DialogClose asChild>
            <Button variant="outline">إلغاء</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
