/* Vadinin haritası: HERKESİN ortak doğrusu. Sahibi: ana ajan.
   (m, d): m = yol boyunca metre (ileri), d = yolun ortasından sağa metre (ileri bakarken SAĞ = +).
   Dünya: z = -m, x = egri(m) + d. İleri yön -Z. */
(function () {
  'use strict';
  var kis = DV.kis, yum = DV.yum;
  function anahtar(tab) { // yumuşak ara değer: [[m, deger], ...]; eğimler bir kez hesaplanır, çağrıda çöp üretmez
    var n = tab.length, M = new Float64Array(n), V = new Float64Array(n), E = new Float64Array(n), son = 1;
    for (var k = 0; k < n; k++) { M[k] = tab[k][0]; V[k] = tab[k][1]; }
    for (k = 1; k < n - 1; k++) E[k] = (V[k + 1] - V[k - 1]) / (M[k + 1] - M[k - 1]);
    return function (m) {
      if (m <= M[0]) return V[0]; if (m >= M[n - 1]) return V[n - 1];
      var i = son; while (M[i] < m) i++; while (i > 1 && M[i - 1] >= m) i--; son = i;
      var h = M[i] - M[i - 1], t = (m - M[i - 1]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * V[i - 1] + (t3 - 2 * t2 + t) * h * E[i - 1] + (-2 * t3 + 3 * t2) * V[i] + (t3 - t2) * h * E[i];
    };
  }
  var egri = anahtar([[-80, 0], [0, 0], [45, 4], [95, 18], [150, 2], [205, 30], [265, 8], [320, 26], [365, 30], [450, 14], [505, 34], [575, 20], [615, 34], [655, 20], [700, 32], [740, 26], [860, 26]]);
  var taban = anahtar([[-80, 41], [0, 40], [45, 40], [95, 42], [160, 40], [240, 43], [320, 40], [365, 40], [450, 41], [510, 38], [532, 36.6], [555, 38], [574, 39], [582, 37.5], [648, 11], [657, 10], [700, 11], [740, 13], [790, 14], [860, 15]]);
  var yariEn = anahtar([[-80, 13], [30, 13], [48, 7], [85, 8], [100, 8], [340, 7.5], [346, 3], [366, 3], [378, 13], [440, 13], [455, 7], [515, 7], [572, 6], [578, 2.6], [650, 2.6], [660, 7], [735, 8], [748, 15], [860, 15]]);
  /* yanların yükselişi (m): sol ve sağ. Eksi = uçurum/manzara */
  var sol = anahtar([[-80, 9], [40, 8], [95, 7], [200, 10], [320, 14], [355, 16], [410, 5], [470, 6], [512, 1.5], [530, -9], [560, -19], [600, -20], [636, -13], [664, -1], [700, 9], [790, 18], [860, 26]]);
  var sag = anahtar([[-80, 7], [40, 6], [95, 9], [200, 8], [320, 12], [355, 16], [410, 7], [470, 12], [560, 14], [600, 17], [650, 12], [700, 8], [742, 4], [768, -7], [800, -9], [860, -9]]);
  function g(x, z) { return Math.sin(x * 0.11 + z * 0.07) * 0.5 + Math.sin(x * 0.043 - z * 0.091 + 1.7) * 0.8 + Math.sin(x * 0.23 + z * 0.19 + 4) * 0.22; }
  var NEHIR = { m0: 519, m1: 545, y: 36.15 };
  var DERE = { m0: 580, m1: 652, d: 5.4 };
  function KY(m) { return yum(572, 588, m) * (1 - yum(638, 658, m)); } // kaydırağın sağı: dik kaya duvarı (şelale buradan dökülür)
  function yukseklik(x, z) {
    var m = -z, d = x - egri(m), w = yariEn(m), a = Math.abs(d), h = taban(m);
    var ic = 1 - yum(w * 0.7, w * 1.5, a);
    h += g(x, z) * (0.08 + 0.75 * (1 - ic));
    var yan = d < 0 ? sol(m) : sag(m);
    h += yan * (yan < 0 ? yum(w + 2.5, w + 15, a) : yum(DV.kar(w * 1.02, w + 4.2, KY(m)), DV.kar(w + 34, w + 13, KY(m)), a)) // eksi = gerçek uçurum: dik iner
      + DV.kar(-0.6, 1.1, yum(-2, 2, yan)) * yum(w * 1.0, w * 1.0 + 3.2, a);
    var kay = yum(574, 584, m) * (1 - yum(646, 658, m)); // kaydırak oluğu
    if (kay > 0) h += kay * (0.55 * kis(d * d / (w * w), 0, 2.2) - 0.35 * yum(w * 1.6, w * 3, a));
    if (kay > 0 && d > 0) h -= kay * 0.6 * (1 - yum(0.45, 1.7, Math.abs(d - DERE.d))); // kaydırağın sağında akan dere
    var n = yum(NEHIR.m0 - 3, NEHIR.m0 + 4, m) * (1 - yum(NEHIR.m1 - 4, NEHIR.m1 + 3, m)); // nehir yatağı
    if (n > 0) h = h * (1 - n) + Math.min(h, NEHIR.y - 0.45 - 0.9 * yum(3, 14, a)) * n;
    return h;
  }
  /* Bölümün anları. m0'a gelince senaryo o ana geçer. */
  var ANLAR = [
    { id: 'baslik', m0: -1, m1: 0, mod: 'baslik' },
    { id: 'yumurta', m0: 0, m1: 48, mod: 'kesif' },
    { id: 'isaret', m0: 48, m1: 95, mod: 'kesif' },
    { id: 'kacis1', m0: 95, m1: 343, mod: 'kovalamaca' },
    { id: 'kutuk', m0: 343, m1: 367, mod: 'sahne' },
    { id: 'egrelti', m0: 367, m1: 450, mod: 'gizlilik' },
    { id: 'kacis2', m0: 450, m1: 576, mod: 'kovalamaca' },
    { id: 'kaydirak', m0: 576, m1: 656, mod: 'kayma' },
    { id: 'sonkosu', m0: 656, m1: 740, mod: 'kovalamaca' },
    { id: 'yuva', m0: 740, m1: 790, mod: 'son' }
  ];
  /* Engeller: dünya çizer, oyun çarpışır. tur: agac (dev gövde, r), kutuk (yatık, üstünden kendiliğinden atlanır, en=yarı uzunluk),
     kaya, gecit (iki kaya arası dar yer: bosluk), camur (yavaşlatır, r), tas (nehirde basamak), birikinti (su birikintisi r), icikutuk (içinden geçilen dev kütük),
     cali (saklanma çalısı r), yuva, yumurta, iz (T. rex ayak izi) */
  var E = [];
  function ek(tur, m, d, o) { E.push(Object.assign({ tur: tur, m: m, d: d }, o || {})); }
  ek('yumurta', 27, 1.5, { r: 0.6 });
  [[56, -1.5, 1.5], [70, 2, 1.8], [82, -0.5, 2.2], [128, 3, 1.6], [312, -2, 1.8], [480, 1, 1.7], [690, -2, 1.8], [226, -1.5, 1.6], [465, -0.8, 1.6]].forEach(function (b) { ek('birikinti', b[0], b[1], { r: b[2] }); });
  [[50, 0.9], [53.5, -0.9], [57, 0.9], [60.5, -0.7]].forEach(function (b, i) { ek('iz', b[0], b[1], { r: 1.4, bas: true, no: i }); }); // üstüne zıplanan dev izler
  [[68, -1.2], [74, 1.3], [81, -1.4]].forEach(function (b) { ek('iz', b[0], b[1], { r: 0.9 }); });
  /* 1. kovalamaca: zikzak */
  [[122, -5.4, 1.3], [138, 3.2, 1.4], [148.5, -4.0, 1.5], [168, 4.2, 1.3], [214, -3.6, 1.4], [226, 3.6, 1.4], [254, 4.4, 1.3], [296, 1.6, 1.6], [308, -4.4, 1.3]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  ek('kutuk', 153, 0, { en: 6.5, r: 0.38 }); ek('kutuk', 196, 0, { en: 7, r: 0.42 }); ek('kutuk', 316, 0, { en: 7, r: 0.42 });
  ek('gecit', 248, 0, { bosluk: 0, iptal: true });
  ek('gecit', 326, 0, { bosluk: 2.1, r: 3.2 });
  ek('camur', 178, -3.5, { r: 2.4 }); ek('camur', 262, 1.5, { r: 2.6 });
  ek('icikutuk', 355, 0, { boy: 18, r: 1.55 });
  /* heykel çayırı: çalılar yalnız süs, yolun dışında */
  [[386, -9.5, 1.6], [404, 10, 1.6], [424, -10, 1.6], [440, 9.5, 1.6]].forEach(function (c) { ek('cali', c[0], c[1], { r: c[2] }); });
  /* 2. kovalamaca */
  [[476, -5.2, 1.4], [505, -4.6, 1.3], [508, 4.2, 1.3]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  [[522, 0, 1.5], [525.5, 1.2, 1.4], [529, -0.4, 1.5], [532.5, -1.6, 1.4], [536, 0.2, 1.5], [539.5, 1.4, 1.4], [543, 0, 1.5]].forEach(function (t) { ek('tas', t[0], t[1], { r: t[2] }); });
  /* son koşu */
  [[672, -4, 1.3], [684, 5.0, 1.4], [718, 4.4, 1.3], [720, -4.6, 1.3]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  ek('kutuk', 728, 0, { en: 7, r: 0.42 });
  /* zıplatan mantarlar: üstüne koşunca ~9 m ileri süzülür (iniş yerleri ağaçsız seçildi) */
  [[160, 1.5], [205, 0], [308, 2]].forEach(function (b) { ek('mantar', b[0], b[1], { r: 1.1 }); });
  /* üçboynuzun boynuzuyla dağıttığı yaprak yığınları (çarpma yok) */
  [[670, 0], [679, -1.3], [688, 1.2], [697, -0.4], [706, -1.2], [715, 1.1], [724, -0.9], [734, 1], [743, 0]].forEach(function (b) { ek('yaprakyigini', b[0], b[1], { r: 1.3 }); });
  ek('yuva', 768, 0, { r: 5 });
  E = E.filter(function (e) { return !e.iptal; });

  /* Karpuzlar (kaçış aleti) ve 7 gökkuşağı taşı. Sahibi: oyun ajanı. h: zeminden yükseklik */
  var MV = [];
  function itele(m, d) { // ağaç, kaya, geçitten en az 1 m uzak
    for (var k = 0; k < 4; k++) E.forEach(function (e) {
      if (e.tur !== 'agac' && e.tur !== 'kaya') return;
      var dm = m - e.m, q = (e.r || 1) + 1.1; if (Math.abs(dm) >= q) return;
      var g = Math.sqrt(q * q - dm * dm) + 0.02; if (Math.abs(d - e.d) < g) d = e.d + (d >= e.d ? g : -g);
    });
    var w = Math.max(0.6, yariEn(m) - 1.1); return Math.max(-w, Math.min(w, d));
  }
  /* 8 kocaman kemik (SPEC3 §A), tek tek. İlki ilk kovalamacanın başında tam ortada (öğretme). Uzunboyun (512-550) içinde kemik yok. */
  [[147, 0], [173, 0.8], [222, -1.2], [301, 1.2], [330, 0], [508, 0.4], [553, -0.5], [668, -0.8]].forEach(function (p) { MV.push({ m: p[0], d: itele(p[0], p[1]), h: 0.45, tur: 'kemik' }); });
  /* 7 yıldız = 7 macera (SPEC3 §B). ver: yolda durmaz, senaryo verir (tasVer{no}); h: yerden yükseklik (yoksa 1,15) */
  var RT = [{ m: 63.5, d: 0 }, { m: 118, d: 0 }, { m: 209.5, d: 0, h: 2.6 }, { m: 448, d: 0, ver: true }, { m: 548, d: 0, ver: true }, { m: 613, d: 0 }, { m: 700, d: 0 }]
    .map(function (p, i) { p.no = i; if (!p.ver) p.d = itele(p.m, p.d); return p; });

  /* dost dinozorların yerleri (çizen ve oynatan dostlar.js) */
  var DOSTLAR = { uzunboyun: { bekleM: 516, inM: 549 }, ucboynuz: { bekleM: 661, inM: 738 } };

  /* ÖNDEN BAKIŞ parçaları (m): kamera Feza'nın önünde, T. rex arkasında görünür. Buralarda yolun ortasında ağaç yok. */
  var ONDEN = [[90, 138], [226, 290], [452, 498], [556, 572], [676, 712]];

  var Y = DV.yol = { ONDEN: ONDEN, DOSTLAR: DOSTLAR,
    BAS: -60, SON: 830, egri: egri, taban: taban, yariEn: yariEn, sol: sol, sag: sag, yukseklik: yukseklik, NEHIR: NEHIR, DERE: DERE, ANLAR: ANLAR, ENGEL: E, MEYVE: MV, RENKTAS: RT,
    egim: function (m) { return (egri(m + 0.5) - egri(m - 0.5)); },
    yon: function (m) { return Math.atan2(Y.egim(m), -1); }, // ileri yönün y-dönüşü: three'de +Z'ye bakan model için rotation.y
    dunya: function (m, d, v) { v = v || new THREE.Vector3(); var x = egri(m) + (d || 0), z = -m; return v.set(x, yukseklik(x, z), z); },
    yerel: function (x, z) { return { m: -z, d: x - egri(-z) }; },
    an: function (id) { return ANLAR.find(function (a) { return a.id === id; }); },
    anM: function (m) { var r = ANLAR[1]; ANLAR.forEach(function (a) { if (a.id !== 'baslik' && m >= a.m0) r = a; }); return r; },
    engel: function (tur) { return E.filter(function (e) { return e.tur === tur; }); }
  };
  E.forEach(function (e) { var p = { x: egri(e.m) + e.d, z: -e.m }; e.x = p.x; e.z = p.z; e.y = yukseklik(p.x, p.z); });
  DV.modul('yol', {});
})();
