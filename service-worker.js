// Só é registrado quando o app está publicado em https (instalação pelo Chrome).
// Abrindo o index.html direto do arquivo, o app funciona sem service worker.
// Sempre tenta a rede primeiro e REVALIDA os arquivos (cache: "no-cache"), para a versão nova chegar logo.
const CACHE = "meumes-v1.11.0";
const FILES = ["./", "./index.html", "./manifest.json",
  "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./apple-touch-icon.png", "./favicon-32.png", "./icon-16.png", "./MeuMes.ico"];
self.addEventListener("install", (e) => {
  // um arquivo ausente não pode impedir a instalação do service worker
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(new Request(f, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("meumes-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const same = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(
    fetch(e.request, same ? { cache: "no-cache" } : undefined)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); return res; })
      .catch(() => caches.match(e.request).then((r) => r || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});
