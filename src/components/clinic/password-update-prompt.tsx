import { FormEvent, useEffect, useState } from 'react'
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { Eye, EyeOff, KeyRound, LoaderCircle, LockKeyhole, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field } from '@/components/clinic/ui'
import { inputClass } from '@/components/clinic/form-layout'
import { useAuth } from '@/lib/auth-context'
import { getAuthClient, getDb } from '@/lib/backend'
import { cn } from '@/lib/utils'

/**
 * تنبيه للدكتور والدكتورة أول ما يفتحوا حسابهم عشان يحدّثوا كلمة المرور.
 * بيختفي نهائياً بمجرد ما يغيّروا كلمة المرور، وممكن يتأجل للجلسة الجاية بزرار «لاحقاً».
 */
export function PasswordUpdatePrompt() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (!user || user.role !== 'admin' || dismissed) {
      setOpen(false)
      return
    }
    let cancelled = false
    void getDoc(doc(getDb(), 'passwordUpdates', user.uid))
      .then((snap) => {
        if (cancelled) return
        if (!snap.exists()) setOpen(true)
      })
      .catch(() => {
        // لو فيه مشكلة في الاتصال ما نعطّلش الشغل
      })
    return () => {
      cancelled = true
    }
  }, [user, dismissed])

  if (!user || user.role !== 'admin') return null

  const resetFields = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (saving) return

    if (!currentPassword) {
      toast.error('اكتب كلمة المرور الحالية')
      return
    }
    if (newPassword.length < 6) {
      toast.error('كلمة المرور الجديدة لازم تكون 6 حروف أو أرقام على الأقل')
      return
    }
    if (newPassword === currentPassword) {
      toast.error('اختار كلمة مرور جديدة مختلفة عن الحالية')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('تأكيد كلمة المرور مش مطابق')
      return
    }

    const fbUser = getAuthClient().currentUser
    if (!fbUser || !fbUser.email) {
      toast.error('سجّل الدخول تاني وجرّب')
      return
    }

    setSaving(true)
    try {
      const cred = EmailAuthProvider.credential(fbUser.email, currentPassword)
      await reauthenticateWithCredential(fbUser, cred)
      await updatePassword(fbUser, newPassword)
      await setDoc(doc(getDb(), 'passwordUpdates', user.uid), {
        email: user.email,
        name: user.name,
        updatedAtMs: Date.now(),
        updatedAt: serverTimestamp(),
      })
      toast.success('تم تحديث كلمة المرور بنجاح ✅')
      resetFields()
      setOpen(false)
      setDismissed(true)
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : ''
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        toast.error('كلمة المرور الحالية غلط')
      } else if (code === 'auth/weak-password') {
        toast.error('كلمة المرور الجديدة ضعيفة — اختار كلمة أقوى')
      } else if (code === 'auth/network-request-failed') {
        toast.error('مفيش نت — اتأكد من الاتصال وجرّب تاني')
      } else {
        toast.error('حصل خطأ أثناء تحديث كلمة المرور — جرّب تاني')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !saving) {
          setOpen(false)
          setDismissed(true)
        }
      }}
    >
      <DialogContent dir="rtl" className="max-w-md rounded-3xl">
        <DialogHeader className="text-right">
          <div className="mb-2 flex items-center gap-2.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-500/15 text-amber-700">
              <ShieldAlert className="size-6" />
            </span>
            <div>
              <DialogTitle className="text-lg">تحديث كلمة المرور</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                أهلاً {user.name} — لتأمين حسابك، يُنصح بتغيير كلمة المرور الآن.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <Field dense label="كلمة المرور الحالية">
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showCurrent ? 'text' : 'password'}
                className={cn(inputClass, 'h-10 px-10')}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                dir="ltr"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute left-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                aria-label={showCurrent ? 'إخفاء' : 'إظهار'}
              >
                {showCurrent ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>

          <Field dense label="كلمة المرور الجديدة">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showNext ? 'text' : 'password'}
                className={cn(inputClass, 'h-10 px-10')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="6 حروف أو أرقام على الأقل"
                dir="ltr"
                minLength={6}
                required
              />
              <button
                type="button"
                onClick={() => setShowNext((v) => !v)}
                className="absolute left-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                aria-label={showNext ? 'إخفاء' : 'إظهار'}
              >
                {showNext ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>

          <Field dense label="تأكيد كلمة المرور الجديدة">
            <input
              type={showNext ? 'text' : 'password'}
              className={cn(inputClass, 'h-10')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="اكتبها تاني للتأكيد"
              dir="ltr"
              minLength={6}
              required
            />
          </Field>

          <DialogFooter className="gap-2 pt-1 sm:flex-row-reverse">
            <Button type="submit" className="h-10 rounded-xl" disabled={saving}>
              {saving ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  جاري التحديث...
                </>
              ) : (
                'تحديث كلمة المرور'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl"
              disabled={saving}
              onClick={() => {
                setOpen(false)
                setDismissed(true)
              }}
            >
              لاحقاً
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
