import { useEffect } from 'react'

/** يسجّل الـ service worker في البرودكشن فقط بعد تحميل الصفحة — من غير واجهة */
export function RegisterServiceWorker() {
  useEffect(() => {
    if (!import.meta.env.PROD) return
    if (!('serviceWorker' in navigator)) return

    const register = () => {
      void navigator.serviceWorker.register('/sw.js').catch(() => {
        /* التسجيل فشل — التطبيق يفضل شغال أونلاين */
      })
    }

    if (document.readyState === 'complete') {
      register()
      return
    }

    window.addEventListener('load', register, { once: true })
    return () => window.removeEventListener('load', register)
  }, [])

  return null
}
