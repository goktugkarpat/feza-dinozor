/* Feza ve Dinozor Vadisi — internetsiz çalışma (service worker). tools/sw_uret.py yazar; elle değiştirme.
   index.html önce ağdan (güncel kalsın), diğer dosyalar önce önbellekten.
   Eski önbellekleri silerken YALNIZ 'feza-dinozor-' ile başlayanları siler (aynı sitedeki diğer oyunlara dokunmaz). */
'use strict';
const PREFIX = 'feza-dinozor-';
const CACHE = PREFIX + 'v6aeb54e07b';
const DOSYALAR = [
  './',
  'index.html',
  'manifest.webmanifest',
  'style.css',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/kart1.jpg',
  'icons/kart2.jpg',
  'icons/kart3.jpg',
  'lib/three.js',
  'model/arazi.js',
  'model/bitki.js',
  'model/cevre.js',
  'model/dekor.js',
  'model/dostlar.js',
  'model/dunya2.js',
  'model/dunya3.js',
  'model/feza.js',
  'model/feza_klip.js',
  'model/kaplumbaga.js',
  'model/ptero.js',
  'model/ptero_klip.js',
  'model/ptero_yavru.js',
  'model/stego.js',
  'model/stego_klip.js',
  'model/stego_yavru.js',
  'model/trex.js',
  'model/trex_klip.js',
  'model/yavru.js',
  'model/yavru_klip.js',
  'sesler/acikti.mp3',
  'sesler/agac.mp3',
  'sesler/agac_bekle.mp3',
  'sesler/agac_kos.mp3',
  'sesler/aile3.mp3',
  'sesler/anlatici.js',
  'sesler/anlatici2.js',
  'sesler/anlatici3.js',
  'sesler/anne.mp3',
  'sesler/anne2.mp3',
  'sesler/anne_geldi.mp3',
  'sesler/at.mp3',
  'sesler/at_balik.mp3',
  'sesler/at_yaprak.mp3',
  'sesler/ay.mp3',
  'sesler/baba.mp3',
  'sesler/balik_al.mp3',
  'sesler/balik_at.mp3',
  'sesler/balik_yedi.mp3',
  'sesler/basla.mp3',
  'sesler/bitti.mp3',
  'sesler/bitti2.mp3',
  'sesler/bitti3.mp3',
  'sesler/bulut.mp3',
  'sesler/burnunu.mp3',
  'sesler/canta.mp3',
  'sesler/cokyasa.mp3',
  'sesler/davul.mp3',
  'sesler/davul_iyi.mp3',
  'sesler/davul_sen.mp3',
  'sesler/dinle.mp3',
  'sesler/dokun_yumurta.mp3',
  'sesler/durdu.mp3',
  'sesler/efekt.js',
  'sesler/efekt2.js',
  'sesler/efekt3.js',
  'sesler/gaga.mp3',
  'sesler/gayzer.mp3',
  'sesler/gokkusagi.mp3',
  'sesler/gokyuzu.mp3',
  'sesler/golge.mp3',
  'sesler/golge_kac.mp3',
  'sesler/golge_kisa.mp3',
  'sesler/halka.mp3',
  'sesler/heykel.mp3',
  'sesler/heykel_gidik.mp3',
  'sesler/heykel_iyi.mp3',
  'sesler/heykel_kisa.mp3',
  'sesler/heykel_yuru.mp3',
  'sesler/hik.mp3',
  'sesler/ilk_ucus.mp3',
  'sesler/iz.mp3',
  'sesler/iz3.mp3',
  'sesler/izler.mp3',
  'sesler/kaplumbaga.mp3',
  'sesler/kaydir.mp3',
  'sesler/kemik_al.mp3',
  'sesler/kemik_at.mp3',
  'sesler/kopru.mp3',
  'sesler/kopru3.mp3',
  'sesler/kor.mp3',
  'sesler/kos.mp3',
  'sesler/kukre.mp3',
  'sesler/kum.mp3',
  'sesler/kum_baba.mp3',
  'sesler/kutuk.mp3',
  'sesler/kuyruk.mp3',
  'sesler/kuyruk2.mp3',
  'sesler/kuyruk3.mp3',
  'sesler/magara.mp3',
  'sesler/mantar.mp3',
  'sesler/merhaba.mp3',
  'sesler/metinler.json',
  'sesler/muzik_b2ay.js',
  'sesler/muzik_b2kovala.js',
  'sesler/muzik_b2magara.js',
  'sesler/muzik_b2nehir.js',
  'sesler/muzik_b2suzul.js',
  'sesler/muzik_b3davul.js',
  'sesler/muzik_b3kayma.js',
  'sesler/muzik_b3kor.js',
  'sesler/muzik_b3kovala.js',
  'sesler/muzik_b3patlama.js',
  'sesler/muzik_b3zirve.js',
  'sesler/muzik_final.js',
  'sesler/muzik_gizli.js',
  'sesler/muzik_kaydirak.js',
  'sesler/muzik_kesif.js',
  'sesler/muzik_kovala.js',
  'sesler/muzik_ucbin.js',
  'sesler/muzik_uzun.js',
  'sesler/nehir.mp3',
  'sesler/oksa.mp3',
  'sesler/oksa2.mp3',
  'sesler/ortam.js',
  'sesler/ortam2.js',
  'sesler/ortam3.js',
  'sesler/ovgu1.mp3',
  'sesler/ovgu2.mp3',
  'sesler/ovgu3.mp3',
  'sesler/parmak.mp3',
  'sesler/patlama.mp3',
  'sesler/plaka.mp3',
  'sesler/ptero.mp3',
  'sesler/sabah3.mp3',
  'sesler/sirt.mp3',
  'sesler/stego.mp3',
  'sesler/sureler.js',
  'sesler/sus.mp3',
  'sesler/tas.mp3',
  'sesler/tikac.mp3',
  'sesler/trex.mp3',
  'sesler/uc_bin.mp3',
  'sesler/uc_in.mp3',
  'sesler/uctu.mp3',
  'sesler/uzun_bin.mp3',
  'sesler/uzun_ust.mp3',
  'sesler/veda.mp3',
  'sesler/yaklasti.mp3',
  'sesler/yaprak.mp3',
  'sesler/yaprak_al.mp3',
  'sesler/yaprak_at.mp3',
  'sesler/yaprak_yedi.mp3',
  'sesler/yavru3.mp3',
  'sesler/yavru_cik.mp3',
  'sesler/yumurta.mp3',
  'sesler/yuvaya.mp3',
  'src/acilis.js',
  'src/arayuz.js',
  'src/arazi.js',
  'src/atmosfer.js',
  'src/b2/dostlar2.js',
  'src/b2/dunya2.js',
  'src/b2/ptero.js',
  'src/b2/senaryo2.js',
  'src/b2/yavru2.js',
  'src/b2/yol2.js',
  'src/b3/dostlar3.js',
  'src/b3/dunya3.js',
  'src/b3/patlama.js',
  'src/b3/senaryo3.js',
  'src/b3/stego.js',
  'src/b3/yavru3.js',
  'src/b3/yol3.js',
  'src/bitki.js',
  'src/cekirdek.js',
  'src/cevre.js',
  'src/dekor.js',
  'src/dostlar.js',
  'src/efekt.js',
  'src/gokkusagi.js',
  'src/goruntu.js',
  'src/kamera.js',
  'src/meyve.js',
  'src/oyuncu.js',
  'src/pencere.js',
  'src/senaryo.js',
  'src/ses.js',
  'src/su.js',
  'src/trex.js',
  'src/yavru.js',
  'src/yol.js',
  'src/yuz.js'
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
