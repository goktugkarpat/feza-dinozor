/* 3. bölümün dostları. SPEC5 §3, §6. Sahibi: dostlar3 ajanı.
   1) BABA BİNEĞİ: yolu burası sürer (parmak: oyuncu.salin), gövdeyi stego.js çizer (DV.stego.binekCiz, sirt, boyunYer).
      DV.dostlar.binek = null | {ad:'baba', x,y,z (oturulan yüzey), yon, egim, yat, hiz, t 0..1, inX,inY,inZ}
      DV.dostlar.baba = {aktif, faz:'yok'|'bin'|'ust'|'in', t, x,y,z,m,d,yon,hiz,om, cok 0..1, savur 0..1, savurYan -1|1}; DV.dostlar.yavruYer(v,q) → true: yavru buraya oturur
      binekIstek{ad:'baba',faz} → bitince binekFazBitti{ad,faz}. Kaya yığınlarını dunya3 çizer ve yikil yayar; burada o metrelerde yalnız kuyruk savurtulur
   2) PTERO: sahneIstek 'ptero_birak' → anne pterodaktil Feza'yı indirir (durum.kap dolu: oyuncu 'asili'), kanat sallar, uçar gider.
   3) AİLELER: sahneIstek 'patlama' (yola çıkarlar) / 'aileler' / 'son3', olay 'uykuVakti' → anne T. rex + yavrusu yürüyerek, anne pterodaktil + yavrusu uçarak gelir, izler, sevinir, uyur.
   DV.dostlar.sur(dt): oyuncu.js kendi hesabından önce çağırır (karede bir kez). Ses: dostSes{ad:'anne'|'ptero'|'minik'|'pteroYavru'|'baba',tur,x,y,z}, dostAdim, kanatCirp.
   Deneme: DV.dostlar.dene('baba','bin') · DV.olay('sahneIstek',{ad:'aileler'}) */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function V(x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); } function Q() { return new THREE.Quaternion(); }
  var v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), vn = V(), q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), qA = Q(), qB = Q(), qe = Q(), qS = Q(), e0 = new THREE.Euler(0, 0, 0, 'YXZ'), XE = V(1, 0, 0), YE = V(0, 1, 0), ZE = V(0, 0, 1), ters = new THREE.Matrix4();
  var rnd = DV.rasgele(137), surdu = -1;
  var BIN = { ad: 'baba', x: 0, y: 0, z: 0, yon: 0, egim: 0, yat: 0, hiz: 0, t: 0, inX: 0, inY: 0, inZ: 0 };
  var B = { aktif: false, faz: 'yok', t: 0, x: 0, y: 0, z: 0, m: 660, d: 0, yon: PI, hiz: 0, om: 0, cok: 0, savur: 0, savurYan: 1, bitti: false, v: 0, dv: 0, yatS: 0, egS: 0, savT: 9 };
    var DL = DV.dostlar = { binek: null, baba: B, sur: sur, yavruYer: yavruYer, aile: function () { return { anne: T, minik: N, ptero: P, pteroYavru: M }; }, anne: null, ptero: null, dene: function (ad, faz) { istek({ ad: ad, faz: faz }); } };
  function yer(x, z) { return Y.yukseklik(x, z); }
  function olay(ad, v) { DV.olay(ad, v); }
  function ses(ad, tur, o) { olay('dostSes', { ad: ad, tur: tur, x: o.x, y: o.y + 1, z: o.z }); }
  function salin() { var a = DV.kamera && DV.kamera.ayna !== undefined ? DV.kamera.ayna : 1; return kis(D.oyuncu.salin || 0, -1, 1) * kis(a * 1.6, -1, 1); }
  /* kadrajda mı: görünür/görünmez anahtarı yalnız kadraj dışındayken çevrilir */
  var fr = new THREE.Frustum(), fm = new THREE.Matrix4(), kur = new THREE.Sphere();
  function kadrajda(x, y, z, r) { var k = DV.ctx && DV.ctx.kamera; if (!k) return false; k.updateMatrixWorld(); fr.setFromProjectionMatrix(fm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); kur.center.set(x, y, z); kur.radius = r; return fr.intersectsSphere(kur); }

  /* ---------- BİNME YOLU (SPEC6 §3): basamaklar gerçek deri noktalarıdır (ağın köşesi, her kare iskeletle birlikte ölçülür) ----------
     DV.binme.sayi(ad, inis) → basamak sayısı n · DV.binme.basamak(ad, i, v, inis) → i=0 yerdeki kalkış/iniş yeri, 1..n basamak, n+1 oturak. binek.s = o an yolun neresi (tam sayı: basıyor, kesir: zıplıyor) */
  var vb = V(), YB = {}, YS = { s: 0, t: -1, bek: 0, bitti: false }, HOP = 0.40, DUR = 0.14;
  DV.binme = { YOL: YB, sayi: function (ad, inis) { var y = YB[ad]; return y ? (inis && y.ini || y.bin).length : 0; },
    basamak: function (ad, i, v, inis) { var y = YB[ad]; if (!y) return false; if (y.ozel) return y.ozel(i, v, inis); var L = inis && y.ini || y.bin; if (i <= 0) { (inis && y.inYer || y.yer)(v); return true; } deri(y.ag, i > L.length ? y.ot : L[i - 1], v); return true; } };
  function deri(ag, i, v) { ag.getVertexPosition(i, v); return v.applyMatrix4(ag.matrixWorld); }
  function yolBasla() { YS.t = -1; YS.bek = 0; YS.bitti = false; }
  /* hazir: hayvan çöktü ve durdu. Binişte Feza kalkış yerine gelene dek (en çok 1,9 sn) beklenir. true: yol bitti */
  function yolAdim(ad, inis, hazir, dt) {
    var n = DV.binme.sayi(ad, inis) + 1, o = D.oyuncu, k, f; if (YS.t < 0) { YS.bek += dt; if (hazir && !inis) { DV.binme.basamak(ad, 0, vb); if (Math.hypot(o.x - vb.x, o.z - vb.z) < 0.35 && YS.bek > 0.3 || YS.bek > 1.9) YS.t = 0; } else if (hazir || YS.bek > 3) YS.t = 0; } else YS.t += dt;
    var t = Math.max(0, YS.t) / (HOP + DUR); k = Math.floor(t); f = kis((t - k) * (HOP + DUR) / HOP, 0, 1); YS.s = Math.min(n, k + f); BIN.s = inis ? n - YS.s : YS.s; BIN.t = BIN.s / n; return YS.t > n * (HOP + DUR) + 0.02;
  }

  /* baba: basamakları stego.js verir (0 bilek, 1 diz, 2 omuz, 3 oturak); Feza sol yandan biner/iner */
  YB.baba = { bin: [0, 1, 2], ozel: function (i, v, inis) { var S = DV.stego; if (!S || !S.basamak) return false; if (i > 0) return S.basamak(i - 1, v); if (S.basamak(0, v) === false) return false; var c = cos(B.yon), s = sin(B.yon), k = inis ? 0.95 : 0.8; v.x += c * k + s * (inis ? 0.35 : 0); v.z += -s * k + c * (inis ? 0.35 : 0); v.y = yer(v.x, v.z); return true; } };

  /* ───────────── 1) BABA ───────────── */
  var SON = 832.5, OTY = 2.75, HIZ = 5.9;
  function babaKoy(m, d, yon) { B.m = m; B.d = d; B.x = Y.egri(m) + d; B.z = -m; B.y = yer(B.x, B.z); B.yon = yon; }
  function babaFaz(f) {
    var o = D.oyuncu, s = D.trex; if (f === 'bekle') return;
    if (f === 'bitti') { DL.binek = null; B.aktif = false; B.faz = 'yok'; B.cok = 0; return; }
    if (!B.aktif) { // baba neredeyse oradan; çok uzaksa Feza'nın soluna
      var u = Math.hypot(s.x - o.x, s.z - o.z); if (s.hal !== 'yok' && u < 13) { B.x = s.x; B.z = s.z; B.y = yer(s.x, s.z); B.yon = s.yon; B.m = -s.z; B.d = s.x - Y.egri(B.m); } else babaKoy(o.m + 0.6, o.d - 2.6, Y.yon(o.m));
      B.v = B.dv = B.hiz = B.om = B.yatS = 0; B.egS = 0; B.cok = f === 'bin' ? 0 : 1; B.savur = 0; B.savT = 9;
    }
    B.aktif = true; B.faz = f; B.t = 0; B.bitti = false; if (f !== 'ust') yolBasla(); if (f === 'bin') ses('baba', 'mirilti', B);
  }
  function savur(y) { if (B.savT < 1.2) return; B.savT = 0; B.savurYan = y; }
  function babaBitti(f) { if (B.bitti) return; B.bitti = true; olay('binekFazBitti', { ad: 'baba', faz: f }); }
  function babaSur(dt) {
    if (!B.aktif) return; var f = B.faz, ust = f === 'ust', w, h; B.t += dt; B.savT += dt; B.savur = B.savT < 0.75 ? 1 - B.savT / 0.75 : 0;
    B.cok = yak(B.cok, ust ? 0 : 1, ust ? 3 : 4.5, dt);
    if (ust) {
      w = Math.max(1, Y.yariEn(B.m) - 2.3); h = salin() * w; if (B.m > SON - 16) h *= yum(SON - 1, SON - 16, B.m); var eg = Y.egim(B.m), yv = B.savT < 0.8 ? 0.72 : 1;
      B.v += kis((HIZ * yv / Math.sqrt(1 + eg * eg) * yum(SON + 2.5, SON - 7, B.m) + 0.12) * yum(0.25, 0.9, B.t) - B.v, -8 * dt, 3.4 * dt);
      B.dv = yak(B.dv, kis((h - B.d) * 1.8, -3.4, 3.4) * kis(B.v / 4, 0, 1), 6.5, dt); var m = Math.min(SON, B.m + B.v * dt), d = B.d + B.dv * dt, x = Y.egri(m) + d; B.hiz = Math.hypot(x - B.x, m - B.m) / dt; B.m = m; B.d = d; B.x = x; B.z = -m;
      h = Math.atan2(Y.egim(m) * Math.max(B.v, 1) + B.dv, -Math.max(B.v, 1)); B.om = yak(B.om, kis(fark(B.yon, h) * 4.5, -1.7, 1.7), 8, dt); B.yon += B.om * dt;
      if (m > SON - 0.5) babaBitti('ust');
    } else { B.v = yak(B.v, 0, 4, dt); B.hiz = B.v; B.dv = 0; B.om = yak(B.om, f === 'bin' ? kis(fark(B.yon, Y.yon(B.m)) * 2, -0.9, 0.9) : 0, 5, dt); B.yon += B.om * dt; }
    B.y = yer(B.x, B.z); w = sin(B.yon); h = cos(B.yon); B.egS = yak(B.egS, -Math.atan2(yer(B.x + w * 2, B.z + h * 2) - yer(B.x - w * 2, B.z - h * 2), 4), 7, dt); B.yatS = yak(B.yatS, kis(-B.om * B.hiz * 0.018, -0.12, 0.12), 4, dt);
    var S = DV.stego; if (S && S.binekCiz) DV.dene('stego.binekCiz', function () { S.binekCiz(dt); });
    if (!otur(v0)) v0.set(B.x + w * 1.1, B.y + OTY - 0.7 * B.cok, B.z + h * 1.1);
    BIN.x = v0.x; BIN.y = v0.y; BIN.z = v0.z; BIN.yon = B.yon; BIN.egim = B.egS; BIN.yat = B.yatS; BIN.hiz = B.hiz; BIN.t = f === 'bin' ? yum(0.75, 1.75, B.t) : f === 'in' ? 1 - yum(0.45, 1.3, B.t) : 1; BIN.s = undefined; DL.binek = BIN; yavruKay(dt);
    BIN.inX = v0.x + h * 2.3 + w * 0.6; BIN.inZ = v0.z - w * 2.3 + h * 0.6; BIN.inY = yer(BIN.inX, BIN.inZ);
    if (f === 'ust') return; if (DV.stego && DV.stego.basamak) { if (YB.baba.ozel(0, v1, true)) { BIN.inX = v1.x; BIN.inZ = v1.z; BIN.inY = v1.y; } if (yolAdim('baba', f === 'in', B.cok > 0.93 && B.v < 0.3, dt) && !(f === 'bin' && D.yavru.hal === 'yerde' && B.t < 4.4)) babaBitti(f); } // minik de ensesine çıkana kadar kalkmaz
    else if (f === 'bin' && B.t > 1.95 || f === 'in' && B.t > 1.5) babaBitti(f);
  }
  /* stego modelinde iki oturak var: 'oturma' (önde, boyun kökü) yavrunun, 'oturma2' (arkada, yüksekte) Feza'nın; böylece ikisi de önden ve arkadan görünür */
  function yerAl(ad, yed, v, ek) { var S = DV.stego; if (!S || !S.sirt) return false; var k = S.kemik && S.kemik(ad) || DV.trex && DV.trex.kemik && DV.trex.kemik(ad); if (k && k.getWorldPosition) k.getWorldPosition(v); else if ((S[yed] || S.sirt)(v, qS) === false) return false; if (!isFinite(v.x) || Math.hypot(v.x - B.x, v.z - B.z) > 5) return false; v.y += ek; return true; }
  function otur(v) { if (DV.stego && DV.stego.basamak && DV.stego.basamak(3, v)) return true; return yerAl('oturma2', 'boyunYer', v, 0.26); }
  /* yavru Feza'nın önünde, babasının boynunda. Kamera tam arkada ya da sağdayken sırtın sağına kayar (YK 0→1): Feza'nın arkasında kaybolmaz */
  var YK = 0, YKY = 0.27;
  function yavruKay(dt) { if (B.faz !== 'ust') { if (B.faz === 'bin') YK = 0; return; } var k = DV.ctx.kamera.position, x = k.x - BIN.x, z = k.z - BIN.z, s = sin(B.yon), c = cos(B.yon); YK = yak(YK, 1 - yum(0.3, 0.65, Math.atan2(x * c - z * s, -(x * s + z * c))), 4, dt); }
  function yavruYer(v, q) {
    if (!B.aktif || !DL.binek) return false; e0.set(B.egS, B.yon, B.yatS); q1.setFromEuler(e0); if (yerAl('oturma', 'sirt', v, 0.10)) { var ys = 0.13 + YKY * YK; v.x -= cos(B.yon) * ys; v.z += sin(B.yon) * ys; v.y -= 0.12 * YK; /* biraz sağa: kamera sol arkadayken Feza'nın yanından görünür */ if (q) { if (DV.trex.sirtQ) DV.trex.sirtQ(q); else q.copy(q1); if (YK > 0.001) q.multiply(q0.setFromAxisAngle(ZE, 0.27 * YK)); } return true; }
    v.set(0, -0.10, 0.62).applyQuaternion(q1); v.x += BIN.x; v.y += BIN.y; v.z += BIN.z; if (q) q.copy(q1); return true;
  }

  /* ───────────── Ortak canlı: klip karışımı (ek dönüşler birikmez), göz kapağı ───────────── */
  function kucult(k, N) { var s = []; k.traverse(function (o) { if (!o.isMesh || !o.material) return; [].concat(o.material).forEach(function (M) { var H = [M.map, M.normalMap, M.roughnessMap, M.metalnessMap, M.aoMap, M.emissiveMap]; H.forEach(function (t) { if (!t || !t.image || Math.max(t.image.width, t.image.height) <= N || s.indexOf(t.source) >= 0) return; s.push(t.source); var e = t.image, b = N / Math.max(e.width, e.height), c = document.createElement('canvas'); c.width = Math.round(e.width * b); c.height = Math.round(e.height * b); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); t.source.data = c; if (e.close) e.close(); H.forEach(function (q) { if (q && q.source === t.source) q.needsUpdate = true; }); }); }); }); }
  function hazirla(m, o) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, o); return m; }
  function canli(c, kok, klipler, ad, kure) {
    var C = { ad: ad, g: new THREE.Group(), K: {}, KEM: [], klip: {}, mix: new THREE.AnimationMixer(kok), x: 0, y: 0, z: 0, yon: 0, hiz: 0, om: 0, gor: false, kirp: 2, kirpT: -1, uyu: 0, bakY: 0, bakP: 0, sim: '', ses: 0 };
    C.g.rotation.order = 'YXZ'; C.g.name = 'dost_' + ad; C.g.visible = false; C.g.add(kok); c.sahne.add(C.g);
    kok.traverse(function (o) { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(V(kure[0], kure[1], kure[2]), kure[3]); o.customDepthMaterial = new THREE.MeshDepthMaterial(); } else if (o.name && o !== kok && !/^(iskelet|Scene|sahne)$/.test(o.name)) { C.K[o.name] = o; C.KEM.push(o); } });
    C.tq = new Float32Array(C.KEM.length * 4); C.tp = new Float32Array(C.KEM.length * 3); tabanYaz(C);
    klipler.forEach(function (a) { var n = a.name.replace(/^.*\|/, ''); if (C.klip[n]) return; var e = C.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; C.klip[n] = { a: e, w: 0, h: 0, t: 0, sure: a.duration, hiz: 1, dongu: true }; });
    return C;
  }
  function tabanYaz(C) { for (var i = 0; i < C.KEM.length; i++) { C.KEM[i].quaternion.toArray(C.tq, i * 4); C.KEM[i].position.toArray(C.tp, i * 3); } }
  function tabanOku(C) { for (var i = 0; i < C.KEM.length; i++) { C.KEM[i].quaternion.fromArray(C.tq, i * 4); C.KEM[i].position.fromArray(C.tp, i * 3); } }
  function sifirH(C) { for (var n in C.klip) C.klip[n].h = 0; }
  function ek(C, ad, w, yed) { var k = C.klip[ad] || C.klip[yed]; if (k) k.h += w; return k; }
  function oyna(C, ad, hiz) { var k = C.klip[ad]; if (!k) return; sifirH(C); k.h = 1; k.hiz = hiz === undefined ? 1 : hiz; }
  function karistir(C, dt, gecis) {
    var n, k, top = 0; tabanOku(C); for (n in C.klip) { k = C.klip[n]; k.w = yak(k.w, k.h, gecis || 6, dt); if (k.w < 0.004 && k.h === 0) k.w = 0; top += k.w; } if (top < 1e-4) top = 1;
    for (n in C.klip) { k = C.klip[n]; if (k.w > 0) { k.a.enabled = true; k.a.setEffectiveWeight(k.w / top); k.t += dt * k.hiz; if (k.t >= k.sure) k.t = k.dongu ? k.t % k.sure : k.sure - 1e-3; k.a.time = k.t; } else if (k.a.enabled) { k.a.setEffectiveWeight(0); k.a.enabled = false; } }
    C.mix.update(0); tabanYaz(C);
  }
  function eksenDon(b, eb, R) { q3.copy(eb).invert().multiply(R).multiply(eb); b.quaternion.premultiply(q3); }
  /* C'nin başını gövde yönüne göre dünyada bir noktaya çevir (açılar; kemiklere çizim paylaştırır) */
  function bakis(C, hx, hy, hz, guc, sinir, basH, dt, hiz) { var a = fark(C.yon, Math.atan2(hx - C.x, hz - C.z)), u = Math.max(0.6, Math.hypot(hx - C.x, hz - C.z)); if (Math.abs(a) > 2.6) a = Math.abs(a) * (C.bakY < 0 ? -1 : 1); C.bakY = yak(C.bakY, kis(a, -sinir, sinir) * guc, hiz || 3, dt); C.bakP = yak(C.bakP, kis(-Math.atan2(hy - (C.y + basH), u), -0.7, 0.55) * guc, hiz || 3, dt); }
  function kirpAdim(C, dt) { C.kirp -= dt; if (C.kirp < 0) { C.kirp = 2 + rnd() * 3; C.kirpT = 0; } var k = 0; if (C.kirpT >= 0) { C.kirpT += dt; k = sin(PI * kis(C.kirpT / 0.22, 0, 1)); if (C.kirpT > 0.22) C.kirpT = -1; } return Math.max(k, C.uyu); }
  function goster(C, v) { if (!C || C.gor === v) return; C.gor = v; C.g.visible = v; }

  /* ───────────── T. REX ANNE ───────────── (fazı gidilen yol sürer; ayaklar iki kemik IK ile yere oturur) */
  var T = null, bacak = [], ceneQ = Q(), kapakQ = [Q(), Q()], ON = ['govde1', 'govde2', 'boyun1', 'boyun2', 'bas'], PAY = [0.04, 0.10, 0.27, 0.29, 0.30], PAYP = [0, 0.05, 0.25, 0.30, 0.40];
  function klipOku(C, ad, oran, n, q) { var k = C.klip[ad]; if (!k || !C.K[n]) return; tabanOku(C); k.a.enabled = true; k.a.setEffectiveWeight(1); k.a.time = k.sure * oran; C.mix.update(0); q.copy(C.K[n].quaternion); k.a.setEffectiveWeight(0); C.mix.update(0); k.a.enabled = false; tabanOku(C); }
  async function trexKur(c) {
    var gl = await DV.model('trex'), kl = await DV.model('trex_klip'); if (!gl) return; var k = gl.scene; if (!DV.pc) kucult(k, 1024);
    if (window.DV_TREX_GOLGE && !DV.pc) k.traverse(function (o) { var ge = o.geometry; if (!o.isSkinnedMesh || ge.attributes.position.count !== 24174 || !ge.index || ge.userData.asil) return; var u = new Uint16Array(Uint8Array.from(atob(window.DV_TREX_GOLGE), function (h) { return h.charCodeAt(0); }).buffer), ix = ge.index.array, h = new Uint16Array(ix.length + u.length), n = ix.length; h.set(ix); h.set(u, n); ge.setIndex(new THREE.BufferAttribute(h, 1)); ge.userData.asil = n; ge.setDrawRange(0, n); o.onBeforeShadow = function () { ge.setDrawRange(n, u.length); }; o.onAfterShadow = function () { ge.setDrawRange(0, n); }; });
    k.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { hazirla(m, { deri: 1 }); }); });
    T = canli(c, k, (kl || gl).animations, 'trex', [0, 3.2, -0.6, 7.5]); T.cok = T.cokH = T.egP = T.sel = T.faz = 0; T.ust = []; for (var p = T.K.kalca.parent; p && p !== T.g; p = p.parent) T.ust.unshift(p); T.g.updateMatrixWorld(true);
    ['L', 'R'].forEach(function (s) { var b = { u: T.K['uyluk_' + s], b: T.K['baldir_' + s], t: T.K['tarak_' + s], a: T.K['ayak_' + s], dy: 0 }; b.l1 = b.u.getWorldPosition(v0).distanceTo(b.b.getWorldPosition(v1)); b.l2 = b.b.getWorldPosition(v0).distanceTo(b.t.getWorldPosition(v1)); bacak.push(b); });
    ceneQ.copy(T.K.cene.quaternion); klipOku(T, 'sevgi_dur', 0.1, 'cene', ceneQ); if (T.klip.egil_bak) ['kapak_L', 'kapak_R'].forEach(function (n, i) { klipOku(T, 'egil_bak', 0.2, n, qA); klipOku(T, 'egil_bak', 0.285, n, qB); kapakQ[i].copy(qA).invert().multiply(qB); });
    k.traverse(function (o) { if (!o.isMesh || !/goz/.test(o.material.name)) return; var u = o.geometry.attributes.uv; for (var i = 0; i < u.count; i++) { var x = u.getX(i) - 0.5, y = u.getY(i) - 0.5, r = Math.sqrt(x * x + y * y); if (r > 0.17) continue; var t = kar(1 / 1.28, 1, yum(0.07, 0.165, r)); u.setXY(i, 0.5 + x * t, 0.5 + y * t); } u.needsUpdate = true; }); // iri göz bebeği
    DL.anne = T;
  }
  function dunyaDon(b, R) { b.parent.getWorldQuaternion(qA); q3.copy(qA).invert().multiply(R).multiply(qA); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); }
  function trexAyak(b, dt) {
    b.t.getWorldPosition(v3); b.a.getWorldPosition(v5); v4.copy(v5).applyMatrix4(ters); v4.y = 0; v4.applyMatrix4(T.g.matrixWorld); b.dy = yak(b.dy, kis(yer(v5.x, v5.z) - v4.y, -0.75, 0.95 + T.cok), 22, dt); if (Math.abs(b.dy) < 0.004) return;
    b.t.getWorldQuaternion(qB); b.u.getWorldPosition(v0); b.b.getWorldPosition(v1); v2.copy(v3); v3.y += b.dy; var l1 = b.l1, l2 = b.l2, L = kis(v0.distanceTo(v3), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.995), c0 = v0.distanceTo(v2); vn.copy(v1).sub(v0).cross(v4.copy(v2).sub(v1)); if (vn.lengthSq() < 1e-6) return; vn.normalize();
    q0.setFromAxisAngle(vn, Math.acos(kis((l1 * l1 + l2 * l2 - c0 * c0) / (2 * l1 * l2), -1, 1)) - Math.acos(kis((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1))); dunyaDon(b.b, q0); b.t.getWorldPosition(v2); q0.setFromUnitVectors(v2.sub(v0).normalize(), v4.copy(v3).sub(v0).normalize()); dunyaDon(b.u, q0);
    b.b.getWorldQuaternion(qA); b.t.quaternion.copy(qA.invert()).multiply(qB); b.t.updateMatrixWorld(true);
  }
  var kF = V(), kU = V(0, 1, 0), kG = [V(), V()], kI = V(), kP = Q();
  function trexCiz(dt) {
    var C = T, i, b, s = D.t, g = C.g, sx = sin(C.yon), sz = cos(C.yon), ve = C.veS = yak(C.veS || 0, C.hiz + Math.abs(C.om) * 1.1, 7, dt), once = C.faz, wk = yum(3.1, 5.2, ve), boy = kar(kar(2.4, 3.4, yum(0.3, 2, ve)), 6.4, wk); C.faz += ve * dt / boy; var wb = 1 - yum(0.12, 0.9, ve), f = C.faz - Math.floor(C.faz);
    C.y = yak(C.y, (yer(C.x + sx * 2.2, C.z + sz * 2.2) + yer(C.x - sx * 2.2, C.z - sz * 2.2) + 2 * yer(C.x, C.z)) / 4, 12, dt); C.cok = yak(C.cok, C.cokH, 1.6, dt); C.egP = C.cok * 0.13;
    g.position.set(C.x, C.y - C.cok, C.z); g.rotation.set(C.egP, C.yon, 0); sifirH(C); C.kukT = (C.kukT === undefined ? 9 : C.kukT) + dt * 1.2; var kk = C.klip.kukre, kw = kk && C.kukT < kk.sure * 0.95 ? 1 : 0;
    ek(C, 'bekle', wb * (1 - kw)); ek(C, 'yuru', (1 - wb) * (1 - wk)); ek(C, 'kos', (1 - wb) * wk); if (kw) kk.h = wb; if (C.klip.yuru) { C.klip.yuru.hiz = 0; C.klip.yuru.t = f * C.klip.yuru.sure; C.klip.kos.hiz = 0; C.klip.kos.t = f * C.klip.kos.sure; } if (kk) { kk.hiz = 0; kk.t = Math.min(C.kukT, kk.sure * 0.98); kk.dongu = false; } C.klip.bekle.hiz = 1 - 0.55 * C.uyu; karistir(C, dt, 7);
    var kkw = kk ? kk.w : 0; C.K.cene.quaternion.slerp(ceneQ, 0.9 * (1 - kkw) * (1 - 0.6 * C.uyu)); if (C.agiz > 0.01) C.K.cene.quaternion.multiply(q0.setFromAxisAngle(XE, C.agiz * 0.22 * (1 - kkw)));
    q1.identity(); for (i = 0; i < C.ust.length; i++) q1.multiply(C.ust[i].quaternion); q1.multiply(C.K.kalca.quaternion); q2.copy(q1); var acc = 0, by = C.bakY * (1 - C.uyu), bp = C.bakP * (1 - C.uyu) + 0.62 * C.uyu + 0.03 * sin(s * 1.1) * C.uyu;
    for (i = 0; i < 5; i++) { b = C.K[ON[i]]; var yw = by * PAY[i] + 0.15 * C.uyu * (i > 1 ? 1 : 0), pt = bp * PAYP[i]; acc += yw; q0.setFromAxisAngle(YE, yw); if (pt) q0.premultiply(qe.setFromAxisAngle(v0.set(cos(acc), 0, -sin(acc)), pt)); eksenDon(b, q2, q0); q2.multiply(b.quaternion); }
    q2.copy(q1); for (i = 1; i < 7; i++) { b = C.K['kuyruk' + i]; q0.setFromAxisAngle(YE, C.sel * sin(s * 5 - i * 0.7) * 0.10 + 0.13 * C.uyu); q0.multiply(qe.setFromAxisAngle(XE, -0.085 * C.cok * (i < 5 ? 1 : -1))); eksenDon(b, q2, q0); q2.multiply(b.quaternion); }
    if (C.kol > 0.01) for (i = 0; i < 2; i++) { b = C.K[i ? 'kol_R' : 'kol_L']; var ka = s * 9 + i * 0.6; b.quaternion.multiply(q0.setFromAxisAngle(XE, (-0.5 + sin(ka) * 0.55) * C.kol)).multiply(qe.setFromAxisAngle(vn.set(0, 0, 1), (i ? -1 : 1) * (0.3 + 0.3 * cos(ka)) * C.kol)); }
    var kir = kirpAdim(C, dt); for (i = 0; i < 2; i++) C.K[i ? 'kapak_R' : 'kapak_L'].quaternion.multiply(q0.identity().slerp(kapakQ[i], kir)); g.updateMatrixWorld(true);
    /* kapaklar biraz daha açık, iç uçları azıcık kalkık: gözleri mutlu */
    C.K.burun.getWorldPosition(kF); C.K.bas.getWorldPosition(v0); kF.sub(v0); kF.y = 0; kF.normalize(); C.K.goz_L.getWorldPosition(kG[0]); C.K.goz_R.getWorldPosition(kG[1]);
    for (i = 0; i < 2; i++) { kI.copy(kG[1 - i]).sub(kG[i]).normalize(); var yn = kI.crossVectors(kF, kI).dot(kU) > 0 ? 1 : -1; b = C.K[i ? 'kapak_R' : 'kapak_L']; b.parent.getWorldQuaternion(kP).invert(); kI.copy(kF).applyQuaternion(kP); b.quaternion.premultiply(q0.setFromAxisAngle(kI, yn * 0.10 * (1 - C.uyu))); if (C.kirpT < 0 && C.uyu < 0.3) b.quaternion.multiply(q0.identity().slerp(kapakQ[i], 0.44).invert()); b.updateMatrixWorld(true); }
    ters.copy(g.matrixWorld).invert(); trexAyak(bacak[0], dt); trexAyak(bacak[1], dt);
    if (ve > 0.5 && Math.floor(C.faz * 2) !== Math.floor(once * 2)) { b = bacak[Math.floor(C.faz * 2) & 1]; b.a.getWorldPosition(v0); olay('dostAdim', { ad: 'anne', x: v0.x, y: yer(v0.x, v0.z), z: v0.z, guc: kis(0.3 + ve * 0.08, 0.3, 0.9), su: false }); }
  }
  /* yürüyüş: hedefe dön ve git; varınca hedef yönüne dön */
  function yuru(C, h, v, dt, don) { var dx = h.x - C.x, dz = h.z - C.z, u = Math.hypot(dx, dz), a; if (u < 0.3) { C.hiz = yak(C.hiz, 0, 6, dt); a = fark(C.yon, h.yon); C.om = yak(C.om, kis(a * 2.2, -don * 0.7, don * 0.7), 5, dt); } else { a = fark(C.yon, Math.atan2(dx, dz)); C.hiz += kis(v * kis(u / 2.5, 0.14, 1) * kis(1.2 - Math.abs(a) / 1.6, 0.15, 1) - C.hiz, -8 * dt, 5 * dt); C.om = yak(C.om, kis(a * 4, -don, don), 7, dt); } C.yon += C.om * dt; C.x += sin(C.yon) * C.hiz * dt; C.z += cos(C.yon) * C.hiz * dt; return u; }

  /* ───────────── MİNİK T. REX ───────────── */
  var N = null, BOYU = 1.15;
  async function minikKur(c) {
    var g = await DV.model('yavru'), k = await DV.model('yavru_klip'); if (!g || !k) return; var go = g.scene.getObjectByName('yavru'); if (!go) return; var tek = THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'), A0 = {};
    go.traverse(function (o) { if (o.isMesh) A0[o.material.name] = o.material; }); var t = new THREE.MeshStandardMaterial({ name: 'yavru', map: A0.yavru.map, normalMap: A0.yavru.normalMap, roughness: 0.86, metalness: 0, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.42 }); t.map.anisotropy = 4;
    t.onBeforeCompile = function (q) { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', tek).replace('#include <map_fragment>', '#include <map_fragment>\n vec2 yT = vMapUv * 512.0; float yL = max(0.0, 0.5 * log2(max(dot(dFdx(yT), dFdx(yT)), dot(dFdy(yT), dFdy(yT))))); diffuseColor.a *= 1.0 + yL * 0.35;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n { float yK = 1.0 - saturate(dot(normal, normalize(vViewPosition))); reflectedLight.indirectDiffuse *= vec3(1.26, 1.14, 0.98) * (1.0 + 1.2 * yK * yK * yK); }'); };
    var e = new THREE.MeshStandardMaterial({ name: 'yavru_goz', map: A0.yavru_goz.map, roughness: 0.7, metalness: 0, envMapIntensity: 0.25 });
    e.onBeforeCompile = function (q) { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'vec3 gN = normalize(normal); outgoingLight = outgoingLight * 0.85 + diffuseColor.rgb * (0.16 + 0.5 * smoothstep(0.30, 1.0, dot(gN, normalize(vec3(0.20, -0.62, 0.76))))) + smoothstep(0.962, 0.976, dot(gN, normalize(vec3(-0.26, 0.40, 0.88)))) * vec3(1.5, 1.47, 1.41);\n#include <opaque_fragment>'); };
    hazirla(t, { deri: 0.35 }); hazirla(e, { lekesiz: true }); N = canli(c, go, k.animations, 'minik', [0, 0.25, 0, 0.6]); N.g.scale.setScalar(BOYU);
    go.traverse(function (o) { if (!o.isMesh) return; var goz = o.material.name === 'yavru_goz'; o.material = goz ? e : t; if (goz) o.castShadow = o.receiveShadow = false; }); N.eL = V(0.7817, 0, -0.6213).normalize(); N.eR = V(0.7817, 0, 0.6213).normalize();
  }
  function minikCiz(dt) {
    var C = N, h = C.hiz / BOYU, i, s = D.t; if (h > 0.62) oyna(C, 'kos', kis(h / 1.05, 0.8, 2.2)); else if (h > 0.08) oyna(C, 'yuru', kis(h / 0.30, 0.5, 2.1)); else oyna(C, C.otur ? 'otur' : C.sevin ? 'sevin' : 'bekle', C.uyu > 0.3 ? 0.5 : 1); karistir(C, dt, 9); C.y = yer(C.x, C.z);
    var W = C.K, w = 1 - C.uyu; e0.set(C.bakP * 0.4 * w + 0.25 * C.uyu, C.bakY * 0.4 * w, 0); W.boyun.quaternion.multiply(q0.setFromEuler(e0)); e0.set(C.bakP * 0.6 * w + 0.30 * C.uyu, C.bakY * 0.6 * w + 0.3 * C.uyu, 0.10 * sin(s * 2.1) * w); W.bas.quaternion.multiply(q0.setFromEuler(e0)); for (i = 1; i < 4; i++) W['kuyruk' + i].quaternion.multiply(q0.setFromAxisAngle(YE, 0.3 * C.sel * sin(s * 13 - i * 0.8) * w));
    C.kol = yak(C.kol || 0, C.sevin ? 1 : 0, 6, dt); if (C.kol > 0.01) for (i = 0; i < 2; i++) W[i ? 'kol_R' : 'kol_L'].quaternion.multiply(q0.setFromAxisAngle(XE, (-0.9 + 0.5 * sin(s * 13 + i * 0.7)) * C.kol)); var u = kirpAdim(C, dt) * 1.88; W.kapak_L.quaternion.setFromAxisAngle(C.eL, u); W.kapak_R.quaternion.setFromAxisAngle(C.eR, u);
    C.g.position.set(C.x, C.y, C.z); C.g.rotation.set(0, C.yon, 0); C.g.updateMatrixWorld(true);
  }

  /* ───────────── PTERODAKTİL ANNE + YAVRUSU ───────────── */
  var P = null, M = null, AYAK = 1.3, BOY = ['boyun1', 'boyun2', 'boyun3', 'bas'], PAYY = [0.22, 0.24, 0.26, 0.28], KAPK = [], CIRP = ['ucus_cirp', 'havada_dur'], KAP = { t: 0, sure: 3.2, x: 0, y: 0, z: 0, m: 0, d: 0, yon: 0, yuk: 0, faz: 'tasi', kim: 'ptero' };
  async function pteroKur(c) {
    var gl = await DV.model('ptero'), kl = await DV.model('ptero_klip'); if (!gl) return; if (!DV.pc) kucult(gl.scene, 1024); gl.scene.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { hazirla(m, { deri: 1 }); }); });
    P = canli(c, gl.scene, (kl ? kl.animations : []).concat(gl.animations), 'ptero', [0, 0.3, 0.3, 6.5]); P.vx = P.vy = P.vz = P.rol = P.pit = P.amp = P.yerS = P.fz = 0; P.yerde = false; DL.ptero = P;
    ['L', 'R'].forEach(function (n) { var s = n === 'L' ? 1 : -1; KAPK.push({ o: P.K['kapak_' + n], alt: P.K['altkapak_' + n], e: V(-0.6101, 0.2755 * s, 0.7428 * s).normalize(), g: V(0.785 * s, 0.1, 0.61).normalize() }); });
    var gy = await DV.model('ptero_yavru'); if (!gy) return; if (!DV.pc) kucult(gy.scene, 512); gy.scene.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (m) { hazirla(m, { deri: 1 }); }); }); M = canli(c, gy.scene, gy.animations, 'pteroYavru', [0, 0.25, 0, 1.2]); M.vx = M.vy = M.vz = M.rol = M.pit = 0;
  }
  /* Hermite: belirli sürede belirli hızla varan yumuşak yay */
  function yay(C, x, y, z, vx, vy, vz, sure) { C.yb = { x0: C.x, y0: C.y, z0: C.z, a: C.vx, b: C.vy, c: C.vz, x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, T: sure, t: 0 }; }
  function yayAdim(C, dt) {
    var b = C.yb; if (!b) return true; b.t = Math.min(b.T, b.t + dt); var t = b.t / b.T, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B_ = (t3 - 2 * t2 + t) * b.T, c = 1 - A, d = (t3 - t2) * b.T, x = A * b.x0 + B_ * b.a + c * b.x + d * b.vx, y = A * b.y0 + B_ * b.b + c * b.y + d * b.vy, z = A * b.z0 + B_ * b.c + c * b.z + d * b.vz;
    C.ax = yak(C.ax || 0, kis(((x - C.x) / dt - C.vx) / dt, -30, 30), 10, dt); C.ay = yak(C.ay || 0, kis(((y - C.y) / dt - C.vy) / dt, -30, 30), 10, dt); C.az = yak(C.az || 0, kis(((z - C.z) / dt - C.vz) / dt, -30, 30), 10, dt); C.vx = (x - C.x) / dt; C.vy = (y - C.y) / dt; C.vz = (z - C.z) / dt;
    C.x = x; C.y = y; C.z = z; if (b.t >= b.T) { C.yb = null; return true; } return false;
  }
  function pteroCiz(dt) {
    var C = P, i, k, s = D.t, hs = Math.hypot(C.vx, C.vz), yon = C.yonH !== undefined && (C.yerde || C.yonZor) ? C.yonH : hs > 1.5 ? Math.atan2(C.vx, C.vz) : C.yon; C.om = yak(C.om, kis(fark(C.yon, yon) * 3.2, -2.4, 2.4), 6, dt); C.yon += C.om * dt;
    var sy = sin(C.yon), cy = cos(C.yon), sol = (C.ax || 0) * cy - (C.az || 0) * sy, uc = C.yerde ? 0 : 1, asili = 1 - yum(1.5, 6.5, hs), ile = C.vx * sy + C.vz * cy; C.rol = yak(C.rol, uc * kis(-Math.atan(sol / 9) - C.om * kis(hs / 14, 0, 0.6), -0.9, 0.9), 4.2, dt);
    C.pit = yak(C.pit, uc * kis(kar(-Math.atan2(C.vy, Math.max(3, Math.abs(ile))) * 0.85, -0.55, asili), -1, C.pitU === undefined ? 1.1 : C.pitU), 4.5, dt); var guc = uc * Math.max(C.kanatK || 0, kis(0.12 + ((C.ay || 0) * 0.5 + C.vy * 0.55) / 4 + asili * 0.75 + 0.3 * yum(0.35, 0.8, sin(s * 0.9)), 0, 1)); C.amp = yak(C.amp, guc, guc > C.amp ? 5 : 2.2, dt); var once = C.fz; C.fz += dt * PI * 2 * (0.95 + 0.95 * C.amp + (C.kanatK || 0) * 0.5);
    if (C.amp > 0.18 && Math.floor(once / (2 * PI) + 0.75) !== Math.floor(C.fz / (2 * PI) + 0.75)) olay('kanatCirp', { x: C.x, y: C.y, z: C.z, guc: C.amp * 0.8 });
    C.yerS = yak(C.yerS, C.yerde ? 1 : 0, 6, dt); sifirH(C); var y = C.yerS, f = C.fz / (2 * PI) + 0.05, a = yum(0.12, 0.5, C.amp); f -= Math.floor(f);
    if (C.tek && C.klip[C.tek]) { C.klip[C.tek].h = 1; C.klip[C.tek].hiz = C.tekH || 1; } else { ek(C, 'dur', y); ek(C, 'havada_dur', asili * (1 - y), 'ucus_cirp'); ek(C, 'ucus_cirp', (1 - y) * (1 - asili) * a); ek(C, 'ucus_suz', (1 - y) * (1 - asili) * (1 - a)); }
    for (i = 0; i < 2; i++) { k = C.klip[CIRP[i]]; if (k) { k.hiz = 0; k.t = f * k.sure; } } karistir(C, dt, C.gir || 6);
    var w = 1 - C.uyu; for (i = 0; i < 4; i++) { k = C.K[BOY[i]]; if (!k) continue; e0.set(C.bakP * PAYY[i] * w, C.bakY * PAYY[i] * w, i === 3 ? 0.12 * sin(s * 1.1) * w * y : 0); k.quaternion.premultiply(q0.setFromEuler(e0)); }
    if (C.K.cene) C.K.cene.rotation.x = Math.max(C.K.cene.rotation.x, kar(-0.157, 0.419, C.agiz || 0));
    var kir = kirpAdim(C, dt); for (i = 0; i < 2; i++) { k = KAPK[i]; if (!k.o) continue; var kq = k.o.quaternion, ka = 2 * Math.atan2(kq.x * k.e.x + kq.y * k.e.y + kq.z * k.e.z, kq.w); if (w > 0.01) { kq.premultiply(q0.setFromAxisAngle(k.e, (Math.max(ka, -0.4) - ka + 0.36) * w)); kq.premultiply(q0.setFromAxisAngle(k.g, (i ? 1 : -1) * 0.62 * w)); } if (kir > 0.04) { q0.setFromAxisAngle(k.e, -1.222); kq.slerp(q0, kir); if (k.alt) { q0.setFromAxisAngle(k.e, 0.593); k.alt.quaternion.slerp(q0, kir); } } }
    C.g.position.set(C.x, C.y + (C.kald || 0) + uc * C.amp * 0.16 * cos(C.fz), C.z); C.g.rotation.set(C.pit, C.yon, C.rol); C.g.updateMatrixWorld(true);
    var ek_ = 0; if (C.yerde && C.K.pence_L && C.K.pence_R) { C.K.pence_L.getWorldPosition(v0); C.K.pence_R.getWorldPosition(v1); ek_ = Math.max(0, Math.max(yer(v0.x, v0.z) - v0.y, yer(v1.x, v1.z) - v1.y) + 0.10 + (C.kald || 0)); } // sevinirken pençeleri toprağa girmez
    var fk_ = ek_ - (C.kald || 0); C.kald = C.yerde ? (dt < 0.005 ? ek_ : yak(C.kald || 0, ek_, 12, dt)) : yak(C.kald || 0, 0, 6, dt); if (C.yerde && fk_ > 0.12) { C.g.position.y += C.kald - (ek_ - fk_); C.g.updateMatrixWorld(true); }
  }
  /* Feza'yı taşırken: bacaklar aşağı uzanır, gövde Feza'nın başının üstünde kalır; pençeler iki omuzdan tutar */
  var qu = new THREE.Quaternion(), qv = new THREE.Quaternion(), qw = new THREE.Quaternion(), YU = new THREE.Vector3(0, 1, 0), TASB = [['bacak1_', 0.1, 0.02], ['bacak2_', 0.3, 0.16], ['ayak_', 0.25, 0.1], ['pence_', 0.55, 0.1]], TASU = {};
  function tasiBacak(C, w) {
    if (w < 0.004) { if (TASU.a) { TASU.a = 0; for (var n in TASU) if (n !== 'a') C.K[n].position.copy(TASU[n]); } return; } TASU.a = 1;
    for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 4; i++) { var ad = TASB[i][0] + (s > 0 ? 'L' : 'R'), b = C.K[ad]; if (!b) return; if (i === 1 || i === 2) { if (!TASU[ad]) TASU[ad] = b.position.clone(); b.position.copy(TASU[ad]).multiplyScalar(1 + 0.42 * w); /* bacak uzanır: baş karnın altında kalır */ } b.parent.getWorldQuaternion(qu).invert(); e0.set(TASB[i][1], 0, -s * TASB[i][2]); qv.setFromAxisAngle(YU, C.yon).multiply(qw.setFromEuler(e0)); b.quaternion.slerp(qu.multiply(qv), w); b.updateMatrixWorld(true); }
  }
  /* kanat ucu toprağa inmez: gerektiği kadar omuzdan yukarı kalkar */
  function kanatYer(C) {
    for (var s = -1; s <= 1; s += 2) { var a = s > 0 ? 'L' : 'R', k1 = C.K['kanat1_' + a], k3 = C.K['kanat3_' + a], k4 = C.K['kanat4_' + a]; if (!k1 || !k4) return;
      for (var n = 0; n < 3; n++) { k1.getWorldPosition(v0); var ek = 0, i, L; for (i = 0; i < 3; i++) { if (i === 2) k3.getWorldPosition(v1); else k4.localToWorld(v1.set(i ? s * 1.35 : 0, 0, i ? -0.35 : 0)); L = Math.max(0.9, Math.hypot(v1.x - v0.x, v1.z - v0.z)); ek = Math.max(ek, (yer(v1.x, v1.z) + 0.38 - v1.y) / L); } if (ek < 0.004) break;
        v1.set(sin(C.yon), 0, cos(C.yon)); k1.parent.getWorldQuaternion(qu); qv.setFromAxisAngle(v1, s * Math.min(0.8, Math.atan(ek))); qw.copy(qu).invert().multiply(qv).multiply(qu); k1.quaternion.premultiply(qw); k1.updateMatrixWorld(true); } }
  }
  function mCiz(dt) { // yavru pterodaktil
    var C = M, hs = Math.hypot(C.vx, C.vz), yon = C.yonH !== undefined && (C.yerde || hs < 2) ? C.yonH : hs > 0.6 ? Math.atan2(C.vx, C.vz) : C.yon; C.om = yak(C.om, kis(fark(C.yon, yon) * 5, -4, 4), 8, dt); C.yon += C.om * dt;
    oyna(C, C.yerde ? C.uyu > 0.05 ? 'uyu' : C.sevin ? 'sevin' : 'dur' : 'ucus', C.yerde ? 1 : 1.1); karistir(C, dt, 9); C.pit = yak(C.pit, C.yerde ? 0 : kis(-C.vy * 0.06, -0.4, 0.5), 5, dt); C.rol = yak(C.rol, C.yerde ? 0 : kis(-C.om * 0.25, -0.5, 0.5), 5, dt); C.sal = yak(C.sal || 0, C.yerde ? 0 : 1, 5, dt);
    C.g.position.set(C.x, C.y + C.sal * 0.10 * sin(D.t * 9), C.z); C.g.rotation.set(C.pit, C.yon, C.rol); C.g.updateMatrixWorld(true);
  }

  /* ── ptero_birak ── */
  var BR = { tut: 0, t: -1, faz: 'yok', fx: 0, fy: 0, fz: 0, kay: V(), bitti: false }, ASK = 2.07, IND = 3.3;
  function birakBasla(v) {
    if (!P) { olay('sahneBitti', { ad: 'ptero_birak' }); return; } var f = v.feza || {}, m = f.m !== undefined ? f.m : f.z !== undefined ? -f.z : Math.max(4, D.oyuncu.m), d = f.d !== undefined ? f.d : f.x !== undefined ? f.x - Y.egri(m) : 0; AL.faz = 'yok'; gizle();
    BR.fx = Y.egri(m) + d; BR.fz = -m; BR.fy = yer(BR.fx, BR.fz); BR.t = 0; BR.faz = 'getir'; BR.bitti = false; BR.kay.set(0, 0, 0); P.yerde = false; P.tek = null; P.uyu = 0; P.yonZor = false; P.yonH = undefined; P.bakY = P.bakP = 0; P.gir = 6;
    P.x = BR.fx - 13; P.z = BR.fz + 30; P.y = BR.fy + 17; P.vx = 6; P.vy = -3; P.vz = -15; P.ax = P.ay = P.az = 0; P.yon = Math.atan2(P.vx, P.vz); P.rol = P.pit = P.om = 0; P.amp = 0.4; yay(P, BR.fx, BR.fy + ASK, BR.fz, 0, -0.7, -1.2, IND); goster(P, true); P.kanatK = 0.25; kapYaz(); D.kap = KAP; ses('ptero', 'cagir', P);
  }
  function kapYaz() { KAP.t = BR.t; KAP.sure = IND; KAP.x = P.x; KAP.z = P.z; KAP.m = -P.z; KAP.d = P.x - Y.egri(KAP.m); KAP.yon = P.yon; KAP.y = Math.max(P.y - ASK, yer(P.x, P.z)); KAP.yuk = KAP.y - yer(P.x, P.z); KAP.faz = BR.t > IND - 0.3 ? 'birak' : 'tasi'; }
  function pteroBak(x, y, z, g, dt) { bakis(P, x, y, z, g, 1.6, 0.9, dt, 4); }
  function birakAdim(dt) {
    var t, o = D.oyuncu, f = BR.faz; if (f === 'yok') return; BR.t += dt; t = BR.t; P.agiz = yak(P.agiz || 0, 0.1, 5, dt);
    P.pitU = f === 'getir' ? -0.05 : f === 'kon' ? 0.08 : undefined; if (f === 'getir') { P.kanatK = kar(0.2, 1, yum(1.2, 2.6, t)); pteroBak(P.x + P.vx, P.y - 6, P.z + P.vz, 0.6, dt); if (yayAdim(P, dt)) { D.kap = null; BR.faz = 'kon'; BR.t = 0; var kx = BR.fx - 5.2, kz = BR.fz - 5.9; P.vy = 2.6; yay(P, kx, yer(kx, kz) + AYAK, kz, 0, -0.9, 0, 1.9); /* önce yükselip ileri süzülür, sonra döner */ olay('sahneAdim', { ad: 'ptero_birak', faz: 'birakti' }); } else { kapYaz(); D.kap = KAP; } }
    else if (f === 'kon') { if (t > 0.55) { P.yonZor = true; P.yonH = Math.atan2(BR.fx - P.x, BR.fz - P.z); } P.kanatK = 0.9; pteroBak(o.x, kar(P.y + 0.9, o.y + 0.9, yum(1.2, 1.9, t)), o.z, 0.7, dt); if (yayAdim(P, dt)) { P.yerde = true; P.vx = P.vy = P.vz = P.ax = P.ay = P.az = 0; BR.faz = 'veda'; BR.t = 0; ses('ptero', 'mirilti', P); } }
    else if (f === 'veda') { P.kanatK = 0; P.yonH = Math.atan2(o.x - P.x, o.z - P.z); pteroBak(o.x, o.y + 0.9, o.z, 0.9, dt); P.tek = t > 0.25 && t < 2.1 ? 'sevin' : null; P.tekH = 1.1; P.gir = 7; P.agiz = yak(P.agiz, t > 0.4 && t < 1 ? 0.6 : 0.1, 9, dt); if (t > 0.9 && !BR.bitti) { BR.bitti = true; olay('sahneBitti', { ad: 'ptero_birak', kim: 'ptero' }); }
      if (t > 2.25) { BR.faz = 'git'; BR.t = 0; P.yerde = false; P.tek = null; P.yonZor = false; P.yonH = undefined; P.kanatK = 1; P.vy = 2.5; yay(P, P.x - 16, P.y + 11, P.z + 4, -9, 4.5, 7, 2.8); ses('ptero', 'cagir', P); } }
    else if (f === 'git') { P.kanatK = kar(1, 0.3, yum(1.5, 4, t)); P.bakY = yak(P.bakY, 0, 2, dt); P.bakP = yak(P.bakP, 0, 2, dt); if (P.yb) yayAdim(P, dt); else { P.vx = yak(P.vx, -10, 0.6, dt); P.vy = yak(P.vy, 3.2, 0.6, dt); P.vz = yak(P.vz, 13, 0.5, dt); P.ax = P.ay = P.az = 0; P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt; } if (t > 3 && !kadrajda(P.x, P.y, P.z, 7) || t > 20) { goster(P, false); BR.faz = 'yok'; return; } }
    pteroCiz(dt);
    /* pençe çantanın sapında */
    BR.tut = BR.faz === 'getir' ? 1 : yak(BR.tut, 0, 5, dt); tasiBacak(P, BR.tut);
    if (BR.faz === 'getir' && P.K.pence_L) { P.K.pence_L.getWorldPosition(v0); P.K.pence_R.getWorldPosition(v1); v0.add(v1).multiplyScalar(0.5); v1.set(KAP.x + sin(KAP.yon) * 0.04, KAP.y + 0.72, KAP.z + cos(KAP.yon) * 0.04).sub(v0); BR.kay.copy(v1); } else BR.kay.multiplyScalar(Math.exp(-3 * dt)); if (BR.kay.lengthSq() > 1e-6) { P.g.position.add(BR.kay); P.g.updateMatrixWorld(true); } if (P.y - BR.fy < 5) kanatYer(P);
  }

  /* ── aileler ── krater kenarında: solda T. rexler, sağda pterodaktiller; hepsi ağza (KRATER) bakar */
  var KRM = Y.KRATER ? Y.KRATER.m : 884, KRX = Y.egri(KRM), AL = { faz: 'yok', t: 0, uyku: -1, bitti: false };
  function yerH(m, d) { var x = Y.egri(m) + d, z = -m; return { x: x, z: z, y: yer(x, z), yon: Math.atan2(KRX - x, -KRM - z) }; }
  var HT = yerH(845, -5), HN = yerH(838.6, -2.7), HP = yerH(843.5, 10), HM = yerH(838.4, 3), ARA = yerH(836, -11.5), ARN = yerH(840.4, -8.0); /* ARN: minik T. rex yoldaki taşın yanından geçer */
  function gizle() { goster(T, false); goster(N, false); goster(M, false); if (BR.faz === 'yok') goster(P, false); }
  function yerVer(H, a, kam) { // kam: yüzü senaryonun verdiği noktaya (kameraya); yoksa kratere
    if (a && (a.x !== undefined || a.m !== undefined)) { var m = a.m !== undefined ? a.m : -a.z, d = a.d !== undefined ? a.d : a.x - Y.egri(m), h = yerH(m, d); H.x = h.x; H.z = h.z; H.y = h.y; H.yon = h.yon; } H.yon = kam ? a && a.bakX !== undefined ? Math.atan2(a.bakX - H.x, a.bakZ - H.z) : Math.atan2(Y.egri(828) - H.x, -828 - H.z) : Math.atan2(KRX - H.x, -KRM - H.z);
  }
  var KN = { m: 840.2, d: -2.8 }, KM = { m: 838.4, d: 2.8 }, KP = { m: 844, d: 10.4 }, KPA = { m: 849, d: 13.6 }; /* KPA: patlamada anne pterodaktil babanın sağında; sağdan gelir, kimsenin arkasından geçmez */ // KP: patlamada yavru pterodaktil annesinin yanında
  function yerler(v, kam) { yerVer(HT, v.anne, kam); if (kam) { HT.x -= 2.6; HT.y = yer(HT.x, HT.z); HT.yon += 0.5; } /* yarı yandan: gülüşü ve boyu görünür, Feza'dan yana; başı Feza'nın üstüne binmez */ yerVer(HN, !kam && v.trexYavru || KN, kam); yerVer(HP, kam ? v.ptero : KPA, kam); if (kam) { HP.x += 0.6; HP.z -= 1.6; HP.y = yer(HP.x, HP.z); } /* son karede kenarda kesilmesin */  yerVer(HM, !kam ? KP : KM, kam); /* minikler son karede kenarda kesilmesin, çiçeklerin arasında kalmasın */ if (P) P.yonH = P.yerde ? HP.yon : P.yonH; if (M) M.yonH = M.yerde ? HM.yon : M.yonH; AL.kam = kam; }
  function hepYerles() { // kesmeyle: herkes yerinde
    if (T) { T.x = HT.x; T.z = HT.z; T.y = HT.y; T.yon = HT.yon; T.hiz = T.om = 0; T.vard = T.ara = true; T.kuk = 1; goster(T, true); } if (N) { N.x = HN.x; N.z = HN.z; N.yon = HN.yon; N.hiz = N.om = 0; N.vard = N.ara = true; goster(N, true); }
    if (P) { P.yb = null; kon(P, HP, AYAK); P.yon = HP.yon; P.yerS = 1; P.pit = P.rol = 0; P.kanatK = 0; goster(P, true); } if (M) { M.yb = null; kon(M, HM, 0); M.yon = HM.yon; M.pit = M.rol = 0; goster(M, true); }
  }
  function ailelerBasla(v) {
    if (AL.faz !== 'yok') return; AL.faz = 'gel'; AL.t = 0; AL.uyku = -1; AL.bitti = false; if (BR.faz !== 'yok') { BR.faz = 'yok'; D.kap = null; }
    var hizli = v && v.ad !== 'patlama', geri = hizli ? 24 : 34, i, h; // kadraj dışından başla: gerekirse daha geriden
    if (T) { for (i = 0; i < 4; i++) { h = yerH(838 - geri, -11.5); if (!kadrajda(h.x, h.y + 3, h.z, 6)) break; geri += 5; } T.x = h.x; T.z = h.z; T.y = h.y; T.yon = Y.yon(838 - geri); T.hiz = 3.4; T.uyu = T.cok = T.cokH = T.om = 0; T.sel = 0.4; T.kukT = 9; T.kuk = 0; T.vard = T.ara = false; goster(T, true); }
    if (N) { h = yerH(838 - geri + 3.6, -8.8); N.x = h.x; N.z = h.z; N.y = h.y; N.yon = Y.yon(838 - geri); N.hiz = 2; N.uyu = N.om = 0; N.sel = 1; N.sevin = N.otur = N.vard = N.ara = false; goster(N, true); }
    if (P) { P.yerde = false; P.tek = null; P.uyu = 0; P.yonZor = false; P.yonH = undefined; P.kanatK = 0.3; P.agiz = 0; P.x = HP.x + 34; P.y = HP.y + 8; P.z = HP.z + 5; P.vx = -8; P.vy = -1.4; P.vz = -1; P.ax = P.ay = P.az = P.om = 0; P.yon = Math.atan2(-8, -1); P.gir = 5; yay(P, HP.x, HP.y + AYAK, HP.z, -0.8, -0.7, -0.4, hizli ? 5.2 : 6.6); /* sağdan, alçaktan süzülür: yanardağın yüzünün önünden geçmez */ goster(P, true); }
    if (M) { M.yerde = false; M.uyu = M.om = 0; M.sevin = false; M.yonH = undefined; M.x = HP.x + 38; M.y = HP.y + 8.5; M.z = HP.z + 8; M.vx = -7; M.vy = -1.2; M.vz = -1; M.yon = Math.atan2(-8, -1); yay(M, HM.x, HM.y, HM.z, -0.5, -0.7, -0.3, hizli ? 5.8 : 7.4); goster(M, true); }
  }
  function kon(C, H, ay) { C.yerde = true; C.x = H.x; C.y = H.y + ay; C.z = H.z; C.vx = C.vy = C.vz = C.ax = C.ay = C.az = 0; C.yonH = H.yon; }
  function uykuK(g) { return AL.uyku < g ? 0 : yum(g, g + 2.6, AL.uyku); }
  function izle(C, g, bas, dt) { // patlarken gökteki ışıklara, arada Feza'ya; sonda kameraya
    var o = D.oyuncu, s = D.t, f = (s * 0.13 + g) % 1, k = DV.ctx.kamera.position; if (f > (C === T && AL.kam ? 0.3 : 0.72)) bakis(C, o.x, o.y + 0.9, o.z, 0.9, 1.3, bas, dt, 2.2); else if (AL.kam) bakis(C, k.x, k.y, k.z, 0.9, 1.2, bas, dt, 2.2); else bakis(C, KRX, 96 + 4 * sin(s * 0.5 + g * 7), -KRM, 0.85, 1.2, bas, dt, 2.2); }
  function ailelerAdim(dt) {
    if (AL.faz === 'yok') return; AL.t += dt; var t = AL.t, u, uy = AL.uyku >= 0 ? (AL.uyku += dt) : -1, s = D.t, cs;
    if (T) { u = yuru(T, T.ara ? HT : ARA, 4.6, dt, 1.4); if (!T.ara) { if (u < 3) T.ara = true; } else if (u < 0.6) T.vard = true; T.uyu = uykuK(1.4); T.cokH = uy > 0.9 ? 1.45 : 0; T.sel = kar(0.7, 0, T.uyu); cs = T.vard && uy < 0 && (s * 0.21) % 1 < 0.35; T.kol = yak(T.kol || 0, cs ? 1 : 0, 5, dt); T.agiz = yak(T.agiz || 0, cs ? 1 : (T.vard ? 0.6 : 0.3) * (1 - T.uyu), 5, dt);
      if (T.vard && uy < 0 && !T.kuk) { T.kuk = 1; T.kukT = 0; ses('anne', 'kukre', T); } if (T.vard) izle(T, 0.1, 4.6, dt); else bakis(T, T.x + sin(T.yon) * 9, T.y + 4.2, T.z + cos(T.yon) * 9, 1, 1, 4.6, dt); trexCiz(dt); }
    if (N) { u = yuru(N, N.ara ? HN : ARN, 4.6, dt, 5); if (!N.ara) { if (u < 1.2) N.ara = true; } else if (u < 0.35) N.vard = true; N.uyu = uykuK(0.6); N.otur = uy > 0.3; N.sevin = N.vard && uy < 0 && (s % 3.1) < 1.7; if (N.sevin && s > N.ses) { N.ses = s + 3.2; ses('minik', 'sevin', N); } if (N.vard) izle(N, 0.55, 0.45, dt); else N.bakY = yak(N.bakY, 0, 4, dt); minikCiz(dt); }
    if (P) { if (!P.yerde) { u = P.yb ? P.yb.t / P.yb.T : 1; P.kanatK = kar(0.2, 1, yum(0.55, 0.85, u)); if (u > 0.72) { P.yonZor = true; P.yonH = HP.yon; } if (yayAdim(P, dt)) { kon(P, HP, AYAK); P.kanatK = 0; ses('ptero', 'mirilti', P); } P.bakY = yak(P.bakY, 0, 3, dt); } else { P.uyu = uykuK(1.0); cs = uy < 0 && (s * 0.17 + 0.4) % 1 < 0.3; P.tek = uy > 0.8 ? 'uyu' : cs ? 'sevin' : null; P.tekH = 1; P.gir = uy > 0 ? 1.4 : 5; P.agiz = yak(P.agiz || 0, cs ? 0.5 : 0.08 * (1 - P.uyu), 5, dt); izle(P, 0.35, 0.9, dt); } pteroCiz(dt); }
    if (M) { if (!M.yerde) { if (yayAdim(M, dt)) { kon(M, HM, 0); ses('pteroYavru', 'cik', M); } } else { M.uyu = uykuK(0.3); M.sevin = uy < 0 && (s % 2.7) < 1.5; if (M.sevin && s > M.ses) { M.ses = s + 3.7; ses('pteroYavru', 'sevin', M); } } mCiz(dt); }
    if (!AL.bitti && (t > 9 || (!T || T.vard) && (!P || P.yerde) && (!M || M.yerde))) { AL.bitti = true; olay('sahneBitti', { ad: 'aileler', kim: 'dostlar' }); }
  }
  function uyku() { if (AL.faz !== 'yok' && AL.uyku < 0) AL.uyku = 0; }

  /* ───────────── Katı kapsüller (baba stego.js'te) ───────────── */
  function kk(yaz, a, b, r, ya, yb) { if (!a || !b) return; a.getWorldPosition(v0); b.getWorldPosition(v1); yaz(v0.x, v0.y + (ya || 0), v0.z, v1.x, v1.y + (yb || 0), v1.z, r); }
  if (DV.kati && DV.kati.canli) DV.kati.canli('aile', function (yaz) {
    if (T && T.gor) { var W = T.K; kk(yaz, W.kalca, W.govde2, 0.95, -0.55, -0.6); kk(yaz, W.govde2, W.boyun2, 0.72, -0.4, -0.2); kk(yaz, W.bas, W.burun, 0.5, 0.1, -0.1); kk(yaz, W.kuyruk1, W.kuyruk3, 0.6, -0.4, -0.2); kk(yaz, W.kuyruk3, W.kuyruk6, 0.3); for (var i = 0; i < 2; i++) { kk(yaz, bacak[i].b, bacak[i].t, 0.28); kk(yaz, bacak[i].t, bacak[i].a, 0.26); } }
    if (N && N.gor) yaz(N.x, N.y + 0.25, N.z, N.x, N.y + 0.45, N.z, 0.2); if (P && P.gor && P.yerde) kk(yaz, P.K.govde, P.K.gogus, 0.45); if (M && M.gor && M.yerde) yaz(M.x, M.y + 0.2, M.z, M.x, M.y + 0.4, M.z, 0.2);
  });

  /* ───────────── Ortak ───────────── */
  function istek(v) { if (v.ad === 'baba') babaFaz(v.faz); }
  DV.on('binekIstek', istek);
  DV.on('sahneIstek', function (v) {
    if (v.ad === 'ptero_birak') birakBasla(v); else if (v.ad === 'patlama' || v.ad === 'aileler' || v.ad === 'son3') {
      var once = AL.faz !== 'yok'; yerler(v, v.ad !== 'patlama'); if (!once) ailelerBasla(v); if (v.ad === 'aileler' && AL.bitti) olay('sahneBitti', { ad: 'aileler', kim: 'dostlar' }); if (v.ad === 'son3') { DL.sonT = 0; } if (v.ad !== 'patlama' && (v.isin || !once)) { hepYerles(); ailelerAdim(1e-3); }
    }
  });
  DV.on('uykuVakti', uyku); DV.on('yikil', function (v) { if (B.aktif && B.faz === 'ust') savur(v.yan || (v.x > B.x ? 1 : -1)); }); // taşlar yetişince kuyruğuyla dağıtır
  function birakHep(v) { if (v && v.kurtarma) return; DL.binek = null; B.aktif = false; B.faz = 'yok'; BR.faz = 'yok'; if (D.kap === KAP) D.kap = null; AL.faz = 'yok'; AL.uyku = -1; DL.sonT = -1; gizle(); }
  DV.on('sifirla', birakHep); DV.on('isinla', birakHep);
  DV.on('an', function (v) { if (!v || !v.id) return; if (v.id === 'baslik') birakHep(); else if (B.aktif && v.id !== 'kor' && v.id !== 'sirt' && v.id !== 'zirve3') babaFaz('bitti'); });
  var dokT = -9; DV.on('binekDokun', function (v) { if (v.ad !== 'baba' || !B.aktif || B.faz !== 'ust' || D.t - dokT < 2) return; dokT = D.t; ses('baba', 'mutlu', B); olay('plakaRenk', { guc: 1 }); }); // dokununca plakaları renklenir, mırıldar
  DL.sonT = -1;
  function sur(dt) {
    if (dt <= 0 || surdu === D.t) return; surdu = D.t; if (B.aktif) DV.dene('dostlar3:baba', function () { babaSur(dt); }); if (P && BR.faz !== 'yok') DV.dene('dostlar3:birak', function () { birakAdim(dt); });
    if (DL.sonT >= 0) { DL.sonT += dt; if (DL.sonT > 6) { DL.sonT = -1; uyku(); } } if (AL.faz !== 'yok') DV.dene('dostlar3:aileler', function () { ailelerAdim(dt); });
  }
  DV.modul('dostlar', { kur: async function (c) { await trexKur(c); await minikKur(c); await pteroKur(c); }, guncelle: function (dt) { sur(dt); } });
})();
