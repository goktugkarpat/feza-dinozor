# Feza ve Dinozor Vadisi — ortak sözleşme (T. rex prototipi)

`../CLAUDE.md` bağlayıcıdır. Oyuncu: Feza, 5 yaşında, OKUMA BİLMEZ. Hedef: iPad Pro M1, yatay, 60 kare/sn. Ebeveyn "gerçekten çok kaliteli" istiyor.

## Hikâye ve his
Feza ormanda yumurtadan çıkan yavru T. rex'i bulur, yuvasına götürür. Dev bir T. rex peşine düşer: heyecanlı, YÜREK HOPLATAN ama korkutmayan kovalamaca.
Sonda anlaşılır: kovalayan, yavrusunu arayan ANNEDİR. Yavruya kavuşur, Feza'yı nazikçe koklar, Feza burnunu okşar. (Bu sürpriz oyun içinde önceden söylenmez.)
Görünüş: dinozor gerçeğe yakın (doğru anatomi, inandırıcı deri, ağırlık); Feza ve dünya kaliteli bir animasyon filmi gibi (yumuşak biçim, zengin ışık, gerçekçi malzeme). Bilinen bir filmin/oyunun karakteri, logosu, müziği, sahnesi KOPYALANMAZ.
Gün akışı: başta altın sabah sisi → orman gölgeleri, ışık huzmeleri → açık çayır → nehir ve şelale → yuvada gün batımı.

## Kesin kurallar
- Ekranda yazı yok (yalnız başlıkta oyunun adı ve sayılar). Yol gösterme: parlayan ayak izleri, yavrunun bakışı/sesi, kısa Türkçe kadın sesi (2–5 sözcük).
- Kaybetme, can, süre, ısırma, kan, diş yakın çekimi, karanlık, ani çığlık yok. Yakalanınca T. rex koklar, HAPŞIRIR, Feza yuvarlanıp kıkırdar, 1-2 sn sonra birkaç metre önde devam.
- EKRAN SARSINTISI YOK, vuruşta donma yok, hızlı yanıp sönme yok. Ağırlık; su halkası, yaprak dökülmesi, toz, kuşların havalanması, ağaç sallanması ve sesle anlatılır.
- Tek parmak: Feza parmağın gösterdiği yere koşar. Zıplama, eğilme, tırmanma kendiliğinden. Dokunma hedefi ≥ 70 pt; üstten max(güvenli+20,44) px, alttan max(güvenli+48,64) px içinde dokunma hedefi yok, orada başlayan dokunuş yok sayılır.
- Böcek yok (ateşböceği yerine "ışık tozu"). Müzik/ses parkta çalacak kadar yumuşak, telefonda duyulacak kadar dolgun.
- file:// ile çalışır: klasik script, import yok, fetch yok, modeller base64 .js. three r188 paketi `lib/three.js` (THREE + GLTFLoader, SkeletonUtils, BufferGeometryUtils, EffectComposer, RenderPass, ShaderPass, FullScreenQuad, MeshoptDecoder, ImprovedNoise).

## Bölüm akışı (m = metre; ayrıntı `src/yol.js`, bu dosya yalnız ana ajanındır)
| an | m | ne olur | süre |
|---|---|---|---|
| baslik | 0 | sabah vadisi, uzaktaki dev siluet, büyük oynat düğmesi | — |
| yumurta | 0–48 | parmakla yürümeyi öğrenir; m27'de yumurta titrer, çatlar, yavru çıkar, Feza kucaklar | ~25 sn |
| isaret | 48–95 | dev ayak izleri, birikintide halkalar, kuşlar kaçar, uzak gümbürtü; m92'de ağaçların arasından T. rex çıkar, kükrer | ~25 sn |
| kacis1 | 95–343 | ağaçlar arasında zikzak, kütük atlama, çamur, dar geçit (T. rex sıkışır) | ~42 sn |
| kutuk | 343–367 | dev kütüğün içinden emekleme; dışarıdan kocaman göz bakar, nefes buğusu | ~10 sn |
| egrelti | 367–450 | kırmızı ışık-yeşil ışık: T. rex başını çevirirken çalıya saklan, öteye bakarken ilerle; uzakta uzun boyunlular otlar | ~30 sn |
| kacis2 | 450–576 | hızlı koşu, nehirde taştan taşa (m519–545) | ~20 sn |
| kaydirak | 576–656 | şelale yanında çamur kaydırağı, 28 m aşağı, neşeli | ~9 sn |
| sonkosu | 656–740 | kamera ÖNDEN: T. rex arkada kocaman | ~13 sn |
| yuva | 740–790 | gün batımı, yuva, sürpriz: anne; kavuşma, okşama, bitiş düğmeleri (yeniden / başlık) | ~30 sn |

## Teknik sözleşme
- Koordinat: `DV.yol` (m, d) ↔ dünya; ileri = -Z; sağ = +d = +X; `yon` = rotation.y (model +Z'ye bakar). Yükseklik HER ZAMAN `DV.yol.yukseklik(x,z)`. Engeller `DV.yol.ENGEL` (çizen ve çarpışan aynı listeyi kullanır; görünen nesne r ile birebir uysun).
- Modül: `DV.modul('ad', {kur(ctx), guncelle(dt,t,ctx)})`, her modül YALNIZ kendi dosyası. Durum `DV.durum` (yazarları cekirdek.js'de). Haberleşme `DV.olay/DV.on`.
- Olaylar: `an{id}`, `trexAdim{x,y,z,guc,ayak:'L'|'R'}` (ayak yere değdiği an), `kukreme{uzak:bool}`, `trexSes{tur:'homur'|'kokla'|'hapsir'|'nefes'|'mirilti'}`, `oyuncuAdim{x,y,z,zemin:'ot'|'camur'|'su'|'tas'|'odun'}`, `zipla`, `in`, `camur{giris}`, `yakalandi`, `kalkti`, `sikisti`, `kurtuldu`, `dal{x,y,z}` (T. rex ağaca/dala sürtündü), `gordu{oran}`, `yavruSes{tur:'civ'|'kork'|'sevin'|'isaret'}`, `soz{ad}` (sesler/metinler.json anahtarı), `isaretle{x,y,z}` (parmağın yeri), `dugme`, `bitti`, `basla`, `yeniden`, `baslikaDon`, `durakla`, `devam`, `sesAyar{acik}` (son altısı arayuz → herkes; durum.durdu yazarı arayuz), `yukleme{oran}`, `hazir`, `sahneIstek{ad}` (senaryo → kamera/trex/oyuncu/yavru: 'yumurta_catla','kucakla','trex_cikis','kutuk_goz','hapsirik','yuva_varis','yuva_kavusma','yuva_oksa'), `sahneBitti{ad}`.
- Malzemeler: ana ışık tek yönlü gölge; `DV.goruntu` (isik ajanı) ortak rüzgâr/sis/renk uniformlarını verir: `DV.goruntu.u = {uZaman, uRuzgar, uGun}`; malzemesini özelleştirecek ajan `onBeforeCompile` kullanır, `DV.goruntu.hazirla(malzeme)` varsa çağırır (yoksa atlar).
- iPad bütçesi (bütün sahne, en ağır an): çizim çağrısı ≤ 140 (gölge dahil ≤ 220), üçgen ≤ 550 bin, doku belleği ≤ 220 MB, JS ≤ 5 ms/kare, kare başına çöp yok, saydam üst üste binme az (alpha test/alpha-to-coverage). Çalışma anında ilk kez görünen nesne yüzünden takılma yok (önceden derle). Pay: T. rex 45 bin üçgen + 2048 doku; Feza 22 bin + 1024; yavru 8 bin + 512; arazi 90 bin; bitki 230 bin (LOD/instancing, 50 m'lik parçalar, görünmeyen parça çizilmez); dekor 60 bin; efekt 10 çağrı. İndirme toplamı ≤ 45 MB.

- **Sahne sözleşmesi** (sahneIstek alanları, isinla, sifirla, ipucu, trexAdim.uzak): `src/senaryo.js` başındaki açıklama bağlayıcıdır.
- Işık/sis/gökyüzü hazır: `src/goruntu.js` başındaki kılavuz. Kendin ışık, sis, gökyüzü EKLEME; yaprak `DV.goruntu.hazirla(m,{bitki:0.8})`, deri/ten `{deri:1}`; su/efekt için `dvGok/dvYansi/dvSis` GLSL yardımcıları; oyun başladıktan sonra yeni malzeme yaratma.
- Anlatıcı cümleleri: `sesler/metinler.json` (senaryo_kamera yazar, ses kaydeder).
- Yolun yarıEn+2 m içinde ENGEL dışında 1.2 m'den yüksek gövde yok (kamera orada gezer).

## Bilgisayarda kısıntı YOK (ebeveyn kararı, 22 Aralık 2026)
- `DV.pc` (cekirdek.js) bilgisayarda true, iPad'de false. Deneme bayrakları: `?ipad`, `?pc`. **Hız ölçümleri `&ipad` ile, tam kalite denemeleri `&pc` ile yapılır** (görünmez Chrome bayraksız `pc` sayılır).
- Hız için yapılan HER kısıntı yalnız `!DV.pc` iken: çözünürlük, doku boyu, gölge, uzak yaprak, bitki sıklığı, LOD uzaklığı, efekt sayısı, kare hızı. Görüntüyü değiştirmeyen iyileştirmeler (birleştirme, boş kenar kırpma) ikisinde de olur.
- Dosyada dokular tam boy kalır; iPad'de yüklenirken küçültülür. İndirme sınırı yine ≤ 45 MB.

## Ajan kuralları
- YALNIZ kendi dosyalarını yaz. Başkasının dosyasında/ortak dosyada (yol.js, cekirdek.js, index.html, SPEC.md) değişiklik gerekiyorsa son raporunda yaz ya da `SendMessage` ile `main`'e kısa sor; bekleme, yedekle ilerle. git kullanma, GitHub'a hiçbir şey gönderme.
- Ağır dosyalar (.blend, model ağırlıkları, ham mesh, deneme) `C:\Users\gktgk\dino-atolye\` altında (Dropbox DIŞI). Projeye yalnız oyunun yükleyeceği son dosyalar ve üreten betikler (`tools/<ajan>/`) girer.
- `C:\Users\gktgk\dino-atolye\referans\feza_foto.webp` bir çocuğun fotoğrafıdır: yalnız bu bilgisayarda bakılır; internete/hizmete gönderilmez, projeye KOPYALANMAZ, yüzü doku olarak kullanılmaz.
- Dışarıdan alınan her şey ticari olmayan + herkese açık depoda paylaşılabilir lisanslı olmalı (CC0/kamu malı tercih, CC-BY olur). Kaynağı ve lisansı `KAYNAKLAR.md`'ye satır olarak ekle. İndirdiğin şeyi Dropbox dışına, kendi boş klasörüne indir; çalıştırılabilir dosyayı yalnız resmî kaynaktan al.
- Görünür pencere açma, ses çalma. Blender: `"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P betik.py`. Tarayıcı: `python tests/cek.py` (başındaki açıklamayı oku). Komutları kısa tut (~1 dk), bağımsızları aynı anda çalıştır; aynı anda en çok 3 ağır işlem.
- Yalnız kendi başlattığın süreci kapat.
- DURUM: her adımda ve en geç ~2 dakikada bir `C:\Users\gktgk\dino-atolye\durum\<ajan>.json` yaz: `{"yuzde": 35, "is": "kısa sade Türkçe, teknik terimsiz", "bitti": false}`. Yüzde dürüst olsun. Görünür bir gelişmede `durum\ekran\<ajan>_<nn>.png` kaydet (en çok 1600 px, sade, güzel kadraj).
- Kalite ölçütü: kendi çıktının resmine BAK, bir film sanat yönetmeni gibi acımasızca eleştir, düzelt; en az üç tur. "Çalışıyor" yetmez.
- Son rapor ≤ 25 satır: ne yaptın, dosyalar, ölçüler (üçgen/çağrı/MB), API, bilinen kusur, başkasından gereken.
