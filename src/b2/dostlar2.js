/* 2. bölümün dostları: DEV KAPLUMBAĞA (nehirde sırtında taşır) ve ANNE T. REX (dağda yardıma koşar, boynunda taşır). SPEC4 §3. Sahibi: dostlar2 ajanı.
   DV.dostlar.binek = null | {ad:'kaplumbaga'|'anne', x,y,z (oturulan yüzey), yon, egim, yat, hiz, t 0..1, inX,inY,inZ (inişte ayak yeri)}
   binekIstek{ad, faz:'bekle'|'bin'|'ust'|'in'|'bitti'} → bitince binekFazBitti{ad,faz}. Yolu (m,d) bindikten inene kadar burası sürer; yön oyuncu.salin'den (-1..1, ekranın sağı +).
   DV.dostlar.sur(dt): oyuncu.js kendi hesabından önce çağırır (karede bir kez çalışır). DV.dostlar.kap / .anne = {x,y,z,m,d,yon,hiz,hal}.
   Ses olayları: dostSes{ad,tur,x,y,z} (anne: kukre, mirilti; kaplumbaga: mutlu, yuz; minik: sevin, civ), dostAdim{x,y,z,guc,su}.
   DV.trex ve durum.trex kovalayanındır: buradan YAZILMAZ. Deneme: DV.dostlar.dene('anne','bekle'). */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI;
  function V(x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); } function Q() { return new THREE.Quaternion(); }
  var v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), vn = V(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), qe = Q(), qk = Q(), qA = Q(), qB = Q(), ters = new THREE.Matrix4(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), XE = V(1, 0, 0), YE = V(0, 1, 0);
  var rnd = DV.rasgele(91), T = null, G = null, surdu = -1;
  var BIN = { ad: '', x: 0, y: 0, z: 0, yon: 0, egim: 0, yat: 0, hiz: 0, t: 0, inX: 0, inY: 0, inZ: 0 };
  var KD = { x: 0, y: 0, z: 0, m: 370, d: 0, yon: 0, hiz: 0, hal: 'yok' }, AD = { x: 0, y: 0, z: 0, m: 6, d: -7.5, yon: 0, hiz: 0, hal: 'yok' };
  var DL = DV.dostlar = { binek: null, kap: KD, anne: AD, dene: function (ad, faz) { istek({ ad: ad, faz: faz }); }, sur: sur };
  function yer(x, z) { return Y.yukseklik(x, z); }
  /* kadrajda mı: görünür/görünmez anahtarı yalnız kadraj dışındayken çevrilir (birden belirme yok) */
  var fr_ = new THREE.Frustum(), fm_ = new THREE.Matrix4(), kur_ = new THREE.Sphere();
  function kadrajda(x, y, z, r) { var k = DV.ctx && DV.ctx.kamera; if (!k) return false; k.updateMatrixWorld(); fr_.setFromProjectionMatrix(fm_.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); kur_.center.set(x, y, z); kur_.radius = r; return fr_.intersectsSphere(kur_); }
  function olay(ad, v) { DV.olay(ad, v); }
  function bitti(ad, faz) { olay('binekFazBitti', { ad: ad, faz: faz }); }
  function ses(ad, tur, o) { olay('dostSes', { ad: ad, tur: tur, x: o.x, y: o.y + 1, z: o.z }); }
  /* parmak → istenen d payı (-1..1, +d sağ). Kamera öndeyken ekranın sağı -d olur */
  function salin() { var a = DV.kamera && DV.kamera.ayna !== undefined ? DV.kamera.ayna : 1; return kis(D.oyuncu.salin || 0, -1, 1) * kis(a * 1.6, -1, 1); } // kamera dönerken yumuşak geçer
  function binekYaz(ad, x, y, z, yon, egim, yat, hiz, t) { BIN.ad = ad; BIN.x = x; BIN.y = y; BIN.z = z; BIN.yon = yon; BIN.egim = egim; BIN.yat = yat; BIN.hiz = hiz; BIN.t = t; BIN.s = undefined; DL.binek = BIN; }

  /* ---------- BİNME YOLU (SPEC6 §3): basamaklar gerçek deri noktalarıdır (ağın köşesi, her kare iskeletle birlikte ölçülür) ----------
     DV.binme.sayi(ad, inis) → basamak sayısı n · DV.binme.basamak(ad, i, v, inis) → i=0 yerdeki kalkış/iniş yeri, 1..n basamak, n+1 oturak. binek.s = o an yolun neresi (tam sayı: basıyor, kesir: zıplıyor) */
  var vb = V(), YB = {}, YS = { s: 0, t: -1, bek: 0, bitti: false }, HOP = 0.40, DUR = 0.14;
  DV.binme = { YOL: YB, sayi: function (ad, inis) { var y = YB[ad]; return y ? (inis && y.ini || y.bin).length : 0; },
    basamak: function (ad, i, v, inis) { var y = YB[ad]; if (!y) return false; if (y.ozel) return y.ozel(i, v, inis); var L = inis && y.ini || y.bin; if (i <= 0) { (inis && y.inYer || y.yer)(v); return true; } deri(y.ag, i > L.length ? y.ot : L[i - 1], v); if (y.dis && i === 1) { v.x -= Math.cos(AD.yon) * y.dis; v.z += Math.sin(AD.yon) * y.dis; } return true; } };
  function deri(ag, i, v) { ag.getVertexPosition(i, v); return v.applyMatrix4(ag.matrixWorld); }
  function deriSec(ag, x, z, r, alt, ust) { // duruş pozunda (x, z) çevresinin en üst derisi
    var n = ag.geometry.attributes.position.count, i, en = -99, sec = 0, es = 1e9, p = V(); ag.updateWorldMatrix(true, true);
    for (var tur = 0; tur < 2; tur++) for (i = 0; i < n; i++) { deri(ag, i, p); var u = Math.hypot(p.x - x, p.z - z); if (u > r || p.y < alt || p.y > ust) continue; if (!tur) en = Math.max(en, p.y); else { var s = u + (en - p.y) * 3; if (s < es) { es = s; sec = i; } } }
    return sec;
  }
  function yolBasla() { YS.t = -1; YS.bek = 0; YS.bitti = false; }
  /* hazir: hayvan çöktü ve durdu. Binişte Feza kalkış yerine gelene dek (en çok 1,9 sn) beklenir. true: yol bitti */
  function yolAdim(ad, inis, hazir, dt) {
    var n = DV.binme.sayi(ad, inis) + 1, o = D.oyuncu, k, f; if (YS.t < 0) { YS.bek += dt; if (hazir && !inis) { DV.binme.basamak(ad, 0, vb); if (Math.hypot(o.x - vb.x, o.z - vb.z) < 0.35 && YS.bek > 0.3 || YS.bek > 1.9) YS.t = 0; } else if (hazir || YS.bek > 3) YS.t = 0; } else YS.t += dt;
    var t = Math.max(0, YS.t) / (HOP + DUR); k = Math.floor(t); f = kis((t - k) * (HOP + DUR) / HOP, 0, 1); YS.s = Math.min(n, k + f); BIN.s = inis ? n - YS.s : YS.s; BIN.t = BIN.s / n; return YS.t > n * (HOP + DUR) + 0.02;
  }

  /* ───────────── KAPLUMBAĞA ───────────── */
  var KB = 370, KS = 480.7, KOL = 0.92, OTUR = 0; // biniş, iniş; ölçek; oturma yüksekliği (ağdan ölçülür)
  var K = { faz: 'yok', t: 0, bitti: false, v: 0, dv: 0, yat: 0, egim: 0, kul: 0, kulV: 0.8, boyY: 0, boyYv: 0, bakP: 0, cek: 0, cekH: 0, cekT: 0, sev: 0, agiz: 0, kirp: 0, kirpT: 2, kapak: 0, iz: 0, bat: 0, batV: 0, kuy: 0, selT: 0 };
  async function kapKur(c) {
    var g = await DV.model('kaplumbaga'); T = { g: new THREE.Group(), K: {}, P: {} }; T.g.visible = false; T.g.scale.setScalar(KOL); T.g.rotation.order = 'YXZ'; c.sahne.add(T.g);
    if (!g) { var m = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 12), new THREE.MeshStandardMaterial({ color: 0xc9743a })), b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0x9ddc4e })); m.scale.set(1, 0.7, 1.15); b.position.set(0, 0.9, 2.5); T.g.add(m); T.g.add(b); OTUR = 1.1; return; }
    T.g.add(g.scene);
    g.scene.traverse(function (o) {
      if (o.isMesh) {
        T.ag = o; o.castShadow = o.receiveShadow = true; o.boundingSphere = new THREE.Sphere(V(0, 0.4, 0.4), 3.6); o.customDepthMaterial = new THREE.MeshDepthMaterial();
        if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(o.material, { deri: 1 }); if (o.material.map) { o.material.map.anisotropy = 4; try { c.cizici.initTexture(o.material.map); } catch (e) { } }
        var p = o.geometry.attributes.position, i; for (i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 0.22 && Math.abs(p.getZ(i) + 0.05) < 0.25) OTUR = Math.max(OTUR, p.getY(i));
      } else if (o.isBone) { T.K[o.name] = o; T.P[o.name] = o.position.clone(); }
    });
    if (T.ag) YB.kaplumbaga = { ag: T.ag, bin: [578, 609], ini: [5232], ot: 162, yer: kapYeri(0.33, -2.25), inYer: kapYeri(-1.2, 2.15) }; // arka kenar → kabuğun üstü → oturak; iniş: ön kenar → kıyı
    /* göz kapağı ekseni (üretici ile aynı hesap) */
    var gy = V(0.62, 0.06, 0.78).normalize(), dis = V(gy.z, 0, -gy.x).normalize().multiplyScalar(Math.sin(28 * PI / 180)); dis.y += Math.cos(28 * PI / 180); T.kE = [V().crossVectors(gy, dis).normalize(), null]; T.kE[1] = V(T.kE[0].x, -T.kE[0].y, -T.kE[0].z);
  }
  function kapYeri(x, z) { return function (v) { var s = Math.sin(KD.yon), c = Math.cos(KD.yon); v.set(KD.x + x * c + z * s, 0, KD.z - x * s + z * c); v.y = Math.max(yer(v.x, v.z), Y.NEHIR.y - 0.12); }; }
  function kapYer(m, d) { KD.m = m; KD.d = d; KD.x = Y.egri(m) + d; KD.z = -m; }
  function kapFaz(f) {
    if (!T) return; if (K.faz === 'yok') kapHazir(); K.faz = KD.hal = f; K.t = 0; K.bitti = false; yolBasla();
    if (f === 'bekle') { K.sev = 1; ses('kaplumbaga', 'mutlu', KD); }
    else if (f === 'bin') { K.sev = 0.4; } else if (f === 'ust') { K.cekH = 0; }
    else if (f === 'bitti') { DL.binek = null; K.sev = 1; ses('kaplumbaga', 'mutlu', KD); }
  }
  function kapHazir() { K.v = K.dv = K.yat = K.egim = K.boyY = K.boyYv = K.cek = K.cekH = 0; K.cekT = 0; kapYer(KB + 3.2, 0.3); KD.yon = Y.yon(KB + 3) + 0.25; K.faz = KD.hal = 'uzak'; }
  function kapSur(dt) { // yol
    var f = K.faz, o = D.oyuncu, w, h; K.t += dt;
    if (f === 'ust' || f === 'in' || f === 'bin') {
      w = Math.max(1.5, Y.yariEn(KD.m) - 2.6); h = f === 'ust' ? salin() * w : 0; if (KD.m > KS - 14) h *= yum(KS - 3, KS - 14, KD.m);
      K.v = yak(K.v, f === 'ust' ? 4.15 * yum(KS + 1.5, KS - 5, KD.m) + 0.15 : 0, f === 'ust' ? 1.1 : 2.5, dt);
      K.dv = yak(K.dv, kis((h - KD.d) * 1.4, -3.5, 3.5) * kis(K.v / 3, 0, 1), 4.6, dt);
      var m = KD.m + K.v * dt, d = KD.d + K.dv * dt; if (f === 'ust' && m >= KS) m = KS;
      kapYer(m, d); if (f === 'ust' && m > KS - 0.4 && !K.bitti) { K.bitti = true; bitti('kaplumbaga', 'ust'); }
      var vx = Y.egim(m) * Math.max(K.v, 1) + K.dv * 0.8, hy = Math.atan2(vx, -Math.max(K.v, 1)); w = fark(KD.yon, hy); h = kis(w * 2.8, -1.2, 1.2); K.om = yak(K.om || 0, h, 5, dt); KD.yon += K.om * dt;
    } else if (f === 'bitti') { // yana süzülüp el sallar
      K.v = yak(K.v, 0, 1.5, dt); K.om = yak(K.om || 0, kis(fark(KD.yon, Math.atan2(o.x - KD.x, o.z - KD.z)) * 1.2, -0.7, 0.7), 3, dt); KD.yon += K.om * dt; kapYer(KD.m, yak(KD.d, -2.4, 0.5, dt));
    } else { K.v = yak(K.v, 0, 2, dt); K.om = 0; KD.yon = Y.yon(KB + 3) + 0.25 + Math.sin(D.t * 0.6) * 0.06; }
    KD.hiz = Math.hypot(K.v, K.dv);
  }
  function kapCiz(dt) {
    var f = K.faz, o = D.oyuncu, B = T.K, i, k, s = D.t, ust = f === 'ust', w = kis(KD.hiz / 4, 0, 1);
    /* su: yavaş kalkıp inme, dönüşte yatma, Feza zıplayınca batıp çıkma */
    K.batV += (-K.bat * 42 - K.batV * 4.2) * dt; K.bat += K.batV * dt; if (f === 'bin' && !K.vur && YS.t > 1.45) { K.vur = true; K.batV = -0.9; halka(KD.x, KD.z, 1.4); olay('dostAdim', { x: KD.x, y: Y.NEHIR.y, z: KD.z, guc: 0.8, su: true }); } if (f !== 'bin') K.vur = false;
    var itme = Math.sin(K.kul), yuz = Math.max(0, itme); K.yat = yak(K.yat, kis(-(K.om || 0) * 0.20 - K.dv * 0.035, -0.16, 0.16), 2.5, dt); K.egim = -0.03 * w - itme * 0.022 * w + Math.sin(s * 1.1) * 0.012 + K.batV * 0.05;
    /* kıyıda karnı kuma oturur: gövde yerin üstüne çıkar, burnu hafif kalkar */
    var gs = Math.sin(KD.yon), gc = Math.cos(KD.yon), on = Math.max(0, yer(KD.x + gs * 1.7, KD.z + gc * 1.7) + 0.42 - Y.NEHIR.y, yer(KD.x + gs * 2.3, KD.z + gc * 2.3) + 0.22 - Y.NEHIR.y), or = Math.max(0, yer(KD.x, KD.z) + 0.46 - Y.NEHIR.y, yer(KD.x + gs * 0.8, KD.z + gc * 0.8) + 0.42 - Y.NEHIR.y), ark = Math.max(0, yer(KD.x - gs * 1.7, KD.z - gc * 1.7) + 0.32 - Y.NEHIR.y);
    var kh = Math.min(1.2, Math.max(or, (on + ark) / 2)); K.kara = yak(K.kara || 0, kh, kh > (K.kara || 0) ? 16 : 5, dt); K.karaE = yak(K.karaE || 0, kis(-Math.atan2(on - ark, 3.4), -0.32, 0.32), 12, dt); K.egim += K.karaE;
    KD.y = K.kara + Y.NEHIR.y + 0.02 + Math.sin(s * 1.35) * 0.035 + K.bat * 0.25 + yuz * 0.03 * w; T.g.position.set(KD.x, KD.y, KD.z); T.g.rotation.set(K.egim, KD.yon, K.yat + Math.sin(s * 0.9 + 1) * 0.018);
    /* iz: her kulaçta iki yanda, giderken arkada halka */
    var ku0 = K.kul; K.kulV = yak(K.kulV, f === 'bekle' || f === 'uzak' ? 1.3 : 1.5 + 1.9 * w, 2, dt); K.kul += K.kulV * dt; if (Math.floor(ku0 / PI) !== Math.floor(K.kul / PI) && w > 0.3) { var sn = Math.sin(KD.yon), cs = Math.cos(KD.yon), yn = Math.floor(K.kul / PI) & 1 ? 1 : -1; halka(KD.x + cs * 2.0 * yn - sn * 0.6, KD.z - sn * 2.0 * yn - cs * 0.6, 0.7); if (yn > 0) { halka(KD.x - sn * 2.4, KD.z - cs * 2.4, 0.9); ses('kaplumbaga', 'yuz', KD); } }
    K.iz -= dt; if (K.iz < 0) { K.iz = w > 0.3 ? 0.55 : 1.7; halka(KD.x + Math.sin(KD.yon) * (w > 0.3 ? 2.0 : 0), KD.z + Math.cos(KD.yon) * (w > 0.3 ? 2.0 : 0), 0.45); }
    if (!B.bas) return;
    K.sev = Math.max(0, K.sev - dt * 0.35); var sv = yum(0, 0.4, K.sev);
    /* yüzgeçler: geniş, yavaş kulaç; beklerken hafif; sevinince pat pat; vedada el sallar */
    var gen = 0.10 + 0.42 * w + sv * 0.15, a = Math.sin(K.kul), b = Math.cos(K.kul), sel = f === 'in' ? yum(0.15, 0.5, K.t) : f === 'bitti' ? yum(7, 5.5, K.t) : 0; if (f === 'in') { K.kirp = 0; K.kirpT = 1.2; K.sev = Math.max(K.sev, 0.5); }
    for (i = 0; i < 2; i++) { k = i ? -1 : 1; var p = i ? '_R' : '_L', q = i ? 0 : sel; /* Feza sağ önden iner: sol yüzgeç el sallar */ e0.set(-0.25 * b * gen, k * (-0.10 - a * gen * 1.1), k * (0.02 + b * gen * 0.55 + sv * 0.35 * Math.abs(Math.sin(s * 8)) + q * (0.75 + 0.3 * Math.sin(s * 7)))); B['on_ust' + p].quaternion.setFromEuler(e0); e0.set(0, k * (-0.05 - Math.sin(K.kul - 0.7) * gen * 0.6), k * (Math.cos(K.kul - 0.8) * gen * 0.5 + q * 0.4 * Math.sin(s * 7 - 0.8))); B['on_alt' + p].quaternion.setFromEuler(e0); e0.set(0, k * Math.sin(K.kul * 1 + 2 + i * PI) * gen * 0.7, k * Math.cos(K.kul + i * PI) * gen * 0.3); B['ar_ust' + p].quaternion.setFromEuler(e0); }
    K.kuF = (K.kuF || 0) + dt * (2 + sv * 9); K.kuy = Math.sin(K.kuF) * (0.18 + 0.35 * sv); e0.set(0, K.kuy, 0); B.kuyruk.quaternion.setFromEuler(e0);
    /* baş: gideceği yana döner, arada sırtındaki Feza'ya bakar; kafa_cek: kabuğa saklanıp ce-ee yapar */
    if (f === 'bekle' || f === 'uzak') { K.cekT -= dt; if (K.cekT < 0) { K.cekH = K.cekH ? 0 : 1; K.cekT = K.cekH ? 0.9 : 5 + rnd() * 3; if (!K.cekH) { K.sev = 0.9; } } if (Math.hypot(o.x - KD.x, o.z - KD.z) < 7) K.cekH = 0; } else K.cekH = 0;
    K.cek = yak(K.cek, K.cekH, K.cekH ? 5 : 7, dt); var bak = kis((K.om || 0) * 0.55, -0.45, 0.45), bp = -0.05;
    if (f === 'bekle' || f === 'bitti' || f === 'bin' || f === 'in') { bak = kis(fark(KD.yon, Math.atan2(o.x - KD.x, o.z - KD.z)), -1.25, 1.25); if (f === 'bin') bak *= yum(1.3, 0.5, K.t); else if (f === 'in') bak *= yum(0.5, 1.0, K.t); bp = 0.02; } else if (ust) { k = (s * 0.11) % 1; if (k > 0.72 && k < 0.95) { bak = (Math.floor(s * 0.11) & 1 ? 1 : -1) * 1.0; bp = -0.16; } }
    K.bakT = Math.max(0, (K.bakT || 0) - dt); if (ust && K.bakT > 0) { bak = K.bakS * 1.25; bp = -0.12; K.kirpT = Math.max(K.kirpT, 0.6); } // dokununca dönüp sırtındaki Feza'ya bakar
    K.boyYv += ((bak - K.boyY) * 16 - K.boyYv * 6.4) * dt; K.boyY += K.boyYv * dt; K.bakP = yak(K.bakP, bp, 3, dt); var by = K.boyY * (1 - K.cek), nef = Math.sin(s * 1.6) * 0.03, sal = Math.sin(K.kul + 0.6) * 0.05 * w;
    e0.set(nef + sal + K.bakP * 0.4 + 0.25 * K.cek, by * 0.30, 0); B.boyun1.quaternion.setFromEuler(e0); e0.set(-nef - sal * 1.4 + K.bakP * 0.3 - 0.25 * K.cek, by * 0.32, 0); B.boyun2.quaternion.setFromEuler(e0); e0.set(-K.egim + K.bakP * 0.3 - sv * 0.10 * Math.abs(Math.sin(s * 6)), by * 0.40, -K.yat * 0.8 + Math.sin(s * 0.8) * 0.05 + sv * 0.10 * Math.sin(s * 6)); B.bas.quaternion.setFromEuler(e0);
    v0.copy(T.P.boyun2); v0.z -= 0.36 * K.cek; v0.y -= 0.24 * K.cek; B.boyun2.position.copy(v0); v0.copy(T.P.bas); v0.z -= 0.50 * K.cek; v0.y -= 0.40 * K.cek; B.bas.position.copy(v0); v0.copy(T.P.boyun1); v0.z -= 0.35 * K.cek; B.boyun1.position.copy(v0);
    K.agiz = yak(K.agiz, Math.max(sv * 0.95, ust ? 0.16 + 0.12 * Math.sin(s * 1.1) : 0.12), 9, dt); B.cene.rotation.x = -12 * PI / 180 * (1 - K.agiz);
    K.kirpT -= dt; if (K.kirpT < 0) { K.kirp = 0.20; K.kirpT = 2.6 + rnd() * 3; } K.kirp = Math.max(0, K.kirp - dt); K.kapak = yak(K.kapak, sv > 0.6 ? 0.10 : 0, 8, dt); k = Math.max(K.kapak, K.kirp > 0 ? Math.sin(PI * (1 - K.kirp / 0.20)) : 0, K.cek * 0.6) * 145 * PI / 180; B.kapak_L.quaternion.setFromAxisAngle(T.kE[0], -k); B.kapak_R.quaternion.setFromAxisAngle(T.kE[1], -k);
    e0.set(0, kis(by * 0.35, -0.3, 0.3), 0); B.goz_L.quaternion.setFromEuler(e0); B.goz_R.quaternion.copy(B.goz_L.quaternion);
  }
  function halka(x, z, g) { if (DV.su && DV.su.halka) DV.su.halka(x, z, g); }
  function kapGuncelle(dt) {
    var m = D.oyuncu.m, gor = m > 300 && m < 512 && D.an !== 'baslik'; if (!gor && !(DL.binek && BIN.ad === 'kaplumbaga')) { if (T.g.visible && (m < 330 || m > 560 || D.an === 'baslik' || !kadrajda(KD.x, KD.y, KD.z, 4))) { T.g.visible = false; K.faz = KD.hal = 'yok'; } if (!T.g.visible) return; }
    if (K.faz === 'yok') { if (m > KS - 4 || m < 348 && kadrajda(Y.egri(KB + 3.2), Y.NEHIR.y, -KB - 3.2, 4)) return; kapHazir(); } T.g.visible = true; if (K.faz === 'uzak' && m > 356) kapFaz('bekle');
    kapSur(dt); kapCiz(dt); var f = K.faz;
    if (f === 'bin' || f === 'ust' || f === 'in') {
      T.g.updateMatrix(); T.g.updateMatrixWorld(true); if (YB.kaplumbaga) { deri(T.ag, 162, v0); v0.y += 0.15; /* yosunun üstünde otursun */ } else v0.set(0, OTUR - 0.03, -0.05).applyMatrix4(T.g.matrix); binekYaz('kaplumbaga', v0.x, v0.y, v0.z, KD.yon, K.egim, K.yat, KD.hiz, 1); if (f !== 'bin') { kapYeri(-1.2, 2.15)(v1); BIN.inX = v1.x; BIN.inZ = v1.z; BIN.inY = v1.y; }
      if (f !== 'ust' && (YB.kaplumbaga ? yolAdim('kaplumbaga', f === 'in', f === 'bin' ? K.t > 0.3 : KD.hiz < 0.25, dt) : K.t > 1.4) && !K.bitti) { K.bitti = true; bitti('kaplumbaga', f); if (f === 'in') kapFaz('bitti'); }
    }
  }

  /* ───────────── ANNE T. REX ───────────── (gövde sürücüsü src/trex.js'ten sadeleştirildi: fazı gidilen yol sürer, ayak kaymaz) */
  var KEM = [], tabanQ = null, tabanP = null, onKem = [], kuyKem = [], bacak = [], ON = ['govde1', 'govde2', 'boyun1', 'boyun2', 'bas'], PAY = [0.04, 0.10, 0.27, 0.29, 0.30], PAYP = [0, 0.05, 0.25, 0.30, 0.40], KIV = [0.22, 0.28, 0.28, 0.16, 0.06], kr = new Float32Array(6), kv = new Float32Array(6);
  var EGIL = [0.22, 0.22, 0.06, 0.02, -0.04], COK = 1.5; // çökerken gövdenin öne eğilmesi (kemik başına)
  var kapakQ = [Q(), Q()], ceneQ = Q(), A = { t: 0, bitti: false, v: 0, dv: 0, om: 0, faz0: 0, y: 0, ve: 0, egimX: 0, egimZ: 0, cok: 0, cokH: 0, on: 0, bakY: 0, bakYv: 0, bakP: 0, bakPv: 0, bg: 0, bx: 0, by: 0, bz: 0, kiv: 0, efor: 0, ivme: 0, hizO: 0, yonO: 0, beT: 0, cene: 0, kirp: 2, kirpT: -1, sel: 0, hedef: null, kuk: false, basP: 0, egP: 0, om2: 0, kol: 0, kolH: 0, yanBak: 0 };
  async function anneKur(c) {
    var gl = await DV.model('trex'), kl = await DV.model('trex_klip'); G = { g: new THREE.Group(), K: {}, klip: {}, mix: null }; G.g.rotation.order = 'YXZ'; G.g.visible = false; c.sahne.add(G.g); if (!gl) { G = null; return; }
    G.g.add(gl.scene); if (!DV.pc) kucult(gl.scene, 1024);
    if (window.DV_TREX_GOLGE && !DV.pc) gl.scene.traverse(function (o) { // iPad: gölge geçişinde sade üçgen listesi
      var ge = o.geometry; if (!o.isSkinnedMesh || ge.attributes.position.count !== 24174 || !ge.index || ge.userData.asil) return; var u = new Uint16Array(Uint8Array.from(atob(window.DV_TREX_GOLGE), function (h) { return h.charCodeAt(0); }).buffer), ix = ge.index.array, h = new Uint16Array(ix.length + u.length), n = ix.length; h.set(ix); h.set(u, n);
      ge.setIndex(new THREE.BufferAttribute(h, 1)); ge.userData.asil = n; ge.setDrawRange(0, n); o.onBeforeShadow = function () { ge.setDrawRange(n, u.length); }; o.onAfterShadow = function () { ge.setDrawRange(0, n); }; });
    gl.scene.traverse(function (o) {
      if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.customDepthMaterial = new THREE.MeshDepthMaterial(); if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(V(0, 3.2, -0.6), 7.5); [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); }); }
      else if (o.name && o !== gl.scene && !/^(iskelet|Scene|sahne)$/.test(o.name)) { G.K[o.name] = o; KEM.push(o); }
    });
    tabanQ = new Float32Array(KEM.length * 4); tabanP = new Float32Array(KEM.length * 3); tabanYaz(); onKem = ON.map(function (n) { return G.K[n]; }); for (var i = 1; i < 7; i++) kuyKem.push(G.K['kuyruk' + i]); G.ust = []; for (var p = G.K.kalca.parent; p && p !== G.g; p = p.parent) G.ust.unshift(p); G.g.updateMatrixWorld(true);
    ['L', 'R'].forEach(function (s) { var b = { u: G.K['uyluk_' + s], b: G.K['baldir_' + s], t: G.K['tarak_' + s], a: G.K['ayak_' + s], s: s, dy: 0 }; b.l1 = b.u.getWorldPosition(v0).distanceTo(b.b.getWorldPosition(v1)); b.l2 = b.b.getWorldPosition(v0).distanceTo(b.t.getWorldPosition(v1)); bacak.push(b); });
    /* oturak: boynun kökünün üstü, ağdan ölçülür, boyun1 kemiğine bağlı */
    var z0 = kar(G.K.boyun1.getWorldPosition(v0).z, G.K.govde2.getWorldPosition(v1).z, 0.12), en = -9, ot = V(); gl.scene.traverse(function (o) { if (!o.isSkinnedMesh || /goz/.test(o.material.name)) return; var n = o.geometry.attributes.position; for (var j = 0; j < n.count; j++) { o.getVertexPosition(j, v0).applyMatrix4(o.matrixWorld); if (Math.abs(v0.x) < 0.14 && Math.abs(v0.z - z0) < 0.12 && v0.y > en) { en = v0.y; ot.copy(v0); } } }); G.otM = ot.clone(); G.ot = G.K.boyun1.worldToLocal(ot.clone()); gl.scene.traverse(function (o) { if (o.isSkinnedMesh && !/goz/.test(o.material.name) && o.geometry.attributes.position.count > 20000) G.ag = o; }); if (G.ag) YB.anne = { ag: G.ag, bin: [deriNok(G.ag, -1.0, 2.6, 0.5), deriNok(G.ag, -0.5, 4.45, 1.5)], ini: [deriNok(G.ag, -0.95, 2.75, 1.5), deriNok(G.ag, -0.45, 4.4, 2.3)], /* inişte daha önden: ekranda sırttaki yavrunun üstüne binmez */ ot: deriSec(G.ag, 0, ot.z, 0.12, 3, 9), yer: anneYeri(0.9, -1.8), inYer: anneYeri(2.5, -1.95), dis: 0.26, minik: deriSec(G.ag, 0, -1.35, 0.12, 3, 9) }; // baldırı → omzu → ensesi; başın yanından geçilmez
    bebek(gl.scene, 1.28); G.mix = new THREE.AnimationMixer(gl.scene); (kl || gl).animations.forEach(function (a) { klipEkle(a.name.replace(/^.*\|/, ''), a, false); }); var ku = G.klip.kukre; if (ku) { var c2 = ku.a.getClip().clone(); c2.name = 'kukre_ust'; c2.tracks = c2.tracks.filter(function (t) { return /^(boyun1|boyun2|bas|cene|gerdan|burun)\.quaternion$/.test(t.name); }); klipEkle('kukre_ust', c2, true); }
    ceneQ.copy(G.K.cene.quaternion); if (G.klip.sevgi_dur) klipOku('sevgi_dur', 0.1, 'cene', ceneQ); if (G.klip.egil_bak) ['kapak_L', 'kapak_R'].forEach(function (n, i) { klipOku('egil_bak', 0.2, n, qA); klipOku('egil_bak', 0.285, n, qB); kapakQ[i].copy(qA).invert().multiply(qB); });
  }
  function deriNok(ag, x, y, z) { var p = ag.geometry.attributes.position, e = 1e9, k = 0, i, d; for (i = 0; i < p.count; i++) { d = (p.getX(i) - x) * (p.getX(i) - x) + (p.getY(i) - y) * (p.getY(i) - y) + (p.getZ(i) - z) * (p.getZ(i) - z); if (d < e) { e = d; k = i; } } return k; }
  function anneYeri(ile, yan) { return function (v) { var s = Math.sin(AD.yon), c = Math.cos(AD.yon); v.x = AD.x + s * ile + c * yan; v.z = AD.z + c * ile - s * yan; v.y = yer(v.x, v.z); }; } // gövdesinin sağ yanı
  function kucult(k, N) { var s = []; k.traverse(function (o) { if (!o.isMesh || !o.material) return; var M = o.material, H = [M.map, M.normalMap, M.roughnessMap, M.metalnessMap, M.aoMap, M.emissiveMap]; H.forEach(function (t) { if (!t || !t.image || Math.max(t.image.width, t.image.height) <= N || s.indexOf(t.source) >= 0) return; s.push(t.source); var e = t.image, b = N / Math.max(e.width, e.height), c = document.createElement('canvas'); c.width = Math.round(e.width * b); c.height = Math.round(e.height * b); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); t.source.data = c; if (e.close) e.close(); H.forEach(function (q) { if (q && q.source === t.source) q.needsUpdate = true; }); }); }); }
  function klipEkle(ad, c, ust) { var a = G.mix.clipAction(c); a.play(); a.setEffectiveWeight(0); a.enabled = false; G.klip[ad] = { a: a, w: 0, hedef: 0, t: 0, sure: c.duration, ust: ust, hiz: 1, giris: 5, cik: 3.2, bekle: false, dongu: false }; }
  function klipOku(ad, oran, n, q) { var k = G.klip[ad]; tabanOku(); k.a.enabled = true; k.a.setEffectiveWeight(1); k.a.time = k.sure * oran; G.mix.update(0); q.copy(G.K[n].quaternion); k.a.setEffectiveWeight(0); G.mix.update(0); k.a.enabled = false; tabanOku(); }
  function tabanYaz() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.toArray(tabanQ, i * 4); KEM[i].position.toArray(tabanP, i * 3); } }
  function tabanOku() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.fromArray(tabanQ, i * 4); KEM[i].position.fromArray(tabanP, i * 3); } }
  function oyna(ad, dongu, hiz, giris) { var u = /_ust$/.test(ad), n, k; for (n in G.klip) if (n !== ad && G.klip[n].ust === u) G.klip[n].hedef = 0; k = G.klip[ad]; if (!k) return; k.t = 0; k.hedef = 1; k.dongu = !!dongu; k.hiz = hiz || 1; k.giris = giris || 4.5; }
  function birak() { for (var n in G.klip) if (!G.klip[n].ust) G.klip[n].hedef = 0; }
  function yumus(x) { return x * x * (3 - 2 * x); }
  function eksenDon(b, eb, R) { q3.copy(eb).invert().multiply(R).multiply(eb); b.quaternion.premultiply(q3); }
  function dunyaDon(b, R) { b.parent.getWorldQuaternion(qA); q3.copy(qA).invert().multiply(R).multiply(qA); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); }
  function anneKoy(m, d, yon) { AD.m = m; AD.d = d; AD.x = Y.egri(m) + d; AD.z = -m; AD.yon = yon; AD.hiz = A.v = A.dv = A.om = 0; kr.fill(0); kv.fill(0); A.y = AD.y = yer(AD.x, AD.z); A.yonO = yon; A.hizO = 0; A.bakY = A.bakYv = A.bakP = A.bakPv = A.kiv = A.om2 = 0; if (bacak.length) bacak[0].dy = bacak[1].dy = 0; }
  function anneHal(h) { A.hal = AD.hal = h; A.t = 0; A.bitti = false; }
  function bakF(g) { var o = D.oyuncu; A.bx = o.x; A.by = o.y + 0.9; A.bz = o.z; A.bg = g; }
  function govde(dt) {
    var g = G.g, i, k, b, n, yon = AD.yon; var dy = fark(A.yonO, yon), om = dy / dt; A.yonO = yon; if (Math.abs(om) > 6) om = dy = 0; A.om2 = yak(A.om2, om, 10, dt); A.ivme = yak(A.ivme, kis((AD.hiz - A.hizO) / dt, -14, 8), 5, dt); A.hizO = AD.hiz;
    var sx = Math.sin(yon), sz = Math.cos(yon), on = yer(AD.x + sx * 2.2, AD.z + sz * 2.2), ar = yer(AD.x - sx * 2.2, AD.z - sz * 2.2); A.y = yak(A.y, (on + ar + yer(AD.x, AD.z) * 2) / 4, 14, dt); AD.y = A.y;
    A.egimX = yak(A.egimX, -Math.atan2(on - ar, 4.4) * 0.6 + kis(A.ivme * 0.011, -0.10, 0.07), 6, dt); A.egimZ = yak(A.egimZ, kis(-A.om2 * AD.hiz * 0.021, -0.13, 0.13), 4, dt); if (!(A.cokH < A.cokY) || A.cok <= A.cokH) A.cokY = A.cokH; else A.cokY = yak(A.cokY, A.cokH, 5, dt); /* kalkarken hedef yavaşça değişir: sırtı birden fırlamaz */ var cu = A.cokY / COK; A.cok = yak(A.cok, A.cokY, 3.2, dt); A.egP = yak(A.egP, 0.12 * cu, 3.2, dt); A.on = yak(A.on, cu, 3, dt); // başını yere koyar: burnu basamak olur
    g.position.set(AD.x, A.y - A.cok, AD.z); g.rotation.set(A.egimX + A.egP, yon, A.egimZ);
    A.ve = yak(A.ve, AD.hiz + Math.abs(A.om2) * 1.1, 7, dt); var ve = A.ve, once = A.faz0, wk = yum(3.1, 5.2, ve), boy = kar(kar(2.4, 3.4, yum(0.3, 2, ve)), 6.4, wk); A.faz0 += ve * dt / boy; var wb = 1 - yum(0.12, 0.9, ve), f = A.faz0 - Math.floor(A.faz0), top = 0;
    for (n in G.klip) { k = G.klip[n]; k.w = k.hedef > k.w ? Math.min(k.hedef, k.w + dt * k.giris) : Math.max(k.hedef, k.w - dt * k.cik); if (!k.ust) top += yumus(k.w); } var yr = 1 - Math.min(1, top); if (top < 1) top = 1; A.efor = yak(A.efor, kis(ve / 7.4, 0, 1), ve > 3 ? 0.35 : 0.12, dt); A.beT = (A.beT + dt) % 4; tabanOku();
    for (n in G.klip) {
      k = G.klip[n]; var w = 0; if (k.hedef > 0 || k.w > 0) { k.t += dt * k.hiz; if (k.t >= k.sure) { if (k.dongu) k.t -= k.sure; else { k.t = k.sure - 1e-3; k.hedef = 0; } } w = yumus(k.w); w = k.ust ? w * 14 : w / top; k.a.time = k.t; }
      if (n === 'bekle') { k.a.time = A.beT / 4 * k.sure; w = yr * wb; } else if (n === 'yuru') { k.a.time = f * k.sure; w = yr * (1 - wb) * (1 - wk); } else if (n === 'kos') { k.a.time = f * k.sure; w = yr * (1 - wb) * wk; }
      if (w > 0.002) { k.a.enabled = true; k.a.setEffectiveWeight(w); } else if (k.a.enabled) { k.a.setEffectiveWeight(0); k.a.enabled = false; }
    }
    G.mix.update(0); tabanYaz();
    var uk = Math.max(G.klip.kukre_ust ? yumus(G.klip.kukre_ust.w) : 0, G.klip.kukre ? yumus(G.klip.kukre.w) : 0); A.cene = yak(A.cene, yr * 0.9 * (1 - uk), 9, dt); G.K.cene.quaternion.slerp(ceneQ, A.cene).multiply(q0.setFromAxisAngle(XE, (1 - uk) * yr * A.efor * (0.05 + 0.03 * Math.sin(D.t * 5)))); // ağız gülümser gibi hafif aralık
    qk.identity(); for (i = 0; i < G.ust.length; i++) qk.multiply(G.ust[i].quaternion); q1.copy(qk).multiply(G.K.kalca.quaternion);
    var hy = 0, hp = A.basP; if (A.bg > 0) { var dx = A.bx - AD.x, dz = A.bz - AD.z, ly = dx * sz - dz * sx, lz = dx * sx + dz * sz - 2.6, L = Math.hypot(ly, lz); hy = Math.atan2(ly, lz); if (Math.abs(hy) > 2.5) hy = Math.abs(hy) * (A.bakY < 0 ? -1 : 1); hy = kis(hy, -1.25, 1.25) * A.bg; hp += kis(Math.atan2(A.y - A.cok + 4.6 - A.by, Math.max(L, 2)) * 0.75, -0.35, 0.5) * A.bg; }
    hy += A.yanBak; A.bakYv = kis(A.bakYv + (20 * (hy - A.bakY) - 7.6 * A.bakYv) * dt, -2.4, 2.4); A.bakY += A.bakYv * dt; A.bakPv += (20 * (hp - A.bakP) - 8 * A.bakPv) * dt; A.bakP += A.bakPv * dt; A.kiv = yak(A.kiv, kis(A.om2 / Math.max(2.5, AD.hiz) * 3.2, -0.5, 0.5), 5, dt); var acc = 0; q2.copy(q1);
    for (i = 0; i < 5; i++) { b = onKem[i]; var yw = A.bakY * PAY[i] + A.kiv * KIV[i], pt = A.bakP * PAYP[i] + A.on * EGIL[i]; acc += yw; q0.setFromAxisAngle(YE, yw); if (pt) q0.premultiply(qe.setFromAxisAngle(v0.set(Math.cos(acc), 0, -Math.sin(acc)), pt)); eksenDon(b, q2, q0); q2.multiply(b.quaternion); }
    var onc = 0, o2 = 3.4 + AD.hiz * 0.75; q2.copy(q1); for (i = 0; i < 6; i++) { kr[i] -= dy; kv[i] += (o2 * o2 * (onc - kr[i]) - 1.15 * o2 * kv[i]) * dt; kr[i] += kv[i] * dt; var f2 = kis(kr[i] - onc, -0.3, 0.3); kr[i] = onc + f2; onc = kr[i]; b = kuyKem[i]; q0.setFromAxisAngle(YE, f2 + A.sel * Math.sin(D.t * 5 - i * 0.7) * 0.10); if (A.cok > 0) q0.multiply(qe.setFromAxisAngle(XE, -0.085 * A.cok * (i < 4 ? 1 : -1))); eksenDon(b, q2, q0); q2.multiply(b.quaternion); }
    A.kirp -= dt; if (A.kirp < 0) { A.kirp = 2.2 + rnd() * 3.5; A.kirpT = 0; } if (A.kirpT >= 0) { A.kirpT += dt; k = Math.sin(PI * kis(A.kirpT / 0.26, 0, 1)); if (A.kirpT > 0.26) A.kirpT = -1; for (i = 0; i < 2; i++) G.K[i ? 'kapak_R' : 'kapak_L'].quaternion.multiply(q0.identity().slerp(kapakQ[i], k)); }
    A.kol = yak(A.kol, A.kolH, 5, dt); if (A.kol > 0.01) for (i = 0; i < 2; i++) { b = G.K[i ? 'kol_R' : 'kol_L']; var ka = D.t * 9 + i * 0.6; b.quaternion.multiply(q0.setFromAxisAngle(XE, (-0.5 + Math.sin(ka) * 0.55) * A.kol)).multiply(qe.setFromAxisAngle(vn.set(0, 0, 1), (i ? -1 : 1) * (0.3 + 0.3 * Math.cos(ka)) * A.kol)); } // minik kollarıyla el sallar
    g.updateMatrixWorld(true); kas(); ters.copy(g.matrixWorld).invert(); ayak(bacak[0], dt); ayak(bacak[1], dt);
    var hs = Math.floor(A.faz0 * 2 + 1e-6); if (yr > 0.5 && ve > 0.5 && hs !== Math.floor(once * 2 + 1e-6)) { b = bacak[hs & 1]; b.a.getWorldPosition(v0); olay('dostAdim', { ad: 'anne', x: v0.x + sx * 0.4, y: yer(v0.x, v0.z), z: v0.z + sz * 0.4, guc: kis(0.34 + ve * 0.085, 0.3, 1), su: false }); }
  }
  /* kapakların iç ucu kalkık, dışı inik: sevecen bakar (trex.js kasYumusat) */
  var kF = V(), kU = V(), kG = [V(), V()], kI = V(), kP = Q();
  function kas() {
    var W = G.K, i, b, ac = /^(yuva|egil|yanda|in|bitti)$/.test(A.hal) ? 0.28 : 0.16; W.burun.getWorldPosition(kF); W.bas.getWorldPosition(kU); kF.sub(kU); kF.y = 0; kF.normalize(); kU.set(0, 1, 0); W.goz_L.getWorldPosition(kG[0]); W.goz_R.getWorldPosition(kG[1]);
    for (i = 0; i < 2; i++) { kI.copy(kG[1 - i]).sub(kG[i]).normalize(); var y = kI.crossVectors(kF, kI).dot(kU) > 0 ? 1 : -1; b = W[i ? 'kapak_R' : 'kapak_L']; b.parent.getWorldQuaternion(kP).invert(); kI.copy(kF).applyQuaternion(kP); b.quaternion.premultiply(q0.setFromAxisAngle(kI, y * 0.36)); if (A.kirpT < 0) b.quaternion.multiply(q0.identity().slerp(kapakQ[i], ac).invert()); b.updateMatrixWorld(true); }
  }
  function bebek(k, ir) { k.traverse(function (o) { if (!o.isMesh || !/goz/.test(o.material.name)) return; var u = o.geometry.attributes.uv; for (var i = 0; i < u.count; i++) { var x = u.getX(i) - 0.5, y = u.getY(i) - 0.5, r = Math.sqrt(x * x + y * y); if (r > 0.17) continue; var t = kar(1 / ir, 1, yum(0.07, 0.165, r)); u.setXY(i, 0.5 + x * t, 0.5 + y * t); } u.needsUpdate = true; }); } // iri göz bebeği
  function ayak(b, dt) { ayakIK(b, dt, 0); if (!b.olcu) b.olcu = DV.ayakOlcu(G.g, new RegExp('^(ayak|parmak|tarak)_?.*' + b.s + '$'), 12) || { batik: function () { return 0; } }; var ek = Math.min(0.7, b.olcu.batik(yer)); if (ek > 0.02) ayakIK(b, dt, ek); }
  function ayakIK(b, dt, ek) { // iki kemik IK: bilek zemine, taban eğime
    b.t.getWorldPosition(v3); b.a.getWorldPosition(v5); if (!ek) { v4.copy(v5).applyMatrix4(ters); v4.y = 0; v4.applyMatrix4(G.g.matrixWorld); b.dy = yak(b.dy, kis(yer(v5.x, v5.z) - v4.y, -0.75, 0.95 + A.cok), 22, dt); if (Math.abs(b.dy) < 0.004) return; }
    b.t.getWorldQuaternion(qB); b.u.getWorldPosition(v0); b.b.getWorldPosition(v1); v2.copy(v3); v3.y += ek || b.dy; var l1 = b.l1, l2 = b.l2, L = kis(v0.distanceTo(v3), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.995), c0 = v0.distanceTo(v2); vn.copy(v1).sub(v0).cross(v4.copy(v2).sub(v1)); if (vn.lengthSq() < 1e-6) return; vn.normalize();
    q0.setFromAxisAngle(vn, Math.acos(kis((l1 * l1 + l2 * l2 - c0 * c0) / (2 * l1 * l2), -1, 1)) - Math.acos(kis((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1))); dunyaDon(b.b, q0); b.t.getWorldPosition(v2); q0.setFromUnitVectors(v2.sub(v0).normalize(), v4.copy(v3).sub(v0).normalize()); dunyaDon(b.u, q0);
    b.b.getWorldQuaternion(qA); b.t.quaternion.copy(qA.invert()).multiply(qB); b.t.updateMatrixWorld(true); if (ek) return; var sx = Math.sin(AD.yon), sz = Math.cos(AD.yon), eg = Math.atan2(yer(v5.x + sx * 0.6, v5.z + sz * 0.6) - yer(v5.x - sx * 0.6, v5.z - sz * 0.6), 1.2); dunyaDon(b.a, q0.setFromAxisAngle(v4.set(sz, 0, -sx), kis(-eg - A.egimX - A.egP, -0.5, 0.45)));
  }
  /* hız ve yönle sür: gittiği yöne bakar */
  function git(x, z, v, dt, don) { var dx = x - AD.x, dz = z - AD.z, u = Math.hypot(dx, dz), h = Math.atan2(dx, dz), a = fark(AD.yon, h); if (u < 0.35) { AD.hiz = yak(AD.hiz, 0, 5, dt); return u; } var hv = v * kis(u / 3, 0.12, 1) * kis(1.2 - Math.abs(a) / 1.6, 0.2, 1); AD.hiz += kis(hv - AD.hiz, -9 * dt, 6 * dt); A.om = yak(A.om, kis(a * 4, -don, don), 7, dt); AD.yon += A.om * dt; AD.x += Math.sin(AD.yon) * AD.hiz * dt; AD.z += Math.cos(AD.yon) * AD.hiz * dt; AD.m = -AD.z; AD.d = AD.x - Y.egri(AD.m); return u; }
  function don(h, dt) { AD.hiz = yak(AD.hiz, 0, 5, dt); AD.x += Math.sin(AD.yon) * AD.hiz * dt; AD.z += Math.cos(AD.yon) * AD.hiz * dt; AD.m = -AD.z; AD.d = AD.x - Y.egri(AD.m); var a = fark(AD.yon, h); A.om = yak(A.om, kis(a * 2.2, -0.9, 0.9), 5, dt); AD.yon += A.om * dt; return Math.abs(a); }
  var AGAC = Y.engel('agac').concat(Y.engel('kaya')).filter(function (e) { return e.m > 780; }), AS = 930; // iniş metresi
  function agactan(m, d) { for (var i = 0; i < AGAC.length; i++) { var e = AGAC[i], u = m + 1.5 - e.m; if (u < -13 || u > 5) continue; var p = e.r + 1.7, w = yum(-13, -6, u) * yum(5, 2.5, u); if (Math.abs(d - e.d) < p) d = kar(d, e.d + (e.d > 0 ? -p : p), w); } return d; }
  function anneFaz(f) {
    if (!G) return; var o = D.oyuncu; A.ara = false; if (f === 'bekle' && o.m > 780 && o.m < 806) { /* uçurumun başı: kayadan değil, soldaki düzlükten dolanıp gelir */ var gd = -25; while (gd > -31 && kadrajda(Y.egri(792.5) + gd, yer(Y.egri(792.5) + gd, -792.5) + 2.5, -792.5, 4.5)) gd -= 1.5; anneKoy(792.5, gd, 1.35); A.v = AD.hiz = 7; anneHal('gel'); A.ara = true; minikSirta(); A.kuk = false; A.cokH = 0; return; } if (f === 'bekle') { var gm = o.m - 21; for (var gi = 0; gi < 4; gi++) { if (!kadrajda(Y.egri(gm) + kis(o.d - 3.2, -4.6, 4.6), yer(Y.egri(gm), -gm) + 3, -gm, 5)) break; gm -= 4; } /* kadraj dışından koşar gelir */ anneKoy(gm, kis(o.d - 3.2, -4.6, 4.6), Y.yon(gm)); A.v = AD.hiz = 7; anneHal('gel'); minikSirta(); A.kuk = false; A.cokH = 0; return; }
    if (!/^(gel|egil|bin|ust|in|bitti)$/.test(A.hal || '')) { anneKoy(o.m - GER, kis(o.d - YANI, -4.6, 4.6), Y.yon(o.m)); A.cok = A.cokH = COK; A.on = 1; minikSirta(); }
    anneHal(f); if (f === 'bin') { A.cokH = COK; A.basP = 0; yolBasla(); } else if (f === 'ust') { A.v = AD.hiz; A.dv = 0; /* geliş hızı kalmıştı: ilk karede 7 m/sn ile fırlıyordu */ KUK.dok = false; KUK.t = -9; KUK.no = 0; KUK.sira = 0; while (KUK.sira < 2 && AD.m > KUKM[KUK.sira]) KUK.sira++; A.cokH = 0; A.basP = 0; ses('anne', 'mirilti', AD); } else if (f === 'in') { A.cokH = COK; A.basP = 0; yolBasla(); } else { DL.binek = null; A.cokH = 0; A.basP = 0; }
  }
  /* Feza'yı taşırken kükreme: ekrana her yeni dokunuşta (en sık 2,5 sn); dokunmayan için yolda iki kez kendiliğinden */
  var KUK = { dok: false, t: -9, no: 0, sira: 0 }, KUKM = [845, 890];
  window.addEventListener('pointerdown', function (e) { if (A.hal === 'ust' && e.target && e.target.id === 'tuval') KUK.dok = true; });
  window.addEventListener('keydown', function (e) { if (e.key === ' ' && !e.repeat && !D.durdu && A.hal === 'ust') { var at = document.getElementById('at'); if (!at || !at.classList.contains('acik')) KUK.dok = true; } }, true); // boşluk: atma düğmesi açıksa yalnız atar, değilse kükretir
  function kukret() { KUK.t = D.t; KUK.no++; KUK.dok = false; oyna('kukre_ust', false, 1.5, 7); ses('anne', 'kukre', AD); G.K.bas.getWorldPosition(v5); olay('anneKukre', { no: KUK.no, x: v5.x, y: v5.y, z: v5.z }); }
  function kukreBak() {
    if (KUK.dok && D.t - KUK.t > 2.5 && A.t > 1) { kukret(); return; } if (D.t - KUK.t <= 2.5) KUK.dok = false;
    if (KUK.sira < 2 && AD.m > KUKM[KUK.sira]) { KUK.sira++; if (D.t - KUK.t > 5) kukret(); }
  }
  var GER = 2.6, YANI = 2.3; // Feza boynunun sağ yanında kalır: başı önünden değil yanından uzanır
  function anneSur(dt) {
    var o = D.oyuncu, h = A.hal, f, w; A.t += dt; A.bg = 0; A.sel = 0; A.yanBak = 0; A.kolH = 0;
    if (h === 'yuva') { bakF(kis(1.3 - Math.hypot(o.x - AD.x, o.z - AD.z) / 40, 0, 0.9)); A.sel = 0.8; AD.hiz = 0; A.kolH = o.hal === 'el_salla' || (A.t % 5) < 1.6 ? 1 : 0; A.basP = 0.18 + 0.05 * Math.sin(D.t * 0.9); }
    else if (h === 'gel') { // arkadan koşar, Feza'nın solunda durur
      if (A.ara) { f = 9 + git(Y.egri(788.2) - 7.5, -788.2, 9.4, dt, 2.2); if (f < 13 || AD.d > -8) A.ara = false; } else f = git(Y.egri(o.m - GER) + kis(o.d - YANI, -4.8, 4.8), -(o.m - GER), 9.4, dt, 2.2); if (f < 9) bakF(0.5); if (!A.kuk && A.t > 1.1) { A.kuk = true; oyna('kukre_ust', false, 1.7, 7); ses('anne', 'kukre', AD); }
      if (f < 0.6 || A.t > 6) { anneHal('egil'); A.cokH = COK; }
    } else if (h === 'egil') { don(Y.yon(AD.m), dt); bakF(0.45); A.sel = 1; A.basP = -0.12; if (A.t > 0.9 && !A.bitti) { A.bitti = true; bitti('anne', 'bekle'); } }
    else if (h === 'bin') { don(Y.yon(AD.m), dt); A.sel = 0.4; A.yanBak = 0.35; A.basP = -0.12; /* çenesi yere değmez */ }
    else if (h === 'ust' || h === 'in') {
      f = h === 'ust'; w = Math.max(1, Y.yariEn(AD.m) - 1.7); var eg = Y.egim(AD.m); var hd = agactan(AD.m, f ? salin() * w : AD.d); if (AD.m > AS - 14) hd *= yum(AS, AS - 14, AD.m);
      A.v += kis((f ? 7.3 / Math.sqrt(1 + eg * eg) * yum(AS + 2.5, AS - 7, AD.m + 0.6) + 0.1 : 0) - A.v, -7 * dt, 6 * dt * yum(0, 0.7, A.t)); A.dv = yak(A.dv, kis((hd - AD.d) * 1.9, -3.6, 3.6) * kis(A.v / 4, 0, 1), 7.5, dt);
      var m = AD.m + A.v * dt, d = AD.d + A.dv * dt, x = Y.egri(m) + d; AD.hiz = Math.hypot(x - AD.x, m - AD.m) / dt; AD.m = m; AD.d = d; AD.x = x; AD.z = -m; if (A.v > 0.4) { A.om = yak(A.om, kis(fark(AD.yon, Math.atan2(Y.egim(m) * A.v + A.dv, -A.v)) * 5, -1.7, 1.7), 8, dt); AD.yon += A.om * dt; }
      if (f) A.basP = 0.34 * kis(DV.kamera && DV.kamera.on || 0, 0, 1); // kamera öndeyken başını alçaltır: Feza arkasında kaybolmaz
      if (f && A.t > 2) { var gt = (A.t % 7.5) / 7.5; if (gt > 0.62 && gt < 0.80) { A.yanBak = (Math.floor(A.t / 7.5) & 1 ? 1 : -1) * 0.75; } } // arada göz ucuyla Feza'ya bakar
      if (f && AD.m < AS - 6) kukreBak();
      if (f && D.t - KUK.t < 1.3) A.yanBak = (KUK.no & 1 ? 1 : -1) * 0.85 * (1 - kis(DV.kamera && DV.kamera.on || 0, 0, 1)); // arkadan bakarken kükreyen yüzü yandan görünsün
      if (f && AD.m > AS - 2 && A.v < 3 && !A.bitti) { A.bitti = true; bitti('anne', 'ust'); }
      if (!f) { A.sel = 0.5; A.yanBak = 0.35; }
    } else if (h === 'bitti') { if (A.hedef) { f = git(A.hedef.x, A.hedef.z, 4.6, dt, 1.4); if (f < 0.6) { anneHal('yanda'); } } else { don(Math.hypot(o.x - AD.x, o.z - AD.z) > 6.5 ? Math.atan2(o.x - AD.x, o.z - AD.z) : AD.yon, dt); if (o.m > AD.m + 6.5) A.hedef = ZIR; } bakF(0.7); A.sel = 0.5; }
    else if (h === 'yanda') { don(A.hedef.yon, dt); bakF(0.75); A.sel = 0.7; A.kolH = o.hal === 'el_salla' ? 1 : 0; A.basP = 0.30 + 0.05 * Math.sin(D.t * 0.9); }
  }
  var ZIR = { x: 0, z: 0, yon: 0 }; (function () { ZIR.x = Y.egri(957) - 6.2; ZIR.z = -957; ZIR.yon = Math.atan2(Y.egri(966) - ZIR.x, -966 - ZIR.z); })();
  function anneGuncelle(dt) {
    var o = D.oyuncu, h = A.hal; if (!h || h === 'yok') { if (o.m < 60) { anneKoy(6, -7.5, 1.25); anneHal('yuva'); } else { G.g.visible = false; return; } }
    if (A.hal === 'yuva' && o.m > 90 && (o.m > 240 || !kadrajda(AD.x, AD.y + 3, AD.z, 6))) { anneHal('yok'); G.g.visible = false; return; }
    G.g.visible = true; anneSur(dt); govde(dt); h = A.hal;
    if (h === 'bin' || h === 'ust' || h === 'in') {
      deri(G.ag, YB.anne.ot, v0); binekYaz('anne', v0.x, v0.y + 0.05 /* kalçası deriye gömülmesin */, v0.z, AD.yon, A.egimX + A.egP + A.on * 0.35, A.egimZ, AD.hiz, 1); if (h !== 'bin') { YB.anne.inYer(v1); BIN.inX = v1.x; BIN.inZ = v1.z; BIN.inY = v1.y; }
      if (h !== 'ust' && yolAdim('anne', h === 'in', A.cok > COK - 0.12 && AD.hiz < 0.3, dt) && !A.bitti) { A.bitti = true; bitti('anne', h); if (h === 'in') anneFaz('bitti'); }
    }
  }

  /* ───────────── MİNİK (yavru T. rex) ───────────── vedada Feza'ya koşar, zıplar, sokulur, el/kuyruk sallar; finalde yuvanın önünde, annesinin tarafında. DV.yavru/durum.yavru pterodaktil yavrusunundur, YAZILMAZ */
  var MD = DL.minik = { x: 0, y: 0, z: 0, m: 7, d: -2.6, yon: 0, hal: 'yok' }, N = null, NB = { m: 4.6, d: -3.65 }, NI = { m: 7.8, d: -2.12 } /* yuvanın içi ve önü: duvarın içinden değil, üstünden hoplar */, ND = { m: 8.35, d: -1.95 }, KAP = 1.88, BOYU = 1.15;
  async function minikKur(c) {
    var g = await DV.model('yavru'), k = await DV.model('yavru_klip'); if (!g || !k) return; var go = g.scene.getObjectByName('yavru'); if (!go) return;
    var h = DV.goruntu && DV.goruntu.hazirla ? DV.goruntu.hazirla : function (m) { return m; }, tek = THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'), A0 = {};
    N = { g: new THREE.Group(), K: {}, KL: {}, simdi: '', t: 0, v: 0, yaw: 0, pit: 0, kirp: 0, kirpT: 2, ses: 0, kuy: 0, el: 0 }; N.g.name = 'minik_kok'; N.g.visible = false; N.g.scale.setScalar(BOYU); N.g.add(go); c.sahne.add(N.g); go.traverse(function (o) { if (o.isMesh) A0[o.material.name] = o.material; else if (o.isBone) N.K[o.name] = o; });
    var t = new THREE.MeshStandardMaterial({ name: 'yavru', map: A0.yavru.map, normalMap: A0.yavru.normalMap, roughness: 0.86, metalness: 0, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 }); t.map.anisotropy = 4;
    t.onBeforeCompile = function (q) { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', tek).replace('#include <map_fragment>', '#include <map_fragment>\n vec2 yT = vMapUv * 512.0; float yL = max(0.0, 0.5 * log2(max(dot(dFdx(yT), dFdx(yT)), dot(dFdy(yT), dFdy(yT))))); diffuseColor.a *= 1.0 + yL * 0.35;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n { float yK = 1.0 - saturate(dot(normal, normalize(vViewPosition))); reflectedLight.indirectDiffuse *= vec3(1.26, 1.14, 0.98) * (1.0 + 1.2 * yK * yK * yK); }'); };
    var e = new THREE.MeshStandardMaterial({ name: 'yavru_goz', map: A0.yavru_goz.map, roughness: 0.7, metalness: 0, envMapIntensity: 0.25 });
    e.onBeforeCompile = function (q) { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'vec3 gN = normalize(normal); outgoingLight = outgoingLight * 0.85 + diffuseColor.rgb * (0.16 + 0.5 * smoothstep(0.30, 1.0, dot(gN, normalize(vec3(0.20, -0.62, 0.76))))) + smoothstep(0.962, 0.976, dot(gN, normalize(vec3(-0.26, 0.40, 0.88)))) * vec3(1.5, 1.47, 1.41);\n#include <opaque_fragment>'); };
    h(t, { deri: 0.35 }); h(e, { lekesiz: true }); var top = new THREE.Sphere(V(0, 0.25, 0), 0.6);
    go.traverse(function (o) { if (!o.isMesh) return; var goz = o.material.name === 'yavru_goz'; o.material = goz ? e : t; o.castShadow = o.receiveShadow = !goz; if (o.isSkinnedMesh) o.boundingSphere = top; if (!goz) o.customDepthMaterial = new THREE.MeshDepthMaterial(); }); [t.map, t.normalMap, e.map].forEach(function (x) { if (x) c.cizici.initTexture(x); });
    N.EK = ['boyun', 'bas', 'kuyruk1', 'kuyruk2', 'kuyruk3', 'kol_L', 'kol_R'].map(function (n) { return N.K[n]; }); N.EQ = N.EK.map(function (b) { return b.quaternion.clone(); }); N.eL = V(0.7817, 0, -0.6213).normalize(); N.eR = V(0.7817, 0, 0.6213).normalize(); N.mix = new THREE.AnimationMixer(go); k.animations.forEach(function (a) { N.KL[a.name] = N.mix.clipAction(a); });
  }
  function mGec(ad, s, hiz) { var a = N.KL[ad]; if (!a) return; a.setEffectiveTimeScale(hiz === undefined ? 1 : hiz); if (N.simdi === ad) return; var e = N.KL[N.simdi]; N.simdi = ad; a.reset().setEffectiveWeight(1).play(); if (e) { a.fadeIn(s); e.fadeOut(s); } }
  function mHal(h) { MD.hal = h; N.t = 0; }
  function mYer(m, d) { MD.m = m; MD.d = d; MD.x = Y.egri(m) + d; MD.z = -m; }
  function mGit(m, d, v, dt) { var dx = Y.egri(m) + d - MD.x, dz = -m - MD.z, u = Math.hypot(dx, dz); N.v = yak(N.v, u < 0.08 ? 0 : v * kis(u / 0.5, 0.25, 1), 9, dt); if (u > 0.05) { MD.yon += kis(fark(MD.yon, Math.atan2(dx, dz)) * 9, -7, 7) * dt; var a = Math.min(N.v * dt, u); MD.x += dx / u * a; MD.z += dz / u * a; MD.m = -MD.z; MD.d = MD.x - Y.egri(MD.m); } var h = N.v / BOYU; if (h > 0.62) mGec('kos', 0.12, kis(h / 1.05, 0.8, 1.9)); else if (h > 0.08) mGec('yuru', 0.14, kis(h / 0.30, 0.5, 2.1)); return u; }
  function mDon(h, dt) { N.v = 0; MD.yon += kis(fark(MD.yon, h) * 6, -5, 5) * dt; }
  function mSes(tur, ara) { if (D.t < N.ses) return; N.ses = D.t + ara; ses('minik', tur, MD); }
  function minikGuncelle(dt) {
    var o = D.oyuncu, h = MD.hal, gor = h === 'final' ? o.m > 940 : h === 'sirt' || h === 'inis' ? !!G && G.g.visible && o.m > 700 : o.m < 46; if (!gor && !(N.g.visible && h !== 'yok' && o.m < 150 && kadrajda(MD.x, MD.y, MD.z, 1.5))) { if (N.g.visible) { N.g.visible = false; MD.hal = 'yok'; } return; }
    if (h === 'yok') { mYer(NB.m, NB.d); MD.yon = 0.9; N.v = 0; mHal('bekle'); h = 'bekle'; } N.g.visible = true; N.g.scale.setScalar(/^(sirt|inis|final)$/.test(h) ? BOYU * 1.32 : BOYU); /* zirvede geniş çekimde seçilsin: biraz büyümüş */ N.t += dt; var t = N.t, fy = Math.atan2(o.x - MD.x, o.z - MD.z), zip = 0, el = 0, kuy = 0.25, u;
    if (h === 'bekle') { mDon(fy, dt); mGec('bekle', 0.25); }
    else if (h === 'kos' && t < 0.85) { u = t / 0.85; MD.x = kar(Y.egri(NB.m) + NB.d, Y.egri(NI.m) + NI.d, u); MD.z = -kar(NB.m, NI.m, u); MD.m = -MD.z; MD.d = MD.x - Y.egri(MD.m); MI.h = kar(yer(MD.x, MD.z) + 1.13, yer(MD.x, MD.z), u) + 1.75 * 4 * u * (1 - u); MD.yon += kis(fark(MD.yon, Math.atan2(Y.egri(NI.m) + NI.d - Y.egri(NB.m) - NB.d, NB.m - NI.m)) * 9, -7, 7) * dt; mGec('sevin', 0.1); kuy = 1; if (t - dt <= 0) mSes('sevin', 0.5); }
    else if (h === 'kos') { u = mGit(ND.m, ND.d, 1.7, dt); if (u < 0.09 || t > 2.6) { mHal('sevin'); mSes('sevin', 1); } }
    else if (h === 'sevin') { mDon(fy, dt); mGec('sevin', 0.12); kuy = 1; el = 0.5; if (t > 1.2) mHal('sokul'); }
    else if (h === 'sokul') { var c = Math.hypot(o.x - MD.x, o.z - MD.z); if (o.hiz > 1) mHal('salla'); else if (c > 0.56 && t < 1.2) { u = Math.atan2(MD.x - o.x, MD.z - o.z); mGit(-(o.z + Math.cos(u) * 0.50), o.x + Math.sin(u) * 0.50 - Y.egri(-(o.z + Math.cos(u) * 0.50)), 0.5, dt); } else { mDon(fy, dt); mGec('surtun', 0.2); kuy = 0.8; mSes('civ', 1.6); if (t > 2.4) mHal('salla'); } }
    else if (h === 'salla') { // Feza giderken birkaç adım peşinden koşar, durup el sallar
      if (o.m > 11 && t < 60 && MD.m < 10.4) mGit(10.8, -1.9, 1.7, dt); else { mDon(fy, dt); u = (t % 2.6) < 1.1; mGec(u ? 'sevin' : 'bekle', 0.15); el = u ? 0.6 : 1; kuy = 1; mSes('civ', 2.4); } }
    else if (h === 'final') { var kam = DV.ctx.kamera.position; mDon(Math.atan2(kam.x - MD.x, kam.z - MD.z), dt); u = (t % 2.8) < 1.4; mGec(u ? 'sevin' : 'bekle', 0.15); el = u ? 0.6 : 1; kuy = 1; mSes('civ', 3); } // yuvanın önünde, annesinin altında
    /* annesinin sırtında gelir (Feza önde, o arkada); gökyüzü turunun sonunda iner, 'zirve_in'de kadraja koşup yuvanın önüne gelir */
    else if (h === 'sirt') { if (MI.gok && D.t - MI.gok > 6 && !kadrajda(MD.x, MD.y + 0.4, MD.z, 1.2)) { MI.gok = 0; minikIn(); } deri(YB.anne.ag, YB.anne.minik, v0); MD.x = v0.x; MD.z = v0.z; MD.m = -MD.z; MD.d = MD.x - Y.egri(MD.m); MD.yon = AD.yon; u = D.t - KUK.t < 1.6 || (t % 9) > 7.4; mGec(u ? 'sevin' : N.KL.otur ? 'otur' : 'bekle', 0.2); el = u ? 0.6 : 0; kuy = u ? 1 : 0.4; if (u) mSes('sevin', 7); }
    else if (h === 'inis') { if (t < 0.75) { u = t / 0.75; var ue = u * u * (3 - 2 * u); MD.x = kar(MI.x, MI.hx, ue); MD.z = kar(MI.z, MI.hz, ue); MI.h = kar(MI.y, yer(MI.hx, MI.hz), ue) + 1.6 * u * (1 - u); MD.yon += kis(fark(MD.yon, Math.atan2(MI.hx - MI.x, MI.hz - MI.z)) * 9, -7, 7) * dt; mGec('sevin', 0.1); } else if (MI.son && D.t - MI.son > 1.25) { u = mGit(960.1, -0.95, 4.2, dt); if (u < 0.1) mHal('final'); } else { u = mGit(957.2, -3.5, MI.son ? 6 : 3.4, dt); if (u < 0.12) { mGec('sevin', 0.15); MD.yon += kis(fark(MD.yon, 0.7 + PI * 0.5), -4 * dt, 4 * dt); } } }
    MD.y = h === 'sirt' && MD.hal === h ? v0.y - 0.02 : h === 'inis' && t < 0.75 || h === 'kos' && t < 0.85 ? MI.h : yer(MD.x, MD.z) + (h === 'bekle' ? 1.13 : 0);
    N.g.position.set(MD.x, MD.y + zip, MD.z); N.g.rotation.order = 'YXZ'; N.g.rotation.x = yak(N.g.rotation.x, h === 'sirt' ? A.egimX + A.egP : 0, 8, dt); N.g.rotation.y = MD.yon; for (var j = 0; j < N.EK.length; j++) N.EK[j].quaternion.copy(N.EQ[j]); N.mix.update(dt); for (j = 0; j < N.EK.length; j++) N.EQ[j].copy(N.EK[j].quaternion); // ekler birikmesin: karıştırıcı yalnız değişeni yazar
    /* baş Feza'ya bakar, kollar ve kuyruk sallanır, göz kırpar */
    var by = kis(fark(MD.yon, fy), -1.1, 1.1), L = Math.max(0.35, Math.hypot(o.x - MD.x, o.z - MD.z)), bp = -kis(Math.atan2(o.y + 1.0 - MD.y - 0.45, L), -0.6, 0.55); if (MD.hal === 'sokul' && N.simdi === 'surtun') bp *= 0.4; N.yaw = yak(N.yaw, by, 7, dt); N.pit = yak(N.pit, bp, 7, dt); var W = N.K;
    e0.set(N.pit * 0.4, N.yaw * 0.4, 0); W.boyun.quaternion.multiply(q0.setFromEuler(e0)); e0.set(N.pit * 0.6, N.yaw * 0.6, 0.10 * Math.sin(D.t * 2.1)); W.bas.quaternion.multiply(q0.setFromEuler(e0)); N.kuy = yak(N.kuy, kuy, 5, dt); for (var i = 1; i < 4; i++) W['kuyruk' + i].quaternion.multiply(q0.setFromAxisAngle(YE, 0.34 * N.kuy * Math.sin(D.t * 13 - i * 0.8)));
    N.el = yak(N.el, el, 6, dt); if (N.el > 0.01) for (i = 0; i < 2; i++) W[i ? 'kol_R' : 'kol_L'].quaternion.multiply(q0.setFromAxisAngle(XE, (-1.0 + 0.5 * Math.sin(D.t * 13 + i * 0.7)) * N.el));
    N.kirpT -= dt; if (N.kirpT < 0) { N.kirpT = 1.8 + rnd() * 3; N.kirp = 0.17; } N.kirp = Math.max(0, N.kirp - dt); u = N.kirp > 0 ? Math.min(1, Math.sin(PI * (1 - N.kirp / 0.17)) * 1.15) * KAP : 0; W.kapak_L.quaternion.setFromAxisAngle(N.eL, u); W.kapak_R.quaternion.setFromAxisAngle(N.eR, u);
  }
  var MI = { gok: 0, son: 0, x: 0, y: 0, z: 0, hx: 0, hz: 0, h: 0 };
  function minikSirta() { if (N && YB.anne && !/^(sirt|inis|final)$/.test(MD.hal)) { mHal('sirt'); N.v = 0; } }
  DV.on('sahneIstek', function (v) { if (v.ad === 'zirve_gokyuzu') MI.gok = D.t; if (!N || !/^zirve_(varis|in)$/.test(v.ad)) return; if (v.ad === 'zirve_varis') { MI.gok = MI.son = 0; if (MD.hal === 'final') MD.hal = 'yok'; minikSirta(); return; } MI.gok = 0; MI.son = D.t; minikIn(); });
  function minikIn() { if (MD.hal !== 'sirt') return; MI.x = MD.x; MI.y = MD.y; MI.z = MD.z; var a = Math.atan2(Y.egri(960.1) - 0.95 - MD.x, -960.1 - MD.z), s = Math.sin(AD.yon), c = Math.cos(AD.yon), k = Math.sin(a) * c - Math.cos(a) * s > 0 ? 1 : -1; MI.hx = MD.x + c * 1.75 * k; MI.hz = MD.z - s * 1.75 * k; mHal('inis'); mSes('sevin', 1); }
  DL.minikBas = function (v) { return N && N.g.visible ? N.K.bas.getWorldPosition(v) : v.set(MD.x, MD.y + 0.4, MD.z); };
  DV.on('sahneIstek', function (v) { if (!N) return; if (v.ad === 'veda') { mYer(NB.m, NB.d); MD.yon = 0.9; N.v = 0; mHal('kos'); } else if (v.ad === 'zirve_son') { if (MD.hal !== 'final' || Math.abs(MD.m - 960.1) > 0.4) { mYer(960.1, -0.95); MD.yon = 0; mHal('final'); } }; });
  DV.on('an', function (v) { if (N && v && (v.id === 'baslik' || v.id === 'veda') && MD.hal !== 'kos') MD.hal = 'yok'; });

  /* zirvedeki pterodaktil (gövdesi ptero.js'in): yuvanın ağaç kenarı → kıvrık sağ kanadın dirseği → sırt. Başı öbür yanda kalır */
  var PB = { t: -9, x: 0, y: 0, z: 0 }, PI2 = { t: -9, x: 0, y: 0, z: 0, yx: 0, yz: 0 }; // PI2: iniş, yuvanın ön kenarı ve önündeki boş yer
  function pteroKenar() { // sahne başında bir kez: kenarın, annenin sağ önünde ve kanada yakın noktası (yalnız yuva yüzeyi varsa)
    var g = DV.trex && DV.trex.G && DV.trex.G.grup, f = DV.dunya2 && DV.dunya2.yuzey, i, h, e = -1e9; PB.t = -9; if (!g || !f) return; g.updateMatrixWorld(true);
    for (i = 0; i <= 10; i++) { v0.set(-1.45, 0, 1.6 + i * 0.16); g.localToWorld(v0); h = f(v0.x, v0.z); if (h !== null && h !== undefined && h > e) { e = h; PB.x = v0.x; PB.y = h; PB.z = v0.z; PB.t = D.t; } }
    var c = g.position, ux = Y.egri(959.4) + 1.9 - c.x, uz = -959.4 - c.z, L = Math.hypot(ux, uz), r, bos = 0; ux /= L; uz /= L; PI2.t = -9;
    for (r = 1.8; r < 7; r += 0.1) { h = f(c.x + ux * r, c.z + uz * r); if (h === null || h === undefined) { if (++bos === 6) break; } else bos = 0; }
    if (bos === 6) { i = r - 1.45; PI2.x = c.x + ux * i; PI2.z = c.z + uz * i; h = f(PI2.x, PI2.z); if (h !== null && h !== undefined) { PI2.y = h; PI2.yx = c.x + ux * r; PI2.yz = c.z + uz * r; PI2.t = D.t; } }
  }
  YB.ptero = { bin: [0, 1], ozel: function (i, v, inis) { var k = DV.trex && DV.trex.G && DV.trex.G.kemik && DV.trex.G.kemik.kanat2_R; if (!k || PB.t < 0) return false; if (inis && i <= 1 && PI2.t >= 0) { if (i === 1) v.set(PI2.x, PI2.y, PI2.z); else v.set(PI2.yx, yer(PI2.yx, PI2.yz), PI2.yz); } else if (i === 0 && inis) { var pg = DV.trex.G.grup.position, px = PB.x - pg.x, pz = PB.z - pg.z, pu = 1 + 1.3 / Math.max(0.4, Math.hypot(px, pz)); v.set(pg.x + px * pu, 0, pg.z + pz * pu); v.y = yer(v.x, v.z); } else if (i === 0) v.set(D.oyuncu.x, yer(D.oyuncu.x, D.oyuncu.z), D.oyuncu.z); else if (i === 1) v.set(PB.x, PB.y, PB.z); else if (i === 2) { k.getWorldPosition(v); v.y += 0.13; } else DV.trex.sirt(v); return true; } };
  DV.on('sahneIstek', function (e) { if (e.ad === 'zirve_gokyuzu' || e.ad === 'zirve_in') pteroKenar(); });

  /* ───────────── Katı kapsüller ───────────── (binerken oyuncu.js kendi bineğini saymaz) */
  function kk(yaz, a, b, r, ya, yb) { a.getWorldPosition(v0); b.getWorldPosition(v1); yaz(v0.x, v0.y + (ya || 0), v0.z, v1.x, v1.y + (yb || 0), v1.z, r); }
  if (DV.kati && DV.kati.canli) {
    DV.kati.canli('kaplumbaga', function (yaz) { if (!T || !T.g.visible || !T.K.bas) return; var s = Math.sin(KD.yon), c = Math.cos(KD.yon); yaz(KD.x - s * 0.45, KD.y + 0.05, KD.z - c * 0.45, KD.x + s * 0.45, KD.y + 0.05, KD.z + c * 0.45, 1.12); T.K.bas.getWorldPosition(v0); yaz(v0.x, v0.y + 0.1, v0.z, v0.x + s * 0.4, v0.y + 0.1, v0.z + c * 0.4, 0.45); });
    DV.kati.canli('anne', function (yaz) { if (!G || !G.g.visible) return; var W = G.K; kk(yaz, W.kalca, W.govde2, 0.95, -0.55, -0.6); kk(yaz, W.govde2, W.boyun2, 0.72, -0.4, -0.2); kk(yaz, W.bas, W.burun, 0.5, 0.1, -0.1); kk(yaz, W.kuyruk1, W.kuyruk3, 0.6, -0.4, -0.2); kk(yaz, W.kuyruk3, W.kuyruk6, 0.3); for (var i = 0; i < 2; i++) { var b = bacak[i]; kk(yaz, b.u, b.b, 0.45, -0.3); kk(yaz, b.b, b.t, 0.28); kk(yaz, b.t, b.a, 0.26); } });
    DV.kati.canli('minik', function (yaz) { if (N && N.g.visible && MD.hal !== 'yok') yaz(MD.x, MD.y + 0.25, MD.z, MD.x, MD.y + 0.45, MD.z, 0.2); });
  }

  /* ───────────── Ortak ───────────── */
  function istek(v) { if (v.ad === 'kaplumbaga') kapFaz(v.faz); else if (v.ad === 'anne') anneFaz(v.faz); }
  DV.on('binekIstek', istek);
  function birakHep(v) { if (v && v.kurtarma) return; DL.binek = null; K.faz = KD.hal = 'yok'; if (T) T.g.visible = false; if (G) { anneHal('yok'); A.cok = A.cokH = 0; G.g.visible = false; } MD.hal = 'yok'; if (N) N.g.visible = false; }
  DV.on('sifirla', birakHep); DV.on('isinla', birakHep);
  var dokT = -9; DV.on('binekDokun', function (v) { if (v.ad !== 'kaplumbaga' || !T || K.faz !== 'ust' || D.t - dokT < 2) return; dokT = D.t; K.sev = 1; K.bakT = 1.3; K.bakS = K.bakS === 1 ? -1 : 1; K.batV -= 0.7; halka(KD.x, KD.z, 1.2); ses('kaplumbaga', 'mutlu', KD); }); // sırtına dokununca sevinip suyu pat patlar; anne kendi dokunuşuyla kükrer
  DV.on('ayGokkusagi', function () { if (G && A.hal === 'ust' && D.t - KUK.t > 2.5) kukret(); });
  DV.on('sahneIstek', function (v) { if (!G) return; var a = v.anne; if (v.ad === 'veda' || /^zirve/.test(v.ad)) { var z = v.ad !== 'veda'; if (a && (a.x !== undefined || a.m !== undefined)) { var m = a.m !== undefined ? a.m : -a.z, d = a.d !== undefined ? a.d : a.x - Y.egri(m), x = Y.egri(m) + d, yon = a.bakX !== undefined ? Math.atan2(a.bakX - x, a.bakZ + m) : z ? ZIR.yon : 1.25; var u = Math.hypot(x - AD.x, -m - AD.z), yuru = z && v.ad !== 'zirve_son' && u > 0.5 && u < 34 && /^(in|bitti|yanda)$/.test(A.hal || ''); /* yakındaysa ışınlanmaz, yürüyerek gelir */ if (z) { A.hedef = { x: x, z: -m, yon: yon }; if (!yuru) { if (u > 0.5) anneKoy(m, d, yon); anneHal('yanda'); A.cok = 0; } else if (A.hal === 'yanda') anneHal('bitti'); } else { if (u > 0.5 || !A.hal || A.hal === 'yok') anneKoy(m, d, yon); anneHal('yuva'); A.cok = 0; } A.cokH = 0; } else if (z && !/^(bitti|yanda)$/.test(A.hal || '')) { A.hedef = ZIR; anneKoy(-ZIR.z, ZIR.x - Y.egri(-ZIR.z), ZIR.yon); anneHal('yanda'); A.cok = A.cokH = 0; } } });
  DV.on('sahneIstek', function (v) { if (v.ad !== 'veda' && v.ad !== 'zirve_son') return; if (G && A.hal && A.hal !== 'yok') DV.dene('dostlar:anneKes', function () { anneGuncelle(1e-3); }); if (N && MD.hal !== 'yok') DV.dene('dostlar:minikKes', function () { minikGuncelle(1e-3); }); }); // çekim bu karede kesiyor: yeni yerleri aynı karede yazılsın
  DV.on('an', function (v) { if (!v || !v.id) return; if (v.id === 'baslik' || v.id === 'veda') { DL.binek = null; if (G) { anneHal('yok'); A.cok = A.cokH = 0; } } if (DL.binek && ((BIN.ad === 'kaplumbaga' && v.id !== 'nehir') || (BIN.ad === 'anne' && v.id !== 'dag' && v.id !== 'zirve'))) DL.binek = null; });
  function sur(dt) { if (dt <= 0 || surdu === D.t) return; surdu = D.t; if (T) DV.dene('dostlar:kap', function () { kapGuncelle(dt); }); if (G) DV.dene('dostlar:anne', function () { anneGuncelle(dt); }); if (N) DV.dene('dostlar:minik', function () { minikGuncelle(dt); }); }
  DV.modul('dostlar', { kur: async function (c) { await kapKur(c); await anneKur(c); await minikKur(c); }, guncelle: function (dt) { sur(dt); } });
  /* kameradan SONRA çalışır: inişten sonra kamera Feza'nın arkasına kesince kaplumbağa merceğin dibinde kalmasın; görünmediği anda geri suya geçer */
  DV.modul('dostlar_son', { guncelle: function () {
    if (!T || K.faz !== 'bitti' || KD.m < KS - 3) return; var k = DV.ctx.kamera, e = k.matrixWorld.elements; k.updateMatrixWorld(); if (e[10] < 0.5 || Math.hypot(k.position.x - KD.x, k.position.z - KD.z) > 6) return;
    kapYer(KS - 6, -1.6); K.kara = K.karaE = 0; KD.y = Y.NEHIR.y + 0.02; T.g.position.set(KD.x, KD.y, KD.z);
  } });
})();
