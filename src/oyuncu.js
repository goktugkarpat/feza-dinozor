/* Feza: parmakla yönetim, hareket, çarpışma, zıplama, kayma ve canlandırma. Sahibi: oyuncu ajanı.
   Dışarıya: DV.moduller.oyuncu.kucakYeri(vec3, quat) yavrunun ('kok') kucaktaki yeri (uzan klibinde yerden kalkış yolu dahil) · basYeri(vec3) Feza'nın başı · isinla(m, d) · nesne (THREE.Group)
   DV.durum.oyuncu.yer: zıplama hariç ayak altı yüksekliği (kamera için). hal: dur yuru kos zipla su emekle egil kay yuvarlan kalk uzan sasir sevin oksa el_salla
   TEK KURAL (SPEC2 §4): parmak basılı = ileri koş + parmağın ekran sütununa süzül; geri koşma yok. Kovalamacada parmaksız da koşar; keşif/gizlilikte durur.
   Yayar: mantarZipla{x,y,z}. Dinler: meyveAt (karpuzu arkaya yuvarlama, 1,5 sn +%15 hız), besle, oksama. Yayar: carpma{guc} (sürtme, kütük, çamur, çimen).
   SPEC dışı olaylar: siyrildi{x,y,z,guc} gövdeden sıyrılma · sicrat{x,y,z,guc} su sıçraması · kayma{basla} · kaymaIz{x,y,z,yan,hiz} kaydırakta 0,1 sn'de bir · fezaDokun (Feza'ya dokunuldu)
   SPEC3: binek (DV.dostlar.binek → hal 'bin', salin) · heykel oyunu (durum.heykel → hal 'heykel') · dev izler (izBas{no,x,y,z}) · kukreTik → raaar
   Sahneler: senaryo.js sözleşmesi (feza:{x,z,bakX,bakZ} noktasına yürür, oraya bakar). Kontrol geri verilince sahne işi kendiliğinden biter.
   Klip sayıları: iskelet/feza_olay.json (faz 0 = sol ayak basar, 0.5 = sağ).
   2. BÖLÜM (IKI, SPEC4): binekler kaplumbaga/anne (yolu dostlar2 sürer: DV.dostlar.sur, oyuncu.salin) · durum.kap (pençede asılı, hal 'asili') · köprü (koprude) · gölgeye çekim (golgeyeCek)
     mod 'ucus' → adimUc: durum.ucus {y,yat,egim,vuruk}, hal 'suzul', yayar halka{no,x,y,z}; yaprağı yaprakKoy elde tutar · zirve_gokyuzu: DV.trex.sirt/sirtQ üstünde oturur · sahne2: sahnelerdeki hareketler
   3. BÖLÜM (B3, SPEC5): fışkıran su GZ (hal 'gayzer', yayar gayzer{no,faz}) · davul taşları DVL (davulTur ile açılır, hal 'davul', yayar davul{no,kim:'feza'}) · kara kum adimKay · baba köprü/binek (IKB) · sahne3, bakis3 · O.yat/O.egim gövde yatışı
   Test: ?oto (akıllı) · ?oto=cocuk (beceriksiz) · &tohum=N */
(function () {
  'use strict';
  var kis = DV.kis, yum = DV.yum, kar = DV.kar, yaklas = DV.yaklas, PI = Math.PI, abs = Math.abs;
  var Y = DV.yol, O = DV.durum.oyuncu, DR = DV.durum, NEH = Y.NEHIR, SORGU = new URLSearchParams(location.search);
  var IKI = DV.bolum === 2;            // 2. bölüm (SPEC4): kaplumbaga/anne binekleri, kap (asılı taşınma), asma köprü, yaprakla uçuş
  var B3 = DV.bolum === 3, IKB = IKI || B3; // 3. bölüm (SPEC5): fışkıran su, davul taşları, kara kum, baba köprüsü; IKB: 2. ve 3. bölümün ortak düzeni (binek yolu, pençede asılı)
  function HS() { return DV.tercih ? DV.tercih.al('hassasiyet') || 1 : 1; } // parmak hassasiyeti (ayarlar)
  var KOR = Y.KOR || null, KGIR = B3 ? 456 : 575.5, KBAS = B3 ? 460 : 576; // kor nehri; kaydırağın başladığı yer
  var RF = 0.26;                       // Feza'nın yarıçapı
  var OTO = DV.ayar.oto, COCUK = SORGU.get('oto') === 'cocuk', rnd = DV.rasgele(+(SORGU.get('tohum') || 7));

  /* ---------- engel listeleri (bir kez hazırlanır) ---------- */
  function L(m) { return IKI && m > 292 && m < 346 ? 1.35 : Y.yariEn(m) - 0.7; } // yürünebilir yarı genişlik
  var DAIRE = [], KUTUK = [], TAS = [], CAMUR = [], BIRIK = [], CALI = [], GECIT = [], ICK = Y.engel('icikutuk')[0], YUMURTA = Y.engel('yumurta')[0];
  Y.ENGEL.forEach(function (e) {
    if (e.tur === 'agac' || e.tur === 'devagac' || e.tur === 'kaya' || e.tur === 'yuva' || e.tur === 'yumurta') {
      var sagBos = L(e.m) - (e.d + e.r), solBos = L(e.m) + (e.d - e.r);
      DAIRE.push({ m: e.m, d: e.d, x: e.x, z: e.z, r: e.r, taraf: sagBos < 0.9 ? -1 : solBos < 0.9 ? 1 : 0, son: -9, gecit: false, yumurta: e.tur === 'yumurta' });
    } else if (e.tur === 'gecit') {
      GECIT.push(e);
      [-1, 1].forEach(function (s) { var d = e.d + s * (e.r + e.bosluk / 2); DAIRE.push({ m: e.m, d: d, x: Y.egri(e.m) + d, z: e.z, r: e.r, taraf: -s, son: -9, gecit: true }); });
    } else if (e.tur === 'kutuk') KUTUK.push(e); else if (e.tur === 'tas') TAS.push(e); else if (e.tur === 'camur') CAMUR.push(e);
    else if (e.tur === 'birikinti') BIRIK.push(e); else if (e.tur === 'cali') CALI.push(e);
  });
  function msira(a, b) { return a.m - b.m; } DAIRE.sort(msira); TAS.sort(msira); KUTUK.sort(msira); CALI.sort(msira);
  var NB = TAS.length ? TAS[0].m - 2.2 : NEH.m0, NS = TAS.length ? TAS[TAS.length - 1].m + 2.6 : NEH.m1; // suyun başladığı / bittiği yer
  function icinde(liste, x, z, k) { for (var i = 0; i < liste.length; i++) { var e = liste[i], a = x - e.x, b = z - e.z, r = e.r * k; if (a * a + b * b < r * r) return e; } return null; }

  /* ---------- zemin ---------- */
  var vS = null, qS = null;
  function ustYuzey(x, z) { // davul taşı, kortaş
    var D3 = DV.dunya3, y = D3 && D3.yuzey ? D3.yuzey(x, z) : null; if (typeof y !== 'number' || !isFinite(y)) y = null;
    if (y !== null) return y;
    if (!D3) for (var i = 0; i < DAVUL.length; i++) if (Math.hypot(x - DAVUL[i].x, z - DAVUL[i].z) < DAVUL[i].r) return DAVUL[i].y + 0.55;
    return null;
  }
  function zemin(x, z) {
    var h = Y.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey, m = -z;
    if (B3 && m > 208 && m < 282) { var D3_ = DV.dunya3, tv = D3_ && D3_.travertenY ? D3_.travertenY(x, z) : 0; if (tv > 0.415) for (var gi = 0; gi < GAYZER.length; gi++) { var gu = Math.hypot(x - GAYZER[gi].x, z - GAYZER[gi].z); if (gu < 1.5) tv -= 0.1 * (1 - yum(1.15, 1.45, gu)); } if (tv > 0.02) return h + tv; } // fışkıran suyun basamağı (süslerden önce sorulur)
    if (f) { var s = f.call(DV.dekor, x, z); if (typeof s === 'number' && s > h && s < h + (IKB ? 40 : 3)) return s; }
    if (B3) { var g3 = ustYuzey(x, z); if (g3 !== null && g3 > h) return g3; }
    if (IKI && m > Y.KANYON.m0 - 3 && m < Y.KANYON.m1 + 3) return Math.max(h, Y.taban(m) - 1.4 * Math.sin(PI * kis((m - 294) / 50, 0, 1))); // köprü tahtası (dunya2 yoksa)
    if (m > NB - 2 && m < NS + 2) {
      if (icinde(TAS, x, z, 1)) return Math.max(h, NEH.y + 0.35);
      if (m > NB && m < NS) return Math.max(h, NEH.y - 0.42); // su en çok diz boyu
    }
    return h;
  }
  function zeminTuru() {
    if (B3) { if (korda()) return 'plaka'; if (S.m > 452 && S.m < 602) return 'kum'; }
    if (S.suda || icinde(BIRIK, S.x, S.z, 1)) return 'su'; if (S.camurda) return 'camur';
    if (S.m > NB && S.m < NS) return 'tas'; if (ICK && abs(S.m - ICK.m) < ICK.boy / 2) return 'odun'; return 'ot';
  }

  /* ---------- hareket durumu ---------- */
  var S = { dus: 0, dusV: 0, x: 0, z: 0, vx: 0, vz: 0, m: 6, d: 0, yon: PI, y: 0, yer: 0, yFark: 0, hizV: 0, carpT: 0, camurda: false, suda: false, birikte: false, cali: null, enIleri: 6, kayda: false, kv: 0, kdv: 0,
    kayIzT: 0, donus: 0, ivme: 0, sonM: 6, sonD: 0, ilM: 6, ilT: 0, cimT: 0, yan: 0 };
  var HIZ = { t: 0 }, eCar = { guc: 1 }, AT = { t: -1 }, hava = 0, eMan = { x: 0, y: 0, z: 0 }, MANTAR = Y.engel('mantar'), IMANTAR = Y.engel('isikmantar') || [], GAYZER = Y.engel('gayzer'), DAVUL = Y.engel('davul'); // bacak arası / meyve atma / kollar açık
  /* zıplama: kutuk (yalnız kavis) · tas / su / kiyi / kaygir (noktadan noktaya) */
  var A = { var: false, tur: '', t: 0, T: 0.5, on: 0, H: 1, x0: 0, z0: 0, y0: 0, x1: 0, z1: 0, y1: 0, inT: 9, tas: null, kalkti: false, kav: 0 };
  var ustunde = null; // üstünde durulan taş
  /* binek (SPEC3 §C): k = oturma oranı (dostlar'ın t'si); (fx,fy,fz) = bindiği / ineceği yer; (ox,oy,oz) = kalan fark */
  var BN = { var: false, ad: '', t: 0, k: 0, fx: 0, fy: 0, fz: 0, ox: 0, oy: 0, oz: 0, x: 0, y: 0, z: 0, yon: 0, egim: 0, yat: 0, inT: 9, inAd: '', inSure: 0.6, sevT: 4, kayiyor: false };
  var BINIS_M = 551; // uzunboyun burnundan kayıp inilen yer
  var HK = { don: false, tur: 1, gidik: 0 }; // heykel oyunu (SPEC3 §B1)
  var IZ = Y.engel('iz').filter(function (e) { return e.bas; }); IZ.sort(function (a, b) { return a.m - b.m; });
  var UST = { ad: '', t: 0, sure: 1 }; // koşarken üst gövde hareketi
  var SR = { w: 0, nok: null }, SAR = { on: 0.2, yan: 0.42, egil: 0.3, el: [[0.3, 0.28, -0.05], [0.05, -0.02, 0.05]] }, vN2, vU; // son sevgi: annenin burnuna iki kolla sarılır
  var BD = { w: 0, dur: null }, qD, vD; // sarılırken baş: dik, hafif yana, kameraya
  var BUR = { acik: false, t: 0, w: 0 }, vN; // kütükte yavrunun burnunu okşama (susTik)
  var YM = { cok: 0, tikT: -9, cik: -9, yanak: 0, uzat: 0, egik: 0 }; // yumurta sahnesi: çömel, başını yana eğ, şaşır, ellerini uzat, sarıl
  /* olay yükleri: çöp üretmemek için tek nesne */
  var eAdim = { x: 0, y: 0, z: 0, zemin: 'ot' }, eYer = { x: 0, y: 0, z: 0, guc: 1 }, eIsaret = { x: 0, y: 0, z: 0 }, eCamur = { giris: false }, eKay = { basla: true }, eIz = { x: 0, y: 0, z: 0, yan: 0, hiz: 0 };
  function yerOlay(ad, guc) { eYer.x = S.x; eYer.y = S.y; eYer.z = S.z; eYer.guc = guc || 1; DV.olay(ad, eYer); }
  function adimOlay() { eAdim.x = S.x; eAdim.y = S.yer; eAdim.z = S.z; eAdim.zemin = zeminTuru(); DV.olay('oyuncuAdim', eAdim); if (eAdim.zemin === 'su') yerOlay('sicrat', S.suda ? 0.7 : 0.45); }

  function isinla(m, d) {
    S.m = m; S.d = d || 0; S.x = Y.egri(m) + S.d; S.z = -m; S.vx = S.vz = 0; S.hizV = 0; S.yon = Y.yon(m); S.enIleri = m; S.yFark = S.dus = 0; S.kayda = false; S.carpT = 0; S.suda = S.camurda = false; S.cali = null; S.donus = S.ivme = 0;
    A.var = false; KPR.var = KPR.yakin = false; BN.basam = BN.ayakta = BY.var = false; KT.yan = KT.yanT = KT.yumT = 0; YR.u = 99; YR.uT = 0; YR.yan = 0; GZ.var = false; GZ.y = GZ.don = GZ.k = 0; GID.t = 0; ustunde = null; BN.var = false; BN.inT = 9; BUR.acik = false; BUR.t = 0; HK.don = false; HK.gidik = 0; UST.ad = ''; IZ.forEach(function (e) { e.basildi = e.m < m - 0.5; }); G.var = false; G.kalan = 0; G.no = -1; HIZ.t = 0; AT.t = -1; S.ilM = m; S.ilT = S.yan = 0; IS.ad = ''; TEK.ad = ''; arkaBekle = 5; arkaT = 0;
    for (var i = 0; i < TAS.length; i++) if (abs(TAS[i].m - m) < TAS[i].r) ustunde = TAS[i];
    S.yer = S.y = zemin(S.x, S.z); yaz();
  }

  /* ---------- parmak ---------- */
  var P = []; for (var pi = 0; pi < 6; pi++) P.push({ var: false, id: 0, x: 0, y: 0, x0: 0, y0: 0, t0: 0, no: 0, oynadi: false });
  var pNo = 0, ustPay = 44, altPay = 64, sayfa = { w: 1, h: 1 }, tapVar = false, tapX = 0, tapY = 0, isaretT = 0;
  var TUS = { sol: false, sag: false, ileri: false, geri: false }, TY = { sol: 1, sag: 1, ileri: 1, geri: 1 }; // TY: tuşa basıldığı andaki bakış (1 arkadan, -1 önden); bırakana dek anlamı değişmez
  /* lider parmak: ilk basan. İkinci parmak ancak sürüklenirse ve lider 0,6 sn'dir kıpırdamıyorsa direksiyonu alır */
  var lider = null;
  function aktifParmak() {
    if (lider && lider.var) return lider;
    lider = null; for (var i = 0; i < P.length; i++) if (P[i].var && !P[i].bek && (!lider || P[i].no < lider.no)) lider = P[i]; return lider;
  }
  function bul(id) { for (var i = 0; i < P.length; i++) if (P[i].var && P[i].id === id) return P[i]; return null; }
  function birak() { for (var i = 0; i < P.length; i++) P[i].var = false; lider = null; tapVar = false; TUS.sol = TUS.sag = TUS.ileri = TUS.geri = false; }
  function girdiKur(tuval) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.appendChild(o);
    function olc() { var c = getComputedStyle(o); ustPay = Math.max((parseFloat(c.paddingTop) || 0) + 20, 44); altPay = Math.max((parseFloat(c.paddingBottom) || 0) + 48, 64); sayfa.w = innerWidth; sayfa.h = innerHeight; }
    olc(); addEventListener('resize', function () { olc(); birak(); }); addEventListener('orientationchange', function () { setTimeout(olc, 300); });
    tuval.addEventListener('pointerdown', function (e) {
      if (e.cancelable) e.preventDefault();
      if (e.button > 0) return;
      if (IS.ad === 'zirve_gokyuzu' || IS.ad === 'zirve_son' || IS.ad === 'yuva_son' || IS.ad === 'son3' || IS.ad === 'aileler' || IS.ad === 'patlama') sevincTik();
      if (e.clientY < ustPay) return;                                                                 // üst sistem şeridi
      var altta = e.clientY > sayfa.h - altPay; // alt şerit (ana ekrana kaydırma): parmak 0,3 sn kıpırdamadan durursa sayılır, yukarı kayarsa sayılmaz
      if (e.pointerType === 'touch' && Math.max(e.width || 0, e.height || 0) > 120) return;           // avuç içi
      var p = bul(e.pointerId), i; if (!p) for (i = 0; i < P.length; i++) if (!P[i].var) { p = P[i]; break; }
      if (!p) return;
      p.ikinci = P.some(function (q) { return q.var && q !== p; });
      p.var = true; p.bek = altta; p.bekT = 0; if (!altta && lider && lider.var && kenarda(lider.x0) && !lider.oynadi && !kenarda(e.clientX)) lider = p; p.id = e.pointerId; p.x = p.x0 = e.clientX; p.y = p.y0 = p.ust = e.clientY; p.durT = -1; p.m0 = S.m; p.fT = e.timeStamp; p.fX = e.clientX; p.fY = e.clientY; p.gerildi = false; p.zorla = S.m < 16 || geriSay >= 3; if (geriSay >= 3) geriSay = 0; p.t0 = p.tm = e.timeStamp; p.no = ++pNo; p.oynadi = false; isaretT = 0; if (!altta) fezayaDokun(e.clientX, e.clientY);
    }, { passive: false });
    addEventListener('pointermove', function (e) {
      var p = bul(e.pointerId); if (!p) return; if (e.pointerType === 'mouse' && e.buttons === 0) { p.var = false; return; }
      if (abs(e.clientX - p.x) + abs(e.clientY - p.y) > 3) p.tm = e.timeStamp;
      if (e.timeStamp - (p.fT || 0) > 160) { p.fT = e.timeStamp; p.fX = e.clientX; p.fY = e.clientY; } else if (p.fY - e.clientY > sayfa.h * 0.07 && p.fY - e.clientY > 2 * abs(e.clientX - p.fX) && !p.bek) { p.fT = e.timeStamp; p.fX = e.clientX; p.fY = e.clientY; ZP.t = 0.3; } // hızlı yukarı fiske: hop
      p.x = e.clientX; p.y = e.clientY; if (p.bek) { if (p.y0 - p.y > 12) p.var = false; return; } if (p.y < p.ust) p.ust = p.y; if (abs(p.x - p.x0) + abs(p.y - p.y0) > 26) p.oynadi = true;
      if (lider && lider !== p && lider.var && abs(p.x - p.x0) > 50 && e.timeStamp - lider.tm > 600) lider = p;
    }, { passive: true });
    addEventListener('pointerup', function (e) {
      var p = bul(e.pointerId); if (!p) return; var ak = aktifParmak() === p; p.var = false; if (p.bek) return;
      if (p.gerildi && S.m - p.m0 < 0.5) geriSay++; else if (S.m - p.m0 > 0.5) geriSay = 0;
      if (!p.oynadi && e.timeStamp - p.t0 < 260 && (p.ikinci || BN.var || S.kayda || !yanaDokundu(p.x))) { ZP.t = 0.3; ZP.tus = false; } // kısa dokunuş (ikinci parmak da olur): hop; belirgin yana dokunan yön veriyordur, zıplamaz
      if (ak && !p.ikinci && !p.oynadi && e.timeStamp - p.t0 < 380) { tapVar = true; tapX = p.x; tapY = p.y; if (p.no !== DVL.pno) { DVL.tap = true; DVL.tapX = p.x; DVL.tapY = p.y; } } // kısa dokunuş: o sütuna doğru kısacık koşu
    });
    addEventListener('touchcancel', birak);
    addEventListener('pointercancel', function (e) { var p = bul(e.pointerId); if (p) p.var = false; });
    addEventListener('blur', birak); addEventListener('pagehide', birak); document.addEventListener('visibilitychange', function () { if (document.hidden) birak(); });
    tuval.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    ['touchstart', 'touchmove', 'gesturestart'].forEach(function (a) { tuval.addEventListener(a, function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false }); });
    var AD = { ArrowLeft: 'sol', a: 'sol', ArrowRight: 'sag', d: 'sag', ArrowUp: 'ileri', w: 'ileri', ArrowDown: 'geri', s: 'geri' };
    function tus(e, v) { var n = AD[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!n) return; if (v && !TUS[n]) TY[n] = DV.kamera && DV.kamera.on > 0.5 ? -1 : 1; TUS[n] = v; if (e.cancelable) e.preventDefault(); }
    /* boşluk: atma düğmesi açıkken arayuz.js atar; kapalıyken Feza zıplar / binek tepki verir. Yakalama evresinde bakılır (atınca düğme kapanır, aynı basış zıplatmasın). Anne T. rex'te boşluk dostlar2.js'te kükretir */
    addEventListener('keydown', function (e) {
      if (e.key !== ' ' || e.repeat || ZP.bos || e.metaKey || e.ctrlKey || e.altKey) return; ZP.bos = true;
      var dg = document.getElementById('at'); if ((dg && dg.classList.contains('acik')) || !DR.basladi || DR.durdu || !DR.kontrol || (BN.var && BN.ad === 'anne') || DR.t - ZP.tusT < 1.1) return;
      ZP.tusT = DR.t; ZP.t = 0.3; ZP.tus = true;
    }, true);
    addEventListener('keyup', function (e) { if (e.key === ' ') ZP.bos = false; }, true); addEventListener('blur', function () { ZP.bos = false; });
    addEventListener('keydown', function (e) { tus(e, true); }); addEventListener('keyup', function (e) { tus(e, false); });
  }

  /* Girdi özeti: var = koşma isteği (parmak basılı), d = istenen yan konum (yol ortasından, sağ artı) */
  var G = { var: false, d: 0, kalan: 0, fx: 0, no: -1, gaz: 1, geride: false }, geriSay = 0; // üst üste kaç dokunuş geri çekilip ilerlemeden bitti
  var vA, vB, vC, qA, qB, qC; // geçici (kur'da)
  /* ekran x'i → yan konum: doğrusal; ekranın %14 - %86 arası yolun tamamı. 5 px'lik titreme yutulur */
  /* kenarda (iki elle tutulan iPad'de başparmak) başlayan dokunuş görecedir: ilk değdiği yerden küçük bir kaydırma 4,5 kat sayılır */
  function kenarda(x) { return x < sayfa.w * 0.12 || x > sayfa.w * 0.88; }
  function sutun(px, no, x0) {
    var yeni = G.no !== no; if (yeni) { G.no = no; G.fx = x0; G.gor = kenarda(x0); G.x0 = x0; G.n0 = kis(x0 / sayfa.w * 2 - 1, -0.72, 0.72); }
    /* duran parmağın titremesi (±18 px) hiç etkilemez; parmak gerçekten kayarken pay 6 px'e iner: yön değiştirince Feza hemen döner */
    var hz = yeni ? 0 : abs(px - G.px); G.px = px; G.kay = Math.max(hz > 3 ? 1 : 0, (yeni ? 0 : G.kay || 0) - 0.08); var pay = 19 - 13 * G.kay;
    if (abs(px - G.fx) > pay) G.fx = px - (px > G.fx ? pay : -pay);
    var nx = G.fx / sayfa.w * 2 - 1;
    if (G.gor && abs(G.fx - G.x0) > sayfa.w * 0.3) G.gor = false; // parmak ekranı boydan boya geziyorsa yine gösterdiği sütun
    if (G.gor) {
      nx = G.n0 + (G.fx - G.x0) / sayfa.w * 2 * 2.9;
      if (abs(nx) > 0.72) { var s = nx > 0 ? 0.72 : -0.72; G.n0 += s - nx; nx = s; } // sona dayanınca geri kaydırma hemen işlesin
    }
    G.nxH = kis(nx * HS(), -1, 1); if (yeni || !G.ekran) G.nx = G.nxH; G.ekran = true;
  }
  /* parmağın yeri = Feza'nın yeri: o anki kameradan izdüşümle. Feza'nın ekrandaki x'i ile parmak arasındaki fark, onun derinliğindeki metreye çevrilir
     (sabit sayı yok; kamera nerede olursa olsun ve virajda da tutar). ayakY: Feza'nın ayağının ekran y'si (px) */
  var ayakY = 0;
  function izle(x, y, z) { var k = DV.ctx.kamera; vA.set(x, y, z).project(k); return vA; }
  function ekranD() {
    var k = DV.ctx.kamera; k.updateMatrixWorld(); yolBul();
    var sx = izle(S.x, S.yer + 0.6, S.z).x, sx1 = izle(S.x + 1, S.yer + 0.6, S.z).x - sx;
    /* önden bakışta izdüşüm yönü kendiliğinden ters döner. Kamera dönerken (ayna ≈ 0) hedef yolun ortasına gelir */
    var ay = DV.kamera && DV.kamera.ayna !== undefined ? DV.kamera.ayna : 1;
    if (abs(ay) < 0.97 || abs(sx1) < 0.02 || abs(sx) > 1.6) G.d = yolO + kis(G.nx * ay / 0.6, -1, 1) * Math.min(yolY, 5.3);
    else G.d = kis(S.d + (G.nx - sx) / sx1, yolO - yolY, yolO + yolY);
  }
  /* görünen toprak yolun ortası ve yarı genişliği (+0,6 m); yolun çizilmediği yerde bütün açıklık serbest */
  var yolO = 0, yolY = 9;
  function yolBul() {
    var m = S.m + 2, f = DV.arazi && DV.arazi.patika;
    if (IKI && f && !(DR.mod === 'gizlilik' || (m > 286 && m < 350) || (m > 364 && m < 566) || (m > 570 && m < 788) || m > 940)) { yolO = f(m); yolY = 2.8; }
    else if (B3 && f && DR.mod === 'kovalamaca' && (m < 198 || m > 358)) { yolO = f(m); yolY = 2.8; }
    else if (IKB || !f || DR.mod === 'gizlilik' || DR.mod === 'kayma' || m > 742 || (m > 562 && m < 665) || (m > NB - 8 && m < NS + 2) || (ICK && abs(m - ICK.m) < ICK.boy / 2 + 6)) { yolO = 0; yolY = L(S.m + 4); }
    else { yolO = f(m); yolY = 2.8; }
  }
  /* gaz: 1 ileri · 1..0 yavaşla · 0 dur · eksi = geri. ARKADAN bakışta ekranın NERESİNE basılırsa basılsın ileri. Yavaş/geri yalnız parmak hem bu dokunuştaki
     dayanaktan (p.ust: en yüksek nokta; kontrol geri verilince o anki yer) belirgin AŞAĞI çekilmiş hem de Feza'nın ayağının altındaysa: %12 yavaşla-dur, %20 geri. Geri çekili halde 4 sn hiç ilerlenmezse
     (sınırda takılma, anlamadan aşağıda tutma) parmağın o anki yeri yeni başlangıç sayılır: Feza yeniden ileri. ÖNDEN bakışta kural eskisi gibi. */
  function gazBul(p) {
    var k = DV.ctx.kamera; k.updateMatrixWorld(); var v = izle(S.x, S.yer, S.z); ayakY = kis((0.5 - v.y * 0.5) * sayfa.h, sayfa.h * 0.3, sayfa.h * 0.8);
    var kenar = kenarda(p.x0), on = DV.kamera && DV.kamera.on || 0;
    if (on > 0.02) { // kamera önde ya da dönüyor
      G.geride = false; p.ust = p.y; p.durT = -1; return 1; // önden bakışta hiç durulmaz (parmağı yukarıda tutan çocuk da ilerler)
    }
    if (p.zorla) { G.geride = false; p.durT = -1; return 1; } // yolun başı (geride yer yok) ya da 3 kez üst üste geri çekti: bu dokunuş ileri
    /* iki koşul birlikte: dayanaktan aşağı çekildi VE parmak Feza'nın ayak hizasının altında (ayak ekranın çok dibindeyse %90 sayılır ki ulaşılabilsin) */
    var alt = p.y > Math.min((0.5 - v.y * 0.5) * sayfa.h, sayfa.h * 0.9), a = alt ? (p.y - p.ust) / sayfa.h : 0, g;
    if (a > (G.geride ? 0.18 : 0.2)) { G.geride = true; g = -kar(0.5, 1, yum(0.2, 0.26, a)); }
    else { G.geride = false; g = 1 - yum(0.08, 0.12, a); }
    if (g < 0 && S.m < 16) g = 0;
    if (g <= 0.05) p.gerildi = true;
    if (g > 0.05) p.durT = -1;
    else if (p.durT < 0 || abs(S.m - p.durM) > 0.6 || p.durT > DR.t) { p.durT = DR.t; p.durM = S.m; }
    else if (DR.t - p.durT > 4) { p.ust = p.y; p.durT = -1; G.geride = false; g = 1; }
    return g;
  }
  function fezayaDokun(px, py) {
    var k = DV.ctx.kamera; if (!DR.basladi || !DR.kontrol || DR.mod !== 'kesif') return; k.updateMatrixWorld();
    vA.set(S.x, S.y + 0.65, S.z).project(k); if (vA.z > 1) return;
    var fx = (vA.x * 0.5 + 0.5) * sayfa.w, fy = (0.5 - vA.y * 0.5) * sayfa.h; vB.set(S.x, S.y + 1.3, S.z).project(k); var b = abs((0.5 - vB.y * 0.5) * sayfa.h - fy);
    if (abs(px - fx) < Math.max(b * 0.7, 30) && abs(py - fy) < Math.max(b * 1.1, 35)) { KEYIF.t = 1.6; DV.olay('fezaDokun'); }
  }
  /* kendiliğinden koşulan yerler (yuvaya varışta da akış kesilmesin) */
  function kosuMu() { var m = DR.mod; return m === 'kovalamaca' || m === 'kayma' || (DR.an === 'yuva' && DR.kontrol); }
  /* oklar ekrana uyar: arkadan bakışta yukarı = koş, aşağı = geri; önden bakışta aşağı = bize doğru koş, yukarı = dur (parmakla aynı) */
  function tusGaz() {
    var on = DV.kamera && DV.kamera.on || 0;
    if (TUS.ileri && TY.ileri < 0) return on > 0.02 ? 0 : 1;
    if (TUS.geri && TY.geri > 0) return on > 0.02 ? 0 : -1;
    return 1;
  }
  function girdi(dt) {
    G.kalan -= dt; if (G.kalan <= 0) G.var = false;
    if (BN.var || IS.ad) for (var b = 0; b < P.length; b++) if (P[b].var) { P[b].ust = P[b].y; P[b].durT = -1; } // binek/sahne: dayanak parmağın o anki yeri
    if (!DR.kontrol || !DR.basladi) { G.var = false; G.kalan = 0; G.no = -1; tapVar = false; for (var i = 0; i < P.length; i++) if (P[i].var) { P[i].ust = P[i].y; P[i].durT = -1; } return; }
    if (OTO) { G.ekran = false; G.gaz = 1; otoGirdi(dt, kosuMu()); return; }
    for (var j = 0; j < P.length; j++) { var q = P[j]; if (q.var && q.bek && (q.bekT += dt) >= 0.3) { q.bek = false; q.y0 = q.ust = q.y; q.x0 = q.x; } }
    var p = aktifParmak(), yx = (TUS.sag ? TY.sag : 0) - (TUS.sol ? TY.sol : 0);
    if (p) { sutun(p.x, p.no, p.x0); G.var = true; G.kalan = 0.05; tapVar = false; G.gaz = gazBul(p); }
    else if (tapVar) { G.no = -1; sutun(tapX, -2, tapX); G.var = true; G.kalan = 0.7; tapVar = false; G.gaz = 1; }
    else if (yx || TUS.ileri || TUS.geri) { G.var = true; G.kalan = 0.05; G.ekran = false; G.d = S.d + yx * 2.6; G.gaz = tusGaz(); } // klavye
    else if (!G.var) { G.no = -1; G.gaz = 1; G.geride = false; }
    if (G.var && G.ekran) { G.nx = yaklas(G.nx, G.nxH, 25, dt); ekranD(); }
    if (G.var) { isaretT -= dt; if (isaretT <= 0) { isaretT = 0.12; var M = S.m + 6; eIsaret.x = Y.egri(M) + kis(G.d, -L(M), L(M)); eIsaret.z = -M; eIsaret.y = Y.yukseklik(eIsaret.x, eIsaret.z); DV.olay('isaretle', eIsaret); } }
  }

  /* ---------- kendi kendine oynama (yalnız test) ---------- */
  var B = { t: 0, tip: 0, d: 0, bekle: 0 };
  function hedefSec() { // sıradaki mantar / renk taşı / meyve
    var u, i, e, en = 1e9, d = null;
    function bak(liste, on) { if (!liste) return; for (i = 0; i < liste.length; i++) { e = liste[i]; u = e.m - S.m; if (u > 0.3 && u < 16 && u - on < en) { en = u - on; d = e.d; } } }
    bak(MANTAR, 4); bak(GAYZER, 2); bak(Y.RENKTAS, 3); bak(Y.MEYVE, 0); return d;
  }
  function enIyiD() {
    var s = L(S.m + 6), iyi = 0, en = 1e9, i, e, u, h = hedefSec();
    for (var d = -s; d <= s; d += 0.5) {
      var c = abs(d - S.d) * 0.12 + (h === null ? abs(d) * 0.06 : abs(d - h) * 0.8);
      for (i = 0; i < DAIRE.length; i++) { e = DAIRE[i]; u = e.m - S.m; if (u < -1 || u > 18) continue; var g = e.r + RF + 0.4, f = abs(d - e.d); if (f < g) c += (26 - u) * 0.5 * (1.3 - f / g); }
      if (c < en) { en = c; iyi = d; }
    }
    return iyi;
  }
  function otoGirdi(dt, kov) {
    B.t -= dt; B.bekle -= dt; G.kalan = 0.05;
    var me = DR.meyve; if (kov && me && me.atilabilir && DR.trex.ara < 4 && B.bekle < -1) { B.bekle = -0.0; DV.olay('atIstek', {}); }
    if (B.sabit !== undefined) { G.var = true; G.d = B.sabit; return; } // inatçı parmak: hep aynı yer
    if (!COCUK) {
      var bas = true;
      if (B.t <= 0) { B.t = 0.15; B.d = DR.mod === 'kayma' ? Math.sin(DR.t * 1.4) * 1.6 : enIyiD(); }
      if (DR.mod === 'gizlilik') { // uslu çocuk: yolun ortasından yürür, uyarıda durur
        var hk = DR.heykel, pf = DV.arazi && DV.arazi.patika; if (hk) { bas = hk.faz !== 'uyari' && hk.faz !== 'bak'; B.d = pf ? pf(S.m + 3) : 0; }
      }
      if (IKI && DR.siginak && DR.golgeTur && DR.golgeTur.faz !== 'uzak') bas = false; // gölge geçene dek ağacın altında
      G.var = bas; G.d = B.d; return;
    }
    if (B.t <= 0) { // beceriksiz çocuk: geç tepki, kaldırılan parmak, rastgele sütun
      B.t = 0.45 + rnd() * 1.3; var r = rnd(); B.tip = r < 0.8 ? 1 : 0;
      B.d = r < 0.45 ? enIyiD() + (rnd() - 0.5) * 2.4 : (rnd() * 2 - 1) * 6.2;
    }
    G.var = B.tip > 0; if (G.var) G.d = B.d;
    var hy = DR.an === 'egrelti' && DR.heykel; if (hy) { // beceriksiz de olsa oyunu anlar: yürür, en geç uyarıdan 0,6 sn sonra durur
      var pa = DV.arazi && DV.arazi.patika; G.d = pa ? pa(S.m + 3) : 0; G.var = hy.faz === 'yuru' || (hy.faz === 'uyari' && hy.t < 0.6); }
  }
  function sonrakiCali() { for (var i = 0; i < CALI.length; i++) if (CALI[i].m > S.m + 0.3 && CALI[i].m < S.m + 14) return CALI[i]; return null; }

  /* ---------- KATILAR (src/kati.js): hiçbir şeyin içine girilmez, hiçbir şeye takılınmaz ---------- */
  var BOY = 1.12, KT = { v: { x: 0, y: 0, z: 0 }, yumT: 0, d: null, yan: 0, yanT: 0 };
  var SARIL = { kucakla: 1, yuva_kucak: 1 }; // yavruyu kucağına aldığı sahneler
  var YAKIN = { yuva_kucak: 1, zirve_in: 1, yuva_oksa: 1, yuva_son: 1, yuva_birak: 1, gok_golge: 1, kucakla: 1, zirve_gokyuzu: 1, zirve_son: 1 }; // dinozora bilerek sokulduğu sahneler: canlılar itmez
  function katiHaric() { if (BN.var) return BN.ad; if (KPR.var || KPR.yakin) return 'stego'; return IS.ad && YAKIN[IS.ad] ? '*' : null; }
  /* Feza'yı değdiği katıdan dışarı yumuşakça kaydırır. kos: koşuyorsa yüzeyin çevresinden akıp gider (tx,tz: gidiş yönü) */
  /* zıplatan mantarın şapkası: üstüne konmadıkça (mantarA) içinden geçilmez, kenarından kayılır. dekor.js SAPKA ölçüleri: yarıçap 1,16, kenar 0,74, tepe 1,44 */
  function sapkaIt(h) {
    if (BN.var || GZ.var || (A.var && (A.tur === 'mantarA' || A.tur === 'mantar' && A.t < 0.4))) return;
    if (IKI && A.var) for (var j = 0; j < IMANTAR.length; j++) { // ışıklı mantarın geniş şapkası: yanında zıplarken eli içine girmez
      var k = IMANTAR[j], kx = S.x - k.x, kz = S.z - k.z, ku = Math.hypot(kx, kz); if (ku > 1.5 || ku < 0.01 || S.y < Y.yukseklik(S.x, S.z) + 0.25) continue;
      var kg = Math.min(1.5 - ku, 3 * h) / ku; S.x += kx * kg; S.z += kz * kg; S.m = -S.z; S.d = S.x - Y.egri(S.m);
    }
    for (var i = 0; i < MANTAR.length; i++) {
      var e = MANTAR[i], q = (e.r || 1.1) / 1.14, dx = S.x - e.x, dz = S.z - e.z, R = 1.16 * q + RF + 0.06, u = Math.hypot(dx, dz); if (u >= R) continue;
      var ic = Math.max(0, u - RF) / (1.16 * q), ust = Y.yukseklik(e.x, e.z) + q * (0.70 + 0.74 * Math.sqrt(Math.max(0, 1 - ic * ic))); if (S.y > ust - 0.03) continue; if (u < 1e-3) { dx = 1; dz = 0; u = 1; }
      var g = Math.min(R - u, 7 * h); dx /= u; dz /= u; S.x += dx * g + (dx < 0 ? -1 : 1) * abs(dz) * 2 * h; S.z += dz * g; var vn = S.vx * dx + S.vz * dz; if (vn < 0) { S.vx -= vn * dx; S.vz -= vn * dz; } S.m = -S.z; S.d = S.x - Y.egri(S.m);
    }
  }
  function katiIt(h, kos, tx, tz) {
    sapkaIt(h);
    var K = DV.kati, v = KT.v; if (!K) return false; var hr = katiHaric(); v.kutuk = !(BN.var || (A.var && A.t > 0)); K.it(S.x, S.y, S.z, RF, BOY, v, hr); if (!v.n) return false;
    var dx = v.x - S.x, dz = v.z - S.z, u = Math.hypot(dx, dz), en = (KT.yumT > 0 ? 1.6 : v.canli ? 6.5 : 16) * h, nx = v.nx, nz = v.nz, vn; if (u > en) { dx *= en / u; dz *= en / u; }
    S.x += dx; S.z += dz; vn = S.vx * nx + S.vz * nz; if (vn < 0) { S.vx -= vn * nx; S.vz -= vn * nz; } if (S.yan * nx < 0) S.yan *= 1 - nx * nx;
    if (kos) {
      var on = Math.max(0, -(nx * tx + nz * tz)); if (on > 0.2) {
        var yan = KT.yan || (nx >= 0 ? 1 : -1), ax = -nz, az = nx; if (ax * yan < 0 || (abs(ax) < 0.15 && az > 0)) { ax = -ax; az = -az; } // teğet: seçilen yandan
        var hv = Math.max(2.2, abs(S.hizV) * 0.9) * on * h; S.x += ax * hv; S.z += az * hv; K.it(S.x, S.y, S.z, RF, BOY, v, hr); if (v.n && v.derin < 0.3) { S.x = v.x; S.z = v.z; }
        S.hizV = yaklas(S.hizV, S.hizV * (1 - 0.35 * on), 6, h);
        if (on > 0.5 && DR.t - (KT.son || -9) > 1.2) { KT.son = DR.t; yerOlay('siyrildi', on); zorlandi(); carpmaOlay(kis(on, 0.3, 1)); }
      }
    }
    S.m = -S.z; S.d = S.x - Y.egri(S.m); return true;
  }
  /* önü kapalıysa en yakın açık yandan dolanan yan hedef: iki parçalı yol (önce yana süzül, sonra düz) katılara karşı denenir */
  function onuAcik(d, U, k) {
    var K = DV.kati, m1 = S.m + U * k, x1 = Y.egri(m1) + d, m2 = S.m + U, x2 = Y.egri(m2) + d, hr = katiHaric(), y1 = Y.yukseklik(x1, -m1), y2 = Y.yukseklik(x2, -m2);
    return K.acik(S.x, S.z, x1, -m1, S.yer, RF - 0.02, BOY, hr, y1) && K.acik(x1, -m1, x2, -m2, y1, RF + 0.12, BOY, hr, y2);
  }
  function dolan(dH, dt) {
    if (KT.yanT > 0) KT.yanT -= dt; else KT.yan = 0;
    if (!DV.kati || A.var) return dH; var U = kis(2.2 + abs(S.hizV) * 0.9, 3, 7), s = L(S.m + 3), k, i, d, c, en = 1e9, iyi = dH, kk = 0.45;
    if (onuAcik(dH, U, kis(abs(dH - S.d) / U, 0.12, 0.6))) return dH;
    for (var tur = 0; tur < 3 && en > 1e8; tur++) { if (tur === 1) kk = 0.1; else if (tur === 2) { U *= 0.45; kk = 0.12; }
      for (i = 1; i < 26; i++) for (k = -1; k <= 1; k += 2) { d = dH + k * i * 0.45; if (abs(d) > s) continue; c = i * 0.45 + 0.35 * abs(d - S.d) + (KT.yan && (d - S.d) * KT.yan < 0 ? 1.6 : 0); if (c < en && onuAcik(d, U, kk)) { en = c; iyi = d; } } }
    if (en < 1e8) { KT.yan = iyi > S.d ? 1 : -1; KT.yanT = 0.8; return iyi; }
    if (!KT.yan) KT.yan = S.d > 0 ? -1 : 1; KT.yanT = 0.8; return kis(S.d + KT.yan * 3, -s, s); // her yan kapalı: yolun ortasına doğru yüzeyden kay
  }
  /* sahne yürüyüşünün yönü: hedefe giden doğru kapalıysa en az sapan açık yön; bir yan seçince yol açılana dek o yandan */
  var YR = { x: 0, z: 0, yan: 0, t: -1, u: 99, uT: 0 };
  function yuruYon(dx, dz, u) {
    if (YR.t === DR.t || !DV.kati) return; YR.t = DR.t; var ux = dx / u, uz = dz / u, hr = katiHaric(), L_ = Math.min(u, 3.2), a, k, c, s, en = 1e9, bx = ux, bz = uz, by = 0;
    function bak(px, pz, L1) { var x = S.x + px * L1, z = S.z + pz * L1; return DV.kati.acik(S.x, S.z, x, z, S.yer, RF, BOY, hr, L1 > 1 ? Y.yukseklik(x, z) : S.yer); }
    if (bak(ux, uz, L_)) { YR.yan = 0; YR.x = yaklas(YR.x, ux, 14, 1 / 60); YR.z = yaklas(YR.z, uz, 14, 1 / 60); return; }
    for (a = 0.2; a < 2.7; a += 0.2) for (k = -1; k <= 1; k += 2) { if (YR.yan && k !== YR.yan && a < 2.2) continue; c = a + (YR.yan && k !== YR.yan ? 3 : 0); if (c >= en) continue; s = Math.sin(a * k); var q = Math.cos(a), px = ux * q + uz * s, pz = uz * q - ux * s; if (bak(px, pz, Math.min(L_, 1.7))) { en = c; bx = px; bz = pz; by = k; } }
    if (by) YR.yan = by; YR.x = yaklas(YR.x, bx, 12, 1 / 60); YR.z = yaklas(YR.z, bz, 12, 1 / 60);
  }

  /* ---------- çarpışma: gövdeden sıyrılma, asla durma ---------- */
  function carpis(kosuyor, tx, tz) {
    for (var i = 0; i < DAIRE.length; i++) {
      var c = DAIRE[i]; if (c.m < S.m - 8 || c.m > S.m + 8 || (c.yumurta && O.kucakta)) continue; // kırık kabuk engel değil
      var dx = S.x - c.x, dz = S.z - c.z, R = c.r + RF, u2 = dx * dx + dz * dz; if (u2 >= R * R) continue;
      var u = Math.sqrt(u2), nx = 0, nz = 1; if (u > 1e-3) { nx = dx / u; nz = dz / u; }
      S.x = c.x + nx * (R + 0.001); S.z = c.z + nz * (R + 0.001);
      var vn = S.vx * nx + S.vz * nz; if (vn >= 0) continue;
      var ax = -nz, az = nx, p; // teğet
      if (kosuyor) {
        var on = Math.max(0, -(nx * tx + nz * tz)), yan = c.taraf || (nx >= 0 ? 1 : -1);
        p = ax * tx + az * tz + 1.2 * on * yan * ax; if (p < 0) { ax = -ax; az = -az; }
        var hv = Math.max(3.4, Math.hypot(S.vx, S.vz) * 0.98); S.vx = ax * hv; S.vz = az * hv;
        if (on > 0.35) { if (DR.t - c.son > 1.2) { yerOlay('siyrildi', on); c.son = DR.t; zorlandi(); carpmaOlay(kis(on, 0.3, 1)); S.vx += nx * 2.2; S.vz += Math.min(0, nz * 2.2); } S.carpT = 0.5; }
      } else {
        p = ax * S.vx + az * S.vz; if (abs(p) < 0.25 * -vn) p = (nx >= 0 ? 1 : -1) * ax; if (p < 0) { ax = -ax; az = -az; }
        var hs = Math.max(abs(S.vx * ax + S.vz * az), -vn * 0.75); S.vx = ax * hs; S.vz = az * hs;
      }
    }
  }

  /* ---------- zıplama ---------- */
  var ZP = { bos: false, tus: false, tusT: -9, sonZ: -9, hk: 0, deS: 0, seT: -9, sT: 0, deT: 0, sonD: -99, golge: false, t: 0, kT: 0, bT: 0, at: false, no: 0, ses: -9, bas: -9, d0: 0, el: false, yT: null, yF: 0 }, eBas = { tur: '', ad: '', no: 0, x: 0, y: 0, z: 0 };
  function zipla(tur, x1, z1, T, H1, on, tas) {
    A.kendi = false; A.orta = -1; A.var = true; A.tur = tur; A.T = T; A.H = H1; A.on = on || 0; A.t = -A.on; A.x0 = S.x; A.z0 = S.z; A.y0 = S.y; A.x1 = x1; A.z1 = z1; A.y1 = tur === 'kutuk' || tur === 'mantar' ? S.y : zemin(x1, z1); A.tas = tas || null; A.kalkti = false;
    if (tur === 'mantar') tekOynat('sevin', T, 1); else { tekOynat(tur === 'iz' && KL.izbas ? 'izbas' : 'zipla', 0, 1); TEK.zip = true; }
  }
  /* çocuğun kendi zıplaması: hiçbir yerde ŞART değil (kütük, iz ve mantar kendiliğinden); keyif için. Kütüğün üstünden kendi atlarsa ya da suya konarsa başarı sayılır */
  /* final uçuşunda ve son karede her dokunuş bir sevinç: Feza kollarını kaldırır; 'sevincTik'i dinleyen anneler/yavrular karşılık verebilir */
  function sevincTik() { if (DR.t - ZP.seT < 1.1) return; ZP.seT = DR.t; KEYIF.t = Math.max(KEYIF.t, 1.6); if (IS.ad === 'zirve_gokyuzu') { if (ustOynat('sevin')) UST.sure = Math.min(UST.sure, 1.3); } else if (IS.ad === 'zirve_son' || B3) { if (!A.var) tekOynat('sevin', 1.3, 1); } eBas.tur = eBas.ad = IS.ad; eBas.no = ++ZP.no; eBas.x = S.x; eBas.y = S.y + 1; eBas.z = S.z; DV.olay('sevincTik', eBas); }
  /* anne taşımayı yarıda kestiyse (taşırken önüne balık düştü) Feza havada asılı kalmasın: bırakılır, KP ile usulca iner */
  function kapBirak() { if (DR.kap.kim === 'ptero') return true; var pa = DV.trex && DV.trex.A; if (pa && pa.hal && pa.hal !== 'kap') { DR.kap = null; return false; } return true; }
  function yanaDokundu(px) { return abs(px / sayfa.w * 2 - 1 - izle(S.x, S.yer + 0.6, S.z).x) > 0.3; } // Feza'nın ekrandaki yerinden ekranın %15'inden uzağa
  function binekDokun(dt) { if (ZP.bT > 0) ZP.bT -= dt; if (!BN.var || ZP.t <= 0) return; ZP.t = 0; if (ZP.bT > 0 || !DR.kontrol) return; ZP.bT = 2; KEYIF.t = Math.max(KEYIF.t, 1.2); eBas.tur = eBas.ad = BN.ad; eBas.x = S.x; eBas.y = S.y + 1; eBas.z = S.z; DV.olay('binekDokun', eBas); }
  function kendiZipla(dt, v0) {
    if (ZP.t <= 0) return; ZP.t -= dt; if (DR.t - ZP.sonZ < 1.1) return; // en sık ~1 sn'de bir
    if (A.var || !DR.kontrol || BN.var || GZ.var || DVL.var || KPR.var || (KOR && S.m > KORT - 7 && S.m < KORT + 3) || HK.don || HK.gidik > 0 || ((S.hizV < 0.8 || v0 <= 0) && !ZP.tus) || S.camurda || (DR.mod === 'gizlilik' && (!IKB || DR.agacDers || (DR.siginak && DR.golgeTur && DR.golgeTur.faz !== 'uzak'))) || (!IKI && S.m > NB - 5 && S.m < NS + 3) || (ICK && abs(S.m - ICK.m) < ICK.boy / 2 + 3) || (!IKB && (S.m > 566 && S.m < 640 || S.m > 742))) return;
    var it = sonrakiIz(); if (it && DR.mod === 'kesif' && it.m - S.m < 4) return;
    for (var mi = 0; mi < MANTAR.length; mi++) { var me_ = MANTAR[mi]; if (DR.t - (me_.son || -9) < 2.5 && Math.hypot(S.x - me_.x, S.z - me_.z) < (me_.r || 1.1) + 0.6) return; } // az önce sektiği mantarın dibinde şapkaya kafa atmaz
    ZP.t = 0; ZP.tus = false; ZP.sonZ = DR.t; var ok2 = onKutuk(3); if (ok2 && v0 > 0) kutukAtla(ok2, 0.66, 0.04); else zipla('kutuk', 0, 0, 0.62, 1.05, 0.05); A.kendi = true; A.asti = false; KEYIF.t = Math.max(KEYIF.t, 0.9); eBas.no = ++ZP.no; eBas.tur = 'zipla'; eBas.x = S.x; eBas.y = S.y; eBas.z = S.z; DV.olay('kendiZipla', eBas);
    if (O.kucakta && DR.t - ZP.ses > 4) { ZP.ses = DR.t; DV.olay('yavruSes', { tur: 'sevin' }); }
  }
  /* çocuğun KENDİ yaptığı iş (parmağı ekrandayken): Feza sevinir; ses/efekt 'basardi' dinler */
  function basardi(tur) { if (DR.t - ZP.bas < 2.5) return; ZP.bas = DR.t; KEYIF.t = 1.8; if (!A.var && !BN.var && !IS.ad) ustOynat('sevin'); eBas.tur = tur; eBas.x = S.x; eBas.y = S.y + 1; eBas.z = S.z; DV.olay('basardi', eBas); if (O.kucakta) DV.olay('yavruSes', { tur: 'sevin' }); }
  function serbestHava() { return A.tur === 'kutuk' || A.tur === 'mantar'; } // havada yön parmakta
  function ziplaAdim(h) {
    A.t += h;
    if (A.t > 0 && !A.kalkti) { A.kalkti = true; if (A.tur === 'kutuk') { A.y0 = S.y; A.x1 = S.x + S.vx * A.T; A.z1 = S.z + S.vz * A.T; A.y1 = zemin(A.x1, A.z1); } yerOlay('zipla'); S.suda = false; }
    var s = kis(A.t / A.T, 0, 1);
    if (!serbestHava() && A.t > 0) { var sp = A.tur === 'mantarA' ? kar(s, yum(0.22, 1, s), A.yak) : s; S.x = kar(A.x0, A.x1, sp); S.z = kar(A.z0, A.z1, sp) + (A.tur === 'davul' ? A.kav * 4 * sp * (1 - sp) : 0); S.vx = (A.x1 - A.x0) / A.T; S.vz = (A.z1 - A.z0) / A.T; S.m = -S.z; S.d = S.x - Y.egri(S.m); }
    if (A.kendi && A.t > 0 && !A.asti) for (var ki = 0; ki < KUTUK.length; ki++) if (abs(KUTUK[ki].m - S.m) < 0.3 && abs(S.x - KUTUK[ki].x) < KUTUK[ki].en + 0.4) A.asti = true;
    if (A.t >= A.T && A.tur === 'mantarA') { var em = A.man, yv = A.y1, hz = Math.max(S.hizV, 4); A.var = false; S.y = yv; S.vz = -hz; S.vx = 0; zipla('mantar', 0, 0, 1.1, 1.9, 0); A.t = 1e-3; A.y0 = yv; A.y1 = Y.yukseklik(S.x, S.z - 1.1 * hz); eMan.x = em.x; eMan.y = em.y; eMan.z = em.z; DV.olay('mantarZipla', eMan); KEYIF.t = 1.6; return; }
    if (A.t >= A.T && serbestHava()) { var ku_ = kutukUst(); if (ku_ > zemin(S.x, S.z) + 0.06) { var kd_ = A.kendi; A.var = false; S.y = ku_; S.hizV = Math.max(S.hizV, 2.5); if (S.vz > -2.5) S.vz = -2.5; zipla('kutuk', 0, 0, 0.42, 0.38, 0); A.t = 1e-3; A.kendi = kd_; A.asti = kd_; return; } } // tam kütüğün üstüne kondu: basıp öteye hoplar
    if (A.t >= A.T) {
      if (A.tur === 'mantar') { TEK.ad = ''; KEYIF.t = 0.8; }
      A.var = false; A.inT = 0; ustunde = A.tas; S.suda = A.tur === 'su'; S.yer = zemin(S.x, S.z); S.yFark = 0; S.y = S.yer; faz = 0.45; // sağ ayakla konar; klibin çıkışı koşu fazı 0.788
      if (A.tur === 'kaygir') { S.kayda = true; eKay.basla = true; DV.olay('kayma', eKay); }
      if (A.tur === 'iz') KEYIF.t = 0.7; // izBas olayını senaryo yayar
      yerOlay('in'); if (A.tur !== 'davul') adimOlay(); if (A.kendi && A.asti) basardi('kutuk'); if (A.tur === 'su') yerOlay('sicrat', 1);
    }
  }
  /* kütüğün üstünden gerçekten geçer: zıplarken ayak, kütüğün (kati 'kutuk') yüzeyinin altına inemez */
  /* ileriye de bakar: kütüğe alçalarak gelen zıplayış, ona varmadan yumuşakça yükselir */
  function kutukOn() { var en = kutukUst(0); if (S.vz < -1) for (var a = 0.15; a < 1.3; a += 0.15) en = Math.max(en, kutukUst(-a) - a * 0.95); return en; }
  function kutukUst(ileri) {
    if (!DV.kati) return -99; var pz = S.z + (ileri || 0), b = DV.kati.kova(pz), en = -99; for (var i = 0; i < b.length; i++) { var o = b[i]; if (o.tur !== 'kutuk' || o.kapali) continue; var R = (o.r || 0) + RF, dz = pz - (o.kap ? (o.z0 + o.z1) / 2 : o.z); if (abs(dz) >= R) continue;
      if (o.kap) { if (S.x < Math.min(o.x0, o.x1) - 0.3 || S.x > Math.max(o.x0, o.x1) + 0.3) continue; en = Math.max(en, (o.y0 + o.y1) / 2 + Math.sqrt(R * R - dz * dz) - RF); } else if (abs(S.x - o.x) < R) en = Math.max(en, o.y1); }
    return en;
  }
  function onKutuk(uz) { for (var i = 0; i < KUTUK.length; i++) { var e = KUTUK[i], u = e.m - S.m; if (u > -0.1 && u < uz && abs(S.x - e.x) < e.en + 0.5) return e; } return null; }
  function kutukAtla(e, T, on) { zipla('kutuk', 0, 0, T, 0.42 + e.r * 2, on); A.orta = e.m; }
  function kutukBak(v0) {
    if (A.var) return; var vm = -S.vz, yk = onKutuk(1.2); if (yk && v0 > 0 && vm < 2.2) { kutukAtla(yk, 0.66, 0.04); return; } if (vm < 0.8) return; // kütüğün dibinden de atlar
    for (var i = 0; i < KUTUK.length; i++) {
      var e = KUTUK[i], u = e.m - S.m; if (u > 5 || u < -0.25 || abs(S.x - e.x) > e.en + 0.5) continue;
      var T = kis(3.0 / vm, 0.5, 0.7), on = 0.12 * T / 0.48; if (u < vm * (T * 0.5 + on)) { kutukAtla(e, T, Math.max(0, Math.min(on, u / vm - T * 0.5))); if (kosuMu()) { S.carpT = 0.7; carpmaOlay(0.35); } return; } // ayağı kütüğe sürter: kısa tökezleme
    }
  }
  /* dev ayak izleri: yaklaşınca Feza izin tam ortasına hop diye zıplar */
  function sonrakiIz() { for (var i = 0; i < IZ.length; i++) if (!IZ[i].basildi && IZ[i].m > S.m + 0.2) return IZ[i]; return null; }
  function izBak() {
    if (A.var || S.hizV < 0.8 || DR.mod !== 'kesif') return; var e = sonrakiIz(); if (!e) return;
    var u = e.m - S.m; if (u > 2.1 || abs(S.d - e.d) > 2.8) return;
    e.basildi = true; zipla('iz', e.x, e.z, kis(u / Math.max(S.hizV, 3), 0.34, 0.52), 0.6);
  }
  function mantarBak() {
    var kz_ = A.var && A.kendi; if ((A.var && !(kz_ && A.t > A.T * 0.3)) || (S.hizV < 0.8 && !kz_)) return; // kendi zıplamasıyla da mantara konabilir
    for (var i = 0; i < MANTAR.length; i++) {
      var e = MANTAR[i], u = e.m - S.m; if (u > 2 || u < -0.6 || abs(S.d - e.d) > (e.r || 1.1) + 0.5 || DR.t - (e.son || -9) < 2.5) continue;
      e.son = DR.t; zipla('mantarA', e.x, e.z, kis(Math.max(u, 0.5) / Math.max(S.hizV, 3), 0.44, 0.52), 0.6); A.yak = 1 - yum(1.4, 2.2, Math.hypot(e.x - S.x, e.z - S.z)); A.y1 = Y.yukseklik(e.x, e.z) + 1.42 * (e.r || 1.1) / 1.14; A.man = e; A.kendi = false; return; // şapkanın tam üstüne konar
    }
  }
  /* nehir: taştan taşa. Dönen değer: hız çarpanı; hedef yan konumu nehirD'ye yazar */
  var nehirD = 0;
  function nehir(dH) {
    nehirD = dH; if (!TAS.length || S.m < NB - 15 || S.m > NS + 1) return 1;
    var son = null, u; for (var i = 0; i < TAS.length; i++) if (TAS[i].m > S.m + 1.1 && TAS[i] !== ustunde) { son = TAS[i]; break; }
    var ters = son && G.var && abs(G.d - son.d) > 4.4; // parmak ısrarla başka yerde: sığ suda koş
    if (S.m < NB) { // kıyı: ilk taşa doğru süz
      nehirD = kar(dH, son.d + kis(dH - son.d, -0.5, 0.5), yum(NB - 14, NB - 4, S.m));
      if (S.m > NB - 1.4 && !A.var) { if (abs(S.d - son.d) < 3.2) tasa(son, dH); else zipla('su', S.x + (son.d > S.d ? 0.6 : -0.6), S.z - 2, 0.4, 0.4); }
      return 1;
    }
    if (A.var) return 0.85;
    if (S.suda) {
      if (!son) { nehirD = kis(dH, -4.6, 4.6); return 0.66; }
      nehirD = ters ? kis(dH, -4.6, 4.6) : son.d; u = son.m - S.m;
      if (!ters && u < 3.3 && abs(S.d - son.d) < 1.9) tasa(son, dH);
      return 0.62;
    }
    if (ustunde && S.m > ustunde.m + 0.4) {
      if (!son) { var m1 = NS + 1.2; zipla('kiyi', Y.egri(m1) + kis(S.d, -2, 2), -m1, 0.5, 0.65); }
      else if (ters) zipla('su', S.x + (G.d > S.d ? 1.1 : -1.1), S.z - 2, 0.42, 0.5);
      else tasa(son, dH);
    } else if (!ustunde && S.m > NB + 0.5 && S.m < NS) S.suda = true;
    if (son && !ters) nehirD = kar(S.d, son.d, 0.4);
    return 0.85;
  }
  function tasa(s, dH) {
    var d = s.d + kis(dH - s.d, -0.5, 0.5) * (s.r / 1.5), m1 = s.m - 0.4, x1 = Y.egri(s.m) + d, u = Math.hypot(x1 - S.x, -m1 - S.z);
    zipla('tas', x1, -m1, kis(u / 6, 0.36, 0.56), 0.3 + u * 0.06, 0, s);
  }

  /* ---------- kovalamaca ---------- */
  function kosHedef() { // kare başına bir kez: yan hedef + yön yardımı
    var son = L(S.m + 4), i, u, n, c; yolBul();
    var dH = G.var ? kis(G.d, yolO - yolY, yolO + yolY) : yolO + kis(S.d - yolO, -yolY, yolY) * 0.85; dH = kis(dH, -son, son);
    var onden = DV.kamera && DV.kamera.on > 0.4 ? 1 : 0; // önden bakışta çocuk engeli geç görür: Feza kendisi hafifçe kaçar
    var gor = (6 + abs(S.hizV) * 1.4) * (1 + 0.5 * UY.k + 0.4 * onden), ml = Y.MEYVE;
    if (onden) for (i = 0; i < CAMUR.length; i++) { c = CAMUR[i]; u = c.m - S.m; if (u < -c.r || u > 13) continue; var cR = c.r + 0.35, cf = dH - c.d; if (abs(cf) < cR) dH = kar(dH, c.d + (S.d >= c.d ? cR : -cR), yum(13, 7, u)); }
    if (ml) for (i = 0; i < ml.length; i++) { c = ml[i]; u = c.m - S.m; if (u > 0.3 && u < 10) { if (abs(dH - c.d) < 1.5 + 1.8 * UY.k) dH = kar(dH, c.d, (0.38 + 0.25 * UY.k) * yum(8, 4, u)); break; } } // parmak o yöndeyse meyve dizisine doğru
    for (i = 0; i < MANTAR.length; i++) { c = MANTAR[i]; u = c.m - S.m; if (u > -0.5 && u < 13 + 6 * UY.k && DR.t - (c.son || -9) > 2.5 && abs(dH - c.d) < 2.6 + 1.8 * UY.k) dH = kar(dH, c.d, (0.5 + 0.25 * UY.k) * yum(13 + 6 * UY.k, 6, u)); } // mantar mıknatısı
    for (i = 0; i < GAYZER.length; i++) { c = GAYZER[i]; u = c.m - S.m; if (u > -0.5 && u < 13 && !(DR.t - (c.son || -99) < 6) && (!G.var || abs(dH - c.d) < 2.8)) { dH = kar(dH, c.d, (G.var ? 0.7 : 0.95) * yum(13, 5, u)); break; } } // fışkıran su mıknatısı
    for (n = 0; n < 2; n++) for (i = 0; i < DAIRE.length; i++) { // gövdeler: erkenden, yumuşakça yanından
      c = DAIRE[i]; u = c.m - S.m; if (u < -c.r - 0.3 || u > gor || c.gecit || (c.yumurta && O.kucakta)) continue;
      var R = c.r + RF + 0.45 + 0.3 * UY.k + 0.45 * onden, f = dH - c.d, w = yum(gor, gor * 0.55, u);
      var taraf = c.taraf || (abs(S.d - c.d) > 0.35 ? (S.d > c.d ? 1 : -1) : (f >= 0 ? 1 : -1));
      if (abs(f) < R) dH = kar(dH, c.d + taraf * R, w);
      else if (u < c.r + 1.4 && (S.d - c.d) * f < 0 && abs(S.d - c.d) < R + 0.4) dH = c.d + (S.d > c.d ? R : -R); // hedef temiz ama gövde arada
    }
    for (i = 0; i < GECIT.length; i++) { var g = GECIT[i]; u = g.m - S.m; if (u > -g.r - 0.5 && u < 17) { var b = Math.max(0.2, g.bosluk / 2 - 0.45); dH = kar(dH, kis(dH, g.d - b, g.d + b), yum(17, 7, u)); } }
    if (ICK && S.m > ICK.m - ICK.boy / 2 - 9 && S.m < ICK.m) dH = kis(dH, ICK.d - 0.6, ICK.d + 0.6);
    if (UY.gecis < 2) { var yk = kar(2.2, 9, yum(0.5, 2, UY.gecis)); dH = kis(dH, yolO - yk, yolO + yk); } // (3) sahneden çıkışta yolun ortasına yakın
    return kis(dH, -son, son);
  }
  function kosHiz() { var a = DR.an; if (B3) return a === 'yamac3' ? 5 : a === 'gayzer' ? 5.2 : 4.8; if (IKI) return a === 'yamac' ? 4.6 : a === 'kopru' ? 3.5 : a === 'dag' ? 5.6 : 4.8; return a === 'kacis2' || a === 'sonkosu' || a === 'kaydirak' ? 6.1 : a === 'yuva' ? 5 : 5.5; }
  var YANH = 5.6, YANA = 34; // yan hız üst sınırı (m/sn) ve ivmesi: 0'dan en yükseğe ~0,16 sn
  function yanSinir() { return UY.gecis < 0.5 ? 2 : YANH * YD.kat * kis(HS(), 0.8, 1.3); }
  function yanSur(h, hata, kat) { var iste = Math.min(abs(hata) * 8.5, Math.sqrt(50 * abs(hata)), yanSinir()) * (hata < 0 ? -1 : 1) * kat; S.yan += kis(iste - S.yan, -YANA * h, YANA * h); }
  /* (2) uyarlanan kolaylık: iyi gidene hız +%8; 20 sn içinde iki çarpma/takılma ya da uzun süre parmaksızsa hız -%15, yardım güçlü */
  var UY = { gecis: 9, oncekiK: false, vur: 0, vurT: -99, yardim: 0, temiz: 0, yok: 0, hiz: 1, k: 0 };
  function zorlandi() { UY.vur = DR.t - UY.vurT < 20 ? UY.vur + 1 : 1; UY.vurT = DR.t; UY.temiz = 0; if (UY.vur >= 2) { UY.yardim = 15; UY.vur = 0; } }
  function uyarla(dt) {
    var k = DR.kontrol && DR.basladi; if (k && !UY.oncekiK) UY.gecis = 0; UY.oncekiK = k; UY.gecis += dt;
    var kov = k && kosuMu(); if (kov) { UY.yok = G.var ? 0 : UY.yok + dt; if (G.var) UY.temiz += dt; else UY.temiz = 0; }
    if (UY.yardim > 0) UY.yardim -= dt;
    var zor = UY.yardim > 0 || UY.yok > 4;
    UY.hiz = yaklas(UY.hiz, zor ? 0.85 : UY.temiz > 10 ? 1.08 : 1, 1.2, dt); UY.k = yaklas(UY.k, zor ? 1 : 0, 1.5, dt);
    O.kolay = UY.k;
  }
  function carpmaOlay(guc) { eCar.guc = guc; DV.olay('carpma', eCar); } // trex_zeka arayı kapatır
  function cimen() { return yolY < 3 && abs(S.d - yolO) > 2.95; } // toprak yolun dışı: çimen yavaşlatır
  /* dokunmayan çocuk takılmasın (keşif, saklanma çayırı): 12 sn dokunuş yoksa Feza kendiliğinden parmak ucunda ilerler.
     Çayırda T. rex bakmazken sıradaki çalıya süzülüp saklanır, 8 sn sonra bir sonrakine; 45 sn'yi geçtiyse durmadan. Dokununca yönetim hemen çocukta. */
  var KN = { bos: 0, top: 0, git: false, bekle: 12, c: null };
  function kendiliginden(dt, mod) {
    var uygun = DR.kontrol && DR.basladi && (mod === 'kesif' || mod === 'gizlilik') && !IS.ad;
    if (!uygun || G.var) { KN.bos = 0; KN.git = false; KN.bekle = 12; if (!uygun) KN.top = 0; return false; }
    KN.bos += dt; KN.top += dt;
    if (B3) { if (KN.bos >= 3.5) KN.git = true; return KN.git; }
    if (IKI) { if (KN.bos >= (DR.an === 'veda' ? 7 : DR.an === 'magara' && S.m < 505 ? 0.5 : 3.5)) KN.git = true; /* kaplumbağadan inince beklemeden usulca yürür */ return KN.git && !(DR.siginak && DR.golgeTur && DR.golgeTur.faz !== 'uzak'); } // 2. bölüm: dokunmayan çocukta kendi yürür, gölge geçerken ağacın altında bekler
    var hk = DR.heykel; if (mod === 'gizlilik' && hk) { KN.c = null; KN.git = KN.bos >= 3 && hk.faz === 'yuru'; return KN.git; } // heykel oyunu: dokunmayan çocukta sırtı dönükken yürür
    if (!KN.git && KN.bos >= KN.bekle) { KN.git = true; KN.c = null; if (mod === 'gizlilik' && KN.top < 45) for (var i = 0; i < CALI.length; i++) if (CALI[i].m > S.m + 2) { KN.c = CALI[i]; break; } }
    if (!KN.git) return false;
    if (KN.c && S.m >= KN.c.m - 0.6) { KN.git = false; KN.bos = 0; KN.bekle = 8; return false; } // çalıya vardı: saklanır
    return !(mod === 'gizlilik' && DR.trex.bakiyor === true && KN.top < 55); // bakarken kıpırdamaz
  }
  /* geri koşu: bölüm başına, nehre ve T. rex'in burnuna 2,5 m kala kadar (orada yalnız durur) */
  function geriHiz(gaz) {
    var an = Y.an(DR.an), bas = an ? Math.max(2, an.m0 + 1) : 2;
    if (S.m <= bas || (kosuMu() && DR.trex.hal !== 'yok' && DR.trex.ara < 2.5) || (S.m > NB - 3 && S.m < NS + 3) || DR.mod === 'kayma') return 0;
    return 4 * gaz;
  }
  /* yıldız yardımı: 14 m kala biraz yavaşla; o yöne gidiliyorsa yan hız ×1,3 ve hafif mıknatıs; son 5 m'de 2,2 m içinden kesin alınır */
  var YD = { yakin: false, d: null, kat: 1 };
  function yildizYardim(dH, v0) {
    YD.yakin = false; YD.d = null; YD.kat = 1;
    var t = DV.meyve && DV.meyve.siradaki && DV.meyve.siradaki(); if (!t || t.alindi) return;
    var u = t.m - S.m; if (u > 14 || u < -3) return; var fark = t.d - S.d;
    YD.yakin = u > 0; if (ZP.yT !== t && u > 6) { ZP.yT = t; ZP.yF = abs(fark); }
    if ((dH - S.d) * fark > 0 && abs(dH - S.d) > 0.25) YD.kat = 1.3;
    if (abs(u) < 5 && abs(fark) < 2.2 && (v0 >= 0 || u < 0)) YD.d = t.d;
    else if (u > 0 && abs(dH - t.d) < 2.5) YD.d = kar(dH, t.d, 0.6 * yum(14, 5, u));
  }
  function kutukGeri() { // geri koşarken kütüğün üstünden de atlanır
    if (A.var || S.vz < 1) return;
    for (var i = 0; i < KUTUK.length; i++) { var e = KUTUK[i], u = S.m - e.m; if (u > 0 && u < 1.6 && abs(S.x - e.x) < e.en + 0.5) { zipla('kutuk', 0, 0, 0.6, 0.42 + e.r * 2, 0); return; } }
  }
  function adimKos(h, dH, v0) {
    if (A.var && !serbestHava() && A.t >= 0) { ziplaAdim(h); return; }
    var uc = A.var && A.tur === 'mantar';
    var kay = S.carpT > 0 ? kar(1, 0.72, kis(S.carpT / 0.5, 0, 1)) : 1, v = uc ? 8.3 : v0 * kay * (S.camurda && !A.var ? 0.65 : 1);
    S.hizV = yaklas(S.hizV, v, uc ? 12 : v > S.hizV ? (v0 && !G.var ? 2.4 : 6) : 7, h);
    var e = Y.egim(S.m), n = Math.hypot(1, e), tx = e / n, tz = -1 / n;
    yanSur(h, v0 || uc || G.var ? dH - S.d : 0, kis(0.6 + abs(S.hizV) / 4, 0, 1));
    S.vx = tx * S.hizV + S.yan; S.vz = yaklas(S.vz, tz * S.hizV, 14, h); if (A.var && A.orta > 0) { // zıplayışın tepesi hep kütüğün tam ortasına gelsin (yavaş koşarken de ayak kütüğe batmaz)
      var ok_ = A.T * 0.5 - A.t, hz = ok_ > 0.04 ? kis((A.orta + 0.04 - S.m) / ok_, 2.6, 7.5) : Math.max(3.1, -S.vz); S.vz = yaklas(S.vz, -hz, 18, h); if (A.t > 0) S.hizV = Math.max(S.hizV, 3.1);
    }
    if (!uc) carpis(true, tx, tz);
    S.x += S.vx * h; S.z += S.vz * h; if (S.carpT > 0) S.carpT -= h;
    if (v0 <= 0 || -S.z > S.ilM + 0.8 || -S.z < S.ilM - 3) { S.ilM = -S.z; S.ilT = 0; } else if ((S.ilT += h) > 1.2) { KT.yan = KT.yan ? -KT.yan : S.d > 0 ? -1 : 1; KT.yanT = 1.6; S.ilT = 0; zorlandi(); } // ilerleyemiyorsa öteki yandan dolanır
    sinir(h); katiIt(h, v0 > 0, tx, tz); korSinir(h); if (A.var) ziplaAdim(h);
  }
  /* gizlilik: parmak kalkınca yakındaki çalının içine usulca süzül (yalnız ileri/yana) */
  function caliyaCek(h) {
    if (A.var) return;
    for (var i = 0; i < CALI.length; i++) {
      var c = CALI[i], dx = c.x - S.x, dz = c.z - S.z, u = Math.hypot(dx, dz); if (u > c.r + 1.8 || u < c.r * 0.45) continue;
      var v = Math.min(1.4, (u - c.r * 0.45) * 1.6); S.x += dx / u * v * h; S.z += Math.min(0, dz / u * v) * h; sinir(h); return;
    }
  }
  function sinir(h) { // yumuşak kenar
    S.m = -S.z; var ek = Y.egri(S.m), s = L(S.m) + 0.15; S.d = S.x - ek;
    if (abs(S.d) > s) { S.d = yaklas(S.d, S.d > 0 ? s : -s, 9, h); S.d = kis(S.d, -s - 0.6, s + 0.6); S.x = ek + S.d; }
  }

  /* ---------- kütük içi ---------- */
  function kutukIcinde(pay) { return !!ICK && abs(S.m - ICK.m) < ICK.boy / 2 + pay && abs(S.d - ICK.d) < ICK.r + 0.4; }
  function adimEmekle(h) { // dev kütüğün içi: kendiliğinden ilerler, parmak hızlandırır
    var ic = kutukIcinde(1), v = ic ? (G.var ? 2.7 : 2.1) : 3.6;
    S.hizV = yaklas(S.hizV, v, 5, h); var e = Y.egim(S.m), n = Math.hypot(1, e), g = ic ? 0.45 : 1.4, dH = kis(G.var ? G.d : 0, -g, g);
    S.vx = yaklas(S.vx, e / n * S.hizV + kis((dH - S.d) * 2.5, -1.6, 1.6), 9, h); S.vz = yaklas(S.vz, -S.hizV / n, 9, h); S.x += S.vx * h; S.z += S.vz * h; sinir(h); katiIt(h, true, e / n, -1 / n);
    if (A.var) ziplaAdim(h);
  }

  /* ---------- kaydırak ---------- */
  function adimKay(h) {
    S.kv = yaklas(S.kv, B3 ? kar(5.2, 7.6, yum(460, 560, S.m)) : kar(4.8, 7.0, yum(576, 634, S.m)), 1.3, h); // bölüm ~14 sn (3. bölüm ~20 sn) sürsün
    var e = Y.egim(S.m), md = S.kv / Math.hypot(1, e), w = Math.min(Y.yariEn(S.m), B3 ? 4.6 : 2.6), eg = (Y.egri(S.m + 2) - 2 * Y.egri(S.m) + Y.egri(S.m - 2)) / 4;
    var iv = G.var ? kis((kis((kis(G.d, -w * 0.85, w * 0.85) - S.d) * 4, -YANH, YANH) - S.kdv) / h, -YANA, YANA) : kis(-eg * md * md * 0.8 - 6 * S.d - 1.5 * S.kdv, -YANA, YANA);
    S.kdv = kis(S.kdv + iv * h, -YANH, YANH); S.d += S.kdv * h; var en = w * 0.9; if (abs(S.d) > en) { S.d = S.d > 0 ? en : -en; S.kdv *= -0.25; }
    S.m += md * h; S.z = -S.m; S.x = Y.egri(S.m) + S.d; S.vx = e * md + S.kdv; S.vz = -md; S.hizV = S.kv; if (katiIt(h, true, e / Math.hypot(1, e), -1 / Math.hypot(1, e))) S.kdv *= 0.8;
  }

  /* ---------- 2. BÖLÜM: yaprakla süzülüş, asma köprü ---------- */
  var U = { var: false, y: 0, vy: 0, yat: 0, egim: 0, vuruk: 0, t: 0, h: 0 }, KP = { t: 0, y: 0, k: 0, y0: 0 }, HLK = Y.engel('halka'), eHalka = { no: 0, x: 0, y: 0, z: 0 };
  HLK.forEach(function (e) { e.d0 = e.d; e.h0 = e.h; e.gecti = false; });
  function halkaKur() { HLK.forEach(function (e) { e.d = e.d0; e.h = e.h0; e.x = Y.egri(e.m) + e.d; e.gecti = e.m < S.m; }); }
  function ucBasla() { U.var = true; U.y = S.y; U.vy = 1.2; U.yat = U.egim = U.vuruk = U.t = U.h = 0; S.hizV = Math.max(2, S.hizV); S.yan = 0; A.var = false; halkaKur(); yerOlay('zipla'); }
  function sonrakiHalka() { for (var i = 0; i < HLK.length; i++) if (!HLK[i].gecti) return HLK[i]; return null; }
  function adimUc(h) {
    U.t += h; U.vuruk = yaklas(U.vuruk, 0, 1.1, h);
    var son = 1 - yum(752, 780, S.m), e = sonrakiHalka(), u = e ? e.m - S.m : 99, dH = 0, hH = 0, p = OTO ? null : aktifParmak();
    if (OTO) { if (e) { dH = e.d; hH = e.h - Y.ucus(e.m); } if (COCUK) { dH = dH * 0.4 + B.d; hH = Math.sin(DR.t * 0.8) * 2.5; } }
    else if (G.var) { dH = p && G.ekran ? G.nx / 0.62 * 11 : G.d; if (p) hH = kis((0.46 - p.y / sayfa.h) / 0.26, -1, 1) * 3; if (TUS.ileri) hH = 3; else if (TUS.geri) hH = -3; }
    else if (e) dH = e.d * 0.35 * yum(26, 8, u);
    dH = kis(dH, -11, 11) * kar(0.35, 1, son); hH = kis(hH, -3, 3) * son;
    if (e && u < 14 && u > 0) { var k = yum(14, 5, u); if (abs(dH - e.d) < 5) dH = kar(dH, e.d, 0.65 * k); if (abs(hH + Y.ucus(e.m) - e.h) < 3) hH = kar(hH, e.h - Y.ucus(e.m), 0.65 * k); } // halka mıknatısı
    U.h = yaklas(U.h, hH, 2.2, h);
    S.hizV = yaklas(S.hizV, 5.3 + 1.6 * U.vuruk + kis(-U.vy * 0.12, -0.3, 0.5), 1.6, h);
    var iste = kis((dH - S.d) * 1.5, -7, 7); S.yan += kis(iste - S.yan, -13 * h, 13 * h);
    var eg = Y.egim(S.m), nn = Math.hypot(1, eg), dm = S.hizV / nn; S.m += dm * h; S.d = kis(S.d + S.yan * h, -11.5, 11.5); S.z = -S.m; S.x = Y.egri(S.m) + S.d; S.vx = eg * dm + S.yan; S.vz = -dm;
    var yH = Y.ucus(S.m) + U.h + 0.18 * Math.sin(U.t * 1.7) + 0.5 * U.vuruk, vH = kis((yH - U.y) * 2.4, -7, 5); U.vy = yaklas(U.vy, vH, 3.2, h); U.y += U.vy * h;
    var yr = Y.yukseklik(S.x, S.z) + 0.05; if (S.m < 770) yr += 1.2 * yum(584, 596, S.m); if (U.y < yr) { U.y = yaklas(U.y, yr, 9, h); U.vy = Math.max(U.vy, 0); }
    U.yat = yaklas(U.yat, kis(-S.yan * 0.085, -0.55, 0.55), 5, h); U.egim = yaklas(U.egim, kis(U.vy * 0.07, -0.4, 0.35), 5, h);
    if (!e) return;
    if (u < 13 && u > 0) { var kc = yum(13, 1.5, u) * 6 * h, fd = S.d - e.d, fh = U.y + 0.9 - e.h, uz = Math.hypot(fd, fh); if (uz > 1.2) { e.d += fd * kis(kc, 0, 1); e.h += fh * kis(kc, 0, 1); e.x = Y.egri(e.m) + e.d; } } // kaçan halka kendisi yaklaşır
    if (u <= 0) { e.gecti = true; U.vuruk = 1; KEYIF.t = 1.4; eHalka.no = e.no; eHalka.x = e.x; eHalka.y = e.h; eHalka.z = e.z; DV.olay('halka', eHalka); }
  }
  /* köprü: rüzgâr yana iter, tahtalar sallanır; ip korkuluk tutar (düşme yok). Dönen: istenen yan konum */
  var KR = { it: 0, t: 0, denge: 0 };
  DV.on('kanatRuzgar', function (v) { KR.t = v.sure || 1.2; KR.it = (v.yon || 1) * (v.guc || 0.7); });
  function koprude(dt, dH) {
    var ust = S.m > 292 && S.m < 346; if (KR.t > 0) KR.t -= dt; else KR.it = yaklas(KR.it, 0, 4, dt);
    var it = ust ? DR.kopru ? (DR.kopru.sal || 0) * 1.5 : KR.it * 1.4 : 0; KR.denge = yaklas(KR.denge, ust ? kis(abs(it) * 1.1 + abs(S.d) * 0.5 - 0.25, 0, 1) : 0, 5, dt); KR.yon = it;
    if (!ust) return dH; var s = L(S.m) * (A.var ? 0.6 : 0.8); return kis((G.var ? dH * 0.75 : 0) + it * (G.var ? 0.6 : 1.5), -s, s); // parmağı ortada tutan çocuk ortada kalabilir
  }
  /* gölgeden gölgeye: sıradaki dev ağacın gölgesine doğru hafif çekim (ilk ağaçta güçlü: ders) */
  var DEVA = Y.engel('devagac');
  function golgeyeCek(dH) {
    for (var i = 0; i < DEVA.length; i++) { var e = DEVA[i], u = e.m - S.m; if (u > 11 || u < -3.5) continue; var td = e.d + (e.d > 0 ? -1 : 1) * 3.1, f = dH - td; if (abs(f) > 7) return dH; return kar(dH, td, (G.var ? (i ? 0.12 : 0.45) : i ? 0.6 : 0.95) * yum(11, 5, u) * (1 - yum(-1.5, -3.5, u))); }
    return dH;
  }
  /* yaprak: iki elin tuttuğu yerde */
  var YP = { k: 0 };
  function yaprakKoy(dt, hal) {
    var y = DV.dunya2 && DV.dunya2.yaprak; if (!y) return; var a = IS.ad, uc = hal === 'suzul', tut = uc || (a === 'yaprak_atla' && IS.t > 1.1);
    if (tut) {
      YP.k = yaklas(YP.k, 1, uc ? 9 : 4, dt); grup.updateMatrixWorld(true);
      if (KEM.el_L && KEM.el_R) { KEM.el_L.getWorldPosition(vA); KEM.el_R.getWorldPosition(vB); vA.lerp(vB, 0.5); } else vA.set(S.x, S.y + 1.35, S.z);
      y.position.lerp(vA, uc ? 1 : yum(0, 0.97, YP.k)); y.rotation.order = 'YXZ'; y.rotation.set(-U.egim * 0.8 + 0.04 * Math.sin(DR.t * 2.3), S.yon, (uc ? U.yat * 1.15 : 0) + 0.05 * Math.sin(DR.t * 1.6));
    } else YP.k = 0; // öteki zaman yerini dunya2.js belirler (uçurum kenarında bekler, inişte uçup gider)
  }

  /* ---------- 3. BÖLÜM ---------- */
  /* fışkıran su: fokur 0,4 sn (yerinde yaylanır) → yükselir, tepede sevinçle bir tur döner, süzülerek ileri iner. d hep parmakta */
  var GZ = { var: false, t: 0, faz: 0, y: 0, don: 0, k: 0, e: null, H: 3.5 }, eGz = { no: 0, faz: '', x: 0, y: 0, z: 0 }, GF = 0.4, GT = 2.7, GID = { t: 0 };
  function gzOlay(f) { eGz.no = GZ.e.no; eGz.faz = f; eGz.x = GZ.e.x; eGz.y = GZ.e.y; eGz.z = GZ.e.z; DV.olay('gayzer', eGz); }
  function gayzerBak() {
    if (GZ.var || (A.var && !(A.kendi && A.t > A.T * 0.55)) || S.hizV < 0.8 || BN.var) return;
    for (var i = 0; i < GAYZER.length; i++) { var e = GAYZER[i], dx = S.x - e.x, dz = S.z - e.z, R = e.r * 0.8; if (dx * dx + dz * dz > R * R || DR.t - (e.son || -99) < 6) continue;
      e.son = DR.t; A.var = false; TEK.ad = ''; GZ.var = true; GZ.t = 0; GZ.faz = 0; GZ.y = 0; GZ.don = 0; GZ.k = 0; GZ.dus = Math.max(0, S.y - zemin(S.x, S.z)); GZ.d0 = GZ.dus; GZ.e = e; GZ.H = 3.3 + 0.12 * (e.no || 0); gzOlay('fokur'); return; }
  }
  function gayzerAdim(dt) {
    var e = GZ.e, t, s, dH; GZ.t += dt; t = GZ.t - GF; S.yan = 0; GZ.dus = GZ.d0 * (1 - Math.min(1, Math.pow(GZ.t / 0.25, 2))); /* zıplarken yakalandıysa suya iner */
    if (t < 0) { // suyun ortasına yerleşir
      var k = 1 - Math.exp(-9 * dt); S.x += (e.x - S.x) * k; S.z += (e.z - S.z) * k; S.hizV = yaklas(S.hizV, 0, 9, dt); S.vx = S.vz = 0; GZ.y = 0.05 * abs(Math.sin(GZ.t * 24)); S.m = -S.z; S.d = S.x - Y.egri(S.m); return;
    }
    if (!GZ.faz) { GZ.faz = 1; gzOlay('fisk'); yerOlay('zipla'); KEYIF.t = 3; }
    s = kis(t / GT, 0, 1); GZ.y = GZ.H * (s < 0.34 ? yum(0, 0.34, s) : s < 0.6 ? 1 + 0.03 * Math.sin((s - 0.34) / 0.26 * PI) : 1 - Math.pow((s - 0.6) / 0.4, 2) * (1.6 - 0.6 * (s - 0.6) / 0.4));
    GZ.k = Math.sin(PI * s); GZ.don = PI * 2 * yum(0.24, 0.72, s);
    var ileri = kar(0.25, 4.6, yum(0.42, 0.85, s)), eg = Y.egim(S.m), n = Math.hypot(1, eg); S.hizV = yaklas(S.hizV, ileri, 6, dt); yolBul();
    dH = G.var ? kis(G.d, -L(S.m), L(S.m)) : S.d; var yv = kis((dH - S.d) * 3, -3.4, 3.4) * yum(0.08, 0.4, s); S.vx = eg / n * S.hizV + yv; S.vz = -S.hizV / n; S.x += S.vx * dt; S.z += S.vz * dt; if (s > 0.6) carpis(false, 0, 0); sinir(dt); katiIt(dt, false, 0, 0); S.m = -S.z;
    if (s >= 1) { GZ.var = false; GZ.y = GZ.don = GZ.k = 0; A.inT = 0; faz = 0.45; yerOlay('in'); adimOlay(); yerOlay('sicrat', 1); gzOlay('bitti'); S.ilM = S.m; S.ilT = 0; }
  }
  /* davul taşları: davulTur olaylarıyla açılır. Dokunulan taşa / parmağın gösterdiği taşa zıplar, konunca çalar; yön tuşu komşu taşa, boşluk aynı taşta yeniden */
  var DVL = { var: false, no: -1, sira: null, i: 0, faz: '', bos: 0, son: -9, son2: -1, ara: false, bekleyen: -1, git: false, tur: 0, tusK: 0 }, eDv = { no: 0, kim: 'feza' };
  function davulTur(v) {
    if (!DAVUL.length) return; DVL.faz = v.faz; DVL.birlikte = !!v.birlikte; if (v.faz === 'dinle' && !v.birlikte) jest('kulak', 1.8); if (v.tur !== undefined) DVL.tur = v.tur; if (v.sira) DVL.sira = v.sira; if (v.faz === 'cal') { DVL.i = 0; DVL.bos = 0; }
    if (v.faz === 'bitti' && (v.son || DVL.tur >= 3)) { if (DVL.var) { DVL.var = false; DVL.git = false; if (DVL.no >= 0) { var m1 = Math.max(S.m + 2.6, 319.5), d1 = kis(S.d * 0.8, -4.4, 4.4); if (ustYuzey(Y.egri(m1) + d1, -m1) !== null) m1 = 321.2; zipla('kiyi', Y.egri(m1) + d1, -m1, 0.62, 0.75); } DVL.no = -1; } }
    else if (!DVL.var) { DVL.var = true; DVL.no = -1; DVL.git = true; DVL.bekleyen = -1; }
  }
  function davulaZipla(no) {
    var e = DAVUL[no]; if (!e || A.var) return false; DVL.bos = 0; DVL.git = false; DVL.son2 = -1;
    if (DVL.no >= 0 && abs(no - DVL.no) > 2) { DVL.son2 = no; no = DVL.no < no ? Math.floor((DVL.no + no) / 2) : Math.ceil((DVL.no + no) / 2); e = DAVUL[no]; } // uzaktaki taşa aradaki taştan
    var hz_ = e.z + 0.5, u = Math.hypot(e.x - S.x, hz_ - S.z); DVL.hedef = no; // davulun kameraya yakın yarısına konar, yay alçak ve öne kavisli: arkadaki babanın önünü kapatmaz; önce çömelip hedefe döner
    zipla('davul', e.x, hz_, u < 0.6 ? 0.42 : kis(0.36 + u * 0.072, 0.45, 1.05), u < 0.6 ? 0.34 : kis(0.1 * u, 0.34, 0.56) + 0.2 * Math.max(0, zemin(e.x, hz_) - S.y), u < 0.6 ? 0.08 : DVL.ara ? 0.17 : 0.2); A.kav = DVL.no >= 0 && u > 2 ? Math.min(0.75, u * 0.14) : 0; DVL.ara = false; return true;
  }
  function davulKondu() { S.vx = S.vz = S.hizV = 0; DVL.no = DVL.hedef; DVL.son = DR.t; if (DVL.son2 >= 0) { var ss_ = DVL.son2; DVL.ara = true; davulaZipla(ss_); return; } // ara taş: sessizce basıp geçer
    eDv.no = DAVUL[DVL.no].no; DV.olay('davul', eDv); KEYIF.t = Math.max(KEYIF.t, 0.9); if (DVL.faz === 'cal' && DVL.sira && DVL.sira[DVL.i] === eDv.no) DVL.i++; }
  function davulSec(px, py) { // ekranda dokunulan (yoksa sütunu en yakın) taş
    var k = DV.ctx.kamera, en = 1e9, iyi = -1; k.updateMatrixWorld();
    for (var i = 0; i < DAVUL.length; i++) { vA.set(DAVUL[i].x, DAVUL[i].y + 0.5, DAVUL[i].z).project(k); if (vA.z > 1) continue; var a = (vA.x * 0.5 + 0.5) * sayfa.w - px, b = ((0.5 - vA.y * 0.5) * sayfa.h - py) * 0.35, u = a * a + b * b; if (u < en) { en = u; iyi = i; } }
    return iyi;
  }
  function davulAdim(dt, n, h) {
    var i, orta = DAVUL[2] || DAVUL[0], tx = Y.egri(311.5), tz = -311.5, iste = -1; S.yan = 0;
    if (A.var) { if (Math.hypot(A.x1 - S.x, A.z1 - S.z) > 0.3) bakYon(A.x1, A.z1, 26, dt); for (i = 0; i < n && A.var; i++) ziplaAdim(h); if (!A.var) davulKondu(); return; }
    if (DVL.git && DVL.no < 0) { IS.x = tx; IS.z = tz; var var_ = true; for (i = 0; i < n; i++) var_ = yuru(h, Math.hypot(tx - S.x, tz - S.z) > 5 ? 4.6 : 3); if (S.hizV > 0.4) S.yon += DV.aciFark(S.yon, Math.atan2(S.vx, S.vz)) * (1 - Math.exp(-10 * dt)); if (var_) DVL.git = false; }
    else { for (i = 0; i < n; i++) dur(h); if (DVL.no < 0) bakYon(orta.x, orta.z, 5, dt); else { var kx = DR.trex; bakYon(kx.hal !== 'yok' && DVL.faz === 'cevap' ? kx.x : Y.egri(306), kx.hal !== 'yok' && DVL.faz === 'cevap' ? kx.z : -306, 5, dt); } }
    if (!DR.kontrol || DVL.faz === 'dinle') { DVL.dk = -1; if (ZP.t > 0) ZP.t = 0; DVL.pno = -1; if (!DR.kontrol) return; }
    if (DVL.faz === 'dinle') return;
    var p = OTO ? null : aktifParmak(), yx = (TUS.sag ? TY.sag : 0) - (TUS.sol ? TY.sol : 0);
    if (p && p.no !== DVL.pno) { DVL.pno = p.no; iste = davulSec(p.x, p.y); DVL.pi = iste; } // yeni dokunuş
    else if (p && p.oynadi) { i = davulSec(p.x, p.y); if (i !== DVL.pi) { DVL.pi = i; iste = i; } } // kaydırınca üstünden geçtiği taş
    else if (DVL.tap) { iste = davulSec(DVL.tapX, DVL.tapY); }
    DVL.tap = false; if (yx && !DVL.tusK) iste = kis(DVL.no < 0 ? 2 : DVL.no + yx, 0, DAVUL.length - 1); else if (ZP.t > 0 && ZP.tus) { iste = DVL.no < 0 ? 2 : DVL.no; ZP.tus = false; } DVL.tusK = yx; ZP.t = 0; if (iste >= 0) DVL.bekleyen = iste;
    if (DVL.faz === 'cevap' && (DVL.no >= 0 || DVL.bekleyen >= 0)) { i = (DVL.no >= 0 ? DVL.no : DVL.bekleyen) < 2 ? 0 : 4; /* baba ortadaki üç taşı kuyruğuyla çalıyor: Feza kibarca en yakın uç taşa geçer, orada zıplayıp eşlik eder */ if (DVL.no >= 0 && DVL.no !== i) { DVL.bekleyen = -1; davulaZipla(i); return; } if (DVL.bekleyen >= 0) DVL.bekleyen = i; } DVL.bos += dt; if (DVL.bekleyen >= 0 && DR.t - DVL.son > 0.2) { i = DVL.bekleyen; DVL.bekleyen = -1; davulaZipla(i); return; }
    if (DVL.faz === 'cal' && DVL.sira && DVL.i < DVL.sira.length && DVL.bos > (OTO ? 0.5 : DVL.i ? 2.2 : 3.5)) for (i = 0; i < DAVUL.length; i++) if (DAVUL[i].no === DVL.sira[DVL.i]) { davulaZipla(i); return; } // dokunmayan çocukta kendisi çalar
    if (DVL.birlikte && DVL.faz === 'cevap' && DVL.bos > 0.9) davulaZipla(DVL.no < 0 ? 4 : DVL.no < 2 ? 0 : 4); // hep birlikte: kendi uç taşında babayla birlikte çalar
  }
  /* KOR NEHRİ: Feza kora hiç giremez (korSinir). Köprü = yatan babanın sırtı: DV.stego.sirtYol {n, x[], y[], z[]} eğrisine bağlı yürür (KPR), yana sapmaz, düşmez */
  var KPR = { hop: false, var: false, yakin: false, s: 0, boy: 0, u: new Float64Array(96), ox: 0, oy: 0, oz: 0, k: 0, gx: 0, gz: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, v: 0 };
  function sirtYol() { var G_ = DV.stego, g = B3 && G_ && DR.trex.hal === 'kopru' && G_.hazir !== false && G_.sirtYol; return g && g.n > 2 && g.n <= 96 && isFinite(g.x[0] + g.z[g.n - 1] + g.y[0]) ? g : null; }
  function korda() { return !!KOR && (KPR.var || (S.m > KORT - 4 && S.m < KORT + 4)); }
  var KORT = Y.KOPRU ? Y.KOPRU.m : KOR ? (KOR.m0 + KOR.m1) / 2 : 634;
  function korEn(d) { return KOR.enF ? KOR.enF(d) : KOR.en; }
  function korKiyi(d, yan) { var o = KOR.dm ? KOR.dm(d) : KORT, en = korEn(d); return yan < 0 ? Math.min(o - en - 1.9, 630.5) : o + en + 0.8; }
  function korSinir(h) { // yakın kıyıda en çok 630.5, uzak kıyıda korun 0,8 m ötesi
    if (!KOR || KPR.var || BN.var || S.m < KORT - 9 || S.m > KORT + 9) return; var yan = S.m < KORT ? -1 : 1, b = korKiyi(S.d, yan); if ((b - S.m) * yan <= 0) return;
    S.m = b; S.z = -b; if (S.vz * yan > 0) S.vz = 0; S.d = S.x - Y.egri(S.m); S.hizV = Math.min(S.hizV, abs(S.vx) + 0.2);
  }
  function sinir3(v0) {
    if (!KOR) return v0; if (S.m > 846) return 0; if (S.m > KORT || S.m < KORT - 12) return v0; var g = sirtYol(), b = korKiyi(S.d, -1);
    if (g) return v0 ? Math.min(v0, S.m > -g.z[0] - 1.5 && abs(S.x - g.x[0]) > 0.35 ? 0.35 : 2.2) : 0; // önce kuyruğun ucuna hizalanır
    return v0 * yum(b - 0.1, b - 3.6, S.m);
  }
  function egriOlc(g) { KPR.u[0] = 0; for (var i = 1; i < g.n; i++) KPR.u[i] = KPR.u[i - 1] + Math.hypot(g.x[i] - g.x[i - 1], g.y[i] - g.y[i - 1], g.z[i] - g.z[i - 1]); KPR.boy = KPR.u[g.n - 1]; }
  function cr(a, i, n, t) { var p1 = a[i], p2 = a[i + 1], p0 = i ? a[i - 1] : 2 * p1 - p2, p3 = i + 2 < n ? a[i + 2] : 2 * p2 - p1, t2 = t * t; return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t2 * t); }
  function egriYer(g, s) { var i = 0, n = g.n; s = kis(s, 0, KPR.boy); while (i < n - 2 && KPR.u[i + 1] < s) i++; var t = (s - KPR.u[i]) / (KPR.u[i + 1] - KPR.u[i] || 1), u;
    KPR.x = cr(g.x, i, n, t); KPR.y = cr(g.y, i, n, t); KPR.z = cr(g.z, i, n, t); KPR.tx = g.x[i + 1] - g.x[i]; KPR.ty = g.y[i + 1] - g.y[i]; KPR.tz = g.z[i + 1] - g.z[i]; u = Math.hypot(KPR.tx, KPR.ty, KPR.tz) || 1; KPR.tx /= u; KPR.ty /= u; KPR.tz /= u; }
  function kopruBak() { // her karede bir kez: eğrinin başına vardıysa bağlanır
    var g = sirtYol(); KPR.yakin = false; if (!g) { if (KPR.var) kopruBirak(); return; } egriOlc(g); KPR.gx = g.x[0]; KPR.gz = g.z[0] + 0.05;
    if (KPR.var) return; var u = S.z - g.z[0], a = abs(S.x - g.x[0]); if (S.m > KORT) return; KPR.yakin = u < 2.2 && u > -1.5 && a < 1.4;
    if (u < 0.12 && a < 0.45 && !A.var && !BN.var && (DR.kontrol || IS.git)) { KPR.var = true; KPR.s = Math.max(0, -u); egriYer(g, KPR.s); KPR.ox = S.x - KPR.x; KPR.oy = S.y - KPR.y; KPR.oz = S.z - KPR.z; KPR.k = 1; KPR.v = abs(S.hizV); S.yan = 0; }
  }
  function kopruBirak() { KPR.var = false; KT.yumT = 1.2; S.yer = zemin(S.x, S.z); S.yFark = kis(S.y - S.yer, -0.8, 0); S.dus = Math.max(0, S.y - S.yer); S.dusV = S.dus > 0.15 ? -1.6 : 0; S.yan = 0; }
  function kopruYuru(dt, v0) { // eğri üstünde bir kare
    var g = sirtYol(); if (!g) return; KPR.v = yaklas(KPR.v, v0, 5, dt);
    var zs = (KPR.s - 0.6) / 1.9, hop_ = zs > 0 && zs < 1; if (hop_) { KPR.v = Math.max(KPR.v, 2.2); if (!KPR.hop) { KPR.hop = true; yerOlay('zipla'); } if (TEK.ad !== 'zipla') tekOynat('zipla', 9, 1); TEK.hiz = 0; TEK.t = kar(0.1, 0.62, zs); } // kuyruktaki son üç plakanın üstünden hop
    else if (KPR.hop) { KPR.hop = false; if (TEK.ad === 'zipla' && TEK.hiz === 0) { TEK.hiz = 1; TEK.sure = 0.75; TEK.t = 0.62; } A.inT = 0; yerOlay('in'); }
    KPR.s = Math.max(0, KPR.s + KPR.v * dt); KPR.k = Math.max(0, KPR.k - dt * 2.5); var k = KPR.k * KPR.k * (3 - 2 * KPR.k); egriYer(g, KPR.s);
    S.x = KPR.x + KPR.ox * k; S.z = KPR.z + KPR.oz * k; S.y = KPR.y + KPR.oy * k + 0.14 * abs(KPR.ty) * (1 - k) + (hop_ ? 1.8 * zs * (1 - zs) : 0); S.yer = S.y; S.yFark = 0; S.vx = KPR.tx * KPR.v; S.vz = KPR.tz * KPR.v; S.hizV = KPR.v; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.ilM = S.m; S.ilT = 0;
    if (KPR.s >= KPR.boy - 0.02) kopruBirak();
  }
  function kopruGecis() { // sahne yürüyüşü karşı kıyıya gidiyorsa: 1 önce kuyruğun ucuna, 2 sırtta
    if (KPR.var) return 2; var g = sirtYol(); return g && S.m < KORT && -IS.z > KORT ? 1 : 0;
  }
  function don3(e) { if (!e || !(e.x || e.z) || e.hal === 'yok') return; IS.bak = true; IS.bx = e.x; IS.bz = e.z; } // gövdesini de ona döner
  function babaBurun(v) { var T = DV.trex; if (T && T.burun && DR.trex.hal !== 'yok') { v.set(0, 0, 0); T.burun(v); if (v.x || v.z) return v; } return null; }
  var KU3 = { w: 0, h: 0 }; // yavruyu uzatma payı
  /* minik Stegosaurus kucakta: göğsün önünde yan yatık; uzatınca kollarla birlikte ileri gider (yavru3.js çağırır) */
  var KCK = { yon: -1.15, eg: -0.10, on: 0.30, yan: -0.09, y: -0.31, w: 0, bas: 0.05 }, kV = new THREE.Vector3(), kQ = new THREE.Quaternion(), kP = new THREE.Vector3();
  /* kucaktan yere bırakma ('yavru_birak'): çömelir, miniği önüne indirir, 'yavruYerde' yayar; sonra ellerini göğsünde birleştirir ve alkışlar */
  var BRK = { on: false, w: 0, x: 0, y: 0, z: 0, yon: 0, t: 0, el: 0, elH: 0, al: 0 }, bQ = new THREE.Quaternion(), eYerde = { x: 0, y: 0, z: 0, yon: 0 };
  function birakSahne(t) {
    var y = DR.yavru, var_ = y && (y.hal === 'kucak' || y.hal === 'kavus');
    if (birKez(0)) { BRK.on = var_; IS.git = false; IS.bak = false; if (var_) O.kucakta = true; BRK.yon = S.yon; BRK.x = S.x + 0.6 * Math.sin(S.yon); BRK.z = S.z + 0.6 * Math.cos(S.yon); BRK.y = zemin(BRK.x, BRK.z); }
    KU3.h = BRK.on && t < 1.7 ? 1 : 0; if (!BRK.on) t += 1.7; KEYIF.t = 0.5; if (t < 1.5) BRK.w = yum(0.2, 1.4, t);
    else if (BRK.on && birKez(1)) { BRK.w = 1; O.kucakta = false; eYerde.x = BRK.x; eYerde.y = BRK.y; eYerde.z = BRK.z; eYerde.yon = BRK.yon; DV.olay('yavruYerde', eYerde); }
    if (t > 1.6) { var baba = t > 4.5 && t < 6.1 && babaBurun(vC); if (baba) { IS.bak = true; IS.bx = vC.x; IS.bz = vC.z; } else if (y && (y.x || y.z)) { IS.bak = true; IS.bx = y.x; IS.bz = y.z; } }
    BRK.elH = t > 2.3 ? 1 : 0; BRK.al = (t > 3.6 && t < 4.6) || t > 6 ? 1 : 0; BRK.t = t; if (t > 3.6) KEYIF.t = 1; // 4,6–6: baba okşar, eller göğüste durur
  }
  function birakEl(dt) { // eller göğüste birleşik, sonra alkış
    BRK.el = yaklas(BRK.el, IS.ad === 'yavru_birak' && !BN.var && !O.kucakta ? BRK.elH : 0, 7, dt); if (BRK.el < 0.01 || !KEM.gogus) return; BRK.alw = yaklas(BRK.alw || 0, BRK.al, 8, dt); grup.updateMatrixWorld(true); KEM.gogus.getWorldPosition(kV);
    alkisPoz(BRK.el,BRK.alw,BRK.t);
  }
  function alkisPoz(w,al,t) {
    var a = 0.035 + al * 0.075 * (1 + Math.sin(t * 17)), sx = Math.sin(S.yon), sz = Math.cos(S.yon), y = 0.03 + 0.08 * al, on = 0.17 + 0.03 * al;
    kP.set(kV.x + sx * on - sz * a, kV.y + y, kV.z + sz * on + sx * a); kolUzan(KEM.kol_R, KEM.onkol_R, KEM.el_R, kP, -1, -0.7, 0, w);
    kP.set(kV.x + sx * on + sz * a, kV.y + y, kV.z + sz * on - sx * a); kolUzan(KEM.kol_L, KEM.onkol_L, KEM.el_L, kP, 1, -0.7, 0, w);
  }
  function stegoKucak(v, q) { // w 0: göğsünün önünde yan yatık, başı sağ omuzunun yanından dışa bakar (iki yüz de açık) · w 1: babasına doğru uzatılmış
    var g = KEM.gogus; if (!g || !grup) return false; grup.updateMatrixWorld(true); var w = KU3.w, m = grup.matrixWorld; g.getWorldPosition(v); v.x -= m.elements[12]; v.y -= m.elements[13]; v.z -= m.elements[14];
    var sx = Math.sin(S.yon), sz = Math.cos(S.yon), on = kar(KCK.on, 0.47, w) + 0.5 * w * (1 - w) /* uzatırken önce öne açılır, kol gövdesine girmez */, yan = KCK.yan * (1 - w); v.x = S.x + v.x * 0.6 + sx * on + sz * yan; v.z = S.z + v.z * 0.6 + sz * on - sx * yan; v.y = grup.position.y + v.y + kar(KCK.y, -0.16, w);
    if (BN.var) { v.x += grup.position.x - S.x; v.z += grup.position.z - S.z; }
    q.setFromAxisAngle(vA.set(0, 1, 0), S.yon + kar(KCK.yon, 0.4, w)).multiply(qB.setFromAxisAngle(vA.set(1, 0, 0), kar(KCK.eg, -0.1, w)));
    if (IS.ad === 'yavru_birak' && BRK.on) { var bw = BRK.w, bh = yum(0, 0.65, bw), by = yum(0.1, 1, bw); v.x = kar(v.x, BRK.x, bh); v.z = kar(v.z, BRK.z, bh); v.y = kar(v.y, BRK.y, by); q.slerp(bQ.setFromAxisAngle(vA.set(0, 1, 0), BRK.yon), bw); }
    return true;
  }
  /* iki kemikli kol: eli dünyadaki noktaya götürür; dirsek (px,py,pz) yönüne (gövde eksenleri) bükülür */
  function kolUzan(ust, alt, el, hedef, px, py, pz, w) {
    if (!ust || !alt || !el || w < 0.01) return; grup.updateMatrixWorld(true); ust.getWorldPosition(vA); alt.getWorldPosition(vB); el.getWorldPosition(vC); var l1 = vA.distanceTo(vB), l2 = vB.distanceTo(vC);
    vC.copy(hedef).sub(vA); qC.setFromRotationMatrix(grup.matrixWorld).invert(); vC.applyQuaternion(qC); var D = Math.max(0.05, vC.length()), x = vC.x / D, y = vC.y / D, z = vC.z / D; D = Math.min(D, (l1 + l2) * 0.985);
    var a = kis((l1 * l1 - l2 * l2 + D * D) / (2 * D), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = px * x + py * y + pz * z; px -= n * x; py -= n * y; pz -= n * z; n = Math.hypot(px, py, pz) || 1; px /= n; py /= n; pz /= n;
    var ux = x * a + px * h, uy = y * a + py * h, uz = z * a + pz * h; kolYonu(ust, alt, ux, uy, uz, w); kolYonu(alt, el, x * D - ux, y * D - uy, z * D - uz, w);
  }
  function kucakKol(dt) { // iki kol minik Stegosaurus'un gövdesini sarar: sol el poposunun altında, sağ el sırtında
    var y = DR.yavru, N = DV.yavru && DV.yavru.nesne, var_ = B3 && y && N && (y.hal === 'kucak' || y.hal === 'kavus') && stegoKucak(kV, kQ), u = var_ ? kV.distanceTo(N.position) : 9; if (IS.ad === 'yavru_birak' && BRK.w >= 1) u = 9; KCK.w = ANI ? (u < 0.5 ? 1 : 0) : yaklas(KCK.w, u < 0.55 ? 1 : 0, 9, dt); if (KCK.w < 0.01 || !var_) return;
    var o = N.scale.x, w = IS.ad === 'yavru_birak' ? Math.max(KU3.w, BRK.w) : KU3.w, s = 0.012 * Math.sin(DR.t * 3.1);
    kP.set(kar(0.16, -0.34, w) - 0.8 * w * (1 - w), kar(0.05, 0.13, w), kar(0.20, -0.02, w)).multiplyScalar(o).applyQuaternion(kQ).add(kV); kolUzan(KEM.kol_R, KEM.onkol_R, KEM.el_R, kP, -1, 0.25 + s, 0.35, KCK.w);
    kP.set(kar(0.18, 0.27, w), kar(0.05, 0.13, w), kar(-0.22, -0.02, w)).multiplyScalar(o).applyQuaternion(kQ).add(kV); kolUzan(KEM.kol_L, KEM.onkol_L, KEM.el_L, kP, 1, -0.5 - s, -0.1, KCK.w);
    if (KEM.bas && w < 0.99) kemikYat(KEM.bas, KCK.bas * (1 - w) * KCK.w);
  }
  /* küçük jestler: evet (baş sallar) · kulak (elini kulağına götürüp dinler) · goster (parmağıyla gösterir) · gidik (omuzları kıkır kıkır). Klibin üstüne biner */
  var JST = { ad: '', t: 0, sure: 1, w: 0 };
  function jest(ad, sure) { JST.ad = ad; JST.t = 0; JST.sure = sure || 1.4; }
  function jestler(dt) {
    if (!JST.ad) return; JST.t += dt; var t = JST.t, w = yum(0, 0.22, t) * (1 - yum(JST.sure - 0.25, JST.sure, t)), a = JST.ad; if (t >= JST.sure) { JST.ad = ''; return; } grup.updateMatrixWorld(true);
    if (a === 'evet') { if (KEM.bas) kemikCevir(KEM.bas, 0, w * (0.1 + 0.26 * Math.sin(t * 13))); if (KEM.boyun) kemikCevir(KEM.boyun, 0, w * 0.1 * Math.sin(t * 13 - 0.4)); }
    else if (a === 'kulak' && DV.bolum >= 4) {
      // Dinlemeye geçerken dirsek önce öne gelsin. Avucu bir anda tam zıt yöne çevirme.
      if(KEM.bas)kemikYat(KEM.bas,.20*w);
      if(KEM.gogus)kemikCevir(KEM.gogus,0,.10*w);
      kolYonu(KEM.kol_R,KEM.onkol_R,-.8,.12,.5,w);
      kolYonu(KEM.onkol_R,KEM.el_R,.06,.04,.98,yum(0,.72,w));
      kolYonu(KEM.onkol_R,KEM.el_R,.42,.95,-.12,yum(.28,1,w));
    }
    else if (a === 'kulak') { if (KEM.bas) kemikYat(KEM.bas, 0.2 * w); if (KEM.gogus) kemikCevir(KEM.gogus, 0, 0.1 * w); kolYonu(KEM.kol_R, KEM.onkol_R, -0.8, 0.12, 0.5, w); kolYonu(KEM.onkol_R, KEM.el_R, 0.42, 0.95, -0.12, w); }
    else if (a === 'goster') { if (abs(DV.aciFark(S.yon, Math.atan2(vC.x - S.x, vC.z - S.z))) < 2 || true) { kolYonu(KEM.kol_R, KEM.onkol_R, -0.18, 0.12 + 0.05 * Math.sin(t * 6), 1, w); kolYonu(KEM.onkol_R, KEM.el_R, 0.02, 0.2 + 0.05 * Math.sin(t * 6), 1, w); } }
    else if (a === 'gidik') { var g = w * Math.sin(t * 24); if (KEM.gogus) kemikCevir(KEM.gogus, 0.05 * g, 0.12 * w + 0.03 * g); if (KEM.bas) kemikYat(KEM.bas, w * (0.18 + 0.05 * g)); }
  }
  /* şaşırma: yürürken ayak kaymasın diye önce durur, oynar, sonra yoluna gider */
  var SAS = { ad: '', sure: 1 };
  function sasirt(ad, sure) { if (S.hizV < 0.3 || A.var || BN.var) tekOynat(ad, sure, 1); else { SAS.ad = ad; SAS.sure = sure; } }
  function sasDur() { if (!B3 || KPR.var) return false; if (SAS.ad) { if (S.hizV < 0.3) { tekOynat(SAS.ad, SAS.sure, 1); SAS.ad = ''; } return true; } return TEK.ad === 'sasir2' || TEK.ad === 'sasir'; }
  function sahne3(a, vardi) { // 3. bölümün sahnelerinde Feza'nın hareketleri
    var t = IS.t;
    var y = DR.yavru, T = DR.trex, iste = DV.yuz && DV.yuz.iste ? DV.yuz.iste : function () { };
    if (a === 'ptero_birak') { var pt_ = DV.dostlar && DV.dostlar.ptero; if (pt_ && t < 5.5 && Math.hypot(pt_.x - S.x, pt_.z - S.z) < 11) { IS.bak = true; IS.bx = kar(pt_.x, S.x, 0.15); IS.bz = pt_.z; } if (!DR.kap && t > 1.3 && birKez(0)) tekOynat('el_salla', 2.2, 1); KEYIF.t = 0.6; }
    else if (a === 'yavru_gor') { don3(y); if (t > 0.25 && birKez(1)) iste('merak', 1, 1); if (t > 1 && birKez(0)) { tekOynat('el_salla', 2.3, 1); KEYIF.t = 2.4; } }
    else if (a === 'yaprak_kay') { don3(y); if (t > 0.35 && birKez(0)) { sasirt(KL.sasir2 ? 'sasir2' : 'sasir', 1.3, 1); iste('sasirma', 1, 1.3); } if (t > 1.8) KEYIF.t = 0.5; if (t > 2.2 && birKez(1)) tekOynat('el_salla', 1.6, 1); }
    else if (a === 'plaka') { if (t > 1.2 && birKez(0)) sasirt(KL.sasir2 ? 'sasir2' : 'sasir', 1.4, 1); }
    else if (a === 'kokla') { don3(T); if (t > 0.5 && birKez(0)) iste('merak', 1, 2.2); if (t > 1.4 && birKez(1)) jest('kulak', 1.5); }
    else if (a === 'davul_kur') { if (vardi && t > 0.5 && birKez(0)) tekOynat('sevin', 1.2, 1); }
    else if (a === 'davul_bitir') { if (t < 0.9) KEYIF.t = 0.5; if (t > 1 && birKez(0)) { jest('kulak', 2.4); iste('merak', 1, 2.2); } if (t > 3.6 && birKez(1)) tekOynat('sevin', 1.4, 1); if (t > 3.6) KEYIF.t = 0.5; }
    else if (a === 'kor_bak') { don3(y); if (t > 0.4 && birKez(0)) { sasirt('sasir', 1.1, 1); iste('sasirma', 1, 1.2); } if (t > 1.9 && birKez(1)) { jest('goster', 1.6); iste('tedirgin', 0.8, 1.7); } }
    else if (a === 'baba_gel') { don3(T); if (vardi && t > 0.9 && birKez(0)) { sasirt(KL.sasir2 ? 'sasir2' : 'sasir', 1.4, 1); iste('sasirma', 0.9, 1.6); } if (t > 2.8 && birKez(1)) iste('tedirgin', 0.6, 2); }
    else if (a === 'bakisma') { don3(t < 2.3 || (t > 5 && t < 5.9) ? T : y); if (t > 0.3 && birKez(0)) iste('merak', 1, 2.6); if (t > 3.1 && birKez(1)) iste('sasirma', 0.9, 0.9); if (t > 4 && birKez(2)) { tekOynat('sevin', 1.7, 1); } if (t > 4) KEYIF.t = 0.5; }
    else if (a === 'uzan') { don3(t > 1.2 && t < 3.6 ? y : T); if (t > 2 && birKez(1)) iste('tedirgin', 0.9, 2.2); if (t > 5.1 && birKez(0)) { jest('evet', 1.5); iste('gulme', 1, 1.8); KEYIF.t = 1.8; } }
    else if (a === 'kopru') { if (T.hal !== 'yok') don3(T); if (t > 0.9 && birKez(0)) sasirt('sasir', 1.2, 1); if (t > 3) KEYIF.t = 0.5; }
    else if (a === 'kucak') { // taşın önünde kollarını açar; yavru kucağına hoplar, sarılır
      if (!O.kucakta) { don3(y); if (IS.yol === undefined) { IS.yol = 1; IS.kx = IS.x; IS.kz = IS.z; }
        if (IS.yol) { var ka = Math.atan2(S.x - y.x, S.z - y.z), kf = DV.aciFark(ka, Math.atan2(IS.kx - y.x, IS.kz - y.z)); if (abs(kf) < 0.6) { IS.x = IS.kx; IS.z = IS.kz; IS.yol = 0; } else { ka += kf > 0 ? 0.55 : -0.55; IS.x = y.x + 1.6 * Math.sin(ka); IS.z = y.z + 1.6 * Math.cos(ka); vardi = false; } } // taşın üstünden değil çevresinden
        YM.uzatG = vardi || (t > 0.9 && !IS.yol) ? 1 : 0; if (IS.vT === undefined && (vardi || t > (IS.yol ? 3.5 : 2.2))) IS.vT = t; if (IS.vT !== undefined && t > IS.vT + 0.75) { O.kucakta = true; YM.uzatG = 0; } KEYIF.t = 0.5; }
      else { if (IS.vT !== undefined && t > IS.vT + 1.45 && birKez(0) && KL.sevgi) tekOynat('sevgi', 1.7, 1); KEYIF.t = 0.6;
        if (KCK.w > 0.7 && birKez(1)) { var kd_ = DV.ctx.kamera.position, ka_ = S.yon + kis(DV.aciFark(S.yon, Math.atan2(kd_.x - S.x, kd_.z - S.z)), -0.3, 0.3); IS.bak = true; IS.bx = S.x + 4 * Math.sin(ka_); IS.bz = S.z + 4 * Math.cos(ka_); } } // yarım döner: sarılırken iki yüz de görünür
    }
    else if (a === 'kavusma') { // kucağındaki yavruyu babanın burnuna uzatır; baba onu da okşar, kıkırdar
      if (t < 0.1) O.kucakta = true; var bu = babaBurun(vC); if (bu) { IS.bak = true; IS.bx = vC.x; IS.bz = vC.z; } KU3.h = vardi && t > 0.7 && t < 4.3 ? 1 : 0; KEYIF.t = 0.6;
      if (t > 4.6 && birKez(0)) { iste('kahkaha', 1, 2); jest('gidik', 1.9); } if (t > 7 && birKez(1) && KL.sevgi) tekOynat('sevgi', 1.7, 1); }
    else if (a === 'yavru_birak') birakSahne(t);
    else if (a === 'baba_bin' || a === 'baba_in' || a === 'kum_atla') KEYIF.t = 1;
    else if (a === 'tikac_bak' || a === 'tikac_yuru') { if (a === 'tikac_bak') { if (vardi && t > 0.8 && birKez(0)) sasirt('sasir', 1.4, 1); if (t > 4 && birKez(1)) jest('goster', 1.8); } else KEYIF.t = 0.5; }
    else if (a === 'kuyruk' || a === 'kuyruk_hazir') KEYIF.t = 0.5; // her vuruşta 'tikac' dinleyicisi oynatır
    else if (a === 'patlama') { if (birKez(0)) sasirt(KL.sasir2 ? 'sasir2' : 'sasir', 1.8, 1); if (t > 2.6) KEYIF.t = 1; if (t > 2.6 && !TEK.ad && !A.var) sevincDizi(t); }
    else if (a === 'sevinc') { IS.git = false; var kc = DV.ctx.kamera.position; IS.bak = true; IS.bx = kc.x; IS.bz = kc.z; KEYIF.t = 1; iste('kahkaha', 1, 0.4); if (t > 0.15 && birKez(0)) tekOynat('sevin', 1.5, 1); } // yüz yakın: kocaman gülüş, alkış (yuz.js)
    else if (a === 'aileler') { KEYIF.t = 1; if (t > 1.2 && birKez(0)) tekOynat('el_salla', 2.4, 1); if (t > 5 && !TEK.ad && !A.var) sevincDizi(t); }
    else if (a === 'son3') { kameraya(); KEYIF.t = 1; if (t > 1 && !TEK.ad && !A.var && t % 5 < 3) tekOynat(birKez(0) || t % 10 < 5 ? 'el_salla' : 'sevin', 2.4, 1); }
    if (vardi && IS.sure && t > IS.sure) bildir();
  }
  /* patlamayı izlerken: zıplar, kollarını kaldırır, el sallar; araya kısa nefesler girer */
  function sevincDizi(t) { var i = Math.floor(t / 2.2); if (i === IS.sd) return; IS.sd = i; if (i % 3 === 0) { zipla('kutuk', 0, 0, 0.62, 0.55, 0.05); yerOlay('zipla'); } else if (i % 3 === 1) tekOynat('sevin', 1.9, 1); }
  function bakis3(a, hal) { // yavruya, babaya, yanardağa, yerdeki minik izlere
    var y = DR.yavru, T = DR.trex, K = Y.KRATER; if (a === 'klip' || a === 'son3' || a === 'aileler' || hal === 'gayzer' || hal === 'asili') return false;
    if (a === 'ptero_birak') { var pt_ = DV.dostlar && DV.dostlar.ptero; if (!pt_ || !(pt_.x || pt_.z) || IS.t > 7) return false; vC.set(pt_.x, pt_.y + 2.2, pt_.z); return true; }
    if (a === 'kavusma' && (y.x || y.z)) { if (IS.t > 3.4 && babaBurun(vC)) { vC.y += 0.3; return true; } vC.set(y.x, y.y + 0.3, y.z); return true; }
    if ((a === 'tikac_bak' || a === 'tikac_yuru' || a === 'patlama') && K) { if (!(DV.yanardag && DV.yanardag.agiz && DV.yanardag.agiz(vC) && isFinite(vC.y) && vC.y)) vC.set(Y.egri(K.m), 125, -K.m); if (a === 'patlama') vC.y += 6; return true; }
    if (a === 'yavru_gor' || a === 'yaprak_kay' || a === 'kor_bak' || a === 'kucak' || a === 'bakisma' || a === 'uzan' || a === 'baba_gel') { var bb = a === 'baba_gel' ? IS.t < 5 : a === 'bakisma' ? IS.t < 2.3 || (IS.t > 5 && IS.t < 5.9) : a === 'uzan' ? !(IS.t > 1.2 && IS.t < 3.6) : false; if (bb && T.hal !== 'yok') { if (!babaBurun(vC)) trexBas(vC); return true; } if (a === 'kucak' && KCK.w > 0.3) { vC.set(S.x + Math.sin(S.yon - 0.35) * 1.6, S.y + 1.0, S.z + Math.cos(S.yon - 0.35) * 1.6); return true; } if (y.x || y.z) { vC.set(y.x, y.y + 0.35, y.z); return true; } return false; }
    if (a === 'sevinc') return false;
    if (a === 'kokla' && T.hal !== 'yok') { trexBas(vC); return true; }
    if ((a === 'plaka' || a === 'kopru' || a === 'kuyruk' || a === 'kuyruk_hazir' || a === 'davul_bitir') && T.hal !== 'yok') { trexBas(vC); return true; }
    if (a) return false;
    if (HIK.t > 0 && K && DR.mod !== 'kovalamaca') { if (!(DV.yanardag && DV.yanardag.agiz && DV.yanardag.agiz(vC) && isFinite(vC.y) && vC.y)) vC.set(Y.egri(K.m), 110, -K.m); return true; } // "hık!": başını yanardağa kaldırır
    if (DVL.var && DVL.faz === 'cevap' && T.hal !== 'yok') { trexBas(vC); return true; }
    if (DR.mod === 'kesif' && !DVL.var) {
      if ((y.x || y.z) && y.hal !== 'yok' && Math.hypot(y.x - S.x, y.z - S.z) < 12) { vC.set(y.x, y.y + 0.3, y.z); return true; }
      if (DR.an === 'sabah' && (DR.t % 5) < 2.4) { vC.set(S.x + Math.sin(S.yon) * 1.8, S.y + 0.02, S.z + Math.cos(S.yon) * 1.8); return true; } // yerdeki minik izler
    }
    return false;
  }
  var HIK = { t: 0 }, vQ = null, vEu = null;
  /* kara kumdaki dev yaprak: kaydırağın başında bekler, Feza konunca altına yapışır, inişte biraz daha kayıp kumda kalır */
  var KY3 = { hal: 'bekle', k: 0, v: 0, m: 0, d: 0, b: 1 }, KYM = 459.6; KY3.kal = 0; KY3.yan = 0;
  /* yaprağın tabanı (boy -1,1..0,66 · en ±0,55 m) kumun eğimine tam yatar; hâlâ taşan kum tepesi varsa yaprak o kadar kalkar: içinden kum çıkmaz */
  var YN = [[0, 0.66], [0, 0.3], [0, 0], [0, -0.4], [0, -0.8], [0, -1.12], [0.42, 0.4], [-0.42, 0.4], [0.58, 0], [-0.58, 0], [0.56, -0.4], [-0.56, -0.4], [0.38, -0.8], [-0.38, -0.8]];
  function yerelH(x, z) { var c = Math.cos(S.yon), q = Math.sin(S.yon); return Y.yukseklik(S.x + x * c + z * q, S.z - x * q + z * c); }
  function yaprakOtur(dt) {
    var H = yerelH, i, k = dt > 0 && !ANI ? 1 - Math.exp(-16 * dt) : 1, en = 0;
    egPit += (-Math.atan((H(0, 0.66) - H(0, -1.1)) / 1.76) - egPit) * k; KY3.yan += (kis(-S.kdv * 0.035, -0.13, 0.13) - KY3.yan) * k * 0.6; yat += (Math.atan((H(0.55, -0.2) - H(-0.55, -0.2)) / 1.1) + KY3.yan - yat) * k;
    vQ.setFromEuler(vEu.set(egPit, S.yon, yat, 'YXZ')); for (i = 0; i < YN.length; i++) { vA.set(YN[i][0], 0, YN[i][1]).applyQuaternion(vQ); en = Math.max(en, Y.yukseklik(S.x + vA.x, S.z + vA.z) - S.yer - vA.y); }
    KY3.kal = Math.max(en + 0.035, yaklas(KY3.kal, en + 0.035, 10, dt));
  }
  function yaprak3(dt) {
    var y = DV.dunya3 && DV.dunya3.kumYaprak; if (!y) return; var gor = S.m > 380 && S.m < 640; if (y.visible !== gor) y.visible = gor; if (!gor) { KY3.hal = S.m < 420 ? 'bekle' : 'son'; KY3.k = 0; return; }
    y.rotation.order = 'YXZ';
    if (S.kayda) { KY3.hal = 'kay'; KY3.k = dt > 0 ? yaklas(KY3.k, 1, 16, dt) : 1; vA.set(S.x, S.y + KY3.kal, S.z); if (KY3.k > 0.97) y.position.copy(vA); else y.position.lerp(vA, KY3.k); y.rotation.set(egPit, S.yon, yat); KY3.m = S.m; KY3.d = S.d; KY3.v = S.kv; return; }
    if (KY3.hal === 'kay') KY3.hal = 'son';
    if (KY3.hal === 'bekle') { if (S.m > 470) { KY3.hal = 'son'; KY3.v = 0; KY3.m = 600; } else { KY3.m = KYM; KY3.d = 0; } }
    else if (KY3.v > 0.05) { KY3.v = yaklas(KY3.v, 0, 2.2, dt); KY3.m += KY3.v * dt; }
    KY3.k = 0; var x = Y.egri(KY3.m) + KY3.d, z = -KY3.m, h0 = Y.yukseklik(x, z), e = 0.6; y.position.set(x, h0 + 0.05, z);
    y.rotation.set(Math.atan((Y.yukseklik(x, z + e) - Y.yukseklik(x, z - e)) / (2 * e)), Y.yon(KY3.m), 0);
  }

  /* ---------- sahne işleri ---------- */
  var IS = { ad: '', t: 0, faz: 0, git: false, x: 0, z: 0, bak: false, bx: 0, bz: 0, sure: 0, bildi: false, m0: 0, d0: 0, m1: 0, d1: 0 };
  var KEYIF = { t: 0 }, BSL = { t: 2.5 };
  function bildir() { if (!IS.bildi) { IS.bildi = true; DV.olay('sahneBitti', { ad: IS.ad, kim: 'oyuncu' }); } }
  function istek(v) {
    var ad = v.ad, f = v.feza;
    if (ad === 'hapsirik') {
      if (IS.ad === 'hapsirik') return;
      if (S.kayda || DR.mod === 'kayma' || (A.var && A.tur === 'kaygir')) { DV.olay('sahneBitti', { ad: ad, kim: 'oyuncu' }); DV.olay('kalkti'); return; }
      yuvarlanBasla(); return;
    }
    if (ad === 'zirve_in' && IKI && f) { IS.ad = ad; IS.t = 0; IS.faz = IS.kez = 0; IS.sure = 99; IS.bildi = true; IS.vT = undefined; IS.git = !BN.var; IS.bak = true; IS.x = f.x; IS.z = f.z; var kz_ = DV.ctx.kamera.position; IS.bx = kz_.x; IS.bz = kz_.z; ZIN.t = 0; YR.u = 99; YR.uT = YR.yan = 0; return; } // annenin sırtından iner; süresiyle biter
    if (BN.var || ad === 'kap') { DV.olay('sahneBitti', { ad: ad, kim: 'oyuncu' }); return; }
    if (ad === 'atlama' || IS.ad === 'hapsirik' || (!f && !KL[ad] && ad !== 'yavru_birak' && ad !== 'yuva_birak')) return; // atlama: hareket kesilmez
    if (ad === 'yuva_son' && f) isinla(-f.z, f.x - Y.egri(-f.z)); // kamera keser: aynı karede yerinde
    if (A.var && (v.isin || SARIL[ad] || ad === 'yuva_son' || (A.t < 0 && serbestHava()))) { if (!serbestHava()) { S.x = A.x1; S.z = A.z1; } if (!v.isin && A.t > 0) { S.dus = Math.max(0, S.y - zemin(S.x, S.z)); S.dusV = 0; } A.var = false; if (TEK.zip) TEK.ad = ''; } G.var = false; // havadaysa sahne, zıplayış bitince başlar (yere ışınlanma yok)
    IS.ad = ad; IS.t = 0; IS.faz = 0; IS.kez = 0; IS.sure = v.sure || 0; YR.u = 99; YR.uT = 0; YR.yan = 0; IS.bildi = false; IS.git = !!f; IS.bak = false; IS.vT = undefined; IS.yol = undefined; KU3.h = 0; YM.uzatG = 0; SAS.ad = ''; BRK.w = BRK.elH = BRK.t = 0; BRK.on = false;
    if (f) { IS.x = f.x; IS.z = f.z; if (f.bakX !== undefined) { IS.bak = true; IS.bx = f.bakX; IS.bz = f.bakZ; } }
    if (ad === 'kucak' && f && v.yavru) { var kx = f.x - v.yavru.x, kz = f.z - v.yavru.z, ku = Math.hypot(kx, kz) || 1, kr = Math.max(ku, 1.28); IS.x = v.yavru.x + kx / ku * kr; IS.z = v.yavru.z + kz / ku * kr; } // taşın kenarına basmadan, kol boyu ötede
    if (SARIL[ad]) { IS.git = false; IS.bak = true; yavruNokta(); TEK.ad = ''; IS.sarildi = false; }
    else if (ad === 'yumurta_catla') { YM.tikT = YM.cik = -9; TEK.ad = ''; }
    else if (TEK.ad && !TEK.zip) TEK.ad = '';
    if (ad === 'yuva_birak') { IS.git = false; IS.bak = false; IS.px = v.yavru ? v.yavru.x : S.x + 0.6 * Math.cos(S.yon); IS.pz = v.yavru ? v.yavru.z : S.z - 0.6 * Math.sin(S.yon); IS.kol = 0; }
    if (ad === 'yuva_son') { IS.faz = 1; KEYIF.t = 0; EL.ag = null; O.kucakta = true; IS.bak = false; kameraya(); O.hal = 'dur'; yaz(); ANI = 4; canlandir(0, 'dur'); } // son kare: yavru kucakta, yüzler bize
  }
  function oksuyor() { return IS.ad === 'yuva_oksa' && IS.faz > 0; }
  function kameraya() { var k = DV.ctx.kamera.position; S.yon = Math.atan2(k.x - S.x, k.z - S.z) + 0.12; }
  function yavruNokta() { var y = DR.yavru; if (y.x || y.z) { IS.bx = y.x; IS.bz = y.z; } else if (YUMURTA) { IS.bx = YUMURTA.x; IS.bz = YUMURTA.z; } }
  function temizMi(m1, d1) {
    if (abs(d1) > L(m1)) return false; var i, e;
    for (i = 0; i < KUTUK.length; i++) { e = KUTUK[i]; if (e.m > S.m - 0.3 && e.m < m1 + 2.6) return false; }
    if (m1 > NB - 5 && S.m < NS) return false;
    for (i = 0; i < DAIRE.length; i++) { e = DAIRE[i]; var R = e.r + RF + 0.3, a = kis((e.m - S.m) / (m1 - S.m), 0, 1), mm = kar(S.m, m1, a), dd = kar(S.d, d1, a); if (Math.hypot(mm - e.m, dd - e.d) < R) return false; if (e.m > m1 && e.m < m1 + 4 && abs(d1 - e.d) < R) return false; }
    return true;
  }
  function yuvarlanBasla() {
    IS.ad = 'hapsirik'; IS.t = 0; IS.faz = 0; IS.bildi = false; IS.m0 = S.m; IS.d0 = S.d; A.var = false; S.carpT = 0; S.suda = false; TEK.ad = ''; var var_ = false;
    var ust = S.m < 338 ? 341 : S.m < 343 ? 345 : S.m < 446 ? 449 : S.m < 569 ? 572 : S.m < 576 ? 575.5 : S.m < 735 ? 738 : 748; // bölüm sınırına yakınken öteye geçir: yerinde sayma olmasın
    for (var D = 9; D >= 2 && !var_; D -= 0.5) for (var k = 0; k <= 12 && !var_; k++) { var d1 = S.d + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.6, m1 = S.m + D; if (m1 <= ust && temizMi(m1, d1)) { IS.m1 = m1; IS.d1 = d1; var_ = true; } }
    if (!var_) { IS.m1 = S.m + 1.2; IS.d1 = S.d * 0.8;
      for (var c = 0; c < DAIRE.length; c++) { var g = DAIRE[c], gm = IS.m1 - g.m, gd = IS.d1 - g.d, gu = Math.hypot(gm, gd), gR = g.r + RF + 0.1; if (gu < gR) { if (gu < 0.01) { gd = 1; gu = 1; } IS.m1 = g.m + gm / gu * gR; IS.d1 = g.d + gd / gu * gR; } }
      if (S.m > NB - 6 && S.m < NS) { var iyi = null; for (var i = 0; i < TAS.length; i++) if (TAS[i].m > S.m + 0.5 && TAS[i].m < S.m + 9) iyi = TAS[i]; if (iyi) { IS.m1 = iyi.m; IS.d1 = iyi.d; } else IS.m1 = NS + 2; } }
    IS.tut = true; TEK.ad = ''; UY.yardim = 15; UY.temiz = 0; DV.olay('yakalandi');
  }
  function yuru(h, hiz) { // betikli yürüyüş; vardıysa true
    var hx = IS.x, hz = IS.z, kg = kopruGecis(); if (kg === 2) return false; if (kg === 1) { hx = KPR.gx; hz = KPR.gz; }
    if (DV.kati) { DV.kati.it(hx, S.yer, hz, RF + 0.05, BOY, KT.v, katiHaric()); if (KT.v.n) { hx = KT.v.x; hz = KT.v.z; } } // gideceği yer doluysa hemen yanı
    var dx = hx - S.x, dz = hz - S.z, u = Math.hypot(dx, dz), v = Math.min(hiz, u * 3 + 0.3); if (u < 0.12) { dur(h); return kg !== 1; }
    if (u > YR.u - 0.02) { if ((YR.uT += h) > 1.4) { YR.uT = 0; YR.u = u; if (u < 0.7) { dur(h); return true; } YR.yan = YR.yan ? -YR.yan : 1; } } else { YR.u = u; YR.uT = 0; } if (u > YR.u + 1.5) YR.u = u;
    if (YR.t < DR.t - 0.2) { YR.x = dx / u; YR.z = dz / u; YR.yan = 0; } if (u > 0.5) yuruYon(dx, dz, u); else { YR.x = dx / u; YR.z = dz / u; YR.t = DR.t; } var yn = Math.hypot(YR.x, YR.z) || 1;
    S.hizV = yaklas(S.hizV, v, 6, h); v = Math.min(S.hizV, u / h); S.vx = yaklas(S.vx, YR.x / yn * v, 12, h); S.vz = yaklas(S.vz, YR.z / yn * v, 12, h); S.x += S.vx * h; S.z += S.vz * h; S.m = -S.z; S.d = S.x - Y.egri(S.m); katiIt(h, false, 0, 0); korSinir(h); return false;
  }
  function dur(h) { S.vx = yaklas(S.vx, 0, 8, h); S.vz = yaklas(S.vz, 0, 8, h); S.x += S.vx * h; S.z += S.vz * h; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.hizV = Math.hypot(S.vx, S.vz); katiIt(h, false, 0, 0); }
  function bakYon(x, z, k, dt) { S.yon += DV.aciFark(S.yon, Math.atan2(x - S.x, z - S.z)) * (1 - Math.exp(-k * dt)); }
  function trexBas(v) { var b = DR.trex.bas; if (b && b.x !== undefined && (b.x || b.z)) return v.set(b.x, b.y, b.z); return v.set(DR.trex.x, DR.trex.y + 3.6, DR.trex.z); }
  function isAdim(dt, n, h) {
    IS.t += dt; var a = IS.ad, i, vardi = true;
    if (A.var && a !== 'hapsirik') { for (i = 0; i < n && A.var; i++) { if (serbestHava()) { S.vx = yaklas(S.vx, 0, 1.5, h); S.vz = yaklas(S.vz, 0, 1.5, h); S.x += S.vx * h; S.z += S.vz * h; S.m = -S.z; S.d = S.x - Y.egri(S.m); } ziplaAdim(h); } S.hizV = Math.hypot(S.vx, S.vz); return; }
    if (a === 'hapsirik') { // rüzgâr savurur: 0,2'de havalanır, 0,8'de oturur, biraz kayar
      var s = kis((IS.t - 1.45) / 0.8, 0, 1), em = S.m; S.m = kar(IS.m0, IS.m1, 1 - (1 - s) * (1 - s)); S.d = kar(IS.d0, IS.d1, yum(0, 1, s)); S.z = -S.m; S.x = Y.egri(S.m) + S.d; S.hizV = dt > 0 ? (S.m - em) / dt : 0; S.vx = 0; S.vz = -S.hizV;
      S.yon += DV.aciFark(S.yon, Y.yon(S.m)) * (1 - Math.exp(-10 * dt)); KEYIF.t = 0.9;
      if (IS.t > 1.45 && IS.tut) { IS.tut = false; tekOynat('yuvarlan', 0, 1.4); }
      if (IS.t > 2.45 && IS.faz === 0) { IS.faz = 1; S.hizV = 0; tekOynat('kalk', 0, 1.8); }
      if (IS.t >= 2.95) { ustunde = icinde(TAS, S.x, S.z, 1); S.hizV = 1.5; S.vx = 0; S.vz = -1.5; bildir(); IS.ad = ''; DV.olay('kalkti'); }
      return;
    }
    if (SARIL[a] && IS.t < 0.6) { // yavru zıplayacak: yarım adım ötede çömelip ellerini uzatır
      yavruNokta(); var dx = S.x - IS.bx, dz = S.z - IS.bz, u = Math.hypot(dx, dz); if (u > 0.01 && u < 3) { var g = (u - 0.55) * (1 - Math.exp(-7 * dt)); S.x -= dx / u * g; S.z -= dz / u * g; S.m = -S.z; S.d = S.x - Y.egri(S.m); }
    }
    if (a === 'yuva_kucak' && !IKB) { var be_ = burunEks(); if (be_) { var bs_ = (S.x - be_.u.x) * be_.fx + (S.z - be_.u.z) * be_.fz; if (bs_ < 0.72 && bs_ > -1.5) { bs_ = (0.72 - bs_) * (1 - Math.exp(-4 * dt)); S.x += be_.fx * bs_; S.z += be_.fz * bs_; S.m = -S.z; S.d = S.x - Y.egri(S.m); } } } // sarılırken sırtı annenin burnuna girmez
    if (IS.git) { var uz = Math.hypot(IS.x - S.x, IS.z - S.z), hz = IS.faz || korda() ? 2 : uz > 5 ? 5 : uz > 2 ? 3.4 : 2; if (KPR.var) { kopruYuru(dt, Math.min(hz, 2)); vardi = false; } else if (sasDur()) { for (i = 0; i < n; i++) dur(h); YR.uT = 0; vardi = false; } else for (i = 0; i < n; i++) vardi = yuru(h, hz); if (vardi && !IS.faz) IS.faz = 1; } else for (i = 0; i < n; i++) dur(h);
    if (a === 'yuva_son') { kameraya(); KEYIF.t = IS.t % 5 < 2 ? 0.3 : 0; }
    else if (a === 'yuva_birak') { var ky_ = DV.ctx.kamera.position; bakYonu(Math.atan2(ky_.x - S.x, ky_.z - S.z) + 0.12, dt); if (IS.t > 0.35) O.kucakta = false; if (IS.t > 1.4) { KEYIF.t = 1; if (birKez(0)) tekOynat('sevin', 1.6, 1); } if (IS.sure && IS.t > IS.sure) bildir(); }
    else if (a === 'yuva_oksa' && IS.faz && sarilYuru(dt)) IS.git = false;
    else if (IS.bak && (vardi || IS.t > 6) && !(SARIL[a] && IS.t > 1.1)) bakYon(IS.bx, IS.bz, SARIL[a] ? 10 : 6, dt);
    else if (S.hizV > 0.3) S.yon += DV.aciFark(S.yon, Math.atan2(S.vx, S.vz)) * (1 - Math.exp(-10 * dt));
    if (a === 'yumurta_catla') { /* duruş kollar()/canlandir'da: çömel, şaşır, ellerini uzat */ }
    else if (a === 'trex_cikis') { if (IS.faz < 2 && vardi && IS.t > 2.2) { IS.faz = 2; tekOynat('sasir', 0, 1); } }
    else if (SARIL[a]) { if (IS.t > 0.65) O.kucakta = true; if (IS.t > 1.1 && !IS.sarildi) { IS.sarildi = true; tekOynat(KL.sevgi ? 'sevgi' : 'sevin', 1.8, 1); } if (IS.t > 1.1 && IS.t < 2.7) S.yon += dt * 1.9 * Math.cos((IS.t - 1.1) / 1.6 * PI * 2) * (IS.bak ? 0.6 : 1); if (IS.t > 2.9) { if (!IS.bildi) KEYIF.t = 2.2; bildir(); } }
    else if (a === 'yuva_kavusma') { if (IS.faz < 2) { IS.faz = 2; IS.t = 0; if (O.kucakta) { tekOynat('uzan', 0, 1); TEK.ters = true; } } if (IS.t > 0.9) O.kucakta = false; if (IS.t > 2) KEYIF.t = 1; } // yavruyu yere bırakır (uzan tersten)
    else if (a === 'yuva_oksa') KEYIF.t = 1;
    else if (IKI) sahne2(a, vardi); else if (B3) sahne3(a, vardi);
    else if (!IS.git && IS.t > (IS.sure || KL[a].sure)) { bildir(); IS.ad = ''; }
  }

  function birKez(no) { if (IS.kez & (1 << no)) return false; IS.kez |= 1 << no; return true; }
  function sahne2(a, vardi) { // 2. bölümün sahnelerinde Feza'nın hareketleri
    var t = IS.t;
    if (a === 'veda') { if (vardi && t > 0.4 && birKez(0)) tekOynat('el_salla', 2, 1); if (t > 3.6 && birKez(1)) tekOynat('el_salla', 1.6, 1); KEYIF.t = 0.6; }
    else if (a === 'golge_gecis') { if (t > 1.1 && birKez(0)) tekOynat('sasir', 0, 1); }
    else if (a === 'ptero_cikis') { if (t > 1.8 && birKez(0)) tekOynat(KL.sasir2 ? 'sasir2' : 'sasir', 1.4, 1); }
    else if (a === 'gaga1' || a === 'gaga2') { if (t > 0.9 && birKez(0)) tekOynat('sasir', 1.1, 1); if (t > 2) KEYIF.t = 1; }
    else if (a === 'yaprak_in') KEYIF.t = 1;
    else if (a === 'zirve_canta') { if (t > 2.9 && birKez(0)) tekOynat('sasir', 1.3, 1); if (t > 4) KEYIF.t = 1; }
    else if (a === 'zirve_ucus') { if (t > 1.4 && birKez(0)) tekOynat('sevin', 2.2, 1); KEYIF.t = 1; }
    else if (a === 'zirve_kavusma' || a === 'zirve_oksa') KEYIF.t = 1;
    else if (a === 'zirve_in') { KEYIF.t = 1; if (IS.git) { var kz_ = DV.ctx.kamera.position; IS.bx = kz_.x; IS.bz = kz_.z; } }
    else if (a === 'zirve_son') { kameraya(); KEYIF.t = 1; if (t > 1 && birKez(0)) tekOynat('el_salla', 3, 1); }
  }

  /* ---------- canlandırma ---------- */
  var KL = {}, KLL = [], grup, ic, kapsul = null, mixer = null, KEM = {}, BAK = [], TEK = { ad: '', t: 0, sure: 0, hiz: 1, zip: false, ters: false }, faz = 0;
  var TEKSURE = { yuvarlan: 1.3, kalk: 0.9, zipla: 0.75, uzan: 1.8, sasir: 1.4, atla_bin: 1.2, kay_in: 1.6, sasir2: 1.4, sevgi: 1.8, at: 0.9, raaar: 1.6, izbas: 0.7, gidik: 2 };
  var bakYaw = 0, bakPit = 0, yat = 0, egPit = 0, arkaT = 0, arkaBekle = 5, arka = 0, ANI = 0; // ANI: kamera kesmesinde geçişsiz yerleşme (kare sayısı)
  var YB = { hedefVar: false, hedef: null, oy: 0, op: 0 }; // yüze verilen bilgi (yuz.js)
  function tekOynat(ad, sure, hiz) { TEK.ad = ad; TEK.t = 0; TEK.hiz = hiz || 1; TEK.sure = sure || (KL[ad] ? KL[ad].sure : TEKSURE[ad] || 1.4); TEK.zip = TEK.ters = false; esDegis(ad); esDegis(ad + '_kucak'); }
  function esDegis(ad) { var k = KL[ad]; if (k && k.es && k.w > 0.02) KL[ad] = k.es; } // aynı klip sönmeden yeniden başlıyorsa eşi oynar: eskisi donup erir, poz sıçramaz
  function klipEkle(k, ad) {
    var a = mixer.clipAction(k); a.play(); a.setEffectiveWeight(0); a.timeScale = 0; a.enabled = false;
    var tur = /^(yuru|kos|egil_yuru|emekle)/.test(ad) ? 1 : /^(dur|egil|kay(?!_in)|oksa|sevin|el_salla|heykel|bin_|comel|uzat)/.test(ad) ? 2 : 0; // 1: adım fazına kilitli, 2: zamana bağlı döngü, 0: tek sefer
    var o = { ad: ad, a: a, w: 0, s: 0, h: 0, sure: k.duration, tur: tur, es: null }; KL[ad] = o; KLL.push(o); return o;
  }
  function kolluKlip(ad, govde, kol) { // gövde bir klipten, kollar ötekinden
    if (!govde || !kol) return null; var re = /^(omuz|kol|onkol|el)_[LR]\./, tr = [], o = govde.duration / kol.duration;
    govde.tracks.forEach(function (t) { if (!re.test(t.name)) tr.push(t); });
    kol.tracks.forEach(function (t) { if (re.test(t.name)) { var c = t.clone(); c.times = Float32Array.from(c.times, function (z) { return z * o; }); tr.push(c); } });
    return new THREE.AnimationClip(ad, govde.duration, tr);
  }
  async function modelKur(c, modul) {
    grup = new THREE.Group(); grup.name = 'feza'; grup.rotation.order = 'YXZ'; ic = new THREE.Group(); grup.add(ic); c.sahne.add(grup); modul.nesne = grup;
    var gm = null, gk = null; try { gm = await DV.model('feza'); gk = await DV.model('feza_klip'); } catch (e) { DV.hatalar.push('feza modeli: ' + e); }
    if (!gm) {
      kapsul = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.65, 4, 12), new THREE.MeshStandardMaterial({ color: 0xff7a2a, roughness: 0.7 })); kapsul.position.y = 0.58; kapsul.castShadow = true;
      var bu = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0x402010 })); bu.position.set(0, 0.3, 0.25); kapsul.add(bu); ic.add(kapsul); return;
    }
    var kok = gm.scene, gorulen = []; ic.add(kok);
    kok.traverse(function (n) {
      if (!n.isMesh) { if (n.name) KEM[n.name] = n; return; }
      n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false;
      /* işlemci: her parçanın kendi malzemesi ve gölge malzemesi olsun; ortak kalırsa three.js program anahtarını her karede yeniden hesaplar (dokular ortak) */
      if (gorulen.indexOf(n.material) >= 0) n.material = n.material.clone(); else gorulen.push(n.material);
      n.customDepthMaterial = new THREE.MeshDepthMaterial({ side: n.material.side });
      [].concat(n.material).forEach(function (mt) { if (DV.goruntu && DV.goruntu.hazirla) DV.dene('feza malzeme', function () { DV.goruntu.hazirla(mt, /ten|deri|skin|yuz/i.test(mt.name) ? { deri: 1 } : {}); }); });
    });
    if (DV.yuz && DV.yuz.kur) DV.dene('yuz', function () { DV.yuz.kur(grup); });
    EL.q = new THREE.Quaternion(); ['gogus', 'boyun', 'bas', 'kol_R', 'onkol_R', 'el_R', 'kol_L', 'onkol_L', 'sac', 'uyluk_L', 'uyluk_R', 'baldir_L', 'baldir_R', 'ayak_L', 'ayak_R'].forEach(function (a) { if (KEM[a]) BAK.push({ k: KEM[a], q: KEM[a].quaternion.clone() }); });
    var kl = (gk && gk.animations || []).concat(gm.animations || []); if (!kl.length) return;
    mixer = new THREE.AnimationMixer(kok); var ham = {};
    if (KEM.bas) { grup.updateMatrixWorld(true); BD.dur = KEM.bas.getWorldQuaternion(new THREE.Quaternion()); } // başın düz (klipsiz) duruşu
    // Zıplamanın inişinde sol uyluk .682 ile .699 arasında ters yöne kırılıyor.
    // Diz çökerken iki sağlam anahtar arasını en kısa yaydan, yumuşakça bağla.
    if (DV.bolum === 4 || DV.bolum === 5) {
      var sicra = kl.find(function (k) { return k.name === 'zipla'; });
      var iz = sicra && sicra.tracks.find(function (t) { return t.name === 'uyluk_L.quaternion'; });
      if (iz) {
        var a0 = iz.times.findIndex(function (x) { return x >= .596; }), a1 = iz.times.length - 1;
        if (a0 >= 0 && a1 > a0 && Math.abs(iz.times[a1] - .75) < .001) {
          var q0 = new THREE.Quaternion().fromArray(iz.values, a0*4).normalize();
          var q1 = new THREE.Quaternion().fromArray(iz.values, a1*4).normalize(), qi = new THREE.Quaternion();
          for (var j = a0+1; j < a1; j++)
            qi.slerpQuaternions(q0, q1, yum(iz.times[a0], iz.times[a1], iz.times[j])).toArray(iz.values,j*4);
        }
      }
      // Sol ayakkabının eski karşı dönüşünü uyluğun iniş yayıyla eşle.
      // Sağdaki hazırlık hareketi yalnız ilk .119 saniyeye aittir.
      function eklemYayi(ad, bas, son) {
        var t = sicra && sicra.tracks.find(function (r) { return r.name === ad + '.quaternion'; });
        if (!t) return;
        var i = t.times.findIndex(function (x) { return x >= bas; });
        var n = t.times.findIndex(function (x) { return x >= son; });
        if (i < 0 || n <= i) return;
        var a = new THREE.Quaternion().fromArray(t.values, i*4).normalize();
        var b = new THREE.Quaternion().fromArray(t.values, n*4).normalize(), q = new THREE.Quaternion();
        var x = new THREE.Vector3(1,0,0), ac = new THREE.Quaternion();
        for (var j = i+1; j < n; j++) {
          var u=(t.times[j]-t.times[i])/(t.times[n]-t.times[i]);
          q.slerpQuaternions(a,b,yum(0,1,u));
          if (ad==='ayak_L') q.multiply(ac.setFromAxisAngle(x,-.66*Math.sin(Math.PI*u)**2));
          q.toArray(t.values,j*4);
        }
      }
      eklemYayi('ayak_L',.527,.749);
      eklemYayi('uyluk_R',0,.119);
      eklemYayi('ayak_R',0,.119);
    }
    kl.forEach(function (k) { if (!ham[k.name]) { ham[k.name] = k; klipEkle(k, k.name); } });
    /* üst gövde bindirmeleri: bacaklar koşarken yalnız gövde, baş ve kollar oynar */
    ['at', 'raaar', 'sevin'].forEach(function (ad) { if (!ham[ad]) return; ['', '_kucak'].forEach(function (ek) { // kucakta sol kol yavruyu tutmayı sürdürür
      var re = /^(omuz|kol|onkol|el|gogus|boyun|bas)(_[LR])?\./, sol = /^(omuz|kol|onkol|el)_L\./, tr = ham[ad].tracks.filter(function (t) { return re.test(t.name) && !(ek && sol.test(t.name)); });
      if (tr.length) { var k = new THREE.AnimationClip(ad + '_ust' + ek, ham[ad].duration, tr); klipEkle(k, k.name); KL[k.name].tur = 3; } }); });
    [['egil', 'dur_kucak'], ['egil_yuru', 'yuru_kucak'], ['emekle', 'yuru_kucak'], ['kos_arkaya', 'kos_kucak'], ['sasir', 'dur_kucak'], ['yuvarlan', 'dur_kucak'], ['kalk', 'dur_kucak'], ['sevin', 'dur_kucak'], ['kay', 'dur_kucak']].forEach(function (p) {
      if (ham[p[0] + '_kucak']) return; var k = kolluKlip(p[0] + '_kucak', ham[p[0]], ham[p[1]]); if (k) klipEkle(k, k.name);
    });
    esKur();
  }
  function esKur() { ['sasir2', 'sasir', 'zipla', 'izbas', 'gidik'].forEach(function (b) { ['', '_kucak'].forEach(function (ek) { var k = KL[b + ek]; if (!k || k.tur) return; var c = k.a.getClip().clone(); c.name = b + ek + '_es'; var e = klipEkle(c, c.name); e.tur = 0; e.es = k; k.es = e; }); }); }
  function ustOynat(ad) { if (!KL[ad + '_ust']) return false; UST.ofs = UST.ad === ad ? (UST.ofs || 0) + UST.t : 0; UST.ad = ad; UST.t = 0; UST.sure = KL[ad + '_ust'].sure; return true; }
  function kl(ad, w) { var k = (O.kucakta && KL[ad + '_kucak']) || KL[ad] || KL.dur; if (k) k.h += w; return k; }
  function gecti(once, simdi, n) { return simdi >= once ? n > once && n <= simdi : n > once || n <= simdi; }

  /* koşuda ayak yerde kaymasın: bacak salınımı gerçek hıza (viraj ve yana kayış dahil) göre uzar ve gidilen yöne döner; hareketin kendisi değişmez */
  var ADM = { v: 0, fr: 1.923, g: 0, x: 0 };
  function adimUzat(dt, w) {
    var fx = Math.sin(S.yon), fz = Math.cos(S.yon), b = 1.95 * ADM.fr, i;
    ADM.g = yaklas(ADM.g, w * kis((S.vx * fx + S.vz * fz) / b - 1, -0.15, 0.4), 12, dt); ADM.x = yaklas(ADM.x, w * kis((S.vx * fz - S.vz * fx) / b, -0.75, 0.75), 22, dt);
    if ((abs(ADM.g) < 0.01 && abs(ADM.x) < 0.01) || !KEM.uyluk_L || !KEM.uyluk_R || !KEM.ayak_L || !KEM.ayak_R) return; grup.updateMatrixWorld(true);
    for (i = 0; i < 2; i++) {
      var U1 = i ? KEM.uyluk_R : KEM.uyluk_L, A1 = i ? KEM.ayak_R : KEM.ayak_L; U1.getWorldPosition(vA); A1.getWorldPosition(vB); vB.sub(vA); var z = vB.x * fx + vB.z * fz;
      vC.copy(vB); vC.x += z * (ADM.g * fx + ADM.x * fz); vC.z += z * (ADM.g * fz - ADM.x * fx); vB.normalize(); vC.normalize(); qC.setFromUnitVectors(vB, vC); dunyaCevir(U1, qC);
    }
  }
  /* AYAK: her ayak kendi altındaki yüzeye oturur (sırt, sallanan tahta, yokuş, basamak): bilek hedefi yukarı/aşağı, diz ona göre bükülür, taban eğime yatar */
  var AY = { w: 0, d: [0, 0], in_: 0, h0: 0.075 };
  function ayakYuzey(x, z, y) { var v = NaN; if (KPR.var && DV.stego.sirtY) v = DV.stego.sirtY(x, z); if (!(v > -900)) v = zemin(x, z); return v > y - 0.6 && v < y + (KPR.var ? 0.65 : 0.45) ? v : NaN; }
  function bacakCek(U1, B1, A1, fx, fz, dx, dy, dz) { // bileği (dx,dy,dz) kadar taşır; diz ona göre bükülür. qI: ayağın eski yönü, vI2: yeni bilek
      U1.getWorldPosition(vI0); B1.getWorldPosition(vI1); A1.getWorldPosition(vI2); A1.getWorldQuaternion(qI);
      var l1 = vI0.distanceTo(vI1), l2 = vI1.distanceTo(vI2), px = vI1.x, py = vI1.y, pz = vI1.z; vI2.x += dx; vI2.y += dy; vI2.z += dz; vI3.copy(vI2).sub(vI0); var u = vI3.length(), um = (l1 + l2) * 0.995; if (u > um) { vI3.multiplyScalar(um / u); u = um; vI2.copy(vI0).add(vI3); } if (u < abs(l1 - l2) + 0.02) return false;
      vI3.multiplyScalar(1 / u); var a = (l1 * l1 - l2 * l2 + u * u) / (2 * u), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      vI4.copy(vI1).sub(vI0); vI4.x += fx * 0.08; vI4.z += fz * 0.08; vI4.addScaledVector(vI3, -vI4.dot(vI3)); if (vI4.lengthSq() < 1e-6) vI4.set(fx, 0, fz); vI4.normalize(); // diz hep öne
      vI4.multiplyScalar(hh).addScaledVector(vI3, a).add(vI0); // yeni diz yeri
      vI1.sub(vI0).normalize(); vI3.copy(vI4).sub(vI0).normalize(); qC.setFromUnitVectors(vI1, vI3); dunyaCevir(U1, qC);
      B1.getWorldPosition(vI1); A1.getWorldPosition(vI3).sub(vI1).normalize(); vI4.copy(vI2).sub(vI1).normalize(); qC.setFromUnitVectors(vI3, vI4); dunyaCevir(B1, qC);
      return true;
  }
  /* DİNOZORUN SIRTINA BASAN AYAK: basamağın çevresindeki gerçek deri üçgenleri (iskeletle birlikte) → ayak derinin içine girmez, dururken iki taban da deriye oturur */
  var DB = { ac: false, w: 0, ad: '', no: 0, inis: false, ag: null, kose: [], uc: [], yer: null, d: [0, 0], e: [0, 0], f: '', duz: 0, qv: false, q: [new THREE.Quaternion(), new THREE.Quaternion()] };
  function deriSec(ad, no, inis, w) { // w: basma oranı (1 duruyor, 0 havada)
    DB.ac = true; DB.w = w; if (DB.ad === ad && DB.no === no && DB.inis === inis && DB.f === DR.binekFaz) return; DB.ad = ad; DB.no = no; DB.inis = inis; DB.f = DR.binekFaz; DB.kose.length = DB.uc.length = 0;
    var y = DV.binme.YOL && DV.binme.YOL[ad], ag = y && y.ag; if (!ag && ad === 'baba' && DV.stego.grup) DV.stego.grup.traverse(function (o) { if (!ag && o.isSkinnedMesh && o.material && /stego_govde/.test(o.material.name)) ag = o; });
    DB.ag = ag; if (!ag || !ag.geometry.index || DV.binme.basamak(ad, no, vA, inis) === false) return; var n = ag.geometry.attributes.position.count, ix = ag.geometry.index.array, i, j, k, es = {}, yk = new Uint8Array(n);
    ag.updateWorldMatrix(true, false); for (i = 0; i < n; i++) { ag.getVertexPosition(i, vB); vB.applyMatrix4(ag.matrixWorld); if (abs(vB.x - vA.x) < 0.75 && abs(vB.z - vA.z) < 0.75 && vB.y > vA.y - 1) yk[i] = 1; }
    for (i = 0; i < ix.length; i += 3) if (yk[ix[i]] || yk[ix[i + 1]] || yk[ix[i + 2]]) for (j = 0; j < 3; j++) { k = ix[i + j]; if (es[k] === undefined) { es[k] = DB.kose.length; DB.kose.push(k); } DB.uc.push(es[k]); }
    if (!DB.yer || DB.yer.length < DB.kose.length * 3) DB.yer = new Float32Array(DB.kose.length * 3);
  }
  function deriY(x, z) { // (x, z)'deki en üst deri
    var U = DB.uc, Q = DB.yer, en = -99; for (var i = 0; i < U.length; i += 3) {
      var a = U[i] * 3, b = U[i + 1] * 3, c = U[i + 2] * 3, x0 = Q[a] - x, z0 = Q[a + 2] - z, x1 = Q[b] - x, z1 = Q[b + 2] - z, x2 = Q[c] - x, z2 = Q[c + 2] - z, p = x1 * z2 - x2 * z1, q = x2 * z0 - x0 * z2, r = x0 * z1 - x1 * z0;
      if ((p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0)) { var t = p + q + r; if (abs(t) > 1e-9) en = Math.max(en, (p * Q[a + 1] + q * Q[b + 1] + r * Q[c + 1]) / t); }
    } return en;
  }
  /* yuva kenarından pterodaktile sıçrarken: basan ayak dalların içine girmez */
  function yuvaBas() {
    if (!IKI || !BN.var || !BN.ayakta || S.m < 950 || !KEM.uyluk_L || !KEM.uyluk_R || !KEM.ayak_L || !KEM.ayak_R) return; var fx = Math.sin(S.yon), fz = Math.cos(S.yon); grup.updateMatrixWorld(true);
    for (var i = 0; i < 2; i++) {
      var A1 = i ? KEM.ayak_R : KEM.ayak_L; A1.getWorldPosition(vA); var g = Math.max(zemin(vA.x, vA.z), zemin(vA.x + fx * 0.12, vA.z + fz * 0.12), zemin(vA.x - fx * 0.07, vA.z - fz * 0.07)) + AY.h0 + 0.17 - vA.y; if (!(g > 0.01) || g > 0.6) continue;
      if (bacakCek(i ? KEM.uyluk_R : KEM.uyluk_L, i ? KEM.baldir_R : KEM.baldir_L, A1, fx, fz, 0, Math.min(g, 0.4), 0)) { A1.parent.getWorldQuaternion(qA).invert(); A1.quaternion.copy(qA).multiply(qI); A1.updateMatrixWorld(true); }
    }
  }
  function deriBas() {
    yuvaBas();
    var otur = !BN.ayakta; if (!DB.ac || !BN.var || otur && (BN.ad !== 'anne' && BN.ad !== 'ptero') || !DB.ag || !DB.uc.length || !KEM.uyluk_L || !KEM.uyluk_R || !KEM.ayak_L || !KEM.ayak_R) return; var i, j, Q = DB.yer, fx = Math.sin(S.yon), fz = Math.cos(S.yon), a, b, c, g, w = DB.w;
    DB.ag.updateWorldMatrix(true, false); for (i = 0; i < DB.kose.length; i++) { DB.ag.getVertexPosition(DB.kose[i], vI0); vI0.applyMatrix4(DB.ag.matrixWorld); Q[i * 3] = vI0.x; Q[i * 3 + 1] = vI0.y; Q[i * 3 + 2] = vI0.z; }
    grup.updateMatrixWorld(true); for (i = 0; i < 2; i++) {
      (i ? KEM.ayak_R : KEM.ayak_L).getWorldPosition(vA); a = deriY(vA.x, vA.z); b = deriY(vA.x + fx * 0.12, vA.z + fz * 0.12); c = deriY(vA.x - fx * 0.05, vA.z - fz * 0.05); g = Math.max(a, b, c); DB.d[i] = 0; DB.e[i] = 0; if (g < -90) continue;
      g += AY.h0 + 0.015 + (otur ? 0 : 0.09 * (1 - w)) - vA.y; if (g > 0.6 || otur && g < 0) continue; DB.d[i] = g > 0 ? Math.min(g, 0.42) : Math.max(g, -0.35) * w; if (b > -90 && c > -90) DB.e[i] = kis(Math.atan2(b - c, 0.17), -0.7, 0.7) * (otur ? 0 : g > 0 ? 1 : w);
    }
    /* sırttan sıçrarken taban hemen dikilmez: önce düz kalkar, sonra burnunu eğer */
    if (!otur && DB.duz > 0) for (qB.setFromAxisAngle(vI1.set(0, 1, 0), S.yon), i = 0; i < 2; i++) { var A2 = i ? KEM.ayak_R : KEM.ayak_L; A2.getWorldQuaternion(qC); if (w === 1 && !TEK.ad) { DB.q[i].copy(qB).invert().multiply(qC); DB.qv = true; } else if (DB.qv) { qA.copy(qB).multiply(DB.q[i]); qC.slerp(qA, DB.duz); A2.parent.getWorldQuaternion(qA).invert(); A2.quaternion.copy(qA).multiply(qC); A2.updateMatrixWorld(true); } }
    g = Math.max(DB.d[0], DB.d[1]); if (g < 0 && !otur) { grup.position.y += g; grup.updateMatrixWorld(true); } else g = 0; // iki ayak da havadaysa gövde iner
    for (i = 0; i < 2; i++) {
      j = DB.d[i] - g; if (abs(j) < 0.004 && abs(DB.e[i]) < 0.02) continue; var A1 = i ? KEM.ayak_R : KEM.ayak_L; if (!bacakCek(i ? KEM.uyluk_R : KEM.uyluk_L, i ? KEM.baldir_R : KEM.baldir_L, A1, fx, fz, 0, j, 0)) continue;
      qC.setFromAxisAngle(vI1.set(fz, 0, -fx), -DB.e[i]); qC.multiply(qI); A1.parent.getWorldQuaternion(qA).invert(); A1.quaternion.copy(qA).multiply(qC); A1.updateMatrixWorld(true);
    }
  }
  /* sahnede yürürken basan ayak yerinde kalır: değdiği noktaya kilitlenir, kalkınca yumuşakça bırakılır */
  var AKL = [{ on: false, x: 0, z: 0, ox: 0, oz: 0 }, { on: false, x: 0, z: 0, ox: 0, oz: 0 }];
  function ayakKilit(dt, hal) {
    if (!KEM.uyluk_L || !KEM.baldir_L || !KEM.ayak_L || !KEM.uyluk_R || !KEM.baldir_R || !KEM.ayak_R) return;
    var ks = hal === 'kos' && !IS.ad && !TEK.ad, ac = (hal === 'yuru' && IS.ad || ks) && !ANI && !BN.var && !A.var && !GZ.var && !DR.kap && !S.suda && !KPR.var, fx = Math.sin(S.yon), fz = Math.cos(S.yon), i, hazir = false;
    for (i = 0; i < 2; i++) {
      var L = AKL[i], A1 = i ? KEM.ayak_R : KEM.ayak_L; if (!ac && !L.on && abs(L.ox) + abs(L.oz) < 0.004) { L.ox = L.oz = 0; continue; } if (ANI || A.var || BN.var) { L.on = false; L.ox = L.oz = 0; continue; }
      if (!hazir) { grup.updateMatrixWorld(true); hazir = true; } A1.getWorldPosition(vA); var lift = vA.y - grup.position.y - AY.h0, u;
      if (!ac || lift > 0.062) L.on = false; else if (!L.on && lift < 0.045) { L.on = true; L.x = vA.x + L.ox; L.z = vA.z + L.oz; }
      if (L.on) { L.ox = L.x - vA.x; L.oz = L.z - vA.z; if (ks) { u = kis(L.ox * fz - L.oz * fx, -0.13, 0.13); L.ox = u * fz; L.oz = -u * fx; } /* koşarken yalnız yana kayış tutulur: adım boyu değişmez */ u = Math.hypot(L.ox, L.oz); if (u > 0.24) { L.ox *= 0.24 / u; L.oz *= 0.24 / u; } } else { L.ox = yaklas(L.ox, 0, 11, dt); L.oz = yaklas(L.oz, 0, 11, dt); }
      if (abs(L.ox) + abs(L.oz) < 0.004) continue;
      if (bacakCek(i ? KEM.uyluk_R : KEM.uyluk_L, i ? KEM.baldir_R : KEM.baldir_L, A1, fx, fz, L.ox, 0, L.oz)) { A1.parent.getWorldQuaternion(qA).invert(); A1.quaternion.copy(qA).multiply(qI); A1.updateMatrixWorld(true); }
    }
  }
  function ayakUydur(dt, hal) {
    if (!KEM.uyluk_L || !KEM.baldir_L || !KEM.ayak_L || !KEM.uyluk_R || !KEM.baldir_R || !KEM.ayak_R) return;
    var ac = !BN.var && !A.var && !GZ.var && !DR.kap && !S.suda && (hal === 'dur' || hal === 'yuru' || hal === 'kos' || KPR.var) && BN.inT >= BN.inSure; AY.w = ANI ? (ac ? 1 : 0) : yaklas(AY.w, ac ? 1 : 0, ac ? 9 : 30, dt); if (AY.w < 0.02) { AY.in_ = 0; return; }
    grup.updateMatrixWorld(true); var i, y0 = grup.position.y, in_ = 0, lift, fx = Math.sin(S.yon), fz = Math.cos(S.yon), k = KPR.var ? 24 : 16;
    for (i = 0; i < 2; i++) {
      (i ? KEM.ayak_R : KEM.ayak_L).getWorldPosition(vA); var g = ayakYuzey(vA.x + fx * 0.04, vA.z + fz * 0.04, y0), bs_ = B3 || IKI && S.m > 950, g2_ = bs_ ? ayakYuzey(vA.x + fx * 0.16, vA.z + fz * 0.16, y0) : NaN; if (g2_ > g + 0.08) g = g2_; /* burun basamağa değmeden ayak kalkar */ var enc_ = KPR.var ? KPR.s > 6.8 : IKI && S.m > 950 && isFinite(g); if (enc_) g = Math.max(g, ayakYuzey(vA.x + fx * 0.12, vA.z + fz * 0.12, y0) || -99, ayakYuzey(vA.x - fx * 0.07, vA.z - fz * 0.07, y0) || -99) + 0.02; /* babanın yuvarlak başı: tabanın en yüksek noktası */ var h = isFinite(g) ? KPR.var ? kis(g - y0, enc_ ? -0.1 : -0.45, 0.45) : kis(g - y0, -0.3, 0.3) : 0; AY.d[i] = ANI || (KPR.var && h > AY.d[i]) ? h : yaklas(AY.d[i], h, bs_ && h > AY.d[i] + 0.06 ? 45 : k, dt);
      lift = vA.y - y0 - AY.h0; if (AY.d[i] < 0) in_ = Math.min(in_, AY.d[i] * (1 - yum(0.04, 0.16, lift)));
    }
    AY.in_ = ANI ? in_ : yaklas(AY.in_, in_, 14, dt); if (abs(AY.d[0]) < 0.012 && abs(AY.d[1]) < 0.012 && AY.in_ > -0.01) return;
    grup.position.y += AY.in_ * AY.w; grup.updateMatrixWorld(true);
    for (i = 0; i < 2; i++) {
      var U1 = i ? KEM.uyluk_R : KEM.uyluk_L, B1 = i ? KEM.baldir_R : KEM.baldir_L, A1 = i ? KEM.ayak_R : KEM.ayak_L, dy = (AY.d[i] - AY.in_) * AY.w; if (abs(dy) < 0.006) continue;
      if (!bacakCek(U1, B1, A1, fx, fz, 0, dy, 0)) continue;
      /* taban: önce eski duruşu, sonra yüzeyin eğimi */
      var g1 = ayakYuzey(vI2.x + fx * 0.1, vI2.z + fz * 0.1, y0), g2 = ayakYuzey(vI2.x - fx * 0.08, vI2.z - fz * 0.08, y0), eg = isFinite(g1) && isFinite(g2) ? kis(Math.atan2(g1 - g2, 0.18), -0.6, 0.6) : 0;
      qC.setFromAxisAngle(vI1.set(fz, 0, -fx), -eg * AY.w); qC.multiply(qI); A1.parent.getWorldQuaternion(qA).invert(); A1.quaternion.copy(qA).multiply(qC); A1.updateMatrixWorld(true);
    }
  }
  var vI0 = new THREE.Vector3(), vI1 = new THREE.Vector3(), vI2 = new THREE.Vector3(), vI3 = new THREE.Vector3(), vI4 = new THREE.Vector3(), qI = new THREE.Quaternion();
  function canlandir(dt, hal) {
    var v = hal === 'bin' || hal === 'suzul' || hal === 'asili' || hal === 'gayzer' ? 0 : abs(S.hizV), i, k, w; for (i = 0; i < KLL.length; i++) KLL[i].h = 0;
    /* adım hızı: yürüyüşte tam (ayak kaymaz), koşuda hızlandıkça adım uzar */
    ADM.v = yaklas(ADM.v, hal === 'kos' && !A.var ? Math.max(v, Math.min(Math.hypot(S.vx, S.vz), 9)) : v, 12, dt); ADM.fr = Math.min(1.923 * Math.pow(Math.max(ADM.v, 1) / 3.75, ADM.v > 3.75 ? 0.7 : 1), 2.75);
    var wk = yum(2.3, 3.2, v), fr = hal === 'emekle' ? v / 1.05 : hal === 'egil' ? v / 0.95 : kar(Math.max(v, 0.6) / 1.6, ADM.fr, wk);
    var ef = faz, yuruyor = v > 0.25 && !A.var && hal !== 'kay' && hal !== 'yuvarlan' && hal !== 'bin'; if (yuruyor) faz = (faz + fr * dt) % 1;
    if (yuruyor && dt > 0 && A.inT > 0.1 && (gecti(ef, faz, 0) || gecti(ef, faz, 0.5))) adimOlay();
    /* arkaya bakış: ara sıra, önünde kütük yoksa */
    arkaBekle -= dt;
    if (hal === 'kos' && DR.mod === 'kovalamaca' && (DV.bolum < 4 || S.m>13 && !DV.yaris45?.on && !DV.yaris45?.pay?.hediye)) {
      if (arkaT <= 0 && arkaBekle <= 0) { var temiz = S.m < NB - 14 || S.m > NS; for (i = 0; i < KUTUK.length; i++) if (KUTUK[i].m > S.m && KUTUK[i].m < S.m + 11) temiz = false; if (temiz) { arkaT = KL.kos_bak ? 1.6 : 1.15; arkaBekle = 4.5 + rnd() * 4 - (DR.trex.tehdit || 0) * 1.5; if (KL.kos_bak) KEYIF.t = Math.max(KEYIF.t, 1.6); } else arkaBekle = 0.5; }
    } else arkaT = 0;
    if (arkaT > 0) arkaT -= dt; arka = yaklas(arka, arkaT > 0 && !A.var ? 1 : 0, 9, dt);

    var tekW = 0;
    if (TEK.ad) {
      var inis = TEK.ad === 'izbas' ? 0.5 : 0.6; if (TEK.zip) TEK.t = A.var ? (A.t < 0 ? 0.12 * (1 + A.t / (A.on || 1)) : 0.12 + (inis - 0.12) * kis(A.t / A.T, 0, 1)) : inis + A.inT; else TEK.t += dt * TEK.hiz;
      if (TEK.t >= (TEK.zip ? inis + 0.15 : TEK.sure) && !(TEK.ad === 'yuvarlan' && IS.ad === 'hapsirik')) TEK.ad = '';
      else { tekW = TEK.zip && !A.var ? 1 - A.inT / 0.15 : 1; k = kl(TEK.ad, tekW); if (k) k.a.time = k.tur ? DR.t % k.sure : TEK.ters ? Math.max(k.sure - TEK.t, 0) : Math.min(TEK.t, k.sure - 0.001); }
    }
    w = 1 - tekW;
    if (w > 0) {
      var ye = yum(0.15, 0.7, v), yu = yum(0.12, 0.8, v);
      if (hal === 'bin') { var sv = BN.sevT < 0.8 || abs(O.salin || 0) > 0.75; kl(sv && KL.bin_sevin ? 'bin_sevin' : KL.bin_otur ? 'bin_otur' : 'kay', w); }
      else if (hal === 'suzul') kl(KL.suzul ? 'suzul' : 'dur', w);
      else if (hal === 'asili') kl('dur', w);
      else if (hal === 'gayzer') { if (GZ.faz) kl('sevin', w); else kl('dur', w); }
      else if (hal === 'heykel') { var hn = 'heykel' + HK.tur; kl(KL[hn] ? hn : 'dur', w); }
      else if (IS.ad === 'hapsirik' && IS.tut) { faz = (faz + 1.3 * dt) % 1; kl('kos', w); } // asılıyken bacakları boşta pedal çevirir
      else if (oksuyor()) kl('dur', w);
      else if (IS.ad && KL[IS.ad] && !IS.git) { k = kl(IS.ad, w); if (!k.tur) k.a.time = Math.min(IS.t, k.sure - 0.001); }
      else if (YM.cok > 0.01 && !TEK.ad) { var ck = YM.uzat > 0.5 && KL.uzat ? 'uzat' : KL.comel ? 'comel' : 'egil'; kl(ck, w * YM.cok); kl('dur', w * (1 - YM.cok)); }
      else if (parmakUcu(hal)) { kl('dur', w * (1 - ye) * 0.55); kl('egil', w * (1 - ye) * 0.45); kl('yuru', w * ye * 0.55); kl('egil_yuru', w * ye * 0.45); }
      else if (hal === 'kay') kl('kay', w); else if (hal === 'emekle') kl('emekle', w);
      else if (hal === 'egil') { kl('egil', w * (1 - ye)); kl('egil_yuru', w * ye); }
      else { kl('dur', w * (1 - yu)); kl('yuru', w * yu * (1 - wk)); kl('kos', w * yu * wk * (1 - arka)); if (arka > 0.01) kl(KL.kos_bak ? 'kos_bak' : 'kos_arkaya', w * yu * wk * arka); }
    }
    var ustK = null; if (UST.ad) { UST.t += dt; var uk = (O.kucakta && KL[UST.ad + '_ust_kucak']) || KL[UST.ad + '_ust']; if (!uk || UST.t >= UST.sure) UST.ad = ''; else ustK = uk; }
    if (mixer) {
      var top = 0; for (i = 0; i < KLL.length; i++) { k = KLL[i]; if (k.tur === 3) continue; if (dt > 0 && !ANI) { k.s = yaklas(k.s, k.h, 26, dt); k.w = yaklas(k.w, k.s, 26, dt); } else k.w = k.s = k.h; if (k.w < 0.004 && !k.h) k.w = k.s = 0; top += k.w; }
      for (i = 0; i < KLL.length; i++) {
        k = KLL[i]; if (k.tur === 3) continue; if (k.w <= 0) { if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } continue; }
        k.a.enabled = true; k.a.setEffectiveWeight(k.w / (top || 1)); k.a.timeScale = 0;
        if (k.tur === 1) k.a.time = faz * k.sure; else if (k.tur === 2) k.a.time = (IS.ad === 'yuva_son' ? IS.t * 0.6 : DR.t) % k.sure; // son karede usul usul sever
      }
      /* üst gövde bindirmesi: payı yumuşak girer çıkar (f 0..1), iki hareket birbirine erir */
      var tf = 0; for (i = 0; i < KLL.length; i++) { k = KLL[i]; if (k.tur !== 3) continue; var hf = k === ustK && UST.t < UST.sure - 0.2 ? 0.94 : 0; if (ANI) k.s = k.w = hf; else { k.s = yaklas(k.s, hf, 20, dt); k.w = yaklas(k.w, k.s, 20, dt); } if (k.w < 0.004 && !hf) k.w = k.s = 0; tf += k.w; }
      for (i = 0; i < KLL.length; i++) { k = KLL[i]; if (k.tur !== 3) continue; if (k.w <= 0) { if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } continue; } k.a.enabled = true; k.a.timeScale = 0; if (k === ustK) { var zt = UST.t + (UST.ofs || 0); k.a.time = UST.ad === 'sevin' ? zt % k.sure : Math.min(zt, k.sure - 0.001); } k.a.setEffectiveWeight(k.w / Math.max(1 - tf, 0.06)); }
      /* mixer değişmeyen kemiğe yeniden yazmaz: bakış dönüşünü geri al ki üst üste binmesin */
      for (i = 0; i < BAK.length; i++) BAK[i].k.quaternion.copy(BAK[i].q); mixer.update(dt); for (i = 0; i < BAK.length; i++) BAK[i].q.copy(BAK[i].k.quaternion);
    }
    /* gövde: dönüşe yatma, yokuş, kaydırakta oluğun eğimine oturma */
    var fx = Math.sin(S.yon), fz = Math.cos(S.yon), ty = GZ.var ? 0 : kis(-S.donus * Math.max(v, 0.01) * 0.028, -0.24, 0.24), tp = 0; if (A.var) ty *= 0.5;
    ty = kis(ty * 0.5 + yanV * 0.045, -0.17, 0.17); // yana süzülürken o yöne yatar
    if (hal === 'kay') {
      var a = 0.35, sx = -fz, sz = fx; // sağ yön
      ty = -Math.atan((Y.yukseklik(S.x + sx * a, S.z + sz * a) - Y.yukseklik(S.x - sx * a, S.z - sz * a)) / (2 * a)); tp = -Math.atan((Y.yukseklik(S.x + fx, S.z + fz) - Y.yukseklik(S.x - fx, S.z - fz)) / 2);
    } else if (v > 1 && !A.var) tp = kis(-Math.atan((Y.yukseklik(S.x + fx, S.z + fz) - Y.yukseklik(S.x - fx, S.z - fz)) / 2) * 0.35, -0.2, 0.2) + kis(S.ivme * 0.02, -0.08, 0.1);
    yat = yaklas(yat, ty, 8, dt); egPit = yaklas(egPit, tp, 8, dt);
    if (IS.ad === 'hapsirik' && IS.tut) { var sl = Math.sin(IS.t * 7) * yum(0.2, 0.5, IS.t); ty = sl * 0.28; tp = 0.3 + 0.08 * Math.sin(IS.t * 14); yat = ty; egPit = tp; } // çantasından asılı: sarkaç gibi sallanır
    if (hal === 'suzul') { yat = U.yat; egPit = DV.bolum===5 ? yaklas(egPit,.12+.245*Math.sin(PI*DV.yaris45.ucusPay)+.06*Math.sin(DR.t*1.9),14,dt) : 0.42 - U.egim * 0.6 + 0.05 * Math.sin(DR.t * 1.9); } // yaprağa asılı: gövde arkaya savrulur
    else if (hal === 'asili') { if(DV.bolum===4){var c=DV.yaris45,g=c.salGuc||0;yat=.045*g*Math.sin(DR.t*3.1);egPit=g*(.11+.18*Math.sin(DV.kis(c.salKon/5.4,-1,1)*1.4));}else{yat = 0.1 * Math.sin(DR.t * 2.6); egPit = 0.16 + 0.07 * Math.sin(DR.t * 2.1 + 0.8);} } // çantasından asılı: ağır ağır salınır
    if (hal === 'kay' && B3) yaprakOtur(dt); O.yat = yat; O.egim = egPit;
    if (GZ.var) { yat = 0.1 * Math.sin(GZ.t * 5) * GZ.k; egPit = -0.1 * GZ.k; }
    grup.position.set(S.x, S.y + (B3 && hal === 'kay' ? KY3.kal + 0.07 * KY3.k : 0) + sus * 0.035 * Math.abs(Math.sin(faz * PI * 2)), S.z); grup.rotation.set(egPit, S.yon + GZ.don, yat);
    if (BN.var) { grup.position.set(BN.x + BN.ox, BN.y + BN.oy, BN.z + BN.oz); grup.rotation.set(BN.egim * BN.k, S.yon, BN.yat * BN.k); OTY.v = yaklas(OTY.v, BN.ad === 'uzunboyun' && DR.binekFaz === 'bin' ? -0.19 : BN.ad === 'uzunboyun' && DR.binekFaz === 'yuksel' ? 0.03 : OTY[BN.ad] || 0, 6, dt); grup.translateY(OTY.v * BN.k); }
    else if (BN.inT < BN.inSure) { var kalan = 1 - yum(0, 1, BN.inT / BN.inSure); grup.position.x += BN.ox * kalan; grup.position.y += BN.oy * kalan + 4 * 0.6 * kalan * (1 - kalan); grup.position.z += BN.oz * kalan; }
    /* yere konuş: minik yaylanma (ez) · havada uzama */
    var ez = (!BN.var || BN.ayakta) && A.inT < 0.24 ? Math.sin(A.inT / 0.24 * PI) * 0.09 : IS.ad === 'kutuk_goz' && IS.t > 0.9 && IS.t < 1.3 ? Math.sin((IS.t - 0.9) / 0.4 * PI) * 0.11 : 0, // (delikte göz: irkilir)
      uzm = A.var && A.t > 0 ? 0.04 * Math.sin(kis(A.t / A.T, 0, 1) * PI) : 0; ic.scale.set(1 + ez * 0.6 - uzm * 0.5, 1 - ez + uzm, 1 + ez * 0.6 - uzm * 0.5);
    if (kapsul) { kapsul.scale.y = yaklas(kapsul.scale.y, hal === 'emekle' || hal === 'egil' || hal === 'kay' ? 0.6 : 1, 10, dt); kapsul.position.y = 0.58 * kapsul.scale.y; kapsul.rotation.x = hal === 'yuvarlan' ? kis(IS.t / 1.2, 0, 1) * PI * 4 : 0; }
    if (mixer) adimUzat(dt, hal === 'kos' && !A.var && !IS.ad && !TEK.ad ? wk : 0); if (mixer) { ayakUydur(dt, hal); ayakKilit(dt, hal); deriBas(); } bakis(dt, hal); if (mixer) { kollar(dt); jestler(dt); } if (IS.ad === 'yuva_son' && mixer) yanakSev(); yuzler(dt, hal); kokla(dt); if (ANI) ANI--;
  }
  /* prosedürel üst gövde: mantarda kollar iki yana açık; meyve atarken sağ kol omuzdan arkaya savrulur, göğüs ve baş geriye döner */
  var sus = 0, asil = 0;
  function parmakUcu(hal) { if (DV.bolum >= 4) { var u45 = DV.yaris45 && DV.yaris45.sahnePoz; return !!(u45 && u45.parmakUcu) && (hal === 'yuru' || hal === 'dur'); } return !IKI && DR.mod === 'gizlilik' && (DR.trex.hal === 'uyu' || KN.git) && !IS.ad && !A.var && hal !== 'kay' && hal !== 'zipla' && hal !== 'yuvarlan'; } // anne uyuyor: tatlı tatlı parmak ucunda
  function kolYonu(ust, alt, x, y, z, w) { // üst kolu gövde eksenlerinde (x,y,z) yönüne çevir (+x = Feza'nın solu)
    if (!ust || !alt || w < 0.01) return; grup.updateMatrixWorld(true);
    ust.getWorldPosition(vA); alt.getWorldPosition(vB).sub(vA).normalize(); vC.set(x, y, z).normalize().transformDirection(grup.matrixWorld);
    qC.setFromUnitVectors(vB, vC); qB.identity(); qB.slerp(qC, kis(w, 0, 1)); qC.copy(qB); dunyaCevir(ust, qC);
  }
  var asl = 0;
  function asiliPoz(w) { // pterodaktil çantasından taşırken: kollar gevşek iki yanda açık, bacaklar sarkar ve ardından salınır; başı kalkık, yüzü görünür
    for (var y = -1; y <= 1; y += 2) {
      var K = y < 0 ? KEM.kol_R : KEM.kol_L, D = y < 0 ? KEM.onkol_R : KEM.onkol_L, E = y < 0 ? KEM.el_R : KEM.el_L, U_ = y < 0 ? KEM.uyluk_R : KEM.uyluk_L, B = y < 0 ? KEM.baldir_R : KEM.baldir_L, f = DR.t * 2.6 + y * 0.9, s = Math.sin(f);
      if (DV.bolum === 4) {
        var dal=DV.kis((DV.yaris45?.salKon||0)/6,-1,1);
        // Dirsekler başın iki yanından uzanır. Ahşap kabza salınımın dönüşünde de alın hizasının önünde kalır.
        kolYonu(K,D,y*.49,1,1.14-.16*dal,w);kolYonu(D,E,-y*.12,1,1.01-.19*dal,w);
        if(U_&&B){kemikCevir(U_,0,(-.05+dal*.43+Math.sin(f)*.24)*w);kemikCevir(B,0,(.48+.24*s)*w)}
        continue;
      }
      kolYonu(K, D, y * 0.8, -0.42 + 0.1 * s, 0.25, w); kolYonu(D, E, y * 0.62, -0.3 + 0.14 * Math.sin(f - 0.7), 0.6, w);
      if (U_ && B) { kemikCevir(U_, 0, (-0.12 + 0.17 * s + y * 0.07) * w); kemikCevir(B, 0, (0.42 + 0.16 * Math.sin(f - 0.8)) * w); }
    }
    if (KEM.bas) kemikCevir(KEM.bas, 0.12 * Math.sin(DR.t * 1.3) * w, -0.2 * w);
  }
  function yumurtaAni() {
    var a = IS.ad, cat = a === 'yumurta_catla' && IS.faz >= 1, sar = SARIL[a], sas = DR.t - YM.tikT < 0.9 || (DR.t - YM.cik > 0 && DR.t - YM.cik < 1.5);
    YM.cokH = (IS.ad === 'yuva_birak' && IS.t > 0.1 && IS.t < 1.2) ? 0.8 : (cat || (sar && IS.t < 1) || (IS.ad === 'yavru_birak' && BRK.on && IS.t < 1.65)) ? 1 : 0; YM.yanakH = cat && sas && !KL.sasir2 ? 1 : 0; YM.uzatH = ((cat && !sas && DR.t - YM.cik > 1.5 && DR.t - YM.cik < 9) || (sar && IS.t < 0.85)) ? 1 : 0; YM.egikH = cat && !sas && !YM.uzatH ? 1 : 0; if (YM.uzatG && IS.ad === 'kucak') YM.uzatH = 1; KU3.w = ANI ? KU3.h : yaklas(KU3.w, IS.ad === 'kavusma' || IS.ad === 'yavru_birak' ? KU3.h : 0, 4, 1 / 60);
  }
  function kemikYat(k, roll) { // gövdenin ileri ekseni çevresinde (baş yana eğik)
    k.parent.updateWorldMatrix(true, false); qA.setFromRotationMatrix(k.parent.matrixWorld); qB.setFromRotationMatrix(grup.matrixWorld).invert(); qA.premultiply(qB);
    qC.setFromAxisAngle(vA.set(0, 0, 1), roll); k.quaternion.premultiply(qA).premultiply(qC).premultiply(qA.invert());
  }
  // Aynı yüzler, üst gövde klipleri ve jestler. Sahnenin belirli anında bir kez başlatılır.
  function sahne45(r,dt,h) {
    var son=r.final||0, once=r.pozSon||0, ad=r.dur||'', giris=r.pozDur!==ad;
    function yuz(a,t){if(DV.yuz&&DV.yuz.iste)DV.yuz.iste(a,t,1.2)}
    function sev(t){KEYIF.t=t+.38;if(ustOynat('sevin'))UST.sure=Math.min(UST.sure,t)}
    if(giris){
      if(ad==='ses'||ad==='sakla')jest('kulak',1.28);
      if(ad==='al'||ad==='yer'||ad==='kaz')jest('goster',.94);
      if(ad==='yem')jest('evet',1.02);
      if(ad==='bitir'){jest('kulak',.88);yuz('sasirma',1.13)}
    }
    // Öndeki dosta ilk vadideki besleme hareketiyle atar. Yaprağın bırakıldığı an bu klibin uzanan koludur.
    if(r.ikram && !r.ikram.basladi){
      r.ikram.basladi=true;AT.t=0;AT.on=true;AT.x=r.ikram.hedef.x;AT.z=r.ikram.hedef.z;KEYIF.t=1.2;
    }
    if(r.yedi && !r.dostSevindi){r.dostSevindi=true;jest('evet',.76);yuz('kahkaha',.98)}
    if(ad==='bitir'&&r.bek>=1.38&&(r.pozBek||0)<1.38){sev(.77);yuz('kahkaha',2.79)}
    if(h==='suzul'&&r.ucusPay>=.16&&r.tepkiUc!==r.ucusId){r.tepkiUc=r.ucusId;KEYIF.t=2.79;yuz('kahkaha',2.56)}
    var e=r.pay?.hediye;
    if(e?.kap&&!e.guldu){e.guldu=true;yuz('kahkaha',1.09);KEYIF.t=1.3;
      if(!r.surf&&(!r.onceGuldu||r.t-r.onceGuldu>7.5)){r.onceGuldu=r.t;sev(.78)}
    }
    if(ad==='sakla'&&r.bul){var nb=Number(!!r.bul[0])+Number(!!r.bul[1])+Number(!!r.bul[2]);
      if(nb>(r.pozBul||0)){if(nb===3)sev(1.02);else{KEYIF.t=.94;jest('gidik',.68)}}r.pozBul=nb;
    }
    if(r.kapi&&!r.pozKapi&&ad&&r.sonra>0){r.pozKapi=true;sev(1.05)}
    if(r.alma&&!r.pozAlma){r.pozAlma=true;sev(1.05)}
    if(son>0&&son<24){
      if(!once)jest('goster',1.22);
      if(once<5.83&&son>=5.83){yuz('sasirma',1.02);if(KL.sasir2)tekOynat('sasir2',1.42,.82)}
      if(once<7.4&&son>=7.4)sev(1.09);
      if(once<10.43&&son>=10.43)jest('evet',.96);
      if(once<11.97&&son>=11.97)yuz('kahkaha',1.34);
      if(once<14.74&&son>=14.74){sev(1.55);yuz('kahkaha',1.8)}
      if(once<17.25&&son>=17.25)jest('evet',.88);
      if(once<18.13&&son>=18.13){if(KL.el_salla)tekOynat('el_salla',2.24,1);else sev(1.73);yuz('kahkaha',1.98)}
    }
    r.pozBek=r.bek;r.pozSon=son;r.pozDur=ad;
  }
  // Feza'nın ayakkabısındaki topuk ve parmak köşeleri, ayak kemiği uzayında.
  // Gerçek basışta çizilen gövdeyi destekle. Oyun konumu ve atlayış süresi sabit.
  var taban45=[-.010,.133,.004, -.039,.116,.012, .019,.123,.010,
               -.014,.001,.073, .009,-.006,.076, .027,.005,.071];
  function tabanDestegi45(h) {
    if (h!=='kos' && h!=='yuru' && h!=='dur' && h!=='zipla') return;
    var son=A.var ? A.t-A.T : A.inT;
    if (son<-.06 || son>=.42 || !KEM.ayak_L || !KEM.ayak_R) return;
    var alt=1;
    for (var s=-1;s<=1;s+=2) {
      var ayak=s<0?KEM.ayak_R:KEM.ayak_L;
      ayak.updateWorldMatrix(true,false);
      for(var i=0;i<taban45.length;i+=3){
        vA.set(s*taban45[i],taban45[i+1],taban45[i+2]).applyMatrix4(ayak.matrixWorld);
        alt=Math.min(alt,vA.y-Y.yukseklik(vA.x,vA.z));
      }
    }
    var tut=yum(-.06,0,son)*(1-yum(.28,.42,son));
    grup.position.y+=kis(.002-alt,-.036*yum(0,.052,son)*(1-yum(.09,.16,son)),.056)*tut;
  }
  // Hortum: rüzgârı karşıla, yüksel, tek elle göğe uzan, iki kolla dengelen.
  // Dönüşün her orta noktasında yüz kameraya döner. Hareket, uçuşun gerçek yüzdesiyle ilerler.
  // Yakın sahneler (src/b45/sahneler45.js): çömelme, uzanma, gövdeyi verme, elleri gerçek bir noktaya değdirme.
  var SP45={cok:0,uz:0,R:0,L:0,egim:0,yat:0,tR:null,tL:null};
  function sahnePoz45(p,dt) {
    if(!SP45.tR){SP45.tR=new THREE.Vector3();SP45.tL=new THREE.Vector3()}
    var hiz=ANI?999:9;
    SP45.egim=yaklas(SP45.egim,p&&p.egim||0,hiz,dt);SP45.yat=yaklas(SP45.yat,p&&p.yat||0,hiz,dt);
    if(Math.abs(SP45.egim)+Math.abs(SP45.yat)>.002){grup.rotation.x+=SP45.egim;grup.rotation.z+=SP45.yat}
    for(var i=0;i<2;i++){
      var y=i?'L':'R',h=p&&p['el'+y],s=i?1:-1,t=SP45['t'+y];
      if(h){if(SP45[y]<.05)t.copy(h);else t.lerp(h,1-Math.exp(-22*dt))}
      SP45[y]=yaklas(SP45[y],h?1:0,h?8:7,dt);
      if(SP45[y]>.01&&KEM['el_'+y]){
        // Bilek hedefin bir avuç gerisinde durur: değen yer parmaklardır.
        KEM['kol_'+y].getWorldPosition(kV);kP.copy(t);
        kV.sub(kP);var u=kV.length();if(u>.01)kP.addScaledVector(kV,Math.min(.075,u*.4)/u);
        kolUzan(KEM['kol_'+y],KEM['onkol_'+y],KEM['el_'+y],kP,s*.8,-.75,-.25,SP45[y]);
      }
    }
  }
  function esinti45(r) {
    var u=r.ucusPay, yan=r.ucusYan, bahar=yum(0,.063,u)*(1-yum(.90,1,u));
    if(!bahar)return;
    var el=yum(.24,.435,u)*(1-yum(.55,.74,u)), al=yum(.038,.17,u)*(1-yum(.17,.36,u));
    var inis=yum(.657,.88,u), yay=Math.sin(2*PI*u);
    if(KEM.gogus)kemikCevir(KEM.gogus,yan*(.22*yay-.094*el)*bahar,-.134*al*bahar);
    for(var i=-1;i<=1;i+=2){
      var sag=i<0, kol=sag?KEM.kol_R:KEM.kol_L, dir=sag?KEM.onkol_R:KEM.onkol_L, av=sag?KEM.el_R:KEM.el_L;
      var ust=sag?KEM.uyluk_R:KEM.uyluk_L, alt=sag?KEM.baldir_R:KEM.baldir_L;
      var capraz=i===yan, yuk=capraz?el:0, acik=capraz?0:el;
      kolYonu(kol,dir,i*(1-.66*yuk-.26*al),.073+.85*al+.98*yuk-.6*acik-.39*inis,.17+.2*al+.24*inis,bahar);
      kolYonu(dir,av,i*(1-.86*yuk-.56*al),.12+.97*al+1.2*yuk-.39*acik+.12*inis,.26+.23*inis,bahar);
      var diz=acik*.77+.18*al, vur=.14*Math.sin(PI*u*4.1+1.33*i);
      if(ust)kemikCevir(ust, i*.053*bahar,(-diz-.08+vur+.13*yuk)*bahar);
      if(alt)kemikCevir(alt,0,(diz*1.32+.23+.39*yuk+vur)*bahar);
    }
  }
  function yavruSev45(r) {
    var s=r.final||0,w=yum(11.48,12.29,s)*(1-yum(13.14,13.86,s));
    var K=KEM.kol_L,D=KEM.onkol_L,E=KEM.el_L;if(!w||!DR.bakNokta||!K||!D||!E)return;
    var a=(s-12.25)*8.1;
    vN=vN||new THREE.Vector3();vE=vE||new THREE.Vector3();vN.copy(DR.bakNokta);
    vN.y+=.096+.024*Math.sin(a);vN.x-=.012;vN.z-=.022+.043*Math.cos(a);
    if(KEM.gogus)kemikCevir(KEM.gogus,.083*w,.16*w);
    kolYonu(K,D,.32,-.38,.9,w);kolYonu(D,E,.07,.78,.51,w);
    grup.updateMatrixWorld(true);for(var i=0;i<3;i++){yumusakYonelt(D,E,vN,w);yumusakYonelt(K,E,vN,w)}
  }
  function burunOksa(dt) {
    if (BUR.t > 0) BUR.t -= dt; BUR.w = yaklas(BUR.w, BUR.t > 0.25 ? 1 : 0, 9, dt);
    var K = KEM.kol_R, D = KEM.onkol_R, E = KEM.el_R; if (BUR.w < 0.01 || !K || !D || !E || !DV.yavru.basYeri) return;
    vN = vN || new THREE.Vector3(); vE = vE || new THREE.Vector3(); DV.yavru.basYeri(vN); var a = DR.t * 9; vN.y += 0.05 + 0.035 * Math.sin(a); vN.x += 0.03 * Math.cos(a);
    grup.updateMatrixWorld(true); for (var i = 0; i < 4; i++) { yumusakYonelt(D, E, vN, BUR.w); yumusakYonelt(K, E, vN, BUR.w); }
  }
  function kollar(dt) {
    if (IS.ad === 'yuva_son') { var sw = Math.sin(DR.t * 6); kolYonu(KEM.kol_R, KEM.onkol_R, -0.85, 0.15, 0.35, 1); kolYonu(KEM.onkol_R, KEM.el_R, -0.25 + 0.35 * sw, 1, 0.2, 1); } // son karede bize el sallar
    burunOksa(dt); yumurtaAni(); YM.cok = yaklas(YM.cok, YM.cokH, 6, dt); YM.yanak = yaklas(YM.yanak, YM.yanakH, 10, dt); YM.uzat = yaklas(YM.uzat, YM.uzatH, 8, dt); YM.egik = yaklas(YM.egik, YM.egikH, 4, dt);
    if (YM.egik > 0.01 && KEM.bas) { grup.updateMatrixWorld(true); kemikYat(KEM.bas, YM.egik * (0.24 + 0.08 * Math.sin(DR.t * 1.7))); }
    if (YM.yanak > 0.01) for (var s = -1; s <= 1; s += 2) { var K = s < 0 ? KEM.kol_R : KEM.kol_L, D = s < 0 ? KEM.onkol_R : KEM.onkol_L, E = s < 0 ? KEM.el_R : KEM.el_L; kolYonu(K, D, s * 0.42, -0.62, 0.66, YM.yanak); kolYonu(D, E, -s * 0.42, 0.9, 0.05, YM.yanak); }
    if (BN.var && BN.k > 0.05 && !BN.ayakta && BAC[BN.ad] && KEM.uyluk_L && KEM.uyluk_R) { var ba_ = BAC[BN.ad] * BN.k; grup.updateMatrixWorld(true); kemikYat(KEM.uyluk_L, ba_); kemikYat(KEM.uyluk_R, -ba_); } // sırt geniş: bacaklar iki yana
    if (IS.ad === 'yuva_birak' && IS.t < 1.7) { var yk_ = yum(0.1, 0.4, IS.t) * (1 - yum(1.15, 1.6, IS.t)), yo_ = yum(0.3, 1.05, IS.t); grup.updateMatrixWorld(true); for (var ys_ = -1; ys_ <= 1; ys_ += 2) { var gx_ = Math.cos(S.yon) * ys_ * 0.11, gz_ = -Math.sin(S.yon) * ys_ * 0.11, ox_ = IS.px - S.x, oz_ = IS.pz - S.z, ou_ = Math.min(1, 0.5 / (Math.hypot(ox_, oz_) || 1)); kP.set(S.x + kar(Math.sin(S.yon) * 0.3, ox_ * ou_, yo_) + gx_, S.y + kar(0.68, 0.22, yo_), S.z + kar(Math.cos(S.yon) * 0.3, oz_ * ou_, yo_) + gz_); if (ys_ < 0) kolUzan(KEM.kol_R, KEM.onkol_R, KEM.el_R, kP, -1, -0.3, 0, yk_); else kolUzan(KEM.kol_L, KEM.onkol_L, KEM.el_L, kP, 1, -0.3, 0, yk_); } } // yavruyu yanına bırakır
    kucakKol(dt); birakEl(dt);
    if (YM.uzat > 0.01 && !KL.uzat) for (var t = -1; t <= 1; t += 2) { var K2 = t < 0 ? KEM.kol_R : KEM.kol_L, D2 = t < 0 ? KEM.onkol_R : KEM.onkol_L, E2 = t < 0 ? KEM.el_R : KEM.el_L; var oy = 0.07 * Math.sin(DR.t * 5); kolYonu(K2, D2, t * 0.3, -0.45 + oy, 0.85, YM.uzat); kolYonu(D2, E2, t * 0.05, 0.05 + oy, 1, YM.uzat); }
    sus = yaklas(sus, (IKI && O.hal === 'egil' && DR.siginak) || (parmakUcu(O.hal) && AT.t < 0) || (BUR.acik && BUR.t <= 0) ? 1 : 0, 7, dt); // kütükte okşamadığı anlarda da "şşş"
    if (sus > 0.01 && KEM.el_R) { kolYonu(KEM.kol_R, KEM.onkol_R, -0.12, -0.05, 1, sus); kolYonu(KEM.onkol_R, KEM.el_R, 0.6, 0.77, -0.22, sus); } // "şşş": parmak dudakta
    if (IS.ad === 'hapsirik' && IS.tut) { var cr = Math.sin(IS.t * 11); kolYonu(KEM.kol_R, KEM.onkol_R, -0.85, 0.15 + 0.35 * cr, 0.2, 1); if (!O.kucakta) kolYonu(KEM.kol_L, KEM.onkol_L, 0.85, 0.15 - 0.35 * cr, 0.2, 1); } // gıdıklanmış gibi çırpınır
    if (IKB) {
      asil = yaklas(asil, O.hal === 'suzul' || (IS.ad === 'yaprak_atla' && IS.t > 1) ? 1 : 0, 7, dt);
      if (asil > 0.01) { kolYonu(KEM.kol_R, KEM.onkol_R, -0.22, 1, 0.34, asil); kolYonu(KEM.onkol_R, KEM.el_R, 0.14, 1, 0.2, asil); kolYonu(KEM.kol_L, KEM.onkol_L, 0.22, 1, 0.34, asil); kolYonu(KEM.onkol_L, KEM.el_L, -0.14, 1, 0.2, asil); } // iki elle sapa asılı
      U.faz = (U.faz || 0) + dt * (2.2 + 5 * (U.vuruk || 0)); /* evre birikir: hız değişirken bacak titremez */ if (asil > 0.01 && O.hal === 'suzul') for (var by = -1; by <= 1; by += 2) { // bacaklar rüzgârda ağır ağır sallanır; halkadan geçince neşeyle tekmeler
        var UB = by < 0 ? KEM.uyluk_R : KEM.uyluk_L, BB = by < 0 ? KEM.baldir_R : KEM.baldir_L, bf = U.faz + by * 1.3, bg = asil * (1 + U.vuruk); if (!UB || !BB) continue;
        kemikCevir(UB, 0, (0.1 + 0.2 * Math.sin(bf)) * bg); kemikCevir(BB, 0, (0.45 + 0.25 * Math.sin(bf + 0.9)) * asil);
      }
      asl = yaklas(asl, O.hal === 'asili' ? 1 : 0, ANI ? 999 : 8, dt); if (asl > 0.01) asiliPoz(asl);
      if (KR.denge > 0.02 && O.hal !== 'asili') { var dg = Math.sin(DR.t * 6.5) * 0.4 + KR.yon * 0.5; kolYonu(KEM.kol_R, KEM.onkol_R, -1, 0.1 + dg, 0.1, KR.denge); kolYonu(KEM.onkol_R, KEM.el_R, -1, 0.2 + dg, 0.1, KR.denge); kolYonu(KEM.kol_L, KEM.onkol_L, 1, 0.1 - dg, 0.1, KR.denge); kolYonu(KEM.onkol_L, KEM.el_L, 1, 0.2 - dg, 0.1, KR.denge); } // cambaz gibi denge
    }
    hava = yaklas(hava, A.var && A.tur === 'mantar' ? 1 : 0, 9, dt);
    saril(dt); if (OKS.t > 0 && IS.ad !== 'yuva_oksa') { OKS.t -= dt; OKS.w = yaklas(OKS.w, OKS.t > 0.3 ? 1 : 0, 9, dt); burunSev(); } else OKS.w = 0;
    if (hava > 0.01) { var c = 0.12 * Math.sin(DR.t * 11); kolYonu(KEM.kol_R, KEM.onkol_R, -0.75, 0.85 + c, 0.15, hava); if (!O.kucakta) kolYonu(KEM.kol_L, KEM.onkol_L, 0.85, 0.55 + c, 0.1, hava); if (KEM.onkol_R) kolYonu(KEM.onkol_R, KEM.el_R, -0.45, 1 + c, 0.1, hava); }
    if (AT.t < 0) return;
    AT.t += dt; var t = AT.t; if (t > 0.75) { AT.t = -1; return; }
    var w = yum(0, 0.07, t) * (1 - yum(0.5, 0.75, t)), s = yum(0.08, 0.28, t); // s: 0 = kol havada, 1 = arkaya savruldu
    if (AT.on && DV.bolum>=4) {
      // Yakındaki Ankilozora alttan ikram, yüksek Uzunboyuna omuz üzerinden atış.
      var yukari=DV.bolum===5, atis=yum(.15,.42,t), agir=yum(0,.175,t)*(1-yum(.47,.75,t));
      if(yukari){
        var aci=kar(-.64,1.08,atis);
        kolYonu(KEM.kol_R,KEM.onkol_R,-.64,Math.cos(aci)*.79,Math.sin(aci),agir);
        kolYonu(KEM.onkol_R,KEM.el_R,-.14,.17,1,yum(0,.76,agir));
        kolYonu(KEM.onkol_R,KEM.el_R,-.15,kar(.96,.64,atis),kar(-.27,1,atis),yum(.38,1,agir));
      }else{
        var aci2=kar(-.17,1.8,atis);
        kolYonu(KEM.kol_R,KEM.onkol_R,-.53,-Math.cos(aci2),Math.sin(aci2),agir);
        kolYonu(KEM.onkol_R,KEM.el_R,-.22,.13+.5*atis,1,agir);
      }
      return;
    }
    if (AT.on) { // beslerken öne atış: kol geriden gelip ileri uzanır
      kolYonu(KEM.kol_R, KEM.onkol_R, -0.4, kar(0.8, 0.25, s), kar(-0.6, 1, s), w); kolYonu(KEM.onkol_R, KEM.el_R, -0.15, kar(0.9, 0.35, s), kar(-0.3, 1, s), w); return;
    }
    if (KEM.gogus) { grup.updateMatrixWorld(true); kemikCevir(KEM.gogus, -0.7 * w, 0.28 * w); } // eğilip geriye döner
    if (KEM.bas) kemikCevir(KEM.bas, -0.95 * w * yum(0.05, 0.2, t), 0); // arkaya bakış
    kolYonu(KEM.kol_R, KEM.onkol_R, -0.45, -0.8, kar(0.55, -0.85, s), w); // karpuzu aşağıdan arkaya yuvarlar
    kolYonu(KEM.onkol_R, KEM.el_R, -0.2, kar(-0.5, -0.45, s), kar(0.8, -0.95, s), w);
    if (!O.kucakta) { kolYonu(KEM.kol_L, KEM.onkol_L, 0.1, -0.8, kar(0.55, -0.7, s), w); kolYonu(KEM.onkol_L, KEM.el_L, -0.4, -0.5, kar(0.8, -0.7, s), w); }
  }
  /* kitabın en güzel karesi: iki kol burnun iki yanına, yanak burna yaslı, yüz yarı dönük kameraya (basDon) */
  function burunYeri() { vN2 = vN2 || new THREE.Vector3(); var T = DV.trex; if (!T || !T.burun) return null; T.burun(vN2); return vN2; }
  function kamEks(n) { var k = DV.ctx.kamera.position, x = k.x - n.x, z = k.z - n.z, u = Math.hypot(x, z) || 1; return { x: x / u, z: z / u, sx: z / u, sz: -x / u }; } // (x,z): kameraya, (sx,sz): ekranda sağa
  /* burun çerçevesi: U = burnun üst-ön yüzeyi, (fx,fz) burnun baktığı yön, (yx,yz) burnun kameraya bakan yanı */
  function burunEks() {
    var T = DV.trex, G_ = T && T.G; if (!G_ || !G_.ucu || !G_.kemik.burun || !G_.kemik.bas) return null; vU = vU || new THREE.Vector3(); vN2 = vN2 || new THREE.Vector3();
    G_.kemik.burun.updateWorldMatrix(true, false); vU.copy(G_.ucu).applyMatrix4(G_.kemik.burun.matrixWorld); G_.kemik.bas.getWorldPosition(vN2);
    var fx = vU.x - vN2.x, fz = vU.z - vN2.z, u = Math.hypot(fx, fz) || 1, k = DV.ctx.kamera.position; fx /= u; fz /= u; var yx = -fz, yz = fx; if (yx * (k.x - vU.x) + yz * (k.z - vU.z) < 0) { yx = -yx; yz = -yz; }
    return { u: vU, fx: fx, fz: fz, yx: yx, yz: yz };
  }
  function sarilYuru(dt) { // burnun ucunda, kamera yanında: gövde burna ~50° dönük
    var e = burunEks(); if (!e || Math.hypot(e.u.x - S.x, e.u.z - S.z) > 3.5) return false;
    var tx = e.u.x + e.fx * SAR.on + e.yx * SAR.yan, tz = e.u.z + e.fz * SAR.on + e.yz * SAR.yan, ux = tx - S.x, uz = tz - S.z, u = Math.hypot(ux, uz);
    if (u > 1e-3) { var ad = Math.min(u, 0.9 * dt); S.x += ux / u * ad; S.z += uz / u * ad; S.m = -S.z; S.d = S.x - Y.egri(S.m); IS.x = S.x; IS.z = S.z; }
    var k = DV.ctx.kamera.position, by = Math.atan2(e.u.x - e.fx * 0.25 - S.x, e.u.z - e.fz * 0.25 - S.z), fark = DV.aciFark(by, Math.atan2(k.x - S.x, k.z - S.z));
    bakYonu(by + kis(fark, -0.87, 0.87), dt); return true;
  }
  function bakYonu(y, dt) { S.yon += DV.aciFark(S.yon, y) * (1 - Math.exp(-7 * dt)); }
  /* eller için deride birer nokta bir kez seçilir (burnun iki yanı), sonra kol o noktayı izler: anne başını oynatsa da el derinin üstünde kalır */
  function elNoktalari(e) {
    var kk = DV.trex.G.grup, i, en = [1e9, 1e9], hed = [];
    for (i = 0; i < 2; i++) { var q = SAR.el[i]; hed.push(new THREE.Vector3(e.u.x - e.fx * q[0] + e.yx * q[1], e.u.y + q[2], e.u.z - e.fz * q[0] + e.yz * q[1])); }
    var v = new THREE.Vector3(); SR.nok = []; kk.updateMatrixWorld(true);
    kk.traverse(function (o) { if (!o.isSkinnedMesh || !o.visible || /goz|dis|dil/i.test(o.material.name)) return; for (var i = 0, c = o.geometry.attributes.position.count; i < c; i++) {
      o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); for (var j = 0; j < 2; j++) { var u = v.distanceToSquared(hed[j]); if (u < en[j]) { en[j] = u; SR.nok[j] = { o: o, i: i }; } } } });
    if (!SR.nok[0] || !SR.nok[1]) SR.nok = null;
  }
  function saril(dt) {
    var ac = IS.ad === 'yuva_oksa' && IS.faz > 0, e = ac || SR.w > 0.01 ? burunEks() : null; SR.w = yaklas(SR.w, ac && e && Math.hypot(e.u.x - S.x, e.u.z - S.z) < 1.3 ? 1 : 0, 4, dt); if (SR.w < 0.01) { SR.nok = null; return; }
    if (!e || !KEM.kol_R) return; if (!SR.nok) elNoktalari(e); if (!SR.nok) return; vE = vE || new THREE.Vector3(); vO = vO || new THREE.Vector3();
    if (KEM.gogus) kemikCevir(KEM.gogus, 0, SAR.egil * SR.w);
    grup.updateMatrixWorld(true);
    /* hangi kol hangi noktaya: burna doğru bakarken soldaki nokta sol ele (kollar çaprazlanmasın) */
    var lx = Math.cos(S.yon), lz = -Math.sin(S.yon), P2 = [], i, j;
    for (j = 0; j < 2; j++) { var nk = SR.nok[j], v = new THREE.Vector3(); nk.o.getVertexPosition(nk.i, v).applyMatrix4(nk.o.matrixWorld); P2.push(v); }
    var solIlk = (P2[0].x - P2[1].x) * lx + (P2[0].z - P2[1].z) * lz > 0;
    for (var yan = -1; yan <= 1; yan += 2) { var K = yan < 0 ? KEM.kol_R : KEM.kol_L, D = yan < 0 ? KEM.onkol_R : KEM.onkol_L, E = yan < 0 ? KEM.el_R : KEM.el_L; if (!K || !D || !E) continue;
      var h = P2[(yan > 0) === solIlk ? 0 : 1], ux = h.x - e.u.x + e.fx * 0.3, uz = h.z - e.u.z + e.fz * 0.3, u = Math.hypot(ux, uz) || 1; // ux,uz: burnun ortasından dışarı
      vO.set(h.x + ux / u * 0.05, h.y + 0.05 + 0.035 * Math.sin(DR.t * 3 + yan), h.z + uz / u * 0.05); for (i = 0; i < 4; i++) { yumusakYonelt(D, E, vO, SR.w); yumusakYonelt(K, E, vO, SR.w); } }
  }
  /* burun okşama: sağ el annenin burnunda, parmağın gezdirme oranıyla sağa sola, aşağı yukarı gezer */
  var OKS = { t: 0, w: 0, oran: 0, g: 0 }, vO, vE;
  function burunSev() {
    var K = KEM.kol_R, D = KEM.onkol_R, E = KEM.el_R, T = DV.trex; if (!K || !D || !E || !T || !T.burun) return;
    vO = vO || new THREE.Vector3(); vE = vE || new THREE.Vector3(); T.burun(vO); OKS.g = yaklas(OKS.g, OKS.oran, 10, 1 / 60);
    var ux = vO.x - S.x, uz = vO.z - S.z, u = Math.hypot(ux, uz); if (IS.ad === 'yuva_oksa' && u > 0.45 && u < 2.5) { var ad = Math.min(u - 0.45, 0.015); S.x += ux / u * ad; S.z += uz / u * ad; S.m = -S.z; S.d = S.x - Y.egri(S.m); IS.x = S.x; IS.z = S.z; } // kol yetsin diye sokulur
    var a = OKS.g * PI * 5, yx = Math.cos(S.yon), yz = -Math.sin(S.yon); vO.x += yx * 0.16 * Math.sin(a); vO.z += yz * 0.16 * Math.sin(a); vO.y += 0.07 * Math.sin(a * 2);
    grup.updateMatrixWorld(true); E.getWorldQuaternion(EL.q);
    for (var i = 0; i < 4; i++) { yumusakYonelt(D, E, vO, OKS.w); yumusakYonelt(K, E, vO, OKS.w); }
    E.parent.getWorldQuaternion(qA).invert(); E.quaternion.copy(qA).multiply(EL.q);
  }
  function yumusakYonelt(k, uc, hedef, w) { k.getWorldPosition(vA); uc.getWorldPosition(vB).sub(vA).normalize(); vE.subVectors(hedef, vA).normalize(); qC.setFromUnitVectors(vB, vE); qB.identity(); qB.slerp(qC, w); qC.copy(qB); dunyaCevir(k, qC); }
  /* başın bakışı: yavruya, T. rex'e ya da gidilen yere */
  function bakis(dt, hal) {
    var var_ = true, guc = 1, a = IS.ad, yv = DR.yavru, ustS = -0.6;
    if (hal === 'heykel' || hal === 'bin' || UST.ad) a = 'klip'; // poz bozulmasın
    if (BUR.acik) a = 'sustur';
    if (a === 'sustur') { if (DV.kamera && DV.kamera.ad === 'kutuk_sus') var_ = false; else { DV.yavru.basYeri(vC); guc = 0.8; } } // yakın planda yüzü kameraya (basDon)
    else if (a === 'yuva_son') var_ = false; // yüzü bize (basDon)
    else if (a === 'gok_golge') { var gn = DR.bakNokta; if (gn) { vC.set(gn.x, gn.y, gn.z); ustS = -0.9; } else var_ = false; }
    else if (DR.bakNokta && a !== 'gok_golge' && isFinite(DR.bakNokta.x)) { vC.set(DR.bakNokta.x, DR.bakNokta.y, DR.bakNokta.z); guc = 1; ustS = -0.9; }
    else if (B3) var_ = bakis3(a, hal);
    else if (IKI && (a || DR.siginak || DR.mod === 'gizlilik')) var_ = bakis2(a);
    else if (a === 'yuva_oksa' && SR.w > 0.3) var_ = false;
    else if (a === 'yuva_oksa' || a === 'trex_cikis' || a === 'kutuk_goz' || a === 'yuva_varis' || a === 'yuva_gerilim' || (a === 'yuva_kavusma' && IS.t > 2)) trexBas(vC);
    else if (a === 'yuva_kavusma' || SARIL[a] || a === 'yumurta_catla' || a === 'halka') vC.set(IS.bx, Y.yukseklik(IS.bx, IS.bz) + 0.3, IS.bz);
    else if (a) var_ = false;
    else if ((hal === 'egil' || hal === 'dur') && DR.mod === 'gizlilik' && DR.trex.hal !== 'yok') { trexBas(vC); guc = hal === 'egil' ? 0.85 : 0.6; }
    else if (DR.mod === 'kesif' && !O.kucakta && YUMURTA && DR.basladi && Math.hypot(S.x - YUMURTA.x, S.z - YUMURTA.z) < 9) { if (yv.x || yv.z) vC.set(yv.x, yv.y + 0.3, yv.z); else vC.set(YUMURTA.x, YUMURTA.y + 0.3, YUMURTA.z); guc = 0.8; }
    else if (hal === 'dur' && O.kucakta && (DR.t % 9) < 2.4) { vC.set(S.x + Math.sin(S.yon) * 0.4, S.y + 0.45, S.z + Math.cos(S.yon) * 0.4); guc = 0.8; } // kucağındaki yavruya
    else var_ = false;
    var ty = 0, tp = 0;
    if (!a && abs(yanV) > 1.5 && hal !== 'yuvarlan') { ty = -kis(yanV * 0.09, -0.65, 0.65); var_ = false; } // gittiği yana bakar
    if (var_ && TEK.ad !== 'uzan' && hal !== 'yuvarlan') {
      var dx = vC.x - S.x, dy = vC.y - (S.y + 0.98), dz = vC.z - S.z, u = Math.hypot(dx, dz); ty = DV.aciFark(S.yon, Math.atan2(dx, dz)); if (abs(ty) > 2.4) ty = 0;
      ty = kis(ty, -1.25, 1.25) * guc; tp = kis(-Math.atan2(dy, Math.max(u, 0.2)), ustS, 0.55) * guc;
    }
    // Önden takibin ilk anında, ikramı yakalarken ve yanına gelince omuz üstünden bak.
    // Dost tam arkaya geçince öbür omza birden dönmesin.
    if (DV.bolum>=4 && !DR.bakNokta) {
      var r45=DV.yaris45, p45=r45&&r45.pay, b45=DR.trex.bas;
      if (p45 && r45.on && !r45.dur && b45 && !A.var && !r45.hop) {
        var e45=p45.hediye, t45=r45.t-(e45?e45.t:p45.oyun||p45.ilk);
        var w45=e45 ? yum(.60,.98,t45)*(1-yum(1.21,1.62,t45)) :
          p45.oyun ? yum(.1,.84,t45)*(1-yum(1.93,2.78,t45)) :
          yum(.25,.72,t45)*(1-yum(.89,1.43,t45));
        if (w45>.001) {
          var ax=b45.x-S.x, az=b45.z-S.z, uzak45=Math.hypot(ax,az);
          var yon45=DV.aciFark(S.yon,Math.atan2(ax,az));
          if (!p45.omuz || w45<.12 || abs(yon45)<1.96) p45.omuz=yon45<0?-1:1;
          var boyun45=(r45.surf ? .27 : e45 ? .54 : p45.oyun ? .69 : .57)*w45;
          ty=p45.omuz*Math.min(abs(yon45)*w45,boyun45);
          // Bekleme klibi bazen kendi başına sağa sola bakar.
          if (hal==='dur' && KEM.bas && BD.dur) {
            KEM.bas.getWorldQuaternion(qA); qA.multiply(qB.copy(BD.dur).invert());
            vA.set(0,0,1).applyQuaternion(qA);
            ty=kis(ty-DV.aciFark(S.yon,Math.atan2(vA.x,vA.z))*w45,-.88,.88);
          }
          tp=kis(-Math.atan2(b45.y-S.y-.98,Math.max(.1,uzak45)),r45.surf?-.08:-.23,.18)*w45;
          var_=!r45.surf && abs(yon45)<1.7 && w45>.54;
          if (var_) vC.copy(b45);
        }
      }
    }
    basDon(dt); YB.hedefVar = var_ && ty !== 0; YB.hedef = vC; YB.oy = ty - bakYaw; YB.op = tp - bakPit; // gözler başın önünde gider
    var bk = a === 'yuva_son' ? 3 : 6; if (ANI) { bakYaw = ty; bakPit = tp; } else { bakYaw = yaklas(bakYaw, ty, bk, dt); bakPit = yaklas(bakPit, tp, bk, dt); }
    if (abs(bakYaw) + abs(bakPit) < 0.01 || !KEM.bas || !mixer) return;
    grup.updateMatrixWorld(true);
    if (KEM.gogus) kemikCevir(KEM.gogus, bakYaw * 0.18, 0); if (KEM.boyun) kemikCevir(KEM.boyun, bakYaw * 0.32, bakPit * 0.4); kemikCevir(KEM.bas, bakYaw * 0.5, bakPit * 0.6);
  }
  function bakis2(a) { // 2. bölüm: gökteki anneye, çantadan çıkan yavruya, mağara tavanındaki deliğe bakış
    if (a === 'klip' || a === 'zirve_son' || a === 'zirve_gokyuzu') return false;
    if (a === 'gaga1' || a === 'gaga2') { vC.set(IS.bx, S.y + 5, IS.bz); return true; }
    if (a === 'zirve_canta' || a === 'zirve_kanat' || a === 'zirve_ucus' || a === 'zirve_kavusma') { if (a === 'zirve_canta' && IS.t < 2.6) { vC.set(S.x + Math.cos(S.yon) * 2 - Math.sin(S.yon), S.y + 0.8, S.z - Math.sin(S.yon) * 2 - Math.cos(S.yon)); return true; } var y = DR.yavru; if (y.x || y.z) { vC.set(y.x, y.y + 0.25, y.z); return true; } }
    if (a === 'veda' && IS.t > 2.3 && DV.dostlar && DV.dostlar.minikBas && DV.dostlar.minikBas(vC)) return true; // küçük dostuna eğilip bakar
    if (a === 'veda' || a === 'yaprak_atla' || a === 'yaprak_in') return false;
    if (DR.trex.hal === 'yok') { if (a !== 'golge_gecis') return false; vC.set(S.x + Math.sin(S.yon) * 6, S.y + 9, S.z + Math.cos(S.yon) * 6); return true; }
    trexBas(vC); return true;
  }
  /* kucaklama ve düşünce balonu: klip başı öne gömse de yüz görünsün; en çok ~10° eğik, yanağı yavruya yatık, gülerek kameraya bakar */
  function basDon(dt) {
    var susPlan = DV.kamera && DV.kamera.ad === 'kutuk_sus', ac = susPlan || IS.ad === 'yuva_son' || (IS.ad === 'yuva_oksa' && SR.w > 0.3) || (SARIL[IS.ad] && IS.t > 0.9 && !DR.kontrol); BD.w = yaklas(BD.w, ac ? 1 : 0, 7, dt); if (BD.w < 0.01 || !BD.dur || !KEM.bas) return;
    qD = qD || new THREE.Quaternion(); vD = vD || new THREE.Vector3(); grup.updateMatrixWorld(true);
    var k = DV.ctx.kamera.position, dx = k.x - S.x, dz = k.z - S.z, yaw = kis(DV.aciFark(S.yon, Math.atan2(dx, dz)), -0.9, 0.9), pit = kis(-Math.atan2(k.y - (S.y + 0.95), Math.hypot(dx, dz)), -0.2, 0.08);
    var yan = 1, bn = IS.ad === 'yuva_oksa' && burunYeri(); if (bn) { vD.copy(bn); grup.worldToLocal(vD); yan = vD.x < 0 ? -1.3 : 1.3; } else if (DV.yavru.basYeri) { DV.yavru.basYeri(vD); grup.worldToLocal(vD); yan = vD.x < 0 ? -1 : 1; }
    qC.setFromAxisAngle(vA.set(0, 1, 0), S.yon + yaw); qB.setFromAxisAngle(vA.set(1, 0, 0), pit); qC.multiply(qB); qB.setFromAxisAngle(vA.set(0, 0, 1), -yan * 0.2); qC.multiply(qB).multiply(BD.dur); // hedef (dünya)
    KEM.bas.getWorldQuaternion(qD); qD.slerp(qC, BD.w); KEM.bas.parent.getWorldQuaternion(qA).invert(); KEM.bas.quaternion.copy(qA).multiply(qD); KEM.bas.updateMatrixWorld(true);
  }
  /* son kare: sağ avuç annenin yanağında. Deride bir nokta bir kez seçilir, sonra kol o noktayı izler (anne başını oynatsa da el kopmaz) */
  var EL = { ag: null, i: 0 };
  function yanakBul() {
    EL.ag = null; var kk = DV.trex && DV.trex.G && DV.trex.G.grup; if (!kk || !KEM.kol_R || !KEM.el_R) return;
    var en = 1e9, sx = Math.sin(S.yon), sz = Math.cos(S.yon), hx = S.x + sx * 0.4, hy = S.y + 0.93, hz = S.z + sz * 0.4; kk.updateMatrixWorld(true);
    kk.traverse(function (o) { if (!o.isSkinnedMesh || !o.visible || /goz|dis|dil/i.test(o.material.name)) return; for (var i = 0, c = o.geometry.attributes.position.count; i < c; i += 2) {
      o.getVertexPosition(i, vA).applyMatrix4(o.matrixWorld); var a = vA.x - hx, b = (vA.y - hy) * 1.6, e = vA.z - hz, u = a * a + b * b + e * e; if (u < en) { en = u; EL.ag = o; EL.i = i; } } });
    if (en > 1) { EL.ag = null; return; }
    yanakYeri(vA); var dx = vA.x - S.x, dz = vA.z - S.z, uz = Math.hypot(dx, dz), ad = kis(uz - 0.37, -0.15, 0.4); // kol boyuna göre yarım adım sokul
    if (uz > 0.05) { S.x += dx / uz * ad; S.z += dz / uz * ad; S.m = -S.z; S.d = S.x - Y.egri(S.m); IS.x = S.x; IS.z = S.z; yaz(); }
  }
  function yanakYeri(v) { EL.ag.getVertexPosition(EL.i, v).applyMatrix4(EL.ag.matrixWorld); }
  function dunyaCevir(k, q) { k.parent.getWorldQuaternion(qA); qB.copy(qA).invert(); k.quaternion.premultiply(qA).premultiply(q).premultiply(qB); k.updateMatrixWorld(true); }
  function yanakSev() {
    var K = KEM.kol_R, D = KEM.onkol_R, E = KEM.el_R, i; if (!EL.ag || !D) return; grup.updateMatrixWorld(true);
    yanakYeri(vC); K.getWorldPosition(vA); var a = IS.t * 1.5; vC.y += 0.035 * Math.sin(a); // usul usul aşağı yukarı
    vB.copy(vA).sub(vC).normalize(); vC.addScaledVector(vB, 0.075); E.getWorldQuaternion(EL.q);
    for (i = 0; i < 6; i++) { yonelt(D, E, vC); yonelt(K, E, vC); } // dirsek ve omuz sırayla hedefe döner
    E.parent.getWorldQuaternion(qA).invert(); E.quaternion.copy(qA).multiply(EL.q);
  }
  function yonelt(k, uc, hedef) { k.getWorldPosition(vA); uc.getWorldPosition(vB).sub(vA).normalize(); vA.subVectors(hedef, vA).normalize(); qC.setFromUnitVectors(vB, vA); dunyaCevir(k, qC); }
  function kemikCevir(k, yaw, pit) { // gövde eksenlerinde ek dönüş: yerel' = P^-1 · D · P · yerel (P: üst kemiğin gövdeye göre dönüşü)
    k.parent.updateWorldMatrix(true, false); qA.setFromRotationMatrix(k.parent.matrixWorld); qB.setFromRotationMatrix(grup.matrixWorld).invert(); qA.premultiply(qB);
    qC.setFromAxisAngle(vA.set(0, 1, 0), yaw); qB.setFromAxisAngle(vA.set(1, 0, 0), pit); qC.multiply(qB);
    k.quaternion.premultiply(qA).premultiply(qC).premultiply(qA.invert());
  }
  /* yüz: anı src/yuz.js'e anlatır, mimiği ve bakışı o yönetir */
  function yuzler(dt, hal) {
    if (KEYIF.t > 0) KEYIF.t -= dt; if (!DV.yuz || !DV.yuz.kare) return; var B = YB;
    B.hal = hal; B.sahne = IS.ad; B.st = IS.t; B.faz = IS.faz; B.sus = sus; B.sustur = BUR.acik; B.tek = TEK.ad; B.ust = UST.ad; B.zip = A.var || hava > 0.3; B.keyif = KEYIF.t; B.tut = KK.tut; B.gul = KK.gul; B.kap = KK.w; B.gidik = HK.gidik;
    B.tik = YM.tikT; B.cik = YM.cik; B.oksa = SR.w; B.mod = DR.mod; B.hiz = abs(S.hizV); B.ani = ANI > 0; B.kam = BD.w; DV.yuz.kare(dt, B);
  }

  /* T. rex koklaması (heykel 3. tur): saçı nefesle uçuşur, yanaklarını şişirip gülmemeye çalışır; sonra rahatlayıp kıkırdar */
  var KK = { tut: 0, gul: 0, nefes: 9, w: 0 };
  function kokla(dt) {
    if (KK.tut > 0) KK.tut -= dt; else if (KK.gul > 0) KK.gul -= dt; KK.nefes += dt;
    if (DR.an !== 'egrelti') KK.tut = KK.gul = 0;
    KK.w = yaklas(KK.w, KK.tut > 0 ? 1 : 0, KK.tut > 0 ? 9 : 14, dt); if (KK.w < 0.01) KK.w = 0;
    if (!mixer) return;
    var n = KK.nefes < 0.75 ? Math.sin(KK.nefes / 0.75 * PI) : 0;
    if (KEM.sac && n > 0) kemikCevir(KEM.sac, 0.1 * n * Math.sin(DR.t * 31), -0.3 * n + 0.09 * n * Math.sin(DR.t * 23)); // nefesle geriye savrulup titrer
    if (KEM.boyun && KK.gul > 0) kemikCevir(KEM.boyun, 0, 0.07 * Math.sin(DR.t * 17) * Math.min(1, KK.gul)); // kıkır kıkır
  }

  /* ---------- ana adım ---------- */
  var YV = 0, sonHiz = 0, sonYanD = 0, yanV = 0;
  function yaz() { O.x = S.x; O.y = S.y; O.z = S.z; O.m = S.sonM = S.m; O.d = S.sonD = S.d; O.yon = S.yon; O.yer = S.yer; O.hiz = abs(S.hizV); O.gizli = !!S.cali; }
  function halBul() {
    if (IKB && DR.kap) return 'asili'; if (BN.var) return BN.ayakta ? 'dur' : 'bin'; if (IKI && DR.mod === 'ucus') return 'suzul';
    if (IKI && DR.siginak && abs(S.hizV) < 0.3 && !IS.ad && !A.var && DR.golgeTur && DR.golgeTur.faz !== 'uzak') return 'egil';
    if (HK.don) return 'heykel'; if (GZ.var) return 'gayzer'; if (GID.t > 0) return 'gidik'; if (DVL.var && !A.var) return 'davul';
    if (IS.ad === 'hapsirik') return IS.faz ? 'kalk' : 'yuvarlan'; if (S.kayda) return 'kay'; if (A.var) return 'zipla'; if (TEK.ad && !TEK.zip) return TEK.ad; if (oksuyor()) return 'oksa';
    if (kutukIcinde(0.4)) return 'emekle'; if (S.cali && DR.mod !== 'kovalamaca' && !DR.heykel) return 'egil'; if (S.suda) return 'su';
    var av = abs(S.hizV); return av < 0.3 ? 'dur' : av < 2.6 ? 'yuru' : 'kos';
  }
  /* heykel oyunu: uyarıda parmak kalkınca hemen, ilk turda bakınca her durumda donar */
  function heykel() {
    var hk = DR.an === 'egrelti' && DR.heykel;
    if (!hk || hk.faz === 'bitti' || IS.ad) { HK.don = false; HK.gidik = 0; return null; }
    HK.tur = kis(hk.tur || 1, 1, 3);
    var sirasi = hk.faz === 'uyari' || hk.faz === 'bak'; // bir kez donan, T. rex dönene dek heykel kalır; parmak hâlâ basılıysa 0,5 sn pay trex.js'te
    if (KK.tut > 0 || KK.gul > 0) { HK.gidik = 0; HK.don = true; return hk; } // T. rex koklarken yerinden kıpırdamaz
    HK.don = sirasi && HK.gidik <= 0 && (HK.don || !G.var || (hk.faz === 'bak' && HK.tur === 1));
    return hk;
  }
  /* binek: dostlar.js oturağın yerini her karede verir (t: oturma oranı); biniş, iniş burada yumuşatılır */
  /* BASAMAKLI BİNME (SPEC6 §3): dostlar DV.binme.basamak(ad, i, v, inis) ile deri üstündeki basamakları, binek.s ile yolun neresinde olunduğunu verir
     (binişte 0→n+1, inişte n+1→0; tam sayıda ayak basamakta, kesirde zıplayış). Feza önce kalkış yerine yürür (BY), sonra basa basa çıkar. */
  var BY = { var: false, x: 0, z: 0, t: 0 }, BP = null, BQ = null, BA = { i: -1, bx: 0, by: 0, bz: 0, rx: 0, ry: 0, rz: 0, faz: '' };
  function basamakli(ad, inis) { return !!(DV.binme && DV.binme.sayi && DV.binme.basamak && DV.binme.basamak(ad, 0, BP, inis) && isFinite(BP.x + BP.y + BP.z)); }
  /* dik yanaktan tırmanırken gövde dışarıda kalsın: basamak başına yana pay (binek ekseninden dışarı) */
  var BAC = { anne: 0.3, uzunboyun: 0.28, ptero: 0.12 }, OTY = { v: 0, anne: 0.03, ptero: -0.33, kaplumbaga: -0.15, uzunboyun: -0.06 }; // oturuşta kalça deriye değsin: bineğe göre yükseklik düzeltmesi (m)
  var DIS = { ucboynuz: [0, 0.12, 0.08, 0] };
  function disari(b, v, i) { var L_ = DIS[b.ad], p = L_ ? L_[Math.min(i, L_.length - 1)] : 0; if (!p) return; var yx = Math.cos(b.yon || 0), yz = -Math.sin(b.yon || 0), t = (v.x - b.x) * yx + (v.z - b.z) * yz; t = t < 0 ? -p : p; v.x += yx * t; v.z += yz * t; }
  /* geniş gövdeli bineklere biniş/iniş: gövdenin yanına gelir, dışından yay çizip sırta yukarıdan iner; inişte tersi. Süre binek.s yolununkiyle aynı */
  var YAY = { anne: { d: 2.35, h: 1.15, s: 0.54 }, ucboynuz: { d: 1.9, h: 0.95, s: 0.54 }, ptero: { d: 0, h: 1.05, s: 0.5 } }, YY = { f: '', t: 0, yan: 0, T: 0, a: 0, F: { x: 0, y: 0, z: 0 }, Q: { x: 0, y: 0, z: 0 }, no: -1 };
  function yanYer(b, v, yan) { var w = YAY[b.ad].d * yan, c = Math.cos(b.yon || 0), s = Math.sin(b.yon || 0); v.x = b.x + c * w; v.z = b.z - s * w; v.y = zemin(v.x, v.z); }
  function yanSec(b) { var c = Math.cos(b.yon || 0), s = -Math.sin(b.yon || 0), t = (S.x - b.x) * c + (S.z - b.z) * s; if (abs(t) < 0.35) { var k = DV.ctx.kamera.position; t = (k.x - b.x) * c + (k.z - b.z) * s; } return t < 0 ? -1 : 1; }
  function yaySeg(A_, B_, e, h, no) { // bir hoplayış: önce yükselir, sonra yana kayar
    e = kis(e, 0, 1); var yk = B_.y > A_.y ? Math.pow(e, 1.3) : 1 - Math.pow(1 - e, 1.3); BN.x = kar(A_.x, B_.x, yk); BN.z = kar(A_.z, B_.z, yk); BN.y = kar(A_.y, B_.y, e) + 4 * h * e * (1 - e); BN.ox = BN.oy = BN.oz = 0; if (YY.kav) { var kv_ = YY.kav * 4 * e * (1 - e) * (no === 3 ? 1.25 - 0.5 * e : 0.75 + 0.5 * e); BN.x += YY.kx * kv_; BN.z += YY.kz * kv_; }
    if (e > 0 && e < 1) { if (YY.no !== no) { YY.no = no; yerOlay('zipla'); } } else if (e >= 1 && YY.no === no) { YY.no = -1; A.inT = 0; yerOlay('in'); KEYIF.t = Math.max(KEYIF.t, 0.6); }
  }
  function yayBinis(b, f) {
    var o = YAY[b.ad], UC = 0.86, inis = f === 'in', n = DV.binme.sayi(b.ad, inis) + 1, pt = b.ad === 'ptero', e, e2, yon = BN.yon;
    if (inis && b.s >= n - 0.001) { YY.f = ''; BN.x = b.x; BN.y = b.y; BN.z = b.z; BN.ox = BN.oy = BN.oz = 0; BN.k = 1; BN.ayakta = false; if (b.yon !== undefined) BN.yon = b.yon; return; } // daha inmeye başlamadı
    if (YY.f !== f) {
      YY.f = f; YY.t = 0; YY.no = -1; YY.T = n * (inis ? o.s : 0.54) - 0.06; BA.i = -1; YY.F.x = BN.fx; YY.F.y = BN.fy; YY.F.z = BN.fz;
      if (pt) { DV.binme.basamak('ptero', 1, BP, inis); YY.Q.x = BP.x; YY.Q.y = BP.y; YY.Q.z = BP.z; DV.binme.basamak('ptero', 0, BP, inis); }
      else if (inis) { DV.binme.basamak(b.ad, 0, BP, true); var c = Math.cos(b.yon || 0), s = -Math.sin(b.yon || 0), t = (BP.x - b.x) * c + (BP.z - b.z) * s, ek = (t < 0 ? -1 : 1) * Math.max(0, o.d - abs(t)); YY.Q.x = BP.x + c * ek; YY.Q.z = BP.z + s * ek; YY.Q.y = zemin(YY.Q.x, YY.Q.z); }
      else yanYer(b, YY.Q, YY.yan || yanSec(b));
      if (inis) { YY.F.x = BP.x; YY.F.y = BP.y; YY.F.z = BP.z; } YY.a = !inis && Math.hypot(YY.Q.x - BN.fx, YY.Q.z - BN.fz) > 0.3 ? 0.42 : 0;
    }
    YY.t += YY.dt; var t_ = YY.t, T = YY.T; YY.kav = 0; if (pt && (inis ? t_ < T * 0.64 : t_ >= YY.a)) { YY.kav = 0.95; YY.kx = Math.cos(b.yon || 0); YY.kz = -Math.sin(b.yon || 0); if ((YY.Q.x - b.x) * YY.kx + (YY.Q.z - b.z) * YY.kz < 0) { YY.kx = -YY.kx; YY.kz = -YY.kz; } } // boynun değil, kanadın yanından
    if (!inis) {
      if (t_ < YY.a) { e = t_ / YY.a; yaySeg(YY.F, YY.Q, e, 0.3, 1); BN.k = 0; BN.ayakta = true; yon = Math.atan2(YY.Q.x - YY.F.x, YY.Q.z - YY.F.z); }
      else { e = (t_ - YY.a - 0.14) / ((pt ? T : Math.min(T, YY.a + 0.14 + UC)) - YY.a - 0.14); e2 = kis(e, 0, 1); yaySeg(YY.Q, b, e, o.h, 2); BN.k = yum(0.74, 0.98, e2); BN.ayakta = e2 < 0.8; yon = e2 < 0.5 || b.yon === undefined ? Math.atan2(b.x - YY.Q.x, b.z - YY.Q.z) : b.yon; }
    } else {
      var t1 = pt ? T * 0.64 : Math.min(T - 0.1, 0.04 + UC); // tek sıçrayış 0,86 sn: havada asılı kalmaz
      if (t_ < t1 || !pt) { e = (t_ - 0.04) / (t1 - 0.04); e2 = kis(e, 0, 1); yaySeg(b, YY.Q, e, o.h, 3); BN.k = 1 - yum(0, 0.22, e2); BN.ayakta = e2 > 0.1; yon = Math.atan2(YY.Q.x - b.x, YY.Q.z - b.z); }
      else { e = (t_ - t1 - 0.1) / (T - t1 - 0.14); yaySeg(YY.Q, YY.F, e, 0.3, 4); BN.k = 0; BN.ayakta = true; yon = Math.atan2(YY.F.x - YY.Q.x, YY.F.z - YY.Q.z); }
    }
    BN.yon = yon; e = kis(e, 0, 1);
    if (BN.ayakta && e >= 1 && !pt) { if (TEK.ad === 'zipla' && TEK.hiz === 0) { TEK.hiz = 1; TEK.sure = 0.75; TEK.t = 0.62; } } // kondu: doğrulur
    else if (BN.ayakta) { if (TEK.ad !== 'zipla') tekOynat('zipla', 9, 1); TEK.hiz = 0; TEK.t = kar(0.1, 0.62, e); } else if (TEK.ad === 'zipla') TEK.ad = '';
  }
  /* babaya biniş/iniş: iki canlı sıçrayış. Çömelir → ensesine zıplar → iki ayağıyla sırta basıp yaylanır → havada dönüp oturur; inişte tersi. Kendi saatiyle yürür (binek.s'ten kısa sürer), kalan sürede oturur / yerde durur */
  var BB = { f: '', t: 0, no: 0, F: { x: 0, y: 0, z: 0 }, P: { x: 0, y: 0, z: 0 }, ex: 0, ez: 0 }, BBS = { bin: [0.12, 0.62, 0.88, 1.40], in: [0.06, 0.52, 0.78, 1.28] };
  function babaBinis(b, f) {
    var inis = f === 'in', Z = BBS[f], n = DV.binme.sayi('baba', inis) + 1, t, no, e, A_, B_, h;
    if (inis && b.s >= n - 0.001) { BB.f = ''; BN.x = b.x; BN.y = b.y; BN.z = b.z; BN.ox = BN.oy = BN.oz = 0; BN.k = 1; BN.ayakta = false; if (b.yon !== undefined) BN.yon = b.yon; return; } // daha inmeye başlamadı
    if (BB.f !== f) { BB.f = f; BB.t = 0; BB.no = -1; BB.F.x = BN.fx; BB.F.y = BN.fy; BB.F.z = BN.fz; }
    t = BB.t += YY.dt; no = t < Z[0] ? 0 : t < Z[1] ? 1 : t < Z[2] ? 2 : t < Z[3] ? 3 : 4;
    /* orta durak deri üstünde */
    DV.binme.basamak('baba', 1, BP, inis); DV.binme.basamak('baba', 3, BQ, inis); BB.ex = BQ.x - BP.x; BB.ez = BQ.z - BP.z; h = Math.hypot(BB.ex, BB.ez) || 1; BB.ex /= h; BB.ez /= h;
    DV.binme.basamak('baba', 2, BP, inis); BB.P.x = BP.x; BB.P.y = BP.y; BB.P.z = BP.z; if (inis) { DV.binme.basamak('baba', 0, BP, true); BB.F.x = BP.x; BB.F.y = BP.y; BB.F.z = BP.z; }
    A_ = no < 2 ? inis ? b : BB.F : no === 2 ? BB.P : BB.P; B_ = no < 2 ? BB.P : no === 2 ? BB.P : inis ? BB.F : b;
    e = no === 1 ? (t - Z[0]) / (Z[1] - Z[0]) : no === 3 ? (t - Z[2]) / (Z[3] - Z[2]) : no === 4 ? 1 : 0;
    var yk = B_.y > A_.y ? Math.pow(e, no === 1 ? 2.1 : 1.25) : no === 3 ? Math.pow(e, 1.15) : 1 - Math.pow(1 - e, 1.25); // önce yükselir, sonra yana; inerken önce açılır
    BN.x = kar(A_.x, B_.x, yk); BN.z = kar(A_.z, B_.z, yk); BN.y = kar(A_.y, B_.y, e) + 4 * (inis ? no === 3 ? 0.62 : 0.5 : no === 1 ? 0.34 : 0.32) * e * (1 - e); BN.ox = BN.oy = BN.oz = 0; if (no < 4) deriSec('baba', 2, inis, no === 2 ? 1 : no === 1 ? yum(0.8, 1, e) : no === 3 ? 1 - yum(0, 0.15, e) : 0); DB.duz = inis ? no === 2 ? 1 : no === 3 ? 1 - yum(0.12, 0.28, e) : 0 : 0; if (no < 2) DB.qv = false;
    var otur_ = inis ? no < 2 ? e : 1 : no === 3 ? 1 - e : no === 4 ? 0 : 1; // 0: oturuyor, 1: ayakta
    BN.k = 1 - yum(0.05, 0.5, otur_); BN.ayakta = otur_ > (inis ? 0.12 : 0.5);
    if (!inis) BN.yon = no < 2 ? Math.atan2(BB.P.x - BB.F.x, BB.P.z - BB.F.z) : no === 2 ? Math.atan2(BB.ex, BB.ez) : b.yon === undefined ? BN.yon : b.yon;
    else BN.yon = no < 2 ? b.yon === undefined ? BN.yon : b.yon : no < 4 ? Math.atan2(BB.F.x - BB.P.x, BB.F.z - BB.P.z) : BN.yon;
    /* klip: çömelme 0–0,12 · uçuş 0,12–0,6 · konuş 0,6–0,75 (A zıplayışıyla aynı zamanlama) */
    var yeni = no !== BB.no, cok = no === 2 && t > Z[2] - 0.1; if (yeni) { if (no === 2 || no === 4) { A.inT = 0; yerOlay('in'); KEYIF.t = Math.max(KEYIF.t, 0.8); } else if (no === 1 || no === 3) yerOlay('zipla'); BB.no = no; BB.cok = false; }
    if (!BN.ayakta) { if (TEK.ad === 'zipla') TEK.ad = ''; return; }
    if (no === 4) { if (yeni && TEK.ad === 'zipla') { TEK.hiz = 1; TEK.sure = 0.75; TEK.t = 0.6; } return; }
    if (no === 2 && !cok) { if (yeni && TEK.ad === 'zipla') TEK.ad = ''; return; } // iki ayağıyla basar
    if (cok && !BB.cok || TEK.ad !== 'zipla') { BB.cok = true; tekOynat('zipla', 9, 1); } TEK.hiz = 0;
    TEK.t = no === 0 ? 0.12 * t / Z[0] : cok ? 0.12 * (1 - (Z[2] - t) / 0.1) : 0.12 + 0.48 * e;
  }
  function basamakYeri(b, f) { // b.s → BN.x,y,z
    if (b.ad === 'baba') { babaBinis(b, f); return; }
    if (YAY[b.ad]) { yayBinis(b, f); return; }
    var inis = f === 'in', n = DV.binme.sayi(b.ad, inis) + 1, s = kis(b.s, 0, n), i = Math.min(Math.floor(s + 1e-4), n - 1), e = kis(s - i, 0, 1), g = inis ? 1 - e : e, ust = i + 1 === n;
    DV.binme.basamak(b.ad, i, BP, inis); if (ust) BQ.set(b.x, b.y, b.z); else { DV.binme.basamak(b.ad, i + 1, BQ, inis); disari(b, BQ, i + 1); }
    if (i > 0) disari(b, BP, i);
    if (!inis && i === 0) BP.set(BN.fx, BN.fy, BN.fz); // kalkış: gerçekten durduğu yerden
    if (inis) { vC.copy(BP); BP.copy(BQ); BQ.copy(vC); } // BP: çıktığı, BQ: konacağı yer
    var dy = BQ.y - BP.y, u = Math.hypot(BQ.x - BP.x, BQ.z - BP.z), k = yum(0, 1, g), ky = dy > 0 ? yum(0, 0.7, g) : yum(0.3, 1, g), hop = g > 0.001 && g < 0.999;
    BN.x = kar(BP.x, BQ.x, k); BN.z = kar(BP.z, BQ.z, k); BN.y = kar(BP.y, BQ.y, ky) + 4 * ((b.ad === 'ptero' ? 0.34 : 0.2) + 0.09 * u) * g * (1 - g) + (ust && !inis ? 0.15 * yum(0.4, 0.8, g) : 0); BN.ox = BN.oy = BN.oz = 0; // otururken bacaklar açılana dek azıcık yukarıda; sürüşte (BA.ry) yumuşakça çöker
    BN.k = ust ? (inis ? 1 - yum(0, 0.4, g) : yum(0.42, 0.9, g)) : 0; BN.ayakta = ust ? (inis ? g > 0.12 : g < 0.4) : true; // oturuşa / kalkışa geçiş
    if (hop && u > 0.08 && !(ust && (inis ? g < 0.2 : g > 0.45))) BN.yon = Math.atan2(BQ.x - BP.x, BQ.z - BP.z); else BN.yon = ust && !inis && g > 0.4 && b.yon !== undefined ? b.yon : inis && !hop && !ust ? BN.yon : S.yon;
    deriSec(b.ad, inis ? Math.max(i, 1) : Math.min(i + 1, n - 1), inis, ust ? (inis ? yum(0.8, 1, g) : 1 - yum(0, 0.15, g)) : i === 0 ? (inis ? 1 - yum(0, 0.15, g) : yum(0.8, 1, g)) : hop ? Math.max(yum(0.85, 1, g), 1 - yum(0, 0.15, g)) : 1);
    var no = (inis ? 100 : 0) + i; if (hop && BA.i !== no) { BA.i = no; yerOlay('zipla'); }
    if (hop && BN.ayakta) { if (TEK.ad !== 'zipla') tekOynat('zipla', 9, 1); TEK.hiz = 0; TEK.t = kar(0.1, 0.62, g); BA.bas = true; }
    else { if (TEK.ad === 'zipla' && TEK.hiz === 0) { TEK.hiz = 1; TEK.sure = 0.75; TEK.t = 0.62; } if (BA.bas) { BA.bas = false; A.inT = 0; yerOlay('in'); KEYIF.t = Math.max(KEYIF.t, 0.6); } }
  }
  function binekGuncelle(dt) {
    YY.dt = dt; if (!BN.var && !BY.var) { YY.yan = 0; YY.f = ''; BB.f = ''; } DB.w = 0; DB.ac = false;
    if (IKB && DV.dostlar && DV.dostlar.sur) DV.dostlar.sur(dt); // binek yolu bu karede ilerlesin
    var b = DV.dostlar && DV.dostlar.binek, f = DR.binekFaz, ac = !!b && f !== 'bekle' && f !== 'bitti' && (!IKB || !!f);
    if (IKI && IS.ad === 'zirve_gokyuzu' && DV.trex && DV.trex.sirt) { b = sirtBinek(dt); f = 'ust'; ac = !!b; } // annenin sırtında uçuş
    else if (IKI && IS.ad === 'zirve_in' && BN.var && !IS.git && DV.trex && DV.trex.sirt) { // sırttan kanat basamaklarıyla yere
      b = sirtBinek(dt); ZIN.t += dt; var zn_ = DV.binme.sayi('ptero', true) + 1, zt_ = Math.max(0, ZIN.t - 0.25) / 0.5; if (b) b.s = zn_ - Math.floor(zt_) - kis((zt_ % 1) * 1.3, 0, 1); f = 'in'; ac = !!b && b.s > 0.001; if (!ac) IS.git = true;
    }
    var bas_ = ac && b.s !== undefined && (f === 'bin' || f === 'in' || b.ad === 'ptero') && basamakli(b.ad, f === 'in'); BY.var = false;
    if (bas_ && !BN.var && f === 'bin' && b.s <= 0.001) { // kalkış yerine yürür; gövdenin içinden geçmez
      BY.var = true; BY.t += dt; if (IS.ad && IS.ad !== 'hapsirik') IS.ad = ''; if (YAY[b.ad] && YAY[b.ad].d) { if (!YY.yan) YY.yan = yanSec(b); yanYer(b, BP, YY.yan); } BY.x = BP.x; BY.z = BP.z; BY.bx = b.x; BY.bz = b.z; return;
    }
    if (bas_) {
      if (!BN.var) { BN.var = true; BN.t = 0; BN.ad = b.ad; BN.inT = 9; BN.fx = S.x; BN.fy = S.y; BN.fz = S.z; YY.f = ''; A.var = false; if (b.ad !== 'ptero') IS.ad = ''; TEK.ad = ''; HIZ.t = 0; BN.sevT = 3; BA.i = -1; BA.bas = false; BN.yon = S.yon; }
      BN.t += dt; BN.basam = true; BA.bx = b.x; BA.by = b.y; BA.bz = b.z; BN.kayiyor = false; BY.t = 0; BN.egim = b.egim || 0; BN.yat = b.yat || 0; basamakYeri(b, f === 'in' ? 'in' : 'bin'); if (f === 'in') { DV.binme.basamak(b.ad, 0, BP, true); BN.fx = BP.x; BN.fy = BP.y; BN.fz = BP.z; } return;
    }
    BY.t = 0; if (ac && BN.basam) { // oturuyor
      if (BA.i > -2) { BA.rx = BN.x - BA.bx; BA.ry = BN.y - BA.by; BA.rz = BN.z - BA.bz; /* oturağın bir önceki karedeki yerine göre: hayvan o karede doğrulduysa Feza sırtına gömülmez, onunla kalkar */ if (BA.rx * BA.rx + BA.ry * BA.ry + BA.rz * BA.rz > 4) BA.rx = BA.ry = BA.rz = 0; BA.i = -2; } // biniş → sürüş: fark bir karede kapanmaz, erir
      BN.t += dt; BN.x = b.x; BN.y = b.y; BN.z = b.z; BN.egim = b.egim || 0; BN.yat = b.yat || 0; if (b.yon !== undefined) BN.yon = b.yon; BN.k = 1; if ((BN.ad === 'anne' || BN.ad === 'ptero') && DV.binme.YOL && DV.binme.YOL[BN.ad]) deriSec(BN.ad, DV.binme.sayi(BN.ad, false) + 1, false, 0); var er_ = Math.exp(-7 * dt); BN.ox = BA.rx *= er_; BN.oy = BA.ry *= er_; BN.oz = BA.rz *= er_; BN.ayakta = false; if (BN.ad === 'ucboynuz') { BN.x = S.x; BN.z = S.z; }
      BN.sevT -= dt; if (BN.sevT < 0) BN.sevT = 3.5 + rnd() * 2.5; return;
    }
    if (BN.var && BN.basam) { // indi (ya da biniş yarıda kesildi): olduğu yerden sürer, ışınlanmaz
      BN.var = BN.basam = BN.ayakta = false; BN.inAd = BN.ad; BN.inT = 9; BN.kayiyor = false; TEK.ad = ''; KEYIF.t = 1.8; KT.yumT = 0.8; S.x = BN.x; S.z = BN.z; S.y = BN.y; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.yer = zemin(S.x, S.z); S.yFark = 0; S.hizV = 0.5; S.vx = S.vz = 0; S.ilM = S.m; S.ilT = 0;
      if (S.y - S.yer > 0.3) { var bu2 = Math.hypot(S.x - BN.fx, S.z - BN.fz), yk_ = bu2 < 8 && f !== null; zipla('kiyi', yk_ ? BN.fx : S.x + 1.4 * Math.cos(S.yon), yk_ ? BN.fz : S.z - 1.4 * Math.sin(S.yon), 0.55, 0.35); } else S.yFark = S.y - S.yer;
      return;
    }
    if (ac) {
      if (!BN.var) { BN.var = true; BN.t = 0; BN.ad = b.ad; BN.inT = 9; BN.kayiyor = false; BN.fx = S.x; BN.fy = S.y; BN.fz = S.z; A.var = false; if (b.ad !== 'ptero') IS.ad = ''; TEK.ad = ''; HIZ.t = 0; if (KL.atla_bin) tekOynat('atla_bin', 1.2, 1); yerOlay('zipla'); BN.sevT = 3; }
      BN.t += dt; BN.x = b.x; BN.y = b.y; BN.z = b.z; BN.egim = b.egim || 0; BN.yat = b.yat || 0; BN.yon = b.yon !== undefined ? b.yon : S.yon;
      var inis = f === 'in' && (IKB || BN.ad === 'uzunboyun'), binis = f === 'bin' && BN.ad === 'ucboynuz', k = kis(b.t !== undefined ? b.t : BN.t / 1.2, 0, 1);
      if (inis && !BN.kayiyor && k < 0.999) { BN.kayiyor = true; BN.fx = Y.egri(BINIS_M); BN.fz = -BINIS_M; if (IKB) { var bi_ = b.inX !== undefined; BN.fx = bi_ ? b.inX : b.x; BN.fz = bi_ ? b.inZ : b.z - 3; } BN.fy = zemin(BN.fx, BN.fz); if (IKB) tekOynat('zipla', 0.9, 1); else if (KL.kay_in) tekOynat('kay_in', 1.6, 1); KEYIF.t = 2; }
      BN.k = inis && !BN.kayiyor ? 1 : k; var q = binis ? yum(0.25, 0.8, BN.k) : yum(0, 1, BN.k), sur = BN.ad === 'ucboynuz' && !binis; // üçboynuza biniş: yandan ~0,55 sn'lik hoplayış yayı
      BN.ox = sur ? 0 : (BN.fx - b.x) * (1 - q); BN.oz = sur ? 0 : (BN.fz - b.z) * (1 - q);
      BN.oy = ((sur ? zemin(S.x, S.z) : BN.fy) - b.y) * (1 - q) + (inis ? (IKB ? 2.4 * q * (1 - q) : 0) : 3.6 * q * (1 - q));
      if (sur) { BN.x = S.x; BN.z = S.z; }
      BN.sevT -= dt; if (BN.sevT < 0) BN.sevT = 3.5 + rnd() * 2.5;
    } else if (BN.var) { // iniş
      BN.var = false; BN.inAd = BN.ad; TEK.ad = ''; S.yFark = 0; KEYIF.t = 1.8;
      var bx_ = BN.x + BN.ox, by_ = BN.y + BN.oy, bz_ = BN.z + BN.oz, bu_ = Math.hypot(bx_ - BN.fx, by_ - BN.fy, bz_ - BN.fz);
      if (BN.kayiyor && bu_ > 0.4 && bu_ < 14) { // iniş yarıda bitti: ışınlanmaz, kalan yolu yumuşak bir zıplayışla tamamlar
        BN.inT = 9; S.x = bx_; S.z = bz_; S.y = by_; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.yer = zemin(S.x, S.z); S.hizV = 2; zipla('kiyi', BN.fx, BN.fz, kis(0.38 + bu_ * 0.05, 0.4, 0.85), 0.35); }
      else if (IKB && BN.kayiyor) { var iy_ = S.yon; isinla2(-BN.fz, BN.fx - Y.egri(-BN.fz)); S.yon = iy_; BN.inT = 9; yerOlay('in'); adimOlay(); }
      else if (BN.kayiyor) { isinla2(BINIS_M); BN.inT = 9; yerOlay('in'); adimOlay(); }
      else { BN.inT = 0; BN.ox = BN.x + BN.ox - S.x; BN.oz = BN.z + BN.oz - S.z; BN.oy = BN.y + BN.oy - zemin(S.x, S.z); S.y = S.yer = zemin(S.x, S.z); tekOynat('zipla', 0.75, 1); }
    }
    if (BN.inT < 9) { var once = BN.inT; BN.inT += dt; if (once < BN.inSure && BN.inT >= BN.inSure) { yerOlay('in'); adimOlay(); } }
  }
  var ZIN = { t: 0 }, SB = { ad: 'ptero', x: 0, y: 0, z: 0, yon: 0, egim: 0, yat: 0, t: 0 }, sE = null;
  function sirtBinek(dt) { // DV.trex.sirt(v), sirtQ(q) → binek gibi oturak
    if (!sE) sE = new THREE.Euler(); var v = DV.trex.sirt(vA); if (v === null || v === false) return null;
    SB.x = vA.x; SB.y = vA.y; SB.z = vA.z; if (DV.trex.sirtQ) { DV.trex.sirtQ(qA); sE.setFromQuaternion(qA, 'YXZ'); SB.yon = sE.y; SB.egim = sE.x; SB.yat = sE.z; }
    SB.t = BN.var ? kis(BN.t / 1.1, 0, 1) : 0; var bt_ = BN.var ? BN.t / 0.54 : 0; SB.s = DV.binme && DV.binme.sayi && DV.binme.basamak && DV.binme.basamak('ptero', 0, BP) && bt_ < 9 ? Math.max(0.002, Math.floor(bt_) + kis((bt_ % 1) * 1.35, 0, 1)) : undefined; if (SB.s >= DV.binme.sayi('ptero') + 1) SB.s = undefined; return SB;
  }
  function isinla2(m, d) { S.m = m; S.d = d || 0; S.x = Y.egri(m) + S.d; S.z = -m; S.vx = 0; S.hizV = 2; S.vz = -2; S.yon = Y.yon(m); S.yer = S.y = zemin(S.x, S.z); S.ilM = m; S.ilT = 0; }
  function binekte() { return BN.var && (IKB || BN.ad !== 'ucboynuz' || DR.binekFaz === 'bin' || (BN.basam && DR.binekFaz === 'in')); } // yer oturaktan (üçboynuzda yeri hep Feza'nın m/d'si belirler)
  function salinYaz(dt) {
    var h = 0; if (BN.var && (DR.mod === 'binek' || IKB) && DR.kontrol) { var p = aktifParmak(); if (p) h = kis((p.x / sayfa.w * 2 - 1) / 0.6, -1, 1); else h = (TUS.sag ? 1 : 0) - (TUS.sol ? 1 : 0); h = kis(h * HS(), -1, 1); if (OTO) h = Math.sin(DR.t * 1.1); if (OTO && IKB) { var hs_ = hedefSec(); h = COCUK ? Math.sin(DR.t * 0.7) : hs_ === null ? 0 : kis(hs_ / 5.4, -1, 1); } }
    O.salin = yaklas(O.salin || 0, h, 10, dt);
  }
  function guncelle(dt) {
    if (abs(O.m - S.sonM) > 1e-6 || abs(O.d - S.sonD) > 1e-6) isinla(O.m, O.d); // senaryo bölümün ortasından başlattı
    var mod = DR.mod, an = DR.an, oncekiYon = S.yon, n = Math.max(1, Math.ceil(dt * 90 - 1e-6)), h = dt / n, i, dH;
    if (IS.ad && IS.ad !== 'hapsirik' && DR.kontrol) IS.ad = ''; // sahne bitti, kontrol çocukta
    if (HIK.t > 0) HIK.t -= dt; if (GID.t > 0) GID.t -= dt; if (!GZ.var && DVL.var && DR.an !== 'davul') { DVL.var = false; DVL.no = -1; }
    if (B3) { KR.denge = yaklas(KR.denge, (KPR.var || korda()) && !BN.var && !O.kucakta && O.hal !== 'dur' ? 0.8 : 0, 5, dt); KR.yon = 0; }
    if (B3) kopruBak(); if (KT.yumT > 0) KT.yumT -= dt; girdi(dt); if (A.inT < 9) A.inT += dt; if (!DR.kontrol) ZP.t = 0;
    if (HK.gidik > 0) { var g0 = HK.gidik; HK.gidik -= dt; if (g0 > 2 && HK.gidik <= 2) tekOynat(KL.gidik ? 'gidik' : 'sevin', 2, 1); }
    binekGuncelle(dt); binekDokun(dt); salinYaz(dt); var hk = heykel(), sur = BN.var && !binekte() && DR.kontrol; // sur: üçboynuz üstünde normal sürüş
    var anMod = (Y.an(an) || {}).mod, kos = mod === 'kovalamaca' || (an === 'yuva' && DR.kontrol) || (mod === 'sahne' && !DR.kontrol && anMod === 'kovalamaca') || (IKB && mod === 'binek');
    uyarla(dt);
    if (!DR.basladi || an === 'baslik') { for (i = 0; i < n; i++) dur(h); var kb_ = DV.ctx.kamera.position; if (an === 'baslik' && Math.hypot(kb_.x - S.x, kb_.z - S.z) < 40) { bakYon(kb_.x, kb_.z, ANI || DR.anT < 0.2 ? 60 : 3, dt); BSL.t -= dt; if (BSL.t < 0) { BSL.t = 7 + rnd() * 5; tekOynat('el_salla', 2.2, 1); KEYIF.t = 2.4; } } }
    else if (BY.var) { IS.x = BY.x; IS.z = BY.z; var bv_ = true; for (i = 0; i < n; i++) { if (!A.var || serbestHava()) bv_ = yuru(h, Math.hypot(BY.x - S.x, BY.z - S.z) > 2 ? 4.4 : 3); if (A.var) ziplaAdim(h); } /* kaydırak sonundan zıplarken binek çağırdıysa havada kalmaz: zıplayışını bitirir */ S.yan = 0; if (!bv_ && S.hizV > 0.3) S.yon += DV.aciFark(S.yon, Math.atan2(S.vx, S.vz)) * (1 - Math.exp(-10 * dt)); else bakYon(BY.bx, BY.bz, 9, dt); }
    else if (binekte()) { S.x = BN.x + BN.ox; S.z = BN.z + BN.oz; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.vx = S.vz = S.yan = 0; S.hizV = 0; S.yon += DV.aciFark(S.yon, BN.yon) * (1 - Math.exp(-10 * dt)); }
    else if (IKB && DR.kap && DR.kap.x !== undefined && kapBirak()) { S.x = DR.kap.x; S.z = DR.kap.z; S.m = -S.z; S.d = S.x - Y.egri(S.m); S.vx = S.vz = S.yan = S.hizV = 0; A.var = false; TEK.ad = ''; if (DR.kap.yon !== undefined) S.yon += DV.aciFark(S.yon, DR.kap.yon) * (1 - Math.exp(-6 * dt)); KEYIF.t = 1; } // pterodaktilin pençesinde asılı
    else if (IKI && mod === 'ucus') { if (!U.var) ucBasla(); for (i = 0; i < n; i++) adimUc(h); }
    else if ((BN.var && !sur) || (mod === 'binek' && !IKB)) { S.yan = 0; S.hizV = 0; for (i = 0; i < n; i++) dur(h); } // binerken/inerken ya da tepede: yerinde
    else if (IS.ad) { S.yan = 0; isAdim(dt, n, h); }
    else if (DVL.var) davulAdim(dt, n, h);
    else if (GZ.var) gayzerAdim(dt);
    else if (mod === 'kayma') {
      if (S.kayda && ZP.t > 0) { ZP.t -= dt; if (ZP.kT <= 0) { ZP.t = 0; ZP.kT = 0.5; KEYIF.t = Math.max(KEYIF.t, 1.2); yerOlay('zipla'); } } // kaydırakta da dokununca hoplar
      if (S.kayda) for (i = 0; i < n; i++) adimKay(h);
      else if (A.var && A.tur === 'kaygir') { for (i = 0; i < n && !S.kayda; i++) ziplaAdim(h); }
      else if (S.m < KGIR || A.var) { dH = kosHedef() * 0.3; for (i = 0; i < n; i++) adimKos(h, dH, 6.1 * UY.hiz); }
      else { var mk = S.m + 3.4; zipla('kaygir', Y.egri(mk) + S.d * 0.35, -mk, 0.46, 0.55); S.kv = Math.max(5.2, S.hizV * 0.8); S.kdv = 0; }
      if (S.kayda) { S.kayIzT -= dt; if (S.kayIzT <= 0) { S.kayIzT = 0.1; eIz.x = S.x; eIz.y = S.y; eIz.z = S.z; eIz.yan = S.kdv; eIz.hiz = S.kv; DV.olay('kaymaIz', eIz); } }
    } else {
      if (S.kayda) { S.kayda = false; eKay.basla = false; DV.olay('kayma', eKay); S.hizV = S.kv; zipla('kutuk', 0, 0, 0.5, 0.55, 0); KEYIF.t = 1.2; } // kaydıraktan fırlayış
      if (!kos && an === 'kutuk') { for (i = 0; i < n; i++) adimEmekle(h); }
      else {
        var oto = !kos && kendiliginden(dt, mod), v0 = kos || sur ? (sur ? 4.4 : kosHiz()) : G.var ? 4.6 : oto ? (IKI ? (an === 'magara' && KN.bos < 3.5 ? 2.6 : 4.1) : 3.6) : 0;
        if (HIZ.t > 0) { HIZ.t -= dt; if (HIZ.t < 1.5) v0 *= 1.15; } // karpuz yuvarlandı: kaçış hızlanması
        if (v0 && !A.var && !sur) { if (cimen()) { v0 *= 0.85; if (DR.t - S.cimT > 1) { S.cimT = DR.t; carpmaOlay(0.2); } } }
        if (S.m > 786 && !IKB) v0 = 0; if (B3) v0 = sinir3(v0); if (IKI && DR.agacDers) v0 = 0; // ilk ağaçta gölge geçene dek durur
        dH = v0 || A.var ? kosHedef() : S.d;
        if (oto && KN.c) dH = KN.c.d;
        if (mod === 'gizlilik' && G.var && !hk) { var cl = sonrakiCali(); if (cl && abs(dH - cl.d) < 3.2) dH = kar(dH, cl.d, 0.75 * yum(12, 4, cl.m - S.m)); }
        if (G.var && !A.var && DR.kontrol && !sur) v0 = G.gaz >= 0 ? v0 * G.gaz : geriHiz(G.gaz); // üçboynuz üstünde dur/geri yok: parmak yalnız yön
        var iz = mod === 'kesif' && v0 > 0 ? sonrakiIz() : null; if (iz && iz.m - S.m < 7 && abs(dH - iz.d) < 3.5) dH = kar(dH, iz.d, 0.85 * yum(7, 2.5, iz.m - S.m));
        if (HK.don || HK.gidik > 0 || GID.t > 0) { v0 = 0; S.hizV = yaklas(S.hizV, 0, 14, dt); S.yan = yaklas(S.yan, 0, 14, dt); dH = S.d; }
        yildizYardim(dH, v0); if (YD.d !== null) dH = YD.d; if (v0 > 0 && YD.yakin) v0 *= 0.75;
        if (kos && v0 > 0) { v0 *= UY.hiz * nehir(dH); if (S.m > NB - 15 && S.m < NS + 1) dH = nehirD; }
        if (IKI) dH = koprude(dt, dH); else if (sirtYol() && S.m > KORT - 9 && S.m < KORT) dH = KPR.gx - Y.egri(S.m); if (IKI && mod === 'gizlilik') dH = golgeyeCek(dH);
        if (KPR.var) kopruYuru(dt, v0 ? kis(v0, -1.2, 2) : 0); else { if (v0 > 0) dH = dolan(dH, dt); for (i = 0; i < n; i++) adimKos(h, dH, v0); }
        if (mod === 'gizlilik' && !hk && !G.var && DR.kontrol && !KN.git) for (i = 0; i < n; i++) caliyaCek(h);
        if (!sur) kendiZipla(dt, v0);
        if (!sur) { izBak(); mantarBak(); gayzerBak(); if (S.hizV < -0.5) kutukGeri(); else kutukBak(v0); }
      }
    }
    S.m = -S.z; S.d = S.x - Y.egri(S.m); if (S.m > S.enIleri) S.enIleri = S.m; if (ustunde && Math.hypot(S.x - ustunde.x, S.z - ustunde.z) > ustunde.r + 0.6) ustunde = null; if (S.suda && (S.m > NS || S.m < NB)) S.suda = false;
    /* zemin: ani yükseklik farkını yumuşat */
    var eskiYer = S.yer, z = KPR.var ? S.y : zemin(S.x, S.z); S.yer = z;
    if (KPR.var) S.yFark = 0; else if (A.var && A.t > 0 && A.tur === 'mantarA') { var s1 = kis(A.t / A.T, 0, 1); S.y = Math.max(kar(A.y0, A.y1, yum(0, 0.78, s1)) + 4 * 0.38 * s1 * (1 - s1), Y.yukseklik(S.x, S.z)); S.yer = S.y; S.yFark = 0; } // önce yükselir, şapkanın üstüne sonra gelir: içinden geçmez
    else if (A.var && A.t > 0) { var s = A.t / A.T; S.y = Math.max(kar(A.y0, serbestHava() ? z : A.y1, s) + 4 * A.H * s * (1 - s), z); if (serbestHava()) S.y = Math.max(S.y, kutukOn()); if (!serbestHava()) S.yer = kar(A.y0, A.y1, s); S.yFark = 0; }
    else if (A.var && A.y0 > z + 0.1) { S.y = A.y0; S.yFark = 0; } // havadayken başlayan zıplayış: ilk karede yere inmez
    else { if (abs(z - eskiYer) > (GAYZER.length && S.m > 205 && S.m < 285 ? 0.06 : 0.1 + abs(S.hizV) * dt * 0.9) && dt > 0) S.yFark = kis(S.yFark + eskiYer - z, -0.8, 0.8); S.yFark = yaklas(S.yFark, 0, 16, dt); if (S.dus > 0) { S.dusV += 22 * dt; S.dus = Math.max(0, S.dus - S.dusV * dt); if (S.dus === 0) A.inT = 0; } S.y = z + S.yFark + S.dus - (S.camurda ? 0.05 * (1 - abs(Math.sin(faz * PI * 2))) : 0); } // çamurda ayak yapışır
    if (IS.ad === 'hapsirik' && IS.faz === 0) S.y += IS.t < 1.45 ? 0.75 * yum(0.05, 0.4, IS.t) : 0.75 * Math.max(0, 1 - (IS.t - 1.45) / 0.3);
    /* yerin etkileri */
    var ca = !A.var && !BN.var && !!icinde(CAMUR, S.x, S.z, 1); if (ca !== S.camurda) { S.camurda = ca; eCamur.giris = ca; DV.olay('camur', eCamur); if (ca) carpmaOlay(0.4); }
    var bi = !A.var && !BN.var && !!icinde(BIRIK, S.x, S.z, 0.95); if (bi && !S.birikte && S.hizV > 1) { yerOlay('sicrat', kis(S.hizV / 6, 0.3, 1)); if (G.var) { DV.olay('kendiSicrat', eYer); if (A.kendi && A.inT < 0.2) basardi('sicrama'); } } S.birikte = bi; S.cali = icinde(CALI, S.x, S.z, 0.92);
    /* yüzün dönük olduğu yer */
    if (!IS.ad && !BY.var && an !== 'baslik') { var hv = Math.hypot(S.vx, S.vz), iy = Y.yon(S.m) + (S.hizV < -0.4 ? PI : 0), hy = S.kayda ? Math.atan2(S.vx - S.kdv * 0.5, S.vz) : hv > 0.35 ? iy + kis(DV.aciFark(iy, Math.atan2(S.vx, S.vz)), -0.5, 0.5) : S.yon; S.yon += DV.aciFark(S.yon, hy) * (1 - Math.exp(-(kos ? 9 : 11) * dt)); }
    if (S.yon > PI * 2) S.yon -= PI * 2; else if (S.yon < -PI * 2) S.yon += PI * 2;
    if (dt > 0) { S.donus = yaklas(S.donus, kis(DV.aciFark(oncekiYon, S.yon) / dt, -6, 6), 10, dt); S.ivme = yaklas(S.ivme, kis((S.hizV - sonHiz) / dt, -10, 10), 6, dt); } sonHiz = S.hizV;
    if (dt > 0) { var yv = (S.d - sonYanD) / dt; yanV = yaklas(yanV, abs(yv) < 20 && !IS.ad ? yv : 0, 14, dt); } sonYanD = S.d;
    if (AT.on && AT.t >= 0 && AT.x !== undefined) S.yon += DV.aciFark(S.yon, Math.atan2(AT.x - S.x, AT.z - S.z)) * (1 - Math.exp(-14 * dt)); // beslerken hedefe döner
    if (binekte()) S.y = BN.y + BN.oy; if (GZ.var) { S.y = z + GZ.y + (GZ.dus || 0); S.yFark = 0; }
    if (G.var) ZP.sonD = DR.t; if (ZP.deT > 0 && (ZP.deT -= dt) <= 0 && G.var && DR.an === 'kopru' && abs(S.d) < 0.95 && ZP.deS++ < 2) basardi('denge');
    if (ZP.sT > 0) { ZP.sT -= dt; if (!A.var && !BN.var) { var ss = kis(1 - ZP.sT / 0.36, 0, 1); S.y += 4 * 0.22 * ss * (1 - ss); } }
    if (ZP.kT > 0) { ZP.kT -= dt; if (S.kayda) { var ks = kis(1 - ZP.kT / 0.5, 0, 1); S.y += 4 * 0.75 * ks * (1 - ks); if (ZP.kT <= 0) yerOlay('sicrat', 0.7); } }
    if (IKB) { if (mod === 'ucus' && U.var) { S.y = U.y; S.yFark = 0; } else if (U.var) { U.var = false; var kl_ = U.y - z; if (kl_ > 0.12 && kl_ < 4) { KP.t = 0.35; KP.y = kl_; } } if (!DR.kap) KP.k = 0; if (DR.kap && DR.kap.y !== undefined) { if (!KP.k) { KP.y0 = grup.position.y; if (abs(KP.y0 - DR.kap.y) > 2.5) KP.k = 1; } KP.k = Math.min(1, KP.k + dt / 0.26); S.y = kar(KP.y0, DR.kap.y, yum(0, 1, KP.k)); KP.t = 0.35; KP.y = S.y - z; } else if (KP.t > 0) { KP.t -= dt; S.y = Math.max(z, z + KP.y * Math.max(0, KP.t / 0.35)); if (KP.t <= 0 && KP.y > 0.2) yerOlay('in'); } }
    if (HK.don) S.yon += DV.aciFark(S.yon, Y.yon(S.m) + 2.5) * (1 - Math.exp(-9 * dt)); // komik poz bize dönük: yüzü görünsün
    if (dt > 0) { var dy_ = DV.aciFark(oncekiYon, S.yon), yh = Math.min(abs(dy_) / dt, 9.5, abs(YV) + 75 * dt); YV = yh; S.yon = oncekiYon + (dy_ < 0 ? -yh : yh) * dt; } // dönüş hızlanarak başlar: yüzü bir karede savrulmaz
    var hal = halBul(); O.hal = hal; yaz(); if (BN.var && !binekte()) O.y = BN.y + BN.oy; if (IKI) DR.ucus = U; canlandir(dt, hal); if (IKI) yaprakKoy(dt, hal); else if (B3) yaprak3(dt);
  }

  /* yavrunun kucaktaki yeri: göğüs kemiğine bağlı; uzan klibinde 0,9–1,53 sn arası yerden kalkış yolu [sn, y, z, qy, qz] */
  var KON = [0.065, -0.34, 0.155], UZ = [[0.9,0,0.32,1,0],[1,0.008,0.2988,0.9995,0.0322],[1.1,0.0273,0.2624,0.997,0.0776],[1.2,0.0672,0.2214,0.9941,0.1087],[1.267,0.1091,0.1972,0.9935,0.1138],[1.333,0.1614,0.1806,0.995,0.0999],[1.4,0.2277,0.1808,0.9987,0.0508],[1.467,0.3193,0.2128,0.9986,-0.0533],[1.533,0.3959,0.2474,0.9889,-0.1483]];
  function kucakYeri(v, q) {
    var g = KEM.gogus; grup.updateMatrixWorld(true);
    if (!g) { v.set(S.x + Math.sin(S.yon) * 0.3, S.y + 0.55 * (kapsul ? kapsul.scale.y : 1), S.z + Math.cos(S.yon) * 0.3); if (q) q.setFromAxisAngle(vA.set(0, 1, 0), S.yon + PI); return v; }
    var t = TEK.ad === 'uzan' ? (TEK.ters ? TEK.sure - TEK.t : TEK.t) : 9;
    if (t < 1.533) {
      var i = 1; if (t < 0.9) t = 0.9; while (i < UZ.length - 1 && UZ[i][0] < t) i++; var a = UZ[i - 1], b = UZ[i], s = (t - a[0]) / (b[0] - a[0]);
      v.set(0.068 * kis((t - 0.9) / 0.6, 0, 1), kar(a[1], b[1], s), kar(a[2], b[2], s)).applyMatrix4(grup.matrixWorld); if (q) { q.set(0, kar(a[3], b[3], s), kar(a[4], b[4], s), 0).normalize(); q.premultiply(qB.setFromRotationMatrix(grup.matrixWorld)); }
    } else { v.set(KON[0], KON[1], KON[2]).applyMatrix4(g.matrixWorld); if (q) q.setFromRotationMatrix(g.matrixWorld).multiply(qB.set(0, 1, 0, 0)); }
    return v;
  }

  /* ışınlanma bu karede, Feza çizildikten sonra geldiyse (senaryo daha sonra çalışır) aynı karede yeni yerine geçer: bir kare eski yerde görünmez */
  var isinSon = false;
  DV.modul('oyuncu_son', { guncelle: function () {
    if (!isinSon) return; isinSon = false; if (!grup || BN.var || (IKB && DR.kap) || IS.ad === 'yuva_son') return;
    if (IS.ad === 'zirve_son' || IS.ad === 'son3') kameraya(); else if (IS.bak) S.yon = Math.atan2(IS.bx - S.x, IS.bz - S.z);
    var hal = halBul(); O.hal = hal; yaz(); ANI = 2; canlandir(0, hal);
  } });
  DV.modul('oyuncu', {
    kur: async function (c) {
      BP = new THREE.Vector3(); BQ = new THREE.Vector3(); vQ = new THREE.Quaternion(); vEu = new THREE.Euler(); vA = new THREE.Vector3(); vB = new THREE.Vector3(); vC = new THREE.Vector3(); qA = new THREE.Quaternion(); qB = new THREE.Quaternion(); qC = new THREE.Quaternion();
      if (DV.bolum<4 && c.tuval) girdiKur(c.tuval); await modelKur(c, this); isinla(O.m || 6, O.d || 0);
      DV.on('sahneIstek', istek);
      DV.on('dokunIste', function (v) { if (v.tur === 'sus') { BUR.acik = true; BUR.t = 0; } });
      DV.on('sikisti', function () { if (A.var || BN.var || GZ.var || KPR.var || IS.ad || S.kayda || DVL.var) return; var e = onKutuk(3); if (e) kutukAtla(e, 0.66, 0.04); else { zipla('kutuk', 0, 0, 0.6, 0.7, 0.05); KT.yan = S.d > 0 ? -1 : 1; KT.yanT = 1.5; } }); // senaryo: ilerleyemiyor
      DV.on('binekIstek', function (v) { if (B3 && v.ad === 'baba' && v.faz === 'ust') { O.kucakta = false; if (KL.bin_sevin) BN.sevT = 1.6; } }); // yavru kucaktan babasının ensesine hopladı
      DV.on('jest', function (v) { jest(v.ad, v.sure); });
      DV.on('susTik', function () { BUR.acik = true; BUR.t = 1.1; });
      DV.on('susBitti', function () { BUR.acik = false; BUR.t = 0; KEYIF.t = 1.5; });
      DV.on('dokunBitti', function (v) { if (v.tur === 'sus') { BUR.acik = false; BUR.t = 0; } });
      DV.on('yumurtaTik', function () { if (IS.ad !== 'yumurta_catla') return; YM.tikT = DR.t; if (KL.sasir2) tekOynat('sasir2', 0.9, 1.4); });
      DV.on('yumurtaCatirti', function (v) { if (IS.ad === 'yumurta_catla' && v.guc >= 1 && YM.cik < 0) { YM.cik = DR.t; if (KL.sasir2) tekOynat('sasir2', 1.4, 1); } });
      DV.on('tasAl', function () { if (ZP.yT && G.var && ZP.yF > 0.6 && DR.kontrol && !BN.var) basardi('yildiz'); ZP.yT = null;
        if (IS.ad) return; KEYIF.t = Math.max(KEYIF.t, 1.6); if (ustOynat('sevin')) UST.sure = Math.min(UST.sure, 1.1); if (!A.var && !BN.var && !S.kayda && DR.mod !== 'ucus') ZP.sT = 0.36; }); // her yıldızda kollar havaya, koşuyu bozmayan küçük sekme
      DV.on('golgeTur', function (v) { if (v.faz === 'uzak' && ZP.golge && DR.siginak && DR.t - ZP.sonD < 8) basardi('gizlendi'); ZP.golge = v.faz === 'ustunde'; });
      DV.on('heykel', function (v) { if (v.faz === 'uyari') ZP.hk = DR.t - ZP.sonD < 0.4 ? 1 : 0; else if (v.faz === 'bak') { if (ZP.hk) ZP.hk = 2; } else if (ZP.hk === 2 && !(HK.gidik > 0)) { ZP.hk = 0; basardi('heykel'); } else ZP.hk = 0; }); // parmağını zamanında kaldırıp dondu
      DV.on('heykelGidik', function () { ZP.hk = 0; });
      DV.on('kanatRuzgar', function () { if (DR.an === 'kopru') ZP.deT = 1.3; });
      DV.on('anneKukre', function () { KEYIF.t = 0; if (ustOynat('raaar')) UST.sure = Math.min(UST.sure, 1.4); }); // yıldıza kendi yönelip aldı
      DV.on('atIstek', function (v) { ZP.at = !(v && v.kendi); if (ZP.at) { ZP.t = 0; ZP.sonZ = DR.t; } }); DV.on('meyveYer', function () { if (ZP.at) { ZP.at = false; basardi('at'); } }); // düğmeye kendi bastı, tam isabet
      DV.on('dalis', function (v) { if (v.faz === 'uyari') { ZP.d0 = S.d; } else if (v.faz === 'kac' && G.var && abs(S.d - ZP.d0) > 0.9) basardi('kacis'); });
      DV.on('meyveAt', function () { if (!ustOynat('at')) { AT.t = 0; AT.on = false; } KEYIF.t = 1.1; HIZ.t = 1.9; });
      DV.on('kukreTik', function (v) { if (!(v.kim === 'feza' || v.kim === 'hepsi' || v.no >= 4 || (!v.kim && v.no === 2))) return; if (KL.raaar) tekOynat('raaar', 1.6, 1); else tekOynat('sevin', 1.2, 1); KEYIF.t = 0; });
      DV.on('heykelKokla', function (v) { if (v.no) { KK.tut = 2.5; KK.gul = 0; KK.nefes = 0; } else { KK.tut = 0; KK.gul = 1.8; } });
      DV.on('heykelGidik', function () { if (HK.gidik > 0) return; HK.gidik = 3; HK.don = false; KEYIF.t = 3; }); // önce şaşırır, T. rex yanaşınca kıkırdar
      DV.on('besle', function (v) { AT.t = 0; AT.on = true; AT.x = v.hx; AT.z = v.hz; KEYIF.t = 1.2; });
      DV.on('oksama', function (v) { OKS.oran = v.oran || 0; OKS.t = 1.2; KEYIF.t = 1; });
      if (B3) {
        DV.on('davulTur', davulTur); DV.on('tikac', function (v) { if (A.var || BN.var || !IS.ad) return; if (v.no === 1) tekOynat(KL.sasir2 ? 'sasir2' : 'sasir', 1.1, 1.2); else tekOynat('sevin', 1.3, 1); if (DV.yuz && DV.yuz.iste) DV.yuz.iste(v.no === 1 ? 'sasirma' : 'kahkaha', 1, 1.2); }); DV.on('hickirik', function (v) { HIK.t = 1.8; if (DV.yuz && DV.yuz.iste && DR.kontrol) DV.yuz.iste('sasirma', 0.7, 0.9); });
        DV.on('yakalandi', function () { if (DR.kap || BN.var || IS.ad || S.kayda || GZ.var) return; GID.t = 1.2; KEYIF.t = 3; HIZ.t = 3; tekOynat(KL.gidik ? 'gidik' : 'sevin', 1.3, 1); }); // burnuyla dürttü: kıkırdar, sonra koşar
      }
      DV.on('isinla', function (v) { isinla(v.m, v.d); isinSon = true; if (v.kucakta !== undefined) O.kucakta = !!v.kucakta; if (IKI) { U.var = false; KP.t = 0; KR.t = KR.it = 0; halkaKur(); } });
      DV.on('sifirla', function () { birak(); DVL.var = false; DVL.no = DVL.bekleyen = -1; DVL.faz = ''; DVL.sira = null; GZ.var = false; GZ.y = GZ.don = GZ.k = 0; GID.t = HIK.t = 0; GAYZER.forEach(function (e) { e.son = -99; }); ZP.deS = 0; ZP.yT = null; ZP.t = ZP.kT = ZP.sT = 0; ZP.sonZ = ZP.tusT = -9; ZP.tus = false; KEYIF.t = 0; IS.ad = ''; TEK.ad = ''; HIZ.t = 0; AT.t = -1; KN.bos = KN.top = 0; KN.git = false; KN.bekle = 12; G.var = false; G.kalan = 0; UY.yardim = UY.yok = UY.temiz = UY.vur = UY.k = 0; UY.hiz = 1; MANTAR.forEach(function (e) { e.son = -9; }); });
      canlandir(0, 'dur');
    },
    // Yeni yollar da aynı animasyon mikserini, bakışı, yüzü ve ayak düzeltmelerini kullanır.
    poz45: function(dt, p) {
      var h=p.hal, zip=h==='zipla', r=DV.yaris45 || (p.menuPoz||(p.menuPoz={}));
      // İlk vadiyle aynı sönüm. Hız ve dönüşü, çizilen iki gerçek konumdan al.
      if (!r.pozHazir) {r.pozHazir=true; S.donus=S.ivme=0; BN.sevT=3; r.oncekiHal='dur';}
      else if(dt>0){
        S.donus=yaklas(S.donus,kis(DV.aciFark(S.yon,p.yon)/dt,-6,6),10,dt);
        S.ivme=yaklas(S.ivme,kis((p.hiz-S.hizV)/dt,-10,10),6,dt);
      }
      S.x=p.x; S.y=p.y; S.z=p.z; S.yer=p.yer; S.m=p.m; S.d=p.d;
      S.yon=p.yon; S.hizV=p.hiz; S.vx=Math.sin(p.yon)*p.hiz; S.vz=Math.cos(p.yon)*p.hiz;
      S.kayda=h==='kay'; S.cali=null;
      if(zip&&!A.var){A.t=0;A.ilerle45=1;A.T=p.sure||.78;A.tur='kutuk';tekOynat('zipla',.8,1);if(TEK.ad) TEK.zip=true}
      if(zip){
        if(p.sure&&p.sure!==A.T){
          const faz45=Math.min(.55,kis(A.t/A.T,0,1));A.T=p.sure;A.t=A.T*faz45;A.ilerle45=1-faz45;
        }
        A.t+=dt*(A.ilerle45||1);
      }
      if(!zip&&A.var){
        // Dalı veya hava akımını havadayken yakaladı. Yere basma pozu araya girmesin.
        if(r.devir||h==='bin'||h==='asili'||h==='suzul'||h==='kay'){
          A.inT=1;if(TEK.zip){TEK.ad='';TEK.zip=false;}
        }else A.inT=0;
      }
      A.var=zip;A.inT+=dt;if(!zip&&A.inT<.24)S.y+=.041*Math.sin(PI*A.inT/.24);sahne45(r,dt,h);
      if(h==='bin'){
        if(r.oncekiHal!=='bin')BN.sevT=3;
        else if(r.vurus>0&&r.vurus<.54&&!r.kutlaVur){r.kutlaVur=true;BN.sevT=.86;KEYIF.t=1.23;}
        else if((BN.sevT-=dt)<0)BN.sevT=3.5+rnd()*2.5;
        if(!r.vurus)r.kutlaVur=false;
      }
      r.oncekiHal=h;
      var sp45=r.sahnePoz||null;if(sp45||SP45.cok>.001){SP45.cok=yaklas(SP45.cok,sp45&&sp45.comel?1:0,7,dt);SP45.uz=yaklas(SP45.uz,sp45&&sp45.uzat?1:0,7,dt);YM.cok=SP45.cok;YM.uzat=SP45.uz}
      canlandir(dt,h);if(sp45||SP45.R+SP45.L+Math.abs(SP45.egim)>.01)sahnePoz45(sp45,dt);tabanDestegi45(h); O.hal=h;if(r.final)yavruSev45(r);
      if(h==='asili')asiliPoz(DV.yum(0,.72,DV.yaris45.salGuc||0));
      if(h==='suzul')esinti45(r);
      if(r.dur==='bitir'&&r.bek>2.04&&r.bek<3.92&&KEM.gogus){
        var s=r.bek-2.04,k=yum(0,.31,s)*(1-yum(1.54,1.88,s));
        grup.updateMatrixWorld(true);KEM.gogus.getWorldPosition(kV);
        alkisPoz(k,yum(.27,.59,s)*(1-yum(1.18,1.48,s)),s);
      }
      grup.updateMatrixWorld(true);
    },
    guncelle: DV.bolum>=4 ? null : guncelle, hapsir: yuvarlanBasla, isinla: function (m, d) { isinla(m, d); isinSon = true; }, kucakYeri: kucakYeri, stegoKucak: stegoKucak, jest: jest, ic: { tekOynat: tekOynat, OTY: OTY, ZP: ZP, KCK: KCK, BN: BN, HK: HK, IZ: IZ, UST: UST, oto: function (ac, cocuk, tohum, sabit) { OTO = ac; B.sabit = sabit; COCUK = cocuk; rnd = DV.rasgele(tohum || 7); B.t = 0; birak(); }, zemin: zemin, S: S, A: A, G: G, UY: UY, IS: IS, HIZ: HIZ, KN: KN, AT: AT, GZ: GZ, DVL: DVL, TEK: TEK, KL: KL, KEM: KEM, DAIRE: DAIRE, KPR: KPR, KT: KT, YR: YR, KR: KR, KU3: KU3, AY: AY },
    basYeri: function (v) { if (KEM.bas) { KEM.bas.getWorldPosition(v); v.y += 0.12; } else v.set(S.x, S.y + 1, S.z); return v; }
  });
})();
