# Feza ve Dinozor Vadisi — çalışma notları
`../CLAUDE.md` bağlayıcı. Sözleşme: **`SPEC.md`** (önce oku). Harita ve engeller: `src/yol.js`.
Ebeveyn isteği (22 Aralık 2026): Feza'nın farklı dinozorlardan kaçtığı, çok kaliteli, dinozor hissini tam veren oyun; ilk bölüm T. rex. Heyecanlı ama korkutmayan; dinozorlar gerçeğe yakın, Feza ve dünya animasyon filmi gibi. Eski oyunların karakterleri kullanılmaz. iPad Pro M1'de 60 kare.
Her bölümde kovalayan dinozor aslında yavrusunu arayan anne/baba (sonda sürpriz).
Feza'nın fotoğrafı yalnız ebeveynin bilgisayarında (`~/dino-atolye/referans`); depoya, internete girmez.
Test: `python tests/cek.py CIKTI.png --an kacis1 --sn 6`. Bayraklar: `?sessiz&sw0&oto&an=<an>&hiz=N`.
GitHub'a yalnız ebeveyn "gönder" deyince.
**Bilgisayarda kısıntı yok (ebeveyn, 22 Aralık 2026):** hız için yapılan her kısıntı yalnız iPad'de (`!DV.pc`). Deneme: `&pc`, `&ipad`; hız ölçümü `&ipad` ile (`tests/hiz.py`).
Oyunun sürprizi (T. rex annedir) Feza'ya önceden söylenmez.
**2. tur (ebeveyn, 23 Aralık 2026): `SPEC2.md` SPEC.md'nin üstüne yazar.** Çizgi roman (mürekkep çizgili) görünüş; kamera çocuk yönetirken HEP Feza'nın arkasından ileri bakar; tek parmak; amaç: meyve + 7 renkli yıldız taş + yuva; gökte hep görünen gökkuşağı Feza'nın özel isteği (yalnız görünsün, kaydırak gökkuşağı OLMASIN); T. rex sevimli, korkutmaz.
**3. tur (ebeveyn, 23 Aralık 2026, `SPEC2.md` §9):** kovalayan dinozor ana görüntüde görülsün: `DV.yol.ONDEN` parçalarında kamera Feza'nın önüne geçer ("hep arkadan" kuralının tek istisnası). Geri yürünebilir; yıldızlara her yandan yetişilir; el ipucu yalnız başta. `src`/`model`/`sesler` değişince en son `python tools/sw_uret.py`.
**4. tur (ebeveyn, 23 Aralık 2026): `SPEC3.md` SPEC2.md'nin üstüne yazar.** T. rex etçil: karpuz yok, **etli kemik** (atılınca oynar, kemirir); şiddet yok, böcek yok. İlerleme çubuğu en baştan yuvaya kadar. Bölüm 4–5 dakika. Etkinlikler çeşitli ve sade: yumurta, kemik, kütükte yavruyu sakinleştirme, heykel oyunu, uzunboyuna ve üçboynuza binme, kaydırak, yuvada kükreme/okşama. Meyve ve yıldızla doldurma.
Kontrol: parmak nereye basarsa ileri; geri yalnız parmak hem aşağı çekilip hem Feza'nın ayağının altına inince (ilk 16 metrede geri yok). Durdurma düğmesi 0,5 sn basılı tutulur.
Anlatıcı: `sesler/metinler.json` cümleleri, bilgisayarda çalışan VoxCPM2 kadın sesi (edge-tts değil; ebeveyn yapay buldu). Yedek ikinci takım ve ses aracı: `~/dino-atolye/ses_tts`. Söz uzunlukları `sureler.js`'te; ses değişince söz çakışmasını yeniden denetle.
iPad bütçesi (`&ipad`): en çok 520 bin üçgen, 125+22 çizim çağrısı, doku ≤1024, oyun sırasında yeni gölgelendirici derlenmesin.
Hız ölçümü bu Windows bilgisayarında: `python tools/hiz/tablo.py` (`tests/*.py` playwright ister, burada kurulu değil). Her değişiklikten sonra oyun baştan sona `?sessiz&sw0` ile bir kez denenir.
Arayüz (23 Aralık 2026, ebeveyn üst üste binme buldu): işaretler yüzlerin üstüne gelmez. Yeşil ayaklar sağ altta, uçan simgeler Feza'nın başının üstünden başlar, bir baş çubuğun arkasına gelince çubuk saydamlaşır. Yeni işaret eklenince farklı ekran boylarında bindirme denetlenir.
