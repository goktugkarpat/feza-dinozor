/* KATILAR: Feza'nın içinden geçemeyeceği her şey. Sahibi: oyuncu ajanı. Arayüz SPEC6 §3.
   Duran:  DV.kati.ekle({ad, tur, x, z, r, y0, y1})                     dikey silindir (ağaç, kaya, sap, davul…). `kur` içinde bir kez.
           DV.kati.ekle({ad, tur:'kapsul', x0,y0,z0, x1,y1,z1, r})      yatık/eğik duran şey (devrik kütük, kök, kemer ayağı)
           Dönen nesne saklanabilir: o.kapali = true (artık engel değil: kırılan yumurta, kaydırılan kaya) · DV.kati.tasi(o, x, z) (yer değiştiren silindir)
           basilir: true = üstüne basılabilen alçak şey (su ağzı, taş): yarım metreye kadar engel sayılmaz, zemin() yükseltir
           tur:'kutuk' = üstünden zıplanan alçak engel (Feza havadayken yüksekliğe bakılır, yerdeyken zıplar)
   Canlı:  DV.kati.canli('stego', function (yaz) { yaz(x0,y0,z0, x1,y1,z1, r); … })   her karede kapsüller; görünmüyorsa hiç yaz() çağırma
   Sorgu:  it(x,y,z,r,boy,v,haric) → v.x,v.z itilmiş yer (y = ayak altı) · v.n değen sayısı · v.nx,v.nz itiş yönü · (v.kutuk = false verilirse kütükler sayılmaz) · v.derin ilk andaki en derin giriş (m) · v.ad değenin adı
             haric: bu adla başlayan canlılar sayılmaz (binilen dinozor); '*' = hiçbir canlı · v.canli: değen bir dinozor mu
           derinlik(x,y,z,r,boy[,haric]) → en derin giriş (m), 0 = temiz · acik(x0,z0,x1,z1,y,r,boy[,haric[,y1]]) → arası açık mı (kütükler sayılmaz: zıplanır)
           liste (duranlar) · kapsuller() (o anki canlılar; her çağrıda tazelenir) */
(function () {
  'use strict';
  var L = [], C = [], K = [], HV = [], DV = window.DV;
  var KB = 4, KOV = [], SFR = 60; // m'ye göre 4 metrelik kovalar
  for (var i0 = 0; i0 < 420; i0++) KOV.push([]);
  function kova(z) { var i = Math.floor(-z / KB) + SFR; return i < 0 ? 0 : i > 419 ? 419 : i; }
  function kovala(o, sil) {
    var za = o.kap ? Math.min(o.z0, o.z1) : o.z, zb = o.kap ? Math.max(o.z0, o.z1) : o.z, a = kova(zb + o.r + 0.6), b = kova(za - o.r - 0.6);
    for (var i = a; i <= b; i++) { if (sil) { var j = KOV[i].indexOf(o); if (j >= 0) KOV[i].splice(j, 1); } else KOV[i].push(o); }
  }
  function sayi(v) { return typeof v === 'number' && isFinite(v); }
  function ekle(o) {
    if (o.x0 !== undefined) { o.kap = true; if (!sayi(o.x0 + o.y0 + o.z0 + o.x1 + o.y1 + o.z1 + o.r)) { DV.hatalar.push('kati: bozuk kapsul ' + o.ad); return o; } }
    else { if (!sayi(o.x + o.z + o.r)) { DV.hatalar.push('kati: bozuk silindir ' + o.ad); return o; } if (!sayi(o.y0)) o.y0 = -999; if (!sayi(o.y1)) o.y1 = 999; }
    o.kapali = !!o.kapali; L.push(o); kovala(o); return o;
  }
  function tasi(o, x, z) { if (o.kap || (o.x === x && o.z === z)) return; kovala(o, true); o.x = x; o.z = z; kovala(o); }

  /* canlı kapsüller */
  var n = 0, ad = '', tzT = -1;
  function yaz(x0, y0, z0, x1, y1, z1, r) {
    if (!sayi(x0 + y0 + z0 + x1 + y1 + z1 + r)) return;
    var k = HV[n] || (HV[n] = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, r: 0, ad: '', kap: true, canli: true, kapali: false });
    k.x0 = x0; k.y0 = y0; k.z0 = z0; k.x1 = x1; k.y1 = y1; k.z1 = z1; k.r = r; k.ad = ad; K[n++] = k;
  }
  function kapsuller() { n = 0; for (var i = 0; i < C.length; i++) { ad = C[i].ad; try { C[i].f(yaz); } catch (e) { if (!C[i].hata) { C[i].hata = true; DV.hatalar.push('kati:' + ad + ': ' + (e && e.stack || e)); } } } K.length = n; return K; }
  function taze() { var t = DV.durum.t; if (t !== tzT) { tzT = t; kapsuller(); } }

  /* Feza = dik kapsül. Bir kapsüle yatay itiş: iki doğru parçasının en yakın noktaları */
  var H = { x: 0, z: 0, g: 0 }; // yön ve giriş derinliği
  function kapsulde(o, x, y, z, r, boy) {
    var R = r + o.r, bx = o.x1 - o.x0, by = o.y1 - o.y0, bz = o.z1 - o.z0;
    if (x < Math.min(o.x0, o.x1) - R || x > Math.max(o.x0, o.x1) + R || z < Math.min(o.z0, o.z1) - R || z > Math.max(o.z0, o.z1) + R) return false;
    if (y > Math.max(o.y0, o.y1) + o.r || y + boy < Math.min(o.y0, o.y1) - o.r) return false;
    var a0 = y + r, h = Math.max(boy - 2 * r, 0.01), ex = o.x0 - x, ey = o.y0 - a0, ez = o.z0 - z;
    /* p = (x, a0 + s·h, z), q = o0 + t·b */
    var bb = bx * bx + by * by + bz * bz, s = 0.5, t = 0, k;
    for (k = 0; k < 4; k++) { // art arda izdüşüm
      t = bb > 1e-8 ? (-ex * bx + (s * h - ey) * by - ez * bz) / bb : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      s = (ey + t * by) / h; s = s < 0 ? 0 : s > 1 ? 1 : s;
    }
    var dx = -(ex + t * bx), dz = -(ez + t * bz), dy = s * h - (ey + t * by), u2 = dx * dx + dz * dz, T2 = R * R - dy * dy;
    if (T2 <= 0 || u2 >= T2) return false;
    var u = Math.sqrt(u2), T = Math.sqrt(T2);
    if (u > 1e-3) { H.x = dx / u; H.z = dz / u; } else { var bl = Math.hypot(bx, bz); if (bl > 1e-3) { H.x = -bz / bl; H.z = bx / bl; } else { H.x = 1; H.z = 0; } }
    H.g = T - u; return true;
  }
  function silindirde(o, x, y, z, r, boy) {
    if (y > o.y1 - (o.basilir ? 0.5 : 0.12) || y + boy < o.y0) return false; // üstünde ya da altında; ayak bileği kadar çıkıntı engel değil
    var dx = x - o.x, dz = z - o.z, R = r + o.r, u2 = dx * dx + dz * dz; if (u2 >= R * R) return false;
    var u = Math.sqrt(u2); if (u > 1e-3) { H.x = dx / u; H.z = dz / u; } else { H.x = 1; H.z = 0; }
    H.g = R - u; return true;
  }
  function deger(o, x, y, z, r, boy) { return o.kap ? kapsulde(o, x, y, z, r, boy) : silindirde(o, x, y, z, r, boy); }
  function haricMi(o, h) { return !!h && (h === '*' || o.ad.lastIndexOf(h, 0) === 0); }
  var vD = { x: 0, y: 0, z: 0 };
  function it(x, y, z, r, boy, v, haric) {
    v = v || {}; v.n = 0; v.nx = 0; v.nz = 0; v.derin = 0; v.ad = ''; v.canli = false; v.o = null; taze();
    for (var tur = 0; tur < 5; tur++) { // üst üste binen katılardan da çıksın
      var degdi = false, b = KOV[kova(z)], i, o;
      for (i = 0; i < b.length; i++) { o = b[i]; if (!o.kapali && !(o.tur === 'kutuk' && v.kutuk === false) && deger(o, x, y, z, r, boy)) { x += H.x * (H.g + 0.0005); z += H.z * (H.g + 0.0005); degdi = true; yazDeg(v, o, tur); } }
      for (i = 0; i < n; i++) { o = K[i]; if (!haricMi(o, haric) && kapsulde(o, x, y, z, r, boy)) { x += H.x * (H.g + 0.0005); z += H.z * (H.g + 0.0005); degdi = true; yazDeg(v, o, tur); } }
      if (!degdi) break;
    }
    if (v.n) { var u = Math.hypot(v.nx, v.nz); if (u > 1e-5) { v.nx /= u; v.nz /= u; } }
    v.x = x; v.y = y; v.z = z; return v;
  }
  function yazDeg(v, o, tur) { if (tur === 0 || !v.n) { v.nx += H.x * H.g; v.nz += H.z * H.g; if (H.g > v.derin) { v.derin = H.g; v.ad = o.ad || ''; v.canli = !!o.canli; v.o = o; } } v.n++; }
  function derinlik(x, y, z, r, boy, haric) { return it(x, y, z, r, boy, vD, haric).derin; }
  function acik(x0, z0, x1, z1, y0, r, boy, haric, y1) { // y1: öteki uçtaki yer yüksekliği (yokuş)
    taze(); var u = Math.hypot(x1 - x0, z1 - z0), a = Math.max(1, Math.ceil(u / 0.3)), i, y; if (y1 === undefined) y1 = y0;
    for (var k = 1; k <= a; k++) {
      var x = x0 + (x1 - x0) * k / a, z = z0 + (z1 - z0) * k / a, b = KOV[kova(z)]; y = y0 + (y1 - y0) * k / a;
      for (i = 0; i < b.length; i++) if (!b[i].kapali && b[i].tur !== 'kutuk' && deger(b[i], x, y, z, r, boy)) return false;
      for (i = 0; i < n; i++) if (!haricMi(K[i], haric) && kapsulde(K[i], x, y, z, r, boy)) return false;
    }
    return true;
  }
  DV.kati = { liste: L, canlilar: C, ekle: ekle, tasi: tasi, canli: function (a, f) { for (var i = 0; i < C.length; i++) if (C[i].ad === a) { C[i].f = f; return; } C.push({ ad: a, f: f, hata: false }); },
    kapsuller: kapsuller, it: it, derinlik: derinlik, acik: acik, kova: function (z) { return KOV[kova(z)]; } };
})();
