/* Arayüz: çizgi roman mürekkebi (SPEC2 §1, §4-6). Başlık, yol çubuğu + gökkuşağı, ETLİ KEMİK AT düğmesi (3 yuva), HEYKEL oyunu işareti,
   amaç balonu, parmak öğretimi, duraklat, kutlama, dik tutunca çevir, iPad önlemleri. Yazı YOK (yalnız logo ve rakam).
   Bütün simgeler burada elle SVG. Sahibi: arayuz ajanı.
   Gönderdiği olaylar: basla, yeniden, baslikaDon, durakla, devam, sesAyar{acik}, dugme, atIstek.  DV.durum.durdu'nun yazarı burası. */
(function () {
  'use strict';
  var D = DV.durum, A = DV.ayar, ust = document.getElementById('ust'), test = A.oto || !!A.an;
  var el = {}, neden = { menu: false, dik: false, gizli: false }, bittiMi = false;
  function oku(k) { try { return localStorage.getItem('feza-dinozor-' + k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem('feza-dinozor-' + k, v); } catch (e) { } }
  var sesAcik = oku('ses') !== '0', ogrendi = oku('ogrendi') === '1';

  /* index.html'de yoksa yedek: stil ve yükleme ekranı */
  if (!document.querySelector('link[href="style.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'style.css'; document.head.appendChild(l); }
  window.DV_HAZIRLIK = true;
  DV.on('yukleme', function (e) { if (window.DV_ACILIS) DV_ACILIS.ilerle(.6 + .39 * e.oran); });

  /* ================= ÇİZİM ================= */
  var M = '#1b1420', GK = ['#ff4d5e', '#ff9a3c', '#ffe04a', '#5fd668', '#3fd3d0', '#4b8dff', '#a864f0'];
  function S(vb, ic, sinif) { return '<svg class="' + (sinif || '') + '" viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + ic + '</svg>'; }
  function P(d, dolgu, kalin, ek) { return '<path d="' + d + '" fill="' + (dolgu || 'none') + '" stroke="' + M + '" stroke-width="' + (kalin === undefined ? 5 : kalin) + '" stroke-linejoin="round" stroke-linecap="round" ' + (ek || '') + '/>'; }
  function Y(d, renk, ek) { return '<path d="' + d + '" fill="' + renk + '" ' + (ek || '') + '/>'; } // mürekkepsiz düz alan
  function C(x, y, r, dolgu, kalin) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + dolgu + '"' + (kalin ? ' stroke="' + M + '" stroke-width="' + kalin + '"' : '') + '/>'; }
  function E(x, y, rx, ry, dolgu, kalin, don) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + dolgu + '"' + (kalin ? ' stroke="' + M + '" stroke-width="' + kalin + '"' : '') + (don ? ' transform="rotate(' + don + ' ' + x + ' ' + y + ')"' : '') + '/>'; }
  /* elle çizilmiş gibi eğri daire */
  function damla(cx, cy, r, tohum, oyna) {
    var z = DV.rasgele(tohum), n = 9, p = [], i, d;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, q = r * (1 + (z() - .5) * (oyna === undefined ? .07 : oyna)); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    function orta(a, b) { return ((p[a][0] + p[b][0]) / 2).toFixed(1) + ' ' + ((p[a][1] + p[b][1]) / 2).toFixed(1); }
    d = 'M' + orta(n - 1, 0);
    for (i = 0; i < n; i++) d += 'Q' + p[i][0].toFixed(1) + ' ' + p[i][1].toFixed(1) + ' ' + orta(i, (i + 1) % n);
    return d + 'Z';
  }
  /* yarım ton nokta deseni: her svg kendi desenini taşır */
  var nokNo = 0;
  function noktalar(d, renk, op, adim) {
    var id = 'nk' + (++nokNo), a = adim || 9;
    return '<pattern id="' + id + '" width="' + a + '" height="' + a + '" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="' + a / 2 + '" cy="' + a / 2 + '" r="' + a * .3 + '" fill="' + (renk || M) + '"/></pattern><path d="' + d + '" fill="url(#' + id + ')" opacity="' + (op || .28) + '"/>';
  }
  /* göz: beyaz + iri bebek + parıltı */
  function goz(x, y, r) { return E(x, y, r, r * 1.12, '#fff', 3.5) + C(x + r * .12, y + r * .14, r * .62, M) + C(x + r * .36, y - r * .14, r * .24, '#fff') + C(x - r * .1, y + r * .42, r * .1, '#fff'); }

  function fezaYuz() {
    return P('M18 52 C14 14 46 4 62 10 C90 8 98 36 88 60 L80 70 L24 70 Z', '#6a3a22') +
      P('M22 50 C24 88 40 92 53 92 C68 92 82 84 82 52 C70 50 64 40 60 30 C52 46 34 50 22 50Z', '#ffcfa8') +
      P('M20 56 C12 54 12 68 23 68', '#ffcfa8', 4) + P('M84 56 C92 54 92 68 81 68', '#ffcfa8', 4) +
      goz(40, 60, 7) + goz(65, 60, 7) + E(30, 72, 6, 4, '#ff8f86') + E(74, 72, 6, 4, '#ff8f86') +
      P('M42 75 Q53 90 64 75 Z', '#c8343f', 3.5) + P('M30 90 Q53 104 78 90 L84 104 L24 104 Z', '#1fa35c', 4);
  }
  function yavruYuz() {
    return P('M14 58 C10 24 34 10 52 10 C80 10 94 34 88 62 C86 86 70 94 50 94 C28 94 16 82 14 58Z', '#ffe39a') +
      Y('M22 68 C36 62 66 62 82 68 C78 86 66 91 50 91 C36 91 26 84 22 68Z', '#fff3cf') +
      P('M40 12 L48 2 L55 11 L64 4 L66 14', '#ff9a3c', 3.5) + goz(34, 48, 13) + goz(68, 48, 13) +
      C(45, 68, 2.4, M) + C(57, 68, 2.4, M) + P('M36 76 Q51 87 67 76', null, 4);
  }
  function trexYuz() { // sağa bakan, tatlı anne: kirpikli, dili dışarıda
    return P('M8 88 C2 46 14 12 48 12 C66 12 74 24 82 34 C100 36 108 48 106 62 C104 80 88 90 60 90 L40 108 L10 108 Z', '#f28a3c') +
      P('M10 70 C12 34 24 14 46 13 C38 18 36 24 38 30 C26 28 20 40 24 44 C16 44 12 56 18 60Z', '#2b6f8f', 3.5) +
      Y('M36 74 C56 66 84 70 102 66 C98 82 84 88 60 88 L40 104 L30 104 C30 90 30 80 36 74Z', '#ffe6b8') +
      noktalar('M12 90 C10 70 14 62 18 56 C24 74 32 84 46 92 L38 105 L12 105Z', null, .3, 7) +
      P('M62 72 Q80 80 100 66', null, 4.5) + P('M76 75 Q76 92 88 89 Q96 84 90 72', '#ff7e93', 3.5) +
      goz(48, 40, 12) + goz(73, 42, 10) + P('M36 30 l-6 -5 M42 26 l-3 -7 M84 33 l6 -5', null, 3.5) +
      E(93, 49, 3, 4, M) + E(46, 60, 8, 5, '#ff6f61') +
      /* heyecanlı: iri gözler, kalkık kaş, kocaman açık ağız */
      '<g class="heyecan">' + P('M58 70 Q82 70 102 64 Q100 98 78 100 Q60 98 58 70Z', '#8a2b45', 4.5) + P('M68 88 Q80 76 94 86 Q84 100 72 96Z', '#ff7e93', 3) + goz(48, 39, 15) + goz(77, 41, 13) + P('M34 17 Q46 8 58 17 M70 20 Q80 13 90 22', null, 5) + '</g>' +
      /* kemikle oynuyor: yanaklar şiş, gözler mutlu, ağzında kemik */
      '<g class="yiyor">' + E(68, 76, 24, 20, '#f28a3c', 5) + E(68, 80, 10, 7, '#ff6f61') + kucuk(kemik, 58, 52, 58, 24) + E(48, 40, 13, 14, '#f28a3c') + E(73, 42, 11, 12, '#f28a3c') + P('M37 42 Q48 30 59 42 M64 44 Q73 34 82 44', null, 5) + '</g>' +
      /* uyuyor: gözler kapalı, "z z" */
      '<g class="uyku">' + E(48, 40, 13, 14, '#f28a3c') + E(73, 42, 11, 12, '#f28a3c') + P('M37 40 Q48 50 59 40 M64 43 Q73 51 82 43', null, 5) +
      P('M80 20 H94 L80 34 H94 M97 0 H112 L97 15 H112', null, 11) + P('M80 20 H94 L80 34 H94 M97 0 H112 L97 15 H112', null, 4.5, 'style="stroke:#fff"') + '</g>';
  }
  function yuva() {
    return E(34, 46, 13, 17, '#fff3cf', 4, -16) + E(68, 46, 13, 17, '#bfeee6', 4, 16) + E(51, 40, 14, 19, '#ffd3dc', 4) +
      C(47, 35, 3, '#ff9a3c') + C(56, 46, 3, '#ff9a3c') +
      P('M4 56 C20 68 80 68 98 54 C96 84 76 96 52 96 C26 96 6 84 4 56Z', '#c8743a') +
      noktalar('M10 70 C30 84 72 84 92 70 C86 88 70 94 52 94 C30 94 16 86 10 70Z', '#8a4630', .9, 8) +
      P('M8 62 Q40 82 96 60 M12 76 Q50 88 90 70 M24 88 L48 70 M62 92 L84 68 M2 52 L20 66 M100 50 L82 66', null, 3.5);
  }
  /* etli kemik: iki ucu topuzlu iri kemik, ortasında pişmiş et (temiz, çizgi film) */
  function kemik() {
    function uc(k, renk) { return '<g fill="' + renk + '" stroke="' + renk + '" stroke-width="' + k + '" stroke-linejoin="round"><circle cx="11" cy="37" r="12"/><circle cx="11" cy="63" r="12"/><circle cx="89" cy="37" r="12"/><circle cx="89" cy="63" r="12"/><rect x="11" y="41" width="78" height="18"/></g>'; }
    var et = 'M29 34 C36 17 62 17 71 32 C80 44 79 62 69 71 C58 86 36 84 29 69 C23 58 23 45 29 34Z';
    return '<g transform="rotate(-32 50 50)">' + uc(11, M) + uc(0, '#fff8e8') + P(et, '#c94f2c', 5.5) + Y('M30 66 C40 80 62 80 73 60 C73 66 70 70 69 71 C58 85 37 83 30 66Z', '#96331f') +
      P('M42 29 Q50 46 42 68 M58 29 Q66 47 57 70', null, 6, 'style="stroke:#7a2a1a"') + E(37, 34, 5, 9, '#ff9a6a', 0, 40) + C(9, 33, 3.5, '#fff') + '</g>';
  }
  function kucuk(f, x, y, b, don) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + b / 100 + ')' + (don ? ' rotate(' + don + ' 50 50)' : '') + '">' + f() + '</g>'; }
  function yildizYol(cx, cy, R, r) { var d = '', i; for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d + 'Z'; }
  /* parmak (beyaz eldivenli el): parmak ucu (44,8) */
  function el_() {
    return S('0 0 120 150', P('M32 92 L32 22 C32 2 58 2 58 22 L58 62 C62 50 80 52 80 66 C86 56 102 60 101 74 C108 68 118 74 117 86 C116 112 108 120 102 128 L102 146 L48 146 L48 130 C34 118 20 104 10 90 C2 76 18 68 32 92Z', '#fff', 7) +
      noktalar('M80 80 L116 86 C114 108 108 118 100 128 L100 143 L60 143 C84 126 82 104 80 80Z', '#4b8dff', .55, 8) + P('M58 66 V86 M80 68 V88 M100 78 V92', null, 4) + P('M46 132 H104 V148 H46Z', '#ff8a1f', 5));
  }
  /* yuvarlak çizgi roman düğmesi */
  function yuvarlak(renk, golge, simge, tohum) {
    var ic = damla(96, 95, 82, tohum + 1, .05);
    return S('0 0 200 200', P(damla(102, 105, 90, tohum), M, 5) + Y(ic, golge) + Y(damla(92, 88, 72, tohum + 2, .05), renk) +
      noktalar('M178 84 C184 140 140 184 84 176 C130 170 164 134 178 84Z', M, .35, 10) +
      P(ic, null, 4) + P('M36 74 C44 46 66 30 92 27', null, 10, 'style="stroke:#fff"') + C(31, 93, 6, '#fff') + simge);
  }
  function ikon(d) { return P(d, '#fff', 8); }
  var SIMGE = {
    oynat: yuvarlak('#5fd668', '#2fae7a', ikon('M72 52 Q70 42 82 47 L146 86 Q158 94 146 102 L82 142 Q70 148 72 136 Z'), 11),
    duraklat: yuvarlak('#ff9a3c', '#d9692a', ikon('M62 56 Q72 50 84 55 L82 136 Q72 142 62 136Z M110 55 Q122 50 132 56 L131 136 Q120 142 110 137Z'), 21),
    devam: yuvarlak('#5fd668', '#2fae7a', ikon('M72 52 Q70 42 82 47 L146 86 Q158 94 146 102 L82 142 Q70 148 72 136 Z'), 31),
    yeniden: yuvarlak('#4b8dff', '#3661c4', ikon('M134 62 C112 40 70 44 55 76 C42 108 60 140 94 144 C118 147 138 134 145 114 L122 108 C116 120 104 124 92 122 C74 118 68 100 74 84 C82 68 102 64 118 78 L102 92 L152 98 L153 46 Z'), 41),
    ev: yuvarlak('#a864f0', '#7a40c0', ikon('M44 98 L96 50 L148 98 L134 100 L134 140 L58 140 L58 100 Z') + P('M84 140 V112 Q96 100 108 112 V140 Z', '#ff9a3c', 6), 51),
    ses_acik: yuvarlak('#3fd3d0', '#1e7f78', ikon('M48 78 H68 L98 52 V140 L68 114 H48 Z') + P('M116 74 Q132 96 116 118 M134 58 Q164 96 134 134', null, 17) + P('M116 74 Q132 96 116 118 M134 58 Q164 96 134 134', null, 7, 'style="stroke:#fff"'), 61),
    ses_kapali: yuvarlak('#9aa6c4', '#6d779a', ikon('M48 78 H68 L98 52 V140 L68 114 H48 Z') + P('M114 76 L152 116 M152 76 L114 116', null, 20) + P('M114 76 L152 116 M152 76 L114 116', null, 9, 'style="stroke:#ff4d5e"'), 71)
  };
  /* kemik atma düğmesi */
  var AT_SIMGE = yuvarlak('#58c7ea', '#2f8fc4',
    P('M28 126 L54 114 M34 152 L72 136 M62 166 L90 152', null, 14) + P('M28 126 L54 114 M34 152 L72 136 M62 166 L90 152', null, 6, 'style="stroke:#fff"') +
    kucuk(kemik, 34, 28, 132, 0), 81);

  /* gökkuşağı yayı: merkez (cx,cy), dış yarıçap rx,ry, bant kalınlığı b */
  function yay(cx, cy, rx, ry) { return 'M' + (cx - rx) + ' ' + cy + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + cy; }
  function bant(cx, cy, rx, ry, b, i, renk, sinif, op) { var k = (i + .5) * b; return '<path class="' + sinif + '" d="' + yay(cx, cy, rx - k, ry - k) + '" fill="none" stroke="' + renk + '" stroke-width="' + (b + .8) + '"' + (op !== undefined ? ' opacity="' + op + '"' : '') + '/>'; }
  function gokkusagi(cx, cy, rx, ry, b, murekkep) {
    var s = '<path d="' + yay(cx, cy, rx - b * 3.5, ry - b * 3.5) + '" fill="none" stroke="' + M + '" stroke-width="' + (7 * b + murekkep * 2) + '"/>';
    for (var i = 0; i < 7; i++) s += bant(cx, cy, rx, ry, b, i, GK[i], 'gb');
    return s;
  }
  /* yol çubuğu (SPEC3 §D): TEK çizgi; solda yumurta, sağda yuva; 7 yıldız kendi yerinde çizginin üstünde; yüzler çizginin üzerinde en soldan en sağa gider */
  var YG = { gen: 1000, boy: 96, x0: 40, x1: 952, yol: 66, yildiz: 27 };
  /* metre → 0..1: anların gerçek süresine göre parçalı eşleme [m, saniye] (oto akışta ölçülüp güncellenir) */
  var SURE = [[6, 0], [26, 5], [37, 20], [48, 23], [91, 44], [98, 45], [343, 90], [356, 100], [370, 110], [388, 115], [418, 130], [447, 141], [507, 150], [531, 160], [540, 170], [576, 176], [656, 187], [708, 200], [740, 207], [760, 215]]; // 23 Aralık 10:04 oto ölçümü
  function oran(m) {
    var i = 1; while (i < SURE.length - 1 && m > SURE[i][0]) i++;
    var a = SURE[i - 1], b = SURE[i]; return DV.kis((a[1] + (b[1] - a[1]) * DV.kis((m - a[0]) / (b[0] - a[0]), 0, 1)) / SURE[SURE.length - 1][1], 0, 1);
  }
  var YILDIZ_M = [61, 118, 209, 410, 534, 613, 700];
  function yolGok() {
    var i, x, ln = 'M' + YG.x0 + ' ' + YG.yol + 'H' + YG.x1;
    var s = '<path d="' + ln + '" fill="none" stroke="' + M + '" stroke-width="22" stroke-linecap="round"/><path d="' + ln + '" fill="none" stroke="#ffe9b0" stroke-width="12" stroke-linecap="round"/>' +
      '<path class="gecilen" d="' + ln + '" fill="none" stroke="#ff9a3c" stroke-width="12" stroke-linecap="round" stroke-dasharray="912 912" stroke-dashoffset="912"/>' +
      /* solda çatlak yumurta */
      E(YG.x0 - 8, YG.yol - 8, 20, 26, '#fff3cf', 5) + P('M' + (YG.x0 - 28) + ' ' + (YG.yol - 8) + ' l10 -7 l9 9 l9 -10 l11 8', null, 3.5) + C(YG.x0 - 14, YG.yol + 4, 3.5, '#ff9a3c') + C(YG.x0, YG.yol - 20, 3, '#ff9a3c');
    for (i = 0; i < 7; i++) {
      x = YG.x0 + oran(YILDIZ_M[i]) * (YG.x1 - YG.x0); var y = yildizYol(x, YG.yildiz + 2, 28, 14.5);
      s += '<path d="M' + x + ' 50 V60" stroke="' + M + '" stroke-width="6" stroke-linecap="round"/>' + '<path d="' + y + '" fill="#fff" fill-opacity=".72" stroke="#8d88a6" stroke-width="4" stroke-linejoin="round"/><path d="' + yildizYol(x, YG.yildiz + 2, 14, 7) + '" fill="' + GK[i] + '" fill-opacity=".3"/>' +
        '<g class="bnt">' + P(y, GK[i], 5.5) + C(x - 7, YG.yildiz - 3, 4, '#fff') + '<path class="flas" d="' + yildizYol(x, YG.yildiz + 2, 46, 23) + '" fill="#fff" stroke="' + GK[i] + '" stroke-width="7"/></g>';
    }
    return S('0 0 ' + YG.gen + ' ' + YG.boy, s, 'gk');
  }

  /* ---------- logo: elle çizilmiş harfler (yazı tipine bağlı değil) ---------- */
  var H = {
    F: [60, 'M0 100V0H58M0 48H46'], E: [56, 'M56 0H0V100H56M0 50H44'], Z: [62, 'M2 0H60L2 100H62'], A: [70, 'M0 100L35 0L70 100M15 66H55'],
    V: [68, 'M0 0L34 100L68 0'], D: [62, 'M0 0V100H18C78 100 78 0 18 0Z'], 'İ': [8, 'M4 0V100M4 -33v1'], N: [60, 'M0 100V0L60 100V0'],
    O: [68, 'M34 0C80 0 80 100 34 100C-12 100 -12 0 34 0Z'], R: [58, 'M0 100V0H24C66 0 66 52 24 52H0M26 52L58 100'], S: [56, 'M52 14C36-8 2-2 3 25C4 50 56 46 56 74C56 104 16 108 0 86']
  };
  function satir(metin, cx, y, olcek, renkler, tohum) {
    var z = DV.rasgele(tohum), bosluk = 40, w = 0, i, n = 0, s = '';
    for (i = 0; i < metin.length; i++) w += metin[i] === ' ' ? 38 : H[metin[i]][0] + bosluk; w -= bosluk;
    var x = -w / 2, harf = [];
    for (i = 0; i < metin.length; i++) {
      if (metin[i] === ' ') { x += 38; continue; }
      var h = H[metin[i]], orta = x + h[0] / 2, kalk = Math.pow(orta / (w / 2), 2) * 16;
      harf.push({ d: h[1], t: 'translate(' + x.toFixed(1) + ' ' + (kalk + (z() - .5) * 8).toFixed(1) + ') rotate(' + (orta / w * 9 + (z() - .5) * 7).toFixed(1) + ' ' + h[0] / 2 + ' 50)', r: renkler[n++ % renkler.length] });
      x += h[0] + bosluk;
    }
    function kat(k, renk, dx, dy) { return harf.map(function (h) { return '<g transform="translate(' + dx + ' ' + dy + ') ' + h.t + '"><path d="' + h.d + '" fill="none" stroke="' + (renk || h.r) + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/></g>'; }).join(''); }
    s = kat(48, M, 6, 10) + kat(48, M, 0, 0) + kat(32, '#fff', 0, 0) + kat(23, null, 1.5, 2) + kat(5, '#fff', -4, -5).replace(/stroke-linejoin="round"/g, 'stroke-linejoin="round" stroke-dasharray="26 60" opacity=".85"');
    return '<g transform="translate(' + cx + ' ' + y + ') scale(' + olcek + ')">' + s + '</g>';
  }
  function bulut(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M10 70 C-10 68 -6 36 20 38 C18 10 60 0 72 24 C90 4 128 14 124 42 C152 40 156 72 130 74 C90 86 40 84 10 70Z', '#fff', 6) + noktalar('M20 66 C60 80 100 78 136 64 C130 76 90 84 40 80Z', '#4b8dff', .6, 9) + '</g>'; }
  function logo() {
    var s = gokkusagi(500, 470, 488, 455, 27, 6) + noktalar(yay(500, 470, 488 - 4 * 27, 455 - 4 * 27) + 'L' + (500 - 488 + 4 * 27) + ' 470Z', '#fff', 0, 14);
    s += bulut(-34, 404, 1.3) + bulut(844, 404, 1.3);
    s += satir('FEZA', 500, 170, 1.62, ['#ff4d5e', '#ff9a3c', '#5fd668', '#4b8dff'], 5);
    s += satir('VE DİNOZOR', 500, 384, .74, ['#ffe04a'], 8);
    s += satir('VADİSİ', 500, 494, .98, ['#ff9a3c'], 9);
    s += '<g transform="translate(-12 330) rotate(-10) scale(1.3)">' + yavruYuz() + '</g><g transform="translate(882 326) rotate(9) scale(1.3)">' + fezaYuz() + '</g>';
    return S('-30 -10 1060 630', s);
  }
  function balon() { // amaç: Feza kucağında yavru → 7 yıldızlı kıvrılan yol → yuva
    var bulut = 'M80 150 C20 140 30 60 110 72 C110 20 220 0 260 45 C300 -4 420 2 430 52 C480 10 590 24 585 80 C660 66 700 160 630 182 C690 230 620 300 550 272 C540 320 440 335 405 295 C370 338 270 335 250 298 C200 332 100 312 105 265 C30 280 6 180 80 150Z';
    var kivrim = 'M205 222 C250 250 262 150 318 140 C390 128 300 262 392 256 C462 252 420 138 510 182', yildizlar = '';
    [[214, 225], [252, 196], [300, 144], [344, 188], [372, 252], [428, 214], [482, 169]].forEach(function (p, i) { yildizlar += P(yildizYol(p[0], p[1] + 1, 23, 11), GK[i], 4.5); });
    return S('0 0 700 440', '<g class="p">' + Y(bulut, M, 'transform="translate(9 12)"') + P(bulut, '#fff', 8) + noktalar('M560 250 C590 200 630 190 640 186 C680 230 620 290 550 268 C540 310 450 325 410 290 C480 300 540 280 560 250Z', '#4b8dff', .6, 10) + '</g>' +
      '<g class="p">' + E(330, 372, 30, 22, '#fff', 7) + '</g><g class="p">' + E(352, 420, 17, 13, '#fff', 6) + '</g>' +
      '<g class="p"><g transform="translate(66 118) scale(1.35)">' + fezaYuz() + '</g><g transform="translate(126 182) scale(.95)">' + yavruYuz() + '</g>' + P('M96 262 Q140 300 214 266', null, 17) + P('M96 262 Q140 300 214 266', null, 8, 'style="stroke:#1fa35c"') + '</g>' +
      '<g class="p"><path d="' + kivrim + '" fill="none" stroke="' + M + '" stroke-width="28" stroke-linecap="round"/><path d="' + kivrim + '" fill="none" stroke="#f0c27a" stroke-width="16" stroke-linecap="round"/>' + yildizlar + '</g>' +
      '<g class="p"><g transform="translate(508 114) scale(1.3)">' + yuva() + '</g></g>');
  }

  /* ================= KATMANLAR ================= */
  function kutu(ad, ic) { var k = document.createElement('div'); k.id = ad; k.className = 'kat'; k.innerHTML = ic || ''; ust.appendChild(k); return el[ad] = k; }
  function goster(ad, a) { el[ad].classList.toggle('acik', a); }
  function yeni(kap, sinif, ic) { var d = document.createElement('div'); d.className = sinif; d.innerHTML = ic || ''; kap.appendChild(d); return d; }
  function canlandir(e, sinif) { e.classList.remove(sinif); void e.offsetWidth; e.classList.add(sinif); }

  /* ---------- düğme: basınca hemen çöker, parmak biraz kaysa da çalışır ---------- */
  function dugme(kap, ad, sinif, is, tut) { // tut: ancak 0,5 sn basılı tutunca (çevresinde halka dolar); kısa dokunuşta yalnız sallanır
    var b = document.createElement('div'); b.className = 'dg ' + (sinif || ''); b.setAttribute('role', 'button'); b.setAttribute('aria-label', ad);
    b.innerHTML = '<span>' + SIMGE[ad] + '</span>' + (tut ? '<svg class="tutma" viewBox="0 0 100 100"><circle class="alt" cx="50" cy="50" r="44"/><circle class="ust" cx="50" cy="50" r="44" pathLength="100"/></svg>' : ''); var no = null, z = 0;
    function birak() { no = null; clearTimeout(z); z = 0; b.classList.remove('bas'); }
    function yap() { DV.olay('dugme'); is(b); }
    b.addEventListener('pointerdown', function (e) { if (no !== null || !b.closest('.acik') || b.classList.contains('kilit')) return; e.preventDefault(); e.stopPropagation(); no = e.pointerId; try { b.setPointerCapture(no); } catch (x) { } b.classList.remove('salla'); b.classList.add('bas');
      if (tut) z = setTimeout(function () { birak(); if (b.closest('.acik')) yap(); }, 500); });
    b.addEventListener('pointerup', function (e) { if (e.pointerId !== no) return; birak();
      if (tut) return canlandir(b, 'salla');
      var r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      if (Math.hypot(dx, dy) < r.width * .85 && b.closest('.acik')) yap(); });
    b.addEventListener('pointercancel', birak);
    kap.appendChild(b); return b;
  }

  /* ---------- duraklatma: üç nedenden biri varsa oyun durur ---------- */
  function tazele() { var d = neden.menu || neden.dik || neden.gizli; if (d !== D.durdu) { D.durdu = d; DV.olay(d ? 'durakla' : 'devam'); } ust.classList.toggle('durdu', d); }
  function oyunda() { return D.basladi && D.an !== 'baslik' && !bittiMi; }
  function menu(a) { neden.menu = a; goster('menu', a); tazele(); }
  function sesYaz(a) { sesAcik = a; yaz('ses', a ? '1' : '0'); el.ses.querySelector('span').innerHTML = SIMGE[a ? 'ses_acik' : 'ses_kapali']; DV.olay('sesAyar', { acik: a }); }

  /* ---------- akış ---------- */
  function sifirla() { dokunSil(); yumGoruldu = false; if (el.yumb) el.yumb.setAttribute('data-k', '0'); bittiMi = false; boyun.kalan = 0; boyun.oldu = false; goster('bitis', false); goster('balon', false); balonT = 0; el.ucan.innerHTML = ''; el.ucanalt.innerHTML = ''; ogretBit(); yiyorT = 0; }
  function baslikAc() { sifirla(); el.baslik.classList.remove('git'); goster('baslik', true); }
  function basla() { el.baslik.classList.add('git'); goster('baslik', false); DV.olay('basla'); tamEkranUyanik(); }
  function istek(ad) { // baştan / başlığa dön: dinleyen yoksa sayfa yenilenir
    neden.menu = false; goster('menu', false); sifirla(); tazele();
    if (DV._olay[ad]) { DV.olay(ad); if (ad === 'baslikaDon') baslikAc(); return; }
    try { if (ad === 'yeniden') sessionStorage.setItem('feza-dinozor-basla', '1'); } catch (e) { } location.reload();
  }

  /* ---------- ekran kararmasın ---------- */
  var kilit = null;
  function tamEkranUyanik() { if (!('wakeLock' in navigator) || kilit || document.hidden) return; navigator.wakeLock.request('screen').then(function (k) { kilit = k; k.addEventListener('release', function () { kilit = null; }); }).catch(function () { }); }

  /* ================= YOL ÇUBUĞU, SEPET, MEYVE AT ================= */
  var yol = {}, son = {}, atKap = null, atB = null, atNo = null, yuvaK = null, ogretAt = false, yiyorT = 0, araG = null, fG = null, gecT = 0, solT = 0; // araG: T. rex yüzünün Feza yüzüne göre yeri (çubuk oranı, yumuşak kayar)
  function sayi() { return (D.meyve && D.meyve.sayi) || 0; }
  function hudKur() {
    kutu('ucanalt'); el.ucanalt.classList.add('acik'); // çubuğun ALTINDA uçanlar: yüzler hep önde
    var h = kutu('hud');
    var cubuk = yeni(h, 'cubuk'); yol.kap = cubuk;
    yol.gok = yeni(cubuk, 'gok', yolGok()); yol.bnt = yol.gok.querySelectorAll('.bnt'); yol.gecilen = yol.gok.querySelector('.gecilen');
    yol.serit = cubuk;
    yol.yuva = yeni(cubuk, 'nokta yuva', S('-2 14 106 90', yuva()));
    yol.trex = yeni(cubuk, 'nokta trex', '<div>' + S('0 0 114 114', trexYuz()) + '</div>');
    yol.feza = yeni(cubuk, 'nokta feza', '<div>' + S('0 0 140 112', '<g transform="translate(2 2)">' + fezaYuz() + '</g><g transform="translate(68 40) scale(.7)">' + yavruYuz() + '</g>') + '</div>');

    var k = kutu('at'); atKap = yeni(k, 'atkap');
    atB = yeni(atKap, 'atdg', '<div class="hale"></div><span>' + AT_SIMGE + '</span>'); atB.setAttribute('role', 'button'); atB.setAttribute('aria-label', 'kemik at');
    yuvaK = yeni(atKap, 'yuvalar', [0, 1, 2].map(function () { return '<i>' + S('-4 -4 108 104', '<g class="bos">' + C(50, 50, 44, 'rgba(255,255,255,.7)') + P(damla(50, 50, 46, 5, .03), null, 6, 'stroke-dasharray="15 12"') + '</g><g class="dolu">' + kemik() + '</g>') + '</i>'; }).join('')).children;
    el.atel = yeni(atKap, 'atel', el_());
    /* basar basmaz atar; olay yalnız bu düğmede kalır, yönlendiren parmak bozulmaz */
    atB.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); if (atNo !== null || D.durdu || !k.classList.contains('acik')) return;
      atNo = e.pointerId; try { atB.setPointerCapture(atNo); } catch (x) { }
      atB.classList.add('bas'); canlandir(atB, 'atti'); ogretBit(); DV.olay('atIstek', {});
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { atB.addEventListener(t, function (e) { if (e.pointerId === atNo) { atNo = null; atB.classList.remove('bas'); } }); });
    ['touchstart', 'touchend'].forEach(function (t) { atB.addEventListener(t, function (e) { e.stopPropagation(); }); });
  }
  /* ilk öğretme: düğme kendi köşesinde 1,5 kat büyür, el dokunur; Feza'yı ve T. rex'i örtmesin diye ortaya gelmez */
  function ogretBasla() {
    if (!atKap || bittiMi) return; ogretAt = true;
    atKap.style.transform = 'translate(0, -40px) scale(1.5)'; // yukarı pay: yuvalar ve el ekranda kalsın
    el.at.classList.add('ogretme'); ust.classList.add('atogretiyor');
  }
  function ogretBit() { if (!ogretAt) return; ogretAt = false; atKap.style.transform = ''; el.at.classList.remove('ogretme'); ust.classList.remove('atogretiyor'); }
  DV.on('ogretAt', function (v) { if (v.basla) ogretBasla(); else ogretBit(); });
  DV.on('trexYe', function (v) { yiyorT = v.basla ? 4 : 0; });
  /* Feza'nın ya da T. rex'in başı ekranda çubuğun arkasına denk geliyor mu? (çubuk o an saydamlaşır, yüz görünür) */
  var bV = null;
  function basArkada(trexVar) {
    var cam = DV.ctx && DV.ctx.kamera, W = son.W || 600; if (!cam) return false; if (!bV) bV = new THREE.Vector3();
    var cz = 12 + YG.yol * W / YG.gen, sol = (innerWidth - W) / 2, fx = sol + (YG.x0 + (YG.x1 - YG.x0) * (fG || 0)) * W / YG.gen, k, b, r; // çizginin altında yalnız yüzlerin durduğu yer sayılır
    for (k = 0; k < 2; k++) {
      if (k) { b = D.trex.bas; if (!trexVar || !b) continue; r = .7; bV.set(b.x, b.y, b.z); } else { b = D.oyuncu; r = .25; bV.set(b.x, b.y + 1.15, b.z); }
      bV.project(cam); if (bV.z > 1) continue;
      var x = (bV.x * .5 + .5) * innerWidth, y = (.5 - bV.y * .5) * innerHeight, pay = r * innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(1, cam.position.distanceTo(k ? b : bV.set(b.x, b.y + 1.15, b.z)));
      pay *= .75; if (y + pay < 0 || x + pay < sol || x - pay > innerWidth - sol) continue;
      if (y - pay < cz || y - pay < cz + 80 && x + pay > fx - (trexVar ? 135 : 40) && x - pay < fx + (trexVar && araG > 0 ? 150 : 52)) return true;
    }
    return false;
  }
  function olc() { son.W = yol.serit.offsetWidth; son.x = null; son.p = -1; }
  /* çizgideki nokta: p 0..1 → px */
  function iz(p) {
    var k = son.W / YG.gen;
    return 'translate3d(' + ((YG.x0 + (YG.x1 - YG.x0) * p) * k).toFixed(1) + 'px,' + (YG.yol * k).toFixed(1) + 'px,0)';
  }
  function hud(dt) {
    if (!son.W) olc();
    /* sinema sahnelerinde (amaç balonu hariç) çubuk yumuşakça çekilir; duraklat kalır */
    var sahne = balonT <= 0 && (D.mod === 'sahne' || !D.kontrol); if (sahne !== son.sahne) { son.sahne = sahne; el.hud.classList.toggle('sahne', sahne); }
    var m = D.oyuncu.m, T = D.trex, ara = typeof T.ara === 'number' ? T.ara : T.mesafe, fark = T.m - m;
    /* T. rex yalnız kovalarken / ararken görünür */
    var var_ = T.hal !== 'yok' && T.hal !== 'siluet' && D.mod !== 'kesif' && Math.abs(fark) < 90 && !(D.mod === 'gizlilik' && fark > 1); // heykel oyununda önümüzdeyken zaten ekranda: çubukta gizli
    var p = oran(m), onde = var_ && fark > 1, W = son.W || 600, ofs;
    /* iki yüz arası px: en az bir yüz genişliği, ara büyüdükçe açılır */
    ofs = onde ? (110 + DV.kis(fark / 30, 0, 1) * 16) : -(92 + DV.kis(ara, 0, 14) / 14 * 56);
    if (araG === null || DV.elle || !var_) { araG = ofs; gecT = 0; }
    else if ((araG < 0) !== (ofs < 0)) { if (gecT <= 0) gecT = .22; else if ((gecT -= dt || 1 / 60) <= 0) { gecT = 0; araG = ofs; } } // yer değiştirirken yüzlerin üstünden geçmez: söner, öbür yanda belirir
    else { gecT = 0; araG = DV.yaklas(araG, ofs, 5, dt || 1 / 60); }
    if (fG === null || DV.elle || Math.abs(p - fG) > .1) fG = p; else fG = DV.yaklas(fG, p, 4, dt || 1 / 60);
    var tx = fG + araG / (W * .912);
    var gor = var_ && gecT <= 0, anahtar = (fG * 2000 | 0) + ':' + (var_ ? tx * 2000 | 0 : 'y') + gor;
    if (anahtar !== son.x) { son.x = anahtar;
      yol.feza.style.transform = iz(fG);
      if (var_) yol.trex.style.transform = iz(tx); yol.trex.style.opacity = gor ? 1 : 0;
      yol.yuva.style.transform = iz(1);
    }
    solT = basArkada(var_) ? .35 : solT - (dt || 1 / 60); var soluk = solT > 0; if (soluk !== son.soluk) { son.soluk = soluk; el.hud.classList.toggle('soluk', soluk); }
    if (Math.abs(fG - son.p) > .002) { son.p = fG; yol.gecilen.style.strokeDashoffset = (912 * (1 - fG)).toFixed(0); }
    if (yiyorT > 0 && !D.durdu) yiyorT -= dt;
    var yakin = var_ && !onde && D.mod !== 'gizlilik' && ara < 5, yiyor = var_ && (yiyorT > 0 || T.hal === 'ye'), yuz = T.hal === 'uyu' ? 'uyu' : yiyor ? 'ye' : yakin ? 'heyecanli' : '';
    if (yuz !== son.yuz) { son.yuz = yuz; yol.trex.classList.toggle('ye', yuz === 'ye'); yol.trex.classList.toggle('heyecanli', yuz === 'heyecanli'); yol.trex.classList.toggle('uyu', yuz === 'uyu'); }
    /* kemik düğmesi: 0 kemikte yok, 3 yuva */
    var n = Math.min(3, sayi()); if (n !== son.n) { for (var j = 0; j < 3; j++) yuvaK[j].classList.toggle('var', j < n); son.n = n; }
    var r = D.meyve && D.meyve.renkler;
    if (r) for (var i = 0; i < 7; i++) { var yan = !!r[i] && !(bekleyen[i] > 0); if (yan !== yol.bnt[i].classList.contains('yandi')) yol.bnt[i].classList.toggle('yandi', yan); }
    var gorun = !D.durdu && (ogretAt || (n >= 1 && D.kontrol && D.mod !== 'sahne' && D.mod !== 'binek' && D.mod !== 'gizlilik' && !(D.meyve && D.meyve.yasak)));
    if (gorun !== son.gorun) { son.gorun = gorun; goster('at', gorun); if (gorun) canlandir(atB, 'gel'); else { atNo = null; atB.classList.remove('bas'); } }
    if (yakin !== son.yakin) { son.yakin = yakin; atB.classList.toggle('yakin', yakin); }
  }

  /* ---------- uçan simgeler: dünyadan arayüze ---------- */
  var vek = null, bekleyen = [0, 0, 0, 0, 0, 0, 0];
  function ekran(x, y, z, c) { if (!DV.ctx && !c) return null; var cam = (c || DV.ctx).kamera; if (!cam || x === undefined) return null; if (!vek) vek = new THREE.Vector3(); vek.set(x, y, z).project(cam); if (vek.z > 1) return null; return { x: DV.kis(vek.x * .5 + .5, 0, 1) * innerWidth, y: DV.kis(.5 - vek.y * .5, 0, 1) * innerHeight }; }
  function ucur(ic, bas, son_, boy, sure, kat) {
    kat = kat || el.ucan; if (!kat.animate || kat.childElementCount > 14) return;
    var d = yeni(kat, 'uc', ic); d.style.width = d.style.height = boy + 'px';
    function t(x, y, s) { return 'translate3d(' + (x - boy / 2).toFixed(0) + 'px,' + (y - boy / 2).toFixed(0) + 'px,0) scale(' + s + ')'; }
    var an = d.animate([{ transform: t(bas.x, bas.y, .5) }, { transform: t((bas.x + son_.x) / 2, Math.min(bas.y, son_.y) - 40, 1.3), offset: .45 }, { transform: t(son_.x, son_.y, .6) }], { duration: sure, easing: 'ease-in-out', fill: 'both' });
    an.onfinish = function () { d.remove(); };
  }
  function orta(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  /* simgeler Feza'nın yüzünde değil, başının üstünde belirir */
  function basUstu(v) { var o = D.oyuncu, b = ekran(o.x, o.y + 1.5, o.z), e = ekran(v.x, v.y, v.z) || b; if (!e) return null; if (b && Math.abs(e.x - b.x) < 130) e.y = Math.min(e.y, b.y - 62); e.y = Math.max(e.y, 150); return e; }
  /* kemik alınca: TEK simge, 0,45 sn, dolacak yuvaya dosdoğru */
  /* düğme gizliyse (yasak, binek, sahne, gizlilik) simge hiç uçmaz; uçuş oyun saatiyle yürür, duraklatınca durur */
  var kUc = null;
  function atGizli() { return !ogretAt && (!D.kontrol || D.mod === 'sahne' || D.mod === 'binek' || D.mod === 'gizlilik' || !!(D.meyve && D.meyve.yasak)); }
  function kemikSil() { if (kUc) { kUc.u.remove(); kUc = null; } }
  function kemikYurut(dt) {
    if (!kUc || D.durdu) return;
    if (atGizli() || !kUc.u.isConnected) return kemikSil();
    kUc.t += dt || 0; var x = Math.min(1, kUc.t / .45), q = Math.pow(x, 1.7), b = kUc.b, h = kUc.h;
    kUc.u.style.transform = 'translate3d(' + (b.x + (h.x - b.x) * q - 36).toFixed(0) + 'px,' + (b.y + (h.y - b.y) * q - 36).toFixed(0) + 'px,0) scale(' + (1 - .4 * q).toFixed(3) + ')';
    if (x >= 1) kemikSil();
  }
  DV.on('meyveAl', function (v) {
    if (!atB || !oyunda() || atGizli()) return; var b = basUstu(v); if (!b) return;
    var h = orta(yuvaK[DV.kis(sayi() - 1, 0, 2)]); kemikSil();
    var u = yeni(el.ucan, 'uc', S('0 0 100 100', kemik())); u.style.width = u.style.height = '72px';
    kUc = { u: u, b: b, h: h, t: 0 }; kemikYurut(0);
  });
  DV.on('tasAl', function (v) {
    var no = v.no | 0; if (!yol.bnt || no < 0 || no > 6) return;
    var r = yol.gok.getBoundingClientRect(), k = r.width / YG.gen, sx = YG.x0 + oran(YILDIZ_M[no]) * (YG.x1 - YG.x0), hedef = { x: r.left + r.width / 2 + (sx - 500) * k * 1.2, y: r.top + YG.yildiz * k * 1.2 };
    var b = basUstu(v) || { x: innerWidth / 2, y: innerHeight * .6 };
    bekleyen[no] = .7; ucur(S('0 0 120 120', P(yildizYol(60, 62, 56, 30), GK[no], 8) + Y('M60 18 L51 46 L28 50 L50 56Z', '#fff')), b, hedef, 60, 700, el.ucanalt);
    yol.bnt[no].classList.add('yeni'); canlandir(yol.kap, 'buyu'); setTimeout(function () { parilti(hedef); }, 700);
  });
  function parilti(p) { for (var i = 0; i < 5; i++) { var a = (i + .5) / 5 * Math.PI; ucur(S('0 0 60 60', P(yildizYol(30, 32, 27, 13), i % 2 ? '#fff' : '#ffe04a', 5)), p, { x: p.x + Math.cos(a) * 170, y: p.y + 45 + Math.sin(a) * 60 }, 46, 650, el.ucanalt); } }

  /* ---------- amaç balonu ---------- */
  /* kamera Feza'nın arkasına yerleşince (0,8 sn) çıkar ve hep başının üstünde kalır */
  var balonT = 0, balonBekle = 0, balonH = 0, balonV = null;
  DV.on('amacGoster', function () { if (!el.balon || bittiMi) return; balonT = 3.6; balonBekle = .8; goster('balon', false); });
  function balonAdim(dt) {
    if (balonT <= 0 || D.durdu) return;
    balonT -= dt;
    if (balonT <= 0) { balonBekle = 0; return goster('balon', false); }
    if (balonBekle > 0) { balonBekle -= dt; if (balonBekle > 0) return; goster('balon', true); balonH = el.balon.firstChild.getBoundingClientRect().height; balonH = balonH || Math.min(innerWidth * .66, 760) * 440 / 700; }
    var p = D.oyuncu; if (!balonV) balonV = new THREE.Vector3();
    var bas = ekran(p.x, p.y + 1.45, p.z), alt = (bas ? bas.y : innerHeight * .55) - 8, ustSinir = 12 + YG.yol * (son.W || 600) / YG.gen + 92;
    var s = DV.kis((alt - ustSinir) / balonH, .36, 1); // yer darsa küçülür, başı örtmez
    el.balon.firstChild.style.transform = 'translate(-50%,' + (alt - balonH).toFixed(0) + 'px) scale(' + s.toFixed(3) + ')';
  }

  /* ================= KUTLAMA ================= */
  function kutla() {
    var r = DV.rasgele(7), s = '', i;
    for (i = 0; i < 40; i++) { var b = 18 + r() * 22;
      s += '<i style="left:' + (r() * 100).toFixed(1) + '%;animation-duration:' + (4.5 + r() * 4).toFixed(1) + 's;animation-delay:' + (-r() * 8).toFixed(1) + 's"><svg width="' + b + '" height="' + b + '" viewBox="0 0 40 40" style="animation-duration:' + (1.6 + r() * 2).toFixed(1) + 's">' +
        (i % 3 ? P('M8 6 L34 12 L30 32 L5 27Z', GK[i % 7], 3.5) : P(yildizYol(20, 21, 18, 8), GK[i % 7], 3.5)) + '</svg></i>'; }
    el.bitis.querySelector('.yagmur').innerHTML = s;
    var rk = (D.meyve && D.meyve.renkler) || [], hic = rk.indexOf(true) < 0, y = el.bitis.querySelectorAll('.yy');
    for (i = 0; i < 7; i++) y[i].classList.toggle('dolu', hic || !!rk[i]);
  }
  /* yay üzerinde 7 yıldız yuvası */
  function tacYildizlar() {
    var s = '', i;
    for (i = 0; i < 7; i++) {
      var a = (166 - i * 152 / 6) * Math.PI / 180, x = 500 + Math.cos(a) * 386, y = 390 - Math.sin(a) * 292, yy = yildizYol(x, y, 60, 31);
      s += '<g class="yy">' + P(yy, 'rgba(255,255,255,.8)', 7, 'stroke-dasharray="15 10"') + '<g class="tam" style="animation-delay:' + (.9 + i * .3).toFixed(2) + 's">' + P(yildizYol(x + 4, y + 6, 61, 33), M, 8) + P(yy, GK[i], 7) +
        Y('M' + (x - 2) + ' ' + (y - 46) + ' L' + (x - 10) + ' ' + (y - 14) + ' L' + (x - 34) + ' ' + (y - 12) + ' L' + (x - 12) + ' ' + (y - 2) + 'Z', '#fff', 'opacity=".75"') + goz(x - 12, y - 2, 8) + goz(x + 13, y - 2, 8) + P('M' + (x - 11) + ' ' + (y + 13) + ' Q' + x + ' ' + (y + 25) + ' ' + (x + 11) + ' ' + (y + 13), null, 5) + '</g>' +
        '<circle class="cak" cx="' + x + '" cy="' + y + '" r="66" fill="none" stroke="#fff" stroke-width="12" style="animation-delay:' + (1.2 + i * .3).toFixed(2) + 's"/></g>';
    }
    return s;
  }
  /* finalde "yeniden" ve "ev" büyüyerek gelir; kutlama görülmeden dokunulamaz */
  var sonT = 0;
  function sonKilit(a) { for (var i = 0; i < el.sonDg.length; i++) el.sonDg[i].classList.toggle('kilit', a); }
  function sonGuncelle(dt) { if (bittiMi && sonT > 0 && !D.durdu) { sonT -= dt; if (sonT <= 0) sonKilit(false); } }
  DV.on('bitti', function () { if (bittiMi) return; sonT = 4.5; sonKilit(true); dokunSil(); ogretBit(); bittiMi = true; balonT = 0; goster('balon', false); goster('hud', false); goster('at', false); goster('heykel', false); son.hud = son.gorun = false; kutla(); goster('bitis', true); });

  /* ================= PARMAK ÖĞRETİMİ (ebeveyn: "başta çıksın, sonra kaybolsun"): ilk yürüyüşte en çok 5 sn. 1 sn sürükleyen bir daha hiç görmez.
     Hiç öğrenemeyene yalnız bir kez daha: ilk kovalamacanın 5. sn'sinde 4 sn. Sonra asla (kaydırak, son koşu dahil). Feza'nın ayaklarının altında. ================= */
  var o = { no: null, x: 0, x0: 0, oynadi: false, surukle: 0, ilk: 0, ikinci: 0, kovT: 0, acik: false, y: 0 };
  addEventListener('pointerdown', function (e) { if (o.no === null && e.target.id === 'tuval') { o.no = e.pointerId; o.x = o.x0 = e.clientX; o.oynadi = false; } }, true);
  addEventListener('pointermove', function (e) { if (e.pointerId !== o.no) return; o.x = e.clientX; if (Math.abs(o.x - o.x0) > 30) o.oynadi = true; }, true);
  ['pointerup', 'pointercancel'].forEach(function (t) { addEventListener(t, function (e) { if (e.pointerId === o.no) o.no = null; }, true); });
  function ogret(dt) {
    var oyunda_ = D.basladi && !bittiMi && !D.durdu && D.kontrol;
    if (!ogrendi && oyunda_ && o.no !== null && o.oynadi) { o.surukle += dt; if (o.surukle >= 1) { ogrendi = true; if (!test) yaz('ogrendi', '1'); } }
    var a = false;
    if (!ogrendi && oyunda_) {
      if (D.mod === 'kesif' && o.ilk < 5) a = true;
      else if (D.mod === 'kovalamaca' && D.an === 'kacis1') { o.kovT += dt; a = o.kovT >= 5 && o.ikinci < 4; }
    }
    if (a) { if (D.mod === 'kesif') o.ilk += dt; else o.ikinci += dt; }
    else if (o.acik && D.mod !== 'kesif' && D.mod !== 'binek') o.ilk = 5; // ilk yürüyüş bitti
    if (boyun.kalan > 0 && !D.durdu) { boyun.kalan -= dt; if (D.kontrol && o.no === null) a = true; }
    if (a !== o.acik) { if (!a && o.ilk > 0) o.ilk = 5; o.acik = a; o.y = 0; o.yan = 0; goster('ogren', a); ust.classList.toggle('ogretiyor', a); }
    if (!a) return;
    var f = D.oyuncu, fa = ekran(f.x, f.y - .05, f.z), ft = ekran(f.x, f.y + 1.4, f.z), enAlt = innerHeight - 100, y = innerHeight * .78, x = innerWidth / 2; // alt dışlama şeridinden uzak
    if (fa) {
      if (fa.y + 42 <= enAlt) { y = Math.max(y, fa.y + 42); o.yan = 0; }
      else { y = Math.min(y, enAlt); if (ft && ft.y < y + 100) { if (!o.yan) o.yan = fa.x > innerWidth / 2 ? -1 : 1; x = DV.kis(fa.x + o.yan * 330, 360, innerWidth - 380); if (Math.abs(x - fa.x) < 250) x = fa.x > innerWidth / 2 ? 200 : innerWidth - 200; } }
    }
    if (o.y) { x = DV.yaklas(o.x2, x, 5, dt); y = DV.yaklas(o.y, y, 5, dt); }
    if (!o.y || Math.abs(y - o.y) > .5 || Math.abs(x - o.x2) > .5) { o.y = y; o.x2 = x; el.ogren.firstChild.style.transform = 'translate3d(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px,0)'; }
  }

  /* ================= DOKUNMALI ANLAR (SPEC2 §6b): yalnız gösterge; dokunuşu senaryo dinler, burada hiçbir şey yutulmaz ================= */
  var dok = null, dokBekle = 0, isT = 0, dv = null;
  function dokunKur() {
    var k = kutu('dokun', '<div class="el"><div class="patla"></div><div class="elk">' + el_() + '</div></div>');
    el.dokel = k.querySelector('.el');
    el.hapsu = yeni(k, 'hapsu', S('0 0 200 196', hapsuBalon()));
    el.yumb = yeni(k, 'hapsu yumb', S('0 0 200 196', yumurtaBalon()));
  }
  /* yumurta: "vur, çatlasın" balonu; her vuruşta (data-k 0→3) çatlak büyür */
  function yumurtaBalon() {
    var y = 'M100 24 C128 24 150 72 150 104 C150 134 128 150 100 150 C72 150 50 134 50 104 C50 72 72 24 100 24Z';
    return P('M100 6 C160 6 192 38 192 86 C192 132 160 162 124 164 L100 190 L84 164 C40 162 8 132 8 86 C8 38 40 6 100 6Z', '#fff', 7) +
      P(y, '#fff3cf', 6) + E(78, 70, 9, 13, '#ff9a3c') + E(124, 108, 11, 9, '#58c7ea') + E(82, 124, 9, 8, '#8fe06a') +
      '<g class="c0">' + P('M100 24 L90 48 L108 60 L96 76', null, 6) + '</g><g class="c1">' + P('M96 76 L112 90 L92 106 M108 60 L132 66', null, 6) + '</g><g class="c2">' + P('M92 106 L106 126 L98 149 M92 106 L62 100 M112 90 L146 92', null, 6) + '</g>' +
      P('M30 46 L48 58 M170 46 L152 58 M22 92 L40 94 M178 92 L160 94', null, 7);
  }
  var yumYakin = false, yumGoruldu = false; // yumurta anı bir kez başladıysa (çatladı, yavru kucakta) balon bir daha çıkmaz
  function yumurtaYaklas() { // yumurtaya yürürken balon şimdiden üstünde (el, dokunma anında gelir)
    var a = !dok && !yumGoruldu && D.an === 'yumurta' && D.mod === 'kesif' && D.oyuncu.m > 15 && D.oyuncu.m < 26 && !(DV.senaryo && DV.senaryo.S && DV.senaryo.S.y) && !D.durdu && !bittiMi, h = null;
    if (a) { if (!dv) dv = new THREE.Vector3(); if (DV.yavru && DV.yavru.basYeri) { var v = DV.yavru.basYeri(dv); h = ekran(v.x, v.y, v.z); } a = !!h; }
    if (a !== yumYakin) { yumYakin = a; if (a) el.yumb.setAttribute('data-k', '0'); el.yumb.classList.toggle('var', a); if (!dok) goster('dokun', a); }
    if (a) balonYeri(el.yumb, h.x, h.y - 20);
  }
  function balonYeri(e, x, y) { e.style.transform = 'translate3d(' + DV.kis(x, 110, innerWidth - 110).toFixed(0) + 'px,' + DV.kis(y, 212, innerHeight - 90).toFixed(0) + 'px,0)'; }
  /* kütük: yavrunun yanında "burnuna dokun" balonu; her dokunuşta (data-k 0→3) kızarıklık iner, hapşırık kıvrımları azalır, 3'te güler */
  function hapsuBalon() { // tek bakışta "burnuna dokun": yandan yavru başı, burnunda hapşırık kıvrımı, burnuna dokunan parmak
    function kivrim(d, n) { return '<g class="d' + n + '">' + P(d, null, 10) + P(d, null, 4.5, 'style="stroke:#58c7ea"') + '</g>'; }
    var bas = 'M30 82 C28 46 56 32 80 36 C100 38 108 56 120 60 C142 60 152 70 150 84 C148 102 126 108 104 106 C92 122 70 126 54 120 C38 114 31 100 30 82Z';
    return P('M100 6 C160 6 192 38 192 86 C192 132 160 162 124 164 L100 190 L84 164 C40 162 8 132 8 86 C8 38 40 6 100 6Z', '#fff', 7) +
      '<g transform="translate(200 0) scale(-1 1)">' +
      P('M36 58 L30 40 L47 46 L50 28 L64 39 L78 28 L80 38', '#ff9a3c', 4) + P(bas, '#ffe39a', 5.5) + P('M94 94 Q114 102 138 92', null, 4.5) +
      goz(72, 66, 13) + '<g class="kas">' + P('M58 50 L84 44', null, 5) + '</g>' +
      '<g class="mutlu">' + E(72, 66, 15, 17, '#ffe39a') + P('M60 70 Q72 54 84 70', null, 5.5) + '</g>' +
      '<g class="burun">' + E(136, 76, 14, 11, '#ff6f61" fill-opacity=".55') + '</g>' + C(138, 73, 3.4, M) +
      kivrim('M140 50 C136 34 150 22 162 28 C174 36 166 50 156 46 C150 43 153 36 159 38', 1) + kivrim('M112 42 C106 30 112 20 122 22 C130 26 126 36 119 33', 2) + kivrim('M166 62 Q178 56 184 62 M164 80 L182 82', 3) +
      '<g transform="translate(147 84) rotate(-48)"><g class="parmak">' + el_().replace('<svg', '<svg x="-25" y="-4" width="66" height="83"') + '</g></g></g>';
  }
  /* işaretin dünyadaki yeri: her karede yeniden okunur; kükremede rozetin üstü */
  function dunyaYeri(tur) {
    if (tur === 'kukre') { var r = el.kukre.querySelector('.rozet').getBoundingClientRect(); return { x: r.left + r.width * .62, y: r.top + r.height * .55 }; }
    if (tur === 'oksa' && DV.trex && DV.trex.burun) { if (!dv) dv = new THREE.Vector3(); var v = DV.trex.burun(dv) || dv; return ekran(v.x, v.y, v.z); }
    return ekran(dok.x, dok.y, dok.z);
  }
  function dokunGuncelle(dt) {
    yumurtaYaklas();
    if (!dok) return;
    if (dok.tur === 'yumurta') { el.yumb.classList.toggle('var', !D.durdu && !bittiMi); var e = ekran(dok.x, dok.y, dok.z); if (e) balonYeri(el.yumb, e.x, e.y - 70); }
    if (dokBekle > 0) dokBekle -= dt;
    if (dok.tur === 'sus') { el.hapsu.classList.toggle('var', !D.durdu && !bittiMi); var h = ekran(dok.x, dok.y, dok.z); if (h) hapsuYeri(DV.kis(h.x, 90, innerWidth - 110), DV.kis(h.y, 90, innerHeight - 150)); }
    var goz = dokBekle <= 0 && !D.durdu && !bittiMi;
    if (goz !== dok.gorunur) { dok.gorunur = goz; el.dokel.classList.toggle('var', goz); }
    if (!goz) return;
    var p = dunyaYeri(dok.tur) || { x: innerWidth / 2, y: innerHeight * .55 };
    var x = DV.kis(p.x, 90, innerWidth - 110), y = DV.kis(p.y, 90, innerHeight - 150);
    el.dokel.style.transform = 'translate3d(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px,0)';
    if (dok.tur === 'sus') hapsuYeri(x, y); else if (dok.tur === 'yumurta') balonYeri(el.yumb, x, y - 70);
  }
  /* balon yavrunun başının yanında */
  function hapsuYeri(x, y) {
    /* Feza yavruyu kucağında tutar: balon yüzünü örtmesin diye yavrunun yanında, hafif yukarıda */
    var bx = DV.kis(x > 260 ? x - 160 : x + 170, 110, innerWidth - 110), by = DV.kis(y + 40, 232, innerHeight - 90);
    el.hapsu.style.transform = 'translate3d(' + bx.toFixed(0) + 'px,' + by.toFixed(0) + 'px,0)';
  }
  function karsilik() { if (dok) { dokBekle = dok.tur === 'yumurta' ? 1 : 4; dok.gorunur = false; el.dokel.classList.remove('var'); } }
  function dokunSil() { dok = null; if (el.dokel) { el.hapsu.classList.remove('var'); el.yumb.classList.remove('var'); yumYakin = false; el.dokel.classList.remove('var'); goster('dokun', false); goster('kukre', false); } }
  DV.on('dokunIste', function (v) {
    if (!el.dokun) return;
    if (v.tur === 'yumurta') yumGoruldu = true;
    if (dok && dok.tur === v.tur) { dok.x = v.x; dok.y = v.y; dok.z = v.z; return; } // aynı an: yalnız yer tazelenir
    dok = { tur: v.tur, x: v.x, y: v.y, z: v.z, gorunur: false }; dokBekle = v.tur === 'sus' ? .3 : 0;
    el.dokel.classList.toggle('oksa', v.tur === 'oksa'); el.dokel.classList.toggle('sus', v.tur === 'sus'); // sus: yavrunun burnunda küçük okşama
    if (v.tur === 'kukre') { kk.n = 0; var b = el.kukre.querySelectorAll('.bonc i'); for (var i = 0; i < 4; i++) b[i].classList.remove('dolu'); goster('kukre', true); }
    el.hapsu.classList.remove('var'); el.hapsu.setAttribute('data-k', '0'); el.yumb.classList.remove('var'); el.yumb.setAttribute('data-k', '0'); yumYakin = false;
    goster('dokun', true);
  });
  DV.on('dokunBitti', dokunSil);
  DV.on('susTik', function (v) { if (dok) { var no = Math.min(3, (v && v.no) || 1); el.hapsu.setAttribute('data-k', no); dokBekle = no >= 3 ? 99 : 1.2; dok.gorunur = false; el.dokel.classList.remove('var'); } });
  DV.on('yumurtaTik', function (v) { if (el.yumb) el.yumb.setAttribute('data-k', Math.min(3, (v && v.no) || 1)); karsilik(); }); DV.on('oksama', function (v) { if (v.oran > 0) karsilik(); });

  /* ================= HEYKEL OYUNU İŞARETİ (SPEC3 §B1): uyarı/bakışta kalkan el + heykel Feza, yürürken yeşil ayaklar. Yazı yok. ================= */
  function kalkanEl() {
    var y = 'M62 190 C40 170 22 140 12 122 C2 104 24 94 38 112 L52 128 L50 40 C50 20 76 20 77 40 L80 92 L84 22 C85 2 111 2 111 22 L112 92 L118 32 C121 12 145 16 143 36 L140 100 L150 58 C156 40 178 46 173 66 L164 132 C160 164 148 178 138 190Z';
    return P(y, '#fff', 9) + noktalar('M140 100 L164 132 C160 164 148 178 138 188 L92 188 C128 168 142 140 140 100Z', '#ff4d5e', .5, 11) + P('M80 92 V112 M112 92 V114 M140 100 L138 118', null, 6) + P('M58 186 H142 V214 H58Z', '#ff4d5e', 8);
  }
  function uzuv(d, renk, k) { return '<path d="' + d + '" fill="none" stroke="' + M + '" stroke-width="' + (k + 11) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + renk + '" stroke-width="' + k + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function heykelFeza(poz) { // 1 flamingo · 2 ağaç · 3 kaslı şampiyon
    var kol = ['M78 112 L38 104 L18 80 M122 112 L162 104 L182 80', 'M80 108 L50 72 L44 26 M120 108 L150 72 L156 26', 'M76 112 L34 122 L40 74 M124 112 L166 122 L160 74'][poz];
    var bacak = ['M90 162 L88 220 M112 160 L148 182 L112 194', 'M88 162 L82 220 M112 162 L118 220', 'M86 162 L56 220 M114 162 L144 220'][poz];
    var ayak = ['M80 222 H98', 'M70 222 H90 M112 222 H132', 'M42 222 H62 M140 222 H160'][poz];
    return E(100, 230, 76, 12, '#9aa6c4', 6) + uzuv(bacak, '#4b8dff', 17) + uzuv(ayak, '#ff8a1f', 15) + uzuv(kol, '#1fa35c', 16) + P('M76 98 Q100 90 124 98 L120 166 Q100 174 80 166Z', '#1fa35c', 7) +
      '<g transform="translate(47 4)">' + fezaYuz() + '</g>';
  }
  function ayaklar() {
    function a(x, y, don) { return '<g transform="rotate(' + don + ' ' + x + ' ' + y + ')">' + E(x, y, 24, 36, '#5fd668', 8) + [-19, -6, 8, 20].map(function (dx, i) { return C(x + dx, y - 46 - (i === 1 || i === 2 ? 6 : 0), 8, '#5fd668', 6); }).join('') + '</g>'; }
    return a(68, 128, -10) + a(134, 88, 10);
  }
  var hy = { faz: '', tur: 0 };
  function heykelKur() {
    var levha = 'M22 30 Q240 6 458 26 Q476 140 456 262 Q240 280 24 264 Q6 140 22 30Z';
    kutu('heykel', '<div class="dur">' + S('0 0 480 290', Y(levha, M, 'transform="translate(8 12)"') + P(levha, '#ffe04a', 9) + noktalar(levha, '#ff9a3c', .55, 13) + '<g class="avuc" transform="translate(30 36)">' + kalkanEl() + '</g>' +
      [0, 1, 2].map(function (i) { return '<g class="poz p' + i + '" transform="translate(238 26)">' + heykelFeza(i) + '</g>'; }).join('')) + '</div>' +
      '<div class="yuru">' + S('0 0 200 200', P(damla(104, 106, 90, 3), M, 5) + P(damla(98, 98, 88, 3), '#fff', 7) + ayaklar()) + '</div>');
  }
  /* tabela T. rex'in başının karşı yanında: baş ortadayken titremesin diye pay bırakılır */
  var hyV = null;
  function heykelYani(ilk) {
    var b = D.trex.bas, cam = DV.ctx && DV.ctx.kamera; if (!b || !cam) return;
    if (!hyV) hyV = new THREE.Vector3(); hyV.copy(b).project(cam); var x = hyV.x, pay = ilk ? 0 : .12;
    if (hy.sag === undefined || ilk) hy.sag = x < 0; else if (hy.sag && x > pay) hy.sag = false; else if (!hy.sag && x < -pay) hy.sag = true;
    el.heykel.classList.toggle('sag', hy.sag);
  }
  function heykelGuncelle() {
    var h = D.heykel, faz = h && D.mod === 'gizlilik' && !bittiMi && D.basladi ? h.faz : '', dur = faz === 'uyari' || faz === 'bak';
    if (dur && (faz === 'uyari' || hy.faz !== 'uyari' && hy.faz !== 'bak')) heykelYani(hy.faz !== 'uyari'); // yan yalnız uyarıda seçilir; bakışta aynı kenarda küçülür
    if (faz === hy.faz && (!h || h.tur === hy.tur)) return;
    hy.faz = faz; hy.tur = h ? h.tur : 0;
    goster('heykel', dur || faz === 'yuru');
    var k = el.heykel; k.classList.toggle('duruyor', dur); k.classList.toggle('yuruyor', faz === 'yuru'); k.classList.toggle('bakiyor', faz === 'bak');
    for (var i = 0; i < 3; i++) k.querySelector('.p' + i).style.display = i === ((hy.tur || 1) - 1) % 3 ? '' : 'none';
    ust.classList.toggle('heykelde', dur);
  }

  /* ================= KÜKREME (SPEC3 §B4): altta 4 boncuklu "raaar" rozeti; her dokunuşta sırayla yavru, Feza, anne belirir ================= */
  var kk = { n: 0 };
  function kukreKur() {
    /* minik dinozor: kocaman gözlü, ağzı açık "raaar" */
    var agiz = P('M38 34 L46 12 L60 28 L74 6 L88 28 L104 12 L114 34', '#ff9a3c', 6) + P(damla(76, 86, 62, 9), '#8fe06a', 7) +
      E(34, 82, 11, 8, '#ff8f86') + E(118, 82, 11, 8, '#ff8f86') + goz(54, 58, 15) + goz(98, 58, 15) +
      P('M44 88 Q76 80 108 88 Q106 134 76 136 Q46 134 44 88Z', '#8a2b45', 6) + P('M58 124 Q76 104 94 124 Q78 140 58 124Z', '#ff7e93', 4) +
      P('M55 86 Q60 100 69 84 M83 84 Q92 100 97 86', '#fff', 3.5) + P('M146 66 Q160 90 146 114 M8 66 Q-6 90 8 114', null, 9);
    kutu('kukre', '<div class="rozet">' + S('0 0 160 160', agiz) + '<div class="bonc"><i></i><i></i><i></i><i></i></div></div><div class="kim yavru">' + S('0 0 104 104', yavruYuz()) + '</div><div class="kim feza">' + S('0 0 108 112', fezaYuz()) + '</div><div class="kim anne">' + S('0 0 114 114', trexYuz()) + '</div>');
  }
  DV.on('kukreTik', function (v) {
    if (!el.kukre) return; var no = v.no || ++kk.n, b = el.kukre.querySelectorAll('.bonc i'), i;
    for (i = 0; i < 4; i++) b[i].classList.toggle('dolu', i < no);
    var kim = v.kim === 'trex' ? 'anne' : v.kim, L = el.kukre.querySelectorAll('.kim');
    for (i = 0; i < L.length; i++) if (no >= 4 || L[i].classList.contains(kim)) canlandir(L[i], 'cik');
    canlandir(el.kukre.querySelector('.rozet'), 'vur');
  });

  /* uzunboyunun tepesinde sağa-sola eli: bir kez, 3 sn */
  var boyun = { kalan: 0, oldu: false };
  function boyunIste() { if (!boyun.oldu) { boyun.oldu = true; boyun.kalan = 3; } }
  DV.on('binekIstek', function (v) { if (v.ad === 'uzunboyun' && v.faz === 'ust') boyunIste(); else boyun.kalan = 0; });

  /* dönen ışınlar bir kez küçük tuvale çizilir, ekranda büyütülür: büyük CSS geçişi/maskesi açılışta takılma yapıyordu */
  function isinCiz() {
    var L = ust.querySelectorAll('canvas.isin'), i, a, r = 256;
    for (i = 0; i < L.length; i++) {
      var x = L[i].getContext('2d'); if (!x) continue;
      x.fillStyle = '#fff6c4';
      for (a = -90; a < 270; a += 18) { x.beginPath(); x.moveTo(r, r); x.arc(r, r, r, a * Math.PI / 180, (a + 7) * Math.PI / 180); x.fill(); }
      var g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(.1, '#000'); g.addColorStop(.72, 'rgba(0,0,0,0)');
      x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    }
  }

  DV.modul('arayuz', {
    durmaz: true,
    kur: async function () {
      ust.classList.add('kuruldu');
      hudKur();
      kutu('ogren', '<div class="yer"><div class="iz">' + S('0 0 420 90', P('M22 45 L76 14 V32 H150 V58 H76 V76Z', '#ffe04a', 7) + P('M398 45 L344 14 V32 H270 V58 H344 V76Z', '#ffe04a', 7)) + '</div><div class="kayan"><div class="halka"></div><div class="elk">' + el_() + '</div></div>');
      kutu('balon', balon());
      kutu('baslik', '<canvas class="isin" width="512" height="512"></canvas><div class="logo">' + logo() + '</div>' +
        [[14, 12], [83, 9], [9, 44], [89, 40], [21, 66], [78, 68], [50, 2], [68, 80]].map(function (q, i) { return '<div class="pirilti" style="left:' + q[0] + '%;top:' + q[1] + '%;animation-delay:' + (-i * .55).toFixed(2) + 's">' + S('0 0 40 40', P('M20 2 Q23 17 38 20 Q23 23 20 38 Q17 23 2 20 Q17 17 20 2Z', i % 2 ? '#fff' : '#ffe04a', 3)) + '</div>'; }).join(''));
      dugme(el.baslik, 'oynat', 'dev', basla);
      kutu('sagust'); dugme(el.sagust, 'duraklat', 'kucuk', function () { menu(true); }, true);
      kutu('bitis', '<canvas class="isin" width="512" height="512"></canvas><div class="yagmur"></div><div class="tac">' + S('0 0 1000 470', gokkusagi(500, 390, 470, 376, 24, 6) + bulut(-40, 336, 1.3) + bulut(846, 336, 1.3) + tacYildizlar()) + '</div><div class="sira"></div>');
      var s = el.bitis.querySelector('.sira');
      dugme(s, 'yeniden', 'buyuk', function () { istek('yeniden'); });
      dugme(s, 'ev', 'orta', function () { istek('baslikaDon'); });
      el.sonDg = s.querySelectorAll('.dg');
      kutu('menu', '<div class="perde"></div><div class="sira"></div>'); s = el.menu.querySelector('.sira');
      dugme(s, 'yeniden', 'orta', function () { istek('yeniden'); });
      dugme(s, 'devam', 'buyuk', function () { menu(false); });
      el.ses = dugme(s, sesAcik ? 'ses_acik' : 'ses_kapali', 'orta', function () { sesYaz(!sesAcik); });
      dokunKur();
      heykelKur(); kukreKur();
      kutu('ucan'); el.ucan.classList.add('acik');
      kutu('dik', S('0 0 200 200', '<g class="ok">' + P('M150 26 A92 92 0 0 1 188 74 M192 50 L189 78 L163 70 M50 174 A92 92 0 0 1 12 126 M8 150 L11 122 L37 130', null, 15) + P('M150 26 A92 92 0 0 1 188 74 M192 50 L189 78 L163 70 M50 174 A92 92 0 0 1 12 126 M8 150 L11 122 L37 130', null, 7, 'style="stroke:#ffe04a"') + '</g>' +
        '<g class="ipad">' + P('M57 40 Q100 36 143 39 Q148 100 144 161 Q100 165 56 162 Q52 100 57 40Z', '#ff9a3c', 6) + P('M64 48 H136 V153 H64Z', '#58c7ea', 4) + gokkusagi(100, 128, 34, 46, 4, 2) + P('M64 126 Q86 108 106 126 T136 116 V153 H64Z', '#8fd14f', 4) + '</g>'));
      isinCiz();
      addEventListener('resize', function () { son.W = 0; });
      iPad();
    },
    guncelle: function (dt, t, c) {
      if (DV.elle && !this.el) { this.el = true; ust.classList.add('elle'); var a = document.getElementById('acilis'); if (a) a.remove(); } // sabit adımlı resim testleri: geçişsiz
      var g = oyunda() && !neden.menu;
      if (g !== son.g) { son.g = g; goster('sagust', g); }
      if (g !== son.hud) { son.hud = g; goster('hud', g); if (!g) { son.gorun = false; goster('at', false); } }
      for (var i = 0; i < 7; i++) if (bekleyen[i] > 0) bekleyen[i] -= dt;
      if (g) hud(dt); kemikYurut(dt); sonGuncelle(dt);
      balonAdim(dt);
      ogret(dt);
      dokunGuncelle(dt);
      heykelGuncelle();
    }
  });

  DV.on('hazir', function () {
    var bas = false; try { bas = sessionStorage.getItem('feza-dinozor-basla') === '1'; sessionStorage.removeItem('feza-dinozor-basla'); } catch (e) { }
    if (!A.sessiz) DV.olay('sesAyar', { acik: sesAcik });
    if (test) { var a = document.getElementById('acilis'); if (a) a.remove(); return; }
    var git = function () { if (bas) basla(); else baslikAc(); };
    if (window.DV_ACILIS) DV_ACILIS.bitir(git); else git();
  });
  DV.on('sifirla', function () { if (el.ucan) sifirla(); });

  /* ---------- iPad önlemleri ---------- */
  function iPad() {
    ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart', 'dblclick'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    var dik = matchMedia('(orientation: portrait)'); function d() { neden.dik = dik.matches; goster('dik', dik.matches); tazele(); }
    dik.addEventListener('change', d); d();
    function g() { var h = document.hidden; if (h && oyunda() && !test) menu(true); neden.gizli = h; tazele(); if (!h && D.basladi) tamEkranUyanik(); }
    document.addEventListener('visibilitychange', g); addEventListener('pagehide', function () { if (oyunda() && !test) menu(true); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && (oyunda() || neden.menu)) menu(!neden.menu); if ((e.key === 'Enter' || e.key === ' ') && el.baslik.classList.contains('acik')) basla(); });
    if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator && !A.sw0) navigator.serviceWorker.register('sw.js').catch(function () { });
  }
})();
