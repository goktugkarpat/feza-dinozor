# 3. TUR SÖZLEŞMESİ (23 Aralık 2026, 09:36–11:36) — SPEC2.md ve SPEC.md'nin ÜSTÜNE yazar

## Ebeveynin isteği (özet)
Bu prototip üstünden; yeni bölüm yok. Dinozorun ağzından Feza'nın hareketlerine bütün görünüş, grafik, kaplama, animasyon, atmosfer çok daha iyi olsun, ama M1 iPad Pro'da 60 kare ŞART.
Feza T. rex'in ETOBUR olduğunu biliyor: karpuz yemez, karpuzla oyalanmaz. Başka bir şey atılsın. Şiddet yok, 5 yaş. Üstteki çubukta Feza ortadan başlıyor: baştan sona gitsin.
Etrafı karıştırmadan birkaç ilginç oynama mekaniği; monotonluk kırılsın, etkinliklerle yapı kurulsun. Her yeri meyve/yıldızla DOLDURMA: şu anki gibi sade. Bölüm sonuna kadar 4–5 dakika.
Kadın sesi çok yapay: daha gerçekçi bir Türkçe kadın sesi. "Feza'nın çok etkilenmesini istiyorum."

## A. Karpuz gitti → KOCAMAN KEMİK
- T. rex etobur: atılan şey çizgi film gibi iri, iki ucu topuzlu, ortasında biraz pişmiş et olan **etli kemik** (temiz, iştah açıcı; kan/çiğ et YOK). T. rex onunla KÖPEK GİBİ oynar: zıplayıp havada kapar, kafasını sallar, keyifle kemirir, kuyruk sallar, sonra kemiği gömer gibi yapar ya da ağzında tutup unutur, "nerede kalmıştım?" diye bakar, yeniden koşar.
- Yolda toplam 8 kemik (karpuzun yerleri seyrelerek). Olay ve alan adları AYNEN kalır (`meyveAl/meyveAt/meyveYer/trexYe/atIstek`, `durum.meyve`, `DV.yol.MEYVE`), yalnız `tur:'kemik'`. Hiçbir yerde karpuz kalmaz (yol, düğme, uçuş, pencere, final, ses).
- Oyunun meraklısına göz kırpması: ilk kemikte söz "T. rex et yer, karpuz yemez! Kemiği at!".

## B. Yedi yıldız = yedi macera (yapı). Her yıldız bir etkinliğin ödülü
| no | nerede | macera |
|---|---|---|
| 0 | m61 | DEV AYAK İZLERİ: Feza izlerin içine zıplaya zıplaya basar, her iz ayrı bir nota "bom" |
| 1 | m118 | KEMİK: ilk kemik atılır, T. rex oynar |
| 2 | m209 | ZIPZIP MANTAR: mantardan havada kapılan yıldız |
| 3 | m367–450 çayır | **HEYKEL OYUNU** (yeni) |
| 4 | m519–548 nehir | **UZUNBOYUN ASANSÖRÜ** (yeni) |
| 5 | m613 | ÇAMUR KAYDIRAĞI |
| 6 | m660–738 | **ÜÇBOYNUZ BİNME** (yeni) |
Yıldız 3 ve 4 senaryo tarafından verilir (`DV.olay('tasVer',{no})` → meyve.js yıldızı Feza'nın yanında belirtip aldırır, `tasAl` yayar). Eski m302 yıldızı kalktı.

### B1. HEYKEL OYUNU (`an:'egrelti'`, `mod:'gizlilik'`; ~28–35 sn) — "T. rex kıpırdayanı görür"
- T. rex kütükte izimizi kaybetti; yolun YANINDA, ilerimizde koklayarak dolanır, sırtı bize dönük. Çalı saklanması ARTIK amaç değil (çalılar süs; arkasına giren de güvende).
- Tek kural: sırtı dönükken yürü (parmak basılı), **bakınca heykel ol (parmağı kaldır)**. 3 tur. `durum.heykel = {faz:'yuru'|'uyari'|'bak'|'bitti', tur:1..3, t}` yazarı trex.js. Olay: `heykel{faz,tur}`.
- `uyari` 1,2 sn: T. rex kulak kabartır, kuyruğu durur, "hm?" sesi, müzik kısılır, yavru "cik!"; ekranda büyük, yazısız işaret (durdur eli + heykel duruşlu Feza). `bak` 2,2 sn: başını çevirir, kocaman gözlerle süzer. Feza komik bir heykel duruşunda DONAR (her turda başka: tek ayak flamingo · kollar havada ağaç · kaslı şampiyon), yavru da aynısını yapar; burnuna kelebek konar gibi küçük şakalar. Kıpırdamazsa T. rex omuz silker, döner.
- 1. turda ne olursa olsun Feza kendiliğinden donar (öğretme). Sonraki turlarda `bak` başladıktan 0,5 sn sonra hâlâ yürüyorsa: T. rex "aa!" der, gelip burnuyla gıdıklar (kıkırdama, 2 sn), kelebeğe dalar, tur yinelenmeden devam. Ceza/geri atma yok.
- Bitince yıldız 3; T. rex yolun solunda uyur gibi yapar/burnuna konan kuş tüyüyle oynar (böcek yok), sonra arkadan gelir (kacis2).

### B2. UZUNBOYUN ASANSÖRÜ (`an:'uzunboyun'` yok; kacis2 içinde sahne+oyun, m516→m549; ~25 sn) — oyunun EN BÜYÜK "vay" anı
- Nehir kıyısında kocaman, sevimli bir uzunboyun (sauropod; boyu ≥14 m) başını kıyıya indirmiş bekler. Feza başına atlar (kontrol kapalı 1,5 sn), boyun yükselir (4 sn), bütün vadi, gökkuşağı, yuva, aşağıda küçücük T. rex görünür; uçan sürüngenler yanından geçer.
- Tepede 9 sn OYNANIR: parmak sağa/sola = boyun o yana salınır; bulutların arasında yıldız 4 durur, boynu ona uzatınca alınır (kaçarsa kendi gelir; hiç dokunmazsa da alınır). Sonra boyun öbür kıyıya iner, Feza burnundan kayıp yola koşar.
- Bu sırada T. rex nehre girer, su sıçrata sıçrata yüzerek/yürüyerek geçer, yukarı şaşkın bakar; Feza indiğinde 12 m geridedir.
- Taşlardan geçiş kalkar (taşlar süs kalabilir).

### B3. ÜÇBOYNUZ BİNME (sonkosu, m660→m738; ~18 sn)
- Kaydırağın dibinde genç, sevimli bir üçboynuz (Triceratops, omuz ~1,5 m) sallanarak bekler; Feza sırtına atlar (1,2 sn). Hız ~5,5–6,5 m/sn; yönlendirme aynı parmak. Önündeki yaprak yığınlarını ve kütükleri boynuzuyla neşeyle "PUF" diye dağıtır (yaprak patlaması, çarpma yok). Yıldız 6 yolda. T. rex arkadan koşar, yaprak yığınına dalıp hapşırır.
- m738'de durur, Feza iner, üçboynuz el sallar gibi ayağını kaldırır; yuva bölümü başlar.

### B4. Yuva
- `dokun:{tur:'besle'}` yerine `tur:'kukre'` (4 dokunuş): her dokunuşta sırayla yavru "mik!", Feza kollarını açıp "raaar", anne yumuşak kükreme; dördüncüde üçü birden, yapraklar ve kuşlar havalanır, gökkuşağı parlar. Olay `kukreTik{no,kim}`. Sonra `oksa` aynen.

## C. Ortak bağlantılar
- `DV.dostlar` (src/dostlar.js): `uzunboyun`, `ucboynuz` modelleri + hareketleri. `DV.dostlar.binek` = null ya da `{ad:'uzunboyun'|'ucboynuz', x,y,z, yon, egim, yat, hiz}` (Feza'nın oturacağı yerin dünya konumu, her karede). Doluyken oyuncu.js Feza'yı oraya oturtur (`oyuncu.hal='bin'`), `oyuncu.m/d` bu konumdan güncellenir.
- Akış yazarı senaryo.js: olaylar `binekIstek{ad, faz:'bekle'|'bin'|'yuksel'|'ust'|'in'|'bitti'}`; `durum.binekFaz`. dostlar.js fazları uygular, faz bitince `binekFazBitti{ad,faz}` yollar (yollamazsa senaryo süreyle ilerler). Üst fazda `durum.kontrol=true`, `durum.mod='binek'`; oyuncu.js parmağı `oyuncu.salin` (-1..1, ekran yönünde) olarak yazar, dostlar.js boynu buna göre salar. Üçboynuzda `mod='kovalamaca'` sürer, oyuncu normal sürer, dostlar.js binek gövdesini Feza'nın m/d'sine koyar.
- Kamera: `SAHNE`/rig için yeni çekimler `uz_bin, uz_yuksel, uz_ust, uz_in, uc_bin, uc_in` + heykel anında yumuşak yaklaşma (kamera.js).
- Kod hiçbir yeni alanı var saymaz; yoksa eski davranış sürer. 5 yaş: her etkinlik hiç dokunmadan da ilerler; hiçbir yerde kaybetme yok.

## D. Üst çubuk
Tek çizgi: SOLDA yumurta (başlangıç), SAĞDA yuva. 7 yıldız yuvası çizginin ÜSTÜNDE kendi yerinde durur (alınca parlar). Feza+yavru yüzü EN SOLDAN başlar, oyun boyunca en sağa kadar gider (zamana yakın düzgün ilerlesin: `m`→oran parçalı eşleme, anların gerçek süresine göre). T. rex yüzü arkasından gelir, yalnız kovalarken/ararken görünür, Feza'nın yüzüne binmez. Ayrı yıldız sırası kalkar.

## E. Görünüş kalitesi (herkes kendi alanında)
Çizgi roman/mürekkep görünüşü KALIR, "animasyon filmi" cilasına çıkar: temiz siluetler, zengin ama düzenli renk, canlı yüzler, ikincil hareket (kuyruk, saç, çanta, yaprak), kusursuz birleşimler, ayak kayması/iç içe girme yok. Kalabalık değil: göz Feza'da, T. rex'te ve yolda kalsın.
**Bütçe (`&ipad`)**: üçgen ≤ 520 bin, çağrı ≤ 125 (+22 gölge), doku ≤ 1024 px, çalışırken shader derlemesi YOK, kare başına çöp YOK, JS ≤ 5 ms. Yeni model ≤ 15 bin üçgen, 1–2 malzeme. Ölçü: `S\yuk.py` ve hiz ajanı. Bilgisayarda (`DV.pc`) kısıntı yok.

## F. Sözler (anahtar → metin; ses dosyası sesler/<anahtar>.mp3). Tarafsız yeni ses bütün sözleri yeniden kaydeder
Kalan eski anahtarlar metinleriyle durur; karpuz_al, karpuz_at, at, meyve, ham, besle, saklan, ilerle KALKAR. Yeni:
kemik_al "Kocaman bir kemik!" · kemik_at "T. rex et yer, karpuz yemez! Kemiği at!" · at "Kemiği at!" · durdu "Bak, kemikle oynuyor! Kaç Feza!" · heykel "T. rex kıpırdayanı görür. Bakınca heykel ol!" · heykel_kisa "Heykel ol!" · heykel_yuru "Şimdi yürü, sessizce." · heykel_iyi "Hiç kıpırdamadın, harika!" · heykel_gidik "Gıdıklandın!" · uzun_bin "Uzun boyunlu dostumuz bizi karşıya geçirecek!" · uzun_ust "Bak, bütün vadi görünüyor!" · uc_bin "Üç boynuzlu dostumuzun sırtına atla!" · uc_in "Teşekkürler, üç boynuz!" · kukre "Hadi, hep birlikte kükreyelim!" · izler "Dev izlere bas bakalım!"
"T. rex" okunuşu: "ti reks". Türkçe yazımda kısaltma okunmasın.

## G. Sahiplik (herkes YALNIZ kendi dosyası; başkasından gerekeni rapora yaz ya da SendMessage ile sahibine kısa ilet)
stil: goruntu.js · atmosfer: gokkusagi.js, atmosfer.js (YENİ: bulut, uçan sürüngen, ışık huzmesi, uçuşan tohum, uzak manzara) · zemin: arazi.js, su.js, model/arazi.js · bitki: bitki.js, model/bitki.js · dekor: dekor.js, model/dekor.js · dostlar: dostlar.js, model/dostlar.js (YENİ) · trex_model: model/trex.js, model/trex_klip.js · trex_zeka: trex.js · feza_yavru: model/feza.js, feza_klip.js, yavru.js(model), yavru_klip.js · kontrol: oyuncu.js, src/yavru.js · oyun: senaryo.js, yol.js · kemik: meyve.js · kamera: kamera.js, pencere.js · arayuz: arayuz.js, acilis.js, style.css, icons · efekt: efekt.js · ses: ses.js, sesler/efekt.js, müzikler · seslendirme: gen_voice.py, sesler/*.mp3, anlatici.js, sureler.js, metinler.json · hiz: ölçüm (değişikliği sahibine yazar) · cocuk: 5 yaş gözüyle denetim · yönetici: index.html, cekirdek.js, SPEC*, README, sw.js.

## H. Çalışma kuralları
SPEC2 §8 aynen (test yalnız `S\dlib.py`, sessiz/görünmez, `node --check`, dosyayı hep çalışır kaydet, git yok, yalnız kendi sürecini kapat), şu farkla:
- **Saatler:** 10:05 kaba ama ÇALIŞAN sürüm dosyada · 10:45 güzel sürüm · 11:05 özellik donar, yalnız düzeltme · 11:20 herkes biter. Saate `date` ile bak.
- İndirme: YALNIZ `seslendirme` ajanı, yalnız ses üretimi için, bilinen resmî kaynaktan. Diğerleri indirme/kurma yapmaz.
- Komutlar ~1 dakikayı aşmasın; bağımsız denemeleri aynı anda çalıştır. Aynı anda en çok 2 tarayıcı aç (ajan başına). Video: `S\vid.py`.
- `ilerleme('<ajan>', yüzde, 'kısa sade Türkçe')` her ~3 dakikada (3. tur için 0'dan başla). Kendi resmine/videona BAK, acımasız ol.
- Başlamadan `src` dosyanı `S\yedek_t5\<ajan>\` altına kopyala. Rapor ≤ 12 satır: ne değişti, ölçü, bilinen kusur, başkasından gereken.
