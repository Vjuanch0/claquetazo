// Service worker: deja la app funcionar sin internet.
// Si cambias index.html y no ves el cambio, sube el número de VERSION.
const VERSION = 'aluna-v71';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'favicon.svg', 'apple-touch-icon.png', 'fonts/inter-latin-wght-normal.woff2', 'fonts/outfit-latin-wght-normal.woff2', 'fonts/newsreader-latin-wght-normal.woff2', 'fonts/newsreader-latin-wght-italic.woff2', 'fonts/patrick-hand-latin-400-normal.woff2', 'fonts/caveat-latin-wght-normal.woff2', 'fonts/special-elite-latin-400-normal.woff2', 'fonts/playfair-display-latin-wght-normal.woff2', 'fonts/playfair-display-latin-wght-italic.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Los datos y las fotos de Supabase siempre se piden a internet. La app guarda su propia copia.
  if (url.hostname.endsWith('.supabase.co')) return;
  // El reproductor de YouTube (dentro de la ficha) va directo a internet.
  if (/(^|\.)(youtube|youtube-nocookie|ytimg|googlevideo)\.com$/.test(url.hostname)) return;
  // El catálogo de discos (MusicBrainz, portadas, iTunes) también va directo a internet.
  if (/(^|\.)(musicbrainz\.org|coverartarchive\.org|archive\.org|itunes\.apple\.com|mzstatic\.com|spotify\.com|scdn\.co|themoviedb\.org|tmdb\.org|openlibrary\.org|weserv\.nl|wikidata\.org|wikimedia\.org|translate\.googleapis\.com|mymemory\.translated\.net)$/.test(url.hostname)) return;
  const guardar = r => { if (r && (r.ok || r.type === 'opaque')) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); } return r; };
  if (e.request.mode === 'navigate') {
    // La página: primero internet (para recibir cambios), si no hay, la copia guardada.
    e.respondWith(fetch(e.request).then(guardar).catch(() => caches.match('index.html')));
  } else {
    // Lo demás (tipografías, librerías, íconos): primero la copia guardada.
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(guardar)));
  }
});
