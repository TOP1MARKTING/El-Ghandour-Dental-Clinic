import type { ClinicSettings } from '@/types'

/** اسم بند الكشف ثابت عشان الخزنة تفرّق دخل الكشف عن العلاج — السعر نفسه من الإعدادات */
export const NEW_PATIENT_FEE_NAME = 'كشف'

/** لحد ما الإعدادات تتحمّل أو لو لسه ما اتعملتش */
export const DEFAULT_SETTINGS: ClinicSettings = {
  newPatientFee: 150,
  discountPresets: [0, 5, 10, 15],
  discountAmountPresets: [50, 100, 200],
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

export type DiscountOpts = { percent?: number; amount?: number }

/**
 * خصم بنسبة أو بمبلغ ثابت (جنيه).
 * لو الاتنين موجودين، المبلغ الثابت له الأولوية.
 */
export function applyDiscount(basePrice: number, discount: number | DiscountOpts = 0) {
  const base = Math.max(0, Math.round(basePrice))
  const opts: DiscountOpts = typeof discount === 'number' ? { percent: discount } : discount
  const fixed = Math.max(0, Math.round(opts.amount ?? 0))
  if (fixed > 0) {
    const discountAmount = Math.min(base, fixed)
    return { base, percent: 0, discountAmount, final: base - discountAmount, mode: 'amount' as const }
  }
  const percent = clampPercent(opts.percent ?? 0)
  const discountAmount = Math.round((base * percent) / 100)
  return { base, percent, discountAmount, final: base - discountAmount, mode: 'percent' as const }
}
