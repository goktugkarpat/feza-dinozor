/* DEV PTERODAKTİL (2. bölümün kovalayanı; sonda anne olduğu anlaşılır). Sahibi: ptero_zeka.
   Adı tarihî: 1. bölümün T. rex'iyle AYNI alanlar ve API (DV.trex, durum.trex); kamera/pencere/ses/meyve değişmeden çalışır.
   1) UÇUŞ: hedef noktayı ivmesi sınırlı, sönümlü yayla kovalar (ışınlanma yok); yatış yan ivmeden, çırpma sıklığı yükselme ve hızdan çıkar
   2) GÖVDE: model klipleri (yoksa kodla yapılmış yer tutucu) + boyun/baş bakışı   3) AKIL: hal makinesi   4) GÖLGE: araziye oturan tek çizim
   durum.trex: x,y,z,m,d,yon,hiz,hal,mesafe,ara,tehdit,bas,yukseklik,yat · durum.golge {x,z,r,guc,uyari} · durum.kap {t,sure,x,y,z,yon,yuk,faz} (taşırken Feza'nın ayak yeri)
   Yayar: dalis{faz:'uyari'|'in'|'kac'|'kaptı',x,z,sure,no} yakalandi{ad:'kap',m1,d1,sure} golgeTur{faz} kanatRuzgar{yon,guc,sure} kanatCirp{x,y,z,guc} trexYe{basla} trexSes{tur} sahneBitti{ad}
   DV.trex: goz burun bas agiz govde pence sirt(v) sirtQ(q) kemik(ad) yerlestir(m,d,h) A G */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, T = D.trex, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var tohum = +(/[?&]tohum=(\d+)/.exec(location.search) || [0, 0])[1]; // yalnız denemelerde
  var rnd = DV.rasgele(DV.ayar.sessiz ? 11 + tohum : 1 + Date.now() % 997); // her oynayış biraz farklı; testler (sessiz) aynı
  /* aynı şakalar, her oyunda başka sırayla ve başka yandan: ce = önce hangi "gördüm seni", yan/a/n/s/m = ilk taraf, b = delikte baş yatırma, g = dağda ilk konum, f = salınım. Dalışlara karışmaz (ayrı sayı dizisi) */
  var cr = DV.rasgele(DV.ayar.sessiz ? 11 + tohum : 1 + Date.now() % 997), CS = {}; function yanCek(k) { return cr() < 0.5 ? -k : k; }
  function cesit() { CS.ce = cr() < 0.5 ? 0 : 1; CS.yan = yanCek(1); CS.a = yanCek(1); CS.n = yanCek(1); CS.s = yanCek(1); CS.m = yanCek(1); CS.b = yanCek(1); CS.g = cr() < 0.5 ? 0 : 8; CS.f = cr() * 6.28; }
  cr(); cr(); cesit();
  function V3() { return new THREE.Vector3(); }
  var P = V3(), V = V3(), H = V3(), HV = V3(), H0 = V3(), v0 = V3(), v1 = V3(), v2 = V3(), vb = V3();
  var BOYU = 1.3;                       // ayakta gövde merkezinin yerden yüksekliği
  var GOL = D.golge = { x: 0, z: 0, r: 0, guc: 0, uyari: 0, y: 0, boy: 1 };
  var KAP = { t: 0, sure: 2.6, x: 0, y: 0, z: 0, m: 0, d: 0, yon: 0, yuk: 0, faz: 'tut' };
  /* A: akıl; G: gövde */
  var A = { cvpNo: 0, hal: 'yok', t: 0, alt: 0, altT: 0, k: 0, fm: 0, fv: 0, bek: 3, dalNo: 0, kapSon: -99, yanS: 1, yonIst: null, sesT: 3, ruzT: 2, gt: 'uzak', gorunur: true, sen: null };
  var G = { grup: null, ic: null, kemik: {}, klip: {}, mix: null, yaw: PI, pit: 0, rol: 0, yawV: 0, amp: 1, faz: 0, kat: 0, yer: 0, yerS: 0, cene: 0, ceneH: 0, bakY: 0, bakP: 0, bakYv: 0, bakPv: 0, yatik: 0, yatikH: 0, sers: 0, sersH: 0, uyu: 0, uyuH: 0, kirp: 2, kirpK: 0, takla: 0, pitEk: 0, pitEkS: 0, boyun: 0, boyunH: 0, gagaEk: 0, sar: 0, sarH: 0, zip: 0, kisik: 0, kisikH: 0, bob: 0, ax: 0, az: 0, ay: 0, dar: 0 };
  var bak = { x: 0, y: 0, z: 0, guc: 0 };

  /* ───────── yer yardımcıları ───────── */
  function yuz(x, z) { var y = Y.yukseklik(x, z), m = -z; return m > Y.NEHIR.m0 && m < Y.NEHIR.m1 ? Math.max(y, Y.NEHIR.y) : y; }
  function bas_(x, z) { var y = yuz(x, z), f = -z > 930 && DV.dekor && DV.dekor.yuzey, k = f ? f(x, z) : null; return typeof k === 'number' && k > y ? k : y; } // ayak yeri: zirvede yuvanın üstü
  function tab(m) { return m > 290 && m < 348 ? Math.max(Y.taban(m), 57) : m > Y.NEHIR.m0 && m < Y.NEHIR.m1 ? Math.max(Y.taban(m), Y.NEHIR.y) : Y.taban(m); }
  function nokta(m, d, h, v) { v = v || H; var x = Y.egri(m) + d; return v.set(x, Math.max(tab(m), Y.yukseklik(x, -m)) + h, -m); }
  function ses(t) { if (t === 'cagir' && D.konusma && A.hal !== 'gokyuzu') { A.sesErt = 2; return; } DV.olay('trexSes', { tur: t }); } // anlatıcı konuşurken bağırmaz, en çok 2 sn bekler
  function onden() { return !!(DV.kamera && DV.kamera.onde); }
  var AG = Y.engel('agac').concat(Y.engel('devagac')).map(function (e, i) { return { x: e.x, z: e.z, m: e.m, d: e.d, r: e.r, tac: i < Y.engel('agac').length }; });
  function agacYakin(m, d, pm, pd) { for (var i = 0; i < AG.length; i++) { var e = AG[i]; if (Math.abs(e.m - m) < pm + e.r && Math.abs(e.d - d) < pd + e.r) return true; } return false; }

  /* ───────── 1) UÇUŞ ───────── */
  var ilkH = true;
  function hedefHizi(dt) { // hedefin kendi hızı (ileri besleme): hareketli hedefin peşinde geri kalmaz
    if (dt <= 0) return; var dx = (H.x - H0.x) / dt, dy = (H.y - H0.y) / dt, dz = (H.z - H0.z) / dt;
    if (ilkH || dx * dx + dy * dy + dz * dz > 3600) ilkH = false; else { var k = 1 - Math.exp(-7 * dt); HV.x += (dx - HV.x) * k; HV.y += (dy - HV.y) * k; HV.z += (dz - HV.z) * k; }
    H0.copy(H);
  }
  function uc(dt, kp, amax, vmax) { // sönümlü yay + ivme ve hız sınırı
    kadraj(dt); taclardanKac(); yamactanKac(dt); halkadanKac(); kameradanKac(); tacTut(); donusteYuksel(dt); catidanGec(); govdedenKac(); binektenYuksel(); hedefHizi(dt);
    var kd = 1.9 * Math.sqrt(kp), ax = kp * (H.x - P.x) + kd * (HV.x - V.x), ay = kp * (H.y - P.y) + kd * (HV.y - V.y), az = kp * (H.z - P.z) + kd * (HV.z - V.z), a = Math.sqrt(ax * ax + ay * ay + az * az), b = a > amax ? amax / a : 1;
    G.ax = ax * b; G.ay = ay * b; G.az = az * b; V.x += G.ax * dt; V.y += G.ay * dt; V.z += G.az * dt;
    var s = V.length(); if (s > vmax) V.multiplyScalar(1 - (1 - vmax / s) * Math.min(1, 5 * dt)); P.addScaledVector(V, dt);
  }
  /* dev ağaçların yaprak çatısı (yerden 5,3-13 m, yarıçap ~8,6): iki tacın arası dar olduğundan altından üstüne yalnız ağacın KARŞI yanındaki boş sütundan (ya da ormanın iki ucundan) geçer, yaprağın içinden değil */
  var DEV = Y.engel('devagac'), SUT = DEV.map(function (e) { return { m: e.m, d: e.d > 0 ? -8.6 : 8.6 }; });
  if (DEV.length) { SUT.push({ m: DEV[0].m - 15, d: -1 }); SUT.push({ m: DEV[DEV.length - 1].m + 14, d: -3 }); } SUT.forEach(function (c) { c.x = Y.egri(c.m) + c.d; c.z = -c.m; });
  function tacUzak(x, z) { var en = 99; for (var i = 0; i < DEV.length; i++) en = Math.min(en, Math.hypot(x - DEV[i].x, z - DEV[i].z) - 8.6); return en; } // en yakın tacın kenarına yatay uzaklık (içerideyse eksi)
  function sutunSec() { var o = D.oyuncu, k = DV.ctx.kamera.position, en = 1e9, b = null; for (var i = 0; i < SUT.length; i++) { var c = SUT[i], u = Math.hypot(c.x - P.x, c.z - P.z) + 0.8 * Math.hypot(c.x - H.x, c.z - H.z) + (Math.hypot(c.x - k.x, c.z - k.z) < 9 ? 60 : 0) + (c.m < o.m + 3 ? 12 : 0) + (Math.hypot(c.x - o.x, c.z - o.z) < 8 ? 40 : 0); if (u < en) { en = u; b = c; } } return b; }
  function catidanGec() {
    A.tacAlt = 0; if (A.serbest || !DEV.length) { A.sut = null; return; } var a = DEV[0].m - 11, b = DEV[DEV.length - 1].m + 11, m = -P.z, mh = -H.z; if (m < a && mh < a || m > b && mh > b) { A.sut = null; return; }
    var g = yuz(P.x, P.z), h = P.y - g, ust = H.y - yuz(H.x, H.z) > 9, uz = tacUzak(P.x, P.z), kat = h > 13.8 ? 1 : h < 5.2 ? 0 : -1;
    if (kat === (ust ? 1 : 0)) A.sut = null; else if (!A.sut) { if (kat < 0 && uz < 3) ust = h > 9; else A.sut = sutunSec(); } // öbür kata geçilecekse sütun bir kez seçilir
    if (A.sut && kat >= 0 && Math.hypot(A.sut.x - D.oyuncu.x, A.sut.z - D.oyuncu.z) < 6) A.sut = sutunSec();
    if (A.sut) { var c = A.sut, u = Math.hypot(P.x - c.x, P.z - c.z); H.x = c.x; H.z = c.z; if (kat < 0 || u < 2.6) H.y = g + (ust ? 18 : 3.7); else H.y = g + (kat ? 17 : 3.9); }
    else { var ox_ = H.x - D.oyuncu.x, oz_ = H.z - D.oyuncu.z, ou_ = Math.hypot(ox_, oz_) || 1; if (ust) H.y = Math.max(H.y, g + 17); else if (uz > 1.5 && Math.hypot(P.x - D.oyuncu.x, P.z - D.oyuncu.z) < 8) H.y = Math.max(H.y, g + 6.5); /* yaprak yoksa Feza'nın üstünden yüksekten geçer */ else { H.y = Math.min(H.y, g + 3.9); if (ou_ < 6.5) H.z += (oz_ > 0 ? 1 : -1) * (6.5 - ou_); /* yol boyunca açılır: gövdelere sürüklenmez */ } }
    A.tacAlt = h < 9 ? yum(1.5, -1.5, uz) : A.sut && h < 17 ? 0.8 : 0; // tacın altındayken kanadını az kaldırır, hafif toplar
  }
  function govdedenKac() { // dev ağaç gövdesi: hedefe giden doğru çok yakından geçiyorsa hedef yana kayar (yolun içi yönüne), gövdenin yanından dolanır
    if (A.serbest || !DEV.length || P.y - yuz(P.x, P.z) > 15) return; for (var i = 0; i < DEV.length; i++) { var e = DEV[i], ux = H.x - P.x, uz = H.z - P.z, L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L; var ex = e.x - P.x, ez = e.z - P.z, t = ex * ux + ez * uz; if (t < -2 || ex * ex + ez * ez > 196) continue;
      if (t > L) { t = L; } var qx = P.x + ux * t - e.x, qz = P.z + uz * t - e.z, q = Math.hypot(qx, qz), R = (e.r || 1.7) + 6; if (q >= R) continue; if (q < 0.4) { qx = e.d > 0 ? -1 : 1; qz = 0; q = 1; } var k = (R - q) * kis(L / Math.max(t, 2), 1, 2.5) * yum(14, 9, Math.hypot(ex, ez)); H.x += qx / q * k; H.z += qz / q * k; }
  }
  function tacTut() { // kameradan kaçarken de meyve ağacının yol tarafında kalır (hedef ağacın yaprağına atlamasın)
    if (A.serbest || A.sut) return; var L = DEV.length, mP = -P.z + V.z * -0.45; if (L && mP > DEV[0].m - 16 && mP < DEV[L - 1].m + 12 && P.y - yuz(P.x, P.z) < (H.y - yuz(H.x, H.z) < 15 ? 18 : 10.5)) { // dev ağaçların arasında slalom: her gövdenin öbür yanından
      var a_ = DEV[0], b_ = DEV[0], j; for (j = 0; j < L; j++) if (DEV[j].m <= mP) { a_ = DEV[j]; b_ = DEV[Math.min(j + 1, L - 1)]; } var da = a_.d > 0 ? -2 : 2, db = b_.d > 0 ? -2 : 2, ds = kar(da, db, a_ === b_ ? 0 : yum(a_.m + 3, b_.m - 3, mP)), eH = Y.egri(-H.z), d_ = H.x - eH; H.x = eH + kis(d_, ds - 1.1, ds + 1.1); }
    for (var i = 0; i < AG.length; i++) { var e = AG[i]; if (!e.tac && P.y - yuz(P.x, P.z) > 9) continue; var dz = Math.min(Math.abs(P.z - e.z), Math.abs(H.z - e.z)); if (dz > 15) continue; var ya = Y.yon(-e.z), ex = -cos(ya), ez = sin(ya), s = e.d > 0 ? -1 : 1, en = ((H.x - e.x) * ex + (H.z - e.z) * ez) * s, gr = (e.r + (e.tac ? 4.6 : 4.5)) * (1 - yum(8, 15, dz)); if (en < gr) { H.x += ex * s * (gr - en); H.z += ez * s * (gr - en); } }
  }
  function taclardanKac() { // ağaç tepelerinin (yapraklı kısım) içine girme: hedefi açık yana kaydır
    if (A.serbest || D.an === 'suzulus' || D.an === 'nehir') return; for (var i = 0; i < AG.length; i++) { var e = AG[i], dz = Math.abs(H.z - e.z); if (dz > 12) continue; var h = H.y - yuz(e.x, e.z); if (h > 14.5 || h < 1.8) continue; var g = (e.r + 7.2) * (1 - yum(5, 12, dz)), s = e.d > 0 ? -1 : 1, u = (H.x - e.x) * s; if (u < g) H.x += (g - u) * s; }
  }
  var kA = V3(), kB = V3(), UCL = V3(), UCR = V3(), UCV = false;
  function parcaya(c, a, b, v) { v.subVectors(b, a); var L = v.lengthSq() || 1, t = kis(((c.x - a.x) * v.x + (c.y - a.y) * v.y + (c.z - a.z) * v.z) / L, 0, 1); return v.multiplyScalar(t).add(a).sub(c); } // c'den doğru parçasına en kısa yol
  function kameradanKac() { // merceğin dibine girme: gövde, gaga ve kanat uçları kameradan uzak dursun; kameranın üstünden geçerken yüksek
    var k = DV.ctx && DV.ctx.kamera; if (!k || A.serbest) return; var c = k.position, dx = P.x - c.x, dy = P.y - c.y, dz = P.z - c.z, u = Math.sqrt(dx * dx + dy * dy + dz * dz), hu = Math.hypot(dx, dz), i, g;
    for (i = 0; i < AG.length; i++) if (AG[i].tac && Math.abs(P.z - AG[i].z) < 15) { var ya = Y.yon(-P.z), ex = -cos(ya), ez = sin(ya), la = dx * ex + dz * ez, ts = AG[i].d > 0 ? 1 : -1; if (la * ts > -1.2) { la += 1.2 * ts + 0.4 * la; dx -= ex * la; dz -= ez * la; } break; } // yanda meyve ağacı varsa kameradan öbür yana kaçar
    if (u < 7 && u > 0.01) { g = (7 - u) * 0.9; H.x += dx / u * g; H.y += Math.max(0.35, dy / u) * g * 1.3; H.z += dz / u * g; }
    if (hu < 10 && dy > -0.5) H.y = Math.max(H.y, c.y + 5.8 * (1 - yum(5.5, 10, hu)) + (H.y - c.y) * yum(5.5, 10, hu));
    if (u < 11 && UCV) for (i = 0; i < 2; i++) { if (i) { burun(kA); parcaya(c, P, kA, kB); } else parcaya(c, UCL, UCR, kB); g = kB.length(); if (g < 4.2 && g > 0.01) { var q = (4.2 - g) * 1.6 / g; H.x += kB.x * q; H.y += Math.max(kB.y, 0.3 * g) * q; H.z += kB.z * q; } }
  }
  /* kamera Feza'nın çevresinde önden arkaya dönerken ikisinin yolu kesişir: dönüş başlar başlamaz yükselir, merceğin üstünden geçer */
  function donusteYuksel(dt) {
    var k = DV.kamera ? DV.kamera.on || 0 : 0, c = DV.ctx && DV.ctx.kamera; if (!c || !(dt > 0)) return; var h = Math.abs(k - (A.onO === undefined ? k : A.onO)) / dt; A.onO = k; A.donT = h > 0.03 && h < 5 ? 0.35 : Math.max(0, (A.donT || 0) - dt);
    var ist = A.donT > 0 && k < 0.95 && !A.serbest && D.an === 'yamac' && (A.hal === 'kovala' || A.hal === 'mutlu' || A.hal === 'kalk'); A.donY = yak(A.donY || 0, ist ? 1 : 0, ist ? 7 : k >= 0.95 ? 4.5 /* mercek öne geçti: kadraja çabuk iner */ : 1.6, dt);
    if (A.donY > 0.01) H.y = Math.max(H.y, kar(H.y, c.position.y + 7.5, A.donY));
  }
  /* yamaç, tepe, mağara dağı: kanat açıklığının altında yer yüksekse yükselir, yanı kapalıysa açık yana kayar */
  function yamactanKac(dt) {
    if (A.serbest || A.hal === 'bak') return; var y = Y.yon(-P.z), cx = cos(y), cz = -sin(y), sl = yuz(P.x + cx * 3.6, P.z + cz * 3.6), sg = yuz(P.x - cx * 3.6, P.z - cz * 3.6), on = yuz(P.x + V.x * 0.45, P.z + V.z * 0.45), al = P.y - 0.7;
    var a = Math.max(0, sl - al), b = Math.max(0, sg - al), git = kis(b - a, -3, 3); G.yanP = yak(G.yanP || 0, git, 4, dt); G.ustP = yak(G.ustP || 0, kis(Math.max(Math.min(a, b), Math.max(a, b) * 0.55, on + 1.6 - P.y, 0), 0, 7), 5, dt); H.x += cx * G.yanP; H.z += cz * G.yanP; H.y += G.ustP;
  }
  /* bulut halkaları: süzülürken halkanın içinden, kenarından geçmez; dışından dolanır */
  var HLK = Y.engel('halka');
  function halkadanKac() {
    if (D.an !== 'suzulus') return; for (var i = 0; i < HLK.length; i++) { var e = HLK[i], dz = Math.abs(P.z - e.z); if (dz > 13) continue; var hy = e.h + 1.35, x = H.x - e.x, y = H.y - hy, u = Math.hypot(x, y * 1.15), g = 11 * (1 - yum(6, 13, dz)); if (u < g) { if (u < 0.5) { x = P.x > e.x ? 1 : -1; y = 0; u = 1; } H.x = e.x + x / u * g; H.y = hy + y / u * g; } }
  }
  /* kadraj: başı ekranın üst %12'sine ve kenarlara girmesin (hedefi yumuşakça içeri çeker) */
  var kY = 0, kX = 0, kf = V3(), ku = V3(), kr = V3();
  function kadraj(dt) {
    var c = DV.ctx && DV.ctx.kamera, iy = 0, ix = 0; if (c && A.kadraj && Math.abs(-P.z - D.oyuncu.m) > 5.5) {
      kr.set(1, 0, 0).applyQuaternion(c.quaternion); ku.set(0, 1, 0).applyQuaternion(c.quaternion); kf.set(0, 0, -1).applyQuaternion(c.quaternion); v1.subVectors(H, c.position); var z = v1.dot(kf);
      if (z > 5) { var tg = Math.tan(c.fov * PI / 360) / (c.zoom || 1), u = v1.dot(ku) + 1.9, s = v1.dot(kr), en = z * tg * c.aspect * 0.9 - 3; iy = Math.max(0, u - z * tg * 0.74); ix = Math.abs(s) > en ? (Math.abs(s) - Math.max(0, en)) * (s > 0 ? 1 : -1) : 0; } }
    kY = yak(kY, Math.min(iy, 6), 4, dt); kX = yak(kX, kis(ix, -6, 6), 3, dt); H.y -= kY; H.x -= kr.x * kX; H.z -= kr.z * kX; H.y = Math.max(H.y, yuz(H.x, H.z) + 2.2); A.kadraj = false;
  }
  /* yanımızda/önümüzde uçarken yüzünü gösterir: gövde gidiş yönünden Feza'ya doğru pay kadar döner, gerisini boyun tamamlar */
  function yuzDon(o, pay) { var y = Y.yon(o.m), f = fark(y, Math.atan2(o.x - P.x, o.z - P.z)), a = Math.abs(f); if (a < 2.6 || !A.donS) A.donS = f > 0 ? 1 : -1; A.donP = a; A.yonIst = y + A.donS * (f * A.donS < 0 ? 2 * PI - a : a) * pay; }
  /* Hermite: belirli sürede, belirli hızla varan yumuşak yay (dalış, konuş) */
  var HB = V3(), HBv = V3(), HS = V3(), HSv = V3(), HT = 1, Ht = 0, duz = V3();
  function yayBasla(x, y, z, vx, vy, vz, sure) { HB.copy(P); HBv.copy(V); HS.set(x, y, z); HSv.set(vx, vy, vz); HT = sure; Ht = 0; duz.set(0, 0, 0); }
  function yayAdim(dt, kx, ky, kz) { // kx..: son noktaya yumuşak düzeltme (hedef oynarsa)
    Ht = Math.min(HT, Ht + dt); var t = Ht / HT, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = (t3 - 2 * t2 + t) * HT, c = 1 - a, d = (t3 - t2) * HT, k = 1 - Math.exp(-9 * dt);
    if (kx !== undefined) { duz.x += (kx - HS.x - duz.x) * k; duz.y += (ky - HS.y - duz.y) * k; duz.z += (kz - HS.z - duz.z) * k; }
    v0.set(a * HB.x + b * HBv.x + c * (HS.x + duz.x) + d * HSv.x, a * HB.y + b * HBv.y + c * (HS.y + duz.y) + d * HSv.y, a * HB.z + b * HBv.z + c * (HS.z + duz.z) + d * HSv.z);
    if (dt > 0) hizdan(v0, dt, 1); P.copy(v0); ilkH = true; HV.copy(V); return Ht >= HT;
  }
  function hizdan(yeni, dt, k) { v1.subVectors(yeni, P).multiplyScalar(1 / dt); G.ax = kar(G.ax, kis((v1.x - V.x) / dt, -30, 30), k); G.ay = kar(G.ay, kis((v1.y - V.y) / dt, -30, 30), k); G.az = kar(G.az, kis((v1.z - V.z) / dt, -30, 30), k); V.copy(v1); }
  function govdelerdenKac(dt) { // gövdelere girme: kanadını toplayıp yana kayar
    G.dar = 0; if (A.serbest || P.y - yuz(P.x, P.z) > 13) return;
    for (var i = 0; i < AG.length; i++) { var e = AG[i], dz = P.z - e.z;
      if (e.tac && dz < 13 && dz > -13 && G.yer < 0.5) { var hy = P.y - yuz(e.x, e.z), yo = Y.yon(-e.z), ex = -cos(yo), ez = sin(yo), en = (P.x - e.x) * ex + dz * ez, bo = Math.abs((P.x - e.x) * ez - dz * ex), gr = (e.r + 5.2) * (1 - yum(5, 13, bo)) * (1 - yum(10.5, 13, hy)) * yum(0.8, 2.2, hy), ys = e.d > 0 ? -1 : 1; if (en * ys < -4.5) ys = -ys; /* meyve ağacının yapraklarına girmez: yol tarafından geçer */
        var ek = gr - en * ys; if (ek > 0) { A.tcH = yak(A.tcH || 0, Math.min(ek * 3.5, 10), 6, dt); P.x += ex * ys * Math.min(A.tcH * dt, ek); P.z += ez * ys * Math.min(A.tcH * dt, ek); } }
      if (dz > 9 || dz < -9) continue; for (var j = 0; j < 3; j++) { var sx = sin(G.yaw) * (j * 1.7 - 0.4), sz = cos(G.yaw) * (j * 1.7 - 0.4), dx = P.x + sx - e.x, dy = dz + sz, u = Math.hypot(dx, dy) || 0.01, r = e.r + (j ? 0.75 : 1.3); if (!j) G.dar = Math.max(G.dar, yum(e.r + 5, e.r + 2, u)); if (u < r) { var k = (r - u) * Math.min(1, 10 * dt); P.x += dx / u * k; P.z += dy / u * k; } else if (!j && !e.tac && G.yer < 0.5 && u < e.r + 4) { var yy = Y.yon(-e.z), cx = cos(yy), cz = -sin(yy), yn = dx * cx + dz * cz, kk = Math.min((e.r + 4 - Math.abs(yn)) * 3, 6) * dt; if (kk > 0) { var sg = yn < 0 ? -1 : 1; P.x += cx * sg * kk; P.z += cz * sg * kk; } } /* uçarken kanat payı: yola dik yana kayar */ } }
  }

  /* ───────── duruş: yön, yatış, burun, çırpma, bakış ───────── */
  var OL = { x: 0, y: 0, z: 0, guc: 0 };
  function durus(dt) {
    var hs = Math.hypot(V.x, V.z), yon = G.yaw, ucuyor = G.yer < 0.5;
    if (A.yonIst !== null) yon = A.yonIst; else if (hs > 1.2) yon = Math.atan2(V.x, V.z);
    var yv = kis(fark(G.yaw, yon) * 3.2, -2.6, 2.6) * (A.yonIst !== null ? 1 : yum(0.8, 4, hs)); G.yawV = yak(G.yawV, yv, 6, dt); G.yaw += G.yawV * dt;
    var sy = sin(G.yaw), cy = cos(G.yaw), sol = G.ax * cy - G.az * sy, ileri = V.x * sy + V.z * cy, one = G.ax * sy + G.az * cy;
    G.rol = yak(G.rol, ucuyor ? kis(-Math.atan(sol / 9) - G.yawV * kis(hs / 14, 0, 0.6), -1, 1) * (A.hal === 'gokyuzu' ? 0.45 : A.yonIst !== null ? 0.6 : 1) : 0, 4.2, dt);
    /* burun: süzülürken hız yönünde; yavaşken gövde dikleşir (havada asılı) */
    var asili = 1 - yum(1.5, 6.5, Math.abs(ileri)), pit = ucuyor ? kar(-Math.atan2(V.y, Math.max(3, Math.abs(ileri))) * 0.85, -0.62, asili) + kis(one * 0.02, -0.25, 0.15) : 0;
    G.pit = yak(G.pit, A.pitSabit !== undefined ? A.pitSabit : kis(pit, -1.1, 1.25), A.pitSabit !== undefined ? 30 : 4.5, dt); G.pitEkS = yak(G.pitEkS, G.pitEk, 7, dt);
    /* çırpma: yükselmek, yavaş uçmak ve hızlanmak güç ister; alçalırken ve hızlıyken süzülür */
    var guc = ucuyor ? kis(0.12 + (G.ay * 0.5 + V.y * 0.55) / 4 + asili * 0.75 + Math.max(0, one) * 0.05 + 0.32 * yum(0.35, 0.8, sin(D.t * 0.9)), 0, 1) : (A.kanatCal || 0);
    if (A.kanatK !== undefined) guc = Math.max(guc, A.kanatK); if (A.tacAlt > 0) guc = Math.min(guc, 1 - 0.75 * A.tacAlt);
    G.amp = yak(G.amp, guc, guc > G.amp ? 5 : 2.2, dt); var once = G.faz; G.faz += dt * PI * 2 * (0.95 + 0.95 * G.amp + (A.kanatK || 0) * 0.5);
    if (G.amp > 0.18 && Math.floor(once / (2 * PI) + 0.75) !== Math.floor(G.faz / (2 * PI) + 0.75)) { OL.x = P.x; OL.y = P.y; OL.z = P.z; OL.guc = G.amp; DV.olay('kanatCirp', OL); }
    G.bob = ucuyor ? G.amp * 0.16 * cos(G.faz) : 0;
    var kat = ucuyor ? Math.max(0.62 * yum(-5, -13, V.y), 0.85 * G.dar, 0.5 * (A.tacAlt || 0)) : 1; if (A.katIst !== undefined) kat = A.katIst; G.kat = yak(G.kat, kat, 5, dt);
    G.yerS = yak(G.yerS, G.yer, 6, dt); G.cene = yak(G.cene, G.ceneH, 14, dt); G.yatik = yak(G.yatik, G.yatikH, 5, dt); G.sers = yak(G.sers, G.sersH, 5, dt); G.uyu = yak(G.uyu, G.uyuH, 1.6, dt); G.boyun = yak(G.boyun, G.boyunH, 4, dt); G.sar = yak(G.sar, G.sarH, 2, dt); G.kisik = yak(G.kisik, G.kisikH, 7, dt);
    if ((G.kirp -= dt) < 0) G.kirp = 2 + rnd() * 3; G.kirpK = Math.max(G.uyu, G.kisik * 0.8, G.kirp < 0.16 ? sin(PI * G.kirp / 0.16) : 0);
    /* bakış: hedefe göre baş dönüşü (gövde yönüne göre sınırlı) */
    var ty = 0, tp = 0; if (bak.guc > 0) { var bx = bak.x - P.x, bz = bak.z - P.z, bu = Math.hypot(bx, bz), a = fark(G.yaw, Math.atan2(bx, bz)); ty = kis(a, -1.75, 1.75) * bak.guc * (Math.abs(a) > 2.7 ? 0.55 : 1); tp = kis(-Math.atan2(bak.y - P.y - 0.6, Math.max(bu, 0.5)) - G.pit * 0.8, -0.8, G.yer ? 0.6 : 1.1) * bak.guc; }
    var h = Math.min(dt, 0.03); G.bakYv = kis(G.bakYv + (22 * (ty - G.bakY) - 9 * G.bakYv) * h, -1.5, 1.5); G.bakY += G.bakYv * h; G.bakPv = kis(G.bakPv + (22 * (tp - G.bakP) - 9 * G.bakPv) * h, -1.3, 1.3); G.bakP += G.bakPv * h;
  }
  function bakFeza(g) { var o = D.oyuncu; bak.x = o.x; bak.y = o.y + 0.9; bak.z = o.z; bak.guc = g; }
  function bakYer(x, y, z, g) { bak.x = x; bak.y = y; bak.z = z; bak.guc = g; }

  /* ───────── 2) GÖVDE ───────── */
  async function govdeKur(c) {
    G.grup = new THREE.Group(); G.grup.rotation.order = 'YXZ'; G.grup.name = 'ptero'; c.sahne.add(G.grup); G.ic = new THREE.Group(); G.grup.add(G.ic);
    var gl = await DV.model('ptero'), kl = await DV.model('ptero_klip'); if (!gl) return yerTutucu();
    var k = gl.scene; G.ic.add(k); if (!DV.pc) dokuKucult(k); if (DV.kati && DV.kati.canli) DV.kati.canli('ptero', kapsul);
    k.traverse(function (o) {
      if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); }); } else if (o.name) G.kemik[o.name] = o;
    });
    var LK = []; k.traverse(function (o) { if (o.isBone && !/goz|kapak|cene|dil|gulus|tutma|oturma|agiz/.test(o.name)) LK.push(o); }); YUM = DV.yumusatici(LK, { w: 11, esikler: function (n) { return /kanat/.test(n) ? 0.05 : /bacak|ayak|parmak/.test(n) ? 0.06 : 0.025; } }); KOK = DV.yumusakKok({ yer: 0.045, don: 0.03, hiz: 12 }); G.KOK = KOK; G.YUM = YUM;
    G.mix = new THREE.AnimationMixer(k); (kl || gl).animations.concat(kl ? gl.animations : []).forEach(function (a) { var ad = a.name.replace(/^.*\|/, ''); if (G.klip[ad]) return; var e = G.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; G.klip[ad] = { a: e, w: 0, h: 0, sure: a.duration, t: 0 }; });
    ['L', 'R'].forEach(function (n) { var s = n === 'L' ? 1 : -1; KAPAK.push({ o: G.kemik['kapak_' + n], alt: G.kemik['altkapak_' + n], e: new THREE.Vector3(-0.6101, 0.2755 * s, 0.7428 * s).normalize(), g: new THREE.Vector3(0.785 * s, 0.1, 0.61).normalize() }); });
  }
  function dokuKucult(k) { var b = []; k.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (M) { [M.map, M.normalMap, M.roughnessMap, M.metalnessMap, M.aoMap].forEach(function (t) { if (!t || !t.image || Math.max(t.image.width, t.image.height) <= 1024 || b.indexOf(t.source) >= 0) return; b.push(t.source); var e = t.image, q = 1024 / Math.max(e.width, e.height), c = document.createElement('canvas'); c.width = Math.round(e.width * q); c.height = Math.round(e.height * q); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); t.source.data = c; t.needsUpdate = true; if (e.close) e.close(); }); }); }); }
  /* ── gerçek model: kliplerin karışımı + baş/boyun bakışı ── */
  var SAK = null, KAS = { ac: 0.36, kalk: 0.62 }, KAPAK = [], qe = new THREE.Quaternion(), ee = new THREE.Euler(0, 0, 0, 'YXZ'), BOY = ['boyun1', 'boyun2', 'boyun3', 'bas'], PAYY = [0.22, 0.24, 0.26, 0.28], TEKK = { ad: '', t: 0, hiz: 1, dongu: false, son: 0, gir: 6 };
  /* tek hareket ya da döngü: klip('kap'); klip yoksa false (kod duruşu sürer). klip(null) = bırak */
  function klip(ad, o) { o = o || {}; if (!ad) { TEKK.ad = ''; return false; } if (!G.klip[ad]) return false; if (TEKK.ad === ad && o.dongu) return true; TEKK.ad = ad; TEKK.t = o.bas || 0; TEKK.hiz = o.hiz || 1; TEKK.dongu = !!o.dongu; TEKK.son = o.son || G.klip[ad].sure; TEKK.gir = o.gir || 6; return true; }
  function modelPoz(dt) {
    var K = G.klip, n, k, y = G.yerS, sp = V.length(), as = A.pitSabit !== undefined ? 0 : (1 - yum(2, 7, sp)) * (1 - y), dl = G.kat * (1 - y), a = yum(0.12, 0.5, G.amp), tek = TEKK.ad ? 1 : 0, f = G.faz / (2 * PI) + 0.05; f -= Math.floor(f);
    for (n in K) K[n].h = 0;
    function v(ad, w, yed) { var q = K[ad] || K[yed]; if (q) q.h += w; }
    v('dur', y); var u = 1 - y; v('havada_dur', u * as, 'ucus_cirp'); u *= 1 - as; v('dal', u * dl, 'ucus_suz'); u *= 1 - dl; v('ucus_cirp', u * a); v('ucus_suz', u * (1 - a));
    if (tek) { for (n in K) K[n].h = 0; K[TEKK.ad].h = 1; }
    var top = 0; for (n in K) { k = K[n]; k.w = yak(k.w, k.h, tek ? TEKK.gir : n === 'dur' ? 6 : 9, dt); if (k.w < 0.004 && k.h === 0) k.w = 0; top += k.w; }
    for (n in K) { k = K[n]; if (k.w > 0) { k.a.enabled = true; k.a.setEffectiveWeight(k.w / top); k.t = n === TEKK.ad ? TEKK.t : n === 'ucus_cirp' || n === 'havada_dur' ? f * k.sure : k.t + dt; k.a.time = k.t % k.sure; if (n === TEKK.ad && !TEKK.dongu) k.a.time = Math.min(TEKK.t, k.sure - 0.001); } else if (k.a.enabled) { k.a.enabled = false; k.a.setEffectiveWeight(0); } }
    if (tek) { TEKK.t += dt * TEKK.hiz; if (!TEKK.dongu && TEKK.t >= TEKK.son) TEKK.ad = ''; }
    if (!SAK) { SAK = []; BOY.concat(['cene', 'kapak_L', 'kapak_R', 'altkapak_L', 'altkapak_R']).forEach(function (a) { var o = G.kemik[a]; if (o) SAK.push({ o: o, q: o.quaternion.clone() }); }); }
    if (YUM) YUM.geri(); for (n = 0; n < SAK.length; n++) SAK[n].o.quaternion.copy(SAK[n].q); G.mix.update(0); for (n = 0; n < SAK.length; n++) SAK[n].q.copy(SAK[n].o.quaternion); // karıştırıcı değişmeyen kemiği yeniden yazmaz: ek dönüşler birikmesin
    var g = A.bakPay === undefined ? 1 : A.bakPay, sr = G.sers * 0.16, w = D.t * 4.2, bo = G.boyun * 0.3 + (tek ? 0 : y * 0.04);
    for (n = 0; n < 4; n++) { k = G.kemik[BOY[n]]; if (!k) continue; ee.set(G.bakP * PAYY[n] * g + bo + (n === 3 ? G.gagaEk * 0.6 - bo * 1.6 : n === 2 ? G.gagaEk * 0.4 : 0) + sr * cos(w + n), G.bakY * PAYY[n] * g + sr * sin(w * 0.8 + n), n === 3 ? G.yatik : G.yatik * 0.12); k.quaternion.premultiply(qe.setFromEuler(ee)); }
    if (G.kemik.cene && A.sah === 'zirve_oksa' && G.yer) G.kemik.cene.rotation.x = -0.157; else if (G.kemik.cene && G.cene > 0.02) { G.kemik.cene.rotation.x = Math.max(G.kemik.cene.rotation.x, kar(-0.157, 0.419, G.cene)); }
    /* yumuşak, meraklı bakış: kapak kırpma/uyku/okşanma dışında en çok üçte bir iner, biraz daha açılır; kaşın iç (gaga yanı) ucu yukarı kalkar */
    var rahat = Math.max(TEKK.ad === 'oksan' || TEKK.ad === 'uyu' ? 1 : 0, G.uyu); G.kasY = yak(G.kasY === undefined ? 1 : G.kasY, 1 - rahat, 5, dt);
    if (G.kasY > 0.01) for (n = 0; n < 2; n++) { k = KAPAK[n]; if (!k.o) continue; var kq = k.o.quaternion, ka = 2 * Math.atan2(kq.x * k.e.x + kq.y * k.e.y + kq.z * k.e.z, kq.w); kq.premultiply(qe.setFromAxisAngle(k.e, (Math.max(ka, -0.4) - ka + KAS.ac) * G.kasY)); kq.premultiply(qe.setFromAxisAngle(k.g, (n ? 1 : -1) * KAS.kalk * G.kasY)); }
    if (G.kirpK > 0.04) for (n = 0; n < 2; n++) { k = KAPAK[n]; if (k.o) { qe.setFromAxisAngle(k.e, -1.222); k.o.quaternion.slerp(qe, G.kirpK); } if (k.alt) { qe.setFromAxisAngle(k.e, 0.593); k.alt.quaternion.slerp(qe, G.kirpK); } }
  }
  function yerTutucu() { // kemik adları gerçek modelle aynı
    G.yerTutucu = true;
    var K = G.kemik, mat = new THREE.MeshStandardMaterial({ name: 'ptero_yt', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), RT = 0xd9793a, RK = 0x6b3fa0, RI = 0xf6e3bd, RZ = 0xffc83d;
    function b(ad, ana, x, y, z) { var o = new THREE.Group(); o.name = ad; o.position.set(x, y, z); (ana ? K[ana] : G.ic).add(o); K[ad] = o; return o; }
    function boya(g, r, r2) { g = g.index ? g.toNonIndexed() : g; var p = g.attributes.position, a = new Float32Array(p.count * 3), A_ = new THREE.Color(r), B_ = new THREE.Color(r2 === undefined ? r : r2), C = new THREE.Color(); g.computeBoundingBox(); var y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0 || 1; for (var i = 0; i < p.count; i++) { C.copy(A_).lerp(B_, yum(0.2, 0.6, (p.getY(i) - y0) / h)); a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
    function ek(ad, g, r, r2) { var m = new THREE.Mesh(boya(g, r, r2), mat); m.castShadow = true; K[ad].add(m); return m; }
    function elips(x, y, z, rx, ry, rz) { var g = new THREE.SphereGeometry(1, 16, 12); g.scale(rx, ry, rz); g.translate(x, y, z); return g; }
    function koni(r0, r1, boy, z0) { var g = new THREE.CylinderGeometry(r1, r0, boy, 10); g.rotateX(PI / 2); g.translate(0, 0, z0 + boy / 2); return g; }
    b('kok', null, 0, 0, 0); b('govde', 'kok', 0, 0, 0); ek('govde', elips(0, 0, 0, 0.55, 0.5, 0.95), RI, RT);
    b('boyun1', 'govde', 0, 0.22, 0.75); ek('boyun1', koni(0.3, 0.22, 0.75, -0.1), RI, RT); b('boyun2', 'boyun1', 0, 0, 0.62); ek('boyun2', koni(0.22, 0.2, 0.7, -0.08), RI, RT);
    b('bas', 'boyun2', 0, 0, 0.6); ek('bas', elips(0, 0.06, 0.12, 0.27, 0.27, 0.4), RI, RT); var g = koni(0.17, 0.02, 1.35, 0.4); g.translate(0, 0.04, 0); ek('bas', g, RZ); g = koni(0.13, 0.01, 1.15, 0); g.rotateX(PI + 0.62); g.scale(0.55, 1.5, 1); g.translate(0, 0.2, 0); ek('bas', g, RK, 0xff5a4d);
    b('cene', 'bas', 0, -0.08, 0.35); ek('cene', koni(0.12, 0.015, 1.2, 0), 0xe8a42c); b('burun', 'bas', 0, 0.04, 1.75); b('ibik', 'bas', 0, 0.3, -0.2);
    [['L', 1], ['R', -1]].forEach(function (s) {
      var n = s[0], i = s[1]; b('goz_' + n, 'bas', i * 0.21, 0.14, 0.3); ek('goz_' + n, elips(0, 0, 0, 0.09, 0.11, 0.11), 0xffffff); ek('goz_' + n, elips(i * 0.05, 0, 0.03, 0.055, 0.075, 0.07), 0x1b1420); b('kapak_' + n, 'goz_' + n, 0, 0, 0); ek('kapak_' + n, elips(0, 0, 0, 0.1, 0.12, 0.12), RT).visible = false;
      b('kanat1_' + n, 'govde', i * 0.4, 0.25, 0.35); b('kanat2_' + n, 'kanat1_' + n, i * 1.15, 0, 0); b('kanat3_' + n, 'kanat2_' + n, i * 1.25, 0, 0.05);
      function zar(ad, pts, u) { var gz = new THREE.BufferGeometry(), a = []; for (var q = 1; q < pts.length - 1; q++) [pts[0], pts[q], pts[q + 1]].forEach(function (p) { a.push(i * p[0], p[1], p[2]); }); gz.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); gz.computeVertexNormals(); ek(ad, gz, RK); var kl = new THREE.CylinderGeometry(0.07, 0.09, u, 8); kl.rotateZ(PI / 2); kl.translate(i * u / 2, 0, 0); ek(ad, kl, RT); }
      zar('kanat1_' + n, [[0, 0, 0], [1.15, 0, 0], [1.15, 0, -1.35], [0, 0, -1.3]], 1.15); zar('kanat2_' + n, [[0, 0, 0], [1.25, 0, 0.05], [1.25, 0, -1.05], [0, 0, -1.35]], 1.25); zar('kanat3_' + n, [[0, 0, 0], [1.7, 0, -0.45], [0, 0, -1.1]], 1.7);
      b('uyluk_' + n, 'govde', i * 0.28, -0.3, -0.45); g = new THREE.CylinderGeometry(0.13, 0.08, 0.7, 8); g.translate(0, -0.35, 0); ek('uyluk_' + n, g, RT); b('baldir_' + n, 'uyluk_' + n, 0, -0.68, 0); g = new THREE.CylinderGeometry(0.07, 0.05, 0.6, 8); g.translate(0, -0.3, 0); ek('baldir_' + n, g, RZ); b('ayak_' + n, 'baldir_' + n, 0, -0.6, 0); ek('ayak_' + n, elips(0, 0, 0.12, 0.13, 0.06, 0.24), RZ);
    });
  }
  function pozYaz(dt) { // yer tutucunun duruşu
    if (G.mix) return modelPoz(dt);
    var K = G.kemik, f = G.faz, a = G.amp, y = G.yerS, kt = G.kat * (1 - y), i, n, s;
    for (i = 0; i < 2; i++) {
      n = i ? 'R' : 'L'; s = i ? -1 : 1; var up = a * 0.72 * sin(f) + 0.10 * (1 - a) + 0.12 * a, up2 = a * 0.62 * sin(f - 0.9) - 0.05 * (1 - a), up3 = a * 0.75 * sin(f - 1.6) + 0.04 * (1 - a) * sin(D.t * 2.3);
      K['kanat1_' + n].rotation.set(0, s * (kt * 0.55 + y * 0.55), s * (up * (1 - y) + y * (0.55 - G.sar * 0.5)));
      K['kanat2_' + n].rotation.set(0, s * (kt * -0.75 + y * -0.5), s * (up2 * (1 - y) + y * (-1.95 + G.sar * 1.5)));
      K['kanat3_' + n].rotation.set(0, s * (kt * 1.15 + y * 2.3 * (1 - G.sar)), s * (up3 * (1 - y) + y * 1.3 * (1 - G.sar)));
      K['uyluk_' + n].rotation.set(kar(1.05 + 0.12 * sin(D.t * 3 + i) - G.pit * 0.3, -0.15 - G.uyu * 0.9, y), 0, s * 0.12); K['baldir_' + n].rotation.set(kar(0.45, 0.25 + G.uyu * 1.6, y), 0, 0);
      K['kapak_' + n].children[0].visible = G.kirpK > 0.5; K['goz_' + n].scale.y = 1 - 0.75 * G.kirpK;
    }
    var by = G.bakY / 3, bp = G.bakP / 3, sr = G.sers * 0.35, w = D.t * 4.2;
    K.boyun1.rotation.set(-0.35 * (1 - 0.6 * a) + bp + y * -0.55 + G.boyun * 0.7 + G.uyu * 1.1, by + sr * sin(w), 0); K.boyun2.rotation.set(0.15 + bp + y * 0.25 + G.boyun * 0.35, by, sr * cos(w)); K.bas.rotation.set(0.25 + bp + y * 0.35 + G.boyun * 0.1 - G.bob * 0.8 + G.gagaEk, by, G.yatik + sr * sin(w + 1)); K.cene.rotation.x = G.cene * 0.55;
  }
  /* KANAT: ucu yere, köprüye, gövdeye değecekse o kanat gereği kadar kalkar ya da geriye toplanır (iki yan bağımsız, gecikmesiz) */
  var KN = [], kP = V3(), kJ = V3(), kD = V3(), kE = V3(), kQ = new THREE.Quaternion(), kQa = new THREE.Quaternion(), YK = [], ykN = 0, ykT = 0, UST = V3(0, 1, 0);
  function dunyaDon(b, q) { b.parent.getWorldQuaternion(kQa); b.quaternion.premultiply(kQa).premultiply(q).premultiply(kQa.invert()); b.updateMatrixWorld(true); }
  function yakinTopla(dt) { if ((ykT -= dt) > 0) return; ykT = 0.2; ykN = 0; var L = DV.kati && DV.kati.liste, B = DV.bitki && DV.bitki.govdeler, i, e; if (L) for (i = 0; i < L.length; i++) { e = L[i]; if (e.r > 0.2 && e.r < 5 && e.x !== undefined && !/yuva|kutuk/.test(e.ad) && Math.abs(e.x - P.x) < 11 && Math.abs(e.z - P.z) < 11) YK[ykN++] = e; } if (B) for (i = 0; i < B.length; i++) { e = B[i]; if (Math.abs(e.x - P.x) < 11 && Math.abs(e.z - P.z) < 11) YK[ykN++] = e; } }
  function gagaKac(dt) { // gaga toprağa girmesin: baş, burnun gömüldüğü kadar yukarı kalkar
    A.kpG = yak(A.kpG || 0, D.kap ? 0.16 : 0, D.kap ? 7 : 3, dt); if (A.kpG > 0.004 && G.kemik.bas) { burun(kP); G.kemik.bas.getWorldPosition(kJ); kD.subVectors(kP, kJ); kE.set(-kD.z, 0, kD.x); if (kE.lengthSq() > 0.01) dunyaDon(G.kemik.bas, kQ.setFromAxisAngle(kE.normalize(), A.kpG)); } // Feza'yı taşırken gagasının ucu saçına değmez
    if (D.kap || !G.kemik.bas || A.hal === 'bak' || A.hal === 'yok' || A.hal === 'yuva' || A.hal === 'gokyuzu') return; for (var i = 0; i < 2; i++) { burun(kP); var h = bas_(kP.x, kP.z) + 0.1 - kP.y; if (h <= 0) return; var b = G.kemik[i ? 'boyun3' : 'bas']; if (!b) return; b.getWorldPosition(kJ); kD.subVectors(kP, kJ); kE.set(-kD.z, 0, kD.x); if (kE.lengthSq() < 0.01) return; kE.normalize(); dunyaDon(b, kQ.setFromAxisAngle(kE, kis(h / Math.max(0.6, Math.hypot(kD.x, kD.z)), 0, 0.7))); }
  }
  function kanatUcu(s, v) { var a = G.kemik['kanat3_' + s], b = G.kemik['kanat4_' + s]; b.getWorldPosition(v); a.getWorldPosition(kD); kD.subVectors(v, kD).normalize(); return v.addScaledVector(kD, 1.2); }
  function kanatKac(dt) {
    if (!G.mix || !G.kemik.kanat4_L || A.hal === 'bak' || A.hal === 'yok') { UCV = false; return; } yakinTopla(dt); var ust = D.an === 'kopru' && DV.dunya2 && DV.dunya2.yuzey, s, i, k, e;
    for (s = 0; s < 2; s++) { var n = s ? 'R' : 'L'; if (!KN[s]) KN[s] = [G.kemik['kanat1_' + n], G.kemik['kanat2_' + n], G.kemik['kanat3_' + n], G.kemik['kanat4_' + n]];
      for (i = 0; i < 3; i++) for (k = i < 2 ? 1 : 0; k < 2; k++) { var b = KN[s][i]; if (i === 2) kanatUcu(n, kP); else if (i === 1) KN[s][3].getWorldPosition(kP); else KN[s][2].getWorldPosition(kP); b.getWorldPosition(kJ); kD.subVectors(kP, kJ); var L = Math.hypot(kD.x, kD.z), don = 0; if (L < 0.12) continue;
        for (e = 0; e < ykN; e++) { var q = YK[e]; if (q.y1 !== undefined && kP.y > q.y1 + 0.1 || q.y0 !== undefined && kP.y < q.y0 - 0.3) continue; var tt = kis(((q.x - kJ.x) * kD.x + (q.z - kJ.z) * kD.z) / (L * L), 0.25, 1), nx = kJ.x + kD.x * tt - q.x, nz = kJ.z + kD.z * tt - q.z, u = Math.hypot(nx, nz) || 0.01, g = q.r + 0.22 - u; /* kemiğin gövdeye en yakın yeri */ if (g > 0) don += kis(g / (L * tt), 0, 0.6) * (kD.z * nx - kD.x * nz > 0 ? 1 : -1); }
        if (don) dunyaDon(b, kQ.setFromAxisAngle(UST, kis(don, -0.6, 0.6)));
        var y = bas_(kP.x, kP.z); if (ust) { var t = ust(kP.x, kP.z); if (typeof t === 'number' && t > y && t < P.y + 0.6) y = t; } var h = y + 0.12 - kP.y; if (h > 0) { kE.set(-kD.z, 0, kD.x).normalize(); dunyaDon(b, kQ.setFromAxisAngle(kE, kis(h / Math.max(0.5, kD.length()), 0, i ? 0.6 : 0.9))); }
      } kanatUcu(n, s ? UCR : UCL); } UCV = true;
  }
  /* AYAK: tabanı toprağa (zirvede yuvaya) gömülecekse o bacak kalkar; yetmezse gövde biraz yükselir. Ölçü gerçek derinin birkaç köşesidir */
  var AYN = null, ayY = 0;
  function ayakKac(dt) {
    if (!G.mix || A.hal === 'kap' || A.hal === 'bak' || A.hal === 'yok' || P.y - bas_(P.x, P.z) > 4.5) { ayY = 0; return; } if (!AYN) AYN = [DV.ayakOlcu(G.grup, /^(ayak|pence)_L$/, 12), DV.ayakOlcu(G.grup, /^(ayak|pence)_R$/, 12)]; if (!AYN[0] || !AYN[1]) return; var kal = 0, yp = G.yer ? 0.14 * kis(G.uyu, 0, 1) : 0; /* uyurken yuvanın döşeği yüzeyden biraz yüksek */
    for (var k = 0; k < 2; k++) { var b = G.kemik[k ? 'bacak1_R' : 'bacak1_L'], a = G.kemik[k ? 'ayak_R' : 'ayak_L'], ek = AYN[k].batik(bas_) + yp; if (ek > 0 && b && a) { b.getWorldPosition(kJ); a.getWorldPosition(kE); kD.subVectors(kE, kJ); var u = Math.hypot(kD.x, kD.z); if (u > 0.3) { kE.set(-kD.z, 0, kD.x).normalize(); dunyaDon(b, kQ.setFromAxisAngle(kE, Math.min(0.55, ek / u))); ek = AYN[k].batik(bas_) + yp; } } kal = Math.max(kal, ek); }
    kal = kis(kal, 0, 0.6); ayY = kal > ayY ? yak(ayY, kal, 30, dt) : yak(ayY, kal, 4, dt); if (ayY > 0.002) { G.grup.position.y += ayY; G.grup.updateMatrixWorld(true); }
  }
  var SIRT_Y = 0.41;
  var KY = V3(), CP = V3(), KOK = null, YUM = null; // sıçrama yutucular (yavru2.js sonunda)
  function kaySon(dt) { // pençe tam çantanın sapında: çizim yeri 'tutma' düğümüne göre düzeltilir (kap dışında sıfıra döner)
    if (A.hal === 'kap' && G.kemik.tutma && D.kap) { var w = yum(0, 0.4, A.t); G.kemik.tutma.getWorldPosition(v0); var kf = Math.abs(fark(G.yaw, KAP.yon)), ky = yum(0.15, 0.9, kf), kg = 0.2 + 0.2 * ky; v1.set(KAP.x - sin(G.yaw) * kg, KAP.y + 0.78 + 0.12 * ky, KAP.z - cos(G.yaw) * kg) /* pençeler başın değil, çantanın ve omuzların üstünde */.sub(v0).multiplyScalar(w); KY.add(v1); G.grup.position.add(v1); G.grup.updateMatrixWorld(true); } else if (!A.birak || A.t > 0.55) KY.multiplyScalar(Math.exp(-3 * dt));
  }
  function cizimYaz(dt) { if (!G.grup) return; var g = G.grup; g.position.set(P.x, P.y + G.bob + G.zip, P.z); g.rotation.set(G.pit + G.pitEkS, G.yaw, G.rol + (G.rolEk || 0) + G.takla, 'YXZ'); CP.copy(P); var yeni = A.isin || !A.gorundu || A.hal === 'bak'; if (KOK) KOK.adim(g, dt, yeni); g.position.add(KY); /* taşıma payı yumuşatıcıya karışmaz (bırakınca yere batıyordu) */ pozYaz(dt); if (YUM) YUM.adim(dt, yeni); g.updateMatrixWorld(true); kanatKac(dt); gagaKac(dt); kaySon(dt); ayakKac(dt); A.gorundu = A.gorunur; A.isin = false; }

  /* ───────── 4) GÖLGE LEKESİ: 13x13 ızgara araziye oturur, tek çizim ───────── */
  var GM = null, GN = 13, GU = { tG: { value: null }, uA: { value: 0 }, uU: { value: 0 }, uT: { value: 0 } }, gYaw = 0, gB = 1;
  function golgeKur(c) {
    var n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; var x = cv.getContext('2d');
    var YR = [[0, 2.9], [0.22, 1.9, 0.34, 1.5], [0.36, 1.05, 0.42, 0.85], [1.5, 1.35, 2.5, 1.15], [3.7, 0.8, 4.6, -0.35], [3.4, -0.2, 2.6, -0.55], [1.6, -0.75, 0.7, -1.25], [0.55, -1.8, 0.4, -2.0], [0.2, -1.85, 0, -1.7]]; // üstten yarım siluet: +y ileri (gaga)
    function sekil(renk, kal, bul) {
      x.save(); x.translate(n / 2, n / 2); x.scale(n / 10.4, -n / 10.4); x.globalCompositeOperation = 'lighter'; x.filter = 'blur(' + bul + 'px)'; x.fillStyle = x.strokeStyle = renk; x.lineWidth = kal; x.lineJoin = 'round';
      [1, -1].forEach(function (s) { x.beginPath(); YR.forEach(function (p, i) { if (!i) x.moveTo(0, p[1]); else x.quadraticCurveTo(s * p[0], p[1], s * p[2], p[3]); }); x.closePath(); x.stroke(); x.fill(); }); x.restore();
    }
    x.fillStyle = '#000'; x.fillRect(0, 0, n, n); sekil('#f00', 0.12, 2); sekil('#0f0', 0.75, 5);
    var t = GU.tG.value = new THREE.CanvasTexture(cv); t.anisotropy = 4;
    var m = new THREE.ShaderMaterial({ name: 'ptero_golge', uniforms: GU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false, toneMapped: false,
      vertexShader: 'varying vec2 vU;\nvoid main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: ['uniform sampler2D tG; uniform float uA, uU, uT; varying vec2 vU;', 'void main(){', ' vec4 g = texture2D( tG, vU ); float ic = smoothstep( 0.18, 0.55, g.r ), hal = smoothstep( 0.06, 0.45, g.g ) * ( 1.0 - ic ), na = 0.75 + 0.25 * sin( uT * 5.0 );', ' vec3 c = mix( vec3( 0.085, 0.055, 0.20 ), vec3( 1.0, 0.62, 0.13 ), hal * uU ); float a = ( ic * 0.62 + hal * ( 0.16 + 0.55 * uU * na ) ) * uA;', ' if ( a < 0.004 ) discard; gl_FragColor = vec4( c, a );', '}'].join('\n') });
    GM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, GN - 1, GN - 1), m); GM.frustumCulled = false; GM.name = 'ptero_golge'; GM.renderOrder = 2; GM.matrixAutoUpdate = false; c.sahne.add(GM);
  }
  var GC = D.golgeCizim = { x: 0, z: 0, hx: 0, hz: 0, guc: 0, uy: 0, k: 0, git: 0 }; // ekranda görünen leke
  function golgeCiz(dt) {
    if (!GM) return; var gd = Math.hypot(GOL.x - GC.hx, GOL.z - GC.hz); GC.hx = GOL.x; GC.hz = GOL.z; if (gd > 0.55 + 40 * dt) GC.git = 1; // leke başka yere atladı (dalış yeri, delik): eski yerinde solar, yenisinde belirir
    if (GC.git) { GC.k -= dt / 0.28; if (GC.k <= 0 || GC.guc < 0.02) { GC.k = 0; GC.git = 0; } } else { GC.x = GOL.x; GC.z = GOL.z; GC.k = Math.min(1, GC.k + dt / 0.65); }
    if (!GC.git) { GC.guc = GC.k < 0.05 ? GOL.guc : GC.guc + kis(GOL.guc - GC.guc, -2.2 * dt, 1.6 * dt); GC.uy = GOL.uyari; } else GC.uy = yak(GC.uy, 0, 8, dt);
    GU.uA.value = GC.guc * yum(0, 1, GC.k); GU.uU.value = GC.uy; GU.uT.value = D.t; if (!(GM.visible = GU.uA.value > 0.004 || D.t < 0.3)) return;
    gYaw += fark(gYaw, A.golYon === undefined ? G.yaw : A.golYon) * Math.min(1, 7 * dt); gB = yak(gB, A.hal === 'bak' ? 0.62 : GC.uy > 0.05 ? GOL.boy : 1 + kis(P.y - yuz(P.x, P.z), 0, 20) * 0.012, 9, dt);
    var L = 10.4 * gB, s = sin(gYaw), c = cos(gYaw), p = GM.geometry.attributes.position, a = p.array, i, j, k = 0, dar = 1 - 0.22 * G.amp * Math.abs(sin(G.faz)) - 0.35 * G.kat * (1 - yum(0, 0.3, GC.uy)), ist = D.an === 'kopru' && DV.dunya2 && DV.dunya2.yuzey;
    for (j = 0; j < GN; j++) for (i = 0; i < GN; i++) { // u: sol(+)/sağ, w: ileri
      var u = (0.5 - i / (GN - 1)) * L * dar, w = (0.5 - j / (GN - 1)) * L, x = GC.x + u * c + w * s, z = GC.z - u * s + w * c, y = yuz(x, z); if (ist) { var q = ist(x, z); if (typeof q === 'number' && q > y) y = q; }
      a[k++] = x; a[k++] = y + 0.07; a[k++] = z;
    }
    p.needsUpdate = true;
  }
  var gAc = null; function golgeAc(v) { if (v === gAc || !G.grup) return; gAc = v; G.grup.traverse(function (o) { if (o.isMesh) o.castShadow = v; }); } // iPad: havada gerçek gölge yerine yalnız leke (2 çizim az)
  function golgeAlt(guc, dt) { // olağan: hayvanın tam altında
    var y = yuz(P.x, P.z); GOL.x = P.x; GOL.z = P.z; GOL.y = y; GOL.r = 3; GOL.uyari = yak(GOL.uyari, 0, 8, dt); if (D.an === 'magara' && D.oyuncu.m > 482 && D.oyuncu.m < 552) guc = 0; GOL.guc = yak(GOL.guc, Math.min(1, guc * (1 - 0.6 * yum(6, 40, P.y - y))), 5, dt); A.golYon = undefined;
  }

  /* ───────── 3) AKIL ───────── */
  var ESLE = { gecis: 'dolan', goster: 'dolan', kopru: 'kovala', nehir: 'kovala', dag: 'kovala', suzul: 'dolan', sersem: 'kalk', kon: 'yuva', gokyuzu: 'yuva', mutlu: 'sevin' };
  function hal(h) { A.hal = h; A.t = 0; A.alt = 0; A.altT = 0; A.k = 0; A.yonIst = null; A.katIst = undefined; A.kanatK = undefined; A.kanatCal = 0; A.serbest = false; G.ceneH = 0; G.yatikH = 0; G.sersH = 0; G.pitEk = 0; G.boyunH = 0; G.gagaEk = 0; G.zip = 0; TEKK.ad = ''; A.pitSabit = undefined; A.bakPay = undefined; A.birak = 0; if (A.arT > 0) A.arT = -8; T.hal = ESLE[h] || h; }
  function sonraki() { A.alt++; A.altT = 0; A.k = 0; }
  function bir() { if (A.k) return false; A.k = 1; return true; }
  function bitti(ad) { DV.olay('sahneBitti', { ad: ad, kim: 'trex' }); }
  var ANH = { yamac: 'kovala', agaclar: 'ara', kopru: 'kopru', nehir: 'nehir', magara: 'bak', suzulus: 'suzul', dag: 'dag', zirve: 'yuva' };
  function olagan() { return D.an === 'veda' ? (A.gecti ? 'dolan' : 'yok') : ANH[D.an] || 'yok'; }
  function yerlestir(m, d, h, hiz) { A.isin = true; nokta(m, d || 0, h === undefined ? 8 : h, P); var y = Y.yon(m); G.yaw = y; V.set(sin(y) * (hiz || 5), 0, cos(y) * (hiz || 5)); HV.copy(V); ilkH = true; G.rol = G.pit = G.yawV = G.takla = 0; G.yer = G.yerS = 0; G.uyuH = G.uyu = 0; G.sarH = G.sar = 0; }
  function gagaSes(dt, ad, ara_) { if ((A.sesT -= dt) < 0) { A.sesT = ara_ + rnd() * 3; ses(ad); G.ceneT = 0.7; } G.ceneT = (G.ceneT || 0) - dt; return G.ceneT > 0 ? 0.8 : 0; }
  function fezayaYon(o) { return Math.atan2(o.x - P.x, o.z - P.z); }

  /* kovalamacanın olağan yeri: önden bakışta Feza'nın arkasında, arkadan bakışta önünde-yukarıda; geçişte başının üstünden aşar */
  function izle(dt, o) {
    var on = onden(), t = D.t, m, d, h, w = Y.yariEn(o.m);
    if (on) { m = o.m - 6.7 + 1.7 * sin(t * 0.95); /* yaklaşır, uzaklaşır */ G.yatikH = 0.28 * sin(t * 1.3); d = o.d * 0.4 + 1.7 * sin(t * 0.62); h = 3.4 + 0.35 * sin(t * 1.1); } else { m = o.m + 15.5 + 2.5 * sin(t * 0.55); d = o.d * 0.3 + 4.4 * sin(t * 0.8); h = 5.4 + 0.7 * sin(t * 0.9); }
    nokta(m, kis(d, -w + 1, w - 1), h); var dm = -P.z - o.m; if (Math.abs(dm) < 7) H.y = Math.max(H.y, o.y + 7.2 - Math.abs(dm) * 0.2); // başının üstünden geçerken yüksek
    A.kadraj = Math.abs(dm) > 7; uc(dt, 3, 20, Math.max(15, A.fv + 11)); if (Math.abs(dm - (m - o.m)) < 5) { if (on) A.yonIst = fezayaYon(o); else yuzDon(o, 0.68); } else A.yonIst = null; bakFeza(1); golgeAlt(0.9, dt); G.ceneH = Math.max(0.12 + 0.12 * Math.max(0, sin(t * 1.7)), gagaSes(dt, rnd() < 0.5 ? 'cik' : 'homur', 4));
  }
  /* ARAR: arada durulur, başını kaldırıp ufka seslenir, sağa sola uzaklara bakınır, sonra Feza'nın çantasına takılır (anne sezdirmesi; söz yok) */
  function arar(dt, o, ilk, ara_) {
    if (A.arT === undefined) A.arT = -ilk; if (A.arT < 0) { if (!D.kontrol && D.an !== 'veda' || D.konusma) return false; A.arT = Math.min(0, A.arT + dt); if (A.arT < 0) return false; A.arS = 0; A.arY = -(A.arY || 1); }
    A.arT += dt; var t = A.arT, s = t < 1.2 ? 0.5 : t < 2 ? -1.2 : 1.2, y = Y.yon(o.m) + s * A.arY; if (t > 3.6) { A.arT = -ara_; G.boyunH = 0; return false; }
    if (t < 2.9) { bakYer(P.x + sin(y) * 30, P.y + (t < 1.2 ? 5 : -7), P.z + cos(y) * 30, 1); G.boyunH = t < 1.2 ? -0.28 : 0.15; G.yatikH = t < 1.2 ? 0 : 0.3 * s; } else { bakYer(o.x, o.y + 1, o.z, 1); G.boyunH = 0.1; G.yatikH = 0.4 * A.arY; }
    A.kanatK = Math.max(A.kanatK || 0, 0.7); G.ceneH = t > 0.35 && t < 1.15 ? 0.85 : 0.06; if (t > 0.35 && A.arS < 1) { A.arS = 1; ses('cagir'); } if (t > 3 && A.arS < 2) { A.arS = 2; ses('homur'); } return true;
  }
  /* DALIŞ */
  var DN = { x: 0, z: 0, m: 0, d: 0 };
  function onM(m) { for (var i = 0; i < Y.ONDEN.length; i++) if (m > Y.ONDEN[i][0] - 1 && m < Y.ONDEN[i][1]) return true; return false; }
  function dalisSec(o, sure) { var m = o.m + Math.max(A.fv, 1.2) * sure, d = o.d; if (m > 206 || m < 40 || onM(m) !== onden() || DV.kamera && DV.kamera.on > 0.02 && DV.kamera.on < 0.98 || // kamera dönerken dalmaz
      !onden() && agacYakin(m, d, 3.5, 2)) return false; DN.m = m; DN.d = d; DN.x = Y.egri(m) + d; DN.z = -m; return true; }
  function kovala(dt, o) {
    izle(dt, o); A.kanatK = undefined; if (Math.abs(-P.z - o.m) > 7 && (A.arT > 0 || A.bek > 0.4 && !onden()) && arar(dt, o, 6, 15)) { A.bek = Math.max(A.bek, 0.5); return; } if (D.mod === 'kovalamaca' && D.kontrol) A.bek -= dt; else A.bek = Math.max(A.bek, 1.6);
    if (A.bek < 0) { A.uySure = A.dalNo === 0 ? 2.1 : 1.55 + 0.35 * kis(o.kolay || 0, 0, 1); A.inSure = A.dalNo === 0 ? 1.1 : 0.85; if (Math.abs(-P.z - o.m) > 5 && dalisSec(o, A.uySure + A.inSure)) { hal('dal'); A.on = onden(); A.no = A.dalNo; DV.olay('dalis', { faz: 'uyari', x: DN.x, z: DN.z, sure: A.uySure, no: A.no }); ses('homur'); } else A.bek = 0.35; }
  }
  function dal(dt, o) {
    A.dalYeni = D.t;
    A.golYon = Y.yon(DN.m) + (A.on ? 0 : PI);
    if (A.alt === 0) { // uyarı: gölge büyür, pterodaktil dalış yerine geçip kurulur
      if (!D.kontrol || D.an !== 'yamac') { hal(olagan()); A.bek = 3.5; return; }
      if (A.on) { DN.m = o.m + kar(-2.2, 0.9, yum(0, 1, A.t / A.uySure)); DN.d = yak(DN.d, o.d, 1.3, dt); DN.x = Y.egri(DN.m) + DN.d; DN.z = -DN.m; nokta(o.m - 7.6, DN.d * 0.6, 3.9 + 0.5 * yum(0, 1, A.t)); } else { DN.m = yak(DN.m, kis(o.m + Math.max(A.fv, 1.2) * (A.uySure - A.t + A.inSure), 40, 207), 3, dt); DN.x = Y.egri(DN.m) + DN.d; DN.z = -DN.m; nokta(DN.m + 8.5, DN.d * 0.7, 6.2); } // hız değişse de gölge Feza'nın varacağı yeri bulur; yana kaçılır
      uc(dt, 4.5, 26, 24); A.yonIst = Math.atan2(DN.x - P.x, DN.z - P.z); A.kanatK = 0.75; bakYer(DN.x, yuz(DN.x, DN.z), DN.z, 1); G.ceneH = 0.35;
      var u = kis(A.t / A.uySure, 0, 1); GOL.x = DN.x; GOL.z = DN.z; GOL.r = 1.6; GOL.boy = kar(0.22, 0.62, yum(0, 1, u)); GOL.guc = yak(GOL.guc, 0.55 + 0.45 * u, 7, dt); GOL.uyari = yak(GOL.uyari, 1, 6, dt);
      if (A.t >= A.uySure) { sonraki(); A.karar = 0; v2.set(DN.x - P.x, 0, DN.z - P.z).normalize(); yayBasla(DN.x, yuz(DN.x, DN.z) + 2.6, DN.z, v2.x * 7, -3, v2.z * 7, A.inSure); DV.olay('dalis', { faz: 'in', x: DN.x, z: DN.z, sure: A.inSure, no: A.no }); }
      return;
    }
    /* iniş */
    if (A.on) { DN.m = o.m + 0.9; DN.x = Y.egri(DN.m) + DN.d; DN.z = -DN.m; if (A.karar === 2) { DN.bm = kutukDisi(DN.m - 4.8, -1); DN.bx = Y.egri(DN.bm) + DN.bd; DN.bz = -DN.bm; } } // önden bakışta gölge Feza'yla birlikte ilerler, yalnız yana kaçılır
    var s = Ht / HT, bit; GOL.x = DN.x; GOL.z = DN.z; GOL.guc = yak(GOL.guc, 1, 8, dt); GOL.boy = 0.72; A.yonIst = null; bakYer(DN.x, yuz(DN.x, DN.z), DN.z, 0.6); G.ceneH = 0.15; A.katIst = s < 0.7 ? 0.55 : 0.1;
    if (!A.karar && s > 0.55) {
      var u2 = A.on ? Math.abs(o.d - DN.d) : Math.hypot(o.m + A.fv * (HT - Ht) - DN.m, o.d - DN.d), hava = o.y - yuz(o.x, o.z) > 0.7; var mt = 0, ME = Y.engel('mantar'), mi; for (mi = 0; mi < ME.length; mi++) if (Math.abs(ME[mi].m - o.m - A.fv * (HT - Ht)) < 4 + ME[mi].r || Math.abs(ME[mi].m - o.m) < 4 + ME[mi].r) mt = 1; /* zıplatan mantarın dibinde kapmaz: bacakları şapkadan geçmesin */ A.sonMes = u2; A.karar = u2 < 1.6 && !hava && !mt && !agacYakin(o.m, o.d, 3.4, 3.2) && A.no > 0 && !A.yeSon && D.t - A.kapSon > 15 && D.kontrol ? 1 : 2;
      if (A.karar === 2) { A.yanS = -A.yanS; var w = Y.yariEn(DN.m) - 0.8, yn = o.d - DN.d > 0.15 ? -1 : o.d - DN.d < -0.15 ? 1 : A.yanS; var yp = A.on ? 3.6 : 4.4; /* önden bakışta biraz geride ve içeride: yüzü ekranda */ DN.bd = kis(o.d + yn * yp, -w, w); if (Math.abs(DN.bd - o.d) < 3) DN.bd = kis(o.d - yn * yp, -w, w); DN.bm = DN.m + (A.on ? -4.8 : kis(-P.z + 5 - DN.m, 7, 11)); /* Feza geri giderken kendisi uzakta kalır: bir anda savrulmasın */ var bk = kis(2 * o.d - DN.bd, -w, w); if (agacYakin(DN.bm, DN.bd, 4, 2.5) && !agacYakin(DN.bm, bk, 4, 2.5) && Math.abs(bk - o.d) > 3) DN.bd = bk; for (mi = 0; mi < 6 && agacYakin(DN.bm, DN.bd, 4.5, 2.6); mi++) { if (Math.abs(DN.bd - o.d) > 3 || A.on) DN.bd -= DN.bd > 0 ? 0.6 : -0.6; if (!A.on) DN.bm += 1.2; } for (mi = 0; mi < ME.length; mi++) if (Math.abs(ME[mi].m - DN.bm) < 5.5 + ME[mi].r) DN.bm = ME[mi].m + 5.6 + ME[mi].r; // ağacın dibine, mantarın üstüne toslama
        DN.bm = kutukDisi(A.on ? DN.bm : Math.min(DN.bm, Math.max(206, DN.m + 3)) /* ormanın ilk ağacına ve üçboynuza çarpacak kadar ileri konmaz */, A.on ? -1 : 1); DN.bx = Y.egri(DN.bm) + DN.bd; DN.bz = -DN.bm; var kl_ = HT - Ht, yy_ = yuz(DN.bx, DN.bz) + 1.2, uz_ = Math.sqrt((DN.bx - P.x) * (DN.bx - P.x) + (yy_ - P.y) * (yy_ - P.y) + (DN.bz - P.z) * (DN.bz - P.z)), ys_ = kis(uz_ / 18, kl_, kl_ + 0.4); A.srEk = ys_ - kl_; v2.set(DN.bx - P.x, 0, DN.bz - P.z).normalize(); yayBasla(DN.bx, yy_, DN.bz, v2.x * 7, -3, v2.z * 7, ys_); } // karar anında hızı kesintisiz yeni yay
    }
    if (A.karar === 1) bit = yayAdim(dt, o.x, o.y + ASK + 0.25, o.z); else if (A.karar === 2) bit = yayAdim(dt, DN.bx, yuz(DN.bx, DN.bz) + 1.2, DN.bz); else bit = yayAdim(dt, DN.x, yuz(DN.x, DN.z) + 2.6, DN.z);
    if (bit) { A.dalNo++; A.bek = 2.2 + rnd(); if (A.karar === 1 && o.y - yuz(o.x, o.z) > 0.25) { DV.olay('dalis', { faz: 'kac', x: P.x, z: P.z, sure: 1, no: A.no, mesafe: A.sonMes }); hal('kalk'); V.y = 4; ses('gidik'); } /* Feza tam o an zıpladıysa kapmaz: üstünden süzülür */ else if (A.karar === 1) kapBasla(o); else toslaBasla(); }
  }
  /* KAPIŞ: çantasından nazikçe tutar, 3 m kaldırır, 6 m ileride bırakır */
  var ASK = 1.86; // asılıyken gövde merkezi, Feza'nın ayağından ne kadar yukarıda
  function kapBasla(o) {
    var m1 = o.m + 6, d1 = kis(o.d * 0.5, -3, 3), i; for (i = 0; i < 6 && agacYakin(m1, d1, 1.2, 1.2); i++) m1 += 1; for (var k = 0; k < 2; k++) for (i = 0; i < Y.ENGEL.length; i++) { var e = Y.ENGEL[i]; var ar = e.tur === 'mantar' ? 4 : e.tur === 'kutuk' ? 1.8 : 0; if (ar && m1 > e.m - 4 && m1 < e.m + ar - 0.05) m1 = e.m - o.m > 7.5 ? e.m - 4 : e.m + ar; } // kütüğün, zıplama mantarının dibine bırakma
    hal('kap'); A.kapSon = D.t; A.k0 = { x: o.x, y: o.y, z: o.z }; A.kapY = 3; for (i = 0; i < AG.length; i++) if (AG[i].tac && AG[i].m > o.m - 3.5 && AG[i].m < m1 + 3.5) { var kd_ = AG[i].d, ks_ = kd_ > 0 ? -1 : 1; if ((d1 - kd_) * ks_ < 6.4) d1 = kis(kd_ + ks_ * 6.4, -3, 3); A.kapY = 2.1; } /* meyve ağacının yanındaysa alçaktan ve ağaçtan uzağa taşır */ var x1 = Y.egri(m1) + d1; A.k1 = { x: x1, y: Y.yukseklik(x1, -m1), z: -m1, m: m1, d: d1 };
    KAP.t = 0; KAP.sure = 2.7; KAP.x = o.x; KAP.y = o.y; KAP.z = o.z; KAP.m = o.m; KAP.d = o.d; KAP.yon = o.yon; KAP.yuk = 0; KAP.faz = 'tut'; D.kap = KAP;
    klip('kap', { son: 1.95 }); DV.olay('dalis', { faz: 'kaptı', x: o.x, z: o.z, sure: KAP.sure, no: A.no }); DV.olay('yakalandi', { ad: 'kap', m1: m1, d1: d1, sure: KAP.sure }); ses('mirilti');
  }
  function kap(dt) {
    var k0 = A.k0, k1 = A.k1, t = KAP.t = A.t, S = KAP.sure, u = yum(0.35, S - 0.25, t), yk = A.kapY * yum(0.3, 1.1, t) * (1 - yum(S - 0.95, S - 0.05, t)), sal = 0.22 * sin(t * 4.2) * yk / 3;
    KAP.x = kar(k0.x, k1.x, u) + sal; KAP.z = kar(k0.z, k1.z, u); KAP.m = -KAP.z; KAP.d = KAP.x - Y.egri(KAP.m); KAP.yuk = yk; KAP.y = Math.max(kar(k0.y, k1.y, u), yuz(KAP.x, KAP.z)) + yk; KAP.yon += fark(KAP.yon, Y.yon(KAP.m)) * Math.min(1, 3 * dt); KAP.faz = t < 0.35 ? 'tut' : t < S - 0.25 ? 'tasi' : 'birak';
    A.serbest = true; H.set(KAP.x - sal * 0.6, KAP.y + ASK, KAP.z); uc(dt, 60, 90, 40); P.y = Math.max(P.y, KAP.y + ASK - 0.25);
    A.yonIst = Y.yon(KAP.m); A.kanatK = 1; bakYer(KAP.x + sin(KAP.yon) * 1.5, KAP.y + 0.9, KAP.z + cos(KAP.yon) * 1.5, 0.9); /* gaga saçına değmez */ G.yatikH = 0.3 * sin(t * 3); G.ceneH = 0.15; if (t > 0.7 && bir()) ses('gidik');
    GOL.uyari = yak(GOL.uyari, 0, 7, dt); GOL.x = KAP.x; GOL.z = KAP.z; GOL.boy = 0.6; GOL.guc = yak(GOL.guc, 0.7, 6, dt); A.golYon = undefined;
    if (t >= S) { D.kap = null; bitti('kap'); hal('kalk'); A.bek = 4.5; A.birak = 1; V.set(0, 4.5, 0); HV.set(0, 0, 0); ilkH = true; } /* bıraktığı yerden dümdüz yükselir: ayağı yürüyen Feza'ya değmez */
  }
  /* KAÇINCA: çimene toslar, kayar, kafası karışır, silkinir */
  function toslaBasla() { hal('sersem'); var y = yuz(P.x, P.z); DV.olay('dalis', { faz: 'kac', x: P.x, z: P.z, sure: 1.6, no: A.no, mesafe: A.sonMes }); DV.olay('trexTakil', { x: P.x, y: y, z: P.z }); DV.olay('dal', { x: P.x, y: y + 0.8, z: P.z }); G.yer = 1; G.yerS = 0.4; A.kayX = V.x * 0.55; A.kayZ = V.z * 0.55; var dy_ = P.x - Y.egri(-P.z); if (Math.abs(dy_) > 1.2 && A.kayX * dy_ > 0) A.kayX *= -0.8; /* hep yolun ortasına doğru kayar: komik yüzü ekranda kalır */ A.sK = klip('kalk', { son: 2.1, gir: 14 }); ses('sersem'); if (DV.bitki && DV.bitki.silk) DV.bitki.silk(P.x, P.z, 5, 1); }
  var KTK = Y.engel('kutuk') || [];
  function kutukDisi(m, yn) { for (var i = 0; i < KTK.length; i++) if (Math.abs(m - KTK[i].m) < 5.3) return KTK[i].m + yn * 5.4; return m; } // çakılacağı yer kütüğe denk gelirse kütüğün Feza'dan uzak yanı
  function kutuktenKay(dt) { for (var i = 0; i < KTK.length; i++) { var f = -P.z - KTK[i].m, a = 5.2 - Math.abs(f); if (a > 0) P.z -= (f < 0 ? -1 : 1) * Math.min(a, 13 * dt); } } // kütüğün içine değil, önüne ya da arkasına düşer
  /* çakılınca gagası Feza'nın başından en az 60 cm uzakta kalır: kendisi geriye kayar */
  function gagaUzak(dt, o) {
    if (!(dt > 0) || D.kap || !G.kemik.bas) return; kem('bas', v0, 0.5, 2.6); kem('burun', v1, 0.4, 3.4); var ax = v1.x - v0.x, az = v1.z - v0.z, ux = v0.x + ax * 1.5 - v0.x, uz = az * 1.5, L = ux * ux + uz * uz || 1, k = kis(((o.x - v0.x) * ux + (o.z - v0.z) * uz) / L, 0, 1), u = Math.hypot(v0.x + ux * k - o.x, v0.z + uz * k - o.z), a = 1.3 - u; if (a <= 0) return;
    var px = P.x - o.x, pz = P.z - o.z, pu = Math.hypot(px, pz) || 1; a = Math.min(a, 14 * dt) / pu; P.x += px * a; P.z += pz * a; if (A.kayX * px + A.kayZ * pz < 0) A.kayX = A.kayZ = 0;
  }
  function sersem(dt, o) {
    kutuktenKay(dt); if (dt > 0 && !D.kap) { var fx = P.x - o.x, fz = P.z - o.z, fu = Math.hypot(fx, fz); if (fu < 4.2 && fu > 0.1) { fu = Math.min(4.2 - fu, 9 * dt) / fu; P.x += fx * fu; P.z += fz * fu; } } /* kanadı Feza'nın ayağına değmez */
    var t = A.t, f = Math.exp(-3.2 * dt); A.kayX *= f; A.kayZ *= f; V.set(A.kayX, 0, A.kayZ); P.x += A.kayX * dt; P.z += A.kayZ * dt; var w = Y.yariEn(-P.z), dd = P.x - Y.egri(-P.z); if (Math.abs(dd) > w) P.x -= dd - kis(dd, -w, w);
    gagaUzak(dt, o); if (t < 0.05) A.srY = 0.42; if (dt > 0 && G.kemik.ayak_L && G.kemik.ayak_R) { G.kemik.ayak_L.getWorldPosition(v0); G.kemik.ayak_R.getWorldPosition(v1); A.srY = kis(A.srY + (0.42 - Math.min(v0.y - yuz(v0.x, v0.z), v1.y - yuz(v1.x, v1.z))) * 9 * dt, 0, 0.9); } /* bacakları toprağa gömülmez */ P.y = yak(P.y, yuz(P.x, P.z) + (A.srY || 0) + (A.sK ? BOYU : kar(1.08, BOYU, yum(1.0, 1.5, t))) + 0.45 * Math.max(0, sin(PI * kis(t / 0.32, 0, 1))), 12, dt); G.ax = G.az = G.ay = 0; ilkH = true;
    G.pitEk = A.sK ? 0 : t < 0.95 ? 0.62 - 0.25 * yum(0.3, 0.9, t) : 0; A.kanatCal = t < 0.5 ? 0.5 : 0; G.sersH = !A.sK && t > 0.35 && t < 1.7 ? 1 : 0; G.ceneH = t > 0.4 && t < 1.5 ? 0.4 : 0; A.katIst = 0.3; bakFeza(t > 1.5 ? 1 : 0);
    A.yonIst = t > 1.3 ? fezayaYon(o) : G.yaw; GOL.uyari = yak(GOL.uyari, 0, 9, dt); GOL.guc = yak(GOL.guc, 0.45, 6, dt); GOL.x = P.x; GOL.z = P.z; GOL.boy = 0.6; if (t > 1.75 && bir()) ses('cik'); if (t > 2.0 - (A.srEk || 0)) hal('kalk');
  }
  function kalk(dt, o) { // çömelir, sıçrar, büyük çırpışlarla yükselir
    golgeAlt(0.8, dt); if (G.yer) { G.zip = -0.1 * sin(PI * kis(A.t / 0.3, 0, 1)); bakFeza(1); G.ax = G.ay = G.az = 0; V.set(0, 0, 0); if (A.t > 0.3) { G.zip = 0; G.yer = 0; V.set(0, 5.5, 0); HV.set(0, 0, 0); ilkH = true; A.t = 0; DV.olay('kanatRuzgar', { yon: P.x > o.x ? -1 : 1, guc: 0.5, sure: 0.8 }); } return; }
    var ym = Y.yon(o.m), kb = onden(), kf_ = kb ? -7 : 12, ks = (P.x - Y.egri(-P.z) >= 0 ? 1 : -1) * (kb ? 5 : 2.5); H.set(P.x + sin(ym) * kf_ + cos(ym) * ks, Math.max(tab(-P.z), yuz(P.x, P.z)) + 8.5, P.z + cos(ym) * kf_ - sin(ym) * ks); if (A.birak) { var bt_ = yum(0.35, 0.8, A.t); H.x = kar(P.x, H.x, bt_); H.z = kar(P.z, H.z, bt_); } A.kanatK = 1; uc(dt, 3, 21, 16); bakFeza(0.7); if (A.t > 1.1) hal(olagan());
  }
  /* alçak süzülüş: önden gelip başının üstünden rüzgârla geçer (yakalamaz) */
  function siyir(dt, o, s, alcak) { nokta(o.m + 17 - 33 * s, 1.6 * sin(s * 5), alcak + 4.5 * Math.pow(Math.abs(2 * s - 1), 1.6)); H.y = Math.max(H.y, o.y + alcak); uc(dt, 12, 40, 26); A.yonIst = -P.z - o.m > 5 ? fezayaYon(o) : null; bakFeza(1); golgeAlt(1, dt); if (s > 0.5 && !A.siyR) { A.siyR = 1; DV.olay('kanatRuzgar', { yon: 0, guc: 0.8, sure: 1 }); ses('gidik'); } }

  /* ─ veda: üstten geçiş, dolanma, kendini gösterme ─ */
  function gecis(dt, o) {
    var u = A.t / 3.3; if (bir()) { yerlestir(o.m - 24, -1.5, 9.5, 19); A.gecti = true; A.siyR = 0; ses('cagir'); }
    var ig = A.t < 0.7 ? kar(-24, -7, A.t / 0.7) : A.t < 2.5 ? kar(-7, 7, (A.t - 0.7) / 1.8) : 7 + 34 * Math.pow((A.t - 2.5) / 0.8, 1.5); /* dev gölge Feza'nın üstünden yavaşça geçer (~2 sn) */
    nokta(o.m + ig, -1.5 + 2.4 * u, 9.2 - 1 * sin(PI * u)); uc(dt, 8, 44, 30); bakFeza(0.8); golgeAlt(1.1, dt);
    if (!A.siyR && -P.z > o.m - 3) { A.siyR = 1; DV.olay('golgeTur', { faz: 'ustunde' }); DV.olay('kanatRuzgar', { yon: 0, guc: 1, sure: 1.6 }); if (DV.bitki && DV.bitki.silk) DV.bitki.silk(o.x, o.z, 12, 0.9); }
    if (u > 1) { bitti('golge_gecis'); hal('dolan'); A.dAci = 0; }
  }
  function dolan(dt, o) { // Feza'nın ilerisinde büyük, ağırbaşlı daireler; ara ara öter
    var a = A.t * 0.62 + (A.dAci || 0); nokta(o.m + 25 + 12 * cos(a), CS.a * 13 * sin(a), 7.6 + 1.8 * cos(a * 0.5)); H.y = Math.max(H.y, o.y + 6.5); uc(dt, 2.4, 14, 14); bakFeza(0.7); golgeAlt(1, dt); G.ceneH = gagaSes(dt, 'cagir', 5); A.kanatK = undefined; arar(dt, o, 2.5, 9);
  }
  function goster(dt, o) { // görkemli çıkış: önünde havada asılı kalır, kanatlarını açar, öter
    var e = A.sen && A.sen.trex, t = A.t, h = 3.7 + 0.3 * sin(t * 2); if (e && e.m !== undefined) nokta(e.m, e.d || 0, e.h || h); else nokta(o.m + 12, -1, h);
    uc(dt, 3.2, 16, 15); A.yonIst = P.distanceTo(H) < 9 ? fezayaYon(o) : null; bakFeza(1); golgeAlt(1, dt);
    if (A.alt === 0) { if (P.distanceTo(H) < 2.2 && A.altT > 0.8 || A.altT > 3) { sonraki(); ses('cagir'); DV.olay('kukreme', { uzak: false }); DV.olay('kanatRuzgar', { yon: 0, guc: 0.9, sure: 1.6 }); } }
    else { A.kanatK = 0.9; G.ceneH = A.altT < 1.4 ? 1 : 0.1; G.boyunH = A.altT < 1.4 ? -0.2 : 0; G.yatikH = A.altT > 1.6 ? 0.45 : 0; if (A.altT > 2.6) { bitti('ptero_cikis'); hal(olagan()); A.bek = 3; } }
  }
  /* ─ ağaçlar: tepede uzun daire; gölgesi yoldan geçer; gölgede değilsek nazik uyarı + hafif dalış ─ */
  /* açıkta kalan çocuğa "gördüm seni!": önüne iner, başını yana yatırıp gagasıyla saçını karıştırır, kıkırdayıp yükselir. Ceza yok */
  /* gaga Feza'nın saçına yaklaşır ama içine girmez: gaga çizgisinin başa en yakın yeri saçın birkaç cm üstünde kalır */
  function sacUstu(o, dt) {
    burun(v0); kem('bas', v1, 1.6, 2); var x = v1.x - v0.x, z = v1.z - v0.z, f = kis(((o.x - v0.x) * x + (o.z - v0.z) * z) / (x * x + z * z || 1), 0, 1), u = Math.hypot(v0.x + x * f - o.x, v0.z + z * f - o.z), ek = (o.y + 1.3 - v0.y - (v1.y - v0.y) * f) * (1 - yum(1, 2.2, u)); ek = Math.max(ek, (o.y + 1.3 - v0.y) * (1 - yum(1, 2.2, Math.hypot(v0.x - o.x, v0.z - o.z)))); // ve gaganın ucu
    if (ek > 0) { P.y += ek * Math.min(1, 14 * dt); if (V.y < 0) V.y *= 1 - Math.min(1, 14 * dt); H.y = Math.max(H.y, P.y); }
  }
  function aciklik(m) { for (var i = 0; i < DEV.length; i++) { var a = i < DEV.length - 1 ? (DEV[i].m + DEV[i + 1].m) / 2 : DEV[i].m + 10; if (a >= m) return m > DEV[0].m - 9 ? a : m; } return m; } // dev ağaçların arasında inilecek en yakın boşluk: orada bütünü görünür
  function ceee(dt, o, s) {
    var yan = A.yanS || 1, w = Math.max(1, Y.yariEn(o.m) - 1.5), al = yum(0, 0.3, s), git_ = yum(0.72, 1, s), kr = yum(0.38, 0.48, s) * (1 - yum(0.68, 0.76, s));
    nokta(aciklik(o.m + kar(4.2, 17, git_)) - 1.5 * kr, kis(o.d + yan * kar(0.9, 5, git_), -w - 3 * git_, w + 3 * git_), 2); H.y = o.y + kar(kar(7, 2.9, al), 13, git_) - 0.45 * kr;
    uc(dt, 5, 34, 24); sacUstu(o, dt); A.yonIst = s < 0.78 ? fezayaYon(o) : null; bakYer(o.x, o.y + 1.1, o.z, 1); A.kadraj = s < 0.75; A.kanatK = 0.8; golgeAlt(1.2, dt);
    G.yatikH = s < 0.72 ? 0.5 * sin(s * 3.4 * (kr > 0.3 ? 9 : 3)) : 0; G.boyunH = 0.75 * kr; G.ceneH = s > 0.2 && s < 0.36 || kr > 0.5 ? 0.6 : 0.1;
    if (s > 0.2 && A.siyR < 1) { A.siyR = 1; ses('cagir'); } if (s > 0.44 && A.siyR < 2) { A.siyR = 2; ses('gidik'); DV.olay('kanatRuzgar', { yon: 0, guc: 0.6, sure: 1 }); }
  }
  /* ikinci sefer farklı: sıradaki ağacın yanından süzülür, baş aşağı sarkıp ters ters bakar, kıkırdayıp düzelir */
  function tersBak(dt, o, s) {
    var i, a = null, al = yum(0, 0.3, s), git_ = yum(0.76, 1, s), w = Math.max(1, Y.yariEn(o.m) - 1.5), ters = yum(0.16, 0.36, s) * (1 - yum(0.7, 0.84, s)); for (i = 0; i < AG.length; i++) if (AG[i].m > o.m + 3 && AG[i].m < o.m + 26 && (!a || AG[i].m < a.m)) a = AG[i];
    var yan = a ? (a.d > 0 ? 1 : -1) : A.yanS || 1; nokta(aciklik(o.m + kar(5.4, 17, git_)), kis(o.d + yan * kar(kar(4.5, 0.8, al), 5, git_) + 0.5 * sin(s * 16) * ters, -w - 3 * git_, w + 3 * git_), 2); H.y = o.y + kar(kar(8, 4.3, al), 13, git_);
    uc(dt, 5, 34, 24); A.yonIst = s < 0.82 ? fezayaYon(o) : null; bakYer(o.x, o.y + 1.1, o.z, 1); A.kadraj = s < 0.78; A.kanatK = 0.5; golgeAlt(1.2, dt);
    G.takla = 0.4 * sin(s * 13) * ters; G.yatikH = 0.5 * sin(s * 13 + 0.6) * ters; /* bir yana bir öbür yana yatıp bakar; baş aşağı dönmez */ G.ceneH = s > 0.38 && s < 0.5 || s > 0.58 && s < 0.68 ? 0.65 : 0.1;
    if (s > 0.38 && A.siyR < 1) { A.siyR = 1; ses('cik'); } if (s > 0.58 && A.siyR < 2) { A.siyR = 2; ses('gidik'); }
  }
  function ara(dt, o) {
    if (!A.ggOldu && D.siginak && o.m > 247 && o.m < 261 && A.siy === undefined) { A.ggOldu = true; A.gg = 0; }
    if (A.gg !== undefined) { /* üstten geçmez: alçalıp yaprakların arasından bakar, bulamaz, gider */
      A.ggB = (A.gg ? A.ggB || 0 : 0) + dt; A.gg = A.gg < 0.9 || A.ggB > 4 || P.distanceTo(H) < 2.6 ? A.gg + dt : A.gg; /* gelene dek bekler */ var g_ = A.gg, ge = yum(0.9, 1.8, g_) * (1 - yum(4.4, 5.1, g_)), da_ = DEV[DEV.length - 1], dx_ = da_.x + (da_.d > 0 ? -5.4 : 5.4), dz_ = da_.z + 4.4, dy_ = yuz(da_.x, da_.z);
      H.set(dx_, dy_ + (g_ < 4.6 ? 3.7 : 16.5), dz_); /* öndeki dev ağacın önünde, yaprakların altında asılı kalıp sağa sola bakınır (yaprağın içinden geçmez) */ A.kadraj = false; uc(dt, 5, 26, 22); if (g_ > 0.9 && g_ < 4.9) { A.pitSabit = 0.3 * ge; G.gagaEk = -0.3 * ge; } else A.pitSabit = undefined; if (DV.efekt && (g_ > 1.5 && !A.ggY || g_ > 4.5 && A.ggY === 1)) { A.ggY = (A.ggY || 0) + 1; DV.efekt.patlat('yaprak', dx_, dy_ + 8.6, dz_, { n: 10, r: 3 }); } A.yonIst = fezayaYon(o); A.kanatK = 0.9; golgeAlt(0.8, dt); A.acikT = 0;
      bakYer(o.x + 2.2 * sin(g_ * 2.1) * (1 - yum(3, 3.6, g_)), o.y + 0.9, o.z, 1); G.boyunH = 0.35 * ge; G.yatikH = 0.45 * ge * sin(g_ * 2.4); G.ceneH = g_ > 2.6 && g_ < 3.1 ? 0.45 : 0.05; if (g_ > 0.9) { G.boyunH = 0.3 * ge; A.kanatK = 0.45; }
      if (A.gt !== 'gaga' && g_ > 0.9) { A.gt = 'gaga'; DV.olay('golgeTur', { faz: 'gaga' }); ses('homur'); } if (g_ > 2.6 && bir()) ses('cik');
      if (g_ > 5.2) { A.pitSabit = undefined; A.gg = undefined; A.k = 0; A.gt = 'uzak'; DV.olay('golgeTur', { faz: 'uzak' }); G.boyunH = G.yatikH = 0; A.turA = 0.25; A.acikT = -3; } return;
    }
    if (A.siy !== undefined) { A.sbT = A.siy === 0 ? 0 : (A.sbT || 0) + dt; if (A.siy < 0.3 || A.sbT > 4.5 || P.distanceTo(H) < 3) A.siy += dt / (A.ceNo & 1 ? 3.4 : 3.9); /* yerine varana dek bekler */ if (A.ceNo & 1) ceee(dt, o, A.siy); else tersBak(dt, o, A.siy); if (A.siy >= 1) { G.takla = 0; G.boyunH = 0; G.yatikH = 0; A.siy = undefined; A.siyR = 0; A.acikT = -3; A.turA = PI * 0.85; } return; }
    A.turA = (A.turA || 0) + dt * (0.72 + 0.2 * cos(A.turA || 0)); var c = cos(A.turA); // c=+1 uzakta ileride (alçak, görünür), c=-1 Feza'nın üstünde (yüksek)
    nokta(o.m + 17 + 19 * c, CS.a * 6.5 * sin(A.turA), kar(15.2, 5.6, yum(-0.1, 0.75, c))); if (c < 0) H.y = Math.max(H.y, o.y + 14.5); A.kadraj = c > 0.5; uc(dt, 3, 20, 18); if (c > 0.6) yuzDon(o, 0.65); else A.yonIst = null; bakFeza(0.9); golgeAlt(1.5, dt); G.ceneH = Math.max(0.1, gagaSes(dt, 'cik', 5)); A.kanatK = undefined; if (c > 0.35 || A.arT > 0) { if (arar(dt, o, 1.5, 12)) A.turA -= dt * 0.45; }
    var gu = Math.hypot(P.x - o.x, P.z - o.z), f = gu < 6.5 ? 'ustunde' : gu < 15 && V.x * (o.x - P.x) + V.z * (o.z - P.z) > 0 ? 'yaklas' : gu > 12 ? 'uzak' : A.gt; if (f !== A.gt) { A.gt = f; DV.olay('golgeTur', { faz: f }); if (f === 'yaklas') ses('homur'); }
    if (f === 'ustunde' && !D.siginak && D.kontrol) A.acikT = (A.acikT || 0) + dt; else A.acikT = Math.min(A.acikT || 0, 0) + (A.acikT < 0 ? dt : 0);
    if (A.acikT > 0.2) { GOL.uyari = yak(GOL.uyari, 0.7, 5, dt); GOL.boy = 1.05; } if (A.acikT > 0.55 && o.m < 277) { A.acikT = -3; A.siy = 0; A.siyR = 0; A.ceNo = (A.ceNo || 0) + 1; ses('cik'); DV.olay('dalis', { faz: 'siyir', x: o.x, z: o.z, sure: 1.5 }); }
  }
  /* ─ köprü: bir sağdan bir soldan kanat çırpıp rüzgâr yapar ─ */
  function kopru(dt, o) {
    var on = onden(), k = o.m > 293 && o.m < 344 && D.kontrol; if (k) A.ruzT -= dt; var yan = A.yanS, hazir = A.ruzT < 0.9 && A.ruzT > 0, ek = hazir ? 0.8 : 0;
    if (on) nokta(o.m - 8.2, yan * 3.6 + 0.8 * sin(D.t * 1.4), 3.9 + 0.4 * sin(D.t * 1.7) + ek); else if (!k) nokta(o.m + 15, 5 * sin(D.t * 0.7), 6); else nokta(o.m + 11.5, yan * 5.2, 3.6 + 0.5 * sin(D.t * 1.6) + ek);
    H.y = Math.max(H.y, o.y + (Math.abs(-P.z - o.m) < 6 && Math.abs(P.x - o.x) < 5 ? 7 : 2.6)); A.kadraj = true; uc(dt, 3.2, 20, Math.max(15, A.fv + 11)); A.yonIst = P.distanceTo(H) < 6 ? fezayaYon(o) : null; bakFeza(1); golgeAlt(0.6, dt); A.kanatK = hazir ? 0.4 : A.ruzT > 2.4 ? 1 : 0.5; G.ceneH = hazir ? 0.5 : 0.1; G.pitEk = hazir ? -0.35 : 0;
    if (A.ruzT <= 0) { A.ruzT = 3.6; DV.olay('kanatRuzgar', { yon: P.x > o.x ? -1 : 1, guc: 0.9, sure: 1.5 }); ses('homur'); A.dY = 1; } if (A.dY && A.ruzT < 1.6) { A.dY = 0; A.yanS = -A.yanS; }
  }
  /* ─ nehir: yanda alçaktan; sonra öne geçip gagasını açar, balık bekler ─ */
  function dagAs(dt, o) { // turun sonunda mağara dağının önünde yükselip tepeye doğru gözden çıkar (dağın içine uçmaz)
    var u = yum(452, 468, o.m); nokta(kar(o.m + 11, 480, u), CS.n * -1.5, 0); H.y = o.y + kar(5, 27, u * u); H.y = Math.max(H.y, yuz(H.x, H.z) + 5); A.kadraj = u < 0.3; uc(dt, 3, 20, 18); A.yonIst = u < 0.45 ? fezayaYon(o) : null; A.kanatK = 0.9; bakFeza(1 - 0.6 * u); golgeAlt(0.8 * (1 - u), dt); G.ceneH = 0.1; G.yatikH = 0; if (o.m > 458 && !A.dagS) { A.dagS = 1; ses('cagir'); }
  }
  function nehir(dt, o) {
    if (o.m > 452) return dagAs(dt, o); A.dagS = 0;
    if (o.m < 372) return izle(dt, o); var t = A.t % 17, s = Math.floor(A.t / 17) % 2 ? CS.n : -CS.n, su = Y.NEHIR.y, w = Y.yariEn(kis(o.m, 372, 474)) - 1.3, a; A.yonIst = null; G.yatikH = 0;
    if (t < 7) { a = o.m + 4.5 + 2 * sin(t * 0.8); H.set(Y.egri(a) + s * w, su + 2.5 + 0.35 * sin(t * 1.5), -a); yuzDon(o, 0.62); bakFeza(1); G.ceneH = 0.08; }
    else if (t < 9) { a = o.m + kar(6, 13, (t - 7) / 2); H.set(Y.egri(a) + s * kar(w, Math.min(w, 3.8), (t - 7) / 2), su + 5.4, -a); yuzDon(o, 0.7); bakFeza(1); }
    else if (t < 14.5) { a = o.m + 11.5; H.set(Y.egri(a) + s * (Math.min(w, 3.8) + 0.4 * cos(t)), su + 4.4 + 0.3 * sin(t * 2), -a); A.yonIst = fezayaYon(o); bakFeza(1); G.ceneH = D.meyve && D.meyve.sayi > 0 ? 0.75 : 0.25 + 0.2 * sin(t * 5); G.yatikH = 0.35 * sin(t * 1.6); if (bir()) ses('cik'); }
    else { a = o.m + 8; H.set(Y.egri(a) - s * kar(-Math.min(w, 3.8), w, yum(0, 1, (t - 14.5) / 2.5)), su + 7.2, -a); A.k = 0; yuzDon(o, 0.62); bakFeza(1); G.ceneH = 0.05; }
    A.kadraj = true; uc(dt, 2.6, 13, 13); P.y = Math.max(P.y, su + 1.3); golgeAlt(0.8, dt);
    if (t < 7 && (A.suT = (A.suT || 0) - dt) < 0 && P.y < su + 3) { A.suT = 0.5; DV.olay('sicrat', { x: P.x + s * 3.4, y: su, z: P.z, guc: 0.3 }); }
  }
  /* ─ mağara: tavandaki deliklerden gaga ve göz ─ */
  var DEL = [];
  function delik(i) { var L = DV.dunya2 && DV.dunya2.delikler, e = L && L[i]; if (e) { return e; } var m = i ? 535.5 : 513.5, x = Y.egri(m); return DEL[i] || (DEL[i] = { m: m, x: x, y: Y.yukseklik(x, -m) + 5.6, z: -m, r: 1.3 }); }
  function kanatGizle(k) { if (G.mix) ['L', 'R'].forEach(function (n) { var b = G.kemik['kanat1_' + n], c = G.kemik['bacak1_' + n]; if (b) b.scale.setScalar(k); if (c) c.scale.setScalar(k); }); } // delikten yalnız baş ve boyun görünür
  /* görünmediği anlarda gölgesi yerde Feza'nın yanından geçip sıradaki deliğe süzülür: "yukarıda, beni arıyor" */
  function magGolge(dt, o) {
    var hd = !A.g0 ? delik(0).m : !A.g1 ? delik(1).m : 552, var_ = o.m > 480 && o.m < 552; A.mgT = (A.mgT || 0) + dt; if (A.mgT > 4.4 || !A.mgS) { A.mgT = 0; A.mgS = 1; A.mgY = -(A.mgY || 1); if (var_) ses(++A.cvpNo % 2 ? 'homur' : 'cik'); }
    var u = kis(A.mgT / 3.2, 0, 1), m = Math.min(o.m + kar(-2, 13, u), Math.max(hd, o.m + 3)); GOL.x = Y.egri(m) + A.mgY * kar(2, 0.3, u) + 0.5 * sin(A.mgT * 3); GOL.z = -m; GOL.y = yuz(GOL.x, GOL.z); GOL.r = 2; A.golYon = Y.yon(m) + 0.25 * sin(A.mgT * 2.2); G.kat = 0.3; GOL.guc = yak(GOL.guc, 0, 6, dt); /* mağara kapalı: yerde gölge olmaz, yalnız sesi gelir */
  }
  function bakD(dt, o) {
    var no = A.dNo; G.yer = 0; V.set(0, 0, 0); G.ax = G.ay = G.az = 0; if (no !== undefined) GOL.guc = yak(GOL.guc, 0, 6, dt); GOL.uyari = 0; A.serbest = true;
    if (no === undefined) { P.set(o.x, o.y + 26, o.z); A.gorunur = false; kanatGizle(1); if (!A.g0 && o.m > delik(0).m - 6.5) gagaBasla(0); else if (!A.g1 && o.m > delik(1).m - 6.5) gagaBasla(1); magGolge(dt, o); return; }
    var e = delik(no), t = A.altT * (no ? 1.72 : 1.33), in_; // tık tık → uzanır → öter/bakar → çekilir
    in_ = t < 1.3 ? kar(-3.2, -0.7, yum(0, 0.3, t)) + 0.55 * Math.max(0, sin(t * PI * 2 / 0.65 - 0.6)) * yum(0.05, 0.3, t) /* deliğin üstünden, kadraj dışından iner */ : t < 4.6 ? kar(-0.7, 1.15, yum(1.3, 2.1, t)) + 0.1 * sin(t * 5) : 1.15 - 3.4 * yum(4.6, 5.3, t);
    if (t < 1.3) { var v = Math.floor((t + 0.1) / 0.65); if (v !== A.tk) { A.tk = v; ses('tik'); } }
    G.yaw = Math.atan2(o.x - e.x, o.z - e.z) + (t > 2 ? 0.5 * sin(t * 0.9) : 0); G.yawV = 0; A.pitSabit = G.pit = 1.32; G.gagaEk = -0.55 - 0.15 * sin(t * 1.3); G.pitEk = G.pitEkS = 0; G.rol = 0; A.yonIst = G.yaw; A.katIst = 1; bak.guc = 0; G.ceneH = t > 2.2 && t < 2.9 || t > 3.4 && t < 3.8 ? 0.9 : 0.05; G.yatikH = t > 2.9 ? CS.b * (!no === CS.b < 0 ? 1.1 : 0.7) * sin((t - 2.9) * 2.2) : 0;
    if (t > 2.2 && bir()) ses('cagir'); if (t > 3.4 && A.k < 2) { A.k = 2; ses('cik'); } kanatGizle(0.02); A.kemHed = v2.set(e.x, e.y - in_, e.z); // baş kemiği buraya gelsin
    if (t > 5.3) { A.kemHed = null; A.dNo = undefined; bitti(no ? 'gaga2' : 'gaga1'); }
  }
  function gagaBasla(no) { if (A['g' + no]) return bitti(no ? 'gaga2' : 'gaga1'); if (A.hal !== 'bak') hal('bak'); A['g' + no] = 1; A.dNo = no; A.altT = 0; A.k = 0; A.tk = -1; }
  /* ─ süzülüş: yanımızda uçar, altımızdan dalar, takla atar, öne geçip yol gösterir ─ */
  function suzul(dt, o) {
    var ucar = D.mod === 'ucus', uy = ucar && D.ucus && typeof D.ucus.y === 'number' ? D.ucus.y : o.y, t; if (!ucar && A.t > 1.8) A.t = 1.8; t = A.t; var  m, d, h, u, kp = 2.6; A.yonIst = null; G.takla = 0;
    if (t < 3.6) { u = yum(1.4, 3.6, t); m = 26 - 19 * u; d = -CS.s * (7.5 + 2 * u); h = -6 + 7 * yum(0.4, 3, t); }
    else {
      var c = (t - 3.6) % 26, s = Math.floor((t - 3.6) / 26) % 2 ? CS.s : -CS.s;
      if (c < 7) A.ustG = o.m > 736; /* uçurum yaklaşırken öbür yana altımızdan değil üstten geçer: kayaya girmez */ if (c < 7) { m = 6 + 0.8 * sin(t); d = s * 9.5; h = 0.7 + 0.5 * sin(t * 1.3); }
      else if (c < 11) { u = (c - 7) / 4; m = 6 + 4 * sin(PI * u); d = s * 9.5 * cos(PI * u); h = 0.7 + (A.ustG ? 5.5 : -8.6) * sin(PI * u); kp = 4; }
      else if (c < 15) { m = 6; d = -s * 9.5; h = 0.8 + 0.4 * sin(t * 1.4); }
      else if (c < 18) { u = c - 15; m = 10; d = -s * 8; h = 1.4 + 1.6 * sin(PI * kis(u / 2.2, 0, 1)); if (!A.takK) G.takla = -s * PI * 2 * yum(0.5, 1.9, u); if (u > 0.5 && !A.tak) { A.tak = 1; A.takK = klip('takla', { gir: 9 }); ses('gidik'); } }
      else { A.tak = 0; m = 11; d = -s * (7.8 + 1.2 * sin(t * 0.9)); h = 1.4 + 0.6 * sin(t * 1.2); }
    }
    if ((t > 3.6 || !ucar && t > 1) && !G.takla) yuzDon(o, 0.6); var mm = o.m + m, dd = kis(o.d + d, -17, 17);
    var tb_ = tab(mm) + 3, k_; for (k_ = 0; k_ < 5; k_++) tb_ = Math.max(tb_, yuz(P.x + V.x * 0.12 * k_, P.z - 3.5 * k_) + 3.4); H.set(Y.egri(mm) + dd, Math.max(uy + h, tb_), -mm); A.kadraj = t > 3.6; uc(dt, kp, 20, 20); bakFeza(1); GOL.guc = yak(GOL.guc, 0, 4, dt); G.ceneH = Math.max(0.08, gagaSes(dt, 'cik', 5));
  }
  /* ─ dağ: uçurum yanından ve önden süzülür; ara ara alçak geçiş ─ */
  /* T. rex'le yan yana yarışır: bir o öne geçer bir geride kalır, bakışırlar; dokununca T. rex kükrer, o da takla atar */
  function yaris(dt, o, on) {
    A.yar -= dt; var s = A.yarS - A.yar, gir = yum(0, 1.2, s), cik_ = yum(A.yarS - 1, A.yarS, s); if (on || !D.kontrol || o.m > 925 || A.yar <= 0) { A.yar = 0; A.sgT = Math.max(A.sgT || 0, 5); G.yatikH = 0; return; }
    nokta(o.m + kar(kar(14, 6.4, gir), 14, cik_) + 1.9 * sin(s * 1.9) * gir, -7.4 + 0.6 * sin(s * 2.3), 0); H.y = o.y + kar(kar(4, 0.9, gir), 4.5, cik_) + 0.35 * sin(s * 3); if (P.x - o.x > -3.4 && Math.abs(-P.z - o.m) < 6) H.y = o.y + 6.5; /* yanına geçerken Feza'nın içinden değil üstünden */ A.kadraj = true; uc(dt, 4.5, 26, Math.max(18, A.fv + 10)); golgeAlt(0.8, dt);
    A.yonIst = Y.yon(-P.z) - 0.35 * gir * (1 - cik_); A.kanatK = 0.9; bakFeza(1); G.yatikH = 0.3 * sin(s * 3.1); G.ceneH = s % 2.2 > 1.6 ? 0.55 : 0.1; if (s > 2.4 && bir()) ses('gidik');
  }
  /* dağda bir kez: zirveden önce en az 3 sn yer kalmışsa. Balık yarışı erken keserse sonraki boşlukta yeniden */
  function yarisVakti(o) { return !A.yarOldu && A.siy === undefined && D.kontrol && D.an === 'dag' && o.m > 862 && !onden() && (-P.z - o.m > 6 || P.x - o.x < -3.4) && (925 - o.m) / Math.max(5, A.fv) > 3; }
  function dag(dt, o) {
    if (A.cvp > 0 && (A.cvp -= dt) <= 0) { klip('takla', { gir: 9 }); ses(++A.cvpNo % 2 ? 'cagir' : 'gidik'); A.cvpT = D.t; }
    var on = onden(), t = D.t + CS.f; if (A.yar > 0) return yaris(dt, o, on); if (yarisVakti(o)) { A.yarOldu = 1; A.yar = A.yarS = Math.min(6.6, (925 - o.m) / Math.max(5, A.fv)); A.k = 0; ses('cagir'); }
    if (A.siy !== undefined) { A.siy += dt / 2.6; siyir(dt, o, A.siy, 5.6); if (A.siy >= 1) { A.siy = undefined; A.siyR = 0; } return; }
    var sh = D.mod === 'sahne' && o.m < 806; if (on) { nokta(o.m - 9.6 + 0.6 * sin(t * 0.7), 2.6 * sin(t * 0.6), 0); H.y = o.y + 2 + 0.6 * sin(t); } else if (sh) nokta(o.m + 26, -8, 7); else if ((A.t + CS.g) % 14 < 8) { nokta(o.m + 15 + 2 * sin(t * 0.6), -7.5 + 2.5 * sin(t * 0.7), 0); H.y = o.y + 4.4 + sin(t * 0.8); } else nokta(o.m + 16, 3.6 * sin(t * 0.8), 6.6);
    if (Math.abs(-P.z - o.m) < 7 && Math.abs(P.x - o.x) < 6) H.y = Math.max(H.y, o.y + 7.5); A.kadraj = true; uc(dt, 2.8, 20, Math.max(16, A.fv + 10)); if (P.distanceTo(H) > 5) A.yonIst = null; else if (on) A.yonIst = fezayaYon(o); else yuzDon(o, 0.68); bakFeza(1); golgeAlt(0.8, dt); G.ceneH = Math.max(0.1, gagaSes(dt, 'cagir', 5)); A.kanatK = undefined; if (!on && !sh || A.arT > 0) arar(dt, o, 3, 13);
    if (!on && D.kontrol) { A.sgT = (A.sgT === undefined ? 6 : A.sgT) - dt; if (A.sgT < 0 && (A.yarOldu || o.m < 836) && !agacYakin(o.m + 6, 0, 17, 9)) { A.sgT = 12; A.siy = 0.02; A.siyR = 0; } }
  }
  /* ─ balık: uçar gelir, havada kapar, yutar, sevinç taklası ─ */
  function yeBasla(e) {
    if (A.hal === 'kap' || A.hal === 'yok') return;
    if (A.hal === 'dal' && (A.alt || A.t > A.uySure - 0.6)) { A.yeSon = D.t + Math.max(0.6, e.sure || 1.45); return; } // dalışa başladıysa bitirir (toslar), balığı sonra kapar
    yeGir(e);
  }
  function yeGir(e) { if (A.yar > 0) { if (A.yarS - A.yar < 3.5) A.yarOldu = 0; A.yar = 0; } A.buyuk = P.distanceTo(D.oyuncu) < 10.5 || A.dalYeni > D.t - 1.5; A.yeSon = 0; var y = G.yer; hal('ye'); A.siy = undefined; A.yeS = Math.max(0.6, e.sure || 1.45); A.yeOn = onden(); if (y) { G.yer = 0; V.y = 5; } GOL.uyari = 0; }
  function sirtta(o) { return o.m > 780 && D.mod !== 'sahne' && (o.hal === 'bin' || !!(DV.dostlar && DV.dostlar.binek)); } // Feza baba T. rex'in sırtında
  /* baba T. rex'in ve üstündeki Feza'nın içinden kestirmeden geçmez: karşı yana geçerken üstünden aşar */
  function binektenYuksel() {
    var o = D.oyuncu; if (!sirtta(o)) return; var ax = P.x - o.x, az = P.z - o.z, bx = H.x - P.x, bz = H.z - P.z, L = bx * bx + bz * bz, k = L > 0.01 ? kis(-(ax * bx + az * bz) / L, 0, 1) : 0, u = Math.hypot(ax + bx * k, az + bz * k);
    if (u < 7 || DV.ctx.kamera.position.distanceTo(P) < 9) { H.y = Math.max(H.y, o.y + 6.6, DV.ctx.kamera.position.y + 5); if (P.y < o.y + 5 && Math.hypot(ax, az) < 11) { var c = Math.hypot(ax, az) || 1; H.x = o.x + ax / c * 11; H.z = o.z + az / c * 11; } }
  }
  /* Feza bir sırtta ya da yaprakla uçarken ona sürtünmez: çevresinde boş bir küre bırakır */
  function fezadanAc(o, dt) {
    var uc_ = D.mod === 'ucus', h = A.hal; if (!uc_ && !(sirtta(o)) || D.kap || h === 'kap' || h === 'dal' || h === 'gokyuzu' || h === 'yuva' || h === 'kon' || h === 'bak' || h === 'yok' || G.yer) return;
    var y = uc_ && D.ucus && typeof D.ucus.y === 'number' ? D.ucus.y : o.y, dx = P.x - o.x, dy = P.y - y - 0.8, dz = P.z - o.z, u = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.1, R = uc_ ? 7 : 8.5; if (u >= R) return;
    var g = Math.min((R - u) * 3, 9) * dt, s = dx > 0 ? 1 : -1, yn = Math.hypot(dx / u, 0.6) || 1; P.x += (dx / u + s * 0.6) / yn * g; P.y += Math.max(0, dy / u) * g * 0.7; P.z += dz / u * g * 0.6;
    if (u < 4.6) { var it = Math.min(4.6 - u, 16 * dt); P.x += (dx / u + s * 0.3) * it; P.y += (Math.max(0.35, dy / u)) * it; P.z += dz / u * it; }
  }
  function ye(dt, o) {
    var t = A.t, on = A.yeOn; golgeAlt(0.8, dt); if (A.alt === 0) {
      if (sirtta(o)) nokta(o.m + (on ? -7.5 : 12), (P.x > o.x ? 1 : -1) * (on ? 6 : 5.5) + o.d * 0.3, 5.5); else if (on) nokta(o.m - 5.8, o.d * 0.3, 3.4); else nokta(o.m + 8.5, o.d * 0.3 - 0.8, D.an === 'nehir' ? 2.9 : 3.8); H.y = Math.max(H.y, o.y + 2.4); if (D.an === 'nehir' && -H.z > 481) { H.z = -481; H.x = Y.egri(481) + CS.n * -4.6; H.y = Math.max(H.y, o.y + 3); } /* mağara dağının önünde kapar */ uc(dt, 9, 60, 30); A.yonIst = P.distanceTo(H) < 8 ? fezayaYon(o) : null; var u = DV.meyve && DV.meyve.ucan; if (u) bakYer(u.x, u.y, u.z, 1); else bakFeza(1); G.ceneH = yum(0.3, 0.8, t);
      if (t >= A.yeS) { DV.trex.kemikYer = 'agiz'; DV.olay('trexYe', { basla: true }); ses('ham'); sonraki(); } else if (t >= A.yeS - 0.42 && !A.k) { A.k = 1; klip('ye'); } return; }
    if (sirtta(o)) nokta(o.m + (on ? -7.5 : 13), (P.x > o.x ? 1 : -1) * (on ? 6 : 5.5), 5.8); else if (on) nokta(o.m - 7.5, 1.5, 4.4); else nokta(o.m + 11, 1, 4.6); if (D.an === 'nehir' && -H.z > 481) { H.z = -481; H.x = Y.egri(481) + CS.n * -4.6; H.y = Math.max(H.y, o.y + 4); } uc(dt, 4, 26, 20); A.yonIst = fezayaYon(o); A.kanatK = 0.6; bakFeza(0.4); if (TEKK.ad === 'ye') klip(null); /* yutarken başını arkaya atmaz: yüzü Feza'ya dönük, balık gaganın ucunda */ bakFeza(1); G.boyunH = G.klip.ye ? 0.22 + 0.1 * sin(A.altT * 9) : -0.4 * yum(0.2, 0.5, A.altT) * (1 - yum(0.8, 1.2, A.altT)); G.ceneH = 0.28 * Math.max(0, sin(A.altT * 14)); G.kisikH = 1;
    if (A.altT > 1.3) { G.kisikH = 0; DV.olay('trexYe', { basla: false }); DV.trex.kemikYer = null; ses('mirilti'); hal('mutlu'); }
  }
  function mutlu(dt, o) { // "mmm": takla, sonra 3-4 sn keyifle oyalanır
    if (D.an === 'nehir' && o.m > 452 && A.t > 1.3) { G.kisikH = 0; G.takla = 0; return hal('nehir'); }
    var t = A.t, a = t * 1.5; var tz_ = A.buyuk && G.klip.takla ? Math.max(1, G.klip.takla.sure / 1.33) : 1; A.takK = 0; G.takla = 0.55 * sin(t * 6.2) * yum(0.1, 0.4, t) * (1 - yum(1.5, 2.1, t)); /* sevinince kanatlarını bir sağa bir sola yatırır; ters dönmez */ if (onden()) nokta(o.m - 11 + 2.5 * cos(a), 5.2 * sin(a), 5.6 + 1.2 * sin(a * 2)); else nokta(o.m + 17 + 3 * cos(a), 6 * sin(a), 6 + 1.3 * sin(a * 2)); if (D.an === 'nehir') { if (-H.z > 474) { H.z = -474; H.y = Math.max(H.y, o.y + 7); } H.x = Y.egri(-H.z) + kis(H.x - Y.egri(-H.z), -5.5, 5.5); }
    if (Math.abs(-P.z - o.m) < 6) H.y = Math.max(H.y, o.y + 7); A.kadraj = true; uc(dt, 3.4, 22, 20); if (t > 1.8) yuzDon(o, 0.7); golgeAlt(0.8, dt); G.kisikH = t < 2.5 ? 0.8 : 0; bakFeza(t > 2 ? 0.8 : 0); if (t > 0.2 && bir()) ses('gidik'); if (A.buyuk && A.k === 1 && t > 1.45) { A.k = 2; ses('cagir'); }
    if (t > (D.an === 'yamac' ? A.buyuk ? 2.7 : 1.7 : 4.2) || t > 1.35 && yarisVakti(o)) { G.kisikH = 0; G.takla = 0; A.bek = 0.25; hal(olagan()); }
  }
  /* ─ zirve ─ */
  var YV = Y.engel('yuva').filter(function (e) { return !e.eski; })[0] || { m: 966 };
  function yuvaYeri(v) { var e = A.sen && A.sen.trex, x, z; if (e && (e.x !== undefined || e.m !== undefined)) { x = e.x !== undefined ? e.x : Y.egri(e.m) + (e.d || 0); z = e.z !== undefined ? e.z : -e.m; A.yBakX = e.bakX; A.yBakZ = e.bakZ; } else if (A.yx !== undefined) { x = A.yx; z = A.yz; } else { x = Y.egri(972.5) + 1.2; z = -972.5; A.yBakX = undefined; } A.yx = x; A.yz = z; return v.set(x, bas_(x, z), z); }
  function yuvaYon(o) { return A.yBakX !== undefined ? Math.atan2(A.yBakX - P.x, A.yBakZ - P.z) : fezayaYon(o); }
  function yuva(dt, o) { // varana kadar yuvanın üstünde sakin daire; sahneler yönetir
    if (G.yer) return yuvada(dt, o); var a = A.t * 0.5 + (A.dAci || 0); nokta(YV.m + 2 + 13 * cos(a), 13 * sin(a), 0); H.y = Y.taban(YV.m) + 8.5; uc(dt, 2, 13, 13); bakFeza(0.8); golgeAlt(0.9, dt); G.ceneH = 0.05;
  }
  function konBasla(sure) { yuvaYeri(v2); var x = v2.x, y = v2.y, z = v2.z; hal('kon'); A.serbest = true; yayBasla(x, y + BOYU, z, 0, -1.2, 0, sure || 2.8); }
  function kon(dt, o) { var s = Ht / HT; if (yayAdim(dt)) { G.yer = 1; V.set(0, 0, 0); DV.olay('kanatRuzgar', { yon: 0, guc: 0.6, sure: 0.8 }); hal('yuva'); if (A.konSon) { var f = A.konSon; A.konSon = null; f(); } return; } A.kanatK = s > 0.45 ? 1 : 0.2; A.yonIst = s > 0.35 ? yuvaYon(o) : null; bakFeza(0.8); golgeAlt(0.9, dt); }
  function gagaya(x, y, z, dt, hiz) { // gaga ucu verilen noktaya: gövde kayar, boyun iner
    burun(vb); var k = Math.min(1, hiz * dt); P.x += kis(x - vb.x, -1, 1) * k; P.z += kis(z - vb.z, -1, 1) * k; if (A.yx !== undefined) { var kx = P.x - A.yx, kz = P.z - A.yz, ku = Math.hypot(kx, kz); if (ku > 0.9) { P.x = A.yx + kx / ku * 0.9; P.z = A.yz + kz / ku * 0.9; } } kem('bas', v1, 0.8, 2); var ek = 0, i; for (i = 0; i < 5; i++) { v0.lerpVectors(v1, vb, 0.2 + i * 0.2); ek = Math.max(ek, bas_(v0.x, v0.z) + 0.1 - v0.y); } /* gaga yuvanın kenarındaki dalların içine girmez, üstüne yaslanır */ A.boyS = kis((A.boyS || 0) + (ek > 0.01 ? -Math.min(ek, 0.8) * 2.2 : kis(vb.y - y, -0.8, 0.8) * (ek > -0.06 ? 0 : 1)) * dt * 1.4, -0.5, 0.7); G.boyunH = A.boyS; bakYer(x, y, z, 0.6);
  }
  function eleYasla(dt, o) { // gaganın ucu Feza'nın uzattığı avcunun önünde durur: klibin salınımı alınır, yüze ve yuva dallarına girmez
    if (!G.kemik.bas) return false; var sy = sin(o.yon), cy = cos(o.yon); v2.set(o.x + sy * 0.32 - cy * 0.16, o.y + 0.8, o.z + cy * 0.32 + sy * 0.16); kem('bas', v1, 0.8, 2); burun(vb); v0.subVectors(vb, v2);
    var ek = 0, i; for (i = 1; i < 5; i++) { v3_.lerpVectors(v1, vb, i * 0.19); ek = Math.max(ek, bas_(v3_.x, v3_.z) + 0.06 - v3_.y); }
    var k = 1 - Math.exp(-6 * dt); if (Math.hypot(v0.x, v0.z) > 2.5) return false; P.x -= kis(v0.x, -1, 1) * k; P.z -= kis(v0.z, -1, 1) * k; if (A.yx !== undefined) { var kx = P.x - A.yx, kz = P.z - A.yz, ku = Math.hypot(kx, kz); if (ku > 1.4) { P.x = A.yx + kx / ku * 1.4; P.z = A.yz + kz / ku * 1.4; } }
    A.boyS = kis((A.boyS || 0) + (ek > 0.01 && v0.y < 0.3 ? -Math.min(ek, 0.8) * 2.5 : kis(v0.y, -0.8, 0.8) * 3.6) * dt, -0.6, 0.7); G.boyunH = A.boyS; bakYer(v2.x, v2.y, v2.z, 0.5); return true;
  }
  var v3_ = V3();
  function yuvada(dt, o) {
    var ad = A.sah, t = A.altT, y = D.yavru; G.ax = G.ay = G.az = 0; V.set(0, 0, 0); var yb_ = bas_(P.x, P.z); if (G.kemik.ayak_L && G.kemik.ayak_R) { G.kemik.ayak_L.getWorldPosition(v0); G.kemik.ayak_R.getWorldPosition(v1); var yL = bas_(v0.x, v0.z), yR = bas_(v1.x, v1.z), yU = Math.max(yL, yR); if (yU < yb_ + 0.8 && yU > yb_ - 0.6) yb_ = yU + 0.08; } /* ayağı yuvanın dallarına gömülmez */ P.y = yak(P.y, yb_ + BOYU - (G.klip.uyu ? 0 : 0.6 * G.uyu), 6, dt); golgeAlt(0.6, dt); G.ceneH = 0; G.yatikH = 0; A.kanatCal = 0; A.yonIst = yuvaYon(o); G.zip = 0; G.sarH = 0; G.kisikH = 0; G.boyunH = 0.1;
    if (ad === 'zirve_canta' || ad === 'zirve_kanat') { klip('bak', { dongu: true, gir: 3 }); if (ad === 'zirve_kanat' && (A.sesT -= dt) < 0) { A.sesT = 3.2; ses('cik'); } if (y.hal !== 'canta') bakYer(y.x, y.y + 0.2, y.z, 0.6); else bakFeza(1); G.yatikH = 0.5 * sin(t * 1.7); G.boyunH = 0.25; if (t > 0.8 && bir()) ses('cik'); if (t > 0.8 && t < 1.3) G.ceneH = 0.5; }
    else if (ad === 'zirve_ucus') { var z = t % 1.1; if (klip('sevin', { dongu: true, gir: 4 })) z = 1; bakYer(y.x, y.y, y.z, 1); G.zip = z < 0.5 ? 0.28 * sin(PI * z / 0.5) : 0; G.sarH = 0.35 + 0.3 * sin(t * 6); if (t > 1.2 && bir()) ses('cagir'); if (t > 1.2 && t < 2) G.ceneH = 0.8; }
    else if (ad === 'zirve_kavusma') { klip('oksan', { dongu: true, gir: 3 }); G.sarH = 0.75; var kv_ = Math.hypot(P.x - y.x, P.z - y.z) || 1; gagaya(y.x + (P.x - y.x) / kv_ * 0.5, y.y + 0.5, y.z + (P.z - y.z) / kv_ * 0.5, dt, 2.6); /* gagasının ucu yavruya değer, içine girmez */ A.yonIst = Math.atan2(y.x - P.x, y.z - P.z); G.kisikH = t > 1.6 ? 1 : 0; G.yatikH = 0.22 * sin(t * 2.4) * yum(1, 2, t); if (t > 1.2 && bir()) ses('mirilti'); if (t > 3.2 && A.k < 2) { A.k = 2; ses('mirilti'); } if (t > 4.4 && A.k < 3) { A.k = 3; bitti(ad); } }
    else if (ad === 'zirve_oksa') { var ux = P.x - o.x, uz = P.z - o.z, uu = Math.hypot(ux, uz) || 1, ok = (A.okT = (A.okT || 0) - dt) > 0; klip('oksan', { dongu: true, gir: 3 }); G.sarH = 0.3; if (!(t > 0.9 && eleYasla(dt, o))) gagaya(o.x + ux / uu * 0.7 - uz / uu * 0.65, o.y + 0.8, o.z + uz / uu * 0.7 + ux / uu * 0.65, dt, 2); A.yonIst = Math.atan2(o.x - uz / uu * 0.65 - P.x, o.z + ux / uu * 0.65 - P.z); G.kisikH = ok ? 1 : 0.15; G.yatikH = ok ? 0.28 + 0.12 * sin(D.t * 5) : 0; if (ok && (A.mir = (A.mir || 0) - dt) < 0) { A.mir = 1.7; ses('mirilti'); } }
    else if (ad === 'zirve_in') { klip('dur', { dongu: true, gir: 3 }); A.yonIst = G.yaw; G.zip = -0.12 * yum(0, 0.6, t); G.rolEk = -0.4 * yum(0, 0.25, t) * (1 - yum(1.1, 1.8, t)); G.boyunH = 0.2; G.kisikH = 0.5; bak.guc = yak(bak.guc, 0, 3, dt); } /* Feza sırtından inene dek alçak ve kıpırtısız */
    else if (ad === 'zirve_son') { /* aile karesi: uyanık, yüzü bize dönük, başı merakla yana yatık; yıldızlar sayılınca gözleri yavaşça kapanır */
      var km = DV.ctx.kamera.position, uy = t > 9.5; A.yonIst = Math.atan2(km.x - P.x, km.z - P.z); if (t < 0.25) G.yaw = A.yonIst;
      if (uy) { klip('uyu', { dongu: true, gir: 1.2 }); G.uyuH = yum(9.8, 12.5, t); G.kisikH = 1; G.boyunH = G.klip.uyu ? 0 : 0.5; bak.guc = 0; if (t > 13 && (A.hor = (A.hor || 0) - dt) < 0) { A.hor = 3.4; ses('horla'); } }
      else { klip('bak', { dongu: true, gir: 5 }); G.uyuH = 0; bakYer(kar(km.x, o.x, 0.35), kar(km.y, o.y + 1, 0.5), kar(km.z, o.z, 0.35), 1); G.boyunH = 0.4; G.yatikH = 0.3 * sin(t * 1.1); if (t > 1 && bir()) ses('mirilti'); if (t > 4.6 && A.k < 2) { A.k = 2; ses('cik'); } G.ceneH = t > 4.6 && t < 5.4 ? 0.5 : 0.12; }
      G.sarH = 0.5; G.zip = 0.035 * sin(D.t * 1.6); }
    else { bakFeza(1); G.yatikH = t > 1 ? 0.35 * sin(t * 1.2) : 0; if ((A.sesT -= dt) < 0) { A.sesT = 4; ses('cik'); } }
    if (ad !== 'zirve_kavusma' && ad !== 'zirve_oksa' && G.kemik.bas) { /* gaga yuva dallarına girecekse boyun kalkar */ kem('bas', v1, 0.8, 2); burun(vb); var ek = 0, i; for (i = 0; i < 5; i++) { v0.lerpVectors(v1, vb, 0.2 + i * 0.2); ek = Math.max(ek, bas_(v0.x, v0.z) + 0.08 - v0.y); } A.kenY = kis((A.kenY || 0) + (ek > 0.01 ? Math.min(ek, 0.8) * 4 : ek > -0.1 ? 0 : -0.2) * dt, 0, 0.9); G.boyunH -= A.kenY; }
  }
  /* sırtında uçurma: yuvadan kalkar, uçurumun ve ay gökkuşağının önünde büyük bir tur, geri konar */
  var EG = null;
  function gokBasla(e) {
    yuvaYeri(v2); var x = P.x, y = P.y, z = P.z, n = [[0, 0, 0], [-3, 4.5, -8], [-14, 9, -14], [-28, 12, -4], [-32, 12.5, 14], [-22, 11.5, 28], [-7, 9.5, 24], [0, 5, 10]].map(function (a) { return new THREE.Vector3(x + a[0], y + a[1], z + a[2]); }); n.push(new THREE.Vector3(v2.x, v2.y + BOYU, v2.z));
    EG = new THREE.CatmullRomCurve3(n, false, 'centripetal'); EG.arcLengthDivisions = 240; EG.getLengths(); hal('gokyuzu'); A.gS = e && e.sure > 3 ? e.sure : 9; A.serbest = true; G.kisikH = 0; ses('mirilti');
  }
  /* final uçuşunda parmak nereye basarsa anne o yana yatar ve kayar; dokunmayan çocukta uçuş aynı */
  var PRM = { id: null, x: 0 }, KYD = 0;
  function parmakKur() {
    function x(e) { PRM.x = kis((e.clientX / innerWidth * 2 - 1) / 0.6, -1, 1); }
    addEventListener('pointerdown', function (e) { if (PRM.id === null) { PRM.id = e.pointerId; x(e); } }, { passive: true }); addEventListener('pointermove', function (e) { if (e.pointerId === PRM.id) x(e); }, { passive: true });
    function kalk_(e) { if (e.pointerId === PRM.id) PRM.id = null; } addEventListener('pointerup', kalk_); addEventListener('pointercancel', kalk_); addEventListener('blur', function () { PRM.id = null; });
  }
  function gokyuzu(dt, o) {
    var t = A.t, S = A.gS, bk = 1.75, h = bk + 0.5; /* Feza kanadının dirseğinden sırtına çıkana dek çöküp kıpırdamadan bekler (DV.binme 'ptero'), sonra kurulup sıçrar */
    if (t < h) { var ck = -0.05 * yum(0, 0.4, t); G.ax = G.ay = G.az = 0; V.set(0, 0, 0); golgeAlt(0.6, dt); if (t < bk) { G.zip = ck; A.kanatCal = 0; G.kisikH = 0; G.sarH = 0.3; A.yonIst = G.yaw; bakYer(P.x + cos(G.yaw) * 6 + sin(G.yaw) * 3, P.y + 0.3, P.z - sin(G.yaw) * 6 + cos(G.yaw) * 3, 0.8); return; } G.sarH = 0; G.zip = ck - 0.14 * sin(PI * (t - bk) / 0.5); A.kanatCal = 0.6; return; } G.yer = 0; G.zip = 0;
    var u = kis((t - h) / (S - h), 0, 1), e = u < 0.18 ? u * u / 0.36 / 0.82 : u > 0.82 ? 1 - (1 - u) * (1 - u) / 0.36 / 0.82 : (u - 0.09) / 0.82; // yumuşak kalkış, sabit hız, yumuşak iniş
    EG.getPointAt(e, v0); var izin = yum(0.12, 0.22, u) * (1 - yum(0.7, 0.82, u)); KYD = t < h + 0.1 ? 0 : yak(KYD, PRM.id !== null ? PRM.x : 0, 2.5, dt); v0.x -= cos(G.yaw) * KYD * izin * 2.5; v0.z += sin(G.yaw) * KYD * izin * 2.5; G.rolEk = 0.35 * KYD * izin; if (dt > 0) hizdan(v0, dt, Math.min(1, 6 * dt)); P.copy(v0); ilkH = true; HV.copy(V);
    A.yonIst = u > 0.93 ? yuvaYon(o) : null; if (u > 0.12 && u < 0.86) klip('sirt_ucus', { dongu: true, gir: 3 }); else klip(null); A.kanatK = u < 0.2 || u > 0.86 ? 0.95 : undefined; bakFeza(sin(t * 0.8) > 0.6 ? 0.7 : 0); G.ceneH = t > 4 && t < 4.8 ? 0.8 : 0; if (t > 4 && bir()) ses('cagir'); GOL.guc = yak(GOL.guc, 0, 5, dt);
    if (A.sevT > 0) { A.sevT -= dt; A.kanatK = 1; G.ceneH = 0.7; G.zip = 0.45 * sin(PI * kis(1 - A.sevT, 0, 1)); } /* dokununca sevinir: bir çırpıda hafifçe yükselir */
    if (u >= 1) { G.rolEk = A.sevT = 0; G.zip = 0; G.yer = 1; V.set(0, 0, 0); hal('yuva'); A.sah = 'indi'; DV.olay('kanatRuzgar', { yon: 0, guc: 0.6, sure: 0.8 }); bitti('zirve_gokyuzu'); }
  }
  var HAL = { yok: function (dt) { GOL.guc = yak(GOL.guc, 0, 6, dt); V.set(0, 0, 0); G.ax = G.ay = G.az = 0; }, gecis: gecis, dolan: dolan, goster: goster, kovala: kovala, dal: dal, kap: kap, sersem: sersem, kalk: kalk, ye: ye, mutlu: mutlu, ara: ara, kopru: kopru, nehir: nehir, bak: bakD, suzul: suzul, dag: dag, yuva: yuva, kon: kon, gokyuzu: gokyuzu };

  /* ───────── olaylar ───────── */
  function anGeldi(e) {
    var id = e.id, o = D.oyuncu; A.sgT = undefined; A.arT = undefined; A.siy = undefined; A.yar = 0; A.yarOldu = 0; A.ceNo = CS.ce; if (id === 'agaclar' || id === 'kopru') A.yanS = CS.yan; if (id === 'baslik') return sifirla(); if (id === 'veda') return; // sahne isteğini (ya da m35'i) bekler
    A.gecti = true; if (id === 'agaclar') { A.turA = PI * 0.2; A.gt = 'uzak'; } if (id === 'kopru') A.ruzT = 1.6;
    if (A.hal === 'yok' || A.hal === 'bak') { A.dNo = undefined; A.kemHed = null; if (id !== 'magara') { yerlestir(o.m + (id === 'suzulus' ? 26 : id === 'zirve' ? 34 : -24), id === 'suzulus' ? -9 * CS.s : 0, 10, 8); if (id === 'suzulus') P.y = o.y - 9; A.isin = true; } }
    if (/^(ye|mutlu|kap|sersem|kalk|kon|gokyuzu)$/.test(A.hal) && id !== 'magara' && id !== 'zirve') return; // yarıda kesmez, bitince olagan()'a döner
    if (D.kap) { D.kap = null; bitti('kap'); } if (A.hal === 'ye' && A.alt) DV.olay('trexYe', { basla: false }); G.yer = 0; hal(olagan()); if (id === 'yamac') A.bek = 0.9;
  }
  function sahneGeldi(e) {
    var a = e.ad; if (/^zirve|^ptero/.test(a)) A.sen = e;
    if (a === 'golge_gecis') { if (A.hal !== 'gecis') hal('gecis'); } else if (a === 'ptero_cikis') { if (A.hal === 'yok') yerlestir(D.oyuncu.m + 40, 8, 12, 8); A.gecti = true; hal('goster'); }
    else if (a === 'gaga1') gagaBasla(0); else if (a === 'gaga2') gagaBasla(1);
    else if (a === 'zirve_varis') { if (A.hal === 'yok') yerlestir(990, 10, 12, 6); A.sah = a; A.boyS = 0; if (G.yer) return bitti(a); konBasla(e.sure ? Math.min(3, e.sure * 0.8) : 2.8); A.konSon = function () { bitti('zirve_varis'); }; }
    else if (/^zirve_(canta|kanat|ucus|kavusma|oksa|in|son)$/.test(a)) { if (!G.yer && A.hal !== 'kon') { if (A.hal === 'yok') yerlestir(985, 8, 9, 6); konBasla(1.6); } A.sah = a; A.altT = 0; A.k = 0; G.uyuH = 0; if (a !== 'zirve_kavusma' && a !== 'zirve_oksa') A.boyS = 0; if (a === 'zirve_son' && e.isin) { yuvaYeri(v2); P.set(v2.x, v2.y + BOYU, v2.z); A.isin = true; G.yaw = yuvaYon(D.oyuncu); } }
    else if (a === 'zirve_gokyuzu') { if (!G.yer) { yuvaYeri(v2); P.set(v2.x, v2.y + BOYU, v2.z); A.isin = true; G.yer = 1; } gokBasla(e); }
  }
  function sifirla() { cesit(); A.cvpNo = CS.ce; A.mgS = 0; A.mgY = CS.m; D.kap = null; A.yeSon = 0; A.gecti = false; A.dalNo = 0; A.kapSon = -99; A.g0 = A.g1 = 0; A.dNo = undefined; A.kemHed = null; A.siy = undefined; A.gg = undefined; A.ggOldu = false; A.sen = null; A.sah = ''; A.yx = undefined; A.boyS = 0; A.konSon = null; G.takla = 0; G.uyuH = G.uyu = G.sarH = G.sar = 0; G.kisikH = 0; G.yer = G.yerS = 0; GOL.guc = GOL.uyari = 0; DV.trex.kemikYer = null; hal('yok'); }
  function isinla(e) {
    if (e.kurtarma) return; var n = A.dalNo, o = D.oyuncu, id = e.an; sifirla(); A.dalNo = n; if (id === 'veda' || id === 'baslik') return; A.gecti = true;
    if (id === 'suzulus') { yerlestir(e.m + 26, -9 * CS.s, 0, 8); P.y = o.y - 9; A.isin = true; } else if (id === 'zirve') yerlestir(YV.m + 16, 0, 9, 8); else if (id === 'dag') yerlestir(e.m + 26, -8, 7, 4); else yerlestir(e.m - 22, 0, 10, 8);
    if (id === 'magara' && e.m > 512) A.g0 = 1; hal(olagan()); A.bek = 2.6; A.ruzT = 1.5; A.turA = PI * 0.2; A.fm = o.m;
  }

  /* Feza'nın içinden geçemeyeceği gövde; taşırken, sırtındayken, delikten bakarken ve okşanırken (gaga) kapanır */
  var KPS = [['govde', 'boyun1', 0.5], ['boyun1', 'bas', 0.26], ['bas', 'burun', 0.16], ['bacak1_L', 'ayak_L', 0.14], ['bacak1_R', 'ayak_R', 0.14]], cA = V3(), cB = V3();
  function kapsul(yaz) {
    if (!G.mix || !G.grup.visible || !A.gorunur || A.hal === 'kap' || A.hal === 'gokyuzu' || A.hal === 'bak' || D.mod === 'ucus') return; var o = D.oyuncu, dx = o.x - P.x, dz = o.z - P.z; if (dx * dx + dz * dz > 140 || Math.abs(o.y - P.y) > 8) return;
    var temas = A.hal === 'yuva' && /oksa|son|kavusma/.test(A.sah || ''), i; for (i = 0; i < KPS.length; i++) { if (temas && (i === 1 || i === 2)) continue; var a = G.kemik[KPS[i][0]], b = G.kemik[KPS[i][1]]; if (!a) continue; cA.setFromMatrixPosition(a.matrixWorld); if (KPS[i][1] === 'burun') burun(cB); else if (b) cB.setFromMatrixPosition(b.matrixWorld); else continue; yaz(cA.x, cA.y, cA.z, cB.x, cB.y, cB.z, KPS[i][2]); }
  }

  /* ───────── uç noktalar ───────── */
  function kem(n, v, y, z) { var k = G.kemik[n]; if (k) return k.getWorldPosition(v); return v.set(P.x + sin(G.yaw) * z, P.y + y, P.z + cos(G.yaw) * z); }
  function burun(v) { return kem('burun', v, 0.8, 3.4); }
  function agiz(v) { if (G.kemik.agiz_ici) { G.kemik.agiz_ici.getWorldPosition(v); return A.hal === 'ye' ? v.lerp(kem('burun', v1, 0.8, 3.4), 0.72) : v; } /* balık gaganın ucunda durur: gözleri ve yüzü açıkta */ kem('bas', v1, 0.8, 2); return kem('burun', v, 0.8, 3.2).lerp(v1, 0.35); }

  DV.modul('trex', {
    kur: async function (c) {
      T.bas = V3(); T.yukseklik = 0; T.yat = 0; T.ara = 99; await govdeKur(c); golgeKur(c); yerlestir(-30, 0, 20); hal('yok');
      DV.on('an', anGeldi); DV.on('sahneIstek', sahneGeldi); DV.on('sifirla', sifirla); DV.on('isinla', isinla); DV.on('meyveAt', yeBasla); DV.on('oksama', function () { A.okT = 0.7; }); DV.on('anneKukre', function () { if (A.hal === 'dag' && A.siy === undefined && !(A.cvp > 0) && D.t - (A.cvpT || -9) > 2) A.cvp = 0.4; }); DV.on('sevincTik', function (v) { if (A.hal === 'gokyuzu') { A.sevT = 1; ses(++A.cvpNo % 2 ? 'gidik' : 'cagir'); } }); parmakKur();
    },
    guncelle: function (dt) {
      var o = D.oyuncu, dm = o.m - A.fm; A.fm = o.m; if (Math.abs(dm) < 1.5 && dt > 0) A.fv = yak(A.fv, dm / dt, 5, dt);
      if (A.sesErt > 0 && ((A.sesErt -= dt) <= 0 || !D.konusma)) { A.sesErt = 0; if (A.hal !== 'yok') DV.olay('trexSes', { tur: 'cagir' }); }
      A.t += dt; A.altT += dt; A.gorunur = A.hal !== 'yok';
      if (D.an === 'veda' && A.hal === 'yok' && !A.gecti && D.basladi && o.m > 35.5 && D.kontrol) hal('gecis'); // senaryo istemese de gölge geçer
      if (A.yeSon && A.hal !== 'dal' && D.t > A.yeSon - 0.6) yeGir({ sure: 0.6 }); HAL[A.hal](dt, o); fezadanAc(o, dt); if (A.hal !== 'bak' && A.gizK) { A.gizK = 0; kanatGizle(1); } if (A.hal === 'bak') A.gizK = 1; if (A.hal !== 'yok' && !G.yer) govdelerdenKac(dt);
      if (A.hal !== 'bak' && A.hal !== 'yok') { var alt = bas_(P.x, P.z) + (G.yer ? 0.5 : 1.25); if (P.y < alt) { P.y = alt; if (V.y < 0) V.y *= 0.3; } }
      durus(dt); if (A.hal !== 'suzul' && A.hal !== 'mutlu') G.takla = yak(G.takla % (PI * 2), 0, 6, dt); cizimYaz(dt);
      if (A.hal === 'bak' && A.kemHed && G.grup) { kem('bas', v0, 0, 0); P.x += A.kemHed.x - v0.x; P.y += A.kemHed.y - v0.y; P.z += A.kemHed.z - v0.z; G.grup.position.set(P.x, P.y + G.bob, P.z); G.grup.updateMatrixWorld(true); }
      golgeCiz(dt); if (!DV.pc) golgeAc(G.yer > 0.5 || G.yerS > 0.3); if (G.grup) G.grup.visible = A.gorunur || (A.ilk = (A.ilk || 0) + 1) < 8; // ilk karelerde çizilir: gölgelendirici hazır olsun
      T.x = P.x; T.y = P.y; T.z = P.z; T.m = -P.z; T.d = P.x - Y.egri(T.m); T.yon = G.yaw; T.hiz = V.length(); T.yat = G.rol; T.yukseklik = P.y - yuz(P.x, P.z);
      var u = Math.hypot(P.x - o.x, P.z - o.z); T.mesafe = A.gorunur ? Math.max(1, u) : 99; T.ara = A.gorunur ? Math.max(0, u - 2.5) : 99; T.yanTaraf = T.d > o.d ? 1 : -1;
      T.tehdit = yak(T.tehdit || 0, A.hal === 'dal' ? 0.8 : A.hal === 'ara' ? 0.3 + 0.35 * yum(14, 5, u) * (D.siginak ? 0.5 : 1) : A.hal === 'kovala' || A.hal === 'kopru' || A.hal === 'goster' ? 0.4 : A.hal === 'dag' || A.hal === 'kap' ? 0.25 : 0.05, 2.5, dt); kem('bas', T.bas, 0.8, 2);
    }
  });
  /* Karenin sonu (kamera yerini aldıktan sonra): sahne isteği ışınladıysa aynı karede yeni yerinde çizilir; kamera kestiyse yumuşatma payı bırakılır */
  var KM = null, KD = V3(), kd_ = V3();
  DV.modul('trex_son', { guncelle: function (dt, t, c) {
    if (!G.grup || dt <= 0) return; var k = c.kamera; k.getWorldDirection(kd_); if (!KM) { KM = V3().copy(k.position); KD.copy(kd_); }
    var kes = KM.distanceTo(k.position) > 1.6 || kd_.dot(KD) < 0.975; KM.copy(k.position); KD.copy(kd_);
    if (A.isin && A.hal !== 'yok' && A.hal !== 'bak') { G.grup.visible = true; cizimYaz(1e-4); kem('bas', T.bas, 0.8, 2); } else if (kes && KOK) { KOK.birak(G.grup); G.grup.updateMatrixWorld(true); }
  } });
  DV.trex = {
    goz: function (v) { return kem('goz_R', v, 0.9, 2.2); }, burun: burun, bas: function (v) { return kem('bas', v, 0.8, 2); }, agiz: agiz, govde: function (v) { return v.copy(P); }, pence: function (v) { return G.kemik.tutma ? G.kemik.tutma.getWorldPosition(v) : v.set(P.x, P.y - 1.12, P.z); },
    sirt: function (v) { if (G.kemik.oturma) { G.kemik.oturma.getWorldPosition(v); return v.add(kE.set(0, SIRT_Y, 0.1).applyQuaternion(G.grup.getWorldQuaternion(kQ))); } /* bacakları tüylere gömülmesin */ v.set(0, 0.55, 0.1); return G.grup ? v.applyMatrix4(G.grup.matrixWorld) : v.add(P); }, sirtQ: function (q) { return G.grup ? G.grup.getWorldQuaternion(q) : q; },
    kemik: function (ad) { return G.kemik[ad]; }, kemikYer: null, kemikP: null, yerlestir: yerlestir, A: A, CS: CS, G: G, P: P, V: V, hal: hal
  };
})();
