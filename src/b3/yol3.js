/* 3. BÖLÜM HARİTASI: "Hıçkıran Yanardağ". yol.js / b2/yol2.js ile AYNI arayüz (DV.yol). Sahibi: arazi ajanı (bölge metreleri SPEC5 §2'de; değiştirmeden önce main'e sor).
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
  var egri = anahtar([[-80, 0], [0, 0], [44, 2], [90, -9], [140, 7], [196, -5], [240, 5], [290, 0], [356, 0], [400, 14], [446, 4], [470, 2], [520, -9], [570, 4], [604, 0], [668, 0], [702, 6], [742, -5], [786, 0], [800, 0], [1060, 0]]);
  var OVA = 2;
  var taban = anahtar([[-80, 21], [0, 20], [44, 20], [120, 24], [200, 28], [212, 30], [290, 34], [356, 36], [400, 43.4], [445, 52.4], [456, 53], [470, 50.6], [590, 31], [604, 30], [648, 30], [664, 34.4], [700, 47.6], [750, 66.6], [774, 74.8], [788, 78.4], [800, 80], [862, 80], [918, 80], [960, 58], [1060, 8]]);
  var yariEn = anahtar([[-80, 14], [30, 14], [50, 8.5], [196, 8.5], [212, 12], [284, 12], [296, 11], [350, 11], [364, 6], [444, 6], [456, 8], [470, 6], [588, 6], [604, 9], [668, 9], [690, 6.5], [784, 6.5], [799, 18], [1060, 18]]);
  /* yanların yükselişi (m). Eksi = uçurum / manzara */
  var sol = anahtar([[-80, 8], [45, 7], [190, 8], [214, -4], [284, -4], [298, 9], [350, 9], [368, -18], [444, -20], [458, -6], [474, 4], [588, 5], [606, 8], [668, 9], [690, 8], [770, 8], [806, -22], [1060, -22]]);
  var sag = anahtar([[-80, 8], [45, 9], [190, 9], [214, 11], [284, 11], [298, 9], [350, 9], [368, 14], [444, 14], [458, -4], [474, 4], [588, 5], [606, 8], [668, 9], [690, -18], [784, -20], [806, -22], [1060, -22]]);
  function g(x, z) { return Math.sin(x * 0.11 + z * 0.07) * 0.5 + Math.sin(x * 0.043 - z * 0.091 + 1.7) * 0.8 + Math.sin(x * 0.23 + z * 0.19 + 4) * 0.22; }
  /* parlayan (kor) nehir: yolu dik keser. Yolda (|d| < 4) 3 m'lik yarık (m 632.5–635.5; kor kıyının 0,5 m altında: kıyıdan görünür), yana doğru geniş nehir.
     dm(d) = ortası, enF(d) = yarı eni, y = yüzeyi, kiyi = iki düz kıyının yüksekliği; en = geniş yerin yarı eni (sayı bekleyen eski kod) */
  var KOR = { m0: 627, m1: 641, y: 29.5, en: 3.7, kiyi: 30, enF: function (d) { return 1.5 + 2.2 * yum(4, 9, Math.abs(d)); }, dm: function (d) { return 634 + 2.6 * Math.sin(d * 0.07) * yum(5, 14, Math.abs(d)); } };
  var KOPRU = { m: 634, d: 0, g0: 632.2, g1: 635.8 };                          // babanın köprü olduğu yer; g0/g1 = yarığın sağlam ağızları
  var TERAS = { m0: 800, m1: 862, y: 80 };                                     // zirvedeki geniş düzlük
  var DAG = { m: 905, d: 0, taban: 80, r0: 42, tepe: 138, agizR: 12 };         // yanardağın gerçek yeri (çizen: yanardag.js)
  var KRATER = { m: 905, d: 0, r: 12, y: 138, tikac: { m: 905, d: 0, r: 8, y: 141 } };
  function pencere(a, b, c, d, x) { return yum(a, b, x) * (1 - yum(c, d, x)); }
  /* traverten basamakları: düz havuz + dik kenar. ham = basamaksız yükseklik (arazi.js havuzları bununla boyar) */
  var BAS = 1.5, ham = new Float64Array(1); // dizi: her çağrıda sayı nesnesi (çöp) doğmasın
  function basamak(h) { var r = h / BAS, f = Math.floor(r); return BAS * (f + yum(0.66, 1, r - f) * 0.94 + 0.06 * (r - f)); }
  function yanAl(t, m, a, w) { var y = t(m), k = yum(w + 4, w + 40, a); return k > 0 ? y + ((t(m - 22) + t(m - 11) * 1.5 + y * 1.5 + t(m + 11) * 1.5 + t(m + 22)) / 6.5 - y) * k : y; } // uzakta yamaçlar yumuşak dönüşür
  function yukseklik(x, z) {
    var m = -z, d = x - egri(m), w = yariEn(m), a = Math.abs(d), G = g(x, z), h = taban(m);
    var ic = 1 - yum(w * 0.7, w * 1.5, a); h += G * (0.08 + 0.75 * (1 - ic));
    var kk = m > 456 && m < 606 ? pencere(458, 474, 586, 604, m) : 0; if (kk > 0) { var ko = Math.min(a, w + 2.5) / (w + 2.5); h += 2.7 * ko * ko * kk; } // kara kum: yarım boru (ortası değişmez)
    var yan = a > w + 4 ? yanAl(d < 0 ? sol : sag, m, a, w) : d < 0 ? sol(m) : sag(m), as = yum(1.5, -1.5, yan), ck = Math.max(0, a - w - 11), wk = w + as * (1.5 + 1.1 * Math.sin(m * 0.31 + (d < 0 ? 2 : 0)) + 0.55 * Math.sin(m * 0.83 + d * 0.1)); // uçurum kenarı girintili
    h += yan * (as > 0 ? yum(wk + 2.5, wk + 17, a) * as : 0) + yan * (as < 1 ? yum(w * 1.02, w + 26, a) * (1 - as) : 0) + DV.kar(-0.6, 1.1, yum(-2, 2, yan)) * yum(wk, wk + 3.2 + 2 * as, a);
    if (yan < 0) h -= ck * 0.5 * Math.min(1, -yan / 10);
    var tr = m > 200 && m < 296 ? pencere(204, 216, 280, 292, m) * yum(w - 1.5, w + 2.5, a) : 0; if (tr > 0 || (m > 198 && m < 298)) ham[0] = h; if (tr > 0) h += (basamak(h) - h) * tr;
    if (m > 780) { // teras düzlüğü ve dağın omzu: koninin (yanardag.js) altında zemin 80'de, çevresi eteğe doğru iner
      if (m < 880) h += (TERAS.y + G * 0.03 - h) * yum(795, 800, m) * (1 - yum(w - 0.5, w + 3.5, a));
      var qz = m - DAG.m, q = Math.sqrt(d * d + qz * qz), hk = DAG.taban - 3 * (1 - yum(33, 40, q)) + G * 0.5 * yum(44, 60, q) - 20 * yum(48, 90, q) - 0.62 * Math.max(0, q - 62) + G * 1.5 * yum(54, 74, q);
      h = DV.kar(Math.max(h, hk), hk, yum(864, 872, m));
      if (m < 808) h += yum(783, 792, m) * (1 - yum(799, 807, m)) * yum(4.5, 9.5, a) * (0.85 + 1.05 * Math.sin(d * 0.40 + 1.2 + 0.12 * (m - 795)) + 0.5 * Math.sin(d * 0.93 + 0.4)); } // zirvenin eşiği: yolun iki yanında yumuşak tümsekler, düz çizgi yok
    if (h < OVA) h = OVA + (h - OVA) * 0.12;
    if (m > KOR.m0 - 20 && m < KOR.m1 + 20) {
      var dz = (1 - yum(5, 9, a)) * yum(612, 623, m) * (1 - yum(648, 658, m)); if (dz > 0) h += (KOR.kiyi - h) * dz; // yolda iki kıyı dümdüz ve sağlam
      var ge = yum(4, 9, a), ke = KOR.enF(d), dd = Math.abs(m - KOR.dm(d)); h += (Math.min(h, KOR.y - 1.7) - h) * (1 - yum(ke - 0.15 - 0.75 * ge, ke + 0.3 + (1.1 + Math.min(6, Math.max(0, h - KOR.y - 2) * 0.5)) * ge, dd)); }
    return h;
  }
  var ANLAR = [
    { id: 'baslik', m0: -1, m1: 0, mod: 'baslik' },
    { id: 'sabah', m0: 0, m1: 44, mod: 'kesif' },
    { id: 'egrelti3', m0: 44, m1: 200, mod: 'kovalamaca' },
    { id: 'gayzer', m0: 200, m1: 290, mod: 'kovalamaca' },
    { id: 'davul', m0: 290, m1: 356, mod: 'kesif' },
    { id: 'yamac3', m0: 356, m1: 450, mod: 'kovalamaca' },
    { id: 'karakum', m0: 450, m1: 604, mod: 'kayma' },
    { id: 'kor', m0: 604, m1: 668, mod: 'kesif' },
    { id: 'sirt', m0: 668, m1: 792, mod: 'kovalamaca' },
    { id: 'zirve3', m0: 792, m1: 848, mod: 'son' }
  ];
  /* Engeller: yol.js / yol2.js türleri + gayzer (r, no; basınca havaya kaldırır), davul (r, no, nota; basınca çalar), kortas (kor nehrindeki taş) */
  var E = [];
  function ek(tur, m, d, o) { E.push(Object.assign({ tur: tur, m: m, d: d }, o || {})); }
  ek('yuva', -34, -10, { r: 5, eski: true });                   // görünmez; ortak dosyalar bir 'yuva' bekler
  [[70, -4.6, 1.2], [112, 4.6, 1.2], [146, -4.6, 1.2], [184, 4.4, 1.2]].forEach(function (a) { ek('agac', a[0], a[1], { r: a[2] }); });
  ek('kutuk', 104, 0, { en: 7, r: 0.4 }); ek('kutuk', 168, 0, { en: 7, r: 0.4 });
  [[214, 0], [226, -4], [238, 3.5], [250, -2.5], [262, 2], [275, 0]].forEach(function (a, i) { ek('gayzer', a[0], a[1], { r: 1.7, no: i }); });
  [[313, -4.7], [315.6, -2.8], [317.4, 0], [315.6, 2.8], [313, 4.7]].forEach(function (a, i) { ek('davul', a[0], a[1], { r: 1.35, no: i, nota: i }); });
  [[380, 3.4, 1.1], [428, -3.4, 1.1]].forEach(function (a) { ek('kaya', a[0], a[1], { r: a[2] }); });
  ek('kortas', 640, -2.1, { r: 0.8 });                           // yavrunun kaldığı taş: KARŞI kıyıda
  var MV = [];
  function itele(m, d) {
    for (var k = 0; k < 4; k++) E.forEach(function (e) {
      if (e.tur !== 'agac' && e.tur !== 'kaya') return;
      var dm = m - e.m, q = (e.r || 1) + 1.1; if (Math.abs(dm) >= q) return;
      var g = Math.sqrt(q * q - dm * dm) + 0.02; if (Math.abs(d - e.d) < g) d = e.d + (d >= e.d ? g : -g);
    });
    var w = Math.max(0.6, yariEn(m) - 1.1); return Math.max(-w, Math.min(w, d));
  }
  /* Yaprak demetleri (kemiğin/balığın yerine; Stegosaurus ot yer) */
  [[74, 0], [124, -1], [160, 1.2], [206, 0], [366, 0], [404, 1.4]].forEach(function (p) { MV.push({ m: p[0], d: itele(p[0], p[1]), h: 0.45, tur: 'yaprak' }); });
  /* 7 yıldız = 7 macera; ver: senaryo verir (tasVer{no}) */
  var RT = [{ m: 92, d: 0 }, { m: 180, d: 0 }, { m: 262, d: 2, ver: true }, { m: 350, d: 0, ver: true }, { m: 530, d: 0 }, { m: 660, d: 0, ver: true }, { m: 756, d: 0 }]
    .map(function (p, i) { p.no = i; if (!p.ver) p.d = itele(p.m, p.d); return p; });
  var ONDEN = [[66, 84], [156, 174], [246, 262], [384, 400]];               // kamera Feza'nın önünde, Stegosaurus arkada
  var Y = DV.yol = { BOLUM: 3, OVA: OVA, ONDEN: ONDEN, DOSTLAR: {}, KOR: KOR, KRATER: KRATER, KOPRU: KOPRU, TERAS: TERAS, DAG: DAG,
    BAS: -60, SON: 1000, egri: egri, taban: taban, yariEn: yariEn, sol: sol, sag: sag, yukseklik: yukseklik, ham: function () { return ham[0]; }, BASAMAK: BAS,
    NEHIR: { yok: true, m0: -9999, m1: -9998, y: -99, su: function () { return 0; }, selale: { m: -9999, d: 0, en: 0 } }, DERE: null, ANLAR: ANLAR, ENGEL: E, MEYVE: MV, RENKTAS: RT,
    /* gün akışı: 0 altın sabah · 0.4 gündüz · 0.8 gün batımı · 1 mor-turuncu alacakaranlık (patlama gösterisi); goruntu.js kullanır */
    gun: anahtar([[-60, 0], [200, 0.2], [356, 0.4], [600, 0.6], [740, 0.8], [800, 0.92], [850, 1], [1060, 1]]),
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
