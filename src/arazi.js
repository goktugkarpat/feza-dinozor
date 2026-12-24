/* Arazi: vadinin zemini (tek çizimde 6 malzemenin karışımı), uçurumun altındaki ova, ufuktaki dağlar. Sahibi: zemin ajanı.
   Görünüş: elle boyanmış çizgi roman; dokular tools/murekkep/zemin.py (R mürekkep, G açık fırça, B ton), renkler burada.
   Yükseklik |d| <= 70 m'de DV.yol.yukseklik ile BİREBİR; ötesi yalnız manzara (DV.arazi.yuk).
   DV.arazi = { yuk(x,z), patika(m) → aşınmış patikanın d'si (ağaçların boş yanından geçer), OVA: ovanın yüksekliği } */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, kar = DV.kar, yum = DV.yum, B3 = DV.bolum === 3, OVA = B3 ? Y.OVA : -14, IKI = DV.bolum >= 2, BAS = B3 ? -185 : -160, SON = B3 ? 1040 : IKI ? 1140 : 940, BOY = 50;
  function vista(m, d) { if (B3) return d < 0 ? Math.max(yum(198, 224, m) * (1 - yum(272, 292, m)), yum(350, 376, m) * (1 - yum(444, 470, m)), yum(780, 812, m)) : Math.max(yum(676, 704, m), 0);
    if (IKI) return d < 0 ? Math.max(yum(66, 104, m) * (1 - yum(204, 222, m)), yum(566, 590, m)) : Math.max(yum(566, 590, m) * (1 - yum(780, 800, m)), yum(886, 966, m + 9 * Math.sin(d * 0.07 + 1) + 4 * Math.sin(d * 0.19 + m * 0.05)));   // sol: süzülüşten zirveye hep manzara; sağ: tepe zirveye doğru uzun uzun alçalır
    return d < 0 ? Math.max(yum(505, 535, m) * (1 - yum(672, 704, m)), yum(828, 862, m)) : yum(750, 776, m); }
  /* 2. bölümün büyük uçurumu (m 577): atlayış kenarının altı payanda, oyuk ve basamak. Yalnız manzara: kenarın 10 m altından başlar, uçuş yolu üstündedir. Kat çizgisi gölgelendiricideki KATS ile aynı. */
  function kats(x, y) { return y * 0.075 + 0.42 * Math.sin(x * 0.047 + 1) + 0.2 * Math.sin(x * 0.123 + y * 0.03) + 0.45 * Math.sin(y * 0.085 + x * 0.013); }
  function duvar(x, z, h) {
    var m = -z, p = yum(577.5, 584, m) * (1 - yum(612, 620, m)) * yum(55, 30, h); if (p <= 0) return h;
    var of = Math.min(3, 6 * (Math.abs(Math.sin(x * 0.058 + 0.7)) * 2 - 1.55) + 2.2 * Math.sin(x * 0.17 + 1)); // çoğu içeri oyulur; öne en çok 3 m: yüzey hiçbir yerde ters dönmez (yoksa arkası görünür)
    var h2 = Y.yukseklik(x, z + of * p); if (h2 > OVA - 8) h2 -= p * 0.7 * Math.sin(6.2832 * kats(x, h2)) / (6.2832 * 0.1);
    return h2;
  }
  function etek(x, m, d, h) { // uçurumun dibindeki moloz eteği
    var e = Math.abs(d) - 70, b = OVA - 5 + (13.5 + 2.5 * Math.sin(x * 0.09 + 1) + 1.2 * Math.sin(x * 0.23 + m * 0.1)) * (1 - yum(598, 626, m + 3 * Math.sin(x * 0.13))) * (1 - yum(66, 98, e)) * yum(566, 580, m); return Math.max(h, b); }
  function yuk(x, z) {
    var h = Y.yukseklik(x, z), m = -z, d = x - Y.egri(m), e = Math.abs(d) - 70; if (!IKI && d < 0 && m > 826) h = kar(h, Math.min(h, Y.yukseklik(x - 2 * d, z)), yum(828, 862, m + 5 * Math.sin(d * 0.13))); /* yuvanın ardındaki sol tepe burada biter: son ekranda yanardağın yüzü açık (bitkiler m 830'da bitiyor) */ if (IKI && !B3 && m > 566 && m < 628) { if (m > 577.5 && m < 620) h = duvar(x, z, h); return etek(x, m, d, e <= 0 ? h : yuk2(h, m, d, e)); } if (e <= 0) return h;
    if (B3) { var v3 = vista(m, d), t3 = kar(h + (14 + Math.sin(m * 0.045 + (d < 0 ? 2 : 0)) * 5 + Math.sin(m * 0.017 + d * 0.03) * 6) * yum(0, 48, e), OVA - 4, yum(58, 100, e)); return m > 838 ? kar(kar(t3, kar(h, OVA - 7, yum(0, 52, e)), v3), kar(h, OVA - 7, yum(10, 60, e)), yum(838, 870, m)) : v3 > 0 ? kar(t3, kar(h, OVA - 7, yum(0, 52, e)), v3) : t3; }
    if (IKI) return yuk2(h, m, d, e);
    var v = vista(m, d), dal = Math.sin(m * 0.045 + (d < 0 ? 2 : 0)) * 6 + Math.sin(m * 0.017 + d * 0.03) * 7;
    var nk = d > 0 ? yum(508, 516, m) * (1 - yum(548, 556, m)) : 0; // nehrin sağdaki kaynağı: dik kaya (şelale buradan dökülür)
    var tepe = kar(h + (22 + dal) * kar(yum(0, 48, e), yum(3, 13, e), nk) + nk * 4 * yum(3, 13, e), OVA - 3, yum(58, 100, e));
    return v > 0 ? kar(tepe, kar(h, OVA - 7, yum(0, 52, e)), v) : tepe;
  }

  function yuk2(h, m, d, e) { // 2. bölüm: |d| > 70 manzarası
    var v = vista(m, d), dal = Math.sin(m * 0.045 + (d < 0 ? 2 : 0)) * 6 + Math.sin(m * 0.017 + d * 0.03) * 7, K = Y.KANYON;
    var ky = yum(K.m0 - 8, K.m0 + 4, m) * (1 - yum(K.m1 - 4, K.m1 + 8, m)), uc = m > 556 && m < 628, tepe;
    if (uc) { // büyük uçurumun iki yanı: omuzlu, basamaklı iner; dibinde ovaya yayılan ağaçlı moloz eteği (düz kesik köşe yok)
      var ne = 7 * Math.sin(m * 0.19 + (d < 0 ? 2 : 0)) + 4 * Math.sin(m * 0.47 + 1), en = yum(556, 568, m), in2 = kar(yum(58, 100, e), 0.42 * yum(14, 42, e + ne) + 0.58 * yum(52, 84, e + ne * 0.7), en);
      tepe = kar(h + (20 + dal) * yum(0, 40, e) * (1 - yum(577, 592, m)), OVA - 5, in2); if (tepe > OVA - 6) tepe -= 0.7 * en * Math.sin(6.2832 * kats(Y.egri(m) + d, tepe)) / 0.628; v *= yum(602, 624, m);
    } else tepe = kar(h + (20 + dal) * yum(0, 48, e) * (1 - ky) * (m > 860 ? 1 - 0.8 * yum(870, 945, m) : 1), OVA - 4, yum(58, 100, e));
    var sirt = d > 0 ? yum(588, 622, m) * (1 - yum(742, 772, m)) * Math.sin(3.1416 * kis((e - 14) / 84, 0, 1)) * (20 + 9 * Math.sin(m * 0.055 + 1) + 5 * Math.sin(m * 0.13 + d * 0.06)) : 0; // vadinin sağını çerçeveleyen alçak sırt
    return v > 0 ? kar(tepe, kar(h, OVA - 7, yum(0, 52, e)) + sirt, v) : tepe;
  }

  /* ---------- Patika: engellerin boş yanından geçen yumuşak çizgi ---------- */
  var pat = null, P0 = -170, PN = IKI ? 1340 : 1120;
  function patikaKur() {
    var K = 53, ad = 0.25, on = new Float32Array(PN * K), ml = new Float32Array(K), y2 = new Float32Array(K), i, j, k, E = Y.ENGEL;
    for (i = 0; i < PN; i++) {
      var m = P0 + i, w = Y.yariEn(m), eng = E.filter(function (e) { return Math.abs(e.m - m) < 7 && (e.tur === 'agac' || e.tur === 'birikinti' || e.tur === 'camur' || e.tur === 'devagac'); });
      for (j = 0; j < K; j++) {
        var d = (j - 26) * ad, c = 0.012 * d * d; if (Math.abs(d) > w - 2.4) c += 3 * (Math.abs(d) - w + 2.4);
        eng.forEach(function (e) { var q = Math.hypot(d - e.d, (m - e.m) * 0.6), r = e.r + (e.tur === 'agac' ? 1.7 : 0.4); if (q < r) c += (e.tur === 'agac' ? 6 : 0.7) * (1 - q / r); });
        var en = 1e9, ei = j; for (k = Math.max(0, j - 2); k <= Math.min(K - 1, j + 2); k++) { var t = ml[k] + (k - j) * (k - j) * 0.35; if (t < en) { en = t; ei = k; } }
        y2[j] = en + c; on[i * K + j] = ei;
      }
      ml.set(y2);
    }
    var b = 0; for (j = 1; j < K; j++) if (ml[j] < ml[b]) b = j;
    var h = new Float32Array(PN); for (i = PN - 1; i >= 0; i--) { h[i] = (b - 26) * ad; b = on[i * K + b]; }
    pat = new Float32Array(PN); for (i = 0; i < PN; i++) { var s = 0, ag = 0; for (k = -5; k <= 5; k++) { var g = Math.exp(-k * k / 9); s += h[kis(i + k, 0, PN - 1)] * g; ag += g; } pat[i] = s / ag; }
  }
  function patika(m) { if (!pat) patikaKur(); var f = kis(m - P0, 0, PN - 1.001), i = Math.floor(f); return kar(pat[i], pat[i + 1], f - i); }
  DV.arazi = { yuk: yuk, patika: patika, OVA: OVA };

  /* ---------- Malzeme ağırlıkları (köşe başına) ---------- */
  function gur(x, z) { return Math.sin(x * 0.9 + z * 0.55) * 0.5 + Math.sin(x * 0.37 - z * 0.71 + 2) * 0.6 + Math.sin(x * 1.7 + z * 1.9 + 1) * 0.25; }
  var W = new Float32Array(8), ENG = [];
  function agirlik2(x, h, z, m, d, w, ny) { // 2. bölüm
    var a = Math.abs(d), n = gur(x, z), pd = Math.abs(d - patika(m)), i, N = Y.NEHIR, K = Y.KANYON;
    var koru = yum(204, 220, m) * (1 - yum(280, 292, m)), mag = yum(480, 487, m) * (1 - yum(562, 568, m));
    var yol = 1 - yum(1.2 + n * 0.3, 3.8 + n * 0.7, pd), top = Math.max(yol * 0.9, koru * 0.6 * yum(0.1, 0.9, 0.5 + n * 0.6), mag * (1 - yum(5, 7, a)));
    var kaya = Math.max(yum(0.84, 0.66, ny + n * 0.03), yum(w, w + 2.5, a) * (1 - yum(w + 4, w + 9, a)) * yum(0.93, 0.8, ny) * 0.7), islak = 0, cakil = 0, kum = 0, golge = 0;
    if (m > 780) kaya = Math.max(kaya, yum(0.93, 0.80, ny + n * 0.05) * 0.95);
    if (m > K.m0 - 2 && m < K.m1 + 2) { var ka = yum(K.m0 - 2, K.m0 + 1, m) * (1 - yum(K.m1 - 1, K.m1 + 2, m)), dy = K.dy(d); kaya = Math.max(kaya, ka * yum(0.4, 1.4, h - dy)); cakil = ka * yum(1.6, 0.5, h - dy) * (a < 70 ? 1 : 0); islak = ka * yum(0.6, 0.1, h - dy); }
    if (m > N.m0 - 8 && m < N.m1 + 8) { var W2 = N.su(m, d < 0 ? -1 : 1), nk = 1 - yum(W2 + 1, W2 + 5 + n, a); cakil = Math.max(cakil, nk * yum(N.y + 2.2, N.y + 0.7, h)); islak = Math.max(islak, nk * yum(N.y + 0.5 + n * 0.12, N.y + 0.1, h)); }
    kum = yum(936, 958, m) * (1 - yum(992, 1004, m)) * (1 - yum(9 + n * 1.5, 13 + n * 1.5, Math.hypot(d, m - 966)));
    for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (Math.abs(e.m - m) > 9) continue; var q = Math.hypot(x - e.x, z - e.z);
      if (e.tur === 'agac') golge = Math.max(golge, (1 - yum(e.r * 0.9, e.r + 1.5, q)) * 0.75); else if (e.tur === 'devagac') golge = Math.max(golge, 1 - yum(e.golge * 0.86, e.golge * 1.04, q + n * 0.25)); }
    golge = Math.max(golge, koru * 0.4 * yum(w * 0.8, w + 5, a), 0.22 * yum(1.8, 5, pd) * (1 - yum(w, w + 6, a))) * (1 - cakil);
    var kal = 1; cakil *= kal; kal = Math.max(0, kal - cakil); kaya *= kal; kal = Math.max(0, kal - kaya); kum *= kal; kal = Math.max(0, kal - kum); top *= kal; kal = Math.max(0, kal - top);
    W[0] = top; W[1] = kal; W[2] = kaya; W[3] = cakil; W[4] = 0; W[5] = kum; W[6] = islak; W[7] = Math.min(golge, 0.6);
  }
  function uzakOrtu2(x, z, m, d, ny) { // yamaçların uzağı boyanmış orman örtüsü
    var a = Math.abs(d), v = vista(m, d), g = gur(x * 0.1, z * 0.1), K = Y.KANYON; if (m > 926 && a < 60) return 0;
    var u = yum(52, 74, a) * (1 - v) + v * yum(26, 40, a + 5 * g); if (m > 566 && m < 800) u = Math.max(u, yum(2, 12, Y.taban(m) < 5 ? 14 : 0)); if (m > K.m0 - 4 && m < K.m1 + 4) u *= 1 - yum(0.9, 0.75, ny); if (m > 566) u *= yum(0.50, 0.72, ny + 0.12 * g);
    return u;
  }
  /* 3. bölüm: 1 çimen · 2 kaya · 3 traverten · 4 kara kum · 5 bazalt sahne / volkan toprağı; islak = korun sıcak ışığı */
  function agirlik3(x, h, z, m, d, w, ny) {
    var a = Math.abs(d), n = gur(x, z), pd = Math.abs(d - patika(m)), mz = m + n * 3.2 + 1.5 * Math.sin(d * 0.35), i, K = Y.KOR, R = Y.DAG;
    var trv = yum(199, 207, mz) * (1 - yum(287, 294, mz)) * (1 - yum(54, 70, a)), baz = yum(287, 294, mz) * (1 - yum(352, 360, mz)) * (1 - yum(w + 1.5, w + 5, a + n)), mk = m + 1.9 * Math.sin(d * 0.42 + 1) + 0.8 * Math.sin(d * 1.05 + 2.6), kum = yum(447, 451.5, m + 1.3 * Math.sin(d * 0.55 + 0.6) + n * 0.7) * (1 - yum(601, 609, mk)) * (1 - yum(w + 1.6, w + 4.6, a + n * 0.5));
    var vol = Math.max(yum(596, 603, m), yum(400, 520, m) * yum(w + 20, w + 60, a + n * 6) * 0.8), kaya = yum(0.86, 0.70, ny + n * 0.03);
    if (m > 352 && m < 612) kaya = Math.max(kaya, Math.max(yum(w * 0.5, w + 1, a + n) * yum(-0.05, 0.5, 0.5 + n * 0.55) * 0.97, 0.9 * yum(0.45, 0.8, n) * yum(2.2, 4, pd)));
    if (m > 452 && m < 612) kaya = Math.max(kaya, yum(454, 468, m) * yum(w - 1, w + 4, a) * yum(-0.55, -0.05, 0.5 + n * 0.55) * 0.95);
    var ku = Math.abs(m - K.dm(d)) - K.enF(d), kg = yum(4, 10, a), kor = m > 600 && m < 670 ? 1 - yum(0.5, 5 + 4 * kg, ku) : 0, golge = 0; if (kor > 0) kaya = Math.max(kaya, 1 - yum(1.2 + 0.4 * n, 2.4 + 2 * kg + n, ku));
    if (m > 838) { var q = Math.hypot(d, m - R.m); kaya = Math.max(kaya, yum(R.r0 + 6, R.r0 + 1, q + n * 1.5) * 0.96); }
    for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (Math.abs(e.m - m) > 9 || e.tur !== 'agac') continue; golge = Math.max(golge, (1 - yum(e.r * 0.9, e.r + 1.5, Math.hypot(x - e.x, z - e.z))) * 0.75); }
    golge = Math.max(golge, 0.22 * yum(1.8, 5, pd) * (1 - yum(w, w + 6, a)) * (1 - yum(196, 204, m)));
    var kal = 1; kum *= 1; kal -= kum; trv *= kal; kal = Math.max(0, kal - trv); baz *= kal; kal = Math.max(0, kal - baz); kaya *= kal; kal = Math.max(0, kal - kaya); vol *= kal; kal = Math.max(0, kal - vol);
    W[0] = 0; W[1] = kal; W[2] = kaya; W[3] = trv; W[4] = kum; W[5] = baz + vol; W[6] = kor; W[7] = Math.min(golge, 0.6);
  }
  function uzakOrtu3(x, z, m, d, h, ny) { // yamaçların uzağı orman; yanardağa yaklaştıkça yalnız etekte
    var a = Math.abs(d), v = vista(m, d), g = gur(x * 0.1, z * 0.1), u = yum(52, 74, a) * (1 - v) + v * yum(30, 48, a + 5 * g), y = m < 356 ? 60 : kar(60, 24, yum(356, 470, m));
    return u * yum(y + 5, y - 5, h + 5 * g) * yum(0.42, 0.6, ny + 0.1 * g);
  }
  function agirlik(x, h, z, m, d, w, ny) { if (B3) return agirlik3(x, h, z, m, d, w, ny); if (IKI) return agirlik2(x, h, z, m, d, w, ny); // toprak ot kaya cakil camur kum islak golge
    var a = Math.abs(d), n = gur(x, z), pd = Math.abs(d - patika(m)), i;
    var orman = yum(96, 112, m) * (1 - yum(366, 380, m)) + yum(448, 460, m) * (1 - yum(512, 520, m)) + yum(660, 675, m) * (1 - yum(728, 742, m));
    var yol = 1 - yum(1.2 + n * 0.3, 3.8 + n * 0.7, pd);
    var top = Math.max(yol, orman * 0.55 * yum(0.1, 0.9, 0.5 + n * 0.6) * (1 - yum(w + 3, w + 16, a)));
    var kaya = yum(0.84, 0.66, ny + n * 0.03), islak = 0, cakil = 0, camur = 0, kum = 0;
    kaya = Math.max(kaya, yum(w, w + 2.5, a) * (1 - yum(w + 4, w + 9, a)) * yum(0.93, 0.8, ny) * 0.7);
    kum = yum(716, 752, m) * (1 - yum(w * 0.75 + n * 1.5, w * 1.15 + n * 1.5, a)); top *= 1 - kum * 0.85;
    if (d > w && m > 740) kum = Math.max(kum, yum(740, 765, m) * yum(w, w + 14, d) * 0.42 * yum(0.1, 0.75, 0.5 + 0.35 * Math.sin(x * 0.085 + z * 0.05) + 0.3 * Math.sin(z * 0.11 - x * 0.04) + n * 0.12)); // yuvadan göle inen otlu yamaç
    var N = Y.NEHIR, nh = yum(N.m0 - 9 + n, N.m0 - 2 + n, m) * (1 - yum(N.m1 + 2 + n, N.m1 + 9 + n, m));
    if (nh > 0) { cakil = nh * yum(N.y + 3.4, N.y + 1.0, h); islak = Math.max(islak, yum(N.y + 0.75 + n * 0.12, N.y + 0.12, h) * yum(N.m0 - 8, N.m0 - 3, m) * (1 - yum(N.m1 + 3, N.m1 + 8, m)));
      if (d < -w - 2) { kaya = Math.max(kaya, nh); islak = Math.max(islak, nh * 0.9); } }
    var kay = yum(570, 580, m) * (1 - yum(650, 663, m));
    if (kay > 0) { camur = kay * (1 - yum(w + 0.6, w + 1.3, a)); islak = Math.max(islak, camur);
      var D = Y.DERE; if (D && d > 0) { var dd = Math.abs(d - D.d), dk = kay * (1 - yum(0.9, 2.1 + n * 0.3, dd)); cakil = Math.max(cakil, dk); islak = Math.max(islak, dk); } }
    var golge = 0;
    for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (Math.abs(e.m - m) > 8 && e.tur !== 'icikutuk') continue; var q = Math.hypot(x - e.x, z - e.z);
      if (e.tur === 'agac') golge = Math.max(golge, (1 - yum(e.r * 0.9, e.r + 1.5, q)) * 0.75);
      else if (e.tur === 'gecit') { var g = Math.min(Math.abs(d - e.r - e.bosluk / 2), Math.abs(d + e.r + e.bosluk / 2)); golge = Math.max(golge, (1 - yum(e.r * 0.8, e.r + 1.2, Math.hypot(g, m - e.m))) * 0.6); }
      else if (e.tur === 'icikutuk' && Math.abs(m - e.m) < e.boy / 2 + 1) golge = Math.max(golge, (1 - yum(e.r * 0.9, e.r + 1.1, a)) * 0.55); }
    golge = Math.max(golge, orman * 0.4 * yum(w * 0.8, w + 5, a), 0.22 * yum(1.8, 5, pd) * (1 - yum(w, w + 6, a)));
    var kal = 1 - Math.max(camur, 0); cakil *= kal; kal = Math.max(0, kal - cakil); kaya *= kal; kal = Math.max(0, kal - kaya); kum *= kal; kal = Math.max(0, kal - kum); top *= kal; kal = Math.max(0, kal - top);
    W[0] = top; W[1] = kal; W[2] = kaya; W[3] = cakil; W[4] = camur; W[5] = kum; W[6] = islak; W[7] = golge;
  }

  /* ---------- Parça örgüsü ---------- */
  var Y0 = B3 ? 16 : IKI ? 42 : 22, Y1 = B3 ? 62 : IKI ? 110 : 85; // tablette ayrıntı uzaklıkları
  var DIS = [1.1, 2.3, 3.7, 5.4, 7.5, 10, 13, 17, 22, 28, 36], DIS_U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14.5, 17, 21, 27, 36], DIS_M0 = [60, 70, 73, 77, 82, 90, 104, 130, 172], DIS_UC = [60, 70, 77, 84, 91, 98, 105, 112, 119, 126, 133, 141, 150, 160, 172]; // ilk ikisi yol kenarından, sonuncusu ortadan uzaklık (m)
  var TAMKM = [320, 525]; // tablet: büyük uçurumun ön ve arka parçası yolun bu metresinden sonra tam ayrıntılı; ikisi de o sırada görüş dışında (piksel karşılaştırmasıyla ölçüldü), belirme olmaz
  function parca(b) {
    var KRB = B3 && b === 615, SAT = KRB ? 64 : 52, m, i, j, en = 0, ucr = false; for (m = b; m <= b + BOY; m += 5) { en = Math.max(en, Y.yariEn(m)); if (Y.sol(m) < -2 || Y.sag(m) < -2) ucr = true; }
    var ic = Math.max(en + (ucr ? 2.5 : 4.5), B3 ? (b === 615 ? 14 : b >= 815 ? 24 : b >= 765 ? 20 : b >= 415 && b < 600 ? 10 : b >= 165 && b < 300 ? 28 : 0) : IKI ? (b > 480 && b < 570 ? 14 : b > 360 && b < 480 ? 20 : 0) : b + BOY > 575 && b < 660 ? 8 : 0), nc = Math.min(B3 ? (DV.pc ? 60 : 32) : 42, Math.ceil(ic / (ic > 8 ? 0.5 : 0.4))), dis = ucr ? DIS_U : DIS, DIS_M = IKI && !B3 && (b === 540 || b === 590 || b >= 790 && b <= 940) ? DIS_UC : DIS_M0, nd = dis.length; while ((nc + nd + DIS_M.length) % 4) nc++;
    var yari = nc + nd + DIS_M.length, KOL = yari * 2 + 1, ds = new Float32Array(KOL);
    for (i = 0; i <= yari; i++) { var v = i <= nc ? i / nc * ic : i <= nc + nd ? ic + dis[i - nc - 1] : Math.max(ic + 36 + (i - nc - nd) * 1.5, DIS_M[i - nc - nd - 1]); ds[yari + i] = v; ds[yari - i] = -v; }
    var ST = SAT + 1, nV = KOL * (ST + 2), P = new Float32Array(nV * 3), Nn = new Int8Array(nV * 4), A = new Uint8Array(nV * 4), B = new Uint8Array(nV * 4), U = new Float32Array(nV * 3), Q = new Float32Array(nV * 2);
    var H = new Float32Array(KOL * (ST + 2)), HM = B3 ? new Float32Array(KOL * (ST + 2)) : null, X = new Float32Array(KOL * (ST + 2)), Z = new Float32Array(KOL * (ST + 2)), MS = new Float32Array(KOL * (ST + 2));
    var YR = KRB ? Array.from(ds, function (d) { // kor yarığı: örgünün sıraları yarığın ağzını ve dibini izler (4'lü öbekler: ayrıntı düzeyleri de aynı çizgide kalır)
      var K = Y.KOR, o = K.dm(d), e = K.enF(d), g = yum(4, 9, Math.abs(d)); function dis(s) { var u = o + s * (e + 7.5), h = yuk(Y.egri(u) + d, -u); return e + 0.34 + (1.15 + Math.min(6, Math.max(0, h - K.y - 2) * 0.5)) * g; }
      return [b, o - dis(-1), o - e + 0.2 + 0.7 * g, o + e - 0.2 - 0.7 * g, o + dis(1), b + BOY]; }) : null, YJ = [0, 24, 28, 32, 36, 64];
    function sira(i, j) { if (!YR || j <= 0 || j >= SAT) return b + j * BOY / SAT; var k = 0, y = YR[i]; while (j > YJ[k + 1]) k++; return y[k] + (y[k + 1] - y[k]) * (j - YJ[k]) / (YJ[k + 1] - YJ[k]); }
    for (j = -1; j <= ST; j++) { for (i = 0; i < KOL; i++) { var q = (j + 1) * KOL + i; m = MS[q] = sira(i, j); Z[q] = -m; X[q] = Y.egri(m) + ds[i]; H[q] = yuk(X[q], -m); if (B3) HM[q] = m > 198 && m < 296 ? Y.ham() : 0; } }
    for (j = 0; j < ST; j++) {
      m = b + j * BOY / SAT; var w = Y.yariEn(m), r = (j + 1) * KOL, yo = j * KOL, uz = 0, orta = Y.egri(m), tb = Y.taban(m) * 1.08;
      for (i = 0; i < KOL; i++) {
        var k = r + i, s = i ? k - 1 : k, g = i < KOL - 1 ? k + 1 : k, ax = X[g] - X[s], ay = H[g] - H[s], az = Z[g] - Z[s], bx = X[k + KOL] - X[k - KOL], by = H[k + KOL] - H[k - KOL], bz = Z[k + KOL] - Z[k - KOL];
        var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, L = 1 / Math.hypot(nx, ny, nz), o = yo + i; nx *= L; ny *= L; nz *= L; // a × b; a = sağ, b = ileri
        P[o * 3] = X[k]; P[o * 3 + 1] = H[k]; P[o * 3 + 2] = Z[k]; m = MS[k]; Nn[o * 4] = nx * 127; Nn[o * 4 + 1] = ny * 127; Nn[o * 4 + 2] = nz * 127;
        Q[o * 2] = ds[i] - patika(m) * (IKI ? 1 : 1 - yum(566, 577, m) * (1 - yum(652, 663, m))); Q[o * 2 + 1] = B3 ? HM[k] : w; agirlik(X[k], H[k], Z[k], m, ds[i], w, ny); for (var c = 0; c < 4; c++) { A[o * 4 + c] = W[c] * 255; B[o * 4 + c] = W[c + 4] * 255; }
        if (B3) { var uf3 = uzakOrtu3(X[k], Z[k], m, ds[i], H[k], ny); if (uf3 > 0) B[o * 4 + 3] = 255 * Math.max(W[7], uf3); continue; }
        if (IKI) { var uf2 = uzakOrtu2(X[k], Z[j + 1], m, ds[i], ny); if (uf2 > 0) B[o * 4 + 3] = 255 * Math.max(W[7], uf2); continue; }
        var vs = vista(m, ds[i]), uf = yum(52, 74, Math.abs(ds[i])) * (ds[i] > 0 ? 1 - vs : 1); if (vs > 0) uf = Math.max(uf, vs * (ds[i] > 0 ? yum(92, 128, ds[i] + 8 * gur(X[k] * 0.1, Z[j + 1] * 0.1)) : yum(w + 13, w + 21, -ds[i])) * (Math.abs(m - 532) < 26 && ds[i] < 0 ? yum(13, 20, Math.abs(m - 532)) : 1)); if (ds[i] > 60 && m > 506 && m < 558) uf *= 1 - yum(0.8, 0.62, ny); if (uf > 0) B[o * 4 + 3] = 255 * Math.max(W[7], uf); // uzakta orman örtüsü
      }
      for (i = 0; i < KOL; i++) { U[(yo + i) * 3 + 1] = MS[r + i]; U[(yo + i) * 3 + 2] = tb; } U[(yo + yari) * 3] = orta;
      for (i = yari + 1, uz = 0; i < KOL; i++) { uz += Math.hypot(X[r + i] - X[r + i - 1], H[r + i] - H[r + i - 1]); U[(yo + i) * 3] = orta + uz; }
      for (i = yari - 1, uz = 0; i >= 0; i--) { uz += Math.hypot(X[r + i] - X[r + i + 1], H[r + i] - H[r + i + 1]); U[(yo + i) * 3] = orta - uz; }
    }
    [[0, ST], [ST - 1, ST + 1]].forEach(function (e) { for (var i = 0; i < KOL; i++) { var a = e[0] * KOL + i, o = e[1] * KOL + i, c; for (c = 0; c < 3; c++) P[o * 3 + c] = P[a * 3 + c]; P[o * 3 + 1] -= IKI && !B3 && (b === 540 || b === 590) ? 16 : 3; for (c = 0; c < 4; c++) { Nn[o * 4 + c] = Nn[a * 4 + c]; A[o * 4 + c] = A[a * 4 + c]; B[o * 4 + c] = B[a * 4 + c]; } for (c = 0; c < 3; c++) U[o * 3 + c] = U[a * 3 + c]; Q[o * 2] = Q[a * 2]; Q[o * 2 + 1] = Q[a * 2 + 1]; } });
    var geo = new THREE.BufferGeometry(), I = [], grup = [], TAM = IKI && !B3 && (b === 540 || b === 590); // TAM: büyük uçurum uzaktan da tam ayrıntılı (kaba ağda dibi sivri dişli görünüyordu)
    if (!DV.pc) { // tablet: ayrıntı düzeyi değişmeden önce köşeler (ve boya sınırları) bir üst düzeyin yüzeyine yumuşakça kayar; yer birden zıplamaz
      var MO = new Float32Array(nV * 4), M1 = new Int8Array(nV * 4), M2 = new Int8Array(nV * 4), al = function (i, j, s, f) { // s adımlı kaba yüzeyin (i, j) köşesindeki değeri
          var i0 = Math.min(i - i % s, KOL - 1 - s), j0 = Math.min(j - j % s, SAT - s), u = (ds[i] - ds[i0]) / (ds[i0 + s] - ds[i0]), v = (j - j0) / s, a = f(j0 * KOL + i0), c = f(j0 * KOL + i0 + s), e = f((j0 + s) * KOL + i0), h = f((j0 + s) * KOL + i0 + s);
          if ((i0 / s + j0 / s) & 1) return u + v < 1 ? a + (c - a) * u + (e - a) * v : h + (e - h) * (1 - u) + (c - h) * (1 - v); return u > v ? a + (c - a) * u + (h - c) * v : a + (e - a) * v + (h - e) * u; };
      for (j = 0; j < ST; j++) for (i = 0; i < KOL; i++) { var o3 = j * KOL + i; if (TAM) { MO[o3 * 4 + 2] = b + BOY / 2; continue; } var py = function (k) { return P[k * 3 + 1]; }; MO[o3 * 4] = al(i, j, 2, py) - P[o3 * 3 + 1]; MO[o3 * 4 + 1] = al(i, j, 4, py) - P[o3 * 3 + 1]; MO[o3 * 4 + 2] = b + BOY / 2;
        for (c = 0; c < 4; c++) { M1[o3 * 4 + c] = (al(i, j, 2, function (k) { return A[k * 4 + c]; }) - A[o3 * 4 + c]) / 255 * 127; M2[o3 * 4 + c] = (al(i, j, 2, function (k) { return B[k * 4 + c]; }) - B[o3 * 4 + c]) / 255 * 127; } }
      [[0, ST], [ST - 1, ST + 1]].forEach(function (e) { for (var i = 0; i < KOL * 4; i++) { MO[e[1] * KOL * 4 + i] = MO[e[0] * KOL * 4 + i]; M1[e[1] * KOL * 4 + i] = M1[e[0] * KOL * 4 + i]; M2[e[1] * KOL * 4 + i] = M2[e[0] * KOL * 4 + i]; } });
      geo.setAttribute('aM', new THREE.BufferAttribute(MO, 4)); geo.setAttribute('aA1', new THREE.BufferAttribute(M1, 4, true)); geo.setAttribute('aB1', new THREE.BufferAttribute(M2, 4, true));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 4, true)); geo.setAttribute('aA', new THREE.BufferAttribute(A, 4, true)); geo.setAttribute('aB', new THREE.BufferAttribute(B, 4, true)); geo.setAttribute('aU', new THREE.BufferAttribute(U, 3)); geo.setAttribute('aP', new THREE.BufferAttribute(Q, 2));
    [1, 2, 4].forEach(function (s) {
      if (TAM && s === 2) { grup.push(grup[0]); return; } // en kabası yalnız uçurum daha görünmezken (TAMKM)
      var bas = I.length, i, j;
      for (j = 0; j < SAT; j += s) for (i = 0; i < KOL - 1; i += s) { var a = j * KOL + i, c = a + s, e = a + s * KOL, f = e + s; if ((i / s + j / s) & 1) I.push(a, c, e, c, f, e); else I.push(a, c, f, a, f, e); }
      for (i = 0; i < KOL - 1; i += s) { var o = ST * KOL + i; I.push(i, o + s, i + s, i, o, o + s); var t = (ST - 1) * KOL + i, u = (ST + 1) * KOL + i; I.push(t, t + s, u + s, t, u + s, u); I.push(i, i + s, o + s, i, o + s, o, t, u + s, t + s, t, u, u + s); } // etek iki yüzlü: komşu parçanın köşeleri denk gelmese de arasından gök parlamaz
      grup.push([bas, I.length - bas]);
    });
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
    var gizli = false; if (IKI && !B3 && b > 560 && b < 780) { gizli = true; for (i = 0; i < H.length && gizli; i++) if (H[i] > OVA - 4) gizli = false; } // tümüyle ovanın altında: çizilmez
    return { geo: geo, grup: grup, seviye: -1, m: b + BOY / 2, gizli: gizli, tam: TAM ? (b === 540 ? TAMKM[0] : TAMKM[1]) : 0 };
  }

  /* ---------- 2. bölüm: mağaranın dış tepesi (kapak) ve iki ağız kemeri; araziyle aynı malzeme ---------- */
  function kapakY(m, d) { var o = Y.egri(m), k = 12.6, t = kis(d / k, -1, 1); return kar(yuk(o - k, -m), yuk(o + k, -m), (t + 1) / 2) - 0.5 + 3.4 * Math.cos(t * 1.5708) + 0.7 * gur(o + d, -m) * (1 - t * t); }
  DV.arazi.kapakY = kapakY;
  function kapakKur(M) {
    var P = [], U = [], I = [], G = Y.MAGARA;
    function izgara(ns, nt, f, yon) { var b = P.length / 3, i, j; for (j = 0; j < ns; j++) for (i = 0; i < nt; i++) { var v = f(j / (ns - 1), i / (nt - 1)); P.push(v[0], v[1], v[2]); U.push(v[3], v[4], v[5]); }
      for (j = 0; j < ns - 1; j++) for (i = 0; i < nt - 1; i++) { var o = b + j * nt + i; if (yon) I.push(o, o + 1, o + nt, o + 1, o + nt + 1, o + nt); else I.push(o, o + nt, o + 1, o + 1, o + nt, o + nt + 1); } }
    izgara(37, 19, function (v, u) { var m = kar(G.m0 + 1.2, G.m1 - 1.2, v), d = (u * 2 - 1) * 12.6; return [Y.egri(m) + d, kapakY(m, d), -m, d, m, 0]; }, true);
    var PR = [[0, 4.6, 6.3], [0.02, 1.4, 6.3], [0.07, -0.2, 6.5], [0.18, -1.3, 0], [0.34, -1.6, 0], [0.5, -0.9, 0], [0.66, 0.1, 0], [0.82, 1.1, 0], [1, 3.4, 0]]; // iç çemberden dışa: pay, m kayması
    [[G.m0, 1], [G.m1, -1]].forEach(function (A) { izgara(PR.length, 31, function (v, u) {
      var p = PR[Math.round(v * (PR.length - 1))], t = kar(-0.12, Math.PI + 0.12, u), c = Math.cos(t), s = Math.sin(t), n = 0.5 * Math.sin(t * 7 + p[0] * 5) + 0.35 * Math.sin(t * 13 + p[0] * 11 + A[0]), m = A[0] + A[1] * (p[1] + n * 1.1 * Math.sin(Math.min(1, p[0] * 3) * 3.1416 * 0.5));
      var ts = Math.max(0, s), dx = 12.7 * Math.sign(c) * Math.pow(Math.abs(c), 0.62), tb = Y.taban(A[0] + A[1] * 2), ust = kapakY(A[0] + A[1] * 3.4, dx) - tb, R = 6.3 + 0.22 * n * yum(0.02, 0.1, p[0]);
      var x = kar(R * c, dx, p[0]), y = kar(R * s, ust * Math.pow(ts, 0.55) - (s < 0 ? 1 : 0), p[0]), r = Math.hypot(x, y); return [Y.egri(m) + x, tb + y, -m, t * 9, m + A[1] * r, 0]; }, A[1] < 0); });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    var N = g.attributes.normal, n = N.count, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4), Q = new Float32Array(n * 2), i; for (i = 0; i < n; i++) { var ny = N.getY(i), ka = yum(0.86, 0.68, ny); A[i * 4 + 1] = 255 * (1 - ka); A[i * 4 + 2] = 255 * ka; Q[i * 2] = 60; Q[i * 2 + 1] = 5; }
    g.setAttribute('aA', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('aB', new THREE.BufferAttribute(B, 4, true)); g.setAttribute('aU', new THREE.Float32BufferAttribute(U, 3)); g.setAttribute('aP', new THREE.BufferAttribute(Q, 2));
    var h = new THREE.Mesh(g, M); h.name = 'arazi_magara'; h.receiveShadow = true; h.matrixAutoUpdate = false; h.renderOrder = 9; return h;
  }

  /* ---------- Dokular: 7 katman, tek dizi doku (R mürekkep, G açık fırça, B ton) ---------- */
  var N = 1024;
  async function resim(b64) {
    var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
    var blob = new Blob([u], { type: 'image/webp' });
    try { return await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }
    catch (e) { return await new Promise(function (t, r) { var g = new Image(); g.onload = function () { t(g); }; g.onerror = r; g.src = URL.createObjectURL(blob); }); }
  }
  async function dokular(aniso) {
    var K = (window.DV_MODEL || {}).arazi, n = 7, s = K ? (DV.pc ? N : N / 2) : 4, R = new Uint8Array(s * s * 4 * n), k, i;
    if (!K) for (i = 0; i < s * s * n; i++) R[i * 4 + 2] = 128;
    else {
      var tv = document.createElement('canvas'); tv.width = tv.height = s; var c = tv.getContext('2d', { willReadFrequently: true });
      for (k = 0; k < n; k++) { var g = await resim(K[k].renk); c.drawImage(g, 0, 0, s, s); R.set(c.getImageData(0, 0, s, s).data, k * s * s * 4); if (g.close) g.close(); }
      tv.width = tv.height = 1;
    }
    var t = new THREE.DataArrayTexture(R, s, s, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; t.onUpdate = function () { t.image.data = null; };   // ekran kartına geçince işlemcideki kopya bırakılır
    return { renk: t };
  }

  /* ---------- Palet (sRGB → gölgelendiricinin doğrusal rengi) ---------- */
  function R3(h) { var c = new THREE.Color(h); return 'vec3(' + c.r.toFixed(4) + ',' + c.g.toFixed(4) + ',' + c.b.toFixed(4) + ')'; }
  function uc(a, b, c) { return R3(a) + ', ' + R3(b) + ', ' + R3(c); }
  var BOYA = `
    vec3 ton3( float t, vec3 koyu, vec3 orta, vec3 acik ) { return t < 0.5 ? mix( koyu, orta, t * 2.0 ) : mix( orta, acik, t * 2.0 - 1.0 ); }
    float kes( float e, float v ) { float f = fwidth( v ) * 0.7 + 1e-5; return smoothstep( e - f, e + f, v ); }   // keskin ama tırtıksız eşik
  `;
  /* 2. bölüm: her bölgenin kendi çim ve kaya tonu (m'ye göre çarpan); bitki.js de kullanır */
  function bolge(ad, tab) { return 'vec3 ' + ad + '( float m ) { vec3 c = vec3(' + tab[0].slice(1).join(',') + ');' + tab.slice(1).map(function (t) { return ' c = mix( c, vec3(' + t.slice(2).map(function (v) { return v.toFixed(3); }).join(',') + '), smoothstep( ' + t[0].toFixed(1) + ', ' + t[1].toFixed(1) + ', m ) );'; }).join('') + ' return c; }\n'; }
  var PAL2 = bolge('b2Cim', [[0, '1.0', '1.0', '1.0'], [44, 74, 1.04, 1.02, 0.84], [200, 224, 0.50, 0.84, 0.90], [280, 294, 1.18, 0.98, 0.60], [348, 366, 0.78, 1.06, 0.92], [478, 490, 0.56, 0.80, 1.05], [562, 574, 0.90, 0.98, 0.80], [780, 800, 0.92, 1.0, 1.10], [880, 940, 1.0, 1.04, 1.24]])
    + bolge('b2Kaya', [[0, '1.0', '1.0', '1.0'], [44, 74, 1.12, 1.02, 0.90], [200, 224, 0.74, 0.90, 0.95], [280, 294, 2.7, 1.5, 0.34], [348, 366, 1.02, 1.05, 0.98], [478, 490, 0.92, 0.82, 1.22], [562, 574, 1.55, 0.96, 0.62], [784, 812, 0.96, 0.98, 1.08], [880, 940, 1.04, 1.04, 1.12]]);
  if (B3) PAL2 = bolge('b2Cim', [[0, '1.0', '1.0', '1.0'], [60, 120, 0.92, 1.03, 0.86], [180, 205, 0.86, 1.05, 1.02], [290, 356, 0.84, 0.94, 0.92], [352, 380, 0.80, 0.80, 0.74], [440, 500, 0.74, 0.74, 1.02]])
    + bolge('b2Kaya', [[0, '1.0', '1.0', '1.0'], [186, 214, 1.95, 1.62, 1.08], [280, 298, 0.66, 0.58, 0.80], [352, 372, 0.72, 0.60, 0.78], [440, 462, 0.60, 0.48, 0.84], [592, 612, 0.60, 0.46, 0.60], [664, 690, 1.02, 0.60, 0.62], [800, 846, 1.24, 0.70, 0.62]]);
  DV.arazi.PAL2 = PAL2;
  /* Orman örtüsü: tepeden boyanmış yuvarlak ağaç taçları (60 m'lik döşeme), dik yerde aynı taçlar yandan. g: geniş gürültü. a = ton */
  var ORTU = BOYA + `
    vec3 tacRenk( vec4 t, float g ) {
      vec3 c = ton3( t.b, ${uc('#1a6a70', '#2f9f72', '#8fd14f')} );
      c = mix( c, ton3( t.b, ${uc('#2c8a5c', '#7cc444', '#d8ec5c')} ), kes( 0.57, g ) );
      c = mix( c, ${R3('#d6f26a')}, t.g * 0.85 );
      return mix( c, ${R3('#123c42')}, t.r * 0.85 );
    }
    vec4 ortu( vec2 p, float y, vec4 g, inout vec3 n ) {
      vec3 e = vec3( p, y ), ex = dFdx( e ), ey = dFdy( e ); bool dik = n.y + ( g.g - 0.5 ) * 0.5 < 0.60; const float O = 1.0 / 60.0, K = 1.0 / 34.0;
      vec2 u = dik ? vec2( p.x + p.y, y ) * K : p * O, dx = dik ? vec2( ex.x + ex.y, ex.z ) * K : ex.xy * O, dy = dik ? vec2( ey.x + ey.y, ey.z ) * K : ey.xy * O;
      vec4 t = textureGrad( tR, vec3( u, 6.0 ), dx, dy );
      return vec4( tacRenk( t, g.g ), t.b );
    }
    float bulutG( vec2 p ) { return 1.0 - 0.22 * smoothstep( 0.53, 0.56, texture2D( uDVDoku, p * 0.00125 + dvZaman * vec2( 0.0011, 0.0006 ) ).r ); }`;
  var DIZI = 'precision highp sampler2DArray; uniform sampler2DArray tR;';
  var uIk = { value: 1 };   // ikinci ölçek: çözünürlük en alta inince kapanır
  /* dev ayak izleri: konum + basılınca sönen nota rengi ('izBas{no}') */
  var uIz = { value: [] }, uIzR = { value: [] };
  var IZ = Y.engel('iz'), nota = ['#ff4d5e', '#ffe04a', '#3fd3d0', '#a864f0'], izNo = [];
  for (var iz = 0; iz < 7; iz++) { var ei = IZ[iz];
    uIz.value.push(new THREE.Vector4(ei ? ei.x : 1e5, ei ? ei.z : 1e5, ei ? ei.r * 0.92 : 1, 0));
    var no = ei && ei.bas ? ei.no | 0 : -1; if (no >= 0) izNo[no] = iz;
    var ci = new THREE.Color(nota[Math.max(0, no) % 4]); uIzR.value.push(new THREE.Vector4(ci.r, ci.g, ci.b, 0));
  }
  DV.on('izBas', function (e) { var v = uIzR.value[izNo[e && e.no | 0]]; if (v) v.w = 1; });
  var uCam = { value: [0, 1].map(function (i) { var e = Y.engel('camur')[i]; return new THREE.Vector4(e ? e.x : 1e5, e ? e.z : 1e5, e ? e.r : 1, 0); }) };   // çamur birikintileri: yuvarlak, köşesiz
  /* ---- 3. bölümün boyaları ---- */
  var YARD3 = B3 ? `
        float yol3( float m ) { return ( 1.0 - smoothstep( 212.0, 216.0, m ) ) + 0.78 * smoothstep( 344.0, 349.0, m ) * ( 1.0 - smoothstep( 457.0, 462.0, m ) ) + 0.8 * sqrt( clamp( ( m - 638.2 ) / 3.2, 0.0, 1.0 ) ) * ( 1.0 + 0.9 * smoothstep( 784.0, 799.0, m ) ) * step( m, 803.0 ); }   // karşı kıyıda yuvarlak uçla başlar, zirvede yelpaze gibi açılıp taş döşemeye varır
        vec2 petek( vec2 p, out vec2 id ) {   // altıgen: x = kenara uzaklık (0 kenar, 0.5 orta)
          const vec2 s = vec2( 1.0, 1.7320508 ); vec4 hc = floor( vec4( p, p - vec2( 0.5, 1.0 ) ) / s.xyxy ) + 0.5; vec4 h = vec4( p - hc.xy * s, p - ( hc.zw + 0.5 ) * s );
          vec4 r = dot( h.xy, h.xy ) < dot( h.zw, h.zw ) ? vec4( h.xy, hc.xy ) : vec4( h.zw, hc.zw + 0.5 ); id = r.zw; vec2 q = abs( r.xy ); return vec2( 0.5 - max( dot( q, s * 0.5 ), q.x ), 0.0 ); }
        ` : '';
  var KAT3 = B3 ? `
          } else if ( i == 3 ) {                                                 // traverten: krem taş, basamaklarda turkuaz havuz, kalın krem dudak
            float yan = smoothstep( 9.0, 13.5, abs( vP.x ) + ( g.r - 0.5 ) * 3.0 ), r = vP.y / ${Y.BASAMAK ? Y.BASAMAK.toFixed(2) : '1.50'}, f = fract( r + ( g.b - 0.5 ) * 0.10 ), dz = smoothstep( 0.60, 0.86, zNd.y );
            c = mix( ${R3('#f6e3c4')}, ${R3('#fff3dc')}, kes( 0.52, g.g ) ); c = mix( c, ${R3('#f3cfa6')}, kes( 0.57, g2.r * 0.5 + g.r * 0.5 ) * 0.8 ); c = mix( c, ${R3('#ffffff')}, t.g * 0.5 );
            float dl = abs( fract( vP.y * 2.2 + ( g.r - 0.5 ) * 1.6 + ( texture2D( uDVDoku, vD.xz * 0.23 ).g - 0.5 ) * 0.7 ) - 0.5 ); c = mix( c, ${R3('#dcae86')}, ( 1.0 - kes( 0.05, dl ) ) * 0.55 * ( 1.0 - yan ) );   // yürünen yerde ince kireç dalgaları
            float hz = texture2D( uDVDoku, vD.xz * 0.021 + 0.13 ).g + ( g.r - 0.5 ) * 0.035, dy2 = 1.0 - yan;
            c = mix( c, ${R3('#ffffff')}, kes( 0.560, hz ) * dy2 * 0.75 ); c = mix( c, ${R3('#c08a6c')}, ( 1.0 - smoothstep( 0.0, 1.0, abs( hz - 0.560 ) / ( fwidth( hz ) * 1.1 + 0.0012 ) ) ) * dy2 * 0.7 );
            if ( hz > 0.572 && dy2 > 0.01 ) { vec3 sg = mix( ${R3('#b9f7ea')}, ${R3('#6fe3e0')}, kes( 0.590, hz ) ); sg = mix( sg, ${R3('#3cc8d6')}, kes( 0.615, hz ) ); float yl2 = texture2D( uDVDoku, vD.xz * 0.13 + dvZaman * vec2( 0.006, 0.004 ) ).r; sg = mix( sg, vec3( 1.0 ), 1.0 - kes( 0.010, abs( yl2 - 0.55 ) ) ); c = mix( c, sg, dy2 * kes( 0.572, hz ) ); zYol = max( zYol, dy2 * 0.8 ); }
            float dam = texture2D( uDVDoku, vec2( ( abs( zNd.z ) > abs( zNd.x ) ? vD.x : vD.z ) * 0.28, vD.y * 0.05 ) ).g;
            vec3 dv = mix( ${R3('#e9c6a4')}, ${R3('#fff1da')}, kes( 0.50, dam ) ); dv = mix( dv, ${R3('#d99a7c')}, kes( 0.60, dam ) * 0.7 ); c = mix( c, dv, ( 1.0 - dz ) );                            // basamağın sarkıt sarkıt yüzü
            float hv = kes( 0.10, f ) * ( 1.0 - kes( 0.60, f ) ) * yan * kes( 0.40, g2.g * 0.5 + g.g * 0.5 );
            if ( hv > 0.0 ) { vec3 su = mix( ${R3('#8ff0e4')}, ${R3('#3ccfd6')}, kes( 0.24, f ) ); su = mix( su, ${R3('#1fa9cc')}, kes( 0.42, f + ( g.r - 0.5 ) * 0.12 ) );
              float yl = texture2D( uDVDoku, vD.xz * 0.11 + dvZaman * vec2( 0.006, 0.004 ) ).g; su = mix( su, vec3( 0.93, 1.0, 0.99 ), 1.0 - kes( 0.012, abs( yl - 0.56 ) ) ); c = mix( c, su, hv ); zYol = max( zYol, hv * 0.8 ); }
            c = mix( c, ${R3('#a8785e')}, ( 1.0 - smoothstep( 0.0, 1.0, abs( f - 0.10 ) / ( fwidth( f ) * 1.1 + 0.006 ) ) ) * yan * 0.75 * step( 0.5, dz ) );
          } else if ( i == 4 ) {                                                 // kara kum: mor-lacivert, rüzgâr dalgalı, pırıltılı
            float bo = smoothstep( 1.5, 8.0, abs( vP.x ) ), det = 1.0 - smoothstep( 0.04, 0.22, fwidth( vP.x ) + 0.25 * fwidth( vUz.y ) );
            c = mix( ${R3('#3f3688')}, ${R3('#6350b4')}, smoothstep( 0.1, 0.9, bo + ( g.g - 0.5 ) * 0.8 ) ); c = mix( c, ${R3('#362c78')}, kes( 0.54, g.g ) * 0.7 );
            float akis = vP.x + 0.8 * sin( vUz.y * 0.11 + 1.0 ) + 0.35 * sin( vUz.y * 0.27 ), ser = texture2D( uDVDoku, vec2( akis * 0.046 + 0.2, vUz.y * 0.0035 ) ).g, ser2 = texture2D( uDVDoku, vec2( akis * 0.07 + 0.7, vUz.y * 0.004 ) ).r;   // yokuş aşağı akan ipek şeritler
            c = mix( c, ${R3('#7c66cc')}, smoothstep( 0.53, 0.60, ser ) * 0.75 ); c = mix( c, ${R3('#b49cf0')}, smoothstep( 0.60, 0.645, ser ) * 0.35 ); c = mix( c, ${R3('#4fa0d8')}, smoothstep( 0.585, 0.64, ser2 ) * 0.45 );
            c = mix( c, ${R3('#241c56')}, ( 1.0 - smoothstep( 0.0, 0.016, abs( ser - 0.44 ) ) ) * 0.35 * det );
            float dalga = abs( fract( vUz.y * 0.55 + 0.9 * sin( vP.x * 0.33 ) + g2.g * 3.0 ) - 0.5 ) * 2.0; c = mix( c, c * 1.28, smoothstep( 0.72, 0.95, dalga ) * 0.8 * det * smoothstep( 0.42, 0.55, g.r ) );
            vec2 ph = floor( vD.xz * 3.2 ), pf = fract( vD.xz * 3.2 ) - 0.5; float rs = fract( sin( dot( ph, vec2( 12.99, 78.23 ) ) ) * 43758.55 );
            if ( rs > 0.80 ) { float par = 0.45 + 0.55 * sin( dvZaman * 1.3 + rs * 90.0 ), yd = abs( pf.x * pf.y ) * 60.0 + length( pf ) * 2.6; float yz = ( 1.0 - smoothstep( 0.5, 0.75, yd ) ) * max( par, 0.0 ) * ( 1.0 - smoothstep( 0.10, 0.45, fwidth( vD.x ) + fwidth( vD.z ) ) );
              c = mix( c, rs > 0.93 ? ${R3('#ffe9a8')} : rs > 0.86 ? ${R3('#aef4ff')} : ${R3('#ffd0f4')}, yz ); zYol = max( zYol, yz * 4.0 ); }
          } else if ( i == 5 ) {                                                 // bazalt sahne (altıgen taşlar) → kızıl-mor volkan toprağı
            vec2 u2 = texture2D( uDVDoku, vD.xz * 0.19 ).rg; float lk = kes( 0.60, u2.g );
            float sk = max( 1.0 - smoothstep( 664.0, 690.0, vUz.y ), smoothstep( 786.0, 806.0, vUz.y ) );   // kor kıyısı ve zirve: sakin koyu taş (sıcak renk yalnız korda)
            vec3 vo = mix( ${R3('#7c5a7e')}, ${R3('#8a6280')}, kes( 0.50, g.g ) ); vo = mix( vo, ${R3('#a06c74')}, kes( 0.555, g2.r * 0.6 + g.r * 0.4 ) * 0.7 ); vo = mix( vo, ${R3('#6b5078')}, lk * 0.35 );
            vo = mix( vo, ${R3('#b88070')}, kes( 0.59, g2.b * 0.7 + g.b * 0.3 ) * 0.45 );
            vec3 vs = mix( ${R3('#5c5478')}, ${R3('#645c80')}, kes( 0.50, g.g ) ); vs = mix( vs, ${R3('#6e6688')}, kes( 0.57, g.r ) * 0.6 ); vs = mix( vs, ${R3('#a08298')}, smoothstep( 786.0, 806.0, vUz.y ) * 0.75 ); if ( vUz.y > 780.0 ) { vec4 yk = texture( tR, vec3( vD.xz * 0.062, 2.0 ) ); vs = mix( vs, ${R3('#b89aa4')}, yk.g * 0.55 ); vs *= 0.94 + 0.12 * step( 0.5, yk.b ); vs = mix( vs, ${R3('#4a3558')}, yk.r * 0.55 ); }   // zirve: iri yassı taşlar
            vo = mix( vo, vs, kes( 0.5, sk + ( g.r - 0.5 ) * 0.8 ) );
            vo = mix( vo, mix( ${R3('#dba488')}, ${R3('#9a90b8')}, sk ), t.g * 0.6 ); vo = mix( vo, ${R3('#3a2442')}, t.r * 0.7 ); if ( vUz.y < 480.0 ) vo = mix( vo, ${R3('#5a4a7c')}, 0.6 );
            vo = tas( vo, vD.xz, 2.3, 0.22, 0.14, 0.26, 5.0 ); c = vo;
            float bz = 1.0 - smoothstep( 351.0, 361.0, vUz.y + ( g.r - 0.5 ) * 9.0 );
            if ( bz > 0.0 ) { vec2 id; float e = petek( ( vD.xz - vec2( 0.0, -318.0 ) ) / 1.55, id ).x, rn = fract( sin( dot( id, vec2( 12.99, 78.23 ) ) ) * 43758.55 ), fw = fwidth( e ) + 1e-4;
              vec3 bc = rn < 0.34 ? ${R3('#6a5c94')} : rn < 0.70 ? ${R3('#7a6ba6')} : ${R3('#5d5388')}; bc = mix( bc, ${R3('#8f86bc')}, step( 0.88, rn ) );
              bc = mix( bc, bc * 1.16, kes( 0.50, g.g ) ); bc = mix( bc, ${R3('#b6aede')}, ( 1.0 - smoothstep( 0.0, fw * 1.5, abs( e - 0.085 ) - 0.012 ) ) * 0.6 );                                    // pahlı kenar ışığı
              bc = mix( bc, ${R3('#2a2048')}, 1.0 - smoothstep( 0.028 - fw, 0.028 + fw, e ) ); bc = mix( bc, ${R3('#8ace6a')}, kes( 0.66, u2.r + ( 0.10 - e ) * 0.6 ) * 0.7 );                                   // arada yosun
              c = mix( c, bc, kes( 0.5, bz ) ); }` : '';
  var SON3 = B3 ? `if ( i == 1 ) { c *= vPc; float yb = 0.55 + 0.35 * pen4( 0.0, 20.0, 150.0, 200.0, vUz.y ); vec4 cb = texture2D( uDVDoku, vD.xz * 0.62 ); vec3 cr2 = mix( ${R3('#ff9a6a')}, ${R3('#ffe45c')}, step( 0.5, g2.r ) ); cr2 = mix( cr2, ${R3('#ffffff')}, step( 0.55, g2.b ) );
              c = mix( c, cr2, kes( 0.60, cb.g ) * kes( 0.52, g.g * 0.6 + g2.g * 0.4 ) * step( 0.5, yb + 0.2 * g.r ) * smoothstep( 0.72, 0.86, zNd.y ) ); }
            else if ( i == 2 ) { c *= vPk; if ( vUz.y > 640.0 ) { float kt = vD.y * 0.30 + 0.45 * sin( vUz.y * 0.13 + vUz.x * 0.07 ) + 0.3 * g.r, kf = fract( kt * 0.5 ); c *= mix( vec3( 1.0 ), mix( vec3( 1.12, 0.96, 0.90 ), vec3( 0.84, 0.86, 1.12 ), kes( 0.5, kf ) ), smoothstep( 640.0, 690.0, vUz.y ) );
               } }` : '';
  function malzeme(tx) {
    var M = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }); M.name = 'arazi';
    M.onBeforeCompile = function (s) {
      s.uniforms.tR = { value: tx.renk }; s.uniforms.uIk = uIk; s.uniforms.uIz = uIz; s.uniforms.uCam = uCam; s.uniforms.uIzR = uIzR;
      s.vertexShader = 'attribute vec4 aA; attribute vec4 aB; attribute vec3 aU; attribute vec2 aP; varying vec4 vA; varying vec4 vB; varying vec3 vUz; varying vec3 vD; varying vec3 vNd; varying vec2 vP;' + (IKI ? 'varying vec3 vPc; varying vec3 vPk;' + PAL2 : '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = aA; vB = aB; vUz = aU; vD = position; vNd = normal; vP = aP;' + (IKI ? ' vPc = b2Cim( aU.y ); vPk = b2Kaya( aU.y );' : ''));
      if (!DV.pc) s.vertexShader = 'attribute vec4 aM; attribute vec4 aA1; attribute vec4 aB1;\n' + s.vertexShader.replace('vA = aA; vB = aB;', `float mU = max( 0.0, abs( aM.z + cameraPosition.z ) - 25.0 ), mF = smoothstep( ${(Y0 * 0.45).toFixed(1)}, ${Y0.toFixed(1)}, mU ) * ( 1.0 - aM.w ), mG = smoothstep( ${(Y1 * 0.72).toFixed(1)}, ${Y1.toFixed(1)}, mU ) * ( 1.0 - aM.w );
        transformed.y += mix( aM.x * mF, aM.y, mG ); vA = clamp( aA + aA1 * mF, 0.0, 1.0 ); vB = clamp( aB + aB1 * mF, 0.0, 1.0 );`);
      if (IKI && !B3) s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vSisV *= mix( 1.0, 0.42, smoothstep( 540.0, 600.0, - cameraPosition.z ) );');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        ${DIZI} uniform float uIk; varying vec4 vA; varying vec4 vB; varying vec3 vUz; varying vec3 vD; varying vec3 vNd; varying vec2 vP;
        vec3 zNd; float zYol = 0.0;` + (IKI ? ' varying vec3 vPc; varying vec3 vPk;' : ''))
        .replace('#include <clipping_planes_pars_fragment>', '#include <clipping_planes_pars_fragment>\n' + ORTU + `
        uniform vec4 uIz[ 7 ]; uniform vec4 uIzR[ 7 ]; uniform vec4 uCam[ 2 ];
        float kapsul( vec2 p, vec2 a, vec2 b, float ra, float rb ) { vec2 d = b - a; float t = clamp( dot( p - a, d ) / dot( d, d ), 0.0, 1.0 ); return length( p - a - d * t ) - mix( ra, rb, t ); }
        float ayak( vec2 p, float s ) {   // üç parmaklı iz; q.y = ileri (+m)
          p /= s; p.x = abs( p.x );
          float d = length( ( p - vec2( 0.0, -0.42 ) ) * vec2( 1.0, 1.1 ) ) - 0.44;
          d = min( d, kapsul( p, vec2( 0.0, -0.2 ), vec2( 0.0, 1.05 ), 0.25, 0.07 ) );
          d = min( d, kapsul( p, vec2( 0.2, -0.35 ), vec2( 0.92, 0.48 ), 0.23, 0.065 ) );
          return d * s;
        }
        const float OLC[ 6 ] = float[ 6 ]( 0.17, 0.19, 0.085, 0.22, 0.16, 0.18 );
        /* her hücrede en çok bir taş: boy, yer ve renk rastgele; üstte ışık, altta mürekkep, bazısında yosun */
        vec3 tas( vec3 c, vec2 p, float H, float olasi, float r0, float rk, float k ) {
          vec2 h = floor( p / H ); float a = fract( sin( dot( h, vec2( 12.99, 78.23 ) ) + k ) * 43758.55 );
          if ( a > olasi ) return c;
          float b = fract( a * 17.31 ), d = fract( a * 53.77 ), e = fract( a * 91.13 ), R = r0 + rk * b;
          vec2 q = p - ( h + 0.5 ) * H - ( vec2( d, e ) - 0.5 ) * max( 0.0, H - R * 2.5 );
          float co = cos( d * 6.28 ), si = sin( d * 6.28 ); vec2 s = mat2( co, si, -si, co ) * q;
          float an = atan( s.y, s.x ), L = length( s * vec2( 0.9, 1.18 ) ) - R * ( 1.0 + 0.09 * sin( an * 3.0 + e * 9.0 ) );
          c *= 1.0 - 0.22 * ( 1.0 - kes( 0.0, length( q - vec2( 0.07, 0.11 ) ) - R ) );                  // gölgesi
          float ic = 1.0 - kes( 0.0, L );
          vec3 t = e < 0.34 ? ${R3('#b9b4cc')} : e < 0.67 ? ${R3('#d3c4b2')} : ${R3('#a9b4c6')};
          t = mix( t, t * 0.78, kes( 0.0, q.y - R * 0.25 ) );
          t = mix( t, vec3( 0.86, 0.85, 0.88 ), 1.0 - kes( 0.0, length( q - vec2( -0.25, -0.34 ) * R ) - R * 0.3 ) );
          if ( b > 0.4 ) t = mix( t, mix( ${R3('#4f9e3a')}, ${R3('#8ace4a')}, step( q.y, -R * 0.45 ) ), 1.0 - kes( 0.0, q.y + R * ( 0.15 + 0.18 * sin( q.x / R * 7.0 ) ) ) );
          t = mix( t, ${R3('#4a3652')}, clamp( ( 0.035 + 0.02 * step( 0.0, q.y ) - abs( L ) ) / ( fwidth( L ) + 1e-4 ) + 0.5, 0.0, 1.0 ) );
          return mix( c, t, max( ic, ( 1.0 - kes( 0.035, L ) ) ) );
        }
        ${IKI ? `${B3 ? YARD3 : ''}float pen4( float a, float b, float c, float e, float x ) { return smoothstep( a, b, x ) * ( 1.0 - smoothstep( c, e, x ) ); }
        float yolVar( float m ) { return 1.0 - max( max( pen4( 292.0, 294.0, 344.0, 346.0, m ), pen4( 367.0, 372.0, 482.0, 486.0, m ) ), max( pen4( 573.0, 576.0, 783.0, 788.0, m ), smoothstep( 948.0, 960.0, m ) ) ); }` : ''}
        vec3 katman( int i, vec4 g, vec4 g2 ) {
          bool k = i == 2; vec2 u = k ? ${IKI ? `( abs( vNd.z ) > abs( vNd.x ) * 1.15 && zNd.y < 0.8 ? vec2( vD.x, vD.y * 0.9 ) : vec2( vUz.x + vUz.z, vUz.y ) )` : `vec2( vUz.x + vUz.z, vUz.y )`} : vUz.xy; float o = OLC[ i ];
          vec4 t = texture( tR, vec3( u * o, float( i ) ) );
          vec3 c;
          if ( i == 1 ) {                                                        // çimen: iri temiz renk alanları, az tutam, çiçek lekesi
            float var = smoothstep( 0.40, 0.56, g.g );
            c = ${R3('#8ace4a')};
            c = mix( c, ${R3('#a6da4c')}, kes( 0.55, g2.r + ( g.r - 0.5 ) * 0.08 ) );
            c = mix( c, ${R3('#70bd46')}, kes( 0.57, g2.g + ( g.g - 0.5 ) * 0.08 ) );
            c = mix( c, ${R3('#54a43c')}, kes( 0.42, vA.x + ( g.r - 0.5 ) * 0.22 ) * 0.7 );      // orman tabanı
            float cic = smoothstep( 0.80, 0.90, t.b ) * step( 0.53, g2.b );
            c *= 0.95 + 0.10 * min( t.b, 0.66 );
            c = mix( c, ${R3('#cdee66')}, t.g * var * 0.8 * ( 1.0 - cic ) );
            c = mix( c, ${R3('#33803a')}, t.r * var * 0.75 );
            vec3 cr = mix( ${R3('#ffffff')}, ${R3('#ff9fc0')}, step( 0.47, g.r ) ); cr = mix( cr, ${R3('#c9a0ff')}, step( 0.57, g.r ) );
            c = mix( c, cr, cic ); c = mix( c, ${R3('#ffd23a')}, t.g * cic );
          } else if ( i == 2 ) {                                                 // kaya: mavi-lila düz yüzler + kalın çatlak
            c = ton3( t.b, ${uc('#7474ac', '#98a3c8', '#bfc6e4')} );
            c = mix( c, ${R3('#b49ac8')}, kes( 0.55, g2.r ) * 0.6 );
            c = mix( c, ${R3('#dfe4f6')}, t.g );
            c = mix( c, ${R3('#2a2040')}, t.r );
            c = mix( c, ${R3('#8fd14f')}, kes( 0.80, zNd.y + ( g.g - 0.5 ) * 0.25 )${B3 ? ` * ( 1.0 - smoothstep( 190.0, 206.0, vUz.y ) * ( 1.0 - 0.6 * pen4( 352.0, 362.0, 430.0, 446.0, vUz.y ) ) )` : IKI ? ` * ( 1.0 - 0.75 * pen4( 295.0, 298.0, 338.0, 342.0, vUz.y ) )` : ''} );          // düz tepelerde çimen
          ${B3 ? KAT3 : ''}
          } else if ( i == 3 ) {                                                 // kıyı: kum + çim yamaları arasında boy boy yuvarlak taşlar
            float su = 1.0 - smoothstep( ${(Y.NEHIR.y + 0.25).toFixed(2)}, ${(Y.NEHIR.y + 0.9).toFixed(2)}, vD.y );
            c = ${R3('#f3d08c')};
            c = mix( c, ${R3('#ffe2a6')}, kes( 0.56, g.r ) ); c = mix( c, ${R3('#d8ac70')}, su * 0.7 );
            c = mix( c, ${R3('#8ace4a')}, kes( 0.50, g2.g * 0.55 + g.g * 0.45 ) * ( 1.0 - su ) );
            c = mix( c, ${R3('#c99a62')}, kes( 0.72, texture2D( uDVDoku, vD.xz * 0.37 ).g ) * 0.6 );      // kum beneği
            c = tas( c, vD.xz, 1.7, 0.42, 0.36, 0.36, 0.0 );
            c = tas( c, vD.xz + 7.3, 0.8, 0.34, 0.13, 0.17, 3.0 );
                    } else if ( i == 4 ) {
            c = ton3( t.b, ${uc('#ab6436', '#c67c46', '#dc965a')} ); c = mix( c, ${R3('#d9955a')}, t.g * 0.8 ); c = mix( c, ${R3('#6a3626')}, t.r * 0.7 );
          } else {
            c = ton3( t.b, ${uc('#f3c46e', '#ffd98e', '#ffeab0')} ); c = mix( c, ${R3('#fff6cc')}, t.g ); c = mix( c, ${R3('#b87a48')}, t.r * 0.75 );
          }
          ${B3 ? SON3 : IKI ? `if ( i != 1 && i != 2 ) c *= mix( vec3( 1.0 ), vec3( 0.74, 0.72, 0.90 ), smoothstep( 936.0, 954.0, vUz.y ) ); // zirve meydanı: ay ışığında Feza öne çıksın
          if ( i == 1 ) { c *= vPc; if ( vUz.y > 860.0 ) { float kr = g2.g * 0.62 + g.g * 0.38 + 0.10 * smoothstep( 4.0, 13.0, abs( vP.x ) ), ke = mix( 0.80, 0.545, smoothstep( 862.0, 935.0, vUz.y ) ); c = mix( c, ${R3('#a9b8e6')}, kes( ke - 0.012, kr ) ); c = mix( c, mix( vec3( 0.90, 0.94, 1.0 ), vec3( 0.66, 0.70, 0.98 ), smoothstep( 925.0, 950.0, vUz.y ) ), kes( ke, kr ) ); } float yb = pen4( 50.0, 66.0, 196.0, 214.0, vUz.y ) + 0.55 * smoothstep( 930.0, 950.0, vUz.y ); if ( yb > 0.0 ) { vec4 cb = texture2D( uDVDoku, vD.xz * 0.62 ); vec3 cr2 = mix( ${R3('#ff8fc0')}, ${R3('#ffe45c')}, step( 0.5, g2.r ) ); cr2 = mix( cr2, ${R3('#ffffff')}, step( 0.55, g2.b ) ); c = mix( c, cr2, kes( 0.60, cb.g ) * kes( 0.52, g.g * 0.6 + g2.g * 0.4 ) * step( 0.5, yb + 0.2 * g.r ) ); } } else if ( i == 2 ) { c *= vPk; float kny = pen4( 286.0, 294.0, 346.0, 354.0, vUz.y ); if ( kny > 0.0 ) { float kt = vD.y * 0.36 + 0.5 * sin( vUz.y * 0.23 ) + 0.28 * sin( vUz.y * 0.61 + vD.y * 0.3 ) + 0.1 * sin( vUz.y * 1.7 ) + 0.25 * sin( vD.x * 0.19 ), kf = fract( kt * 0.5 ); vec3 kr = mix( ${R3('#e8955a')}, ${R3('#f6c98a')}, kes( 0.42, kf ) ); kr = mix( kr, ${R3('#c96a4a')}, kes( 0.74, kf ) ); c = mix( c, kr * ( 0.45 + 0.62 * smoothstep( 0.05, 0.45, dot( c, vec3( 0.33 ) ) ) ), 0.62 * kny ); } c = mix( c, vec3( 0.93, 0.95, 1.0 ), kes( 0.52, smoothstep( 0.55, 0.9, zNd.y ) * 0.6 + g.g * 0.5 ) * smoothstep( 846.0, 900.0, vUz.y ) ); }` : `if ( i == 1 ) { // 1. bölüm: her yerin kendi renginde kır çiçeği serpintisi (çizim eklemez)
            float mz = vUz.y, cy = smoothstep( 362.0, 378.0, mz ) * ( 1.0 - smoothstep( 442.0, 458.0, mz ) ); c *= mix( vec3( 1.0 ), vec3( 0.73, 0.91, 1.04 ), cy ); float yb = 0.42 + 0.5 * cy + 0.16 * smoothstep( 652.0, 670.0, mz );
            vec4 cb = texture2D( uDVDoku, vD.xz * 0.62 );
            vec3 c1 = mix( mix( ${R3('#ff8fc0')}, ${R3('#c9a2ff')}, cy ), ${R3('#5fc4ff')}, smoothstep( 450.0, 470.0, mz ) ); c1 = mix( c1, ${R3('#ff8a5c')}, smoothstep( 648.0, 668.0, mz ) );
            vec3 cr2 = mix( c1, ${R3('#ffe45c')}, step( 0.56, g2.r ) ); cr2 = mix( cr2, ${R3('#ffffff')}, step( 0.60, g2.b ) );
            c = mix( c, cr2, kes( 0.60, cb.g ) * kes( 0.52, g.g * 0.6 + g2.g * 0.4 ) * step( 0.5, yb + 0.22 * g.r ) * smoothstep( 0.72, 0.86, zNd.y ) );
          }`}
          return c;
        }
        void zemin( inout vec3 renk ) {
          vec4 g2 = texture2D( uDVDoku, vD.xz * 0.0083 );
          vec4 g = texture2D( uDVDoku, vD.xz * 0.071 + 0.3 );
          zNd = normalize( vNd ); renk = vec3( 0.0 );
          float ort = smoothstep( 0.70, 0.95, vB.w + ( g.r - 0.5 ) * 0.25 );
          float ob = ( g.r - 0.5 ) * 0.55 + ( g.g - 0.5 ) * 0.3;
          float w[ 6 ]; w[ 0 ] = 0.0; w[ 1 ] = vA.x + vA.y; w[ 2 ] = vA.z; w[ 3 ] = vA.w; w[ 4 ] = vB.x; w[ 5 ] = vB.y;
          w[ 2 ] = max( 0.0, w[ 2 ] - ob * 2.5 * w[ 2 ] * ( 1.0 - w[ 2 ] ) ); w[ 4 ] = max( 0.0, w[ 4 ] + ob * 1.5 * w[ 4 ] * ( 1.0 - w[ 4 ] ) ); w[ 3 ] = max( 0.0, w[ 3 ] + ob * 1.5 * w[ 3 ] * ( 1.0 - w[ 3 ] ) );
          ${IKI ? '' : `if ( w[ 4 ] > 0.01 && w[ 4 ] < 0.99 && ( vUz.y < 583.0 || vUz.y > 647.0 ) ) w[ 4 ] = max( 0.0, w[ 4 ] + ( texture2D( uDVDoku, vec2( ( vP.x + sin( vUz.y * 0.23 ) * 0.22 ) * 0.21 + 0.3, vUz.y * 0.03 ) ).g - 0.5 ) * 5.5 * ( 1.0 - smoothstep( 3.5, 7.0, abs( vP.x ) ) ) * w[ 4 ] * ( 1.0 - w[ 4 ] ) ); // kaydırağın iki ucunda çamur yola dil dil karışır
          `}int i1 = 1, i2 = 2; float w1 = -1.0, w2 = -1.0;
          for ( int i = 1; i < 6; i ++ ) { float v = w[ i ]; if ( v > w1 ) { w2 = w1; i2 = i1; w1 = v; i1 = i; } else if ( v > w2 ) { w2 = v; i2 = i; } }
          float d = w1 - w2, fd = fwidth( d ) + 1e-4, px = d / fd;
          renk = katman( i1, g, g2 );
          float var2 = step( 0.04, w2 );
          if ( var2 > 0.0 && px < 5.0 ) {                                        // iki yüzey arası: keskin sınır + mürekkep çizgisi
            renk = mix( katman( i2, g, g2 ), renk, clamp( 0.5 + px * 0.6, 0.0, 1.0 ) );
            float kal = 1.0 + 2.0 * smoothstep( 0.3, 0.75, g.g );
            renk = mix( renk, ${R3('#2a1c30')}, ( 1.0 - smoothstep( kal - 0.8, kal + 0.6, px ) ) * step( 0.1, w2 ) * 0.85 );
          }
          /* --- YOL: açık sıcak toprak, mürekkepli net kenar --- */
          float yw = ( 2.35 + ( g2.g - 0.5 ) * 0.9 + ( g.r - 0.5 ) * 0.45 ) * ${B3 ? `yol3( vUz.y )` : IKI ? `yolVar( vUz.y )` : `( 1.0 - smoothstep( 742.0, 766.0, vUz.y ) )`};
          if ( ( i1 == 1 || i1 == 3 || i1 == 5${B3 ? ' || i1 == 2' : ''} ) && yw > 0.05 ) {                    // çakıllı kıyıda da yol sürer
            float sd = abs( vP.x + ( g.g - 0.5 ) * 0.5 ) - yw, fs = fwidth( sd ) + 1e-4;
            float ic = 1.0 - smoothstep( - fs, fs, sd );
            if ( sd < 0.8 ) {
              vec4 t = texture( tR, vec3( vec2( vP.x, vUz.y ) * 0.21, 0.0 ) );
              /* kenara çim tutamları: sivri diller yolun içine uzanır */
              float dis = abs( fract( vUz.y * 1.9 + g.r * 2.0 ) - 0.5 ) * 2.0;
              float sq = sd + ( 1.0 - dis ) * ( 1.0 - dis ) * 0.34 * smoothstep( 0.38, 0.62, g.g ) - 0.05;
              float fq = fwidth( sq ) + 1e-4;
              ic = 1.0 - smoothstep( - fq, fq, sq ); float ucu = 1.0;   // ucu: 3. bölümde yolun iki ucu taşa benek benek karışır
              ${B3 ? 'if ( vUz.y > 170.0 ) { float so = vUz.y < 300.0 ? 1.0 - smoothstep( 176.0, 210.0, vUz.y ) : vUz.y < 600.0 ? smoothstep( 350.0, 378.0, vUz.y ) : 9.0 * ( 1.0 - smoothstep( 794.0, 803.0, vUz.y ) ); ucu = kes( 0.5, ( so - 0.5 ) * 1.7 + 0.5 + ( g.r - 0.5 ) * 1.4 + ( texture2D( uDVDoku, vD.xz * 0.31 ).g - 0.5 ) * 0.9 - 0.10 * abs( vP.x ) * ( 1.0 - so ) ); ic *= ucu; }' : ''}
              vec3 y = ${R3('#f2c67e')};
              y = mix( y, ${R3('#f9d696')}, kes( 0.57, g2.r * 0.5 + min( t.b, 0.66 ) * 0.5 ) );
              y = mix( y, ${R3('#e9b470')}, 1.0 - kes( 0.43, min( t.b, 0.66 ) ) );
              y = mix( y, ${R3('#e3aa66')}, smoothstep( -0.95, -0.1, sq ) * 0.85 );                        // yumuşak kenar tonu
              y = mix( y, ${R3('#fbdc9e')}, 1.0 - smoothstep( 0.1, 0.9, abs( vP.x ) + ( g.r - 0.5 ) * 0.5 ) );   // ortada aşınmış açık şerit
              float yp = smoothstep( 0.82, 0.90, t.b );                                                    // düşmüş yapraklar
              vec3 yr = mix( ${R3('#8fc33e')}, ${R3('#f08a32')}, step( 0.48, g.r ) ); yr = mix( yr, ${R3('#ffd04a')}, step( 0.56, g.g ) );
              y = mix( y, ${R3('#fff0c4')}, t.g * 0.85 ); y = mix( y, yr, yp ); y = mix( y, ${R3('#8a5232')}, t.r * 0.7 );
              /* küçük üç parmaklı dinozor izleri: bölüm bölüm, sağlı sollu */
              float no = floor( vUz.y / 1.7 ), yan = mod( no, 2.0 ) * 2.0 - 1.0;
              if ( fract( no * 0.0917 ) < 0.42 ) {
                vec2 q = vec2( vP.x - 0.75 - yan * 0.17, ( vUz.y - ( no + 0.5 ) * 1.7 ) );
                float iz = ayak( q, 0.19 );
                y = mix( y, ${R3('#fde0a6')}, 1.0 - kes( 0.0, ayak( q + vec2( 0.0, 0.045 ), 0.19 ) ) );
                y = mix( y, ${R3('#cf9255')}, 1.0 - kes( 0.0, iz ) );
              }
              float dis_ot = ucu * ( 1.0 - ic ) * ( 1.0 - kes( 0.5, sq + ( g.r - 0.5 ) * 0.4 ) );
              renk = mix( renk, i1 == 1 ? ${R3('#b4e256')} : ${B3 ? R3('#c08a80') : R3('#ffe7a8')}, dis_ot * 0.85 );   // yol kıyısında açık ot / açık kum
              ${B3 ? 'y *= mix( vec3( 1.0 ), mix( vec3( 0.80, 0.70, 0.80 ), vec3( 0.90, 0.72, 0.72 ), smoothstep( 600.0, 680.0, vUz.y ) ), smoothstep( 350.0, 372.0, vUz.y ) );' : ''} renk = mix( renk, y, ic );
              float lw = 0.045 * smoothstep( 0.46, 0.66, g.b + ( g.g - 0.5 ) * 0.6 );              // ince, kesik kesik mürekkep
              float cz = clamp( ( lw - abs( sq ) ) / fq + 0.5, 0.0, 1.0 ) * step( 0.004, lw ) * ucu;
              renk = mix( renk, i1 == 1 ? ${R3('#6a5a2a')} : ${R3('#8a5a38')}, cz * 0.9 );
              zYol = max( zYol, ic * ( 1.0 - cz ) );
            }
          }
          /* --- DEV AYAK İZLERİ: çukur gibi (üst kenarda gölge, altta ışık), basılınca renkli halka --- */
          ${IKI ? '' : `
          if ( vUz.y > 45.0 && vUz.y < 86.0 ) {
            for ( int i = 0; i < 7; i ++ ) {
              vec4 z = uIz[ i ]; vec2 q = vec2( vD.x - z.x, z.y - vD.z ); float uz2 = dot( q, q ); if ( uz2 > z.z * z.z * 3.6 ) continue;
              float a = ayak( q, z.z ), fa = fwidth( a ) + 1e-4;
              renk = mix( renk, ${R3('#ffe6ac')}, ( 1.0 - smoothstep( 0.03, 0.14, abs( a - 0.14 ) ) ) * 0.85 );   // kabaran toprak
              float ic = 1.0 - smoothstep( - fa, fa, a );
              vec3 c = mix( ${R3('#cf8c4c')}, ${R3('#b0703a')}, 1.0 - kes( 0.0, ayak( q + vec2( 0.0, 0.17 ), z.z * 0.96 ) ) );   // uzak duvar gölgede
              c = mix( c, ${R3('#e3a660')}, kes( 0.0, ayak( q - vec2( 0.0, 0.12 ), z.z * 0.96 ) ) );       // yakın duvar ışıkta
              renk = mix( renk, c, ic );
              renk = mix( renk, ${R3('#8a5030')}, clamp( ( 0.028 - abs( a ) ) / fa + 0.5, 0.0, 1.0 ) * 0.85 );
              zYol = max( zYol, ic );
              float p = uIzR[ i ].w;                                                                     // 1 → 0 sönen parlama
              if ( p > 0.0 ) {
                float e = a - ( 1.0 - p ) * 0.75; float h = 1.0 - smoothstep( 0.06, 0.12, abs( e ) );
                renk = mix( renk, uIzR[ i ].rgb, max( h, ic * 0.6 ) * p ); zYol = max( zYol, max( h, ic ) * p * 3.0 );
              }
            }
          }
`}
          /* --- ÇAMUR/SU KAYDIRAĞI: parlak ıslak oluk, ortada akış çizgileri, kenarda turkuaz su ve köpük --- */
          float kk = ${IKI ? '0.0 * ' : ''}smoothstep( 574.0, 579.0, vUz.y ) * ( 1.0 - smoothstep( 649.0, 655.0, vUz.y ) ), kayar = 0.0;
          ${IKI ? '' : `if ( kk > 0.01 ) {
            float s = vP.x + sin( vUz.y * 0.23 ) * 0.22, H = vP.y + 0.35, u = abs( s ) - H, uc = min( vUz.y - 574.0, 655.5 - vUz.y ), tp = smoothstep( 0.6, 8.0, uc ), ka = step( 0.1 - 0.75 * tp, u ); // ağızda kenar şeritleri incelip sivrilir, çamur yola dil dil karışır
            float agiz = uc - 0.4 - 2.6 * texture2D( uDVDoku, vec2( s * 0.21 + 0.3, vUz.y * 0.03 ) ).g - 0.12 * abs( s );
            if ( u < 0.1 + 0.75 * tp && agiz > 0.0 ) {
              float f = texture2D( uDVDoku, vec2( s * 0.34 + 0.13, ( vUz.y - dvZaman * 5.0 ) * 0.022 ) ).g;
              float f2 = texture2D( uDVDoku, vec2( s * 0.55 + 0.61, ( vUz.y - dvZaman * 8.0 ) * 0.045 ) ).r;
              float n = texture2D( uDVDoku, vec2( s * 0.3 + 0.4, ( vUz.y - dvZaman * 3.5 ) * 0.16 ) ).g;
              float det = 1.0 - smoothstep( 0.05, 0.2, fwidth( vUz.y ) );                           // uzakta ince çizgiler söner: titreme olmaz
              vec3 c = ${R3('#e07c34')};
              c = mix( c, ${R3('#c25e2a')}, kes( -1.15 + ( n - 0.5 ) * 0.6, u ) );                 // kenara doğru koyu: oluk çukur görünür
              c = mix( c, ${R3('#f59a48')}, kes( 0.55, f ) );
              c = mix( c, ${R3('#8c3a22')}, ( 1.0 - kes( 0.012, abs( f - 0.43 ) ) ) * det );                 // mürekkep akış çizgisi
              c = mix( c, ${R3('#ffc878')}, kes( 0.66, f2 ) * ( 0.35 + 0.65 * det ) );
              c = mix( c, ${R3('#fff4d8')}, kes( 0.76, f2 ) * det );                                      // ıslak ışık lekeleri
              float v = u + ( n - 0.5 ) * 0.4; vec3 cIc = c;
              c = mix( c, ${R3('#48d2d6')}, kes( -0.48, v ) );                                       // kenar suyu
              c = mix( c, vec3( 0.92, 0.98, 1.0 ), 1.0 - kes( 0.075, abs( v + 0.48 ) ) );
              c = mix( c, vec3( 0.92, 0.98, 1.0 ), kes( -0.14, u + ( f2 - 0.5 ) * 0.35 ) );
              c = mix( c, ${R3('#b05a2c')}, kes( 0.07, u ) );                                        // çamur dudak
              c = mix( c, ${R3('#ee9c58')}, kes( 0.22, u ) * ( 1.0 - kes( 0.45, u + ( n - 0.5 ) * 0.3 ) ) );
              c = mix( c, ${R3('#3a1a22')}, 1.0 - kes( 0.075, abs( u - 0.05 ) ) );
              c = mix( c, ${R3('#3a1a22')}, 1.0 - kes( 0.07, abs( u - 0.77 ) ) );
              /* sıçrama kenarı: dudağın üstünde akan köpük dilleri ve damlalar */
              float sy = ( vUz.y - dvZaman * 4.0 ) * 0.62 + step( 0.0, s ) * 0.37, sh = fract( sin( floor( sy ) * 12.99 ) * 43758.55 ), sf = fract( sy ) - 0.5;
              float dil = u - 0.04 - 0.34 * sh * max( 0.0, 1.0 - sf * sf * 7.0 );
              c = mix( c, vec3( 0.93, 0.99, 1.0 ), ( 1.0 - kes( 0.0, dil ) ) * step( -0.05, u ) );
              float dm = length( vec2( u - 0.55 - 0.2 * sh, sf / 0.62 * 0.9 ) ) - 0.07 - 0.07 * sh;
              c = mix( c, vec3( 0.90, 0.98, 1.0 ), ( 1.0 - kes( 0.0, dm ) ) * step( 0.35, sh ) * det );
              c = mix( c, ${R3('#3a1a22')}, clamp( ( 0.025 - abs( dm ) ) / ( fwidth( dm ) + 1e-4 ) + 0.5, 0.0, 1.0 ) * step( 0.35, sh ) * det );
              c = mix( cIc, c, ka ); c = mix( c, ${R3('#8c3a22')}, 1.0 - kes( 0.09, agiz ) );
              renk = c; kayar = kk; zYol = max( zYol, kk );
            }
          }
          if ( vUz.y > 170.0 && vUz.y < 270.0 ) {   // çamur birikintisi: tombul kıyı, ıslak parlaklık, patlayan baloncuklar
            for ( int i = 0; i < 2; i ++ ) {
              vec2 q = vD.xz - uCam[ i ].xy; float R = uCam[ i ].z; if ( dot( q, q ) > R * R * 2.6 ) continue;
              float an = atan( q.y, q.x ), L = length( q ) - R * ( 1.02 + 0.11 * sin( an * 3.0 + float( i ) ) + 0.07 * sin( an * 5.0 + 2.0 ) );
              renk = mix( renk, ${R3('#d99a5c')}, 1.0 - kes( 0.32, L ) );                             // ıslanmış toprak
              float ic = 1.0 - kes( 0.0, L );
              vec3 c = ${R3('#b96c38')};
              c = mix( c, ${R3('#8e4a2a')}, kes( -0.38, L + q.y * 0.18 ) * ( 1.0 - kes( 0.1, q.y ) ) );      // uzak kıyı gölgesi: çukur
              c = mix( c, ${R3('#d88a4c')}, 1.0 - kes( 0.0, length( ( q - vec2( 0.15, 0.25 ) * R ) * vec2( 1.0, 1.5 ) ) - R * 0.55 ) );
              float p1 = length( ( q - vec2( 0.3, 0.3 ) * R ) * vec2( 1.0, 2.6 ) ) - R * 0.26, p2 = length( q - vec2( 0.62, 0.12 ) * R ) - R * 0.06;
              c = mix( c, ${R3('#ffe2b8')}, 1.0 - kes( 0.0, min( p1, p2 ) ) );
              for ( int k = 0; k < 3; k ++ ) {
                float kf = float( k ), t = fract( dvZaman * 0.45 + kf * 0.37 ); vec2 bm = vec2( cos( kf * 2.4 + 1.0 ), sin( kf * 2.4 + 1.0 ) ) * R * 0.45;
                float bl = length( q - bm ) - ( 0.08 + 0.2 * t );
                c = mix( c, ${R3('#5e2e1e')}, clamp( ( 0.03 - abs( bl ) ) / ( fwidth( bl ) + 1e-4 ) + 0.5, 0.0, 1.0 ) * ( 1.0 - smoothstep( 0.8, 1.0, t ) ) );
                c = mix( c, ${R3('#ffd9a8')}, ( 1.0 - kes( 0.0, length( q - bm - vec2( -0.05, 0.05 ) ) - 0.04 - 0.03 * t ) ) * ( 1.0 - smoothstep( 0.8, 1.0, t ) ) );
              }
              renk = mix( renk, c, ic );
              renk = mix( renk, ${R3('#5e3220')}, clamp( ( 0.04 - abs( L ) ) / ( fwidth( L ) + 1e-4 ) + 0.5, 0.0, 1.0 ) );
              zYol = max( zYol, ic * 0.6 );
            }
          }
`}
          ${IKI && !B3 ? `/* büyük uçurumlar: tekrarsız boyanmış katlar, bloklar, oyuklar ve kenarlardan sarkan sarmaşık */
          float ud = max( pen4( 574.0, 579.0, 612.0, 640.0, vUz.y ), pen4( 470.0, 500.0, 612.0, 640.0, vUz.y ) * smoothstep( 34.0, 46.0, abs( vP.x ) ) ) + max( pen4( 744.0, 752.0, 779.0, 784.0, vUz.y ), pen4( 744.0, 752.0, 990.0, 1020.0, vUz.y ) * smoothstep( 40.0, 85.0, length( vD - cameraPosition ) ) ); ud *= ( 1.0 - smoothstep( 0.60, 0.78, zNd.y ) ) * step( 0.2, vA.z );
          if ( ud > 0.01 ) {
            float x0 = vD.x, x = vUz.y < 576.0 || abs( vNd.x ) > abs( vNd.z ) && vUz.y > 784.0 ? vD.x + vD.z : vD.x + 0.25 * vD.z, y = vD.y;   // yan yüz z boyunca, ön yüz x boyunca
            vec4 n1 = texture2D( uDVDoku, vec2( x * 0.0113, y * 0.0171 ) + 0.21 ), n2 = texture2D( uDVDoku, vec2( x * 0.047, y * 0.039 ) + 0.57 );
            float S = y * 0.075 + 0.42 * sin( x0 * 0.047 + 1.0 ) + 0.2 * sin( x0 * 0.123 + y * 0.03 ) + 0.45 * sin( y * 0.085 + x0 * 0.013 ) + ( n2.g - 0.5 ) * 0.34, k = floor( S ), f = fract( S ), rk = fract( sin( k * 12.99 + 4.1 ) * 43758.55 );
            vec3 dv = rk < 0.3 ? ${R3('#9a84c0')} : rk < 0.55 ? ${R3('#b893c4')} : rk < 0.8 ? ${R3('#8f90c4')} : ${R3('#cc9cb8')};
            dv = mix( dv, dv * vec3( 1.22, 1.12, 1.08 ), kes( 0.53, n1.g ) ); dv = mix( dv, dv * vec3( 0.74, 0.76, 0.90 ), kes( 0.54, n1.r ) );
            float en = 9.0 + 13.0 * rk, bx = ( x + rk * 37.0 + ( n2.r - 0.5 ) * 9.0 + 1.6 * sin( y * 0.21 + k ) ) / en, bi = floor( bx ), bf = fract( bx ), rb = fract( sin( bi * 78.23 + k * 37.7 ) * 43758.55 ), pw = fwidth( x ) + fwidth( y );   // her katta eni ayrı bloklar
            dv *= 0.90 + 0.20 * rb; dv = mix( dv, dv * 1.22, 1.0 - kes( 0.20, bf ) ); dv = mix( dv, dv * vec3( 0.66, 0.66, 0.84 ), kes( 0.80 - 0.12 * rb, bf ) );   // bloğun ışıklı ve gölgeli yanı
            float ct = min( bf, 1.0 - bf ) * en; dv = mix( dv, ${R3('#2e2458')}, ( 1.0 - smoothstep( 0.10, 0.16 + pw, ct ) ) * 0.6 * step( 0.4, rb ) );
            dv *= 0.78 + 0.34 * smoothstep( 0.0, 0.75, f ); dv = mix( dv, ${R3('#352a66')}, ( 1.0 - kes( 0.13 + 0.10 * rb, f ) ) * 0.72 );   // üst katın dibindeki gölge
            dv = mix( dv, ${R3('#d8c4ec')}, kes( 0.90 - 0.05 * rb, f ) * 0.72 );   // ay ışığı alan çıkıntı
            float yk = clamp( 0.5 + zNd.x * 1.1, 0.0, 1.0 ); dv *= mix( vec3( 0.66, 0.68, 0.88 ), vec3( 1.22, 1.12, 1.08 ), smoothstep( 0.30, 0.70, yk ) );   // payandaların bir yanı ışıkta, bir yanı gölgede
            float ox = x / 19.0 + k * 0.37, oi = floor( ox ), ro = fract( sin( oi * 45.3 + k * 91.7 ) * 43758.55 ); vec2 oq = vec2( ( fract( ox ) - 0.5 ) * 19.0, ( f - 0.40 ) * 11.8 ) / vec2( 3.0 + 3.4 * ro, 2.2 + 2.2 * ro ); float ol = length( oq ) + ( n2.g - 0.5 ) * 1.3;   // oyuklar
            if ( fract( ro * 7.3 ) < 0.17 ) { dv = mix( dv, ${R3('#c9b2e6')}, ( 1.0 - kes( 1.14, ol ) ) * step( oq.y, 0.1 ) * 0.7 ); dv = mix( dv, mix( ${R3('#241c4c')}, ${R3('#4a3a80')}, smoothstep( 0.2, -0.9, oq.y ) ), 1.0 - kes( 1.0, ol ) ); }
            float so = x / 7.5 + rk * 9.0, si2 = floor( so ), sr = fract( sin( si2 * 31.7 + k * 57.3 ) * 43758.55 ), sg = abs( fract( so ) - 0.5 ) * 2.0, sl = step( sr, 0.34 ) * ( ( 1.0 - sg * sg ) * ( 3.0 + 26.0 * sr ) + ( n2.b - 0.5 ) * 9.0 + 1.1 * sin( x * 2.1 + k ) - 1.0 ), sd = ( 1.0 - f ) * 11.8;   // sarkan bitki: çıkıntıdan aşağı dil dil
            float sv = kes( 0.0, sl - sd ) * step( 0.6, sl ); vec3 yr = mix( ${R3('#2f8a68')}, ${R3('#7cc65a')}, kes( 0.51, texture2D( uDVDoku, vec2( x * 0.075, y * 0.05 ) ).g ) ); yr = mix( yr, ${R3('#1d5a5c')}, smoothstep( 0.3, 1.0, sd / max( sl, 0.6 ) ) * 0.6 );
            dv = mix( dv, ${R3('#2a2050')}, kes( 0.0, sl - sd + 0.9 ) * step( 0.6, sl ) * 0.6 ); dv = mix( dv, yr, sv );
            dv = mix( dv, ${R3('#a48cc6')}, 0.30 * smoothstep( 60.0, 180.0, length( vD - cameraPosition ) ) );   // uzakta karşıtlık yumuşar: Feza öne çıkar
            renk = mix( renk, dv, ud );
          }` : ''}
          /* ıslak: düz morumsu ton; akan çamur: hareketli açık şeritler */
          ${B3 ? `if ( vUz.y > 788.0 && vUz.y < 872.0 && abs( vP.x ) < 24.0 && zNd.y > 0.6 ) {   // zirve terası: sıcak renkli iri yassı taşlar, aralarında seyrek çiçek
            float mv = ( smoothstep( 790.0, 803.0, vUz.y ) * ( 1.0 - smoothstep( 860.0, 871.0, vUz.y ) ) ) * ( 1.0 - smoothstep( 14.0, 20.0, abs( vP.x ) ) );
            vec2 tp = vD.xz * 0.40 + ( vec2( g.r, g.b ) - 0.5 ) * 0.9, ti = floor( tp ), tf = fract( tp ); float t1 = 9.0, t2 = 9.0; vec2 tc = vec2( 0.0 );
            for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) { vec2 o = vec2( float( x ), float( y ) ), h = fract( sin( vec2( dot( ti + o, vec2( 127.1, 311.7 ) ), dot( ti + o, vec2( 269.5, 183.3 ) ) ) ) * 43758.55 ); float u = length( o + 0.18 + 0.64 * h - tf ); if ( u < t1 ) { t2 = t1; t1 = u; tc = h; } else if ( u < t2 ) t2 = u; }
            float te = t2 - t1, tw = fwidth( tp.x ) + fwidth( tp.y ), tk = smoothstep( 0.02 - tw * 0.4, 0.05 + tw, te - 0.05 * g.g );
            vec3 ts = tc.x < 0.30 ? ${R3('#d9a894')} : tc.x < 0.55 ? ${R3('#c792a0')} : tc.x < 0.78 ? ${R3('#b48db0')} : tc.x < 0.92 ? ${R3('#e6bf98')} : ${R3('#8fb6bc')};
            ts *= 0.93 + 0.14 * tc.y; ts = mix( ts, ts * 1.13, kes( 0.52, g.g ) ); ts = mix( ts, ts * 1.2, ( 1.0 - smoothstep( 0.0, 0.05 + tw, abs( te - 0.16 ) ) ) * 0.5 );
            vec3 ar = mix( ${R3('#7d5a80')}, ${R3('#8cb468')}, kes( 0.54, g2.g * 0.6 + g.g * 0.4 ) ); ts = mix( ar, ts, tk );
            float ck = texture2D( uDVDoku, vD.xz * 0.62 ).g, cv = kes( 0.61, ck ) * kes( 0.555, g2.r * 0.55 + g.g * 0.45 ); vec3 cr3 = mix( ${R3('#ff9a8a')}, ${R3('#ffe070')}, step( 0.5, g.r ) ); cr3 = mix( cr3, ${R3('#fff6ee')}, step( 0.54, g2.b ) ); ts = mix( ts, cr3, cv );
            ts = mix( ts, ${R3('#c79aa4')}, 0.28 ); float od = mv - 0.9 * smoothstep( 0.50, 0.60, g2.g * 0.65 + g.b * 0.35 ) * smoothstep( 2.5, 7.0, abs( vP.x ) );   // öbek öbek: yanlarda toprak ve çiçek görünür
            renk = mix( renk, ts, kes( 0.5, od + ( g.r - 0.5 ) * 0.22 + ( tc.y - 0.5 ) * 0.7 ) * 0.88 ); }   
          if ( vB.z > 0.01 && vUz.y < 700.0 ) { float yn = smoothstep( 4.5, 8.0, abs( vP.x ) ), ki = vB.z + ( g.r - 0.5 ) * 0.22 * ( 0.3 + 0.7 * yn ), nb = 0.94 + 0.06 * sin( dvZaman * 0.9 + vD.x * 0.12 );   // korun sıcak ışığı kıyıyı yumuşak boyar
            renk = mix( renk, renk * vec3( 0.80, 0.62, 0.72 ), kes( 0.45, ki ) * 0.6 ); renk = mix( renk, renk * vec3( 1.5, 1.05, 0.85 ) + vec3( 0.07, 0.018, 0.0 ), smoothstep( 0.55, 1.05, vB.z ) * 0.75 * nb ); { float kb = smoothstep( 0.70, 1.0, ki ) * ( 1.0 - yn ); renk = mix( renk, vec3( 1.0, 0.47, 0.16 ), kb * 0.62 * nb ); zYol = max( zYol, kb * 0.9 * nb ); }   // yolda: iki ağız uzaktan da turuncu parlar
           
            /* yarığın duvarı: katman katman temiz kaya, kora doğru aşağıdan yukarı ısınır */
            vec4 t2 = texture( tR, vec3( zNd.y < 0.72 ? vec2( vD.x + vD.z * 0.4, vD.y ) * 0.16 : vD.xz * 0.11, 2.0 ) ); float dk = 1.0 - smoothstep( 0.60, 0.86, zNd.y ), is = 1.0 - smoothstep( ${Y.KOR.y.toFixed(1)}, ${(Y.KOR.y + 2.3).toFixed(1)} + 0.9 * yn, vD.y + ( g.r - 0.5 ) * 0.7 ), kt2 = vD.y * mix( 1.0, 0.42, yn ) + 3.2 * texture2D( uDVDoku, vec2( vD.x + vD.z, vD.y * 0.6 ) * 0.013 ).g + 0.25 * sin( vD.x * 0.31 + vD.z * 0.17 );
            vec3 dv = mix( ${R3('#6b4560')}, ${R3('#85546a')}, kes( 0.5, fract( kt2 ) ) ); dv = mix( dv, ${R3('#9c6472')}, t2.g * 0.7 ); dv = mix( dv, ${R3('#3c2440')}, t2.r * 0.7 );
            dv = mix( dv, ${R3('#e8683a')}, smoothstep( 0.15, 0.75, is ) * 0.72 ); dv = mix( dv, ${R3('#ffb24e')}, smoothstep( 0.72, 1.0, is ) * 0.8 );
            renk = mix( renk, dv, dk * kes( 0.5, vB.z ) ); zYol = max( zYol, max( smoothstep( 0.5, 1.0, vB.z ) * 0.35 * nb, dk * is * 2.6 * nb ) );
            float cz = kes( 0.56, t2.r + 0.25 * ki ) * step( 0.62, ki ) * yn * smoothstep( 0.72, 0.80, zNd.y ); renk = mix( renk, vec3( 1.0, 0.42, 0.08 ), cz * nb * 0.85 ); zYol = max( zYol, cz * 3.0 ); }` : `float isl = kes( 0.42, vB.z + ( g.r - 0.5 ) * 0.3 ) * ( 1.0 - kayar );
          renk *= mix( vec3( 1.0 ), vec3( 0.74, 0.70, 0.82 ), isl );`}
          if ( ${B3 ? 'false && ' : ''}vB.x * vB.z > 0.3 && kayar < 0.5 ) {
            vec2 q = vec2( vUz.x * 0.42, vUz.y * 0.07 - dvZaman * 0.17 ); float f = texture2D( uDVDoku, q ).g;
            float s1 = 1.0 - kes( 0.012, abs( f - 0.58 ) );
            renk = mix( renk, ${R3('#eab47c')}, s1 * smoothstep( 0.35, 0.6, vB.x * vB.z ) );
          }
          if ( ${B3 ? 'false' : IKI ? `( vUz.y > 940.0 || vUz.y < 22.0 )` : `vUz.y > 748.0`} && kayar < 0.5 ) {   // yuva zemini: açık kum halkaları ve dökülmüş taç yaprakları
            vec2 q = ${IKI ? `vUz.y > 480.0 ? vec2( vD.x - ${Y.egri(966).toFixed(2)}, vD.z + 966.0 ) : vec2( vD.x - ${(Y.egri(6) - 7.5).toFixed(2)}, vD.z + 6.0 )` : `vec2( vD.x - ${(Y.egri(768)).toFixed(2)}, vD.z + 768.0 )`}; float L = length( q ) + ( g.r - 0.5 ) * 0.9;
            renk = mix( renk, ${R3('#ffeab4')}, ( 1.0 - kes( 9.5, L ) ) * 0.8 );
            renk = mix( renk, ${R3('#eeb866')}, ( 1.0 - kes( 0.16, abs( L - 9.5 ) ) ) * 0.8 );
            renk = mix( renk, ${R3('#f6d084')}, 1.0 - kes( 0.12, abs( L - 7.2 ) ) );
            ${IKI ? 'renk *= mix( vec3( 1.0 ), vec3( 0.80, 0.76, 0.97 ), smoothstep( 940.0, 952.0, vUz.y ) ); // zirve: gece moru zemin, açık renkli Feza ve yavru öne çıkar' : ''}
            vec2 h = floor( q * 1.3 ), f = fract( q * 1.3 ) - 0.5; float rs = fract( sin( dot( h, vec2( 12.99, 78.23 ) ) ) * 43758.55 );
            if ( rs < 0.22 && L < 15.0 && L > 5.0 ) {
              float co = cos( rs * 60.0 ), si = sin( rs * 60.0 ); vec2 p = mat2( co, si, -si, co ) * f;
              vec3 pc = rs < 0.07 ? ${R3('#ff8fb4')} : rs < 0.14 ? ${R3('#ffffff')} : ${R3('#b78cff')};
              renk = mix( renk, pc, 1.0 - kes( 0.0, length( p * vec2( 1.0, 2.1 ) ) - 0.2 ) );
            }
          }
          renk *= mix( vec3( 1.0 ), vec3( 0.62, 0.66, 0.90 ), kes( 0.30, vB.w + ( g.g - 0.5 ) * 0.22 ) * 0.8 * ( 1.0 - ort ) * ( 1.0 - 0.7 * kayar ) );   // düz mor-mavi gölge lekesi
          if ( ort > 0.01 && kayar < 0.5 ) { vec3 no = zNd; renk = mix( renk, ortu( vD.xz, vD.y, g2, no ).rgb, kes( 0.5, ort + ( g.b - 0.5 ) * 0.3 ) ); }
        }`)
        .replace('#include <map_fragment>', 'zemin( diffuseColor.rgb );')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor = vec3( 0.0 ); material.specularColorBlended = vec3( 0.0 );')
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( ( viewMatrix * vec4( zNd, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal;')
        .replace('#include <normal_fragment_maps>', '')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * zYol * 0.20;   // yol gölgede de açık okunsun');
    };
    return M;
  }

  /* ---------- Uçurumun altındaki ova: orman örtüsü, kıvrılan nehir, göl, bulut gölgesi ---------- */
  // nehir: (-90,-536)'dan (-0.8,-0.6) yönünde, uzadıkça açılan kıvrımlar. u: yön boyunca, dönüş: eksenden yana kayma
  function kivrim(u) { return yum(0, 110, u) * (62 + u * 0.03) * Math.sin(u * 0.0235 + 0.4); }
  /* 2. bölüm: nehir bütün haritanın yanından akar, süzülüşte tam altımızda kıvrılır; göller: x, z, yarıçap */
  function yh2(a, b, m) { return yum(a, b, m); }
  function nehirX2(m) { if (B3) return -188 + 52 * Math.sin(m * 0.0176 + 0.4) + 14 * Math.sin(m * 0.041); return -175 + 178 * yh2(470, 640, m) - 168 * yh2(735, 880, m) + (44 + 22 * yh2(900, 1100, m)) * Math.sin(m * 0.0262 + 0.2); }
  function nehirEn2(m) { return 10 + 5 * Math.sin(m * 0.037 + 1) + 3 * Math.sin(m * 0.09); }
  var GOL2 = B3 ? [[-172, -250, 44], [-150, -436, 34], [178, -735, 52], [120, -640, 0], [205, -905, 60], [-235, -890, 74], [150, -1090, 60], [-60, -1180, 70]] : [[-92, -668, 34], [96, -716, 36], [-250, -150, 62], [-262, -880, 66], [70, -1175, 78], [128, -606, 24], [-19, -745, 19]];
  function ovaSu2(x, z) { var m = -z, t = (nehirX2(m + 3) - nehirX2(m - 3)) / 6, u = Math.abs(x - nehirX2(m)) / Math.sqrt(1 + t * t) - nehirEn2(m); GOL2.forEach(function (g) { u = Math.min(u, Math.hypot(x - g[0], (z - g[1]) * 1.15) - g[2]); }); return u; }
  var KIVRIM2 = `
    float nehirX2( float m ) { ${B3 ? 'return -188.0 + 52.0 * sin( m * 0.0176 + 0.4 ) + 14.0 * sin( m * 0.041 );' : ''} return -175.0 + 178.0 * smoothstep( 470.0, 640.0, m ) - 168.0 * smoothstep( 735.0, 880.0, m ) + ( 44.0 + 22.0 * smoothstep( 900.0, 1100.0, m ) ) * sin( m * 0.0262 + 0.2 ); }
    float ovaSu2( vec2 p, vec4 g ) { float m = - p.y, t = ( nehirX2( m + 3.0 ) - nehirX2( m - 3.0 ) ) / 6.0;
      float u = abs( p.x - nehirX2( m ) + ( g.b - 0.5 ) * 9.0 ) / sqrt( 1.0 + t * t ) - 10.0 - 5.0 * sin( m * 0.037 + 1.0 ) - 3.0 * sin( m * 0.09 ), k = ( g.r - 0.5 ) * 44.0 + ( g.g - 0.5 ) * 16.0;
      ` + GOL2.map(function (g) { return 'u = min( u, length( ( p - vec2( ' + g[0].toFixed(1) + ', ' + g[1].toFixed(1) + ' ) ) * vec2( 1.0, 1.15 ) ) - ' + g[2].toFixed(1) + ' + k );'; }).join(' ') + ` return u; }`;
  var KIVRIM = `
    float nehirU( vec2 p ) { return dot( p - vec2( -90.0, -536.0 ), vec2( -0.8, -0.6 ) ); }
    float nehir( vec2 p, float bz ) { float u = nehirU( p ), v = dot( p - vec2( -90.0, -536.0 ), vec2( 0.6, -0.8 ) ), s = smoothstep( 0.0, 110.0, u ), g = s * ( 62.0 + u * 0.03 ), f = u * 0.0235 + 0.4, e = g * 0.0235 * cos( f );
      return max( abs( v - g * sin( f ) + bz * 14.0 ) / sqrt( 1.0 + e * e ) - 8.0 - clamp( u, 0.0, 700.0 ) * 0.022 - 16.0 * exp( - ( u - 330.0 ) * ( u - 330.0 ) / 3600.0 ), - u - 20.0 ); }`;
  function ovaKur(tx) {
    var g = new THREE.PlaneGeometry(1, 1, 36, 48), p = g.attributes.position, i, x0 = -640, x1 = 700, z0 = 420, z1 = -1380;
    for (i = 0; i < p.count; i++) { var x = kar(x0, x1, p.getX(i) + 0.5), z = kar(z0, z1, p.getY(i) + 0.5); p.setXYZ(i, x, OVA + Math.sin(x * 0.02 + z * 0.013) * 1.5 - 1.5, z); }
    g.computeVertexNormals(); g.deleteAttribute('uv');
    var M = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }); M.name = 'ova'; M.userData.dv = { lekesiz: true };
    M.onBeforeCompile = function (s) {
      s.uniforms.tR = { value: tx.renk };
      s.vertexShader = 'varying vec3 vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vD = position;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vSisV *= ' + (IKI ? '0.30' : 'mix( 0.6, 0.36, uDV[ 1 ].w )') + ';');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying vec3 vD; vec3 zNd; float zSu; float zBu; float zKiyi;' + DIZI)
        .replace('#include <clipping_planes_pars_fragment>', '#include <clipping_planes_pars_fragment>\n' + ORTU + (IKI ? KIVRIM2 : KIVRIM) + `
        ${IKI ? 'uniform vec3 uGunTon;' : ''} void ovaRenk( inout vec3 c ) {
          vec2 p = vD.xz; zNd = vec3( 0.0, 1.0, 0.0 ); vec4 g = texture2D( uDVDoku, p * 0.0051 ); zBu = bulutG( p );
          ${IKI ? `float su = ovaSu2( p, g );` : `float ne = nehir( p, g.g - 0.5 );
          float go = ( length( ( p - vec2( 212.0, -905.0 ) ) * vec2( 1.0, 1.18 ) ) - 128.0 ) + ( g.r - 0.5 ) * 90.0 + ( g.g - 0.5 ) * 26.0;   // yuvanın önündeki göl
          float su = min( ne, go );`} zSu = 1.0 - smoothstep( -0.4, 0.4, su ); zKiyi = su;
          vec3 on = zNd; vec4 a = ortu( p, 0.0, g, on );
          float cy = 1.0 - kes( 0.08, ( 0.5 - g.b ) * 0.5 + smoothstep( 3.0, 34.0, su ) * 0.55 + ( a.a - 0.5 ) * 0.42 - 0.12 );   // orman kenarı ağaç ağaç biter
          vec3 cayir = mix( ${R3('#7cc444')}, ${R3('#b2e052')}, kes( 0.52, g.g ) ); cayir = mix( cayir, ${R3('#e6e46a')}, kes( 0.62, g.r ) );
          ${IKI ? `/* çiçek tarlaları ve benek benek ağaçlar */
          float tr = texture2D( uDVDoku, p * 0.0117 + 0.37 ).g, bn = texture2D( uDVDoku, p * 0.17 ).g;
          vec3 cic = mix( ${R3('#ff9ccf')}, ${R3('#c79bff')}, kes( 0.5, g.r ) ); cic = mix( cic, ${R3('#ffe05a')}, kes( 0.57, g.g ) );
          cayir = mix( cayir, cic, kes( 0.57, tr ) * ( 0.35 + 0.65 * kes( 0.44, bn ) ) );` : ''}
          c = mix( a.rgb, cayir, cy );
          float kk = su + ( g.b - 0.5 ) * 8.0;
          c = mix( c, ${R3('#ffdc94')}, 1.0 - kes( 5.0, kk ) ); c = mix( c, ${R3('#2a1c30')}, ( 1.0 - kes( 1.1, abs( kk - 5.0 ) ) ) * 0.8 ); c *= zBu;
        }`)
        .replace('#include <map_fragment>', 'ovaRenk( diffuseColor.rgb );')
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( ( viewMatrix * vec4( zNd, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal;').replace('#include <normal_fragment_maps>', '')
        .replace('#include <opaque_fragment>', `
          float gn = uDV[ 1 ].w;
          if ( zSu > 0.0 ) {   // çizgi film suyu: düz turkuaz, beyaz kıyı köpüğü, dalga çizgileri
            float n1 = texture2D( uDVDoku, vD.xz * 0.011 + dvZaman * vec2( 0.004, 0.002 ) ).r, n2 = texture2D( uDVDoku, vD.xz * vec2( 0.016, 0.05 ) - dvZaman * vec2( 0.006, 0.004 ) ).g;
            vec3 w = mix( ${R3('#2fbfd0')}, ${R3('#58d8dc')}, kes( 0.5, n1 ) );
            w = mix( w, ${R3('#c8fbf2')}, ( 1.0 - kes( 0.018, abs( n2 - 0.6 ) ) ) * kes( 0.45, n1 ) );
            w = mix( w, vec3( 0.92 ), 1.0 - kes( 3.4 + 2.5 * n2, - zKiyi ) );
            w = mix( w, ${R3('#1b4a68')}, ( 1.0 - kes( 0.8, abs( zKiyi ) ) ) * 0.9 );
            vec3 isik = ${IKI ? 'uGunTon' : 'mix( vec3( 1.0 ), vec3( 1.15, 0.86, 0.72 ), gn )'} * mix( 0.85, 1.0, zBu );
            outgoingLight = mix( outgoingLight, w * isik, zSu ); }
          #include <opaque_fragment>`);
    };
    var h = new THREE.Mesh(g, M); h.name = 'ova'; h.frustumCulled = false; h.matrixAutoUpdate = false; h.renderOrder = 850; return h;
  }
  /* Ovadan yükselen tek tek ağaç tepeleri: örtüye derinlik verir (tek çizim) */
  function tacKur(tx) {
    var G = new THREE.IcosahedronGeometry(1, DV.pc ? 2 : 1), p = G.attributes.position, P = [], N = [], i, j, k, l, u, r = DV.rasgele(41), L = [[0, 0.30, 0, 0.72]], T = DV.pc ? 8 : 5;
    for (l = 0; l < T; l++) { k = l / T * 6.283 + r() * 0.5; L.push([Math.cos(k) * 0.60, r() * 0.34 - 0.08, Math.sin(k) * 0.60, 0.40 + r() * 0.16]); }
    L.forEach(function (y) { for (i = 0; i < p.count; i += 3) { u = p.getY(i) + p.getY(i + 1) + p.getY(i + 2); if (u < -0.9 || (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) * y[0] + (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) * y[2] < -0.75) continue;   // içeride kalan yüzler atılır
      for (j = 0; j < 3; j++) { var a = p.getX(i + j), b = p.getY(i + j), c = p.getZ(i + j), q = y[3] * (1 + 0.07 * Math.sin(a * 6 + b * 7 + y[0] * 9) + 0.06 * Math.sin(c * 8 - a * 4 + 1)); P.push(a * q + y[0], b < -0.05 ? -1.1 : b * q * 0.9 + y[1], c * q + y[2]); N.push(a * 0.7 + y[0] * 0.6, b * 0.7 + 0.3 + y[1] * 0.3, c * 0.7 + y[2] * 0.6); } } });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    var AZ = DV.pc ? 90 : 38, yer = [[], []], den = 0, x, z, y, su, tur; while (yer[1].length < AZ && den++ < 20000) {
      tur = yer[0].length < AZ ? 0 : 1; y = OVA - 1.5; su = 0; u = 1;
      if (tur === 0) { u = kar(10, 460, Math.pow(r(), 0.8)); var v = kivrim(u) + (r() < 0.5 ? -1 : 1) * kar(26, 95, r() * r()); x = -90 - 0.8 * u + 0.6 * v; z = -536 - 0.6 * u - 0.8 * v; su = Math.abs(v - kivrim(u)) - 22 - 16 * Math.exp(-(u - 330) * (u - 330) / 3600); }
      else { x = kar(40, 420, r()); z = kar(-770, -1060, r()); su = Math.hypot(x - 212, (z + 905) * 1.18) - 128 - 26; }
      if (su < 0 || yuk(x, z) > OVA - 2.5) continue; yer[tur ? 1 : 0].push([x, y, z, kar(4.0, 6.8, r()) * 1, r()]); }
    if (IKI) { yer = [[], [], [], []]; var BOL = B3 ? [[190, 330, -300, -70, 60], [340, 500, -290, -70, 90], [660, 860, 90, 260, 80], [800, 1080, -290, -110, 60]] : [[60, 270, -300, -128, 50], [585, 782, -175, 150, 300], [790, 1010, -250, -100, 80], [1005, 1150, -110, 170, 50]]; // m0, m1, x0, x1, kaç ağaç
      BOL.forEach(function (b, bi) { var n = Math.round(b[4] * (DV.pc ? 1.6 : 1)), q = 0, dn = 0; while (q < n && dn++ < 9000) { z = -kar(b[0], b[1], r()); x = kar(b[2], b[3], r()); su = ovaSu2(x, z); if (su < 13 || r() > 0.15 + 0.85 * Math.exp(-(su - 13) / 26) || yuk(x, z) > OVA - 2.5) continue;
        for (k = 0; k < 1 + r() * 3 && q < n; k++, q++) yer[bi].push([x + (r() - 0.5) * 9 * (k ? 1 : 0), OVA - 1.5, z + (r() - 0.5) * 9 * (k ? 1 : 0), kar(3.2, 6.4, r()), r()]); } }); }
    var M = new THREE.MeshLambertMaterial({ color: 0xffffff }); M.name = 'uzak_agac'; M.userData.dv = { lekesiz: true };
    M.onBeforeCompile = function (s) {
      s.uniforms.tR = { value: tx.renk };
      s.vertexShader = 'flat varying vec2 vYm; varying vec3 vNd; varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vYm = instanceMatrix[ 3 ].xz; vNd = normalize( mat3( instanceMatrix ) * normal ); vH = position.y;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vSisV *= ' + (IKI ? '0.30' : 'mix( 0.6, 0.36, uDV[ 1 ].w )') + ';');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n flat varying vec2 vYm; varying vec3 vNd; varying float vH; vec3 zNd;' + DIZI)
        .replace('#include <map_fragment>', `zNd = normalize( vNd ); float ko = smoothstep( -0.04, 0.04, vH - 0.08 + 0.18 * zNd.x );
          diffuseColor.rgb *= mix( vec3( 0.55, 0.66, 0.90 ), vec3( 1.12, 1.10, 0.85 ), ko );`)
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( ( viewMatrix * vec4( zNd, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal;').replace('#include <normal_fragment_maps>', '')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix( vec3( 0.012, 0.05, 0.06 ), outgoingLight, smoothstep( 0.22, 0.36, abs( dot( normal, normalize( vViewPosition ) ) ) ) ); // mürekkep kenar\n#include <opaque_fragment>');
    };
    var K = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color(); K.matrixAutoUpdate = false;
    if (IKI) { yer[1].sort(function (a, b) { return b[2] - a[2]; }); yer[4] = yer[1].splice(yer[1].length >> 1); } // geniş küme ikiye: ekranda olmayan yarı çizilmez
    yer.forEach(function (Y2, b) { var h = new THREE.InstancedMesh(g, M, Y2.length); h.name = 'uzak_agac_' + b;
      Y2.forEach(function (e, n) { k = e[4]; o.position.set(e[0], e[1] + e[3] * 0.30, e[2]); o.rotation.y = k * 40; o.scale.set(e[3], e[3] * (0.8 + 0.4 * k), e[3]); o.updateMatrix(); h.setMatrixAt(n, o.matrix); h.setColorAt(n, c.set((IKI ? ['#2fae7a', '#4f9e3a', '#8fd14f', '#1e8f80', '#6cbc44', '#2fae7a', '#a6da4c', '#ff9cc4', '#ffc24a', '#4f9e3a'] : ['#2fae7a', '#4f9e3a', '#8fd14f', '#1e8f80', '#6cbc44'])[Math.floor(k * (IKI ? 10 : 5))])); });
      h.computeBoundingSphere(); h.matrixAutoUpdate = false; h.renderOrder = 840; K.add(h); });
    return K;
  }

  /* ---------- Ufuk: kamerayla gelen dört sıra (tek çizim): soluk arka dağlar, kademeli yayla + şelaleler, dağ, orman ---------- */
  function ufukKur(tx) {
    var P = [], S = [], I = [], r = DV.rasgele(77), T = 6.283185;
    function per(tohum, n) { var q = DV.rasgele(tohum), k = [], i; for (i = 1; i <= n; i++) k.push([i, q() * 6.283, 1 / Math.pow(i, 0.9) * (0.5 + q())]); return function (t, a, b) { var s = 0; for (var i = a; i < b; i++) s += Math.sin(t * k[i][0] + k[i][1]) * k[i][2]; return s; }; }
    var KAT = [{ no: 3, r: 655, y: -26, seg: 200, sat: 2, tur: 'arka' }, { no: 0, r: 560, y: -26, seg: 360, sat: 11, tur: 'yayla' }, { no: 1, r: 440, y: -26, seg: 240, sat: 6, tur: 'dag' }, { no: 2, r: 330, y: -26, seg: 440, sat: 4, tur: 'orman' }];
    var SEL = [-2.12, -1.62, -1.0, 0.42, 1.25], EN = [0.8, 1.15, 1, 1.2, 0.8], AK = [];                 // uzak şelaleler: açı (0 = ileri, eksi = sol), genişlik katsayısı, ağız yüksekliği
    // yaylanın kesiti: [yükseklik oranı, dışa taşma m, kırık payı]: moloz eteği, dik yüz, raf, dik yüz, raf, taç
    var KES = [[0, 104, 0.3], [0.16, 62, 0.6], [0.30, 38, 0.8], [0.36, 33, 1], [0.60, 29, 1], [0.625, 17, 0.9], [0.66, 14, 1], [0.84, 11, 1], [0.86, 3, 0.8], [0.89, 1, 1], [0.985, 0, 0.9], [1, -26, 0.4]];
    KAT.forEach(function (K, ki) {
      var f = per(11 + (K.tur === 'arka' ? 5 : ki - 1) * 7, 90), bas = P.length / 3, i, j, YK = [], t, h, a;
      for (i = 0; i <= K.seg; i++) {
        t = i / K.seg * T;
        if (K.tur === 'arka') h = 84 + 26 * f(t, 2, 9) + 16 * Math.abs(f(t, 9, 30)) + 3 * f(t, 30, 70);
        else if (K.tur === 'yayla') { a = f(t, 2, 14); var kr = f(t, 26, 80) * 0.05; h = 34 + 30 * yum(-0.10, -0.04, a + kr) + 20 * yum(0.16, 0.21, a + kr) + 32 * yum(0.62, 0.69, a + kr) + f(t, 40, 88) * 3.2 + f(t, 1, 4) * 6; }
        else if (K.tur === 'dag') { var q = f(t, 3, 30); h = 44 + 30 * (1 - Math.abs(Math.sin(q * 1.3))) + 15 * f(t, 1, 5) + f(t, 30, 88) * 3; }
        else h = 12 + 15 * f(t, 1, 7) + 3 * f(t, 8, 30) + (r() * 0.6 + Math.abs(Math.sin(i * 0.7)) * 0.6 + (Math.sin(i * 1.9) > 0.93 ? 0.6 : 0)) * 4;
        YK.push(Math.max(K.tur === 'orman' ? 2 : 20, h));
      }
      if (K.tur === 'yayla') SEL = SEL.map(function (a) { // her şelaleyi en yakındaki yüksek ve düz kenara oturt
        var i0 = Math.round(((a / T) % 1 + 1) % 1 * K.seg), en = -1, ei = i0, q, u, mn; for (q = -17; q <= 17; q++) { mn = 999; for (u = -4; u <= 4; u++) mn = Math.min(mn, YK[(i0 + q + u + K.seg) % K.seg]); mn -= Math.abs(q) * 0.5; if (mn > en) { en = mn; ei = i0 + q; } }
        ei = (ei + K.seg) % K.seg; AK.push(YK[ei] - 5); return ei / K.seg * T; });
      if (K.tur === 'dag' || K.tur === 'orman') YK = YK.map(function (h, i) { var t = i / K.seg * T; return SEL.reduce(function (h, a) { var q = DV.aciFark(a, t) / 0.13; return h * (1 - 0.5 * Math.exp(-q * q)); }, h); }); // şelalenin önü açık
      YK[K.seg] = YK[0]; var kat = Math.round(T * K.r / 60);
      for (i = 0; i <= K.seg; i++) {
        t = (i % K.seg) / K.seg * T; var H = YK[i], yn = 999, no = 0, oy = 0; SEL.forEach(function (a, n) { var u = DV.aciFark(a, t); if (Math.abs(u) < Math.abs(yn)) { yn = u; no = n; } });
        if (K.tur === 'yayla') { oy = Math.exp(-yn * yn / 0.0011); H -= 5 * Math.exp(-yn * yn / 0.0004); }     // şelale kayanın içine girintili, ağzı çentikli
        for (j = 0; j <= K.sat; j++) {
          var v = j / K.sat, dik = v, gir;
          if (K.tur === 'yayla') { var k = KES[j], raf = (k[0] > 0.3 && k[0] < 0.9 ? 0.05 * f(t, 6, 40) : 0); dik = k[0] + raf * (1 - oy); gir = k[1] * (1 - 0.35 * oy * (k[0] > 0.2 ? 1 : 0)) + k[2] * (8 * f(t + k[0] * 0.05, 24, 74) + 5 * Math.sign(Math.sin(t * 61 + Math.floor(k[0] * 3.2) * 2)) + 12 * f(t, 8, 22)) * (1 - oy) - 17 * oy; }
          else if (K.tur === 'arka') gir = (1 - v) * 40;
          else gir = (K.tur === 'orman' ? 26 * Math.sin(t * 23 + v * 2.2) * Math.sin(t * 9 + 1) * (1 - v * 0.6) : 0) + (1 - v) * 110 * (0.7 + 0.3 * f(t, 5, 26)) + f(t + v * 0.02, 20, 70) * 10 * (1 - v);
          var R = K.r - gir, y = K.y + (H - K.y) * dik; P.push(Math.sin(t) * R, y, -Math.cos(t) * R);
          var yakin = Math.abs(yn) < 0.09; S.push(K.no, yakin ? Math.abs(yn) * 560 / EN[no] : 90, K.tur === 'yayla' ? (yakin ? AK[no] : 0) : H, i / K.seg * kat);
          if (i < K.seg && j < K.sat) { var o = bas + i * (K.sat + 1) + j; I.push(o, o + K.sat + 1, o + K.sat + 2, o, o + K.sat + 2, o + 1); }
        }
      }
    });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 4)); g.setIndex(I); g.computeVertexNormals();
    var M = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); M.name = 'ufuk'; M.userData.dv = { lekesiz: true };
    M.onBeforeCompile = function (s) {
      s.uniforms.tR = { value: tx.renk };
      s.vertexShader = 'attribute vec4 aS; varying vec4 vS; varying vec3 vD; varying vec3 vNd;\n' + s.vertexShader.replace('#include <project_vertex>', 'vS = aS; vD = position; vNd = normal; vec3 uP = position;' + (IKI && !B3 ? ` float uZ = -600.0 - cameraPosition.z; if ( aS.x > 0.5 && aS.x < 2.5 && uZ > 180.0 && position.z > 20.0 ) { float uX = cameraPosition.x + position.x * uZ / position.z - ${Y.egri(600).toFixed(2)}; uP.y = mix( uP.y, min( uP.y, -60.0 ), ( 1.0 - smoothstep( 210.0, 400.0, abs( uX ) ) ) * smoothstep( 180.0, 280.0, uZ ) ); }` : !IKI ? ' float uS = smoothstep( 750.0, 762.0, - cameraPosition.z ) * ( 1.0 - smoothstep( 0.13, 0.24, abs( atan( position.x, - position.z ) + 0.2 ) ) ); if ( aS.x < 2.5 && position.y > 14.0 ) uP.y = mix( uP.y, 14.0 + ( uP.y - 14.0 ) * 0.14, uS );' : '') + ' vec4 mvPosition = viewMatrix * vec4( uP + vec3( cameraPosition.x, ' + (B3 ? '15.0' : '0.0') + ', cameraPosition.z ), 1.0 ); gl_Position = projectionMatrix * mvPosition;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n vSisV *= mix( 0.52, 0.26, uDV[ 1 ].w );'); // manzara katmanları seçilsin: sis biraz incelir
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying vec4 vS; varying vec3 vD; varying vec3 vNd; vec3 zNd; float zSu; float zPus; float zAk;' + DIZI)
        .replace('#include <clipping_planes_pars_fragment>', `#include <clipping_planes_pars_fragment>
        void ufukRenk( inout vec3 c ) {
          vec3 fn = normalize( cross( dFdx( vD ), dFdy( vD ) ) ); if ( dot( fn, vD ) > 0.0 ) fn = - fn; vec3 n = normalize( vNd ); if ( dot( n, vD ) > 0.0 && n.y < 0.5 ) n = - n;
          vec4 g = texture2D( uDVDoku, vec2( vS.w * 0.21, vD.y * 0.006 ) ); vec2 t = normalize( vec2( - vD.z, vD.x ) ); zSu = 0.0; float ki = vS.x;   // t: yatay teğet
          float kaya = ki < 0.5 ? 1.0 - smoothstep( 0.42, 0.62, fn.y + ( g.g - 0.5 ) * 0.7 ) : ki < 1.5 ? smoothstep( 0.62, 0.80, vD.y / max( vS.z, 1.0 ) + ( g.r - 0.5 ) * 0.7 ) : 0.0;
          vec2 uo = vec2( vS.w, vD.y * 0.026 ), uk = vec2( vS.w * 1.1, vD.y / 46.0 );
          vec4 a = texture( tR, vec3( uo, 6.0 ) ), b = texture( tR, vec3( uk, 2.0 ) );
          float ta = texture2D( uDVDoku, vec2( vS.w * 0.013, vD.y * 0.019 ) ).g, su = texture2D( uDVDoku, vec2( vS.w * 1.3, vD.y * 0.004 ) ).g;                       // tabaka ve suyun boyadığı düşey izler
          vec3 kr = mix( ton3( b.b, ${uc('#8a7cb4', '#a9a8d0', '#cfc8e4')} ), ${R3('#f2b287')}, kes( 0.52, ta ) );
          kr *= mix( 0.86, 1.06, kes( 0.5, su ) ); kr = mix( kr, ${R3('#3a2a50')}, b.r * 0.85 );
          vec3 or = tacRenk( a, g.r );
          c = mix( or, kr, kes( 0.5, kaya ) ); zNd = normalize( mix( n, fn, kaya * 0.8 ) );
          if ( ki > 2.5 ) { c = ${R3('#9fb4dc')}; zNd = n; }
          zPus = 0.0; zAk = 1.0; if ( ki < 0.5 ) c *= bulutG( vD.xz * 1.7 );
          if ( ki < 0.5 && vS.z > 1.0 ) {   // şelale: ağızda ince, aşağıda açılıp pusa karışır
            float d = max( vS.z - vD.y, 0.0 ), en = 4.6 + 0.085 * d + 1.5 * smoothstep( 22.0, 26.0, d ), x = vS.y + sin( d * 0.11 ) * 0.5, xd = vS.w * 60.0;
            float ip = texture2D( uDVDoku, vec2( xd * 0.030, d * 0.0042 - dvZaman * 0.035 ) ).g, tl = texture2D( uDVDoku, vec2( xd * 0.085 + 0.4, d * 0.010 - dvZaman * 0.060 ) ).g;
            float k = 1.0 - smoothstep( 0.45, 1.05, abs( x ) / en + ( tl - 0.5 ) * 0.9 ); k *= smoothstep( -1.0, 1.5, vS.z - vD.y ) * mix( 1.0, 0.72, smoothstep( 12.0, 70.0, d ) );
            zSu = clamp( k * ( 1.05 + 0.50 * smoothstep( 0.35, 0.65, ip ) ), 0.0, 1.0 ); c = mix( c, c * 0.45, exp( - x * x / ( en * en * 5.0 ) ) ); zAk = 0.58 + 0.62 * smoothstep( 0.36, 0.60, 0.6 * ip + 0.4 * tl );                     // çevresindeki kaya ıslak ve koyu
          }
          float pg = texture2D( uDVDoku, vec2( vS.w * 0.31, vD.y * 0.011 - dvZaman * 0.006 ) ).r;                                                        // dipteki sis bulutu, öndeki sırtlara da taşar
          if ( ki < 1.5 ) zPus = exp( - vS.y * vS.y / 900.0 ) * ( ki < 0.5 ? smoothstep( 56.0, 22.0, vD.y + ( pg - 0.5 ) * 60.0 ) : 0.75 * smoothstep( 2.0, 34.0, vD.y + ( pg - 0.5 ) * 46.0 ) );
          zSu = smoothstep( 0.35, 0.5, zSu ); zAk = mix( 0.72, 1.15, step( 0.86, zAk ) );
          float sp = max( zSu, clamp( zPus, 0.0, 1.0 ) ); zNd = normalize( mix( zNd, vec3( 0.0, 1.0, 0.0 ), sp ) ); c = mix( c, vec3( 0.62, 0.80, 0.90 ), sp );   // su ve pus kayanın gölgesini almasın
        }`.replace('void ufukRenk', ORTU + '\n        void ufukRenk'))
        .replace('#include <map_fragment>', 'ufukRenk( diffuseColor.rgb );')
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( ( viewMatrix * vec4( zNd, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal;').replace('#include <normal_fragment_maps>', '')
        .replace('#include <opaque_fragment>', `
          vec3 zi = dvOrtam( vec3( 0.0, 1.0, 0.0 ) ) + dvGunesIsi * 0.30; zi = mix( zi, vec3( dot( zi, vec3( 0.34 ) ) ) * vec3( 1.03, 1.02, 0.97 ), 0.9 );
          float gn = uDV[ 1 ].w; if ( gn > 0.0 ) {   // gün batımı: güneşe bakan yan altın, öbür yan mor-mavi
            vec2 yh = normalize( vD.xz ), gh = normalize( dvGunes.xz ); float s = dot( yh, gh ), yz = max( dot( zNd.xz, gh ), 0.0 );
            vec3 pus = mix( vec3( 0.20, 0.16, 0.34 ), vec3( 0.95, 0.46, 0.17 ), smoothstep( 0.72, 1.0, s ) ); float k = vS.x > 2.5 ? 0.78 : vS.x < 0.5 ? 0.52 : vS.x < 1.5 ? 0.34 : 0.14;
            outgoingLight = mix( outgoingLight * mix( vec3( 1.0 ), mix( vec3( 0.72, 0.62, 1.05 ), vec3( 1.25, 0.95, 0.65 ), clamp( yz * 1.4, 0.0, 1.0 ) ), gn ), pus, k * gn ); }
          if ( vS.x > 2.5 ) outgoingLight = mix( outgoingLight, dvOrtYan, 0.35 * ( 1.0 - gn ) );
          zi *= mix( vec3( 1.0 ), vec3( 1.05, 0.86, 0.72 ), gn ); outgoingLight = mix( outgoingLight, zi * zAk, zSu ); outgoingLight = mix( outgoingLight, zi * 0.66, clamp( zPus, 0.0, 0.92 ) );
          #include <opaque_fragment>`);
    };
    var h = new THREE.Mesh(g, M); h.name = 'ufuk'; h.frustumCulled = false; h.matrixAutoUpdate = false; h.renderOrder = 900; return h;
  }

  /* 2. bölüm: uzaktaki parçaların kaba düzeyi tek örgüde; önde ve arkada birer çizim yeter (parça sırası = dizin sırası) */
  var uzakP = null;
  function uzakKur(M, kok) {
    var AD = ['position', 'normal', 'aA', 'aB', 'aU', 'aP'], top = 0, sec = par.map(function (p) { var ix = p.geo.index.array, g = p.grup[2], es = new Map(), l = []; for (var i = g[0]; i < g[0] + g[1]; i++) if (!es.has(ix[i])) { es.set(ix[i], top + l.length); l.push(ix[i]); } top += l.length; return { es: es, l: l }; });
    var I = [], bas = [0], oz = {};
    AD.forEach(function (a) { var k = par[0].geo.attributes[a], n = k.itemSize, d = new k.array.constructor(top * n), o = 0; par.forEach(function (p, q) { var s = p.geo.attributes[a].array; sec[q].l.forEach(function (v) { for (var c = 0; c < n; c++) d[o++] = s[v * n + c]; }); }); oz[a] = new THREE.BufferAttribute(d, n, k.normalized); });
    par.forEach(function (p, q) { var ix = p.geo.index.array, g = p.grup[2]; if (!p.gizli) for (var i = g[0]; i < g[0] + g[1]; i++) I.push(sec[q].es.get(ix[i])); bas.push(I.length); });
    var dizin = new THREE.BufferAttribute(top > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1);
    uzakP = { bas: bas, h: [0, 1].map(function (y) { var g = new THREE.BufferGeometry(); for (var a in oz) g.setAttribute(a, oz[a]); g.setIndex(dizin); var h = new THREE.Mesh(g, M); h.name = 'arazi_uzak' + y; h.receiveShadow = true; h.frustumCulled = false; h.matrixAutoUpdate = false; h.renderOrder = 10.5; kok.add(h); return h; }) };
  }
  var uYon = new THREE.Vector3();
  function uzakSec(kam) { // en uçtaki kaba parçalar: arka (0) ve ön (1) dizi
    if (!DV.pc) kam.getWorldDirection(uYon);
    var n = par.length, a = 0, z = n - 1, b, s, i; while (a < n && !par[a].h.visible) a++; while (z >= 0 && !par[z].h.visible) z--;
    for (b = a; b <= z && (par[b].seviye === 2 || par[b].gizli); b++) par[b].h.visible = false;
    for (s = z; s >= b && (par[s].seviye === 2 || par[s].gizli); s--) par[s].h.visible = false;
    for (i = 0; i < 2; i++) { var p = i ? uzakP.bas[s + 1] : uzakP.bas[Math.min(a, b)], q = i ? uzakP.bas[z + 1] : uzakP.bas[b], h = uzakP.h[i]; h.visible = q > p && (DV.pc || (i ? uYon.z < 0.66 : uYon.z > -0.66)); if (h.visible) h.geometry.setDrawRange(p, q - p); }
  }

  /* ---------- Modül ---------- */
  var par = [], dus = false;
  function dusuk() { if (DV.pc) return false; var k = DV.goruntu && DV.goruntu.kalite; if (!k || k.olcek === undefined) return false; return dus = k.seviye < 1 || (k.enCok > k.enAz + 0.1 && k.olcek < k.enAz + (dus ? 0.3 : 0.15)); }
  DV.modul('arazi', { durmaz: true,
    kur: async function (c) {
      ENG = Y.ENGEL.filter(function (e) { return ['camur', 'birikinti', 'agac', 'gecit', 'icikutuk', 'devagac'].indexOf(e.tur) >= 0; });
      var tx = await dokular(Math.min(DV.pc ? 16 : 4, c.cizici.capabilities.getMaxAnisotropy())), M = malzeme(tx), kok = new THREE.Group(); kok.name = 'arazi'; kok.matrixAutoUpdate = false;
      this.tx = tx; uIk.value = dusuk() ? 0 : 1; c.cizici.domElement.addEventListener('webglcontextrestored', function () { dokular(tx.renk.anisotropy).then(function (y) { tx.renk.image.data = y.renk.image.data; tx.renk.needsUpdate = true; }); }); this.malzeme = M; if (c.cizici.initTexture) { c.cizici.initTexture(tx.renk); }
      for (var b = BAS, i = 1; b < SON; b += BOY, i++) { var p = parca(b), h = p.h = new THREE.Mesh(p.geo, M); h.receiveShadow = true; h.matrixAutoUpdate = false; h.name = 'arazi_' + b; h.renderOrder = 10; kok.add(h); par.push(p); if (i % 4 === 0) await new Promise(function (r) { setTimeout(r, 0); }); }
      if (IKI) { if (!B3) kok.add(this.magara = kapakKur(M)); uzakKur(M, kok); }
      var tac = this.tac = tacKur(tx); kok.add(ovaKur(tx), ufukKur(tx), tac); c.sahne.add(kok); this.kok = kok; this.guncelle(0, 0, c);
    },
    guncelle: function (dt, t, c) {
      for (var z = 0; z < 7; z++) { var v = uIzR.value[z]; if (v.w > 0) v.w = Math.max(0, v.w - dt * 0.9); }
      var km = -c.kamera.position.z, hd = dusuk() ? 0 : 1; uIk.value += kis(hd - uIk.value, -dt * 0.5, dt * 0.5); if (B3) { if (!DV.pc) { var tk = this.tac.children; tk[0].visible = km > 160 && km < 330; tk[1].visible = tk[4].visible = km > 330 && km < 560; tk[2].visible = km > 640; tk[3].visible = km > 730; } } else if (IKI) { this.tac.children[0].visible = km < 230; this.tac.children[1].visible = this.tac.children[4].visible = km > 540 && km < 792; this.tac.children[2].visible = km > 500; this.tac.children[3].visible = km > 800; } else { this.tac.children[0].visible = km > 470 && km < 700; this.tac.children[1].visible = km >= 700; } for (var i = 0; i < par.length; i++) { var p = par[i], u = Math.max(0, Math.abs(p.m - km) - BOY / 2), s = DV.pc || u < Y0 ? 0 : u < Y1 || p.tam && km > p.tam ? 1 : 2; p.h.visible = u < (IKI ? 640 : 350) && !p.gizli; // ayrıntı düzeyi; ötesi ufuk dağlarının arkasında
        if (s !== p.seviye && !(p.seviye >= 0 && s > p.seviye && u < (p.seviye ? Y1 + 8 : Y0 + 6))) { p.seviye = s; p.geo.setDrawRange(p.grup[s][0], p.grup[s][1]); } }
      if (uzakP) { uzakSec(c.kamera); if (this.magara) this.magara.visible = km < 760; }
    } });
})();
