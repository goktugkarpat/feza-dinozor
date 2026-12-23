#!/usr/bin/env python3
"""sw.js'yi yeniden yazar: oyunun bütün dosyalarının listesi + içerikten hesaplanan sürüm.
Çalıştır (oyun klasöründe ya da herhangi bir yerden):  python3 tools/sw_uret.py
Bir dosya eklenince/değişince yeniden çalıştırın; sürüm değişince iPad'deki internetsiz kopya kendini yeniler."""
import hashlib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREFIX = "feza-dinozor-"
KLASORLER = ["src", "lib", "model", "sesler", "icons"]
UZANTI = {".js", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp3", ".json", ".css", ".txt", ".m4a", ".ogg", ".wav", ".ktx2", ".bin", ".glb"}
KOK = ["index.html", "style.css", "manifest.webmanifest"]


def dosyalar():
    out = [f for f in KOK if os.path.exists(os.path.join(ROOT, f))]
    for k in KLASORLER:
        d = os.path.join(ROOT, k)
        if not os.path.isdir(d):
            continue
        for kok, _, adlar in os.walk(d):
            for a in sorted(adlar):
                if a.startswith(".") or os.path.splitext(a)[1].lower() not in UZANTI:
                    continue
                out.append(os.path.relpath(os.path.join(kok, a), ROOT).replace(os.sep, "/"))
    return sorted(set(out), key=lambda x: (x not in KOK, x))


SABLON = r"""/* Feza ve Dinozor Vadisi — internetsiz çalışma (service worker). tools/sw_uret.py yazar; elle değiştirme.
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-dinozor-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz). */
'use strict';
const PREFIX = '__PREFIX__';
const CACHE = PREFIX + 'v__SURUM__';
const DOSYALAR = [
__LISTE__
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // Tek dosya eksik olsa da kurulum bozulmasın: her dosyayı ayrı ekle.
    return Promise.all(DOSYALAR.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.startsWith(PREFIX) && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function sayfaMi(req) {
  if (req.mode === 'navigate') return true;
  var p = new URL(req.url).pathname;
  return /\/$/.test(p) || /\/index\.html$/.test(p);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (sayfaMi(req)) {
    // index.html: önce ağ, olmazsa önbellek
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok) { var k = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', k); }); }
      return r;
    }).catch(function () {
      return caches.open(CACHE).then(function (c) {
        return c.match('index.html', { ignoreSearch: true }).then(function (r) { return r || c.match('./', { ignoreSearch: true }); });
      });
    }));
    return;
  }
  // diğerleri: önce önbellek, yoksa ağ (ve önbelleğe koy)
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) {
        if (r && r.ok && r.type === 'basic') c.put(req, r.clone());
        return r;
      });
    });
  }));
});
"""


def main():
    liste = dosyalar()
    h = hashlib.sha256()
    for f in liste:
        h.update(f.encode())
        with open(os.path.join(ROOT, f), "rb") as fp:
            h.update(hashlib.sha256(fp.read()).digest())
    surum = h.hexdigest()[:10]
    satirlar = ",\n".join(["  './'"] + [f"  '{f}'" for f in liste])
    metin = SABLON.replace("__PREFIX__", PREFIX).replace("__SURUM__", surum).replace("__LISTE__", satirlar)
    with open(os.path.join(ROOT, "sw.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write(metin)
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    print(f"sw.js yazıldı: {len(liste)} dosya, önbellek {PREFIX}v{surum}")


if __name__ == "__main__":
    main()
