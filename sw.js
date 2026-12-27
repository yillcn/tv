const CACHE_NAME = 'gtv-mobile-v2';
const ASSETS = [
  "./",
  "./app.js",
  "./assets/flags/ae.png",
  "./assets/flags/at.png",
  "./assets/flags/au.png",
  "./assets/flags/ca.png",
  "./assets/flags/ch.png",
  "./assets/flags/cl.png",
  "./assets/flags/cn.png",
  "./assets/flags/cz.png",
  "./assets/flags/de.png",
  "./assets/flags/fr.png",
  "./assets/flags/gb.png",
  "./assets/flags/hk.png",
  "./assets/flags/id.png",
  "./assets/flags/il.png",
  "./assets/flags/in.png",
  "./assets/flags/ir.png",
  "./assets/flags/it.png",
  "./assets/flags/jp.png",
  "./assets/flags/kr.png",
  "./assets/flags/mo.png",
  "./assets/flags/nl.png",
  "./assets/flags/pk.png",
  "./assets/flags/qa.png",
  "./assets/flags/sa.png",
  "./assets/flags/sg.png",
  "./assets/flags/tr.png",
  "./assets/flags/tw.png",
  "./assets/flags/us.png",
  "./assets/flags/ve.png",
  "./assets/flags/za.png",
  "./assets/hls.min.js",
  "./assets/icon.ico",
  "./assets/icon.png",
  "./assets/logos/africanewsenglish-fr.png",
  "./assets/logos/alarabiyaenglish-sa.png",
  "./assets/logos/aljazeera-qa.png",
  "./assets/logos/bbcnews-uk.png",
  "./assets/logos/beinsportsxtra-us.png",
  "./assets/logos/cbsnews247-us.png",
  "./assets/logos/cnaoriginals-sg.png",
  "./assets/logos/cnbceurope-uk.png",
  "./assets/logos/cnbcindonesia-id.png",
  "./assets/logos/cnbcindonesia-id.svg",
  "./assets/logos/cnbctv18-in.svg",
  "./assets/logos/dw-de.png",
  "./assets/logos/euronewsenglish-fr.png",
  "./assets/logos/euronewsfrench-fr.png",
  "./assets/logos/euronewsgerman-fr.png",
  "./assets/logos/euronewsitalian-fr.png",
  "./assets/logos/euronewsportuguese-fr.png",
  "./assets/logos/euronewsspanish-fr.png",
  "./assets/logos/filmrisewestern-us.png",
  "./assets/logos/foxweather-us.png",
  "./assets/logos/france24-fr.png",
  "./assets/logos/gbnews-uk.png",
  "./assets/logos/greatmovies-uk.png",
  "./assets/logos/hallmarkmoviesmore-us.png",
  "./assets/logos/i24newsenglishworld-il.png",
  "./assets/logos/indiatoday-in.png",
  "./assets/logos/intravel-nl.png",
  "./assets/logos/inwild-nl.png",
  "./assets/logos/inwonder-nl.png",
  "./assets/logos/nbcnewsnow-us.png",
  "./assets/logos/ndtv-in.png",
  "./assets/logos/newsworld-hk.png",
  "./assets/logos/nhkworldjapan-jp.png",
  "./assets/logos/now90s00s-uk.png",
  "./assets/logos/outsidetv-us.png",
  "./assets/logos/pbskids-us.png",
  "./assets/logos/presstv-ir.png",
  "./assets/logos/redbulltv-at.png",
  "./assets/logos/scrippsnews-us.png",
  "./assets/logos/spacelivepoweredbysen-uk.png",
  "./assets/logos/thegrahamnortonshow-uk.png",
  "./assets/logos/trtworld-tr.png",
  "./assets/logos/vicetv-us.png",
  "./assets/logos/waterbear-ch.png",
  "./assets/logos/weathernation-us.png",
  "./assets/logos/wion-in.png",
  "./bridge.js",
  "./catalog.js",
  "./data/channels.json",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./mobile.css",
  "./styles.css"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then(cached => cached || fetch(request)).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then(cached => {
    if (cached) return cached;
    return fetch(request).then(response => {
      if (response && response.status === 200) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    });
  }));
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
