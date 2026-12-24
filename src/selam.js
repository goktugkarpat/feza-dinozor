/* SELAM: önceki bölümlerin dostları 2. ve 3. bölümde yol kenarından el, kuyruk, yüzgeç sallar. Sahibi: dostlar.
   Aynı anda en çok bir dost görünür (iPad bütçesi). Yeri yalnız kadraj dışındayken değişir; yolun kenarına yürüyerek yaklaşır, durur, Feza'ya bakıp el sallar.
   Yayar: dostSelam{ad,x,y,z}. Dışarıya: DV.selam {yer: liste, su: şimdiki, dene(i)}. */
(function () {
  'use strict';
  if (!(DV.bolum === 2 || DV.bolum === 3)) return;
  var Y = DV.yol, D = DV.durum, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  /* m: durduğu yer · d0 → d: uzaktan yola yaklaşır */
  var YER = DV.bolum === 2 ? [
    { ad: 'uzunboyun', m: 88, d0: -18, d: -14 }, { ad: 'ucboynuz', m: 214, d0: 10, d: 6.2 }, { ad: 'uzunboyun', m: 797, d0: -19, d: -16.5, ol: 0.48, yan: 1.05, eg: 0.055 } /* tepede: süzülürken karşıdan başıyla kuyruğuyla bütün görünür */, { ad: 'ucboynuz', m: 884, d0: -8.6, d: -6.0 }
  ] : [
    { ad: 'ucboynuz', m: 140, d0: 10.5, d: 6.6 }, { ad: 'uzunboyun', m: 214, d0: -19, d: -15 }, { ad: 'ucboynuz', m: 353, d0: -9, d: -6.3 }, { ad: 'kaplumbaga', m: 453, d0: 9, d: 6.2 }, { ad: 'uzunboyun', m: 776, d0: -23, d: -19 }
  ];
  var AY = {
    uzunboyun: { olcek: 1, kure: [6, 0, 14], bacak: 3.6, hiz: 1.5, on: 2.6, y: 0, r: 5 },
    ucboynuz: { olcek: 1.15, kure: [1, 0, 2.6], bacak: 0.85, hiz: 1.3, on: 0.7, y: 0, r: 1.6 },
    kaplumbaga: { olcek: 0.8, kure: [0.5, 0.5, 3.6], bacak: 1.2, hiz: 0.7, on: 0.8, y: 0.14, r: 1.9 }
  };
  var C = {}, S = { i: -1, a: null, t: 0, el: 0, yol: 0, x: 0, y: 0, z: 0, yon: 0, by: 0, bp: 0, soy: false, f: 0, v: 0, buy: 1, kirp: 0, kt: 2, eg: 0 };
  var fr = new THREE.Frustum(), fm = new THREE.Matrix4(), ku = new THREE.Sphere(), kap = new THREE.Vector3(), w0 = new THREE.Vector3(), w1 = new THREE.Vector3(), kE = {};
  function kadrajda(x, y, z, r) { var k = DV.ctx.kamera; fr.setFromProjectionMatrix(fm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); ku.center.set(x, y, z); ku.radius = r; return fr.intersectsSphere(ku); }
  function don(k, x, y, z) { if (k) k.rotation.set(x, y, z); }
  function koy(i) { // yalnız görünmezken: dostu uzaktaki başlangıç yerine kurar
    var p = YER[i], a = C[p.ad]; S.i = i; S.a = a || null; if (!a) return; S.t = S.el = 0; S.yol = 0; S.soy = false; S.v = 0; S.buy = 0; konum(p, 0); S.yon = Math.atan2(w0.x - S.x, w0.z - S.z); a.g.visible = true;
  }
  function konum(p, s) { var d = kar(p.d0, p.d, s); S.x = Y.egri(p.m) + d; S.z = -p.m; w0.set(Y.egri(p.m - 9) + p.d * 0.2, 0, -(p.m - 9)); }
  function sakla() { if (S.a) S.a.g.visible = false; S.a = null; S.i = -1; }
  function bacak(a, n, x, y, z, ax) { don(a.K[n[0]], x, y, z); don(a.K[n[1]], ax, 0, 0); }
  function guncelle(dt) {
    if (dt <= 0 || !D.oyuncu) return; var m = D.oyuncu.m, i, p, a = S.a;
    if (D.an === 'baslik') { sakla(); return; }
    if (a) { p = YER[S.i]; var uz = Math.hypot(S.x - DV.ctx.kamera.position.x, S.z - DV.ctx.kamera.position.z); if ((m > p.m + 4 || m < p.m - 95) && (uz > 130 || !kadrajda(S.x, S.y + AY[p.ad].kure[0], S.z, AY[p.ad].kure[2])) || Math.abs(m - p.m) > 160) { sakla(); a = null; } }
    if (!a) { for (i = 0; i < YER.length; i++) if (m > YER[i].m - 78 && m < YER[i].m - 14) { konum(YER[i], 0); var k = AY[YER[i].ad]; w1.set(S.x, Y.yukseklik(S.x, S.z) + k.kure[0], S.z); if (m < YER[i].m - 52 || !kadrajda(w1.x, w1.y, w1.z, k.kure[2])) koy(i); break; } a = S.a; if (!a) return; }
    p = YER[S.i]; var ay = AY[p.ad], ol = p.ol || ay.olcek, K = a.K, o = D.oyuncu, L = ay.bacak * ol; S.t += dt; S.buy = yak(S.buy, 1, 2.2, dt);
    var gel = m > p.m - 58, top = Math.abs(p.d - p.d0), x0 = S.x, z0 = S.z; S.v = yak(S.v, gel && S.yol < top - 0.05 ? ay.hiz * (1 - 0.8 * yum(top - 1.2, top, S.yol)) : 0, 2.5, dt); S.yol = Math.min(top, S.yol + S.v * dt); konum(p, S.yol / top);
    var yu = kis(S.v / ay.hiz, 0, 1), el = m > p.m - 46 && yu < 0.25 && m < p.m + 14; S.el = yak(S.el, el ? 1 : 0, 3, dt); if (el && !S.soy) { S.soy = true; S.soz = { ad: p.ad, x: S.x, y: S.y + ay.kure[0], z: S.z }; if (K.bas) { K.bas.getWorldPosition(w1); S.soz.x = w1.x; S.soz.y = w1.y; S.soz.z = w1.z; } DV.olay('dostSelam', S.soz); } else if (S.soz && S.soy && K.bas) { K.bas.getWorldPosition(w1); S.soz.x = w1.x; S.soz.y = w1.y; S.soz.z = w1.z; } /* başının yeri: söz, başı kadrajdayken söylenir */
    /* gövdenin yönü: yürürken gittiği yer, durunca yarı yola yarı Feza'ya */
    var yb = Math.atan2(o.x - S.x, o.z - S.z), yy = Math.atan2(w0.x - S.x, w0.z - S.z), h = yu > 0.3 ? Math.atan2(S.x - x0, S.z - z0) + fark(Math.atan2(S.x - x0, S.z - z0), yy) * 0.5 : yy + kis(fark(yy, yb), -0.5, 0.5) + (p.yan || 0); S.yon += kis(fark(S.yon, h), -0.6 * dt, 0.6 * dt);
    var s = sin(S.yon), c = cos(S.yon), on = ay.on * ol, yo = Y.yukseklik(S.x + s * on, S.z + c * on), ya = Y.yukseklik(S.x - s * on, S.z - c * on); S.y = (yo + ya) / 2 + ay.y * ol; S.eg = yak(S.eg, Math.atan2(ya - yo, 2 * on), 6, dt); var yn = 0.6 * ol, yr = Math.atan2(Y.yukseklik(S.x + c * yn, S.z - s * yn) - Y.yukseklik(S.x - c * yn, S.z + s * yn), 2 * yn); S.yat = yak(S.yat || 0, p.ad === 'ucboynuz' ? kis(yr, -0.25, 0.25) : 0, 6, dt); /* yana eğik zemin */
    a.g.position.set(S.x, S.y - (1 - S.buy) * 0.6, S.z); a.g.rotation.set(S.eg, S.yon, S.yat); a.g.scale.setScalar(ol * Math.max(0.02, S.buy));
    S.by = yak(S.by, kis(fark(S.yon, yb), -1.0, 1.0), 3, dt); S.f += dt * S.v / (L * 1.1) * PI; S.ef = (S.ef || 0) + dt * (p.ad === 'ucboynuz' ? 2 + 3 * S.el : 1.1 + 1.6 * S.el); /* kuyruğun evresi birikir: hız değişirken t ile çarpılırsa savrulur */ var f = S.f, t = S.t, e = S.el, sal = sin(t * 7) * e, n;
    if (p.ad === 'kaplumbaga') {
      don(K.on_ust_R, 0, sin(f) * 0.4 * yu, 0); don(K.on_ust_L, 0, -sin(f) * 0.4 * yu + 0.2 * e, 0.95 * e + 0.32 * sal); don(K.on_alt_L, 0, 0, 0.35 * e + 0.25 * sin(t * 7 - 0.7) * e); don(K.ar_ust_L, 0, sin(f) * 0.25 * yu, 0); don(K.ar_ust_R, 0, -sin(f) * 0.25 * yu, 0);
      don(K.boyun1, -0.10 * e + sin(t * 1.3) * 0.03, S.by * 0.35, 0); don(K.boyun2, -0.10 * e, S.by * 0.35, 0); don(K.bas, 0.12 * e, S.by * 0.25, sin(t * 2.4) * 0.10 * e); don(K.kuyruk, 0, sin(t * 5) * 0.3, 0);
    } else {
      var g = 0.42 * yu; [['on', 'L', 0], ['ar', 'R', 0.25], ['on', 'R', PI], ['ar', 'L', PI + 0.25]].forEach(function (b, j) { var q = f + b[2], kv = Math.max(0, cos(q)) * yu; don(K[b[0] + '_ust_' + b[1]], -sin(q) * g, 0, 0); don(K[b[0] + '_alt_' + b[1]], (b[0] === 'on' ? 0.55 : 0.55) * kv, 0, 0); don(K[b[0] + '_ayak_' + b[1]], sin(q) * g - 0.55 * kv, 0, 0); });
      don(K.govde, 0, 0, sin(f) * 0.02 * yu);
      if (p.ad === 'ucboynuz') { // sol ön ayağını kaldırıp sallar
        don(K.gogus, -0.05 * e, 0, 0.07 * e); if (e > 0.01) { K.on_ust_L.rotation.x = kar(K.on_ust_L.rotation.x, -1.15, e); K.on_ust_L.rotation.z = 0.35 * e + 0.12 * sal; don(K.on_alt_L, -0.35 * e + 0.35 * sal, 0, 0.2 * sal); don(K.on_ayak_L, -0.3 * e, 0, 0); }
        don(K.boyun1, -0.05 * e, S.by * 0.3, 0); don(K.boyun2, -0.06 * e, S.by * 0.3, 0); don(K.bas, sin(t * 2.6) * 0.06 * e, S.by * 0.3, sin(t * 2.1) * 0.14 * e); for (n = 1; n <= 5; n++) don(K['kuyruk' + n], 0.03, sin(S.ef - n * 0.6) * (0.08 + 0.10 * e), 0);
      } else { // başını eğip bakar, boynunu ve kuyruğunu sallar
        for (n = 1; n <= 12; n++) don(K['boyun' + n], (0.045 + sin(t * 0.7 - n * 0.3) * 0.008) * e + (p.eg || 0), S.by / 13 + sin(t * 2.0 - n * 0.22) * 0.030 * e, 0); don(K.bas, -0.15 * e, S.by * 0.1, sin(t * 2.0 - 2.6) * 0.16 * e); for (n = 1; n <= 8; n++) don(K['kuyruk' + n], 0.05 * e, sin(S.ef - n * 0.5) * (0.05 + 0.09 * e), 0);
      }
    }
    K.cene.rotation.x = -a.acik * (1 - e * (0.75 + 0.25 * sin(t * 5))); // çene: 0 açık, −acik kapalı
    S.kt -= dt; if (S.kt < 0) { S.kirp = 0.19; S.kt = 2.4 + (S.t * 7 % 1) * 3; } S.kirp = Math.max(0, S.kirp - dt); var kk = S.kirp > 0 ? sin(PI * (1 - S.kirp / 0.19)) * a.kapakAc : 0; K.kapak_L.quaternion.setFromAxisAngle(a.kE[0], -kk); K.kapak_R.quaternion.setFromAxisAngle(a.kE[1], -kk);
  }
  async function yukle(ad, c) {
    var gl = await DV.model(ad); if (!gl) return; var a = { g: new THREE.Group(), K: {}, acik: AC[ad][0], kapakAc: AC[ad][1], kE: null }, ay = AY[ad]; a.g.name = 'selam_' + ad; a.g.rotation.order = 'YXZ'; a.g.visible = false; a.g.add(gl.scene); c.sahne.add(a.g);
    gl.scene.traverse(function (o) { if (o.isMesh) { o.castShadow = !!DV.pc; o.receiveShadow = true; o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, ay.kure[0], ay.kure[1]), ay.kure[2]); if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(o.material, { deri: 1 }); if (o.material.map) { o.material.map.anisotropy = 4; try { c.cizici.initTexture(o.material.map); } catch (e) { } } } else if (o.isBone) a.K[o.name] = o; });
    var gy = new THREE.Vector3(0.80, AC[ad][2], 0.60).normalize(), dis = new THREE.Vector3(gy.z, 0, -gy.x).normalize().multiplyScalar(sin(28 * PI / 180)); dis.y += cos(28 * PI / 180); a.kE = [new THREE.Vector3().crossVectors(gy, dis).normalize(), null]; a.kE[1] = new THREE.Vector3(a.kE[0].x, -a.kE[0].y, -a.kE[0].z); C[ad] = a;
  }
  var DE = PI / 180, AC = { uzunboyun: [13 * DE, 145 * DE, 0.06], ucboynuz: [12 * DE, 145 * DE, 0.05], kaplumbaga: [12 * DE, 145 * DE, 0.06] }; // [çene açıklığı, kapak, göz y] — asıl modüllerdeki sayılar
  DV.selam = { yer: YER, su: S, dene: function (i) { sakla(); koy(i); } };
  if (DV.kati && DV.kati.canli) DV.kati.canli('selam', function (yaz) { if (!S.a || !S.a.g.visible) return; var ay = AY[YER[S.i].ad], ol = YER[S.i].ol || ay.olcek, s = sin(S.yon), c = cos(S.yon), u = ay.on * ol; yaz(S.x - s * u, S.y + ay.r * 0.6, S.z - c * u, S.x + s * u, S.y + ay.r * 0.6, S.z + c * u, ay.r * 0.62 * ol); });
  /* modeller 'dostlar' modülüyle birlikte kurulur: açılıştaki ısınmadan ('isitma') önce sahnede olurlar, oyun içinde yeni gölgelendirici derlenmez */
  async function hepsi(c) { var L = {}; YER.forEach(function (p) { L[p.ad] = 1; }); for (var ad in L) if (!C[ad]) await yukle(ad, c); }
  var DM = DV.moduller.dostlar, dk = DM && DM.kur; if (DM) DM.kur = async function (c) { if (dk) await dk.call(this, c); await hepsi(c); };
  DV.modul('selam', { kur: hepsi, guncelle: guncelle });
  DV.on('sifirla', sakla); DV.on('isinla', sakla);
})();
