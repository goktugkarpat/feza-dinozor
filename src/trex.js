/* T. rex: davranış, kovalama yönetmeni, yürüyüş ve gövde hareketi. Sahibi: trex_zeka.
   1) RAY: ağaçların arasından geçen esnek rota  2) GÖVDE: klipler + kıvrım + bakış + ayak oturtma  3) AKIL: hal makinesi
   durum.trex: x,y,z,m,d,yon,hiz,hal,mesafe (kök-kök; burun 5 m önde),tehdit 0..1,bas (Vector3), bakiyor (gizlilikte Feza'ya bakıyor), gordu 0..1
   DV.trex: goz(v) burun(v) bas(v) dünya yeri, kemik(ad), yerlestir(m,d,yon), oyna(klip,{ust,dongu,bekle,hiz}), birak(), rayX(m) */
(function () {
  'use strict';
  var Y = DV.yol, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, D = DV.durum, T = D.trex;
  var tohum = DV.ayar.sessiz ? +(/[?&]tohum=(\d+)/.exec(location.search) || [0, 0])[1] : Date.now() % 997, rnd = DV.rasgele(7 + tohum); // her oynayışta başka sırada şaka ve kemik oyunu; testler (sessiz) hep aynı
  var EN = 1.2;            // gövde yarı genişliği + pay
  var EN_YAKIN = 5.6;      // kök-kök en yakın mesafe
  var BUDAK = { x: 28.71, y: 41.30, z: -355.0 };

  /* ───────────── 1) RAY ───────────── */
  var H = 2, M0 = Y.BAS - 20, N = Math.ceil((Y.SON - M0) / H) + 2;
  var X = new Float32Array(N), LO = new Float32Array(N), HI = new Float32Array(N), IST = new Float32Array(N);
  var AGAC = Y.engel('agac').map(function (e) { return { m: e.m, d: e.d, r: e.r, x: e.x, z: e.z, y: e.y, taraf: 0, sol: false, sag: false, surt: false }; });
  var KUTUK = Y.engel('kutuk'), TAS = Y.engel('tas'), GEC = Y.engel('gecit')[0], KAYA = [];
  [-1, 1].forEach(function (s) { KAYA.push({ x: GEC.x + s * (GEC.r + GEC.bosluk / 2), z: GEC.z, r: GEC.r, m: GEC.m }); });
  /* rotanın yoldan ayrıldığı yerler: [m, en az d, en çok d] (doğrusal ara değer) */
  var OZEL = [[316, -7.2, -2.2], [321, -9.6, -7.0], [326, -10.6, -9.1], [331, -10.4, -7.2], [340, -8.2, -4.4], [346, -5, -3.6], [352, -5, -3.6], [362, -5.4, -3.6], [370, -9, -6], [378, -9.2, -7.4], [388, -7.6, -5.4], [394, -8, -6.4], [399, -9.4, -7.8], [405, -9.4, -7.8], [411, -7.4, -5], [420, -7.4, -5.6], [425, -8, -6.6], [440, -7.6, -5], [450, -9, -1], [458, -5, 1]];
  var YAMAC = [[570, -1.5, 1.5], [662, -1.5, 1.5]];
  function ozel(tab, m, k) { if (m < tab[0][0] || m > tab[tab.length - 1][0]) return null; var i = 1; while (tab[i][0] < m) i++; var a = tab[i - 1], b = tab[i]; return kar(a[k], b[k], (m - a[0]) / (b[0] - a[0])); }
  var gecitAcik = false; // false: rota kayaların tam arasına gider (sıkışacak); true: SOLDAN dolanır
  function sinirKur(i) {
    var m = M0 + i * H, c = Y.egri(m), w = Math.max(Y.yariEn(m) - 1.3, 1.5), lo = -w, hi = w, t = m > 500 ? YAMAC : OZEL, a = ozel(t, m, 1);
    if (m > 510 && m < 572) lo = Math.max(lo, -3.6); // solda uçurum
    if (!gecitAcik && m >= 312 && m <= 338) { var gx = m < 327 ? GEC.x - Y.egri(m) : 0; lo = gx - 0.3; hi = gx + 0.3; } // kayalara tam karşıdan, dümdüz girer
   
    else if (!gecitAcik && m > 306 && m < 312) { lo = -2; hi = 2; }
    else if (a !== null) { lo = a; hi = ozel(t, m, 2); }
    else for (var j = 0; j < AGAC.length; j++) {
      var g = AGAC[j], u = Math.max(0, Math.abs(m - g.m) - 1.5), R = g.r + EN + 0.45; if (u > R) continue;
      var gen = Math.sqrt(R * R - u * u); if (g.taraf > 0) lo = Math.max(lo, g.d + gen); else hi = Math.min(hi, g.d - gen);
    }
    if (lo > hi) lo = hi = (lo + hi) / 2;
    LO[i] = c + lo; HI[i] = c + hi;
  }
  function gevset(i0, i1, kez) { // esnek bant: az kıvrım + isteğe yakınlık, sınırlar içinde
    i0 = Math.max(2, i0); i1 = Math.min(N - 3, i1); var B = 0.03;
    while (kez-- > 0) for (var i = i0; i <= i1; i++) { var v = (4 * (X[i - 1] + X[i + 1]) - X[i - 2] - X[i + 2] + B * IST[i]) / (6 + B); X[i] = v < LO[i] ? LO[i] : v > HI[i] ? HI[i] : v; }
  }
  function gecitRay(ac) { gecitAcik = ac; var a = Math.floor((306 - M0) / H), b = Math.ceil((350 - M0) / H), i; for (i = a; i <= b; i++) { sinirKur(i); X[i] = kis(X[i], LO[i], HI[i]); } gevset(a, b, 250); }
  function rayKur() {
    var i; AGAC.forEach(function (g) {
      var w = Y.yariEn(g.m) - 1.3; g.sag = g.d + g.r + EN + 0.4 < w; g.sol = g.d - g.r - EN - 0.4 > (g.m > 510 && g.m < 572 ? -3.6 : -w);
      g.taraf = g.sag && g.sol ? (g.d > 0 ? -1 : 1) : g.sag ? 1 : -1;
    });
    gecitAcik = false; for (i = 0; i < N; i++) { sinirKur(i); IST[i] = Y.egri(M0 + i * H); X[i] = kis(IST[i], LO[i], HI[i]); }
    gevset(2, N - 3, 700); izM = -1;
  }
  function rayX(m) { // düzgün B-eğrisi
    var u = kis((m - M0) / H, 1, N - 3.001), i = u | 0, t = u - i, t2 = t * t, t3 = t2 * t;
    return ((1 - 3 * t + 3 * t2 - t3) * X[i - 1] + (4 - 6 * t2 + 3 * t3) * X[i] + (1 + 3 * t + 3 * t2 - 3 * t3) * X[i + 1] + t3 * X[i + 2]) / 6;
  }
  function rayYon(m) { return Math.atan2(rayX(m + 0.5) - rayX(m - 0.5), -1); }
  var izM = -1;
  function rayGuncelle(o) { // Feza'nın izini (yumuşatarak) izle, yaklaşan ağaçta taraf seç
    if (Math.abs(o.m - izM) > 12) izM = o.m - 1;
    while (izM + H <= o.m) { izM += H; var i = Math.round((izM - M0) / H); if (i > 1 && i < N - 2) IST[i] = Y.egri(M0 + i * H) + kis(o.d * 0.75, -5.5, 5.5); }
    for (var j = 0; j < AGAC.length; j++) {
      var g = AGAC[j]; if (!g.sag || !g.sol || g.m < T.m + 17 || g.m > T.m + 60) continue;
      if (o.m > g.m - 1 && o.m < g.m + 1.5) { var y = o.d > g.d ? 1 : -1; if (y !== g.taraf) { g.taraf = y; var a = Math.floor((g.m - 5 - M0) / H), b = a + 6; for (; a <= b; a++) sinirKur(a); } }
    }
    var k = Math.ceil((T.m + 6 - M0) / H); gevset(k, k + 20, 6);
  }

  /* ───────────── 2) GÖVDE ───────────── */
  var G = { grup: null, kemik: {}, klip: {}, mix: null, faz: 0, ve: 0, y: 0, ivme: 0, efor: 0, cene: 0, egimX: 0, egimZ: 0, kirp: 2, kirpT: -1, kisik: 0, agizKap: 0, yatik: 0, yatikH: 0, bakY: 0, bakYv: 0, bakP: 0, bakPv: 0, ekP: 0, om: 0, kiv: 0, yonOnce: 0, hizOnce: 0, donV: 0, bekleT: 0, yer: 1, hop: 0, hopH: 0, zy: 0, hoot: 0, otur: 0, oturH: 0, cokTaban: 0, salla: 0, salKuy: 0, kol: 0, kolH: 0, ac: 0, acH: 0, sasi: 0, sasiH: 0, cigne: 0, dY: 0, dP: 0, dR: 0, dAc: 0, dSis: 0, dTit: 0, egP: 0, egPH: 0 };
  var KEM = [], tabanQ = null, tabanP = null, onKem = [], kuyKem = [], bacak = [], ustZincir = [];
  var KOK = null, YUM = null, YUM2 = null, YUMB = null; // sıçrama yutucular (yavru.js sonunda)
  var KUY = ['kuyruk1', 'kuyruk2', 'kuyruk3', 'kuyruk4', 'kuyruk5', 'kuyruk6'], kr = new Float32Array(6), kv = new Float32Array(6);
  var ON = ['govde1', 'govde2', 'boyun1', 'boyun2', 'bas'];
  var PAY_BAK = [0.04, 0.10, 0.27, 0.29, 0.30], PAY_BAKP = [0, 0.05, 0.25, 0.30, 0.40], PAY_KIV = [0.22, 0.28, 0.28, 0.16, 0.06];
  function Q() { return new THREE.Quaternion(); } function V() { return new THREE.Vector3(); }
  var q0 = Q(), q1 = Q(), q2 = Q(), q3 = Q(), qk = Q(), qe = Q(), qA = Q(), qB = Q(), v0 = V(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), vb = V(), vn = V();
  var mt = new THREE.Matrix4(), ters = new THREE.Matrix4(), frus = new THREE.Frustum(), kure = new THREE.Sphere(V(), 7), YUK = new THREE.Vector3(0, 1, 0);
  var bak = { x: 0, y: 0, z: 0, guc: 0, hiz: 1 }, kapakQ = [Q(), Q()], kapakAc = [Q(), Q()], ceneQ = Q();

  /* iPad: T. rex'in bütün dokuları ekran kartına gitmeden 1024'e iner (-16..32 MB) */
  function ormKucult(k) {
    var bitti = []; k.traverse(function (o) {
      if (!o.isMesh || !o.material) return; var M = o.material, hepsi = [M.map, M.normalMap, M.roughnessMap, M.metalnessMap, M.aoMap, M.emissiveMap];
      hepsi.forEach(function (t) {
        if (!t || !t.image || Math.max(t.image.width, t.image.height) <= 1024 || bitti.indexOf(t.source) >= 0) return;
        bitti.push(t.source); var e = t.image, b = 1024 / Math.max(e.width, e.height), c = document.createElement('canvas'); c.width = Math.round(e.width * b); c.height = Math.round(e.height * b); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); t.source.data = c; if (e.close) e.close();
        hepsi.forEach(function (q) { if (q && q.source === t.source) q.needsUpdate = true; });
      });
    });
  }
  async function govdeKur(c) {
    var g = G.grup = new THREE.Group(); g.rotation.order = 'YXZ'; c.sahne.add(g);
    var gl = await DV.model('trex'), kl = await DV.model('trex_klip');
    
    if (gl && !DV.pc) ormKucult(gl.scene);
    if (!gl) { var ku = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 9), new THREE.MeshStandardMaterial({ color: 0x7a5a3a })); ku.position.y = 3.6; ku.castShadow = true; g.add(ku); return; }
    g.add(gl.scene);
    /* iPad: gölge geçişinde sadeleştirilmiş üçgen listesi (model/trex.js: DV_TREX_GOLGE); ana görüntü tam ağ */
    if (!DV.pc && window.DV_TREX_GOLGE) gl.scene.traverse(function (o) {
      var ge = o.geometry; if (!o.isSkinnedMesh || ge.attributes.position.count !== 24174 || !ge.index || ge.userData.asil) return;
      var u = new Uint16Array(Uint8Array.from(atob(window.DV_TREX_GOLGE), function (ch) { return ch.charCodeAt(0); }).buffer), ix = ge.index.array, h = new Uint16Array(ix.length + u.length), n = ix.length; h.set(ix); h.set(u, n);
      ge.setIndex(new THREE.BufferAttribute(h, 1)); ge.userData.asil = n; ge.setDrawRange(0, n);
      o.onBeforeShadow = function () { ge.setDrawRange(n, u.length); }; o.onAfterShadow = function () { ge.setDrawRange(0, n); };
    });
    gl.scene.traverse(function (o) {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = true; o.customDepthMaterial = new THREE.MeshDepthMaterial(); if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3.2, -0.6), 7.5);
        [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); });
      } else if (o.name && o !== gl.scene && !/^(iskelet|Scene|sahne)$/.test(o.name)) { G.kemik[o.name] = o; KEM.push(o); }
    });
    if (!G.kemik.kalca || !G.kemik.uyluk_L) return;
    tabanQ = new Float32Array(KEM.length * 4); tabanP = new Float32Array(KEM.length * 3); tabanYaz();
    onKem = ON.map(function (n) { return G.kemik[n]; }); kuyKem = KUY.map(function (n) { return G.kemik[n]; });
    for (var p = G.kemik.kalca.parent; p && p !== g; p = p.parent) ustZincir.unshift(p);
    g.updateMatrixWorld(true);
    ['L', 'R'].forEach(function (s) {
      var b = { u: G.kemik['uyluk_' + s], b: G.kemik['baldir_' + s], t: G.kemik['tarak_' + s], a: G.kemik['ayak_' + s], s: s, dy: 0, p: G.kemik['parmak_' + s] || G.kemik['ayak_' + s], ox: 0, oz: 0, kx: 0, kz: 0, kil: false, yk: 0 };
      b.l1 = b.u.getWorldPosition(v0).distanceTo(b.b.getWorldPosition(v1)); b.l2 = b.b.getWorldPosition(v0).distanceTo(b.t.getWorldPosition(v1)); bacak.push(b);
    });
    burunUcu(gl.scene); gozKur(gl.scene); ceneAlti(gl.scene);
    KOK = DV.yumusakKok({ yer: 0.05, don: 0.03 }); YUM = DV.yumusatici(KEM.filter(function (k) { return !/goz|kapak|dil/.test(k.name); }), { w: 13, esikler: function (n) { return /kuyruk|boyun|govde|kalca|kok/.test(n) ? 0.022 : /bas|burun/.test(n) ? 0.035 : 0.07; } }); YUM2 = DV.yumusatici(KEM.filter(function (k) { return /^(uyluk|baldir|tarak|ayak|parmak)/.test(k.name); }), { esik: 0.09, w: 16 }); YUMB = DV.yumusatici(KEM.filter(function (k) { return /^boyun[12]$/.test(k.name); }), { esik: 0.05, w: 12 }); G.KOK = KOK; G.YUM = YUM;
    G.mix = new THREE.AnimationMixer(gl.scene);
    (kl || gl).animations.forEach(function (a) { klipEkle(a.name.replace(/^.*\|/, ''), a, false); });
    yuruyenEkle('salla'); yuruyenEkle('kemir');
    ['kukre', 'silkin'].forEach(function (ad) { // koşarken bindirme: yalnız boyun ve baş
      var a = G.klip[ad]; if (!a) return; var c2 = a.a.getClip().clone(); c2.name = ad + '_ust';
      c2.tracks = c2.tracks.filter(function (t) { return /^(boyun1|boyun2|bas|cene|gerdan|burun)\.quaternion$/.test(t.name); }); klipEkle(c2.name, c2, true);
    });
    /* sahnelerde yaklaşma uzaklığı için: klibin ortasında göz ve burun gövdeye göre nerede; göz kapağının ve çenenin kapalı hâli de klipten */
    G.olc = { egil_bak: olc('egil_bak', 0.5, 'goz_L', 0, 1.2, 4), kokla: olc('kokla', 0.5, 'burun', 0, 1.1, 5.6) };
    ceneQ.copy(G.kemik.cene.quaternion); if (G.klip.sevgi_dur) olc('sevgi_dur', 0.1, 'cene', 0, 0, 0, ceneQ);
    if (G.klip.egil_bak) ['kapak_L', 'kapak_R'].forEach(function (n, i) { olc('egil_bak', 0.8 / 4, n, 0, 0, 0, qA); var ac = qA.clone(); kapakAc[i].copy(qA); olc('egil_bak', 1.14 / 4, n, 0, 0, 0, qB); kapakQ[i].copy(ac).invert().multiply(qB); });
  }
  /* burnun okşanacak yeri (üst-ön yüzey), burun kemiğine göre */
  function burunUcu(k) {
    var en = -1e9; G.ucu = V(); G.kemik.burun.updateWorldMatrix(true, false);
    k.traverse(function (o) { if (!o.isSkinnedMesh) return; var p = o.geometry.attributes.position; for (var i = 0; i < p.count; i++) { o.getVertexPosition(i, v0).applyMatrix4(o.matrixWorld); G.grup.worldToLocal(v0); if (Math.abs(v0.x) > 0.12 || v0.z < 4.4) continue; var q = v0.z + v0.y * 0.55; if (q > en) { en = q; G.ucu.copy(v0); } } });
    en = 9; G.yanak = V(); k.traverse(function (o) { if (!o.isSkinnedMesh || /goz/.test(o.material.name)) return; var p = o.geometry.attributes.position; for (var i = 0; i < p.count; i++) { o.getVertexPosition(i, v0).applyMatrix4(o.matrixWorld); G.grup.worldToLocal(v0); if (v0.z < 5.02 || v0.z > 5.16 || v0.y < 4.4 || v0.y > 4.62) continue; if (v0.x < en) { en = v0.x; G.yanak.copy(v0); } } }); // sağ yanak, ağız kenarının üstü
    G.yanakM = G.yanak.clone(); G.kemik.burun.worldToLocal(G.grup.localToWorld(G.yanak));
    G.ucuM = G.ucu.clone(); G.kemik.burun.worldToLocal(G.grup.localToWorld(G.ucu));
  }
  /* göz bebeği: küçük göz ağının doku koordinatını merkeze doğru büker (1 = olağan, 1.4 = iri ve yumuşak) */
  function gozKur(k) { k.traverse(function (o) { if (o.isMesh && o.material && /goz/.test(o.material.name)) { var u = o.geometry.attributes.uv; G.gozUv = u; G.gozUv0 = new Float32Array(u.count * 2); for (var i = 0; i < u.count; i++) { G.gozUv0[i * 2] = u.getX(i) - 0.5; G.gozUv0[i * 2 + 1] = u.getY(i) - 0.5; } } }); }
  function bebekYaz() { G.bebekO = G.bebek; if (!G.gozUv) return; var u = G.gozUv, z = G.gozUv0; for (var i = 0; i < u.count; i++) { var x = z[i * 2], y = z[i * 2 + 1], r = Math.sqrt(x * x + y * y); if (r > 0.17) continue; var k = kar(1 / G.bebek, 1, yum(0.07, 0.165, r)); u.setXY(i, 0.5 + x * k, 0.5 + y * k); } u.needsUpdate = true; }
  /* çenenin altındaki noktalar (yere gömülmesin diye) */
  function ceneAlti(k) {
    var en = [9, 9, 9, 9], c = G.kemik.cene; G.cAlt = []; if (!c) return; c.updateWorldMatrix(true, false);
    k.traverse(function (o) { if (!o.isSkinnedMesh || /goz/.test(o.material.name)) return; var p = o.geometry.attributes.position; for (var i = 0; i < p.count; i++) { o.getVertexPosition(i, v0).applyMatrix4(o.matrixWorld); G.grup.worldToLocal(v0); if (Math.abs(v0.x) > 0.3 || v0.z < 4.1 || v0.z > 5.3) continue; var j = Math.min(3, Math.floor((v0.z - 4.1) / 0.3)); if (v0.y < en[j]) { en[j] = v0.y; G.cAlt[j] = v0.clone(); } } });
    G.cAlt = G.cAlt.filter(Boolean).map(function (v) { return c.worldToLocal(G.grup.localToWorld(v)); });
  }
  /* yürürken de oynayan kopya: bacaksız; bacakları yürüyüş/koşu sürer */
  function yuruyenEkle(ad) { var a = G.klip[ad]; if (!a) return; var c = a.a.getClip().clone(); c.name = ad + '_ust'; c.tracks = c.tracks.filter(function (t) { return !/^(kok|kalca|uyluk|baldir|tarak|ayak|parmak)/.test(t.name) && /quaternion$/.test(t.name); }); klipEkle(c.name, c, true); }
  function klipEkle(ad, c, ust) { var a = G.mix.clipAction(c); a.play(); a.setEffectiveWeight(0); a.enabled = false; G.klip[ad] = { a: a, w: 0, hedef: 0, t: 0, sure: c.duration, ust: ust, hiz: 1, giris: 5, bekle: false, dongu: false }; }
  function olc(ad, oran, kemik, x, y, z, q) {
    var k = G.klip[ad]; if (!k) return { x: x, y: y, z: z };
    tabanOku(); k.a.enabled = true; k.a.setEffectiveWeight(1); k.a.time = k.sure * oran; G.mix.update(0); G.grup.updateMatrixWorld(true); if (q) q.copy(G.kemik[kemik].quaternion);
    var p = G.grup.worldToLocal(G.kemik[kemik].getWorldPosition(V())); k.a.setEffectiveWeight(0); G.mix.update(0); k.a.enabled = false; tabanOku(); return p;
  }
  /* karıştırıcı yalnız değişen kemiği yazar; kendi eklerimiz birikmesin diye her karede ham hâline döneriz */
  function tabanYaz() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.toArray(tabanQ, i * 4); KEM[i].position.toArray(tabanP, i * 3); } }
  function tabanOku() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.fromArray(tabanQ, i * 4); KEM[i].position.fromArray(tabanP, i * 3); } }

  var YERINDE = { yuz: 1, kap: 1, sikis: 1, sevgi: 1, sevgi_dur: 1, egil_bak: 1 }; // yer değiştirirken de bacakları kendisi süren klipler
  function oyna(ad, s) {
    s = s || {}; for (var n in G.klip) if (n !== ad && !G.klip[n].ust === !s.ust) { G.klip[n].hedef = 0; G.klip[n].cik = s.eskiCik || 3.2; }
    var k = G.klip[ad + (s.ust ? '_ust' : '')]; if (!k) return 0; k.t = s.bas || 0; k.hedef = 1; k.hiz = s.hiz || 1; k.dongu = !!s.dongu; k.bekle = !!s.bekle; k.giris = s.giris || 4.5; return k.sure / k.hiz;
  }
  function birak() { if (G.klip.kemir_ust) G.klip.kemir_ust.hedef = 0; if (G.klip.salla_ust) G.klip.salla_ust.hedef = 0; for (var n in G.klip) if (!G.klip[n].ust) { G.klip[n].hedef = 0; G.klip[n].cik = 3.2; } }
  /* baş çevrilirken burun ağacın/kayanın içine girmesin: gerekiyorsa daha az çevir */
  function bosMu(a) {
    var s = Math.sin(T.yon + a * 0.8), c = Math.cos(T.yon + a * 0.8), i, e, k; for (k = 3.6; k < 5.7; k += 1) { var px = T.x + s * k, pz = T.z + c * k; for (i = 0; i < AGAC.length; i++) { e = AGAC[i]; if (Math.abs(e.z - pz) < 3 && Math.hypot(px - e.x, pz - e.z) < e.r + 0.7) return false; } if (T.m > 312 && T.m < 338) for (i = 0; i < 2; i++) { e = KAYA[i]; if (Math.hypot(px - e.x, pz - e.z) < e.r + 0.45) return false; } }
    return true;
  }
  function basYol(h) { for (var k = 1; k > 0.1; k -= 0.25) if (bosMu(h * k)) return h * k; return 0; }
  function yumus(x) { return x * x * (3 - 2 * x); }
  function eksenDon(b, ebQ, R) { q3.copy(ebQ).invert().multiply(R).multiply(ebQ); b.quaternion.premultiply(q3); } // R: model uzayında dönüş, ebQ: ebeveynin yönü
  function zemin(x, z) { // ayağın basacağı yükseklik: kütüğün üstünden aşar, nehirde taşa basar
    var y = Y.yukseklik(x, z), m = -z, i, e, u;
    for (i = 0; i < KUTUK.length; i++) { e = KUTUK[i]; u = Math.abs(m - e.m); if (u < e.r + 0.75 && Math.abs(x - e.x) < e.en) y += e.r * 1.75 * yum(e.r + 0.75, e.r * 0.6, u); }
    if (m > 518 && m < 547) for (i = 0; i < TAS.length; i++) { e = TAS[i]; u = Math.hypot(x - e.x, z - e.z); if (u < e.r + 0.4) y = Math.max(y, kar(y, Y.NEHIR.y + 0.1, yum(e.r + 0.4, e.r - 0.2, u))); }
    return y;
  }
  function govdeSifirla() { kr.fill(0); kv.fill(0); G.bakY = G.bakP = G.bakYv = G.bakPv = G.donV = G.om = G.kiv = G.ivme = 0; G.y = T.y = Y.yukseklik(T.x, T.z); G.yonOnce = T.yon; G.hizOnce = T.hiz; G.egimX = G.egimZ = 0; for (var i = 0; i < bacak.length; i++) { var b = bacak[i]; b.dy = b.ox = b.oz = b.yk = b.kal = 0; b.kil = b.pl = false; b.px = undefined; } G.px = undefined; G.yanV = 0; }

  function govdeGuncelle(dt) {
    var g = G.grup, i, k, b, n; g.visible = T.hal !== 'yok'; if (dt <= 0) return;
    var dy = fark(G.yonOnce, T.yon), om = dy / dt; G.yonOnce = T.yon; if (Math.abs(om) > 6) om = dy = 0; G.om = yak(G.om, om, 10, dt);
    G.ivme = yak(G.ivme, kis((T.hiz - G.hizOnce) / dt, -14, 8), 5, dt); G.hizOnce = T.hiz;
    var vx_ = (T.x - (G.px === undefined ? T.x : G.px)) / dt, vz_ = (T.z - (G.pz === undefined ? T.z : G.pz)) / dt; G.px = T.x; G.pz = T.z; if (vx_ * vx_ + vz_ * vz_ > 400) vx_ = vz_ = 0; G.yanV = yak(G.yanV || 0, Math.abs(vx_ * Math.cos(T.yon) - vz_ * Math.sin(T.yon)), 12, dt); G.geriV = vx_ * Math.sin(T.yon) + vz_ * Math.cos(T.yon);
    /* zemin: gövde yamaca kısmen uyar, ayaklar tam */
    var sx = Math.sin(T.yon), sz = Math.cos(T.yon), on = Y.yukseklik(T.x + sx * 2.2, T.z + sz * 2.2), ar = Y.yukseklik(T.x - sx * 2.2, T.z - sz * 2.2);
    G.y = yak(G.y, (on + ar + Y.yukseklik(T.x, T.z) * 2) / 4, 14, dt); T.y = G.y;
    G.egimX = yak(G.egimX, -Math.atan2(on - ar, 4.4) * 0.6 + kis(G.ivme * 0.011, -0.10, 0.07), 6, dt);
    G.egimZ = yak(G.egimZ, kis(-G.om * Math.abs(T.hiz) * 0.021, -0.13, 0.13), 4, dt);
    /* çizgi film hareketi: zıplaya zıplaya koşu, hafif ezilip uzama, popo üstü oturma */
    G.hop = yak(G.hop, G.hopH * kis(Math.abs(T.hiz) / 4, 0, 1), 4, dt); var zf = Math.abs(Math.sin(2 * PI * (G.faz - 0.23))), zy = G.hop * zf, ez = G.hop * (zf - 0.5) * 0.13;
    if (G.hoot > 0) G.hoot = Math.max(0, G.hoot - dt); var hu = G.hoot > 0 ? Math.sin(PI * kis(1 - G.hoot / 1.5, 0, 1)) : 0; hu = Math.min(1, hu * 1.6); ez += hu * 0.04 * Math.sin(D.t * 22);
    G.otur = yak(G.otur, G.oturH, G.oturH > G.otur ? 9 : 3.5, dt); G.cok = G.cokTaban + G.otur * 1.15;
    zy += G.zip || 0; g.position.set(T.x, G.y - G.cok + zy, T.z); G.egP = yak(G.egP, G.egPH, 5, dt); g.rotation.set(G.egimX - 0.34 * G.otur + G.egP, T.yon, G.egimZ + G.hop * 0.09 * Math.sin(2 * PI * G.faz)); g.scale.set(1 - ez * 0.5, 1 + ez, 1 - ez * 0.5); G.zy = zy; var isin = !!A.isin; if (KOK) KOK.adim(g, dt, isin || !A.gorunur && !A.gorundu); A.gorundu = A.gorunur; A.isin = false;
    if (!G.mix || !g.visible) return;

    /* yürüyüş: fazı gidilen yol sürer (ayak kaymaz) */
    var veH = Math.abs(T.hiz) + Math.abs(G.om) * 1.1; G.ve = yak(G.ve, veH, veH < G.ve ? 11 : 7, dt); var ve = G.ve, once = G.faz;
    var wk = yum(3.1, 5.2, ve), adimBoy = kar(kar(2.4, 3.4, yum(0.3, 2, ve)), 6.4, wk);
    G.faz += (T.hiz < -0.05 ? -1 : 1) * ve * dt / adimBoy; var wb = 1 - yum(0.12, 0.9, ve), f = G.faz - Math.floor(G.faz), top = 0, yurur = yum(0.9, 2.4, Math.abs(T.hiz));
    for (n in G.klip) { k = G.klip[n]; k.w = k.hedef > k.w ? Math.min(k.hedef, k.w + dt * k.giris) : Math.max(k.hedef, k.w - dt * (k.cik || 3.2)); if (!k.ust) top += yumus(k.w) * (YERINDE[n] ? 1 : 1 - yurur); }
    var yer = 1 - Math.min(1, top); if (top < 1) top = 1; G.wb = wb;
    G.efor = yak(G.efor, kis(ve / 7.4, 0, 1), ve > 3 ? 0.35 : 0.12, dt); G.bekleT = (G.bekleT + dt * (1 + G.efor * 0.7)) % 4;
    tabanOku();
    for (n in G.klip) {
      k = G.klip[n]; var w = 0;
      if (k.hedef > 0 || k.w > 0) {
        k.t += dt * k.hiz; if (k.t >= k.sure) { if (k.dongu) k.t -= k.sure; else { k.t = k.sure - 1e-3; if (!k.bekle) k.hedef = 0; } }
        w = yumus(k.w); w = k.ust ? w * 14 : w * (YERINDE[n] ? 1 : 1 - yurur) / top; k.a.time = k.t;
      }
      if (k.ust && w < 1 && yurur > 0 && (b = G.klip[n.slice(0, -4)]) && b.w > 0) { w = yumus(b.w) * yurur * 14; k.a.time = b.t; } /* yürürken aynı klibin yalnız boyun-baş kısmı sürer */
      if (n === 'bekle') { k.a.time = G.bekleT / 4 * k.sure; w = yer * wb; }
      else if (n === 'yuru') { k.a.time = f * k.sure; w = yer * (1 - wb) * (1 - wk); }
      else if (n === 'kos') { k.a.time = f * k.sure; w = yer * (1 - wb) * wk; }
      if (w > 0.002) { k.a.enabled = true; k.a.setEffectiveWeight(w); } else if (k.a.enabled) { k.a.setEffectiveWeight(0); k.a.enabled = false; }
    }
    G.mix.update(0); tabanYaz(); G.yer = yer;

    /* çene: koşarken hafif aralık (dişler yalnız kükremede), yuvada kapalı */
    var nf = Math.sin(D.t * kar(1.6, 5, G.efor)), uk = Math.max(G.klip.kukre_ust ? yumus(G.klip.kukre_ust.w) : 0, G.klip.kukre ? yumus(G.klip.kukre.w) : 0, kis(G.dAcK * 2, 0, 1)); G.cene = yak(G.cene, Math.max(G.agizKap, yer * 0.85 * (1 - uk)) * (1 - 0.6 * hu) * (1 - G.cigne), 9, dt);
    if (G.kemik.cene) { b = G.kemik.cene.quaternion; b.slerp(ceneQ, G.cene); if (G.agizKap > 0.05) b.multiply(q0.setFromAxisAngle(v0.set(1, 0, 0), -0.06 * G.agizKap)); b.multiply(q0.setFromAxisAngle(v0.set(1, 0, 0), (1 - G.agizKap) * (1 - uk) * yer * G.efor * (0.05 + 0.03 * nf))); }

    if (G.dAc > 0.005 && G.kemik.cene) G.kemik.cene.quaternion.multiply(q0.setFromAxisAngle(v0.set(1, 0, 0), G.dAc)); // lokma için ağız
    if (G.kemik.bas) G.kemik.bas.scale.set(1 + 0.13 * G.dSis, 1, 1); // yanaklar şişer
    qk.identity(); for (i = 0; i < ustZincir.length; i++) qk.multiply(ustZincir[i].quaternion); q1.copy(qk).multiply(G.kemik.kalca.quaternion);
    /* bakış: hedefe göre sınırlı, yaylı, ağır */
    var tb = kis(bak.guc, 0, 1), hy = 0, hp = G.ekP;
    if (tb > 0) {
      var dx = bak.x - T.x, dz = bak.z - T.z, ly = dx * sz - dz * sx, lz = dx * sx + dz * sz - 2.6, L = Math.hypot(ly, lz); hy = Math.atan2(ly, lz);
      if (Math.abs(hy) > 2.5) hy = Math.abs(hy) * (G.bakY < 0 ? -1 : 1); // tam arkada: taraf değiştirip durma
      hy = basYol(kis(hy, -1.25, 1.25) * tb); hp += kis(Math.atan2(G.y + 4.6 - bak.y, Math.max(L, 2)) * 0.75, -0.35, 0.5) * tb;
    }
    hp -= hu * 0.45; var wn = 5.2 * bak.hiz; G.bakYv = kis(G.bakYv + (wn * wn * (hy - G.bakY) - 1.7 * wn * G.bakYv) * dt, -2.8, 2.8); G.bakY += G.bakYv * dt;
    G.bakPv += (wn * wn * (hp - G.bakP) - 1.8 * wn * G.bakPv) * dt; G.bakP += G.bakPv * dt;
    G.kiv = yak(G.kiv, kis(G.om / Math.max(2.5, Math.abs(T.hiz)) * 3.2, -0.5, 0.5), 5, dt);
    G.yatik = yak(G.yatik, G.yatikH, 2, dt); G.kalk = yak(G.kalk, G.kalkH, 2.5, dt); G.gozY = yak(G.gozY, G.gozYH, 9, dt); G.bebek = yak(G.bebek, G.bebekH, 3, dt); if (Math.abs(G.bebek - G.bebekO) > 0.008) bebekYaz(); var acc = 0; q2.copy(q1);
    for (i = 0; i < 5; i++) {
      b = onKem[i]; var yw = (G.bakY + G.dY) * PAY_BAK[i] + G.kiv * PAY_KIV[i] * (1 - 0.5 * tb) + (i > 1 ? (G.titS || 0) * Math.sin(A.t * 19) * 0.17 : 0), pt = (G.bakP + G.dP) * PAY_BAKP[i]; acc += yw;
      q0.setFromAxisAngle(YUK, yw); if (pt) q0.premultiply(qe.setFromAxisAngle(v0.set(Math.cos(acc), 0, -Math.sin(acc)), pt));
      if (i === 4 && Math.abs(G.kalk) > 0.003) b.quaternion.multiply(qe.setFromAxisAngle(v0.set(1, 0, 0), -G.kalk)); // burun yukarı: kaş yumuşar
      if (i > 2 && Math.abs(G.yatik + G.dR) > 0.003) q0.premultiply(qe.setFromAxisAngle(v0.set(Math.sin(acc), 0, Math.cos(acc)), (G.yatik + G.dR) * 0.5));
      eksenDon(b, q2, q0); q2.multiply(b.quaternion);
    }
    T.bakYon = T.yon + G.bakY + G.kiv;
    /* kuyruk: her halka öndekini izler (römork gibi) + savrulma */
    var onc = 0; q2.copy(q1); G.salK = yak(G.salK || 0, G.salKuy, 5, dt); G.kuyKS = yak(G.kuyKS || 0, G.kuyK, 16, dt); G.titS = yak(G.titS || 0, G.salla, 14, dt);
    for (i = 0; i < 6; i++) {
      kr[i] -= dy; var o2 = 3.4 + Math.abs(T.hiz) * 0.75; kv[i] += (o2 * o2 * (onc - kr[i]) - 1.15 * o2 * kv[i]) * dt; kr[i] += kv[i] * dt; var f2 = kis(kr[i] - onc, -0.2, 0.2); kr[i] = onc + f2; onc = kr[i];
      b = kuyKem[i]; q0.setFromAxisAngle(YUK, f2 + G.dTit * Math.sin(D.t * 27 - i * 0.9) * 0.07 + G.kuyKS + (G.salK > 0.004 ? Math.min(G.salK, 1.5) * Math.sin(D.t * 9 - i * 0.7) * 0.16 : 0)); if (G.cok > 0) q0.multiply(qe.setFromAxisAngle(v0.set(1, 0, 0), -0.085 * G.cok * (i < 4 ? 1 : -1))); eksenDon(b, q2, q0); q2.multiply(b.quaternion);
    }
    /* göz kırpma */
    G.kirp -= dt; if (G.kirp < 0) { G.kirp = 2.2 + rnd() * 3.5; G.kirpT = 0; }
    var kp = G.kisik; if (G.kirpT >= 0) { G.kirpT += dt; kp = Math.max(kp, Math.sin(PI * kis(G.kirpT / 0.26, 0, 1))); if (G.kirpT > 0.26) G.kirpT = -1; }
    if (Math.abs(G.gozY) > 0.004) for (i = 0; i < 2; i++) { b = G.kemik[i ? 'goz_R' : 'goz_L']; if (b) b.quaternion.multiply(q0.setFromAxisAngle(v0.set(0, 0, 1), G.gozY)); }
    G.sasi = yak(G.sasi, G.sasiH, 8, dt); if (Math.abs(G.sasi) > 0.01) for (i = 0; i < 2; i++) { b = G.kemik[i ? 'goz_R' : 'goz_L']; if (b) b.quaternion.multiply(q0.setFromAxisAngle(v0.set(0, 1, 0), (i ? 1 : -1) * 0.34 * G.sasi)); }
    if (G.kapW > 0.01) for (i = 0; i < 2; i++) { b = G.kemik[i ? 'kapak_R' : 'kapak_L']; if (b) b.quaternion.slerp(q0.identity().slerp(kapakQ[i], G.kapH).premultiply(kapakAc[i]), G.kapW); } // yuvada kapağı klip değil biz sürer
    if (G.tekH > 0.01) { b = G.kemik.kapak_R; if (b) b.quaternion.multiply(q0.identity().slerp(kapakQ[1], G.tekH)); if (A.hal !== 'gizli') G.tekH = 0; }
    kp *= 1 - G.kapH * G.kapW; // yarı kapalı kapağa eklenince toplam 1'i geçmesin
    if (kp > 0.01) for (i = 0; i < 2; i++) { b = G.kemik[i ? 'kapak_R' : 'kapak_L']; if (b) b.quaternion.multiply(q0.identity().slerp(kapakQ[i], kp)); }

    /* kollar: koşarken kulaç gibi, takılınca pervane; bacaklar: yolu kesince iki yana açılır */
    G.kol = yak(G.kol, G.kolH, 6, dt); G.ac = yak(G.ac, G.acH, 8, dt); G.kolHiz = yak(G.kolHiz || 8, G.oturH || G.kol > 1.1 ? 15 : 8, 7, dt); G.kolFaz = ((G.kolFaz || 0) + dt * G.kolHiz) % (2 * PI);
    if (G.kol > 0.01) for (i = 0; i < 2; i++) { b = G.kemik[i ? 'kol_R' : 'kol_L']; if (b) { var ka = G.kolFaz + i * PI; b.quaternion.multiply(q0.setFromAxisAngle(v0.set(1, 0, 0), Math.sin(ka) * 0.85 * G.kol)).multiply(qe.setFromAxisAngle(v0.set(0, 0, 1), (i ? -1 : 1) * (0.25 + 0.3 * Math.cos(ka)) * G.kol)); } }
    g.updateMatrixWorld(true); ters.copy(g.matrixWorld).invert();
    if (YUM) { YUM.adim(dt, false); g.updateMatrixWorld(true); }
    engelKac(dt); if (YUMB) { YUMB.adim(dt, isin); g.updateMatrixWorld(true); } /* ağaçtan boyun kaçırma tek karede olmasın */ kasYumusat();
    ceneKaldir();
    if (G.ac > 0.01) for (i = 0; i < 2; i++) { var bb = bacak[i], yanI; bb.u.getWorldPosition(v0); yanI = v1.copy(v0).applyMatrix4(ters).x > 0 ? 1 : -1; dunyaDon(bb.u, q0.setFromAxisAngle(v2.set(Math.sin(T.yon), 0, Math.cos(T.yon)), yanI * 0.46 * G.ac)); }
    ayakOturt(bacak[0], dt); ayakOturt(bacak[1], dt); if (YUM2) { YUM2.adim(dt, isin); g.updateMatrixWorld(true); }
    if (G.dTit > 0.01) { var tt = Math.sin(D.t * 34) * G.dTit; dunyaDon(bacak[1].b, q0.setFromAxisAngle(v0.set(Math.cos(T.yon), 0, -Math.sin(T.yon)), 0.16 * tt)); dunyaDon(bacak[1].a, q0.setFromAxisAngle(v0.set(Math.cos(T.yon), 0, -Math.sin(T.yon)), -0.2 * tt)); } // arka ayak pati pati titrer
    /* basış anı */
    var hs = Math.floor(G.faz * 2 + 1e-6); if (yer > 0.5 && ve > 0.5 && hs !== Math.floor(once * 2 + 1e-6)) { b = bacak[hs & 1]; b.a.getWorldPosition(v0); adimOlay(v0.x + sx * 0.4, v0.z + sz * 0.4, kis(0.34 + ve * 0.085, 0.3, 1), b.s); }
  }
  /* kuyruk ve baş ağaç gövdesine, kayaya, yere girmez: her halka gereken kadar bükülür (gecikmesiz) */
  var YAKIN = [], yakN = 0, yakT = 0, KYR = [0.5, 0.38, 0.28, 0.2, 0.14, 0.1], uP = V(), jP = V(), dP = V(), KTUR = /agac|kaya|kok|kristal/;
  function yakinTopla(dt) { // 14 m içindeki sert gövdeler (kendi yolundaki + ormandakiler)
    if ((yakT -= dt) > 0) return; yakT = 0.25; yakN = 0; var i, e, L = DV.bitki && DV.bitki.govdeler, K = DV.kati && DV.kati.liste;
    for (i = 0; i < AGAC.length; i++) { e = AGAC[i]; if (Math.abs(e.x - T.x) < 14 && Math.abs(e.z - T.z) < 14) YAKIN[yakN++] = e; } for (i = 0; i < 2; i++) { e = KAYA[i]; if (Math.abs(e.z - T.z) < 14) YAKIN[yakN++] = e; }
    if (L) for (i = 0; i < L.length; i++) { e = L[i]; if (!e.engel && Math.abs(e.x - T.x) < 14 && Math.abs(e.z - T.z) < 14) YAKIN[yakN++] = e; }
    if (K) for (i = 0; i < K.length; i++) { e = K[i]; if (e.r > 0.25 && e.r < 5 && KTUR.test(e.tur || e.ad || '') && Math.abs(e.x - T.x) < 14 && Math.abs(e.z - T.z) < 14) YAKIN[yakN++] = e; }
  }
  function halkaKac(b, uc, r, yer, en) { // b: dönecek kemik, uP: dünyada ucu
    b.getWorldPosition(jP); dP.copy(uP).sub(jP); var L = Math.hypot(dP.x, dP.z), don = 0, i, e; if (L < 0.05) return;
    for (i = 0; i < yakN; i++) { e = YAKIN[i]; var y0 = e.y0 !== undefined ? e.y0 : e.y, y1 = e.y1 !== undefined ? e.y1 : 1e9; if (uP.y > y1 + r || y0 !== undefined && uP.y < y0 - 2) continue; var nx = uP.x - e.x, nz = uP.z - e.z, u = Math.hypot(nx, nz) || 0.01, g = e.r + r + 0.08 - u; if (g <= 0) continue; don += kis(g / L, 0, en) * ((dP.z * nx - dP.x * nz) > 0 ? 1 : -1); }
    if (don) dunyaDon(b, q0.setFromAxisAngle(YUK, kis(don, -en, en)));
    if (yer) { var gy = Y.yukseklik(uP.x, uP.z) + r - uP.y; if (gy > 0) { v0.set(-dP.z, 0, dP.x).normalize(); dunyaDon(b, q0.setFromAxisAngle(v0, kis(gy / Math.max(0.4, dP.length()), 0, 0.7))); } }
  }
  function engelKac(dt) {
    if (!kuyKem.length || A.hal === 'popo') return; yakinTopla(dt); var i;
    for (i = 0; i < 6; i++) { if (i < 5) kuyKem[i + 1].getWorldPosition(uP); else { kuyKem[5].getWorldPosition(uP); kuyKem[4].getWorldPosition(dP); dP.sub(uP).multiplyScalar(-0.9); uP.add(dP); } halkaKac(kuyKem[i], uP, KYR[i], true, 0.45); }
    if (yakN && A.hal !== 'sikis' && A.hal !== 'suda' && A.hal !== 'yuva' && A.hal !== 'kutuk') for (i = 0; i < 2; i++) { G.kemik.burun.getWorldPosition(uP); halkaKac(G.kemik[i ? 'boyun2' : 'boyun1'], uP, 0.5, false, 0.35); G.kemik.bas.getWorldPosition(uP); halkaKac(G.kemik.boyun1, uP, 0.55, false, 0.3); }
  }
  var OL = { x: 0, y: 0, z: 0, guc: 0, ayak: 'L', su: false };
  function adimOlay(x, z, guc, ayak) { var m = -z, y = Y.yukseklik(x, z), su = m > Y.NEHIR.m0 && m < Y.NEHIR.m1 && y < Y.NEHIR.y; if (su) { y = Y.NEHIR.y; guc = 1; } OL.x = x; OL.y = y; OL.z = z; OL.guc = guc; OL.ayak = ayak; OL.su = su; DV.olay('trexAdim', OL); }
  function dunyaDon(b, R) { b.parent.getWorldQuaternion(qA); q3.copy(qA).invert().multiply(R).multiply(qA); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); }
  /* basan ayak bastığı yerde kalır: adım evresinde yatay kilit, kalkınca yumuşakça bırakır. parmak ucu esas (topuk kalkarken parmak kaymaz) */
  var v4k = V();
  /* ADIMCI: yerinde dururken, dönerken, yana ya da geriye kayarken ayaklar basılı kalır; pay açılınca sırayla kalkıp yeni yerine basar */
  function adimciMi() { return !(G.zip > 0.05) && T.hal !== 'suda' && (Math.abs(T.hiz) < 4.6 || G.yanV > Math.abs(G.geriV) && G.yanV < 7) && (G.yer < 0.55 || G.wb > 0.45 || Math.abs(G.om) > 1.1 || G.yanV > 0.7 && G.yanV > Math.abs(G.geriV) * 0.6 || G.geriV < -0.5); }
  function adimla(b, dt) {
    var o = bacak[b.s === 'L' ? 1 : 0], px = v4k.x, pz = v4k.z, vx = b.px === undefined ? 0 : (px - b.px) / dt, vz = b.px === undefined ? 0 : (pz - b.pz) / dt; b.px = px; b.pz = pz; if (vx * vx + vz * vz > 500) { vx = vz = 0; b.pl = false; }
    b.vx = yak(b.vx || 0, vx, 14, dt); b.vz = yak(b.vz || 0, vz, 14, dt); if (!b.pl) { b.pl = true; b.kx = px + b.ox; b.kz = pz + b.oz; b.ad = -1; b.dur = 0; }
    var ex = b.kx - px, ez = b.kz - pz, u = Math.hypot(ex, ez), hz = Math.hypot(b.vx, b.vz); b.dur = u > 0.14 && b.ad < 0 ? b.dur + dt : 0;
    if (b.ad < 0 && !(o.pl && o.ad >= 0 && o.ad < 0.75) && (u > 0.4 && u >= Math.hypot(o.ox, o.oz) * 0.7 || b.dur > 0.8 && hz < 0.3)) { b.ad = 0; b.sx = b.kx; b.sz = b.kz; b.as = kis(0.32 - 0.04 * hz, 0.17, 0.32); b.boy = Math.min(1, 0.35 + u); }
    if (b.ad >= 0) { b.ad += dt / b.as; var t = yum(0, 1, b.ad), tx = px + b.vx * 0.13, tz = pz + b.vz * 0.13; b.kx = kar(b.sx, tx, t); b.kz = kar(b.sz, tz, t); b.kal = 0.34 * b.boy * Math.sin(PI * Math.min(1, b.ad)); if (b.ad >= 1) { b.ad = -1; b.kal = 0; if (b.boy > 0.8 && hz > 0.8) adimOlay(b.kx, b.kz, 0.35, b.s); } }
    ex = b.kx - px; ez = b.kz - pz; u = Math.hypot(ex, ez); if (u > 0.95) { ex *= 0.95 / u; ez *= 0.95 / u; if (b.ad < 0) { b.kx = px + ex; b.kz = pz + ez; } } b.ox = ex; b.oz = ez; b.kil = false; return b.yk = yak(b.yk, 1, 20, dt);
  }
  function ayakKilit(b, dt) {
    if (adimciMi()) { b.p.getWorldPosition(v4k); return adimla(b, dt); } b.pl = false; b.px = undefined; b.kal = yak(b.kal || 0, 0, 16, dt);
    var f = G.faz + (b.s === 'R' ? 0.5 : 0); f -= Math.floor(f); var wk = yum(3.1, 5.2, G.ve), bas = G.yer > 0.9 && G.ve > 0.5 && T.hiz > -0.05 && Math.abs(G.om) < 2.2 && f > 0.02 && f < kar(0.56, 0.42, wk);
    b.p.getWorldPosition(v4k); var px = v4k.x, pz = v4k.z;
    if (bas && !b.kil) { b.kil = true; b.kx = px + b.ox; b.kz = pz + b.oz; }
    if (bas) { var dx = b.kx - px, dz = b.kz - pz, u = Math.hypot(dx, dz); if (u > 0.8) { dx *= 0.8 / u; dz *= 0.8 / u; b.kx = px + dx; b.kz = pz + dz; } b.ox = dx; b.oz = dz; }
    else { b.kil = false; b.ox = yak(b.ox, 0, 11, dt); b.oz = yak(b.oz, 0, 11, dt); }
    return b.yk = yak(b.yk, bas ? 1 : 0, bas ? 30 : 14, dt);
  }
  function ayakOturt(b, dt) { oturt(b, dt, 0); if (!b.olcu) b.olcu = DV.ayakOlcu(G.grup, new RegExp('^(ayak|parmak|tarak)_?.*' + b.s + '$'), 12) || { batik: function () { return 0; } }; var ek = Math.min(0.7, b.olcu.batik(zemin)); if (ek > 0.02) oturt(b, dt, ek); } // taban yine de toprağa giriyorsa bacak o kadar daha kıvrılır
  function oturt(b, dt, ek) { // iki kemik IK: ayak bileğini zemine göre kaydır, tabanı eğime uydur
    b.t.getWorldPosition(v3); b.a.getWorldPosition(v5); if (!ek) { v4.copy(v5).applyMatrix4(ters); v4.y = 0; v4.applyMatrix4(G.grup.matrixWorld); var yk = ayakKilit(b, dt); v4.y -= G.zy * (1 - yk);
    b.dy = yak(b.dy, kis(zemin(v5.x + b.ox, v5.z + b.oz) - v4.y, -0.75, 0.95 + G.cok), 22, dt); if (Math.abs(b.dy) + (b.kal || 0) < 0.004 && Math.abs(b.ox) + Math.abs(b.oz) < 0.004) return; }
    b.t.getWorldQuaternion(qB); b.u.getWorldPosition(v0); b.b.getWorldPosition(v1); v2.copy(v3); if (ek) v3.y += ek; else { v3.y += b.dy + (b.kal || 0); v3.x += b.ox; v3.z += b.oz; } // v0 kalça, v1 diz, v2 bilek, v3 hedef
    var l1 = b.l1, l2 = b.l2, L = kis(v0.distanceTo(v3), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.995), c0 = v0.distanceTo(v2);
    vn.copy(v1).sub(v0).cross(v4.copy(v2).sub(v1)); if (vn.lengthSq() < 1e-6) return; vn.normalize();
    q0.setFromAxisAngle(vn, Math.acos(kis((l1 * l1 + l2 * l2 - c0 * c0) / (2 * l1 * l2), -1, 1)) - Math.acos(kis((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1))); dunyaDon(b.b, q0);
    b.t.getWorldPosition(v2); q0.setFromUnitVectors(v2.sub(v0).normalize(), v4.copy(v3).sub(v0).normalize()); dunyaDon(b.u, q0);
    b.b.getWorldQuaternion(qA); b.t.quaternion.copy(qA.invert()).multiply(qB); b.t.updateMatrixWorld(true); // tarak eski yönünü korusun
    if (ek) return; var sx = Math.sin(T.yon), sz = Math.cos(T.yon), eg = Math.atan2(Y.yukseklik(v5.x + sx * 0.6, v5.z + sz * 0.6) - Y.yukseklik(v5.x - sx * 0.6, v5.z - sz * 0.6), 1.2);
    dunyaDon(b.a, q0.setFromAxisAngle(v4.set(sz, 0, -sx), kis(-eg - G.egimX, -0.45, 0.45)));
  }

  /* ───────────── 3) AKIL ───────────── */
  /* kapakların iç ucu kalkık, dışı inik: "kızgın" değil sevecen / meraklı bakar */
  var kF = V(), kU = V(), kG = [V(), V()], kI = V(), kQ = Q(), kP = Q();
  function kasYumusat() {
    var K = G.kemik, i, b, yk = A.hal === 'kutuk' || A.hal === 'gizli' && HK.faz === 'bak' && HK.tur === 3, aci = A.hal === 'yuva' ? 0.36 : 0.3, ac = yk ? 0.5 : A.hal === 'yuva' ? 0.3 * (1 - G.kapH) : 0, on = yk ? 0.34 : 0, onY = 1; if (!(K.goz_L && K.goz_R && K.kapak_L && K.kapak_R && K.burun && K.bas)) return;
    K.burun.getWorldPosition(kF); K.bas.getWorldPosition(kU); kF.sub(kU); kF.y = 0; kF.normalize(); kU.set(0, 1, 0); K.goz_L.getWorldPosition(kG[0]); K.goz_R.getWorldPosition(kG[1]);
    if (on) { kI.copy(kG[1]).sub(kG[0]).normalize(); onY = kI.cross(kF).dot(kU) > 0 ? 1 : -1; }
    for (i = 0; i < 2; i++) {
      kI.copy(kG[1 - i]).sub(kG[i]).normalize(); var yon = kI.crossVectors(kF, kI).dot(kU) > 0 ? 1 : -1;
      b = K[i ? 'kapak_R' : 'kapak_L']; b.parent.getWorldQuaternion(kP).invert(); kI.copy(kF).applyQuaternion(kP); b.quaternion.premultiply(kQ.setFromAxisAngle(kI, yon * aci)); if (on) { kI.copy(kG[1]).sub(kG[0]).normalize().applyQuaternion(kP); b.quaternion.premultiply(kQ.setFromAxisAngle(kI, onY * on)); } /* yandan bakışta kaşın ön ucu yukarıda */ if (ac > 0.01) b.quaternion.multiply(kQ.identity().slerp(kapakQ[i], ac).invert()); /* yuvada kapak iyice yukarıda: iri, parlak göz */ b.updateMatrixWorld(true);
    }
  }
  /* yuvada çene hiçbir karede zemine girmesin: eksik kalan kadar boyun aynı karede yukarı döner (poza gecikmesiz taban) */
  var cN = V(), cP = V(), cE = V();
  function ceneKaldir() {
    var K = G.kemik, b = K.boyun1, i, k, en; if (A.hal !== 'yuva' || !b || !K.cene || !K.goz_L || !K.goz_R || !G.cAlt || !G.cAlt.length) return;
    for (k = 0; k < 3; k++) {
      K.cene.updateWorldMatrix(true, false); en = 9; for (i = 0; i < G.cAlt.length; i++) { cP.copy(G.cAlt[i]).applyMatrix4(K.cene.matrixWorld); var h = cP.y - yuzeyUst(cP.x, cP.z); if (h < en) { en = h; cE.copy(cP); } }
      var gerek = 0.2 - en; if (gerek <= 0.005) return;
      b.getWorldPosition(cN); cE.sub(cN); var kol = Math.max(1.2, Math.hypot(cE.x, cE.z));
      K.goz_R.getWorldPosition(cN); K.goz_L.getWorldPosition(cP); cN.sub(cP).normalize(); cP.copy(cN).cross(cE); var yon = cP.y > 0 ? 1 : -1;
      b.parent.getWorldQuaternion(kP).invert(); cN.applyQuaternion(kP); b.quaternion.premultiply(kQ.setFromAxisAngle(cN, yon * Math.min(0.6, gerek / kol))); b.updateMatrixWorld(true);
    }
  }
  var A = {}; function sifir() { Object.assign(A, { kapak: false, hal: 'yok', t: 0, alt: 0, altT: 0, hedefMes: 12, dalga: 'nefes', dalgaT: 4, zor: 0, iyi: 0.4, fv: 0, vr: 6, durT: 0, ses: 3, kukreT: 9, kukreBek: 0, gordu: 0, oranS: 0, goz: 'baska', gozT: 2, homur: 0, merak: 0, gecti: false, gozIst: false, oksa: false, faz: 'arka', fazT: 3, yanS: 1, olayT: 9, olay: null, olayM: 0, meyve: null, meyveBek: 0, yeme: false, sira: 0, dongu: 4, yakT: 0, kusur: 0, ogret: 0, ogretAcik: false, gap: 10, gapOnce: 10, hamleT: 9, hamle: 0, it: 0, uyudu: false, ahaT: 0, gizT: 0, gag: 0, rr: 0, bk: 0, yaprak: false, yaprakOldu: false, tac: 0, um: 0, ud: 0, yuz: undefined, olayNo: 0, vm: 0, dv: 0, k1: 0, dxk: 0, dzk: 0, kap: 0, dx: 0, dz: 0, dc: 0, kesBek: false, ham: 0, gorunur: false, cagErt: 0, kukErt: 0, gokH: 0, gokW: 0, gokS: 0, gokT: 0, ararS: 0, kv: 0, vt: 0 }); G.kisik = 0; G.agizKap = 0; G.yatikH = 0; G.bebek = G.bebekH = 1; G.bebekO = 0; G.gozY = G.gozYH = 0; G.kalk = G.kalkH = 0; G.kapH = G.kapW = 0; G.cok = G.cokTaban = 0; G.kuyK = 0; G.hop = G.hopH = G.zy = G.hoot = G.otur = G.oturH = G.salla = G.salKuy = G.kol = G.kolH = G.ac = G.acH = G.sasi = G.sasiH = G.cigne = 0; G.ekP = 0; T.tehdit = 0; } sifir();
  function hal(h) { G.egPH = 0; G.zip = 0; G.dAcK = 0; if (DV.trex) { DV.trex.kemikYer = null; DV.trex.kemikP = null; } A.yuz = undefined; A.hal = T.hal = h; A.t = 0; A.alt = 0; A.altT = 0; A.k1 = 0; A.k2 = 0; A.tik = A.sus = A.sonT = 0; if (h !== 'ye') yemeBitir(); if (G.acH > 0) G.acH = 0; G.cokTaban = G.kuyK = 0; G.oturH = G.salla = G.sasiH = G.cigne = 0; G.hopH = G.kolH = G.salKuy = 0; }
  function sonraki() { A.alt++; A.altT = 0; A.k1 = 0; }
  function bir() { if (A.k1) return false; A.k1 = 1; return true; }
  function yerlestir(m, d, yon, hiz) { A.isin = true; T.m = m; T.d = d; T.x = Y.egri(m) + d; T.z = -m; T.yon = yon === undefined ? rayYon(m) : yon; T.hiz = hiz || 0; govdeSifirla(); }
  function rayaKoy(m, hiz) { yerlestir(m, rayX(m) - Y.egri(m), undefined, hiz); }
  function ses(tur) { DV.olay('trexSes', { tur: tur }); }
  function dal(x, y, z) { DV.olay('dal', { x: x, y: y, z: z }); }
  function bakFeza(g, h) { var o = D.oyuncu; bak.x = o.x; bak.y = o.y + 1; bak.z = o.z; bak.guc = g; bak.hiz = h || 1; }
  function bakYer(x, y, z, g, h) { bak.x = x; bak.y = y; bak.z = z; bak.guc = g; bak.hiz = h || 1; }

  /* hareket: ivme ve dönüş sınırlı; hepsi buradan geçer */
  function konumla() { T.m = -T.z; T.d = T.x - Y.egri(T.m); T.mesafe = D.oyuncu.m - T.m; }
  function hizla(v, dt, yukari, asagi) { T.hiz += kis(v - T.hiz, -(asagi || 6) * dt, (yukari || 4.2) * dt); }
  function ilerle(dt) { T.x += Math.sin(T.yon) * T.hiz * dt; T.z += Math.cos(T.yon) * T.hiz * dt; konumla(); }
  function sur(yh, dt, donus) { G.donV = yak(G.donV, kis(fark(T.yon, yh) * 4.5, -donus, donus), 7, dt); T.yon += G.donV * dt; ilerle(dt); }
  function rayda(v, dt, yukari, asagi) {
    hizla(v, dt, yukari, asagi); var ld = 2.6 + 0.2 * Math.abs(T.hiz) + 0.9 * Math.max(0, Math.abs(rayX(T.m) - T.x) - 0.6), hm = T.m + ld, f = fark(T.yon, Math.atan2(rayX(hm) - T.x, -hm - T.z));
    var kap = 2 * Math.sin(kis(f, -1.3, 1.3)) / ld; G.donV = yak(G.donV, kis(kap * Math.max(T.hiz, 1.6), -1.9, 1.9), 14, dt); T.yon += G.donV * dt; A.kap = yak(A.kap, Math.abs(kap), 3, dt); ilerle(dt);
  }
  function git(x, z, v, dt, donus) { var dx = x - T.x, dz = z - T.z, u = Math.hypot(dx, dz), yh = Math.atan2(dx, dz); hizla(v * kis(u / 2.2, 0.15, 1) * kis(1.15 - Math.abs(fark(T.yon, yh)) / 1.6, 0.25, 1), dt); sur(yh, dt, donus || 1.1); return u; }
  function don(yon, dt, hizi) { hizla(0, dt); sur(yon, dt, hizi || 1); return Math.abs(fark(T.yon, yon)); }
  function yanas(x, z, yon, v, dt) { // belirli duruşa yumuşakça otur
    var dx = x - T.x, dz = z - T.z, u = Math.hypot(dx, dz);
    if (u > 2.6) { var geri = kis(u * 0.45, 0, 5); git(x - Math.sin(yon) * geri, z - Math.cos(yon) * geri, v, dt, 1.5); return u; }
    var h = kis(u * 1.6, 0, Math.max(1.4, Math.min(v, 3))), p = u > 0.02 ? Math.min(1, h * dt / u) : 1; T.x += dx * p; T.z += dz * p; T.hiz = yak(T.hiz, h, 8, dt); G.donV = 0; T.yon += fark(T.yon, yon) * (1 - Math.exp(-3.2 * dt)); konumla(); return u + Math.abs(fark(T.yon, yon));
  }
  /* son güvence: baş, omuz, kalça hiçbir gövdenin/kayanın içine girmez */
  function itele(e, pay) { for (var j = -1; j < 3; j++) { var s = j * 1.7, g = j === 2 ? 0.65 : 1.0, dx = T.x + Math.sin(T.yon) * s - e.x, dz = T.z + Math.cos(T.yon) * s - e.z, u = Math.hypot(dx, dz), r = e.r + g * pay; if (u < r && u > 0.01) { T.x += dx / u * (r - u) * 0.5; T.z += dz / u * (r - u) * 0.5; konumla(); } } }
  function carpma() {
    for (var i = 0; i < AGAC.length; i++) {
      var e = AGAC[i], a = Math.abs(e.m - T.m); if (a > 6) { if (a > 9) e.surt = false; continue; } itele(e, 1);
      var u = Math.hypot(e.x - T.x, e.z - T.z); if (!e.surt && u < e.r + 1.95 && T.hiz > 3) { e.surt = true; var k = e.r / u; dal(e.x + (T.x - e.x) * k, G.y + 3.4, e.z + (T.z - e.z) * k); }
    }
    if (T.m > 312 && T.m < 338) { itele(KAYA[0], A.hal === 'sikis' ? 0.72 : 1); itele(KAYA[1], A.hal === 'sikis' ? 0.72 : 1); }
  }
  function gorunurMu(c) { var k = c.kamera; k.updateMatrixWorld(); frus.setFromProjectionMatrix(mt.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); kure.center.set(T.x, T.y + 3, T.z); kure.radius = 6.5; A.gorunur = frus.intersectsSphere(kure) && k.position.distanceToSquared(kure.center) < 19600; }

  /* Kovalama yönetmeni: istenen mesafe dalgalanır; çocuk iyiyse yaklaşır, zorlanırsa belli etmeden geriler */
  function kolay() { return kis(D.oyuncu.kolay || 0, 0, 1); }
  function yonetmen(dt, o) {
    A.vr = yak(A.vr, Math.max(A.fv, 4), A.fv > A.vr ? 1.5 : 0.05, dt); var zorda = A.fv < A.vr * 0.62, son = D.an === 'sonkosu';
    A.zor = kis(A.zor + (zorda ? 0.35 : -0.09) * dt, 0, 1); A.iyi = kis(A.iyi + (zorda ? -0.12 : 0.035) * dt, 0, 1);
    if ((A.dalgaT -= dt) < 0) {
      if (A.dalga === 'nefes') { A.dalga = 'yaklas'; A.dalgaT = 4 + rnd() * 2; }
      else if (A.dalga === 'yaklas' && A.zor < 0.35 && rnd() < 0.35 + A.iyi * 0.6) { A.dalga = 'hamle'; A.dalgaT = 3 + rnd(); if (A.kukreT < 0) kosarkenKukre(); else ses('homur'); }
      else { A.dalga = 'nefes'; A.dalgaT = 4.5 + rnd() * 2.5; }
    }
    var h = A.dalga === 'nefes' ? (son ? 10.8 : 11.8) : A.dalga === 'yaklas' ? 9.6 - A.iyi * 0.6 : 7.7;
    if (o.m > 296 && o.m < 328 && A.zor < 0.6) h = Math.min(h, 8.2); // dar geçide yaklaşırken tam arkada
    if (D.mod !== 'kovalamaca' && D.mod !== 'sahne') h = Math.max(h, 10);
    return (A.hedefMes = yak(A.hedefMes, h + A.zor * 4 + kolay() * 5, A.dalga === 'hamle' ? 1.7 : 0.9, dt));
  }
  function hoot() { G.hoot = 1.5; A.kukreBek = 0.25; }
  function cagir() { if (D.konusma) A.cagErt = 2; else DV.olay('kukreme', { uzak: true }); } // yumuşak, uzağa seslenme
  function kosarkenKukre() { if (D.konusma && !(A.kukErt < 0)) { A.kukErt = 2; return; } A.kukErt = 0; if (G.klip.kukre_ust) { oyna('kukre', { ust: true }); A.kukreBek = KUKAGIZ; } else hoot(); A.kukreT = 13 + rnd() * 7; }
  /* parmak kullanılıyor mu? (hiçbir şey yapmayan çocuk ara sıra yakalanır) */
  var DOK = { bas: false, t: -99 };
  function parmakDinle() {
    window.addEventListener('pointerdown', function () { DOK.bas = true; DOK.t = D.t; }); window.addEventListener('pointermove', function () { DOK.t = D.t; });
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { DOK.bas = false; DOK.t = D.t; }); });
  }
  /* T. rex HEP ARKADAN gelir: yeri "ara" (burun ile Feza arası, m) ile belirlenir, Feza'yı asla geçmez */
  var BURUN = 4.8;
  /* gövde (kuyruktan buruna) ağacın yanından geçsin: ağaca yaklaşırken hangi yandan geçeceği bir kez seçilir */
  var ACK = null;
  function acikD(m, d) {
    if (!ACK) ACK = AGAC.concat(Y.ENGEL.filter(function (q) { return q.tur === 'mantar' && q.m < 290; }).map(function (q) { return { m: q.m, d: q.d || 0, r: q.r + 0.1 }; })); /* zıplatan mantara basmaz, yanından geçer */
    for (var i = 0; i < ACK.length; i++) { var e = ACK[i], u = Math.abs(e.m - m - 0.5); if (u > 13) { e.yn = 0; continue; } if (!e.yn) { var w = Y.yariEn(e.m) - 1; e.yn = T.d > e.d ? 1 : -1; if (u > 8) e.yn = d > e.d ? 1 : -1; if ((e.d + e.yn * (e.r + 1.9)) * e.yn > w) e.yn = -e.yn; }
      var g = e.r + 1.9, a = (d - e.d) * e.yn; if (a < g) d += (g - a) * e.yn * (1 - yum(6, 12, u)); }
    return d;
  }
  function arkaGit(dt, o, gap) { // istenen aradaki yere koy; geri geri yürümez
    var s = A.yanS, lat = kar(2.2, 4.4, yum(3.5, 7, gap)), d;
    if (o.m > 290 && o.m < 372 || o.m > 570 && o.m < 660) d = rayX(o.m - BURUN - gap) - Y.egri(o.m - BURUN - gap);
    else { var w = Math.min(Y.yariEn(o.m - 8) + 1.5, 10); d = o.d + s * lat; if (Math.abs(d) > w && gap > 7) { A.yanS = -s; } d = kis(d, -w - 1, w + 1); if (o.m > 505 && o.m < 600) d = Math.max(d, -3.6); }
    if (onden()) { s = A.yanS = o.d > 0.6 ? -1 : o.d < -0.6 ? 1 : A.yanS; var yg = Y.yariEn(o.m - 6); d = kis(o.d + s * 1.3, -yg, yg); }
    if (!(o.m > 290 && o.m < 372)) d = acikD(o.m - BURUN - gap, d);
    var x0 = T.x, z0 = T.z, m = o.m - BURUN - gap; if (m < T.m && m > T.m - 3) m = Math.max(m, T.m - 1.5 * dt);
    T.m = m; var yd_ = (0.25 + 0.4 * Math.abs(T.hiz)) * dt; T.d += kis(yak(T.d, d, 3.5, dt) - T.d, -yd_, yd_); /* dururken yana kaymaz */ T.x = Y.egri(m) + T.d; T.z = -m;
    var dx = T.x - x0, dz = T.z - z0, hz = Math.hypot(dx, dz) / Math.max(dt, 1e-3); if (hz > 14) hz = A.fv;
    T.hiz = yak(T.hiz, hz, 9, dt); var yh = hz > 1.5 && dz < 0 ? Math.atan2(dx, dz) : rayYon(T.m); T.yon += fark(T.yon, yh) * (1 - Math.exp(-5 * dt)); G.donV = 0; konumla();
  }
  function araAl(o) { return o.m - BURUN - T.m; }
  function onden() { return !!(DV.kamera && DV.kamera.onde); } // kamera Feza'nın önünde: T. rex ana görüntüde
  function kovala(dt, o) {
    if (!A.gecti && o.m > 329 && o.m < 346 && T.m > 298 && T.m < 324) { A.gecti = true; hal('sikis'); return; }
    if (!A.k1) { A.k1 = 1; A.gap = kis(araAl(o), 0, 24); A.hamle = 0; }
    if (A.meyve) { var mv = A.meyve; A.meyve = null; if (D.mod === 'kovalamaca' || D.mod === 'sahne') { A.gapOnce = A.gap; kemigeBasla(mv, 0, false); return; } }
    if (A.olay) { var hop_ = A.olay === 'hop'; A.olay = null; if (sakaYeri(o)) { var on_ = onden(); if (!hop_) saka(on_, o); else if (!(on_ && onBitiyor(o.m)) && D.t - (A.hopT || -9) > 9) { A.hopT = D.t; hal('saka'); A.tur = 'hop'; A.onS = on_; A.kokT = A.hapT = 0; T.hal = 'takil'; A.hamle = 0; A.dongu = 3; } if (A.hal !== 'kovala') return; } } /* hop: Feza zıplayınca o da zıplamaya çalışır */
    if (D.an === 'sonkosu' && D.binekFaz && !A.yaprakOldu && o.m > 686 && o.m < 712) { A.yaprakOldu = true; A.yaprak = true; komik('takil'); return; }
    var onde = onden(); if (onde && !A.ondeydi) { A.kom = 5.5; if (A.gap > 7 && DV.kamera.on < 0.35) A.gap = 7; if (o.m > 130 && !A.ogret) kosarkenKukre(); } A.ondeydi = onde; // her önden parçanın başında bir kez kükrer (ilkinde karşılaşmada kükredi)
    A.vr = yak(A.vr, Math.max(A.fv, 4.5), A.fv > A.vr ? 1.5 : 0.05, dt);
    var k = kolay(), koval = D.mod === 'kovalamaca' && D.kontrol, yavas = koval ? Math.max(0, A.vr * 0.82 - A.fv) : 0;
    A.zor = kis(A.zor + (yavas > 0.3 ? 0.4 : -0.1) * dt, 0, 1);
    /* ritim: karpuzdan/takılmadan sonra 15 → 4. sn'de 10 → 8,5. sn'de 6 → ~11. sn'de gerçek hamle (~2,8 m) → takılır, yine açılır.
       Parmağını hiç kullanmayan ya da çamura/kütüğe giren çocuk ~35-45 sn'de bir yakalanır; iyi oynayan hiç yakalanmaz. */
    A.kusur = Math.max(0, A.kusur - dt); // yalnız gerçek hata (çamur, sürtme) sayılır
    var bos = !DOK.bas && D.t - DOK.t > 6, hak = false;
    if (koval) { A.yakT += dt; hak = !A.ogret && A.yakT > 29 + k * 12 && (bos || A.kusur > 0); if (!A.ogret && !A.hamle) A.dongu += dt * (1 - 0.2 * k); }
    if (A.dongu >= 12 && !hak) A.dongu = 0;
    if (koval && !A.ogret && !A.hamle && hak && A.dongu > 4) { A.hamle = 1; A.hamleT = 0; A.yanS = -A.yanS; ses('homur'); hoot(); }
    /* arkadan parçada ara 8-13; önden parçada 3,2-5,5 (yaklaş-uzaklaş nefesi, 4 sn) */
    var hedef = onde ? 4.3 + 1.1 * Math.sin(D.t * PI / 2) + k * 0.3 : (o.m > 303 && o.m < 330 || D.an === 'sonkosu' && o.m > 708 ? 4.6 + 1.2 * Math.sin(D.t * 1.5) : 8 + 1.8 * Math.cos(A.dongu * PI / 6)) + 2 * k; /* dar geçide ve son koşunun sonuna sokularak girer */
    var taban = hak ? 0 : onde ? 3.2 : 2.5 + k, hiz = A.gap > 9 ? 4.2 : 3;
    if (A.ogret) { A.ogret += dt; hedef = 3.6; taban = 3.4; hiz = 3; if (!A.ogretAcik && A.ogret > 9) { A.ogret = 0; A.dongu = 6; } }
    else if (A.hamle) {
      A.hamleT += dt; hedef = hak ? 0 : 2.8 + k; hiz = 3; if (hak && A.hamleT > 1.5) yavas = Math.max(yavas, 1);
      if (!hak && (A.hamleT > 4 || (A.gap < 3.3 + k && (A.k2 += dt) > 0.7))) { A.hamle = 0; A.k2 = 0; saka(onde, o); return; }
      if (hak && A.hamleT > 9) { A.hamle = 0; A.dongu = 4; }
    }
    if (onde && !A.ogret && !A.hamle && koval && (A.kom -= dt) < 0) { A.kom = 5; saka(true, o); return; }
    /* arkadan parçada: birkaç sn'de bir parmak ucunda sokulur (gölgesi Feza'nın önüne düşer, penceredeki yüzü büyür), çantayı koklar, hapşırıp geride kalır */
    if (onde || A.gap > 13) A.arkaT = Math.min(A.arkaT || 0, 0.6); else if (koval && !A.ogret && !A.hamle && k < 0.6 && A.fv > 3 && (A.arkaT = (A.arkaT || 0) + dt) > 1.6 && sakaYeri(o) && !onYakinda(o.m)) { A.arkaT = -5; hal('saka'); A.tur = 'sinsi'; A.onS = false; A.kokT = A.hapT = 0; T.hal = 'kovala'; return; }
    var v = kis((hedef - A.gap) * 1.6, -hiz, 2.2);
    if (yavas > 0.3) v = Math.min(v, 0) - yavas * 0.45 * (1 - 0.5 * k); // yavaşlayan Feza'ya yetişir
    if (A.it > 0) { var a = Math.min(A.it, 4 * dt); A.it -= a; A.gap += a; }
    A.gap = kis(A.gap + Math.min(v, A.fv * 0.8) * dt, Math.min(taban, A.gap), Math.max(16, A.gap));
    arkaGit(dt, o, A.gap);
    var yakin = yum(6, 3, A.gap); G.cokTaban = 0; G.egPH = 0; // T. rex ana görüntüde yok (yalnız pencere + gölge): yüzü düz, koklayıp heyecanlanır
    bakFeza(0.8, 0.9); nese(dt, 0.2 * (1 - yakin), 0.35); G.yatikH = 0; G.bebekH = 1.3 + 0.2 * yakin; G.ekP = yak(G.ekP, yakin * (0.12 + 0.07 * Math.sin(D.t * 13)), 6, dt);
    if (onde) { /* neşeli yüz: baş alçak, gözler Feza'da, ağız açık, dil dışarıda, zıplaya zıplaya */
      bakFeza(1, 1.2); G.hopH = 0.5; G.kolH = 0.55; G.bebekH = 1.45; G.kalkH = 0.14; G.dAcK = 0.34; G.ekP = yak(G.ekP, 0.3 + 0.05 * Math.sin(D.t * 7), 6, dt); }
    if ((A.ses -= dt) < 0) { A.ses = yakin > 0.5 ? 1.2 : 2.6 + rnd() * 2.6; ses(yakin > 0.5 ? 'kokla' : rnd() < 0.55 ? 'nefes' : 'homur'); }
    if (koval && A.gap <= 0.8) { G.ekP = 0; hal('yakala'); }
  }
  /* yetişti: çantasından nazikçe tutar gibi, yalar, hapşırır; sonra kendi sersemler */
  function canta(o, v) { return v.set(o.x - Math.sin(o.yon) * 0.24, o.y + 0.8, o.z - Math.cos(o.yon) * 0.24); } // Feza'nın sırt çantası
  var cv = V(), av = V();
  function agziGetir(o, dt, sal) { // ağız ucu çantaya: gövde kayar, baş iner/kalkar
    canta(o, cv); agizYeri(av); if (sal) { cv.x += Math.sin(D.t * 10) * 0.07 * sal; cv.y += Math.sin(D.t * 20) * 0.04 * sal; }
    var k = Math.min(1, 9 * dt); T.x += (cv.x - av.x) * k; T.z += (cv.z - av.z) * k; konumla();
    G.ekP = kis(G.ekP + kis(av.y - cv.y, -0.8, 0.8) * dt * 3.2, -0.5, 1.35); A.agizUzak = av.distanceTo(cv);
  }
  function yakala(dt, o) {
    var s = A.yanS; G.agizKap = 0; G.bebekH = 1.45; G.salKuy = 1.4; G.hopH = 0; G.kisik = 0;
    if (A.alt < 3) { G.cokTaban = 1.6; G.egPH = 0.32; bak.guc = 0; var yh = Math.atan2(o.x - T.x, o.z - T.z); T.yon += fark(T.yon, o.yon + 0.55 * s) * (1 - Math.exp(-7 * dt)); G.yatikH = -0.25 * s; agziGetir(o, dt, A.alt === 1 ? 1 : 0); T.hiz = A.alt ? 0 : A.fv; }
    if (A.alt === 0) { // yetişir, çantayı ağzıyla nazikçe tutar
      if (bir()) ses('mirilti'); G.dAcK = 0.3; if (A.altT > 0.35) { sonraki(); DV.olay('sahneIstek', { ad: 'hapsirik', yon: yh }); } }
    else if (A.alt === 1) { // 1 sn tatlı tatlı sallar, yalar (Feza kıkırdar)
      G.cigne = 0.35 * Math.max(0, Math.sin(A.altT * 11)); if (bir()) ses('gidik'); if (A.altT > 1.05) { G.cigne = 0; oyna('hapsir', { giris: 6, bas: 0.5 }); sonraki(); } }
    else if (A.alt === 2) { if (A.altT > 0.3 && bir()) ses('hapsir'); if (A.altT > 0.6) sonraki(); }
    else { hizla(0, dt, 4, 12); bak.guc = 0; var t = A.altT; G.cokTaban = 0; G.egPH = 0; G.yatikH = 0; G.oturH = t > 0.2 && t < 2 ? 1 : 0; G.sasiH = t > 0.3 && t < 1.8 ? 1 : 0; G.salla = t > 0.9 && t < 1.8 ? 0.9 : 0; G.ekP = yak(G.ekP, 0, 6, dt);
      if (t > 2.6 && D.kontrol) { G.oturH = G.sasiH = G.salla = 0; G.ekP = 0; basKovala(); A.yakT = 0; A.dongu = 3; if (araAl(o) < 10) { T.m = o.m - BURUN - 10; T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); } } }
  }
  /* komiklikler hep arkada olur: takılır ya da kelebeğe dalar, ara açılır */
  function komik(tur) { hal(tur === 'kelebek' ? 'kelebek' : 'takil'); DV.olay(tur === 'kelebek' ? 'trexKelebek' : 'trexTakil', {}); A.hamle = 0; A.dongu = 3; }
  function arkadaOyalan(dt, o, oran) {
    if (A.meyve) { var mv = A.meyve; A.meyve = null; A.ogret = 0; A.gapOnce = araAl(o); kemigeBasla(mv, 0, false); return false; }
    var v = A.fv * (A.t < 0.6 ? 0.9 : oran); T.hiz = yak(T.hiz, v, 6, dt); var m = Math.min(T.m + T.hiz * dt, o.m - BURUN - 2.5); var enUzak = onden() ? 6.5 : 11.5; if (araAl(o) > enUzak) m = o.m - BURUN - enUzak;
    T.m = m; if (!(o.m > 290 && o.m < 372)) T.d = yak(T.d, acikD(m, o.d + A.yanS * (onden() ? 1.6 : 3.6)), 2, dt); T.x = Y.egri(m) + T.d; T.z = -m; T.yon += fark(T.yon, rayYon(m)) * (1 - Math.exp(-4 * dt)); G.donV = 0; konumla(); A.gap = araAl(o); return true;
  }
  function takil(dt, o) {
    var t = A.t; if (!arkadaOyalan(dt, o, t < 1.8 ? 0.3 : 1)) return;
    bak.guc = 0; G.kolH = t < 0.9 ? 1.6 : 0; G.oturH = t > 0.4 && t < 1.7 ? 0.8 : 0; G.sasiH = t > 0.7 && t < 1.6 ? 1 : 0; G.salla = t > 1.2 && t < 1.9 ? 1 : 0; G.ekP = yak(G.ekP, 0.2, 5, dt); if (t < 0.4) G.egimX += dt * 0.9;
    if (bir()) { hoot(); A.kukreBek = 0; ses('homur'); } if (A.kukreBek > 0) A.kukreBek = 0;
    if (A.yaprak) { /* yaprak yığınına dalar: yapraklar havalanır, hapşırır */
      if (t > 0.5) A.tac = A.tac || 0.05; G.cokTaban = 0.9 * yum(0, 0.4, t) * (1 - yum(0.9, 1.3, t)); if (t > 0.45 && A.k2 < 1) { A.k2 = 1; for (var i = 0; i < 5; i++) dal(T.x + Math.sin(T.yon) * 4 + (i - 2) * 0.7, T.y + 1 + (i % 3) * 0.8, T.z + Math.cos(T.yon) * 4); }
      G.ekP = yak(G.ekP, t < 1.3 ? 0.7 : t < 1.65 ? -0.5 : 0.3, 9, dt); G.kisik = t > 1 && t < 1.8 ? 1 : 0; G.salla = t > 1.65 && t < 2.2 ? 1 : 0; if (t > 1.65 && A.k2 < 2) { A.k2 = 2; ses('hapsir'); } }
    if (t > 2.4) { G.ekP = 0; G.kisik = 0; A.yaprak = false; hal('kovala'); }
  }
  function kelebek(dt, o) {
    var t = A.t; if (!arkadaOyalan(dt, o, t < 2.2 ? 0.55 : 1)) return;
    bakFeza(1, 1.2); G.hopH = 0; G.salKuy = 1; G.bebekH = 1.45; G.sasiH = t > 0.5 && t < 2.3 ? 1 : 0; G.kalkH = 0.16;
    if (t > 0.9 && bir()) ses('kokla'); if (t > 2.2 && A.k2 < 1) { A.k2 = 1; ses('hapsir'); } G.salla = t > 2.2 && t < 2.7 ? 0.8 : 0;
    if (t > 2.9) { G.sasiH = G.salla = 0; hal('kovala'); }
  }
  /* ŞAKALAR: art arda aynısı gelmez. sinsi: parmak ucunda sokulur, yakalanınca "ben bir şey yapmadım" · iz: av köpeği gibi yeri koklar, bulunca sevinir ·
     kuyruk: kendi kuyruğunu görüp fır döner, başı döner · hop: kanguru gibi zıplar. Hepsi arkada, Feza'yı geçmez. */
  var SAKA_ON = ['sinsi', 'kuyruk', 'kelebek', 'iz', 'hop', 'takil'], SAKA_ARKA = ['takil', 'sinsi', 'kelebek']; A.sakaO = tohum % 6; A.sakaA = tohum % 3; A.siraBas = tohum % 3;
  function sakaYeri(o) { return !A.ogret && A.fv > 2 && (o.m < 298 || o.m > 456 && o.m < 496 || o.m > 674 && o.m < 716); }
  function onYakinda(m) { for (var i = 0; i < Y.ONDEN.length; i++) if (m > Y.ONDEN[i][0] - 22 && m < Y.ONDEN[i][0]) return true; return false; }
  function onBitiyor(m) { var L = Y.ONDEN, i, son; for (i = 0; i < L.length; i++) { son = L[i][0] === 676 ? 702 : L[i][1]; if (m < son && m > son - 16) return true; } return false; } // kamera birazdan arkaya dönecek: şaka yarıda kalmasın
  function saka(on, o) {
    if (on && onBitiyor(o.m)) { A.kom = Math.max(A.kom || 0, 1); return; }
    var tur = on ? SAKA_ON[(A.sakaO = (A.sakaO || 0) + 1) % 6] : SAKA_ARKA[(A.sakaA = (A.sakaA || 0) + 1) % 3];
    if (on && tur === 'sinsi' && A.tur === 'sinsi') { A.sakaO++; tur = 'kuyruk'; } // sinsi iki kez üst üste olmasın
    for (var ks = 0; on && ks < Y.ONDEN.length; ks++) if (o.m >= Y.ONDEN[ks][0] - 1 && o.m <= Y.ONDEN[ks][1] && ks !== 0 && ks !== 3 && !((A.ararS || 0) & 1 << ks)) { A.ararS = (A.ararS || 0) | 1 << ks; tur = 'arar'; } /* her önden parçanın ilk şakası: arar */
    if (tur === 'takil' || tur === 'kelebek') { A.tur = tur; return komik(tur); }
    if (tur === 'kuyruk' && D.binekFaz) tur = 'hop'; // üçboynuz dar yerde: dönerken kuyruğu çarpmasın
    hal('saka'); A.tur = tur; A.onS = on; A.kokT = A.hapT = 0; T.hal = tur === 'sinsi' ? 'kovala' : 'takil'; A.hamle = 0; A.dongu = 3;
  }
  function sakaBit(kukre) { G.ekP = 0; G.zip = 0; G.kisik = 0; G.egPH = 0; hal('kovala'); A.hamle = 0; if (kukre) kosarkenKukre(); }
  function sakaDur(dt, o) {
    if (A.meyve) { var mv = A.meyve; A.meyve = null; A.gapOnce = araAl(o); G.zip = 0; kemigeBasla(mv, 0, false); return; }
    var t = A.t, on = A.onS, hedef = 5, hizi = 3, tur = A.tur, sure = 3; if (t <= dt * 1.5) A.gap = araAl(o);
    if (A.ogret || A.fv < 1.5 && t > 0.4 || on !== onden() && t > 0.6 || D.mod !== 'kovalamaca' || o.m > 306 && o.m < 455 || o.m > 508 && o.m < 580 || o.m > 726) return sakaBit(false);
    G.hopH = 0; G.kolH = 0.3; G.salKuy = 0.6; G.bebekH = 1.5; G.kalkH = 0.14; G.dAcK = 0; G.sasiH = 0; G.salla = 0; G.cokTaban = 0; G.yatikH = 0; G.egPH = 0;
    if (tur === 'sinsi' && on) {
      sure = 4.3; var don_ = t > 2.3 && t < 3.5;
      if (t < 2.3) { hedef = 3.2; hizi = 1.8; G.cokTaban = 0.75 * yum(0, 0.5, t); G.salKuy = 0; G.kolH = 0; G.ekP = yak(G.ekP, 0.42, 5, dt); bakFeza(1, 1); G.kisik = 0; G.yatikH = 0.22 * Math.sin(t * 5); G.zip = 0.16 * Math.abs(Math.sin(t * 5.5)); if (bir()) ses('nefes'); }
      else if (don_) { hedef = 12; hizi = 9; G.salKuy = 1.6; G.zip = 0; G.kalkH = 0.3; G.ekP = yak(G.ekP, -0.1, 9, dt); var u = t - 2.3, s = A.yanS; /* donakalır, göğe bakıp mırıldanır */ bakYer(T.x + Math.sin(T.yon) * 5 + s * (u < 0.65 ? 11 : -11), T.y + 5.8, T.z + Math.cos(T.yon) * 5, 1, 1.4); G.yatikH = u < 0.65 ? 0.3 : -0.3; if (A.k2 < 1) { A.k2 = 1; ses('mirilti'); } }
      else { hedef = 6; G.hopH = 0.8; G.kolH = 1.1; bakFeza(1, 1.4); G.dAcK = 0.34; G.ekP = yak(G.ekP, 0.2, 7, dt); if (A.k2 < 2) { A.k2 = 2; hoot(); A.kukreBek = 0; } }
    } else if (tur === 'sinsi') {
      sure = 7.5; if (t < 5 && A.kokT < 1.3) { A.hapT = t; if (A.gap < 3) A.kokT += dt; } var h_ = t - A.hapT; if (h_ > 1.7) sure = 0; /* yalnız gölge + pencere + ses: yaklaş 2,3 sn, kokla 1,2 sn, hapşır, geride kal */
      if (h_ <= 0) { hedef = 2.4; hizi = 3.4; G.kolH = 0; G.salKuy = 1.2; bakFeza(1, 1.2); G.ekP = yak(G.ekP, A.gap < 3.4 ? 0.3 + 0.1 * Math.sin(t * 13) : 0.15, 6, dt); if (A.gap < 3.4 && A.k2 < 1) { A.k2 = 1; ses('kokla'); } }
      else { hedef = 11; hizi = 4.5; if (A.k2 < 2) { A.k2 = 2; ses('hapsir'); tacDus(); } G.kisik = h_ < 0.5 ? 1 : 0; G.ekP = yak(G.ekP, h_ < 0.2 ? -0.4 : h_ < 0.6 ? 0.5 : 0.1, 11, dt); G.salla = h_ > 0.6 && h_ < 1.2 ? 0.8 : 0; }
    } else if (tur === 'iz') {
      sure = 3.5; var bul = t > 2.6; hedef = bul ? 4.6 : 5.6; G.salKuy = bul ? 2.4 : 1.4;
      if (!bul) { G.cokTaban = 0.55 * yum(0, 0.4, t); var a = T.yon + 0.95 * Math.sin(t * 3.4); bakYer(T.x + Math.sin(a) * 9, T.y + 0.5, T.z + Math.cos(a) * 9, 1, 1.3); G.ekP = yak(G.ekP, 0.62 + 0.1 * Math.sin(t * 15), 6, dt); if ((A.k2 -= dt) < 0) { A.k2 = 0.95; ses('kokla'); } }
      else { bakFeza(1, 1.8); G.kalkH = 0.24; G.ekP = yak(G.ekP, 0, 10, dt); G.bebekH = 1.6; G.zip = 0.7 * Math.sin(PI * kis((t - 2.7) / 0.6, 0, 1)); G.kolH = 1.1; if (t > 2.7 && bir()) ses('sicra'); }
    } else if (tur === 'arar') { /* yavaşlar, başını kaldırıp uzağa seslenir; kulak verir; sağa sola bakınır; gözü Feza'nın kucağındaki yavruya takılır */
      sure = 4.4; hedef = t < 3.2 ? 7.4 : 5.4; hizi = 2.4; G.kolH = 0; G.salKuy = 0.3; G.kalkH = 0.3; G.bebekH = 1.6; var yn_ = A.yanS, sg = t < 1.3 ? yn_ * 0.35 : t < 2.2 ? -yn_ * 1.05 : t < 3.1 ? yn_ * 1.05 : 0, ay_ = T.yon + sg;
      if (t < 3.1) { bakYer(T.x + Math.sin(ay_) * 14, T.y + 5.6, T.z + Math.cos(ay_) * 14, 1, 0.9); G.ekP = yak(G.ekP, t > 0.45 && t < 1.3 ? -0.42 : -0.12, 6, dt); G.dAcK = t > 0.5 && t < 1.25 ? 0.42 : 0; G.yatikH = t > 1.3 ? (t < 2.2 ? -0.34 : 0.34) * yn_ : 0; }
      else { var yv_ = D.yavru; bakYer(yv_.x, yv_.y + 0.2, yv_.z, 1, 1.1); G.ekP = yak(G.ekP, 0.12, 5, dt); G.yatikH = 0.42 * yn_; }
      if (t > 0.5 && A.k2 < 1) { A.k2 = 1; G.hoot = 1.1; cagir(); } if (t > 3.3 && A.k2 < 2) { A.k2 = 2; ses('mirilti'); }
    } else if (tur === 'kuyruk') {
      sure = 4; var dn = kis((t - 0.7) / 2.1, 0, 1); if (t < 0.7 || !A.donYan) A.donYan = A.yanS; var sn = A.donYan; /* yan bir kez seçilir: dönerken değişince gövde tek karede ters dönüyordu */
      if (t < 0.7) { hedef = 4.6; bakYer(T.x - Math.sin(T.yon - sn * 0.9) * 8, T.y + 3, T.z - Math.cos(T.yon - sn * 0.9) * 8, 1, 1.6); G.salKuy = 2.6; if (bir()) ses('homur'); } /* kuyruğuna döneceği yandan bakar: dönüşe başı önden girer, savrulmaz */
      else if (dn < 1) { if (A.k2 < 0.5) { A.k2 = 0.5; ses('mirilti'); } hedef = 7.2; hizi = 2; G.kolH = 1.2; G.hopH = 0.5; G.salKuy = 1.5; bak.guc = 0; G.ekP = yak(G.ekP, 0.25, 6, dt); G.dAcK = 0.3; if (dn > 0.35 && A.k2 < 1) { A.k2 = 1; ses('gidik'); } }
      else { hedef = 6; bakFeza(0.4, 1); G.sasiH = t < 3.8 ? 1 : 0; G.yatikH = 0.4 * Math.sin(t * 8); G.kolH = 0.9; }
      A.donme = sn * 2 * PI * yum(0, 1, dn);
    } else { /* hop */
      sure = 3; hedef = 3.9; hizi = 1.6; var p = t / 0.62, h = p - Math.floor(p), no = Math.floor(p); bakFeza(1, 1.3); G.dAcK = 0.34; G.kolH = 1.2; G.salKuy = 2; G.kalkH = 0.2;
      if (p < 4.6) { G.zip = 1.35 * Math.sin(PI * h); G.cokTaban = h < 0.14 || h > 0.88 ? 0.7 : 0; G.yatikH = no & 1 ? 0.3 : -0.3; G.ekP = yak(G.ekP, 0.28 - 0.3 * Math.sin(PI * h), 10, dt); if (no !== A.k2) { A.k2 = no; if (no === 1 || no === 3) ses('sicra'); adimOlay(T.x + Math.cos(T.yon) * 0.7, T.z - Math.sin(T.yon) * 0.7, 0.7, no & 1 ? 'L' : 'R'); } } else G.zip = 0;
    }
    var v = kis((hedef - A.gap) * 1.6, -hizi, Math.min(hizi, Math.max(0, A.fv - 0.4))); A.gap = Math.max(Math.min(2.3, A.gap), A.gap + v * dt);
    if (tur === 'kuyruk' && t > 0.7) { /* dönerken yol alır; yönü kendi verir */ arkaGit(dt, o, A.gap); T.yon = rayYon(T.m) + A.donme; }
    else arkaGit(dt, o, A.gap);
    if (t > sure) sakaBit(on && tur === 'iz');
  }
  /* neşeli koşu: kulaç gibi kollar, sallanan kuyruk, iri gözler, yumuşak kaş, höööt sesi */
  function nese(dt, hop, kol) { G.hopH = hop; G.kolH = kol; G.salKuy = 0.6; G.bebekH = 1.3; G.kalkH = 0.09; if (A.kukreBek > 0 && (A.kukreBek -= dt) <= 0) DV.olay('kukreme', { uzak: false }); }
  /* istenen (m,d) noktasına ileri hız + yana kayma ile git; yönü gidişine uyar */
  function kay(hm, hd, dt, o, enHiz) {
    var i, e, s = A.yanS;
    for (i = 0; i < AGAC.length; i++) { e = AGAC[i]; var u = e.m - T.m; if (u < -7 || u > 12) continue; if (Math.abs(hd - e.d) < e.r + 1.7 || Math.abs(T.d - e.d) < e.r + 1.3) { var ic = s * e.d - e.r - 1.9; hd = ic >= o.d * s + 3.2 ? s * Math.min(s * hd, ic) : s * Math.max(s * hd, s * e.d + e.r + 1.9); } } // yer varsa ağacın Feza tarafından geçer
    if (hm > o.m - 7 && Math.abs(T.d - o.d) < 4.4 && T.m < o.m - 5) hm = o.m - 8; // önce yana açıl, sonra öne geç
    var vm = kis(A.fv + (hm - T.m) * 1.3, hm - T.m < -2 ? Math.max(0, A.fv - 5.5) : 0, Math.min(enHiz || 11.5, A.fv + 5.5));
    A.vm = (A.vm || 0) + kis(vm - (A.vm || 0), -9 * dt, 6 * dt); A.dv = (A.dv || 0) + kis(kis((hd - T.d) * 1.7, -5, 5) - (A.dv || 0), -12 * dt, 12 * dt);
    var x0 = T.x, z0 = T.z, m = T.m + A.vm * dt, d = T.d + A.dv * dt;
    if (m > o.m - 4.5 && m < o.m + 4) { var ay = d - o.d; if (ay * s < 4.6 && T.d * s > o.d * s + 2.5) d = o.d + s * 4.6; } // Feza'ya sokulmaz
    T.m = m; T.d = d; T.x = Y.egri(m) + d; T.z = -m;
    var dx = T.x - x0, dz = T.z - z0, hz = Math.hypot(dx, dz) / Math.max(dt, 1e-3);
    T.hiz = yak(T.hiz, hz, 12, dt); var yh = hz > 0.8 ? Math.atan2(dx, dz) : rayYon(T.m); T.yon += fark(T.yon, yh) * (1 - Math.exp(-6 * dt)); G.donV = 0; konumla();
  }
  /* meyveyi görür: döner, koklar, afiyetle yer, geğirir, yine koşar */
  /* KEMİK: etobur dostumuz kemikle köpek gibi oynar. Havada kapar; sırayla: sallar / yere yatıp kemirir / havaya atıp yine kapar; sonra unutup bırakır.
     Kemiği meyve.js çizer; yerini burada veririz: DV.trex.kemikYer = 'agiz' | 'yer' (+ kemikP). */
  var KP = { x: 0, y: 0, z: 0 }, kv3 = V();
  function kemik(yer, x, y, z) { DV.trex.kemikYer = yer; if (x === undefined) { DV.trex.kemikP = null; return; } KP.x = x; KP.y = y; KP.z = z; DV.trex.kemikP = KP; }
  function yakaladi() { A.yeme = true; DV.olay('trexYe', { basla: true }); kemik('agiz'); ses('ham'); }
  function bosluk(x, z, yon) { var en = 9, i, k; for (i = 0; i < yakN; i++) for (k = -6; k < 6; k += 1.5) { var g = Math.hypot(x + Math.sin(yon) * k - YAKIN[i].x, z + Math.cos(yon) * k - YAKIN[i].z) - YAKIN[i].r - (k < -2 ? 0.4 : 0.9); if (g < en) en = g; } return en; }
  var YANLAR = [0.95, 0.7, 0.45, 0.2];
  function yanSec() { var s = T.d >= 0 ? 1 : -1, i, j, y0 = rayYon(T.m), eb = -9, iyi = s * 0.2; yakT = 0; yakinTopla(1); for (i = 0; i < 4; i++) for (j = 1; j > -2; j -= 2) { var a = YANLAR[i] * s * j, b = Math.min(bosluk(T.x, T.z, y0 + a), bosluk(T.x + Math.sin(y0) * 3, T.z + Math.cos(y0) * 3, y0 + a)); if (b > 0.15) return a; if (b > eb) { eb = b; iyi = a; } } return iyi; } // burnunu ve kuyruğunu ağaca değil, boş yana çevirir
  /* önden bakışta: kamera–Feza çizgisinin hangi yanındaysa o yana açılır (ekranda üst üste binmesinler) */
  function ekranYani(o) {
    var k = DV.ctx.kamera.position, ux = o.x - k.x, uz = o.z - k.z, L = Math.hypot(ux, uz) || 1; ux /= L; uz /= L; var ax = -uz, dik = (T.x - o.x) * ax + (T.z - o.z) * ux; if (Math.abs(ax) < 0.4) return T.d;
    return kis(T.d + ((dik < 0 ? -1 : 1) * 5.5 - dik) / ax, -5, 5);
  }
  function ye(dt, o) {
    if (A.alt === 0) A.yanY = 0; else if (!A.yanY) A.yanY = yanSec();
    var p = A.yem, tK = Math.max(0.5, A.sureK || 0), t = A.altT, c = A.cesit;
    var yan = A.alt === 1 || A.alt === 2 ? A.yanY * (onden() ? 0.45 : 1) : 0, yuz = (onden() ? Math.atan2(o.x - T.x, o.z - T.z) : rayYon(T.m)) + yan; /* kemikle oynarken yan döner: baş, kemik, kuyruk seçilsin */
    G.hopH = 0; G.kolH = 0.3; G.salKuy = 2.4; G.bebekH = 1.45; G.kisik = 0; G.zip = 0; G.agizKap = 0; G.dAcK = 0;
    var yv = !onden() || A.alt === 0 ? 0 : A.fv * kis((araAl(o) - 6.5) / 3, 0, 1.2); if (onden() && A.alt > 0 && araAl(o) < 6 && A.fv < 3) yv = -Math.min(2.6, (6 - araAl(o)) * 1.6); /* başı Feza'nın üstüne gelmesin: geri geri adım atar */ yan *= 1 - yum(1.2, 3.6, Math.abs(T.hiz)); hizla(yv, dt, 6, 14); /* önden: oynarken peşinden gelir, küçücük kalmasın */
    if (Math.abs(yv) > 0.3) { T.m += T.hiz * dt; T.d = yak(T.d, acikD(T.m, onden() && A.alt > 0 ? ekranYani(o) : T.d), 2.2, dt); /* önden bakışta Feza'yla üst üste binmez: yanında açıkta yer */ T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); G.donV = 0; T.yon += fark(T.yon, rayYon(T.m) + yan) * (1 - Math.exp(-4 * dt)); } else { if (Math.abs(T.hiz) > 0.05) ilerle(dt); sur(yuz, dt, A.alt === 0 ? 1.2 : 2.4); var ad_ = acikD(T.m, T.d); if (A.alt > 0 && Math.abs(ad_ - T.d) > 0.05) { T.d += kis(ad_ - T.d, -1.6 * dt, 1.6 * dt); T.x = Y.egri(T.m) + T.d; konumla(); } /* mantarın üstünde durmaz */ }
    if (A.alt > 0 && !onden() && !(DV.kamera && DV.kamera.on > 0.02) && araAl(o) > 11.5) { T.m = o.m - BURUN - 11.5; T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); } /* ana görüntüde yokken geride unutulmaz: kamera dönünce hemen arkada */
    if (A.alt === 0) { /* çömelir, sıçrar, ağzını açar */
      var kl = !!G.klip.kap, u = (A.t - (tK - 0.46 + (kl ? 0 : 0.06))) / (kl ? 0.9 : 0.8); if (A.ucuyor) bakYer(o.x + (p.x - o.x) * yum(0, tK, A.t), o.y + 3.5, o.z + (p.z - o.z) * yum(0, tK, A.t), 1, 2); else bakYer(p.x, p.y + 0.5, p.z, 1, 2);
      var uc = DV.meyve && DV.meyve.ucan; if (uc && DV.kamera && DV.kamera.onde) bakYer(uc.x, uc.y, uc.z, 1, 3); /* uçan kemiği gözüyle izler */
      var az = T.m - (o.m - BURUN - A.atisAra); if (az > 0) { T.m -= az; T.z = -T.m; T.x = Y.egri(T.m) + T.d; konumla(); } /* kemik uçarken Feza'ya sokulmaz */
      G.zip = 0.6 * Math.sin(PI * kis((A.t - tK + 0.35) / 0.7, 0, 1)); /* zıplar: tepede tam kapar */
      if (u < 0) { G.cokTaban = 0.9 * yum(0, 0.3, A.t); G.ekP = yak(G.ekP, 0.25, 8, dt); }
      else { G.cokTaban = 0; if (bir()) { if (kl) oyna('kap', { giris: 9, bas: Math.max(0, 0.46 - (tK - A.t)) }); ses('homur'); } G.ekP = yak(G.ekP, -0.15, 10, dt); G.dAcK = u < 0.5 ? 0.6 : 0; G.kolH = 1.2; }
      if (A.t >= tK) { yakaladi(); sonraki(); }
      return;
    }
    bakFeza(c === 1 && A.alt === 1 ? 0.3 : 0.8, 1);
    if (A.alt === 1) {
      if (t < 0.35) G.zip = 0.6 * Math.sin(PI * kis(0.5 + t / 0.7, 0, 1)); /* iniş */
      if (c === 0) { /* kafasını iki yana sallar */
        if (t > 0.35 && bir()) { oyna('salla', { giris: 6, ust: yv > 0.5 }); ses('mirilti'); }
        G.salla = t > 0.4 ? 1.2 : 0; G.yatikH = t > 0.4 ? 0.35 * Math.sin(t * 13) : 0; G.ekP = yak(G.ekP, 0.1, 6, dt); G.cokTaban = 0.5; G.kalkH = 0.16;
      } else if (c === 1) { /* çöker, başını yere koyar, keyifle kemirir */
        if (t > 0.3 && bir()) { oyna('kemir', { dongu: true, giris: 4, ust: yv > 0.5 }); ses('mirilti'); }
        G.cokTaban = 0.55 * yum(0.2, 0.6, t); G.ekP = yak(G.ekP, 0.12 + 0.06 * Math.sin(t * 12), 6, dt); G.cigne = 0.4 * Math.max(0, Math.sin(t * 12)); G.kisik = t > 0.7 ? 1 : 0; G.yatikH = 0.3 * Math.sin(t * 3);
      } else { /* havaya atar, yine kapar */
        var v = kis((t - 0.45) / 0.9, 0, 1), hav = v > 0 && v < 1; G.ekP = yak(G.ekP, t < 0.4 ? 0.3 : v < 1 ? -0.55 : 0.15, 12, dt); G.dAcK = hav ? 0.55 : 0; if (v > 0.55 && v < 1) G.zip += 1.1 * Math.sin(PI * (v - 0.55) / 0.45);
        if (hav) { agizYeri(kv3); kemik('yer', kv3.x, kv3.y + Math.sin(PI * v) * 2.6, kv3.z); } else kemik('agiz');
        if (t > 0.45 && bir()) ses('gidik'); if (v >= 1 && A.k2 < 1) { A.k2 = 1; ses('ham'); }
      }
      if (t > 1.7) { birak(); G.cigne = 0; G.salla = 0; kemik('agiz'); sonraki(); A.k2 = 0; }
    } else if (A.alt === 2) { /* mutluluk dansı, kemik ağzında */
      var dn = Math.sin(t * 9); G.cokTaban = 0; G.salKuy = 2.8; G.hopH = 0.55; G.kolH = 1; G.yatikH = 0.3 * dn; G.ekP = yak(G.ekP, -0.05, 6, dt); T.yon += Math.cos(t * 9) * 1.8 * dt; if (yv <= 0.5) G.faz += dt * 1.6; G.kisik = t > 0.3 && t < 0.7 ? 1 : 0;
      if (bir()) { ses('homur'); G.hoot = 0.8; }
      var vur = Math.floor(t / 0.35); if (vur !== A.k2 && t > 0.3) { A.k2 = vur; adimOlay(T.x + Math.cos(T.yon) * (vur & 1 ? 1 : -1), T.z - Math.sin(T.yon) * (vur & 1 ? 1 : -1), 0.6, vur & 1 ? 'L' : 'R'); }
      if (t > 1.0) sonraki();
    } else { /* "nerede kalmıştım?" kemiği unutur: sağa sola bakar, yere bırakıp koşar */
      G.kalkH = 0.2; G.yatikH = t < 0.45 ? 0.35 : -0.35; G.ekP = yak(G.ekP, 0.1, 6, dt); bak.guc = 0; if (bir()) ses('mirilti');
      if (t > 0.5) { agizYeri(kv3); var g = yum(0.5, 0.9, t); kemik('yer', kv3.x, kv3.y + (Y.yukseklik(kv3.x, kv3.z) + 0.15 - kv3.y) * g * g, kv3.z); }
      if (t > 1.0) { yemeBitir(); G.yatikH = 0; G.kisik = 0; var gp = Math.min(araAl(o), onden() ? 30 : 10); T.m = o.m - BURUN - gp; T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); basKovala(); A.dongu = 2; A.yakT = 0; A.kusur = 0; A.ogret = 0; }
    }
  }
  function kemigeBasla(p, sure, ucuyor) { var sira = (A.sira || 0); A.sira = sira + 1; A.gapOnce = A.gap; hal('ye'); A.atisAra = araAl(D.oyuncu); A.yem = p; A.sureK = sure; A.ucuyor = ucuyor; A.cesit = A.atisAra < 5 && sira % 3 !== 2 ? 2 : (sira + A.siraBas) % 2; /* tam yaklaşmışken atılırsa büyük gösteri: havaya atıp kapar */ }
  function yemeBitir() { if (A.yeme) { A.yeme = false; DV.olay('trexYe', { basla: false }); } G.cigne = 0; }
  function basKovala() { hal('kovala'); A.hamle = 0; A.dongu = 4; A.it = 0; }

  /* yakalama: kokla → hapşır → şaşır, silkin. Feza koklama sırasında kaçabilir. */
  function kokla(dt, o) {
    var dx = o.x - T.x, dz = o.z - T.z, u = Math.hypot(dx, dz), yh = Math.atan2(dx, dz), iste = G.olc ? G.olc.kokla.z + 0.75 : 6.3;
    if (A.alt < 2 && A.fv > 2.6 && A.altT > 0.3) { birak(); G.agizKap = 0; hal(D.mod === 'gizlilik' ? 'gizli' : 'kovala'); return; } // kaçtı!
    G.agizKap = 1; G.bebekH = 1.35; G.salKuy = 0.8;
    if (A.alt === 0) { bakFeza(0.9); hizla(kis((u - iste) * 0.9, -1, 2.4), dt, 3, 12); sur(yh, dt, 1.0); if ((Math.abs(u - iste) < 0.5 && Math.abs(T.hiz) < 0.6 && Math.abs(fark(T.yon, yh)) < 0.25) || A.altT > 5) { oyna('kokla'); sonraki(); } return; }
    hizla(0, dt);
    if (A.alt === 1) { bakFeza(0.35); sur(yh, dt, 0.5); if (A.altT > 0.55 && bir()) ses('kokla'); if (A.altT > 2.3) { oyna('hapsir', { giris: 3 }); A.gidik = false; sonraki(); } }
    else if (A.alt === 2) { bakFeza(0.3); if (A.altT > 0.32 && !A.gidik) { A.gidik = true; ses('gidik'); } if (A.altT > 0.95 && A.gidik !== 2) { A.gidik = 2; ses('hapsir'); } if (A.altT > 1.15) { DV.olay('sahneIstek', { ad: 'hapsirik', yon: yh }); sonraki(); } }
    else if (A.alt === 3) { bakFeza(0.6, 0.7); if (A.altT > 1.0) { oyna('silkin'); sonraki(); } }
    else { bakFeza(A.altT > 1.1 ? 1 : 0.2); if (A.altT > 1.55) { A.gordu = 0; A.zor = 0.7; G.agizKap = 0; if (D.an === 'egrelti') { hal('gizli'); A.goz = 'baska'; A.gozT = 3; } else { basKovala(); A.hedefMes = 15; } } }
  }

  /* dar geçit: sıkış → kurtul → geri çekil → SOLDAN dolan */
  function sikis(dt, o) { // iki kayanın tam arasında: baş ve boyun öne uzanır, omuzlar takılır
    var km = GEC.m - 3.1;
    if (A.alt === 0) { bakYer(GEC.x, T.y + 3.5, GEC.z - 20, 0.6); var orta = Math.abs(T.x - GEC.x) < 0.3 && Math.abs(fark(T.yon, PI)) < 0.12 || T.m > 319, u = yanas(GEC.x, orta ? -km : -Math.max(T.m, 317), PI, 7.5, dt); if (orta && u < 0.3 || A.altT > 3.5) { T.hiz = 0; oyna('sikis', { dongu: true, giris: 7 }); DV.olay('sikisti'); ses('homur'); dal(GEC.x - 1.15, T.y + 3, GEC.z); dal(GEC.x + 1.15, T.y + 3, GEC.z); sonraki(); } }
    else if (A.alt === 1) {
      bakFeza(0.15); T.hiz = 0; G.donV = 0; T.x = yak(T.x, GEC.x + Math.sin(A.altT * 5.4) * 0.07, 10, dt); T.z = yak(T.z, -km - 0.12 * Math.sin(A.altT * 5.2), 8, dt); T.yon += fark(T.yon, PI + Math.sin(A.altT * 5.4) * 0.05) * (1 - Math.exp(-8 * dt)); konumla();
      if ((A.k2 = (A.k2 || 0) - dt) < 0) { A.k2 = 1.2; ses('homur'); if (A.altT > 0.3) dal(GEC.x + (rnd() < 0.5 ? -1.1 : 1.1), T.y + 3, GEC.z); }
      if (A.altT > 2.4 && (o.m > 345 || A.altT > 7)) { birak(); DV.olay('kurtuldu'); sonraki(); }
    } else { bakFeza(0.4); hizla(-2.7, dt, 5, 5); if (A.altT < dt * 1.5) gecitRay(true); if (T.m < 320) G.donV = yak(G.donV, 0.16, 4, dt); T.yon += G.donV * dt; ilerle(dt); if (T.m < 316.4 || (!A.gorunur && A.altT > 0.8)) { if (!A.gorunur) rayaKoy(322); hal('dolan'); } }
  }
  function dolan(dt, o) { bakFeza(0.7); rayda((A.gorunur ? 6.6 : 11) * (1 - 0.35 * yum(0.06, 0.16, A.kap)), dt, 6); if (T.m > 344.5) hal('kutuk'); }

  /* dev kütük: yana döner, başı kütüğe koşut, sol gözüyle delikten bakar */
  function kutukHedef(v) { var e = G.olc ? G.olc.egil_bak : { x: 0, z: 4 }, yon = 1.0, c = Math.cos(yon), s = Math.sin(yon); return v.set(BUDAK.x - 0.5 - (e.x * c + e.z * s), yon, BUDAK.z + kutukKay() - (-e.x * s + e.z * c)); }
  /* baş önce deliğin yanında alçalır, sonra kütük boyunca kayar: delikte sırayla burun deliği, yanak, göz görünür; ağız hep deliğin altında kalır */
  function kutukKay() { return A.alt === 0 ? -2.1 : -2.1 * (1 - yum(0.55, 1.4, A.altT)); }
  function kutuk(dt, o) {
    G.agizKap = 1; G.cene = 1; G.sasiH = 1.35; /* göz dışa döner: bebek delikten bize bakar, ortada */ kutukHedef(vb); var kx = vb.x, yon = vb.y, kz = vb.z;
    if (A.alt === 0) { bakYer(BUDAK.x, BUDAK.y, BUDAK.z, 0.5); var u = yanas(kx, kz, yon, A.gorunur ? 2.8 : 6, dt); if (A.gozIst && (u < 1.2 || A.altT > 3)) { oyna('egil_bak', { dongu: true, giris: 1.5 }); ses('mirilti'); A.nf = 1.4; sonraki(); } else if (o.m > 361) cayira(); }
    else {
      if (G.mix && A.altT > 0.35) { G.kemik.goz_L.getWorldPosition(vb); A.dxk = yak(A.dxk, BUDAK.x - 0.5 - (vb.x - T.x), 9, dt); A.dzk = yak(A.dzk, BUDAK.z - (vb.z - T.z), 9, dt); kx = A.dxk; kz = A.dzk + kutukKay(); } else { A.dxk = kx; A.dzk = kz - kutukKay(); }
      yanas(kx, kz, yon, A.altT < 2.2 ? 3.4 : 1, dt); bak.guc = 0; merakliGoz(A.altT - 0.2); if (A.altT > 3.55 && A.nf > 0) { A.nf = 0; ses('nefes'); } // sonunda burnundan pıff
      if (G.mix) { G.kemik.goz_L.getWorldPosition(vb); if (A.altT > 0.5) G.ekP = kis(G.ekP + kis(vb.y - BUDAK.y + 0.06, -0.3, 0.3) * dt * 1.3, -0.7, 0.7); }
      /* Feza yavruyu sustururken göz delikte bekler (susTik); susBitti: minik hapşırığa şaşar, gözünü kırpar, "çok yaşa" der gibi çekilir */
      if (A.sus) { A.susT += dt; A.susT2 = 0; var u = A.susT; G.bebekH = u < 1 ? 1.6 : 1.45; G.kisik = (u > 0.35 && u < 0.55) || (u > 0.75 && u < 0.95) ? 1 : 0; G.kirp = 1; G.gozYH = 0; G.kalkH = 0.2;
        if (u > 0.9 && A.sus < 2) { A.sus = 2; ses('mirilti'); } if (u > 1.0) { T.x -= 2.2 * dt * (u - 1); konumla(); G.ekP = yak(G.ekP, -0.4, 3, dt); } }
      else if (A.tik) { A.tikT += dt; if (A.tikT < 0.5) { G.bebekH = 1.3 + 0.1 * A.tik; G.gozYH = (A.tik & 1 ? 0.1 : -0.1); G.kisik = 0; } }
      var son = A.sus ? A.susT > 1.6 : A.altT > 15; /* ilk okşama ~6 sn'de gelir: göz sus anı boyunca delikte kalsın */
      if (son && bir()) { DV.olay('sahneBitti', { ad: 'kutuk_goz', kim: 'trex' }); A.sonT = A.altT; } if (son && A.altT > (A.sonT || 0) + 0.6) cayira();
    }
  }
  /* meraklı dev: bebek sağa sola kayar, büyür küçülür, bir kez yavaşça kırpar */
  function merakliGoz(t) {
    G.kalkH = 0.10; G.gozYH = t < 1.5 ? 0 : t < 2.05 ? 0.1 : t < 2.6 ? -0.09 : 0; G.bebekH = t < 1.3 ? 1.45 : t < 2.1 ? 1.35 : t < 3 ? 1.5 : 1.6; /* bebek hep iri ve belirgin */
    G.kisik = t > 2.55 && t < 2.83 ? Math.sin(PI * kis((t - 2.55) / 0.28, 0, 1)) : 0; G.kirp = 1;
  }
  function cayira() { G.sasiH = 0; HK.faz = 'yuru'; HK.tur = 1; HK.t = 0; D.heykel = null; birak(); G.agizKap = 0; G.kisik = 0; G.kalkH = 0; G.gozYH = 0; G.bebekH = 1; A.dxk = A.dzk = 0; A.gozIst = false; G.ekP = 0; hal('gizli'); A.cyd = undefined; A.goz = 'baska'; A.gozT = 3; }

  /* çayır: kırmızı ışık – yeşil ışık */
  function gordum(v) { A.gordu = v; if (Math.abs(v - A.oranS) > 0.02 || (v === 0 && A.oranS !== 0)) { A.oranS = v; DV.olay('gordu', { oran: v }); } }
  /* çayırda hep yolun solunda ve Feza'nın ilerisinde: üstüne gelmez, önünden geçmez, bütün gövdesi kadrajda */
  function cayirDur(dt, o, fezaya) {
    A.yanS = -1; if (fezaya) { hizla(0, dt, 5, 9); sur(Math.atan2(o.x - T.x, o.z - T.z), dt, 2.4); konumla(); A.yuz = T.yon; return; }
    var hm = kis(o.m + 11.5, 384, 449), hd = A.cyd = yak(A.cyd === undefined ? T.d : A.cyd, kis(o.d - 6, -9, -6), 1, dt), ux = Y.egri(hm) + hd - T.x, uz = -hm - T.z, u = Math.hypot(ux, uz), yh = u > 1.2 ? Math.atan2(ux, uz) : rayYon(T.m), f = Math.abs(fark(T.yon, yh)); /* baktığı yöne yürür: yana ve geriye kaymaz; önce döner, sonra adım atar */
    hizla(u > 0.6 ? kis(u * 1.1 + A.fv * 0.6, 0, A.fv + 4) * (1 - yum(0.3, 1.2, f)) : 0, dt, 6, 9); sur(yh, dt, kar(2.1, 1.5, yum(2, 5, T.hiz)));
    if (T.m < o.m + 5 && T.m > o.m - 4 && T.d > o.d - 4.6) { T.x -= Math.min(T.d - o.d + 4.6, 3 * dt); konumla(); } /* Feza'ya sokulmaz */ A.yuz = T.yon; A.vm = T.hiz; A.dv = 0;
  }
  /* HEYKEL OYUNU: T. rex yolun yanında koklayarak dolanır; "hm?" deyip bakınca Feza heykel olur. 3 tur; kıpırdarsa gıdıklar. Ceza yok. */
  var HK = { faz: 'yuru', tur: 1, t: 0 }, DH = { faz: 'yuru', tur: 1, t: 0 }; /* DH: durum.heykel (yalnız yuru|uyari|bak|bitti) */
  function faz(f) { HK.faz = f; HK.t = 0; A.k1 = 0; A.k2 = 0; if (f === 'gidik') { DV.olay('heykelGidik', { tur: HK.tur }); return; } DH.faz = f; DH.tur = HK.tur; DH.t = 0; D.heykel = DH; DV.olay('heykel', { faz: f, tur: HK.tur }); }
  /* dev kütüğün yanından ayrılış: önce geri çekilip döner, sonra yanından yürür; başı, kolu, ayağı kütüğün kabuğundan içeri girmez */
  function kutuktenAyril(dt, v) {
    var hm = T.m + 4, yh = Math.atan2(Y.egri(hm) - 7.4 - T.x, -hm - T.z), f = Math.abs(fark(T.yon, yh)); hizla(f > 1 ? -2.4 : f > 0.45 ? 1.6 : v, dt, 5, 9); sur(yh, dt, 2.3);
    for (var s = -1.7, en = 0; s < 5.2; s += 1.7) { var x = T.x + Math.sin(T.yon) * s, m = -(T.z + Math.cos(T.yon) * s); if (m > 344 && m < 366) en = Math.max(en, x - Y.egri(m) + 3.1 + (s > 3 ? 0.7 : 1.5)); }
    if (en > 0) { T.x -= Math.min(en, 3.2 * dt); konumla(); }
  }
  function gizli(dt, o) {
    var f = HK.faz; gordum(0); G.hopH = 0;
    if (f !== 'gidik' && T.m < 366 && T.d < -1 && o.m < 368) { kutuktenAyril(dt, o.m > 350 ? (A.gorunur ? 6.2 : 10) : 4); bak.guc = yak(bak.guc, 0, 3, dt); A.yuz = undefined; A.vm = T.hiz; A.dv = 0; return; }
    if (f !== 'gidik' && T.m < 374 && o.m < 368) { rayda(o.m > 350 ? (A.gorunur ? 6.2 : 10) : 4, dt, 4); bak.guc = yak(bak.guc, 0, 3, dt); A.yuz = undefined; A.vm = T.hiz; A.dv = 0; return; }
    if (D.kontrol) HK.t += dt; var t = HK.t; if (D.heykel) DH.t = t;
    if (f === 'yuru') { /* sırtı dönük, burnu yerde, kuyruk sallanır */
      cayirDur(dt, o, false); bakYer(T.x + Math.sin(T.yon - 0.75) * 9, T.y + 1, T.z + Math.cos(T.yon - 0.75) * 9, 0.8, 0.8); /* başı yola dönük koklar: gövdesinin arkasında kaybolmaz */ G.cokTaban = 0; G.egPH = 0; var sn = Math.sin(D.t * 2.2);
      G.ekP = yak(G.ekP, 0.6 + 0.12 * Math.sin(D.t * 9), 5, dt); G.yatikH = 0.22 * sn; G.salKuy = 1.4; G.bebekH = 1.2; G.kolH = 0.2;
      if ((A.k2 -= dt) < 0) { A.k2 = 1.5; ses('kokla'); }
      yuruSaka(t, dt);
      if (D.kontrol && t > (HK.tur === 2 ? 2.4 : 3) && (t > (HK.tur === 1 ? 4.5 : HK.tur === 2 ? 2.8 : 5.5) || o.m > (HK.tur === 1 ? 392 : HK.tur === 2 ? 420 : 443))) { G.zip = G.salla = G.oturH = G.kisik = 0; faz('uyari'); }
    } else if (f === 'uyari') { /* kulak kabartır, kuyruk durur, "hm?" */
      T.hiz = 0; konumla(); bak.guc = 0; G.salKuy = 0; G.ekP = yak(G.ekP, -0.4, 8, dt); G.kalkH = 0.22; G.bebekH = 1.5; G.yatikH = 0.32 * yum(0, 0.3, t);
      if (bir()) { if (G.klip.kulak) oyna('kulak', { bekle: true, giris: 5 }); ses('homur'); }
      if (t > 1.2) { birak(); faz('bak'); }
    } else if (f === 'bak') { /* döner, kocaman gözlerle süzer; her turda ayrı şaka */
      bakFeza(1, 1.2); G.salKuy = 0; G.bebekH = 1.6; G.kalkH = 0.28; G.yatikH = (HK.tur & 1 ? 0.55 : -0.55) * yum(0.2, 0.9, t); /* başını merakla yana eğer */
      if (HK.tur === 3) { koklaYakin(dt, o, t); if (HK.faz !== 'bak') return; }
      else { yakindanBak(dt, o); basHiza(dt, o.y + (HK.tur === 2 ? 2.05 : 2.3) + 0.1 * Math.sin(t * 3)); G.tekH = HK.tur === 2 && t > 0.6 && t < 1.3 ? 0.7 : 0; /* 2. tur: tek gözünü kısar */ }
      if (HK.tur === 1) G.kisik = t > 1.3 && t < 1.55 ? 1 : 0;
      else if (HK.tur === 2) { if (t > 0.5 && A.k2 < 1) { A.k2 = 1; ses('mirilti'); } }
      else { G.sasiH = t > 1.7 && t < 2.3 || t > 2.7 && t < 3.0 ? 0.75 : 0; G.dAcK = 0; /* burnuna tüy konar; ağız kapalı */ }
      if (HK.tur > 1 && D.kontrol && t > 0.5 && t < (HK.tur === 3 ? 3.4 : 2.5) && o.hiz > 0.7) { birak(); G.tekH = 0; D.heykel.yakin = false; G.cokTaban = G.egPH = 0; G.salla = G.sasiH = G.kisik = 0; G.dAcK = 0; faz('gidik'); ses('homur'); hoot(); A.kukreBek = 0; return; }
      if (t > (HK.tur === 3 ? 5.6 : HK.tur === 2 ? 1.5 : 2.8)) turSonu();
    } else if (f === 'gidik') { /* "aa!" gelir, burnuyla gıdıklar, sonra kelebeğe dalar */
      var yh = Math.atan2(o.x - T.x, o.z - T.z), u = Math.hypot(o.x - T.x, o.z - T.z); bakFeza(1, 1.4); G.bebekH = 1.55; G.salKuy = 2.4;
      if (t < 2.4) { /* her turda Feza'nın önüne geçer (yandan değil): 5,5 m ileride, çevresinden dolanarak */
        var gm = o.m + 5.4 + (A.gr || 0), gx = Y.egri(gm) + o.d - 0.8 - T.x, gz = -gm - T.z, gu = Math.hypot(gx, gz), gv = Math.min(gu * 3, 4.4, 0.6 + 9 * t) * dt; if (gu > 0.02) { T.x += gx / gu * Math.min(gv, gu); T.z += gz / gu * Math.min(gv, gu); } gx = T.x - o.x; gz = T.z - o.z; gu = Math.hypot(gx, gz); var gR = 5.3 + (A.gr || 0); if (gu < gR && gu > 0.1) { gu = Math.max(gR - gu > 0.1 ? gu + 5 * dt : gR, 0.1) / gu; T.x = o.x + gx * gu; T.z = o.z + gz * gu; } T.hiz = yak(T.hiz, gv / Math.max(dt, 1e-3), 8, dt); G.donV = 0; T.yon += fark(T.yon, yh) * (1 - Math.exp(-5.5 * dt)); A.yuz = T.yon; konumla(); G.hopH = 0.4; var hz2_ = Math.abs(fark(T.yon, yh)) < 0.45; if (!hz2_ && !A.grH) A.gr = 1; A.grH = hz2_ && u < 7.6; A.ykG = yak(t < 0.05 ? 0 : A.ykG || 0, A.grH ? 1 : 0, 4, dt); var yk_ = A.ykG; /* önce karşısına geçip döner, sonra eğilir */ G.cokTaban = 1.45 * yk_; G.egPH = 0.24 * yk_; if (A.grH && G.mix && G.ucu) { G.kemik.burun.updateWorldMatrix(true, false); vb.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld); var bu = Math.hypot(vb.x - o.x, vb.z - o.z), bi = (vb.x - o.x) * (T.x - o.x) + (vb.z - o.z) * (T.z - o.z) > 0 ? 1 : -1; A.gr = kis((A.gr || 0) + (0.62 + 0.05 * Math.sin(t * 24) - bu * bi) * dt * 5, -0.4, 2.4); var bk_ = 0.6 - bu * bi, yy_ = 0; if (bk_ > 0) { var bg_ = Math.min(bk_, 7 * dt) / Math.max(u, 0.5); T.x += (T.x - o.x) * bg_; T.z += (T.z - o.z) * bg_; konumla(); yy_ = Math.min(1.3, bk_ * 3); } /* burnu gövdeye değecekse baş kalkar, kendisi geri çekilir */ G.ekP = kis(G.ekP + kis(vb.y - o.y - 0.72 - yy_ - 0.05 * Math.sin(t * 24 + 1), -0.6, 0.6) * dt * (vb.y < o.y + 0.5 + yy_ ? 14 : 4), -0.5, 0.8); } else { A.gr = Math.max(A.gr || 0, 0.8); G.ekP = yak(G.ekP, 0.1, 7, dt); } /* burnunun ucuyla karnını gıdıklar: içine girmez */ G.kisik = u < 7 ? 1 : 0; if (u < 7 && (A.k2 -= dt) < 0) { A.k2 = 0.6; ses('gidik'); } }
      else { G.kisik = 0; G.cokTaban = G.egPH = 0; cayirDur(dt, o, true); G.sasiH = 1; G.ekP = yak(G.ekP, -0.15, 5, dt); }
      if (t > 3.6) turSonu();
    }
    if (HK.faz !== 'gidik' && !(HK.faz === 'bak' && HK.tur === 3)) fezadanAyril(o, dt); else if (HK.faz === 'bak' && HK.t > 4.4 || HK.faz === 'gidik' && HK.t > 2.4) fezadanAyril(o, dt);
  }
  /* gövdesi, ayakları ve kuyruğu Feza'nın üstünden geçmez: omurga çizgisi ondan en az 2,6 m uzak kalır */
  function fezadanAyril(o, dt) {
    var sn = Math.sin(T.yon), cs = Math.cos(T.yon), dx = o.x - T.x, dz = o.z - T.z, s = kis(dx * sn + dz * cs, -4.5, 3.6), nx = dx - sn * s, nz = dz - cs * s, u = Math.hypot(nx, nz), R = 2.6; if (u >= R) return;
    if (u < 0.05) { nx = cs; nz = -sn; u = 1; } var g = Math.min(R - u, 5 * dt) / u; T.x -= nx * g; T.z -= nz * g; konumla();
  }
  /* bakarken karenin ortasına gelir (burun Feza'ya 7-9 m), çömelip başını Feza'nın hizasına indirir */
  var bh = V();
  /* 3. tur: usulca gelir, koca başını Feza'nın önüne indirip iki kez koklar, "hıh" deyip sevimli şaşkınlıkla döner gider */
  function koklaYakin(dt, o, t) {
    var x0 = T.x, z0 = T.z;
    if (t < 4.4) {
      G.cokTaban = 1.6 * yum(0.3, 1.9, t); G.egPH = 0.2; D.heykel.yakin = t > 0.3; G.agizKap = 1; G.yatikH = 0.3 * yum(1.6, 2.2, t) * (1 - yum(3.8, 4.1, t));
      if (G.mix && G.ucu) {
        G.kemik.burun.updateWorldMatrix(true, false); vb.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld);
        var koku = t > 2.3 && t < 3.6 ? Math.max(0, Math.sin((t - 2.3) * PI / 0.4)) * ((t - 2.3) % 0.8 < 0.4 ? 1 : 0) : 0; /* iki kısa koklama: burun minik minik uzanır */
        var hm = o.m + 0.68 - 0.1 * koku, hx = Y.egri(hm) + o.d - 0.2, hz = -hm, hy = o.y + 1.05 + 0.06 * koku;
        var k = Math.min(1, 3.2 * dt), ax = (hx - vb.x) * k, az = (hz - vb.z) * k, u = Math.hypot(ax, az), en = 6 * dt; if (u > en) { ax *= en / u; az *= en / u; }
        if (t < 3.9) { T.x += ax; T.z += az; konumla(); G.ekP = kis(G.ekP + kis(vb.y - hy, -0.6, 0.6) * dt * 4, -0.5, 0.22 + 0.78 * yum(1.8, 2.45, t)); } /* yaklaşırken baş yukarıda; koklarken yumuşakça iner */
        else G.ekP = yak(G.ekP, -0.15, 7, dt);
      }
      G.donV = 0; T.yon += fark(T.yon, Math.atan2(o.x - T.x, o.z - T.z)) * (1 - Math.exp(-4 * dt)); A.yuz = T.yon;
      if (t > 2.3 && A.k2 < 1) { A.k2 = 1; ses('kokla'); DV.olay('heykelKokla', { no: 1 }); }
      if (t > 3.1 && A.k2 < 2) { A.k2 = 2; ses('kokla'); DV.olay('heykelKokla', { no: 2 }); }
      if (t > 3.9) { if (A.k2 < 3) { A.k2 = 3; ses('homur'); DV.olay('heykelKokla', { no: 0 }); } G.bebekH = 1.0; G.kalkH = 0.34; } /* "hıh?": irkilmeden, şaşkın */
    } else { /* döner gider */
      D.heykel.yakin = false; bak.guc = 0; G.cokTaban = yak(G.cokTaban, 0, 3, dt); G.egPH = 0; G.ekP = yak(G.ekP, 0.1, 4, dt); G.yatikH = 0.35 * Math.sin(t * 9);
      var git_ = rayYon(T.m) + 0.9; hizla(Math.abs(fark(T.yon, git_)) < 1.1 ? 4.2 : 0, dt, 7, 7); sur(git_, dt, 2.6); A.yuz = T.yon; return; /* olduğu yerde döner, ileri-yana uzaklaşır: Feza'nın içinden geçmez */
    }
    T.hiz = Math.hypot(T.x - x0, T.z - z0) / Math.max(dt, 1e-3);
  }
  function yakindanBak(dt, o) {
    var x0 = T.x, z0 = T.z, yak_ = HK.tur === 2 ? 2.4 * yum(0.5, 1.8, HK.t) : 0, hm = o.m + 12.6 - yak_, hd = o.d - 1.3, dm = hm - T.m, dd = hd - T.d, u = Math.hypot(dm, dd), v = Math.min(u * 2.4, 3.4); /* en çok 3,4 m/sn: ayakları adım adım basar */
    A.kv = yak(A.kv && HK.t > 0.05 ? A.kv : 0, v, 5, dt); if (u > 0.01) { var p = Math.min(1, A.kv * dt / u); T.m += dm * p; T.d += dd * p; } if (T.m < o.m + 9.5 - yak_) T.m += Math.min((o.m + 9.5 - yak_ - T.m) * 3, 3.4) * dt; /* yürüyen Feza'nın da burnuna girmesin */ T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); G.donV = 0;
    T.hiz = Math.hypot(T.x - x0, T.z - z0) / Math.max(dt, 1e-3); T.yon += kis(fark(T.yon, Math.atan2(o.x - T.x, o.z - T.z)) * (1 - Math.exp(-4 * dt)), -2.1 * dt, 2.1 * dt); A.yuz = T.yon;
  }
  function basHiza(dt, y) { G.cokTaban = 0.6 * yum(0, 0.6, HK.t); G.egPH = 0.12; /* dizler hafif bükülü, ayaklar görünür */ if (!G.mix || !G.kemik.bas) return; G.kemik.bas.getWorldPosition(bh); G.ekP = kis(G.ekP + kis(bh.y - y, -0.8, 0.8) * dt * 3.6, -0.4, 1.0); }
  /* yürürken oyalanır: 1. turda uçuşan tüyü kovalar, 2. turda poposunu kaşır, 3. turda çiçek koklayıp hapşırır */
  function yuruSaka(t, dt) {
    G.zip = 0; G.salla = 0; G.oturH = 0; G.kisik = 0;
    if (HK.tur === 2 && t > 0.7 && t < 2.6) { /* ufka seslenir, dinler: birini arıyor */ var a_ = T.yon + (t < 1.7 ? 0.7 : -0.7), ag_ = t > 0.9 && t < 1.7; bakYer(T.x + Math.sin(a_) * 14, T.y + 6, T.z + Math.cos(a_) * 14, 1, 0.9); G.ekP = yak(G.ekP, ag_ ? -0.4 : -0.1, 7, dt); G.dAcK = ag_ ? 0.42 : 0; G.kalkH = 0.3; G.bebekH = 1.6; G.salKuy = 0.2; if (t > 0.9 && A.k1 < 1) { A.k1 = 1; G.hoot = 1.1; cagir(); } return; } G.dAcK = 0;
    if (HK.tur === 1) { if (t < 0.6) return; var h = Math.abs(Math.sin(t * 4.2)); G.zip = 0.7 * h; G.ekP = yak(G.ekP, -0.42 + 0.2 * Math.sin(t * 2.7), 7, dt); G.yatikH = 0.4 * Math.sin(t * 3.1); G.dAcK = h > 0.7 ? 0.5 : 0; G.kolH = 1; G.bebekH = 1.55; }
    else if (HK.tur === 2) { if (t < 2.6 || t > 5.2) return; var k = Math.sin(t * 17); G.cokTaban = 0.45 + 0.3 * Math.abs(Math.sin(t * 8.5)); G.egPH = -0.2; G.yatikH = 0.5 + 0.1 * k; G.kuyK = 0.14 * k; G.salKuy = 2.8; G.ekP = yak(G.ekP, 0.05, 5, dt); G.kisik = 1; if ((A.ses -= dt) < 0) { A.ses = 1.4; ses('mirilti'); } }
    else { if (t < 0.8 || t > 4.4) return; var u = t - 0.8; G.cokTaban = 0.3; G.ekP = yak(G.ekP, u < 2 ? 0.75 + 0.05 * Math.sin(u * 18) : u < 2.45 ? -0.5 : 0.35, u < 2.45 ? 5 : 13, dt); G.kisik = u > 0.7 && u < 2.5 ? 1 : 0; G.salla = u > 2.45 && u < 3 ? 0.9 : 0; if (u > 0.5 && A.k1 < 1) { A.k1 = 1; ses('kokla'); } if (u > 2.4 && A.k1 < 2) { A.k1 = 2; ses('hapsir'); } }
  }
  function turSonu() {
    birak(); G.tekH = 0; if (D.heykel) D.heykel.yakin = false; G.sasiH = G.kisik = G.salla = G.yatikH = G.kalkH = 0; G.dAcK = 0; G.bebekH = 1; G.cokTaban = G.egPH = 0; G.ekP = 0;
    if (HK.tur < 3) { HK.tur++; faz('yuru'); return; }
    faz('bitti'); bitirBakis(); var o = D.oyuncu; A.uyudu = true; hal('uyu'); A.um = kis(Math.max(T.m, o.m + 8), 384, 444); A.ud = -6.3;
  }
  function bitirBakis() { A.goz = 'baska'; A.gozT = 3; G.kalkH = 0; G.kolH = 0; G.salla = 0; G.sasiH = 0; G.yatikH = 0; G.ekP = 0; G.hopH = 0; G.salKuy = 0; }
  /* çayırın son üçte biri: esner, oturur, uyuyakalır, horlar; Feza parmak ucunda geçince tüy uyandırır */
  function uyu(dt, o) {
    bak.guc = 0; T.tehdit = 0;
    var yuz = rayYon(T.m) + PI + 0.9; // yarı yandan: yüzü yola ve Feza'ya dönük
    if (A.alt === 0) { var ux = Y.egri(A.um) + A.ud - T.x, uz = -A.um - T.z, uu = Math.hypot(ux, uz), var_ = uu < 0.5 || A.altT > 3.4; /* yatacağı yere yürür, sonra döner */
      if (!var_) { hizla(Math.min(uu * 2, 4.6), dt, 9, 9); sur(Math.atan2(ux, uz), dt, 3); A.vt = A.altT; } else { hizla(0, dt, 5, 9); if (T.hiz > 0.1) ilerle(dt); T.yon += kis(fark(T.yon, yuz) * (1 - Math.exp(-5 * dt)), -2.6 * dt, 2.6 * dt); konumla(); }
      if (A.altT > 1.3 && var_ && A.altT - (A.vt || 0) > 0.9) { A.vt = 0; T.hiz = 0; sonraki(); hoot(); G.hoot = 1.3; A.kukreBek = 0; ses('nefes'); } return; }
    if (A.alt < 4) T.yon += kis(fark(T.yon, yuz) * (1 - Math.exp(-5 * dt)), -2.6 * dt, 2.6 * dt);
    T.hiz = 0; G.donV = 0; konumla();
    if (A.alt === 1) { G.kisik = yum(0.2, 0.8, A.altT); G.ekP = yak(G.ekP, A.altT > 0.6 ? 0.6 : -0.3, 3, dt); G.oturH = A.altT > 0.5 ? 1 : 0; G.yatikH = 0.2; if (A.altT > 1.1) { sonraki(); A.k2 = 0.3; } return; }
    if (A.alt === 2) { var n = Math.sin(A.altT * 2.4); G.oturH = 1; G.kisik = 1; G.kirp = 1; G.agizKap = 1; G.ekP = yak(G.ekP, 0.6 + 0.07 * n, 5, dt); G.yatikH = 0.3; G.cokTaban = yak(G.cokTaban, 0.95 + 0.07 * n, 4, dt); G.salKuy = 0.15;
      if ((A.k2 -= dt) < 0) { A.k2 = 2.6; DV.olay('trexSes', { tur: 'horla' }); }
      if (o.m > T.m + 3.5) { sonraki(); } return; }
    if (A.alt === 3) { var t = A.altT; /* uyanır: kocaman esner, gerinir, ayağa kalkar */
      G.kisik = t < 1.5 ? 1 : 0; G.oturH = t < 0.7 ? 1 : 0; G.cokTaban = 0; G.bebekH = 1.4; G.agizKap = t < 0.3 ? 1 : 0; G.kolH = t > 0.5 && t < 1.6 ? 0.8 : 0; G.ekP = yak(G.ekP, t < 1.5 ? -0.45 : 0, 4, dt); G.yatikH = t < 1.5 ? 0.25 : 0;
      if (t > 0.35 && bir()) { hoot(); G.hoot = 1.2; ses('nefes'); } if (t > 1.9) { G.kolH = 0; A.vm = 0; A.dv = 0; A.fm = o.m; sonraki(); } return; }
    G.salKuy = 1; G.bebekH = 1.35; bakFeza(1, 0.6); /* arkasından tıpış tıpış gelir; önüne geçmez */
    var hm = o.m - 11; if (hm > T.m + 0.3) kay(hm, -3.5, dt, o, 7); else { T.hiz = 0; konumla(); }
    T.yon += fark(T.yon, T.hiz > 0.5 ? rayYon(T.m) : Math.atan2(o.x - T.x, o.z - T.z)) * (1 - Math.exp(-4 * dt));
  }
  /* UZUNBOYUN ASANSÖRÜ: Feza yükselirken T. rex nehre dalar, sıçrata sıçrata geçer, yukarı şaşkın bakar */
  function suda(dt, o) {
    var N = Y.NEHIR, inmis = !D.binekFaz || D.binekFaz === 'bitti' || D.binekFaz === 'in', hm = inmis ? (o.m < 554 && T.m < N.m1 - 3 ? Math.min(536, o.m - 9) : Math.max(N.m1 + 2, o.m - BURUN - 6)) /* Feza kıyıdan uzaklaşana dek suda bekler: kameranın dibinden geçmez */ : D.binekFaz === 'bin' ? Math.min(533, o.m - 15) : Math.min(533, o.m - 7), ic = T.m > N.m0 - 1 && T.m < N.m1 + 1, v = hm > T.m ? kis((hm - T.m) * (inmis ? 2 : 0.5), 0.8, inmis ? 9 : 4.5) : 0;
    hizla(v, dt, 3, D.binekFaz === 'bin' ? 14 : 5); T.m += T.hiz * dt; T.d = yak(T.d, inmis ? (onden() ? -1.4 : -4.4) : T.m < 520 ? acikD(T.m, 3.6) : 4.7, inmis ? 1.8 : 1.2, dt); /* karaya çıkarken uzunboyundan ayrılır, yolun ortasına geçer */ T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); G.donV = 0; G.zip = yak(G.zip || 0, ic ? kis(N.y - 1.45 + 0.16 * Math.sin(D.t * 4.2) - G.y, -1.6, 3) * yum(N.m0 + 7, N.m0 + 13, T.m) * (1 - yum(N.m1 - 7, N.m1 - 1, T.m)) /* kıyıda toprağa batmaz: suya girdikçe alçalır */ : 0, 3, dt); G.egPH = ic ? inmis ? 0 : 0.22 + 0.06 * Math.sin(D.t * 4.2) : 0; /* neşeyle yüzer: gövde yatay, sırt su yüzünde, baş hafif yukarıda */
    T.yon += fark(T.yon, (ic ? Math.atan2(o.x - T.x, o.z - T.z) : rayYon(T.m)) + 0.25 * Math.sin(D.t * 0.8)) * (1 - Math.exp(-3 * dt));
    bakFeza(ic && !inmis ? 0.35 : 1, 0.8); G.bebekH = 1.6; G.kalkH = 0.2; G.salKuy = 2; G.kolH = ic ? 1.3 : 0.3; G.hopH = ic ? 0.3 : 0; G.ekP = yak(G.ekP, inmis ? 0.12 : ic ? -0.42 : -0.35, 3, dt); G.yatikH = 0.28 * Math.sin(D.t * 2.1); G.dAcK = 0.25;
    if (ic && !A.k1) { A.k1 = 1; if (G.klip.yuz) oyna('yuz', { dongu: true, giris: 2.5 }); ses('homur'); } if ((!ic || inmis && T.m > N.m1 - 9) && A.k1 === 1) { A.k1 = 2; birak(); ses('hapsir'); G.salla = 1; }
    if (A.k1 === 2) G.salla = Math.max(0, G.salla - dt);
    if (ic && (A.k2 -= dt) < 0) { A.k2 = 0.28; A.sira2 = (A.sira2 || 0) + 1; var y_ = A.sira2 & 1 ? 1.6 : -1.6; adimOlay(T.x + Math.cos(T.yon) * y_, T.z - Math.sin(T.yon) * y_, 1, y_ > 0 ? 'L' : 'R'); }
    if (inmis && !ic && T.m >= N.m1 + 1 && (o.m >= 562 || DV.kamera && DV.kamera.on > 0.45)) { birak(); G.zip = 0; hal('silk'); } /* önden bakış dönünce silkelensin */
  }
  /* karşı kıyıda köpek gibi silkelenir: gövde, baş, kuyruk hızlı hızlı sallanır, su damlaları saçılır; sonra koşar */
  var SL = { x: 0, y: 0, z: 0, guc: 0.7, ayak: 'L', su: true };
  function silk(dt, o) {
    var t = A.t, g = yum(0.1, 0.35, t) * (1 - yum(1.3, 1.6, t)), s = Math.sin(t * 26);
    var yk_ = o.m - BURUN - 5.5 - T.m; hizla(yk_ > 0.3 ? kis(yk_ * 1.5, 1, 7) : 0, dt, 9, 14); T.m += T.hiz * dt; T.d = yak(T.d, -1.4, 1.8, dt); T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); G.donV = 0; T.yon += fark(T.yon, Math.atan2(o.x - T.x, o.z - T.z)) * (1 - Math.exp(-5 * dt)); bakFeza(0.5, 1); /* yaklaşarak silkelenir, Feza'yı geçmez */
    G.salla = 1.4 * g; G.yatikH = 0.6 * g * s; G.egimZ = 0.13 * g * Math.sin(t * 26 + 1); G.kuyK = 0.2 * g * Math.sin(t * 26 + 2); G.salKuy = 1 + 2 * g; G.cokTaban = 0.45 * g; G.kisik = g > 0.5 ? 1 : 0; G.kolH = g; G.ekP = yak(G.ekP, 0.15, 6, dt);
    if (bir()) { if (G.klip.silkin) oyna('silkin', { giris: 6 }); ses('homur'); DV.olay('trexSilk', { basla: true }); }
    if (g > 0.3 && (A.k2 -= dt) < 0) { A.k2 = 0.09; var i = (A.sira2 = (A.sira2 || 0) + 1), a = i * 2.4, r = 1.3 + (i % 3) * 0.5, ileri = (i % 5) - 2; SL.x = T.x + Math.cos(T.yon) * Math.cos(a) * r + Math.sin(T.yon) * ileri; SL.z = T.z - Math.sin(T.yon) * Math.cos(a) * r + Math.cos(T.yon) * ileri; SL.y = T.y + 2.4 + Math.sin(a) * 1.2; DV.olay('trexAdim', SL); }
    if (t > 1.7) { G.salla = G.yatikH = G.kuyK = G.cokTaban = G.kolH = G.egimZ = 0; G.kisik = 0; birak(); DV.olay('trexSilk', { basla: false }); if (araAl(o) > 12 && !onden()) { T.m = o.m - BURUN - 12; T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); } basKovala(); A.dongu = 0; A.yakT = 0; }
  }
  /* uyku balonu */
  var BALON = null, CICEK = null;
  function cicekKur(c) {
    var g = new THREE.Group(), sap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1, 8), new THREE.MeshStandardMaterial({ color: 0x3f9a35 })), bas = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: 0xff5fa2, emissive: 0x551030 }), i, p;
    sap.position.y = 0.5; for (i = 0; i < 7; i++) { p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), pm); p.scale.y = 0.35; p.position.set(Math.cos(i * 0.898) * 0.38, 0, Math.sin(i * 0.898) * 0.38); bas.add(p); }
    p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0x553a00 })); p.position.y = 0.06; bas.add(p); g.add(sap, bas); g.visible = false; c.sahne.add(g); CICEK = { g: g, sap: sap, bas: bas, var: false };
  }
  function cicekCiz() { /* çiçek burnunun dibinde; hapşırınca fırıl fırıl uçar gider */
    if (!CICEK) return; var t = HK.t - 0.8, v = A.hal === 'gizli' && HK.faz === 'yuru' && HK.tur === 3 && t > 0 && t < 3.6 && !!G.kemik.burun; CICEK.g.visible = v; if (!v) return;
    var u = Math.max(0, t - 2.4), sx = Math.sin(T.yon), sz = Math.cos(T.yon); G.kemik.burun.getWorldPosition(CICEK.g.position);
    CICEK.g.position.x += sx * (0.65 + u * 9); CICEK.g.position.z += sz * (0.65 + u * 9); CICEK.g.position.y += -1.0 + u * 5 - (1 - yum(0, 0.4, t)) * 2; CICEK.g.rotation.set(u * 11, T.yon, u * 7); CICEK.g.scale.setScalar(Math.max(0.001, 1.35 * yum(0, 0.6, t) * (1 - yum(2.9, 3.55, t)))); /* büyüyerek gelir, uçarken küçülerek kaybolur */
  }
  function balonKur(c) {
    var g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xbfefff, transparent: true, opacity: 0.55, depthWrite: false })), b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    b.position.set(0.42, 0.55, 0.62); var h = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 28), new THREE.MeshBasicMaterial({ color: 0x1b1420 })); g.add(a, b, h); g.visible = false; c.sahne.add(g); BALON = { g: g, h: h };
  }
  function balonCiz(c) {
    if (!BALON) return; var v = A.hal === 'uyu' && A.alt === 2 && !!G.kemik.burun; BALON.s = kis((BALON.s || 0) + (D.dt || 1 / 60) / (v ? 0.4 : -0.2), 0, 1); BALON.g.visible = BALON.s > 0.01; if (!v) { if (BALON.son) BALON.g.scale.setScalar(Math.max(0.001, BALON.son * BALON.s)); return; } /* büyüyerek gelir, küçülerek gider */
    var f = (A.altT % 2.6) / 2.6, r = 0.12 + 0.36 * Math.sin(PI * Math.min(1, f * 1.08)); G.kemik.burun.getWorldPosition(BALON.g.position);
    BALON.g.position.x += Math.sin(T.yon) * (0.5 + r * 0.8); BALON.g.position.z += Math.cos(T.yon) * (0.5 + r * 0.8); BALON.g.position.x += Math.cos(T.yon) * 0.75; BALON.g.position.z -= Math.sin(T.yon) * 0.75; BALON.g.position.y -= 0.45; BALON.g.scale.setScalar(r); BALON.son = r; BALON.g.scale.setScalar(Math.max(0.001, r * BALON.s)); BALON.h.quaternion.copy(c.kamera.quaternion);
  }
  var PUSU = [451.5, 17];
  function pusuya() { yerlestir(PUSU[0], PUSU[1], Math.atan2(Y.egri(461) - Y.egri(PUSU[0]) - PUSU[1], -9.5)); hal('pusu'); }
  function pusu(dt, o) { T.hiz = 0; konumla(); bakFeza(1, 0.6); if (dururMu(dt)) hal('gizli'); }
  /* çocuk uzun süre hiç kıpırdamıyorsa T. rex geri gelir; bir hapşırık onu ileri yuvarlar */
  function dururMu(dt) { A.durT = A.fv < 0.4 && D.kontrol ? A.durT + dt : 0; if (A.durT > 9) { A.durT = 0; return true; } return false; }
  function arkadanGir(o) { // kamera kestiği karede: ağaçları yararak Feza'nın arkasına çıkar
    birak(); yerlestir(o.m - 10.8, 1.6, undefined, 6.8); T.yon -= 0.12; G.yonOnce = T.yon; G.ve = 6.8; hal('kovala'); A.dalga = 'yaklas'; A.dalgaT = 5; A.hedefMes = 10; kosarkenKukre(); A.dx = T.x; A.dz = T.z;
    for (var i = 0; i < 3; i++) dal(T.x + 1 + i * 1.3, T.y + 2.5 + i * 0.7, T.z + 2 - i * 2);
  }

  /* gövde kameranın içinden geçmez: önü kameradaysa geride bekler, yanından geçiyorsa yana açılır */
  function kamKac(dt) {
    var k = DV.ctx && DV.ctx.kamera; if (!k || !(A.hal === 'kovala' || A.hal === 'ye' || A.hal === 'saka' || A.hal === 'suda' || A.hal === 'takil' || A.hal === 'yuva' && A.alt === 0)) return;
    var o_ = D.oyuncu, ox = o_.x - T.x, oz = o_.z - T.z, sn = Math.sin(T.yon), cs = Math.cos(T.yon), of_ = ox * sn + oz * cs; if (A.hal !== 'suda' && of_ > -1 && of_ < 6.4 && Math.abs(ox * cs - oz * sn) < 2.2 && o_.y < T.y + 3) { T.m -= Math.min(6.4 - of_, 7 * dt); T.hiz = Math.min(T.hiz, 0.3); T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); } /* Feza geri gelirse geri çekilir */
    var dx = k.position.x - T.x, dz = k.position.z - T.z, f = dx * sn + dz * cs, y = dx * cs - dz * sn; if (f > 6.6 || f < -7.5 || Math.abs(y) > 2.5 || k.position.y > T.y + 6.5) return;
    if (f > -2) { T.m -= Math.min(6.6 - f, 9 * dt); T.hiz = Math.min(T.hiz, Math.max(0, A.fv) + 0.2); } else T.d -= (y > 0 ? 1 : -1) * Math.min(2.5 - Math.abs(y), 3.2 * dt); T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla();
  }
  /* kaydırağın başı: durur, bakar, kükrer, arkasından bakakalır; kamera görmezken aşağı iner */
  function kenar(dt, o) {
    bakFeza(1, 0.8);
    if (A.alt === 0) { var u = 571.4 - T.m; if (u > 0.4 && A.altT < 4) rayda(kis(u * 1.8, 1, A.gorunur ? 8 : 11), dt, 5, 10); else { hizla(0, dt, 5, 12); ilerle(dt); } if (u < 1.5 || A.altT > 4) { hoot(); sonraki(); } }
    else { hizla(0, dt, 5, 12); sur(Math.atan2(o.x - T.x, o.z - T.z), dt, 0.5); if (A.alt === 1) { if (A.kukreBek > 0 && (A.kukreBek -= dt) <= 0) DV.olay('kukreme', { uzak: false }); if (A.altT > 3) sonraki(); } }
    if (o.m >= 606 && A.alt < 3) { // kamera önden Feza'yı çekiyor, arkada kaydırağın başı: T. rex şaşkın, bakakalmış
      birak(); yerlestir(574.5, -2.1, Math.atan2(o.x - Y.egri(574.5) + 2.1, 574.5 - o.m)); A.alt = 3; A.altT = 0; G.yatikH = 0.34; ses('homur');
    }
    if (A.alt === 3) { G.yatikH = Math.floor(A.altT / 2.1) % 2 ? -0.3 : 0.34; if (o.m >= 646) { G.yatikH = 0; hal('asagida'); } }
  }
  var DIP = [652, 9.5];
  function asagida(dt, o) { // görünmez bekler; Feza dibe varınca sağdaki ağaçları yararak dalar
    if (o.m < 655.5) { T.hal = 'yok'; T.hiz = 0; T.mesafe = 99; return; }
    var dm = o.m - 15; yerlestir(dm, 5, rayYon(dm), 5.5); G.ve = 5.5; hal('kovala'); A.dalga = 'yaklas'; A.dalgaT = 5; A.hedefMes = 9; kosarkenKukre();
    for (var i = 0; i < 4; i++) dal(T.x - 1 - i * 1.2, T.y + 2 + i * 0.8, T.z - i * 1.3);
  }

  /* yuva: yavaşla, soluklan, kavuş. Kesin yer sahneIstek.trex'ten gelir. */
  function burunYuk(h, dt) { if (!G.mix || A.altT < 1) return; G.kemik.burun.getWorldPosition(vb); G.ekP = kis(G.ekP + (vb.y - Y.yukseklik(vb.x, vb.z) - h) * dt * 0.7, -0.7, 0.7); }
  function burunEle(o, dt) { // burun ucu Feza'nın önünde, göğüs hizasında ve kameradan uzak yanda: yüzü kapanmaz, avcu burna değer
    var is = DV.senaryo && DV.senaryo.istek, f = is && is.feza; if (!G.mix || !G.ucu) return;
    if (!A.okP || !A.okP.sabit) { var fx = f ? f.x : o.x, fz = f ? f.z : o.z, var_ = Math.hypot(o.x - fx, o.z - fz) < 0.12; if (var_) { fx = o.x; fz = o.z; } var s = Math.sin(o.yon), c = Math.cos(o.yon); A.okP = { x: fx + 0.46 * c + 1.13 * s, z: fz - 0.46 * s + 1.13 * c, sabit: var_ }; } /* yer bir kez seçilir: Feza sokulurken burun kaçmaz */
    A.oksaT = (A.oksaT || 0) + dt; var iu = Math.hypot(o.x - A.okP.x, o.z - A.okP.z) || 1, it = 0.045 * Math.sin(A.oksaT * 4); /* mırıldanırken çok hafif iter */ if (A.oksaT > 1.7) { G.kapH = yum(1.7, 2.1, A.oksaT); G.kisik = 0; G.kirp = 1; } /* sonunda mutlu, gözler kapalı */
    var hx = A.okP.x + (o.x - A.okP.x) / iu * it, hy = o.y + 0.66, hz = A.okP.z + (o.z - A.okP.z) / iu * it; vb.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld);
    G.ekP = kis(G.ekP + kis(vb.y - hy, -0.4, 0.4) * dt * 1.6, -0.9, 0.9); var e = 2 * dt; A.dxk = kis(A.dxk + (hx - vb.x) * e, -1.8, 1.8); A.dzk = kis(A.dzk + (hz - vb.z) * e, -1.8, 1.8); A.elUzak = Math.hypot(hx - vb.x, hy - vb.y, hz - vb.z);
  }
  function ceneYuk(h, dt) { // çene yerden h kadar yukarıda dursun
    if (!G.mix || !G.cAlt || !G.cAlt.length) return; var en = 9, i; for (i = 0; i < G.cAlt.length; i++) { vb.copy(G.cAlt[i]).applyMatrix4(G.kemik.cene.matrixWorld); en = Math.min(en, vb.y - zemin(vb.x, vb.z)); }
    A.ceneAra = en; if (A.alt === 2 && A.altT < 2.2) { G.ekP = yak(G.ekP, -0.10, 2, dt); if (en > h) return; } G.ekP = kis(G.ekP + kis(en - h, -0.3, 0.3) * dt * (en < h ? 5 : 1.1), -0.9, 0.4);
  }
  function burunYavruya(dt) { // burun yüzeyi yavrunun burnuna değsin
    var y = DV.yavru; if (!G.mix || !G.ucu || !y || !y.basYeri) return; y.basYeri(vy); vb.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld); var dx = vb.x - vy.x, dz = vb.z - vy.z, u = Math.hypot(dx, dz) || 1, e = 2.2 * dt; if (u > 3) return;
    A.yavruUzak = u; var ar = 0.2 / u; A.dxk = kis(A.dxk + (vy.x + dx * ar - vb.x) * e, -1.6, 1.6); A.dzk = kis(A.dzk + (vy.z + dz * ar - vb.z) * e, -1.6, 1.6);
  }
  function sicakGoz(dt) { // çoğunlukla yarı açık, arada bir yavaşça tam kapanır
    G.kisik = 0; G.kirp = 1; G.kapW = yak(G.kapW, 1, 6, dt); A.kapT = (A.kapT || 0) + dt; var per = A.oksa ? 2 : 3.6, uz = A.oksa ? 0.5 : 0.28, f = A.kapT % per - (per - uz); G.kapH = f > 0 ? Math.sin(PI * f / uz) : 0; // hep açık; arada kısa mutlu kırpma
    G.salKuy = A.oksa ? 1.2 : 0.6;
  }
  /* son kare: anne yuvanın arkasına çökmüş, başı kenarın üstünden içeri uzanıyor, yavru çenesinin altında */
  function yuzeyUst(x, z) { var a = zemin(x, z), b = DV.dekor && DV.dekor.yuzey ? DV.dekor.yuzey(x, z) : null; return b === null || b === undefined ? a : Math.max(a, b); }
  function tikBak(o) { if (!(A.bk > 0)) return; if (A.bkim === 'yavru') { var y = D.yavru; bakYer(y.x, y.y + 0.4, y.z, 0.9, 1.4); } else bakYer(o.x, o.y + 1, o.z, 0.9, 1.4); G.yatikH = 0.3 + 0.22 * Math.sin(A.bk * 9); G.salKuy = 2.2; G.bebekH = 1.6; }
  function gokBak(dt) { /* gökten geçen gölge: başını kaldırıp izler; yerinden oynamaz */
    var n = D.bakNokta, h; if (n) { if (A.gokH > 0 && dt > 0) { A.gvx = yak(A.gvx || 0, (n.x - A.gx) / dt, 4, dt); A.gvz = yak(A.gvz || 0, (n.z - A.gz) / dt, 4, dt); } else { A.gvx = A.gvz = 0; if (!A.gokS) { A.gokS = 1; ses('mirilti'); } } A.gx = n.x; A.gy = n.y; A.gz = n.z; A.gokH = 1.7; }
    else if (A.gokH > 0) { A.gokH -= dt; A.gx += A.gvx * dt; A.gz += A.gvz * dt; } else A.gokS = 0; /* geçip gidince biraz daha arkasından bakar */
    h = A.gokH > 0 ? 1 : 0; A.gokW = yak(A.gokW || 0, h, h ? 4 : 1.3, dt); if (A.gokW < 0.02) return false; if (h) bakYer(A.gx, A.gy, A.gz, 1, 0.9); else bakFeza(0.4, 1.4);
    T.hiz = 0; G.donV = 0; konumla(); G.agizKap = 1; G.bebekH = 1.7; G.kalkH = 0.3; G.kisik = 0; G.kapH = 0; G.yatikH = 0.16; G.dAcK = 0; G.cokTaban = yak(G.cokTaban, 0.25, 2, dt); G.salKuy = 0.4; if (!A.gokT) G.ekG = G.ekP; A.gokT = 1; G.ekP = yak(G.ekP, kar(G.ekG, -0.15, h), h ? 3.2 : 1.2, dt); return true;
  }
  function boyunPay(dt) { /* boynun altı yuvanın kenarına değecekse gövde o kadar yükselir */
    if (!G.mix || !G.kemik.boyun2) return 0; var ek = -1, i, K = G.kemik; K.govde1.getWorldPosition(uP); K.boyun1.getWorldPosition(jP); K.boyun2.getWorldPosition(dP); K.bas.getWorldPosition(vb);
    for (i = 0; i < 7; i++) { if (i < 2) v0.lerpVectors(uP, jP, (i + 1) / 2); else if (i < 4) v0.lerpVectors(jP, dP, (i - 1) / 2); else v0.lerpVectors(dP, vb, (i - 3) / 3); ek = Math.max(ek, yuzeyUst(v0.x, v0.z) + (i < 2 ? 0.8 : i < 4 ? 0.62 : 0.5) - v0.y); }
    A.byP = kis((A.byP || 0) + kis(ek, -0.3, 0.6) * dt * (A.hazirlik ? 2.5 : 1.2), 0, 1.1); return A.byP;
  }
  function yuvaSon(dt, o) {
    if (!A.hazirlik && gokBak(dt)) return; A.gokT = 0;
    T.hiz = 0; G.donV = 0; konumla(); G.agizKap = 1; G.bebekH = 1.5; var nf = Math.sin(A.t * 1.9); G.yatikH = 0.3 + 0.09 * Math.sin(A.t * 0.9); sicakGoz(dt); if (A.kapak && A.t < 9) G.kapH = 0; G.dAcK = 0.16; /* ağız ucu gülümser */ G.kuyK = 0.17 + 0.07 * Math.sin(A.t * 1.6); G.salKuy = 0.9; G.cokTaban = (A.kapak ? 0.95 : 1.3) + 0.09 * nf - boyunPay(dt); /* nefes, kuyruk */
    if (A.t % 7 > 4.3 && D.yavru) bakYer(D.yavru.x, D.yavru.y + 0.3, D.yavru.z, 0.75, 0.8); else bakFeza(0.34 + 0.03 * Math.sin(A.t * 0.7), 0.5); /* arada yavrusuna bakar */
    if (A.kapak) { /* kitap kapağı: yuvanın hemen arkasında ayakta durur, boynu ve gövdesi görünür; kameraya bakıp gülümser */ G.cokTaban = 0.25 + 0.09 * nf; bakYer(Y.egri(765.5) - 0.2, o.y + 1.6, -765.5, 0.6, 0.8); G.ekP = yak(G.ekP, 0.12, 2, dt); T.x = A.sx; T.z = A.sz; konumla(); if (!A.hazirlik && (A.ses -= dt) < 0) { A.ses = 5; ses('mirilti'); } return; }
    var hof = YANAK;
    if (!G.cAlt || !G.cAlt.length || !G.yanak) return; var en = 9, i, h, e = (A.hazirlik ? 2.4 : 3) * dt; for (i = 0; i < G.cAlt.length; i++) { vb.copy(G.cAlt[i]).applyMatrix4(G.kemik.cene.matrixWorld); h = vb.y - yuzeyUst(vb.x, vb.z); if (h < en) en = h; } A.ceneAra = en;
    vb.copy(G.yanak).applyMatrix4(G.kemik.burun.matrixWorld); var gc = A.kapak ? 0.8 : 0, hx = o.x + hof[0] - Math.sin(T.yon) * gc, hy = o.y + hof[1], hz = o.z + hof[2] - Math.cos(T.yon) * gc; /* göğsü ve ayakları yuva kenarına değmez */ A.elUzak = Math.hypot(hx - vb.x, hy - vb.y, hz - vb.z);
    G.ekP = kis(G.ekP + kis(en < (A.kapak ? 0.3 : 0.05) ? en - (A.kapak ? 0.3 : 0.05) : vb.y - hy, -0.3, 0.3) * dt * 1.6, -0.9, 0.9);
    var dk_ = A.kapak ? 1.4 : 1.2; A.dxk = kis(A.dxk + (hx - vb.x) * e, -dk_, dk_); A.dzk = kis(A.dzk + (hz - vb.z) * e, -dk_, dk_); T.x = A.sx + A.dxk; T.z = A.sz + A.dzk; konumla();
    if (!A.hazirlik && (A.ses -= dt) < 0) { A.ses = 5; ses('mirilti'); }
  }
  var YANAK = [0.17, 0.88, 0.40], KAPAK = [0.9, 1.4, 0.40]; /* yanağın Feza'ya göre yeri: okşama / son kare (arkasında, yanında) */
  function yuvaCok(t) {
    var n; for (n in G.klip) G.klip[n].hedef = G.klip[n].w = 0; hal('yuva'); A.oksa = false; A.alt = 4; A.dxk = A.dzk = 0; A.elIz = undefined; G.ekP = 0; G.kalkH = G.kalk = 0; G.gozYH = 0; bak.guc = 0;
    var m = -t.z; yerlestir(m, t.x - Y.egri(m), Math.atan2(t.bakX - t.x, t.bakZ - t.z)); if (G.klip.sevgi_dur) { oyna('sevgi_dur', { dongu: true, hiz: 0.55 }); G.klip.sevgi_dur.hedef = G.klip.sevgi_dur.w = 0.5; }
    A.sx = T.x; A.sz = T.z; A.hazirlik = true; for (n = 0; n < 110 && G.mix; n++) { yuvaSon(1 / 30, D.oyuncu); govdeGuncelle(1 / 30); } A.hazirlik = false; A.t = 0; A.ses = 1.2; // kamera kesiyor: poz aynı karede oturmuş olsun
  }
  var vy = V();
  function kukreTik(e) {
    if (A.hal !== 'yuva' || !e) return;
    if (e.kim === 'anne' || e.kim === 'hepsi' || e.no === 4) { A.rr = e.no === 4 ? 2.4 : 1.8; A.bk = 0; oyna('kukre', { ust: true }); hoot(); A.kukreBek = 0; }
    else { A.bk = 1.4; A.bkim = e.kim; ses('mirilti'); }
  }
  function yuva(dt, o) {
    if (A.rr > 0) { /* başını kaldırır, ağzını kocaman açıp neşeyle kükrer */
      var sv = G.klip.sevgi_dur; if (sv && sv.hedef > 0) A.svH = sv.hedef; birak(); /* yatış/sevgi klipleri başı aşağıda tutmasın */ A.rr -= dt; if (A.rr <= 0 && sv && A.svH) { sv.hedef = A.svH; sv.giris = 1.5; } T.hiz = 0; G.donV = 0; konumla(); bak.guc = 0; G.agizKap = 0; G.dAcK = A.rr > 0.25 ? 0.9 : 0; G.ekP = yak(G.ekP, A.rr > 0.3 ? 0.15 : 0, 6, dt); G.kalkH = 0.2; G.cokTaban = yak(G.cokTaban, 0.45, 4, dt); G.yatikH = 0.12 * Math.sin(D.t * 14); G.kisik = 1; G.kirp = 1; G.bebekH = 1.5; G.salKuy = 2; return;
    }
    G.dAcK = 0; if (A.bk > 0) A.bk -= dt;
    if (A.alt === 4) { yuvaSon(dt, o); tikBak(o); return; }
    var s = DV.senaryo && DV.senaryo.istek, t = s && s.trex, tx = t ? t.x : Y.egri(752.4), tz = t ? t.z : -752.4, ty = t ? Math.atan2(t.bakX - t.x, t.bakZ - t.z) : Y.yon(755);
    if (A.alt === 0) { // yavaşlayarak gelir
      var kal = T.z - tz, v = Math.min(kis(kal * 0.7, 0, 6.2), Math.max(0, A.fv + (T.mesafe - 8.5) * 0.8), kar(5.5, 3, yum(0, 4, A.t)));
      bakFeza(0.8, 0.7); if (t && kal < 5) yanas(tx, tz, ty, 2.4, dt); else rayda(kal < 0.4 ? 0 : t ? Math.max(v, 3.2) : v, dt, 3, 3.2);
      if (s && s.ad === 'yuva_gerilim') { G.agizKap = yak(G.agizKap, 1, 2.5, dt); G.kisik = 0; G.yatikH = 0.2; G.bebekH = 1.4; G.kalkH = 0.08; } // yavrusunu tanır: bakışı yumuşar
      if ((A.ses -= dt) < 0) { A.ses = 2.2; ses('nefes'); }
      return;
    }
    yanas(tx + A.dxk, tz + A.dzk, ty, 2, dt); G.agizKap = yak(G.agizKap, 1, 3, dt); G.bebekH = 1.5; G.yatikH = A.oksa ? 0.34 : 0.24; sicakGoz(dt);
    if (A.alt === 1) { // yavruya eğil
      var yv = (s && s.yavru) || D.yavru; bakYer(yv.x, yv.y + 0.4, yv.z, 0.9, 0.7); if (A.altT > 0.7) { oyna('sevgi', { bekle: true, giris: 1.5 }); ses('mirilti'); sonraki(); }
    } else if (A.alt === 2) { bak.guc = yak(bak.guc, 0, 2, dt); ceneYuk(0.14, dt); if (A.altT > 1.6) burunYavruya(dt); if (A.altT > 2.6 && bir()) ses('mirilti'); if (A.altT > 4.4) { DV.olay('sahneBitti', { ad: 'yuva_kavusma', kim: 'trex' }); sonraki(); } }
    else { // baş alçakta, sakin; okşanınca gözlerini yumar
      if (G.klip.sevgi_dur && !G.klip.sevgi_dur.hedef) oyna('sevgi_dur', { dongu: true, giris: 1.6, eskiCik: 0.7 }); bak.guc = yak(bak.guc, 0, 2, dt); if (s && s.ad === 'yuva_kucak') { /* Feza yavrusuna sarılırken burnunu biraz geri çeker, sırtına binmez */ ceneYuk(0.12, dt); if (G.mix && G.ucu) { vb.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld); var kx = vb.x - o.x, kz = vb.z - o.z, ku = Math.hypot(kx, kz) || 1, kg = kis(1.15 - ku, 0, 0.5) * 3 * dt / ku; A.dxk = kis(A.dxk + kx * kg, -2.2, 2.2); A.dzk = kis(A.dzk + kz * kg, -2.2, 2.2); } } else if (A.oksa) burunEle(o, dt); else { ceneYuk(0.12, dt); burunYavruya(dt); } if ((A.ses -= dt) < 0) { A.ses = 4.5; ses(A.oksa ? 'mirilti' : 'nefes'); }
    }
  }

  /* ilk çıkış: ağaçların arasından hoplaya zıplaya gelir, ayağı takılır gibi durur, neşeyle "höööt" der */
  var CIKDUR = 77.8, KUKAGIZ = 0.74; // durduğu metre; kükreme klibinde ağzın açıldığı an (sn)
  function cikis(dt, o) {
    var s = DV.senaryo && DV.senaryo.istek, t = s && s.trex; if (t && t.x !== undefined) A.cd = t.x - Y.egri(-t.z);
    var d = A.cd === undefined ? -0.6 : A.cd, yuz = Math.atan2(o.x - T.x, o.z - T.z); bakFeza(1, 0.8); nese(dt, 0, 0.7); G.bebekH = 1.5;
    if (A.alt === 0) { // yoldan zıplaya zıplaya koşarak gelir; bacakları gidilen yol sürer, yavaşlayıp durur
      var kal = CIKDUR - T.m; hizla(Math.min(7.6, Math.sqrt(Math.max(0, 2 * 4.6 * (kal - 0.15)))), dt, 6, 9);
      var hx = Y.egri(T.m + 4) + d; sur(kal > 5 ? Math.atan2(hx - T.x, -4) : yuz, dt, 1.2);
      G.hopH = 0.34; G.kolH = 0.55; G.bebekH = 1.45; G.kalkH = 0.14; G.dAcK = 0.3; G.cokTaban = 0.28 * Math.abs(Math.sin(PI * 2 * G.faz)); /* her adımda ağırlık biner */ G.yatikH = 0.12 * Math.sin(PI * 2 * G.faz);
      if (kal < 0.7 || A.altT > 7) { sonraki(); oyna('kukre', { giris: 5 }); A.kukreBek = KUKAGIZ; }
    } else { // durur, başını kaldırıp kükrer, sonra kovalar
      hizla(0, dt, 4, 6); if (T.hiz > 0.05) ilerle(dt); sur(yuz, dt, 0.4); G.hopH = 0; G.kolH = 0.25; G.kalkH = 0; G.dAcK = 0; G.salKuy = 1.2; G.yatikH = 0; if (A.altT > 0.6 && A.altT < 1.9) G.dAcK = 0.85; var kk_ = yum(0.05, 0.6, A.altT) * (1 - yum(1.95, 2.35, A.altT)); G.egPH = 0.24 * kk_; G.ekP = yak(G.ekP, 0.3 * kk_, 7, dt); /* göğsü önde, gövde eğik: lama gibi dikilmez */ G.cokTaban = 0.35 * kk_ + Math.max(0, 0.9 * Math.exp(-3.2 * A.altT) * Math.sin(10 * A.altT)); /* durunca yaylanır */ bak.guc = A.altT < 1.9 ? 0.35 : 1;
      if (A.altT > 2.35) { DV.olay('sahneBitti', { ad: 'trex_cikis', kim: 'trex' }); G.egPH = 0; basKovala(); }
    }
  }
  /* ilk görünüş: çalıda yalnız kocaman popo ve kuyruk sallanır, hapşırır, omzunun üstünden şaşkın bakar */
  function popo(dt, o) {
    T.hiz = 0; G.donV = 0; konumla(); var t = A.t; G.cokTaban = 1.5 + 0.1 * Math.sin(t * 9); G.salKuy = 2.4; G.kuyK = 0.09 * Math.sin(t * 9); G.agizKap = 1; G.bebekH = 1.4;
    var o2 = Math.atan2(T.x - o.x, T.z - o.z); T.yon += fark(T.yon, o2) * (1 - Math.exp(-8 * dt)); if (t > 0.45 && bir()) oyna('hapsir', { giris: 4 });
    if (t < 1.85) { G.ekP = yak(G.ekP, 0.85, 8, dt); bak.guc = 0; } else { G.ekP = yak(G.ekP, 0, 5, dt); bakFeza(1, 1.2); G.cokTaban = 1.1; G.yatikH = 0.3; }
  }
  /* başlıkta uzak siluet; oyun başlayınca ağaçların arasında kaybolur */
  var SILUET = [58, -7.5, PI * 0.80];
  function siluet() { yerlestir(SILUET[0], SILUET[1], SILUET[2]); }
  function ufkaBak() { var a = T.yon + Math.sin(D.t * 0.35) * 0.55; bakYer(T.x + Math.sin(a) * 30, T.y + 5, T.z + Math.cos(a) * 30, 1, 0.3); }

  /* bölüm atlama / yeniden başlama: iç durumu kur */
  function kurAn(id) {
    var o = D.oyuncu, eski = A.hal; for (var n in G.klip) G.klip[n].hedef = G.klip[n].w = 0;
    sifir(); A.fm = o.m; rayKur(); hal('yok');
    if (id === 'yumurta') { }
    else if (id === 'kacis1') { yerlestir(84, -1.5); basKovala(); }
    else if (id === 'kutuk') { gecitRay(true); rayaKoy(334); A.gecti = true; hal('dolan'); }
    else if (id === 'egrelti') { rayaKoy(379); cayira(); A.gozT = 2.5; }
    else if (id === 'kacis2') arkadanGir(o);
    else if (id === 'kaydirak') { rayaKoy(o.m - 11, 6); hal('kenar'); }
    else if (id === 'sonkosu') hal('asagida');
    else if (id === 'yuva') { rayaKoy(729, 5); hal('yuva'); }
    konumla();
  }
  function kosuyorHal() { return /^(kovala|yakala|kokla|takil|kelebek|saka|ye)$/.test(A.hal); }
  function anGeldi(e) {
    var id = e.id;
    if (id === 'baslik') { kurAn('isaret'); siluet(); }
    else if (id === 'kutuk') { A.gecti = true; if (kosuyorHal()) { gecitRay(true); if (T.m > 317) rayaKoy(317, 3); birak(); hal('dolan'); } }
    else if (id === 'egrelti') { if (A.hal !== 'gizli' && A.hal !== 'uyu' && A.hal !== 'yok') { if (T.m < 340) rayaKoy(368); cayira(); } }
    else if (id === 'kacis2') { gordum(0); A.kesBek = !kosuyorHal() && A.hal !== 'yok'; }
    else if (id === 'kaydirak') { birak(); hal('kenar'); }
    else if (id === 'yuva') { birak(); A.dxk = A.dzk = 0; A.elIz = undefined; G.ekP = 0; hal('yuva'); }
  }
  function sahneGeldi(e) {
    if (e.ad === 'trex_popo') { var p = e.trex || { m: 108, d: -6 }; birak(); hal('popo'); G.cokTaban = 1.5; G.ekP = 0.85; var po = D.oyuncu; yerlestir(p.m, p.d, Math.atan2(Y.egri(p.m) + p.d - po.x, -p.m - po.z), 0); if (CALI) { var sn = Math.sin(T.yon), cs = Math.cos(T.yon), bx = T.x + sn * 3.2, bz = T.z + cs * 3.2; CALI.position.set(bx, Y.yukseklik(bx, bz), bz); CALI.scale.set(1, 0.85, 1); CALI.rotation.y = T.yon; } }
    else if (A.hal === 'popo') { G.cokTaban = 0; G.kuyK = 0; G.ekP = 0; G.yatikH = 0; G.agizKap = 0; birak(); }
    /* kamera arkaya dönmeye başlarken uzakta koşmaya başlar: dönünce zaten koşuyor görünür */
    if (e.ad === 'arkaya_bak' || (e.ad === 'trex_cikis' && A.hal !== 'cikis')) { birak(); yerlestir(e.ad === 'arkaya_bak' ? 50 : 62, -0.6, undefined, 7); G.ve = 7; hal('cikis'); A.cd = -0.6; }
    if (e.ad === 'kutuk_goz') { birak(); A.gecti = true; hal('kutuk'); A.gozIst = true; kutukHedef(vb); if (Math.hypot(vb.x - T.x, vb.z - T.z) > 4) { var m = -vb.z; yerlestir(m, vb.x - 2 - Y.egri(m), vb.y, 1.5); } }
    if (e.ad === 'yuva_varis' && A.hal !== 'yuva') { birak(); hal('yuva'); }
    if (e.ad === 'yuva_kavusma') { if (A.hal !== 'yuva') hal('yuva'); A.alt = 0; sonraki(); }
    if (e.ad === 'gok_golge' && A.hal === 'yuva' && A.alt === 4) return; /* aynı pozda, yerinde */
    if (e.ad === 'yuva_son' || e.ad === 'gok_golge') { A.kapak = true; yuvaCok({ x: Y.egri(777) + 10.2, z: -777, bakX: Y.egri(772) - 0.2, bakZ: -772 }); }
    if (e.ad === 'yuva_varis' && A.hal === 'yuva' && A.alt === 0 && e.trex && T.z - e.trex.z > 6.5) { var vz_ = e.trex.z + 6.5; yerlestir(-vz_, T.d, T.yon, Math.max(T.hiz, 4)); G.ve = 4; } /* kamera kestiği karede yaklaşmış olur */
    if (e.ad === 'yuva_oksa') { A.oksa = true; A.okP = null; A.oksaT = 0; if (A.hal !== 'yuva') hal('yuva'); if (A.alt < 3) { A.alt = 2; sonraki(); } }
  }
  var HAL = { silk: silk, suda: suda, uyu: uyu, popo: popo, yakala: yakala, takil: takil, kelebek: kelebek, saka: sakaDur, ye: ye, kovala: kovala, kokla: kokla, sikis: sikis, dolan: dolan, kutuk: kutuk, gizli: gizli, pusu: pusu, kenar: kenar, asagida: asagida, yuva: yuva, cikis: cikis,
    siluet: function () { T.hiz = 0; ufkaBak(); }, uzaklas: function (dt) { hizla(2.1, dt, 1); sur(PI * 1.25, dt, 0.4); bak.guc = 0.2; if (A.t > 9 || (!A.gorunur && A.t > 1)) hal('yok'); }, yok: function () { T.hiz = 0; } };
  function gerilim(o) {
    switch (A.hal) {
      case 'suda': case 'silk': return 0.1; case 'kovala': case 'kenar': return yum(18, 6.5, T.mesafe); case 'yakala': return 0.4; case 'popo': return 0.05; case 'uyu': return 0; case 'onde': return 0.35; case 'takil': case 'kelebek': case 'ye': return 0.05; case 'saka': return A.tur === 'sinsi' ? yum(18, 6.5, T.mesafe) : 0.05; case 'cikis': return A.alt ? 0.8 : 0.5; case 'gizli': return 0.22 + (A.goz === 'feza' ? 0.2 : 0) + A.gordu * 0.55;
      case 'kokla': return A.alt < 2 ? 0.7 : 0.2; case 'sikis': return A.alt < 1 ? 0.9 : 0.45; case 'dolan': return 0.35; case 'kutuk': return 0.5; case 'capraz': return 0.25; case 'pusu': return 0.15; case 'yuva': return A.alt ? 0 : 0.2;
      case 'yok': return D.an === 'isaret' ? 0.05 + 0.2 * yum(48, 92, o.m) : 0;
    } return 0;
  }

  /* ilk görünüşteki kocaman çalı: yaprak topakları + mürekkep çizgisi (yalnız o sahnede görünür) */
  var CALI = null;
  function caliKur(c) {
    var yap = [], cizgi = [], renk = [0x6fbf3f, 0x8fd14f, 0xa9dc52, 0x4f9e3a], k = new THREE.Color(), B = THREE.BufferGeometryUtils; if (!B || !B.mergeGeometries) return;
    for (var i = 0; i < 26; i++) {
      var a = i * 2.4, u = 0.5 + (i % 5) * 0.55, g = new THREE.IcosahedronGeometry(0.95 + rnd() * 0.5, 2), p = g.attributes.position, n = g.attributes.normal, j;
      for (j = 0; j < p.count; j++) { var x = p.getX(j), y = p.getY(j), z = p.getZ(j), q = 1 + 0.22 * Math.sin(x * 7 + y * 5 + z * 6); p.setXYZ(j, x * q, y * q, z * q); var L = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / L, y / L, z / L); }
      g.translate(Math.cos(a) * u * 1.25, 0.5 + (i % 4) * 0.75 * (1 - u * 0.18), Math.sin(a) * u * 0.8);
      k.setHex(renk[i % 4]); var col = new Float32Array(p.count * 3); for (j = 0; j < p.count; j++) k.toArray(col, j * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); yap.push(g);
      var d = g.clone(), dp = d.attributes.position; for (j = 0; j < dp.count; j++) dp.setXYZ(j, dp.getX(j) + n.getX(j) * 0.09, dp.getY(j) + n.getY(j) * 0.09, dp.getZ(j) + n.getZ(j) * 0.09); cizgi.push(d);
    }
    var ic = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1d3a0c }), dis = new THREE.MeshBasicMaterial({ color: 0x1b1420, side: THREE.BackSide });
    CALI = new THREE.Group(); CALI.add(new THREE.Mesh(B.mergeGeometries(yap), ic), new THREE.Mesh(B.mergeGeometries(cizgi), dis)); CALI.visible = false; c.sahne.add(CALI);
  }
  /* burna konan kuş tüyü (oyunda böcek yok; adlar "kelebek" kaldı): süzülür, salınır, kanat çırpmaz. Tek çizim */
  var KB = null;
  function kelebekKur(c) {
    var P = [], R = [], renk = new THREE.Color(), N = 12, L = 0.56; /* uzun ince kuş tüyü: sapı (0,0), ucu +x; en/boy ~1/5, S kıvrımlı */
    function nok(x, y, z) { P.push(x, y, z); R.push(renk.r, renk.g, renk.b); }
    function orta(k) { return 0.04 * Math.sin(2 * PI * k / N); }
    var EN = [0, 0.004, 0.026, 0.045, 0.055, 0.056, 0.03, 0.052, 0.048, 0.024, 0.036, 0.021, 0]; /* 6 ve 9: çentik */
    function serit(pay, z, boya) {
      for (var k = 1; k < N; k++) {
        var a = k / N * L, b = (k + 1) / N * L + (k === N - 1 ? pay * 1.6 : 0), ya = orta(k), yb = orta(k + 1), wa = EN[k] + pay, wb = EN[k + 1] + (k === N - 1 ? 0 : pay);
        renk.setHex(boya(k));
        for (var s_ = -1; s_ <= 1; s_ += 2) { nok(a, ya, z); nok(b, yb, z); nok(b, yb + s_ * wb, z); nok(a, ya, z); nok(b, yb + s_ * wb, z); nok(a, ya + s_ * wa, z); }
      }
    }
    serit(0.016, -0.004, function () { return 0x1b1420; });
    serit(0, 0, function (k) { return k < 9 ? 0x17c6cc : 0xffd93b; });
    renk.setHex(0x1b1420); /* sap ve orta damar */
    nok(0, -0.008, 0.004); nok(L * 0.17, orta(2) - 0.006, 0.004); nok(L * 0.17, orta(2) + 0.008, 0.004); nok(0, -0.008, 0.004); nok(L * 0.17, orta(2) + 0.008, 0.004); nok(0, 0.008, 0.004);
    for (var m_ = 2; m_ < 8; m_++) { var xa = m_ / N * L, xb = (m_ + 1) / N * L; nok(xa, orta(m_) - 0.005, 0.004); nok(xb, orta(m_ + 1) - 0.005, 0.004); nok(xb, orta(m_ + 1) + 0.005, 0.004); nok(xa, orta(m_) - 0.005, 0.004); nok(xb, orta(m_ + 1) + 0.005, 0.004); nok(xa, orta(m_) + 0.005, 0.004); }
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(R, 3));
    var g = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); g.frustumCulled = false; g.position.y = -60; c.sahne.add(g); KB = { g: g, kare: 0 };
  }
  /* yaprak yığınından çıkınca başında kalan yapraklar; hapşırınca uçar. Tek ağ, tek çizim, tüyle aynı malzeme türü */
  var TAC = null, TS = new THREE.Vector3(), TAC_B = 1.4, TY = 0.42, TZ = -0.25, tG = null, tF = null, tL = null, tU = null, tM = null;
  function tacKur(c) {
    var P = [], R = [], k = new THREE.Color(), renk = [0xff8a3c, 0xffc23c, 0x2fae7a, 0x8fd14f, 0xf0643c]; tG = new THREE.Vector3(); tF = new THREE.Vector3(); tL = new THREE.Vector3(); tU = new THREE.Vector3(); tM = new THREE.Matrix4();
    function yap(x, y, z, a, eg, boy, boya) { // kökü (x,y,z), a yönüne eğik uzanan sivri yaprak; altında biraz büyük koyu kopyası (çizgi)
      for (var kat_ = 0; kat_ < 3; kat_++) { // çizgi, üst yüz, alt yüz
        var pay = kat_ ? 0 : 0.03, en = boy * 0.33 + pay, L = boy + pay * 1.6, ca = Math.cos(eg), sa = Math.sin(eg), al = [0, 0.022, -0.022][kat_], ux = Math.cos(a), uz = Math.sin(a);
        k.setHex(kat_ ? boya : 0x1b1420);
        var q = [[-pay, 0], [L * 0.42, en], [L, 0], [L * 0.42, -en]].map(function (n) { return [x + ux * n[0] * ca - uz * n[1] - ux * sa * al, y + n[0] * sa + al, z + uz * n[0] * ca + ux * n[1] - uz * sa * al]; });
        [0, 1, 2, 0, 2, 3].forEach(function (i) { P.push(q[i][0], q[i][1], q[i][2]); R.push(k.r, k.g, k.b); });
      }
    }
    for (var i = 0; i < 15; i++) { var a = i * 2.4, r = 0.12 + (i % 4) * 0.13; yap(Math.cos(a) * r, 0.02 + (i % 3) * 0.06, Math.sin(a) * r * 1.15, a + (i % 2 ? 0.5 : -0.4), 0.25 + (i % 5) * 0.24, 0.55 + (i % 3) * 0.12, renk[i % 5]); }
    yap(0.1, -0.1, 1.0, 1.2, 0.1, 0.5, renk[0]); yap(-0.18, -0.16, 1.25, 2.4, 0.15, 0.45, renk[2]); // burnunun üstünde iki yaprak
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(R, 3));
    TAC = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); TAC.frustumCulled = false; TAC.visible = false; TAC.matrixAutoUpdate = false; if (G.kemik.bas) G.kemik.bas.add(TAC); else TAC = null;
  }
  function tacDus() { if (!A.tac) return; A.tac = 0; for (var i = 0; i < 4; i++) dal(T.bas.x + (i - 1.5) * 0.5, T.bas.y + 0.6, T.bas.z); }
  function tacCiz() {
    if (!TAC) return; var K = G.kemik; if (A.tac) A.tacV = 1; if (A.tac && (D.an !== 'sonkosu' || T.hal === 'yok' || T.hal === 'yuva' || D.oyuncu.m > 744)) A.tac = 0;
    A.tacS = kis((A.tacS || 0) + (D.dt || 1 / 60) / (A.tac ? 0.5 : -0.35), 0, 1); if (!(TAC.visible = A.tacS > 0.01 && !!K.goz_L && !!K.goz_R && !!K.burun && G.grup.visible)) return;
    if (A.tac) A.tac = 1; K.goz_L.getWorldPosition(tL); K.goz_R.getWorldPosition(tG); K.burun.getWorldPosition(tF); tL.sub(tG); var ar = tL.length(); tG.addScaledVector(tL, 0.5); tL.normalize(); tF.sub(tG); tF.addScaledVector(tL, -tF.dot(tL)).normalize(); tU.crossVectors(tF, tL);
    var b = Math.max(0.01, yum(0, 1, A.tacS)) * (TAC_B * ar); tM.makeBasis(tL, tU, tF); TAC.matrix.copy(tM); TAC.matrix.scale(TS.setScalar(b)); TAC.matrix.setPosition(tG.x + TY * ar * tM.elements[4] + TZ * ar * tM.elements[8], tG.y + TY * ar * tM.elements[5] + TZ * ar * tM.elements[9], tG.z + TY * ar * tM.elements[6] + TZ * ar * tM.elements[10]); TAC.matrix.premultiply(tM.copy(K.bas.matrixWorld).invert());
    TAC.matrixWorldNeedsUpdate = true;
  }
  function kelebekCiz() {
    if (!KB) return; if (KB.kare < 8) { KB.kare++; KB.g.visible = true; KB.g.position.y = -60; return; } /* gölgelendirici baştan derlensin */
    var kov = A.hal === 'gizli' && HK.faz === 'yuru' && HK.tur === 1 && HK.t > 0.3; var v = (kov || A.hal === 'kelebek' || (A.hal === 'gizli' && ((HK.faz === 'bak' && HK.tur === 3 && HK.t > 0.5) || (HK.faz === 'gidik' && HK.t > 2.4)))) && !!(G.kemik.burun && G.ucu); if (!v) { if (KB.g.visible && KB.son > 0 && KB.g.position.y > -50) { KB.son -= (D.dt || 1 / 60) / 0.6; KB.g.position.y += (D.dt || 1 / 60) * 1.2; KB.g.scale.setScalar(Math.max(0.001, KB.sk * yum(0, 1, KB.son))); if (KB.son > 0) return; } KB.sk = 0; } KB.g.visible = v; if (!v) return;
    var bk = A.hal === 'gizli' && HK.faz === 'bak', t = A.hal === 'gizli' ? (HK.faz === 'gidik' ? HK.t - 2.4 : HK.t - 0.5) : A.t, gel = 1 - yum(0, bk ? 1.7 : 0.9, t), git = yum(bk ? 3.4 : 2.2, bk ? 4.1 : 2.9, t), p = KB.g.position, cam = DV.ctx.kamera, sx_ = Math.sin(T.yon), sz_ = Math.cos(T.yon);
    G.kemik.burun.updateWorldMatrix(true, false); p.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld);
    var sal = Math.sin(D.t * 3.2), uzak = gel + git;
    if (kov) { uzak = 1; var y_ = Math.sin(HK.t * 2.7); p.x += sx_ * 1.4 + sz_ * Math.sin(HK.t * 2.2) * 0.8 + 0.8; p.z += sz_ * 1.4 - sx_ * Math.sin(HK.t * 2.2) * 0.8; p.y += 1.2 + y_ * 0.35; }
    else { p.y += 0.02 + gel * 1.8 + git * 2.4 + 0.015 * sal; p.x += sal * 0.35 * gel + git * 1.2 * sx_; p.z += git * 1.2 * sz_; if (bk) { vy.set(1, 0, 0).applyQuaternion(cam.quaternion); p.addScaledVector(vy, 1.9 * gel); p.y += Math.sin(gel * 9) * 0.16 * gel - gel * 0.9; } /* yandan süzülür */ }
    vy.copy(cam.position).sub(p).normalize(); p.addScaledVector(vy, 0.45); if (!kov) { vy.set(1, 0, 0).applyQuaternion(cam.quaternion); p.addScaledVector(vy, -0.1); p.y -= 0.14; } /* burnun içine gömülmesin, gözleri kapatmasın */
    KB.g.quaternion.copy(cam.quaternion); KB.g.rotateZ(1.15 + sal * (0.09 + 0.5 * Math.min(1, uzak)) + git * git * 9); /* sapı burun ucunda, ~62° dik; üflenince savrulur */ KB.sk = yak(KB.sk || 0, kov ? 1.5 : 1, 5, D.dt || 1 / 60); KB.g.scale.setScalar(Math.max(0.001, KB.sk * yum(0, 0.6, kov ? HK.t - 0.3 : t) * (kov ? 1 : 1 - yum(0.55, 1, git)))); KB.son = 1; /* tüy büyüyerek gelir, uçup giderken küçülür */
  }

  /* ───── dokunmalı anlar: meyve besleme ve okşama (her halin üstüne eklenir) ───── */
  var DK = { bes: null, cig: 0, kisa: false, sev: 0, ok: 0, okT: 0, t: 0, kap: false }, ag = V(), ag2 = V();
  function agizYeri(v) {
    if (!G.ucu || !G.kemik.burun || !G.cAlt || !G.cAlt.length) return kem('burun', v, 4.4, 4.8);
    v.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld); ag2.copy(G.cAlt[G.cAlt.length - 1]).applyMatrix4(G.kemik.cene.matrixWorld); return v.lerp(ag2, 0.55);
  }
  function besle(e) {
    if (T.hal === 'yok') return;
    if (e.kime === 'yavru') { DK.sev = 1.4; return; }
    if (e.kime !== 'trex') return;
    DK.kisa = !!(DK.bes || DK.cig > 0); DK.bes = { t: 0, sure: kis(e.sure || 0.6, 0.15, 2), x: e.hx, y: e.hy, z: e.hz }; DK.cig = 0;
  }
  function dokunGuncelle(dt) {
    var dY = 0, dP = 0, dR = 0, dAc = 0, sis = 0, tit = 0, b = DK.bes; DK.t += dt;
    if (b) { // başını lokmaya uzatır, ağzını açar, havada kapar
      b.t += dt; var u = b.t / b.sure; agizYeri(ag);
      if (b.x !== undefined && u < 1) { var yA = Math.atan2(b.x - T.x, b.z - T.z), yB = Math.atan2(ag.x - T.x, ag.z - T.z); dY = kis(G.dY + fark(yB, yA) * 1.2, -0.7, 0.7); dP = kis(G.dP + kis(ag.y - b.y, -1, 1) * 0.35, -0.55, 0.55); }
      else { dY = G.dY; dP = G.dP; }
      dAc = 0.34 * yum(0, 0.55, u);
      if (u >= 1) { DK.bes = null; DK.cig = DK.kisa ? 0.55 : 1.1; ses('ham'); G.dAc = 0; dAc = 0; }
    } else if (DK.cig > 0) { // "ham": yanaklar şişer, mutlu mutlu baş sallar
      DK.cig -= dt; var k = DK.kisa ? 0.55 : 1.1, w = Math.sin(PI * kis(1 - DK.cig / k, 0, 1));
      sis = Math.min(1, w * 1.6) * (0.75 + 0.25 * Math.sin(DK.t * 22)); dR = 0.45 * w * Math.sin(DK.t * 11); dP = -0.12 * w; dAc = 0.06 * w * Math.max(0, Math.sin(DK.t * 22));
    }
    if (DK.sev > 0) { DK.sev -= dt; var yv = DV.yavru && DV.yavru.basYeri ? (DV.yavru.basYeri(ag), ag) : D.yavru; if (yv && yv.x !== undefined) bakYer(yv.x, yv.y + 0.2, yv.z, 1, 1.2); dR += 0.35 * Math.min(1, DK.sev * 2); }
    DK.okT -= dt; var o = DK.okT > 0 ? DK.ok : 0;
    if (o > 0) { // okşanınca: gözler mutlulukla kapanıp açılır, başını sürter, kuyruk ve ayak titrer
      var w2 = 0.5 + 0.5 * o; dR += 0.3 * w2 + 0.18 * Math.sin(DK.t * 4.5); dY += 0.16 * w2 * Math.sin(DK.t * 4.5); dP += 0.14 * w2 + 0.06 * Math.sin(DK.t * 9); tit = 0.35 + 0.65 * o;
      var f = DK.t % 1.5, kapa = 0.45 + 0.6 * o; G.kapW = yak(G.kapW, 1, 12, dt); G.kapH = f < kapa ? Math.min(1, Math.sin(PI * f / kapa) * 2) : 0; G.kisik = 0; G.kirp = 1; DK.kap = true;
      if ((DK.mir = (DK.mir || 0) - dt) < 0) { DK.mir = 1.6; ses('mirilti'); }
    } else if (DK.kap && A.hal !== 'yuva') { G.kapH = yak(G.kapH, 0, 12, dt); G.kapW = yak(G.kapW, 0, 8, dt); if (G.kapW < 0.02) { G.kapH = G.kapW = 0; DK.kap = false; } }
    var h = DK.bes ? 14 : 9; G.dY = yak(G.dY, dY, h, dt); G.dP = yak(G.dP, dP, h, dt); G.dR = yak(G.dR, dR, 10, dt); G.dAc = yak(G.dAc, dAc, 18, dt); G.dSis = yak(G.dSis, sis, 14, dt); G.dTit = yak(G.dTit, tit, 6, dt);
  }

  DV.modul('trex', {
    kur: async function (c) { rayKur(); await govdeKur(c); siluet(); T.bas = V(); T.bakiyor = false; T.gordu = 0; DV.on('an', anGeldi); DV.on('sahneIstek', sahneGeldi); DV.on('sifirla', function () { DK.bes = null; DK.cig = DK.sev = DK.okT = 0; kurAn('isaret'); }); DV.on('besle', besle); DV.on('oksama', function (e) { DK.ok = kis(e && e.oran !== undefined ? e.oran : 0.5, 0, 1); DK.okT = 0.6; }); DV.on('trexOlay', function (e) { if (e && /^(takil|kelebek|hop)$/.test(e.tur) && A.hal === 'kovala') { A.olay = e.kendi ? 'hop' : e.tur; } }); DV.on('mantarZipla', function () { A.it += 3; }); DV.on('meyveAl', function () { var mv = D.meyve; if (D.mod === 'kovalamaca' && mv && mv.toplam === 1) { A.ogret = 0.01; A.hamle = 0; } }); DV.on('ogretAt', function (e) { A.ogretAcik = !!(e && e.basla); if (e && e.basla && !A.ogret) A.ogret = 0.01; }); parmakDinle(); DV.on('siyrildi', function () { A.gap = Math.max(1.5, A.gap - 1.2); A.kusur = 15; }); DV.on('camur', function (e) { if (e && e.giris) A.gap = Math.max(1.5, A.gap - 0.8); A.kusur = 15; }); DV.on('meyveYer', function (e) { if (kosuyorHal() && A.hal !== 'ye' && A.hal !== 'yakala' && A.hal !== 'kokla') A.meyve = { x: e.x, y: e.y, z: e.z }; }); DV.on('meyveAt', function (e) { if (e && kosuyorHal() && !/^(ye|yakala|kokla)$/.test(A.hal) && (D.mod === 'kovalamaca' || D.mod === 'sahne')) kemigeBasla({ x: e.hx, y: e.hy, z: e.hz }, kis(e.sure || 0.75, 0.45, 1.6), true); }); DV.on('kukreTik', kukreTik); DV.on('susTik', function (e) { if (A.hal === 'kutuk') { A.tik = (e && e.no) || 1; A.tikT = 0; if (A.tik < 3) ses('nefes'); } }); DV.on('susBitti', function () { if (A.hal === 'kutuk' && !A.sus) { A.sus = 1; A.susT = 0; } }); if (DV.kati && DV.kati.canli) DV.kati.canli('trex', kapsul); tacKur(c); kelebekKur(c); caliKur(c); cicekKur(c); balonKur(c); DV.on('isinla', function (e) { if (e.kurtarma) A.fm = e.m; else kurAn(e.an); }); hizliNesne(G); hizliNesne(A); hizliNesne(T); hizliNesne(bak); hizliNesne(G.klip); Object.keys(G.klip).forEach(function (n) { hizliNesne(G.klip[n]); }); },
    guncelle: function (dt, t, c) {
      var o = D.oyuncu, dm = o.m - (A.fm === undefined ? o.m : A.fm); A.fm = o.m; if (Math.abs(dm) < 1.5 && dt > 0) { A.fv = yak(A.fv, dm / dt, 7, dt); A.ham = yak(A.ham || 0, dm / dt, 30, dt); }
      gorunurMu(c); if (G.grup) G.grup.visible = A.hal !== 'yok' || (A.ilkKare = (A.ilkKare || 0) + 1) < 8; /* ilk karelerde çizilir ki gölgelendirici hazır olsun; sonra cikis'e dek yok */ A.t += dt; A.altT += dt; var gez = A.hal !== 'yok' && A.hal !== 'asagida' && A.hal !== 'siluet' && A.hal !== 'uzaklas'; T.mesafe = o.m - T.m;
      if (A.kesBek && (o.m >= 451 || D.kamera.kesim)) { A.kesBek = false; arkadanGir(o); } // kamera m451'de keser
      if (D.an === 'kacis2' && A.hal !== 'suda' && /^(bin|yuksel|ust|in)$/.test(D.binekFaz) && o.m > 500 && o.m < 560 && (kosuyorHal() || A.hal === 'gizli' || A.hal === 'uyu')) { birak(); hal('suda'); }
      if (/^(kovala|cikis|dolan|takil|kelebek|saka|kenar|suda|silk|gizli|kutuk)$/.test(A.hal)) { G.kisik = 0; G.gozYH = 0; G.kapH = 0; G.kapW = yak(G.kapW, 1, 8, dt); G.bebekH = 1.45; } else if (A.hal !== 'yuva') G.kapW = yak(G.kapW, 0, 6, dt); /* koşarken gözler iri, açık */
      if (gez) rayGuncelle(o); HAL[A.hal](dt, o); if (gez) { if (A.hal !== 'kutuk' && A.hal !== 'popo' && A.hal !== 'yakala') carpma(); kamKac(dt); } else T.mesafe = 99;
      if (A.cagErt > 0 && ((A.cagErt -= dt) <= 0 || !D.konusma)) { A.cagErt = 0; DV.olay('kukreme', { uzak: true }); } if (A.kukErt > 0 && ((A.kukErt -= dt) <= 0 || !D.konusma)) { if (A.hal === 'kovala') { A.kukErt = -1; kosarkenKukre(); } A.kukErt = 0; } /* anlatıcı konuşurken bağırmaz */
      var kv = kosuyorHal() || A.hal === 'kenar' || A.hal === 'sikis' || A.hal === 'dolan';
      if (kv && A.hal !== 'yakala' && A.hal !== 'kokla' && T.m > o.m - BURUN - 1.5) { T.m = o.m - BURUN - 1.5; T.x = Y.egri(T.m) + T.d; T.z = -T.m; konumla(); } // asla geçmez
      T.ara = kv ? Math.max(0, A.hal === 'ye' ? Math.min(araAl(o), 15) : araAl(o)) : T.hal === 'yok' ? 99 : Math.max(10, Math.hypot(T.x - o.x, T.z - o.z) - BURUN); T.yanTaraf = T.d > o.d ? 1 : -1;
      T.tehdit = yak(T.tehdit, gerilim(o), 2.5, dt); T.bakiyor = A.hal === 'gizli' && (HK.faz === 'bak' || HK.faz === 'gidik'); T.gordu = A.gordu; if (D.heykel && D.an !== 'egrelti') D.heykel = null;
      if (dt > 0) dokunGuncelle(dt); govdeGuncelle(dt); kelebekCiz(); tacCiz(); balonCiz(c); cicekCiz(); if (CALI) { if (A.hal === 'popo') CALI.dur = true; else if (CALI.dur && (!D.basladi || Math.abs(D.oyuncu.m + CALI.position.z) > 70)) CALI.dur = false; CALI.s = kis((CALI.s || 0) + (dt || 0) / (CALI.dur ? 0.6 : -0.6), 0, 1); CALI.visible = CALI.s > 0.01; var cs_ = Math.max(0.01, yum(0, 1, CALI.s)); CALI.scale.set(cs_, 0.85 * cs_, cs_); } /* çalı büyüyerek gelir, T. rex gidince yerinde kalır */ if (G.kemik.bas) G.kemik.bas.getWorldPosition(T.bas); else T.bas.set(T.x + Math.sin(T.yon) * 4, T.y + 4.8, T.z + Math.cos(T.yon) * 4);
    }
  });
  /* Karenin sonu (kamera yerini aldıktan sonra): sahne isteği T. rex'i ışınladıysa gövde aynı karede yeni yerine oturur; kamera kestiyse yumuşatma payı hemen bırakılır */
  var KM = null, KY_ = null, kd_ = null;
  DV.modul('trex_son', { guncelle: function (dt, t, c) {
    if (!G.grup || dt <= 0) return; var k = c.kamera; if (!KM) { KM = V(); KY_ = V(); kd_ = V(); KM.copy(k.position); k.getWorldDirection(KY_); }
    k.getWorldDirection(kd_); var kes = KM.distanceTo(k.position) > 1.6 || kd_.dot(KY_) < 0.975; KM.copy(k.position); KY_.copy(kd_);
    if (A.isin && A.hal !== 'yok') { govdeGuncelle(1e-4); if (G.kemik.bas) G.kemik.bas.getWorldPosition(T.bas); } else if (kes && KOK) { KOK.birak(G.grup); G.grup.updateMatrixWorld(true); }
  } });
  /* Feza'nın içinden geçemeyeceği gövde (DV.kati). Temas sahnelerinde baş-boyun kapanır */
  var KPS = [['kuyruk5', 'kuyruk3', 0.26], ['kuyruk3', 'kuyruk1', 0.5], ['kuyruk1', 'govde1', 0.85], ['govde1', 'boyun1', 0.8], ['boyun1', 'bas', 0.5], ['bas', 'burun', 0.42], ['uyluk_L', 'tarak_L', 0.32], ['uyluk_R', 'tarak_R', 0.32], ['tarak_L', 'parmak_L', 0.26], ['tarak_R', 'parmak_R', 0.26]], ka_ = null, kb_ = null;
  function kapsul(yaz) {
    if (!G.grup || !G.grup.visible || A.hal === 'yok' || A.hal === 'siluet' || !G.kemik.kalca) return; if (!ka_) { ka_ = V(); kb_ = V(); } var o = D.oyuncu, dx = o.x - T.x, dz = o.z - T.z; if (dx * dx + dz * dz > 400) return;
    var temas = A.hal === 'yakala' || A.hal === 'yuva' && A.alt > 0 || A.hal === 'kokla' || A.hal === 'gizli' && (HK.faz === 'gidik' || HK.faz === 'bak' && HK.tur === 3);
    for (var i = 0; i < KPS.length; i++) { var k = KPS[i]; if (temas && (i === 4 || i === 5)) continue; var a = G.kemik[k[0]], b = G.kemik[k[1]]; if (!a || !b) continue; ka_.setFromMatrixPosition(a.matrixWorld); kb_.setFromMatrixPosition(b.matrixWorld); yaz(ka_.x, ka_.y, ka_.z, kb_.x, kb_.y, kb_.z, k[2]); }
  }
  /* sözlük kipine düşen nesnede her ondalık yazma çöp üretir: hızlı alan kipine al */
  function hizliNesne(o) { function F() {} F.prototype = o; new F(); return o; }
  function kem(n, v, y, z) { if (G.kemik[n]) return G.kemik[n].getWorldPosition(v); return v.set(T.x + Math.sin(T.yon) * z, T.y + y, T.z + Math.cos(T.yon) * z); }
  DV.trex = {
    goz: function (v) { return kem('goz_R', v, 4.9, 4.2); }, burun: function (v) { if (!(A.hal === 'yuva' && A.oksa && G.ucu)) return kem('burun', v, 4.8, 5); v.copy(G.ucu).applyMatrix4(G.kemik.burun.matrixWorld); var o = D.oyuncu, dx = o.x - v.x, dz = o.z - v.z, u = Math.hypot(dx, dz) || 1; v.x += dx / u * 0.22; v.z += dz / u * 0.22; return v; }, bas: function (v) { return kem('bas', v, 4.8, 3.6); }, kemik: function (ad) { return G.kemik[ad]; },
    agiz: agizYeri, parmak: DOK, yerlestir: yerlestir, rayX: rayX, rayYon: rayYon, oyna: oyna, birak: birak, A: A, G: G
  };
})();
