let CACHE = "tantunici-v20260317045144";
let CORE = ["/","/site.css","/site.js","/logo.png","/favicon.png","/favicon.ico"];
let PRODUCTS = ["/products/ayran-1l.html","/products/ekmek-arasi-et-tantuni-100-gr.html","/products/ekmek-arasi-tavuk-tantuni-100-gr.html","/products/et-tantuni-durum-100-gr.html","/products/gazoz-1l-sise.html","/products/gazoz-330ml-kutu.html","/products/kola-1l-sise.html","/products/kola-330ml-kutu.html","/products/salgam-330ml-sise.html","/products/su.html","/products/tavuk-tantuni-durum-100-gr.html","/products/yogurtlu-et-tantuni.html","/products/yogurtlu-tavuk-tantuni.html","/img/products/ayran-1l-k.webp","/img/products/ayran-1l.webp","/img/products/ekmek-arasi-et-tantuni-100-gr-k.webp","/img/products/ekmek-arasi-et-tantuni-100-gr.webp","/img/products/ekmek-arasi-tavuk-tantuni-100-gr-k.webp","/img/products/ekmek-arasi-tavuk-tantuni-100-gr.webp","/img/products/et-tantuni-durum-100-gr-k.webp","/img/products/et-tantuni-durum-100-gr.webp","/img/products/gazoz-1l-sise-k.webp","/img/products/gazoz-1l-sise.webp","/img/products/gazoz-330ml-kutu-k.webp","/img/products/gazoz-330ml-kutu.webp","/img/products/kola-1l-sise-k.webp","/img/products/kola-1l-sise.webp","/img/products/kola-330ml-kutu-k.webp","/img/products/kola-330ml-kutu.webp","/img/products/salgam-330ml-sise-k.webp","/img/products/salgam-330ml-sise.webp","/img/products/su-k.webp","/img/products/su.webp","/img/products/tavuk-tantuni-durum-100-gr-k.webp","/img/products/tavuk-tantuni-durum-100-gr.webp","/img/products/yogurtlu-et-tantuni-k.webp","/img/products/yogurtlu-et-tantuni.webp","/img/products/yogurtlu-tavuk-tantuni-k.webp","/img/products/yogurtlu-tavuk-tantuni.webp"];
let PAGES = ["/pages/gizlilik-politikasi.html","/pages/satis-sozlesmesi.html","/pages/site-haritasi.html","/index.html","/404.html","/img/address.png","/img/basket.png","/img/delete.png","/img/email.png","/img/facebook.png","/img/instagram.png","/img/linkedin.png","/img/map.png","/img/menu-close.png","/img/menu-open.png","/img/minus.png","/img/phone.png","/img/plus.png","/img/telegram.png","/img/whatsapp.png","/img/youtube.png","/img/pages/hero-header-k.webp","/img/pages/hero-header.webp"];

self.addEventListener("install", function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(c) { return c.addAll(CORE); })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE; })
            .map(function(k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("message", function(e) {
  if (e.data === "cache-all") {
    caches.open(CACHE).then(function(c) {
      let urls = PRODUCTS.concat(PAGES);
      Promise.allSettled(
        urls.map(function(url) { return c.add(url); })
      );
    });
  }
});

self.addEventListener("fetch", function(e) {
  if (e.request.method !== "GET") return;

  let url = new URL(e.request.url);
  let isCore = CORE.indexOf(url.pathname) !== -1;

  if (isCore) {
    e.respondWith(
      fetch(e.request).then(function(res) {
        let clone = res.clone();
        caches.open(CACHE).then(function(c) { c.put(url.pathname, clone); });
        return res;
      }).catch(function() {
        return caches.match(url.pathname);
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function(cached) {
      let fetched = fetch(e.request).then(function(res) {
        let clone = res.clone();
        caches.open(CACHE).then(function(c) { c.put(url.pathname, clone); });
        return res;
      }).catch(function() {
        return cached;
      });
      return cached || fetched;
    })
  );
});
