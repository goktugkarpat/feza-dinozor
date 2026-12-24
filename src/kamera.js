/* Kamera: HEP İLERİ BAKAR (SPEC2 §3). Sahibi: kamera ajanı.
   Çocuk yönetirken (durum.kontrol) kamera Feza'nın arkasında-yukarısında, yolun ilerisine bakar: kesme, yan/ön çekim yok.
   DV.kamera.cekim(ad, gecisSn): sahne çekimi (SAHNE tablosu), yalnız kontrol yokken görünür; ad=null → oyun kamerası. Geçişler yumuşaktır.
   DV.kamera.odak: Feza'nın yumuşatılmış yeri. DV.kamera.kapali: Feza şu an kapanıyor mu. DV.kamera.trexKadrajda: T. rex ekranda mı (pencere.js bakar). */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, kis = DV.kis, kar = DV.kar, yum = DV.yum, yaklas = DV.yaklas, PI = Math.PI;
  function v3() { return new THREE.Vector3(); }

  /* ---- durum ---- */
  var odak = v3(), od = { m: 6, d: 0, y: 0, vm: 0, sm: 6 };              // yumuşak Feza
  var rig = { dist: 5.6, yuk: 2.7, fov: 50, lat: 0, yaw: 0, egim: 0, zip: 0, yan: 0, don: 0, kac: 0, kacH: 0, say: 0, cy: 0, u: 1, kacU: 1, sig: 0, genis: 0, ust: 0, onT: 0, hk: 0, hava: 0, yv: 0, ye: 0, onF: 45 };
  var PT = new Float64Array(1); // nokta-parça sonucu: özelliğe yazmak her seferinde çöp üretir
  function uzk(x, z) { return Math.sqrt(x * x + z * z); }
  var rigP = v3(), rigA = { yaw: 0, pit: 0, fov: 50 };
  var cek = null, etkin = null, cekT = 0, gec = null, istekGecis = 0;        // istenen çekim, görünen çekim, geçiş
  var bDirekt = false, gHed = 0, GHV = v3(); // bDirekt: çekim kendi yumuşattı · gHed/GHV: koruyucunun baktığı özne (0: Feza)
  var P = v3(), B = v3(), T1 = v3(), T2 = v3(), bas = v3();
  var ilk = true;

  function nokta(m, d, h, v) { var x = Y.egri(m) + d; return (v || v3()).set(x, Y.yukseklik(x, -m) + h, -m); }
  function trexBas(v) {
    var r = D.trex, T = DV.trex;
    if (T && T.bas) { T.bas(v); if (v.lengthSq() > 0) return v; }
    return v.set(r.x + Math.sin(r.yon) * 4.2, r.y + 4.8, r.z + Math.cos(r.yon) * 4.2);
  }
  function trexVar() { var h = D.trex.hal; return h !== 'yok' && h !== 'siluet' && h !== 'uzaklas' && h !== 'asagida'; }

  /* ---- görüş engelleri: gövdeler, geçit kayaları, T. rex ---- */
  var ENG = [], YAKIN = [], KUTUK = [], MANTAR = [];
  function engelKur() {
    ENG = []; KUTUK = []; MANTAR = [];
    Y.ENGEL.forEach(function (e) {
      if (e.tur === 'kutuk') KUTUK.push(e.m); if (e.tur === 'mantar') MANTAR.push(e);
      if (e.tur === 'agac') ENG.push({ x: e.x, z: e.z, r: e.r * 1.02 });
      if (e.tur === 'gecit') [-1, 1].forEach(function (s) { ENG.push({ x: e.x + s * (e.r + e.bosluk / 2), z: e.z, r: e.r }); });
      if (e.tur === 'cali') ENG.push({ x: e.x, z: e.z, r: e.r * 0.95, h: 2 });
      if (e.tur === 'kaya' || e.tur === 'devagac') ENG.push({ x: e.x, z: e.z, r: e.r });
    });
    var g = DV.bitki && DV.bitki.govdeler; if (g) g.forEach(function (a) { ENG.push({ x: a.x, z: a.z, r: a.r || 0.6 }); });
    ENG.sort(function (a, b) { return b.z - a.z; });
  }
  function parcaUzak(px, pz, ax, az, bx, bz) { // nokta-doğru parçası uzaklığı; .t = parçanın neresi
    var ux = bx - ax, uz = bz - az, L = ux * ux + uz * uz, t = L ? kis(((px - ax) * ux + (pz - az) * uz) / L, 0, 1) : 0;
    PT[0] = t; var dx = px - ax - ux * t, dz = pz - az - uz * t; return Math.sqrt(dx * dx + dz * dz);
  }
  /* kamera (cx,cz) Feza'yı (fx,fz) görüyor mu: 0 temiz … büyük = kapalı */
  var yukC = 2;
  function kapanma(cx, cz, fx, fz, pay) {
    var c = 0, i, e, u, z0 = Math.max(cz, fz) + 5, z1 = Math.min(cz, fz) - 5;
    for (i = 0; i < ENG.length; i++) {
      e = ENG[i]; if (e.z > z0) continue; if (e.z < z1) break;
      u = parcaUzak(e.x, e.z, cx, cz, fx, fz);
      if (e.h && (PT[0] > 0.8 || yukC * (1 - PT[0]) + 0.75 * PT[0] > e.h || uzk(e.x - fx, e.z - fz) < e.r + 0.4)) continue; // alçak çalı: üstünden görünüyorsa sorun değil
      if (PT[0] < 0.97 && u < e.r + pay) c += 1 + (e.r + pay - u) * 2;
    }
    return c;
  }
  /* yükseltiyi arazinin üstünde ve görüş çizgisi açık tut */
  function tabanUstu(p, h, pay) {
    var y = Math.max(p.y, Y.yukseklik(p.x, p.z) + pay), i;
    for (i = 1; i < 4; i++) { var t = i / 4, g = Y.yukseklik(kar(p.x, h.x, t), kar(p.z, h.z, t)) + 0.25, gy = (g - h.y * t) / (1 - t); if (gy > y) y = gy; }
    return y;
  }

  /* ---- oyun kamerası: Feza'nın arkasında, yola bakar. Feza ekranda (x ≈ 0, y -0.35) ---- */
  var KY = [0, 0.8, -0.8, 1.6, -1.6], KU = [1, 0.8];
  /* bir kamera adayının bedeli: (x,z)'deki Feza'ya arkadan D uzaklık, L yan kayışla bakınca */
  function aday(x, z, fx, fz, D_, L) {
    var sx = -fz, sz = fx, cx = x - fx * D_ - sx * L, cz = z - fz * D_ - sz * L, i;
    var c = kapanma(cx, cz, x, z, 0.5) + 0.5 * kapanma(cx, cz, x + fx * 7, z + fz * 7, 0.15);
    for (i = 0; i < ENG.length; i++) { // merceğin hemen önündeki gövde ekranın büyük parçasını kaplar
      var e = ENG[i]; if (e.h || e.z > cz + (fz > 0 ? 9 : 4)) continue; if (e.z < cz - (fz > 0 ? 4 : 9)) break;
      var ax = e.x - cx, az = e.z - cz, ile = ax * fx + az * fz, yan = Math.abs(ax * sx + az * sz) - e.r;
      if (ile > -e.r - 0.3 && ile < D_ + 1) { var tas = 0.3 + Math.max(0, ile) * 0.45 - yan; if (tas > 0) c += tas * 1.2; }
    }
    return c;
  }
  /* burun–Feza arası (trex yazar; yoksa kökten hesapla: burun ~5 m önde) */
  function araM() { var t = D.trex; return typeof t.ara === 'number' ? t.ara : D.oyuncu.m - t.m - 5; }
  var ySert = false, yDt = 0;
  function y_(a, b, k) { return ySert ? b : yaklas(a, b, k, yDt); }
  /* dönüş hangi yandan: gövdesiz, yamaca girmeyen taraf (1 sağ, -1 sol); yalnız dönüş başlarken seçilir */
  var dYon = 1, dOnce = -1;
  function donusYonu(onT, one, D_) {
    if ((dOnce === 0 || dOnce === 1) && onT !== dOnce) {
      var en = 1e9, v = Math.max(4, od.vm) * 1.9;
      for (var s = 1; s >= -1; s -= 2) { var c = s < 0 ? 1.2 : 0; for (var k = 1; k < 8; k++) { var u = k / 8, e = yum(0, 1, one ? u : 1 - u), mm = od.m + v * u, cy = rig.yaw + s * PI * e, fx = -Math.sin(cy), fz = -Math.cos(cy), x = Y.egri(mm) + od.d; c += aday(x, -mm, fx, fz, D_, 0); c += Math.max(0, Y.yukseklik(x - fx * D_, -mm - fz * D_) - od.y - 1.2) * 1.5; } if (c < en) { en = c; dYon = s; } }
    }
    dOnce = onT; DV.kamera.dYon = dYon;
  }
  function donE(x) { x = kis(x, 0, 1); var a = 0.2, v = 1 / (1 - a); return x < a ? v * x * x / (2 * a) : x > 1 - a ? 1 - v * (1 - x) * (1 - x) / (2 * a) : v * (x - a / 2); }
  function onYakin(m) { var L = Y.ONDEN, i; for (i = 0; i < L.length; i++) if (m + 20 > L[i][0] && m < L[i][1] + 6) return true; return false; }
  function ondenMi(m) { var L = Y.ONDEN, i; for (i = 0; i < L.length; i++) if (L[i][0] === 676 ? m >= 666 && m < 702 : m >= L[i][0] && m < L[i][1]) return true; return false; } // sonuncusu erken başlar ve erken biter: dönüş m718-720 gövdelerinden önce tamamlanır
  function rigGuncelle(dt, sert) {
    var o = D.oyuncu, r = D.trex, i;
    if (sert) { od.m = od.sm = o.m; od.d = o.d; od.vm = 0; od.y = zemin(o); }
    if (dt > 0) { var v = kis((o.m - od.sm) / dt, -4, 14); od.sm = o.m; od.vm = yaklas(od.vm, v, 4, dt); }
    od.m = yaklas(od.m, o.m + od.vm / 8, 8, dt); if (Math.abs(od.m - o.m) > 6) od.m = o.m;
    od.d = yaklas(od.d, o.d, 4, dt);
    od.y = yaklas(od.y, zemin(o), D.mod === 'kayma' ? 30 : 6, dt);
    odak.set(Y.egri(od.m) + od.d, od.y, -od.m);
    ySert = sert; yDt = dt;

    var kayma = D.mod === 'kayma' || D.an === 'kaydirak', m = od.m;
    var kut = yum(336, 343, m) * (1 - yum(365.5, 372, m)); // kütüğün içi: alçak, yakın, ortada
    var giz = D.mod === 'gizlilik';
    /* T. rex hep arkadan gelir (SPEC2 §0). Yalnız saklanma çayırında önümüzde dolaşabilir: o zaman biraz açıl */
    var ra = r.m - o.m, ara = araM();
    rig.yan = y_(rig.yan, giz && trexVar() && ra > -2 && ra < 30 ? 1 : 0, 1.5);
    var dist = kayma ? 3.9 : giz ? 4.3 : 4.1, yuk = kayma ? 1.7 : giz ? kar(1.9, 2.9, yum(370, 376, m)) /* kütüğe geri dönen çocukta mercek kütüğün üstüne çıkmasın */ : 1.9, fov = kayma ? 60 : 50;
    fov += kis((od.vm - 4.5) * 1.2, 0, 5);
    var ub = DV.dostlar && DV.dostlar.binek; if (ub && ub.ad === 'ucboynuz') { dist += 1.4; yuk += 0.7; fov += 2; } // üçboynuz sırtında biraz geriden
    dist += rig.yan * 0.5; yuk += rig.yan * 0.35; fov += rig.yan * 2.5;
    /* saklanmada T. rex'in bütün gövdesi ve yüzü görünsün: sığmıyorsa geri açıl (sig trexBak'ta ölçülür) */
    if (!giz) rig.sig = y_(rig.sig, 0, 1.5);
    dist += rig.sig * 1.3; fov += rig.sig * 5;
    rig.dist = y_(rig.dist, dist, 2.5); rig.yuk = y_(rig.yuk, yuk, 2.5); rig.fov = y_(rig.fov, fov, 2.5);
    /* zıplama ve mantar: kamera yumuşakça yükselir */
    rig.zip = y_(rig.zip, kis(o.y - zemin(o), 0, 4), 3.5);

    /* ÖNDEN BAKIŞ (ebeveyn, 23 Aralık 2026: "dinozor beni takip ediyormuş gibi hissetmiyorum, arkamı görmüyorum"): yol.js ONDEN parçalarında kamera
       Feza'nın önüne geçer; Feza bize doğru koşar, arkasında T. rex'in yüzü. e: 0 arkadan … 1 önden; dönüş 1,8 sn, Feza hep ortada. */
    var onde = etkin === 'trex_cikis' || D.mod === 'kovalamaca' && !kayma && ondenMi(o.m);
    if (etkin === 'trex_cikis') rig.onT = 1; /* karşılaşmadan sonra kamera önde kalır: Feza dönüp bize koşar */
    /* KEMİK ödülü: atıştan sonra T. rex kemiği kaparken kısa, yumuşak bir önden bakış (oyunda en çok 3 kez; önden parçaya 3 sn'den yakınsa yok) */
    if (rig.kapM !== undefined && o.m < rig.kapM - 30) { rig.kapN = 0; rig.kap = 0; rig.kapM = undefined; } // oyun baştan başladı
    var yiyor = D.trex.hal === 'ye';
    if (yiyor && !rig.yedi) rig.kapBek = 1.5; else rig.kapBek = yiyor ? Math.max(0, (rig.kapBek || 0) - dt) : 0; /* önü engelliyse biraz bekle, T. rex hâlâ yerken aç */
    if (rig.kapBek > 0 && !(rig.kap > 0) && !etkin && D.mod === 'kovalamaca' && !kayma && kut < 0.05 && rig.onT < 0.001 && (rig.kapN || 0) < 3 && !(o.m > 298 && o.m < 375) && !onYakin(o.m)) { rig.kap = 3.2; rig.kapBek = 0; rig.kapN = (rig.kapN || 0) + 1; rig.kapM = o.m; }
    rig.yedi = yiyor;
    if (rig.kap > 0) { rig.kap -= dt; if (etkin || D.mod !== 'kovalamaca' || kayma) rig.kap = 0; else onde = true; }
    var kisaD = rig.kap > 0 || rig.kapGeri; rig.kapGeri = kisaD && (rig.kap > 0 || rig.onT > 0);
    rig.onT = sert ? (onde ? 1 : 0) : kis(rig.onT + (onde ? dt : -dt) / 2.4, 0, 1);
    donusYonu(rig.onT, onde, 5.2);
    var e_ = donE(rig.onT), ayna = Math.cos(PI * e_); DV.kamera.on = e_; DV.kamera.onde = onde; DV.kamera.ayna = ayna;
    /* yön: yolun ilerisi */
    var dx = Y.egri(m + 13) - Y.egri(m - 3), yaw = Math.atan2(-dx, 16);
    rig.yaw = sert ? yaw : rig.yaw + kis(DV.aciFark(rig.yaw, yaw) * (1 - Math.exp(-2.5 * dt)), -0.43 * dt, 0.43 * dt); // en çok 25°/sn
    /* T. rex'e doğru en çok 12° dön (kendi yönümüz bozulmasın) */
    var don = 0, al = 0, ileri = 0;
    if (rig.yan > 0.02 && trexVar()) { // yalnız saklanmada
      trexBas(bas); var bx = bas.x - odak.x, bz = bas.z - odak.z, f0x = -Math.sin(rig.yaw), f0z = -Math.cos(rig.yaw);
      ileri = bx * f0x + bz * f0z + rig.dist; var sag = bx * -f0z + bz * f0x; al = Math.atan2(sag, ileri);
      if (ileri > 1) don = kis(al * 0.55, -0.3, 0.3) * rig.yan;
    }
    rig.don = sert ? don : rig.don + kis((don - rig.don) * (1 - Math.exp(-2 * dt)), -0.3 * dt, 0.3 * dt);
    var cyaw = rig.yaw - rig.don + dYon * PI * e_ + (ub && ub.ad === 'ucboynuz' ? 0.3 * e_ : 0), fx = -Math.sin(cyaw), fz = -Math.cos(cyaw), sx = -fz, sz = fx;
    /* Feza yana gidince ekranda da biraz yana gitsin: kamera kayışı kısmi izler */
    rig.lat = y_(rig.lat, kis(od.d * 0.38, -2.5, 2.5) * (1 - kut) * ayna, 4);

    var yay = Math.sin(PI * e_); // dönüşün ortası: biraz sokul ve yüksel, gövdeler araya girmesin
    /* önden bakışta biraz dar açı (uzun mercek): arkadaki T. rex büyük görünür; uzaktaysa daha dar */
    rig.onF = y_(rig.onF || 45, kar(47, 43, yum(4, 10, ara)), 1.2);
    rig.gz = y_(rig.gz || 0, giz ? 1 : 0, 2.2);
    var D_ = kar(rig.dist, 5.3, e_) * (1 - 0.08 * yay) + (rig.ust || 0) * 1.0 * e_, L = rig.lat, gfov = kar(rig.fov, rig.onF, e_) + (rig.ust || 0) * 6 * e_, ey = kar(0.40 - 0.06 * rig.gz + rig.sig * 0.14, 0.43 + (rig.ust || 0) * 0.14, e_);
    if (ub && ub.ad === 'ucboynuz') { D_ = kar(D_, 6.7, e_); ey = kar(ey, -0.1 + (rig.ust || 0) * 0.24, e_); gfov += 2 * e_; } // önden: üçboynuz + Feza altta-ortada tam, T. rex hemen arkada
    if (!giz) ey *= 1 - 0.5 * yay; // dönerken Feza ayaklarıyla birlikte kadrajda
    /* gövdeden ERKEN kaç: ~1 sn sonrasına da bakıp hem Feza'yı hem önündeki yolu örtmeyen, merceğin dibinde gövde bırakmayan yeri seç (yana kay ya da sokul) */
    if ((rig.say++ % 5) === 0 || sert) {
      var en = 1e9, sec = 0, secU = 1; yukC = rig.yuk;
      if (kut < 0.3 && !giz) for (var j = 0; j < KU.length; j++) for (i = 0; i < KY.length; i++) {
        var c = Math.abs(KY[i]) * 0.45 + (1 - KU[j]) * 2.2 + Math.abs(KY[i] - rig.kacH) * 0.25 + Math.abs(KU[j] - rig.kacU) * 1.5;
        for (var k = 0; k < 4 && c < en; k++) { var mm = m + Math.max(0, od.vm) * k * 0.35; c += aday(Y.egri(mm) + od.d, -mm, fx, fz, D_ * KU[j], L - KY[i]) * (1 - k * 0.17); }
        if (c < en) { en = c; sec = KY[i]; secU = KU[j]; }
      }
      rig.kacH = sec; rig.kacU = secU;
    }
    if (giz) { rig.kacH = 0; rig.kacU = 1; }
    var donus = rig.onT > 0.001 && rig.onT < 0.999; // dönerken ek kayma/sokulma yok
    rig.kac = y_(rig.kac, donus ? 0 : rig.kacH * 0.5, 0.9); rig.u = y_(rig.u, donus ? 1 : Math.max(0.75, rig.kacU), 0.9); L -= rig.kac; D_ *= rig.u;
    /* kovalayan merceğe gelince GİZLENMEZ: kamera onunla Feza'nın arasına sokulur (mercek gövdeden hep açık, Feza biraz büyür) */
    sokul(D.mod === 'kovalamaca' && !giz && trexVar(), D_, L, fx, fz, sx, sz, dt, sert); gfov += 16 * (1 - rig.sk); D_ *= rig.sk; L = L * kar(0.4, 1, rig.sk) + rig.skL;
    /* kütük tünelinin çıkışında durulursa mercek ağızdaki yaprakların içinde kalmaz: Feza'ya sokulur */
    rig.tn = y_(rig.tn || 0, m > 364.6 && m < 375 && od.vm < 2.4 ? 1 : 0, 5); if (rig.tn > 0.002) D_ = kar(D_, Math.min(D_, Math.max(etkin ? 3 : 2.4, m - 365.9)), rig.tn);
    /* önden bakarken yoldaki mantar Feza'yı kapatmasın: mercek yanından, biraz yukarıdan geçer */
    var mnt = 0; if (e_ > 0.3 && D.mod === 'kovalamaca') for (i = 0; i < MANTAR.length; i++) if (MANTAR[i].m > o.m - 0.6 && MANTAR[i].m < m + D_ + 4) { mnt = 1; if ((rig.mn || 0) < 0.05) rig.mnY = MANTAR[i].d > od.d + 0.3 ? 1 : -1; } rig.mn = sert ? 0 : y_(rig.mn || 0, mnt, mnt ? 4 : 2); L += 2.3 * rig.mn * (rig.mnY || 1) * e_;
    var px = odak.x - fx * D_ - sx * L, pz = odak.z - fz * D_ - sz * L;
    /* merceği gövde ve kayaların dışında tut (itilme yumuşak: sıçrama olmasın) */
    var px0 = px, pz0 = pz; for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (e.h || Math.abs(e.z - pz) > 6) continue; var ax = px - e.x, az = pz - e.z, u = uzk(ax, az) || 0.01, q = e.r + 0.7; if (u < q) { px = e.x + ax / u * q; pz = e.z + az / u * q; } }

    var ih = donus ? 4 : 9; /* dönerken gövdenin yanından yumuşakça süzül */ rig.ix = y_(rig.ix || 0, px - px0, ih); rig.iz = y_(rig.iz || 0, pz - pz0, ih); px = px0 + rig.ix; pz = pz0 + rig.iz;
    /* eğim: yokuş aşağı inerken (kaydırak) kamera yukarıdan baksın, yol görünsün */
    var eg = (Y.yukseklik(Y.egri(m + 8) + od.d, -m - 8) - Y.yukseklik(odak.x, odak.z)) / 8;
    rig.egim = y_(rig.egim, kis(eg, -0.5, 0.35) * (1 - kut), 2.5);
    var yuk2 = kar(rig.yuk, ub && ub.ad === 'ucboynuz' ? 4.2 : 2.0, e_) + 1.3 * yay - (1 - rig.u) * 0.5 + Math.max(0, -rig.egim) * D_ * 0.85 + Math.max(0, rig.egim) * 1.5;
    var hy = od.y + 0.65 + rig.zip * 0.6 + (ub && ub.ad === 'ucboynuz' ? 0.75 * e_ : 0);
    var cy = od.y + yuk2 + rig.zip * 0.4;
    rigP.set(px, cy, pz); T1.set(odak.x, hy, odak.z);
    if (kut < 0.5) { cy = tabanUstu(rigP, T1, 0.9); var fazla = cy - rigP.y; rig.cy = sert ? fazla : fazla > rig.cy ? yaklas(rig.cy, fazla, 9, dt) : yaklas(rig.cy, fazla, 2, dt); }
    else rig.cy = y_(rig.cy, 0, 4);
    rigP.y += rig.cy;
    /* ufuk hep görünsün, Feza orta-altta kalsın: koşuda kamera fazla yükselip yere bakmasın */
    if (!giz && D.mod === 'kovalamaca' && !kayma && !(ub && ub.ad === 'ucboynuz')) rigP.y = kar(Math.min(rigP.y, hy + Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz) * (0.36 + Math.max(0, -rig.egim))), rigP.y, rig.gz); rigP.y += 0.75 * rig.mn * e_;
    /* üçboynuzda önden: T. rex yana kaçsa da kadrajda kalsın (bakış en çok ~17° ona döner) */
    var ud = 0; if (ub && ub.ad === 'ucboynuz' && e_ > 0.5 && trexVar()) { var ry = Math.atan2(rigP.x - D.trex.x, rigP.z - D.trex.z), fa = DV.aciFark(cyaw, Math.atan2(rigP.x - odak.x, rigP.z - odak.z)); ud = kis((fa + DV.aciFark(cyaw, ry)) * 0.5, -0.3, 0.3) * yum(0.5, 1, e_); }
    rig.ud = sert ? ud : y_(rig.ud || 0, ud, 2);
    var yatay = Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz), ty = Math.tan(gfov * PI / 360);
    var pit = Math.atan2(hy - rigP.y, yatay) + Math.atan(ey * ty);
    /* dönüşün ortasında bakış T. rex'e doğru kayar (Feza kadrajda kalır) */
    var yd = 0; if (yay > 0.01 && D.mod === 'kovalamaca' && !giz && !(ub && ub.ad === 'ucboynuz') && trexVar()) yd = kis(DV.aciFark(cyaw, Math.atan2(rigP.x - D.trex.x, rigP.z - D.trex.z)) * 0.45, -0.34, 0.34) * yay * yum(0.1, 0.45, e_);
    rigA.yaw = cyaw + rig.ud + yd; rigA.pit = kis(pit, -0.62, 0.3); rigA.fov = gfov * (DV.ctx.kamera.aspect < 1.2 ? 1.12 : 1);
    /* HEYKEL anı: kamera Feza'nın omzunun ardına yumuşakça sokulur — Feza'nın duruşu ve T. rex'in süzen yüzü aynı karede */
    var hf = D.heykel && D.heykel.faz; rig.hk = y_(rig.hk || 0, giz && trexVar() && (hf === 'uyari' || hf === 'bak') && r.m - o.m > (rig.hk > 0.3 ? -6 : 2) && r.m - o.m < 26 ? 1 : 0, 2.2); // başladıysa anne yana gelince de bırakma
    /* 'bak': kamera alçalıp Feza'ya sokulur (hb); T. rex burnunu Feza'ya uzatınca (heykel.yakin) yandan yakın plan (hy), 4,4. sn'de geri döner */
    var bk = hf === 'bak'; rig.hb = y_(rig.hb || 0, bk ? 1 : 0, 2);
    var hyA = bk && giz && D.heykel.yakin && D.heykel.t > 0.95 && !(D.heykel.t > 3.65); rig.hyT = (rig.hyT || 0) + dt; if (hyA !== !!rig.hy && (rig.hyT > 1.2 || !hyA && !(bk && giz))) { rig.hy = hyA ? 1 : 0; rig.hyT = 0; kes(); } /* yana dönüş hızlı savrulma yapıyordu: temiz kesme */
    if (rig.hk > 0.005) {
      trexBas(T2); if (sert || !rig.tb || rig.hk < 0.05) (rig.tb || (rig.tb = v3())).copy(T2); else rig.tb.lerp(T2, 1 - Math.exp(-3 * dt)); rig.hs = rig.hk < 0.05 || !rig.hs ? T2.y + 1.2 : yaklas(rig.hs, T2.y + 1.2, T2.y + 1.2 > rig.hs ? 6 : 1.5, dt); /* gıdıkta doğrulunca başı da kadrajda */ T2.copy(rig.tb); // başın ani oynayışı kameraya geçmesin
      var ux = T2.x - odak.x, uz = T2.z - odak.z, uu = uzk(ux, uz) || 1; ux /= uu; uz /= uu; var ya_ = Math.atan2(ux, uz), yi_ = rig.yaw + PI, yf_ = kis(DV.aciFark(yi_, ya_), -0.75, 0.75); ux = Math.sin(yi_ + yf_); uz = Math.cos(yi_ + yf_); /* anne tam yandaysa bile ileriye bak */ var hx = -uz, hz = ux; if (hx > 0) { hx = -hx; hz = -hz; }
      var hb = yum(0, 1, rig.hb), qg = Math.min(kar(5.6, 3.7, hb), o.m > 364 && o.m < 375 ? Math.max(2.6, od.m - 365.9) : 9) /* kütük ağzındaki yaprakların önünde kal */, qs = kar(1.7, 1.5, hb), qx = odak.x - ux * qg + hx * qs, qy = od.y + kar(2.6, 1.5, hb), qz = odak.z - uz * qg + hz * qs;
      var fu = uzk(odak.x - qx, odak.z - qz), ru = uzk(T2.x - qx, T2.z - qz), y0 = Math.atan2(qx - odak.x, qz - odak.z), y2 = y0 + DV.aciFark(y0, Math.atan2(qx - T2.x, qz - T2.z)) * 0.55;
      var a0 = Math.atan2(od.y - qy, fu), a1 = Math.atan2(T2.y + 1.0 - qy, ru), yh = kis((Math.atan2(rig.hs - qy, ru) - a0) / 1.6, 0.40, 0.60), yf = kar(kis((a1 - a0) / 1.08, 0.30, 0.58), yh, hb), hk = yum(0, 1, rig.hk); // yf: yarım görüş açısı; yüz, üstteki "dur" levhasının altında kalır
      rigP.x = kar(rigP.x, qx, hk); rigP.y = kar(rigP.y, qy, hk); rigP.z = kar(rigP.z, qz, hk);
      rigA.yaw += DV.aciFark(rigA.yaw, y2) * hk; rigA.pit = kar(rigA.pit, a0 + 0.74 * yf, hk); rigA.fov = kar(rigA.fov, yf * 360 / PI, hk);
    }
    if (rig.hy > 0) { /* yandan yakın plan (d- yanı: heykel Feza geriye ve d-'ye bakar, yüzü üç çeyrek görünür): solda T. rex'in başı, sağda Feza */
      var yw = yum(0, 1, rig.hy), ym = o.m + 1.1, wx = Y.egri(o.m - 1.4) + od.d - 4.4, wz = -(o.m - 1.4), wy = Math.max(od.y, Y.yukseklik(wx, wz)) + 1.45, lx = Y.egri(ym) + od.d, lu = uzk(lx - wx, wz + ym) || 1;
      rigP.x = kar(rigP.x, wx, yw); rigP.y = kar(rigP.y, wy, yw); rigP.z = kar(rigP.z, wz, yw);
      rigA.yaw += DV.aciFark(rigA.yaw, Math.atan2(wx - lx, wz + ym)) * yw; rigA.pit = kar(rigA.pit, Math.atan2(od.y + 1.15 - wy, lu), yw); rigA.fov = kar(rigA.fov, 44, yw); rigA.pit -= 0.07 * Math.sin(PI * yw); // geçişte Feza'nın ayakları kadrajda
    }
    /* koşu canlılığı: inişte yumuşacık yaylanma (sarsıntı yok) */
    var hava = o.y - zemin(o), h2 = Math.min(dt, 0.05); if (!sert && rig.hava > 0.35 && hava < 0.12 && D.mod !== 'kayma') rig.yv = -Math.min(1.1, rig.hava * 1.2); rig.hava = hava > 0.12 ? Math.max(hava, rig.hava || 0) : 0;
    rig.yv = (rig.yv || 0) + (-90 * (rig.ye || 0) - 14 * (rig.yv || 0)) * h2; rig.ye = sert ? 0 : kis((rig.ye || 0) + rig.yv * h2, -0.2, 0.1); rigP.y += rig.ye;
  }

  function zemin(o) { var y = Y.yukseklik(o.x, o.z), f = DV.dekor && DV.dekor.yuzey; if (f) { var k = f(o.x, o.z); if (typeof k === 'number' && k > y && k < y + 2) y = k; } return Math.max(y, D.an === 'kacis2' && o.m > 517 && o.m < 547 ? Y.NEHIR.y + 0.2 : y); }

  function goz(p) { p.y = Math.max(p.y, odak.y + 0.75); } // zemin kamerada alçalıyorsa bile Feza'nın hizasında kal
  function YF() { return DV.senaryo.YF; }
  /* ---- sahne çekimleri: f(t, p, b) → p konum, b bakış noktası; dönen değer = fov ---- */
  function fz(h, v) { var o = D.oyuncu; return v.set(o.x, zemin(o) + h, o.z); }
  function yk(a, b, t) { return yum(0, 1, kis((t - a) / (b - a), 0, 1)); }
  /* ilk çıkış: Feza önde, ötede su birikintisinin ardında annenin sevimli yüzü */
  function cikisKare(k, p, b) {
    var o = D.oyuncu, r = D.trex; nokta(o.m + 7.5 - k * 0.5, 2.6, 2.3, p);
    fz(1.3, b); if (trexVar()) { b.x = kar(b.x, r.x, 0.65); b.z = kar(b.z, r.z, 0.65); b.y = kar(b.y, r.y + 2.9, 0.55); }
    return 40 + k * 2;
  }
  var HP = null;
  /* ---- arkadaşlar (SPEC3 §B): koltuk = DV.dostlar.binek (yoksa Feza); yumuşatılır ki kamera titremesin ---- */
  var KOL = v3(), kolT = -9;
  function koltuk() {
    var b = DV.dostlar && DV.dostlar.binek, o = D.oyuncu, x = b ? b.x : o.x, y = b ? b.y : o.y, z = b ? b.z : o.z, dt = D.t - kolT; kolT = D.t;
    if (dt < 0 || dt > 0.25) KOL.set(x, y, z); else if (dt > 0) { var k = 1 - Math.exp(-7 * dt); KOL.x += (x - KOL.x) * k; KOL.y += (y - KOL.y) * k; KOL.z += (z - KOL.z) * k; }
    return KOL;
  }
  /* yuva: Feza, yavru ve annenin başı aynı karede, olabildiğince yakın; göl tarafından yandan üç çeyrek. aci: Feza'nın önüne doğru ne kadar dönülsün */
  var GR = v3(), GRs = v3(), grT = -9, grR = 6;
  var YUZ_T = 3.1, yuzde = false, uzArka = 0;
  function grup(t, p, b, aci, yuk, uzak) {
    var o = D.oyuncu, y0 = zemin(o); trexBas(GR);
    var ux = o.x - GR.x, uz = o.z - GR.z, L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
    var sx = -uz, sz = ux; if (sx > 0) { sx = -sx; sz = -sz; }
    var vert = kis(GR.y + (aci > 0.5 ? 1.45 : 1.1) - y0, 2.3, 6.6), R = Math.max((Math.min(L, 8) * Math.cos(aci) + 2.6) / 0.93, vert / (aci > 0.5 ? 0.55 : 0.66)), dt = D.t - grT; grT = D.t; // yatay ve dikey sığacak uzaklık (görüş açısı 40°)
    var mx = o.x - ux * L * 0.46, mz = o.z - uz * L * 0.46, my = y0 + vert * 0.43;
    if (dt < 0 || dt > 0.25) { GRs.set(mx, my, mz); grR = R; } else { var k = 1 - Math.exp(-3 * dt); GRs.x += (mx - GRs.x) * k; GRs.y += (my - GRs.y) * k; GRs.z += (mz - GRs.z) * k; grR += (R - grR) * (R > grR && aci > 0.5 ? 1 - Math.exp(-6 * dt) : k); }
    var dx = sx * Math.cos(aci) + ux * Math.sin(aci), dz = sz * Math.cos(aci) + uz * Math.sin(aci);
    var R_ = grR + (uzak || 0); p.set(GRs.x + dx * R_, y0 + 1.35 + (vert - 2.3) * 0.15 + (yuk || 0), GRs.z + dz * R_); b.copy(GRs); return 40;
  }
  /* koltuğa göre: kamera (geri, yan sağa +, yukarı), bakış (ileri, yan, yukarı) */
  function goreli(C, geri, yan, yuk, ileri, byan, byuk, p, b) {
    var m = -C.z, fx = Y.egri(m + 4) - Y.egri(m - 4), fz = -8, L = Math.hypot(fx, fz); fx /= L; fz /= L; var sx = -fz, sz = fx;
    p.set(C.x - fx * geri + sx * yan, C.y + yuk, C.z - fz * geri + sz * yan); b.set(C.x + fx * ileri + sx * byan, C.y + byuk, C.z + fz * ileri + sz * byan);
  }
  /* bakışı, Feza'nın ayakları ekranın altında `alt` payında kalacak kadar eğ (yalnız yakın kütük çekimleri) */
  function ayakSig(p, b, alt, f) { var o = D.oyuncu, x = b.x - p.x, z = b.z - p.z, L = uzk(x, z) || 1, e = Math.atan2(o.y - p.y, ((o.x - p.x) * x + (o.z - p.z) * z) / L) + Math.atan(alt * Math.tan(f * PI / 360)); b.y = Math.min(b.y, p.y + Math.tan(e) * L); return f; }
  var SAHNE = {
    /* uzunboyun: bin → yüksel → tepe (oyunun en büyük "vay" anı: yavaş, geniş, titremesiz) → in */
    uz_bin: function (t, p, b) { if (t < 0.3) uzArka = 0; if (!uzArka && t > 1.15 && t < 2.2 && trexVar()) { uzArka = 1; kesB = true; kes(); }
      if (uzArka) { goreli(koltuk(), -2.6 - 0.15 * (t - 1.15), -4.9, 3.1, -3.4, 0.2, 0.35, p, b); return 56; } /* tek temiz geçiş: Feza biniyor, arkada ağacın yanından T. rex bakıyor (peşimizde!) */
      goreli(koltuk(), 7, -5.5, 2.4, 3, 1.5, 0.8, p, b); return 56; },
    /* yükseliş: kamera başla birlikte yükselir, vadi açılır */
    uz_yuksel: function (t, p, b) { var k = yk(0.3, 4, t); goreli(koltuk(), kar(3.4, 4.1, k), kar(-3.4, -2.8, k), kar(0.6, 1.7, k), kar(2, 5, k), kar(0, 0.4, k), kar(0.9, -0.5, k), p, b); return 46 + 8 * k; },
    /* tepe: başın arkası-yanı; yavaş yay; bir an yana süzülüp aşağıdaki küçücük T. rex'e bakar (Feza hep kadrajda; yana geçiş 90°'yi aşmaz, parmak yönü ters dönmez) */
    uz_ust: function (t, p, b) { var C = koltuk(), bak_ = Math.max(yk(1.4, 3.3, t) * (1 - yk(5.4, 7.4, t)) * (1 - uzW), yk(10.6, 12.4, t) * (1 - yk(13.4, 15.2, t))), /* ikinci kısa bakış: T. rex hâlâ peşimizde */ r = D.trex, a = 0.6 + 0.12 * Math.sin(t * 0.5) + 0.75 * bak_, R = 4 + 1.6 * bak_;
      goreli(C, R * Math.cos(a), -R * Math.sin(a), 1.7 + 0.4 * bak_, 5, 0.4, -0.5, p, b);
      if (bak_ > 0.001 && trexVar()) { var w = 0.62 * bak_; T1.set(C.x, C.y + 0.6, C.z).sub(p).normalize(); T2.set(r.x, r.y + 2.5, r.z).sub(p).normalize(); T1.lerp(T2, w).normalize().multiplyScalar(8).add(p); b.lerp(T1, Math.min(1, bak_ * 1.4)); }
      /* boyun yana tam salınınca Feza ekranın ortasında kalsın: bakış, koltuğun yönüne doğru kayar */
      var fov = 49 + 23 * bak_, o = D.oyuncu, dtu = D.t - uzT; uzT = D.t; if (t < 0.03 || dtu < 0 || dtu > 0.25) uzW = uzV = 0; else { uzV = yaklas(uzV, D.bakNokta ? 1 : 0, 3, dtu); uzW = yaklas(uzW, uzV, 3, dtu); }
      if (uzW > 0.002 && dagVar()) { /* sözde bakış uyuyan yanardağa döner: dağ ortada, Feza önde altta */
        dagYuz(T2); var ha = Math.atan2(T2.x - C.x, T2.z - C.z), pa = Math.atan2(p.x - C.x, p.z - C.z), pr = kar(uzk(p.x - C.x, p.z - C.z), 4.7, uzW), ba = Math.atan2(b.x - p.x, b.z - p.z), bp = Math.atan2(b.y - p.y, uzk(b.x - p.x, b.z - p.z)), py = kar(p.y, C.y + 1.75, uzW); fov = kar(fov, 45, uzW);
        pa += DV.aciFark(pa, ha + PI - 0.24) * uzW; p.set(C.x + Math.sin(pa) * pr, py, C.z + Math.cos(pa) * pr); ba += DV.aciFark(ba, Math.atan2(T2.x - p.x, T2.z - p.z)) * uzW; bp = kar(bp, Math.atan2(C.y - 0.15 - p.y, pr) + Math.atan(0.82 * Math.tan(fov * PI / 360)), uzW); b.set(p.x + Math.sin(ba) * 8, p.y + Math.tan(bp) * 8, p.z + Math.cos(ba) * 8); }
      var yb = Math.atan2(b.x - p.x, b.z - p.z), fark = DV.aciFark(yb, Math.atan2(o.x - p.x, o.z - p.z)), sinir = Math.atan(0.34 * Math.tan(fov * PI / 360) * DV.ctx.kamera.aspect), tas = fark - kis(fark, -sinir, sinir);
      if (tas) { var vx = b.x - p.x, vz = b.z - p.z, co = Math.cos(tas), si = Math.sin(tas); b.x = p.x + vx * co + vz * si; b.z = p.z - vx * si + vz * co; }
      return fov; },
    uz_in: function (t, p, b) { var k = yk(0, 4, t); goreli(koltuk(), kar(3.3, 5.5, k), kar(-2.3, -3.6, k), kar(1.6, 2.1, k), kar(5, 3.5, k), kar(0.4, 0, k), kar(-0.5, -0.4, k), p, b); var C = koltuk(), o = D.oyuncu, ex = o.x - C.x, ey = o.y - C.y, ez = o.z - C.z, q = yum(1, 3.5, uzk(ex, ez)); /* Feza yere inip koşunca kamera boyunda kalmaz, onunla gelir */ p.x += ex * q; p.y += ey * q; p.z += ez * q; b.x += ex * q; b.y += (ey + 0.6) * q; b.z += ez * q; var yq = 0.42 * q; p.x += (o.x - p.x) * yq; p.z += (o.z - p.z) * yq; p.y += (o.y + 1.7 - p.y) * yq; /* koşan Feza'ya sokul: yetişen T. rex merceğin dibinde kesilmez */ return 49 + 3 * k; },
    uc_bin: function (t, p, b) { var k = yk(0, 1.4, t); goreli(koltuk(), 5 + k, -4.2, 2.1 + 0.3 * k, 1, 0, 0.3, p, b); return 50; },
    uc_in: function (t, p, b) { var k = yk(0, 2.5, t); goreli(koltuk(), 5.4 - k * 0.5, -3.6 + 0.8 * k, 2.4 - 0.2 * k, 1.5, 0, 0.3, p, b); return 50; } /* arkadan: üst üste üç kesme olmaz */,
    /* yuva kükremesi: Feza, yavru ve anne birlikte; yandan geniş */
    yuva_kukre: function (t, p, b) { return grup(t, p, b, 0.75); },
    yuva_besle: function (t, p, b) { // yediren Feza: sırtı solda önde, annenin yüzü sağda, yavru arada; sabit (hafif nefes)
      var o = D.oyuncu, n = Math.sin(t * 1.1) * 0.02; nokta(o.m + 2.2, o.d - 1.7, 1.6 + n, p); nokta(o.m - 2.4, o.d - 0.1, 0.95 + n * 0.5, b); return 44; },
    baslik: baslikKare, /* menü: Feza boş kalan solda, yüzü bize; yanardağ logonun sağında */
    baslik_eski: function (t, p, b) { nokta((B2 ? 11 : 8.5) + Math.sin(t * 0.13) * 0.6, 1.2 + Math.sin(t * 0.17) * 0.5, 2.2, p); nokta(55, -2, 5.5, b); return 48; }, /* Feza menü kartlarının altında yarım kalmasın: kadrajın gerisinde */
    /* oyunun ilk duygusal anı: alçak (yavrunun göz hizası), yakın, yandan üç çeyrek — yumurta/yavru önde solda, Feza sağda */
    yumurta_catla: function (t, p, b) { var n = Math.sin(t * 1.3) * 0.02; nokta(29.95, -0.55 + n, 0.68 + n, p); nokta(26.2, 1.0, 0.66, b); return 30; },
    /* kucaklama: yarım gövde, yanak yanağa; sonra kamera yumuşakça Feza'nın arkasına döner (degis) */
    kucakla: function (t, p, b) { var o = D.oyuncu, k = yk(0, 3, t), y = zemin(o), a = o.yon + 0.42, R = 2.75 - 0.25 * k; p.set(o.x + Math.sin(a) * R, y + 0.98, o.z + Math.cos(a) * R); b.set(o.x, y + 0.75, o.z); return 34.6; },
    halka: function (t, p, b) { var k = yk(0, 3, t); nokta(72.4, 2.5, 0.42 + k * 0.12, p); nokta(68.8, 1.55, 0.42, b); return 44; },
    /* ilk çıkış: hep geniş ve uzak; Feza önde, annenin bütün gövdesi ekran boyunun %60'ını geçmez */
    /* arkadan ses gelince: kamera Feza'nın çevresinden yumuşakça arkaya döner; çocuk dinozorun ARKADA olduğunu görür */
    geri_don: function (t, p, b) {
      var o = D.oyuncu, w = kis(t / 2.42, 0, 1), k = w < 0.3 ? w * w / 0.42 : w > 0.7 ? 1 - (1 - w) * (1 - w) / 0.42 : (w - 0.15) / 0.7 /* eşit hızda döner: en çok ~115°/sn */, ort = Math.sin(PI * k), R = 6.4 + 1.1 * k - 2.3 * ort; /* dönüşün ortasında Feza'nın şaşkın yüzüne yakın */
      cikisKare(0, p, b); var bx = b.x, by = b.y, bz = b.z, a = (PI + Math.atan2(2.6 - o.d, 7.5)) * k; R = kar(R, uzk(7.5, 2.6 - o.d), k * k);
      nokta(o.m - Math.cos(a) * R, o.d - Math.sin(a) * R, 2.9 - 0.6 * k - 1.15 * ort, p); /* bakış: Feza ortada başlar, son karenin açısına eşit hızda kayar */
      nokta(o.m + 7.5, 2.6, 2.3, T3_); var son_ = DV.aciFark(Math.atan2(T3_.x - o.x, T3_.z - o.z), Math.atan2(T3_.x - bx, T3_.z - bz)), L = uzk(T3_.x - bx, T3_.z - bz), u = k * k; fz(1.15, b); var ya = Math.atan2(p.x - b.x, p.z - b.z) + son_ * u, L2 = kar(uzk(p.x - b.x, p.z - b.z), L, u);
      b.x = p.x - Math.sin(ya) * L2; b.z = p.z - Math.cos(ya) * L2; b.y = kar(b.y, by, u); return 50 - 10 * k; },
    trex_birikinti: function (t, p, b) { return cikisKare(0, p, b); },
    trex_cikis: function (t, p, b) { return cikisKare(yk(0, 3, t), p, b); },
    /* "şşş" oyunu: duvara doğru bakar. Feza ve yavru yakında, merkezin hemen sağında, yüzü kameraya; başının solunda budak deliği ve koca göz (kamera deliğe dik bakmalı, yoksa göz görünmez). Feza için yer: yer(355.48, -0.35, 354.7, 1.05) */
    kutuk_sus: function (t, p, b) { var k = yk(0, 5, t); nokta(354.7, 1.02 - k * 0.07, 1.05, p); nokta(355.45, -0.8, 0.82, b); return ayakSig(p, b, 0.84, 62 - k); },
    kutuk_goz: function (t, p, b) { var n = DV.senaryo.gozNoktasi(), k = yk(0, 4, t); p.set(31.3 - k * 0.12, 41.0 + k * 0.05, -353.7); b.set(n.x, n.y - 0.32, n.z + 0.1); return ayakSig(p, b, 0.9, 63 - k); },
    egrelti_gecis: function (t, p, b) { var k = yk(0, 3.2, t); nokta(364.3 + k * 0.8, 1.9, 2.9 + k * 0.4, p); nokta(379, -2.6, 0.9, b); return 52; },
    atlama: function (t, p, b) { var o = D.oyuncu; nokta(Math.max(579, o.m + 4.6), o.d * 0.6 + 1.3, 0.7, p); p.y = Math.max(p.y, o.y + 0.1); fz(0, b); b.y = o.y + 1.1; return 56; },
    /* yakalanma: sevimli geniş plan — Feza da annenin bütün gövdesi de kadrajda; gövdeler arada kalmayan yer bir kez seçilir */
    hapsirik: function (t, p, b) {
      var o = D.oyuncu, r = D.trex, ox = r.x + Math.sin(r.yon) * 1.5, oz = r.z + Math.cos(r.yon) * 1.5, mx = (o.x + ox) / 2, mz = (o.z + oz) / 2;
      /* Feza yuvarlanıp ~9 m öne gider: yer iki an için de açık olmalı; merceğin dibine gövde gelmesin */
      if (t < 0.05 || !HP) { var en = 1e9, ta = r.d > o.d ? -1 : 1; [7, 8.5, 6, 10].forEach(function (dm, i) { [3, 5, 1.5, -3, -5, 0].forEach(function (dd, j) {
        var d = kis(o.d + dd * ta, -6, 6), c = i * 0.1 + j * 0.15; [0, 4.5, 9].forEach(function (il) {
          var m = o.m + il + dm, x = Y.egri(m) + d, k, ex = Y.egri(o.m + il) + o.d; yukC = 3;
          c += kapanma(x, -m, ex, -(o.m + il), 0.6) + kapanma(x, -m, ox, oz - il * 0.3, 0.9);
          for (k = 0; k < ENG.length; k++) { var e = ENG[k]; if (!e.h && Math.hypot(e.x - x, e.z + m) - e.r < 2.5) c += 2; } });
        if (c < en) { en = c; HP = { dm: dm, d: d }; } }); }); }
      nokta(o.m + HP.dm, HP.d, 3.4, p); b.set(mx, o.y + 2.0, mz); return 52; },
    /* yuva: kamera hep sol yanda (d<0), göle ve batan güneşe bakar; Feza ve yuva solda, T. rex sağda */
    /* T. rex gelirken: Feza'nın omzunun ardından — Feza önde boydan (≥ %18), annenin bütün gövdesi karşıda; ikisi de hep kadrajda */
    yuva_varis: function (t, p, b) { var o = D.oyuncu, r = D.trex, k = yk(0, 4, t), rx = r.x + Math.sin(r.yon) * 1.2, rz = r.z + Math.cos(r.yon) * 1.2, ux = rx - o.x, uz = rz - o.z, L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
      var sx = -uz, sz = ux; if (sx > 0) { sx = -sx; sz = -sz; } // hep yolun solundan (göl ve güneş)
      p.set(o.x - ux * (3.9 - k * 0.3) + sx * 2.0, o.y + 1.6, o.z - uz * (3.9 - k * 0.3) + sz * 2.0);
      var fu = Math.hypot(o.x - p.x, o.z - p.z), ru = Math.hypot(rx - p.x, rz - p.z), y0 = Math.atan2(o.x - p.x, o.z - p.z), y1 = y0 + DV.aciFark(y0, Math.atan2(rx - p.x, rz - p.z)) * 0.55;
      var a0 = Math.atan2(o.y - 0.15 - p.y, fu), a1 = Math.atan2(r.y + 5.6 - p.y, ru), e = (a0 + a1) / 2;
      b.set(p.x + Math.sin(y1) * Math.cos(e) * 10, p.y + Math.sin(e) * 10, p.z + Math.cos(y1) * Math.cos(e) * 10); return kis((a1 - a0) * 180 / PI * 1.16, 48, 62); },
    yuva_gerilim: function (t, p, b) { var k = yk(0, 2.3, t); nokta(YF() + 1.1, -3.7 + k * 0.3, 0.95, p); trexBas(T2); fz(0.7, b); b.lerp(T2, 0.42); return 56; },
    /* "Annesiymiş!": önce yavru annesine koşar (geniş), sonra tek kesmeyle Feza'nın sevinçli yüzü (önden, yarım gövde) */
    yuva_kavusma: function (t, p, b) { if (t < YUZ_T) { yuzde = false; return grup(t, p, b, 0.9); }
      if (!yuzde) { yuzde = true; kesB = true; kes(); } var o = D.oyuncu, k = yk(YUZ_T, YUZ_T + 3, t), y = zemin(o), a = o.yon - 0.5, R = 3.0 - 0.3 * k; p.set(o.x + Math.sin(a) * R, y + 0.95, o.z + Math.cos(a) * R); b.set(o.x, y + 0.82, o.z); return 37; },
    /* afiş kareleri: çocuk boyundan, üç çeyrek önden; solda Feza + yavru, sağda annenin yüzü, arkada tam gökkuşağı (dünya: m ileri, d sağa) */
    yuva_oksa: function (t, p, b) { var fov = grup(t, p, b, 0.22, 0.75, 1.5), k = yk(1.5, 4.5, t), o = D.oyuncu; // son 3 sn: yavaşça ~%30 yaklaş — Feza'nın yüzü ve annenin gözü
      if (k > 0) { if (DV.trex && DV.trex.goz) DV.trex.goz(T1); else trexBas(T1); T2.set(o.x, zemin(o) + 0.95, o.z).lerp(T1, 0.3); T2.y = zemin(o) + 0.95; b.lerp(T2, k); }
      return 2 * Math.atan(Math.tan(fov * Math.PI / 360) / (1.12 + 0.3 * k)) * 180 / Math.PI; },
    /* SON KARE, kitap kapağı: ortada Feza ve yavru, annenin kocaman başı yanlarında, solda yumurtadan çıkan kardeşler, arkada gök (üst yıldızlar ve düğmeler yüzleri örtmez) */
    /* 1. bölümün sonu: ikisi göğe bakar, yerden dev gölge geçer */
    gok_golge: function (t, p, b) { nokta(765.1, 0.9, 0, p); p.y = Math.max(yuzeyK(p.x, p.z) + 2.0, D.oyuncu.y + 1.9); var o = D.oyuncu, T = Math.tan(29 * PI / 180), as = DV.ctx.kamera.aspect; trexBas(GR); var ya = Math.atan2(p.x - o.x, p.z - o.z), yt = Math.atan2(p.x - o.x - 5, p.z - o.z), bak = ya + DV.aciFark(ya, yt) * 0.22 + 0.17 /* yanardağ tam görünsün */, pit = Math.atan2(o.y - p.y, uzk(o.x - p.x, o.z - p.z)) + Math.atan(0.84 * T); bak = ya + kis(DV.aciFark(ya, bak), -Math.atan(0.7 * T * as), Math.atan(0.7 * T * as)); /* yuvanın içinden, kıpırdamadan: altta ikisi, üst yarı gök */ if (t < 0.05 || !S3.gg) S3.gg = { b: bak, p: pit }; b.set(p.x - Math.sin(S3.gg.b) * 10, p.y + Math.tan(S3.gg.p) * 10, p.z - Math.cos(S3.gg.b) * 10); return 58; },
    /* yavruyu kucağına alır: yarım gövde yakın */
yuva_kucak: function (t, p, b) { /* açı baştan bir kez seçilir: Feza'nın döneceği yavrunun yanından, annenin burnu ekranda Feza'nın yanında (arkasında değil) */
      var o = D.oyuncu, v = D.yavru, k = yk(0, 1.8, t), y = zemin(o), i; if (t < 0.03 || ykA === null) { var ya_ = uzk(v.x - o.x, v.z - o.z) < 0.25 ? o.yon : Math.atan2(v.x - o.x, v.z - o.z), en = -9; if (DV.trex && DV.trex.burun) DV.trex.burun(GR); else trexBas(GR); var nx = GR.x - o.x, nz = GR.z - o.z, gx = D.trex.x - o.x, gz = D.trex.z - o.z;
        for (i = -8; i < 9; i++) { var a_ = ya_ + i * 0.1, yn = nx * Math.cos(a_) - nz * Math.sin(a_), c = Math.abs(yn) - Math.abs(i) * 0.05 - Math.max(0, nx * Math.sin(a_) + nz * Math.cos(a_)) * 0.6; if (c > en) { en = c; ykA = a_; ykY = gx * Math.cos(a_) - gz * Math.sin(a_) > 0 ? 1 : -1; /* anne ekranın hangi yanında */ } } }
      var R = 3.6 - 0.3 * k, sg = 0.42 * ykY, x = o.x + Math.cos(ykA) * sg, z = o.z - Math.sin(ykA) * sg; p.set(x + Math.sin(ykA) * R, y + 1.05, z + Math.cos(ykA) * R); b.set(x, y + 0.66, z); return 36; },
    /* son kare aynı boydaki Feza'dan başlar, sonra yuvanın içinde geriye süzülüp herkesi açar */
    yuva_son: function (t, p, b) { var k = yk(0, 9, t), u = yk(0.25, 2.6, t), o = D.oyuncu; nokta(764.5 + k * 0.15, -0.2, 2.92 - k * 0.04, p); nokta(770, 3.2, 1.55, b);
      if (u < 1) { if (t < 0.05 || !S3.ys) S3.ys = v3().set(o.x, zemin(o), o.z); var q = S3.ys, dx = p.x - q.x, dz = p.z - q.z, L = uzk(dx, dz) || 1; dx /= L; dz /= L; var sg = 0.42 * ykY /* önceki karede durduğu yerde */; T2.set(q.x + dz * sg, q.y + 0.66, q.z - dx * sg); T1.set(T2.x + dx * 3.3, q.y + 1.25, T2.z + dz * 3.3); p.lerpVectors(T1, p, u); b.lerpVectors(T2, b, u); }
      return 37.2 - k * 0.4; }
  };

  /* ==================== 2. BÖLÜM: "Gökteki Dev Gölge" (yalnız DV.bolum === 2) ====================
     Kovalayan gökte: kamera biraz geride ve alçakta; o kadrajın önündeyse görüş, Feza'nın ayakları altta, onun tepesi üstte kalacak kadar yukarı bakar ve açılır. */
  var B2 = DV.bolum === 2;
  /* yer: d uzaklık, h yükseklik, f görüş açısı, e Feza ekranın ne kadar altında, y yolu izleme (dar yerlerde kamera yolun üstünden gider), a gövdelerden kaçış, od önden uzaklık, oh önden yükseklik, of önden görüş */
  var YER2 = {
    kesif: { d: 4.7, h: 1.9, f: 52, e: 0.44, y: 0, a: 1, od: 6.2, oh: 1.8, of: 46 },
    kovala: { d: 5.0, h: 2.35, f: 54, e: 0.5, y: 0, a: 1, od: 7.2, oh: 1.75, of: 40 },
    agac: { d: 4.9, h: 3.6, f: 49, e: 0.36, y: 0, a: 0, od: 6, oh: 2, of: 50 },
    kopru: { d: 5.0, h: 3.0, f: 57, e: 0.42, y: 1, a: 0, od: 6.8, oh: 1.9, of: 42 },
    nehir: { d: 4.4, h: 2.7, f: 47, e: 0.36, y: 0.5, a: 0, od: 8.2, oh: 1.7, of: 50 },
    magara: { d: 4.1, h: 1.55, f: 60, e: 0.52, y: 1, a: 0, od: 4.2, oh: 1.2, of: 56 },
    ucus: { d: 6.0, h: 2.5, f: 59, e: 0.17, y: 0, a: 0, od: 8.6, oh: 0.6, of: 54 },
    anne: { d: 6.5, h: 3.5, f: 47, e: 0.42, /* kuyruğun üstünden: mercek gövdeye girmez */ y: 0, a: 1, od: 8.4, oh: 1.7, of: 49 }
  };
  var A2 = { d: 4.7, h: 1.9, f: 52, e: 0.44, y: 0, a: 1, od: 5.6, oh: 1.3, of: 48 }, R2 = { dal: 0, dalT: -9, at: 0, atM: -99, pk: 0, pf: 0, pp: 0, yat: 0, dn: 0, hx: 0, yb: 0 };
  function yuzey2(x, z) { if (B3) return yuzey3(x, z); var y = Y.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey || DV.dunya2 && DV.dunya2.yuzey, k = f ? f(x, z) : null, m = -z; if (typeof k === 'number' && isFinite(k)) return Math.max(y, k); if (m > Y.KANYON.m0 && m < Y.KANYON.m1) return Math.max(y, Y.taban(m)); if (m > Y.NEHIR.m0 && m < Y.NEHIR.m1) return Math.max(y, Y.NEHIR.y); return y; }
  function binek2() { return DV.dostlar && DV.dostlar.binek || null; }
  function havada2(o) { return D.mod === 'ucus' || D.mod === 'binek' || o.hal === 'suzul' || o.hal === 'kap' || D.trex.hal === 'kap' || !!binek2(); }
  function yer2() {
    var o = D.oyuncu, b = binek2(), m = o.m; if (D.mod === 'ucus' || o.hal === 'suzul') return YER2.ucus;
    if (b && b.ad === 'anne') return YER2.anne; if (D.mod === 'binek' || b) return m > 700 ? YER2.anne : YER2.nehir;
    if (m > Y.MAGARA.m0 - 5 && m < Y.MAGARA.m1 + 3) return YER2.magara; if (m > 290 && m < 347) return YER2.kopru;
    if (D.mod === 'gizlilik') return YER2.agac; if (D.mod === 'kovalamaca') return YER2.kovala; return YER2.kesif;
  }
  var KP2 = v3();
  /* yanardağ hıçkırınca (durum.bakNokta) kamera Feza'nın çevresinde yumuşakça döner: dağ onun arkasında net ve büyükçe durur */
  function dagYay(ol, yaw) { var n = D.bakNokta, v = ol && n && n.x !== undefined ? 1 : 0; R2.orH = y_(R2.orH || 0, v ? kis(DV.aciFark(yaw, Math.atan2(odak.x - n.x, odak.z - n.z)) + 0.3, -1.45, 1.45) : 0, 2.4); R2.or = y_(R2.or || 0, R2.orH, 2.4); R2.bw = y_(R2.bw || 0, v, 1.8); return R2.or; }
  function rig2Guncelle(dt, sert) {
    var o = D.oyuncu, r = D.trex, i, hav = havada2(o), taban = hav ? o.y : zemin(o), b = binek2(), a;
    /* T. rex sırtında adım sallanması kameraya geçmez: yolun eğimi + çok yavaş izlenen oturma yüksekliği (Feza kadrajda zıplar, görüntü durur) */
    if (b && b.ad === 'anne') { var yer_ = Y.taban(o.m), ot = o.y - yer_; R2.ot = R2.ot === undefined || sert || R2.otT !== 1 ? ot : yaklas(R2.ot, ot, etkin ? 3 : 0.6, dt); R2.otT = 1; taban = yer_ + R2.ot; } else R2.otT = 0;
    if (sert) { od.m = od.sm = o.m; od.d = o.d; od.vm = 0; od.y = taban; R2.dal = R2.at = R2.pk = R2.pf = R2.pp = R2.yat = R2.dn = 0; }
    if (dt > 0) { var v = kis((o.m - od.sm) / dt, -4, 14); od.sm = o.m; od.vm = yaklas(od.vm, v, 4, dt); }
    od.m = yaklas(od.m, o.m + od.vm / 8, 8, dt); if (Math.abs(od.m - o.m) > 6) od.m = o.m;
    od.d = yaklas(od.d, o.d, 4, dt); od.y = yaklas(od.y, taban, hav ? 5 : 6, dt); if (Math.abs(od.y - taban) > 6) od.y = taban;
    odak.set(Y.egri(od.m) + od.d, od.y, -od.m);
    if (Math.abs(Y.egri(o.m) + o.d - o.x) > 1.5) { odak.x = o.x; odak.z = o.z; } // yoldan ayrılmış binek (gökyüzü turu)
    ySert = sert; yDt = dt; var m = od.m, H = yer2(), k_ = H === YER2.ucus || H === YER2.anne ? 1.3 : 1.9;
    for (a in A2) A2[a] = y_(A2[a], H[a], k_);
    /* dalış: gölge önde büyürken yumuşacık genişle (sarsıntı yok) */
    if (R2.dalT > 0) R2.dalT -= dt; R2.dal = y_(R2.dal, R2.dalT > 0 ? 1 : 0, 2.2);
    /* öne geçiş: yol.js ONDEN parçaları. Balık atılınca pterodaktil kapıp yiyene dek bakış yönü değişmez */
    if (R2.at > 0) { R2.at -= dt; if (etkin || !D.kontrol || D.mod === 'gizlilik') R2.at = 0; }
    var kos = D.mod === 'kovalamaca' && !etkin, onde = kos && (R2.at > 0 ? R2.atOn : ondenMi(o.m) && (trexVar() || rig.onT > 0));
    var kl = kos && !sert && (r.hal === 'dal' || r.hal === 'kap'); if (kl) { if (!R2.kl) R2.onS = rig.onT > 0.4; onde = !!R2.onS; } R2.kl = kl; // dalış ve kapma bitmeden yön değişmez: gölge ve pterodaktil gözden kaybolmaz
    rig.onT = sert ? (onde ? 1 : 0) : kis(rig.onT + (onde ? dt / 2.25 /* anne kadraja çabuk girsin; ≤120°/sn */ : -dt / 2.4), 0, 1);
    donusYonu(rig.onT, onde, 5.6);
    var e_ = donE(rig.onT), ayna = Math.cos(PI * e_), yay = Math.sin(PI * e_); DV.kamera.on = e_; DV.kamera.onde = rig.onT > 0.4; /* pterodaktil ve dalış kilidi aynı eşiğe uyar */ DV.kamera.ayna = ayna;
    var dx = Y.egri(m + 13) - Y.egri(m - 3), yaw = Math.atan2(-dx, 16);
    rig.yaw = sert ? yaw : rig.yaw + kis(DV.aciFark(rig.yaw, yaw) * (1 - Math.exp(-2.5 * dt)), -0.43 * dt, 0.43 * dt);
    /* pterodaktil ne yanda, ne kadar önde (kamera yönüne göre) */
    var cyaw = rig.yaw + dYon * PI * e_ + (H === YER2.anne ? -0.5 * yum(0.2, 1, e_) : 0) + dagYay(H === YER2.ucus, rig.yaw), fx = -Math.sin(cyaw), fz = -Math.cos(cyaw), sx = -fz, sz = fx, gor = trexVar() && r.hal !== 'uyu', al = 0, ile = -1, w = 0;
    if (gor) { trexBas(bas); var bx = r.x - rigP.x, bz = r.z - rigP.z; ile = bx * fx + bz * fz; al = Math.atan2(bx * sx + bz * sz, Math.max(0.1, ile)); w = kar(yum(2, 7, ile), yum(0.5, 3.5, ile), R2.uk || 0) * (1 - yum(0.75, 1.15, Math.abs(al))) * (1 - yum(38, 60, ile)) * (1 - yum(11, 15, r.y - o.y)); if (H === YER2.magara) w = 0; } /* çok yukarıda beklerken (mağaranın üstü) kamera tavana dönmesin */
    rig.lat = y_(rig.lat, (H === YER2.agac ? kis(od.d * 1.15, -4, 4) : kis(od.d * 0.42, -2.6, 2.6)) * ayna * (1 - 0.35 * A2.y), H === YER2.agac ? 2.2 : 4); // dev ağaçlarda kamera yolun ortasında: gövde ekranı kaplamaz
    var yk = kar(A2.h, A2.oh, e_) + 0.9 * yay + R2.dal * 0.5, D_ = kar(A2.d, A2.od, e_) * (1 - 0.06 * yay) + R2.dal * 0.9, L = rig.lat, gf = kar(A2.f, A2.of, e_) + R2.dal * 4 + kis((od.vm - 4.5) * 1.1, 0, 4) * (1 - e_), ey = kar(A2.e, H === YER2.anne ? 0.16 : 0.52, e_) * (1 - 0.35 * yay); gf = kar(gf, 47, R2.bw || 0); D_ *= 1 + 0.18 * (R2.bw || 0);
    var ktk = 0; if (e_ > 0.5) for (i = 0; i < KUTUK.length; i++) if (KUTUK[i] > o.m - 0.4 && KUTUK[i] < m + D_ + 3) ktk = 1; R2.kt = y_(R2.kt || 0, ktk, 3); yk += 1.0 * R2.kt * e_; /* önden bakarken aradaki kütüğün üstünden gör */
    R2.kp = y_(R2.kp || 0, H === YER2.kopru ? 1 : 0, 1.6); L -= 0.75 * ayna * R2.kp; // köprünün yanı ve derinlik görünsün
    /* gövdelerden kaç (1. bölümdeki yöntem) */
    if ((rig.say++ % 5) === 0 || sert) {
      var en = 1e9, sec = 0, secU = 1; yukC = yk;
      if (A2.a > 0.5) for (var j = 0; j < KU.length; j++) for (i = 0; i < KY.length; i++) {
        var c = Math.abs(KY[i]) * 0.45 + (1 - KU[j]) * 2.2 + Math.abs(KY[i] - rig.kacH) * 0.25 + Math.abs(KU[j] - rig.kacU) * 1.5;
        for (var k = 0; k < 4 && c < en; k++) { var mm = m + Math.max(0, od.vm) * k * 0.35; c += aday(Y.egri(mm) + od.d, -mm, fx, fz, D_ * KU[j], L - KY[i]) * (1 - k * 0.17); }
        if (c < en) { en = c; sec = KY[i]; secU = KU[j]; }
      }
      rig.kacH = sec; rig.kacU = secU;
    }
    var donus = rig.onT > 0.001 && rig.onT < 0.999; rig.kac = y_(rig.kac, donus ? 0 : rig.kacH * 0.5, 0.9); rig.u = y_(rig.u, donus ? 1 : Math.max(0.75, rig.kacU), 0.9); L -= rig.kac; D_ *= rig.u;
    /* kaplumbağadan inince: mercek onun başının ÖNÜNDE dursun (Feza'ya sokul), koşu başlayınca kendiliğinden açılır */
    var kpb = DV.dostlar && DV.dostlar.kap; if (H === YER2.magara && kpb && kpb.m && m < kpb.m + 14) D_ = kis(m - kpb.m - 3.6, 2.6, D_);
    /* ağaçların arasında ararken tepemizde alçaktan süzülüyorsa geri çekil: başı ve gövdesi kare üstünden kesilmesin */
    var ust = gor && D.mod === 'gizlilik' && H !== YER2.magara && r.y - o.y < 9 && r.m - o.m > -5 && r.m - o.m < 9 ? 1 : 0; R2.uk1 = sert ? 0 : y_(R2.uk1 || 0, ust, 3); R2.uk = sert ? 0 : y_(R2.uk || 0, R2.uk1, 3); D_ += 2.5 * R2.uk;
    var px = odak.x - fx * D_ - sx * L, pz = odak.z - fz * D_ - sz * L;
    /* dar yerde (köprü, mağara, nehir) kamera yolun kendi eğrisi üstünde durur: duvara, ipe girmez */
    var yi = A2.y * ayna * ayna; if (yi > 0.01) { var mc = m - D_ * ayna, dcE = H === YER2.magara ? 0.9 : 2.5, dc = kis(od.d - L * ayna, -dcE, dcE); px = kar(px, Y.egri(mc) + dc, yi); pz = kar(pz, -mc, yi); }
    var px0 = px, pz0 = pz; for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (e.h || Math.abs(e.z - pz) > 6) continue; var ax = px - e.x, az = pz - e.z, u = uzk(ax, az) || 0.01, q = e.r + 0.7; if (u < q) { px = e.x + ax / u * q; pz = e.z + az / u * q; } }
    var iA = H === YER2.anne; R2.qx = iA ? y_(R2.qx || 0, px - px0, 7) : px - px0; R2.qz = iA ? y_(R2.qz || 0, pz - pz0, 7) : pz - pz0; /* T. rex sırtında ağaçtan kaçış yavaş başlar: tek karelik adım olmaz */ R2.ix = y_(R2.ix || 0, R2.qx, 7); R2.iz = y_(R2.iz || 0, R2.qz, 7); px = px0 + R2.ix; pz = pz0 + R2.iz;
    rig.zip = y_(rig.zip, hav ? 0 : kis(o.y - taban, 0, 4), 3.5);
    var eg = hav ? 0 : (Y.taban(m + 8) - Y.taban(m)) / 8; rig.egim = y_(rig.egim, kis(eg, -0.5, 0.35) * (H === YER2.kopru ? 0 : 1), 2.5);
    var hy = od.y + 0.65 + rig.zip * 0.6, cy = od.y + yk + Math.max(0, -rig.egim) * D_ * 0.8 - rig.egim * D_ * 0.35 * e_ + rig.zip * 0.4;
    rigP.set(px, cy, pz); T1.set(odak.x, hy, odak.z);
    var tb = tabanUstu(rigP, T1, 0.75); if (H === YER2.nehir) tb = Math.max(tb, Y.NEHIR.y + 0.9); if (hav && H !== YER2.anne && H !== YER2.nehir) tb = Math.max(cy, Y.yukseklik(px, pz) + 0.9);
    var fazla = Math.max(0, tb - rigP.y); rig.cy = sert ? fazla : yaklas(rig.cy, fazla, fazla > rig.cy ? 9 : 2, dt); rigP.y += rig.cy;
    var mk = -pz; if (mk > Y.MAGARA.m0 - 1 && mk < Y.MAGARA.m1 + 1) rigP.y = Math.min(rigP.y, Y.taban(mk) + Y.MAGARA.r * 0.58); // tavana girme
    /* bakış: Feza altta; pterodaktil önümüzdeyse hem ayakları hem onun tepesi sığacak kadar yukarı dön ve açıl */
    var yatay = Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz), pit = Math.atan2(hy - rigP.y, yatay) + Math.atan(ey * Math.tan(gf * PI / 360)), pf = 0, pp = 0;
    R2.pk = y_(R2.pk, w, 1.8);
    if (w > 0.02 && gor) {
      var hd = Math.max(2, uzk(r.x - rigP.x, r.z - rigP.z)), a0 = Math.atan2(od.y - 0.05 - (H === YER2.anne ? 2.2 * e_ : 0) - rigP.y, yatay), a1 = Math.min(1.0, Math.atan2(Math.max(bas.y + 1.0, r.y + 1.6) - rigP.y, hd)), yf = gf * PI / 360, ist = kis((a1 - a0) / 1.5, yf, 0.58);
      pf = (ist - yf) * 360 / PI; var pt = Math.max(pit, a1 - ist * 0.62); pt = Math.min(pt, a0 + ist * 0.86); pp = pt - pit;
    }
    var pz_ = kos && onde && e_ > 0.8 && r.y - o.y > 4 ? 3.6 : 2; /* döner dönmez bakış gökteki anneye kalkar */ R2.pf = y_(R2.pf, pf * w, pz_); R2.pp = y_(R2.pp, pp * w, pz_);
    var dn = gor && w > 0.02 ? kis(al * 0.4, -0.2, 0.2) * w * (H === YER2.magara ? 0 : 1) : 0; R2.dn = sert ? dn : R2.dn + kis((dn - R2.dn) * (1 - Math.exp(-1.6 * dt)), -0.22 * dt, 0.22 * dt);
    /* yumuşak yatış yalnız süzülürken (en çok 6°) */
    var uc = D.ucus, yt = H === YER2.ucus && uc && typeof uc.yat === 'number' ? kis(uc.yat * 0.22, -0.1, 0.1) : 0; R2.yat = y_(R2.yat, yt, 1.6);
    var bn = D.bakNokta, bY = 0, bP = 0; if (bn && bn.x !== undefined && H === YER2.ucus) { bY = kis(DV.aciFark(cyaw, Math.atan2(rigP.x - bn.x, rigP.z - bn.z)), -0.5, 0.5); bY -= kis(bY, -0.32, 0.32); bP = kis(Math.atan2((bn.y || 0) - rigP.y, uzk(bn.x - rigP.x, bn.z - rigP.z)) - pit - R2.pp - 0.3, 0, 0.12); } R2.bY = y_(R2.bY || 0, bY, 1.8); R2.bP = y_(R2.bP || 0, bP, 1.8);
    /* çocuk yönetirken yanardağın yüzü kadrajda kalsın: ona doğru azıcık dön ve kalk (Feza'nın ayakları altta kalır) */
    var dw = (1 - yum(0.02, 0.35, e_)) * (1 - 0.7 * R2.pk) * (H === YER2.magara ? 0 : 1), dY = 0, dP = 0;
    if (dw > 0.01 && dagVar()) { dagYuz(T2); var y0 = cyaw - R2.dn + R2.bY, p0 = pit + R2.pp + R2.bP, tT = Math.tan((gf + R2.pf) * PI / 360), as_ = DV.ctx.kamera.aspect, day = DV.aciFark(y0, Math.atan2(rigP.x - T2.x, rigP.z - T2.z)), fay = DV.aciFark(y0, Math.atan2(rigP.x - odak.x, rigP.z - odak.z)), l1 = Math.atan(0.74 * tT * as_), l2 = Math.atan(0.5 * tT * as_);
      if (Math.abs(day) < 1.2) { dY = kis(kis(day - kis(day, -l1, l1), Math.min(0, fay - l2), Math.max(0, fay + l2)), -0.4, 0.4); var mp = Math.atan2(T2.y - rigP.y, uzk(T2.x - rigP.x, T2.z - rigP.z)), ap = Math.atan2(od.y - 0.1 - rigP.y, yatay); if (mp < 0.7) dP = kis(mp - Math.atan(0.7 * tT) - p0, 0, Math.max(0, ap + Math.atan(0.9 * tT) - p0)); } }
    R2.dY = y_(R2.dY || 0, dY * dw, 1.4); R2.dP = y_(R2.dP || 0, dP * dw, 1.4); cyaw += R2.dY; pit += R2.dP;
    rigA.yaw = cyaw - R2.dn + R2.bY; rigA.pit = kis(pit + R2.pp + R2.bP, -0.7, 0.62); rigA.fov = (gf + R2.pf) * (DV.ctx.kamera.aspect < 1.2 ? 1.1 : 1);
    /* inişte yumuşacık yaylanma */
    var hava = hav ? 0 : o.y - taban, h2 = Math.min(dt, 0.05); if (!sert && rig.hava > 0.35 && hava < 0.12) rig.yv = -Math.min(1.1, rig.hava * 1.2); rig.hava = hava > 0.12 ? Math.max(hava, rig.hava || 0) : 0;
    rig.yv = (rig.yv || 0) + (-90 * (rig.ye || 0) - 14 * (rig.yv || 0)) * h2; rig.ye = sert ? 0 : kis((rig.ye || 0) + rig.yv * h2, -0.2, 0.1); rigP.y += rig.ye;
    rig.hy = 0;
  }
  if (B2) {
    zemin = function (o) { var y = yuzey2(o.x, o.z); return y > o.y + 3 ? o.y : y; };
    rigGuncelle = rig2Guncelle;
  }

  /* ---- 2. bölüm sahne çekimleri ---- */
  var gozB = 0, kapTut = 0, tutAd = null, ucKes = 0, canT = 0, kesB = false, SI = null, SGN = 0, SGP = [], SGC = v3(), sgR = 8, sgT = -9, sgV = 0, sgO = 0, anY = 0, anT = -9;
  function sgBas() { SGN = 0; }
  function sgEk(x, y, z, r) { var q = SGP[SGN] || (SGP[SGN] = { x: 0, y: 0, z: 0, r: 0 }); SGN++; q.x = x; q.y = y; q.z = z; q.r = r; }
  function sgFeza(r) { var o = D.oyuncu; sgEk(o.x, o.y + 0.7, o.z, r || 0.85); }
  function sgPtero(r) { trexBas(GR); sgEk(GR.x, GR.y + 0.1, GR.z, r || 1.3); }
  function sgYavru(r) { var y = D.yavru; if (y.x || y.z) sgEk(y.x, y.y + 0.35, y.z, r || 0.6); }
  function yolYon() { var m = D.oyuncu.m; return Math.atan2(-(Y.egri(m + 4) - Y.egri(m - 4)), 8); } // yolun ilerisine bakan kamera yönü
  /* verilen noktaları kadraja sığdır: yon = kameranın baktığı yön (yol yönüne göre, + sola), egim = bakış eğimi (+ yukarı). Yumuşatılır. */
  var sgKor = false, sgHiz = 3.2, sgAlt = 0;
  function sigdir(p, b, yon, egim, fov, kx, ky, oy, enAz) {
    var ya = yolYon() + yon, ce = Math.cos(egim), se = Math.sin(egim), fx = -Math.sin(ya) * ce, fy = se, fz = -Math.cos(ya) * ce, rx = Math.cos(ya), rz = -Math.sin(ya), ux = Math.sin(ya) * se, uy = ce, uz = Math.cos(ya) * se;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 0, i, q, A = SGP[0], X, V, Z; if (!SGN) { sgFeza(); A = SGP[0]; }
    if (B3) for (i = SGN - 1; i > 0; i--) if (Math.hypot(SGP[i].x - A.x, SGP[i].z - A.z) > 26) { q = SGP[i]; SGP[i] = SGP[SGN - 1]; SGP[--SGN] = q; } /* yanlış/uzak hedef kadrajı kaçırmasın */
    for (i = 0; i < SGN; i++) { q = SGP[i]; X = (q.x - A.x) * rx + (q.z - A.z) * rz; V = (q.x - A.x) * ux + (q.y - A.y) * uy + (q.z - A.z) * uz; x0 = Math.min(x0, X - q.r); x1 = Math.max(x1, X + q.r); y0 = Math.min(y0, V - q.r); y1 = Math.max(y1, V + q.r); }
    var cx = (x0 + x1) / 2, cv_ = (y0 + y1) / 2, tv = Math.tan(fov * PI / 360), th = tv * DV.ctx.kamera.aspect, R = enAz || 3;
    for (i = 0; i < SGN; i++) { q = SGP[i]; X = (q.x - A.x) * rx + (q.z - A.z) * rz - cx; V = (q.x - A.x) * ux + (q.y - A.y) * uy + (q.z - A.z) * uz - cv_; Z = (q.x - A.x) * fx + (q.y - A.y) * fy + (q.z - A.z) * fz; R = Math.max(R, (Math.abs(X) + q.r) / (th * (kx || 0.84)) - Z, (Math.abs(V) + q.r) / (tv * (ky || 0.8)) - Z); }
    X = A.x + rx * cx + ux * cv_; V = A.y + uy * cv_; Z = A.z + rz * cx + uz * cv_; var dt = D.t - sgT; sgT = D.t;
    if (dt < 0 || dt > 0.25 || cekT < (B3 ? 0.045 : 0.02)) { SGC.set(X, V, Z); sgR = R; } else { var k = 1 - Math.exp(-sgHiz * dt); sgHiz = 3.2; SGC.x += (X - SGC.x) * k; SGC.y += (V - SGC.y) * k; SGC.z += (Z - SGC.z) * k; sgR += (R - sgR) * k; }
    if (sgKor) { /* koşan Feza (ilk nokta) yumuşatma gecikse de kadrajda kalır */
      sgKor = false; X = (A.x - SGC.x) * rx + (A.z - SGC.z) * rz; V = (A.x - SGC.x) * ux + (A.y - SGC.y) * uy + (A.z - SGC.z) * uz; Z = Math.max(2, sgR + (A.x - SGC.x) * fx + (A.y - SGC.y) * fy + (A.z - SGC.z) * fz);
      var lx = Math.max(0.2, th * 0.8 * Z - A.r), lv = Math.max(0.2, tv * 0.8 * Z - A.r); X -= kis(X, -lx, lx); V -= kis(V, -lv, lv); SGC.x += rx * X + ux * V; SGC.y += uy * V; SGC.z += rz * X + uz * V;
    }
    p.set(SGC.x - fx * sgR, SGC.y - fy * sgR, SGC.z - fz * sgR); var ky2 = (oy || 0) * tv * sgR; b.set(SGC.x + ux * ky2, SGC.y + uy * ky2, SGC.z + uz * ky2);
    var alt = yuzey2(p.x, p.z) + 0.45; if (p.y < alt) p.y = alt;
    if (B3) { T1.set(A.x, A.y, A.z); alt = tabanUstu(p, T1, 0.45) - p.y; sgAlt = dt < 0 || dt > 0.25 || cekT < 0.045 ? alt : yaklas(sgAlt, alt, alt > sgAlt ? 6 : 1.5, dt); p.y += sgAlt; } /* araya sırt girmesin */
    return fov;
  }
  function anneTrex(h, v) { var a = DV.dostlar && (DV.dostlar.anne || DV.dostlar.trex), e = SI && SI.anne; if (a && a.bas) { a.bas(v); if (v.x || v.z) return v; } if (a && (a.x || a.z)) return v.set(a.x, a.y + h, a.z);
    if (e && e.x !== undefined) return v.set(e.x, yuzey2(e.x, e.z) + h, e.z); var y = Y.engel('yuva')[D.oyuncu.m > 500 ? 1 : 0]; return v.set(y.x, y.y + h, y.z); }
  /* omuz üstü: Feza önde boydan, ötede H (dünya noktası); ikisi de sığar. geri/yan: Feza'nın arkasında ve sağında, ust: kadrajın tepesi (y) */
  function omuz(p, b, H, geri, yan, yuk, ust, dar) {
    var o = D.oyuncu, ux = H.x - o.x, uz = H.z - o.z, L = uzk(ux, uz) || 1; ux /= L; uz /= L; p.set(o.x - ux * geri + uz * yan, o.y + yuk, o.z - uz * geri - ux * yan); var y0 = yuzey2(p.x, p.z) + 0.4; if (p.y < y0) p.y = y0;
    var fu = uzk(o.x - p.x, o.z - p.z), ru = uzk(H.x - p.x, H.z - p.z), a = Math.atan2(o.x - p.x, o.z - p.z), y1 = a + DV.aciFark(a, Math.atan2(H.x - p.x, H.z - p.z)) * 0.55, a0 = Math.atan2(o.y - 0.2 - p.y, fu), a1 = Math.atan2(ust - p.y, ru), f = kis((a1 - a0) * 1.12, dar || 0.62, 1.16), e = Math.min((a0 + a1) / 2, a0 + f * 0.45);
    b.set(p.x + Math.sin(y1) * Math.cos(e) * 10, p.y + Math.sin(e) * 10, p.z + Math.cos(y1) * Math.cos(e) * 10); return f * 180 / PI;
  }
  var SAHNE2 = {
    /* yuvada vedalaşma: Feza'nın omzunun ardından anne T. rex ve yuva; yavaşça yaklaşır */
veda: function (t, p, b) { var k = yk(0, 7, t); anneTrex(4.6, T1); return omuz(p, b, T1, 3.9 - 0.5 * k, 1.5, 1.35, T1.y + 2.5) - 2 * k; },
    /* üstümüzden gölge geçer: önce yukarıdan çimen ve gölge, sonra bakış göğe kalkar */
    golge_gecis: function (t, p, b) { var o = D.oyuncu, k = yk(1.7, 3.6, t), ya = yolYon(), fx = -Math.sin(ya), fz = -Math.cos(ya); p.set(o.x - fx * kar(6.6, 4.4, k) + fz * 1.6, o.y + kar(6.2, 1.0, k), o.z - fz * kar(6.6, 4.4, k) - fx * 1.6);
      b.set(o.x + fx * kar(2.2, 9, k), o.y + kar(0, 4.3, k), o.z + fz * kar(2.2, 9, k)); return 54 + 4 * k; },
    /* görkemli geliş: Feza önde küçücük, gökte kocaman kanatlar; alçaktan yukarı bakış, onu yumuşakça izler */
    ptero_cikis: function (t, p, b) {
      var o = D.oyuncu, r = D.trex; if (trexVar()) trexBas(GR); else GR.set(o.x + Math.sin(yolYon()) * -18, o.y + 9, o.z - 18); var ux = GR.x - o.x, uz = GR.z - o.z, L = uzk(ux, uz); if (L < 4) { ux = -Math.sin(yolYon()); uz = -Math.cos(yolYon()); } else { ux /= L; uz /= L; }
      var a = Math.atan2(ux, uz), dt = D.t - sgT; sgT = D.t; if (cekT < 0.02 || dt < 0 || dt > 0.25) sgR = a; else sgR += kis(DV.aciFark(sgR, a) * (1 - Math.exp(-2.2 * dt)), -0.9 * dt, 0.9 * dt); ux = Math.sin(sgR); uz = Math.cos(sgR);
      p.set(o.x - ux * 7.6 + uz * 1.7, o.y + 0.8, o.z - uz * 7.6 - ux * 1.7); var y0 = yuzey2(p.x, p.z) + 0.5; if (p.y < y0) p.y = y0;
      var hd = Math.max(3, uzk(GR.x - p.x, GR.z - p.z)), a0 = Math.atan2(o.y - 0.15 - p.y, 7.8), a1 = Math.min(1.02, Math.atan2((trexVar() ? r.y + 2.4 : GR.y) - p.y, hd)), f = kis((a1 - a0) * 1.16, 0.6, 1.14), e = Math.min((a0 + a1) / 2, a0 + f * 0.44);
      b.set(p.x + ux * 10 * Math.cos(e), p.y + 10 * Math.sin(e), p.z + uz * 10 * Math.cos(e)); return f * 180 / PI; },
    /* çantasından tutup kaldırır: ikisi birlikte, yandan üç çeyrek önden */
    kap: function (t, p, b) { var o = D.oyuncu; sgBas(); sgFeza(0.85); sgEk(o.x, yuzey2(o.x, o.z) + 0.3 - 0.35 * yk(1.6, 2.4, t), o.z, 0.35);  /* bırakılınca ineceği yer de hep kadrajda */ if (t < 0.1 && !kapHazir) kapSec(o.m, o.d, o.m + 6, o.d * 0.5); if (trexVar()) sgEk(D.trex.x, D.trex.y + 0.8 - 0.5 * yk(0.2, 1, t), D.trex.z, 2.6 - 1.3 * yk(0.2, 1, t)); /* kapınca Feza'nın yüzüne yaklaş: kanat uçları taşabilir */ return sigdir(p, b, kapYon, 0.02, 46, 0.9, 0.9, 0.02, 4.0); },
    kaplumbaga_bin: function (t, p, b) { var k = yk(0, 2.6, t), C = koltuk(); goreli(C, 5.4 + 1.8 * k, -4.6 + 2.2 * k, 2.3 + 0.8 * k, 1.5 + 2 * k, 0, 0.3, p, b); return 51 + 3 * k; },
    kaplumbaga_in: function (t, p, b) { var K = DV.dostlar && DV.dostlar.kaplumbaga || binek2(); sgBas(); sgFeza(1); if (K && K.x !== undefined && uzk(K.x - D.oyuncu.x, K.z - D.oyuncu.z) < 7) { sgEk(K.x, K.y + 0.5, K.z, 1.5); var ky_ = K.yon || 0; sgEk(K.x + Math.sin(ky_) * 2.2, K.y + 0.9, K.z + Math.cos(ky_) * 2.2, 0.9); } sgKor = true; return sigdir(p, b, PI - 0.7, -0.08, 48, 0.8, 0.76, 0.03, 5.6); },
    /* sırt çantası kıpırdar: arkadan yakın */
    canta_kipir: function (t, p, b) { return cantaKare(t, p, b); },
    /* annenin sırtından yere iniş: yandan, ikisi birlikte */
    zirve_in: function (t, p, b) { sgBas(); sgFeza(0.95); if (trexVar()) sgPtero(1.1); sgKor = true; return sigdir(p, b, -0.95 + 0.12 * yk(0, 3, t), -0.17, 46, 0.84, 0.76, 0.04, 4.8); },
    /* tavandaki delik: alçaktan yukarı; altta Feza, üstte gaga (yoksa deliğin ışığı) */
    gaga1: function (t, p, b) { return gagaKare(t, p, b, 1); },
    gaga2: function (t, p, b) { return gagaKare(t, p, b, -1); },
    /* uçurumdan atlayış: yandan-arkadan, boşluğa açılır */
    yaprak_atla: function (t, p, b) { var k = yk(0.4, 3, t), C = koltuk(); goreli(C, 4.4 + 2.2 * k, -3.4 + 1.6 * k, 1.5 + 0.2 * k, 2 + 3 * k, 0.4, 1.6 - 0.5 * k, p, b); p.y = Math.max(p.y, yuzey2(p.x, p.z) + 0.7); return 52 + 6 * k; },
    yaprak_in: function (t, p, b) { var k = yk(0, 2.4, t); goreli(koltuk(), -6.6 + 0.8 * k, 2.8, 1.3, 0, 0, 1.1 - 0.4 * k, p, b); return 52 - 4 * k; },
    anne_bin: function (t, p, b) { var k = yk(0, 3, t), o = D.oyuncu; sgBas(); sgFeza(1); anneTrex(4.6, T1); var adt = D.t - anT; anT = D.t; anY = adt < 0 || adt > 0.25 ? T1.y : yaklas(anY, T1.y, 0.8, adt); anY = T1.y + kis(anY - T1.y, -0.35, 0.35); T1.y = anY; /* adımlarıyla kadraj oynamasın */ if (uzk(T1.x - o.x, T1.z - o.z) < 11) { sgEk(T1.x, T1.y, T1.z, 1.6); var an = DV.dostlar && DV.dostlar.anne; if (an && an.x !== undefined && typeof an.yon === 'number') { sgEk(an.x + Math.sin(an.yon) * 4.2, an.y + 3.4, an.z + Math.cos(an.yon) * 4.2, 1.1); sgEk(an.x - Math.sin(an.yon) * 2, an.y + 2, an.z - Math.cos(an.yon) * 2, 1); } } sgKor = true;
      /* T. rex Feza ile merceğin arasında 0,25 sn kalırsa öteki yana temiz kesme */
      var aN = DV.dostlar && DV.dostlar.anne; if (t < 0.05 || !AB.yan) { AB.yan = 1; AB.t = 0; AB.son = -9; } if (aN && aN.x !== undefined && typeof aN.yon === 'number') { var kx = K0.x - o.x, kz = K0.z - o.z, kl = uzk(kx, kz) || 1, ka = 0; if (kl > 3 && kl < 25) for (var ki = 1.6; ki < kl; ki += 0.7) if (parcaUzak(o.x + kx / kl * ki, o.z + kz / kl * ki, aN.x + Math.sin(aN.yon) * 4.4, aN.z + Math.cos(aN.yon) * 4.4, aN.x - Math.sin(aN.yon) * 4, aN.z - Math.cos(aN.yon) * 4) < 1.1) ka = 1;
        AB.t = ka ? AB.t + kis(adt, 0, 0.05) : 0; if (AB.t > 0.25 && t - AB.son > 2.5) { AB.yan = -AB.yan; AB.son = t; AB.t = 0; kes(); } }
      var fA = sigdir(p, b, AB.yan * (PI - 1.55 + 0.25 * k), 0.06, 54, 0.82, 0.76, 0.03, 6); p.y = Math.max(p.y, yuzey2(p.x, p.z) + 0.6 + kis((sgR - 7) * 0.4, 0, 2.2)); K0.copy(p); return fA; },
    anne_in: function (t, p, b) { sgBas(); sgFeza(1); anneTrex(4.6, T1); sgEk(T1.x, T1.y, T1.z, 1.6); var an = DV.dostlar && DV.dostlar.anne; if (an && an.x !== undefined && typeof an.yon === 'number') sgEk(an.x + Math.sin(an.yon) * 4.6, an.y + 3.4, an.z + Math.cos(an.yon) * 4.6, 1.3); return sigdir(p, b, PI - 0.8, 0.02, 48, 0.82, 0.74, 0.03, 6); },
    /* zirve: yuva, ay ve Feza; geniş */
    /* baba Feza ile merceğin arasındaysa sahne açılırken açık olan yan seçilir (sahne boyunca değişmez) */
    zirve_varis: function (t, p, b) { if (t < ZV.t && trexVar()) { trexBas(bas); var f_ = D.oyuncu, en_ = -1; for (var i_ = 0; i_ < 4; i_++) { var q_ = [0.38, -0.38, 0.72, -0.72][i_], u_ = 9; for (var j_ = 1; j_ < 11; j_++) u_ = Math.min(u_, govdeUzak(f_.x + Math.sin(yolYon() + q_) * j_ * 1.3, f_.z + Math.cos(yolYon() + q_) * j_ * 1.3)); if (u_ > en_ + 0.6) { en_ = u_; ZV.y = q_; } if (en_ > 2) break; } } ZV.t = t; var k = yk(0, 5, t), o = D.oyuncu, y = Y.engel('yuva')[1]; sgBas(); sgFeza(0.9); sgEk(y.x, y.y + 0.8, y.z, 1.6); if (trexVar() && uzk(D.trex.x - o.x, D.trex.z - o.z) < 26) sgPtero(1.4); return sigdir(p, b, ZV.y * (1 - 0.5 * k), 0.03, 50, 0.82, 0.68, 0.1, 5); },
    /* çanta kıpırdar: Feza'nın omzu ve çantası yakından; minik gaga görünür */
    zirve_canta: function (t, p, b) { var o = D.oyuncu, k = yk(0, 3.5, t), q; if (t < 0.1) canT = 0; if (!canT && t > 0.5 && (D.yavru.x || D.yavru.z) && uzk(D.yavru.x - o.x, D.yavru.z - o.z) > 0.75) canT = t; /* yavru çantadan çıktı: açıl */ q = canT ? yk(0, 1.3, t - canT) : 0; var gn = trexVar() ? yum(1.5, 1.7, DV.ctx.kamera.aspect) : 0; /* geniş ekran: anne pterodaktilin başı da sığsın */ var a = o.yon + PI - 0.75 - 0.12 * k + 0.25 * q + 0.25 * gn * (1 - q), R = 2.7 - 0.35 * k + 2.1 * q + gn * (2.1 - 1.7 * q); p.set(o.x + Math.sin(a) * R, o.y + 1.25, o.z + Math.cos(a) * R); b.set(o.x, o.y + 0.85, o.z); if (D.yavru.hal !== 'canta' && (D.yavru.x || D.yavru.z)) { T1.set(D.yavru.x, D.yavru.y + 0.3, D.yavru.z); b.lerp(T1, 0.5 * q); } if (gn > 0) { trexBas(T2); b.lerp(T2, (0.27 - 0.17 * q) * gn); } return 38 + 4 * q; },
    /* dokunmalı: yavru kanat çırpar; Feza ve yavru yakından */
    zirve_kanat: function (t, p, b) { sgBas(); sgFeza(0.75); sgYavru(0.7); if (trexVar()) sgPtero(0.5); /* anne de arkada görünsün */ return sigdir(p, b, -0.8, -0.05, 46, 0.9, 0.84, 0.02, 4.2); },
    /* ilk uçuş: yavruyu alçaktan izle, altta Feza */
    zirve_ucus: function (t, p, b) { sgBas(); sgFeza(0.8); sgYavru(0.7); if (trexVar()) sgPtero(1.0); return sigdir(p, b, -0.8 + 1.1 * yk(1.2, 5, t), -0.07, 47, 0.84, 0.76, 0.04, 4.6); }, // yavru annesine uçarken Feza'nın arkasından, tek akış
    zirve_kavusma: function (t, p, b) { sgBas(); sgFeza(0.85); sgYavru(0.6); sgPtero(1.5); return sigdir(p, b, 0.75 + 0.1 * Math.sin(t * 0.35), -0.13, 42, 0.84, 0.76, 0.05, 4.6); },
    zirve_oksa: function (t, p, b) { var k = yk(0.8, 4, t), o = D.oyuncu; sgBas(); sgFeza(0.75); if (DV.trex && DV.trex.burun) DV.trex.burun(T1); else trexBas(T1); trexBas(T2); sgEk(T1.x, T1.y, T1.z, 0.5); sgEk(T2.x, T2.y, T2.z, 1.0); return sigdir(p, b, 0.95, -0.03, 41 - 2 * k, 0.86, 0.76, 0.03, 3.6); },
    /* anneyle uçuş: geniş, yavaş yay; ay, gökkuşağı, bulutlar */
    zirve_gokyuzu: function (t, p, b) {
      if (plan(t, trexVar() && D.oyuncu.hal !== 'yok' && t > 3.7 && t < 6.6 ? 1 : 0)) { /* yakın plan: Feza'nın gülen yüzü, önünde annenin başı; onlarla birlikte süzülür */
        var f0 = D.oyuncu, y0 = D.trex.yon, s0 = Math.sin(y0), c0 = Math.cos(y0), k0 = yk(3.7, 6.6, t); p.set(f0.x + s0 * (2.7 - 0.2 * k0) - c0 * 2.9, f0.y + 1.35, f0.z + c0 * (2.7 - 0.2 * k0) + s0 * 2.9); b.set(f0.x + s0 * 1.05, f0.y + 0.6, f0.z + c0 * 1.05); return 50; }
      var o = D.oyuncu, r = D.trex, yon = (trexVar() ? r.yon : o.yon), in_ = yk(5.4, 8, t), a = yon + PI + 0.75 * (1 - 0.85 * in_) * Math.cos(t * 0.38), /* inişte arkadan-yukarıdan: kalkan kanat Feza'yı örtmez */ kalk = 1 - yk(0.6, 3.6, t), R = 7.5 - 0.4 * Math.sin(t * 0.3) + 0.6 * kalk, dt = D.t - sgT; sgT = D.t;
      if (cekT < 0.02 || dt < 0 || dt > 0.25) { sgR = a; SGC.set(o.x, o.y, o.z); } else { sgR += kis(DV.aciFark(sgR, a) * (1 - Math.exp(-2.2 * dt)), -0.85 * dt, 0.85 * dt); /* bakış da saniyede 1 radyan döner: Feza ortada kalır */ SGC.x = o.x; SGC.z = o.z; var sy0 = SGC.y; if (dt > 0) { sgV += ((o.y - sgO) / dt - sgV) * (1 - Math.exp(-1.6 * dt)); sy0 += sgV * dt; sy0 += (o.y - sy0) * (1 - Math.exp(-1.4 * dt)); } SGC.y = o.y + kis(sy0 - o.y, -1.3, 1.3); } sgO = o.y; if (t < 0.03) sgV = 0; /* kanat çırpışı kameraya geçmez, yükseliş geçer */
      p.set(SGC.x + Math.sin(sgR) * R, SGC.y + 1.9 + 0.7 * Math.sin(t * 0.45) + 2.6 * kalk + 2.2 * in_, SGC.z + Math.cos(sgR) * R); var il = 2.0 * yk(3, 6, t) * Math.max(0, Math.cos(DV.aciFark(sgR + PI, yon))); b.set(SGC.x + Math.sin(yon) * il, SGC.y + 0.9, SGC.z + Math.cos(yon) * il); return 52; },
    /* 2. bölümün sonu: Feza ve yavru önde, uzakta hıçkıran yanardağ */
    hik_bak: function (t, p, b) { var o = D.oyuncu, a = 0; if (dagVar()) { dagYeri(T2); a = DV.aciFark(yolYon(), Math.atan2(o.x - T2.x, o.z - T2.z)); } sgBas(); sgFeza(0.8); sgYavru(0.5); return kadraj(p, b, a + 0.22, 1.35, 40, 58, 0.25, 2); },
    /* son kare: kitap kapağı; Feza, yavru ve annesi yan yana, arkada ay */
    zirve_son: function (t, p, b) { var k = yk(0, 9, t); if (t < 0.4) sgT = -9; /* yerine oturana dek yumuşatma yok */ sgBas(); var fz = SI && SI.feza, yz = SI && SI.yavru; if (t < 0.1 && fz && fz.x !== undefined && yz && yz.x !== undefined) { sgEk(fz.x, D.oyuncu.y + 0.7, fz.z, 0.8); sgEk(yz.x, D.oyuncu.y + 0.35, yz.z, 0.6); } else { sgFeza(0.8); sgYavru(0.6); } if (trexVar() || D.trex.hal === 'uyu' || SI && SI.trex) { var q = D.trex, h = SI && SI.trex, hv = h && h.x !== undefined && h.z !== undefined, y0 = hv ? 0.28 : q.yon; if (!hv) h = q; sgEk(h.x + Math.sin(y0) * 1.87, (hv && h.y !== undefined ? h.y + 1.57 : q.y) + 0.7, h.z + Math.cos(y0) * 1.87, 1.0); } /* yatmış başın yeri: kesme karesinde kemikler henüz eski duruşta */ return sigdir(p, b, 0.4 - 0.05 * k, -0.13, 53 - k, 0.84, 0.8, 0.0, 4.4); }
  };
  /* kapma çekimi: Feza'nın taşınacağı yol boyunca ağaç (gövde + taç) girmeyen yanı seç */
  var KAY = [-0.75, 0.75, -1.05, 1.05, -0.45, 0.45, -1.4, 1.4, -0.2, 0.2, -1.9, 1.9, -2.4, 2.4], kapYon = PI - 0.75, kapHazir = false, TAC = 4.2, KR = 10.5;
  function kapBedel(m0, d0, m1, d1, yon) {
    var c = 0, k, i;
    for (k = 0; k < 6; k++) {
      var u = k / 5, m = kar(m0, m1, u), x = Y.egri(m) + kar(d0, d1, u), z = -m, ya = Math.atan2(-(Y.egri(m + 4) - Y.egri(m - 4)), 8) + yon, cx = x + Math.sin(ya) * KR, cz = z + Math.cos(ya) * KR;
      for (i = 0; i < ENG.length; i++) {
        var e = ENG[i]; if (e.h || Math.abs(e.z - z) > KR + 6) continue;
        var q = parcaUzak(e.x, e.z, cx, cz, x, z), t = PT[0]; if (t < 0.995 && q < TAC + e.r) c += (TAC + e.r - q) * (1.6 - t); if (q < e.r + 0.6 && t < 0.97) c += 4;
        if (uzk(e.x - cx, e.z - cz) < 4.2) c += 3;
      }
      c += Math.max(0, Y.yukseklik(cx, cz) - Y.yukseklik(x, z) - 1.5) * 2; // yamacın içine girme
    }
    return c;
  }
  function kapSec(m0, d0, m1, d1) { var en = 1e9; for (var i = 0; i < KAY.length; i++) { var c = kapBedel(m0, d0, m1, d1, PI + KAY[i]) + Math.abs(Math.abs(KAY[i]) - 0.75) * 0.8; if (c < en) { en = c; kapYon = PI + KAY[i]; } } kapHazir = true; return en; }
  var gagT = -9, gagY = 0;
  var cnY = 1; function cantaKare(t, p, b, yan_) { var o = D.oyuncu; if (t < 0.05) cnY = yan_ && o.d > 0.6 ? -1 : 1; /* mağarada duvardan uzak yandan */ var a = yolYon() + cnY * (0.42 - 0.1 * yk(0, 2.4, t)), R = 1.95 - 0.15 * yk(0, 2.4, t); p.set(o.x + Math.sin(a) * R, o.y + 1.12, o.z + Math.cos(a) * R); b.set(o.x, o.y + 0.84, o.z); return 36; }
  var tikT = -9;
  function gagaKare(t, p, b, yan) {
    if (plan(t, D.t - tikT < 1.15 && D.t >= tikT ? 1 : 0)) return cantaKare(t, p, b, 1); /* tıkırtı çantadan geliyor: önce çanta */
    var o = D.oyuncu, k = yk(0, 2, t), mc = o.m - 3.7 + 0.3 * k; p.set(Y.egri(mc) + yan * 1.5 + kis(o.d, -0.9, 0.9) /* Feza kenardan ortaya yürürken mercek mantarlara girmesin */, o.y + 0.7, -mc);
    var hx = o.x, hy = t < 1.2 ? Y.taban(o.m) + 5 : o.y + 2.2, hz = o.z - 2.5; if (DV.trex && DV.trex.burun && trexVar()) { DV.trex.burun(T1); if (Math.abs(T1.z - o.z) < 14 && T1.y > o.y + 1) { hx = T1.x; hy = Math.min(T1.y, o.y + 5.6); hz = T1.z; } }
    var gt = D.t - gagT; gagT = D.t; gagY = gt < 0 || gt > 0.25 || t < 0.03 ? hy : yaklas(gagY, hy, 4, gt); b.set((o.x + hx) / 2, (o.y + 0.1 + gagY) / 2, (o.z + hz) / 2); b.y = Math.min(b.y, p.y + 0.33 * uzk(b.x - p.x, b.z - p.z)); return 68;
  }
  /* zirvede mercek dibindeki çiçekler görünmesin; ama yer kadrajın altından kesilmesin */
  function yakinZ(K) { var h = K.position.y - yuzey2(K.position.x, K.position.z), f = K.fov * PI / 360, a = f - son.pit; return a < 0.05 ? 2.6 : Math.round(kis(0.8 * h / Math.sin(a) * Math.cos(f), 0.3, 2.6) * 10) / 10; }
  function kur2() {
    DV.on('yakalandi', function (v) { if (v && v.ad === 'kap') { var o = D.oyuncu; kapSec(o.m, o.d, v.m1 !== undefined ? v.m1 : o.m + 6, v.d1 !== undefined ? v.d1 : o.d * 0.5); } });
    DV.on('sahneBitti', function (v) { if (v && v.ad === 'kap') kapHazir = false; });
    DV.kamera.kapDene = function (m0, d0, m1, d1) { var c = kapSec(m0, d0, m1, d1), y = kapYon; kapHazir = false; return [y, c, kapBedel(m0, d0, m1, d1, PI - 0.75)]; };
    for (var a in SAHNE2) SAHNE[a] = SAHNE2[a];
    var oto = null;
    DV.on('sahneIstek', function (v) { SI = v; if (v.cekim === undefined && SAHNE2[v.ad] && cek !== v.ad) { DV.kamera.cekim(v.ad, v.gecis || 0); oto = v.ad; } });
    DV.on('kontrol', function () { if (oto && cek === oto) cek = null; oto = null; });
    DV.on('tikTik', function () { tikT = D.t; });
    DV.on('dalis', function (v) { if (v.faz === 'uyari') R2.dalT = 2.6; else if (v.faz === 'in') R2.dalT = Math.max(R2.dalT, 0.9); });
    DV.on('meyveAt', function (v) { if (!etkin && D.kontrol) { R2.at = (v.sure || 1.45) + 2.2; R2.atOn = DV.kamera.onde; } });
  }

  /* ==================== 3. BÖLÜM: "Hıçkıran Yanardağ" (yalnız DV.bolum === 3) ====================
     Kovalayan (baba Stegosaurus) yerde, arkada. Çocuk yönetirken kamera Feza'nın arkasında, ileride hep yanardağ; ONDEN parçalarında ve kaydırağın bir bölümünde önden: baba bütün gövdesiyle arkada. */
  var B3 = DV.bolum === 3;
  /* d uzaklık, h yükseklik, f görüş, e Feza'nın ekranda ne kadar altta olduğu, y yolun eğrisini izleme, a gövdelerden kaçış; o… önden bakışın aynıları */
  var YER3 = {
    kesif: { d: 4.8, h: 1.95, f: 52, e: 0.44, y: 0, a: 1, od: 7.2, oh: 2.7, of: 44, oe: 0.44 },
    kovala: { d: 4.5, h: 2.1, f: 52, e: 0.42, y: 0, a: 1, od: 7.6, oh: 2.8, of: 43, oe: 0.46 },
    gayzer: { d: 4.9, h: 2.3, f: 54, e: 0.47, y: 0.3, a: 0, od: 5.9, oh: 2.4, of: 44, oe: 0.46 },
    davul: { d: 7.6, h: 3.6, f: 56, e: 0.5, y: 0, a: 0, od: 6.6, oh: 2, of: 46, oe: 0.46 },
    kor: { d: 5.2, h: 2.5, f: 54, e: 0.34, y: 0.4, a: 0, od: 6.2, oh: 2, of: 48, oe: 0.44 },
    kopru: { d: 4.8, h: 2.7, f: 54, e: 0.3, y: 0, a: 0, od: 6.2, oh: 2, of: 48, oe: 0.44 }, // babanın sırtından geçerken yukarıdan: plakaların üstünden, gövdesinin dışından
    kayma: { d: 4.2, h: 2.0, f: 59, e: 0.44, y: 0.35, a: 0, od: 5.6, oh: 1.7, of: 49, oe: 0.44 },
    baba: { d: 4.7, h: 2.4, f: 56, e: 0.36, y: 0, a: 1, od: 9.8, oh: 1.6, of: 50, oe: 0.2 },
    zirve: { d: 6.4, h: 2.4, f: 56, e: 0.42, y: 0, a: 0, od: 6.2, oh: 2, of: 46, oe: 0.44 }
  };
  var ONDE3 = [[488, 510]]; // kara kum kaydırağında önden bakış: arkada kayan baba
  var A3 = { d: 4.8, h: 1.95, f: 52, e: 0.44, y: 0, a: 1, od: 6.2, oh: 1.9, of: 46, oe: 0.44 }, R3 = { ust: 0, hik: 0, hikT: 0, hikN: 0, ot: 0, otV: 0 };
  function yuzey3(x, z) { var y = Y.yukseklik(x, z), f = DV.dunya3 && DV.dunya3.yuzey, k = f ? f(x, z) : null; if (!(typeof k === 'number' && isFinite(k)) && DV.dekor && DV.dekor.yuzey) k = DV.dekor.yuzey(x, z); return typeof k === 'number' && isFinite(k) && k > y ? k : y; }
  function yer3() {
    var b = binek2(), m = D.oyuncu.m; if (b) return YER3.baba; if (D.an === 'zirve3') return YER3.zirve; if (D.mod === 'kayma' || D.an === 'karakum') return YER3.kayma;
    if (D.an === 'davul') return m > 305 && m < 322 ? YER3.davul : YER3.kesif; if (D.an === 'gayzer') return YER3.gayzer; if (D.an === 'kor') return D.kor === 'kopru' ? YER3.kopru : m > 612 ? YER3.kor : YER3.kesif;
    return D.mod === 'kovalamaca' ? YER3.kovala : YER3.kesif;
  }
  /* yanardağın zirvesi (dünya) */
  function dagYeri(v) { var q = DV.yanardag; if (q && q.agiz) { q.agiz(v); if (isFinite(v.x) && isFinite(v.y) && (v.x || v.z)) return v; } var d = DV.dunya3 && DV.dunya3.dag, t = d && (d.tepe || d.zirve); if (t && isFinite(t.x) && isFinite(t.y)) return v.set(t.x, t.y, t.z); var K = Y.KRATER; return v.set(Y.egri(K.m), D.oyuncu.m > 640 ? 84 : 130, -K.m); }
  function dagYuz(v) { var q = DV.yanardag; if (q && q.goz) { q.goz(v); if (isFinite(v.x) && isFinite(v.y) && (v.x || v.z)) return v; } return dagYeri(v); }
  function onde3(m) { var i, L; if (R3.onS > 0 && D.mod === 'kovalamaca') return true; if (m >= 413.5 && m < 442.5 && D.eslik && D.mod === 'kovalamaca') return true; /* baba durup izi koklar */ if (D.mod === 'kayma') { for (i = 0; i < ONDE3.length; i++) if (m >= ONDE3[i][0] && m < ONDE3[i][1]) return true; return false; } L = Y.ONDEN; for (i = 0; i < L.length; i++) if (L[i][0] !== 384 /* yamaçta dağ kadrajda kalsın */ && m >= L[i][0] && m < L[i][1]) return true; return false; }
  /* beş taş tam sığar; geriden uzun mercek: taşların üstündeki Feza da, baba da, dağ da büyük kalır. Yer taşların kendi yerinden hesaplanır */
  var ZV = { t: 1e9, y: 0.38 }, AB = { yan: 1, t: 0, son: -9 }, K0 = new THREE.Vector3(); var DVK = null; function davulKare(p, b) {
    if (!DVK) { DVK = { m: 1e9, w: 0 }; Y.engel('davul').forEach(function (e) { DVK.m = Math.min(DVK.m, e.m); DVK.w = Math.max(DVK.w, Math.abs(e.d) + (e.r || 1.35)); }); }
    /* uzaktan, uzun mercekle: arka taştaki Feza da büyük; kenar taşların yalnız dış kıyısı taşar */
    var D_ = 15, h = 3.3, t = (DVK.w - 0.5) / (D_ * 0.97 * Math.min(2.1, DV.ctx.kamera.aspect)), al = -Math.atan(h / (D_ - 1.6)) + Math.atan(0.95 * t);
    nokta(DVK.m - D_, 0.1, h, p); p.x = Y.egri(DVK.m); p.y = Y.taban(DVK.m) + h; b.set(p.x, p.y + Math.tan(al) * 10, p.z - 10); return Math.atan(t) * 360 / PI;
  }
  var VADI = 0.42; var BURUN3 = 4.4; // babanın gövde ortasından burnunun ucuna
  function rig3Guncelle(dt, sert) {
    var o = D.oyuncu, r = D.trex, i, a, b = binek2(), H = yer3(), uc = o.hal === 'gayzer', taban = zemin(o);
    /* baba sırtında: yolun eğimi + yavaş izlenen oturma yüksekliği (adım sallanması kameraya geçmez) */
    if (b) { var yer_ = Y.taban(o.m), ot = o.y - yer_; R3.ot = sert || R3.otV !== 1 ? ot : yaklas(R3.ot, ot, etkin ? 3 : 0.7, dt); R3.otV = 1; taban = yer_ + R3.ot; } else R3.otV = 0;
    /* fışkıran suyun tepesinde: kamera yükselişi Feza'yla birlikte, biraz gecikerek izler */
    ySert = sert; yDt = dt; R3.uc = y_(R3.uc || 0, uc ? 1 : 0, 2.6); if (sert) R3.uc = 0; if (uc) taban = Math.max(taban, o.y - 0.35);
    if (sert) { od.m = od.sm = o.m; od.d = o.d; od.vm = 0; od.y = taban; R3.ust = R3.hik = 0; }
    if (dt > 0) { var v = kis((o.m - od.sm) / dt, -4, 14); od.sm = o.m; od.vm = yaklas(od.vm, v, 4, dt); }
    od.m = yaklas(od.m, o.m + od.vm / 8, 8, dt); if (Math.abs(od.m - o.m) > 6) od.m = o.m;
    od.d = yaklas(od.d, o.d, 4, dt); od.y = yaklas(od.y, taban, D.mod === 'kayma' ? 24 : R3.uc > 0.05 ? (taban < od.y ? 9 : 3.4) : 6, dt); if (Math.abs(od.y - taban) > 7) od.y = taban; if (!b && R3.uc > 0.01 && od.y > o.y + 0.7) od.y = o.y + 0.7; /* inerken Feza alt kenardan taşmasın */
    odak.set(Y.egri(od.m) + od.d, od.y, -od.m); if (Math.abs(Y.egri(o.m) + o.d - o.x) > 1.5) { odak.x = o.x; odak.z = o.z; }
    var m = od.m; for (a in A3) A3[a] = y_(A3[a], H[a], 1.8);
    /* baba dost: davuldan sonraki ilk iki saniyede ve yamaçta kuyruğuyla yaprak yağdırırken kamera önde, ikisi birlikte */
    if (!!D.eslik !== !!R3.es) { R3.es = !!D.eslik; if (R3.es && D.kontrol && o.m < 345) R3.onS = 2.3; } if (R3.onB > 0 && (R3.onB -= dt) <= 0) R3.onS = 4.6; if (R3.onS > 0) R3.onS -= dt; if (!D.eslik) R3.onS = R3.onB = 0;
    var kos = (D.mod === 'kovalamaca' || D.mod === 'kayma') && !etkin && !b, onde = kos && onde3(o.m) && (trexVar() || rig.onT > 0);
    /* yaprağı kapınca kısa önden bakış: yüzünü ve plaka dalgasını gör (önden parçaya yakınsa yok; en çok 3) */
    if (R3.kapM !== undefined && o.m < R3.kapM - 30) { R3.kapN = 0; R3.kap = 0; R3.kapM = undefined; }
    var yiyor = r.hal === 'ye'; if (yiyor && !R3.yedi && kos && D.mod === 'kovalamaca' && D.an !== 'gayzer' && o.hal !== 'gayzer' && rig.onT < 0.001 && (R3.kapN || 0) < 0 /* 3. bölümde kapalı: dağ kadrajda kalsın, kamera sık dönmesin; yüzü köşe penceresinde */ && !onde3(o.m + 16) && r.mesafe < 22) { R3.kap = 3; R3.kapN = (R3.kapN || 0) + 1; R3.kapM = o.m; } R3.yedi = yiyor;
    if (R3.kap > 0) { R3.kap -= dt; if (!kos) R3.kap = 0; else onde = true; }
    if (kos && !onde && rig.onT > 0.99 && D.mod === 'kovalamaca' && onde3(o.m + 15)) onde = true; // hemen ardından yine önden parça geliyorsa dönüp geri dönme
    if (uc && kos && !onde && rig.onT > 0.99 && o.m < 276) onde = true; /* fışkıran suda uçarken dönme: Feza ile baba yan yana, yüzler açık; konunca döner */
    var esK = !!D.eslik && !b && !sert && (onde ? rig.onT < 0.001 : rig.onT > 0.999); if (esK) kes(); /* baba Feza'nın dibindeyken kamera onun içinden dolanmasın: temiz kesme */
    rig.onT = sert || esK ? (onde ? 1 : 0) : kis(rig.onT + (onde ? dt : -dt) / 2.4, 0, 1); donusYonu(rig.onT, onde, 5.6);
    var e_ = donE(rig.onT), ayna = Math.cos(PI * e_), yay = Math.sin(PI * e_); DV.kamera.on = e_; DV.kamera.onde = onde; DV.kamera.ayna = ayna;
    var dx = Y.egri(m + 13) - Y.egri(m - 3), yaw = Math.atan2(-dx, 16); if (H === YER3.davul || D.an === 'zirve3') yaw = 0;
    rig.yaw = sert ? yaw : rig.yaw + kis(DV.aciFark(rig.yaw, yaw) * (1 - Math.exp(-2.5 * dt)), -0.43 * dt, 0.43 * dt);
    /* baba sırtında: kamera hafif soldan-arkadan (Feza ve yavru plakaların ardında kalmaz); sırtın ortasında vadi ve gün batımı için biraz daha yandan */
    /* yuvarlanan taşlar: kuyruk ve taşlar sığacak kadar geri-yukarı açıl, savurduktan 1,6 sn sonra dön */
    var tg = 0, YL = b && DV.dunya3 && DV.dunya3.yiginlar; if (YL) for (i = 0; i < YL.length; i++) if (YL[i].hal === 'gel' || YL[i].hal === 'bekle' && YL[i].m - o.m < (i ? 31 : 24) /* iki öbek arasında arkaya dönüp gelmesin: babanın başı kadrajda kalsın */ && YL[i].m - o.m > 0) { tg = 1; } else if (YL[i].hal === 'uc' && Math.abs(YL[i].m - o.m) < 30) { if (R3.uci !== i) { R3.uci = i; R3.uct = 1.9; } } R3.uct = Math.max(0, (R3.uct || 0) - dt); if (!b) R3.uci = -1; R3.tas = y_(R3.tas || 0, tg || R3.uct > 0 ? 1 : 0, 1.7);
    /* taş gelirken kamera vadi yanına süzülür: taşlar yamaçtan iner, babanın kuyruğu savurur; aralarda hafif sağ arkadan (yeniden dönüş kısa) */
    R3.syH = y_(R3.syH || 0, b ? kar((m < 684 ? 0.8 : -0.25 /* dağın dibine dek aynı yan: minik Feza'nın arkasında kalmaz */) * (1 - 0.6 * yum(790, 808, m)), -1.2, tg || R3.uct > 0 ? 1 : 0) : H === YER3.kopru ? 0.75 : 0, 2.3); var sy0 = R3.sy || 0; R3.sy = y_(sy0, R3.syH, 2.3); if (b && !sert) R3.sy = kis(R3.sy, sy0 - 0.33 * dt, sy0 + 0.33 * dt); /* bakış yetişsin: baba kadrajdan kaymaz */
    if (b) { ayna = Math.cos(R3.sy); DV.kamera.ayna = ayna; ayna = Math.max(0, ayna); }
    /* "Ne kadar yükseğe çıktık": önden bakış vadiye döner; mercek yamaç yanına geçer, vadi kadrajın yarısını kaplar */
    var vad = onde && D.eslik && !b && o.m > 404 && o.m < 443 ? 1 : 0; R3.vad = esK ? vad : y_(R3.vad || 0, vad, 1.2);
    var cyaw = rig.yaw - R3.sy + dYon * PI * e_ - VADI * R3.vad, fx = -Math.sin(cyaw), fz = -Math.cos(cyaw), sx = -fz, sz = fx, gor = trexVar() && r.hal !== 'uyu';
    rig.lat = y_(rig.lat, H === YER3.davul ? od.d * 0.72 : kis(od.d * 0.42, -2.6, 2.6) * ayna * (1 - 0.3 * A3.y), H === YER3.davul ? 1.6 : 4);
    var yk_ = kar(A3.h, A3.oh, e_) + 0.9 * yay + 0.5 * R3.uc, D_ = kar(A3.d, A3.od, e_) * (1 - 0.06 * yay) + 0.35 * R3.uc, L = rig.lat, gf = kar(A3.f, A3.of, e_) + kis((od.vm - 4.5) * 1.1, 0, D.mod === 'kayma' ? 8 : 4) * (1 - e_), ey = kar(A3.e, A3.oe, e_) * (1 - 0.35 * yay);
    var bz = H === YER3.kayma && !b ? yum(526, 536, m) * (1 - yum(546, 558, m)) : 0; if (bz > 0) { D_ *= 1 + 0.08 * bz; gf = kar(gf, 45, bz); } /* kara kumda bir an uzun mercek: dağ karşıda kocaman, Feza aynı boyda */
    if (R3.tas > 0.002) { D_ = kar(D_, 8.3, R3.tas); yk_ = kar(yk_, 2.3, R3.tas); gf = kar(gf, 44, R3.tas); ey = kar(ey, -0.2, R3.tas); } if (b) yk_ += 0.8 * yum(752, 770, m) - 1.0 * yum(800, 814, m); /* dağın dibinde alçal: gözler ve Feza birlikte sığsın */
    var ktk = 0; if (e_ > 0.5) for (i = 0; i < KUTUK.length; i++) if (KUTUK[i] > o.m - 0.4 && KUTUK[i] < m + D_ + 3) ktk = 1; R3.kt = y_(R3.kt || 0, ktk, 3); yk_ += 1.0 * R3.kt * e_;
    if ((rig.say++ % 5) === 0 || sert) {
      var en = 1e9, sec = 0, secU = 1; yukC = yk_;
      if (A3.a > 0.5) for (var j = 0; j < KU.length; j++) for (i = 0; i < KY.length; i++) {
        var c = Math.abs(KY[i]) * 0.45 + (1 - KU[j]) * 2.2 + Math.abs(KY[i] - rig.kacH) * 0.25 + Math.abs(KU[j] - rig.kacU) * 1.5;
        for (var k = 0; k < 4 && c < en; k++) { var mm = m + Math.max(0, od.vm) * k * 0.35; c += aday(Y.egri(mm) + od.d, -mm, fx, fz, D_ * KU[j], L - KY[i]) * (1 - k * 0.17); }
        if (c < en) { en = c; sec = KY[i]; secU = KU[j]; }
      }
      rig.kacH = sec; rig.kacU = secU;
    }
    var donus = rig.onT > 0.001 && rig.onT < 0.999; rig.kac = y_(rig.kac, donus ? 0 : rig.kacH * 0.5, 0.9); rig.u = y_(rig.u, donus ? 1 : Math.max(0.75, rig.kacU), 0.9); L -= rig.kac; D_ *= rig.u;
    D_ = yayDar(D_, L, cyaw, dYon * (onde ? 1 : -1), yk_, dt, sert);
    sokul(kos && D.mod === 'kovalamaca' && trexVar(), D_, L, fx, fz, sx, sz, dt, sert || esK); gf += 14 * (1 - rig.sk); D_ *= rig.sk; L = L * kar(0.4, 1, rig.sk) + rig.skL; // baba merceğe gelince gizlenmez, kamera araya sokulur
    var px = odak.x - fx * D_ - sx * L, pz = odak.z - fz * D_ - sz * L;
    var yi = A3.y * ayna * ayna; if (yi > 0.01) { var mc = m - D_ * ayna, dc = kis(od.d - L * ayna, -2.8, 2.8); px = kar(px, Y.egri(mc) + dc, yi); pz = kar(pz, -mc, yi); }
    var px0 = px, pz0 = pz; for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (e.h || Math.abs(e.z - pz) > 6) continue; var ax = px - e.x, az = pz - e.z, u = uzk(ax, az) || 0.01, q = e.r + 0.7; if (u < q) { px = e.x + ax / u * q; pz = e.z + az / u * q; } }
    if (D.eslik && trexVar() && !b) { /* baba yanında koşarken mercek gövdesine girmez: Feza'nın yanında kalır */
      var bo = (px - r.x) * Math.sin(r.yon) + (pz - r.z) * Math.cos(r.yon), by_ = (px - r.x) * sx + (pz - r.z) * sz, fy_ = (odak.x - r.x) * sx + (odak.z - r.z) * sz, sg = fy_ >= 0 ? 1 : -1, bw = 2.9 * yum(-9.5, -6.5, bo) * (1 - yum(5.5, 8, bo)); if (by_ * sg < bw) { px += sx * (sg * bw - by_); pz += sz * (sg * bw - by_); } }
    R3.qx = y_(R3.qx || 0, px - px0, 7); R3.qz = y_(R3.qz || 0, pz - pz0, 7); R3.ix = y_(R3.ix || 0, R3.qx, 7); R3.iz = y_(R3.iz || 0, R3.qz, 7); px = px0 + R3.ix; pz = pz0 + R3.iz;
    rig.zip = y_(rig.zip, uc || b ? 0 : kis(o.y - taban, 0, 4), 3.5);
    rig.egim = y_(rig.egim, kis((Y.taban(m + 8) - Y.taban(m)) / 8, -0.5, 0.35), 2.5);
    var hy = od.y + 0.65 + rig.zip * 0.6, cy = od.y + yk_ + Math.max(0, -rig.egim) * D_ * 0.85 * (1 - e_) - rig.egim * D_ * 0.3 * e_ + rig.zip * 0.4 - Math.max(0, rig.egim) * D_ * 0.25 * (1 - e_);
    rigP.set(px, cy, pz); T1.set(odak.x, hy, odak.z);
    var tb = tabanUstu(rigP, T1, 0.8); if (b) tb = Math.max(cy, Y.yukseklik(px, pz) + 0.9); var fazla = Math.max(0, tb - rigP.y); rig.cy = sert ? fazla : yaklas(rig.cy, fazla, fazla > rig.cy ? 9 : 2, dt); rigP.y += rig.cy;
    var yatay = Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz), pit = Math.atan2(hy - rigP.y, yatay) + Math.atan(ey * Math.tan(gf * PI / 360)), pf = 0, pp = 0, dn = 0;
    /* önden: Feza'nın ayakları altta, babanın plakaları tepedeki çubuğun altında kalsın; bakış azıcık ona döner */
    var w = gor && e_ > 0.5 ? yum(0.55, 1, e_) : 0;
    if (w > 0) {
      var hd = Math.max(4, uzk(r.x - rigP.x, r.z - rigP.z) - 1), a0 = Math.atan2(od.y - 0.15 - rigP.y, yatay), a1 = Math.min(0.9, Math.atan2(r.y + 4.3 - rigP.y, hd)), yf = gf * PI / 360, ist = kis((a1 - a0) / 1.62, yf, 0.56);
      pf = (ist - yf) * 360 / PI; var pt = Math.max(pit, a1 - ist * 0.7); pt = Math.min(pt, a0 + ist * 0.9); pp = pt - pit;
      dn = kis((DV.aciFark(cyaw, Math.atan2(rigP.x - r.x, rigP.z - r.z)) + DV.aciFark(cyaw, Math.atan2(rigP.x - odak.x, rigP.z - odak.z))) * 0.5, -0.22, 0.22) * w;
    }
    R3.pf = y_(R3.pf || 0, pf * w, 2.2); R3.pp = y_(R3.pp || 0, pp * w, 2.2); R3.dn = y_(R3.dn || 0, dn, 1.8);
    /* hıçkırıkta (ilk ikisi) bakış yanardağa yumuşakça kalkar; Feza kadrajın altında kalır */
    if (R3.hikT > 0) R3.hikT -= dt; R3.hik = y_(R3.hik, R3.hikT > 0 && e_ < 0.01 && !etkin ? 0.35 : 0, R3.hikT > 0 ? 2.4 : 1.6);
    if (R3.hik > 0.003) { dagYeri(T2); var dy_ = kis(DV.aciFark(cyaw, Math.atan2(rigP.x - T2.x, rigP.z - T2.z)), -0.3, 0.3), dp = Math.atan2(T2.y - rigP.y, uzk(T2.x - rigP.x, T2.z - rigP.z)); cyaw += dy_ * 0.6 * R3.hik; pit += kis(dp - 0.1 - pit, 0, 0.16) * R3.hik; }
    /* çocuk yönetirken yanardağın yüzü hep kadrajda: bakış ona doğru azıcık döner ve kalkar, gerekirse görüş açılır; Feza'nın ayakları altta kalır */
    var dw = (1 - yum(0.02, 0.35, e_)) * (1 - R3.tas), dY = 0, dP = 0, dF = 0;
    if (dw > 0) { dagYeri(T2); var yL = uzk(T2.x - rigP.x, T2.z - rigP.z), yY = T2.y; if (yL < 150) { dagYuz(T1); T2.y = kar(T1.y + 4, yY, Math.max(yum(95, 150, yL), b ? 0.8 * yum(785, 800, m) : 0)); } /* dibindeyken ağzı değil yüzü */ var tT = Math.tan(gf * PI / 360), as_ = DV.ctx.kamera.aspect, day = DV.aciFark(cyaw, Math.atan2(rigP.x - T2.x, rigP.z - T2.z)), fay = DV.aciFark(cyaw, Math.atan2(rigP.x - odak.x, rigP.z - odak.z)), l1 = Math.atan(0.58 * tT * as_), l2 = Math.atan((b ? 0.44 : H === YER3.kopru ? 0.55 : 0.5) * tT * as_), alt_ = b ? 0.72 + 0.1 * yum(785, 800, m) : H === YER3.kopru ? 0.72 : 0.9, ust_ = b ? 0.58 : 0.66 /* tepe ve gözler üst çubuğun altında kalsın */; // alt_: Feza'nın ayağı ekranın ne kadar altına inebilir
      if (Math.abs(day) < 1.5) { dY = kis(day - kis(day, -l1, l1), Math.min(0, fay - l2), Math.max(0, fay + l2)); var mp = Math.atan2(T2.y - rigP.y, uzk(T2.x - rigP.x, T2.z - rigP.z) * Math.cos(kis(day - dY, -1, 1))) + 0.02 /* yana kaydıkça ekranda yükselir */, ap = Math.atan2(od.y - 0.1 - rigP.y, yatay), lo_ = tT, hi_ = Math.tan((b ? 32.5 + 6.5 * yum(785, 800, m) : 34) * PI / 180), j_;
        if (Math.atan(ust_ * lo_) + Math.atan(alt_ * lo_) < mp - ap) { for (j_ = 0; j_ < 10; j_++) { var md_ = (lo_ + hi_) / 2; if (Math.atan(ust_ * md_) + Math.atan(alt_ * md_) < mp - ap) lo_ = md_; else hi_ = md_; } dF = Math.atan(hi_) * 360 / PI - gf; tT = hi_; }
        dP = kis(mp - Math.atan(ust_ * tT) - pit, 0, Math.max(0, ap + Math.atan(alt_ * tT) - pit)); } }
    R3.dY = y_(R3.dY || 0, dY * dw, 1.6); R3.dP = y_(R3.dP || 0, dP * dw, 1.6); R3.dF = y_(R3.dF || 0, dF * dw, 1.6); cyaw += R3.dY; pit += R3.dP; gf += R3.dF;
    /* davul oyunu: sabit kare; beş taş, Feza, ötede baba ve yanardağ hep birlikte (dokunurken hiçbir şey kaymaz) */
    R3.dk = y_(R3.dk || 0, D.davul && D.davul.acik && !etkin ? 1 : 0, 1.8); if (R3.dk > 0.9992 && D.davul.acik) R3.dk = 1;
    if (R3.dk > 0.003) { var df_ = davulKare(T1, T2), q_ = yum(0, 1, R3.dk); rigP.lerp(T1, q_); cyaw += DV.aciFark(cyaw, Math.atan2(T1.x - T2.x, T1.z - T2.z)) * q_; pit = kar(pit, Math.atan2(T2.y - T1.y, uzk(T2.x - T1.x, T2.z - T1.z)), q_); gf = kar(gf, df_, q_); }
    if (R3.tas > 0.002) { /* bakış sola en çok 0,26 döner; babanın burnu sağ kenardan taşacaksa daha az */
      var bx_ = r.x + Math.sin(r.yon) * BURUN3, bz_ = r.z + Math.cos(r.yon) * BURUN3, tk_ = Math.atan(0.84 * Math.tan((gf + R3.pf) * PI / 360) * DV.ctx.kamera.aspect) + DV.aciFark(cyaw, Math.atan2(rigP.x - bx_, rigP.z - bz_)); R3.by = y_(R3.by === undefined ? 0.26 : R3.by, kis(tk_, -0.15, 0.26), 2.2); } else R3.by = 0.26;
    rigA.yaw = cyaw + R3.dn + R3.by * (R3.tas || 0); rigA.pit = kis(pit + R3.pp, -0.7, 0.5); rigA.fov = (gf + R3.pf) * (DV.ctx.kamera.aspect < 1.2 ? 1.1 : 1);
    var hava = b || uc ? 0 : o.y - taban, h2 = Math.min(dt, 0.05); if (!sert && rig.hava > 0.35 && hava < 0.12 && D.mod !== 'kayma') rig.yv = -Math.min(1.1, rig.hava * 1.2); rig.hava = hava > 0.12 ? Math.max(hava, rig.hava || 0) : 0;
    rig.yv = (rig.yv || 0) + (-90 * (rig.ye || 0) - 14 * (rig.yv || 0)) * h2; rig.ye = sert ? 0 : kis((rig.ye || 0) + rig.yv * h2, -0.2, 0.1); rigP.y += rig.ye;
    rig.hy = 0;
    /* "Biraz üzgün": baba miniğini özlerken uzun mercekle ikisinin yüzü; Feza önde bir yanda, babanın başı arkasında büyük. Girişi ve çıkışı temiz kesme */
    var uz = !b && !etkin && e_ > 0.99 && onde && D.eslik && r.hal === 'kokla' && o.m > 433.6 && o.m < 442.5 && o.m - r.m > 5.5 && o.m - r.m < 22;
    if (uz) {
      var ux = -Math.sin(rig.yaw), uz_ = -Math.cos(rig.yaw), hx_ = r.x + Math.sin(r.yon) * 3.4 - odak.x, hz_ = r.z + Math.cos(r.yon) * 3.4 - odak.z, dB = 6 - (hx_ * ux + hz_ * uz_), bl = hx_ * -uz_ + hz_ * ux, q1 = 1 / 6 - 1 / dB, c1 = -(0.2 + bl / dB) / q1, c2 = (0.2 - bl / dB) / q1, yz1 = Math.abs(DV.aciFark(r.yon, Math.atan2(ux * dB - uz_ * (c1 - bl), uz_ * dB + ux * (c1 - bl)))), yz2 = Math.abs(DV.aciFark(r.yon, Math.atan2(ux * dB - uz_ * (c2 - bl), uz_ * dB + ux * (c2 - bl))));
      if (!R3.uzg) { R3.uzS = yz1 + 0.04 * Math.abs(od.d + c1) < yz2 + 0.04 * Math.abs(od.d + c2) ? 1 : -1; /* babanın yüzünün döndüğü yandan */ R3.uzC = R3.uzS > 0 ? c1 : c2; R3.uzY = r.y + 2.1; } R3.uzC = yaklas(R3.uzC, R3.uzS > 0 ? c1 : c2, 1.5, dt); R3.uzY = yaklas(R3.uzY, r.y + 2.1, 3, dt);
      rigP.set(odak.x + ux * 6 - uz_ * R3.uzC, od.y + 1.35, odak.z + uz_ * 6 + ux * R3.uzC); rigP.y = Math.max(rigP.y, yuzeyK(rigP.x, rigP.z) + 0.6);
      var aB = Math.atan2(rigP.x - odak.x - hx_, rigP.z - odak.z - hz_), aF = Math.atan2(rigP.x - odak.x, rigP.z - odak.z); rigA.yaw = aB + DV.aciFark(aB, aF) * 0.4; rigA.fov = DV.ctx.kamera.aspect < 1.45 ? 23 : 21;
      rigA.pit = (Math.atan2(od.y + 0.75 - rigP.y, 6) + Math.atan2(R3.uzY - rigP.y, dB)) / 2;
    }
    if (uz !== !!R3.uzg) { R3.uzg = uz; kes(); }
  }
  if (B3) { zemin = function (o) { var y = yuzey3(o.x, o.z); return y > o.y + 2.5 ? Y.yukseklik(o.x, o.z) : y; }; rigGuncelle = rig3Guncelle; }

  /* ---- 3. bölüm sahne çekimleri: hepsi "bu noktalar kadraja sığsın" (sigdir) üstüne kurulu; yön, engelsiz olandan seçilir ---- */
  var S3 = { yon: 0, ad: '', bk: 0 };
  function sgBaba(r, kuy) { var q = D.trex, s = Math.sin(q.yon), c = Math.cos(q.yon); if (!trexVar()) return; r = r || 1; trexBas(GR); sgEk(GR.x, GR.y, GR.z, 0.95 * r); sgEk(q.x + s * 0.6, q.y + 2.5, q.z + c * 0.6, 1.7 * r); sgEk(q.x - s * 1.8, q.y + 2.2, q.z - c * 1.8, 1.4 * r); if (kuy) sgEk(q.x - s * 3.9, q.y + 1.9, q.z - c * 3.9, 0.9 * r); }
  function sgNokta(p, h, r) { if (p && p.x !== undefined) sgEk(p.x, (p.y !== undefined ? p.y : yuzey3(p.x, p.z)) + h, p.z, r); }
  /* aday yönlerden engelsiz ve yamaca girmeyeni; sahne başında bir kez */
  function yonAyni(ad, t) { return S3.ad === ad ? S3.yon : yonSec(ad, t, YA.capr, 5); } // önceki çekimin yanında kal
  function yonSec(ad, t, adaylar, R, hx, hz) {
    if (S3.ad === ad && t > 0.03) return S3.yon; S3.ad = ad; var en = 1e9, o = D.oyuncu, x = hx === undefined ? o.x : hx, z = hz === undefined ? o.z : hz, y0 = Y.yukseklik(x, z), i, j; yukC = 1.6;
    for (i = 0; i < adaylar.length; i++) { var ya = yolYon() + adaylar[i], c = i * 0.35, cx = x + Math.sin(ya) * R, cz = z + Math.cos(ya) * R; c += kapanma(cx, cz, x, z, 0.8) * 1.5;
      for (j = 1; j < 5; j++) c += Math.max(0, Y.yukseklik(kar(x, cx, j / 4), kar(z, cz, j / 4)) - y0 - 0.5 - j * 0.25); if (c < en) { en = c; S3.yon = adaylar[i]; } }
    return S3.yon; }
  function dagKadraj(p, b, ust, oran) { dagYeri(T2); var yb = Math.atan2(b.x - p.x, b.z - p.z), dy = kis(DV.aciFark(yb, Math.atan2(T2.x - p.x, T2.z - p.z)), -0.5, 0.5) * oran, hb = uzk(b.x - p.x, b.z - p.z), eb = Math.atan2(b.y - p.y, hb), et = kis(Math.atan2(T2.y - p.y, uzk(T2.x - p.x, T2.z - p.z)) - ust, eb, eb + 0.35); yb += dy; eb = kar(eb, et, oran); b.set(p.x + Math.sin(yb) * Math.cos(eb) * 10, p.y + Math.sin(eb) * 10, p.z + Math.cos(yb) * Math.cos(eb) * 10); }
  /* KADRAJ: kamera Feza'dan, o ekranın `oran` kadarı olacak uzaklıkta durur (yon: yola göre bakış, + sola; h: yükseklik), sonra bütün SGP noktaları (ve istenirse yanardağ) sığacak kadar döner ve açılır.
     dag: 0 yok · 1 sığıyorsa · 2 mutlaka. Feza önceliklidir: yer yetmezse kadrajda o kalır. */
  function yuzeyK(x, z) { if (B3) return yuzey3(x, z); if (B2) return yuzey2(x, z); var y = Y.yukseklik(x, z), f = DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null; return typeof k === 'number' && k > y && k < y + 2 ? k : y; }
  function dagVar() { return B3 || !!(DV.yanardag && DV.yanardag.agiz); }
  var KD = { x: 0, y: 0, z: 0, yon: 0, T: 0.45, yaw: 0, pit: 0, alt: 0, w: 0, h: 0 }, kdT = -9, KS = { y0: 0, y1: 0, p0: 0, p1: 0, f0: 0, fa: 0 };
  function ksEk(az, ar, ph, pr) { if (az - ar < KS.y0) KS.y0 = az - ar; if (az + ar > KS.y1) KS.y1 = az + ar; if (ph - pr < KS.p0) KS.p0 = ph - pr; if (ph + pr > KS.p1) KS.p1 = ph + pr; }
  function kadraj(p, b, yon, h, fMin, fMax, oran, dag, enAz) {
    var o = D.oyuncu, dt = D.t - kdT, bas_ = dt < 0 || dt > 0.25 || cekT < 0.045, n, i, j, q, tMin = Math.tan(fMin * PI / 360), tMax = Math.tan(fMax * PI / 360), as = DV.ctx.kamera.aspect, k = 1 - Math.exp(-5 * Math.max(0, dt)), k2 = 1 - Math.exp(-2.6 * Math.max(0, dt)), cx, cy, cz, ya, R; kdT = D.t;
    if (!SGN) sgFeza(0.8); if (as < 1.2) tMax *= 1.15; if (dag && !dagVar()) dag = 0;
    if (bas_) { KD.x = o.x; KD.y = o.y; KD.z = o.z; KD.yon = yon; KD.h = h; KD.T = Math.max(tMin, Math.min(tMax, 0.5)); KD.w = dag ? 1 : 0; KD.alt = 0; }
    else { KD.x += (o.x - KD.x) * k; KD.y += (o.y - KD.y) * k; KD.z += (o.z - KD.z) * k; KD.yon += (yon - KD.yon) * k2; KD.h += (h - KD.h) * k2; if (!dag) KD.w += (0 - KD.w) * k2; else if (dag > 1) KD.w += (1 - KD.w) * k2; }
    for (n = bas_ ? 6 : 1; n > 0; n--) {
      R = Math.max(enAz || 2.4, 1.3 / (oran * 2 * KD.T)); ya = yolYon() + KD.yon; var s = Math.sin(ya), c = Math.cos(ya); cx = KD.x + s * R; cz = KD.z + c * R; cy = KD.y + KD.h;
      var al = Math.max(0, yuzeyK(cx, cz) + 0.45 - cy); KD.alt = bas_ ? al : KD.alt + (al - KD.alt) * (al > KD.alt ? k : k2); cy += KD.alt;
      KS.y0 = KS.p0 = 9; KS.y1 = KS.p1 = -9;
      for (i = 0; i < SGN; i++) { q = SGP[i]; var dx = q.x - cx, dz = q.z - cz, ile = -dx * s - dz * c, yan = dx * c - dz * s, L = Math.max(0.6, uzk(dx, dz)); if (i && (ile < 0.8 || L > 45)) continue; var az = Math.atan2(yan, ile), ph = Math.atan2(q.y - cy, L), ar = Math.asin(Math.min(0.9, q.r / L)); ksEk(az, ar, ph, ar); if (!i) { KS.f0 = ph - ar; KS.fa = az; } }
      if (KD.w > 0.01) { if (dag === 3) dagYuz(T2).y += 6; /* yalnız yüzü */ else dagYeri(T2); var m0 = KS.y0, m1 = KS.y1, m2 = KS.p1, dax = T2.x - cx, daz = T2.z - cz, dL = uzk(dax, daz) || 1; ksEk(Math.atan2(dax * c - daz * s, -dax * s - daz * c), 0.05, Math.atan2(T2.y - cy, dL), 0.03); KS.y0 = kar(m0, KS.y0, KD.w); KS.y1 = kar(m1, KS.y1, KD.w); KS.p1 = kar(m2, KS.p1, KD.w); }
      var span = KS.p1 - KS.p0, lo = 0.05, hi = 1.6; for (j = 0; j < 14; j++) { var md = (lo + hi) / 2; if (Math.atan(0.84 * md) + Math.atan(0.88 * md) < span) lo = md; else hi = md; }
      var T = Math.max(hi, Math.tan(Math.min(1.4, (KS.y1 - KS.y0) / 2)) / (0.86 * as));
      if (bas_ && dag === 1 && n === 2 && T > tMax * 1.04) KD.w = 0; // yanardağ sığmıyorsa zorlama
      T = kis(T, tMin, tMax); KD.T = bas_ ? T : KD.T + (T - KD.T) * k2;
      var c0 = KS.p1 - Math.atan(0.84 * KD.T), c1 = KS.p0 + Math.atan(0.88 * KD.T), pt = c0 <= c1 ? kar(c0, c1, 0.72) /* boş yer yerde değil gökte kalsın */ : Math.min(c0, KS.f0 + Math.atan(0.92 * KD.T)), sy = Math.atan(0.78 * KD.T * as), yw = ya - kis((KS.y0 + KS.y1) / 2, KS.fa - sy, KS.fa + sy);
      if (bas_) { KD.yaw = yw; KD.pit = pt; } else { KD.yaw += DV.aciFark(KD.yaw, yw) * k2; KD.pit += (pt - KD.pit) * k2; }
    }
    /* yumuşatma gecikse de koşan Feza kadrajda kalır */
    var fa = DV.aciFark(KD.yaw, Math.atan2(cx - o.x, cz - o.z)), sn = Math.atan(0.8 * KD.T * as), yaw = KD.yaw + fa - kis(fa, -sn, sn), ce = Math.cos(KD.pit);
    p.set(cx, cy, cz); b.set(cx - Math.sin(yaw) * ce * 10, cy + Math.sin(KD.pit) * 10, cz - Math.cos(yaw) * ce * 10); bDirekt = true; return 2 * Math.atan(KD.T) * 180 / PI;
  }
  function yukariBak(p, b, u, f) { dagYeri(T2); var o = D.oyuncu, x = b.x - p.x, z = b.z - p.z, h = uzk(x, z) || 1, e = Math.atan2(b.y - p.y, h), T = Math.tan(f * PI / 360), a = Math.atan2(T2.y + 6 - p.y, uzk(T2.x - p.x, T2.z - p.z)) - Math.atan(0.72 * T), c = Math.atan2(o.y + 0.5 - p.y, uzk(o.x - p.x, o.z - p.z)) + Math.atan(0.88 * T); e = kar(e, Math.max(e, Math.min(a, c)), u); b.set(p.x + x / h * 10 * Math.cos(e), p.y + 10 * Math.sin(e), p.z + z / h * 10 * Math.cos(e)); }
  function baslikKare(t, p, b) {
    var o = D.oyuncu, F_ = B3 ? 57 : 48 /* 3. bölümde dağ yakın: tepesi de sığsın */, T = Math.tan(F_ * PI / 360), as = DV.ctx.kamera.aspect, R = 1.3 / (0.26 * 2 * T), ya, y0 = zemin(o), sal = Math.sin(t * 0.2) * 0.02; if (dagVar()) { dagYeri(T2); ya = Math.atan2(o.x - T2.x, o.z - T2.z); } else ya = yolYon();
    var bak = ya + Math.atan(0.68 * T * as) + sal, fy = bak + Math.atan(0.72 * T * as); // sol = +
    p.set(o.x + Math.sin(fy) * R, y0 + 1.0, o.z + Math.cos(fy) * R); p.y = Math.max(p.y, yuzeyK(p.x, p.z) + 0.5); var pit = Math.atan2(y0 - p.y, R) + Math.atan((B3 ? 0.3 : 0.22) * T); b.set(p.x - Math.sin(bak) * 10, p.y + Math.tan(pit) * 10, p.z - Math.cos(bak) * 10); bDirekt = true; return F_; }
  /* sahne içinde temiz kesme: plan no değişince kes */
  var T3_ = v3(); var ykA = null, ykY = 1, uzT = -9, uzW = 0, uzV = 0, kyT = -9, kyN = 1, pln = 0; function plan(t, no) { if (t < 0.045) pln = no; else if (pln !== no) { pln = no; kesB = true; sgT = kdT = -9; S3.ad = ''; kes(); } return no; }
  /* yakın yüz: H noktasına, yüzünün baktığı yönün (yuz) `aci` kadar yanından, R uzaktan */
  function yuzPlan(p, b, H, yuz, aci, R, h, by) { var a = yuz + aci; p.set(H.x + Math.sin(a) * R, H.y + h, H.z + Math.cos(a) * R); p.y = Math.max(p.y, yuzeyK(p.x, p.z) + 0.35); b.set(H.x, H.y + (by || 0), H.z); gHed = 1; GHV.copy(H); }
  /* q, Feza'nın yola göre sağında mı (1) solunda mı (-1) */
  function yani(q) { var o = D.oyuncu, a = yolYon(), s_ = (q.x - o.x) * Math.cos(a) - (q.z - o.z) * Math.sin(a); return s_ > 0.3 ? 1 : s_ < -0.3 ? -1 : 0; }
  function yavruVar() { var y = D.yavru, o = D.oyuncu; return y.hal !== 'yok' && (y.x || y.z) && uzk(y.x - o.x, y.z - o.z) < 26; }
  function sgKarsi(r) { if (yavruVar()) sgYavru(r || 0.6); else { nokta(638.5, 2, 0.6, T1); sgEk(T1.x, T1.y, T1.z, r || 0.6); } }
  function sgBas3(r) { if (!trexVar()) return; trexBas(GR); sgEk(GR.x, GR.y, GR.z, r || 0.9); }
  /* sahnenin evreleri: senaryo isterse isteğe evre:[sn, sn, sn] koyar; yoksa sürenin payları */
  function evre(t, i, pay) { var e = SI && SI.evre; return t >= (e && e[i] !== undefined ? e[i] : (SI && SI.sure || 8) * pay); }
  var YA = { arka: [0.42, -0.42, 0.75, -0.75, 0.15], on: [PI - 0.6, PI + 0.6, PI - 0.95, PI + 0.95, PI - 0.25], yan: [-1.2, -0.95, 1.2, 0.95, -0.7, 0.7], kap: [PI - 0.8, PI + 0.8, PI - 1.2, PI + 1.2, -1.2, 1.2], capr: [-0.62, 0.62, -0.4, 0.4, -0.9, 0.9], bin: [PI + 0.95, PI - 0.95, PI + 1.3, PI - 1.3, -0.95, 0.95] };
  /* yakın yüz çekiminde merceğin önünden kimsenin geçmediği yan */
  function yanSec(yon) { var o = D.oyuncu, en = 1e9, sec = 0.35, k, i, A = ['trexYavru', 'pteroYavru', 'yavru', 'anne', 'ptero']; for (k = 0; k < 5; k++) { var a = [0.35, -0.35, 0.05, 0.7, -0.7][k], c = Math.abs(a) * 0.3, cx = o.x + Math.sin(yon + a) * 4, cz = o.z + Math.cos(yon + a) * 4; for (i = 0; i < 5; i++) { var q = SI && SI[A[i]]; if (q && q.x !== undefined) { var u = parcaUzak(q.x, q.z, cx, cz, o.x, o.z), pay = i > 2 ? 2.4 : 1.1; if (PT[0] < 0.75 && u < pay) c += pay - u + 1; } } if (c < en) { en = c; sec = a; } } return sec; }
  var SAHNE3 = {
    /* anne pterodaktil Feza'yı bırakır: yanardağ arkada; sonunda bakış Feza'da kalır, pterodaktil kendi uçar gider */
    ptero_birak: function (t, p, b) { var o = D.oyuncu, q = DV.dostlar && (DV.dostlar.ptero || DV.dostlar.pteroAnne) || SI && SI.ptero, u = yk(6.4, 8.2, t); sgBas(); sgFeza(0.85); if (u < 1 && q && q.x !== undefined && q.y !== undefined && uzk(q.x - o.x, q.z - o.z) < 14 && q.y - o.y < 9) sgEk(kar(q.x, o.x, u), kar(q.y + 0.8, o.y + 0.8, u), kar(q.z, o.z, u), 1.7 - 0.9 * u); return kadraj(p, b, 0.34 - 0.16 * yk(0, 4, t), 1.5, 42, 60, 0.2, 2); },
    /* minik Stegosaurus çalının dibinde: önce Feza'nın omzundan (yavrunun yüzü, arkada yanardağ), sonra yavrunun yanından el sallayan Feza'nın yüzü */
    yavru_gor: function (t, p, b) {
      var n = plan(t, evre(t, 0, 0.55) && !evre(t, 1, 9) ? 1 : 0); sgBas(); sgFeza(0.8); if (yavruVar()) sgYavru(0.6);
      if (n && yavruVar()) { /* yavrunun gözünden: büyük, yüzü bize dönük; Feza önde kenarda */ var Q = D.yavru, o = D.oyuncu, tz = t - (SI && SI.evre && SI.evre[0] || 2.3); T3_.set(Q.x, Q.y + 0.5, Q.z); yuzPlan(p, b, T3_, Math.atan2(o.x - Q.x, o.z - Q.z), 0.5, 3.3 - 0.5 * yk(0, 2.2, tz), 0.35, 0.02); return 38; }
      return kadraj(p, b, 0.3 * (yavruVar() && yani(D.yavru) || 1), 1.35, 38, 56, 0.27, 1); },
    /* yavru yaprağın üstünde kayar gider: Feza'nın ardından, yol ve yanardağ önde */
    yaprak_kay: function (t, p, b) { sgBas(); sgFeza(0.8); if (yavruVar()) sgYavru(0.6); return kadraj(p, b, 0.26, 1.5, 40, 58, 0.23, 1); },
    /* yalnız plakalar: alçaktan, uzun mercek, eğreltilerin üstünde kayan sırt; baş çıkınca açılır */
    plaka: function (t, p, b) {
      if (plan(t, t > 4.3 && trexVar() ? 1 : 0)) { /* babanın ilk çıkışı: eğreltilerin tepesinden, alttan yukarı ve geniş; baba kadrajı doldurur */
        var f_ = D.oyuncu, r_ = D.trex, k_ = yk(4.3, 8, t), ya_ = Math.atan2(f_.x - r_.x, f_.z - r_.z) - 0.5, bx_ = r_.x + Math.sin(r_.yon) * 1.2, bz_ = r_.z + Math.cos(r_.yon) * 1.2, R_ = 4.9 - 0.5 * k_;
        p.set(bx_ + Math.sin(ya_) * R_, 0, bz_ + Math.cos(ya_) * R_); p.y = Math.max(r_.y, Y.yukseklik(p.x, p.z)) + 1.9; b.set(bx_, r_.y + 2.7, bz_); return 54; }
      var o = D.oyuncu, r = D.trex, acil = r.hal !== 'plaka' && r.hal !== 'yok' ? 1 : 0, dt = kis(D.t - (S3.pT || 0), 0, 0.05); if (t < 0.03) S3.bk = 0; S3.pT = D.t; S3.bk = yaklas(S3.bk, acil, 1.8, dt);
      var q = DV.stego && DV.stego.plaka, H = T1.set(r.x, r.y + 3.2, r.z), var_ = r.hal !== 'yok'; if (q && var_) { q(4, H); if (!(H.x || H.z)) H.set(r.x, r.y + 3.2, r.z); } if (!var_) nokta(o.m - 13, -2, 2.4, H);
      if (t < 0.03 || !S3.H) S3.H = v3().copy(H); else S3.H.lerp(H, 1 - Math.exp(-3 * dt)); H.copy(S3.H); H.y = kar(H.y, r.y + 2.6, S3.bk);
      sgBas(); sgFeza(0.75); sgEk(H.x, H.y, H.z, 1.6 + 0.9 * S3.bk); return kadraj(p, b, DV.aciFark(yolYon(), Math.atan2(o.x - H.x, o.z - H.z)) - 0.24, 1.3, 34, 52, 0.3, 0); },
    /* baba yerdeki minik izi koklar: Feza önde yüzü bize, ardında baba */
    kokla: function (t, p, b) {
      if (plan(t, t < 2.9 && trexVar() ? 1 : 0)) { /* babanın burnu yerde: alçaktan, yakından; önünde minik izler */ var r = D.trex, k_ = yk(0, 3, t); T3_.set(r.x + Math.sin(r.yon) * 2.6, r.y + 1.75, r.z + Math.cos(r.yon) * 2.6); yuzPlan(p, b, T3_, r.yon, 0.62 - 0.12 * k_, 6.6 - 0.5 * k_, -0.45, -0.1); return 46; } sgBas(); sgFeza(0.85); sgBaba(0.8); return kadraj(p, b, yonSec('kokla', t, YA.on, 7), 1.6, 36, 56, 0.27, 0); },
    kap: function (t, p, b) { sgBas(); sgFeza(0.95); if (trexVar()) { trexBas(GR); sgEk(GR.x, GR.y, GR.z, 1.0); sgEk(D.trex.x, D.trex.y + 2.7, D.trex.z, 1.5); } return kadraj(p, b, yonSec('kap', t, YA.kap, 7), 1.3, 40, 56, 0.24, 0); },
    /* davullar: Feza önde, yarım daire taşlar, ötede baba ve yanardağ */
    davul_kur: function (t, p, b) { var k = yk(0.2, 3.2, t), f = davulKare(p, b); p.x += 1.6 * (1 - k); p.y += 0.7 * (1 - k); p.z += 5 * (1 - k); /* Feza yürüyüp gelirken önünde kalsın */ return f + 5 * (1 - k); },
    davul_bitir: function (t, p, b) { sgBas(); sgFeza(0.85); sgBaba(0.95); return kadraj(p, b, -0.68 + 0.1 * yk(0, 4, t), 1.5, 40, 62, 0.2, 1); },
    /* karşı kıyıdaki yavru: Feza'nın omzunun ardından, arkada yanardağ */
    kor_bak: function (t, p, b) { if (plan(t, t > 0.95 && yavruVar() ? 1 : 0)) { /* "Minik karşıda kalmış": söz başlarken yüzü yakından */ var y = D.yavru; T1.set(y.x, y.y + 0.5, y.z); yuzPlan(p, b, T1, yolYon(), -0.42, 3.7 - 0.4 * yk(0.95, 3.6, t), 0.25, 0.35); return 38; } sgBas(); sgFeza(0.75); sgKarsi(0.6); return kadraj(p, b, 0.3 * (yani(D.yavru) || 1), kar(2.4, 3.2, yk(0, 1.4, t)), 36, 62, kar(0.22, 0.25, yk(0.6, 3.4, t)), 3); }, /* yukarıdan: parlak kor ikisinin arasında */
    /* kaydırağın başı: alçaktan arkadan, kamera uzaklaşıp önünde kara kumu açar */
    kum_atla: function (t, p, b) { var k = yk(0.3, 2.6, t); goreli(koltuk(), 3.6 + 0.7 * k, -2.4 + 1.6 * k, 1.5 + 0.8 * k, 3 + 5 * k, 0.2, 0.6 - 1.0 * k, p, b); p.y = Math.max(p.y, yuzey3(p.x, p.z) + 0.7); return 54 + 6 * k; },
    /* baba arkadan gelip Feza'nın yanında durur: korun üstünden geriye bakış, ikisinin de yüzü */
    baba_gel: function (t, p, b) { sgBas(); sgFeza(0.85); sgBaba(0.95); return kadraj(p, b, PI + 0.5 * (yani(D.trex) || 1), 1.35, 40, 60, 0.22, 0); },
    /* HİKÂYENİN DÜĞÜMÜ: üçü birlikte → babanın yüzü (Feza yanında) → yavrunun yüzü (arkada yanardağ) → yine üçü */
    bakisma: function (t, p, b) {
      var n = plan(t, evre(t, 2, 0.78) ? 3 : evre(t, 1, 0.53) ? 2 : evre(t, 0, 0.265) ? 1 : 0), s = yani(D.trex) || 1; sgBas(); sgFeza(0.8);
      if (n === 1) { sgBas3(1.35); if (trexVar()) sgEk(D.trex.x + Math.sin(D.trex.yon) * 3.6, D.trex.y + 2.4, D.trex.z + Math.cos(D.trex.yon) * 3.6, 1.0); return kadraj(p, b, PI + 0.34 * s, 1.7, 32, 48, 0.23, 0, 7.6); } /* uzun mercek: başını çevirse de yüzü kadrajda */
      if (n === 2 && yavruVar()) { var y = D.yavru; T1.set(y.x, y.y + 0.5, y.z); yuzPlan(p, b, T1, yolYon(), -0.42 * s, 3.4, 0.25, 0.35); return 38; }
      sgKarsi(0.6); sgBaba(0.9); return kadraj(p, b, -(n === 3 ? 0.36 : 0.3) * s, 1.8, 44, 64, 0.2, 1); },
    /* baba uzanır, yetişemez: yandan; boynu, korun üstü ve yavru */
    uzan: function (t, p, b) { sgBas(); sgFeza(0.8); sgKarsi(0.6); sgBas3(0.9); if (trexVar()) sgEk(D.trex.x, D.trex.y + 2.4, D.trex.z, 1.6); return kadraj(p, b, -0.32 * (yani(D.trex) || 1), 1.8, 42, 64, 0.2, 1); } /* arkaya yakın açı: Feza babanın bacağıyla üst üste binmez */,
    /* baba iki kıyıya uzanıp köprü olur: tam yandan */
    kopru: function (t, p, b) { sgBas(); sgFeza(0.8); sgKarsi(0.6); sgBaba(0.9, 1); if (!trexVar()) sgEk(Y.egri(634), 31, -634, 2); return kadraj(p, b, yonSec('kopru', t, YA.yan, 9) * (1 - 0.08 * yk(0, 5, t)), 2.7, 44, 62, 0.185, 1); },
    /* Feza miniği kucağına alır: önden, yakın */
    kucak: function (t, p, b) { sgBas(); sgFeza(0.75); if (yavruVar()) sgYavru(0.45); return kadraj(p, b, yonSec('kucak', t, YA.on, 5), 1.15, 34, 48, 0.4, 0); },
    /* kavuşma: Feza yavruyu babanın burnuna götürür; yüzleri, babanın başı, arkada yanardağ */
    /* kavuşma, hep aynı yandan: burun buruna öpücük → minik yere iner → babasının yanağına sarılır (en yakın) → kavusma (geniş kapanış) */
    opucuk: function (t, p, b) { sgBas(); sgFeza(0.65); if (yavruVar()) sgYavru(0.45); sgBas3(0.9); return kadraj(p, b, yonSec('opucuk', t, YA.capr, 5), 1.2, 32, 52, 0.36 + 0.05 * yk(0.3, 3.2, t), 0); },
    yere_birak: function (t, p, b) { sgBas(); sgFeza(0.7); if (yavruVar()) sgYavru(0.45); sgBas3(0.95); return kadraj(p, b, yonAyni('opucuk', t), 1.15, 34, 54, 0.33, 0); },
    yanak: function (t, p, b) { var k = yk(0, 2.3, t), h0 = Y.taban(637.3); nokta(640.9 - 0.7 * k, -3.3 + 0.3 * k, 0, p); p.y = Math.max(h0 + 1.5, yuzeyK(p.x, p.z) + 0.5); nokta(637.2, -0.7, 0, b); b.y = h0 + 0.7; return 43 - 2 * k; }, // babanın yüzü + sarılan minik; yavaşça yaklaş
    kavusma: function (t, p, b) { var hf = SI && SI.feza; sgBas(); sgFeza(0.75); if (yavruVar()) sgYavru(0.45); sgBas3(0.95); if (t < 3 && hf && hf.x !== undefined) sgEk(hf.x, D.oyuncu.y + 0.7, hf.z, 0.6); return kadraj(p, b, yonSec('kavusma', t, YA.capr, 6), 1.35, 38, 56, kar(0.26, 0.32, yk(0.4, 4, t)), 1); },
    baba_bin: function (t, p, b) { sgBas(); sgFeza(0.85); sgBaba(1, 1); if (yavruVar()) sgYavru(0.5); return kadraj(p, b, yonSec('baba_bin', t, YA.bin, 9), 2.2, 44, 60, 0.19, 0); },
    baba_in: function (t, p, b) { sgBas(); sgFeza(0.85); sgBaba(1); if (yavruVar()) sgYavru(0.7); if (SI && SI.yavru) sgNokta(SI.yavru, 0.5, 0.8); return kadraj(p, b, yonSec('baba_in', t, YA.bin, 11), 2.4, 40, 60, 0.18, 0, 9.5); },
    /* dağın bütün heybeti: Feza ve yavru önde sırttan, tepede sıkışmış kaya */
/* söz sırasında kraterdeki kaya: bakış ağza kalkar, Feza'nın başı ve omuzları altta kalır */
    tikac_bak: function (t, p, b) {
      if (plan(t, t > 0.8 && t < 4.7 && dagVar() ? 1 : 0)) { /* "boğazına koca bir kaya takılmış": havadan, dağın yüzü ve ağzındaki kaya */ var u_ = yk(0.8, 4.7, t); dagYeri(T2); dagYuz(T3_); var ay = T2.y; T3_.set(T2.x, (T3_.y - 17 + ay + 14) / 2, T2.z); yuzPlan(p, b, T3_, 0, -0.32 + 0.1 * u_, 66 - 6 * u_, 0, 0); p.y = ay + 7; return 57; } if (t < 0.05 || !S3.ty) S3.ty = yani(D.trex) || 1; sgBas(); sgFeza(0.75); if (yavruVar()) sgYavru(0.45); var f = kadraj(p, b, -S3.ty * kar(0.6, 0.12, yk(3.5, 7.5, t)), kar(1.4, 0.9, yk(4, 7, t)), 50, 68, 0.2, 2), u = yk(1.5, 2.5, t) * (1 - yk(5.2, 6.6, t)); f += 10 * u; if (u > 0) yukariBak(p, b, u, f); return f; }, /* baba Feza'nın yanından geçip dağa yürür: kamera hep öteki yanda */
    /* baba kuyruğuyla dağın göbeğine vurur: Feza ve yavru önde, baba ve dağın yüzü karşıda */
    kuyruk: function (t, p, b) { /* karşıdan: şişen iki yanak ve gözler tam; önde Feza ile minik, ortada babanın kuyruğu */
      var kt = D.t - kyT; if (plan(t, kt >= 0 && kt < (kyN > 2 ? 2.2 : 2.0) ? kyN * 2 + 1 : kyN * 2) % 2 && trexVar()) { /* vuruş: yandan yakın; gerilen kuyruk ve değdiği göbek */
        nokta(854.5, 8.5, 0, p); p.y = Math.max(84.3, yuzeyK(p.x, p.z) + 0.5); nokta(859.2, 0, 0, b); b.y = 82.4; GHV.set(D.trex.x, D.trex.y + 2, D.trex.z); gHed = 1; bDirekt = true; return 53; }
      var o = D.oyuncu, y0 = zemin(o), T, f = 75, as = DV.ctx.kamera.aspect; dagYuz(T2); dagYeri(T3_);
      var kx = T3_.x - o.x, kz = T3_.z - o.z, L = uzk(kx, kz) || 1, R = 5.3, yan = 1.5 - 0.5 * yk(0, 9, t); kx /= L; kz /= L; T = Math.tan(f * PI / 360);
      p.set(o.x - kx * R - kz * yan, y0 + 0.75, o.z - kz * R + kx * yan); p.y = Math.max(p.y, yuzeyK(p.x, p.z) + 0.45);
      var ya = Math.atan2(p.x - T3_.x, p.z - T3_.z), eg = Math.atan2(T2.y + 3 - p.y, uzk(T2.x - p.x, T2.z - p.z)) - Math.atan(0.72 * T), al = Math.atan2(y0 - 0.1 - p.y, R) + Math.atan(0.93 * T); eg = Math.min(eg, al); GHV.set(o.x, y0 + 0.8, o.z); gHed = 1;
      b.set(p.x - Math.sin(ya) * 10 * Math.cos(eg), p.y + 10 * Math.sin(eg), p.z - Math.cos(ya) * 10 * Math.cos(eg)); bDirekt = true; return as < 1.38 ? f + 3 : f; },
    /* BÜYÜK PATLAMA: önce Feza ve yavru önde sırttan, alçaktan yukarı; sonra kamera geri ve yukarı süzülüp bütün gösteriyi açar */
    patlama: function (t, p, b) {
      var o = D.oyuncu, k = 0.16 * yk(5, 11, t); if (t < 0.05 || !S3.P) S3.P = v3().set(o.x, zemin(o), o.z); else if (t < 5) { T1.set(o.x, zemin(o), o.z); S3.P.lerp(T1, S3.P.distanceTo(T1) > 1.5 ? 1 : 0.05); } dagYeri(T2);
      var kx = T2.x - S3.P.x, kz = T2.z - S3.P.z, L = uzk(kx, kz) || 1, f = 72 - 4 * k, R = kar(4.82, 18, k), h = kar(0.5, 2.6, k), yan = kar(1.0, 0.4, k); /* üst kenar baştan ~64°: fırlayan kaya bütün görünür; Feza vuruş çekimindeki gibi solda */ kx /= L; kz /= L;
      p.set(S3.P.x - kx * R - kz * yan, S3.P.y + h, S3.P.z - kz * R + kx * yan); p.y = Math.max(p.y, yuzey3(p.x, p.z) + 0.4);
      var a0 = Math.atan2(S3.P.y - p.y, R), e = a0 + Math.atan(0.94 * Math.tan(f * PI / 360)); b.set(p.x + kx * 10 * Math.cos(e), p.y + 10 * Math.sin(e), p.z + kz * 10 * Math.cos(e)); bDirekt = true; return f; },
    /* Feza'nın sevinen yüzü, yanında yavru */
    sevinc: function (t, p, b) { sgBas(); sgFeza(0.7); if (yavruVar() && uzk(D.yavru.x - D.oyuncu.x, D.yavru.z - D.oyuncu.z) < 2.5) sgYavru(0.35); if (t < 0.05 || S3.yz === undefined) S3.yz = DV.aciFark(yolYon(), D.oyuncu.yon) + yanSec(D.oyuncu.yon); /* yüzü nereye bakıyorsa oradan, araya kimse girmeden */ return kadraj(p, b, S3.yz, 1.0, 30, 42, kar(0.44, 0.52, yk(0, 4, t)), 0, 2.2); },
    /* bütün dostlar: geniş, yavaş yana süzülme; arkada gülümseyen yanardağ */
    aileler: function (t, p, b) { var k = yk(0, 7, t), I = SI || {}; sgBas(); sgFeza(0.8); if (yavruVar()) sgYavru(0.5); if (I.trex && I.trex.x !== undefined) sgEk(I.trex.x, I.trex.y + 2.4, I.trex.z, 2.2); else sgBaba(0.95); sgNokta(I.anne, 3.0, 2.6); sgNokta(I.ptero, 2.0, 2.0); return kadraj(p, b, 0.2 + 0.22 * k, 1.5, 50, 70, 0.19, 3); },
    /* son kare: Feza, yavru ve baba yakın; arkada gülümseyen yanardağ */
    son3: function (t, p, b) { sgBas(); sgFeza(0.75); if (yavruVar()) sgYavru(0.45); sgBas3(0.9); if (SI) { sgNokta(SI.anne, 5.0, 0.9); } return kadraj(p, b, 0.42 - 0.08 * yk(0, 9, t), 1.35, 46, 70, 0.21, 3); }
  };
  SAHNE3.kuyruk_hazir = SAHNE3.kuyruk;
  function kur3() {
    for (var a in SAHNE3) SAHNE[a] = SAHNE3[a]; var oto = null;
    DV.on('sahneIstek', function (v) { SI = v; if (v.ad === 'kuyruk' && v.no) { kyT = D.t; kyN = v.no; } if (v.cekim === undefined && SAHNE3[v.ad] && cek !== v.ad) { DV.kamera.cekim(v.ad, v.gecis || 0); oto = v.ad; } });
    DV.on('kontrol', function () { if (oto && cek === oto) cek = null; oto = null; });
    DV.on('yamacSenlik', function (v) { if (v && v.faz === 'in') R3.onB = 1.9; });
    DV.on('hickirik', function () { if (!D.basladi || !D.kontrol || (D.mod !== 'kesif' && R3.hikN > 0) || R3.hikN > 3) return; R3.hikN++; R3.hikT = 2.1; });
    DV.on('sifirla', function () { R3.hikN = 0; R3.hikT = 0; R3.kapN = 0; });
  }
  /* baba yalnız arkadan bakışta merceğin yolundaysa gizlenir; önden, köprüyken, binekken, davulda, sahnelerde hep görünür */
  function babaBak(K, dt) {
    var r = D.trex, o = D.oyuncu, gor = false, gizle = false;
    if (trexVar()) {
      trexBas(bas); var s = Math.sin(r.yon), c = Math.cos(r.yon), kx = K.position.x, kz = K.position.z, fx = -Math.sin(son.yaw), fz = -Math.cos(son.yaw);
      if (!etkin && !binek2() && /^(kovala|ye|ara|kay)$/.test(r.hal)) {
        gizle = govdeUzak(kx, kz) < (gizli ? 1.6 : 1.2); // yalnız mercek gövdenin içindeyse
      }
      if (!gizle) { K.updateMatrixWorld(); gor = gorunuyor(K); }
    }
    K.updateMatrixWorld(); gizleYumusak(gizle, dt, K); if (solV < 0.5) gor = false;
    kadT = gor === DV.kamera.trexKadrajda ? 0 : kadT + dt; if (gor || kadT > 0.35 || gizle) { DV.kamera.trexKadrajda = gor; kadT = 0; }
  }

  /* ---- KORUYUCU (SPEC6 §3): mercek hiçbir katının/arazinin içine girmez; Feza'yla (ya da öznesiyle) arasına sert nesne ya da toplanacak girerse kamera yer değiştirir, nesne saydamlaşmaz ---- */
  var GU = { ax: 0, ay: 0, az: 0, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, sec: 0, say: 0, tut: 0, bed: 0, damga: 0 }, GOF = [[0, 0, 0], [0, 0.8, 0.1], [0, 1.6, 0.4], [1, 0.25, 0], [-1, 0.25, 0], [1.9, 0.5, 0.2], [-1.9, 0.5, 0.2], [0, 0.35, 1.5], [0, 2.7, 0.9], [3.1, 0.9, 0.6], [-3.1, 0.9, 0.6], [0, 0.5, 2.6]];
  function kapsulUzak(ax, ay, az, bx, by, bz, k) { // mercek–özne parçası ile kapsül ekseninin en yakın uzaklığı; PT[0] = parçanın neresi
    var ux = bx - ax, uy = by - ay, uz = bz - az, vx = k.x1 - k.x0, vy = k.y1 - k.y0, vz = k.z1 - k.z0, uu = ux * ux + uy * uy + uz * uz || 1e-6, vv = vx * vx + vy * vy + vz * vz, s_ = 0.5, t = 0, i;
    for (i = 0; i < 4; i++) { t = vv > 1e-8 ? kis(((ax + ux * s_ - k.x0) * vx + (ay + uy * s_ - k.y0) * vy + (az + uz * s_ - k.z0) * vz) / vv, 0, 1) : 0; s_ = kis(((k.x0 + vx * t - ax) * ux + (k.y0 + vy * t - ay) * uy + (k.z0 + vz * t - az) * uz) / uu, 0, 1); }
    PT[0] = s_; return Math.hypot(ax + ux * s_ - k.x0 - vx * t, ay + uy * s_ - k.y0 - vy * t, az + uz * s_ - k.z0 - vz * t);
  }
  function katiBedel(e, px, py, pz, hx, hy, hz) {
    var u, t, c = 0;
    if (e.kap) { u = kapsulUzak(px, py, pz, hx, hy, hz, e); t = PT[0]; if (t < 0.03 && u < e.r + 0.5 || u < e.r + 0.1 && t < 0.86) c = t < 0.12 ? 6 : 2.5; return c; }
    if (uzk(e.x - px, e.z - pz) < e.r + 0.55 && py < e.y1 + 0.35 && py > e.y0 - 0.35) return 6;
    u = parcaUzak(e.x, e.z, px, pz, hx, hz); t = PT[0]; if (t > 0.02 && t < 0.9 && u < e.r + 0.12) { var ly = py + (hy - py) * t; if (ly < e.y1 + 0.05 && ly > e.y0 - 0.05) c = 2.5 + (e.r + 0.12 - u); }
    return c;
  }
  function yemisBedel(L, px, py, pz, hx, hy, hz) {
    var c = 0, i, e; if (L) for (i = 0; i < L.length; i++) { e = L[i]; if (e.alindi || !(Math.abs(e.z - pz) < 12)) continue; var ux = hx - px, uy = hy - py, uz = hz - pz, ey = (e.y || 0), t = kis(((e.x - px) * ux + (ey - py) * uy + (e.z - pz) * uz) / (ux * ux + uy * uy + uz * uz || 1), 0, 1), u = Math.hypot(px + ux * t - e.x, py + uy * t - ey, pz + uz * t - e.z); if (u < 0.55 && t < 0.88) c += 1.4; if (Math.hypot(e.x - px, ey - py, e.z - pz) < 1.7) c += 2; }
    return c;
  }
  function bedel(px, py, pz, hx, hy, hz, canli) {
    var c = 0, i, j, b, e, g = yuzeyK(px, pz) + 0.38 - py, KA = DV.kati; if (g > 0) c += 3 + g * 5;
    for (i = 1; i < 4; i++) { var t = i / 4; if (Y.yukseklik(kar(px, hx, t), kar(pz, hz, t)) + 0.08 > kar(py, hy, t)) c += 2; }
    if (KA && KA.kova) { GU.damga++; var z0 = Math.max(pz, hz) + 2, z1 = Math.min(pz, hz) - 6; for (var z = z0; z > z1; z -= 4) { b = KA.kova(z); for (j = 0; j < b.length; j++) { e = b[j]; if (e.kapali || e._kg === GU.damga) continue; e._kg = GU.damga; c += katiBedel(e, px, py, pz, hx, hy, hz); } } }
    if (canli) for (i = 0; i < canli.length; i++) c += katiBedel(canli[i], px, py, pz, hx, hy, hz);
    var M = DV.meyve; if (M) c += yemisBedel(M.meyveler, px, py, pz, hx, hy, hz) + yemisBedel(M.taslar, px, py, pz, hx, hy, hz);
    return c;
  }
  function koru(dt) {
    var o = D.oyuncu, ser = D.kamera.kesim || dt <= 0, k, i, c, en = 1e9, sec = 0;
    var dur = etkin && /^(uz_|kutuk_|gok|zirve_gokyuzu|davul_kur)/.test(etkin) || !D.basladi && !etkin || B3 && R3.dk > 0.5 || !B2 && !B3 && !etkin && od.m > 341 && od.m < 371 /* kütüğün içi: yukarı kaçış tavandan geçer */;
    if (gHed) T1.copy(GHV); else T1.set(o.x, o.y + 0.75, o.z);
    var hx = T1.x, hy = T1.y, hz = T1.z, sx = Math.cos(son.yaw), sz = -Math.sin(son.yaw), fx = -Math.sin(son.yaw), fz = -Math.cos(son.yaw), L = Math.hypot(hx - son.p.x, hy - son.p.y, hz - son.p.z), ol = kis(L / 5.5, 0.6, 1.7);
    if (dur || L > 40) { GU.hx = GU.hy = GU.hz = 0; GU.sec = 0; }
    else if (ser || ++GU.say % 6 === 0) {
      var canli = DV.kati && DV.kati.kapsuller && (etkin || D.mod !== 'kovalamaca' && D.mod !== 'kayma' || rig.onT > 0.6 || DV.dostlar && DV.dostlar.binek) ? DV.kati.kapsuller() : null; // arkadaki kovalayan çizilmezken engel sayılmaz
      GU.tut -= dt * 6;
      for (i = 0; i < GOF.length; i++) { var q = GOF[i], r_ = q[0] * ol, u_ = q[1] * ol, f_ = Math.min(q[2] * ol, L - 1.8); c = bedel(son.p.x + sx * r_ + fx * f_, son.p.y + u_, son.p.z + sz * r_ + fz * f_, hx, hy, hz, canli) + (Math.abs(r_) + Math.abs(u_) + Math.abs(f_)) * 0.3 + (i === GU.sec || ser ? 0 : 0.6); if (i === 0) { GU.bed = c; } if (c < en) { en = c; sec = i; } if (i === 0 && c < 0.01) break; }
      if (sec !== GU.sec && (ser || GU.tut <= 0 || en < 1 && GU.bed > 4)) { GU.sec = sec; GU.tut = 0.7; }
      q = GOF[GU.sec]; r_ = q[0] * ol; u_ = q[1] * ol; f_ = Math.min(q[2] * ol, L - 1.8); GU.hx = sx * r_ + fx * f_; GU.hy = u_; GU.hz = sz * r_ + fz * f_;
    }
    k = ser ? 1 : 1 - Math.exp(-2.6 * dt); if (ser) { GU.ax = GU.hx; GU.ay = GU.hy; GU.az = GU.hz; } else { k = 1 - Math.exp(-5 * dt); GU.ax += (GU.hx - GU.ax) * k; GU.ay += (GU.hy - GU.ay) * k; GU.az += (GU.hz - GU.az) * k; k = 1 - Math.exp(-5.5 * dt); } /* iki kademe: kaçış birden hızlanmaz */ GU.x += (GU.ax - GU.x) * k; GU.y += (GU.ay - GU.y) * k; GU.z += (GU.az - GU.z) * k;
    var y0 = Math.atan2(son.p.x - hx, son.p.z - hz), p0 = Math.atan2(hy - son.p.y, Math.max(0.5, uzk(son.p.x - hx, son.p.z - hz))), eY = son.p.y;
    son.p.x += GU.x; son.p.y += GU.y; son.p.z += GU.z; var alt = dur && etkin !== 'davul_kur' ? -1e9 : yuzeyK(son.p.x, son.p.z) + 0.32; if (son.p.y < alt) son.p.y = alt;
    if (Math.abs(GU.x) + Math.abs(GU.z) + Math.abs(son.p.y - eY) > 1e-4 && L < 40) { son.yaw += DV.aciFark(y0, Math.atan2(son.p.x - hx, son.p.z - hz)); son.pit += (Math.atan2(hy - son.p.y, Math.max(0.5, uzk(son.p.x - hx, son.p.z - hz))) - p0) * 0.85; }
  }
  /* mercek dar yerde: 2. bölümde mağarada kayalara ve duvara, köprüde korkuluğa girmez (yola göre yana sınır; Feza ekranda yerinde kalır) */
  function darTut() {
    var m = -son.p.z, x0 = Y.egri(m), d = son.p.x - x0, l = 99; if (!B2) { if (etkin || m < 343 || m > 365) return 0; l = 1.0 + 3 * yum(363.8, 365, m); /* 1. bölüm: kütüğün ağzı */ } else if (m > 484.5 && m < 567.5) l = 4.1 + 3 * (yum(488.5, 484.5, m) + yum(564.5, 567.5, m)); else if (!etkin && m > Y.KANYON.m0 && m < Y.KANYON.m1 && Math.abs(ham_.p.x - x0) < 1.55 && rig.onT > 0.98) l = 1.5;
    return kis(d, -l, l) - d;
  }
  /* çocuk yönetirken mercek duran katılara (gövde, kaya, kütük) girmez: yaklaştıkça artan yumuşak itiş, en az 0,3 m açıklık; kayma en çok 5 m/sn */
  var IT = v3(), IH = v3(), IR = v3();
  function katiIt(dt) {
    var KA = DV.kati, x = son.p.x + (B3 ? 0 : darTut()), y = son.p.y, z = son.p.z, tur, i, k, e, b, ux, uy, uz, u, a, n, damga; if (!KA || !KA.kova) return;
    if (D.kontrol && !etkin && !gec) for (tur = 0; tur < 2; tur++) { damga = ++GU.damga; for (k = -1; k < 2; k++) { b = KA.kova(z + k * 4); for (i = 0; i < b.length; i++) { e = b[i]; if (e.kapali || e._kg === damga) continue; e._kg = damga;
      if (e.kap) { var vx = e.x1 - e.x0, vy = e.y1 - e.y0, vz = e.z1 - e.z0, t = kis(((x - e.x0) * vx + (y - e.y0) * vy + (z - e.z0) * vz) / (vx * vx + vy * vy + vz * vz || 1), 0, 1); ux = x - e.x0 - vx * t; uy = y - e.y0 - vy * t; uz = z - e.z0 - vz * t; k_ = 1; }
      else { ux = x - e.x; uz = z - e.z; uy = 0; if (Math.abs(ux) > 3 || Math.abs(uz) > 3) continue; var k_ = 1 - yum(e.y1 + 0.15, e.y1 + 0.5, y); if (k_ <= 0) continue; }
      u = Math.sqrt(ux * ux + uy * uy + uz * uz) || 0.01; a = u - e.r; if (a > 0.7) continue; n = (0.3 + 0.4 * Math.exp((a - 0.7) / 0.4) - a) * k_ / u; x += ux * n; y += uy * n; z += uz * n; } } }
    IH.set(x - son.p.x, y - son.p.y, z - son.p.z); if (IH.lengthSq() > 4) IH.setLength(2);
    if (D.kamera.kesim || dt <= 0) { IT.copy(IH); IR.copy(IH); } else { T1.subVectors(IH, IR); u = T1.length(); a = Math.min(u, 5 * dt); if (u > 1e-5) IR.addScaledVector(T1, a / u); IT.lerp(IR, 1 - Math.exp(-11 * dt)); /* yumuşak başla, yumuşak dur */ }
    if (IT.lengthSq() < 1e-6) return; var o = D.oyuncu, w = Math.atan2(son.p.x - o.x, son.p.z - o.z); son.p.add(IT); son.p.y = Math.max(son.p.y, yuzeyK(son.p.x, son.p.z) + 0.32); son.yaw += DV.aciFark(w, Math.atan2(son.p.x - o.x, son.p.z - o.z));
  }
  function kes() { D.kamera.kesim = true; kesildi = 2; }
  var ham_ = { p: v3(), yaw: 0, pit: 0, fov: 50 }; // koruyucudan önceki yer: geçişler buradan başlar
  var sonYaw = 0, dl0 = 0, kesildi = 0, gizli = false, gizliM = [], son = { p: v3(), yaw: 0, pit: 0, fov: 50 };
  var eskiV = v3(), eskiP = v3(); // merceğin son hızı
  var ara = { p: v3(), yaw: 0, pit: 0, fov: 50 }, sina = { p: v3(), yaw: 0, pit: 0, fov: 50 };
  function hesap(ad, t, dt, o) { // o: {p, yaw, pit, fov}
    if (!ad) { o.p.copy(rigP); o.yaw = rigA.yaw; o.pit = rigA.pit; o.fov = rigA.fov; return o; }
    bDirekt = false; gHed = 0; var f = SAHNE[ad](t, o.p, B), gy = Y.yukseklik(o.p.x, o.p.z) + 0.25; if (o.p.y < gy) o.p.y = gy;
    if (o.b === undefined) o.b = v3(); if (bDirekt || cekT <= (B3 ? 0.045 : dt) || kesB || B2 && (ad === 'zirve_gokyuzu' || ad === 'zirve_son' && t < 0.4) || B3 && (ad === 'ptero_birak' || ad === 'patlama')) { o.b.copy(B); kesB = false; } else o.b.lerp(B, 1 - Math.exp(-6 * dt)); B.copy(o.b);
    var x = B.x - o.p.x, y = B.y - o.p.y, z = B.z - o.p.z; o.yaw = Math.atan2(-x, -z); o.pit = Math.atan2(y, Math.hypot(x, z)); o.fov = f; return o;
  }
  /* Arkadaki T. rex merceğin önüne / içine girmesin: ana görüntüde çizilmez (gölgesi kalır), yüzünü köşedeki pencere gösterir */
  /* geçiş birden olmaz: kadrajdayken noktalı saydamlıkla (SOL) ~0,5 sn'de erir / belirir; kadraj dışındaysa hemen */
  var SOL = { value: 1 }, solV = 1, solM = false;
  function solKur() {
    var g = DV.trex && DV.trex.G && DV.trex.G.grup, L = []; if (!g) return; solM = true;
    g.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { if (m && L.indexOf(m) < 0) L.push(m); }); });
    L.forEach(function (m) {
      var f = m._dvO /* goruntu.js: onBeforeCompile'ın asıl işlevi */, oz = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null, temel = THREE.Material.prototype.customProgramCacheKey;
      m.onBeforeCompile = function (sh, cz) { if (f) f.call(m, sh, cz); sh.uniforms.uKsol = SOL; sh.fragmentShader = sh.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, 'uniform float uKsol;\nvoid main() {\n if ( uKsol < 0.999 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) >= uKsol ) discard;'); if (!m.transparent) { var son_ = sh.fragmentShader.lastIndexOf('}'); sh.fragmentShader = sh.fragmentShader.slice(0, son_) + ' if ( uKsol < 0.999 ) gl_FragColor.a = 0.6667;\n' + sh.fragmentShader.slice(son_); } }; // erirken mürekkep çizgisi yok (maske: çizgisiz)
      m.customProgramCacheKey = function () { return temel.call(m) + (oz ? oz.call(m) : f ? f.toString() : '') + '|ksol'; }; m.needsUpdate = true;
    });
  }
  function kovKadrajda(K) { // gövdenin herhangi bir yeri ekranda mı (belirme görünür mü)
    var r = D.trex, s = Math.sin(r.yon), c = Math.cos(r.yon), i; for (i = -1; i < 3; i++) { PV.set(r.x + s * i * 2.2, r.y + 2.4, r.z + c * i * 2.2).applyMatrix4(K.matrixWorldInverse); if (PV.z > 2.5) continue; var de = Math.max(0.5, -PV.z), ty = Math.tan(K.fov * PI / 360) * de; if (Math.abs(PV.x) < ty * K.aspect + 2.4 && Math.abs(PV.y) < ty + 2.6) return true; } return false;
  }
  function gizleYumusak(a, dt, K) {
    if (!solM) { trexGizle(a); return; }
    if (D.kamera.kesim || dt <= 0 || (solV > 0.999 ? a : solV < 0.001 && !a) && !kovKadrajda(K)) solV = a ? 0 : 1; else solV = kis(solV + (a ? -dt / 0.4 : dt / 0.55), 0, 1);
    SOL.value = solV * solV * (3 - 2 * solV); trexGizle(solV <= 0.001);
  }
  function pencereIcin(a) { if (a) { SOL.value = solV * solV * (3 - 2 * solV); trexGizle(solV <= 0.001); } else { SOL.value = 1; trexGizle(false); } }
  function trexGizle(a) {
    var g = DV.trex && DV.trex.G && DV.trex.G.grup; if (!g || !a && !gizli) return; gizli = a;
    if (a) g.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { if (m.colorWrite) { if (gizliM.indexOf(m) < 0) gizliM.push(m); m.colorWrite = false; m.depthWrite = false; } }); }); // her karede: sonradan eklenen parça da görünmesin
    else { gizliM.forEach(function (m) { m.colorWrite = true; m.depthWrite = true; }); gizliM.length = 0; }
  }
  var dipS = 0, dlR = 1.15;
  function dipte(x, z, yaw) {
    var fx = -Math.sin(yaw), fz = -Math.cos(yaw), i;
    for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (e.h || e.z > z + 4) continue; if (e.z < z - 6) break; var ax = e.x - x, az = e.z - z; if (uzk(ax, az) - e.r < 2.3 && ax * fx + az * fz > -e.r) return true; }
    return false;
  }
  var PV = v3(), kadT = 0;
  function ekranda(x, y, z, K, k) { PV.set(x, y, z).applyMatrix4(K.matrixWorldInverse); if (PV.z > -0.5) return false; PV.applyMatrix4(K.projectionMatrix); k = k || 0.97; return Math.abs(PV.x) < k && Math.abs(PV.y) < 0.97; }
  /* T. rex "ekranda" sayılır yalnız YÜZÜ (gözü/burnu) kadrajdaysa: o zamana dek köşedeki pencere açık kalır */
  function gorunuyor(K) {
    var T = DV.trex; if (ekranda(bas.x, bas.y, bas.z, K, 0.88)) return true;
    if (T && T.burun) { T.burun(T2); if (ekranda(T2.x, T2.y, T2.z, K, 0.88)) return true; }
    return false;
  }
  /* 2. bölüm: pterodaktil yalnız merceğin dibindeyse ya da Feza ile merceğin arasındaysa gizlenir */
  function pteroBak(K, dt) {
    var r = D.trex, o = D.oyuncu, gor = false, gizle = false;
    if (trexVar()) {
      trexBas(bas); var kx = K.position.x, ky = K.position.y, kz = K.position.z, u = Math.hypot(r.x - kx, r.y + 0.8 - ky, r.z - kz), sy;
      if (!etkin && r.hal !== 'kap') {
        gizle = u < (gizli ? 2.4 : 1.9) || Math.hypot(bas.x - kx, bas.y - ky, bas.z - kz) < (gizli ? 1.5 : 1.1); // yalnız mercek gövdenin içindeyse: yanımızdan uçarken görünür kalır
      }
      if (!gizle) { K.updateMatrixWorld(); gor = gorunuyor(K); }
    }
    K.updateMatrixWorld(); gizleYumusak(gizle, dt, K); if (solV < 0.5) gor = false;
    kadT = gor === DV.kamera.trexKadrajda ? 0 : kadT + dt; if (gor || kadT > 0.35 || gizle) { DV.kamera.trexKadrajda = gor; kadT = 0; }
  }
  /* gövde ekseni (burun–kuyruk) merceğe uzaklığı */
  /* dönüş yayı ağacın, kayanın içinden geçmesin: merceğin varacağı yerlerde sert nesne varsa yay küçülür (hep Feza'ya doğru, yumuşak) */
  function katiYakin(x, y, z) { var KA = DV.kati, i, e, b, k; if (!KA || !KA.kova) return false; for (k = -1; k < 2; k++) { b = KA.kova(z + k * 4); for (i = 0; i < b.length; i++) { e = b[i]; if (e.kapali) continue; if (e.kap) { if (kapsulUzak(x, y, z, x, y - 0.3, z, e) < e.r + 0.9) return true; } else { var dal = e.ad === 'agacC' ? 2.2 : 0; /* yayvan ağacın dalları gövdeden taşar */ if (uzk(e.x - x, e.z - z) < e.r + 0.9 + dal && y < e.y1 + 0.5 + dal * 2 && y > e.y0 - 0.5) return true; } } } return false; }
  function yayDar(D_, L, yaw, yon_, h, dt, sert) {
    var u = 1, j, c; if (rig.onT > 0.001 && rig.onT < 0.999) for (; u > 0.52; u -= 0.08) { var kotu = false; for (j = 0; j < 4 && !kotu; j++) { c = yaw + yon_ * j * 0.22; var fx = -Math.sin(c), fz = -Math.cos(c); kotu = katiYakin(odak.x - fx * D_ * u + fz * L, odak.y + h, odak.z - fz * D_ * u - fx * L); } if (!kotu) break; }
    rig.yd = sert ? 1 : yaklas(rig.yd === undefined ? 1 : rig.yd, u, u < rig.yd ? 8 : 1.6, dt); return D_ * rig.yd;
  }
  function sokul(var_, D_, L, fx, fz, sx, sz, dt, sert) {
    var sk = D_, skL = 0, i, u1, kL; if (var_) { trexBas(bas); sk = acikUzak(D_, L, fx, fz, sx, sz);
      if (sk < 2.9) for (i = 0; i < 4; i++) { kL = (i < 2 ? 1.5 : 2.8) * (i % 2 ? -1 : 1) * (rig.skL < -0.1 ? -1 : 1); u1 = acikUzak(D_, L + kL, fx, fz, sx, sz); if (u1 > sk + 0.5) { sk = u1; skL = kL; if (sk > 3.3) break; } } }
    sk = Math.max(2.5, sk) / D_; rig.sk = sert ? sk : yaklas(rig.sk === undefined ? 1 : rig.sk, sk, sk < rig.sk ? 7 : 1.3, dt); rig.skL = sert ? skL : y_(rig.skL || 0, skL, 3);
  }
  function govdeUzak(x, z) { var r = D.trex, s = Math.sin(r.yon), c = Math.cos(r.yon); return parcaUzak(x, z, bas.x + s * 0.9, bas.z + c * 0.9, r.x - s * 4.5, r.z - c * 4.5); }
  function acikUzak(D0, L, fx, fz, sx, sz) { for (var u = D0; u > 2.5; u -= 0.2) if (govdeUzak(odak.x - fx * u - sx * L, odak.z - fz * u - sz * L) > 1.9) { var s = Math.sin(D.trex.yon), c = Math.cos(D.trex.yon); if (parcaUzak(bas.x + s * 0.9, bas.z + c * 0.9, odak.x - fx * u - sx * L, odak.z - fz * u - sz * L, odak.x, odak.z) > 1.0 || PT[0] < 0.02 || PT[0] > 0.9) return u; } return 2.5; }
  function trexBak(K, dt) {
    var r = D.trex, o = D.oyuncu, gor = false, gizle = false;
    if (trexVar()) {
      trexBas(bas); var s = Math.sin(r.yon), c = Math.cos(r.yon), geride = r.m < o.m - 3.5, kovalama = D.mod === 'kovalamaca' || D.mod === 'kayma' && rig.onT > 0.001; // önden bakış kaydırağa taşarsa da
      if (!etkin && kovalama) { // önden bakışta görünür: dönerken mercek gövdesinin içinde ya da o, Feza'yı örtüyor değilse (erken görünsün)
        gizle = govdeUzak(K.position.x, K.position.z) < (gizli ? 1.5 : 1.1); // yalnız mercek gövdenin İÇİNDEYSE; kamera zaten önce sokulur
      }
      else if (!etkin && D.eslik) gizle = govdeUzak(K.position.x, K.position.z) < (gizli ? 1.5 : 1.1);
      else if (!etkin && geride) { // burun ya da sırt mercekle Feza arasına giriyor mu
        var fx = -Math.sin(son.yaw), fz = -Math.cos(son.yaw);
        var burun = (bas.x + s * 1.2 - K.position.x) * fx + (bas.z + c * 1.2 - K.position.z) * fz;
        gizle = burun > -2.5;
      }
      if (!etkin && !gizle && !kovalama && Math.hypot(bas.x - K.position.x, bas.z - K.position.z) < 3.5 && bas.y - K.position.y < 2.5) gizle = true;
      if (etkin === 'uz_in' || etkin === 'uc_in') gizle = govdeUzak(K.position.x, K.position.z) < (gizli ? 1.5 : 1.1);
      if (!gizle) { K.updateMatrixWorld(); gor = gorunuyor(K); }
    }
    K.updateMatrixWorld(); gizleYumusak(gizle, dt, K); if (solV < 0.5) gor = false;
    /* önden bakışta yüzü tepedeki çubuğun altında ya da kadraj dışında kalmasın */
    var tasma = 0; if (!etkin && !gizle && rig.onT > 0.9 && trexVar()) { K.updateMatrixWorld(); PV.set(bas.x, bas.y + 1.0, bas.z).applyMatrix4(K.matrixWorldInverse); if (PV.z < -1) { PV.applyMatrix4(K.projectionMatrix); var ucB = DV.dostlar && DV.dostlar.binek && DV.dostlar.binek.ad === 'ucboynuz'; tasma = Math.max((PV.y - (ucB ? 0.66 : 0.76)) * 2.5, Math.abs(PV.x) - 0.75); } }
    rig.ust = kis((rig.ust || 0) + (tasma > 0 ? Math.min(1.6, tasma * 6) : tasma < -0.3 || rig.onT < 0.9 ? -0.4 : 0) * dt, 0, 1);
    if (D.mod === 'gizlilik' && !etkin && trexVar()) {
      var ileri = -(bas.x - K.position.x) * Math.sin(son.yaw) - (bas.z - K.position.z) * Math.cos(son.yaw);
      if (ileri > 3 && D.trex.m - o.m < 30) {
        var s2 = Math.sin(r.yon), c2 = Math.cos(r.yon), tas = -1, i, q;
        for (i = 0; i < 4; i++) {
          q = i === 0 ? PV.set(bas.x + s2 * 0.9, bas.y + 0.6, bas.z + c2 * 0.9) : i === 1 ? PV.set(r.x - s2 * 4.5, r.y + 3, r.z - c2 * 4.5) : i === 2 ? PV.set(r.x, r.y + 1, r.z) : PV.set(r.x, r.y + 4.8, r.z);
          q.applyMatrix4(K.matrixWorldInverse); if (q.z > -1) continue; q.applyMatrix4(K.projectionMatrix);
          tas = Math.max(tas, Math.abs(q.x) - 0.88, (q.y - 0.66) * 1.5);
        }
        rig.sig = kis(rig.sig + (tas > 0 ? Math.min(0.9, tas * 3) : tas < -0.2 ? -0.15 : 0) * dt, 0, 1);
      }
    }
    kadT = gor === DV.kamera.trexKadrajda ? 0 : kadT + dt; if (gor || kadT > 0.35 || gizle) { DV.kamera.trexKadrajda = gor; kadT = 0; }
  }
  DV.kamera = {
    /* Feza yine de bir gövdenin ardında kalırsa: gövde malzemesi bu dairede (piksel x,y, yarıçap; w=Feza'nın kameraya uzaklığı) noktalı saydamlaşsın. 0 = kapalı */
    delik: new THREE.Vector4(0, 0, 0, 0),
    /* deneme ölçüsü: Feza'nın boyu (ekranın payı), ayak/baş yeri, dağın ağzı ve yüzü (ndc), kalan engel bedeli (0 temiz), merceğin yerden yüksekliği */
    olc: function () { var K = DV.ctx.kamera, o = D.oyuncu; K.updateMatrixWorld(); function p(x, y, z) { PV.set(x, y, z).applyMatrix4(K.matrixWorldInverse); var on = PV.z < -0.1; PV.applyMatrix4(K.projectionMatrix); return [+PV.x.toFixed(2), +PV.y.toFixed(2), on]; }
      var a = p(o.x, o.y, o.z), b = p(o.x, o.y + 1.3, o.z), d = [9, 9, false], g = d; if (dagVar()) { dagYeri(T2); d = p(T2.x, T2.y, T2.z); dagYuz(T2); g = p(T2.x, T2.y, T2.z); }
      var c = DV.kati && DV.kati.kapsuller && (etkin || D.mod !== 'kovalamaca' && D.mod !== 'kayma' || rig.onT > 0.6 || DV.dostlar && DV.dostlar.binek) ? DV.kati.kapsuller() : null; if (gHed) T1.copy(GHV); else T1.set(o.x, o.y + 0.75, o.z);
      return { ad: etkin, boy: b[2] && a[2] ? +Math.hypot((b[0] - a[0]) * K.aspect / 2, (b[1] - a[1]) / 2).toFixed(3) : 0, ayak: a, bas: b, agiz: d, yuz: g, bed: +bedel(K.position.x, K.position.y, K.position.z, T1.x, T1.y, T1.z, c).toFixed(1), sec: GU.sec, yer: +(K.position.y - yuzeyK(K.position.x, K.position.z)).toFixed(2), fov: +K.fov.toFixed(1), yaw: son.yaw, pit: son.pit, kes: D.kamera.kesim, on: rig.onT }; },
    odak: odak, rig: rig, SAHNE: SAHNE, gizle: pencereIcin, get gizli() { return gizli || solV < 0.999; }, kapali: 0, ad: null, trexKadrajda: false,
    cekim: function (ad, gecis) {
      var ayni = (B2 || B3) && ad && ad === etkin; cek = ad && SAHNE[ad] ? ad : null; istekGecis = gecis || 0; if (!(B2 || B3) || ad && !ayni) cekT = 0;
      if (!cek && !gecis && !D.basladi) ilk = true;
    }
  };
  /* görünen çekim değişti: yumuşak geçiş (yalnız başlık, yuvadaki son kare ve uzak atlamalar kesmedir) */
  var oncekiM = 0;
  function degis(yeni, eskiAd) {
    var g = istekGecis; istekGecis = 0; cekT = 0;
    if (yeni === 'yuva_son' && eskiAd === 'yuva_kucak') DV.kamera.erit = 1; // son kare eriyerek gelir (pencere.js)
    if (ilk) { gec = null; kes(); return; }
    var uzak = son.p.distanceTo(odak) > 30 || !B2 && !B3 && od.m > 340 && od.m < 368; // kütüğün içinde yay çizmek duvardan geçer
    if (B2 && (yeni === 'zirve_gokyuzu' || yeni === 'zirve_son')) { gec = null; kes(); return; } // kalkış ve iniş tek temiz geçiş: Feza kadrajdan çıkmasın
    if (Math.abs(oncekiM - D.oyuncu.m) > 3 || eskiAd === 'kaplumbaga_in' || yeni === 'patlama') { gec = null; kes(); return; } // Feza ışınlandıysa ya da yay duvardan geçecekse temiz geçiş
    if (uzak || yeni === 'hapsirik' || yeni === 'yuva_son' || yeni === 'yuva_kucak' || yeni === 'yaprak_kay' || yeni === 'opucuk' || yeni === 'yanak' || yeni === 'baba_in' || yeni === 'zirve_varis' || yeni === 'gaga1' || yeni === 'gaga2' || yeni === 'son3' || yeni === 'kopru' || yeni === 'baslik' || eskiAd === 'baslik' && !g) { gec = null; kes(); return; }
    var h = hesap(yeni, 0, 0, sina), don = Math.abs(DV.aciFark(ham_.yaw, h.yaw));
    if (don > (B3 ? 1.0 : 1.75) && eskiAd !== 'kucakla') { gec = null; kes(); return; } // arkasını dönecek kadar fark: savurmak yerine tek temiz geçiş
    g = eskiAd === 'kucakla' && !yeni ? 2.8 : Math.max(g, yeni ? 0.7 : 1.1, don * (B3 ? 1.6 : 1.1));
    if (B3) g = Math.max(g, Math.min(2.2, son.p.distanceTo(h.p) / 7)); // uzaktaki çekime savrulmadan süzül
    gec = { kalk: yeni === 'yuva_kavusma' ? 0.55 : 0 /* yuvanın kenarının üstünden */, t: 0, sure: g, v: eskiV.lengthSq() < 400 ? eskiV.clone() : null, p: ham_.p.clone(), yaw: ham_.yaw, pit: ham_.pit, fov: ham_.fov };
  }

  /* güvence: çocuk yönetirken Feza'nın ekran x'i her karede 0,14–0,86 (|ndc| ≤ 0,70) içinde kalır; dönmeden, yana kayarak */
  function ekrandaTut(K, fov) {
    var o = D.oyuncu; K.updateMatrixWorld(); PV.set(o.x, o.y + 0.55, o.z).applyMatrix4(K.matrixWorldInverse);
    var derin = -PV.z; if (derin < 0.8) return;
    var sinir = 0.70 * derin * Math.tan(fov * PI / 360) * K.aspect, tas = PV.x > sinir ? PV.x - sinir : PV.x < -sinir ? PV.x + sinir : 0;
    if (!tas || B3 && R3.dk > 0.003) return; if (B3 && gec) tas *= yum(0.1, 0.8, gec.t / gec.sure); // davulda kare sabit; geçişte yumuşak
    var e = K.matrixWorld.elements; K.position.x += e[0] * tas; K.position.y += e[1] * tas; K.position.z += e[2] * tas; son.p.copy(K.position);
  }

  /* yakınlık gölgesi: T. rex'in yere yatık, yumuşak mor silueti; ara 6 → 1 arasında belirginleşip Feza'nın önüne uzar (tek düzlem) */
  var golge = null, golA = 0;
  function golgeKur(sahne) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256; var x = c.getContext('2d');
    /* yandan T. rex: koca kafa, açık gülen ağız, minik kollar, koşan bacaklar */
    x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.filter = 'blur(1.2px)'; x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
    function yol(n) { x.beginPath(); x.moveTo(n[0], n[1]); for (var i = 2; i < n.length; i += 4) x.quadraticCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3]); x.fill(); }
    function cizgi(w, n) { x.lineWidth = w; x.beginPath(); x.moveTo(n[0], n[1]); for (var i = 2; i < n.length; i += 2) x.lineTo(n[i], n[i + 1]); x.stroke(); }
    yol([4, 112, 40, 168, 100, 196, 160, 200, 168, 150, 178, 120, 168, 100, 110, 108, 84, 140, 50, 140, 4, 112]); // kuyruk + gövde + boyun
    yol([112, 80, 108, 12, 178, 12, 250, 18, 250, 62, 250, 76, 232, 78, 190, 80, 176, 96, 196, 114, 232, 108, 246, 112, 232, 130, 190, 148, 140, 132, 108, 120, 112, 80]); // kafa + açık ağız
    cizgi(13, [160, 148, 194, 158, 200, 174]); cizgi(30, [104, 180, 82, 214, 74, 240]); cizgi(17, [74, 244, 106, 246]); cizgi(28, [140, 184, 170, 210, 168, 232]); cizgi(16, [170, 236, 202, 230]);
    for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(190 + i * 13, 78); x.lineTo(196 + i * 13, 90); x.lineTo(202 + i * 13, 78); x.fill(); } // yuvarlak gülüşte minik dişler
    x.fillStyle = '#000'; x.beginPath(); x.arc(166, 42, 11, 0, 7); x.fill();
    var g = new THREE.PlaneGeometry(1, 1, 6, 16), t = new THREE.CanvasTexture(c);
    golge = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x3c3fb4, alphaMap: t, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    golge.frustumCulled = false; golge.renderOrder = 3; golge.visible = false; golge.userData.uv = g.attributes.uv.array.slice(); sahne.add(golge);
  }
  function golgeGuncelle(dt, sahne) {
    var ara = araM(), o = D.oyuncu, hedef = D.kontrol && rig.onT < 0.1 && D.mod === 'kovalamaca' && trexVar() && D.trex.hal !== 'ye' ? yum(6.8, 1.5, ara) : 0;
    golA = yaklas(golA, hedef, 3, dt); if (golA < 0.01) { if (golge) golge.visible = false; return; }
    if (!golge) golgeKur(sahne);
    golge.visible = true; golge.material.opacity = 0.28 * Math.min(1, golA * 3);
    var yakinU = o.m - 1.7, uc = o.m + kar(2.2, 6, golA), boy = uc - yakinU, en = kar(3.6, 5.2, golA), kos = Math.sin(D.t * 7), P_ = golge.geometry.attributes.position, uv = golge.userData.uv, i; // koşar gibi sallanır
    for (i = 0; i < P_.count; i++) { var u = uv[i * 2], v = uv[i * 2 + 1], m = yakinU + v * boy + Math.abs(kos) * 0.22 * v, d = od.d + (u - 0.5) * en + kos * 0.16 * v, xx = Y.egri(m) + d; P_.setXYZ(i, xx, Math.max(Y.yukseklik(xx, -m), od.y - 0.4) + 0.07, -m); }
    P_.needsUpdate = true;
  }

  DV.modul('kamera', {
    kur: function (c) { if (B2) kur2(); else if (B3) kur3(); else if (!golge) golgeKur(c.sahne); /* ısıtmada derlensin, oyunda takılmasın */ DV.on('isinla', function () { ilk = true; }); DV.on('sifirla', function () { ilk = true; gozB = 0; }); DV.on('hazir', engelKur); engelKur(); DV.dene('solKur', solKur); },
    guncelle: function (dt, t, c) {
      if (kesildi > 0 && --kesildi === 0) D.kamera.kesim = false;
      rigGuncelle(dt, ilk);
      if (B2) { if (!D.kontrol) { kapTut = etkin === 'kap' ? 0.75 : etkin === 'kaplumbaga_in' ? 0.9 : etkin === 'anne_in' ? 1.5 /* zirve sahnesi başlayana dek oyun görüntüsüne dönme */ : 0; tutAd = etkin; } else if (kapTut > 0) kapTut -= dt; }
      var yeni = B2 ? (D.kontrol ? (kapTut > 0 ? tutAd /* pterodaktil havalanana dek yandan bak */ : D.an === 'dag' && D.oyuncu.m < 797.5 && !binek2() ? 'anne_bin' /* anne merceğin üstünden geçmesin */ : null) : cek) : B3 ? (D.kontrol && cek !== 'kum_atla' ? null : cek) : D.mod === 'binek' ? cek || 'uz_ust' : D.kontrol || (cek === 'hapsirik' && od.m > 340 && od.m < 368) || (cek === 'kutuk_goz' && D.oyuncu.m < 353.7 && (gozB += dt) < 3) /* Feza deliğin önüne varana dek arkasından */ ? null : cek; // çocuk yönetirken hep arkadan; kütüğün içinde de (dışarıdan çekim duvardan geçer)
      if (yeni !== etkin) { var eski = etkin; etkin = yeni; DV.kamera.ad = yeni; degis(yeni, eski); }
      ilk = false; oncekiM = D.oyuncu.m;
      cekT += dt; hesap(etkin, cekT, dt, ara);
      if (gec) { // Feza'nın etrafında yay çizerek geç: içinden geçme, dönüşte onu kaybetme
        if (gec.v && (yeni || B2 || B3)) gec.p.addScaledVector(gec.v, dt * Math.exp(-gec.t / 0.28)); gec.t += dt; var k = kis(gec.t / gec.sure, 0, 1); k = k * k * k * (k * (k * 6 - 15) + 10);
        if (!etkin && !B2 && gec.ox !== undefined) { var tk = yum(0, 0.35, gec.t); gec.p.x += (odak.x - gec.ox) * tk; gec.p.z += (odak.z - gec.oz) * tk; } gec.ox = odak.x; gec.oz = odak.z; /* oyuna dönüşte Feza koşup uzaklaşmasın: kamera onunla gelir */
        var ax = gec.p.x - odak.x, az = gec.p.z - odak.z, bx = ara.p.x - odak.x, bz = ara.p.z - odak.z;
        var a0 = Math.atan2(ax, az), a1 = a0 + DV.aciFark(a0, Math.atan2(bx, bz)) * k, R = kar(Math.hypot(ax, az), Math.hypot(bx, bz), k);
        var s0 = DV.aciFark(a0 , gec.yaw), s1 = DV.aciFark(Math.atan2(bx, bz), ara.yaw);
        P.set(odak.x + Math.sin(a1) * R, kar(gec.p.y, ara.p.y, k), odak.z + Math.cos(a1) * R);
        P.y = Math.max(P.y, Y.yukseklik(P.x, P.z) + 0.35) + gec.kalk * Math.sin(PI * k);
        son.p.copy(P); son.yaw = a1 + s0 + DV.aciFark(s0, s1) * k; son.pit = kar(gec.pit, ara.pit, k); son.fov = kar(gec.fov, ara.fov, k);
        if (gec.t >= gec.sure) gec = null;
      } else { son.p.copy(ara.p); son.yaw = ara.yaw; son.pit = ara.pit; son.fov = ara.fov; }
      ham_.p.copy(son.p); ham_.yaw = son.yaw; ham_.pit = son.pit; ham_.fov = son.fov; koru(dt); katiIt(dt);
      /* en çok 58°/sn dön: 5 yaşın midesi için (kesmede sınır yok) */
var kat = etkin ? 0 : dYon * PI * (DV.kamera.on || 0); // öne/arkaya dönüş payı sınıra girmez
      if (kesildi || gec || dt <= 0 || etkin === 'geri_don' || etkin === 'uz_ust' || rig.hy > 0 || rig.hyD > 0) sonYaw = son.yaw - kat; else { var dy = DV.aciFark(sonYaw, son.yaw - kat), dm = (D.kontrol ? (rig.onT > 0.001 && rig.onT < 0.999 ? 0.3 /* öne/arkaya dönüşle toplamı 120°/sn altında */ : 0.43) : 1.01) * dt; sonYaw += kis(dy, -dm, dm); son.yaw = sonYaw + kat; }
      if (dt > 0) { if (D.kamera.kesim) eskiV.set(0, 0, 0); else eskiV.subVectors(son.p, eskiP).multiplyScalar(1 / dt); eskiP.copy(son.p); }
      rig.hyD = rig.hy > 0 ? 0.3 : Math.max(0, (rig.hyD || 0) - dt);
      var K = c.kamera; K.position.copy(son.p); K.rotation.set(son.pit, son.yaw, B2 && !etkin ? R2.yat : 0, 'YXZ');
      /* kovalamacada merceğin dibinden geçen kemik/kütük/mantar ekranı kaplamasın */
      if (!K.userData.yakin) K.userData.yakin = K.near;
      var yakinD = B3 ? (D.mod === 'kovalamaca' && !etkin ? 1.6 : K.userData.yakin) : B2 && D.mod === 'ucus' && !etkin ? 4.9 : B2 && etkin && /^zirve_(ucus|kavusma|oksa|kanat|son)$/.test(cek || '') ? yakinZ(K) : D.mod === 'kovalamaca' && !etkin && !(D.oyuncu.m > 338 && D.oyuncu.m < 372) ? 2.2 : !B2 && etkin && /^yuva_(varis|kukre|kavusma|oksa)$/.test(etkin) && !(etkin === 'yuva_kavusma' && yuzde) ? 2.4 : K.userData.yakin; if (K.near !== yakinD) { K.near = yakinD; K.updateProjectionMatrix(); }
      if (!etkin && (D.kontrol || D.basladi && !B2)) ekrandaTut(K, son.fov);
      /* uzunboyunun tepesinde Feza'nın başı yol çubuğunun altında kalmasın: tepesinde ekranın en az %15'i boş (geçişler dahil) */
      if (etkin === 'uz_bin' || etkin === 'uz_yuksel' || etkin === 'uz_ust') {
        var o_ = D.oyuncu; K.updateMatrixWorld(); PV.set(o_.x, o_.y + 1.05, o_.z).applyMatrix4(K.matrixWorldInverse);
        if (PV.z < -0.5) { var tasB = Math.atan2(PV.y, -PV.z) - Math.atan(0.66 * Math.tan(son.fov * PI / 360)); if (tasB > 0) K.rotation.x += tasB; }
      }
      /* kemiği zıplayıp kaparken başı üstten çıkmasın: o sırada görüş yumuşakça açılır */
      rig.yeT = D.trex.hal === 'ye' ? (rig.yeT || 0) + dt : 0;
      var kpH = 1; if (rig.yeT > 0.5 && rig.yeT < 2.3 && !etkin && !B3 && rig.onT > 0.5 && trexVar()) { K.updateMatrixWorld(); trexBas(T1); PV.set(T1.x, T1.y + 0.55, T1.z).applyMatrix4(K.matrixWorldInverse); if (PV.z < -1) kpH = kis(PV.y / -PV.z / (0.6 * Math.tan(son.fov * PI / 360)), 1, 1.38); }
      rig.kg = yaklas(rig.kg || 1, kpH, 5, dt); rig.kf = yaklas(rig.kf || 1, rig.kg, rig.kg > (rig.kf || 1) ? 5 : 2, dt);
      var fovS = rig.kf > 1.002 ? 2 * Math.atan(Math.tan(son.fov * PI / 360) * rig.kf) * 180 / PI : son.fov;
      if (Math.abs(K.fov - fovS) > 0.005) { K.fov = fovS; K.updateProjectionMatrix(); }
      yukC = son.p.y - D.oyuncu.y; DV.kamera.kapali = kapanma(son.p.x, son.p.z, D.oyuncu.x, D.oyuncu.z, 0.25);
      if (B2) pteroBak(K, dt); else if (B3) babaBak(K, dt); else { trexBak(K, dt); golgeGuncelle(dt, c.sahne); }
      var dl = DV.kamera.delik, kpS = B2 && (etkin === 'kap' || etkin === 'anne_bin'), dip = (!etkin || kpS) && (dipte(son.p.x, son.p.z, son.yaw) || !kpS && rig.onT > 0.04 && rig.onT < 0.96); // dönerken merceğin dibindeki gövde saydam
      dipS = yaklas(dipS, dip ? 1 : 0, 9, dt);
      var calida = D.mod === 'gizlilik' && D.oyuncu.gizli && !etkin; // saklanırken aradaki çalı yaprakları seyrelsin: Feza apaçık
      dl0 = yaklas(dl0, (DV.kamera.kapali > 0 || calida) && !etkin || kpS && (etkin === 'kap' || kapanma(son.p.x, son.p.z, D.oyuncu.x, D.oyuncu.z, 3) > 0) ? 1 : 0, 9, dt);
      dlR = yaklas(dlR, kpS ? 3.4 : calida ? 1.9 : 1.15, 6, dt);
      if (dipS > 0.3) { /* merceğin 2,5 m yakınındaki her şey yarı saydam: dairenin merkezi çok solda, böylece her yerde aynı incelik */ var hz = 1e6; dl.set(-0.8 * hz, 0, hz, 3.0); }
      else if (dl0 < 0.01) dl.z = 0; else {
        T2.set(D.oyuncu.x, D.oyuncu.y + 0.65, D.oyuncu.z); dl.w = T2.distanceTo(son.p); K.updateMatrixWorld(); T2.project(K);
        var tw = c.cizici.domElement.width, th = c.cizici.domElement.height; dl.x = (T2.x * 0.5 + 0.5) * tw; dl.y = (T2.y * 0.5 + 0.5) * th; dl.z = dl0 * th * dlR / (2 * dl.w * Math.tan(son.fov * PI / 360)); }
      if (!DV.goruntu && c.gunes) { c.gunes.target.position.copy(odak); c.gunes.position.set(odak.x - 40, odak.y + 60, odak.z + 20); }
    }
  });
})();
