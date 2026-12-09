import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { FormEvent, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { errorText } from '@/lib/api-errors'
import { Field } from '@/components/clinic/ui'
import { FormPage, areaClass, inputClass } from '@/components/clinic/form-layout'
import { ReasonSelect } from '@/components/clinic/reason-select'
import { OldBalanceFields, useOldBalanceForm } from '@/components/clinic/old-balance'
import { useCreatePatient, useMyDoctor, useTodayKey } from '@/lib/clinic-hooks'
import { paidAtFromDayKey } from '@/lib/format'
import type { DoctorId } from '@/lib/doctors'
import { DoctorPicker } from '@/components/clinic/doctors'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/patients/new')({
  head: () => ({
    meta: [
      { title: 'إضافة مريض — عيادة الغندور' },
      { name: 'description', content: 'إضافة ملف مريض جديد.' },
      { property: 'og:title', content: 'إضافة مريض — عيادة الغندور' },
      { property: 'og:description', content: 'إضافة ملف مريض جديد.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: AddPatient,
})

function AddPatient() {
  const nav = useNavigate()
  const create = useCreatePatient()
  const [saving, setSaving] = useState(false)
  const myDoctor = useMyDoctor()
  const [doctor, setDoctor] = useState<DoctorId | ''>(myDoctor ?? '')
  const [hasOld, setHasOld] = useState(false)
  const old = useOldBalanceForm()
  const today = useTodayKey()

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (saving) return
    if (!doctor) {
      toast.error('اختار المريض تبع مين — د. أشرف ولا د. هبة')
      return
    }
    if (hasOld && old.error) {
      toast.error(old.error)
      return
    }
    const data = new FormData(e.currentTarget)
    setSaving(true)
    try {
      const id = await create.mutateAsync({
        name: String(data.get('name') ?? ''),
        phone: String(data.get('phone') ?? ''),
        age: Number(data.get('age') || 0),
        address: String(data.get('address') ?? ''),
        problem: String(data.get('problem') ?? ''),
        notes: String(data.get('notes') ?? ''),
        doctor,
        ...(hasOld
          ? {
              oldBalance: {
                label: old.label,
                total: old.totalN,
                paid: old.paidN,
                ...(old.paidN > 0 ? { paidAtMs: paidAtFromDayKey(old.paidDay, today) } : {}),
              },
            }
          : {}),
      })
      toast.success('تم إضافة المريض بنجاح ✅')
      void nav({ to: '/patients/$patientId', params: { patientId: id } })
    } catch (err) {
      toast.error(errorText(err, 'حصل خطأ أثناء الحفظ'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <FormPage
      mode="compact"
      icon={<UserPlus className="size-4" />}
      title="إضافة مريض جديد"
      description="اكتب البيانات الأساسية بس، وكمّل الملف بعدين."
      submitLabel={saving ? 'جاري الحفظ...' : 'حفظ المريض'}
      submitDisabled={saving}
      onSubmit={submit}
      wide
      gridClassName="lg:grid-rows-[auto_1fr]"
    >
      <div className="col-span-full grid content-start gap-2.5 sm:grid-cols-2 sm:gap-x-3 lg:col-span-1 lg:col-start-1 lg:row-start-1">
        <Field dense label="مريض مين" className="sm:col-span-2">
          <DoctorPicker value={doctor} onChange={setDoctor} />
        </Field>
        <Field dense label="اسم المريض">
          <input className={inputClass} name="name" required autoFocus placeholder="الاسم بالكامل" />
        </Field>
        <Field dense label="رقم الموبايل">
          <input
            className={inputClass}
            name="phone"
            required
            inputMode="tel"
            placeholder="01xxxxxxxxx"
            dir="ltr"
          />
        </Field>
        <Field dense label="السن">
          <input className={inputClass} name="age" type="number" min="1" placeholder="مثال: 34" />
        </Field>
        <Field dense label="العنوان">
          <input className={inputClass} name="address" placeholder="المنطقة والعنوان" />
        </Field>
        <div className="grid gap-2.5 rounded-xl border border-border/70 bg-muted/25 p-3 sm:col-span-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={hasOld}
              onChange={(e) => setHasOld(e.target.checked)}
            />
            عنده حساب قديم من قبل السيستم
          </label>
          {hasOld ? <OldBalanceFields form={old} /> : null}
        </div>
      </div>

      <Field
        dense
        label="المشكلة / سبب الزيارة"
        className="col-span-full lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
      >
        <ReasonSelect name="problem" />
      </Field>

      <Field
        dense
        label="ملاحظات"
        hint="اختياري"
        className="col-span-full lg:col-span-1 lg:col-start-1 lg:row-start-2 lg:self-start"
      >
        <textarea className={cn(areaClass, 'min-h-24')} name="notes" placeholder="أي تفاصيل إضافية" />
      </Field>
    </FormPage>
  )
}
