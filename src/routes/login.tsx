import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { FormEvent, useState } from 'react'
import { ExternalLink, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, Monitor, ShieldCheck, Smartphone } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/clinic/ui'
import { inputClass } from '@/components/clinic/form-layout'
import { useAuth } from '@/lib/auth-context'
import { ToothIcon } from '@/components/clinic/dental-icons'
import {
  ANDROID_APP_DOWNLOAD_URL,
  ANDROID_APP_FILE_NAME,
  PC_APP_DOWNLOAD_URL,
  PC_APP_FILE_NAME,
} from '@/lib/app-downloads'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/login')({
  head: () => ({
    meta: [
      { title: 'تسجيل الدخول — عيادة الغندور للأسنان' },
      { name: 'description', content: 'الدخول إلى نظام إدارة عيادة الغندور.' },
      { property: 'og:title', content: 'تسجيل الدخول — عيادة الغندور للأسنان' },
      { property: 'og:description', content: 'الدخول إلى نظام إدارة عيادة الغندور.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    if (!email || !password || loading) return
    setLoading(true)
    try {
     await login(email, password)
      toast.success('تم تسجيل الدخول ✅')
      void navigate({ to: '/', replace: true })
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : ''
      toast.error(
        code === 'auth/network-request-failed'
          ? 'مفيش نت — اتأكد من الاتصال وجرّب تاني'
          : code === 'auth/too-many-requests'
            ? 'محاولات كتير غلط — استنى شوية وجرّب تاني'
            : 'البريد أو كلمة المرور غلط',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      dir="rtl"
      className="login-dental relative min-h-dvh overflow-x-clip lg:grid lg:h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
    >
      <div className="relative flex min-h-dvh flex-col lg:h-full">
        <div className="relative h-28 shrink-0 overflow-hidden sm:h-36 lg:hidden [@media(max-height:700px)]:hidden">
          <img src="/login-clinic.jpg" alt="عيادة أسنان" className="size-full object-cover object-[center_65%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/10 to-blue-950/25" />
        </div>

        <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-2 sm:px-8">
      <main className="animate-rise relative my-auto w-full max-w-[400px]">
        <div className="mb-3 text-center [@media(max-height:640px)]:mb-2">
          <span className="surface-ink mx-auto grid size-12 place-items-center rounded-xl text-white shadow-clinic ring-4 ring-[var(--background)] [@media(max-height:640px)]:size-10">
            <ToothIcon className="size-6 [@media(max-height:640px)]:size-5" strokeWidth={1.5} />
          </span>
          <h1 className="mt-2 text-2xl font-bold leading-tight text-foreground [@media(max-height:640px)]:text-xl">
            عيادة الغندور
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-primary [@media(max-height:640px)]:text-xs">للأسنان والتجميل</p>
        </div>

        <section className="rounded-2xl border border-border bg-card p-4 shadow-clinic sm:p-5 [@media(max-height:640px)]:p-4">
          <div className="mb-3 flex items-center justify-between gap-3 [@media(max-height:640px)]:mb-2">
            <div>
              <h2 className="text-lg font-bold">تسجيل الدخول</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">ادخل بحساب العيادة</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              <ShieldCheck className="size-3.5" />
              آمن
            </span>
          </div>

          <form onSubmit={submit} className="space-y-3 [@media(max-height:640px)]:space-y-2.5">
            <Field dense label="البريد الإلكتروني">
              <div className="relative">
                <Mail className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  name="email"
                  className={cn(inputClass, 'h-10 pr-11')}
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="name@example.com"
                  dir="ltr"
                />
              </div>
            </Field>

            <Field dense label="كلمة المرور">
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  name="password"
                  className={cn(inputClass, 'h-10 px-11')}
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            <Button type="submit" size="lg" className="surface-ink mt-1 h-10 w-full text-sm shadow-clinic" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  جاري الدخول
                </>
              ) : (
                'دخول للعيادة'
              )}
            </Button>
          </form>
        </section>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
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

        <footer className="mt-2.5 flex justify-center">
          <a
            href="https://www.top1markting.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-[#0a2a5e]/15 bg-white py-1 pe-2.5 ps-1.5 text-sm text-muted-foreground shadow-clinic transition hover:-translate-y-0.5 hover:border-[#f5a623]/60 hover:shadow-md"
          >
            <img src="/top1markting-mark.png" alt="Top1Markting" className="h-6 w-auto" />
            <span>تنفيذ</span>
            <span dir="ltr" className="text-sm font-extrabold text-[#0a2a5e]">
              Top<span className="text-[#f5a623]">1</span>Markting
            </span>
            <ExternalLink className="size-3 text-muted-foreground transition group-hover:text-[#f5a623]" />
          </a>
        </footer>

        </main>
        </div>
      </div>

      <aside className="relative m-4 hidden overflow-hidden rounded-3xl shadow-clinic lg:block">
        <img src="/login-clinic.jpg" alt="عيادة أسنان" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-blue-950/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-8 text-white xl:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25 backdrop-blur">
            <ToothIcon className="size-3.5" strokeWidth={1.8} />
            عيادة الغندور للأسنان والتجميل
          </span>
          <h2 className="mt-4 text-3xl font-bold leading-snug xl:text-4xl">ابتسامتك في إيد أمينة</h2>
          <p className="mt-2 max-w-md text-base text-white/80">
            المرضى، الدور، العلاج والحسابات — كل حاجة في مكان واحد.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {['ملف لكل مريض', 'مواعيد المتابعة', 'حسابات مضبوطة'].map((x) => (
              <span key={x} className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/20 backdrop-blur">
                {x}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
