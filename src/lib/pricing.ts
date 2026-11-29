import type { ClinicSettings } from '@/types'

/** اسم بند الكشف ثابت عشان الخزنة تفرّق دخل الكشف عن العلاج — السعر نفسه من الإعدادات */
export const NEW_PATIENT_FEE_NAME = 'كشف'

/** لحد ما الإعدادات تتحمّل أو لو لسه ما اتعملتش */
export const DEFAULT_SETTINGS: ClinicSettings = {
  newPatientFee: 150,
  discountPresets: [0, 10, 15, 30],
  expenseCategories: ['معمل', 'كهرباء', 'إيجار', 'مرتبات', 'خامات وأدوات', 'مياه ونت', 'صيانة', 'أخرى'],
  nurses: [],
}

/** الأنواع الثابتة في الخزنة — «أخرى» بتفتح اسم حر */
export const FIXED_EXPENSE_CATEGORIES = DEFAULT_SETTINGS.expenseCategories.filter((c) => c !== 'أخرى')

export function clampPercent(value: number) {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value)))
}

/** الباقي على المريض — عمره ما يطلع بالسالب */
export function patientBalance(p: { total: number; paid: number }) {
  return Math.max(0, p.total - p.paid)
}

export function applyDiscount(basePrice: number, discountPercent = 0) {
  const base = Math.max(0, Math.round(basePrice))
  const percent = clampPercent(discountPercent)
  const discountAmount = Math.round((base * percent) / 100)
  return { base, percent, discountAmount, final: base - discountAmount }
}
