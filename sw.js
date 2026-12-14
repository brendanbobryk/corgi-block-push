// Vite fills in the content version and asset list for production builds.
const scope = self.registration.scope
const prefix = `corgi-block-push:${scope}:`
const cacheName = prefix + '__VERSION__'
const files = '__FILES__'
const assets = new Set(files.map(file => new URL(file, scope).href))

// Install the entire release before serving any of it. Let existing games finish
// with their current worker before activating a new version and retiring old files.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' })))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys
      .filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') url.search = ''
  const asset = url.href === scope ? new URL('index.html', scope).href : url.href
  if (!assets.has(asset)) return
  event.respondWith(caches.match(asset, { cacheName }).then(hit => hit || fetch(request)))
})
