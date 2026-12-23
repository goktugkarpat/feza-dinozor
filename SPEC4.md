# 4. TUR SÖZLEŞMESİ — 2. BÖLÜM "Gökteki Dev Gölge" + MENÜ/AYARLAR (23 Aralık 2026, başlangıç 13:00)
SPEC.md, SPEC2.md (§8 çalışma kuralları), SPEC3.md geçerlidir; çelişirse bu dosya üstündür. Ebeveyn onayladı; önünde bekliyor, 5 dakikada bir resim istiyor.

## 0. Altın kurallar
- **1. bölüm yayında ve beğenildi: DAVRANIŞI DEĞİŞMEZ.** Ortak dosyada (src/*.js) yeni davranış yalnız `DV.bolum === 2` iken. Eklediğin kod `Y.engel('icikutuk')[0]`, `Y.DERE`, `Y.NEHIR` gibi şeyler yokken/başka anlamdayken ÇÖKMESİN.
- Her bölüm yalnız kendi dosyalarını yükler (index.html). 2. bölüm: `?bolum=2`; deneme: dlib `Oyun(an='yamac', ek='&bolum=2&ipad')` ya da `python dlib.py AD --an suzulus --sn 2,6 --ek "&bolum=2"`.
- Okuma bilmeyen 5 yaş; oyun ekranında yazı yok (yalnız başlık/rakam). AYARLAR ekranı ebeveyn içindir: orada simge + kısa Türkçe etiket olur.
- Şiddet, kaybetme, can, böcek, ekran sarsıntısı, hızlı yanıp sönme, gerçek karanlık yok. Gece = parlak mavi-mor, her şey seçilir. Her etkinlik hiç dokunmadan da ilerler.
- Sürpriz (çantada yavru pterodaktil var, kovalayan annesi) sözle ÖNCEDEN söylenmez; yalnız görsel ipucu verilir.
- Bütçe `&ipad`: ≤ 520 bin üçgen, ≤ 125+22 çağrı, doku ≤ 1024, oyun sırasında yeni gölgelendirici derlenmez, kare başına çöp yok. Yeni modeller toplam ≤ 9 MB dosya.
- İndirme, kurma, hesap, git YOK. Görünür pencere ve ses çalmak YOK. Yalnız kendi başlattığın süreci kapat.

## 1. Hikâye
1. bölümün yuvası. Feza anne T. rex'e ve yavrusuna el sallar, yola çıkar; sırt çantası kıpırdar (içinde yavru pterodaktil var, Feza bilmez; gagası/gözü arada çantadan görünür, oyuncu fark eder). Gökten DEV bir gölge geçer: koca bir pterodaktil (Pteranodon görünüşlü, kanat açıklığı ~9 m, uzun ibik) peşimize düşer. Zirvedeki yuvada anlaşılır: annedir, yavrusunu arıyormuş. Yavru ilk kez uçar; anne Feza'yı sırtına alıp ay gökkuşağının üstünden uçurur.

## 2. Harita ve anlar (`src/b2/yol2.js`; gün akışı `DV.yol.gun(m)` 0 öğleden sonra · .5 gün batımı · 1 ay ışıklı gece)
| an | m | mod | ne olur | sn |
|---|---|---|---|---|
| veda | 0–48 | kesif | yuva solda (m6): vedalaşma sahnesi; yürüyüş; m34'te üstten gölge geçer, rüzgâr eser, otlar yatar; Feza göğe bakar; pterodaktil görkemle dolanıp öter | 25 |
| yamac | 48–212 | kovalamaca | DALIŞ kovalamacası: yerde büyüyen gölge → yana kaç. Balık öğretimi. Yıldız 0,1 | 42 |
| agaclar | 212–288 | gizlilik | GÖLGEDEN GÖLGEYE: 4 dev ağacın altı güvenli; anne tepede daire çizer; gölgesi uzaklaşınca koş. Yıldız 2 (verilir) | 30 |
| kopru | 288–350 | kovalamaca | asma köprü: kanat rüzgârı köprüyü sallar, Feza yana kayar, parmakla ortada tutulur (düşme YOK, ip korkuluk). Yıldız 3 | 22 |
| nehir | 350–484 | binek | dev kaplumbağanın sırtında yüzme: sağa/sola yönlendirilir, zıplayan balıklar alınır, anneye balık atılır. Yıldız 4 | 36 |
| magara | 484–566 | kesif | PARLAYAN MAĞARA: 6 ışık mantarı yaklaşınca/dokununca yanar (her biri ayrı nota ve renk), yol aydınlanır; tavandaki 2 delikten anne gagasını/gözünü uzatır (komik, "tık tık"). Yıldız 5 | 28 |
| suzulus | 566–790 | ucus | uçurumdan DEV YAPRAKLA süzülüş, gün batımı; 7 bulut halkası; anne yanımızda uçar, dalar, takla atar. Yıldız 6 | 42 |
| dag | 790–934 | kovalamaca | ANNE T. REX yardıma koşar, Feza sırtına biner; ay doğar, AY GÖKKUŞAĞI; pterodaktil önden/yandan süzülür | 28 |
| zirve | 934–990 | son | sürpriz sahnesi, yavrunun ilk uçuşu, anneyi okşama, anneyle kısa uçuş, uyku/son kare | 40 |
Toplam hedef 4:30–5:15.

## 3. Ortak durum ve olaylar
- **Kovalayan = `durum.trex` ve `DV.trex`** (adı tarihî!): 2. bölümde bunları `src/b2/ptero.js` yazar; ortak dosyalar değişmeden çalışsın diye alanlar aynı: `x,y,z,m,d,yon,hiz,hal,mesafe,ara,tehdit,bas(Vector3)`; ek: `yukseklik` (yerden), `yat` (yana yatış). hal: `yok|dolan|kovala|dal|kap|kalk|ye|ara|bak|sevin|uyu|yuva`. API aynı adlar: `DV.trex.burun(v)`, `DV.trex.bas(v)`, `DV.trex.kemikYer/kemikP`.
- `durum.golge = {x,z,r,guc 0..1, uyari 0..1}` yazar ptero.js; yerde yumuşak ama net KANATLI gölge lekesini de o çizer (gerçek gölge haritası değil, tek çizim, araziye oturur).
- DALIŞ: `dalis{faz:'uyari'|'in'|'kac'|'kaptı', x,z,sure}`: uyari 1,5 sn (gölge Feza'nın ÖNÜNDEKİ noktada büyür, tatlı "vuuu" sesi), in 0,7 sn. Feza r 1,6 m içindeyse `yakalandi{ad:'kap'}`: pençeleri (yumuşak) çantasından nazikçe tutup 3 m kaldırır, Feza kıkırdar, 1,5 sn sonra 6 m ileriye bırakır. Yeterince kaçınca `kac`: pterodaktil çimene/çalıya dalar, yapraklar uçar, şaşkın başını kaldırır. Dalış aralığı 5–7 sn; ilk dalış çok yavaş (öğretme).
- Balık: `meyve` sistemi aynen (`tur:'balik'`), `atIstek → meyveAt → meyveYer → trexYe`: pterodaktil havada kapar, yutar, "mmm" diye takla atar, 5 sn oyalanır.
- `durum.siginak = true/false` (oyuncu bir devagac gölgesindeyken) yazar senaryo2; `golgeTur{faz:'yaklas'|'ustunde'|'uzak'}` yayar ptero.
- Köprü: `durum.kopru = {sal:-1..1, guc}` yazar dunya2; `DV.dunya2.yuzey(x,z)` → köprü tahtası / kaplumbağa olmayan yapıların üst yüksekliği ya da null; `DV.dekor.yuzey` 2. bölümde bunu çağırır. Rüzgâr olayı `kanatRuzgar{yon:-1|1,guc,sure}` yayar ptero.
- Binekler `DV.dostlar.binek` sözleşmesi aynen (SPEC3 §C): ad `'kaplumbaga'` ve `'anne'` (T. rex). `binekIstek{ad,faz:'bekle'|'bin'|'ust'|'in'|'bitti'}`, `binekFazBitti`. Üstteyken Feza'nın d'si parmağı izler; `durum.oyuncu.m/d/x/y/z` binekten gelir.
- Süzülüş: `durum.mod='ucus'`, `oyuncu.hal='suzul'`; oyuncu.js uçuş fiziğini yazar: m ileri 5,3 m/sn, d parmağın sütununa (±11 m), yükseklik `Y.ucus(m)` ±3 m (parmak yukarı/aşağı; hiç dokunmazsa ortada). `durum.ucus={y,yat,egim,vuruk}`. Yaprağı dunya2 çizer (`DV.dunya2.yaprak` Group; oyuncu.js her kare yerleştirir). Halkadan geçince `halka{no,x,y,z}` yayar oyuncu.js; kaçan halka kendiliğinden yaklaşır.
- Mantar: `isikMantar{no,x,y,z}` yayar senaryo2 (Feza ≤ 2,6 m ya da mantara dokunuş), görünüşü dunya2, sesi ses, ışığı goruntu/dunya2 (gerçek PointLight YOK; boyalı parıltı + `DV.goruntu.u` üstünden en çok 2 sahte ışık).
- Çanta yavrusu: `src/b2/yavru2.js` `DV.yavru`/`durum.yavru` adlarını yazar (hal `canta|bak|uc|kavus`), `yavruSes{tur}` yayar. `oyuncu.kucakta` 2. bölümde hep false.
- Sahne istekleri (`sahneIstek{ad}`): `veda`, `golge_gecis`, `ptero_cikis`, `kap`, `kaplumbaga_bin`, `kaplumbaga_in`, `gaga1`, `gaga2`, `yaprak_atla`, `yaprak_in`, `anne_bin`, `anne_in`, `zirve_varis`, `zirve_canta`, `zirve_ucus` (yavru uçar), `zirve_kavusma`, `zirve_oksa` (dokun oksa), `zirve_gokyuzu` (anneyle uçuş ~8 sn), `zirve_son`. Her sahnede durulacak yerler senaryo2'nin isteğindeki `feza/trex/yavru/anne:{m,d,x,z,bakX,bakZ}`.
- Yeni alan yoksa kod çökmez, eski davranış sürer.

## 4. Menü, ayarlar, bölüm seçme (arayuz ajanı)
- `DV.tercih` (cekirdek.js) kalıcı ayar; olay `tercih{ad,deger}`. ses.js ses düzeylerini (muzik/anlatici/efekt/ses), goruntu.js goruntu+parlaklik'ı, oyuncu.js hassasiyet'i, arayuz atYan'ı ANINDA uygular.
- **Ana menü (başlık):** logo, iki büyük resimli bölüm kartı (1: T. rex, 2: pterodaktil; kilitliyse tatlı bir yumurta kilidi, 1. bölüm bitince `acikBolum=2`), sağ üstte dişli (ayarlar). Yarım kalan oyun varsa kartın üstünde "devam" oku: son gelinen andan sürer; ayrıca baştan.
- **Durdurma** (0,5 sn basılı): dev resimli düğmeler: devam ▸ · baştan ↻ · ana menü ⌂ · ayarlar ⚙. Ana menüye dönünce ilerleme (`feza-dinozor-kayit` {bolum, an}) saklanır, hiçbir şey kaybolmaz.
- **Ayarlar** (ana menü ve durdurmadan): Ses: hepsi aç/kapa + Müzik/Anlatıcı/Efekt kaydıraçları (örnek ses çalar) · Görüntü: Otomatik/Güzel/Akıcı + Parlaklık · Kontroller: Parmak hassasiyeti, atma düğmesi Sağda/Solda, klavye resmi (oklar, boşluk = at, Esc = dur) · "Bütün bölümleri aç" anahtarı · Varsayılana dön · büyük kapat düğmesi. iPad dik dönüş uyarısı aynen. Dokunma hedefi ≥ 70 px. Klavye/fare de çalışır.
- Bölüm değiştirme: `sessionStorage['feza-dinozor-bolum']='1'|'2'` + `['feza-dinozor-basla']='1'` (varsa an adı) + `location.reload()`.
- 1. bölüm bitişinde yeni büyük düğme "sonraki bölüm" (pterodaktil gölgesi resmi). 2. bölümün üst çubuğu: solda yuva, sağda dağ zirvesi yuvası, kovalayan yüzü pterodaktil, düğmede balık. Bindirme kuralları CLAUDE.md "Arayüz" satırı.

## 5. Sözler (2. bölüm; anahtar → metin; `sesler/metinler.json`; ses ajanı aynı kadın sesi `VoxCPM2` ile kaydeder; "Aa/Oo" yok)
veda "Hoşça kal küçük dostum! Yine geleceğim." · golge "Bu kocaman gölge de ne?" · ptero "Bak, dev bir pterodaktil! Kaç Feza!" · golge_kac "Gölge büyüyünce yana kaç!" · golge_kisa "Yana kaç!" · balik_al "Bir balık!" · balik_at "Pterodaktiller balık sever. Balığı at!" · at_balik "Balığı at!" · balik_yedi "Bayıldı! Hadi koş!" · agac "Ağacın altında bizi göremez." · agac_kos "Şimdi koş!" · agac_bekle "Bekle, gölge geçsin." · kopru "Köprü sallanıyor, ortada kal!" · kaplumbaga "Kaplumbağa bizi taşıyacak, atla!" · nehir "Balıkları yakala!" · magara "Mantarlara dokun, ışıkları yansın!" · gaga "Tık tık! Kim o?" · yaprak "Dev yaprağı tut, uçuyoruz!" · halka "Bulut halkalarından geç!" · anne_geldi "Bak kim geldi! Hadi, sırtına atla!" · ay "Ay ışığında gökkuşağı!" · canta "Çantada biri mi var?" · yavru_cik "Minicik bir pterodaktil!" · anne2 "Annesi onu arıyormuş!" · ilk_ucus "Hadi minik, uçabilirsin!" · uctu "Uçtu! Uçuyor!" · oksa2 "Annenin gagasını okşa." · gokyuzu "Şimdi de biz uçuyoruz!" · bitti2 "Harika bir maceraydı, kahraman Feza!"

## 6. Sahiplik (YALNIZ kendi dosyan; başkasından gereken → SendMessage ile sahibine kısa yaz)
| ajan | dosyalar |
|---|---|
| feza_yuz | src/yuz.js, model/feza.js, tools/feza_beden; oyuncu.js içinde YALNIZ yüz satırları (SKAD/YUZ/SK, yuzler(), göz kırpma, yanakKur) |
| arayuz | src/arayuz.js, src/acilis.js, style.css, icons |
| ptero_model | model/ptero.js, model/ptero_klip.js, model/ptero_yavru.js, tools/ptero |
| ptero_zeka | src/b2/ptero.js, src/b2/yavru2.js |
| dunya | src/b2/yol2.js, src/arazi.js, src/su.js, src/bitki.js |
| yapilar | src/b2/dunya2.js, model/dunya2.js, src/dekor.js, tools/dunya2 |
| isik | src/goruntu.js, src/atmosfer.js, src/gokkusagi.js |
| oyun | src/b2/senaryo2.js, src/oyuncu.js, model/feza_klip.js (yeni klip gerekirse: suzul, bin) |
| dostlar2 | src/b2/dostlar2.js, model/kaplumbaga.js, tools/kaplumbaga |
| kamera | src/kamera.js, src/pencere.js, src/efekt.js, src/meyve.js |
| ses | src/ses.js, sesler/*, gen_voice.py, tools/ses, KAYNAKLAR.md |
| main (yönetici) | index.html, src/cekirdek.js, SPEC*, sw.js, CLAUDE.md, README |

## 7. Çalışma
- S = `C:\Users\gktgk\AppData\Local\Temp\claude\bcbb18b75291b379\023091a0-ddeb-40f4-93c0-92dd0f71414e\scratchpad\dino`. Test yalnız `S\dlib.py` (başındaki açıklamayı oku), S klasöründe çalıştır; kendi betiklerin `S\b2_<ajan>_*.py`. Ajan başına en çok 2 tarayıcı aynı anda. Komut ~1 dk.
- Blender: `ls "C:\Program Files\Blender Foundation"` ile sürümü bul, `-b --factory-startup -P betik.py`. Var olan araçlar: `tools/dostlar/ortak.py`, `tools/trex_beden`, `tools/yavru`, `tools/murekkep` (çizgi roman boyası, paketleme). Ağır dosyalar `C:\Users\gktgk\dino-atolye\<ajan>`.
- **Saatler:** 13:40 kaba ama ÇALIŞAN sürüm (kutu/yer tutucu bile olsa akış baştan sona gitsin) · 14:25 güzel sürüm · 14:50 özellik donar · 15:10 biter. `date` ile bak. Dosyayı hep çalışır hâlde kaydet (`node --check`).
- `ilerleme('<ajan>', yüzde, 'kısa sade Türkçe')` (dlib) her ~3 dakikada. Güzel gelişmede `b.foto('b2_<ajan>_<ad>')`.
- Kendi resmine BAK, acımasız ol, en az üç tur düzelt. Başlamadan sahip olduğun var olan dosyaları `S\yedek_b2\<ajan>\` altına kopyala. Bitirmeden `Oyun(an='kacis1')` (bolum yok) ile 1. bölümün de hatasız açıldığını denetle.
- Rapor ≤ 12 satır: ne yaptın, ölçü, bilinen kusur, başkasından gereken.

## 8. Feza'nın yüzü (ebeveyn, 23 Aralık: "yüzünü, mimiklerini, ağız burun yüz hareketlerini daha iyi hâle getir… fotoyu temel alabilirsin")
Ajan `feza_yuz`. `src/yuz.js` (`DV.yuz`) bütün mimikleri yönetir; oyuncu.js'teki `yuzler()` ona devreder. Başka ajan mimik isterse `if (DV.yuz.iste) DV.yuz.iste(ad, guc, sure)`: gulme kahkaha sasirma merak tedirgin odak rahat uykulu gururlu opucuk ufle raar.
Fotoğraflar `C:\Users\gktgk\dino-atolye\referans\feza_foto*.webp`: YALNIZ feza_yuz ajanı, yalnız bu bilgisayarda bakar; projeye/depoya kopyalanmaz, doku yapılmaz, hiçbir yere gönderilmez, resim panolarına konmaz.
