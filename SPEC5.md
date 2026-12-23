# 7. TUR SÖZLEŞMESİ — 3. BÖLÜM "Hıçkıran Yanardağ" + 1. ve 2. BÖLÜMÜN GÖRÜNTÜ TEMİZLİĞİ (23 Aralık 2026, 22:45 → 24:00)
SPEC.md, SPEC2.md, SPEC3.md, SPEC4.md ve CLAUDE.md geçerlidir; çelişirse bu dosya üstündür. Ebeveyn hikâyeyi onayladı ("güzel, baba olsun, büyük patlama olsun"), ekran başında bekliyor, 3 dakikada bir resim ve yükleme çubuğu istiyor.

## 0. Altın kurallar
- **W = `C:\Users\gktgk\dino-atolye\oyun`** (çalışma kopyası; YALNIZ burada çalış). Dropbox'taki oyuna, git'e, GitHub'a DOKUNMA. **S = `C:\Users\gktgk\dino-atolye\tur5`** (deneme aracı `S\dlib.py`; başındaki açıklamayı oku). Eski sözleşmelerdeki `S` yolları geçersiz.
- 1. ve 2. bölümün oynanışı, sırası, hikâyesi DEĞİŞMEZ; yalnız görüntü kusurları düzelir, küçük dinozorlar güzelleşir.
- Ortak dosyada 3. bölüm için dal aç: `B3 = DV.bolum === 3`. 3. bölüm, 2. bölümün gün akışı altyapısını kullanır (`Y.gun`), ama renk tablosu kendine ait. Ortak kod `Y.engel('icikutuk')[0]`, `Y.DERE`, `Y.NEHIR` olmadan ÇÖKMESİN.
- Okuma bilmeyen 5 yaş; oyun ekranında yazı yok. Şiddet, kaybetme, can, böcek, ekran sarsıntısı, hızlı yanıp sönme, gerçek karanlık yok. Her etkinlik hiç dokunmadan da ilerler (biraz bekleyip kendi olur).
- **Kor (lav) uzaktan parlar; Feza ona hiç değmez, düşmez.** Yanardağ kızgın değil, HIÇKIRIĞI var: "hık!" → zirveden yumuşak duman halkası, küçük parıltı.
- Sürpriz (kovalayan BABA, yavrusunu arıyor; ikisi de aynı minik izleri izliyor) sözle önceden söylenmez; yalnız görsel ipucu: ilerideki çalıdan görünen minik kuyruk.
- Dinozorlar gerçeğe yakın gövdeli, sevimli yüzlü; dünya çizgi roman/mürekkep çizgili animasyon filmi. Yeni her şey var olan görünüşle AYNI elden çıkmış olmalı (renk, kontur kalınlığı, boya dokusu).
- Bilgisayarda (`DV.pc`) hiçbir kısıntı yok. `&ipad` bütçesi: ≤ 520 bin üçgen, ≤ 125+22 çağrı, doku ≤ 1024, oyun sırasında yeni gölgelendirici derlenmez, kare başına çöp yok. 3. bölümün yeni modelleri toplam ≤ 9 MB dosya.
- Feza'nın fotoğrafına kimse bakmaz (bu turda gerekmez).
- İndirme/kurma YOK (tek istisna: `anlatici` ajanı, ses modeli için resmî Hugging Face/PyTorch kaynakları). Görünür pencere, ses çalmak, Windows ayarı değiştirmek, ekran kartı açmak/kapatmak YOK. Yalnız kendi başlattığın süreci numarasıyla kapat.

## 1. Hikâye
Sabah. Anne pterodaktil Feza'yı yanardağın eteğine bırakır, uçup gider. Yanardağ uzaktan "hık!" der, gökyüzüne halka duman üfler. Yerde minik ayak izleri: Feza izler. Eğreltilerin üstünden önce yalnız sırt PLAKALARI görünür (köpek balığı yüzgeci gibi), sonra kocaman Stegosaurus çıkar ve arkadan koşar. Feza yaprak demeti atar, o durup keyifle çiğner. Fışkıran sular Feza'yı havaya kaldırır. Davul taşlarında Feza çalar, o kuyruğuyla cevap verir, yanardağ "hık!" der. Yamaca çıkarlar, kara kumdan kayarlar (o da poposunun üstünde arkadan kayar). Kor nehirde minik Stegosaurus karşı taşta kalmıştır. Kocaman olan yatıp KÖPRÜ olur; Feza plakalarına basarak yavruya ulaşır: o yavrunun babasıymış! Baba ikisini sırtına alıp zirveye taşır. Yanardağın ağzına koca bir kaya sıkışmış, hıçkırık bundanmış. Üç dokunuşla baba kuyruğunu sallar, "pop!" kaya fırlar ve BÜYÜK, ışıl ışıl, rengârenk patlama olur (havai fişek gibi). T. rex ailesi ve pterodaktiller gelir, birlikte izlerler. Gökkuşağı hep vardır, sonda parlar.

## 2. Harita ve anlar (`src/b3/yol3.js`, `DV.yol.BOLUM=3`; `Y.gun(m)`: 0 altın sabah · .4 gündüz · .8 gün batımı · 1 mor-turuncu alacakaranlık)
| an | m | mod | ne olur | sn |
|---|---|---|---|---|
| sabah | 0–44 | kesif | `ptero_birak` sahnesi; ileride koca yanardağ, ilk "hık!"; yerde minik izler; çalıda minik kuyruk | 25 |
| egrelti3 | 44–200 | kovalamaca | dev eğreltiler; m50 `plaka` sahnesi (yalnız plakalar yaklaşır, sonra baş çıkar); yaprak demeti öğretimi; kütüklerden zıplama. Yıldız 0,1 | 42 |
| gayzer | 200–290 | kovalamaca | 6 fışkıran su: üstüne basınca 0,4 sn "fokur", sonra 3–4 m havaya kaldırıp yumuşak indirir. Stegosaurus birinin üstüne oturur, su poposunu kaldırır. Yıldız 2 (4. suyun tepesinde) | 28 |
| davul | 290–356 | kesif | 5 davul taşı (renkli, yarım daire). 3 tur: taşlar sırayla parlar+çalar (2, 3, 3 taş); Feza o taşa zıplar/dokunur; Stegosaurus kuyruğuyla "dum dum" cevaplar; yanardağ "hık!" der. Yanlış yok, her taş ses çıkarır; doğru taş parlar ve bekler. Yıldız 3 | 38 |
| yamac3 | 356–450 | kovalamaca | dağ sırtı, manzara; kuyruğuyla yaprak yağdırır; m446 tepe | 20 |
| karakum | 450–604 | kayma | parlak kara kum kaydırağı; Feza dev bir yaprağın üstünde kayar; Stegosaurus poposunun üstünde arkadan. Yıldız 4 | 24 |
| kor | 604–668 | kesif | parlayan nehir; yavru karşı taşta "mee"; Feza durur, `kopru` sahnesi: baba gelir, eğilir, yatar; Feza sırtından geçer; `kavusma` sahnesi. Yıldız 5 | 35 |
| sirt | 668–792 | kovalamaca | baba binek: Feza ve yavru sırtında, yukarı koşu; önündeki kaya yığınlarını kuyrukla "puf" dağıtır; manzara, gün batımı. Yıldız 6 | 24 |
| zirve3 | 792–848 | son | krater kenarı; `tikac_bak`; dokun ×3 → `kuyruk1..3` (her biri daha büyük hıçkırık), üçüncüde `patlama` 14 sn; `aileler`; `son3` | 55 |
Toplam hedef 4:45–5:30.

## 3. Ortak durum ve olaylar
- **Kovalayan = `durum.trex` ve `DV.trex`** (tarihî ad): 3. bölümde `src/b3/stego.js` yazar; alan ve API adları trex.js / b2/ptero.js ile aynı (`x,y,z,m,d,yon,hiz,hal,mesafe,ara,tehdit,bas`; `burun(v)`, `bas(v)`, `kemikYer`, `kemikP`). hal: `yok|plaka|kovala|ye|ara|davul|kay|kopru|binek|kuyruk|sevin|uyu`. Ek: `DV.stego = {grup, sirt(v,q), kuyrukUcu(v), plaka(i,v), klip(ad,gecis)}`.
- Yakalama: `yakalandi{ad:'kap'}` → Stegosaurus burnuyla Feza'yı nazikçe dürtüp gıdıklar, plakaları pembeleşir, 6 m ileri bırakır.
- Yem: `meyve` sistemi aynen, `tur:'yaprak'` (yaprak demeti); `atIstek → meyveAt → meyveYer → trexYe`: durur, havada kapar, gözünü kapatıp çiğner, plakaları sırayla dalgalanır, 5 sn.
- Yavru: `src/b3/yavru3.js` → `DV.yavru`/`durum.yavru`, hal `kuyruk|tas|kavus|sirt|sevin|uyu`. `kuyruk`: m30, 86, 150, 236, 392 civarı çalı/kaya arkasında kıpırdayan kuyruk, Feza 9 m'ye gelince kaçar. `oyuncu.kucakta` hep false.
- Olaylar: `hickirik{guc 0..1}` (senaryo3 yayar; patlama.js halka duman + parıltı, ses "hık", yapraklar titrer) · `gayzer{no,faz:'fokur'|'fisk'|'bitti',x,y,z}` (oyuncu.js basınca yayar; dunya3 çizer) · `davul{no,kim:'oyun'|'feza'|'baba'}` · `davulTur{tur,sira:[no],faz:'dinle'|'cal'|'cevap'|'bitti'}` (senaryo3) · `yikil{no,x,y,z}` (sırttayken dağılan kaya yığını) · `tikac{no:1..3}` · `patlama{faz:'basla'|'zirve'|'yagmur'|'bitti'}` · `plakaRenk{guc}`.
- Dokunma isteği, sahne isteği, binek sözleşmesi SPEC3 §C ve SPEC4 §3 ile aynı: `binekIstek{ad:'baba',faz:'bekle'|'bin'|'ust'|'in'|'bitti'}`, `binekFazBitti`. `DV.dostlar.binek` = `{ad:'baba',x,y,z,yon,egim,yat,hiz}`.
- Sahne istekleri (`sahneIstek{ad}`): `ptero_birak`, `plaka`, `kap`, `davul_kur`, `davul_bitir`, `kum_atla`, `kopru`, `kavusma`, `baba_bin`, `baba_in`, `tikac_bak`, `kuyruk`, `patlama`, `aileler`, `son3`. Yerler senaryo3'ün isteğinde `feza/trex/yavru/ptero:{m,d,x,z,bakX,bakZ}`.
- `DV.dunya3`: `yuzey(x,z)` (davul taşı, kortaş, baba köprüyken sırtı) ya da null; `dag` (yanardağ; uzaktan görünen koca koni HEP ileride, yaklaştıkça yerini gerçek kratere bırakır, ani geçiş yok), `krater`, `tikac`. `DV.patlama`: hıçkırık ve patlama gösterisi. `DV.cevre`: üç bölümdeki küçük dinozorlar.

## 4. Modeller
- `model/stego.js` (baba, omuz ~2,6 m, boy ~8 m, iki sıra büyük plaka, ucunda 4 yumuşak görünüşlü diken; iri sevimli göz, gülümseyen gaga ağız; gövde sıcak kiremit/petrol yeşili, plakalar turuncu-mor geçişli; iskeletli, ≤ 22 bin üçgen), `model/stego_klip.js` klipleri: `dur, yuru, kos, ye, cigne, bak, sasir, davul (kuyrukla iki vuruş), otur_kay, egil, kopru (yatar, düz sırt), kalk, kuyruk_savur, sevin, uyu, hapsir`.
- `model/stego_yavru.js`: 0,7 m boy, kocaman göz, minicik yumuşak plakalar; klipler `dur, yuru, kos, zipla, sallan, sevin, uyu, bak` içinde.
- `model/cevre.js`: üç bölümün yol kenarındaki küçük dinozorları (şu an `dekor.js` `ucboynuzGeo/ordekGeo/zirhliGeo/kosucuGeo` kodla üretilmiş, KALİTESİZ). Yenileri Blender'da yapılmış, yumuşak yüzeyli, mürekkep konturlu, gözlü yüzlü, canlı (nefes, otlama, bakma, zıplama, koşup kaçma).
- Yükleme: `DV.model(ad)`; paketleme örneği `tools/kaplumbaga`, `tools/ptero`, `tools/murekkep`. Blender: `"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P betik.py`. Resimden 3B düzeneği `C:\Users\gktgk\dino-atolye\araclar\OKU.md` (8199 portu; aynı anda yalnız bir ajan kullanır: `S\kart.kilit` klasörünü `mkdir` ile al, bitince sil).

## 5. 1. ve 2. bölümde ebeveynin gördüğü kusurlar (HEPSİ düzelecek, 3. bölümde hiç olmayacak)
1. "Birden beliren gölgeler": gölge haritasının sınırına giren/çıkan gölgeler, yarıçap basamağı, geç açılan gölge atanlar, gölge leke dairelerinin birden açılması. Gölge uzaktan yumuşakça güçlensin.
2. "Birden pop eden şeyler, dinozorlar": görünür/görünmez anahtarları, LOD ve parça geçişleri, yol kenarı dinozorları, kuşlar, T. rex/pterodaktilin kadrajda belirmesi, bitki tutamları. Kural: hiçbir şey kadraj içindeyken birden görünmez/kaybolmaz; ya kadraj dışında açılır ya da en az 0,6 sn noktalı saydamlık/büyüme ile gelir.
3. "Etraftaki dinozorların model kalitesi": §4 cevre.
4. "Tahtanın üstüne atlarken tahta iki çizgi gibi görünüyor": yol kütüğü (`dekor.js kutukMat`, ezilme `ezil`, `yl`), yakınken ince/yassı ya da iç içe iki çizgi; kamera ve basma anında dolgun, yuvarlak bir kütük görünmeli. 2. bölümün köprü tahtaları da denetlenir.
Avlama yöntemi: `--serit` ile ardışık kareler, kare farkı ölçümü, `visible` değişimlerini kaydetmek.

## 6. Sahiplik (YALNIZ kendi dosyana yaz; başkasından gereken → SendMessage ile sahibine kısa yaz)
| ajan | dosyalar |
|---|---|
| stego_model | model/stego.js, model/stego_klip.js, tools/stego |
| stego_yavru | model/stego_yavru.js, src/b3/yavru3.js, tools/stego_yavru |
| stego_zeka | src/b3/stego.js |
| arazi | src/b3/yol3.js, src/arazi.js, src/su.js, model/arazi.js |
| dunya | src/b3/dunya3.js, model/dunya3.js, tools/dunya3, src/b2/dunya2.js |
| patlama | src/b3/patlama.js |
| oyun | src/b3/senaryo3.js, src/senaryo.js, src/b2/senaryo2.js |
| dostlar3 | src/b3/dostlar3.js, src/dostlar.js, src/b2/dostlar2.js |
| isik | src/goruntu.js, src/atmosfer.js, src/gokkusagi.js |
| cevre | src/cevre.js, model/cevre.js, tools/cevre (eskiyi dekor.js'ten dekor ajanı kaldırır) |
| dekor | src/dekor.js, model/dekor.js |
| bitki | src/bitki.js, model/bitki.js |
| kovalayan | src/trex.js, src/yavru.js, src/b2/ptero.js, src/b2/yavru2.js |
| oyuncu | src/oyuncu.js, src/yuz.js, model/feza_klip.js |
| kamera | src/kamera.js, src/pencere.js |
| efekt | src/efekt.js, src/meyve.js |
| ses | src/ses.js, sesler/ içinde anlatıcı dışındakiler, tools/ses |
| anlatici | gen_voice.py, sesler/*.mp3 sözler, anlatici*.js, sureler.js, metinler.json |
| arayuz | src/arayuz.js, src/acilis.js, style.css, icons |
| denet12, denet3, hiz | dosya değiştirmez; ölçer, sahibine yazar |
| main | index.html, src/cekirdek.js, SPEC*, CLAUDE.md, README, sw.js, KAYNAKLAR.md |

## 7. Sözler (3. bölüm; anahtar → metin; aynı kadın sesi)
sabah3 "Günaydın Feza! Bak, kocaman bir yanardağ!" · hik "Yanardağı hıçkırık tutmuş!" · iz3 "Minicik ayak izleri! Kimin acaba?" · plaka "Yaprakların üstünden geçen ne?" · stego "Bak, kocaman bir Stegosaurus! Koş Feza!" · yaprak_al "Bir demet yaprak!" · yaprak_at "Stegosaurus ot yer. Yaprakları at!" · at_yaprak "Yaprakları at!" · yaprak_yedi "Çok sevdi! Hadi koş!" · gayzer "Fışkıran suya bas, havaya uç!" · davul "Taşlar davul gibi! Dinle, sonra sen çal!" · davul_sen "Şimdi sen çal!" · davul_iyi "Ne güzel çaldınız!" · kum "Yaprağa otur, kayıyoruz!" · kum_baba "Bak, o da kayıyor!" · kor "Parlayan nehir çok sıcak, yaklaşmayalım." · yavru3 "Karşıda minicik biri var!" · kopru3 "Köprü oldu! Hadi, sırtından geç!" · baba "O yavrunun babasıymış!" · sirt "Baba bizi zirveye taşıyor!" · tikac "Koca bir kaya sıkışmış! Hıçkırık bundanmış." · kuyruk "Dokun, kuyruğunu sallasın!" · kuyruk2 "Bir daha!" · kuyruk3 "Hadi, en güçlüsü!" · patlama "Patladı! Rengârenk!" · aile3 "Bütün dostlar geldi!" · bitti3 "Yanardağ iyileşti. Yaşasın Feza!"
**Ebeveyn (22:50): dinozorların adı söylensin, Feza duysun.** Üstteki listeyi değiştirir: trex (yeni, 1. bölüm) "Bak, kocaman bir T. rex! Koş Feza!" · uzun_bin "Bu bir Brachiosaurus! Uzun boynuyla bizi karşıya geçirecek!" · uc_bin "Bu bir Triceratops! Hadi, sırtına atla!" · uc_in "Teşekkürler, Triceratops!" · yavru3 "Bak, minicik bir Stegosaurus!" · kum_baba "Bak, Stegosaurus da kayıyor!" · kopru3 "Stegosaurus köprü oldu! Hadi, sırtından geç!" · aile3 "T. rex'ler ve pterodaktiller de geldi!"
Okunuş: Stegosaurus → "Stegozorus". "Hık" gibi kısa sesler anlatıcıya okutulmaz, efekttir.

## 8. Çalışma
- **Saatler:** 23:05 kaba ama ÇALIŞAN sürüm (yer tutucu kutu bile olsa 3. bölüm baştan sona akar) · 23:30 güzel sürüm · 23:42 özellik donar, yalnız düzeltme · 23:50 HERKES BİTER. `date` ile bak. Dosyayı hep çalışır kaydet (`node --check`).
- Aynı anda ajan başına en çok 1 tarayıcı (denetçiler 2). Komut ~1 dakikayı aşmasın. Hata başkasının dosyasındaysa 1 dk bekleyip yeniden dene. Kendi betiklerin/yedeklerin `S\<ajan>\`.
- `ilerleme('<ajan>', yüzde, '...')` her ~3 dakikada, dürüst. Güzel görüntüde `galeri('<ajan>', 'resim.jpg', 'ne gösteriyor')` (sade Türkçe; ebeveyn görür).
- Kendi resmine BAK (Read), acımasız ol, en az üç tur düzelt. Bitirmeden üç bölümün de hatasız açıldığını denetle.
- Rapor ≤ 10 satır: ne yaptın, ölçü, bilinen kusur, başkasından gereken.

## Açılış ve menü (ebeveyn, 23 Aralık 2026)
- Yükleme çubuğu: `src/acilis.js`. Gökkuşağı çubuk dolar, üstünde minik yumurta yuvasına yuvarlanır; dolunca büyük yumurta açılır. Yükleme sürerken hiç durmaz.
- Üç bölüm de menüde açık gelir (`acikBolum` başlangıcı 3); ayarlardan sırayla açılacak biçimde kilitlenebilir.
