// Cloud Practitioner クエスト Service Worker（GitHub Pages静的版）
// 相対パス前提。サブパス配信（/aws-quest/）でも壊れないよう、
// キャッシュ対象はすべてこのファイルからの相対URLで指定する。
//
// 更新方針: 同一オリジンのファイルはネットワーク優先。
// オンラインなら再読み込み1回で必ず最新版が表示され、
// キャッシュはオフライン時のフォールバックとしてだけ使う。
// （旧版はキャッシュ優先だったため、更新が1回遅れて見えた）
"use strict";
const CACHE = "aws-quest-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./data.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // HTTPキャッシュの古いコピーではなく、ネットワークから取り直して入れる
      .then((cache) => cache.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" }))))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // ネットワーク優先: 成功したら最新版を返してキャッシュも更新。
    // 失敗（オフライン等）のときだけキャッシュにフォールバック。
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((cached) => cached || caches.match("./index.html"))
      )
    );
  } else {
    // CDN（MDIフォント等）はネットワーク優先、失敗時はキャッシュ
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req))
    );
  }
});
