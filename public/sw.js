/* عيادة الغندور — service worker (hand-written, production PWA shell only) */
const CACHE_VERSION = 'ghandour-pwa-v1'

const PRECACHE_URLS = [
  '/offline.html',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/login-bg.jpg',
  '/login-clinic.jpg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

function isFirebaseOrAuthHost(hostname) {
  if (
    hostname === 'firestore.googleapis.com' ||
    hostname === 'identitytoolkit.googleapis.com' ||
    hostname === 'securetoken.googleapis.com'
  ) {
    return true
  }
  // firebase*.googleapis.com
  if (hostname.endsWith('.googleapis.com') && hostname.includes('firebase')) return true
  if (hostname.endsWith('.firebaseio.com') || hostname.endsWith('.firebasedatabase.app')) return true
  if (hostname.endsWith('.firebaseapp.com') || hostname.endsWith('.firebasestorage.app')) return true
  return false
}

function mustBypass(request) {
  if (request.method !== 'GET') return true
  if (request.headers.has('Authorization')) return true
  try {
    const url = new URL(request.url)
    if (isFirebaseOrAuthHost(url.hostname)) return true
  } catch {
    return true
  }
  return false
}

function isNavigationRequest(request) {
  if (request.mode === 'navigate') return true
  const accept = request.headers.get('accept') || ''
  return accept.includes('text/html')
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (mustBypass(request)) return

  let url
  try {
    url = new URL(request.url)
  } catch {
    return
  }

  // Same-origin navigations / HTML documents: network-only + offline fallback
  if (url.origin === self.location.origin && isNavigationRequest(request)) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match('/offline.html')
        return (
          cached ||
          new Response('مفيش إنترنت — نظام العيادة محتاج اتصال.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          })
        )
      }),
    )
    return
  }

  // Hashed build assets: cache-first
  if (url.origin === self.location.origin && url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone()
            void caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy))
          }
          return response
        })
      }),
    )
  }

  // Everything else: do not intercept (browser default / network)
})
