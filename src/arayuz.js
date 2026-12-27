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
  var ogrendi = oku('ogrendi') === '1', B2 = DV.bolum === 2, B3 = DV.bolum === 3, YENI = DV.bolum >= 4, SON_B = 5, SON = DV.bolum === SON_B, BOLUMLER = [1, 2, 3, 4, 5], TR = DV.tercih;
  DV.bolumSayisi = BOLUMLER.length;
  /* eski ses anahtarı kalıcı ayarlara taşınır (bir kez) */
  if (!A.sessiz && oku('ses') !== null) { if (oku('ses') === '0') TR.yaz('ses', false); try { localStorage.removeItem('feza-dinozor-ses'); } catch (e) { } }
  /* Her bölümün son anı ve ilerleme oranı ayrı tutulur. */
  var KY = { bolum: 0, an: null, b: {}, o: {} }, kayitDur = false, kayitYaz_ = !test && (!A.sessiz || new URLSearchParams(location.search).has('kayit'));
  try { var ky = JSON.parse(oku('kayit') || 'null'); if (ky && ky.bolum) { KY.bolum = ky.bolum; KY.an = ky.an || null; KY.b = ky.b || {}; KY.o = ky.o || {}; if (ky.an && !ky.b) KY.b[ky.bolum] = ky.an; } } catch (e) { }
  /* Bir kerelik geçiş (ebeveyn kararı: beş bölüm de menüden seçilebilsin): kilit seçimini koru. Kayıt, yıldız ve öteki ayarlara dokunulmaz.
     Oynayarak gelinen yer 'kazan'a yazılır; ayarlardaki "Bölümleri aç" kapatılınca ona dönülür ve bu geçiş bir daha çalışmaz.
     Eski sürümler bitirilen bölümü yazmıyordu; izleri: yalnız 'ogrendi' varsa 1 bitmiş; 2 açık, onda yarım yer yok ve son oynanan 2 ya da yeniden 1 ise 2 bitmiş. */
  if (oku('surum') === '4') {
    // Eski üst sınır açıksa yeni bölümler de açık. Sıralı oynayanların kilitlerine dokunma.
    if (TR.al('acikBolum') === 3) TR.yaz('acikBolum', SON_B);
    if (kayitYaz_) yaz('surum', '5');
  } else if (kayitYaz_ && oku('surum') !== '5') {
    var sr = oku('surum'), kz = 1; try { kz = +JSON.parse(oku('ayar') || '{}').acikBolum || 1; } catch (e) { }
    if (sr === null && ogrendi && oku('kayit') === null) kz = Math.max(kz, 2);
    if (sr === '3') kz = kz === 2 ? 2 : 1; else if (kz === 2 && !KY.b[2] && (KY.bolum === 2 && !KY.an || KY.bolum === 1 && KY.an)) kz = 3;
    if (!(+oku('kazan') >= kz)) yaz('kazan', Math.min(kz, SON_B));
    TR.yaz('acikBolum', SON_B); yaz('surum', '5');
  }
  function kayitYaz() { if (kayitYaz_) yaz('kayit', JSON.stringify(KY)); }
  DV.on('an', function (v) { // ilk an (baştan) kayda değmez: eskisi silinmesin
    if (kayitDur || !D.basladi) return; if (v.id !== 'baslik') ['baslik'].forEach(function (k) { if (el[k]) goster(k, false); }); // oyun başladıysa menü üstte kalmasın
    if (test || bittiMi) return; var L = DV.yol.ANLAR, i = L.findIndex(function (a) { return a.id === v.id; }); if (i < 2) return;
    KY.bolum = DV.bolum; KY.an = v.id; KY.b[DV.bolum] = v.id; KY.o[DV.bolum] = +oran(L[i].m0).toFixed(3); kayitYaz();
  });

  /* index.html'de yoksa yedek: stil ve yükleme ekranı */
  if (!document.querySelector('link[href="style.css"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'style.css'; document.head.appendChild(l); }
  window.DV_HAZIRLIK = true;
  DV.on('yukleme', function (e) { if (!window.DV_ACILIS) return; var i = DV.sira.indexOf('isitma'), j = Math.round(e.oran * DV.sira.length); if (i < 1) DV_ACILIS.ilerle(.3 + .69 * e.oran); else if (j < i) DV_ACILIS.ilerle(.3 + .25 * j / i); else if (j === i) DV_ACILIS.ilerle(.95, 9); });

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
  function trexYuz(tek) { // sağa bakan, tatlı anne: kirpikli, dili dışarıda
    function g(ad, ic) { return !tek ? '<g class="' + ad + '">' + ic + '</g>' : tek === ad ? '<g>' + ic + '</g>' : ''; }
    return P('M8 88 C2 46 14 12 48 12 C66 12 74 24 82 34 C100 36 108 48 106 62 C104 80 88 90 60 90 L40 108 L10 108 Z', '#f28a3c') +
      P('M10 70 C12 34 24 14 46 13 C38 18 36 24 38 30 C26 28 20 40 24 44 C16 44 12 56 18 60Z', '#2b6f8f', 3.5) +
      Y('M36 74 C56 66 84 70 102 66 C98 82 84 88 60 88 L40 104 L30 104 C30 90 30 80 36 74Z', '#ffe6b8') +
      noktalar('M12 90 C10 70 14 62 18 56 C24 74 32 84 46 92 L38 105 L12 105Z', null, .3, 7) +
      P('M62 72 Q80 80 100 66', null, 4.5) + P('M76 75 Q76 92 88 89 Q96 84 90 72', '#ff7e93', 3.5) +
      goz(48, 40, 12) + goz(73, 42, 10) + P('M36 30 l-6 -5 M42 26 l-3 -7 M84 33 l6 -5', null, 3.5) +
      E(93, 49, 3, 4, M) + E(46, 60, 8, 5, '#ff6f61') +
      /* heyecanlı: iri gözler, kalkık kaş, kocaman açık ağız */
      g('heyecan', P('M58 70 Q82 70 102 64 Q100 98 78 100 Q60 98 58 70Z', '#8a2b45', 4.5) + P('M68 88 Q80 76 94 86 Q84 100 72 96Z', '#ff7e93', 3) + goz(48, 39, 15) + goz(77, 41, 13) + P('M34 17 Q46 8 58 17 M70 20 Q80 13 90 22', null, 5)) +
      /* kemikle oynuyor: yanaklar şiş, gözler mutlu, ağzında kemik */
      g('yiyor', E(68, 76, 24, 20, '#f28a3c', 5) + E(68, 80, 10, 7, '#ff6f61') + kucuk(kemik, 58, 52, 58, 24) + E(48, 40, 13, 14, '#f28a3c') + E(73, 42, 11, 12, '#f28a3c') + P('M37 42 Q48 30 59 42 M64 44 Q73 34 82 44', null, 5)) +
      /* uyuyor: gözler kapalı, "z z" */
      g('uyku', E(48, 40, 13, 14, '#f28a3c') + E(73, 42, 11, 12, '#f28a3c') + P('M37 40 Q48 50 59 40 M64 43 Q73 51 82 43', null, 5) +
      P('M80 20 H94 L80 34 H94 M97 0 H112 L97 15 H112', null, 11) + P('M80 20 H94 L80 34 H94 M97 0 H112 L97 15 H112', null, 4.5, 'style="stroke:#fff"'));
  }
  /* ---------- 2. bölüm çizimleri ---------- */
  var PT = { ten: '#ff8d70', koyu: '#c8386e', acik: '#fff0cf', gaga: '#ffcb4f', ibik: '#9a5cf0', zar: '#ff93a6' };
  function pteroYuz(tek) { // sağa bakan tatlı pterodaktil: uzun gaga, arkaya uzun ibik
    function g(ad, ic) { return !tek ? '<g class="' + ad + '">' + ic + '</g>' : tek === ad ? '<g>' + ic + '</g>' : ''; }
    return P('M50 34 C32 26 12 16 -2 0 C26 0 58 6 72 28Z', PT.ibik) + P('M-2 0 C8 0 18 1 28 3 L22 13 C12 9 4 4 -2 0Z', '#35d6cc', 3.5) + P('M40 6 L36 19 M54 11 L52 25', null, 3.5) +
      P('M8 108 C18 92 12 78 14 62 C16 36 36 22 58 24 C78 26 84 40 86 54 C86 74 72 84 56 86 C46 92 42 98 40 108Z', PT.ten) +
      Y('M36 78 C50 80 70 80 82 66 C78 78 68 83 56 84 C46 88 40 96 38 105 L28 105 C28 94 30 86 36 78Z', PT.acik) +
      noktalar('M10 106 C20 92 14 78 16 62 C18 52 22 44 27 38 C24 60 28 76 36 84 C32 92 30 98 28 106Z', PT.koyu, .7, 7) +
      P('M66 72 C82 78 98 78 110 72 C100 88 78 92 62 82Z', '#ff9a3c', 4) + P('M74 48 C90 46 108 56 118 70 C102 76 82 76 66 72 C62 62 66 52 74 48Z', PT.gaga, 4.5) + C(92, 59, 2.4, M) +
      goz(46, 48, 12) + goz(68, 45, 10) + P('M34 38 l-7 -4 M40 34 l-4 -7', null, 3.5) + E(44, 68, 8, 5, '#ff8f86') +
      g('heyecan', P('M64 64 C82 58 102 62 116 74 C106 100 82 106 62 90Z', '#8a2b45', 4) + P('M70 88 Q84 76 98 88 Q86 100 70 88Z', '#ff7e93', 3) + P('M72 42 C90 34 110 44 120 58 C104 68 82 68 64 66 C60 56 64 46 72 42Z', PT.gaga, 4.5) + goz(44, 46, 15) + goz(68, 42, 12) + P('M30 26 Q42 17 54 25 M62 24 Q71 18 80 25', null, 5)) +
      g('yiyor', '<g transform="translate(84 56) rotate(38) scale(.42)">' + balik() + '</g>' + P('M74 48 C90 46 108 56 118 70 C102 76 82 76 66 72 C62 62 66 52 74 48Z', PT.gaga, 4.5) + E(46, 48, 13, 14, PT.ten) + E(68, 45, 11, 12, PT.ten) + P('M35 50 Q46 38 57 50 M60 47 Q69 37 77 47', null, 5) + E(48, 70, 12, 8, '#ff8f86')) +
      g('uyku', E(46, 48, 13, 14, PT.ten) + E(68, 45, 11, 12, PT.ten) + P('M35 47 Q46 57 57 47 M60 45 Q69 53 77 45', null, 5) + P('M84 14 H98 L84 28 H98 M101 -6 H116 L101 9 H116', null, 11) + P('M84 14 H98 L84 28 H98 M101 -6 H116 L101 9 H116', null, 4.5, 'style="stroke:#fff"'));
  }
  /* kanatlarını açmış pterodaktil (merkez 0,0; genişlik ~520) */
  var KANAT = 'M14 -8 C70 -92 160 -120 262 -76 C222 -62 200 -36 192 2 C160 -20 132 -14 112 22 C84 0 52 6 24 44Z';
  function pteroUcan() {
    var k = P(KANAT, PT.zar, 7) + Y('M258 -74 C222 -62 200 -36 192 -2 C160 -22 132 -16 112 18 C84 -4 52 2 26 40 L22 26 C50 -14 88 -22 112 -6 C130 -36 160 -42 182 -26 C192 -56 214 -72 258 -74Z', '#a86cf0') + [[60, -4, 5], [88, -8, 5], [138, -26, 5.5], [164, -26, 5], [202, -54, 5]].map(function (q) { return C(q[0], q[1], q[2], '#46e0d4', 2.5); }).join('') + noktalar('M112 22 C132 -14 160 -20 192 2 C200 -36 222 -62 262 -76 C200 -70 120 -50 60 8Z', PT.koyu, .5, 10) + P('M20 -6 C76 -84 160 -112 256 -78', null, 17) + P('M20 -6 C76 -84 160 -112 252 -80', null, 8, 'style="stroke:' + PT.ten + '"') + P('M176 -96 L192 0 M116 -78 L112 20', null, 4);
    return '<g transform="scale(-1 1)">' + k + '</g><g>' + k + '</g>' + P('M-14 60 L-24 104 M14 60 L24 104', null, 14) + P('M-14 60 L-24 104 M14 60 L24 104', null, 6, 'style="stroke:#ff9a3c"') +
      '<g transform="translate(-46 -122) scale(1.2)">' + pteroYuz('heyecan') + '</g>' + P('M-36 -14 C-42 40 -20 86 0 92 C20 86 42 40 36 -10 C18 2 -12 0 -36 -14Z', PT.ten, 7) + Y('M-22 4 C-26 42 -10 74 0 80 C10 74 24 42 20 5 C8 9 -8 9 -22 4Z', PT.acik);
  }
  function pteroGolge(op) { return '<g fill="#2b2350" opacity="' + (op || .5) + '"><path d="' + KANAT + '"/><path transform="scale(-1 1)" d="' + KANAT + '"/><path d="M-34 -16 C-40 40 -20 86 0 92 C20 86 40 40 34 -16Z"/><path d="M-26 -10 L-10 -60 L-60 -96 L14 -70 L40 -30 L30 0Z"/></g>'; }
  function balik() {
    return '<g transform="rotate(-24 50 50)">' + P('M4 52 C18 20 58 18 76 46 L98 26 C92 44 92 60 99 78 L76 58 C58 86 18 84 4 52Z', '#4fcbe4', 6) + Y('M12 60 C28 82 58 78 74 58 C56 66 30 68 12 60Z', '#f4fbff') + Y('M80 44 L95 32 C90 46 90 58 95 71 L80 58Z', '#ffb53c') + P('M34 26 Q46 12 58 30', '#ffb53c', 4.5) +
      P('M37 36 Q45 52 37 68', null, 3.5) + E(56, 46, 6, 4, '#c9f4fb') + goz(22, 45, 8) + P('M8 58 Q13 62 18 60', null, 3.5) + '</g>';
  }
  function dagYuva(bos) { // tepesinde yuva olan dağ (bos: yuvasız)
    return P('M-2 102 L34 30 L52 22 L72 32 L106 102Z', '#8d7ae0') + noktalar('M52 24 L72 32 L104 100 L58 100Z', M, .35, 8) + P('M22 54 L34 30 L52 22 L72 32 L83 54 L70 62 L60 52 L48 64 L36 52Z', '#fff', 4) +
      (bos ? '' : '<g transform="translate(17 -12) scale(.7)">' + yuva() + '</g>');
  }
  /* ---------- 3. bölüm çizimleri: Stegosaurus, yanardağ, yaprak demeti, minik iz ---------- */
  var SG = { ten: '#3cc2b8', koyu: '#1b7690', acik: '#eef6f2', plaka: '#ff8a3c', uc: '#ee4fbe', gaga: '#ffc48c' };
  function plaka(x, y, k, don) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (don || 0) + ') scale(' + k + ')">' + P('M-15 6 C-30 -16 -16 -40 0 -58 C16 -40 30 -16 15 6Z', SG.plaka, 5.5 / k) + Y('M-15.5 -29 C-10 -41 -5 -50 0 -56 C5 -50 10 -41 15.5 -29 Q0 -18 -15.5 -29Z', SG.uc) + P('M0 -8 V-28 M-7 -4 L-10 -17 M7 -4 L10 -17', null, 3 / k) + '</g>'; }
  function stegoYuz(tek) { // sağa bakan tatlı Stegosaurus: gagalı ağız, ensede plakalar
    function g(ad, ic) { return !tek ? '<g class="' + ad + '">' + ic + '</g>' : tek === ad ? '<g>' + ic + '</g>' : ''; }
    function kapali(d) { return E(52, 50, 16, 17.5, SG.ten) + E(79, 49, 12.6, 14, SG.ten) + P(d, null, 5); }
    return plaka(12, 60, .66, -52) + plaka(26, 36, .72, -26) + plaka(50, 26, .62, 2) +
      P('M4 110 C-2 84 8 56 22 42 C36 26 62 22 80 30 C92 36 102 46 108 56 C116 70 108 84 92 86 C76 88 62 90 54 98 C50 102 48 106 48 110Z', SG.ten) +
      noktalar('M8 108 C4 84 14 60 24 48 C22 66 28 80 42 90 L40 108Z', SG.koyu, .8, 7) + Y('M50 78 C66 82 92 84 107 72 C102 82 92 84 84 84 C70 86 58 90 52 98 C48 102 46 104 46 108 L30 108 C30 94 38 80 50 78Z', SG.acik) +
      P('M92 52 C104 50 116 62 113 74 C109 85 98 87 88 84 C93 78 95 64 92 52Z', SG.gaga, 4.5) + C(103, 60, 2.4, M) + P('M60 76 Q82 88 110 72', null, 4.5) + E(56, 72, 9, 6, '#ff8f7c') +
      goz(52, 50, 13) + goz(79, 49, 10) + P('M40 38 l-6 -5 M46 34 l-3 -7 M88 38 l6 -5', null, 3.5) +
      g('heyecan', P('M60 72 Q84 78 110 70 Q108 102 84 102 Q64 100 60 72Z', '#8a2b45', 4.5) + P('M70 92 Q84 80 98 90 Q88 104 70 92Z', '#ff7e93', 3) + goz(52, 48, 16) + goz(81, 46, 13) + P('M36 26 Q50 16 62 25 M73 25 Q84 18 94 27', null, 5)) +
      g('yiyor', kucuk(yaprak, 70, 58, 52, 34) + E(66, 78, 21, 15, SG.ten, 4.5) + E(64, 80, 10, 7, '#ff8f7c') + kapali('M40 52 Q51 40 63 52 M69 51 Q79 41 89 51')) +
      g('uzgun', E(58, 77, 25, 13, SG.ten, .1) + P('M62 84 Q82 70 104 80', null, 4.5) + P('M36 38 L58 28 M72 27 L92 35', null, 5) + Y('M44 66 C38 76 37 84 43 86 C50 85 49 76 44 66Z', '#58c7ea') + P('M44 66 C38 76 37 84 43 86 C50 85 49 76 44 66Z', null, 3)) +
      g('mutlu', kapali('M40 53 Q51 39 63 53 M69 52 Q79 40 89 52') + P('M58 72 Q84 80 110 69 Q104 94 84 94 Q64 92 58 72Z', '#8a2b45', 4.5) + P('M70 87 Q84 78 98 85 Q86 97 70 87Z', '#ff7e93', 2.5) + E(52, 72, 9, 6, '#ff8f7c')) +
      g('uyku', kapali('M40 49 Q51 60 63 49 M69 48 Q79 57 89 48') + P('M80 14 H94 L80 28 H94 M97 -6 H112 L97 9 H112', null, 11) + P('M80 14 H94 L80 28 H94 M97 -6 H112 L97 9 H112', null, 4.5, 'style="stroke:#fff"'));
  }
  function stegoMinik() { // minik yavru
    return plaka(26, 40, .34, -34) + plaka(46, 26, .38, -8) + plaka(68, 28, .34, 16) + P('M12 62 C8 34 30 20 54 22 C80 22 94 40 92 64 C90 88 72 96 52 96 C30 96 14 84 12 62Z', '#7fd8e2') + Y('M22 72 C36 66 68 66 84 72 C78 88 66 92 52 92 C36 92 26 86 22 72Z', '#ffeccb') +
      goz(35, 52, 14) + goz(70, 52, 14) + E(22, 72, 8, 5, '#ff9a8a') + E(83, 72, 8, 5, '#ff9a8a') + P('M38 78 Q52 90 67 78', null, 4.5) + C(47, 68, 2.2, M) + C(58, 68, 2.2, M);
  }
  function stegoBoy(kap) { // koşan Stegosaurus, sağa bakar (yaklaşık 560×330; baş sağda)
    function bacak(x, y, don, renk) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + don + ')">' + P('M-24 -30 C-28 20 -22 50 -26 84 H28 C32 50 28 10 26 -30Z', renk, 7) + P('M-14 84 v-10 M2 84 v-12 M17 84 v-10', null, 4.5) + '</g>'; }
    var ky = 'M150 170 C100 166 60 140 6 84 C40 196 90 232 168 240Z';
    return bacak(206, 226, 26, SG.koyu) + bacak(368, 224, -24, SG.koyu) + P('M34 118 L-6 116 M52 140 L20 150 M28 104 L14 68 M54 126 L52 86', null, 19) + P('M34 118 L-6 116 M52 140 L20 150 M28 104 L14 68 M54 126 L52 86', null, 9, 'style="stroke:#ffe9c0"') +
      plaka(96, 158, .62, -34) + plaka(142, 128, .95, -26) + plaka(200, 92, 1.3, -14) + plaka(266, 78, 1.45, -2) + plaka(330, 92, 1.25, 12) + plaka(382, 122, .92, 24) +
      P(ky, SG.ten, 7) + P('M130 190 C140 110 214 70 280 72 C352 74 410 112 424 170 C420 226 372 262 290 264 C200 266 140 246 130 190Z', SG.ten, 7) + Y('M126 160 C150 176 160 160 176 130 L190 226 L140 222Z', SG.ten) + Y('M148 212 C200 236 350 238 416 184 C408 232 360 256 290 257 C216 258 164 244 148 212Z', SG.acik) +
      noktalar('M150 170 C164 114 220 84 280 82 C230 110 210 150 214 200 C186 200 160 190 150 170Z', SG.koyu, .75, 13) + bacak(172, 232, -22, SG.ten) + bacak(338, 238, 24, SG.ten) + '<g transform="translate(372 78) scale(1.42)">' + stegoYuz(kap || 'heyecan') + '</g>';
  }
  /* yanardağ (100×100): yüzlü koni (üç bölümün ortak dağı); hal: '' uyanık, 'uyku' gözler kapalı; halka = üstünde duman halkası */
  function yanardag(halka, hal) { // oyundaki dağa benzer: mor taş, kor saç, kalın yeşil kaş, turuncu gözbebeği, iki dişli kocaman gülüş, pembe yanak
    var uy = hal === 'uyku', govde = 'M-8 102 C4 92 4 80 6 68 C8 54 20 52 26 42 C28 34 32 28 38 24 H66 C72 28 76 34 78 42 C84 52 96 54 98 68 C100 80 100 92 112 102Z';
    function dh(renk, k, ek) { return '<ellipse cx="52" cy="-3" rx="22" ry="10.5" fill="none" stroke="' + renk + '" stroke-width="' + k + '" stroke-linecap="round" ' + (ek || '') + '/>'; }
    function g(x, s) { return (uy ? P('M' + (x - 8) + ' 51 Q' + x + ' 58 ' + (x + 8) + ' 51', null, 3.5) : E(x, 51, 9, 7.5, '#fff', 3.2) + C(x + s, 51.5, 5, '#ff9a2a', 1.6) + C(x + s, 51.5, 2.4, M) + C(x + s + 1.6, 49.4, 1.4, '#fff')) + P('M' + (x - 10) + ' ' + (42 + s) + ' L' + (x + 10) + ' ' + (42 - s), null, 7.5) + P('M' + (x - 10) + ' ' + (42 + s) + ' L' + (x + 10) + ' ' + (42 - s), null, 4, 'style="stroke:#2f7a62"'); }
    return (halka ? '<g class="dhalka">' + dh(M, 8) + dh(M, 15, 'stroke-dasharray=".1 12.1"') + dh('#fff', 3) + dh('#fff', 9, 'stroke-dasharray=".1 12.1"') + '</g>' : '') +
      P(govde, '#a273d0') + Y('M80 47 C86 53 95 56 96 69 C98 82 98 92 107 100 L78 100 C88 84 90 66 80 47Z', '#7148a6') + noktalar('M80 47 C86 53 95 56 96 69 C98 82 98 92 107 100 L78 100 C88 84 90 66 80 47Z', M, .3, 8) + P('M14 96 L22 84 L16 76 M22 84 L34 92 M86 96 L80 88', null, 2.4, 'opacity=".55"') +
      E(17, 66, 8, 5.5, '#ff6f8f') + E(87, 66, 8, 5.5, '#ff6f8f') + g(38, 1.5) + g(66, -1.5) + E(52, 57, 5, 3.6, '#8a5ec0', 2.6) +
      (uy ? P('M42 72 Q52 77 62 72', null, 4) : P('M27 67 Q52 74 77 67 Q73 90 52 90 Q31 90 27 67Z', '#a32036', 4) + Y('M36 84 Q52 78 68 84 Q62 88.5 52 88.5 Q42 88.5 36 84Z', '#ff7e63') + P('M44 71.5 H51.5 V77 H44Z M53.5 71.5 H61 V77 H53.5Z', '#fff', 1.6)) +
      P('M30 32 C24 20 36 9 45 13 C51 4 66 8 68 16 C79 15 83 28 75 35 C69 41 63 32 57 38 C51 42 47 33 41 37 C36 40 32 37 30 32Z', '#ff9a2a', 4) + Y('M37 25 C36 17 44 14 50 18 C56 11 66 15 65 21 C72 22 72 28 68 29 C62 25 58 28 54 31 C49 27 43 28 40 30Z', '#ffe04a');
  }
  function yaprak() { // atılacak demet: üç iri yaprak, sapında kurdele
    function y1(don, renk, koyu) { return '<g transform="rotate(' + don + ' 50 84)">' + P('M50 82 C22 60 26 22 50 2 C74 22 78 60 50 82Z', renk, 6) + Y('M50 6 C70 26 74 58 50 78Z', koyu) + P('M50 80 V20 M50 62 L38 50 M50 62 L62 50 M50 44 L41 34 M50 44 L59 34', null, 3.5) + '</g>'; }
    return P('M50 78 L42 102 M50 78 L58 102 M50 78 V104', null, 11) + P('M50 78 L42 102 M50 78 L58 102 M50 78 V104', null, 4.5, 'style="stroke:#9ad84e"') + y1(-46, '#4fc26a', '#2f9c5a') + y1(46, '#4fc26a', '#2f9c5a') + y1(0, '#a5e35a', '#6fc648') + P('M37 74 Q50 84 63 74 L62 88 Q50 95 38 88Z', '#ffa23c', 5) + [0, 1, 2, 3, 4].map(function (i) { return C((50 + 7.5 * Math.sin(i * 1.257)).toFixed(1), (80 - 7.5 * Math.cos(i * 1.257)).toFixed(1), 5, '#ff7fb0', 2.5); }).join('') + C(50, 80, 4, '#ffe04a', 2);
  }
  function minikIz(x, y, k, don) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + don + ') scale(' + k + ')">' + P('M0 -2 C14 -4 20 10 12 20 C6 27 -8 27 -13 19 C-20 9 -12 -2 0 -2Z', '#ff9a3c', 5.5 / k) + E(-14, -12, 5.5, 8, '#ff9a3c', 5.5 / k, -20) + E(0, -17, 6, 9, '#ff9a3c', 5.5 / k) + E(14, -12, 5.5, 8, '#ff9a3c', 5.5 / k, 20) + '</g>'; }
  function canta() { return P('M4 62 C-6 66 -8 92 0 104 H26 V60Z', '#ff9a3c', 5) + P('M-4 84 H16', null, 4); }
  function disli(x, y, R, r, n) { var d = '', i; for (i = 0; i < n * 4; i++) { var a = (i - .5) / (n * 4) * Math.PI * 2 + Math.PI / n, q = i % 4 < 2 ? R : r, e = (i % 4 === 0 ? .04 : i % 4 === 1 ? -.04 : 0); d += (i ? 'L' : 'M') + (x + Math.cos(a + e) * q).toFixed(1) + ' ' + (y + Math.sin(a + e) * q).toFixed(1); } return d + 'Z'; }
  function kosFeza(sirt) { // koşan Feza (200×230)
    function u(d, renk, k) { return P(d, null, k + 11) + P(d, null, k, 'style="stroke:' + renk + '"'); }
    return u('M90 160 L60 186 L30 174', '#4b8dff', 17) + u('M30 174 L22 192', '#ff8a1f', 15) + u('M112 160 L142 184 L134 216', '#4b8dff', 17) + u('M134 218 H156', '#ff8a1f', 15) + u('M78 112 L46 132 L26 108', '#1fa35c', 16) + (sirt ? P('M80 98 C46 92 40 150 62 162 L88 160Z', '#ff9a3c', 7) : '') +
      u('M122 112 L156 122 L174 94', '#1fa35c', 16) + P('M76 98 Q100 90 124 98 L120 166 Q100 174 80 166Z', '#1fa35c', 7) + '<g transform="translate(47 4)">' + fezaYuz() + '</g>';
  }
  function ot(x, y, k, renk) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M0 0 C-30 -20 -70 -30 -96 -22 C-70 -52 -30 -44 -8 -20 C-24 -54 -44 -80 -62 -90 C-30 -92 -6 -60 4 -26 C8 -64 24 -94 46 -106 C52 -76 36 -44 18 -20 C40 -44 78 -50 100 -28 C70 -30 34 -18 14 0Z', renk, 6) + '</g>'; }
  /* bölüm kartlarının resmi (600×420) */
  function kartResim(b) {
    if (b >= 4) return uzakKart(b);
    if (b === 1) { var i, isin = ''; for (i = 0; i < 9; i++) isin += Y('M90 80 L' + (90 + 900 * Math.cos(i * .24 - .3)).toFixed(0) + ' ' + (80 + 900 * Math.sin(i * .24 - .3)).toFixed(0) + ' L' + (90 + 900 * Math.cos(i * .24 - .2)).toFixed(0) + ' ' + (80 + 900 * Math.sin(i * .24 - .2)).toFixed(0) + 'Z', '#fff', 'opacity=".25"');
      return Y('M0 0H600V420H0Z', '#6fd0ec') + isin + '<g transform="translate(120 0)">' + gokkusagi(300, 330, 250, 250, 15, 5) + '</g>' + bulut(470, 40, .7) + bulut(196, 22, .55) +
        P('M-20 290 Q90 214 230 276 T450 250 T640 262 V440 H-20Z', '#5fd668', 7) + noktalar('M-20 300 Q90 230 230 290 T640 280 V440 H-20Z', '#2fae7a', .7, 13) +
        '<g transform="translate(-6 58) scale(2.55)">' + trexYuz('heyecan') + '</g>' + P('M-20 384 Q240 316 620 344 V440 H-20Z', '#f0c27a', 7) + ot(40, 404, 1.25, '#2fae7a') + ot(196, 398, .9, '#5fd668') +
        P('M306 330 l-34 6 M300 356 l-44 8 M318 384 l-36 8', null, 9) + '<g transform="translate(340 146) scale(1.12)">' + kosFeza() + '</g>' + ot(580, 412, .9, '#2fae7a'); }
    if (b === 3) return '<defs><linearGradient id="ag3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58b8ee"/><stop offset=".45" stop-color="#ffd9a0"/><stop offset=".8" stop-color="#ff9f7a"/></linearGradient></defs>' + Y('M0 0H600V420H0Z', 'url(#ag3)') + '<g transform="translate(300 0)">' + gokkusagi(140, 330, 230, 240, 13, 5) + '</g>' +
      bulut(40, 46, .6) + '<g transform="translate(262 62) scale(2.5)">' + yanardag(true) + '</g>' + P('M-20 312 Q90 262 230 296 T450 284 T640 296 V440 H-20Z', '#5fbf6a', 7) + noktalar('M-20 330 Q90 280 230 312 T640 312 V440 H-20Z', '#2b8f5a', .7, 13) +
      P('M-20 384 Q240 330 620 352 V440 H-20Z', '#e8b07a', 7) + ot(34, 410, 1.1, '#2b8f5a') + minikIz(330, 392, .9, 70) + minikIz(560, 384, .9, 80) +
      P('M392 322 l-30 6 M388 348 l-38 8', null, 9) + '<g transform="translate(400 146) scale(1.08)">' + kosFeza() + '</g>' + ot(584, 414, .8, '#2b8f5a');
    return '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3fc4"/><stop offset=".5" stop-color="#a864f0"/><stop offset=".8" stop-color="#ff8f7a"/></linearGradient></defs>' + Y('M0 0H600V420H0Z', 'url(#ag)') +
      C(300, 150, 128, '#fff3c4', 7) + C(262, 118, 15, '#ffe39a') + C(350, 196, 20, '#ffe39a') + C(338, 92, 10, '#ffe39a') + [[52, 52, 14], [128, 116, 9], [548, 44, 13], [470, 24, 8], [40, 190, 8], [566, 170, 9]].map(function (q) { return P(yildizYol(q[0], q[1], q[2], q[2] * .45), '#fff', 2.5); }).join('') +
      '<g transform="translate(408 172) scale(1.62)">' + dagYuva(true) + '</g>' + P('M-20 306 Q130 250 300 312 T640 312 V440 H-20Z', '#3fae9a', 7) + noktalar('M-20 330 Q130 270 300 330 T640 330 V440 H-20Z', '#1e7f78', .7, 13) + P('M-20 376 Q240 322 620 366 V440 H-20Z', '#c9a0e8', 7) +
      '<g transform="translate(330 382) scale(.72 .2)">' + pteroGolge(.55) + '</g>' + '<g transform="translate(306 150) rotate(-5) scale(1.1)">' + pteroUcan() + '</g>' + '<g transform="translate(66 212) scale(.92)">' + kosFeza(true) + '</g>' + ot(26, 414, .9, '#1e7f78') + ot(566, 414, 1, '#1e7f78');
  }
  /* oyundan kare: çizimin üstüne gelir; dosya yoksa çizim görünür */
  function kartFoto(b) { return '<img class="kf" alt="" draggable="false" src="icons/kart' + b + '.jpg" onerror="this.remove()">'; }
  function kilitYumurta() {
    return P('M62 84 V52 C62 -6 138 -6 138 52 V84', null, 30) + P('M62 84 V52 C62 -6 138 -6 138 52 V84', null, 15, 'style="stroke:#c9d2ea"') + P('M44 78 H156 Q180 78 180 102 V186 Q180 212 154 212 H46 Q20 212 20 186 V102 Q20 78 44 78Z', '#ffd23f', 8) + Y('M150 84 Q174 86 174 104 V184 Q174 206 152 206 H120 Q152 190 150 84Z', '#f0a92c') + P('M62 132 Q72 142 82 132 M118 132 Q128 142 138 132', null, 6) + E(58, 150, 9, 6, '#ff9a7a') + E(142, 150, 9, 6, '#ff9a7a') +
      C(100, 156, 13, M) + Y('M93 160 L88 188 H112 L107 160Z', M);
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
    ayar: yuvarlak('#3fd3d0', '#1e7f78', P(disli(96, 95, 56, 41, 8), '#fff', 8) + C(96, 95, 18, '#1e7f78', 7), 91),
    kapat: yuvarlak('#ff6f61', '#c9403c', P('M66 65 L126 125 M126 65 L66 125', null, 34) + P('M66 65 L126 125 M126 65 L66 125', null, 18, 'style="stroke:#fff"'), 101),
    ses_acik: yuvarlak('#3fd3d0', '#1e7f78', ikon('M48 78 H68 L98 52 V140 L68 114 H48 Z') + P('M116 74 Q132 96 116 118 M134 58 Q164 96 134 134', null, 17) + P('M116 74 Q132 96 116 118 M134 58 Q164 96 134 134', null, 7, 'style="stroke:#fff"'), 61),
    ses_kapali: yuvarlak('#9aa6c4', '#6d779a', ikon('M48 78 H68 L98 52 V140 L68 114 H48 Z') + P('M114 76 L152 116 M152 76 L114 116', null, 20) + P('M114 76 L152 116 M152 76 L114 116', null, 9, 'style="stroke:#ff4d5e"'), 71)
  };
  /* kemik atma düğmesi (2. bölümde balık) */
  var yem = B3 ? yaprak : B2 || SON ? balik : kemik;
  var AT_SIMGE = yuvarlak(B3 ? '#ffb27a' : B2 || SON ? '#ffd84a' : '#58c7ea', B3 ? '#d9693f' : B2 || SON ? '#f0a030' : '#2f8fc4',
    P('M28 126 L54 114 M34 152 L72 136 M62 166 L90 152', null, 14) + P('M28 126 L54 114 M34 152 L72 136 M62 166 L90 152', null, 6, 'style="stroke:#fff"') +
    kucuk(yem, 34, 28, 132, 0), 81);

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
  var B2SURE = [[6, 0], [48, 25], [212, 67], [288, 97], [350, 119], [484, 155], [566, 183], [790, 225], [934, 253], [964, 262]];
  var B3SURE = [[9, 0], [48, 17], [53, 24], [200, 57], [290, 85], [306, 92], [313, 98], [322, 126], [356, 135], [453, 153], [604, 178], [623, 183], [646, 201], [651, 209], [792, 237], [838, 251]]; // 23 Aralık 22:56 oto ölçümü (sırt parçası iki yıldız değmesin diye biraz geniş)
  if (B2) SURE = B2SURE; if (B3) SURE = B3SURE;
  if (YENI) SURE = [[0, 0], [DV.bolum === 4 ? 1312 : 1300, 1]];
  function oran(m) {
    var i = 1; while (i < SURE.length - 1 && m > SURE[i][0]) i++;
    var a = SURE[i - 1], b = SURE[i]; return DV.kis((a[1] + (b[1] - a[1]) * DV.kis((m - a[0]) / (b[0] - a[0]), 0, 1)) / SURE[SURE.length - 1][1], 0, 1);
  }
  var YILDIZ_M = DV.bolum > 1 ? DV.yol.RENKTAS.map(function (r) { return r.m; }) : [61, 118, 209, 410, 534, 613, 700];
  function yolGok() {
    var i, x, ln = 'M' + YG.x0 + ' ' + YG.yol + 'H' + YG.x1;
    var s = '<path d="' + ln + '" fill="none" stroke="' + M + '" stroke-width="22" stroke-linecap="round"/><path d="' + ln + '" fill="none" stroke="#ffe9b0" stroke-width="12" stroke-linecap="round"/>' +
      '<path class="gecilen" d="' + ln + '" fill="none" stroke="#ff9a3c" stroke-width="12" stroke-linecap="round" stroke-dasharray="912 912" stroke-dashoffset="912"/>' +
      /* solda çatlak yumurta (2. bölüm: çıktığımız yuva) */
      (YENI ? cizim(YG.x0 - 34, YG.yol - 41, .59, kristal()) : B3 ? minikIz(YG.x0 - 16, YG.yol - 12, .82, -14) + minikIz(YG.x0 + 14, YG.yol - 34, .62, 14) : B2 ? '<g transform="translate(' + (YG.x0 - 42) + ' ' + (YG.yol - 48) + ') scale(.72)">' + yuva() + '</g>' : E(YG.x0 - 8, YG.yol - 8, 20, 26, '#fff3cf', 5) + P('M' + (YG.x0 - 28) + ' ' + (YG.yol - 8) + ' l10 -7 l9 9 l9 -10 l11 8', null, 3.5) + C(YG.x0 - 14, YG.yol + 4, 3.5, '#ff9a3c') + C(YG.x0, YG.yol - 20, 3, '#ff9a3c'));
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
    [[214, 225], [252, 196], [300, 144], [344, 188], [372, 252], [428, 214], [482, 169]].forEach(function (p, i) { yildizlar += B3 ? '<g transform="translate(' + p[0] + ' ' + (p[1] + (i % 2 ? 9 : -9)) + ') rotate(' + [60, 40, 70, 150, 90, 20, 60][i] + ')">' + E(0, 4, 10, 9, '#7fd8e2', 4) + E(-9, -9, 4, 5, '#7fd8e2', 3) + E(0, -12, 4, 5, '#7fd8e2', 3) + E(9, -9, 4, 5, '#7fd8e2', 3) + '</g>' : P(yildizYol(p[0], p[1] + 1, 23, 11), GK[i], 4.5); });
    return S('0 0 700 440', '<g class="p">' + Y(bulut, M, 'transform="translate(9 12)"') + P(bulut, '#fff', 8) + noktalar('M560 250 C590 200 630 190 640 186 C680 230 620 290 550 268 C540 310 450 325 410 290 C480 300 540 280 560 250Z', '#4b8dff', .6, 10) + '</g>' +
      '<g class="p">' + E(330, 372, 30, 22, '#fff', 7) + '</g><g class="p">' + E(352, 420, 17, 13, '#fff', 6) + '</g>' +
      (DV.bolum > 1 ? '<g class="p"><g transform="translate(72 128) scale(1.45)">' + (B2 ? canta() : '') + fezaYuz() + '</g></g>' : '<g class="p"><g transform="translate(66 118) scale(1.35)">' + fezaYuz() + '</g><g transform="translate(126 182) scale(.95)">' + yavruYuz() + '</g>' + P('M96 262 Q140 300 214 266', null, 17) + P('M96 262 Q140 300 214 266', null, 8, 'style="stroke:#1fa35c"') + '</g>') +
      '<g class="p"><path d="' + kivrim + '" fill="none" stroke="' + M + '" stroke-width="28" stroke-linecap="round"/><path d="' + kivrim + '" fill="none" stroke="#f0c27a" stroke-width="16" stroke-linecap="round"/>' + yildizlar + '</g>' +
      '<g class="p"><g transform="translate(' + (B3 ? '500 92) scale(1.36' : '508 114) scale(1.3') + ')">' + (YENI ? hedef45() : B3 ? yavruBoy(3) /* 3. bölümün amacı: ayak izlerinin sonundaki minik */ : B2 ? dagYuva() : yuva()) + '</g></g>');
  }

  /* ================= KATMANLAR ================= */
  function kutu(ad, ic) { var k = document.createElement('div'); k.id = ad; k.className = 'kat'; k.innerHTML = ic || ''; ust.appendChild(k); return el[ad] = k; }
  function goster(ad, a) { el[ad].classList.toggle('acik', a); }
  function yeni(kap, sinif, ic) { var d = document.createElement('div'); d.className = sinif; d.innerHTML = ic || ''; kap.appendChild(d); return d; }
  function canlandir(e, sinif) { e.classList.remove(sinif); void e.offsetWidth; e.classList.add(sinif); }

  /* ---------- düğme: basınca hemen çöker, parmak biraz kaysa da çalışır ---------- */
  function dugme(kap, ad, sinif, is, tut) { // tut: ancak 0,5 sn basılı tutunca (çevresinde halka dolar); kısa dokunuşta yalnız sallanır
    var b = document.createElement('div'); b.className = 'dg ' + (sinif || ''); b.setAttribute('role', 'button'); b.setAttribute('aria-label', ad);
    b.innerHTML = '<span>' + (SIMGE[ad] || '') + '</span>' + (tut ? '<svg class="tutma" viewBox="0 0 100 100"><circle class="alt" cx="50" cy="50" r="44"/><circle class="ust" cx="50" cy="50" r="44" pathLength="100"/></svg>' : ''); kap.appendChild(b); return basilir(b, is, tut); }
  /* düğmeye basınca çevresinden yıldızlar saçılır */
  function kivilcim(b) {
    if (!el.kivil || DV.elle || !b.classList.contains('dg') && !b.classList.contains('durak') || b.closest('#ayar')) return; var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.min(r.width, r.height) * .85;
    for (var i = 0; i < 7; i++) { var a = (i + .5) / 7 * Math.PI * 2; ucur(S('0 0 60 60', P(yildizYol(30, 32, 27, 13), GK[i], 5)), { x: x, y: y }, { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R }, 44, 520, el.kivil); }
  }
  function basilir(b, is, tut) { b._is = is; var no = null, z = 0;
    function birak() { no = null; clearTimeout(z); z = 0; b.classList.remove('bas'); }
    function yap() { DV.olay('dugme'); kivilcim(b); is(b); }
    b._yap = yap;
    b.addEventListener('pointerdown', function (e) {
      if (b.classList.contains('kilit') && b.closest('.acik')) { if (sonT < 3) { canlandir(b, 'salla'); if (b.classList.contains('sonraki')) sonSec = b; } return; } // bitişte erken basış unutulmaz
      if (no !== null || !b.closest('.acik') || b.classList.contains('kilit')) return; e.preventDefault(); e.stopPropagation(); no = e.pointerId; try { b.setPointerCapture(no); } catch (x) { } b.classList.remove('salla'); b.classList.add('bas');
      if (tut) z = setTimeout(function () { birak(); if (b.closest('.acik')) yap(); }, 500); });
    b.addEventListener('pointerup', function (e) { if (e.pointerId !== no) return; birak();
      if (tut) return canlandir(b, 'salla');
      var r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      if (Math.abs(dx) < Math.max(r.width * .5, 40) + 30 && Math.abs(dy) < Math.max(r.height * .5, 40) + 30 && b.closest('.acik')) yap(); });
    b.addEventListener('pointercancel', birak);
    return b;
  }

  /* ---------- duraklatma: üç nedenden biri varsa oyun durur ---------- */
  function tazele() { var d = neden.menu || neden.dik || neden.gizli; if (d !== D.durdu) { D.durdu = d; DV.olay(d ? 'durakla' : 'devam'); } ust.classList.toggle('durdu', d); }
  function oyunda() { return D.basladi && D.an !== 'baslik' && !bittiMi; }
  function menu(a) { neden.menu = a; goster('menu', a); tazele(); }

  /* ---------- akış ---------- */
  function sifirla() { dokunSil(); yumGoruldu = false; if (el.yumb) el.yumb.setAttribute('data-k', '0'); bittiMi = false; boyun.kalan = 0; boyun.oldu = false; goster('bitis', false); goster('balon', false); balonT = 0; el.ucan.innerHTML = ''; el.ucanalt.innerHTML = ''; ogretBit(); yiyorT = 0; }
  function baslikAc() { sifirla(); kartTazele(); el.baslik.classList.remove('git'); goster('baslik', true); }
  function basla(an) { // an: kaldığın yer (yoksa baştan)
    var id = typeof an === 'string' && DV.yol.an(an) ? an : null; el.baslik.classList.add('git'); goster('baslik', false);
    if (id && DV.senaryo && DV.senaryo.basla) DV.dene('devam', function () { DV.senaryo.basla(id); }); // basladi=true olur; aşağıdaki 'basla' yeniden kurmaz
    DV.olay('basla'); tamEkranUyanik();
  }
  function istek(ad) { // baştan / başlığa dön: dinleyen yoksa sayfa yenilenir
    neden.menu = false; goster('menu', false); sifirla(); tazele();
    if (DV._olay[ad]) { kayitDur = ad === 'baslikaDon'; DV.olay(ad); kayitDur = false; if (ad === 'baslikaDon') baslikAc(); return; }
    try { if (ad === 'yeniden') sessionStorage.setItem('feza-dinozor-basla', '1'); } catch (e) { } location.reload();
  }

  /* ================= ANA MENÜ: VADİ HARİTASI (SPEC6 §2). Tek çizim vadi; beş durak, arada kıvrılan yol.
     Biten bölümün yavrusu durağında top oynar, yol sonraki durağa kadar parlar, sıradaki durak zıplar. Durak = 300×300 kutu, tabanı y 262. ================= */
  var kart = {}, yeniAcik = 0, DURAK_X = [114, 307, 500, 693, 886], YOLH = ['M40 288 Q68 266 114 266'];
  DURAK_X.slice(1).forEach(function (x, i) { YOLH.push('M' + DURAK_X[i] + ' 266 c45 0 52 32 96 32 s52 -32 97 -32'); });
  /* biten bölümler: localStorage 'bitenler' "1,2". Eski kayıtta yoksa oynayarak açılan bölümlerden çıkarılır */
  var BIT = {}; (function () { var b = oku('bitenler'); if (b === null) { b = BOLUMLER.slice(0, kazan() - 1).join(','); } b.split(',').forEach(function (n) { if (+n >= 1 && +n <= SON_B) BIT[+n] = true; }); })();
  // Her bitirişte, daha önceki oyunlarda bulunan renkler de haritada kalır.
  function yildizSeridi(b) {
    var maske = +oku('yildiz' + b) || 0;
    if (b === DV.bolum) maske |= yeniRenk;
    if (!maske) return '';
    return S('0 0 290 50', P('M25 4H265A21 21 0 0 1 265 46H25A21 21 0 0 1 25 4Z', '#fff6cf', 6) +
      GK.map(function (renk, i) { return P(yildizYol(31 + i * 38, 26, 18, 9.5), maske & (1 << i) ? renk : '#fff', 3.4); }).join(''));
  }
  var yeniRenk = 0;
  function bitenYaz(b) {
    var rk = D.meyve && D.meyve.renkler;
    if (rk) for (var i = 0; i < 7; i++) if (rk[i]) yeniRenk |= 1 << i;
    if (kayitYaz_) yaz('yildiz' + b, (+oku('yildiz' + b) || 0) | yeniRenk);
    kart[b].querySelector('.renkler').innerHTML = yildizSeridi(b);
    BIT[b] = true; odulTazele(); if (kayitYaz_) yaz('bitenler', BOLUMLER.filter(function (n) { return BIT[n]; }).join(',')); }
  function siradakiB() { if (KY.an && KY.b[KY.bolum] && acikMi(KY.bolum)) return KY.bolum; for (var b = 1; b <= SON_B; b++) if (!BIT[b] && acikMi(b)) return b; return acikMi(SON_B) ? 0 : TR.al('acikBolum'); }
  function acikMi(b) { return b === 1 || TR.al('acikBolum') >= b; }
  function bolumGit(b, an, yolda) { // öteki bölümün dosyaları ayrı: sayfa o bölümle yeniden açılır
    try { sessionStorage.setItem('feza-dinozor-bolum', String(b)); sessionStorage.setItem('feza-dinozor-basla', an || '1'); if (yolda) sessionStorage.setItem('feza-dinozor-gecisten', String(DV.bolum)); } catch (e) { }
    if (!yolda) ust.classList.add('gidiyor'); setTimeout(function () { var u = new URL(location.href); if (u.searchParams.has('bolum')) { u.searchParams.set('bolum', b); location.replace(u.href); } else location.reload(); }, yolda ? 0 : 260);
  }
  function kartSec(b, an) { if (b === DV.bolum) basla(an); else bolumGit(b, an); }
  function agac(x, y, k, renk, koyu) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + P('M-9 0 C-6 -26 -8 -44 -10 -60 H11 C8 -42 7 -24 11 0Z', '#a8683a', 6) + P('M-52 -58 C-66 -82 -44 -100 -30 -98 C-26 -124 18 -130 28 -106 C50 -110 66 -84 50 -62 C34 -44 -34 -42 -52 -58Z', renk, 6.5) + Y('M-46 -60 C-20 -50 24 -50 48 -66 C56 -78 52 -90 46 -96 C46 -76 10 -66 -46 -60Z', koyu) + '</g>'; }
  function cicekC(x, y, renk) { return C(x - 6, y, 5, renk, 2.5) + C(x + 6, y, 5, renk, 2.5) + C(x, y - 6, 5, renk, 2.5) + C(x, y + 6, 5, renk, 2.5) + C(x, y, 4, '#ffe04a', 2); }
  function haritaZemin() {
    var kara = 'M12 244 C40 196 120 176 214 196 C290 212 330 186 410 178 C480 170 520 192 590 196 C664 200 716 172 800 170 C894 168 966 196 988 244 C998 274 978 300 926 308 C700 326 300 328 74 310 C20 302 2 274 12 244Z', yol = YOLH.join(' ');
    return '<g transform="translate(4 24)">' + P(kara, M, 6) + '</g><g transform="translate(0 15)">' + P(kara, '#c8743a', 7) + noktalar(kara, '#8a4630', .8, 11) + '</g>' + P(kara, '#8fd14f', 7) + noktalar('M20 262 C200 330 760 330 984 256 C992 284 970 300 926 306 C700 323 300 325 74 307 C32 300 14 284 20 262Z', '#3fae4c', .7, 12) +
      Y('M30 236 C70 200 140 190 214 206 C290 220 330 198 410 190 C480 182 520 202 590 206 C664 210 716 184 800 182 C880 180 940 200 966 232 C900 206 860 204 800 206 C720 208 660 230 590 226 C520 222 470 208 410 214 C330 222 290 240 214 228 C140 216 80 222 30 236Z', '#b9e36a') +
      agac(338, 214, .5, '#ff9cc8', '#e06aa6') + agac(392, 204, .42, '#5fd668', '#2fae7a') + agac(640, 212, .48, '#5fd668', '#2fae7a') + agac(684, 206, .4, '#b58cf0', '#8a5ed0') + agac(956, 236, .4, '#5fd668', '#2fae7a') + agac(44, 246, .42, '#b58cf0', '#8a5ed0') +
      P('M316 252 C330 240 384 240 396 252 C392 264 326 266 316 252Z', '#58c7ea', 5) + P('M336 252 H356 M364 256 H378', null, 3.5, 'style="stroke:#fff"') + cicekC(300, 236, '#ff7fb0') + cicekC(604, 246, '#ffa23c') + cicekC(706, 240, '#ff7fb0') + cicekC(424, 286, '#fff') + cicekC(748, 292, '#ffa23c') + cicekC(208, 254, '#fff') +
      '<path d="' + yol + '" fill="none" stroke="' + M + '" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/><path d="' + yol + '" fill="none" stroke="#f0c27a" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* yolun parlayan parçaları: her biri ayrı katman; biten bölümden sonra boydan boya çizilir */
  function haritaIsik(i) { return '<path pathLength="1" d="' + YOLH[i] + '" fill="none" stroke="#ff9a3c" stroke-width="22" stroke-linecap="round"/><path pathLength="1" d="' + YOLH[i] + '" fill="none" stroke="#ffe04a" stroke-width="14" stroke-linecap="round"/>'; }
  /* sürpriz bozulmasın: yuva ve yavru yalnız o bölüm bitince (.bitti) görünür */
  function sir(ad, ic) { return '<g class="' + ad + '">' + ic + '</g>'; }
  function odulTazele() { [].forEach.call(document.querySelectorAll('.harita .durak'), function (d) { d.classList.toggle('bitti', !!BIT[+d.getAttribute('data-b')]); }); }
    // Uzak kıyı çizimleri. Harita, tam ekran kapak ve yol simgeleri aynı karakteri paylaşır.
  function cizim(x, y, s, ic) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + ic + '</g>'; }
  function kristal() {
    return P('M10 35 L31 11 L66 5 L91 30 L73 80 L47 96 L20 76Z', '#32ecc5', 7) +
      Y('M14 35 L34 14 L66 9 L46 37Z', '#e0ffff') + Y('M46 37 L86 30 L71 77 L47 92Z', '#088adb') +
      Y('M46 37 L67 10 L86 30Z', '#a7fffc') + Y('M14 35 L36 43 L47 91 L22 74Z', '#04b6b9') +
      Y('M28 21 L32 35 L45 39 L32 42 L28 58 L24 42 L10 39 L24 35Z', '#fff');
  }
  // Oyundaki yeni yüzler: tüy taç, renkli iris, açık gülen ağız, kısa dişler, krem boğaz.
  function raptor(i) {
    var ana = ['#f8503a','#97d433','#7b8cff'][i], koyu = ['#9e2943','#1d9460','#4444b1'][i], acik = ['#ff8a4d','#c9ea62','#a9c0ff'][i],
      iris = ['#27b8bd','#7a4fc0','#f49322'][i], uc = ['#ffc831','#ff9d27','#66fff7'][i];
    function tuy(x, y, a, w, h) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + P('M-4 4 C' + -w + ' ' + -h * .45 + ' ' + -w * .9 + ' ' + -h + ' 0 ' + -h + ' C' + w * .9 + ' ' + -h + ' ' + w + ' ' + -h * .45 + ' 4 4Z', koyu, 4) +
        Y('M' + -w * .52 + ' ' + -h * .82 + ' Q0 ' + -h * 1.08 + ' ' + w * .52 + ' ' + -h * .82 + ' Q0 ' + -h * .72 + ' ' + -w * .52 + ' ' + -h * .82 + 'Z', uc) + P('M0 0 V' + -h * .68, null, 2) + '</g>';
    }
    var tac = i === 0 ? tuy(30, 40, -72, 8, 32) + tuy(33, 35, -48, 8, 35) + tuy(39, 32, -24, 8, 34) + tuy(46, 31, -2, 8, 31) :
      i === 1 ? tuy(31, 40, -66, 11, 33) + tuy(47, 31, 6, 10, 29) + tuy(37, 34, -28, 13, 38) :
      tuy(26, 48, -92, 9, 27) + tuy(28, 42, -68, 9, 32) + tuy(32, 37, -45, 9, 34) + tuy(38, 34, -23, 9, 34) + tuy(46, 32, -2, 9, 31) + tuy(53, 34, 18, 8, 25);
    return tac +
      P('M22 60 Q10 78 14 100 H50 Q52 88 48 78Z', ana, 5) + Y('M33 82 Q29 92 31 98 H47 Q49 88 46 80Z', '#ffefc9') +
      P('M36 72 Q62 80 97 76 Q104 80 100 87 Q92 97 68 95 Q43 93 36 72Z', ana, 5) + Y('M48 88 Q68 96 95 89 Q86 94 68 93.500 Q56 93 48 88Z', '#ffefc9') +
      P('M38 70 Q66 74 101 68 Q100 80 94 81 Q66 86 46 80Z', '#8a2440', 3) + Y('M56 81 Q70 72 90 77 Q92 80 88 81 Q70 84 56 81Z', '#ff9aa7') +
      P('M20 62 Q15 32 42 28 Q64 25 72 43 Q79 50 94 49 Q110 50 109 63 Q108 73 94 72 Q74 78 40 73 Q24 72 20 62Z', ana, 5) +
      Y('M25 46 Q28 31 44 31 Q60 30 67 41 L70 49 L60 42 L56 50 L47 40 L40 48 L35 41Z', koyu) + Y('M80 54 Q94 51 103 57 Q93 55 82 59Z', acik) +
      P('M66 73.500 L69 80 L73 73 M80 72.500 L83 79 L87 72 M94 71 L96 77 L100 70', '#fff', 2.500) +
      E(39, 66, 7, 4, i === 2 ? '#d58be0' : '#ff9a52') + E(98, 56, 3.500, 2.500, M) + gozI(55, 50, 13, iris) + P('M44 33 Q54 28 65 34', null, 4);
  }
  function gozI(x, y, r, iris) {
    return E(x, y, r, r * 1.08, '#fff', 4) + C(x + r * .12, y + r * .1, r * .76, iris) + C(x + r * .14, y + r * .12, r * .5, M) + C(x - r * .1, y - r * .22, r * .25, '#fff') + C(x + r * .36, y + r * .4, r * .1, '#fff');
  }
  function spino() {
    return P('M6 100 Q-5 46 12 18 Q24 3 42 5 Q60 4 72 20 L70 52 L62 94Z', '#ff9d30', 5) +
      Y('M7 78 Q6 52 13 36 Q36 48 66 40 L64 92 L9 97Z', '#f2622e') + Y('M8 90 Q8 72 12 62 Q36 72 64 62 L62 96 L9 98Z', '#d8304f') +
      P('M14 90 L15 22 M27 80 L29 9 M41 60 L43 8 M54 50 L57 13', null, 3) +
      E(21, 46, 3, 5, '#ffcf4a', 2) + E(36, 40, 3, 5, '#ffcf4a', 2) +
      '<g>' + [[-34, 34, 35], [-12, 39, 30], [12, 47, 29]].map(function (q) { return '<g transform="translate(' + q[1] + ' ' + q[2] + ') rotate(' + q[0] + ')">' + P('M-3 5 C-9 -7 -8 -18 0 -19 C8 -18 9 -7 3 5Z', '#165da2', 3.5) + '</g>'; }).join('') + '</g>' +
      P('M22 60 Q9 80 13 104 H46 Q49 90 46 78Z', '#1fb4d8', 5) + Y('M31 80 Q27 92 28 102 H43 Q46 90 43 80Z', '#ffefc9') +
      P('M36 70 Q66 82 102 80 Q109 85 104 90 Q88 97 66 92 Q42 88 36 70Z', '#1fb4d8', 5) + Y('M50 85 Q74 94 100 90 Q86 94 68 91 Q56 89 50 85Z', '#ffefc9') +
      P('M38 68 Q70 74 104 72 Q104 82 100 84 Q68 86 47 78Z', '#8a2440', 3) + Y('M58 80 Q76 74 95 80 Q92 84 82 84 Q68 84 58 80Z', '#ff9aa7') +
      P('M21 60 Q18 34 41 31 Q60 29 67 45 Q76 57 91 57 Q96 53 103 55 Q112 58 110 67 Q109 76 98 75 Q70 78 40 71 Q24 70 21 60Z', '#1fb4d8', 5) +
      Y('M26 46 Q29 34 42 34 Q56 33 62 45 Q70 58 88 61 L72 62 L64 55 L60 60 L52 44 L42 50 L36 43Z', '#165da2') +
      P('M62 73 L65 80 L69 74 M75 74 L78 81 L82 75 M88 75 L91 82 L95 75', '#fff', 2.5) +
      E(37, 64, 6, 3.500, '#ff9652') + E(101, 61, 3.500, 2.500, M) + gozI(50, 50, 11.500, '#e66c1a') + P('M40 35 Q49 31 58 36', null, 4);
  }
  function hedef45() { return SON ? yuva() + cizim(15, -14, .74, kristal()) : tapinak(); }
  function tapinak() {
    return P('M4 98 V77 H15 V60 H26 V43 H34 V24 H26 L50 6 L74 24 H66 V43 H74 V60 H85 V77 H96 V98Z', '#ffbb53', 5) +
      P('M34 24 H66 M27 43 H74 M16 60 H85 M5 77 H96', null, 4) +
      P('M32 96 L42 45 H58 L68 96Z', '#fff2ab', 4) + P('M46 41 V32 H54 V41Z', M, 2);
  }
  function bambu() {
    return P('M0 205 V22 H22 V205Z', '#93df48', 6) + P('M0 76 H22 M0 140 H22', null, 6) +
      P('M13 60 Q10 18 -27 8 Q-25 51 13 60 Q55 51 58 22 Q27 22 13 60Z M10 132 Q44 130 50 98 Q22 98 10 132Z', '#2bc982', 5);
  }
  function uzakDurak(b) {
    if (b === 4) return cizim(44, 67, 1, bambu()) + cizim(250, 72, .94, bambu()) +
      cizim(39, 65, 2.16, tapinak()) + cizim(82, -4, 1.26, raptor(0)) +
      cizim(19, 115, 1.18, raptor(1)) + '<g transform="translate(284 115) scale(-1.18 1.18)">' + raptor(2) + '</g>' +
      ot(58, 276, .73, '#00976a') + ot(252, 276, .68, '#00ad69');
    return C(166, 128, 119, '#ff9c39', 7) + C(166, 128, 99, '#ffdc54') +
      cizim(36, 18, 2.1, spino()) + P('M18 260 Q44 206 135 226 Q244 183 288 259 Q207 290 18 260Z', '#ffd17f', 7) +
      Y('M80 254 Q144 210 224 222 Q161 225 80 254Z', '#ef8a50') + cizim(216, 162, .72, kristal()) + cizim(184, 206, .55, kristal());
  }
  function uzakKart(b) {
    var jungle = b === 4, bg = '<defs><linearGradient id="c' + b + '" x2="0" y2="1"><stop stop-color="' + (jungle ? '#13bfbc' : '#d34b96') + '"/><stop offset=".8" stop-color="' + (jungle ? '#eaff91' : '#ffcf61') + '"/></linearGradient></defs>';
    return bg + Y('M-240 -60H840V465H-240Z','url(#c' + b + ')') + bulut(25, 110, .8) + bulut(445, 82, 1) +
      (jungle ? cizim(-85, 83, 1.32, bambu()) + cizim(34, 62, 1.68, bambu()) + cizim(510, 22, 1.88, bambu()) + cizim(675, 101, 1.48, bambu()) :
        Y('M-250 268 L-199 179 H-149 L-120 216 L0 270 L52 238 L76 163 H130 L147 241 L338 260 L492 216 L510 150 H552 L568 211 L600 227 L658 235 L693 181 H735 L767 227 L850 269 V440 H-250Z', '#d55f59')) +
      P('M-250 340 Q-50 283 60 286 Q160 235 360 313 T620 283 Q730 230 850 320 V470 H-250Z', jungle ? '#4abe74' : '#f39755', 5) +
      P('M-250 345 Q-140 292 0 360 Q190 400 397 319 T620 330 Q725 365 850 330 V470 H-250Z', jungle ? '#a1dc57' : '#ffe289', 5) +
      cizim(105, 27, 1.3, uzakDurak(b));
  }

  function durakResim(b) {
    if (b >= 4) return uzakDurak(b);
    if (b === 1) return agac(62, 250, 1.35, '#5fd668', '#2fae7a') + agac(246, 252, 1, '#ff9cc8', '#e06aa6') + '<g transform="translate(88 40) scale(1.42)">' + trexYuz('') + '</g>' + sir('once', P('M40 274 C34 226 52 204 88 206 C104 180 150 176 168 198 C206 190 232 214 230 240 C244 252 246 266 242 274Z', '#8d9bd6', 7) + Y('M168 200 C206 192 230 216 228 240 C240 252 243 264 239 271 L176 271 C196 246 190 220 168 200Z', '#6a76b8') + P('M88 208 C92 224 86 236 76 244 M126 216 L140 232', null, 4.5) + agac(66, 268, .82, '#5fd668', '#2fae7a')) + sir('odul', '<g transform="translate(62 106) scale(1.72)">' + yuva() + '</g>') + ot(56, 274, .5, '#2fae7a') + ot(250, 276, .42, '#5fd668');
    if (b === 2) return P('M52 272 C64 236 60 214 78 196 C74 170 92 158 92 134 L212 130 C214 156 230 168 228 194 C246 214 240 240 254 272Z', '#b58cf0', 7) + Y('M150 132 L209 133 C211 158 226 170 225 194 C242 216 237 242 248 268 L170 268 C190 230 160 180 150 132Z', '#8a5ed0') + noktalar('M150 132 L209 133 C211 158 226 170 225 194 C242 216 237 242 248 268 L170 268 C190 230 160 180 150 132Z', M, .3, 10) +
      P('M78 196 L112 204 M92 156 L120 162 M70 236 L104 230 M228 194 L200 186', null, 5) + P('M84 140 C92 122 210 120 220 138 C222 152 206 146 200 156 C190 144 176 158 166 146 C154 160 140 144 130 154 C120 144 104 160 98 148 C90 154 82 150 84 140Z', '#8fd14f', 6) +
      '<g class="ucar"><g transform="translate(152 72) scale(.5)">' + pteroUcan() + '</g></g>' + sir('odul', '<g transform="translate(100 66) scale(1.04 .86)">' + yuva() + '</g>') + ot(70, 276, .46, '#5fd668') + ot(236, 278, .5, '#2fae7a');
    return '<g transform="translate(9 -4) scale(2.72 2.66)">' + yanardag(true) + '</g>' + ot(40, 278, .5, '#5fd668') + ot(262, 278, .5, '#2fae7a') + agac(284, 268, .5, '#ff9cc8', '#e06aa6');
  }
  /* ailelerin yavruları (120×130; ayakları y 122) */
  function yavruBoy(b) {
    if (b === 4) return cizim(4, 11, 1.1, kristal()) + P(yildizYol(96, 23, 16, 7), '#fff672', 3.5) + P(yildizYol(12, 80, 12, 6), '#fff672', 3.5);
    if (b === 5) return E(58, 90, 49, 32, '#ffc682', 5) +
      '<g transform="translate(104 1) scale(-.88 .88)">' + spino() + '</g>' +
      P('M10 76 L33 87 L45 72 L66 88 L84 74 L106 84 Q110 123 58 123 Q12 123 10 76Z', '#fff3cf', 5) +
      C(37, 97, 5, '#ef8a50') + C(81, 101, 7, '#ef8a50') + C(65, 111, 3.5, '#ef8a50');
    if (b === 1) return P('M34 100 C14 104 4 92 2 78 C18 88 30 82 40 74Z', '#ffe39a', 5) + P('M46 104 V120 M76 104 V120', null, 17) + P('M46 104 V118 M76 104 V118', null, 7, 'style="stroke:#ffd27a"') + P('M30 88 C28 62 92 62 90 90 C90 112 32 114 30 88Z', '#ffe39a', 5.5) + Y('M44 86 C50 78 72 78 78 88 C78 106 44 106 44 86Z', '#fff3cf') + '<g transform="translate(18 -2) scale(.86)">' + yavruYuz() + '</g>';
    if (b === 2) { var k = P('M4 0 C22 -26 46 -34 62 -22 C50 -16 46 -6 44 6 C34 -2 26 0 20 10 C14 4 8 6 4 12Z', '#ffb0b8', 5); return '<g class="cirp" transform="translate(86 86)"><g>' + k + '</g></g><g transform="translate(34 86) scale(-1 1)"><g class="cirp"><g>' + k + '</g></g></g>' + P('M48 106 V120 M72 106 V120', null, 13) + P('M48 106 V118 M72 106 V118', null, 5, 'style="stroke:#ff9a3c"') + P('M34 88 C34 62 86 62 86 88 C86 114 34 114 34 88Z', '#ffa98c', 5.5) + Y('M46 90 C48 78 72 78 74 90 C72 106 48 106 46 90Z', '#fff0cf') +
      P('M58 12 C46 4 34 2 22 6 C30 14 38 22 46 28Z', PT.ibik, 4.5) + P('M26 48 C22 24 42 14 60 14 C80 14 98 26 94 50 C92 70 76 78 60 78 C44 78 28 70 26 48Z', '#ffa98c', 5.5) + goz(44, 42, 11.5) + goz(77, 42, 11.5) + P('M50 54 Q60 48 71 54 L61 72 Z', PT.gaga, 4) + E(33, 58, 7, 4.5, '#ff7f8a') + E(87, 58, 7, 4.5, '#ff7f8a'); }
    return P('M32 100 C14 102 2 94 0 80 C16 86 28 80 38 76Z', '#7fd8e2', 5) + plaka(34, 78, .34, -26) + plaka(60, 68, .38, 0) + P('M42 102 V120 M80 102 V120', null, 20) + P('M42 102 V118 M80 102 V118', null, 10, 'style="stroke:#57c3d0"') + P('M26 90 C26 66 94 64 94 90 C94 114 28 114 26 90Z', '#7fd8e2', 5.5) + '<g transform="translate(20 -6) scale(.84)">' + stegoMinik() + '</g>';
  }
  function top_() { return S('0 0 40 40', C(20, 20, 17, '#fff', 4) + Y('M20 5 A15 15 0 0 1 33 27 L20 20Z', '#ff4d5e') + Y('M33 27 A15 15 0 0 1 7 27 L20 20Z', '#4b8dff') + Y('M7 27 A15 15 0 0 1 20 5 L20 20Z', '#ffe04a')); }
  function haritaKur(kap, canli) { // canli: menü (dokunulur); yoksa bitişteki küçük resim
    var h = yeni(kap, 'harita', S('0 0 1000 340', haritaZemin(), 'hz') + [0, 1, 2, 3, 4].map(function (i) { return S('0 0 1000 340', haritaIsik(i), 'hy y' + i); }).join(''));
    BOLUMLER.forEach(function (b) {
      var d = yeni(h, 'durak d' + b, '<div class="yer">' + S('0 0 300 300', durakResim(b)) + '</div>'); d.style.left = (DURAK_X[b - 1] - 95) / 10 + '%'; d.setAttribute('data-b', b); d.classList.toggle('bitti', !!BIT[b]);
      if (!canli) return; kart[b] = d;
      yeni(d, 'yvr', '<div class="zip">' + S('0 0 120 130', yavruBoy(b)) + '</div>' + (b < 4 ? '<div class="topu"><div>' + top_() + '</div></div>' : '')); yeni(d, 'fz', S('0 0 200 230', kosFeza(b === 2)));
      yeni(d, 'renkler', yildizSeridi(b));
      yeni(d, 'no', String(b)); yeni(d, 'oyn', SIMGE.oynat); yeni(d, 'serit', '<b></b><i>' + S('0 0 108 112', fezaYuz()) + '</i>'); yeni(d, 'kilitli', S('0 -14 200 236', kilitYumurta()));
      d.setAttribute('role', 'button'); d.setAttribute('aria-label', b + '. bölüm');
      basilir(d, function () { if (!acikMi(b)) return canlandir(d, 'salla'); kartSec(b, KY.b[b]); });
      d.bastan = dugme(d, 'yeniden', 'bastan', function () { kartSec(b, null); }, true); d.bastan.setAttribute('aria-label', b + '. bölüm baştan');
    });
    return h;
  }
  function baslikKur() {
    el.harita = haritaKur(el.baslik, true);
    dugme(el.baslik, 'ayar', 'disli', ayarAc);
    kartTazele();
  }
  function kartTazele() {
    var s = siradakiB(); if (!el.harita) return;
    for (var b = 1; b <= SON_B; b++) { var d = kart[b], a = acikMi(b), y = a && !!KY.b[b]; d.classList.toggle('kapali', !a); d.classList.toggle('yarim', y); d.classList.toggle('bitti', !!BIT[b]); d.classList.toggle('sira', s === b); d.style.setProperty('--o', y ? DV.kis(KY.o[b] || .1, .06, .94) : 0); }
    for (b = 0; b < SON_B; b++) el.harita.classList.toggle('p' + b, b === 0 || !!BIT[b]); // yol: ilk durağa hep, sonrakine biten bölümden
    if (yeniAcik && kart[yeniAcik]) { var y_ = kart[yeniAcik]; yeniAcik = 0; canlandir(y_, 'aciliyor'); setTimeout(function () { y_.classList.remove('aciliyor'); }, 2600); } // yumurta kilit sevinçle fırlar
  }
  /* 'kazan': oynayarak açılan son bölüm; ayarlardaki "Bütün bölümleri aç" kapatılınca buna dönülür */
  function kazan() { var k = +oku('kazan'); return k >= 1 && k <= SON_B ? k : 1; }
  function bolumBitti() { bitenYaz(DV.bolum); var n = Math.min(DV.bolum + 1, SON_B); if (TR.al('acikBolum') < n) { TR.yaz('acikBolum', n); kartTazele(); yeniAcik = n; } if (!test && kayitYaz_ && kazan() < n) yaz('kazan', n); delete KY.b[DV.bolum]; delete KY.o[DV.bolum]; KY.bolum = DV.bolum; KY.an = null; if (!test) kayitYaz(); }
  /* Bölüm değişince ikinci bir oynat düğmesi yok. Ses kendiliğinden açılıyorsa bölüm hemen başlar; tarayıcı dokunuş isterse yol ekranındaki Feza'ya dokunulur. */
  function sesleBasla(an) {
    var git = function () { basla(an); DV_ACILIS.kapat(); }, c = DV.ses && DV.ses.baglam, zorla = /[?&]kapak/.test(location.search), t = 0;
    if (!zorla && (A.sessiz || !TR.al('ses') || !c)) return git();
    if (c && c.state !== 'running') c.resume().catch(function () { });
    (function bak() { if (!zorla && c.state === 'running') return git(); if ((t += 60) > 480) return DV_ACILIS.bekle('<div class="halka"></div><div class="elk">' + el_() + '</div>', git); setTimeout(bak, 60); })();
  }

  /* ---------- ekran kararmasın ---------- */
  var kilit = null;
  function tamEkranUyanik() { if (!('wakeLock' in navigator) || kilit || document.hidden) return; navigator.wakeLock.request('screen').then(function (k) { kilit = k; k.addEventListener('release', function () { kilit = null; }); }).catch(function () { }); }

  /* ================= YOL ÇUBUĞU, SEPET, MEYVE AT ================= */
  var yol = {}, son = {}, atKap = null, atB = null, atNo = null, yuvaK = null, ogretAt = false, yiyorT = 0, araG = null, fG = null, gecT = 0; // araG: T. rex yüzünün Feza yüzüne göre yeri (çubuk oranı, yumuşak kayar)
  /* B4–5 köşe penceresi. Aynı göz, çene ve dil kemiklerini, aynı boyalı yüzleri
     kullan. Dünya kamerasına, gerçek oyunculara ve iskeletlerine dokunma. */
  function takip45() {
    const T = THREE, adlar = SON ? ['spino'] : ['fistik','boncuk','kizil'];
    const yuzler = [], sahne = new T.Scene(), ustSahne = new T.Scene();
    const kam = new T.OrthographicCamera(-1,1,1,-1,.1,12);
    kam.position.z = 6;
    const m = new T.Matrix4(), ters = new T.Matrix4(), aci = new T.Euler(), v = new T.Vector3();
    const kenar = DV.pc ? 320 : 256;
    const hedef = new T.WebGLRenderTarget(kenar,kenar,{stencilBuffer:false});
    const gunes = new T.DirectionalLight(0xfff6ed,2.1);
    gunes.position.set(-2,4,3);
    sahne.add(gunes,new T.HemisphereLight(0xfffaff,0xffe4df,2.04));
    const renk = new T.Color(), yer = [0,0,0];
    let sonZ = -1, sonPoz = -1, ac = 0, cap = 0, nabiz = 0;
    const mat = new T.ShaderMaterial({
      depthTest:false,depthWrite:false,transparent:true,
      uniforms:{res:{value:hedef.texture}, yakin:{value:0}, ac:{value:0}, px:{value:.01}},
      vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        uniform sampler2D res; uniform float yakin,ac,px; varying vec2 v;
        void main(){
          vec2 p=(v-.5)*2.16; float r=length(p);
          vec3 ink=vec3(.15,.085,.19);
          vec3 bg=mix(vec3(.28,.82,.96),vec3(1.,.56,.22),yakin);
          bg=mix(bg,vec3(1.,.984,.72),.42*(1.-p.y));
          float ray=sin(17.*atan(p.y,p.x+.00001)+.25*r);
          bg+=.155*smoothstep(.48,.88,r)*smoothstep(.02,.12,ray);
          vec2 u=.5+.5*p, d=vec2(.0065,0.);
          vec4 s=texture2D(res,u);
          float k=max(max(texture2D(res,u+d).a,texture2D(res,u-d).a),
                      max(texture2D(res,u+d.yx).a,texture2D(res,u-d.yx).a));
          vec3 c=mix(mix(bg,ink,k),sqrt(max(s.rgb,vec3(0.))),s.a);
          c=mix(c,ink,smoothstep(.895-px,.895+px,r));
          c=mix(c,mix(vec3(1.,.885,.29),vec3(1.,.54,.14),yakin),smoothstep(.918-px,.918+px,r));
          c=mix(c,ink,smoothstep(.97-px,.97+px,r));
          float a=1.-smoothstep(1.-px,1.+px,r);
          float sha=.36*(1.-smoothstep(.98,1.02,length(p+vec2(-.01,.048))));
          gl_FragColor=vec4(c,ac*max(a,sha));
        }`
    });
    const kart = new T.Mesh(new T.PlaneGeometry(2,2),mat);
    kart.frustumCulled = false;
    ustSahne.add(kart);
    function hazirla(can) {
      if (yuzler.length) return true;
      if (!can || !adlar.every(n=>can[n] && can[n].bas)) return false;
      for (const n of adlar) {
        const a=can[n], kaynak=a.grup.getObjectByProperty('isSkinnedMesh',true);
        const g=kaynak.geometry, k=g.attributes.skinIndex, s=kaynak.skeleton;
        const dahil=new Uint8Array(s.bones.length);
        a.bas.traverse(o=>{ if(o.isBone) dahil[s.bones.indexOf(o)]=1; });
        const geo=new T.BufferGeometry(), ind=[], idx=g.index.array;
        // Spino'nun karakteristik yelkeni ve boyun kökü kadraja girsin.
        // Yakın planda kafa sabitlenirken gövdenin terse savrulmaması için
        // yalnız portreye ait bu iki parçayı başın yerel uzayında tut.
        const uv=g.attributes.uv, ek=SON ? k.clone() : null;
        if (ek) {
          const bas=s.bones.indexOf(a.bas);
          for (let j=0;j<uv.count;j++) {
            const u=uv.getX(j), v=uv.getY(j);
            if ((v<.30 && u<.47) || (v>.57 && u<.385)) ek.setXY(j,bas,bas);
          }
        }
        const kemik=ek || k;
        for(let i=0;i<idx.length;i+=3){
          if(dahil[kemik.getX(idx[i])] || dahil[kemik.getX(idx[i+1])] || dahil[kemik.getX(idx[i+2])])
            ind.push(idx[i],idx[i+1],idx[i+2]);
        }
        // Konum, kaplama ve sahnedeki göz hareketleri ortak.
        for(const key in g.attributes) geo.setAttribute(key,g.attributes[key]);
        if (ek) geo.setAttribute('skinIndex',ek);
        geo.setIndex(ind);
        const yuz=new T.SkinnedMesh(geo,new T.MeshLambertMaterial({map:kaynak.material.map,vertexColors:true}));
        yuz.bindMode=T.DetachedBindMode;
        yuz.bind(s,kaynak.bindMatrix);
        yuz.frustumCulled=yuz.matrixAutoUpdate=false;
        sahne.add(yuz);
        yuzler.push({yuz,bas:a.bas,agiz:a.agiz,ad:n,iskelet:s,kapali:null,uc:new T.Vector3()});
      }
      return true;
    }
    // Bir lokma yutarken gözler kısılır, kapalı kirpikler belirir. Yalnız
    // portredeki göz kemikleri; sahnedeki koşunun pozu olduğu gibi kalır.
    function kirp(q) {
      const s=q.iskelet.clone(), bag=[];
      for(const goz of q.bas.children){
        if(!goz.isBone || goz.children.length!==2) continue;
        const yay=q.bas.children.find(b=>b!==goz && b.isBone && b.p.equals(goz.p));
        if(!yay) continue;
        const k=goz.p.clone().sub(q.bas.p);
        // Kirpik, gözün dinlenme noktasında açıkça görünür.
        function ayir(b,p){
          const i=s.bones.indexOf(b), vekil=new T.Bone();
          s.bones[i]=vekil;bag.push({vekil,p});
        }
        ayir(yay,new T.Matrix4().makeTranslation(k.x,k.y,k.z));
        const iceride=new T.Matrix4().makeScale(.01,.01,.01);
        iceride.setPosition(k.x*.71,k.y,k.z+.086);
        ayir(goz,iceride);
        for(const b of goz.children) ayir(b,iceride);
      }
      return {s,bag};
    }
    // Arka çekimde görünen lokma HUD'daki çizimin aynısı. Uçuş süresi
    // paylas.js ile eşleşir ve son nokta portredeki gerçek ağız ucudur.
    let lokma=null;
    function lokmaSil() { if(lokma && !lokma.hidden) lokma.hidden=true; }
    function lokmaGoster(e,t,R,x,y) {
      const yas=e?t-e.t-(e.gecik||0):-1;
      if(yas<.235 || yas>1.34 || !api.acik || !el.hud) return lokmaSil();
      const q=yuzler.find(a=>a.ad===e.ad);
      if(!q) return lokmaSil();
      if(!lokma) {
        lokma=yeni(el.hud,'',S('-12 -12 124 124',yem()));
        lokma.setAttribute('aria-hidden','true');
        lokma.style.cssText='position:absolute;left:-48px;top:-48px;width:96px;height:96px;pointer-events:none';
      }
      const u=DV.kis((yas-.235)/.89,0,1), yay=Math.sin(Math.PI*u);
      const basX=SON?-.34:q.ad==='fistik'?.43:-.43;
      const px=DV.kar(basX,q.uc.x,u), py=DV.kar(SON?.26:q.ad==='kizil'?-.13:.03,q.uc.y,u)+.36*yay;
      const boy=(SON?.56:.46)*R*DV.yum(.235,.39,yas)*(1-DV.yum(1.115,1.34,yas));
      const don=SON?24-31*yay:32+360*(u-1);
      lokma.hidden=false;
      lokma.style.transform='translate3d('+(x+px*R)+'px,'+(y-py*R)+'px,0) rotate('+don+'deg) scale('+(boy/96)+')';
      lokma.style.opacity=ac;
    }
    function diz(t,hediye) {
      for(let i=0;i<yuzler.length;i++){
        const q=yuzler[i], onde=i===2, y=onde?0:i?1:-1;
        const lok=q.ad===hediye?.ad?t-hediye.t-(hediye.gecik||0):-1;
        const al=hediye?.kap && lok>1.125;
        const sevin=al?DV.yum(1.125,1.34,lok)*(1-DV.yum(1.34,1.78,lok)):0;
        if(al && lok>1.205 && lok<1.42) {
          const kap=q.kapali || (q.kapali=kirp(q));
          for(const b of kap.bag) b.vekil.matrixWorld.multiplyMatrices(q.bas.matrixWorld,b.p);
          q.yuz.skeleton=kap.s;
        } else q.yuz.skeleton=q.iskelet;
        const f=SON?1.27:onde?.99:i===1?.712:.784, dalga=t*7.2+i*2.1;
        aci.set(.056+.042*Math.cos(dalga)-.105*sevin,Math.PI+(SON?.50:onde?.16:i===1?-.086:.35)+.057*Math.sin(t*3+i),(i===1?.19:0)+.029*Math.sin(dalga));
        m.makeRotationFromEuler(aci).scale(v.setScalar(f));
        m.setPosition(SON?-.065:i===1?.354:.38*y,(SON?-.005:onde?-.441:i===1?.181:.192)+.016*Math.sin(dalga)+(SON?.083:onde?.041:-.013)*sevin,onde?1:0);
        q.yuz.matrix.multiplyMatrices(m,ters.copy(q.bas.matrixWorld).invert());
        q.yuz.matrixWorldNeedsUpdate=true;
        if(lok>=0) q.uc.setFromMatrixPosition(q.agiz.matrixWorld).applyMatrix4(q.yuz.matrix);
      }
    }
    function cek(cz,t,hediye) {
      diz(t,hediye);
      const alfa=cz.getClearAlpha();
      cz.getClearColor(renk);
      try {
        cz.setRenderTarget(hedef);cz.setClearColor(0,0);cz.clear();
        cz.render(sahne,kam);
      } finally {cz.setClearColor(renk,alfa);cz.setRenderTarget(null);}
      sonPoz=t;
    }
    const api=DV.pencere={
      acik:false,yer:null,
      // İlk kamera dönüşünde duraksamaması için portre ve çerçeveyi vadiyle birlikte hazırla.
      isit(cz) {
        if(!hazirla(DV.senaryo?.can))return;
        const once=cz.getRenderTarget(), oto=cz.autoClear;
        try {
          cz.autoClear=false;cek(cz,0,null);
          for(const q of yuzler)q.kapali=kirp(q);
          cz.render(ustSahne,kam);
        } finally {cz.setRenderTarget(once);cz.autoClear=oto;sonPoz=-1;}
      },
      ciz(cz) {
        const r=DV.yaris45, h=D.trex.hal;
        if(!r || !oyunda() || neden.menu || D.durdu || !D.kontrol || D.mod==='sahne' ||
           D.mod==='son' || r.dur || r.bitti || r.intro || (h!=='kos' && h!=='ye')){
          lokmaSil();api.acik=false;api.yer=null;ac=cap=nabiz=0;sonPoz=sonZ=-1;return;
        }
        const t=r.t,dt=sonZ<0 || t<sonZ?1/60:Math.min(.1,t-sonZ);
        sonZ=t;
        api.acik=!r.on && !(DV.kamera.on>.12);
        ac=DV.kis(ac+(api.acik?dt:-dt)/.25,0,1);
        if(!ac || !hazirla(r.can)){lokmaSil();api.yer=null;sonPoz=-1;return;}
        const W=innerWidth,H=innerHeight,b=Math.min(W,H), ara=D.trex.ara;
        const sag=TR.al('atYan')==='sol', yiyor=h==='ye', yak=yiyor?0:DV.yum(5,3,ara);
        nabiz+=(yak-nabiz)*(1-Math.exp(-3*dt));
        let hedefR=b*(yiyor?.162:DV.kar(.132,SON?.062:.077,DV.yum(3,10,ara)));
        const o=D.oyuncu;
        v.set(o.x,o.y+.65,o.z).project(DV.ctx.kamera);
        if(v.z<1 && (1+v.y)*.5*H<75+2.4*hedefR)
          hedefR=Math.min(hedefR,((1+(sag?-1:1)*v.x)*.5*W-24-H*.07)/2.36);
        hedefR=DV.kis(hedefR,55,152);
        cap=cap?cap+(hedefR-cap)*(1-Math.exp(-5*dt)):hedefR;
        const R=DV.kar(55,cap,ac*ac*(3-2*ac))*(1+.03*nabiz*Math.sin(t*4.2));
        const d=cap*1.18+24,x=sag?W-d:d,y=Math.min(52,H*.08)+cap*1.18+.023*cap*Math.sin(t*9);
        yer[0]=x;yer[1]=H-y;yer[2]=R;api.yer=yer;
        const oto=cz.autoClear;
        try {
          cz.autoClear=false;
          if(sonPoz<0 || t<sonPoz || t-sonPoz>=.065) cek(cz,t,r.pay && r.pay.hediye);
          lokmaGoster(r.pay?.hediye,t,R,x,H-y);
          mat.uniforms.ac.value=ac;mat.uniforms.px.value=1/(R*cz.getPixelRatio());
          mat.uniforms.yakin.value=nabiz;
          cz.setViewport(x-R*1.08,y-R*1.08,R*2.16,R*2.16);
          cz.render(ustSahne,kam);
        } finally {cz.setViewport(0,0,W,H);cz.autoClear=oto;}
      }
    };
  }
  if (YENI) takip45();

  function sayi() { return (D.meyve && D.meyve.sayi) || 0; }
  function hudKur() {
    kutu('ucanalt'); el.ucanalt.classList.add('acik'); // çubuğun ALTINDA uçanlar: yüzler hep önde
    var h = kutu('hud');
    var cubuk = yeni(h, 'cubuk'); yol.kap = cubuk;
    yol.gok = yeni(cubuk, 'gok', yolGok()); yol.bnt = yol.gok.querySelectorAll('.bnt'); yol.gecilen = yol.gok.querySelector('.gecilen');
    yol.serit = cubuk;
    yol.yuva = yeni(cubuk, 'nokta yuva', YENI ? S('-4 -18 108 126', hedef45()) : B3 ? S('-12 -22 128 126', yanardag(true)) : B2 ? S('-2 -12 106 116', dagYuva()) : S('-2 14 106 90', yuva()));
    yol.trex = yeni(cubuk, 'nokta trex', '<div>' + S('0 0 114 114', YENI ? (SON ? spino() : raptor(0)) + '<g class="sevindi">' + P('M87 32 C47 12 75 -9 87 8 C101 -7 122 11 87 32Z', '#ff5568', 4) + E(77, 10, 4, 3, '#fff') + '</g>' : B3 ? stegoYuz() : B2 ? pteroYuz() : trexYuz()) + '</div>');
    yol.feza = yeni(cubuk, 'nokta feza', '<div>' + S('0 0 140 112', B2 ? '<g transform="translate(14 2)">' + canta() + fezaYuz() + '</g>' : '<g transform="translate(2 2)">' + fezaYuz() + '</g><g class="kucak" transform="translate(68 40) scale(.7)">' + (YENI ? kristal() : B3 ? stegoMinik() : yavruYuz()) + '</g>') + '</div>');

    var k = kutu('at'); atKap = yeni(k, 'atkap');
    atB = yeni(atKap, 'atdg', '<div class="hale"></div><span>' + AT_SIMGE + '</span>'); atB.setAttribute('role', 'button'); atB.setAttribute('aria-label', YENI ? (SON ? 'Balık at' : 'Etli kemik at') : B3 ? 'yaprak at' : B2 ? 'balık at' : 'kemik at');
    yuvaK = yeni(atKap, 'yuvalar', [0, 1, 2].map(function () { return '<i>' + S('-4 -4 108 104', '<g class="bos">' + C(50, 50, 44, 'rgba(255,255,255,.7)') + P(damla(50, 50, 46, 5, .03), null, 6, 'stroke-dasharray="15 12"') + '</g><g class="dolu">' + yem() + '</g>') + '</i>'; }).join('')).children;
    el.atel = yeni(atKap, 'atel', el_());
    /* basar basmaz atar; olay yalnız bu düğmede kalır, yönlendiren parmak bozulmaz */
    atB.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); if (atNo !== null || D.durdu || !k.classList.contains('acik')) return;
      atNo = e.pointerId; try { atB.setPointerCapture(atNo); } catch (x) { }
      atB.classList.add('bas'); at();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { atB.addEventListener(t, function (e) { if (e.pointerId === atNo) { atNo = null; atB.classList.remove('bas'); } }); });
    ['touchstart', 'touchend'].forEach(function (t) { atB.addEventListener(t, function (e) { e.stopPropagation(); }); });
  }
  function at() {
    if (YENI && (!D.meyve.atilabilir || !DV.yaris45?.pay?.goster || D.durdu || !D.kontrol)) return;
    var b = YENI && atB.getBoundingClientRect();
    canlandir(atB, 'atti'); ogretBit();
    DV.olay('atIstek', b ? {x:b.left+b.width*.5, y:b.top+b.height*.5, r:Math.max(48,b.width*.64+10)} : {});
  }
  /* ilk öğretme: düğme kendi köşesinde 1,5 kat büyür, el dokunur; Feza'yı ve T. rex'i örtmesin diye ortaya gelmez */
  function ogretBasla() {
    if (!atKap || bittiMi) return; ogretAt = true;
    atKap.style.transform = 'translate(0, -40px) scale(1.5)'; // yukarı pay: yuvalar ve el ekranda kalsın
    el.at.classList.add('ogretme'); ust.classList.add('atogretiyor');
  }
  function ogretBit() { if (!ogretAt) return; ogretAt = false; atKap.style.transform = ''; el.at.classList.remove('ogretme'); ust.classList.remove('atogretiyor'); }
  DV.on('ogretAt', function (v) { if (v.basla) ogretBasla(); else ogretBit(); });
  var uzgunT = 0; DV.on('soz', function (v) { if (B3 && v && v.ad === 'uzgun3') uzgunT = 4.5; }); DV.on('sahneIstek', function (v) { if (B3 && v && v.ad === 'kokla' && D.eslik) uzgunT = 6; }); /* yeri koklamaya başlayınca üzülür: söz gelmeden yüz hazır */ DV.on('sifirla', function () { uzgunT = 0; }); // baba yavrusunu özlüyor: simgesi de üzgün
  DV.on('trexYe', function (v) { yiyorT = v.basla ? 4 : 0; });
  /* Feza'nın ya da T. rex'in başı ekranda çubuğun arkasına denk geliyor mu? (çubuk o an saydamlaşır, yüz görünür) */
  var bV = null;
  /* yanardağın yüzü ekranda nerede (px); görünmüyorsa null */
  var dagV = null, dagQ = { x: 0, y: 0, r: 0 }, delik = {};
  function dagYuz() {
    var G = DV.yanardag, cam = DV.ctx && DV.ctx.kamera; if (!G || !G.goz || !G.grup || !cam) return null; if (!dagV) dagV = new THREE.Vector3();
    G.goz(dagV); var u = cam.position.distanceTo(dagV); dagV.project(cam); if (dagV.z > 1) return null;
    dagQ.r = 13 * (G.olcek || 1) * innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(1, u); dagQ.x = (dagV.x * .5 + .5) * innerWidth; dagQ.y = (.5 - dagV.y * .5) * innerHeight + dagQ.r * .45;
    return dagQ.x < -dagQ.r || dagQ.x > innerWidth + dagQ.r || dagQ.y < -dagQ.r || dagQ.y > innerHeight + dagQ.r ? null : dagQ;
  }
  /* dağın (kor saçı ve tıkacı dahil) ekrandaki en üst noktası */
  function dagTepe(q) {
    var G = DV.yanardag, T = G.tikac, cam = DV.ctx.kamera, y = q.y - q.r * 1.5; if (!T) return y;
    dagV.set(T.x, T.y + (T.r || 8), T.z).project(cam); return dagV.z > 1 ? y : Math.min(y, (.5 - dagV.y * .5) * innerHeight);
  }
  /* çubuğun arkasına bir baş (dağ, kovalayan, Feza, dost) gelince YALNIZ o parça saydamlaşır; önüne gelen yüz simgesi de. Çubuğun gerisi yerinde durur */
  var solT = 0, DEL = [], delN = 0, delS = 0, dost = {}, dostK = [], dostSay = 0, TAMD = { feza: 0, trex: 0 };
  function delikEkle(x, ust, alt_, yari, cz, sol, W, guc) { // x, yarı en, dikey aralık (px)
    var koyu = (guc === undefined ? 1 : guc) * DV.kis(Math.min(cz + 14 - ust, alt_ - 2) / 22, 0, 1), y0 = cz + 6, y1 = cz + 80, d;
    if (koyu > 0 && x + yari > sol && x - yari < sol + W && delN < 12) { d = DEL[delN] || (DEL[delN] = { x: 0, r: 0, k: 0 }); d.x = Math.round((x - sol) / 6) * 6; d.r = Math.round(yari / 4) * 4; d.k = Math.round(koyu * 10) / 10; delN++; }
    if (alt_ > y0 && ust < y1) for (var i = 0; i < 2; i++) { var n = i ? 'trex' : 'feza', nx = sol + (YG.x0 + (YG.x1 - YG.x0) * (i ? fG + araG / (W * .912) : fG)) * W / YG.gen; if (Math.abs(nx - x) < yari + 22) TAMD[n] = .3; }
  }
  function basDelik(cam, x, y, z, r, cz, sol, W) {
    bV.set(x, y, z); var u = cam.position.distanceTo(bV), b; bV.project(cam); if (bV.z > 1) return;
    b = r * innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(1, u); x = (bV.x * .5 + .5) * innerWidth; y = (.5 - bV.y * .5) * innerHeight; if (b < 14 && r > .3) return; // uzaktaki küçük başlar çubuğu delmez
    delikEkle(x, y - b, y + b, b * 1.05, cz, sol, W);
  }
  function delikAlfa(x) { for (var a = 1, i = 0; i < delN; i++) { var d = DEL[i], g = Math.max(18, d.r * .28), u = Math.abs(x - d.x); a = Math.min(a, 1 - .9 * d.k * DV.kis((d.r + g - u) / g, 0, 1)); } return a; }
  function cubukDelik(trexVar, dt) {
    var cam = DV.ctx && DV.ctx.kamera, W = son.W || 600, cz = 12 + YG.yol * W / YG.gen, sol = (innerWidth - W) / 2, q = dagYuz(), e = yol.gok, i, k, o = D.oyuncu, b = D.trex.bas, ust, m = ''; if (!cam) return; if (!bV) bV = new THREE.Vector3();
    delN = 0; TAMD.feza -= dt; TAMD.trex -= dt;
    if (q && (B3 || q.r > innerHeight * .1)) { /* 3. bölümde dağ hep açıkta: yakın uzak fark etmez. 1-2. bölümde uzaktaki küçük dağ çoğu zaman ağaçların ardında: çubuk boşuna silinmesin */ ust = dagTepe(q); delikEkle(q.x, ust, q.y + q.r, q.r * DV.kis(.62 + .45 * (cz + 14 - ust) / Math.max(1, q.y - ust), .62, 1.1), cz, sol, W, B3 ? 1 : DV.kis((q.r / innerHeight - .1) / .03, 0, 1)); }
    /* dağın gözleri çubuğun ya da yüz simgelerinin ardına gelince hepsi birlikte geri çekilir (davul alanında bütünüyle): hıçkırık hep görünür */
    var yz = false; if (q && q.x + q.r > sol && q.x - q.r < sol + W && (B3 || q.r > innerHeight * .1)) {
      if (q.y - q.r < cz + 8 && q.y > 0) yz = true; // gözler çizginin ardında
      else if (q.y - q.r < cz + 78 && q.y + q.r * .6 > cz) for (i = 0; i < 2; i++) if ((!i || trexVar) && Math.abs(sol + (YG.x0 + (YG.x1 - YG.x0) * (i ? fG + araG / (W * .912) : fG)) * W / YG.gen - q.x) < q.r * 1.1 + 36) yz = true;
    }
    solT = yz ? .8 : solT - dt; var soluk = solT > 0, davul = soluk && B3 && D.an === 'davul'; if (soluk !== son.soluk) { son.soluk = soluk; el.hud.classList.toggle('soluk', soluk); } if (davul !== son.davulda) { son.davulda = davul; el.hud.classList.toggle('davulda', davul); }
    if (trexVar && b) basDelik(cam, b.x, b.y, b.z, B2 ? .6 : .7, cz, sol, W);
    basDelik(cam, o.x, o.y + 1.15, o.z, .22, cz, sol, W);
    /* dostlar: her canlının en üstteki parçası (başı) */
    if (DV.kati && DV.kati.kapsuller) {
      if (dostSay++ % 6 === 0) { for (i in dost) dost[i].var = false; var L = DV.kati.kapsuller(); for (i = 0; i < L.length; i++) { k = L[i]; if (k.ad === 'cevre' || k.ad === 'selam' || k.ad === 'trex' || k.ad === 'ptero' || k.ad === 'stego') continue; var h = dost[k.ad]; if (!h) { h = dost[k.ad] = { var: false, x: 0, y: 0, z: 0, r: 0 }; dostK.push(h); } var t1 = k.y1 > k.y0, yy = t1 ? k.y1 : k.y0; if (!h.var || yy > h.y) { h.var = true; h.y = yy; h.x = t1 ? k.x1 : k.x0; h.z = t1 ? k.z1 : k.z0; h.r = Math.min(1.1, k.r * 1.4); } } }
      for (i = 0; i < dostK.length; i++) if (dostK[i].var) basDelik(cam, dostK[i].x, dostK[i].y, dostK[i].z, dostK[i].r, cz, sol, W);
    }
    for (i = 0; i < 2; i++) { var n = i ? 'trex' : 'feza', v = TAMD[n] > 0 && !soluk; if (delik[n] !== v) { delik[n] = v; yol[n].classList.toggle('sef', v); } }
    var imza = delN; for (i = 0; i < delN; i++) imza = (imza * 31 + DEL[i].x * 7 + DEL[i].r * 3 + DEL[i].k * 1000) % 1e9; if (imza === delS) return; delS = imza;
    if (!delN) { e.style.webkitMaskImage = e.style.maskImage = ''; return; }
    var kt = e.getBoundingClientRect(), olc_ = kt.width / (e.offsetWidth || kt.width) || 1, sx = kt.left - sol; for (i = 0; i <= 40; i++) { var px = i / 40 * kt.width; m += ',rgba(0,0,0,' + delikAlfa(px + sx).toFixed(2) + ') ' + (px / olc_).toFixed(0) + 'px'; }
    e.style.webkitMaskImage = e.style.maskImage = 'linear-gradient(90deg' + m + ')';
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
    var sahne = balonT <= 0 && (D.mod === 'sahne' || !D.kontrol); son.acikT = sahne ? 0 : (son.acikT || 0) + dt; if (!sahne && son.sahne && balonT <= 0 && son.acikT < 0.7) sahne = true; /* iki sahne arasındaki kısacık aralıkta çubuk görünüp kaybolmasın */ if (sahne !== son.sahne) { son.sahne = sahne; el.hud.classList.toggle('sahne', sahne); }
    var m = D.oyuncu.m, T = D.trex, ara = typeof T.ara === 'number' ? T.ara : T.mesafe, fark = T.m - m;
    /* T. rex yalnız kovalarken / ararken görünür */
    var var_ = T.hal !== 'yok' && T.hal !== 'siluet' && T.hal !== 'plaka' && T.hal !== 'binek' && D.mod !== 'kesif' && Math.abs(fark) < 90 && !(D.mod === 'gizlilik' && fark > 1); // heykel oyununda önümüzdeyken zaten ekranda: çubukta gizli
    // Kovalamacada metre arttıkça sağa gidilir. Kamera yönü şeridi ters çevirmesin.
    if (YENI) { var_ = (T.hal === 'kos' || T.hal === 'ye') && D.kontrol && !sahne; fark = -ara; }
    var p = oran(m), onde = var_ && fark > 1, W = son.W || 600, ofs; if (B2 && onde && (1 - (fG || p)) * W * .912 < 215) onde = false; // sağdaki yuvaya yer kalmayınca öbür yanda durur
    /* iki yüz arası px: en az bir yüz genişliği, ara büyüdükçe açılır */
    ofs = D.eslik && !onde ? -86 : onde ? (110 + DV.kis(fark / 30, 0, 1) * 16) : -(92 + DV.kis(ara, 0, 14) / 14 * 56);
    if (YENI) {
      // İlk metrelerde dar telefonlarda da takipçi ekranın içinde kalsın.
      var solPay = (innerWidth - W) * .5 + (.04 + p * .912) * W - 40;
      ofs = -Math.min(-ofs, Math.max(75, solPay));
    }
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
    var kuc = YENI ? !!D.kristal : B3 ? T.hal === 'binek' : D.oyuncu.kucakta; if (kuc !== son.kucak) { son.kucak = kuc; // 3. bölüm: babanın sırtında yavruyla yan yana
      yol.feza.classList.toggle('kucakta', !!son.kucak); } // yumurtadan ne çıkacağı önceden görünmesin
    cubukDelik(var_, dt || 1 / 60);
    if (Math.abs(fG - son.p) > .002) { son.p = fG; yol.gecilen.style.strokeDashoffset = (912 * (1 - fG)).toFixed(0); }
    if (yiyorT > 0 && !D.durdu) yiyorT -= dt; if (uzgunT > 0 && !D.durdu) uzgunT -= dt;
    var yakin = var_ && !D.eslik && fark <= 1 && D.mod !== 'gizlilik' && ara < 5, yiyor = var_ && (yiyorT > 0 || T.hal === 'ye'), yuz = T.hal === 'uyu' ? 'uyu' : uzgunT > 0 && T.hal !== 'ye' ? 'uzgun' : yiyor ? 'ye' : yakin ? 'heyecanli' : D.eslik ? 'mutlu' : '';
    if (YENI && yiyor !== son.ikram) { son.ikram = yiyor; yol.trex.classList.toggle('ikram', yiyor); }
    if (yuz !== son.yuz) { son.yuz = yuz; yol.trex.classList.toggle('ye', yuz === 'ye'); yol.trex.classList.toggle('heyecanli', yuz === 'heyecanli'); yol.trex.classList.toggle('uyu', yuz === 'uyu'); yol.trex.classList.toggle('mutlu', yuz === 'mutlu'); yol.trex.classList.toggle('uzgun', yuz === 'uzgun'); }
    /* kemik düğmesi: 0 kemikte yok, 3 yuva */
    var n = Math.min(3, sayi()); if (n !== son.n) { for (var j = 0; j < 3; j++) yuvaK[j].classList.toggle('var', j < n); son.n = n; }
    var r = D.meyve && D.meyve.renkler;
    if (r) for (var i = 0; i < 7; i++) { var yan = !!r[i] && !(bekleyen[i] > 0); if (yan !== yol.bnt[i].classList.contains('yandi')) yol.bnt[i].classList.toggle('yandi', yan); }
    /* iki sahne ya da iki yer arasındaki kısacık aralıkta (inerken, binerken) düğme bir an yanıp sönmesin: atma izni 1,1 sn kesintisiz sürünce gelir; yem yeni alındıysa bekletmez */
    if (ogretAt) atIzinT = 9; else if (!D.durdu) atIzinT = atKapali() ? 0 : atIzinT + (dt || 0);
    var gorun = YENI ? !!(!D.durdu && D.kontrol && n > 0 && D.meyve.atilabilir && DV.yaris45 && DV.yaris45.pay && DV.yaris45.pay.goster && !DV.yaris45.pay.hediye) : !D.durdu && (ogretAt || (n >= 1 && atIzinT > 1.1));
    if (gorun !== son.gorun) { son.gorun = gorun; goster('at', gorun); if (gorun) canlandir(atB, 'gel'); else { atNo = null; atB.classList.remove('bas'); } }
    if (yakin !== son.yakin) { son.yakin = yakin; atB.classList.toggle('yakin', yakin); }
  }

  /* ---------- uçan simgeler: dünyadan arayüze ---------- */
  var vek = null, bekleyen = [0, 0, 0, 0, 0, 0, 0];
  function ekran(x, y, z, c) { if (!DV.ctx && !c) return null; var cam = (c || DV.ctx).kamera; if (!cam || x === undefined) return null; if (!vek) vek = new THREE.Vector3(); vek.set(x, y, z).project(cam); if (vek.z > 1) return null; return { x: DV.kis(vek.x * .5 + .5, 0, 1) * innerWidth, y: DV.kis(.5 - vek.y * .5, 0, 1) * innerHeight }; }
  /* yıldızın uçuş yolu kovalayanın yüzünden geçmesin: düz yol yüze değiyorsa en uzak dolanan orta nokta seçilir */
  function dolan(a, c) {
    var o = { x: (a.x + c.x) / 2, y: Math.min(a.y, c.y) - 40 }, b = D.trex && D.trex.bas, cam = DV.ctx && DV.ctx.kamera, e = b && cam && D.trex.hal !== 'yok' && ekran(b.x, b.y, b.z); if (!e) return dagDolan(a, c, o);
    var r = .8 * innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(1, cam.position.distanceTo(b)) + 36, iyi = o, en = uzak(o), X = [e.x - r - 40, e.x + r + 40], i, j, u;
    function uzak(m) { var d = 1e9, k, t; for (k = 0; k <= 12; k++) { t = k / 12; d = Math.min(d, Math.hypot(a.x + (m.x - a.x) * t - e.x, a.y + (m.y - a.y) * t - e.y), Math.hypot(m.x + (c.x - m.x) * t - e.x, m.y + (c.y - m.y) * t - e.y)); } return d; }
    if (en >= r) return dagDolan(a, c, o);
    for (i = 0; i < 2; i++) for (j = -1; j < 2; j++) { var m = { x: Math.max(40, Math.min(innerWidth - 170, X[i])), y: Math.max(20, e.y + j * r) }; u = uzak(m); if (u > en + 4) { en = u; iyi = m; } }
    return iyi;
  }
  /* yanardağın yüzü: 1-2. bölümde yalnız yeterince büyükken (uzaktaki küçük dağ ağaçların ardında) */
  var dagE = { x: 0, y: 0, r: 0 }; // gözler, yanaklar ve ağız birlikte: dagYuz'un iki katı en
  function dagEngel() { var q = dagYuz(); if (!q || !B3 && q.r <= innerHeight * .1) return null; dagE.x = q.x; dagE.y = q.y + q.r * .45; dagE.r = q.r * 1.9; return dagE; }
  /* yol dağın yüzüne değiyorsa yüzün boş yanından dolanır */
  function dagDolan(a, c, o) {
    var q = dagEngel(); if (!q) return o; var r = q.r + 40, i, t, d = 1e9;
    for (i = 0; i <= 12; i++) { t = i / 12; d = Math.min(d, Math.hypot(a.x + (o.x - a.x) * t - q.x, a.y + (o.y - a.y) * t - q.y), Math.hypot(o.x + (c.x - o.x) * t - q.x, o.y + (c.y - o.y) * t - q.y)); }
    if (d >= r) return o; var yon = (a.x + c.x) / 2 < q.x ? -1 : 1, x = q.x + yon * (r + 30); if (x < 40 || x > innerWidth - 170) x = q.x - yon * (r + 30);
    return { x: DV.kis(x, 40, innerWidth - 170), y: Math.max(20, q.y) };
  }
  /* uçarken kamera dönüp dağın yüzü yolun üstüne gelirse (ya da çubuktaki yer yüzün önündeyse) yıldız küçülerek söner: yüzün önünden hiçbir şey geçmez */
  var solan = [];
  function solanYurut() {
    if (!solan.length) return; var q = dagEngel(), i, u, r, k;
    for (i = solan.length - 1; i >= 0; i--) { u = solan[i]; if (!u.d.isConnected) { solan.splice(i, 1); continue; }
      k = 1; if (q) { r = u.d.getBoundingClientRect(); k = DV.kis((Math.hypot(r.left + r.width / 2 - q.x, r.top + r.height / 2 - q.y) - q.r * .95 - r.width * .3) / 34, 0, 1); }
      u.k = Math.min(u.k, k); u.d.firstChild.style.transform = 'scale(' + u.k.toFixed(2) + ')'; }
  }
  function ucur(ic, bas, son_, boy, sure, kat, ara) {
    kat = kat || el.ucan; if (!kat.animate || kat.childElementCount > 14) return;
    var d = yeni(kat, 'uc', ic); d.style.width = d.style.height = boy + 'px';
    function t(x, y, s) { return 'translate3d(' + (x - boy / 2).toFixed(0) + 'px,' + (y - boy / 2).toFixed(0) + 'px,0) scale(' + s + ')'; }
    var an = d.animate([{ transform: t(bas.x, bas.y, .5) }, { transform: t(ara ? ara.x : (bas.x + son_.x) / 2, ara ? ara.y : Math.min(bas.y, son_.y) - 40, 1.3), offset: .45 }, { transform: t(son_.x, son_.y, .6) }], { duration: sure, easing: 'ease-in-out', fill: 'both' });
    an.onfinish = function () { d.remove(); };
    if (kat === el.ucanalt) { solan.push({ d: d, k: 1 }); solanYurut(); }
  }
  function orta(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  /* simgeler Feza'nın yüzünde değil, başının üstünde belirir */
  function basUstu(v) { var o = D.oyuncu, b = ekran(o.x, o.y + 1.5, o.z), e = ekran(v.x, v.y, v.z) || b; if (!e) return null; if (b && Math.abs(e.x - b.x) < 130) e.y = Math.min(e.y, b.y - 62); e.y = Math.max(e.y, 150); return e; }
  /* kemik alınca: TEK simge, 0,45 sn, dolacak yuvaya dosdoğru */
  /* düğme gizliyse (yasak, binek, sahne, gizlilik) simge hiç uçmaz; uçuş oyun saatiyle yürür, duraklatınca durur */
  var kUc = null;
  function atYasak() { if (YENI) return !D.meyve.atilabilir; return D.mod === 'gizlilik' || D.mod === 'ucus' || D.mod === 'binek' && !(B2 && D.an === 'nehir') || B3 && (D.trex.hal === 'binek' || D.mod === 'son' || D.an === 'davul' || D.an === 'kor'); }
  var atIzinT = 0;
  function atKapali() { return !D.kontrol || D.mod === 'sahne' || atYasak() || !!(D.meyve && D.meyve.yasak); }
  function atGizli() { return !ogretAt && (atKapali() || atIzinT <= 1.1); }
  function kemikSil() { if (kUc) { kUc.u.remove(); kUc = null; } }
  function kemikYurut(dt) {
    if (!kUc || D.durdu) return;
    if (atGizli() || !kUc.u.isConnected) return kemikSil();
    kUc.t += dt || 0; var x = Math.min(1, kUc.t / .45), q = Math.pow(x, 1.7), b = kUc.b, h = kUc.h;
    kUc.u.style.transform = 'translate3d(' + (b.x + (h.x - b.x) * q - 36).toFixed(0) + 'px,' + (b.y + (h.y - b.y) * q - 36).toFixed(0) + 'px,0) scale(' + (1 - .4 * q).toFixed(3) + ')';
    if (x >= 1) kemikSil();
  }
  if (!YENI) DV.on('meyveAl', function (v) {
    if (!atB || !oyunda() || atGizli()) return; var b = basUstu(v); if (!b) return;
    var h = orta(yuvaK[DV.kis(sayi() - 1, 0, 2)]); kemikSil();
    var u = yeni(el.ucan, 'uc', S('0 0 100 100', yem())); u.style.width = u.style.height = '72px';
    kUc = { u: u, b: b, h: h, t: 0 }; kemikYurut(0);
  });
  DV.on('tasAl', function (v) {
    var no = v.no | 0; if (!yol.bnt || no < 0 || no > 6) return;
    var r = yol.gok.getBoundingClientRect(), k = r.width / YG.gen, sx = YG.x0 + oran(YILDIZ_M[no]) * (YG.x1 - YG.x0), hedef = { x: r.left + r.width / 2 + (sx - 500) * k * 1.2, y: r.top + YG.yildiz * k * 1.2 };
    var b = basUstu(v) || { x: innerWidth / 2, y: innerHeight * .6 };
    if (son.sahne) return; // sahnede çubuk gizli: yıldız Feza'nın yanında parlayıp söner, boşluğa uçmaz
    bekleyen[no] = .5; ucur(S('0 0 120 120', P(yildizYol(60, 62, 56, 30), GK[no], 8) + Y('M60 18 L51 46 L28 50 L50 56Z', '#fff')), b, hedef, 60, 500, el.ucanalt, dolan(b, hedef));
    yol.bnt[no].classList.add('yeni'); canlandir(yol.kap, 'buyu'); var t0 = performance.now(); setTimeout(function () { if (performance.now() - t0 < 600) parilti(hedef); }, 490); // takılan karede gecikirse atlanır: en çok 1 sn ekranda
  });
  function parilti(p) { for (var i = 0; i < 5; i++) { var a = (i + .5) / 5 * Math.PI; ucur(S('0 0 60 60', P(yildizYol(30, 32, 27, 13), i % 2 ? '#fff' : '#ffe04a', 5)), p, { x: p.x + Math.cos(a) * 170, y: p.y + 45 + Math.sin(a) * 60 }, 46, 400, el.ucanalt); } }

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
    var dg = dagYuz(); if (dg && Math.abs(dg.x - innerWidth / 2) < innerWidth * .3 + dg.r) ustSinir = Math.max(ustSinir, Math.min(dg.y + dg.r * .9, alt - 150)); // dağın yüzü balonun üstünden bakar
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
  /* Sıradaki bölüme geçiş: köşede kart yok. Kutlamadan sonra Feza'nın üstünde el işareti çıkar; dokununca kameraya doğru koşup çıkar,
     görüntü yola döner (gidilen yerin manzarası, arkadan koşan Feza) ve bölüm yüklenirken koşu sürer. 5. bölümden sonra vadi haritasına döner. */
  function davetKur() {
    el.davet = dugme(el.bitis, 'sonraki', 'sonraki davet', yolaCik); el.davet.firstChild.innerHTML = '<div class="halka"></div><div class="halka h2"></div><div class="elk">' + el_() + '</div>';
  }
  function yolResmi(n) { if (SON || window.DV_YOL && DV_YOL[n]) return; var s = document.createElement('script'); s.src = 'model/yol' + n + '.js'; document.head.appendChild(s); }
  function yolaCik() {
    if (el.bitis.classList.contains('cikiyor')) return; el.bitis.classList.add('cikiyor'); var n = DV.bolum + 1, o = D.oyuncu, k = DV.ctx.kamera.position;
    if (YENI) DV.olay('gecisKos'); else { var dx = k.x - o.x, dz = k.z - o.z, u = Math.hypot(dx, dz) || 1; DV.olay('sahneIstek', { ad: 'gecis', sure: 9, feza: { x: o.x + dx / u * (u + 1.5) + dz / u * 1.2, z: o.z + dz / u * (u + 1.5) - dx / u * 1.2 } }); }
    if (SON) { setTimeout(function () { kartTazele(); el.baslik.classList.remove('git'); goster('baslik', true); }, 1050); setTimeout(function () { istek('baslikaDon'); }, 1900); return; } // harita sahnenin üstünde belirir, arada düz renk ekran yok
    setTimeout(function () { var y = window.DV_ACILIS && DV_ACILIS.yolKat && DV_ACILIS.yolKat(n); if (y) { void y.offsetWidth; y.classList.add('gir'); } setTimeout(function () { bolumGit(n, '1', !!y); }, y ? 900 : 0); }, 950);
  }
  function davetYeri() { var o = D.oyuncu, e = ekran(o.x, o.y + .75, o.z); if (e) el.davet.style.transform = 'translate(' + DV.kis(e.x, 90, innerWidth - 90).toFixed(1) + 'px,' + DV.kis(e.y, 90, innerHeight - 110).toFixed(1) + 'px)'; }
  /* finalde "yeniden" ve "ev" büyüyerek gelir; kutlama görülmeden dokunulamaz */
  var sonT = 0, sonSec = null; // sonSec: kilitliyken basılan 'sonraki bölüm'
  function sonKilit(a) { for (var i = 0; i < el.sonDg.length; i++) el.sonDg[i].classList.toggle('kilit', a); }
  function sonGuncelle(dt) { if (bittiMi && !el.bitis.classList.contains('cikiyor')) davetYeri(); if (bittiMi && sonT > 0 && !D.durdu) { sonT -= dt; if (sonT <= 0) { sonKilit(false); var b = sonSec; sonSec = null; if (b) b._yap(); } } }
  DV.on('bitti', function () { if (bittiMi) return; ayarKapat(); bolumBitti(); yolResmi(DV.bolum + 1); el.bitis.classList.remove('cikiyor'); sonT = 4.5; sonSec = null; sonKilit(true); dokunSil(); ogretBit(); bittiMi = true; balonT = 0; goster('balon', false); goster('hud', false); goster('at', false); goster('heykel', false); son.hud = son.gorun = false; kutla(); goster('bitis', true); });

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
      if (D.mod === 'kesif' && o.ilk < 5 && (!B2 || D.an === 'veda') && (!B3 || D.an === 'sabah')) a = true;
      else if (D.mod === 'kovalamaca' && D.an === (B3 ? 'egrelti3' : 'kacis1')) { o.kovT += dt; a = o.kovT >= 5 && o.ikinci < 4 && D.trex.hal !== 'ye' /* yaprağı yerken göz babada kalsın; kalan süre sonra */; }
    }
    if (a) { if (D.mod === 'kesif') o.ilk += dt; else o.ikinci += dt; }
    else if (o.acik && D.mod !== 'kesif' && D.mod !== 'binek') o.ilk = 5; // ilk yürüyüş bitti
    if (boyun.kalan > 0 && !D.durdu) { boyun.kalan -= dt; if (D.kontrol && o.no === null) a = true; }
    if (a !== o.acik) { if (!a && o.ilk > 0) o.ilk = 5; o.acik = a; o.y = 0; o.yan = 0; goster('ogren', a); ust.classList.toggle('ogretiyor', a); }
    if (!a) return;
    var f = D.oyuncu, fa = ekran(f.x, f.y - .05, f.z), ft = ekran(f.x, f.y + 1.4, f.z), enAlt = innerHeight - 100, y = innerHeight * .78, x = innerWidth / 2; // alt dışlama şeridinden uzak
    if (fa) {
      if (fa.y + 42 <= enAlt) { y = Math.max(y, fa.y + 42); o.yan = 0; }
      else { y = Math.min(y, enAlt); if (ft && ft.y < y + 100) { /* Feza'nın yanı; atma düğmesinin köşesi oklara kapalı */
        var kose = son.gorun ? DV.kis(Math.min(innerWidth, innerHeight) * .18, 136, 188) * 1.2 + 30 : 0, solda = TR.al('atYan') === 'sol', xa = 200 + (solda ? kose : 0), xb = innerWidth - 200 - (solda ? 0 : kose), PN = DV.pencere; if (!solda && PN && PN.acik && PN.yer) xa = Math.min(xb, Math.max(xa, PN.yer[0] + PN.yer[2] + 190)); // sol alttaki yüz penceresine binmez

        if (!o.yan) o.yan = fa.x > innerWidth / 2 ? -1 : 1; x = DV.kis(fa.x + o.yan * 330, xa, xb); if (Math.abs(x - fa.x) < 250) { o.yan = fa.x - xa > xb - fa.x ? -1 : 1; x = DV.kis(fa.x + o.yan * 330, xa, xb); } } }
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
  /* kuyruk işareti: ucun hemen dışında, gövdeden uzağa bakan boş yanda; parmak uca doğru döner, el kuyruğu örtmez */
  var elSol = false, elYan = false, elDon = null, kuyQ = { x: 0, y: 0 };
  function elDondur(d) { if (elDon === d || elDon !== null && d !== null && Math.abs(elDon - d) < 2) return; elDon = d; var e = el.dokel.querySelector('.elk > svg'); if (e) e.style.transform = d === null ? '' : 'rotate(' + d.toFixed(0) + 'deg)'; }
  function kuyrukYani() {
    if (!DV.stego || !DV.stego.kuyrukUcu) return null; if (!dv) dv = new THREE.Vector3();
    var v = DV.stego.kuyrukUcu(dv) || dv, u = ekran(v.x, v.y, v.z), T = D.trex, g = ekran(T.x, T.y + 2, T.z); if (!u) return null;
    var x = g ? u.x - g.x : 1, y = g ? u.y - g.y : 0, b = Math.hypot(x, y) || 1; x /= b; y /= b;
    if (u.x + x * 130 > innerWidth - 20 || u.x + x * 130 < 20) { x = 0; y = 1; } // kenarda yer yoksa alttan gösterir
    elDondur(Math.atan2(-x, y) * 180 / Math.PI); b = innerHeight < 480 ? 22 : 30; kuyQ.x = u.x + x * b; kuyQ.y = u.y + y * b; return kuyQ;
  }
  /* minik işareti: hep sağ alt yanındaki boşluktan ona doğru gösterir; gövdesini ve yüzünü örtmez */
  function minikYani() {
    var a = ekran(dok.x, dok.y, dok.z), cam = DV.ctx.kamera; if (!a) return null; if (!dv) dv = new THREE.Vector3();
    var px = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.max(1, cam.position.distanceTo(dv.set(dok.x, dok.y, dok.z)));
    elDondur(-38); kuyQ.x = a.x + px + (innerHeight < 480 ? 20 : 32); kuyQ.y = a.y + px * .3; return kuyQ;
  }
  function dunyaYeri(tur) {
    if (tur === 'kukre') { var r = el.kukre.querySelector('.rozet').getBoundingClientRect(), yv = ekran(D.yavru.x, D.yavru.y + .4, D.yavru.z); // el rozetin yavrudan uzak yanında durur, onu örtmez
      if (yv && Math.abs(yv.x - innerWidth / 2) > 40) elSol = yv.x > innerWidth / 2;
      if (elSol !== elYan) { elYan = elSol; var ky_ = el.kukre.querySelector('.kim.yavru'), ka_ = el.kukre.querySelector('.kim.anne'); el.kukre.querySelector('.rozet').style.left = elSol ? 'calc(50% - 36px)' : ''; /* rozetin tepesi yavrunun ayağına değmesin */ ky_.style.left = elSol ? 'calc(50% - 19vmin - 111px)' : ''; ka_.style.left = elSol ? 'calc(50% - 33vmin - 111px)' : ''; } // beliren yüzler elin altında kalmasın
      return { x: r.left + r.width * (elSol ? .03 : .97), y: r.top + r.height * .42 }; }
    if (tur === 'oksa' && DV.trex && DV.trex.burun) { if (!dv) dv = new THREE.Vector3(); var v = DV.trex.burun(dv) || dv; return ekran(v.x, v.y, v.z); }
    if (tur === 'kanat' && DV.yavru && DV.yavru.basYeri) { if (!dv) dv = new THREE.Vector3(); var w = DV.yavru.basYeri(dv); if (w) return ekran(w.x, w.y, w.z); }
    if (tur === 'kuyruk') { var ky = kuyrukYani(); if (ky) return ky; }
    if (tur === 'kucak') { var mk = minikYani(); if (mk) return mk; }
    return ekran(dok.x, dok.y, dok.z);
  }
  function dokunGuncelle(dt) {
    yumurtaYaklas();
    if (!dok) return;
    if (dok.tur === 'yumurta') { el.yumb.classList.toggle('var', !D.durdu && !bittiMi); var e = ekran(dok.x, dok.y, dok.z); if (e) balonYeri(el.yumb, e.x, e.y - 70); }
    if (dokBekle > 0) dokBekle -= dt;
    if (dok.tur === 'sus') { el.hapsu.classList.toggle('var', !D.durdu && !bittiMi); var h = ekran(dok.x, dok.y, dok.z); if (h) hapsuYeri(DV.kis(h.x, 90, innerWidth - 110), DV.kis(h.y, 90, innerHeight - 150)); }
    var fy = dok.tur === 'davul' ? Math.hypot(D.oyuncu.x - dok.x, D.oyuncu.z - dok.z) : 9; // Feza o taşa zıplarken el çekilir, üstünde duruyorsa ayağının altını gösterir
    var goz = dokBekle <= 0 && !D.durdu && !bittiMi && !(fy < 3.2 && fy > .7);
    if (goz !== dok.gorunur) { dok.gorunur = goz; el.dokel.classList.toggle('var', goz); }
    if (!goz) return;
    var p = dunyaYeri(dok.tur) || { x: innerWidth / 2, y: innerHeight * .55 };
    var x = DV.kis(p.x, 90, innerWidth - 110), y = DV.kis(p.y + (fy <= .7 ? 46 : 0), 90, innerHeight - (dok.tur === 'kucak' || dok.tur === 'kuyruk' ? 88 : fy < 9 ? Math.min(150, innerHeight * .25) : 150));
    el.dokel.style.transform = 'translate3d(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px,0)' + (dok.tur === 'kukre' && elSol ? ' scaleX(-1)' : '');
    if (dok.tur === 'sus') hapsuYeri(x, y); else if (dok.tur === 'yumurta') balonYeri(el.yumb, x, y - 70);
  }
  /* balon yavrunun başının yanında */
  function hapsuYeri(x, y) {
    /* Feza yavruyu kucağında tutar: balon yüzünü örtmesin diye yavrunun yanında, hafif yukarıda */
    var bx = DV.kis(x > 260 ? x - 160 : x + 170, 110, innerWidth - 110), by = DV.kis(y + 40, 232, innerHeight - 90);
    el.hapsu.style.transform = 'translate3d(' + bx.toFixed(0) + 'px,' + by.toFixed(0) + 'px,0)';
  }
  function karsilik() { if (dok) { dokBekle = dok.tur === 'yumurta' ? 1 : 4; dok.gorunur = false; el.dokel.classList.remove('var'); } }
  function dokunSil() { dok = null; if (el.dokel) { el.hapsu.classList.remove('var'); el.yumb.classList.remove('var'); yumYakin = false; el.dokel.classList.remove('var'); goster('dokun', false); goster('kukre', false); if (el.kuyrukR) goster('kuyrukR', false); } }
  DV.on('dokunIste', function (v) {
    if (!el.dokun) return;
    if (v.tur === 'yumurta') yumGoruldu = true;
    if (dok && dok.tur === v.tur) { if (v.tur === 'davul' && v.no !== dok.no) { dok.no = v.no; dokBekle = .25; } dok.x = v.x; dok.y = v.y; dok.z = v.z; return; } // aynı an: yalnız yer tazelenir
    dok = { tur: v.tur, no: v.no, x: v.x, y: v.y, z: v.z, gorunur: false }; dokBekle = v.tur === 'sus' ? .3 : 0;
    el.dokel.classList.toggle('oksa', v.tur === 'oksa'); el.dokel.classList.toggle('davul', v.tur === 'davul'); el.dokel.classList.toggle('kanat', v.tur === 'kanat'); el.dokel.classList.toggle('kucak', v.tur === 'kucak'); elDondur(null); el.dokel.classList.toggle('kukre', v.tur === 'kukre'); el.dokel.classList.toggle('sus', v.tur === 'sus'); el.dokel.classList.toggle('kuyruk', v.tur === 'kuyruk'); // sus: yavrunun burnunda küçük okşama
    if (v.tur === 'kukre') { kk.n = 0; var b = el.kukre.querySelectorAll('.bonc i'); for (var i = 0; i < 4; i++) b[i].classList.remove('dolu'); goster('kukre', true); }
    if (v.tur === 'kuyruk' && el.kuyrukR) { kuyBoncuk(0); goster('kuyrukR', true); }
    el.hapsu.classList.remove('var'); el.hapsu.setAttribute('data-k', '0'); el.yumb.classList.remove('var'); el.yumb.setAttribute('data-k', '0'); yumYakin = false;
    goster('dokun', true);
  });
  DV.on('dokunBitti', dokunSil);
  DV.on('sahneIstek', function (v) { if (v.ad === 'kuyruk' && dok && dok.tur === 'kuyruk') { dokBekle = v.no >= 3 ? 99 : 2.85; dok.gorunur = false; el.dokel.classList.remove('var'); } }); // vuruş sürerken el yok
  DV.on('kanatTik', function () { if (dok) { dokBekle = 1.1; dok.gorunur = false; el.dokel.classList.remove('var'); } });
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
    kutu('kukre', '<div class="rozet">' + S('0 0 160 160', agiz) + '<div class="bonc"><i></i><i></i><i></i><i></i></div></div><div class="kim yavru">' + S('0 0 104 104', yavruYuz()) + '</div><div class="kim feza">' + S('0 0 108 112', fezaYuz()) + '</div><div class="kim anne">' + S('0 0 114 114', trexYuz('heyecan')) + '</div>');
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
        [[14, 12], [83, 9], [3, 26], [89, 40], [29, 50], [78, 68], [50, 2], [68, 80]].map(function (q, i) { return '<div class="pirilti" style="left:' + q[0] + '%;top:' + q[1] + '%;animation-delay:' + (-i * .55).toFixed(2) + 's">' + S('0 0 40 40', P('M20 2 Q23 17 38 20 Q23 23 20 38 Q17 23 2 20 Q17 17 20 2Z', i % 2 ? '#fff' : '#ffe04a', 3)) + '</div>'; }).join(''));
      baslikKur();
      kutu('sagust'); dugme(el.sagust, 'duraklat', 'kucuk', function () { menu(true); }, true);
      kutu('bitis', '<canvas class="isin" width="512" height="512"></canvas><div class="yagmur"></div><div class="tac">' + S('0 0 1000 470', gokkusagi(500, 390, 470, 376, 24, 6) + bulut(-40, 336, 1.3) + bulut(846, 336, 1.3) + tacYildizlar()) + '</div><div class="sira"></div>');
      var s = el.bitis.querySelector('.sira');
      s.remove(); davetKur(); s = yeni(el.bitis, 'kose'); dugme(s, 'yeniden', '', function () { istek('yeniden'); }); if (!SON) dugme(s, 'ev', '', function () { istek('baslikaDon'); }); // küçükler sol alt köşede: Feza'yı ve aileleri örtmez
      el.sonDg = el.bitis.querySelectorAll('.dg');
      kutu('menu', '<div class="perde"></div><div class="sira"></div>'); s = el.menu.querySelector('.sira');
      dugme(s, 'yeniden', 'orta', function () { istek('yeniden'); }, true); // yanlış basış oyunu başa almasın: 0,5 sn basılı
      dugme(s, 'devam', 'buyuk', function () { menu(false); });
      dugme(s, 'ev', 'orta', function () { istek('baslikaDon'); });
      dugme(s, 'ayar', 'orta', ayarAc);
      if (B2) ipucuKur(); if (B3) ipucu3Kur();
      dokunKur();
      heykelKur(); kukreKur();
      kutu('ucan'); el.ucan.classList.add('acik');
      kutu('dik', S('0 0 200 200', '<g class="ok">' + P('M150 26 A92 92 0 0 1 188 74 M192 50 L189 78 L163 70 M50 174 A92 92 0 0 1 12 126 M8 150 L11 122 L37 130', null, 15) + P('M150 26 A92 92 0 0 1 188 74 M192 50 L189 78 L163 70 M50 174 A92 92 0 0 1 12 126 M8 150 L11 122 L37 130', null, 7, 'style="stroke:#ffe04a"') + '</g>' +
        '<g class="ipad">' + P('M57 40 Q100 36 143 39 Q148 100 144 161 Q100 165 56 162 Q52 100 57 40Z', '#ff9a3c', 6) + P('M64 48 H136 V153 H64Z', '#58c7ea', 4) + gokkusagi(100, 128, 34, 46, 4, 2) + P('M64 126 Q86 108 106 126 T136 116 V153 H64Z', '#8fd14f', 4) + '</g>'));
      kutu('kivil'); el.kivil.classList.add('acik'); ayarKur(); atYanUygula(); if (B2) ust.classList.add('b2'); if (B3) ust.classList.add('b3'); if (YENI) ust.classList.add('uzak', 'b' + DV.bolum);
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
      if (g) hud(dt); kemikYurut(dt); solanYurut(); sonGuncelle(dt);
      balonAdim(dt);
      ogret(dt);
      dokunGuncelle(dt);
      if (B2) ipucu2(dt); else if (B3) { ipucu3(dt); yuruAdim(dt); } else heykelGuncelle();
    }
  });

  DV.on('hazir', function () {
    var bas = null; try { bas = sessionStorage.getItem('feza-dinozor-basla'); sessionStorage.removeItem('feza-dinozor-basla'); DV.gecisten = +sessionStorage.getItem('feza-dinozor-gecisten') || 0; sessionStorage.removeItem('feza-dinozor-gecisten'); } catch (e) { }
    if (!A.sessiz) DV.olay('sesAyar', { acik: TR.al('ses') });
    if (test) { var a = document.getElementById('acilis'); if (a) a.remove(); return; }
    var git = function () { if (D.basladi) return; if (!bas) return baslikAc(); var an = bas === '1' ? null : bas; if (window.DV_ACILIS && DV_ACILIS.gecis) sesleBasla(an); else basla(an); };
    if (window.DV_ACILIS) DV_ACILIS.bitir(git); else git();
  });
  DV.on('sifirla', function () { if (el.ucan) sifirla(); });

  /* ================= AYARLAR (ebeveyn için: simge + kısa Türkçe etiket). Her değer DV.tercih'te ================= */
  function atYanUygula() { ust.classList.toggle('atsol', TR.al('atYan') === 'sol'); }
  var ayT = {}; // ad → ekrandaki denetimi tazeleyen
  DV.on('tercih', function (v) { if (ayT[v.ad]) ayT[v.ad](v.deger); if (v.ad === 'ses') { DV.olay('sesAyar', { acik: v.deger }); if (el.ayar) el.ayar.classList.toggle('sessiz', !v.deger); } if (v.ad === 'atYan') atYanUygula(); if (v.ad === 'acikBolum') kartTazele(); });
  function ic(d, renk) { return S('0 0 48 48', d, 'ik'); }
  function cz(d, k) { return P(d, null, k || 4.5); }
  var IK = {
    ses: ic(P('M5 18 H14 L26 8 V40 L14 30 H5Z', '#3fd3d0', 4) + cz('M32 17 Q38 24 32 31 M38 11 Q48 24 38 37')),
    muzik: ic(cz('M18 37 V11 L39 6 V32') + E(12, 38, 7, 5.5, '#a864f0', 4) + E(33, 33, 7, 5.5, '#a864f0', 4)),
    anlatici: ic(P('M6 8 H42 V32 H24 L14 42 V32 H6Z', '#ffe04a', 4) + cz('M14 17 H34 M14 24 H27', 3.5)),
    efekt: ic(P(yildizYol(24, 25, 20, 9), '#ff9a3c', 4)),
    goruntu: ic(P('M4 10 H44 V38 H4Z', '#8fdcf2', 4) + P('M6 36 L18 20 L27 30 L33 24 L42 36Z', '#5fd668', 3) + C(34, 17, 3.5, '#ffe04a')),
    parlaklik: ic(cz('M24 3 V8 M24 40 V45 M3 24 H8 M40 24 H45 M9 9 L13 13 M35 35 L39 39 M39 9 L35 13 M13 35 L9 39', 4) + C(24, 24, 10, '#ffe04a', 4)),
    kontrol: ic(P('M18 26 V9 C18 3 27 3 27 9 V22 C36 20 43 24 42 32 C42 40 38 45 32 45 H24 C18 42 12 36 9 31 C8 26 14 25 18 30Z', '#fff', 4)),
    hassasiyet: ic(cz('M4 24 H44 M11 16 L4 24 L11 32 M37 16 L44 24 L37 32') + C(24, 24, 6, '#5fd668', 4)),
    at: ic('<g transform="scale(.48)">' + yem() + '</g>'),
    klavye: ic(P('M4 13 H44 V36 H4Z', '#fff', 4) + cz('M11 20 H13 M20 20 H22 M29 20 H31 M37 20 H38 M14 29 H34', 4)),
    kilit: ic(cz('M15 22 V15 C15 5 33 5 33 15', 5) + P('M10 22 H38 V42 H10Z', '#ffe04a', 4) + C(24, 32, 3.5, M)),
    donus: ic(cz('M12 14 C22 4 40 10 41 25 C41 38 26 46 14 38 M12 4 V15 H23', 5))
  };
  function satir_(kap, ad, etiket, sinif) { return yeni(kap, 'satir ' + (sinif || ''), '<div class="et">' + IK[ad] + '<span>' + etiket + '</span><em></em></div>'); }
  function kaydirak(kap, ad, etiket, az, cok, adim, ornek) {
    var s = satir_(kap, ad, etiket), k = yeni(s, 'kay', '<div class="ray"><div class="dolu"></div></div><div class="tut"></div>'), em = s.querySelector('em'), no = null, sonOr = 0;
    k.setAttribute('role', 'slider'); k.setAttribute('aria-label', etiket); k.setAttribute('aria-valuemin', Math.round(az * 100)); k.setAttribute('aria-valuemax', Math.round(cok * 100));
    ayT[ad] = function (v) { var o = (v - az) / (cok - az); k.style.setProperty('--o', o.toFixed(4)); em.textContent = '%' + Math.round(v * 100); k.setAttribute('aria-valuenow', Math.round(v * 100)); };
    function yazV(v) { TR.yaz(ad, +(Math.round(DV.kis(v, az, cok) / adim) * adim).toFixed(3)); }
    function yer(e) { var r = k.getBoundingClientRect(); yazV(az + (cok - az) * DV.kis((e.clientX - r.left - 26) / (r.width - 52), 0, 1)); }
    function orn() { if (ornek && TR.al('ses')) DV.olay('sesOrnek', { tur: ad }); }
    k.addEventListener('pointerdown', function (e) { if (no !== null) return; e.preventDefault(); e.stopPropagation(); no = e.pointerId; try { k.setPointerCapture(no); } catch (x) { } k.classList.add('bas'); el.ayar.classList.toggle('bak', ad === 'parlaklik'); yer(e); });
    k.addEventListener('pointermove', function (e) { if (e.pointerId === no) yer(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { k.addEventListener(t, function (e) { if (e.pointerId !== no) return; no = null; k.classList.remove('bas'); el.ayar.classList.remove('bak'); orn(); }); });
    k._tus = function (yon) { yazV(TR.al(ad) + yon * Math.max(adim, (cok - az) / 10)); clearTimeout(sonOr); sonOr = setTimeout(orn, 250); };
    ayT[ad](TR.al(ad)); return k;
  }
  function anahtar(kap, ad, etiket, ikon, oku_, yaz_) {
    var s = satir_(kap, ikon, etiket, 'anh'); s.querySelector('em').remove(); yeni(s, 'sw', '<i></i>'); s.setAttribute('role', 'switch'); s.setAttribute('aria-label', etiket);
    ayT[ad] = function () { var a = oku_(); s.classList.toggle('var', a); s.setAttribute('aria-checked', a); };
    basilir(s, function () { yaz_(!oku_()); }); ayT[ad](); return s;
  }
  function secenek(kap, ad, etiket, ikon, L) {
    var s = satir_(kap, ikon, etiket), g = yeni(s, 'sec'); s.querySelector('em').remove(); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', etiket);
    var B = L.map(function (o) { var b = yeni(g, 'sc', (o[2] || '') + '<span>' + o[1] + '</span>'); b.setAttribute('role', 'radio'); basilir(b, function () { TR.yaz(ad, o[0]); }); return b; });
    ayT[ad] = function (v) { B.forEach(function (b, i) { b.classList.toggle('var', L[i][0] === v); b.setAttribute('aria-checked', L[i][0] === v); }); }; ayT[ad](TR.al(ad));
  }
  function tablet(yan) { return S('0 0 64 44', P('M3 5 Q32 2 61 5 V39 Q32 42 3 39Z', '#8fdcf2', 4) + C(yan === 'sol' ? 17 : 47, 29, 7.5, '#ff9a3c', 3.5), 'tb'); }
  function ayarKur() {
    var p = kutu('ayar', '<div class="perde"></div><div class="pano"><div class="ust_">' + S('0 0 200 200', P(disli(100, 100, 92, 68, 8), '#3fd3d0', 12) + C(100, 100, 30, '#fff', 12)) + '<h2>Ayarlar</h2></div><div class="sut"></div></div>');
    var su = p.querySelector('.sut'), a; dugme(p.querySelector('.ust_'), 'kapat', 'kapat', ayarKapat);
    function sutun(baslik, ikon) { var s = yeni(su, 'st', '<h3>' + IK[ikon] + baslik + '</h3>'); return s; }
    a = sutun('Ses', 'ses');
    anahtar(a, 'ses', 'Bütün sesler', 'ses', function () { return TR.al('ses'); }, function (v) { TR.yaz('ses', v); });
    kaydirak(a, 'muzik', 'Müzik', 0, 1, .05, true); kaydirak(a, 'anlatici', 'Anlatıcı', 0, 1, .05, true); kaydirak(a, 'efekt', 'Efektler', 0, 1, .05, true);
    a = sutun('Görüntü', 'goruntu');
    secenek(a, 'goruntu', 'Kalite', 'efekt', [['oto', 'Otomatik'], ['guzel', 'Güzel'], ['akici', 'Akıcı']]);
    kaydirak(a, 'parlaklik', 'Parlaklık', .8, 1.25, .05);
    anahtar(a, 'acikBolum', 'Bölümleri aç', 'kilit', function () { return TR.al('acikBolum') >= SON_B; }, function (v) { if (v && kayitYaz_ && kazan() < TR.al('acikBolum')) yaz('kazan', TR.al('acikBolum')); TR.yaz('acikBolum', v ? SON_B : kazan() < SON_B ? kazan() : 1); });
    var v = yeni(a, 'vars', IK.donus + '<span>Varsayılana dön</span>'); v.setAttribute('role', 'button'); basilir(v, function () { TR.sifirla(); canlandir(v, 'oldu'); });
    a = sutun('Kontroller', 'kontrol');
    kaydirak(a, 'hassasiyet', 'Parmak hassasiyeti', .6, 1.6, .1);
    secenek(a, 'atYan', 'Atma düğmesi', 'at', [['sol', 'Solda', tablet('sol')], ['sag', 'Sağda', tablet('sag')]]);
    var tk = satir_(a, 'klavye', 'Klavye', 'kly'); tk.querySelector('em').remove();
    yeni(tk, 'tuslar', '<div><span class="ok4"><kbd>▲</kbd><kbd>◀</kbd><kbd>▼</kbd><kbd>▶</kbd></span><small>Yürü</small></div><div><kbd class="genis">Boşluk</kbd><small>At, zıpla</small></div><div><kbd>Esc</kbd><small>Durdur</small></div>');
    p.classList.toggle('sessiz', !TR.al('ses')); basilir(p.querySelector('.perde'), ayarKapat);
    p.querySelector('.pano').addEventListener('touchmove', function (e) { e.stopPropagation(); }, { passive: true });
  }
  function ayarAc() { goster('ayar', true); odakSil(); }
  function ayarKapat() { if (el.ayar) { goster('ayar', false); odakSil(); } }
  function ayarAcik() { return !!el.ayar && el.ayar.classList.contains('acik'); }

  /* ================= KLAVYE: oklar yürütür, boşluk atar, Esc durdurur; menülerde oklar gezdirir, Enter/boşluk basar ================= */
  var odak = null;
  function odakSil() { if (odak) odak.classList.remove('odak'); odak = null; }
  function odakla(e) { odakSil(); odak = e; if (e) e.classList.add('odak'); }
  function katman() { return neden.dik ? null : ayarAcik() ? el.ayar : neden.menu ? el.menu : bittiMi ? el.bitis : el.baslik.classList.contains('acik') ? el.baslik : YENI ? document.getElementById('oyma45') : null; }
  function adaylar(k) { return [].filter.call(k.querySelectorAll('[role=button],[role=slider],[role=switch],[role=radio]'), function (e) { return e.offsetWidth > 0 && !e.classList.contains('kilit') && getComputedStyle(e).visibility !== 'hidden'; }); }
  function gez(k, dx, dy) {
    var L = adaylar(k); if (!L.length) return; if (!odak || L.indexOf(odak) < 0) return odakla(ilkOdak(k, L));
    var r = odak.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, en = 1e9, s = null;
    L.forEach(function (e) { if (e === odak) return; var q = e.getBoundingClientRect(), a = q.left + q.width / 2 - x, b = q.top + q.height / 2 - y, ileri = a * dx + b * dy, yan = Math.abs(a * dy) + Math.abs(b * dx); if (ileri < 6) return; var p = ileri + yan * 2.2; if (p < en) { en = p; s = e; } });
    if (s) odakla(s);
  }
  function ilkOdak(k, L) { return k === el.baslik ? kart[siradakiB() || DV.bolum] : k === el.menu ? k.querySelector('.buyuk') : L[0]; }
  function klavye() {
    addEventListener('pointerdown', odakSil, true);
    addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return; var t = e.key, k = katman(), bosl = t === ' ' || t === 'Enter', dx = t === 'ArrowLeft' ? -1 : t === 'ArrowRight' ? 1 : 0, dy = t === 'ArrowUp' ? -1 : t === 'ArrowDown' ? 1 : 0;
      if (t === 'Escape') { if (e.repeat) return; if (ayarAcik()) return ayarKapat(); if (oyunda() || neden.menu) { odakSil(); menu(!neden.menu); } return; }
      if (!k) { if (t === ' ') { e.preventDefault(); if (!e.repeat && !D.durdu && el.at.classList.contains('acik')) at(); } return; } // oyunda: oklar oyuncu.js'te
      if (!bosl && !dx && !dy && t !== 'Tab') return;
      e.preventDefault(); e.stopPropagation();
      if (t === 'Tab') { var L = adaylar(k), i = L.indexOf(odak); return odakla(L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length] || L[0]); }
      if (dx && odak && odak._tus && k.contains(odak)) return odak._tus(dx);
      if (dx || dy) return gez(k, dx, dy);
      if (e.repeat) return;
      var h = odak && k.contains(odak) ? odak : ilkOdak(k, adaylar(k)); if (h && h._is && !h.classList.contains('kilit')) { odakla(h); DV.olay('dugme'); h._is(h); }
    }, true);
  }

  /* ================= 2. BÖLÜM İPUÇLARI: dalışta yana kaç oku, ağaç altında bekle/koş, köprü-uçuş-mantar için ilk kullanım eli ================= */
  var kac = { t: 0, x: 0, z: 0, yon: 0 }, gt = '', ip2 = { ad: '', t: 0, oldu: {} };
  function ipucuKur() {
    kutu('kac', '<div class="yer"><div class="ko">' + S('0 0 220 170', P('M12 58 H112 V14 L206 85 L112 156 V112 H12 Q28 85 12 58Z', '#ffe04a', 10) + noktalar('M12 112 H112 V156 L206 85 Q150 100 20 90Z', '#ff9a3c', .8, 12) + P('M34 74 H100', null, 8, 'style="stroke:#fff"')) + '</div></div>');
    kutu('siper', '<div class="bek">' + S('0 0 260 250', P(damla(130, 128, 118, 3, .05), '#ffe04a', 9) + '<g transform="translate(130 58) scale(.36 .3)">' + pteroGolge(1) + '</g><g transform="translate(24 62) scale(.8)">' + P('M112 214 L118 132 H144 L150 214Z', '#a8683a', 7) + P('M46 140 C30 96 74 70 100 82 C112 58 158 58 168 82 C204 72 232 108 212 142 C180 158 84 158 46 140Z', '#2fae7a', 7) + '<g transform="translate(146 142) scale(.68)">' + fezaYuz() + '</g></g>') + '</div><div class="kos">' + S('0 0 200 200', P(damla(104, 106, 90, 3), M, 5) + P(damla(98, 98, 88, 3), '#fff', 7) + ayaklar()) + '</div>');
    kutu('elip', '<div class="yer"><div class="iz yat">' + S('0 0 420 90', P('M22 45 L76 14 V32 H150 V58 H76 V76Z', '#ffe04a', 7) + P('M398 45 L344 14 V32 H270 V58 H344 V76Z', '#ffe04a', 7)) + '</div><div class="iz dik">' + S('0 0 90 420', P('M45 22 L14 76 H32 V140 H58 V76 H76Z', '#ffe04a', 7) + P('M45 398 L14 344 H32 V280 H58 V344 H76Z', '#ffe04a', 7)) + '</div><div class="halka"></div><div class="elk">' + el_() + '</div></div>');
  }
  DV.on('dalis', function (v) { if (!B2) return; if (v.faz === 'uyari') { kac.t = (v.sure || 1.5) + .5; kac.x = v.x; kac.z = v.z; kac.yon = 0; } else if (v.faz !== 'in') kac.t = 0; });
  DV.on('golgeTur', function (v) { gt = v.faz; });
  DV.on('isikMantar', function () { ip2.mantar = true; });
  function kacAdim(dt) {
    if (kac.t > 0 && !D.durdu) kac.t -= dt;
    var a = kac.t > 0 && !ogretAt && D.kontrol && !D.durdu && !bittiMi && D.mod !== 'sahne', o = D.oyuncu;
    if (a) {
      var g = DV.yol.yerel(kac.x, kac.z), w = DV.yol.yariEn(o.m); // gölgeden uzağa; kenardaysa öbür yana
      if (!kac.yon) { kac.yon = o.d >= g.d ? 1 : -1; if (o.d * kac.yon > w - 3) kac.yon = -kac.yon; }
      if (Math.abs(o.d - g.d) > 2.6 && Math.sign(o.d - g.d) === kac.yon) a = false; // yeterince kaçtı
    }
    if (a !== !!son.kac) { son.kac = a; goster('kac', a); }
    if (!a) return;
    var p = ekran(o.x, o.y + .5, o.z), q = ekran(o.x + kac.yon * 2, o.y + .5, o.z); if (!p || !q) return;
    var yon = q.x >= p.x ? 1 : -1, ofs = Math.max(150, innerHeight * .2), x = DV.kis(p.x + yon * ofs, 120, innerWidth - 120), y = DV.kis(p.y, 190, innerHeight - 120);
    el.kac.firstChild.style.transform = 'translate3d(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px,0) scaleX(' + yon + ')';
  }
  function siperAdim() {
    var f = D.mod === 'gizlilik' && D.kontrol && !D.durdu && !bittiMi ? (gt === 'uzak' ? 'kosuyor' : D.siginak ? 'bekliyor' : '') : '';
    if (f === son.siper) return; son.siper = f; goster('siper', !!f); el.siper.classList.toggle('kosuyor', f === 'kosuyor'); el.siper.classList.toggle('bekliyor', f === 'bekliyor');
  }
  var IP2 = { kopru: 3, ucus: 4.5, kaplumbaga: 3, magara: 5 };
  function elAdim(dt) {
    var ad = '', o = D.oyuncu;
    if (D.kontrol && !D.durdu && !bittiMi) ad = D.an === 'kopru' && o.m > 293 ? 'kopru' : D.mod === 'ucus' ? 'ucus' : D.mod === 'binek' && D.an === 'nehir' ? 'kaplumbaga' : D.an === 'magara' ? 'magara' : '';
    if (ad && (ip2.oldu[ad] || 0) >= IP2[ad]) ad = '';
    var p = null;
    if (ad === 'magara') { if (ip2.mantar) ad = ''; else { var e = DV.yol.engel('isikmantar')[0]; p = e && e.m - o.m < 14 && e.m > o.m - 2 ? ekran(e.x, e.y + .8, e.z) : null; if (!p) ad = ''; } }
    else if (ad) { p = ekran(o.x, o.y, o.z); p = { x: innerWidth / 2, y: ad === 'ucus' ? innerHeight * .74 : Math.min(innerHeight - 130, Math.max((p ? p.y : 0) + 70, innerHeight * .7)) }; }
    if (p && ad === 'kaplumbaga') { // kabuğun yanında, suyun üstünde
      var kq = DV.ctx.kamera.position, km = innerHeight / 2 / Math.tan(DV.ctx.kamera.fov * Math.PI / 360) / Math.max(1, Math.hypot(kq.x - o.x, kq.y - o.y, kq.z - o.z)) * 2.3 + 185 * kk_(), fz = ekran(o.x, o.y, o.z), fx_ = fz ? fz.x : innerWidth / 2; if (!ip2.yan) ip2.yan = fx_ > innerWidth / 2 ? -1 : 1; p.x = DV.kis(fx_ + ip2.yan * km, 185 * kk_(), innerWidth - 185 * kk_()); }
    else if (p && ad && ad !== 'magara' && ad !== 'ucus') { var ay = ekran(o.x, o.y, o.z); if (ay && ay.y + 56 > p.y) { if (!ip2.yan) ip2.yan = ay.x > innerWidth / 2 ? -1 : 1; p.x = DV.kis(ay.x + ip2.yan * 330, 200, innerWidth - 200); } else ip2.yan = 0; }
    if (ad) { ip2.oldu[ad] = (ip2.oldu[ad] || 0) + dt; if (ad !== 'magara' && o_.surdu()) ip2.oldu[ad] += dt * 2; }
    if (ad !== ip2.ad) { ip2.ad = ad; goster('elip', !!ad); el.elip.setAttribute('data-ad', ad); }
    if (ad === 'ucus') { var kk = innerHeight < 480 ? .72 : 1; el.elip.firstChild.style.transform = 'translate3d(' + (innerWidth - 200 * kk - 14) + 'px,' + (innerHeight - 178 * kk - 8) + 'px,0) scale(' + kk + ')'; } // sağ altta: Feza'nın ve yavrunun önünü kapatmaz
    else if (p && ad) el.elip.firstChild.style.transform = 'translate3d(' + DV.kis(p.x, 90, innerWidth - 110).toFixed(0) + 'px,' + DV.kis(p.y, 150, innerHeight - (ad === 'ucus' ? 190 : 130)).toFixed(0) + 'px,0)' + (ad === 'kaplumbaga' ? ' scale(' + kk_() + ')' : '');
  }
  function kk_() { return innerHeight < 480 ? .7 : 1; }
  var o_ = { surdu: function () { return o.no !== null && o.oynadi; } };
  function ipucu2(dt) { kacAdim(dt); siperAdim(); elAdim(dt); }
  DV.on('sifirla', function () { kac.t = 0; gt = ''; ip2.oldu = {}; ip2.mantar = false; });

  /* ================= 3. BÖLÜM: davulda kulak/el rozeti, zirvede 3 boncuklu kuyruk rozeti, fışkıran suda "bas" oku ================= */
  var dvl = '', oklar = 0, okVar = false;
  function kulak() { return P('M66 172 C52 140 40 122 40 88 C40 48 68 26 102 26 C138 26 160 52 160 84 C160 116 136 126 128 144 C120 166 108 182 92 182 C80 182 72 180 66 172Z', '#ffcfa8', 8) + P('M68 92 C66 64 84 52 102 52 C122 52 134 66 132 84 C130 100 110 100 104 116 C100 126 106 134 96 142', null, 8) + P('M176 58 Q190 86 176 114 M22 58 Q8 86 22 114', null, 9); }
  function kuyrukSimge() { // babanın kuyruk ucu: 4 yuvarlak diken, sallanma çizgileri
    return P('M8 150 C54 150 86 130 112 86', null, 47) + '<g>' + P('M96 100 L70 62 M112 84 L98 36 M118 92 L158 62 M104 112 L150 116', null, 26) + P('M96 100 L70 62 M112 84 L98 36 M118 92 L158 62 M104 112 L150 116', null, 13, 'style="stroke:#ffe9c0"') + '</g>' + P('M8 150 C54 150 86 130 112 86', null, 34, 'style="stroke:' + SG.ten + '"') + P('M150 20 Q172 30 180 52 M44 22 Q28 30 22 48', null, 9);
  }
  function kuyBoncuk(n) { var b = el.kuyrukR.querySelectorAll('.bonc i'); for (var i = 0; i < 3; i++) b[i].classList.toggle('dolu', i < n); }
  function ipucu3Kur() {
    var k = kutu('kuyrukR', '<div class="rozet">' + S('0 0 200 200', P(damla(104, 106, 90, 3), M, 5) + P(damla(98, 98, 88, 3), '#ffb27a', 7) + '<g transform="translate(22 14) scale(.84)">' + kuyrukSimge() + '</g>') + '<div class="bonc"><i></i><i></i><i></i></div></div>'); k.classList.add('rz');
    kutu('davulR', '<div class="dinle">' + S('0 0 200 200', P(damla(104, 106, 90, 3), M, 5) + P(damla(98, 98, 88, 3), '#ffe04a', 7) + '<g transform="translate(16 12) scale(.84)">' + kulak() + '</g>') + '</div><div class="cal">' + S('0 0 200 200', P(damla(104, 106, 90, 3), M, 5) + P(damla(98, 98, 88, 3), '#5fd668', 7) + P('M36 104 V140 Q100 184 164 140 V104', '#ff8a3c', 7) + E(100, 104, 64, 26, '#ffe9c0', 7) + '<g class="vuran">' + el_().replace('<svg', '<svg x="74" y="24" width="72" height="90"') + '</g>') + '</div>');
    kutu('suok', '<div class="yer"><div class="ok">' + S('0 0 90 110', P('M26 8 H64 V52 H86 L45 102 L4 52 H26Z', '#ffe04a', 8) + P('M37 18 V54', null, 7, 'style="stroke:#fff"')) + '</div></div>');
    kutu('yuruY', '<div class="yer"><div class="oklar">' + [0, 1, 2].map(function () { return '<i><b>' + S('0 0 80 56', P('M8 46 L40 12 L72 46 L58 50 L40 32 L22 50Z', '#ffe04a', 7)) + '</b></i>'; }).join('') + '</div></div>');
  }
  /* köprüde: sırtın ilerisine basan el, Feza'dan oraya üç ok. Yürüyünce söner, 2,5 sn durursa yeniden çıkar. Feza'nın üstüne gelmez */
  var yr = { a: false, git: 0, dur: 9 }, yrV = null;
  function yuruAdim(dt) {
    var o = D.oyuncu, a = D.an === 'kor' && D.trex.hal === 'kopru' && D.kontrol && !D.durdu && !bittiMi && D.mod !== 'sahne' && o.m < 641 && !dok, p, q, L;
    if (!a) { yr.git = 0; yr.dur = 9; } else if (o.hiz > .5) { yr.git += dt; if (yr.git > .8) yr.dur = 0; } else { yr.dur += dt; if (yr.dur > 2.5) yr.git = 0; }
    a = a && yr.git <= .8 && yr.dur > 2.5;
    if (a !== yr.a) { yr.a = a; goster('yuruY', a); } if (!a) return; if (!yrV) yrV = new THREE.Vector3();
    /* üç ok yerde, Feza'nın 1,3 / 2,1 / 2,9 m önünde; yolun ekrandaki yönüne döner, uzaktaki küçülür */
    var k = el.yuruY.querySelectorAll('.oklar > i'), i, son_ = null, ilk = null;
    for (i = 0; i < 4; i++) { DV.yol.dunya(o.m + 1.3 + i * .8, o.d * (1 - i * .25), yrV); q = ekran(yrV.x, o.y + .06, yrV.z); if (!q) return; if (son_) { L = Math.hypot(q.x - son_.x, q.y - son_.y); ilk = ilk || L; k[i - 1].style.transform = 'translate3d(' + son_.x.toFixed(0) + 'px,' + son_.y.toFixed(0) + 'px,0) rotate(' + (Math.atan2(q.x - son_.x, son_.y - q.y) * 57.3).toFixed(1) + 'deg) scale(' + DV.kis(L / 34, .72, 1.3).toFixed(2) + ')'; } son_ = q; }
  }
  DV.on('davulTur', function (v) { dvl = v.faz; if (v.faz === 'dinle' && dok && dok.tur === 'davul') dokunSil(); });
  DV.on('davul', function (v) { if (v.kim === 'feza' && dok && dok.tur === 'davul') { dokBekle = .5; dok.gorunur = false; el.dokel.classList.remove('var'); } });
  DV.on('tikac', function (v) { if (!B3 || !el.kuyrukR) return; kuyBoncuk(v.no | 0); canlandir(el.kuyrukR.firstChild, 'vur'); if (dok) { dokBekle = Math.max(dokBekle, 1.2); dok.gorunur = false; el.dokel.classList.remove('var'); } });
  DV.on('gayzer', function (v) { if (v.faz === 'fisk') oklar++; });
  DV.on('sifirla', function () { dvl = ''; oklar = 0; });
  function ipucu3() {
    var a = D.an === 'davul' && !D.durdu && !bittiMi && D.mod !== 'sahne' && (dvl === 'dinle' || dvl === 'cal') ? dvl : '';
    if (a !== son.dvl) { son.dvl = a; goster('davulR', !!a); el.davulR.classList.toggle('dinliyor', a === 'dinle'); el.davulR.classList.toggle('caliyor', a === 'cal'); }
    /* ilk iki fışkıran suda: suyun üstünde aşağı ok */
    var p = null, o = D.oyuncu, i, L; if (D.an === 'gayzer' && D.kontrol && !D.durdu && !bittiMi && oklar < 2 && o.hal !== 'uc') { L = DV.yol.engel('gayzer'); for (i = 0; i < L.length; i++) if (L[i].m > o.m + 1.2 && L[i].m < o.m + 17) { p = ekran(L[i].x, L[i].y + 1.1, L[i].z); break; } }
    if (p && (p.x < innerWidth * .08 || p.x > innerWidth * .84 || p.y > innerHeight - 60 || p.x < innerWidth * .29 && p.y > innerHeight * .55)) p = null; // kenarda düğmelerin ve yuvarlak resmin üstüne binmesin
    if (!!p !== okVar) { okVar = !!p; goster('suok', okVar); }
    if (p) el.suok.firstChild.style.transform = 'translate3d(' + DV.kis(p.x, 60, innerWidth - 60).toFixed(0) + 'px,' + DV.kis(p.y, 190, innerHeight - 60).toFixed(0) + 'px,0)';
  }

  /* ---------- iPad önlemleri ---------- */
  function iPad() {
    ['gesturestart', 'gesturechange', 'contextmenu', 'selectstart', 'dragstart', 'dblclick'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    var dik = matchMedia('(orientation: portrait)'); function d() { neden.dik = dik.matches; goster('dik', dik.matches); tazele(); }
    dik.addEventListener('change', d); d();
    function g() { var h = document.hidden; if (h && oyunda() && !test) menu(true); neden.gizli = h; tazele(); if (!h && D.basladi) tamEkranUyanik(); }
    document.addEventListener('visibilitychange', g); addEventListener('pagehide', function () { if (oyunda() && !test) menu(true); });
    klavye();
    if (/^https?:$/.test(location.protocol) && 'serviceWorker' in navigator && !A.sw0) navigator.serviceWorker.register('sw.js').catch(function () { });
  }
})();
