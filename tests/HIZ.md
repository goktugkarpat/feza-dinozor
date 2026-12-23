# Hız denetimi

`python tests/hiz.py` oyunu görünmez Chrome'da baştan sona kendi kendine oynatır (`?oto`), tek tablo basar. `--an kacis1` kısa sürüm, `--yavas 4` zorlama. `!` = bütçe aşımı. Ham sonuç `C:\Users\gktgk\dino-atolye\performans\hiz_*.json`.

## Ne ölçülür
1. **Sayım turu:** WebGL çağrıları sayılır (gölge ayrı, modül başına pay), bellek, çalışırken derlenen gölgelendirici, çalışırken yüklenen veri; 5 oyun saniyesinde bir GPU süresi (`EXT_disjoint_timer_query_webgl2`, alt çeyrek).
2. **İşlemci turu:** kancasız, `Emulation.setCPUThrottlingRate`; bir kare = bir mantık adımı + çizimi gönderme. Kareler 4 mantık adımında bir çizilir (tur kısa sürsün diye), yani takılma listesi "ilk görünme"leri yakalar ama her kareyi değil.
3. **En ağır GPU anı:** 4 çözünürlükte ölçüm (doluluk mu, köşe/geçiş mi) ve modülleri tek tek gizleyerek pay.

## M1'e çeviri ve belirsizliği
- **Ekran kartı:** ölçüm RTX 4090'da. Çarpan **18** (aralık **12–30**). Dayanak: 3DMark Wild Life Extreme'de iPad Pro M1 ≈ 5.000–5.100, RTX 4090 ≈ 86.000–91.000 → 17–18 kat ([UL](https://benchmarks.ul.com/hardware/tablet/Apple+iPad+Pro+12.9+(2021)+review), [hwbot](https://hwbot.org/benchmarks/3dmark_-_wild_life_extreme/submissions/5480853)). Kâğıt üstü hesap gücü oranı ~32; üst sınır bu ve uzun oyunda ısınma payı. Apple'ın karolu mimarisi örtülen katı yüzeyleri bedava eler (iyimser uç); alpha-test yaprak ve çok geçişli görüntü işleme bu avantajı yok eder (kötümser uç).
- **İşlemci:** Ryzen 9950X tek çekirdekte M1'den ~1,5 kat hızlı (genel test puanlarından, yaklaşık). Safari farkı ve ısınma için **x2** kullanılır; x4 zorlamadır.
- **Ölçülemeyen:** Safari/Metal'in sürücü yükü, Metal'de derleme süresi, ısınınca yavaşlama, düşük güç modu. Bunları yalnız gerçek iPad gösterir. Bu düzenek "olmaz"ı güvenle, "olur"u ihtimalle söyler.
- **Yeşil sınır:** M1 GPU tahmini orta değer ≤ 9 ms → kötümser uçta bile ≤ 15 ms. 9–14 sarı, üstü kırmızı.

**`&ipad` / `&pc`:** bütün hız ölçümleri `&ipad` ile yapılır. `python tests/hiz.py --pc` bilgisayarın tam kalitesini 4K tuvalde ölçer (çeviri çarpanı ve bütçe işaretleri orada anlamsızdır).

## Zayıf kart
İşlemci içi AMD Radeon Windows'ta **devre dışı** (Aygıt Yöneticisi, Code 22), o yüzden Chrome'un hiçbir bayrağı onu seçemez; `cek.py --zayif` da 4090'ı ölçer. `python tests/hiz_gpu.py` görünen kartları listeler. Ebeveyn kartı kendisi etkinleştirirse `hiz.py` onu `--use-adapter-luid` ile kendiliğinden seçer (bu yol henüz denenemedi; tablo başlığındaki kart adına bak). O kart için çarpan 0,3 (0,2–0,5) yalnız kâğıt üstü tahmindir.

## Doğrulama (22 Aralık 2026)
Süreölçer 0,019–0,5 ms arasında doğrusal (yapay yükte 41→51 TFLOPS); işlemci yavaşlatma x2/x4/x6 → 1,9/3,9/6,4 kat.

Not: oyun, kare süresine göre iç çözünürlüğü 1.0–2.0× arasında kendisi ayarlar. Denetim karşılaştırılabilir olsun diye 1.5×'e sabitlenir (`--kalite`). Doluluk ağırlıklı bir anda 1.0×'e inmek GPU süresini kabaca yarılar; bu, gerçek iPad'deki emniyet payıdır.
