// 離線快取。VERSION 與 FILES 由 tool/build_pwa.sh 在建置後填入。
const VERSION = "toy-001f37bf4aa2";
const FILES = ["assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/AssetManifest.json", "assets/FontManifest.json", "assets/fonts/MaterialIcons-Regular.otf", "assets/packages/cupertino_icons/assets/CupertinoIcons.ttf", "assets/shaders/ink_sparkle.frag", "favicon.png", "flutter.js", "flutter_bootstrap.js", "icons/Icon-192.png", "icons/Icon-512.png", "icons/Icon-maskable-192.png", "icons/Icon-maskable-512.png", "icons/apple-touch-icon.png", "index.html", "main.dart.js", "manifest.json", "version.json"];

// 安裝時就把所有檔案存好，第一次開啟完成後即可離線使用。
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(VERSION).then((cache) =>
      cache.addAll(FILES.map((url) => new Request(url, {cache: 'reload'})))));
});

// 清掉舊版本的快取。
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name !== VERSION) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // 開啟 app（不論網址結尾）一律給首頁。
    const cached = await cache.match(
        request.mode === 'navigate' ? 'index.html' : request,
        {ignoreSearch: true});
    return cached || fetch(request);
  })());
});
