/* 2. BÖLÜM HARİTASI: "Gökteki Dev Gölge". yol.js ile AYNI arayüz (DV.yol). Sahibi: dunya ajanı (bölge metreleri SPEC4 §2'de; değiştirmeden önce main'e sor).
   (m, d): m = yol boyunca metre, d = ortadan sağa metre. Dünya: z = -m, x = egri(m) + d. İleri -Z. */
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
  var egri = anahtar([[-80, 0], [0, 0], [45, 3], [95, -12], [150, 6], [210, -8], [250, 4], [292, 8], [346, 8], [372, 4], [410, -14], [450, 4], [486, 10], [526, 2], [566, 12], [600, 12], [680, -10], [760, 8], [800, 4], [840, 24], [885, 2], [930, 16], [1060, 16]]);
  var OVA = -14;                                               // vadinin dibindeki ova (arazi.js boyar)
  var taban = anahtar([[-80, 41], [0, 40], [45, 41], [130, 46], [210, 53], [290, 58], [346, 58], [366, 52.2], [376, 50.4], [474, 50.4], [486, 50.7], [526, 56], [560, 62], [574, 62.4], [579, 57], [598, -19], [610, -21], [752, -21], [762, -16], [781, 19.5], [790, 22], [806, 25], [860, 38], [925, 57.5], [942, 61.2], [955, 62], [986, 62], [1004, 58], [1036, 34], [1070, 6]]);
  var yariEn = anahtar([[-80, 14], [30, 14], [50, 9], [205, 9], [215, 12], [284, 12], [292, 2.4], [296, 2.4], [319, 2.4], [342, 2.4], [346, 2.4], [354, 7], [372, 8.5], [470, 8.5], [484, 5], [562, 5], [572, 7], [580, 16], [770, 16], [795, 7], [925, 7], [945, 15], [1060, 15]]);
  /* yanların yükselişi (m). Eksi = uçurum / manzara */
  var sol = anahtar([[-80, 9], [45, 7], [84, 4], [118, -10], [200, -12], [218, 5], [284, 9], [292, 3], [346, 3], [372, 7], [470, 10], [486, 16], [562, 16], [574, 5], [592, 0], [770, 0], [800, 3], [824, -16], [920, -24], [945, -14], [1060, -14]]);
  var sag = anahtar([[-80, 8], [45, 9], [130, 12], [200, 12], [284, 9], [292, 4], [346, 4], [372, 8], [470, 10], [486, 16], [562, 16], [574, 5], [592, 0], [770, 0], [800, 14], [920, 14], [945, -12], [1060, -12]]);
  function g(x, z) { return Math.sin(x * 0.11 + z * 0.07) * 0.5 + Math.sin(x * 0.043 - z * 0.091 + 1.7) * 0.8 + Math.sin(x * 0.23 + z * 0.19 + 4) * 0.22; }
  /* asma köprünün altı: dy(d) = derenin su yüzeyi, dm(d) = derenin ortası */
  var KANYON = { m0: 296, m1: 342, dip: 31, dy: function (d) { return 27 + d * 0.045; }, dm: function (d) { return 319 + 5 * Math.sin(d * 0.062 + 0.6) + 2 * Math.sin(d * 0.15); } };
  /* nehir BOYUNCA gidilir: yol = suyun ortası, yüzey y sabit. su(m, yan) = suyun o yandaki yarı eni */
  var NEHIR = { m0: 372, m1: 482, y: 50.2, su: function (m, yan) { return 15.4 + 2.4 * Math.sin(m * 0.083 + yan * 1.3) + 1.6 * Math.sin(m * 0.17 + yan * 2.1); }, selale: { m: 485.5, d: 13.5, en: 3.4 } };
  var MAGARA = { m0: 488, m1: 562, r: 6.2 };                   // tünelin içi (tavan ve duvarı dunya2.js çizer; dış tepe ve ağız kemerleri arazi.js: r 6.3, m 485.5-490 ve 560-564.5)
  var UCURUM = { m: 577, inis: 786 };                          // yaprakla atlayış ve iniş
  function pencere(a, b, c, d, x) { return yum(a, b, x) * (1 - yum(c, d, x)); }
  function yukseklik(x, z) {
    var m = -z, d = x - egri(m), w = yariEn(m), a = Math.abs(d), yn = d < 0 ? -1 : 1, h, G = g(x, z);
    if (m > 562 && m < 800) { // iki uçurumun kenarı girintili çıkıntılı, inişteki duvar basamaklı (yolun kendisi düz)
      var kk = yum(5, 13, a), in_ = m > 680; h = taban(m + kk * (in_ ? 5.5 * Math.sin(d * 0.16 + 1) + 3.5 * Math.sin(d * 0.37) + 9 * yum(20, 60, a) * Math.sin(d * 0.05 + 2) : 2.4 * Math.sin(d * 0.4 + 0.5) + 1.6 * Math.sin(d * 0.9) - 1));
      if (in_ && h > OVA - 6 && h < 20) { var u = (h - OVA + 6) / 40; h += 40 * 0.062 * Math.sin(u * 18.85 + d * 0.05); } } else h = taban(m);
    var n = m > NEHIR.m0 - 3 && m < NEHIR.m1 + 6 ? pencere(NEHIR.m0 - 2, NEHIR.m0 + 6, NEHIR.m1 - 7 + 8 * yum(6, 9, a), NEHIR.m1 - 1 + 5 * yum(6, 9, a), m) : 0, W = 0;
    if (n > 0) { W = NEHIR.su(m, yn); w += (W + 1 - w) * n; }                            // su geniş: yamaç kıyıdan sonra başlar
    var ic = 1 - yum(w * 0.7, w * 1.5, a); h += G * (0.08 + 0.75 * (1 - ic));
    var yan = yn < 0 ? sol(m) : sag(m);
    h += yan * (yan < 0 ? yum(w + 2.5, w + 15, a) : yum(w * 1.02, w + 26, a)) + DV.kar(-0.6, 1.1, yum(-2, 2, yan)) * yum(w, w + 3.2, a);
    if (yan < 0) h -= Math.max(0, a - w - 9) * 0.5 * Math.min(1, -yan / 10);               // yamaç ovaya doğru iner
    if (m > 482 && m < 567) { var mg = pencere(484, 488.5, 561.5, 566, m); if (mg > 0) h += 14 * mg * yum(6.7, 10.5, a); } // mağara kayalığı: tünelin iki yanında dik kaya
    if (m > KANYON.m0 - 3 && m < KANYON.m1 + 3) {
      var k = pencere(KANYON.m0 - 1, KANYON.m0 + 6, KANYON.m1 - 6, KANYON.m1 + 1, m); if (k > 0) {
        var dd = Math.abs(m - KANYON.dm(d)), dip = KANYON.dy(d) - 0.7 + 1.1 * yum(1.6, 3.6, dd) + 5 * yum(5, 17, dd) + G * 0.5 * yum(3, 6, dd);
        /* basamaklı kaya duvar */
        var t = k < 1 ? k + 0.075 * Math.sin(k * 12.566) : 1; h += (dip - h) * t; } }
    if (n > 0) h += (Math.min(h, NEHIR.y + DV.kar(-1.9, 0.4, yum(W - 5.5, W + 0.6, a)) + (a > W ? 60 * yum(W, W + 14, a) : 0)) - h) * n;
    return h;
  }
  /* süzülürken Feza'nın olağan yüksekliği (dünya y) */
  var ucus = anahtar([[570, 63], [577, 64], [590, 60], [640, 47], [700, 41], [750, 33], [778, 25], [786, 21.6], [800, 23]]);
  var ANLAR = [
    { id: 'baslik', m0: -1, m1: 0, mod: 'baslik' },
    { id: 'veda', m0: 0, m1: 48, mod: 'kesif' },
    { id: 'yamac', m0: 48, m1: 212, mod: 'kovalamaca' },
    { id: 'agaclar', m0: 212, m1: 288, mod: 'gizlilik' },
    { id: 'kopru', m0: 288, m1: 350, mod: 'kovalamaca' },
    { id: 'nehir', m0: 350, m1: 484, mod: 'binek' },
    { id: 'magara', m0: 484, m1: 566, mod: 'kesif' },
    { id: 'suzulus', m0: 566, m1: 790, mod: 'ucus' },
    { id: 'dag', m0: 790, m1: 934, mod: 'kovalamaca' },
    { id: 'zirve', m0: 934, m1: 990, mod: 'son' }
  ];
  /* Engeller: yol.js'deki türler + devagac (r: gövde, golge: saklanma dairesi yarıçapı), kopru, kaplumbaga, isikmantar (dokununca yanar, r), halka (gökte bulut halkası, h: dünya y), ayna yok */
  var E = [];
  function ek(tur, m, d, o) { E.push(Object.assign({ tur: tur, m: m, d: d }, o || {})); }
  ek('yuva', 6, -7.5, { r: 5, eski: true });                    // 1. bölümün yuvası (anne T. rex ve yavrusu burada)
  [[70, -4.5, 1.2], [92, 4.2, 1.1], [118, -3.6, 1.2], [143, 4.6, 1.3], [171, -4.4, 1.2], [196, 3.8, 1.2]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  ek('kutuk', 106, 0, { en: 7, r: 0.4 }); ek('kutuk', 184, 0, { en: 7, r: 0.4 });
  ek('mantar', 130, 0.6, { r: 1.1 });
  [[222, -4.5], [238, 4.8], [254, -4.6], [271, 4.4]].forEach(function (a) { ek('devagac', a[0], a[1], { r: 1.9, golge: 5.2 }); });
  ek('kopru', 319, 0, { m0: 294, m1: 344, en: 1.7 });
  ek('kaplumbaga', 370, 0, { r: 2.2 });
  [[497, -3.1], [508, 3.2], [519, -3.0], [530, 3.1], [541, -3.2], [552, 3.0]].forEach(function (a, i) { ek('isikmantar', a[0], a[1], { r: 0.9, no: i }); });
  [[606, 3], [628, -6], [652, 5], [676, -4], [702, 6], [728, -5], [752, 2]].forEach(function (a, i) { ek('halka', a[0], a[1], { h: ucus(a[0]), r: 3.4, no: i }); });
  [[812, 6.2, 1.2], [846, -6.4, 1.2], [874, 6.4, 1.2], [902, -6.4, 1.2]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  ek('yuva', 966, 0, { r: 5 });                                 // zirvedeki yuva
  var MV = [];
  function itele(m, d) { // ağaç, kaya, geçitten en az 1 m uzak
    for (var k = 0; k < 4; k++) E.forEach(function (e) {
      if (e.tur !== 'agac' && e.tur !== 'kaya') return;
      var dm = m - e.m, q = (e.r || 1) + 1.1; if (Math.abs(dm) >= q) return;
      var g = Math.sqrt(q * q - dm * dm) + 0.02; if (Math.abs(d - e.d) < g) d = e.d + (d >= e.d ? g : -g);
    });
    var w = Math.max(0.6, yariEn(m) - 1.1); return Math.max(-w, Math.min(w, d));
  }
  /* Balıklar (kemiğin yerine; pterodaktile atılır). nehir: yüzen kaplumbağanın yanında zıplar */
  [[78, 0], [122, -1], [160, 1.2], [392, -3], [408, 3.2], [424, -2.6], [442, 3], [458, 0], [806, 0], [866, -1]].forEach(function (p) { MV.push({ m: p[0], d: itele(p[0], p[1]), h: p[0] > 370 && p[0] < 480 ? 1.1 : 0.45, tur: 'balik' }); });
  /* 7 yıldız = 7 macera; ver: senaryo verir (tasVer{no}) */
  var RT = [{ m: 100, d: 0 }, { m: 200, d: 0 }, { m: 284, d: 0, ver: true }, { m: 336, d: 0 }, { m: 470, d: 0, ver: true }, { m: 560, d: 0, ver: true }, { m: 752, d: 0, ver: true }]
    .map(function (p, i) { p.no = i; if (!p.ver) p.d = itele(p.m, p.d); return p; });
  var ONDEN = [[62, 104], [150, 192], [304, 332], [816, 862]];  // kamera Feza'nın önünde, pterodaktil arkada gökte
  var Y = DV.yol = { BOLUM: 2, OVA: OVA, ONDEN: ONDEN, DOSTLAR: {}, KANYON: KANYON, MAGARA: MAGARA, UCURUM: UCURUM, ucus: ucus,
    BAS: -60, SON: 1030, egri: egri, taban: taban, yariEn: yariEn, sol: sol, sag: sag, yukseklik: yukseklik, NEHIR: NEHIR, DERE: null, ANLAR: ANLAR, ENGEL: E, MEYVE: MV, RENKTAS: RT,
    /* gün akışı (m'ye göre 0 öğleden sonra · 0.5 gün batımı · 1 ay ışıklı gece); goruntu.js kullanır */
    gun: anahtar([[-60, 0], [200, 0.06], [350, 0.16], [566, 0.34], [640, 0.5], [740, 0.74], [800, 0.92], [860, 1], [1060, 1]]),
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
