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
  var ENG = [], YAKIN = [];
  function engelKur() {
    ENG = [];
    Y.ENGEL.forEach(function (e) {
      if (e.tur === 'agac') ENG.push({ x: e.x, z: e.z, r: e.r * 1.02 });
      if (e.tur === 'gecit') [-1, 1].forEach(function (s) { ENG.push({ x: e.x + s * (e.r + e.bosluk / 2), z: e.z, r: e.r }); });
      if (e.tur === 'cali') ENG.push({ x: e.x, z: e.z, r: e.r * 0.95, h: 2 });
      if (e.tur === 'kaya') ENG.push({ x: e.x, z: e.z, r: e.r });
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
  function onYakin(m) { var L = Y.ONDEN, i; for (i = 0; i < L.length; i++) if (m + 20 > L[i][0] && m < L[i][1] + 6) return true; return false; }
  function ondenMi(m) { var L = Y.ONDEN, i; for (i = 0; i < L.length; i++) if (m >= L[i][0] && m < L[i][1]) return true; return false; }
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
    var dist = kayma ? 3.9 : giz ? 4.7 : 4.1, yuk = kayma ? 1.7 : giz ? 3.4 : 1.9, fov = kayma ? 60 : 50;
    fov += kis((od.vm - 4.5) * 1.2, 0, 5);
    var ub = DV.dostlar && DV.dostlar.binek; if (ub && ub.ad === 'ucboynuz') { dist += 1.4; yuk += 0.7; fov += 2; } // üçboynuz sırtında biraz geriden
    dist += rig.yan * 0.5; yuk += rig.yan * 0.35; fov += rig.yan * 2.5;
    /* saklanmada T. rex'in bütün gövdesi ve yüzü görünsün: sığmıyorsa geri açıl (sig trexBak'ta ölçülür) */
    if (!giz) rig.sig = y_(rig.sig, 0, 1.5);
    dist += rig.sig * 2.8; fov += rig.sig * 9;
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
    if (yiyor && !rig.yedi && !etkin && D.mod === 'kovalamaca' && !kayma && kut < 0.05 && rig.onT < 0.001 && (rig.kapN || 0) < 3 && !(o.m > 325 && o.m < 375) && !onYakin(o.m)) { rig.kap = 2.6; rig.kapN = (rig.kapN || 0) + 1; rig.kapM = o.m; }
    rig.yedi = yiyor;
    if (rig.kap > 0) { rig.kap -= dt; if (etkin || D.mod !== 'kovalamaca' || kayma) rig.kap = 0; else onde = true; }
    var kisaD = rig.kap > 0 || rig.kapGeri; rig.kapGeri = kisaD && (rig.kap > 0 || rig.onT > 0);
    rig.onT = sert ? (onde ? 1 : 0) : kis(rig.onT + (onde ? dt : -dt) / (kisaD ? 1.25 : 1.8), 0, 1);
    var e_ = yum(0, 1, rig.onT), ayna = Math.cos(PI * e_); DV.kamera.on = e_; DV.kamera.onde = onde; DV.kamera.ayna = ayna;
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
    var cyaw = rig.yaw - rig.don + PI * e_ + (ub && ub.ad === 'ucboynuz' ? 0.3 * e_ : 0), fx = -Math.sin(cyaw), fz = -Math.cos(cyaw), sx = -fz, sz = fx;
    /* Feza yana gidince ekranda da biraz yana gitsin: kamera kayışı kısmi izler */
    rig.lat = y_(rig.lat, kis(od.d * 0.38, -2.5, 2.5) * (1 - kut) * ayna, 4);

    var yay = Math.sin(PI * e_); // dönüşün ortası: biraz sokul ve yüksel, gövdeler araya girmesin
    /* önden bakışta biraz dar açı (uzun mercek): arkadaki T. rex büyük görünür; uzaktaysa daha dar */
    rig.onF = y_(rig.onF || 45, kar(47, 43, yum(4, 10, ara)), 1.2);
    var D_ = kar(rig.dist, 5.3, e_) * (1 - 0.08 * yay) + (rig.ust || 0) * 1.0 * e_, L = rig.lat, gfov = kar(rig.fov, rig.onF, e_) + (rig.ust || 0) * 6 * e_, ey = kar((giz ? 0.34 : 0.40) + rig.sig * 0.14, 0.43 + (rig.ust || 0) * 0.14, e_);
    if (ub && ub.ad === 'ucboynuz') { D_ = kar(D_, 7.7, e_); ey = kar(ey, -0.15 + (rig.ust || 0) * 0.24, e_); gfov += 2 * e_; } // önden: üçboynuz + Feza altta-ortada tam, T. rex hemen arkada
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
    var px = odak.x - fx * D_ - sx * L, pz = odak.z - fz * D_ - sz * L;
    /* merceği gövde ve kayaların dışında tut */
    for (i = 0; i < ENG.length; i++) { var e = ENG[i]; if (e.h || Math.abs(e.z - pz) > 6) continue; var ax = px - e.x, az = pz - e.z, u = uzk(ax, az) || 0.01, q = e.r + 0.7; if (u < q) { px = e.x + ax / u * q; pz = e.z + az / u * q; } }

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
    if (!giz && D.mod === 'kovalamaca' && !kayma && !(ub && ub.ad === 'ucboynuz')) rigP.y = Math.min(rigP.y, hy + Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz) * (0.36 + Math.max(0, -rig.egim)));
    /* üçboynuzda önden: T. rex yana kaçsa da kadrajda kalsın (bakış en çok ~17° ona döner) */
    var ud = 0; if (ub && ub.ad === 'ucboynuz' && e_ > 0.5 && trexVar()) { var ry = Math.atan2(rigP.x - D.trex.x, rigP.z - D.trex.z), fa = DV.aciFark(cyaw, Math.atan2(rigP.x - odak.x, rigP.z - odak.z)); ud = kis((fa + DV.aciFark(cyaw, ry)) * 0.5, -0.3, 0.3) * yum(0.5, 1, e_); }
    rig.ud = sert ? ud : y_(rig.ud || 0, ud, 2);
    var yatay = Math.max(2.5, (odak.x - px) * fx + (odak.z - pz) * fz), ty = Math.tan(gfov * PI / 360);
    var pit = Math.atan2(hy - rigP.y, yatay) + Math.atan(ey * ty);
    /* dönüşün ortasında bakış T. rex'e doğru kayar (Feza kadrajda kalır) */
    var yd = 0; if (yay > 0.01 && D.mod === 'kovalamaca' && !giz && !(ub && ub.ad === 'ucboynuz') && trexVar()) yd = kis(DV.aciFark(cyaw, Math.atan2(rigP.x - D.trex.x, rigP.z - D.trex.z)) * 0.45, -0.34, 0.34) * yay * yum(0.1, 0.45, e_);
    rigA.yaw = cyaw + rig.ud + yd; rigA.pit = kis(pit, -0.62, 0.3); rigA.fov = gfov * (DV.ctx.kamera.aspect < 1.2 ? 1.12 : 1);
    /* HEYKEL anı: kamera Feza'nın omzunun ardına yumuşakça sokulur — Feza'nın duruşu ve T. rex'in süzen yüzü aynı karede */
    var hf = D.heykel && D.heykel.faz; rig.hk = y_(rig.hk || 0, giz && trexVar() && (hf === 'uyari' || hf === 'bak') && r.m - o.m > 2 && r.m - o.m < 26 ? 1 : 0, 2.2);
    /* 'bak': kamera alçalıp Feza'ya sokulur (hb); T. rex burnunu Feza'ya uzatınca (heykel.yakin) yandan yakın plan (hy), 4,4. sn'de geri döner */
    var bk = hf === 'bak'; rig.hb = y_(rig.hb || 0, bk ? 1 : 0, 2);
    rig.hy = y_(rig.hy || 0, bk && giz && D.heykel.yakin && D.heykel.t > 1.1 && !(D.heykel.t > 4.4) ? 1 : 0, 2.6); if (rig.hy < 0.005) rig.hy = 0;
    if (rig.hk > 0.005) {
      trexBas(T2); var ux = T2.x - odak.x, uz = T2.z - odak.z, uu = uzk(ux, uz) || 1; ux /= uu; uz /= uu; var hx = -uz, hz = ux; if (hx > 0) { hx = -hx; hz = -hz; }
      var hb = yum(0, 1, rig.hb), qg = kar(5.6, 3.7, hb), qs = kar(1.7, 1.5, hb), qx = odak.x - ux * qg + hx * qs, qy = od.y + kar(2.6, 1.5, hb), qz = odak.z - uz * qg + hz * qs;
      var fu = uzk(odak.x - qx, odak.z - qz), ru = uzk(T2.x - qx, T2.z - qz), y0 = Math.atan2(qx - odak.x, qz - odak.z), y2 = y0 + DV.aciFark(y0, Math.atan2(qx - T2.x, qz - T2.z)) * 0.55;
      var a0 = Math.atan2(od.y - qy, fu), a1 = Math.atan2(T2.y + 1.0 - qy, ru), yf = kar(kis((a1 - a0) / 1.08, 0.30, 0.58), 0.40, hb), hk = yum(0, 1, rig.hk); // yf: yarım görüş açısı; yüz, üstteki "dur" levhasının altında kalır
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
  function grup(t, p, b, aci, yuk, uzak) {
    var o = D.oyuncu, y0 = zemin(o); trexBas(GR);
    var ux = o.x - GR.x, uz = o.z - GR.z, L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L;
    var sx = -uz, sz = ux; if (sx > 0) { sx = -sx; sz = -sz; }
    var vert = kis(GR.y + 1.1 - y0, 2.3, 6), R = Math.max((Math.min(L, 8) * Math.cos(aci) + 2.6) / 0.93, vert / 0.66), dt = D.t - grT; grT = D.t; // yatay ve dikey sığacak uzaklık (görüş açısı 40°)
    var mx = o.x - ux * L * 0.46, mz = o.z - uz * L * 0.46, my = y0 + vert * 0.43;
    if (dt < 0 || dt > 0.25) { GRs.set(mx, my, mz); grR = R; } else { var k = 1 - Math.exp(-3 * dt); GRs.x += (mx - GRs.x) * k; GRs.y += (my - GRs.y) * k; GRs.z += (mz - GRs.z) * k; grR += (R - grR) * k; }
    var dx = sx * Math.cos(aci) + ux * Math.sin(aci), dz = sz * Math.cos(aci) + uz * Math.sin(aci);
    var R_ = grR + (uzak || 0); p.set(GRs.x + dx * R_, y0 + 1.35 + (vert - 2.3) * 0.15 + (yuk || 0), GRs.z + dz * R_); b.copy(GRs); return 40;
  }
  /* koltuğa göre: kamera (geri, yan sağa +, yukarı), bakış (ileri, yan, yukarı) */
  function goreli(C, geri, yan, yuk, ileri, byan, byuk, p, b) {
    var m = -C.z, fx = Y.egri(m + 4) - Y.egri(m - 4), fz = -8, L = Math.hypot(fx, fz); fx /= L; fz /= L; var sx = -fz, sz = fx;
    p.set(C.x - fx * geri + sx * yan, C.y + yuk, C.z - fz * geri + sz * yan); b.set(C.x + fx * ileri + sx * byan, C.y + byuk, C.z + fz * ileri + sz * byan);
  }
  var SAHNE = {
    /* uzunboyun: bin → yüksel → tepe (oyunun en büyük "vay" anı: yavaş, geniş, titremesiz) → in */
    uz_bin: function (t, p, b) { goreli(koltuk(), 7, -5.5, 2.4, 3, 1.5, 0.8, p, b); return 56; },
    /* yükseliş: kamera başla birlikte yükselir, vadi açılır */
    uz_yuksel: function (t, p, b) { var k = yk(0.3, 4, t); goreli(koltuk(), kar(3.4, 4.1, k), kar(-3.4, -2.8, k), kar(0.6, 1.7, k), kar(2, 5, k), kar(0, 0.4, k), kar(0.9, -0.5, k), p, b); return 46 + 8 * k; },
    /* tepe: başın arkası-yanı; yavaş yay; bir an yana süzülüp aşağıdaki küçücük T. rex'e bakar (Feza hep kadrajda; yana geçiş 90°'yi aşmaz, parmak yönü ters dönmez) */
    uz_ust: function (t, p, b) { var C = koltuk(), bak_ = yk(2.6, 4.6, t) * (1 - yk(6.2, 8.4, t)), r = D.trex, a = 0.6 + 0.12 * Math.sin(t * 0.5) + 0.75 * bak_, R = 4 + 1.6 * bak_;
      goreli(C, R * Math.cos(a), -R * Math.sin(a), 1.7 + 0.4 * bak_, 5, 0.4, -0.5, p, b);
      if (bak_ > 0.001 && trexVar()) { var w = 0.62 * bak_; T1.set(C.x, C.y + 0.6, C.z).sub(p).normalize(); T2.set(r.x, r.y + 2.5, r.z).sub(p).normalize(); T1.lerp(T2, w).normalize().multiplyScalar(8).add(p); b.lerp(T1, Math.min(1, bak_ * 1.4)); }
      /* boyun yana tam salınınca Feza ekranın ortasında kalsın: bakış, koltuğun yönüne doğru kayar */
      var fov = 49 + 23 * bak_, o = D.oyuncu, yb = Math.atan2(b.x - p.x, b.z - p.z), fark = DV.aciFark(yb, Math.atan2(o.x - p.x, o.z - p.z)), sinir = Math.atan(0.34 * Math.tan(fov * PI / 360) * DV.ctx.kamera.aspect), tas = fark - kis(fark, -sinir, sinir);
      if (tas) { var vx = b.x - p.x, vz = b.z - p.z, co = Math.cos(tas), si = Math.sin(tas); b.x = p.x + vx * co + vz * si; b.z = p.z - vx * si + vz * co; }
      return fov; },
    uz_in: function (t, p, b) { var k = yk(0, 4, t); goreli(koltuk(), kar(3.3, 5.5, k), kar(-2.3, -3.6, k), kar(1.6, 2.1, k), kar(5, 3.5, k), kar(0.4, 0, k), kar(-0.5, -0.4, k), p, b); return 49 + 3 * k; },
    uc_bin: function (t, p, b) { var k = yk(0, 1.4, t); goreli(koltuk(), 5 + k, -4.2, 2.1 + 0.3 * k, 1, 0, 0.3, p, b); return 50; },
    uc_in: function (t, p, b) { var k = yk(0, 2.5, t); goreli(koltuk(), -4.6 + k * 0.4, 3.8, 1.7, 0, 0, 0.5, p, b); return 50; },
    /* yuva kükremesi: Feza, yavru ve anne birlikte; yandan geniş */
    yuva_kukre: function (t, p, b) { return grup(t, p, b, 0.75); },
    yuva_besle: function (t, p, b) { // yediren Feza: sırtı solda önde, annenin yüzü sağda, yavru arada; sabit (hafif nefes)
      var o = D.oyuncu, n = Math.sin(t * 1.1) * 0.02; nokta(o.m + 2.2, o.d - 1.7, 1.6 + n, p); nokta(o.m - 2.4, o.d - 0.1, 0.95 + n * 0.5, b); return 44; },
    baslik: function (t, p, b) { nokta(-3 + Math.sin(t * 0.13) * 0.6, 2.2 + Math.sin(t * 0.17) * 0.5, 2.2, p); nokta(40, -2, 7.5, b); return 48; },
    /* oyunun ilk duygusal anı: alçak (yavrunun göz hizası), yakın, yandan üç çeyrek — yumurta/yavru önde solda, Feza sağda */
    yumurta_catla: function (t, p, b) { var n = Math.sin(t * 1.3) * 0.02; nokta(29.95, -0.55 + n, 0.68 + n, p); nokta(26.2, 1.0, 0.66, b); return 30; },
    /* kucaklama: yarım gövde, yanak yanağa; sonra kamera yumuşakça Feza'nın arkasına döner (degis) */
    kucakla: function (t, p, b) { var o = D.oyuncu, k = yk(0, 3, t), y = zemin(o), a = o.yon + 0.42, R = 2.75 - 0.25 * k; p.set(o.x + Math.sin(a) * R, y + 0.98, o.z + Math.cos(a) * R); b.set(o.x, y + 0.8, o.z); return 34; },
    halka: function (t, p, b) { var k = yk(0, 3, t); nokta(72.4, 2.5, 0.42 + k * 0.12, p); nokta(68.8, 1.55, 0.42, b); return 44; },
    /* ilk çıkış: hep geniş ve uzak; Feza önde, annenin bütün gövdesi ekran boyunun %60'ını geçmez */
    /* arkadan ses gelince: kamera Feza'nın çevresinden yumuşakça arkaya döner; çocuk dinozorun ARKADA olduğunu görür */
    geri_don: function (t, p, b) {
      var o = D.oyuncu, k = yk(0, 2.4, t), a = Math.PI * k, R = 6.4 + 1.1 * k; cikisKare(0, p, b); var bx = b.x, by = b.y, bz = b.z;
      nokta(o.m - Math.cos(a) * R, kar(o.d, 2.6, k) - Math.sin(a) * R * 0.75, 2.9 - 0.6 * k, p); var u = kis(k * 5 - 4, 0, 1); fz(1.15, b); // dönüş boyunca Feza ortada
      b.x = kar(b.x, bx, u); b.y = kar(b.y, by, u); b.z = kar(b.z, bz, u); return 50 - 10 * k; },
    trex_birikinti: function (t, p, b) { return cikisKare(0, p, b); },
    trex_cikis: function (t, p, b) { return cikisKare(yk(0, 3, t), p, b); },
    /* "şşş" oyunu: duvara doğru bakar. Feza ve yavru yakında, merkezin hemen sağında, yüzü kameraya; başının solunda budak deliği ve koca göz (kamera deliğe dik bakmalı, yoksa göz görünmez). Feza için yer: yer(355.48, -0.35, 354.7, 1.05) */
    kutuk_sus: function (t, p, b) { var k = yk(0, 5, t); nokta(354.7, 1.02 - k * 0.07, 1.05, p); nokta(355.45, -0.8, 0.82, b); return 57 - 2 * k; },
    kutuk_goz: function (t, p, b) { var n = DV.senaryo.gozNoktasi(), k = yk(0, 4, t); p.set(31.3 - k * 0.3, 41.0 + k * 0.1, -353.7); b.set(n.x, n.y - 0.32 + k * 0.16, n.z + 0.1); return 58 - 4 * k; },
    egrelti_gecis: function (t, p, b) { var k = yk(0, 3.2, t); nokta(363.6 + k * 1.2, 2.0, 2.9 + k * 0.4, p); nokta(379, -2.6, 0.9, b); return 52; },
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
    yuva_kavusma: function (t, p, b) { return grup(t, p, b, 0.9); },
    /* afiş kareleri: çocuk boyundan, üç çeyrek önden; solda Feza + yavru, sağda annenin yüzü, arkada tam gökkuşağı (dünya: m ileri, d sağa) */
    yuva_oksa: function (t, p, b) { var fov = grup(t, p, b, 0.22, 0.75, 1.5), k = yk(1.5, 4.5, t), o = D.oyuncu; // son 3 sn: yavaşça ~%30 yaklaş — Feza'nın yüzü ve annenin gözü
      if (k > 0) { if (DV.trex && DV.trex.goz) DV.trex.goz(T1); else trexBas(T1); T2.set(o.x, zemin(o) + 0.95, o.z).lerp(T1, 0.3); T2.y = zemin(o) + 0.95; b.lerp(T2, k); }
      return 2 * Math.atan(Math.tan(fov * Math.PI / 360) / (1.12 + 0.3 * k)) * 180 / Math.PI; },
    /* SON KARE, kitap kapağı: ortada Feza ve yavru, annenin kocaman başı yanlarında, solda yumurtadan çıkan kardeşler, arkada gök (üst yıldızlar ve düğmeler yüzleri örtmez) */
    yuva_son: function (t, p, b) { var k = yk(0, 9, t); nokta(764.5 + k * 0.15, -0.2, 2.92 - k * 0.04, p); nokta(770, 3.2, 1.55, b); return 37.2 - k * 0.4; }
  };

  function kes() { D.kamera.kesim = true; kesildi = 2; }
  var sonYaw = 0, dl0 = 0, kesildi = 0, gizli = false, gizliM = [], son = { p: v3(), yaw: 0, pit: 0, fov: 50 };
  var ara = { p: v3(), yaw: 0, pit: 0, fov: 50 }, sina = { p: v3(), yaw: 0, pit: 0, fov: 50 };
  function hesap(ad, t, dt, o) { // o: {p, yaw, pit, fov}
    if (!ad) { o.p.copy(rigP); o.yaw = rigA.yaw; o.pit = rigA.pit; o.fov = rigA.fov; return o; }
    var f = SAHNE[ad](t, o.p, B), gy = Y.yukseklik(o.p.x, o.p.z) + 0.25; if (o.p.y < gy) o.p.y = gy;
    if (o.b === undefined) o.b = v3(); if (cekT <= dt) o.b.copy(B); else o.b.lerp(B, 1 - Math.exp(-6 * dt)); B.copy(o.b);
    var x = B.x - o.p.x, y = B.y - o.p.y, z = B.z - o.p.z; o.yaw = Math.atan2(-x, -z); o.pit = Math.atan2(y, Math.hypot(x, z)); o.fov = f; return o;
  }
  /* Arkadaki T. rex merceğin önüne / içine girmesin: ana görüntüde çizilmez (gölgesi kalır), yüzünü köşedeki pencere gösterir */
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
  function trexBak(K, dt) {
    var r = D.trex, o = D.oyuncu, gor = false, gizle = false;
    if (trexVar()) {
      trexBas(bas); var s = Math.sin(r.yon), c = Math.cos(r.yon), geride = r.m < o.m - 3.5, kovalama = D.mod === 'kovalamaca';
      if (!etkin && kovalama) { // önden bakışta görünür: dönerken mercek gövdesinin içinde ya da o, Feza'yı örtüyor değilse (erken görünsün)
        gizle = rig.onT < (DV.kamera.onde ? 0.12 : 0.55); // geri dönerken erken çekilsin: başı merceğin önünden geçmesin
        if (!gizle && rig.onT < 0.92) { var ax = bas.x + s * 1.2, az = bas.z + c * 1.2; gizle = parcaUzak(K.position.x, K.position.z, ax, az, ax - s * 9, az - c * 9) < 3 || parcaUzak(ax - s * 1.5, az - c * 1.5, K.position.x, K.position.z, o.x, o.z) < 1.6 && PT[0] < 0.85; }
      }
      else if (!etkin && geride) { // burun ya da sırt mercekle Feza arasına giriyor mu
        var fx = -Math.sin(son.yaw), fz = -Math.cos(son.yaw);
        var burun = (bas.x + s * 1.2 - K.position.x) * fx + (bas.z + c * 1.2 - K.position.z) * fz;
        gizle = burun > -2.5;
      }
      if (!etkin && !gizle && !kovalama && Math.hypot(bas.x - K.position.x, bas.z - K.position.z) < 3.5 && bas.y - K.position.y < 2.5) gizle = true;
      if (!gizle) { K.updateMatrixWorld(); gor = gorunuyor(K); }
    }
    trexGizle(gizle);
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
    odak: odak, rig: rig, SAHNE: SAHNE, gizle: trexGizle, get gizli() { return gizli; }, kapali: 0, ad: null, trexKadrajda: false,
    cekim: function (ad, gecis) {
      cek = ad && SAHNE[ad] ? ad : null; istekGecis = gecis || 0; cekT = 0;
      if (!cek && !gecis && !D.basladi) ilk = true;
    }
  };
  /* görünen çekim değişti: yumuşak geçiş (yalnız başlık, yuvadaki son kare ve uzak atlamalar kesmedir) */
  function degis(yeni, eskiAd) {
    var g = istekGecis; istekGecis = 0; cekT = 0;
    if (ilk) { gec = null; kes(); return; }
    var uzak = son.p.distanceTo(odak) > 30 || od.m > 340 && od.m < 368; // kütüğün içinde yay çizmek duvardan geçer
    if (uzak || yeni === 'hapsirik' || yeni === 'yuva_son' || yeni === 'baslik' || eskiAd === 'baslik' && !g) { gec = null; kes(); return; }
    var h = hesap(yeni, 0, 0, sina), don = Math.abs(DV.aciFark(son.yaw, h.yaw));
    if (don > 1.75 && eskiAd !== 'kucakla') { gec = null; kes(); return; } // arkasını dönecek kadar fark: savurmak yerine tek temiz geçiş
    g = eskiAd === 'kucakla' && !yeni ? 2.4 : Math.max(g, yeni ? 0.7 : 1.1, don * 1.1);
    gec = { t: 0, sure: g, p: son.p.clone(), yaw: son.yaw, pit: son.pit, fov: son.fov };
  }

  /* güvence: çocuk yönetirken Feza'nın ekran x'i her karede 0,14–0,86 (|ndc| ≤ 0,70) içinde kalır; dönmeden, yana kayarak */
  function ekrandaTut(K, fov) {
    var o = D.oyuncu; K.updateMatrixWorld(); PV.set(o.x, o.y + 0.55, o.z).applyMatrix4(K.matrixWorldInverse);
    var derin = -PV.z; if (derin < 0.8) return;
    var sinir = 0.70 * derin * Math.tan(fov * PI / 360) * K.aspect, tas = PV.x > sinir ? PV.x - sinir : PV.x < -sinir ? PV.x + sinir : 0;
    if (!tas) return;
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
    kur: function (c) { if (!golge) golgeKur(c.sahne); /* ısıtmada derlensin, oyunda takılmasın */ DV.on('isinla', function () { ilk = true; }); DV.on('sifirla', function () { ilk = true; }); DV.on('hazir', engelKur); engelKur(); },
    guncelle: function (dt, t, c) {
      if (kesildi > 0 && --kesildi === 0) D.kamera.kesim = false;
      rigGuncelle(dt, ilk);
      var yeni = D.mod === 'binek' ? cek || 'uz_ust' : D.kontrol || (cek === 'hapsirik' && od.m > 340 && od.m < 368) ? null : cek; // çocuk yönetirken hep arkadan; kütüğün içinde de (dışarıdan çekim duvardan geçer)
      if (yeni !== etkin) { var eski = etkin; etkin = yeni; DV.kamera.ad = yeni; degis(yeni, eski); }
      ilk = false;
      cekT += dt; hesap(etkin, cekT, dt, ara);
      if (gec) { // Feza'nın etrafında yay çizerek geç: içinden geçme, dönüşte onu kaybetme
        gec.t += dt; var k = kis(gec.t / gec.sure, 0, 1); k = k * k * k * (k * (k * 6 - 15) + 10);
        var ax = gec.p.x - odak.x, az = gec.p.z - odak.z, bx = ara.p.x - odak.x, bz = ara.p.z - odak.z;
        var a0 = Math.atan2(ax, az), a1 = a0 + DV.aciFark(a0, Math.atan2(bx, bz)) * k, R = kar(Math.hypot(ax, az), Math.hypot(bx, bz), k);
        var s0 = DV.aciFark(a0 , gec.yaw), s1 = DV.aciFark(Math.atan2(bx, bz), ara.yaw);
        P.set(odak.x + Math.sin(a1) * R, kar(gec.p.y, ara.p.y, k), odak.z + Math.cos(a1) * R);
        P.y = Math.max(P.y, Y.yukseklik(P.x, P.z) + 0.35);
        son.p.copy(P); son.yaw = a1 + s0 + DV.aciFark(s0, s1) * k; son.pit = kar(gec.pit, ara.pit, k); son.fov = kar(gec.fov, ara.fov, k);
        if (gec.t >= gec.sure) gec = null;
      } else { son.p.copy(ara.p); son.yaw = ara.yaw; son.pit = ara.pit; son.fov = ara.fov; }
      /* en çok 58°/sn dön: 5 yaşın midesi için (kesmede sınır yok) */
var kat = etkin ? 0 : PI * (DV.kamera.on || 0); // öne/arkaya dönüş payı sınıra girmez
      if (kesildi || gec || dt <= 0 || etkin === 'geri_don' || etkin === 'uz_ust' || rig.hy > 0 || rig.hyD > 0) sonYaw = son.yaw - kat; else { var dy = DV.aciFark(sonYaw, son.yaw - kat), dm = (D.kontrol ? 0.43 : 1.01) * dt; sonYaw += kis(dy, -dm, dm); son.yaw = sonYaw + kat; }
      rig.hyD = rig.hy > 0 ? 0.3 : Math.max(0, (rig.hyD || 0) - dt);
      var K = c.kamera; K.position.copy(son.p); K.rotation.set(son.pit, son.yaw, 0, 'YXZ');
      /* kovalamacada merceğin dibinden geçen kemik/kütük/mantar ekranı kaplamasın */
      if (!K.userData.yakin) K.userData.yakin = K.near;
      var yakinD = D.mod === 'kovalamaca' && !etkin && !(D.oyuncu.m > 338 && D.oyuncu.m < 372) ? 2.2 : K.userData.yakin; if (K.near !== yakinD) { K.near = yakinD; K.updateProjectionMatrix(); }
      if (D.kontrol && !etkin) ekrandaTut(K, son.fov);
      /* uzunboyunun tepesinde Feza'nın başı yol çubuğunun altında kalmasın: tepesinde ekranın en az %15'i boş (geçişler dahil) */
      if (etkin === 'uz_bin' || etkin === 'uz_yuksel' || etkin === 'uz_ust') {
        var o_ = D.oyuncu; K.updateMatrixWorld(); PV.set(o_.x, o_.y + 1.05, o_.z).applyMatrix4(K.matrixWorldInverse);
        if (PV.z < -0.5) { var tasB = Math.atan2(PV.y, -PV.z) - Math.atan(0.66 * Math.tan(son.fov * PI / 360)); if (tasB > 0) K.rotation.x += tasB; }
      }
      /* kemiği zıplayıp kaparken başı üstten çıkmasın: o sırada görüş yumuşakça açılır */
      rig.yeT = D.trex.hal === 'ye' ? (rig.yeT || 0) + dt : 0;
      var kpH = 1; if (rig.yeT > 0.5 && rig.yeT < 2.3 && !etkin && rig.onT > 0.5 && trexVar()) { K.updateMatrixWorld(); trexBas(T1); PV.set(T1.x, T1.y + 0.55, T1.z).applyMatrix4(K.matrixWorldInverse); if (PV.z < -1) kpH = kis(PV.y / -PV.z / (0.6 * Math.tan(son.fov * PI / 360)), 1, 1.38); }
      rig.kf = yaklas(rig.kf || 1, kpH, kpH > (rig.kf || 1) ? 9 : 2, dt);
      var fovS = rig.kf > 1.002 ? 2 * Math.atan(Math.tan(son.fov * PI / 360) * rig.kf) * 180 / PI : son.fov;
      if (Math.abs(K.fov - fovS) > 0.005) { K.fov = fovS; K.updateProjectionMatrix(); }
      yukC = son.p.y - D.oyuncu.y; DV.kamera.kapali = kapanma(son.p.x, son.p.z, D.oyuncu.x, D.oyuncu.z, 0.25);
      trexBak(K, dt); golgeGuncelle(dt, c.sahne);
      var dl = DV.kamera.delik, dip = !etkin && (dipte(son.p.x, son.p.z, son.yaw) || rig.onT > 0.04 && rig.onT < 0.96); // dönerken merceğin dibindeki gövde saydam
      dipS = yaklas(dipS, dip ? 1 : 0, 9, dt);
      var calida = D.mod === 'gizlilik' && D.oyuncu.gizli && !etkin; // saklanırken aradaki çalı yaprakları seyrelsin: Feza apaçık
      dl0 = yaklas(dl0, (DV.kamera.kapali > 0 || calida) && !etkin ? 1 : 0, 9, dt);
      dlR = yaklas(dlR, calida ? 1.9 : 1.15, 6, dt);
      if (dipS > 0.3) { /* merceğin 2,5 m yakınındaki her şey yarı saydam: dairenin merkezi çok solda, böylece her yerde aynı incelik */ var hz = 1e6; dl.set(-0.8 * hz, 0, hz, 3.0); }
      else if (dl0 < 0.01) dl.z = 0; else {
        T2.set(D.oyuncu.x, D.oyuncu.y + 0.65, D.oyuncu.z); dl.w = T2.distanceTo(son.p); K.updateMatrixWorld(); T2.project(K);
        var tw = c.cizici.domElement.width, th = c.cizici.domElement.height; dl.x = (T2.x * 0.5 + 0.5) * tw; dl.y = (T2.y * 0.5 + 0.5) * th; dl.z = dl0 * th * dlR / (2 * dl.w * Math.tan(son.fov * PI / 360)); }
      if (!DV.goruntu && c.gunes) { c.gunes.target.position.copy(odak); c.gunes.position.set(odak.x - 40, odak.y + 60, odak.z + 20); }
    }
  });
})();
