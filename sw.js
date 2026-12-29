const version = 'ea0bde1e5c435f7e'
const precache = ["./","manifest.json","icon-192.png","icon-512.png","assets/index-ANtFP40i.js","assets/index-BT7d4F0M.css"]
const prefix = `novena-aparecida:${self.registration.scope}:`
const name = prefix + version
const scope = new URL(self.registration.scope)

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(precache.map((path) => new URL(path, scope).href))))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith(prefix) && key !== name).map((key) => caches.delete(key)),
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  if (request.mode === 'navigate') {
    if (url.searchParams.has('token') || url.searchParams.has('email')) return
    event.respondWith(fetch(request).catch(() => caches.open(name).then((cache) => cache.match(scope.href))))
  } else if (!url.search && precache.includes(url.pathname.slice(scope.pathname.length))) {
    event.respondWith(caches.open(name).then(async (cache) => (await cache.match(request)) || fetch(request)))
  }
})

