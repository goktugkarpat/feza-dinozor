/* BABA STEGOSAURUS (3. bölümün kovalayanı; sonda yavrunun babası olduğu anlaşılır). Sahibi: stego_zeka.
   Adı tarihî: 1. bölümün T. rex'iyle AYNI alanlar ve API (DV.trex, durum.trex); kamera/pencere/ses/meyve değişmeden çalışır.
   1) RAY: ağaçlara değmeyen esnek rota  2) GÖVDE: klip + yaylı baş/kuyruk/plaka + 4 ayak planlayıcı (basan ayak yerde kilitli)  3) AKIL: hal makinesi
   Başlangıç noktası gövdenin ortası (omuz-kalça arası), +Z öne; burun G.on m önde.  durum.trex.hal: yok|plaka|kovala|ye|ara|davul|kay|kokla|gel|bakis|uzan|kopru|kavus|binek|zirve|kuyruk|sevin|uyu|kap
   Sahneler (sahneIstek ad): kokla baba_gel bakisma uzan kopru kavusma baba_bin tikac_yuru kuyruk patlama sevinc aileler; {hemen:true} = duruşa anında yerleş (yalnız deneme)
   Yayar: yakalandi{ad:'kap',m1,d1,sure} trexYe{basla} trexSes{tur} trexAdim davul{no,kim:'baba'} kuyrukVurdu{no,x,y,z} gayzer{no,faz,kim:'baba'} kumIz{x,y,z,hiz} sahneBitti{ad,kim:'trex'}
   DV.stego: grup sirt(v,q) boyunYer(v,q) sirtY(x,z) sirtYol (köprüyken sırttan geçiş yolu) basamak(i 0..3,v) (binme noktaları) kuyrukUcu(v) plaka(i,v) klip(ad,gecis) binekCiz(dt) saka(ad) (deneme) */
(function () {
  'use strict';
  var Y = DV.yol, D = DV.durum, T = D.trex, kis = DV.kis, kar = DV.kar, yum = DV.yum, yak = DV.yaklas, fark = DV.aciFark, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  var tohum = DV.ayar.sessiz ? 3 : 1 + Date.now() % 997, rnd = DV.rasgele(tohum * 7 + 5); rnd(); rnd(); // her oynayışta şakaların sırası başka; testler hep aynı
  function V3() { return new THREE.Vector3(); } function QQ() { return new THREE.Quaternion(); }
  var v0 = V3(), v1 = V3(), v2 = V3(), v3 = V3(), v4 = V3(), vn = V3(), vb = V3(), vc = V3(), q0 = QQ(), q1 = QQ(), q2 = QQ(), q3 = QQ(), qA = QQ(), qB = QQ(), eu = new THREE.Euler(0, 0, 0, 'YXZ');
  var KOR = Y.KOR || { m0: 627, m1: 641, y: 28.5, en: 3.7, dm: function () { return 634; } };
  var A = { hal: 'yok', t: 0, alt: 0, altT: 0, k1: 0, k2: 0, gap: 12, fv: 0, vr: 4, yakT: 0, dongu: 4, hamle: 0, hamleT: 0, kusur: 0, kom: 4, sesT: 2, yanS: 1, sah: '', sen: null, gorunur: false, saka: '', hap: 0, bh: 0, gecT: 0, irk: 0, sev: 0 };

  /* ───────── 1) RAY ───────── */
  var RH = 2, M0 = Y.BAS - 20, N = Math.ceil((Y.SON - M0) / RH) + 2, X = new Float32Array(N), LO = new Float32Array(N), HI = new Float32Array(N), IST = new Float32Array(N), EN = 1.35, izM = -1;
  var ENG = Y.engel('agac').concat(Y.engel('kaya'), Y.engel('devagac'), Y.engel('gayzer'));
  function rayKur() {
    for (var i = 0; i < N; i++) {
      var m = M0 + i * RH, c = Y.egri(m), w = Math.max(Y.yariEn(m) - 1.1, 1), lo = -w, hi = w;
      for (var j = 0; j < ENG.length; j++) { var g = ENG[j], u = Math.max(0, abs(m - g.m) - 3), R = (g.r || 1) + EN + 0.3; if (u > R) continue; var k = Math.sqrt(R * R - u * u); if (g.d > 0) hi = Math.min(hi, g.d - k); else lo = Math.max(lo, g.d + k); }
      if (lo > hi) lo = hi = (lo + hi) / 2; LO[i] = c + lo; HI[i] = c + hi; IST[i] = c; X[i] = kis(c, LO[i], HI[i]);
    }
    gevset(2, N - 3, 500); izM = -1;
  }
  function gevset(a, b, kez) { a = Math.max(2, a); b = Math.min(N - 3, b); while (kez-- > 0) for (var i = a; i <= b; i++) { var v = (4 * (X[i - 1] + X[i + 1]) - X[i - 2] - X[i + 2] + 0.05 * IST[i]) / 6.05; X[i] = v < LO[i] ? LO[i] : v > HI[i] ? HI[i] : v; } }
  function rayX(m) { var u = kis((m - M0) / RH, 1, N - 3.001), i = u | 0, t = u - i, t2 = t * t, t3 = t2 * t; return ((1 - 3 * t + 3 * t2 - t3) * X[i - 1] + (4 - 6 * t2 + 3 * t3) * X[i] + (1 + 3 * t + 3 * t2 - 3 * t3) * X[i + 1] + t3 * X[i + 2]) / 6; }
  function rayYon(m) { return Math.atan2(rayX(m + 0.6) - rayX(m - 0.6), -1.2); }
  function rayGuncelle(o) { // Feza'nın izini yumuşatarak izler; önden çekimde biraz yana açılır ki Feza'nın arkasında saklanmasın
    if (abs(o.m - izM) > 12) izM = o.m - 1; while (izM + RH <= o.m) { izM += RH; var i = Math.round((izM - M0) / RH); if (i > 1 && i < N - 2) IST[i] = Y.egri(M0 + i * RH) + kis(o.d * 0.7 + (onden() ? A.yanS * 1.7 : 0), -5, 5); }
    var k = Math.ceil((T.m + 7 - M0) / RH); gevset(k, k + 18, 5);
  }
  function onden() { return !!(DV.kamera && DV.kamera.onde); }

  /* ───────── 2) GÖVDE ───────── */
  var G = { grup: null, kemik: {}, klip: {}, mix: null, yerTutucu: false, on: 3.9, y: 0, faz: 0, ve: 0, om: 0, yonO: 0, hizO: 0, ivme: 0, pit: 0, rol: 0, bakY: 0, bakYv: 0, bakP: 0, bakPv: 0, kiv: 0, kirp: 2, kirpT: -1, cizT: -1, ayakW: 1, bosta: 0, donV: 0, pembe: 0, pembeO: 0, disPembe: 0, ki: 0, dp: 0 };
  var KEM = [], tabanQ = null, tabanP = null, bacak = [], PL = [], PLM = [], onK = [], kuyK = [], PAY = [0.06, 0.24, 0.24, 0.22, 0.24], bak = { x: 0, y: 0, z: 0, guc: 0, hiz: 1 }, KAPE = [new THREE.Vector3(-0.7201, 0.1219, 0.6831).normalize(), new THREE.Vector3(-0.7201, -0.1219, -0.6831).normalize()];
  var kr = new Float32Array(8), kv = new Float32Array(8), kp = new Float32Array(8), kpv = new Float32Array(8);
  /* H: aklın istediği duruş (her karede varsayılandan başlar), S: yumuşatılmışı. cok 1 = yatmış · otur 1 = popo üstü · basP burun aşağı+ · kuyP kuyruk yukarı+ · kuyY kuyruk yana · sal kuyruk sallama · dalga plaka dalgası · bat eğreltiye batma m · kal yükselme m */
  function duz() { return { cok: 0.5, otur: 0.5, basP: 0.5, basY: 0.5, yatik: 0.5, kuyP: 0.5, kuyY: 0.5, sal: 0.5, dalga: 0.5, pembe: 0.5, kisik: 0.5, cene: 0.5, hop: 0.5, bat: 0.5, kal: 0.5, pit: 0.5, rol: 0.5, sasi: 0.5, titre: 0.5, ac: 0.5, uzg: 0.5, gul: 0.5, kop: 0.5, boy: 0.5, dinle: 0.5, ot: 0 }; }
  var H = duz(), S = duz(), HK = ['cok', 'otur', 'basP', 'basY', 'yatik', 'kuyP', 'kuyY', 'sal', 'dalga', 'pembe', 'kisik', 'cene', 'hop', 'bat', 'kal', 'pit', 'rol', 'sasi', 'titre', 'ac', 'uzg', 'gul', 'kop', 'boy', 'dinle'], HV = [3.2, 5, 6, 6, 5, 9, 9, 4, 4, 3, 9, 13, 5, 3, 7, 6, 6, 8, 9, 6, 3, 4, 3.2, 3.6, 7];
  function varsay() { NB.h = 0; for (var i = 0; i < HK.length; i++) H[HK[i]] = 0; H.sal = 0.35; H.ot = 0; H.gul = A.guldu ? 0.15 : -0.65; }
  var NB = { w: 0, h: 0, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0, hiz: 3 };
  varsay(); (function () { for (var i = 0; i < HK.length; i++) S[HK[i]] = 0; })();

  async function govdeKur(c) {
    var g = G.grup = new THREE.Group(); g.name = 'stego'; g.rotation.order = 'YXZ'; c.sahne.add(g);
    var gl = await DV.model('stego'), kl = await DV.model('stego_klip');
    if (gl) {
      g.add(gl.scene);
      gl.scene.traverse(function (o) {
        if (o.isMesh) { var kon = /kontur|cizgi|murekkep|ince/i.test(o.name + [].concat(o.material).map(function (m) { return m.name; }).join()); o.castShadow = !kon && (DV.pc || !/goz/i.test(o.material.name || '')); o.receiveShadow = !kon; o.frustumCulled = false; [].concat(o.material).forEach(function (m) { if (DV.goruntu && DV.goruntu.hazirla) DV.goruntu.hazirla(m, { deri: 1 }); if (/plaka/i.test(m.name) && m.emissive && PLM.indexOf(m) < 0) PLM.push(m); }); }
        else if (o.name && o !== gl.scene && !/^(iskelet|Scene|sahne|Armature)$/i.test(o.name) && !G.kemik[o.name]) { G.kemik[o.name] = o; KEM.push(o); }
      });
      if (!DV.pc) dokuKucult(gl.scene);
      var an = kl ? kl.animations : gl.animations; if (an.length) { G.mix = new THREE.AnimationMixer(gl.scene); an.forEach(function (a) { var ad = a.name.replace(/^.*\|/, ''); if (G.klip[ad]) return; var e = G.mix.clipAction(a); e.play(); e.setEffectiveWeight(0); e.enabled = false; G.klip[ad] = { a: e, w: 0, h: 0, t: 0, sure: a.duration, hiz: 1, gir: 4, dongu: false, bekle: false }; }); }
    } else yerTutucu(g);
    bagla();
  }
  function dokuKucult(k) { var b = []; k.traverse(function (o) { if (o.isMesh) [].concat(o.material).forEach(function (M) { [M.map, M.normalMap, M.roughnessMap, M.metalnessMap, M.aoMap].forEach(function (t) { if (!t || !t.image || Math.max(t.image.width, t.image.height) <= 1024 || b.indexOf(t.source) >= 0) return; b.push(t.source); var e = t.image, q = 1024 / Math.max(e.width, e.height), c = document.createElement('canvas'); c.width = Math.round(e.width * q); c.height = Math.round(e.height * q); c.getContext('2d').drawImage(e, 0, 0, c.width, c.height); t.source.data = c; t.needsUpdate = true; if (e.close) e.close(); }); }); }); }
  function bagla() { // kemik listeleri + dinlenme ölçüleri (grup sıfırdayken)
    var g = G.grup, K = G.kemik; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true);
    if (!K.kalca) K.kalca = K.govde; if (!K.govde2) K.govde2 = K.gogus; if (!K.boyun3) PAY = [0.08, 0.30, 0.30, 0.32];
    tabanQ = new Float32Array(KEM.length * 4); tabanP = new Float32Array(KEM.length * 3); tabanYaz();
    if (G.klip.dur) klipTek('dur', 0);
    ['govde2', 'boyun1', 'boyun2', 'boyun3', 'bas'].forEach(function (n) { if (K[n]) onK.push(K[n]); });
    for (var i = 1; i <= 8; i++) if (K['kuyruk' + i]) kuyK.push(K['kuyruk' + i]);
    Object.keys(K).filter(function (n) { return /^plaka_?\d+/.test(n); }).sort(function (a, b) { K[a].getWorldPosition(v0); K[b].getWorldPosition(v1); return v1.z - v0.z; }).forEach(function (n, i) { PL.push({ k: K[n], a: 0, v: 0, b: 0, w: 0, no: i, s: K[n].getWorldPosition(v0).x >= 0 ? 1 : -1 }); });
    if (K.burun) G.on = K.burun.getWorldPosition(v0).z;
    [['arka', 'L', 0, 0], ['on', 'L', 0.25, 0.5], ['arka', 'R', 0.5, 0.5], ['on', 'R', 0.75, 1]].forEach(function (t) {
      var u = K[t[0] + 'ust_' + t[1]], a = K[t[0] + 'alt_' + t[1]], y = K[t[0] + 'ayak_' + t[1]]; if (!u || !a || !y) return;
      var b = { u: u, a: a, y: y, yu: t[2], ko: t[3], arka: t[0] === 'arka', s: t[1], hv: false, zor: 0, sw: 0, x: 0, z: 0, tx: 0, tz: 0, uz: 0, gy: 0, h: 0, bx: 0, bz: 0, by: 0 };
      u.getWorldPosition(v0); a.getWorldPosition(v1); y.getWorldPosition(v2); b.l1 = v0.distanceTo(v1); b.l2 = v1.distanceTo(v2); b.rx = v2.x; b.ry = v2.y; b.rz = v2.z; bacak.push(b);
    });
    tabanOku(); g.updateMatrixWorld(true);
  }
  function klipTek(ad, oran) { var k = G.klip[ad]; if (!k) return; k.a.enabled = true; k.a.setEffectiveWeight(1); k.a.time = k.sure * oran; G.mix.update(0); G.grup.updateMatrixWorld(true); k.a.setEffectiveWeight(0); k.a.enabled = false; }
  function tabanYaz() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.toArray(tabanQ, i * 4); KEM[i].position.toArray(tabanP, i * 3); } }
  function tabanOku() { for (var i = 0; i < KEM.length; i++) { KEM[i].quaternion.fromArray(tabanQ, i * 4); KEM[i].position.fromArray(tabanP, i * 3); } }
  /* tek hareket: klip varsa oynar (true), yoksa kod duruşu yeter */
  function oyna(ad, s) { var k = G.klip[ad]; if (!k) return false; s = s || {}; for (var n in G.klip) if (n !== ad) G.klip[n].h = 0; k.h = 1; k.t = s.bas || 0; k.hiz = s.hiz || 1; k.dongu = !!s.dongu; k.bekle = !!s.bekle; k.gir = s.gir || 4; return true; }
  function birak() { for (var n in G.klip) G.klip[n].h = 0; }

  /* yer: kütüğün üstünden aşar, kor nehrinde yalnız kara kayaya basar */
  var KUT = Y.engel('kutuk'), KP = Y.KOPRU || { m: 634, d: 0, g0: 632.4, g1: 635.6 }, KIY = KOR.kiyi || 30;
  function korYari(d) { return KOR.enF ? KOR.enF(d) : KOR.en; }
  function zemin(x, z) {
    var y = Y.yukseklik(x, z), m = -z, i, e, u; for (i = 0; i < KUT.length; i++) { e = KUT[i]; u = abs(m - e.m); if (u < e.r + 0.7 && abs(x - e.x) < e.en) y += e.r * 1.7 * yum(e.r + 0.7, e.r * 0.6, u); }
    if (y < KOR.y && m > KOR.m0 - 2 && m < KOR.m1 + 2) y = KOR.y;
    return y;
  }
  function basM(m, x) { // kora asla basmaz: basacağı yeri en yakın kıyıya çeker
    if (m < KOR.m0 - 2 || m > KOR.m1 + 2) return m; var d = x - Y.egri(m), o = KOR.dm(d), e = korYari(d) + 0.75; return abs(m - o) < e ? m < o ? o - e : o + e : m;
  }

  /* yerdeki ufak taş ve yapraklar (dunya3): ayak üstüne değil yanına basar; kayma en çok 24 cm */
  var UFK = null, UFV = { x: 0, z: 0 };
  function ufakKur() { UFK = {}; ['d3_hoptas', 'd3_hopyaprak'].forEach(function (ad, y) { DV.ctx.sahne.traverse(function (o) { if (o.name !== ad || !o.isInstancedMesh) return; var a = o.instanceMatrix.array; for (var i = 0; i < o.count; i++) { var j = i * 16, x = a[j + 12], z = a[j + 14], k = Math.floor(-z / 2), rr = Math.hypot(a[j], a[j + 1], a[j + 2]) * (y ? 1.3 : 1) + 0.24; (UFK[k] || (UFK[k] = [])).push(x, z, rr); } }); }); }
  function ufakKac(x, z) { UFV.x = x; UFV.z = z; if (!DV.dunya3) return UFV; if (!UFK) ufakKur(); var k = Math.floor(-z / 2), ox = 0, oz = 0; for (var q = k - 1; q <= k + 1; q++) { var L = UFK[q]; if (!L) continue; for (var i = 0; i < L.length; i += 3) { var dx = x - L[i], dz = z - L[i + 1], u = Math.hypot(dx, dz); if (u >= L[i + 2]) continue; if (u < 0.01) { dx = 1; dz = 0; u = 1; } ox += dx / u * (L[i + 2] - (u === 1 ? 0 : u)); oz += dz / u * (L[i + 2] - (u === 1 ? 0 : u)); } } var h = Math.hypot(ox, oz), e = h > 0.24 ? 0.24 / h : 1; UFV.x += ox * e; UFV.z += oz * e; return UFV; }
  function ayaklariKoy() { var s = sin(T.yon), c = cos(T.yon); for (var i = 0; i < bacak.length; i++) { var b = bacak[i]; b.x = T.x + c * b.rx + s * b.rz; b.z = T.z - s * b.rx + c * b.rz; var uf = ufakKac(b.x, b.z); b.x = uf.x; b.z = uf.z; b.gy = zemin(b.x, b.z); b.h = 0; b.hv = false; b.sw = 0; } }
  function yerOrt() { if (!bacak.length) return zemin(T.x, T.z); var y = 0; for (var i = 0; i < bacak.length; i++) y += bacak[i].gy; return y / bacak.length; }
  var OL = { x: 0, y: 0, z: 0, guc: 0, ayak: 'L', su: false };
  function adimOlay(x, z, guc, ayak) { OL.x = x; OL.y = Y.yukseklik(x, z); OL.z = z; OL.guc = guc; OL.ayak = ayak; DV.olay('trexAdim', OL); }

  /* elle adım: köprüye atılış ve kalkış; her ayağın adımları [t0, t1, m, d, yükseklik] listesinde, arada ayak yerinde kilitli */
  var KO = { var: false, y: 0, pit: 0, t: 0, L: null, bas: [] };
  function elleBas(L) { KO.var = true; KO.t = 0; KO.L = L; for (var i = 0; i < 4; i++) { var b = bacak[i], k = KO.bas[i] || (KO.bas[i] = { m: 0, d: 0, y: 0 }); if (!b) continue; k.m = -b.z; k.d = b.x - Y.egri(-b.z); k.y = b.gy; b.hv = false; b.h = 0; } }
  function elleBit() { KO.var = false; KO.L = null; KO.y = KO.pit = 0; for (var i = 0; i < bacak.length; i++) { bacak[i].hv = false; bacak[i].h = 0; } }
  function ayakElle(dt) {
    KO.t += dt; if (!KO.L) return; for (var i = 0; i < bacak.length; i++) { var b = bacak[i], L = KO.L[i], m = KO.bas[i].m, d = KO.bas[i].d, h = 0, sw = 0, j, a, hv = false;
      for (j = 0; j < L.length; j++) { a = L[j]; if (KO.t >= a[1]) { m = a[2]; d = a[3]; if (!(KO.no & 1 << (i * 3 + j)) && dt > 0) { KO.no |= 1 << (i * 3 + j); adimOlay(Y.egri(m) + d, -m, a[4] > 0.5 ? 1 : 0.5, b.s); } } else if (KO.t > a[0]) { sw = (KO.t - a[0]) / (a[1] - a[0]); var k = sw * sw * (3 - 2 * sw); m = kar(m, a[2], k); d = kar(d, a[3], k); h = a[4] * Math.pow(sin(PI * sw), 0.8); hv = true; break; } else break; }
      b.x = Y.egri(m) + d; b.z = -m; var gy = zemin(b.x, b.z); b.gy = hv ? Math.max(gy, KIY) : gy; b.h = h; b.hv = hv; b.sw = sw; }
  }
  /* yumuşak anahtar eğrisi: [[t, değer], ...] */
  function egrid(T_, t) { var n = T_.length, i = 1; if (t <= T_[0][0]) return T_[0][1]; if (t >= T_[n - 1][0]) return T_[n - 1][1]; while (T_[i][0] < t) i++; var a = T_[i - 1], b = T_[i], h = b[0] - a[0], u = (t - a[0]) / h, e0 = i > 1 ? (b[1] - T_[i - 2][1]) / (b[0] - T_[i - 2][0]) : 0, e1 = i < n - 1 ? (T_[i + 1][1] - a[1]) / (T_[i + 1][0] - a[0]) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * e0 + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * e1; }

  /* 4 ayak planlayıcı: basan ayak dünyada sabit; kalkan ayak, gövdenin varacağı yere yay çizerek gider */
  function yuru_(v) { return v > 0.25; }
  function ayakPlan(dt) {
    if (KO.hava) { for (var q_ = 0, sh = sin(T.yon), ch = cos(T.yon); q_ < bacak.length; q_++) { var w_ = bacak[q_]; w_.x = T.x + ch * w_.rx + sh * w_.rz; w_.z = T.z - sh * w_.rx + ch * w_.rz; w_.gy = zemin(w_.x, w_.z); w_.h = Math.max(0, KO.y - 0.02); w_.hv = KO.y > 0.05; w_.sw = 0.35; } return; }
    if (KO.var) { ayakElle(dt); return; }
    var n = bacak.length, v = Math.max(G.ve, G.bosta), wk = yum(2.6, 5, v), adim = kar(kar(1.5, 2.3, yum(0.3, 2.2, v)), 3.3, wk), gor = kar(0.68, 0.44, wk), fr = v / adim, i, b, hav = 0, enk = -1, enh = 0.28, s = sin(T.yon), c = cos(T.yon);
    var yay = A.hal === 'binek' && !yuru_(v) ? yum(0.35, 0.8, S.cok) : 0; for (i = 0; i < n; i++) { b = bacak[i]; b.qx = b.rx * (1 + 0.42 * yay); b.qz = b.rz + (b.arka ? -0.05 : 0.34) * yay; } /* çömelince ayaklar gövdenin yanına açılır: karnın altında kaybolmaz */
    G.faz += fr * dt; var yuruyor = v > 0.25;
    for (i = 0; i < n; i++) { b = bacak[i]; if (b.hv) hav++; b.tx = T.x + c * b.qx + s * b.qz; b.tz = T.z - s * b.qx + c * b.qz; if (!yuruyor) { ufakKac(b.tx, b.tz); b.tx = UFV.x; b.tz = UFV.z; } var h = Math.hypot(b.x - b.tx, b.z - b.tz); b.uz = h; if (!b.hv && h > enh) { enh = h; enk = i; } if (h > 3.2) { b.x = b.tx; b.z = b.tz; b.gy = zemin(b.x, b.z); b.hv = false; b.h = 0; } }
    for (i = 0; i < n; i++) {
      b = bacak[i]; var f = G.faz + kar(b.yu, b.ko, wk); f -= Math.floor(f); var kalan = 0.25;
      if (yuruyor) {
        if (b.hv && b.zor) kalan = Math.max(0.03, b.zor -= dt); else kalan = f >= gor ? (1 - f) / fr : 0.06;
        if (!b.hv && f >= gor && f < gor + (1 - gor) * 0.75) { b.hv = true; b.zor = 0; b.sw = 0; b.bx = b.x; b.bz = b.z; b.by = b.gy; }
        else if (!b.hv && b.uz > (b.arka ? 1.0 : 0.78)) { var es = bacak[(i + 2) % 4]; if (!es.hv || es.sw > 0.6 || b.uz > (b.arka ? 1.3 : 1.05)) { b.hv = true; b.zor = kis(0.9 / v, 0.12, 0.26); b.sw = 0; b.bx = b.x; b.bz = b.z; b.by = b.gy; } } /* bacak yetişemeyecek kadar geride kaldıysa sırasını beklemeden adım atar: ayak kaymaz */
      } else if (!b.hv && hav === 0 && i === enk) { b.hv = true; b.zor = 0; b.sw = 0; b.bx = b.x; b.bz = b.z; b.by = b.gy; hav++; }
      if (!b.hv) { b.h = 0; continue; }
      b.sw = Math.min(1, b.sw + (yuruyor ? (1 - b.sw) * Math.min(1, dt / Math.max(kalan, dt)) : dt / 0.34));
      var on = yuruyor ? (kalan + Math.min(gor * 0.5 / fr, (b.arka ? 0.80 : 0.58) / Math.max(v, 0.3))) : 0, yy = T.yon + kis(G.om * on, -0.6, 0.6), sy = sin(yy), cy = cos(yy), mx = T.x + s * T.hiz * on + cy * b.qx + sy * b.qz, mz = T.z + c * T.hiz * on - sy * b.qx + cy * b.qz;
      mz = -basM(-mz, mx); ufakKac(mx, mz); mx = UFV.x; mz = UFV.z; var e = b.sw, k = e * e * (3 - 2 * e), ux = kar(b.bx, mx, k) - b.x, uz = kar(b.bz, mz, k) - b.z, ul = Math.hypot(ux, uz), en_ = (5.5 + abs(T.hiz) * 2.7) * dt, gec = ul > en_; if (gec) { ux *= en_ / ul; uz *= en_ / ul; } b.x += ux; b.z += uz; /* ayak bir karede sıçramaz */ b.gy = kar(b.by, zemin(mx, mz), k); b.h = sin(PI * e) * kar(0.2, 0.42, wk) + Math.max(0, zemin(b.x, b.z) - b.gy - 0.02) * (1 - e);
      if (gec && b.sw > 0.97) { b.sw = 0.97; b.h = Math.max(b.h, 0.1); }
      if (b.sw >= 0.995) { b.hv = false; b.h = 0; b.x = mx; b.z = mz; b.gy = zemin(mx, mz); if (G.ayakW > 0.6 && S.bat < 3 && (b.arka || wk < 0.4)) adimOlay(b.x, b.z, kis((b.arka ? 0.32 : 0.2) + v * 0.08, 0.2, 1), b.s); }
    }
  }
  function dunyaDon(b, R) { b.parent.getWorldQuaternion(qA); q3.copy(qA).invert().multiply(R).multiply(qA); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); }
  function yerd(o, v) { return v.setFromMatrixPosition(o.matrixWorld); }
  var EZ = new THREE.Vector3(0, 0, 1), qK1 = new THREE.Quaternion(), qK2 = new THREE.Quaternion(), qK3 = new THREE.Quaternion();
  function ayakCoz(b) { // iki kemik ters çözüm
    var w = G.ayakW; if (w < 0.01) return; if (w < 0.999) { qK1.copy(b.u.quaternion); qK2.copy(b.a.quaternion); qK3.copy(b.y.quaternion); } b.y.getWorldQuaternion(qB); yerd(b.u, v0); yerd(b.a, v1); yerd(b.y, v2);
    v3.set(b.x, b.gy + b.h + b.ry - S.bat, b.z); 
    var l1 = b.l1, l2 = b.l2, tam = l1 + l2, ys = tam * 0.86, pay = tam * 0.125, L = kis(v0.distanceTo(v3), abs(l1 - l2) + 0.08, 9), c0 = v0.distanceTo(v2);
    if (L > ys) L = ys + pay * (1 - Math.exp(-(L - ys) / pay)); // yumuşak uzanma: diz tam açılırken bir karede kırılmasın
    vn.copy(v1).sub(v0).cross(v4.copy(v2).sub(v1)); if (vn.lengthSq() < 1e-5) vn.set(cos(T.yon), 0, -sin(T.yon)).multiplyScalar(b.arka ? 1 : -1); vn.normalize(); var a0 = Math.acos(kis((l1 * l1 + l2 * l2 - c0 * c0) / (2 * l1 * l2), -1, 1)), yn = vn.x * cos(T.yon) - vn.z * sin(T.yon); if (!b.ys && PI - a0 > 0.25) b.ys = yn > 0 ? 1 : -1; if (b.ys && yn * b.ys < 0) { vn.negate(); a0 = 2 * PI - a0; } /* diz hep aynı yana bükülür */
    q0.setFromAxisAngle(vn, a0 - Math.acos(kis((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1))); dunyaDon(b.a, q0);
    yerd(b.y, v2); q0.setFromUnitVectors(v2.sub(v0).normalize(), v4.copy(v3).sub(v0).normalize()); dunyaDon(b.u, q0);
    if ((A.hal === 'binek' || A.hal === 'zirve') && !b.arka && S.cok > 0.02) { /* çömelirken dirsek toprağa girmesin: kalça-ayak ekseni çevresinde yana açılır, ayak yerinde kalır */
      yerd(b.u, v0); yerd(b.a, v1); yerd(b.y, v2); v4.copy(v2).sub(v0).normalize(); v1.sub(v0); var bo = v1.dot(v4), uy, wy, hy = zemin(v0.x + v1.x, v0.z + v1.z) + 0.44 - v0.y - v4.y * bo; v1.addScaledVector(v4, -bo); uy = v1.y; if (uy < hy) { wy = v2.crossVectors(v4, v1).y; var Rk = Math.hypot(uy, wy) || 1, fi = Math.atan2(wy, uy); q0.setFromAxisAngle(v4, fi - (fi < 0 ? -1 : 1) * Math.acos(kis(hy / Rk, -1, 0.98))); dunyaDon(b.u, q0); } }
    /* taban: gövde eğilse de yere paralel; kalkarken topuk yukarı */
    b.y.parent.getWorldQuaternion(qA); q0.setFromAxisAngle(v4.set(cos(T.yon), 0, -sin(T.yon)), -G.dp * w + (b.hv ? 0.7 * sin(PI * Math.min(1, b.sw * 1.15)) * (1 - b.sw) : 0)); b.y.quaternion.copy(qA.invert()).multiply(q0.multiply(qB)); if (w < 0.999) { b.u.quaternion.slerp(qK1, 1 - w); b.a.quaternion.slerp(qK2, 1 - w); b.y.quaternion.slerp(qK3, 1 - w); b.u.updateMatrixWorld(true); } else b.y.updateMatrixWorld(true);
  }
  /* model uzayında (x: sağa-sola eksen, y: yukarı, z: ileri) ek dönüş; kemiğin kendi ekseni ne olursa olsun çalışır */
  function anaQ(k, q) { q.identity(); for (var p = k.parent; p && p !== G.grup; p = p.parent) q.premultiply(p.quaternion); return q; }
  function don(k, x, y, z) { if (!k) return; anaQ(k, q1); eu.set(x, y, z, 'YXZ'); q0.setFromEuler(eu); q2.copy(q1).invert().multiply(q0).multiply(q1); k.quaternion.premultiply(q2); }

  var BYT = [0, 0, 0, 0.35, 0.7, 1.05, 1.36, 1.36, 1.12, 0.95, 0.85, 0.45]; /* binekte plakaların yana yatma payı (önden arkaya) */
  function govde(dt) {
    var g = G.grup, i, n, k, b, j_; G.cizT = D.t; if (!g) return; g.visible = T.hal !== 'yok' || (G.ilk = (G.ilk || 0) + 1) < 8; if (dt <= 0) return; // ilk karelerde çizilir: gölgelendirici hazır olsun
    for (i = 0; i < HK.length; i++) { n = HK[i]; S[n] = yak(S[n], H[n], HV[i], dt); }
    NB.w = yak(NB.w, NB.h, NB.hiz, dt); if (NB.w < 0.01 && !NB.h) NB.w = 0; j_ = 1 - Math.exp(-NB.hiz * 1.6 * dt); NB.x += (NB.hx - NB.x) * j_; NB.y += (NB.hy - NB.y) * j_; NB.z += (NB.hz - NB.z) * j_;
    G.ky1 = yak(G.ky1 || 0, H.kuyY, 13, dt); G.ky2 = yak(G.ky2 || 0, G.ky1, 13, dt); S.kuyY = G.ky2; /* kuyruk savrulurken yumuşak hızlansın */
    var dy = fark(G.yonO, T.yon), om = dy / dt; G.yonO = T.yon; if (abs(om) > 6) om = dy = 0; G.om = yak(G.om, om, 9, dt); G.ivme = yak(G.ivme, kis((T.hiz - G.hizO) / dt, -14, 10), 5, dt); G.hizO = T.hiz;
    if (T.hal === 'yok') return;
    G.ve = yak(G.ve, abs(T.hiz) + abs(G.om) * 1.5, 9, dt); ayakPlan(dt);
    var v = Math.max(G.ve, G.bosta), wk = yum(2.6, 5, v), ha = yum(0.3, 1.5, v), f = G.faz * 2 * PI, aw = G.ayakW;
    /* gövde yüksekliği ayakların bastığı yerden; eğim ön/arka ayak farkından */
    var on, ar, s2 = sin(T.yon) * 1.3, c2 = cos(T.yon) * 1.3; if (bacak.length === 4 && aw >= 0.5) { ar = (bacak[0].gy + bacak[2].gy) / 2; on = (bacak[1].gy + bacak[3].gy) / 2; } else { on = zemin(T.x + s2, T.z + c2); ar = zemin(T.x - s2, T.z - c2); }
    G.y = yak(G.y, (on + ar) / 2, aw < 0.5 ? 18 : 11, dt); T.y = G.y; T.kalk = S.kal;
    var zp = ha * (kar(0.035, 0.11, wk) * -cos(f * 2 + 0.6)), ne = 0.012 * sin(D.t * 1.7);
    G.pit = yak(G.pit, -Math.atan2(on - ar, 2.6) * 0.85 + kis(G.ivme * -0.012, -0.08, 0.10), 7, dt); var yr = T.hal === 'plaka' && bacak.length === 4 ? kis(Math.atan2((bacak[0].gy + bacak[1].gy - bacak[2].gy - bacak[3].gy) / 2 * (bacak[0].rx > 0 ? 1 : -1), 1.6) * 0.85, -0.4, 0.4) : 0; G.rol = yak(G.rol, kis(-G.om * abs(T.hiz) * 0.03, -0.12, 0.12) + yr, 4, dt);
    var pit = G.pit + S.pit + KO.pit - 0.085 * S.kop - 0.5 * S.otur + ha * wk * 0.035 * sin(f * 2 + 1.2), rol = G.rol + S.rol + ha * kar(0.045, 0.03, wk) * sin(f + 0.8) + 0.05 * S.sal * S.otur * sin(D.t * 6);
    g.position.set(T.x, G.y + zp + ne * (1 - S.cok) - 0.88 * S.cok - 0.62 * S.otur - 0.90 * S.kop + KO.y + S.kal - S.bat + S.hop * abs(sin(D.t * 7.5)) * 0.32, T.z); G.dp = pit - G.pit; g.rotation.set(pit, T.yon, rol);
    if (!KEM.length) return;

    /* klipler */
    if (G.mix) {
      var tek = 0; for (n in G.klip) { k = G.klip[n]; if (!k.h && k.w <= 0) continue;
        k.w = k.h > k.w ? Math.min(1, k.w + dt * k.gir) : k.h ? 1 : Math.max(0, k.w - dt * 3.4); k.t += dt * k.hiz; if (k.t >= k.sure) { if (k.dongu) k.t -= k.sure; else { k.t = k.sure - 1e-3; if (!k.bekle) k.h = 0; } } tek += k.w * k.w * (3 - 2 * k.w); }
      var top = Math.max(1, tek), yer = 1 - Math.min(1, tek), hr = yum(0.15, 0.9, v), fz = G.faz - Math.floor(G.faz); tabanOku();
      for (n in G.klip) { k = G.klip[n]; var w = k.w * k.w * (3 - 2 * k.w) / top, tt = k.t; if (n === 'dur' && !k.h) { w += yer * (1 - hr); tt = D.t % k.sure; } else if (n === 'yuru' && !k.h) { w += yer * hr * (1 - wk); tt = fz * k.sure; } else if (n === 'kos' && !k.h) { w += yer * hr * wk; tt = fz * k.sure; }
        if (w > 0.002) { k.a.enabled = true; k.a.setEffectiveWeight(w); k.a.time = tt; } else if (k.a.enabled) { k.a.setEffectiveWeight(0); k.a.enabled = false; } }
      G.mix.update(0); tabanYaz();
    } else tabanOku();

    /* bakış: yaylı boyun; koşarken baş gövdeye ters yaylanır */
    var tb = kis(bak.guc, 0, 1), hy = H.basY, hp = 0; if (tb > 0) { var dx = bak.x - T.x, dz = bak.z - T.z, sx = sin(T.yon), sz = cos(T.yon), yn = dx * sz - dz * sx, il = dx * sx + dz * sz - 2.4, a = Math.atan2(yn, il); if (abs(a) > 2.6) a = abs(a) * (G.bakY < 0 ? -1 : 1); hy += kis(a, -1.25, 1.25) * tb; hp = kis(-Math.atan2(bak.y - (G.y + 1.45 - S.bat + S.kal), Math.max(1.2, Math.hypot(yn, il))) - pit * 0.8, -0.95, 0.6) * tb; } hp += S.basP;
    var wn = 5.5 * bak.hiz, h = Math.min(dt, 0.033); G.bakYv = kis(G.bakYv + (wn * wn * (hy - G.bakY) - 1.7 * wn * G.bakYv) * h, -4, 4); G.bakY += G.bakYv * h; G.bakPv = kis(G.bakPv + (wn * wn * (hp - G.bakP) - 1.7 * wn * G.bakPv) * h, -5, 5); G.bakP += G.bakPv * h; G.kiv = yak(G.kiv, kis(G.om * 0.35, -0.4, 0.4), 5, dt);
    var bobP = ha * kar(0.03, 0.07, wk) * sin(f * 2 - 0.6), ti = S.titre * sin(D.t * 38) * 0.10;
    for (i = 0; i < onK.length; i++) don(onK[i], G.bakP * PAY[i] + bobP * (i ? 0.33 : 0), (G.bakY + G.kiv) * PAY[i] + (i ? ti : 0), i === onK.length - 1 ? S.yatik * 0.7 : i === onK.length - 2 ? S.yatik * 0.3 : 0);
    if (G.kemik.cene && S.uzg > 0.01) G.kemik.cene.quaternion.slerp(q0.setFromEuler(CKP), kis(S.uzg * 1.2, 0, 1)); /* üzgünken koşu klibi ağzını açmasın */
    if (G.kemik.cene && S.cene > 0.01) don(G.kemik.cene, S.cene * 0.55, 0, 0);

    /* kuyruk: her halka öndekini izler (römork) + sallanma + istenen kıvrım */
    var onc = 0, nk = kuyK.length, zipY = zp * 6; for (i = 0; i < nk; i++) {
      kr[i] -= dy; var o2 = 4.2 + abs(T.hiz) * 0.5; kv[i] += (o2 * o2 * (onc - kr[i]) - 1.2 * o2 * kv[i]) * h; kr[i] += kv[i] * h; var f2 = kis(kr[i] - onc, -0.22, 0.22); kr[i] = onc + f2; onc = kr[i];
      kpv[i] += (70 * (-pit * 0.12 - kp[i]) - 9 * kpv[i] - zipY * 9 * (i + 1) / nk) * h; kp[i] = kis(kp[i] + kpv[i] * h, -0.2, 0.2);
      don(kuyK[i], S.kuyP * (5 / nk) + kp[i] * 0.6 - 0.05 * S.cok * (i < 2 ? -1 : 1) + S.otur * (i < 2 ? 0.14 : 0.10), f2 + S.kuyY * (5 / nk) + S.sal * sin(D.t * 4.6 - i * 0.75) * 0.10 + ha * 0.05 * sin(f - i * 0.6), 0);
    }
    /* plakalar: yanal ivme ve gövde yalpasıyla yaylanır; dalga: önden arkaya sırayla */
    var yanI = G.om * abs(T.hiz) * 0.05 + ha * kar(0.05, 0.12, wk) * cos(f + 0.4), dik = kis(G.ivme * 0.015, -0.12, 0.12) + ha * wk * 0.07 * sin(f * 2);
    var bbf = DV.dostlar && DV.dostlar.baba; G.bin = yak(G.bin || 0, A.hal === 'binek' && bbf && bbf.aktif ? 1 : 0, 5, dt); G.bnb = yak(G.bnb || 0, G.bin > 0.5 && (bbf.faz === 'bin' || bbf.faz === 'in') ? 1 : 0, 4, dt); /* binekte oturanın iki yanındaki plakalar dışa yatar */
    for (i = 0; i < PL.length; i++) { b = PL[i]; b.v += (150 * (yanI + ti * 0.7 - b.a) - 9 * b.v) * h; b.a = kis(b.a + b.v * h, -0.4, 0.4); b.w += (130 * (dik - b.b) - 8.5 * b.w) * h; b.b = kis(b.b + b.w * h, -0.3, 0.3); var da = S.dalga > 0.01 ? S.dalga * Math.max(0, sin(D.t * 6.5 - i * 0.62)) : 0; var yol = G.bin > 0.002 ? Math.max(G.bin * (BYT[b.no] || 0), b.no < 6 ? 1.15 * G.bnb : 0) : 0; var ya = S.kop * yum(i * 0.035, 0.45 + i * 0.035, S.kop); don(b.k, b.b * (1 - ya), 0, b.a * (1 - ya) * (1 - 0.7 * Math.min(1, yol)) - b.s * (da * 0.30 + yol * 1.05 + ya * (1.5 + 0.05 * sin(D.t * 1.7 - i * 0.4)) + 0.30 * S.uzg)); if (yol || b.ol) { b.ol = yol; b.k.scale.setScalar(1 - 0.12 * yol); } }
    G.disPembe = Math.max(0, G.disPembe - dt * 0.45); G.pembe = Math.max(S.pembe, Math.min(1, G.disPembe * 1.6)); if (abs(G.pembe - G.pembeO) > 0.004) { G.pembeO = G.pembe; for (i = 0; i < PLM.length; i++) PLM[i].emissive.setRGB(0.55 * G.pembe, 0.10 * G.pembe, 0.26 * G.pembe); }

    /* göz: kırpma, kısma, şaşı */
    G.kirp -= dt; if (G.kirp < 0) { G.kirp = 1.8 + rnd() * 3.2; G.kirpT = 0; } var ki = S.kisik; if (G.kirpT >= 0) { G.kirpT += dt; ki = Math.max(ki, sin(PI * kis(G.kirpT / 0.22, 0, 1))); if (G.kirpT > 0.22) G.kirpT = -1; } ki = kis(ki, 0, 1); G.ki = ki;
    for (i = 0; i < 2; i++) { k = i ? G.kemik.kapak_R : G.kemik.kapak_L; if (k) { if (G.yerTutucu) { k.scale.y = Math.max(0.02, ki); k.visible = ki > 0.05; } else if (ki > 0.01) { /* tam kapanış üst kapakla; kısık göz = gülen göz: alt kapak kalkar, kaşın iç ucu yükselir */ var ku = G.kirpT >= 0 ? Math.max(ki, yum(0.7, 1, S.kisik)) : yum(0.7, 1, S.kisik), ak = i ? G.kemik.altkapak_R : G.kemik.altkapak_L, ks = i ? G.kemik.kas_R : G.kemik.kas_L; if (ku > 0.01) k.quaternion.slerp(q0.setFromAxisAngle(KAPE[i], -1.571), ku); if (ak) ak.quaternion.slerp(q0.setFromAxisAngle(KAPE[i], ku > 0.5 ? 0.559 : 0.7), ki); if (ks && S.kisik > 0.01) { q0.setFromAxisAngle(EZ, (i ? 0.25 : -0.25) * S.kisik); ks.quaternion.multiply(q0); } } } if (abs(S.sasi) > 0.02) don(i ? G.kemik.goz_R : G.kemik.goz_L, 0, (i ? 1 : -1) * 0.5 * S.sasi, 0); }

    if (S.uzg > 0.01) for (i = 0; i < 2; i++) { k = i ? G.kemik.kapak_R : G.kemik.kapak_L; if (k) { q0.setFromAxisAngle(KAPE[i], -0.42 * S.uzg); k.quaternion.multiply(q0); } k = i ? G.kemik.kas_R : G.kemik.kas_L; if (k) { q0.setFromAxisAngle(EZ, (i ? 0.55 : -0.55) * S.uzg); k.quaternion.multiply(q0); } } /* üzgün göz: kapak iner, kaşın iç ucu kalkar */
    for (i = 0; i < 2; i++) { k = i ? G.kemik.gulus_R : G.kemik.gulus_L; if (k && abs(S.gul) > 0.01) { var gu = S.gul * (S.gul > 0 ? 0.45 : 1); k.position.x += (i ? -0.027 : 0.027) * gu; k.position.y += 0.075 * gu; k.position.z -= 0.053 * gu; } }
    gozBak(dt);
    if (S.kop > 0.01) { kuyrukYat(S.kop); omuzKay(S.kop); }
    if (S.boy > 0.01) boyunYat(S.boy);
    if (NB.w > 0.01) uzat();
    KH.w = yak(KH.w, KH.h, KH.h ? 9 : 4, dt); KH.h = 0; if (KH.w > 0.01) kuyrukUzat(); kuyrukSinir(dt);

    /* popo üstü: ön ayaklar havada pedal çevirir, arka ayaklar öne uzanır */
    if (S.otur > 0.01) for (i = 0; i < bacak.length; i++) { b = bacak[i]; var sL = b.s === 'L' ? 1 : -1, pd = sin(D.t * 7 + (sL > 0 ? 0 : PI)); if (b.arka) { don(b.u, -1.05 * S.otur, 0, sL * 0.35 * S.otur); don(b.a, 0.35 * S.otur, 0, 0); } else { don(b.u, (-0.55 + 0.35 * pd) * S.otur, 0, sL * 0.25 * S.otur); don(b.a, (0.2 + 0.3 * pd) * S.otur, 0, 0); } }
    if (S.ac > 0.01) for (i = 0; i < bacak.length; i++) don(bacak[i].u, 0, 0, (bacak[i].s === 'L' ? 1 : -1) * 0.5 * S.ac);
    g.updateMatrixWorld(true); for (i = 0; i < bacak.length; i++) ayakCoz(bacak[i]);
  }

  /* göz bebeği hedefe döner (baş yetişene kadar göz önden gider) */
  var goz = { y: 0, p: 0 };
  function gozBak(dt) {
    var K = G.kemik, B = K.bas, ty = 0, tp = 0; if (!B || !K.goz_L) return; if (bak.guc > 0.3 && S.kisik < 0.8) { B.updateWorldMatrix(true, false); yerd(B, v0); B.getWorldQuaternion(qA); v1.set(bak.x, bak.y, bak.z).sub(v0).applyQuaternion(qA.invert()); ty = kis(Math.atan2(v1.x, Math.max(0.6, v1.z)), -0.42, 0.42); tp = kis(-Math.atan2(v1.y - 0.2, Math.max(0.8, Math.hypot(v1.x, v1.z))), -0.3, 0.35); }
    goz.y = yak(goz.y, ty, 14, dt); goz.p = yak(goz.p, tp, 14, dt); for (var i = 0; i < 2; i++) don(i ? K.goz_R : K.goz_L, goz.p, goz.y, 0);
  }
  /* köprüde kuyruk ve boyun yere yatar: her halkanın ucu yerden istenen yüksekliğe gelene dek dikeyde döner (gerçek zemine göre) */
  var KYH = [0.47, 0.29, 0.215, 0.185, 0.17], BYH = [0.80, 0.55, 0.415, 0.40], BYK = ['boyun1', 'boyun2', 'boyun3', 'bas'], v5 = V3();
  function halkaYat(k, uc, h, w, geri, duzel) { // k kemiğini döndürür: uc'un yeri zemin+h olur; duzel: yana sapmayı da siler
    k.updateWorldMatrix(true, false); uc.updateWorldMatrix(true, false); yerd(k, v0); yerd(uc, v1); v2.copy(v1).sub(v0); var L = v2.length(), gy = Math.max(zemin(v1.x, v1.z), geri > 0 ? KIY : KIY - 0.6) + h, dy = kis((gy - v0.y) / L, -0.95, 0.6), yt = Math.sqrt(1 - dy * dy), s = sin(T.yon) * geri, c = cos(T.yon) * geri, hx, hz; if (duzel) { hx = s; hz = c; } else { hx = v2.x; hz = v2.z; var q = Math.hypot(hx, hz) || 1; hx /= q; hz /= q; }
    v2.divideScalar(L); v5.set(hx * yt, dy, hz * yt); q0.setFromUnitVectors(v2, v5); if (w < 1) q0.slerp(q1.identity(), 1 - w); dunyaDon(k, q0);
  }
  function kuyrukYat(w) { var n = kuyK.length, u = G.kemik.kuyruk_uc; for (var i = 0; i < n; i++) halkaYat(kuyK[i], i < n - 1 ? kuyK[i + 1] : u, KYH[i], w, -1, true); }
  function boyunYat(w) { var K = G.kemik; for (var i = 0; i < 4; i++) halkaYat(K[BYK[i]], i < 3 ? K[BYK[i + 1]] : K.burun, BYH[i], w, 1, true); }
  function omuzKay(w) { for (var i = 0; i < bacak.length; i++) bacak[i].u.position.z += (bacak[i].arka ? -0.10 : 0.16) * w; }
  /* burnu bir hedefe uzatma: boyun zinciri dönerek yetişir (yetişemezse uzanıp kalır) */
  var NBQ = [], NBK = ['boyun3', 'boyun2', 'boyun1', 'gogus'], NBG = [0.34, 0.42, 0.42, 0.10];
  function burnu(x, y, z, w, hiz) { if (NB.w < 0.02) { NB.x = x; NB.y = y; NB.z = z; } NB.hx = x; NB.hy = y; NB.hz = z; NB.h = w === undefined ? 1 : w; NB.hiz = hiz || 3; }
  function zincir(ad, g, n, uc, H_, Q, kez_, w) { // ad: uçtan köke kemikler; g: her halkanın payı
    var K = G.kemik, B = K[uc], i, j, k; if (!B || !K[ad[0]]) return; for (i = 0; i < n; i++) (Q[i] || (Q[i] = QQ())).copy(K[ad[i]].quaternion); K.kok && K.kok.updateWorldMatrix(true, true);
    for (j = 0; j < kez_; j++) for (i = 0; i < n; i++) { k = K[ad[i]]; yerd(k, v0); yerd(B, v1); v1.sub(v0).normalize(); v2.set(H_.x, H_.y, H_.z).sub(v0).normalize(); q0.setFromUnitVectors(v1, v2).slerp(q1.identity(), 1 - g[i]); dunyaDon(k, q0); }
    if (w < 0.999) for (i = 0; i < n; i++) K[ad[i]].quaternion.slerp(Q[i], 1 - w);
  }
  function uzat() { zincir(NBK, NBG, 4, 'burun', NB, NBQ, 7, yum(0, 1, NB.w)); }
  /* kuyruk ucunu bir noktaya götürme (dağın göbeğine vuruş) */
  var KH = { w: 0, h: 0, x: 0, y: 0, z: 0 }, KHQ = [], KHK = ['kuyruk5', 'kuyruk4', 'kuyruk3', 'kuyruk2', 'kuyruk1'], KHG = [0.30, 0.34, 0.40, 0.46, 0.55];
  /* sırtta savururken çözüm bir karede öbür yana devrilmesin: her halkanın dönüş hızı sınırlı */
  var KSQ = [], KSV = false;
  function kuyrukSinir(dt) {
    if (A.hal !== 'binek' || dt <= 0) { KSV = false; return; } for (var i = 0; i < 5; i++) { var k = G.kemik[KHK[i]], q; if (!k) continue; q = KSQ[i] || (KSQ[i] = QQ()); if (KSV) { var a = q.angleTo(k.quaternion), en = 2.6 * dt; if (a > en) k.quaternion.copy(q.slerp(k.quaternion, en / a)); } q.copy(k.quaternion); } KSV = true;
  }
  function kuyrukUzat() { zincir(KHK, KHG, 5, 'kuyruk_uc', KH, KHQ, A.hal === 'davul' ? 16 : 6, yum(0, 1, KH.w)); }

  /* ── yer tutucu gövde (model gelene kadar); kemik adları gerçek modelle aynı ── */
  function yerTutucu(g) {
    G.yerTutucu = true; var K = G.kemik, mat = new THREE.MeshStandardMaterial({ name: 'stego_yt', vertexColors: true, roughness: 0.85 }), mp = new THREE.MeshStandardMaterial({ name: 'stego_plaka', vertexColors: true, roughness: 0.8 }), UST = 0x2f7f7a, ALT = 0xe9c79a, KIR = 0xc9663a; PLM.push(mp);
    function b(ad, ana, x, y, z) { var o = new THREE.Group(); o.name = ad; o.position.set(x, y, z); (ana ? K[ana] : g).add(o); K[ad] = o; KEM.push(o); return o; }
    function boya(ge, r, r2, a0, a1) { ge = ge.index ? ge.toNonIndexed() : ge; var p = ge.attributes.position, a = new Float32Array(p.count * 3), A_ = new THREE.Color(r), B_ = new THREE.Color(r2 === undefined ? r : r2), C = new THREE.Color(); ge.computeBoundingBox(); var y0 = ge.boundingBox.min.y, hh = ge.boundingBox.max.y - y0 || 1; for (var i = 0; i < p.count; i++) { C.copy(A_).lerp(B_, yum(a0 || 0.15, a1 || 0.6, (p.getY(i) - y0) / hh)); C.toArray(a, i * 3); } ge.setAttribute('color', new THREE.BufferAttribute(a, 3)); return ge; }
    function ek(ad, ge, r, r2, m, a0, a1) { var o = new THREE.Mesh(boya(ge, r, r2, a0, a1), m || mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; K[ad].add(o); return o; }
    function el(x, y, z, rx, ry, rz) { var q = new THREE.SphereGeometry(1, 20, 14); q.scale(rx, ry, rz); q.translate(x, y, z); return q; }
    b('kok', null, 0, 0, 0); b('kalca', 'kok', 0, 1.62, -0.85); b('govde1', 'kalca', 0, 0.05, 0.75); b('govde2', 'govde1', 0, -0.22, 0.85);
    ek('kalca', el(0, 0, 0, 0.86, 0.95, 1.15), ALT, UST); ek('govde1', el(0, 0, 0, 0.92, 0.98, 1.1), ALT, UST); ek('govde2', el(0, 0, 0.05, 0.74, 0.76, 0.95), ALT, UST);
    b('boyun1', 'govde2', 0, 0.05, 0.75); b('boyun2', 'boyun1', 0, -0.05, 0.5); b('bas', 'boyun2', 0, -0.02, 0.5); ek('boyun1', el(0, 0, 0.2, 0.42, 0.44, 0.55), ALT, UST); ek('boyun2', el(0, 0, 0.2, 0.33, 0.35, 0.5), ALT, UST);
    ek('bas', el(0, 0.06, 0.3, 0.3, 0.29, 0.5), ALT, UST); ek('bas', el(0, -0.02, 0.72, 0.19, 0.15, 0.24), KIR); b('cene', 'bas', 0, -0.12, 0.2); ek('cene', el(0, -0.03, 0.32, 0.18, 0.07, 0.36), ALT); b('burun', 'bas', 0, 0, 0.95); b('agiz_ici', 'bas', 0, -0.1, 0.75);
    ['L', 'R'].forEach(function (n) {
      var s = n === 'L' ? 1 : -1; b('goz_' + n, 'bas', s * 0.24, 0.17, 0.38); ek('goz_' + n, el(0, 0, 0, 0.1, 0.13, 0.13), 0xffffff); ek('goz_' + n, el(s * 0.05, 0, 0.04, 0.062, 0.09, 0.085), 0x1b1420); ek('goz_' + n, el(s * 0.09, 0.04, 0.07, 0.02, 0.026, 0.026), 0xffffff); b('kapak_' + n, 'goz_' + n, 0, 0, 0); ek('kapak_' + n, el(0, 0, 0, 0.115, 0.145, 0.145), UST);
      b('arkaust_' + n, 'kalca', s * 0.62, -0.1, 0); ek('arkaust_' + n, el(0, -0.3, 0.05, 0.36, 0.62, 0.48), UST); b('arkaalt_' + n, 'arkaust_' + n, 0, -0.72, 0.18); ek('arkaalt_' + n, el(0, -0.28, -0.05, 0.22, 0.42, 0.25), UST); b('arkaayak_' + n, 'arkaalt_' + n, 0, -0.62, -0.14); ek('arkaayak_' + n, el(0, -0.04, 0.08, 0.26, 0.14, 0.33), KIR);
      b('onust_' + n, 'govde2', s * 0.55, -0.2, 0.15); ek('onust_' + n, el(0, -0.2, 0, 0.27, 0.42, 0.32), UST); b('onalt_' + n, 'onust_' + n, 0, -0.5, -0.14); ek('onalt_' + n, el(0, -0.25, 0.04, 0.18, 0.36, 0.2), UST); b('onayak_' + n, 'onalt_' + n, 0, -0.57, 0.1); ek('onayak_' + n, el(0, -0.04, 0.05, 0.22, 0.14, 0.27), KIR);
    });
    var r = [0.62, 0.5, 0.38, 0.27, 0.17], u = [-0.75, -0.62, -0.6, -0.58, -0.55], i; for (i = 0; i < 5; i++) { b('kuyruk' + (i + 1), i ? 'kuyruk' + i : 'kalca', 0, i ? (i < 3 ? -0.08 : 0.02) : 0.02, u[i]); ek('kuyruk' + (i + 1), el(0, 0, -0.25, r[i], r[i] * 1.05, 0.52), ALT, UST); }
    b('kuyruk_uc', 'kuyruk5', 0, 0.05, -0.5); [[1, 0.1], [-1, 0.1], [1, -0.25], [-1, -0.25]].forEach(function (p) { var c = new THREE.ConeGeometry(0.1, 0.6, 10); c.translate(0, 0.3, 0); c.rotateZ(-p[0] * 1.05); c.rotateY(p[0] * 0.35); c.translate(p[0] * 0.08, 0.05, p[1] - 0.05); ek('kuyruk5', c, 0xfff0d0); });
    /* plakalar: iki sıra, ortadakiler en büyük */
    var AN = [['boyun1', 0.1, 0.36, 0.34], ['boyun1', 0.55, 0.32, 0.42], ['govde2', 0.1, 0.62, 0.55], ['govde2', 0.65, 0.5, 0.48], ['govde1', -0.45, 0.86, 0.8], ['govde1', 0.0, 0.92, 0.92], ['govde1', 0.45, 0.88, 0.72], ['kalca', -0.6, 0.78, 0.98], ['kalca', -0.05, 0.92, 1.02], ['kuyruk1', -0.35, 0.55, 0.8], ['kuyruk2', -0.35, 0.44, 0.62], ['kuyruk3', -0.3, 0.32, 0.46], ['kuyruk4', -0.25, 0.2, 0.32]];
    AN.forEach(function (p, i) { var s = i & 1 ? 1 : -1, ad = 'plaka_' + (i < 9 ? '0' : '') + (i + 1), sh = new THREE.Shape(), q = p[3]; b(ad, p[0], s * 0.16, p[2] - 0.08, p[1]); sh.moveTo(-0.22 * q, 0); sh.quadraticCurveTo(-0.62 * q, 0.55 * q, -0.05 * q, 1.15 * q); sh.quadraticCurveTo(0.62 * q, 0.6 * q, 0.24 * q, 0); var ge = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 8 }); ge.translate(0, 0, -0.025); ge.rotateY(-PI / 2); ge.rotateZ(-s * 0.22); ek(ad, ge, 0xff8a2b, 0x8a3fb0, mp, 0.25, 0.95); });
    b('oturma', 'govde2', 0, 0.72, 0.78);
  }

  /* ───────── temas gölgesi: 9x15 ızgara araziye oturur, tek çizim ───────── */
  var GM = null, GX = DV.pc ? 9 : 5, GZ = DV.pc ? 15 : 9, GU = { uA: { value: 0 }, uC: { value: 0 }, uF: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] } };
  function golgeKur(c) {
    var m = new THREE.ShaderMaterial({ name: 'stego_golge', uniforms: GU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false, toneMapped: false, side: THREE.DoubleSide, /* ızgaranın dönüş yönü ters: tek yüzlüyken hiç çizilmiyordu */
      vertexShader: 'varying vec2 vU;\nvoid main(){ vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4( position, 1.0 ); }',
      fragmentShader: 'uniform float uA, uC; uniform vec2 uF[4]; varying vec2 vU;\nfloat e( vec2 p, vec2 m, vec2 r ){ vec2 q = ( p - m ) / r; return 1.0 - smoothstep( 0.25, 1.0, length( q ) ); }\nvoid main(){ vec2 p = ( vU - 0.5 ) * vec2( 4.4, 9.6 ); float a = max( e( p, vec2( 0.0, -0.1 ), vec2( 1.5, 2.7 ) ), 0.4 * uC * e( p, vec2( 0.0, -2.8 ), vec2( 0.7, 1.7 ) ) ); a = max( a, 0.7 * uC * e( p, vec2( 0.0, 2.7 ), vec2( 0.7, 1.3 ) ) ); a *= 0.5; a = max( a, 0.66 * uC * ( 1.0 - smoothstep( 0.62, 1.0, length( p / vec2( 1.12, 2.35 ) ) ) ) ); for ( int i = 0; i < 4; i ++ ) a = max( a, 0.55 * ( 1.0 - smoothstep( 0.45, 1.0, length( ( p - uF[ i ] ) / vec2( 0.42, 0.50 ) ) ) ) ); a *= uA; if ( a < 0.004 ) discard; gl_FragColor = vec4( 0.085, 0.055, 0.20, a ); }' });
    GM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, GX - 1, GZ - 1), m); GM.frustumCulled = false; GM.name = 'stego_golge'; GM.renderOrder = 2; GM.matrixAutoUpdate = false; c.sahne.add(GM);
  }
  function golgeCiz(dt) {
    if (!GM) return; var ka = Math.max(0, S.kal); GU.uA.value = yak(GU.uA.value, T.hal !== 'yok' ? (1 - 0.75 * yum(0.2, 2.5, ka)) * (1 - yum(0.3, 1.2, S.bat)) : 0, 5, dt); if (!(GM.visible = GU.uA.value > 0.01 || D.t < 0.3)) return;
    var s = sin(T.yon), c = cos(T.yon), n = 0, k_, b_, fx, fz; GU.uC.value = yum(0.55, 0.95, S.cok) * (1 - yum(0.05, 0.4, ka)); for (k_ = 0; k_ < 4 && k_ < bacak.length; k_++) { b_ = bacak[k_]; yerd(b_.y, v0); fx = v0.x - T.x; fz = v0.z - T.z; if (v0.y - zemin(v0.x, v0.z) - b_.ry > 0.14) GU.uF.value[k_].set(99, 99); else GU.uF.value[k_].set(c * fx - s * fz, s * fx + c * fz); }
    var p = GM.geometry.attributes.position, a = p.array; for (var j = 0; j < GZ; j++) for (var i = 0; i < GX; i++) { var u = (i / (GX - 1) - 0.5) * 4.4, w = (0.5 - j / (GZ - 1)) * 9.6, x = T.x + c * u + s * w, z = T.z - s * u + c * w; a[n++] = x; a[n++] = zemin(x, z) + 0.03; a[n++] = z; } p.needsUpdate = true;
  }

  /* ───────── hareket ───────── */
  function konumla() { T.m = -T.z; T.d = T.x - Y.egri(T.m); T.mesafe = D.oyuncu.m - T.m; }
  function sifirGovde() { kr.fill(0); kv.fill(0); kp.fill(0); kpv.fill(0); G.bakY = G.bakP = G.bakYv = G.bakPv = G.om = G.kiv = G.ivme = G.donV = 0; G.yonO = T.yon; G.hizO = T.hiz; G.ve = abs(T.hiz); ayaklariKoy(); G.y = yerOrt(); T.y = G.y; }
  function yerlestir(m, d, yon, hiz) { T.m = m; T.d = d; T.x = Y.egri(m) + d; T.z = -m; T.yon = yon === undefined ? rayYon(m) : yon; T.hiz = hiz || 0; konumla(); sifirGovde(); A.gap = araAl(D.oyuncu); }
  function hizla(v, dt, yukari, asagi) { T.hiz += kis(v - T.hiz, -(asagi || 6) * dt, (yukari || 4) * dt); }
  function sur(yh, dt, donus) { G.donV = yak(G.donV, kis(fark(T.yon, yh) * 4, -donus, donus), 6, dt); T.yon += G.donV * dt; T.x += sin(T.yon) * T.hiz * dt; T.z += cos(T.yon) * T.hiz * dt; konumla(); }
  function git(x, z, yon, v, dt, donus) { // yere yürü, son metrede istenen yöne dön; kalan uzaklığı döndürür
    var dx = x - T.x, dz = z - T.z, u = Math.hypot(dx, dz);
    if (u < 0.5) { hizla(0, dt, 4, 9); var k = Math.min(1, 2.2 * dt); T.x += dx * k; T.z += dz * k; T.hiz *= Math.exp(-6 * dt); T.yon += kis(fark(T.yon, yon) * 2.6, -1.15, 1.15) * dt; konumla(); return u + abs(fark(T.yon, yon)) * 0.6; }
    var yh = Math.atan2(dx, dz), sp = abs(fark(T.yon, yh)); hizla(v * kis(u / 2.4, 0.22, 1) * kis(1.25 - sp / 1.5, 0.22, 1), dt, 5, 8); sur(yh, dt, donus || 1.5); return u + 1;
  }
  function yanGit(x, z, yon, v, dt, dn) { // yönünü bozmadan yana/öne küçük adımlarla kayar; kalan uzaklığı döndürür
    var dx = x - T.x, dz = z - T.z, u = Math.hypot(dx, dz), hz = Math.min(v, u * 3); T.hiz *= Math.exp(-6 * dt); if (u > 0.01) { T.x += dx / u * hz * dt; T.z += dz / u * hz * dt; } G.bosta = u > 0.12 ? Math.max(0.9, hz) : 0; dn = dn || 1.3; T.yon += kis(fark(T.yon, yon) * 3, -dn, dn) * dt; konumla(); return u + abs(fark(T.yon, yon)) * 0.6;
  }
  function git2(x, z, v, dt) { hizla(v, dt, 5, 8); sur(Math.atan2(x - T.x, z - T.z), dt, 1.7); }
  function araAl(o) { return o.m - G.on - T.m; }
  function arkaGit(dt, o, gap) { // ray üstünde, Feza'nın gap metre arkasında; hiç geri yürümez, hızı sınırlı
    var m = o.m - G.on - gap, x0 = T.x, z0 = T.z, en = Math.max(11, A.fv + 6) * dt; m = kis(m, T.m, T.m + en); T.m = m; var hx = rayX(m), yd = (0.05 + 0.45 * abs(T.hiz)) * dt; T.x += kis(hx - T.x, -yd, yd); T.z = -m;
    var hz = Math.hypot(T.x - x0, T.z - z0) / Math.max(dt, 1e-3); T.hiz = yak(T.hiz, hz, 10, dt); var yh = hz > 0.6 ? kis(fark(rayYon(m + 1), Math.atan2(T.x - x0, T.z - z0)), -0.5, 0.5) * 0.5 + rayYon(m + 1) : T.yon; T.yon += fark(T.yon, yh) * (1 - Math.exp(-5 * dt)); konumla();
  }
  function yuruRay(v, dt, yukari, asagi) { hizla(v, dt, yukari || 6, asagi || 9); var yd = 0.45 * abs(T.hiz) * dt; T.m = Math.min(T.m + T.hiz * dt, Math.max(T.m, D.oyuncu.m - G.on - 2.6)); T.x += kis(rayX(T.m) - T.x, -yd, yd); T.z = -T.m; konumla(); T.yon += fark(T.yon, rayYon(T.m + 1)) * (1 - Math.exp(-Math.min(4, 1 + abs(T.hiz)) * dt)); }
  var frus = new THREE.Frustum(), mt = new THREE.Matrix4(), kure = new THREE.Sphere(V3(), 4.6);
  function gorunurMu(x, y, z) { var k = DV.ctx.kamera; k.updateMatrixWorld(); frus.setFromProjectionMatrix(mt.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); kure.center.set(x, y + 1.4, z); kure.radius = 4.6; return frus.intersectsSphere(kure); }

  /* ───────── 3) AKIL ───────── */
  function hal(h) { if (KO.var && h !== 'kopru') elleBit(); KO.hava = false; if (h !== 'kopru') KO.y = KO.pit = 0; if (DV.stego) DV.stego.hazir = false; if (A.hal === 'ye' && h !== 'ye') yemeBitir(); DV.trex.kemikYer = null; DV.trex.kemikP = null; A.hal = h; T.hal = h === 'saka' ? 'kovala' : h === 'bekle' || h === 'kavus' || h === 'zirve' || h === 'eslik' ? 'ara' : h; A.t = A.alt = A.altT = A.k1 = A.k2 = A.hap = 0; G.bosta = 0; birak(); }
  function sonraki() { A.alt++; A.altT = 0; A.k1 = 0; }
  function bir() { if (A.k1) return false; A.k1 = 1; return true; }
  function kez(n, t) { if (A.k2 < n && A.altT >= t) { A.k2 = n; return true; } return false; }
  var SAD = { homur: 'muu', nefes: 'hm', kokla: 'hm', sicra: 'sasir', gidik: 'sevin' };
  function ses(t) { if (t !== 'ham') DV.olay('trexSes', { tur: SAD[t] || t }); }
  function dal(x, y, z) { DV.olay('dal', { x: x, y: y, z: z }); }
  function bitti(ad) { DV.olay('sahneBitti', { ad: ad, kim: 'trex' }); }
  function bakFeza(g, h) { var o = D.oyuncu; bak.x = o.x; bak.y = o.y + 0.9; bak.z = o.z; bak.guc = g; bak.hiz = h || 1; }
  function bakYer(x, y, z, g, h) { bak.x = x; bak.y = y; bak.z = z; bak.guc = g; bak.hiz = h || 1; }
  function kolay() { return kis(D.oyuncu.kolay || 0, 0, 1); }
  function basKovala() { if (D.eslik) { hal('eslik'); return; } hal('kovala'); A.gap = araAl(D.oyuncu); A.hamle = 0; A.dongu = 4; }
  function dostMu() { return D.eslik && D.kontrol && (D.an === 'davul' && D.davul && D.davul.faz === 'bitti' || D.an === 'yamac3'); }
  function don_() { if (D.an === 'karakum') hal('kay'); else if (dostMu()) hal('eslik'); else if (D.an === 'davul') hal('davul'); else if (D.mod === 'kovalamaca') basKovala(); else hal('bekle'); }

  var DOK = { bas: false, t: -99 };
  function parmakDinle() { addEventListener('pointerdown', function () { DOK.bas = true; DOK.t = D.t; }); addEventListener('pointermove', function () { DOK.t = D.t; }); ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { DOK.bas = false; DOK.t = D.t; }); }); }

  /* eğreltilerin üstünden yalnız plakalar gelir; durur, baş çıkar, hapşırır, Feza'ya gülümser */
  var CKP = new THREE.Euler(-0.15, 0, 0);
  var BAT = 0, PLI = 4;
  function plakaBasla(e) {
    var o = D.oyuncu, t = e && e.trex, kume = o.m < 66, hm = kume ? 45 : o.m - 9, km = kume ? 38 : hm - 7, hx = t && t.x !== undefined ? t.x : Y.egri(hm) - 8.3, hz = t && t.z !== undefined ? t.z : -hm, kx = Y.egri(km) - 17.5, kz = -km, by = Math.atan2(o.x - hx, o.z - hz);
    hal('plaka'); A.p2x = hx; A.p2z = hz; A.px = hx - 3; A.pz = hz + 0.8; A.py = by; A.p3x = hx + sin(by) * PLI; A.p3z = hz + cos(by) * PLI; A.sesT = 0.3; yerlestir(-kz, kx - Y.egri(-kz), Math.atan2(hx - kx, hz - kz), 2.6); varsay(); for (var i = 0; i < HK.length; i++) S[HK[i]] = 0; A.gizli = gorunurMu(kx, T.y, kz); S.bat = A.gizli ? 4.6 : BAT; S.cok = 0.6; ses('nefes'); /* kamera orayı görmüyorsa baştan yerinde: toprağın içinden çıkmaz */
  }
  function plaka(dt, o) {
    var t = A.altT; H.sal = 0.5;
    if (A.alt === 0) { /* kayar gibi, hafif yılankavi */
      var dx = A.px - T.x, dz = A.pz - T.z, u = Math.hypot(dx, dz); H.bat = BAT; H.cok = 0.6; H.basP = -0.12; bak.guc = 0; if (t < 0.7 && A.gizli) S.bat = kar(4.6, BAT, yum(0, 0.7, t));
      hizla(kis(u * 1.5, 0.5, 5.2), dt, 5, 7); sur(Math.atan2(dx, dz) + 0.4 * sin(t * 2.6) * yum(1.5, 5, u), dt, 1.6); H.dalga = 0.3; if ((A.sesT -= dt) < 0) { A.sesT = 0.8; DV.olay('trexSes', { tur: 'hisir' }); } if (u < 0.6 || t > 1.9) sonraki(); return; }
    if (A.alt < 2) git(A.px, A.pz, A.py, 1, dt, 1.2); else git(A.p3x, A.p3z, A.py, 3.4, dt, 1.2); /* yüz ancak baş kalkarken kümenin kenarından çıkar */
    if (A.alt === 1) { H.bat = BAT; H.cok = 0.6; H.basP = -0.2; bak.guc = 0; H.titre = t > 0.25 && t < 0.6 ? 0.7 : 0; if (t > 0.3 && bir()) ses('kokla'); if (t > 0.5) sonraki(); return; }
    if (A.alt === 2) { H.bat = kar(BAT, 0, yum(0, 0.9, t)); bakFeza(yum(0.2, 0.9, t), 1.4); H.basP = -0.4; if (t > 0.35 && bir()) { ses('mirilti'); dal(T.x + sin(T.yon) * 2.6, T.y + 2, T.z + cos(T.yon) * 2.6); } if (t > 0.95) sonraki(); return; }
    if (A.alt === 3) { bakFeza(0.4); hapsirik(t); H.basP += 0.40 * yum(0, 0.4, t) * (1 - yum(1.0, 1.1, t)); /* ağzı açılırken yüzü görünsün, boğazı değil */ if (t > 1.75) sonraki(); return; }
    bakFeza(1, 1.2); H.yatik = 0.45 * sin(t * 3.2); H.sal = 1.5; H.dalga = 0.8; H.cene = 0.35; if (bir()) ses('mirilti'); if (t > 1.8) { bitti('plaka'); A.ogret = 1; basKovala(); }
  }
  /* nefes alır... HAPŞUU (vuruş 1,1. sn): baş öne, plakalar titrer, popo zıplar */
  function hapsirik(t) {
    var u = t - 1.1, kl = !!G.klip.hapsir; if (A.hap < 1) { A.hap = 1; ses('hapsir'); oyna('hapsir', { gir: 5, bas: Math.max(0, t) }); }
    if (u < 0) { H.basP = kl ? 0 : -0.75 * yum(-0.8, -0.05, u); H.cene = kl ? 0 : 0.6; H.kisik = kl ? 0 : 0.7; } else { H.basP = kl ? 0 : u < 0.25 ? 0.75 : 0.1; H.kisik = u < 0.35 ? 1 : 0; H.titre = u < 0.45 ? 0.8 : 0; H.kal = u < 0.2 ? 0.2 : 0; H.kuyP = u < 0.3 ? 0.25 : 0; if (A.hap < 2) { A.hap = 2; agiz(vb); for (var i = 0; i < 3; i++) dal(vb.x + (i - 1) * 0.5, vb.y + 0.1 * i, vb.z); } }
  }

  /* arkadan neşeli koşu: ritimli yaklaş-uzaklaş; parmağını hiç kullanmayan çocuk ara sıra gıdıklanır */
  /* DOST: davuldan sonra kovalamaz; Feza'nın yanında, biraz arkasında neşeyle yürür. Bir Feza'ya güler, bir öne bakıp miniğini arar */
  function kosX(m, d) { var i = kis(Math.round((m - M0) / RH), 0, N - 1); return kis(Y.egri(m) + d, LO[i], HI[i]); }
  function min3(a, b, c) { return Math.min(a, Math.min(b, c)); }
  function esGit(dt, o) {
    var se = DV.selam && DV.selam.su, sy = se && se.a && se.a.g.visible && -se.z > T.m - 7 && -se.z < o.m + 26 ? (se.x - Y.egri(-se.z) > 0 ? -1 : 1) : 0; /* el sallayan dost hangi yandaysa baba öbür yandan geçer */
    if (sy) { if (A.esY !== sy && (!A.esY || o.m - T.m > 8.2 || !A.gorunur || sy * (T.x - Y.egri(T.m) - o.d) > 0)) { A.esY = sy; A.esT = D.t; } }
    else if (!A.esY || A.esY * o.d > 1.3 && D.t - (A.esT || 0) > 3 && (o.m - T.m > 8.2 || !A.gorunur)) { /* taraf yalnız merceğin arkasındayken değişir: Feza ile merceğin arasından geçmez */ A.esY = o.d > 0 ? -1 : 1; A.esT = D.t; }
    var h_, u = o.m - T.m, on_ = Math.max(3.5, T.hiz), ml = T.m + on_, yer_ = min3(abs(kosX(o.m, o.d + A.esY * 3.6) - Y.egri(o.m) - o.d), abs(kosX(o.m + 5, o.d + A.esY * 3.6) - Y.egri(o.m + 5) - o.d), abs(kosX(o.m + 10, o.d + A.esY * 3.6) - Y.egri(o.m + 10) - o.d)), ayri = abs(T.x - Y.egri(T.m) - o.d);
    /* yol genişse yanına gelir: çocuk babayı ekranda görür; dar yerde ya da Feza ona yaklaşınca arkaya geçer */
    A.yanT = (A.yanT || 0) + dt; if (A.yanT > 15) A.yanT = 0; var yan_ = A.yanT > 4 && yer_ > 2.9 && !onden() && !onKalan(o.m + 14); A.yanG = yak(A.yanG || 0, yan_ ? 1 : 0, 0.7, dt); var hed = kar(6.3, -0.6, A.yanG) + 0.6 * sin(D.t * 0.7); if (ayri < 2.7 && u > 4.6) hed = Math.max(hed, 5.6); var KM = DV.ctx.kamera.position; if (!onden() && -KM.z < o.m - 1 && -KM.z > T.m + 3 && abs(KM.x - T.x) < 2.9) hed = Math.max(hed, o.m + KM.z + 6.6); /* merceğin tam arkasındaysa: önce kenara çıkar, sonra yanına gelir */
    if (u > 22 && !A.gorunur) { var ym = o.m - 15; if (!gorunurMu(rayX(ym), o.y, -ym)) yerlestir(ym, rayX(ym) - Y.egri(ym), undefined, A.fv); }
    hizla(kis(A.fv + (u - hed) * 1.1, 0, 8.4), dt, 6, 8); h_ = Math.atan2(kosX(ml, o.d + A.esY * 3.6) - T.x, -on_); if (u < 6.5) h_ = rayYon(o.m) + kis(fark(rayYon(o.m), h_), -0.4, 0.4); sur(h_, dt, 1.7); esKacin(dt, o);
  }
  /* yan yana yürürken: gövde merceğe / mercek–Feza arasına ve Feza'ya sokulmaz; sokulacaksa kenara ya da geriye adım atar, Feza ağzına yaklaşınca başını kaldırır */
  var KEX = 0, KEZ = 0, KVX = 0, KVZ = 0, KCX = 0, KCZ = 0, ITX = 0, ITZ = 0;
  function itme(x, z, ist, k) { // gövde ekseninin (burun … kuyruk) x,z'ye en yakın yeri; ist metreden yakınsa itme ekler
    var s = sin(T.yon), c = cos(T.yon), u = kis((x - T.x) * s + (z - T.z) * c, -5.4, 4.2), dx = T.x + s * u - x, dz = T.z + c * u - z, r = Math.hypot(dx, dz); if (r >= ist) return;
    var yn = (dx * c - dz * s) || (T.d > D.oyuncu.d ? 1 : -1) * c, g = (ist - r) * k; yn = u > 3 && A.esY && abs(c) > 0.3 ? A.esY * (c < 0 ? -1 : 1) : yn < 0 ? -1 : 1; ITX += c * yn * g; ITZ -= s * yn * g; /* yana */ if (u > 2.5) { ITX -= s * g; ITZ -= c * g; } /* önündeyse geriye de */
  }
  function esKacin(dt, o) {
    ITX = ITZ = 0; var K = DV.ctx.kamera.position, h, x, m = T.m; if (dt > 0) { h = (K.x - KEX) / dt; x = (K.z - KEZ) / dt; if (abs(h) + abs(x) > 30) h = x = 0; KVX = yak(KVX, h, 8, dt); KVZ = yak(KVZ, x, 8, dt); KEX = K.x; KEZ = K.z; } if (!onden() && Math.hypot(K.x - o.x, K.z - o.z) < 12) { itme(K.x, K.z, 2.9, 5); itme(K.x + (KVX - T.hiz * sin(T.yon)) * 0.45, K.z + (KVZ - T.hiz * cos(T.yon)) * 0.45, 2.7, 4); /* merceğin birazdan olacağı yer */ itme(kar(K.x, o.x, 0.3), kar(K.z, o.z, 0.3), 2.3, 3); itme(kar(K.x, o.x, 0.6), kar(K.z, o.z, 0.6), 2.0, 3); } itme(o.x, o.z, 2.3, 4); h = DV.selam && DV.selam.su; if (h && h.a && h.a.g.visible) itme(h.x, h.z, 3.8, 4);
    h = Math.hypot(ITX, ITZ); x = !onden() && -K.z > m + 1.8 ? 8 : 4.4; /* merceğin arkasında (görünmüyor): daha çevik */ if (h > x) { ITX *= x / h; ITZ *= x / h; } KCX = yak(KCX, ITX, 9, dt); KCZ = yak(KCZ, ITZ, 9, dt); if (h < 0.01 && Math.hypot(KCX, KCZ) < 0.02) return;
    x = T.x + KCX * dt; h = kosX(m, x - Y.egri(m)); if (abs(h - x) > abs(kosX(m, T.d) - T.x) + 1e-4) x = T.x; T.x = x; T.z += KCZ * dt; G.bosta = Math.max(G.bosta || 0, Math.hypot(KCX, KCZ)); konumla();
  }
  /* koşarken kuyruğunu bir kez savurur, üstlerine yaprak yağar */
  function esSav(dt, o) {
    if (!(A.sn > 0)) return false; A.sn += dt; var k = A.sn; bakFeza(0.6, 1.4); H.kuyP = k < 1.4 ? 0.45 : 0.1; H.kuyY = k < 0.5 ? 0.55 : k < 1.05 ? -0.65 : k < 1.4 ? 0.3 : 0; H.dalga = 1.2; H.cene = 0.7; if (k > 0.55 && !A.snY) { A.snY = 1; ses('sevin'); for (var i = 0; i < 9; i++) dal(o.x + (i % 3 - 1) * 1.1, o.y + 3.0 + 0.35 * (i % 4), o.z - 1.5 + 1.2 * (i / 3 | 0)); } if (k > 1.7) A.sn = 0;  return true;
  }
  function agizUzak(o) { var b = T.bas, u; DV.trex.burun(vb); u = kis(((o.x - b.x) * (vb.x - b.x) + (o.y + 1.35 - b.y) * (vb.y - b.y) + (o.z - b.z) * (vb.z - b.z)) / (Math.pow(vb.x - b.x, 2) + Math.pow(vb.y - b.y, 2) + Math.pow(vb.z - b.z, 2) || 1), 0, 1); return Math.hypot(b.x + (vb.x - b.x) * u - o.x, b.y + (vb.y - b.y) * u - o.y - 1.35, b.z + (vb.z - b.z) * u - o.z); }
  function eslik(dt, o) {
    if (A.meyve) { yeBasla(A.meyve); return; } if (!D.eslik) { don_(); return; }
    esGit(dt, o); var ml, s = A.t % 8;
    H.gul = 1; H.sal = 1.6; H.dalga = 0.5; H.cene = 0.22 + 0.1 * sin(D.t * 5);
    if (esSav(dt, o)) ;
    else if (A.bal > 0) { A.bal -= dt; bakYer(o.x + 1.5 * sin(D.t), o.y + 5, o.z - 7, 0.9, 1.3); H.cene = 0.55; H.dalga = 1; H.kal = 0.05 * abs(sin(D.t * 6)); }
    else if (s < 3) { bakFeza(0.95, 1.1); H.yatik = 0.18 * sin(D.t * 2.2); H.kisik = s > 1.7 && s < 2.5 ? 0.5 : 0; }
    else if (s < 5.6) { ml = T.m + 22; bakYer(Y.egri(ml) + 5 * sin((s - 3) * 2.4), T.y + 3.4, -ml, 0.9, 1.1); H.basP = -0.16; H.dinle = s > 4.6 ? 1 : 0; }
    else { bakYer(o.x, o.y + 1.2, o.z - 1.5, 0.5, 1); H.kal = 0.05 * abs(sin(D.t * 7)); H.sal = 2.2; }
    var ag = agizUzak(o); if (ag < 2.4) { ag = yum(2.4, 1.4, ag); H.basY -= 0.7 * ag * ((o.x - T.x) * cos(T.yon) - (o.z - T.z) * sin(T.yon) < 0 ? -1 : 1); H.yatik *= 1 - ag; H.basP = kar(H.basP, -0.5, ag); H.boy *= 1 - ag; bak.guc *= 1 - 0.85 * ag; H.cene *= 1 - 0.6 * ag; }
    if ((A.sesT -= dt) < 0) { A.sesT = 6 + rnd() * 3; ses(rnd() < 0.6 ? 'mirilti' : 'nefes'); }
  }
  function kovala(dt, o) {
    if (D.eslik) { hal('eslik'); return; }
    if (A.meyve) { yeBasla(A.meyve); return; }
    if (D.mod !== 'kovalamaca' && D.mod !== 'sahne' && D.an !== 'davul') { don_(); return; }
    var on = onden(), k = kolay(), koval = D.mod === 'kovalamaca' && D.kontrol, bos = !DOK.bas && D.t - DOK.t > 6, izin = koval && o.hal !== 'gayzer' && o.hal !== 'davul' && !A.ogret && D.an !== 'gayzer', hak = false;
    A.vr = yak(A.vr, Math.max(A.fv, 4.5), A.fv > A.vr ? 1.5 : 0.05, dt); A.kusur = Math.max(0, A.kusur - dt); if (A.ogret) { A.ogret += dt; if (A.ogret > 12 || o.m > 90) A.ogret = 0; }
    if (izin) { A.yakT += dt; hak = A.yakT > 27 + k * 12 && (bos || A.kusur > 0); } if (koval && !A.hamle) A.dongu += dt; if (A.dongu >= 12 && !hak) A.dongu = 0;
    if (hak && !A.hamle && A.dongu > 4) { A.hamle = 1; A.hamleT = 0; ses('homur'); }
    var hedef = (on ? 4.4 + 1.1 * sin(D.t * PI / 2) : 7.6 + 1.7 * cos(A.dongu * PI / 6)) + 1.6 * k, taban = hak ? 0.4 : on ? 3.3 : 4.2, hiz = A.gap > 9 ? 4.4 : 2.8;
    if (gzYakin(o)) A.gzT = D.t; if (D.t - (A.gzT || -9) < 1.2) { hedef = Math.max(hedef, 9); taban = 6.5; hak = false; } /* fıskiyeye binince Feza'nın ineceği yerden uzakta kalır */ if (A.hamle) { A.hamleT += dt; hedef = hak ? 0.2 : 3.4; if (A.hamleT > 9 || !hak) { A.hamle = 0; A.dongu = 5; } }
    var v = kis((hedef - A.gap) * 1.6, -hiz, 2.4); A.gap = Math.max(Math.min(taban, A.gap), A.gap + Math.min(v, A.fv * 0.85) * dt); arkaGit(dt, o, A.gap); A.gap = Math.max(A.gap, araAl(o) - 0.02);
    if (araAl(o) > 17 && !A.gorunur) { var ym = o.m - G.on - 14; if (!gorunurMu(rayX(ym), o.y, -ym)) yerlestir(ym, rayX(ym) - Y.egri(ym), undefined, A.fv); }
    var ya = yum(6, 3, A.gap); bakFeza(on ? 0.95 : 0.75, 1.1); H.basP = -0.08 + 0.05 * sin(D.t * 5); H.sal = 0.8 + ya * 0.6; H.cene = 0.22 + 0.12 * sin(D.t * 6) + ya * 0.1; H.dalga = 0.25 * ya; H.yatik = 0.12 * sin(D.t * 2.1);
    if (o.hal === 'gayzer') { bakYer(o.x, o.y + 1, o.z, 1, 1.2); H.yatik = 0.4 * sin(D.t * 1.8); }
    if ((A.sesT -= dt) < 0) { A.sesT = 5 + rnd() * 3; ses(rnd() < 0.5 ? 'nefes' : 'homur'); }
    if (hak && A.gap <= 1.0 && araAl(o) < 1.6) { kapBasla(o); return; }
    if (on && !A.onO) A.kom = Math.min(A.kom, 0.6); A.onO = on; /* kamera öne geçince şaka gecikmesin */
    if (koval && !A.hamle && (A.kom -= dt) < 0) sakaSec(o, on);
  }

  /* yetişince: burnuyla dürtüp gıdıklar, plakaları pembeleşir, hafifçe öne hoplatır */
  var KAP = { t: 0, sure: 2.4, x: 0, y: 0, z: 0, m: 0, d: 0, yon: 0, yuk: 0, faz: 'tut' };
  function kapBasla(o) {
    hal('kap'); var m1 = o.m + 6, w = Y.yariEn(m1) - 1.2, d1 = kis(o.d * 0.6, -w, w); A.bh = 0; A.kx0 = o.x; A.ky0 = o.y; A.kz0 = o.z; A.kx1 = Y.egri(m1) + d1; A.kz1 = -m1; KAP.x = o.x; KAP.y = o.y; KAP.z = o.z; KAP.yon = o.yon; KAP.t = 0; KAP.yuk = 0; KAP.faz = 'tut'; D.kap = KAP; ses('mirilti'); oyna('durt', { gir: 6 }); DV.olay('yakalandi', { ad: 'kap', m1: m1, d1: d1, sure: KAP.sure });
  }
  function kapD(dt, o) {
    var t = A.t, sp = Math.exp(-7 * dt); H.pembe = 1; H.sal = 2; H.dalga = 1; H.kisik = D.kap && t < 1.5 ? 1 : 0; T.hiz *= sp;
    if (D.kap) {
      KAP.t = t; var g = yum(0.05, 0.4, t), kk = yum(1.45, 2.35, t), sl = sin(t * 13) * 0.09 * g * (1 - kk), yy = 0.42 * g * (1 - kk) + 1.15 * sin(PI * kk), s = sin(T.yon), c = cos(T.yon); KAP.x = kar(A.kx0, A.kx1, kk) + c * sl; KAP.z = kar(A.kz0, A.kz1, kk) - s * sl; KAP.yuk = yy; KAP.y = kar(A.ky0, Y.yukseklik(A.kx1, A.kz1), kk) + yy; KAP.faz = t < 0.35 ? 'tut' : t < 1.45 ? 'tasi' : 'birak'; KAP.yon += fark(KAP.yon, Y.yon(o.m)) * Math.min(1, 4 * dt); KAP.m = -KAP.z; KAP.d = KAP.x - Y.egri(KAP.m);
      if (t < 1.5) { burun(vb); var ux = A.kx0 - s * 0.35, uz = A.kz0 - c * 0.35, k = Math.min(1, 5 * dt); T.x += kis(ux - vb.x, -0.8, 0.8) * k; T.z += kis(uz - vb.z, -0.8, 0.8) * k; T.yon += fark(T.yon, Math.atan2(A.kx0 - T.x, A.kz0 - T.z)) * (1 - Math.exp(-4 * dt)); konumla(); A.bh = kis(A.bh + kis(vb.y - (KAP.y + 0.55), -0.6, 0.6) * dt * 3, -0.8, 0.8); H.basP = Math.min(0.12, A.bh) + 0.1 * sin(t * 13); H.basY = 0.18 * sin(t * 13); bak.guc = 0; H.cene = 0.15; if (t > 0.35 && bir()) { ses('gidik'); renkVer(1); } if (t > 1 && A.k1 < 2) { A.k1 = 2; renkVer(1); } }
      else { H.basP = -0.55; bakYer(KAP.x, KAP.y + 0.8, KAP.z, 0.7, 1.6); H.cene = 0.5; if (A.k2 < 1) { A.k2 = 1; ses('sicra'); } }
      if (t >= KAP.sure) { D.kap = null; bitti('kap'); A.yakT = 0; } return;
    }
    var u = t - KAP.sure; H.kisik = 0; bakFeza(1); H.hop = u < 1 ? 1 : 0; H.cene = 0.4; H.yatik = 0.3 * sin(u * 7); if (u > 1.1) don_();
  }

  /* YAPRAK: havada kapar, gözünü kapatıp çiğner, plakaları sırayla dalgalanır */
  function yeBasla(e) { A.meyve = null; hal('ye'); A.sureK = kis(e.sure || 0.9, 0.3, 2.5); A.hamle = 0; A.yakT = 0; A.ogret = 0; }
  function yemeBitir() { if (A.yiyor) { A.yiyor = false; DV.olay('trexYe', { basla: false }); } }
  function ye(dt, o) {
    var t = A.altT, uc = DV.meyve && DV.meyve.ucan, v = !onden() || A.alt === 0 ? 0 : A.fv * kis((araAl(o) - 5.5) / 3.5, 0, 1.1); if (D.eslik && D.an !== 'karakum') { esGit(dt, o); esSav(dt, o); } else yuruRay(v, dt, 6, 12);
    if (A.alt === 0) { if (uc) bakYer(uc.x, uc.y, uc.z, 1, 2.2); else bakFeza(1, 1.5); var u = t - A.sureK; if (u > -0.56 && G.klip.ye && bir()) oyna('ye', { gir: 7, bas: Math.max(0, u + 0.56) }); H.cene = G.klip.ye ? 0 : u > -0.45 ? 1 : 0.2; H.basP = u > -0.35 ? -0.3 : 0.1; H.cok = u < -0.3 ? 0.18 : 0; H.kal = u > -0.3 ? 0.35 : 0; H.sal = 1.8; if (u >= 0) { A.yiyor = true; DV.olay('trexYe', { basla: true }); DV.trex.kemikYer = 'agiz'; sonraki(); } return; }
    if (A.alt === 1) { bakFeza(0.35, 0.8); H.kisik = t > 0.35 ? 1 : 0; if (t > 0.4 && G.klip.cigne && !G.klip.cigne.h) { oyna('cigne', { dongu: true, gir: 3 }); DV.olay('trexSes', { tur: 'plaka' }); } if (!G.klip.cigne) { H.cene = 0.28 * Math.max(0, sin(t * 10)); H.basP = 0.05 + 0.07 * sin(t * 10); } H.yatik = 0.22 * sin(t * 2.6); H.dalga = 1.25; H.sal = 1.3; if (t > 0.6 && bir()) ses('mirilti'); if (t > 1.6 && A.k2 < 1) { A.k2 = 1; renkVer(1); } if (t > 3.1) { yemeBitir(); DV.trex.kemikYer = null; birak(); sonraki(); } return; }
    bakFeza(1, 1.3); H.hop = t < 0.9 ? 1 : 0; H.sal = 2.2; H.cene = 0.45; H.dalga = 0.8; H.yatik = 0.3 * sin(t * 8); if (bir()) { ses('sevin'); renkVer(1); } if (t > 0.5 && A.k2 < 2) { A.k2 = 2; renkVer(1); } if (t > 1.0) don_();
  }

  /* ───────── ŞAKALAR: sırası her oyunda başka; art arda aynısı gelmez ───────── */
  var DESTE = ['cicek', 'popo', 'dal', 'tohum', 'tokez'];
  function desteKar() { for (var i = DESTE.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = DESTE[i]; DESTE[i] = DESTE[j]; DESTE[j] = t; } A.yanS = rnd() < 0.5 ? -1 : 1; }
  function dalBul() { for (var i = 0; i < DAL.length; i++) if (!DAL[i].oldu && DAL[i].m > T.m + 1.2 && DAL[i].m < T.m + 9) return DAL[i]; return null; }
  function onKalan(m) { for (var i = 0; i < Y.ONDEN.length; i++) if (m >= Y.ONDEN[i][0] - 1 && m < Y.ONDEN[i][1]) return Y.ONDEN[i][1] - m; return 0; }
  function sakaSec(o, on) {
    A.kom = 0.3; var g = D.an === 'gayzer' && A.gap < 18 ? gayzerBul() : null; if (g) { A.gz = g; g.oldu = true; sakaGir('fiskiye'); return; } if (A.fv < 2 || o.hal === 'gayzer' || A.gap > 11) return;
    if (!on || onKalan(o.m) < 10) return;
    var b = dalBul(); for (var i = 0; i < DESTE.length; i++) { var ad = DESTE[i]; if (ad === 'dal' && !b) continue; if (ad === 'dal') A.dl = b; DESTE.splice(i, 1); DESTE.push(ad); sakaGir(ad); return; }
  }
  function sakaGir(ad) { hal('saka'); A.saka = ad; A.kom = 5.5; A.hamle = 0; A.dongu = 3; A.takili = false; if (ad === 'dal' && A.dl) A.dl.oldu = true; }
  function sakaBit() { basKovala(); A.kom = 5; }
  function saka(dt, o) {
    var t = A.t, ad = A.saka; A.altT = t; if (A.meyve && ad !== 'fiskiye' && !A.takili) { if (t < 1.2) { DESTE.splice(DESTE.indexOf(ad), 1); DESTE.unshift(ad); if (ad === 'dal' && A.dl) A.dl.oldu = false; if (ad === 'cicek') CIC.uc = true; } yeBasla(A.meyve); if (t < 1.2) A.kom = 0.8; return; } /* yarıda kalan şaka sıranın başına döner */
    if (ad === 'cicek') { /* çiçeği görür, derin derin koklar, HAPŞU: çiçek fırıl fırıl uçar */
      if (kez(1, 0)) { var cm = T.m + G.on + 2.6; cicekKoy(rayX(cm) + 0.25, -cm); ses('kokla'); }
      var du = -CIC.z - (T.m + G.on - 0.1); yuruRay(t < 0.75 ? Math.max(0, du * 2.2) : t < 2.7 ? 0 : 4, dt, 6, 11); bakYer(CIC.x, CIC.y + 0.7, CIC.z, t < 2 ? 1 : 0, 1.6); H.sal = 1.6;
      if (t < 1.1) { H.basP = 0.12 + 0.05 * sin(t * 20); H.kisik = t > 0.6 ? 0.8 : 0; } else { hapsirik(t - 1.1); if (t > 2.22 && !CIC.uc) { CIC.uc = true; CIC.ut = 0; } } if (t > 2.9) { bakFeza(1, 1.4); H.yatik = 0.4; } if (t > 3.4) sakaBit();
    } else if (ad === 'popo') { /* kuyruğu usulca öne kıvrılır, kendi poposuna dokunur: hop! "Kim o?" */
      var dk = 1.25; yuruRay(t < dk ? A.fv * 0.75 : t < 2.5 ? 0.3 : 4.5, dt, 6, 14); if (t < dk) { H.kuyY = -0.52 * A.yanS * yum(0.1, 1.0, t); H.kuyP = 0.12; bakFeza(0.9); H.cene = 0.2; H.sal = 0; }
      else { var u = t - dk; if (kez(1, dk)) { ses('sicra'); oyna('sasir', { gir: 8 }); } H.kuyY = u < 0.25 ? -0.55 * A.yanS : 0; H.kuyP = u > 0.2 && u < 0.7 ? 0.35 : 0; H.sal = u > 0.8 ? 1.5 : 0; H.kal = u < 0.32 ? 0.6 : 0; H.titre = u < 0.35 ? 0.8 : 0; H.cene = u < 0.6 ? 0.8 : 0.2; bak.guc = 0; H.basY = u < 0.35 ? 0 : u < 0.95 ? -1.15 * A.yanS : u < 1.45 ? 1.15 * A.yanS : 0; H.basP = -0.2; if (u > 1.45) { bakFeza(1, 1.4); H.yatik = 0.45; if (kez(2, dk + 1.5)) ses('mirilti'); } if (u > 1.95) sakaBit(); }
    } else if (ad === 'dal') { /* büyük plakası dala takılır: ayakları koşar ama gövde gitmez; dal gerilir, boing! */
      var b = A.dl; if (!b) return sakaBit(); if (!A.takili) { yuruRay(Math.max(A.fv, 4), dt, 8, 8); bakFeza(0.9); H.cene = 0.3; if (b.m - T.m <= 0.15) { A.takili = true; A.tk = t; ses('homur'); } if (t > 3.5) sakaBit(); }
      else { var u2 = t - A.tk, ger = yum(0, 1.3, u2); if (u2 < 1.55) { yuruRay(u2 < 0.25 ? 1.2 : 0.4, dt, 9, 30); b.cek = 0.15 + 0.75 * ger + 0.05 * sin(u2 * 24); G.bosta = kar(3, 6.5, ger); H.pit = 0.10; H.basP = -0.35; H.cene = 0.7; H.kisik = 0.55; H.titre = 0.25 * ger; H.rol = 0.05 * sin(u2 * 14); bak.guc = 0; H.sal = 0.2; H.kuyP = 0.15; }
        else { if (kez(3, 0)) { b.cek = 0; b.v = -7; ses('sicra'); for (var i = 0; i < 4; i++) dal(b.x + (i - 1.5) * 0.7, b.y, b.z); } var u3 = u2 - 1.55; yuruRay(u3 < 0.4 ? 8 : u3 < 1.2 ? 1.2 : 4.5, dt, 24, 12); H.pit = u3 < 0.35 ? 0.22 : 0; H.kal = u3 < 0.3 ? 0.35 : 0; H.sasi = u3 > 0.4 && u3 < 1.3 ? 1 : 0; H.yatik = u3 > 0.4 ? 0.4 * sin(u3 * 7) : 0; if (u3 > 1.3) { A.takili = false; sakaBit(); } } }
    } else if (ad === 'tohum') { /* burnuna karahindiba tohumu konar: gözleri şaşı, nefesini tutar, sonra güler */
      if (kez(1, 0)) tohumGel(); yuruRay(t < 0.8 ? A.fv * 0.8 : t < 2.4 ? A.fv * 0.45 : 5, dt, 6, 8); if (t < 0.9) bakYer(KEL.x, KEL.y, KEL.z, 1, 1.8); else if (t < 2.4) { bakFeza(0.3); H.sasi = 1; H.basP = -0.1; H.sal = 0.1; H.cok = 0.08; if (kez(2, 1)) ses('kokla'); } else { KEL.git = true; bakYer(KEL.x, KEL.y, KEL.z, 0.9, 1.6); H.cene = 0.6; H.sal = 2; H.hop = 0.8; if (kez(3, 2.4)) ses('gidik'); } if (t > 3.3) sakaBit();
    } else if (ad === 'tokez') { /* ayakları dolaşır, popo üstü oturur, başı döner, silkinip koşar */
      if (t < 0.35) { yuruRay(A.fv, dt); H.pit = 0.25; H.basP = 0.3; if (kez(1, 0.05)) ses('homur'); } else if (t < 1.9) { yuruRay(0, dt, 4, 5); H.otur = 1; H.sasi = 1; H.yatik = 0.5 * sin(t * 6); H.cene = 0.5; H.sal = 0.4; bak.guc = 0; if (kez(2, 0.5)) DV.olay('trexTakil', {}); } else { yuruRay(3.5, dt); H.titre = t < 2.4 ? 0.9 : 0; bakFeza(1); if (kez(3, 1.95)) ses('mirilti'); } if (t > 2.7) sakaBit();
    } else fiskiye(dt, o, t);
  }
  /* su ağzını merakla koklar; su fışkırınca ıslanır, irkilip geri sıçrar, silkelenir (suyun içine girmez) */
  var GAY = Y.engel('gayzer');
  function gzYakin(o) { if (o.hal === 'gayzer') return true; for (var i = 0; i < GAY.length; i++) if (o.m > GAY[i].m - 9 && o.m < GAY[i].m + 1) return true; return false; }
  function gayzerBul() { for (var i = 0; i < GAY.length; i++) { var g = GAY[i]; if (!g.oldu && g.m > T.m + 4 && g.m < T.m + 13 && D.oyuncu.m > g.m + 3.2) return g; } return null; }
  function gayzerOlay(faz) { var g = A.gz; DV.olay('gayzer', { no: g.no, faz: faz, x: g.x, y: g.y, z: g.z, kim: 'baba' }); }
  function fiskiye(dt, o, t) {
    var g = A.gz, u = Math.hypot(g.x - T.x, g.z - T.z), s; if (!A.k1) { var yk = Math.atan2(g.x - T.x, g.z - T.z); hizla(u > 7.5 ? 6 : kis((u - 5.8) * 2.4, 0, 6), dt, 6, 10); sur(yk, dt, 1.8); bakYer(g.x, g.y + 0.5, g.z, 1, 1.3); H.sal = 1; if (u < 6.1 || t > 3) { A.k1 = 1; A.gt = t; T.hiz = Math.min(T.hiz, 1); gayzerOlay('fokur'); ses('kokla'); } return; }
    s = t - A.gt; T.hiz *= Math.exp(-7 * dt); konumla();
    if (s < 0.85) { bakYer(g.x, g.y + 0.4, g.z, 1, 1.4); H.basP = 0.12 + 0.04 * sin(t * 18); H.yatik = 0.3; H.kuyP = 0.1; return; }
    if (A.k2 < 5) { A.k2 = 5; gayzerOlay('fisk'); ses('sicra'); } var gk = yum(0.85, 1.15, s) * (1 - yum(1.4, 1.7, s)); if (s < 1.45) { T.x -= sin(T.yon) * 1.5 * gk * dt; T.z -= cos(T.yon) * 1.5 * gk * dt; konumla(); G.bosta = 1.4; }
    if (s < 1.6) { H.basP = -0.5 * gk; H.pit = -0.10 * gk; H.cene = 0.8; H.kisik = s > 1.0 ? 0.9 : 0; H.kal = 0.14 * gk; H.dalga = 0.6; bak.guc = 0; }
    else if (s < 3.0) { H.titre = 1; H.rol = 0.07 * sin(t * 22); H.kisik = 1; H.sal = 1.6; H.kuyP = 0.15; H.basP = 0.1; bak.guc = 0; if (A.k2 < 6) { A.k2 = 6; gayzerOlay('bitti'); DV.olay('silkelen', { x: T.x, y: T.y + 2, z: T.z, sure: 1.3 }); } }
    else { bakFeza(1, 1.4); H.gul = 0.3; H.cene = 0.35; H.sal = 1.8; H.yatik = 0.3 * sin(s * 6); if (A.k2 < 7) { A.k2 = 7; ses('gidik'); } } if (s > 3.7) sakaBit();
  }

  /* ───────── DAVUL: Feza'nın yanından dolanır, taşların arkasında durur, kuyruğuyla cevap verir ───────── */
  /* davulların arkasında durur, arkası davullara dönük: kuyruğunun ucuyla ortadaki üç davulu (1, 2, 3) çalar; kalça sallar, küçük yan adımlar atar */
  var DVB = { m: 329, d: 7.6 }; /* Feza taştan taşa zıplarken beklediği yer: geride ve yanda, ekranda Feza'dan ayrı; cevap verirken yanaşır */
  var DVY = { m: 322.3, d: 2.0, kal: 0, sira: [], n: 0, t: -1, no: -1, bek: 0, birlikte: false }, DVD = [null, [319.92, -1.08, 0.24], [322.4, 0.5, 0], [320.2, 1.7, -0.12]], DVN = { x: 0, y: 0, z: 0, var_: false }; // [m, d, dönüş]
  function davulYon() { return PI + 0.95; } /* beklerken yarı yan: yüzü görünür, omzunun üstünden Feza'ya bakar */
  function davulHedef(no) { // davulun uzak yarısı: Feza üstündeyse kuyruk ona değmez
    var e = DV.dunya3 && DV.dunya3.davul && DV.dunya3.davul[no], s = DVD[no]; if (!e || !s) return false; var dx = Y.egri(s[0]) + s[1] - e.x, dz = -s[0] - e.z, u = Math.hypot(dx, dz) || 1; DVN.x = e.x + dx / u * 0.72; DVN.z = e.z + dz / u * 0.72; DVN.y = e.ust; return true;
  }
  function davulSec3(once) { // hep birlikte: Feza'nın durmadığı / gitmediği orta davul
    var L = DV.dunya3.davul, o = D.oyuncu, en = 2, u = -1, i, r; for (i = 1; i < 4; i++) { if (i === once) continue; r = Math.min(Math.hypot(L[i].x - o.x, L[i].z - o.z), 3) - (once === 2 ? 0 : i === 2 ? 0 : 0.4); if (r > u) { u = r; en = i; } } return en;
  }
  function davulCal3(dt) {
    var a = DVY.a || 1, i, u, no, s, k, x, z, uz = 0, e2 = DV.dunya3 && DV.dunya3.davul[2], o = D.oyuncu;
    if (DVY.t < 0.2 && e2 && Math.hypot(o.x - e2.x, o.z - e2.z) < 1.7) DVY.hav = true; if (DVY.t < 0.2 && DVY.hav && DVY.on < 2.2 && abs(o.d) < 3.3 && o.m > 312) { DVY.on += dt; return false; } /* sıra başlarken Feza havada ya da ortadaki taştaysa kuyruğunu oraya getirmez; o uç taşa geçince başlar */
    i = Math.floor(DVY.t / a); if (i >= DVY.sira.length) { DVY.t += dt; H.hop = 0.5; H.cene = 0.5; H.kuyP = 0.35; H.sal = 1.6; if (DVY.t > a * DVY.sira.length + 0.12) { DVY.t = -1; DVY.kal = DVY.birlikte ? 0 : DVY.sira.length > 2 ? 1.3 : 0.2; bitti('davul_cevap'); } return false; }
    if (DVY.i !== i) { DVY.i = i; DVY.bek = 0; if (DVY.birlikte) DVY.sira[i] = davulSec3(i ? DVY.sira[i - 1] : -1); } no = DVY.sira[i]; if (!DVD[no]) no = no < 2 ? 1 : 3; if (!davulHedef(no)) return false; s = DVD[no]; x = Y.egri(s[0]) + s[1]; z = -s[0];
    yanGit(x, z, PI + s[2], 6, dt, 3); uz = Math.hypot(x - T.x, z - T.z); u = DVY.t / a - i; if (u + dt / a > 0.42 && u < 0.45 && uz > 0.55 && DVY.bek < 2.4) DVY.bek += dt; else DVY.t += dt; u = DVY.t / a - i;
    k = yum(0.44, 0.61, u); k *= k; s = yum(0, 0.4, u); KH.h = 1; if (KH.w < 0.03) KH.w = 0.03; if (!DVN.var_) { kuyrukUcu(vb); KH.x = vb.x; KH.y = vb.y; KH.z = vb.z; DVN.var_ = true; }
    KH.x = yak(KH.x, DVN.x, 11, dt); KH.z = yak(KH.z, DVN.z, 11, dt); KH.y = DVN.y + (no === 2 ? -0.05 : no === 3 ? -0.10 : -0.16) + (u < 0.44 ? kar(0.6, 2.5, s) : u < 0.74 ? 2.5 * (1 - k) : 0.6 * yum(0.74, 1, u));
    H.kuyP = u < 0.45 ? 0.42 : -0.26; H.sal = 0; H.rol = 0.05 * (no - 2); H.kal = u < 0.5 ? 0.06 * s : 0; H.basP = u > 0.55 ? 0.22 : -0.14; H.cene = u > 0.55 ? 0.55 : 0.25; H.dalga = 0; H.gul = 1;
    if (DVY.n <= i && u > 0.60 && (kuyrukUcu(vb), vb.y < DVN.y + 0.05 || u > 0.74)) { /* ses, uç davula değdiği karede */ DVY.n = i + 1; DV.olay('davul', { no: no, kim: 'baba', x: vb.x, y: vb.y, z: vb.z }); }
    return true;
  }
  function davul(dt, o) {
    if (dostMu()) { hal('eslik'); return; } /* tören biter bitmez Feza'yla yürür */
    if (DVY.kal > 0) DVY.kal -= dt; var gr = D.an === 'davul' && !(D.davul && (D.davul.tur > 2 || D.davul.faz === 'bitti' && D.davul.tur > 0)) && !D.eslik, bm = gr ? DVB.m : DVY.m, bd = gr ? DVB.d : DVY.d, x = Y.egri(bm) + bd, z = -bm, cal = false;
    if (A.alt === 0) { /* önce yana açıl, sonra arkaya dolan; çok geride kaldıysa kameranın arkasında yaklaştırılır */
      if (T.m < 296 && !A.gorunur) { var gx = Y.egri(304) + 8.6; if (!gorunurMu(gx, Y.yukseklik(gx, -304), -304)) yerlestir(304, 8.6, undefined, 4.5); }
      if (T.m < 320) { var hm = Math.min(322.5, T.m + 4); git2(Y.egri(hm) + kar(T.d, 8.9, 0.6), -hm, T.m < 312 ? 6.8 : 5.2, dt); } else if (git(x, z, davulYon(), 3.6, dt, 1.9) < 0.3) { sonraki(); T.hiz = 0; }
      bakFeza(T.m > 300 && T.m < 319 ? 0.12 : 0.7); H.sal = 1; H.cene = 0.2; if (A.altT > 14 && !A.gorunur && !gorunurMu(x, Y.yukseklik(x, z), z)) { yerlestir(bm, bd, davulYon()); sonraki(); } }
    else { if (DVY.t >= 0) { bakFeza(0.6); cal = davulCal3(dt); } if (!cal) { DVN.var_ = false; if (DVY.kal > 0) { x = T.x; z = T.z; } yanGit(x, z, A.dinT >= 0 || A.dondu ? Math.atan2(Y.egri(420) - T.x, -97.7) : davulYon(), gr ? 2.6 : D.davul && D.davul.faz === 'bitti' ? 3.4 : 1.6, dt); if (DVY.t < 0) { H.sal = 0.7; H.yatik = 0.22 * sin(D.t * 1.6); } bakFeza(1); } if (A.altT > 0.4 && bir()) ses('mirilti'); if (A.dinle) { H.yatik = 0.45; H.sal = 0.2; } }
    if (A.dinT >= 0) { /* uzaktan yavrunun sesi: başını dağa çevirir, donup dinler; ikincisinde ilk kez gülümser */
      A.dinT += dt; var dt_ = A.dinT; bakYer(Y.egri(420), T.y + 3 + 1.2 * yum(0, 0.5, dt_), -420, 1, dt_ < 0.4 ? 1.9 : 1); H.sal = 0; H.hop = 0; H.basP = -0.18; H.dinle = 1; H.kal = 0.07 * yum(0, 0.3, dt_); H.yatik = 0.22 * yum(0.3, 0.7, dt_); H.kuyP = 0.12; H.titre = dt_ < 0.18 ? 0.35 : 0; if (A.dinN > 1) { H.gul = 1.6; H.kisik = 0.22; H.sal = 1.6; H.cene = 0.3; H.pembe = 0.45; H.basP = -0.25; } if (dt_ > (A.dinN > 1 ? 2.8 : 2.4)) A.dinT = -1; }
    else if (A.sev > 0) { A.sev -= dt; H.hop = 0.9; H.sal = 2.2; H.dalga = 1.1; H.cene = 0.6; }
    if (D.an !== 'davul' && D.mod === 'kovalamaca' && o.m > T.m + G.on + 4) basKovala();
  }
  function davulTur(e) { if (e.faz !== 'bitti') { A.dondu = 0; A.dinN = 0; A.dinT = -1; } A.dinle = e.faz === 'dinle' || e.faz === 'cal'; if (e.faz === 'cevap') { DVY.birlikte = !!e.birlikte; DVY.sira = e.birlikte ? [2, 1, 3, 2] : (e.sira || [2]).slice(); DVY.n = 0; DVY.t = 0; DVY.on = 0; DVY.hav = D.oyuncu.hal === 'zipla'; DVY.i = -1; DVY.a = e.birlikte ? 0.72 : 0.80; if (A.hal !== 'davul') hal('davul'); } if (e.faz === 'bitti') A.sev = 1.6; }

  /* ───────── KARA KUM: poposunun üstünde kayar ───────── */
  var KIZ = { x: 0, y: 0, z: 0, hiz: 0, yan: 0 };
  function kay(dt, o) {
    if (A.alt === 0) { /* tepeye kadar koşar, Feza kayınca hop diye oturur */
      if (T.m < 451) { yuruRay(kis((o.m - G.on - 5 - T.m) * 1.4, 0, 8), dt, 6, 9); bakFeza(0.9); H.sal = 1.2; } if (T.m >= 447 && o.m > 458) { sonraki(); ses('sicra'); } return; }
    if (A.alt === 1) {
      var t = A.altT, hed = 6.4 + 1.6 * sin(t * 0.7), v, m; H.otur = 1; H.kal = t < 0.35 ? 0.7 : 0.10; v = A.fv + kis((araAl(o) - hed) * 0.9, -3, 5); if (t < 1) v = Math.max(v, 3); hizla(Math.max(0, v), dt, 9, 7); m = Math.min(T.m + T.hiz * dt, Math.max(T.m, o.m - G.on - 2.6)); T.m = m; var w = Math.max(0.8, Y.yariEn(m) - 1.6), hx = Y.egri(m) + kis(1.7 * sin(t * 0.95) - o.d * 0.25, -w, w); T.x += kis(hx - T.x, -5 * dt, 5 * dt); T.z = -m; konumla();
      T.yon += fark(T.yon, rayYon(m) + 0.38 * sin(t * 1.35)) * (1 - Math.exp(-4 * dt)); H.rol = 0.10 * sin(t * 1.35 + 0.8); bakFeza(0.85); H.cene = 0.65 + 0.15 * sin(t * 8); H.dalga = 0.8; H.sal = 0.5; H.kuyP = 0.10;
      if ((A.kt = (A.kt || 0) - dt) < 0 && T.hiz > 1.5) { A.kt = 0.09; KIZ.x = T.x - sin(T.yon) * 1.1; KIZ.z = T.z - cos(T.yon) * 1.1; KIZ.y = Y.yukseklik(KIZ.x, KIZ.z); KIZ.hiz = T.hiz; KIZ.yan = sin(t * 1.35); DV.olay('kumIz', KIZ); } if ((A.sesT -= dt) < 0) { A.sesT = 3.2; ses(rnd() < 0.5 ? 'gidik' : 'mirilti'); }
      if (m > 600 || D.an === 'kor') { sonraki(); ayaklariKoy(); ses('homur'); } return; }
    yuruRay(kis(o.m - G.on - 7 - T.m, 0, 3), dt, 4, 5); H.titre = A.altT > 0.4 && A.altT < 1.2 ? 1 : 0; bakFeza(0.8); H.sal = 1.6; if (A.altT > 1.5) hal('bekle');
  }

  /* keşifte: birkaç metre geride merakla izler */
  function bekle(dt, o) {
    if (A.meyve) { yeBasla(A.meyve); return; } if (D.mod === 'kovalamaca' && D.an !== 'davul') { basKovala(); return; }
    var u = o.m - G.on - 6.5 - T.m; if (u > 0.4 && (A.yur || u > 1.6)) { A.yur = 1; yuruRay(kis(u * 1.2, 0.8, 6.5), dt, 4, 6); } else { A.yur = 0; yuruRay(0, dt, 4, 7); }
    bakFeza(0.9); H.yatik = 0.25 * sin(D.t * 1.3); H.sal = 0.9; if ((A.sesT -= dt) < 0) { A.sesT = 4 + rnd() * 2; ses('nefes'); }
  }

  /* ───────── HİKÂYE: iz koklar, Feza'nın yanına gelir, bakışırlar, uzanır yetişemez, KÖPRÜ olur, kavuşur ───────── */
  var BY = { m: 629.4, d: 1.6 }, UZ = { m: 630.6, d: 1.2 }, KB = 630.7, YVR = { x: 0, y: 0, z: 0 }, TS = Y.engel('kortas')[0] || { x: Y.egri(640) - 2.1, z: -640, y: KIY };
  function yavruYer() { var y = D.yavru; if (y && isFinite(y.x) && (y.x || y.z) && Math.hypot(y.x - T.x, y.z - T.z) < 20) { YVR.x = y.x; YVR.y = y.y + 0.35; YVR.z = y.z; } else { YVR.x = TS.x; YVR.z = TS.z; YVR.y = Math.max(KIY, TS.y) + 0.9; } return YVR; }
  function bakYavru(g, h) { var y = yavruYer(); bakYer(y.x, y.y, y.z, g, h); }
  function sYer(m, d) { var t = A.sen && A.sen.trex; if (t && t.x !== undefined) { A.hx = t.x; A.hz = t.z; } else { A.hx = Y.egri(m) + d; A.hz = -m; } }

  /* gaganın en alçak noktası yüzeyden ne kadar yukarıda (gerçek deri köşeleri) */
  var GAG = null;
  function gagaAlt() {
    if (!SB) SB = sirtBul() || { i: [] }; if (!SB.m) return 9; var p = SB.m.geometry.attributes.position, i, e = 9; if (!GAG) { GAG = []; for (i = 0; i < p.count; i++) if (p.getZ(i) > 3.45) GAG.push(i); while (GAG.length > 40) GAG = GAG.filter(function (_, j) { return j % 2 === 0; }); }
    for (i = 0; i < GAG.length; i++) { v0.fromBufferAttribute(p, GAG[i]); SB.m.applyBoneTransform(GAG[i], v0); v0.applyMatrix4(SB.m.matrixWorld); e = Math.min(e, v0.y - zemin(v0.x, v0.z)); } return e;
  }
  /* yerdeki minik izi koklar, başını kaldırıp seslenir, kulak kesilir. Kovalarken kısa (hız 1.45), sahnede uzun */
  var KTK = Y.engel('kutuk') || [];
  function koklaBasla(hz) { A.uzk = !!D.eslik; hal('kokla'); A.kh = hz; A.gag = 0.4; A.kfr = 5.5; /* durduğu yer kütüğe denk gelirse biraz önce ya da biraz sonra durur */ if (!A.uzk) for (var i = 0; i < KTK.length; i++) { var km = KTK[i].m, dur = T.m + T.hiz / 5.5; if (abs(dur - km) > 2.3) continue; var ht = km - 2.3 > T.m + 0.3 ? km - 2.3 : km + 2.8; if (ht - T.m > 0.1) { T.hiz = Math.max(T.hiz, 2.2); A.kfr = kis(T.hiz / (ht - T.m), 0.9, 12); } } } /* uzk: miniğini özler — koklar, içini çeker, başı önde Feza'yla yürür */
  function kokla(dt, o) {
    var t = A.altT = A.t * A.kh, s = sin(T.yon), c = cos(T.yon), u; if (!A.uzk || t < 1.3) { T.hiz *= Math.exp(-(A.kfr || 5.5) * dt); T.x += s * T.hiz * dt; T.z += c * T.hiz * dt; konumla(); } H.sal = 0.15; bak.guc = 0;
    if (t < (A.uzk ? 1.3 : 2.0)) { u = yum(0.35, 1.7, t); var yn = 0.35 * sin(t * 3.4), il = kar(2.75, 3.25, u), x = T.x + s * il + c * yn, z = T.z + c * il - s * yn; var ga = gagaAlt(); A.gag = kis(A.gag + (0.055 - ga) * (ga < 0.055 ? 9 : 2.5) * dt, -0.1, 1.0); burnu(x, zemin(x, z) + 0.34 + A.gag + 0.025 * sin(t * 17), z, 1, 6); H.cok = 0.34 * yum(0.05, 0.5, t); H.kisik = 0.25; H.pit = 0.13; H.kuyP = 0.12; if (kez(1, 0.45)) ses('kokla'); if (kez(2, 1.25)) ses('kokla'); }
    else if (A.uzk) { u = t - 1.3; esGit(dt, o); bak.guc = 0; H.uzg = 1.15 * yum(0, 0.3, u); H.gul = -1 * yum(0, 0.4, u); H.cene = 0; H.sal = 0; H.dalga = 0; H.kuyP = -0.10; H.kal = 0.07 * yum(0.6, 1.2, u) * (1 - yum(1.3, 2.1, u)); H.basP = 0.20 * yum(0, 0.6, u) - 0.16 * yum(0.6, 1.2, u) * (1 - yum(1.3, 1.9, u)); H.basY = 0.10 * sin(u * 1.5); H.kisik = 0.15; if (kez(3, 2.2)) ses('hm'); if (u > 6.0) { bitti('kokla'); don_(); } return; }
    else if (t < 3.05) { H.basP = -0.55 * yum(2.0, 2.4, t); H.pit = -0.05; H.cene = t > 2.4 && t < 2.95 ? 0.95 : 0; H.kuyP = 0.12; if (kez(3, 2.4)) ses('muu'); H.dalga = 0.5; }
    else { H.dinle = 1; H.basP = -0.35; H.basY = 0.55 * sin((t - 3.05) * 3.2); H.yatik = 0.28; H.kuyP = 0.1; }
    if (t > 4.2) { bitti('kokla'); if (D.mod === 'kovalamaca' && D.an !== 'davul') basKovala(); else don_(); }
  }

  /* Feza'nın yanına yavaşlayarak gelir ve DURUR; üstüne yürümez */
  function gel(dt, o) {
    H.sal = 0.5; if (A.alt === 0) {
      sYer(BY.m, BY.d); var hm = -A.hz, hd = A.hx - Y.egri(hm), u = hm - T.m, yy = PI - 0.16 * (hd > o.d ? -1 : 1); bakFeza(0.55, 0.9); if (kez(1, 1.2)) ses('nefes');
      if (u > 4) { var ya = yum(16, 6, u); hizla(kis(u * 0.75, 2.2, 5.4), dt, 5, 5); sur(Math.atan2(Y.egri(T.m + 4) + kar(T.d, hd, ya) - T.x, -(T.m + 4) - T.z), dt, 1.2); }
      else if (git(A.hx, A.hz, yy, 3.2, dt, 1.3) < 0.24 || A.altT > 9) { sonraki(); T.hiz = 0; ses('hm'); }
      return; }
    T.hiz = 0; bakFeza(1, 1); H.yatik = 0.2 * yum(0.2, 0.8, A.altT); H.basP = 0.08; H.sal = 0.3; if (A.altT > 0.7 && bir()) bitti('baba_gel');
  }

  /* Feza'ya bakar → yavruya bakar → tanır: seslenir, sevinir → yine Feza'ya: "o benim yavrum!" */
  function bakis(dt, o) {
    var t = A.t; A.altT = t; T.hiz *= Math.exp(-6 * dt); H.sal = 0.3;
    if (t < 1.1) { bakFeza(1, 0.9); H.yatik = 0.22; }
    else if (t < 2.0) { bakYavru(1, 1.15); H.dinle = yum(1.2, 1.5, t); H.basP = -0.14 * yum(1.2, 1.5, t); H.kal = 0.05 * yum(1.4, 1.6, t); H.cene = 0.18 * yum(1.4, 1.6, t); if (kez(1, 1.45)) ses('hm'); }
    else if (t < 3.9) { bakYavru(1, 1.4); var k = t - 2.0; H.basP = -0.32; H.cene = k > 0.12 && k < 0.95 ? 1 : 0.35; H.pembe = 0.8; H.dalga = 1.1; H.sal = 2.2; H.gul = 1; H.kal = 0.10 * abs(sin(k * 6)); H.titre = k < 0.25 ? 0.3 : 0; if (kez(2, 2.1)) { ses('sevin'); renkVer(1); A.guldu = 1; } }
    else { bakFeza(1, 1.3); H.gul = 1; H.sal = 1.6; H.pembe = 0.3; H.cene = 0.25; H.yatik = 0.2 * sin((t - 3.9) * 4); if (kez(3, 4.0)) ses('mirilti'); }
    if (t > 4.8 && bir()) bitti('bakisma');
  }

  /* kıyıya sokulur, boynunu yarığın üstünden uzatır; gerilir, titrer, yetişemez; geri çekilir, üzülür; Feza'ya bakar */
  function uzan(dt, o) {
    var t = A.t, y = yavruYer(), dx, dz, L, g; A.altT = t; sYer(UZ.m, UZ.d); dx = A.hx - T.x; dz = A.hz - T.z; if (t < 2.4 && Math.hypot(dx, dz) > 0.05) yanGit(A.hx, A.hz, Math.atan2(y.x - T.x, y.z - T.z), 1.6, dt); else T.hiz *= Math.exp(-6 * dt);
    if (t < 2.2) { g = yum(0.3, 1.2, t); bakYavru(1, 1.2); H.sal = 0.1; kem('boyun1', v4, 1.6, 1.2); dx = y.x - v4.x; dz = y.z - v4.z; L = Math.hypot(dx, dz) || 1; g = 2.35 + 0.5 * g + 0.05 * sin(t * 21) * yum(1.1, 1.4, t); burnu(v4.x + dx / L * g, KIY + 1.25, v4.z + dz / L * g, yum(0.2, 0.6, t), 3.6); H.pit = 0.12 * yum(0.4, 1.1, t); H.cok = 0.16 * yum(0.4, 1.1, t); H.titre = t > 1.2 && t < 2.1 ? 0.22 : 0; H.kuyP = 0.22 * yum(0.4, 1.1, t); H.cene = t > 1.3 ? 0.4 : 0.1; H.kisik = t > 1.3 && t < 1.9 ? 0.45 : 0; if (kez(1, 1.3)) ses('homur'); }
    else if (t < 3.2) { H.uzg = yum(2.2, 2.6, t); H.basP = 0.42 * yum(2.2, 2.7, t); bakYavru(0.45, 0.8); H.sal = 0; H.kuyP = -0.1; H.cok = 0.08; if (kez(2, 2.5)) ses('hm'); H.basY = 0.10 * sin(t * 2.2); }
    else { H.uzg = 0.8 * (1 - yum(4.9, 5.6, t)); bakFeza(1, 0.9); H.basP = 0.12 + 0.20 * sin((t - 4.2) * 6.5) * yum(4.1, 4.3, t) * (1 - yum(5.5, 5.8, t)); H.gul = yum(5.0, 5.6, t); H.sal = 0.2; if (kez(3, 4.2)) ses('hm'); }
    if (t > 6.2 && bir()) bitti('uzan');
  }

  /* KÖPRÜ. ayak sırası: arka sol, ön sol, arka sağ, ön sağ (sol = -d). Atılır, ön ayaklar karşı kıyıyı tutar, yere yatar; plakalar iki yana açılır */
  var ATL = { M: [[0, KB], [0.3, KB - 0.15], [0.55, KB], [0.95, 632.2], [1.35, 633.75], [1.65, 634]], Y: [[0, 0], [0.38, -0.32], [0.56, -0.28], [0.95, 0.30], [1.32, -0.20], [1.55, -0.42], [1.85, -0.25], [2.5, 0]], P: [[0, 0], [0.35, 0.07], [0.55, -0.05], [0.9, -0.32], [1.3, 0], [1.55, 0.07], [2.1, 0]],
    L: [[[0.10, 0.36, 631.1, -0.72, 0.22], [0.80, 1.12, 631.28, -0.88, 0.12]], [[0.58, 1.30, 636.18, -0.72, 0.95]], [[0.26, 0.52, 631.15, 0.72, 0.22], [0.86, 1.18, 631.28, 0.88, 0.12]], [[0.64, 1.38, 636.24, 0.72, 0.90]]] };
  var KLK = { M: [[0, 634], [0.42, 633.9], [0.6, 634.3], [0.95, 635.9], [1.15, 636.6], [1.45, 637.1], [1.85, 637.3]], D: [[0, 0], [0.5, 0], [1.5, 0.5], [1.9, 0.5]], Y: [[0, 0], [0.3, 0.16], [0.45, 0.06], [0.75, 0.10], [1.0, 0.22], [1.38, -0.22], [1.85, 0]], P: [[0, 0], [0.3, 0.05], [0.42, 0.04], [0.8, 0.26], [1.12, 0.08], [1.4, -0.07], [1.85, 0]],
    L: [[[0.46, 1.10, 636.30, -0.15, 0.95]], [[0.92, 1.38, 638.30, -0.12, 0.45]], [[0.54, 1.20, 636.36, 1.15, 0.90]], [[0.86, 1.32, 638.36, 1.10, 0.45]]] };
  function elleSur(K_, dt) { T.m = egrid(K_.M, KO.t); T.d = K_.D ? egrid(K_.D, KO.t) : T.d - T.d * Math.min(1, 6 * dt); T.x = Y.egri(T.m) + T.d; T.z = -T.m; T.hiz = 0; KO.y = egrid(K_.Y, KO.t); KO.pit = egrid(K_.P, KO.t); T.yon += fark(T.yon, PI) * (1 - Math.exp(-6 * dt)); konumla(); }
  function kopruKur() { yerlestir(KP.m, KP.d, PI, 0); hal('kopru'); for (var i = 0; i < 4 && bacak[i]; i++) { var L = ATL.L[i], a = L[L.length - 1]; bacak[i].x = Y.egri(a[2]) + a[3]; bacak[i].z = -a[2]; bacak[i].gy = KIY; } elleBas([[], [], [], []]); KO.no = 0; S.kop = 1; G.y = KIY; A.guldu = 1; A.alt = 2; A.altT = 9; }
  function ileri() { sonraki(); A.k2 = 0; }
  function koprum(dt, o) {
    var t = A.altT; DV.stego.hazir = A.alt === 2 && S.kop > 0.97 && t > 0.9;
    if (A.alt === 0) { /* karar: Feza'ya bakar, yavruya bakar, "ben yaparım!" der gibi yere sağlam basar */
      H.sal = 0.4; if (t < 0.75) { bakFeza(1, 1.3); H.basP = 0.30 * sin(PI * yum(0.2, 0.7, t)); T.hiz *= Math.exp(-6 * dt); return; } bakYavru(1, 1.2); if (kez(1, 0.8)) ses('mirilti');
      if ((Math.hypot(T.m - KB, T.d) > 2.2 ? git(Y.egri(KB), -KB, PI, 2.4, dt, 1.4) : yanGit(Y.egri(KB), -KB, PI, 1.25, dt)) < 0.16 || t > 6) { ileri(); T.hiz = 0; elleBas(ATL.L); KO.no = 0; ses('homur'); } return; }
    if (A.alt === 1) { elleSur(ATL, dt); bakYavru(KO.t < 1.2 ? 0.8 : 0, 1.4); H.cene = KO.t > 0.55 && KO.t < 1.25 ? 0.7 : 0.1; H.kuyP = KO.t < 1.3 ? 0.18 : 0; H.kisik = KO.t > 1.25 && KO.t < 1.7 ? 0.9 : 0; H.kop = KO.t > 1.5 ? 1 : 0; H.titre = KO.t > 1.32 && KO.t < 1.55 ? 0.35 : 0; if (kez(1, 0.5)) ses('sicra'); if (kez(2, 1.33)) ses('yat');
      if (KO.t > 2.5) { ileri(); KO.y = KO.pit = 0; } return; }
    if (A.alt === 2) { /* yatar, nefes alır, başını çevirip Feza'ya bakar; Feza boynuna yaklaşınca başını yere uzatır */
      var ust = o.m > 628.9 && o.m < 638.4 && abs(o.d) < 1.2, gec = o.m >= 638.4 || o.m > 637.2 && abs(o.d) > 1; H.kop = 1; H.kal = 0.014 * sin(D.t * 1.9); H.sal = 0; H.gul = 1; H.boy = ust && o.m > 631.6 ? 1 : 0;
      if (kez(1, 0.9)) { ses('mirilti'); bitti('kopru'); }
      if (H.boy) { bak.guc = 0; H.kisik = o.m > 635.2 ? 0.85 : 0.2; } else if (gec) { if (o.kucakta || sin(D.t * 0.9) > 0) bakFeza(1, 1); else bakYavru(1, 1); H.basP = 0.05; H.sal = 0.3; } else { bakFeza(1, 0.9); H.basP = -0.05; H.yatik = 0.16 * sin(D.t * 1.1); if (t > 1.4 && t < 2.6) H.cene = 0.3; if (kez(2, 5)) ses('mirilti'); }
      if (A.kavIst && S.boy < 0.1) { A.kavIst = 0; ileri(); } return; }
    if (A.alt === 3) { /* burun buruna; Feza miniği yere bırakınca yanağını indirir, sarılırlar; sonra Feza'yı okşar */
      var y = yavruYer(), h, L, dx, dz; H.kop = 1; H.kal = 0.014 * sin(D.t * 1.9); H.gul = 1; H.pembe = 0.6; H.dalga = 0.6; kem('boyun1', v4, 1, 1.2);
      if (A.brk) { birakti(dt, o); return; }
      if (t < 9) { dx = v4.x - y.x; dz = v4.z - y.z; L = Math.hypot(dx, dz) || 1; h = 0.34 + 0.05 * sin(t * 5.2) * yum(1, 1.6, t); burnu(y.x + dx / L * h - dz / L * 0.06 * sin(t * 2.6), y.y + 0.02 + 0.05 * sin(t * 3.7), y.z + dz / L * h + dx / L * 0.06 * sin(t * 2.6), 1, 2.6); bakYavru(1, 1); H.kisik = t > 1.25 ? 1 : 0.15; H.yatik = 0.22 * sin(t * 1.8); if (kez(1, 1.25)) { ses('sevin'); renkVer(1); } if (kez(2, 2.9)) { ses('mirilti'); renkVer(1); } }
      else A.brk = 1; return; }
    if (A.alt === 4) { /* kalkar: arka ayakları yarığın üstünden hop diye karşıya */
      elleSur(KLK, dt); H.kop = KO.t < 0.34 ? 1 : 0; H.gul = 1; H.kuyP = 0.15; H.sal = 0.4; bak.guc = 0; H.cene = KO.t > 0.4 && KO.t < 1.2 ? 0.6 : 0.2; if (kez(1, 0.5)) ses('sicra'); if (KO.t > 1.9) { elleBit(); ileri(); } return; }
    var son = yanGit(Y.egri(638.8) + 1.4, -638.8, PI, 1.3, dt); H.gul = 1; H.sal = 1.8; H.dalga = 0.8; H.titre = t > 0.2 && t < 0.8 ? 0.5 : 0; bakFeza(0.9, 1); if (son < 0.25 || t > 4) { bitti('yavru_birak'); hal('kavus'); }
  }
  /* yanağını yere indirir (0–1,5) · minik koşup sarılır, gözleri kapalı sürtünür (2,4–4,3) · Feza'yı okşar (4,4–6) · kalkar */
  var YNK = { e: new THREE.Vector3(0, 1, 0), x: 0, y: 0, z: 0, yon: 0, var: false };
  function yanakKur() { kem('boyun1', v4, 1, 1.2); A.nx = v4.x + 0.12; A.nz = v4.z - 2.15; if (T.m + 3.95 + A.nz > 0) A.nz = Math.max(A.nz, -(T.m + 3.95)); YNK.x = A.nx - 0.88; YNK.z = A.nz + 0.52; YNK.y = zemin(YNK.x, YNK.z); YNK.yon = 2.95; YNK.var = true; }
  function yanakYer(v, q) { if (!YNK.var || A.hal !== 'kopru' || A.alt !== 3) return false; v.set(YNK.x, YNK.y, YNK.z); if (q) q.setFromAxisAngle(YNK.e, YNK.yon); return true; }
  function birakti(dt, o) {
    var t = A.brT += dt, h, L, dx, dz, sr = yum(2.3, 2.6, t) * (1 - yum(4.1, 4.4, t)); if (!YNK.var) yanakKur();
    if (t < 4.5) { burnu(A.nx - 0.10 * sr + 0.05 * sr * sin(t * 5.4), KIY + 0.42 + 0.04 * sr * sin(t * 2.7), A.nz + 0.09 * sr * sin(t * 5.4 + 1.2), 1, 2.6); if (t < 2.2) bakYavru(0.9, 1); else bak.guc = 0; H.kisik = t > 2.3 && t < 4.3 ? 1 : 0.1; H.yatik = -0.30 * yum(1.2, 2.5, t); H.dalga = 0.8; if (kez(1, 1.0)) ses('mirilti'); if (A.k3 !== 1 && t > 2.45) { A.k3 = 1; ses('sevin'); renkVer(1); } }
    else if (t < 6.0) { dx = v4.x - o.x; dz = v4.z - o.z; L = Math.hypot(dx, dz) || 1; h = 0.46; burnu(o.x + dx / L * h, o.y + 1.30 + 0.06 * sin((t - 4.5) * 4.2), o.z + dz / L * h, 1, 3.2); bakFeza(1, 1); H.kisik = t > 5.0 && t < 5.8 ? 1 : 0.2; H.yatik = 0.2; if (A.k3 !== 2 && t > 5.0) { A.k3 = 2; ses('mirilti'); renkVer(1); } }
    else { YNK.var = false; bakFeza(1, 1); H.basP = -0.1; if (t > 6.3) { A.brk = 0; ileri(); elleBas(KLK.L); KO.no = 0; ses('homur'); } }
  }
  /* kavuşmadan sonra yanlarında durur, bir yavrusuna bir Feza'ya bakar */
  function kavus(dt, o) { T.hiz *= Math.exp(-6 * dt); H.gul = 1; H.sal = 1.6; H.dalga = 0.4; if (sin(A.t * 0.9) > 0) bakFeza(1, 0.9); else bakYavru(1, 0.9); H.yatik = 0.15 * sin(A.t * 1.7); }

  /* yürüme eğrisi: sırtın ortasındaki gerçek deri noktaları, kuyruk ucundan burun ucuna; iki uçta yer */
  var SYL = { n: 0, x: null, y: null, z: null }, SB = null, SBt = -1, SZZ = [-4.42, -4.15, -3.85, -3.55, -3.25, -2.95, -2.65, -2.35, -2.05, -1.75, -1.4, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8, 3.1, 3.4, 3.65, 3.78], BOYN = 17;
  function sirtBul() { // dinlenme duruşunda orta çizginin en üst tepeleri
    var ms = null; G.grup.traverse(function (o) { if (o.isSkinnedMesh && o.material && /stego_govde/.test(o.material.name) && !ms) ms = o; }); if (!ms) return null; var p = ms.geometry.attributes.position, R = [], i, j;
    for (j = 0; j < SZZ.length; j++) { var en = -1, ey = -9; for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (abs(z - SZZ[j]) > 0.09 || abs(x) > 0.10) continue; y -= abs(z - SZZ[j]) * 0.8 + abs(x) * 0.5; if (y > ey) { ey = y; en = i; } } R.push(en); }
    return { m: ms, i: R };
  }
  /* boynun ve başın üstü: orta çizgi yakınındaki bütün deri köşelerinin 9 cm'lik dilimlerde en yükseği (boyun dibindeki kıvrımın içine düşmez) */
  var BVI = null, BVN = 30, BVY = new Float32Array(BVN), BV0 = 1.0, BVD = 0.09, BVS = 0;
  function boyunUst() {
    var p = SB.m.geometry.attributes.position, i, k, s = sin(T.yon), c = cos(T.yon); if (!BVI) { BVI = []; for (i = 0; i < p.count; i++) if (abs(p.getX(i)) < 0.13 && p.getZ(i) > 0.8 && p.getY(i) > 1.2 && !plakaMi(SB.m, i)) BVI.push(i); }
    BVY.fill(-99); BVS = 0; for (i = 0; i < BVI.length; i++) { v0.fromBufferAttribute(p, BVI[i]); SB.m.applyBoneTransform(BVI[i], v0); v0.applyMatrix4(SB.m.matrixWorld); k = Math.round((s * (v0.x - T.x) + c * (v0.z - T.z) - BV0) / BVD); if (k < 0 || k >= BVN) continue; if (v0.y > BVY[k]) BVY[k] = v0.y; if (k > BVS) BVS = k; }
    for (k = 1; k < BVS; k++) if (BVY[k] < -50) { for (i = k + 1; i < BVS && BVY[i] < -50; i++); BVY[k] = BVY[k - 1] < -50 ? BVY[i] : kar(BVY[k - 1], BVY[i], 1 / (i - k + 1)); }
  }
  function plakaMi(m, i) { var a = m.geometry.attributes.skinIndex, w = m.geometry.attributes.skinWeight, b = 0, e = -1, q; for (q = 0; q < 4; q++) if (w.getComponent(i, q) > e) { e = w.getComponent(i, q); b = a.getComponent(i, q); } return /plaka/.test(m.skeleton.bones[b].name); }
  function rampaY(u) { for (var i = 1; i < RAMPA.length; i++) if (u < RAMPA[i][0]) break; i = Math.min(i, RAMPA.length - 1); var a = RAMPA[i - 1], b = RAMPA[i]; return kar(a[1], b[1], kis((u - a[0]) / (b[0] - a[0]), 0, 1)); }
  function sirtHesap() {
    if (SBt === D.t && SYL.n) return SYL; SBt = D.t; if (!SB) SB = sirtBul() || { i: [] }; if (!SYL.x) { var n0 = BOYN + BVN + 3; SYL.x = new Float32Array(n0); SYL.y = new Float32Array(n0); SYL.z = new Float32Array(n0); } if (!SB.m) return SYL;
    var s = sin(T.yon), c = cos(T.yon), i, q = 1, b = S.boy > 0.6 ? yum(0.6, 0.995, S.boy) : 0, u, son = 0, X = SYL.x, Y_ = SYL.y, Z = SYL.z; for (i = 0; i < BOYN; i++) { if (SB.i[i] < 0) continue; v0.fromBufferAttribute(SB.m.geometry.attributes.position, SB.i[i]); SB.m.applyBoneTransform(SB.i[i], v0); v0.applyMatrix4(SB.m.matrixWorld);
      if (q > 1 && v0.z > Z[q - 1] - 0.03) v0.z = Z[q - 1] - 0.03; X[q] = v0.x; Y_[q] = v0.y; Z[q] = v0.z; q++; }
    son = s * (X[q - 1] - T.x) + c * (Z[q - 1] - T.z); if (b > 0) boyunUst(); var uc = kar(RAMPA[RAMPA.length - 1][0], BV0 + BVS * BVD, b), ix = X[q - 1] - T.x - s * son, iz = Z[q - 1] - T.z - c * son;
    for (i = 0; i < BVN; i++) { u = BV0 + i * BVD; if (u < son + 0.07) continue; if (u > uc) break; X[q] = T.x + s * u + ix * yum(2.2, 1, u); Z[q] = T.z + c * u + iz * yum(2.2, 1, u); Y_[q] = kar(T.y + rampaY(u), i <= BVS && BVY[i] > -50 ? BVY[i] : Y_[q - 1], b); q++; }
    for (i = BOYN - 3; i < q; i++) Y_[i] = Math.max(Y_[i], Y_[i - 1] - Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1])); for (i = q - 2; i > BOYN - 3; i--) Y_[i] = Math.max(Y_[i], Y_[i + 1] - Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i])); /* hiçbir yerde 45 dereceden dik değil */
    X[0] = X[1]; Z[0] = Z[1] + 0.24; Y_[0] = zemin(X[0], Z[0]); X[q] = X[q - 1]; Z[q] = Z[q - 1] - 0.42; Y_[q] = zemin(X[q], Z[q]); SYL.n = q + 1; return SYL;
  }
  var RAMPA = [[1.3, 1.6], [1.6, 1.4], [1.9, 1.15], [2.15, 0.95], [2.4, 0.95], [2.7, 0.92], [3.0, 0.85], [3.25, 0.7], [3.45, 0.6], [3.6, 0.45]];

  /* ───────── BİNEK: yolu dostlar3 sürer, gövdeyi biz çizeriz ───────── */
  var savO = 0;
  function binekAktif() { var b = DV.dostlar && DV.dostlar.baba; return b && b.aktif ? b : null; }
  function binekCiz(dt) {
    var b = binekAktif(), u; if (!b || dt <= 0) return; if (A.hal !== 'binek') { hal('binek'); A.sv = 0; }
    A.t += dt; varsay(); G.bosta = 0; T.x = b.x; T.z = b.z; T.yon = b.yon; T.hiz = b.hiz || 0; konumla(); var sv = b.savur || 0; if (sv > 0.6 && savO <= 0.6) { A.sv = 0.001; ses('homur'); } savO = sv;
    H.cok = 1.0 * (b.cok || 0); H.rol = -0.13 * (b.cok || 0); H.pit = 0.05 * (b.cok || 0); H.gul = 1; H.sal = 0.8; H.cene = 0.25; bakYer(T.x + sin(T.yon) * 12, T.y + 1.6, T.z + cos(T.yon) * 12, 0.8); if (b.faz === 'bin' || b.faz === 'in') { bakFeza(0.25); H.gul = 1.3; H.basP = 0.03 * (b.cok || 0); H.cene = 0.25 * (1 - (b.cok || 0)); /* çenesi toprağa girmesin */
      var fo = D.oyuncu; A.inY = b.faz === 'in' && b.t > 1.2 && (A.inY > 0 || fo.y - zemin(fo.x, fo.z) < 0.6) ? (A.inY || 0) + dt : 0; if (A.inY > 0) { u = yum(0, 0.5, A.inY); /* Feza yere bastı: başını yerden kaldırır, boynunu öbür yana çeker */ H.cok = kar(H.cok, 0.5, u); H.rol *= 1 - u; H.pit *= 1 - u; bak.guc *= 1 - u; H.basP = kar(H.basP, -0.22, u); H.basY = 0.55 * u * ((fo.x - T.x) * cos(T.yon) - (fo.z - T.z) * sin(T.yon) < 0 ? 1 : -1); } } else { var bz = A.t % 8.5; if (bz > 5 && bz < 7 && !A.sv) { bakYavru(1, 1.1); H.yatik = 0.15; H.gul = 1.4; H.kisik = bz > 5.9 && bz < 6.6 ? 0.7 : 0; H.sal = 1.4; } else if (bz > 2.5 && bz < 3.1) H.kisik = 0.5; } /* ara sıra dönüp sırtındaki yavrusuna bakar, gülümser */
    if (A.sv) { A.sv += dt; u = A.sv; if (u < 1.15) { var ka = yum(0, 0.38, u), kb = yum(0.38, 0.84, u), tx = kar(-3.0, 2.6, kb), tz = 5.6; KH.h = u < 1.0 ? 1 : 0; if (KH.w < 0.03) KH.w = 0.03; KH.x = T.x + cos(T.yon) * -tx * ka - sin(T.yon) * tz; KH.z = T.z - sin(T.yon) * -tx * ka - cos(T.yon) * tz; KH.y = zemin(KH.x, KH.z) + kar(1.3, 0.35, ka) + 1.1 * yum(0.55, 0.92, u); } H.kuyY = u < 0.3 ? 0.62 : u < 0.8 ? -0.72 : u < 1.3 ? 0.5 : 0; H.kuyP = u < 1.4 ? 0.26 : 0.1; H.rol = u < 0.3 ? -0.05 : u < 0.8 ? 0.06 : 0; H.dalga = 1; H.cene = 0.6; H.gul = 1.2; if (u > 1.9) A.sv = 0; }
    ortak(dt); govde(dt); golgeCiz(dt); yaz(D.oyuncu, dt);
  }
  function binekD(dt) { T.hiz *= Math.exp(-5 * dt); konumla(); dagBak(0.9, 1.2); H.sal = 1; hal('zirve'); A.ayr = 1.5; A.ayD = T.d; }

  /* ───────── ZİRVE: dağa bakar, kuyruğuyla göbeğine üç ayrı biçimde vurur (gıdık · şap · dönerek güm), patlamada sevinir, uykuya dalar ───────── */
  var DG = Y.DAG || { m: 905 }, YZ = V3();
/* dağın ÇİZİLEN ön yüzünün metresi (x: dünya x'i): sırtlar ve basamaklar dahil; yanardag.js'teki gölgelendirici biçimiyle aynı formül */
  function dagYuzM(y, x) {
    var q = DV.yanardag; if (!q || !q.yuzeyR) return 864.4; var h = y - (DG.taban || 80), r = q.yuzeyR(y), dx = (x === undefined ? T.x : x) - Y.egri(DG.m), a = Math.asin(kis(dx / r, -0.9, 0.9));
    r += (sin(a * 7 + 0.6 + h * 0.05) * 0.6 + sin(a * 16 - h * 0.06) * 0.28 + sin(a * 29 + h * 0.08) * 0.14) * (0.55 + 0.045 * r) - 1.6 * Math.exp(-Math.pow((h - 9.5) / 4, 2)) * (1 - yum(2, 7, h));
    var b = (h + 1.6 * sin(a * 5) + 0.9 * sin(a * 11 + 2)) / 6.2; b -= Math.floor(b); r += 1.15 * yum(0.45, 0.95, abs(b - 0.5) * 2); return DG.m - Math.sqrt(Math.max(1, r * r - dx * dx));
  }
  function dagBak(g, h, y) { var q = DV.yanardag; if (q && q.goz) q.goz(YZ); else YZ.set(Y.egri(DG.m), 105, -DG.m + 26); bakYer(YZ.x, y || YZ.y, YZ.z, g, h); }
  function vurusM() { var x = Y.egri(858), m = 999, i; for (i = -2; i < 4; i++) m = Math.min(m, dagYuzM(T.y + 1.9, x + i), dagYuzM(T.y + 2.8, x + i)); return m - 4.5; } // dururken kuyruk ucu dağa değmez; vururken bir adım geri basar
  function zirveYer(tr) { A.hx = tr.x; A.hz = tr.z; if (-tr.z > 853) { A.hz = -vurusM(); A.hx = Y.egri(-A.hz) + (tr.d || 0); } A.hy = tr.bakX !== undefined ? Math.atan2(tr.bakX - tr.x, tr.bakZ - tr.z) : T.yon; }
  function zirve(dt, o) {
    var tr = A.sen && A.sen.trex, t = A.t, sh = A.sah, u; if (tr && tr.x !== undefined) zirveYer(tr); else { A.hx = T.x; A.hz = T.z; A.hy = T.yon; }
    u = Math.hypot(A.hx - T.x, A.hz - T.z); var yurur = u > 0.35 || abs(fark(T.yon, A.hy)) > 0.05;
    if (A.ayr > 0) { /* Feza yeni indi, burnunun dibinde: başını dağa kaldırır, yerinde bekler; Feza yürüyünce yana açılıp yola çıkar */ A.ayr -= dt; T.hiz = 0; if (A.ayr < 1.1) yanGit(Y.egri(T.m) + A.ayD + 1.3, T.z, T.yon, 1.3, dt); else konumla(); dagBak(1, 1.3); H.sal = 1; H.gul = 0.6; T.hal = 'ara'; return; }
    if (yurur) { if (u < 1.4) yanGit(A.hx, A.hz, A.hy, 1.5, dt, -A.hz > 850 ? 2.3 : 0); else { var hm = -A.hz, ax = A.hx, az = A.hz; if (hm > T.m + 6 && T.m < 846) { ax = Y.egri(T.m + 5) + (T.d > o.d - 0.5 ? Math.max(T.d, 3.6) : Math.min(T.d, -4.6)); az = -(T.m + 5); } else if (hm < T.m - 5 && abs(-A.hz - o.m) < 10) { ax = Y.egri(T.m - 4) + (tr.d || 0); az = -(T.m - 4); }
        var yh = Math.atan2(ax - T.x, az - T.z); hizla(kis(u * 1.3, 1.2, sh === 'tikac_bak' && A.altT > 1.9 && A.altT < 4.5 ? 6.2 : 4.0) * kis(1.3 - abs(fark(T.yon, yh)) / 1.6, 0.25, 1), dt, 5, 7); sur(yh, dt, 2.0); } } else T.hiz *= Math.exp(-6 * dt);
    if (!yurur) { H.sal = 0.9; } T.hal = 'ara';
    if (sh === 'tikac_bak' || sh === 'kuyruk_hazir') { if (u > 2) dagBak(0.8, 1); else { bakFeza(0.9, 1.1); H.gul = 0.8; H.yatik = 0.15 * sin(t * 1.3); if (sh === 'kuyruk_hazir') { H.kuyP = 0.2 + 0.08 * sin(t * 2.2); H.sal = 1.6; } } if (A.altT > 0.8 && bir()) ses('kokla'); }
    else if (sh === 'patlama' || sh === 'sevinc') { dagBak(1, 0.9, 112); H.gul = 1.2; H.cene = 0.5; H.dalga = 0.5; H.sal = 0.8; H.kuyY = -0.34 * (1 - yum(0.6, 3, u)); /* kuyruğu soluna kıvrık: sağına konan pterodaktile değmez */ if (u < 0.6) H.hop = sin(t * 0.9) > 0.1 ? 0.7 : 0; else H.kal = 0.08 * abs(sin(t * 6)); if (sh === 'sevinc' && sin(t * 1.1) > 0.2) bakFeza(0.9, 1); if (bir()) ses('sevin'); T.hal = 'sevin'; }
    else if (sh === 'aileler') { bakFeza(0.7); H.gul = 1; H.sal = 1.8; H.hop = !yurur && A.altT < 3 ? 0.8 : 0; H.dalga = 0.8; T.hal = 'sevin'; }
    else if (sh === 'son3') { var w = A.altT; T.hal = w > 11 ? 'uyu' : 'sevin'; if (w < 10) { if (sin(w * 0.7) > 0) dagBak(0.9, 0.7, 112); else bakFeza(0.8, 0.8); H.gul = 1; H.sal = 1.2; H.cok = yum(5, 8, w); H.dalga = 0.4; } else { /* yattığı yerde uyuklar: nefes alır, ara sıra gözünü açıp Feza'ya bakar, gülümser, yine dalar */
        var dn = (w - 10) % 11, uy = w < 21 ? 0 : yum(5.2, 6.4, dn) * (1 - yum(9.2, 10.6, dn)), nf = sin(w * 1.5); if (bir()) ses('uyu'); H.cok = 1; H.kisik = yum(10, 12, w) * (1 - 0.92 * uy); H.cene = 0; H.gul = 0.5 + 0.7 * uy; H.kal = 0.055 * nf; H.pit = 0.012 * nf; H.basP = 0.06 * yum(10, 13, w) + 0.05 * nf - 0.16 * uy; H.basY = 0.10 * sin(w * 0.31) * (1 - uy); H.yatik = 0.10 * sin(w * 0.23) + 0.16 * uy * sin(w * 1.7); H.sal = 0.15 + 0.9 * uy; H.kuyY = 0.10 * sin(w * 0.8); H.dalga = 0.12 + 0.5 * uy; if (uy > 0.2) bakFeza(0.5 * uy, 0.7); else bak.guc = 0; } }
    else { bakFeza(0.85); H.gul = 0.8; H.yatik = 0.2 * sin(t * 1.2); H.kuyP = 0.15; H.sal = 1.4; }
  }
  /* üç vuruş: 1 tüy gibi gıdıklar (0,95) · 2 yandan koca şap (1,0) · 3 zıplayıp kendi çevresinde döner, güm (1,35) */
  var KVT = [0.95, 1.0, 1.35], KSON = [2.6, 2.8, 3.4], KVO = { no: 1, x: 0, y: 0, z: 0 }, KYON = [0.75, -0.78, 0], KGR = [2.9, 2.05, 1.5], KDN = [1.7, 1.25, 1.65]; /* KGR: dağa geri adım (m), KDN: öne dönüşün başı (sn) */
  function kuyrukNok(dm, dd, y, w) { KH.h = w; KH.x = T.x + dd; KH.z = -(T.m + dm); KH.y = T.y + y; if (KH.w < 0.03) KH.w = 0.03; }
  function kuyrukGobek(dd, y) { var m = dagYuzM(T.y + y, T.x + dd) - 0.12; kuyrukNok(m - T.m, dd, y, 1); }
  function kuyruk(dt, o) {
    var n = A.kno - 1, t = n > 1 ? (A.t < 0.8 ? A.t * 0.5625 : A.t - 0.35) : A.t < 1 ? A.t * 0.5 : A.t - 0.5; A.altT = t; if (A.kye) { A.kya = Math.min(1, A.t / 0.38); if (A.kya >= 1) A.kye = 0; } var tv = KVT[n], yb = A.ky0 + A.kye * (1 - yum(0, 1, A.kya)), k, s; if (abs(A.kye) > 0.3) H.kal = 0.10 * sin(PI * A.kya); T.hiz *= Math.exp(-7 * dt); H.gul = 1.1; H.sal = 0; var m0 = vurusM() + (0.6 * yum(0, 0.28, t) + (KGR[n] - 0.6) * yum(n < 2 ? 0.3 : 0.5, n < 2 ? tv - 0.1 : 1.2, t)) * (1 - yum(KDN[n], KDN[n] + 0.6, t)), x0 = Y.egri(m0); { T.x += (x0 - T.x) * Math.min(1, 8 * dt); T.z += (-m0 - T.z) * Math.min(1, 8 * dt); konumla(); }
    if (n < 2) { var yh = yb + KYON[n] * yum(0, 0.45, t) * (1 - yum(KSON[n] - 0.75, KSON[n] - 0.1, t)); G.bosta = abs(yh - T.yon) / Math.max(dt, 1e-3) * 0.9 > 0.2 ? 1.8 : 0; T.yon = yh; }
    if (n === 0) { /* gıdık gıdık: ucuyla fırça gibi */
      if (t < 0.55) { k = yum(0, 0.45, t); kuyrukNok(2.6, -0.9, kar(2.2, 4.3, k), k); bakFeza(0.8); H.kisik = 0.35; H.cok = 0.10; } else if (t < 1.95) { k = yum(0.5, tv - 0.15, t); s = sin((t - tv) * 19) * 0.55 * yum(tv, tv + 0.15, t); kuyrukGobek(kar(-1.2, 0.0 + s, k), kar(4.3, 2.6 + 0.25 * cos((t - tv) * 9), k)); if (k < 1) KH.z += (1 - k) * 1.6; dagBak(0.9, 1.6, 84.5); H.cene = 0.35; H.kisik = 0.4; H.kal = 0.03 * sin(t * 22); H.titre = 0.12; } else { bakFeza(1, 1.4); H.sal = 2; H.cene = 0.5; H.kal = 0.1 * abs(sin(t * 7)); }
    } else if (n === 1) { /* şap: kuyruğu öbür yana gerip göbeğe savurur */
      if (t < 0.7) { k = yum(0, 0.6, t); kuyrukNok(1.4, kar(0.8, 3.6, k), kar(2.2, 3.3, k), yum(0, 0.3, t)); bakFeza(0.7); H.kisik = 0.5; H.cok = 0.22; H.rol = 0.07; } else if (t < 1.5) { k = yum(0.7, tv, t); s = yum(tv, 1.45, t); kuyrukGobek(kar(3.6, 1.7, k) - 1.0 * s, kar(3.3, 2.9, k) + 0.5 * s); KH.z += (1 - k) * 2.2 + 0.5 * s; H.rol = -0.10; H.cene = 0.9; H.kal = 0.08; H.titre = t > tv && t < tv + 0.25 ? 0.4 : 0; dagBak(t > tv ? 1 : 0.3, 1.8, 84.5); H.dalga = 1; } else { dagBak(t < 2.1 ? 1 : 0, 1.5, 85); if (t >= 2.1) bakFeza(1, 1.5); H.sal = 2; H.cene = 0.5; H.dalga = 0.8; }
    } else { /* güm: çöker, zıplar, bir tam tur; kuyruk savrulup iner */
      k = yum(0.42, tv, t); T.yon = yb + 2 * PI * (k * 0.86 + 0.14 * k * k); var hy = t > 0.45 && t < tv ? sin(PI * (t - 0.45) / (tv - 0.45)) : 0; KO.hava = t > 0.45 && t < tv; KO.y = 0.95 * hy; if (t >= tv && !A.ind) { A.ind = 1; KO.hava = false; KO.y = 0; T.yon = yb; G.yonO = yb; ayaklariKoy(); adimOlay(T.x, T.z, 1, 'L'); }
      if (t < 0.45) { H.cok = 0.45; H.kisik = 0.7; bakFeza(0.8); kuyrukNok(3.0, 1.1, 1.2, yum(0, 0.25, t)); } else if (t < tv) { s = T.yon; kuyrukNok(0, 0, 0, 1); KH.x = T.x - sin(s) * 4.4; KH.z = T.z - cos(s) * 4.4; KH.y = T.y + 2.4 + KO.y; H.cene = 0.9; H.dalga = 0; H.kisik = 0; bak.guc = 0; H.ac = 0.3; } else if (t < tv + 0.5) { kuyrukGobek(0.8, 2.6); H.cok = 0.5 * (1 - yum(tv, tv + 0.35, t)); H.titre = 0.6 * (1 - yum(tv, tv + 0.4, t)); H.kisik = 1; H.cene = 0.4; bak.guc = 0; } else { H.sasi = t < tv + 1.2 ? 1 : 0; H.yatik = 0.35 * sin(t * 6) * (1 - yum(2.4, 3.2, t)); H.cene = 0.5; H.sal = 1.5; bak.guc = 0; if (t > tv + 1.2) dagBak(1, 1.4, 86); }
    }
    if (kez(1, 0.02)) ses('kuyruk'); if (kez(2, tv)) { kuyrukUcu(vb); KVO.no = A.kno; KVO.x = vb.x; KVO.y = vb.y; KVO.z = vb.z; DV.olay('kuyrukVurdu', KVO); if (n) adimOlay(vb.x, vb.z, 1, 'L'); ses(n === 0 ? 'gidik' : 'homur'); }
    if (t > KSON[n]) { T.yon = yb; hal('zirve'); A.sah = 'kuyruk_hazir'; }
  }
  function kuyrukBasla(no) { if (A.hal === 'kuyruk' && A.t < 0.6 || binekAktif()) return; hal('kuyruk'); A.kno = kis(no, 1, 3); A.kye = fark(dagSirt(), T.yon); A.ky0 = T.yon - A.kye; A.kya = 0; A.ind = 0; }
  /* dağa tam sırtını döndüğü yön: vuruş hep buradan ölçülür; dönüşü bitmeden dokunulursa ilk 0,4 sn'de tamamlar */
  function dagSirt() { var tr = A.sen && A.sen.trex, m = vurusM(), x = Y.egri(m); return tr && tr.bakX !== undefined && -tr.z > 853 ? Math.atan2(tr.bakX - tr.x, tr.bakZ - tr.z) : Math.atan2(x - Y.egri(DG.m), DG.m - m); }

  /* ───────── küçük eşyalar: dal, çiçek, karahindiba tohumu ───────── */
  var DAL = [], CIC = { g: null, x: 0, y: 0, z: 0, t: -1, uc: false, ut: 0 }, KEL = { g: null, x: 0, y: 0, z: 0, t: -1, git: false, gt: 0, k0: null, k1: null };
  function renkli(ge, r, r2) { ge = ge.index ? ge.toNonIndexed() : ge; var p = ge.attributes.position, a = new Float32Array(p.count * 3), A_ = new THREE.Color(r), B_ = new THREE.Color(r2 === undefined ? r : r2), C = new THREE.Color(), i; ge.computeBoundingBox(); var y0 = ge.boundingBox.min.y, h = ge.boundingBox.max.y - y0 || 1; for (i = 0; i < p.count; i++) { C.copy(A_).lerp(B_, (p.getY(i) - y0) / h); C.toArray(a, i * 3); } ge.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (ge.attributes.uv) ge.deleteAttribute('uv'); return ge; }
  function esyaKur(c) {
    var B = THREE.BufferGeometryUtils; if (!B || !B.mergeGeometries) return; var mt_ = new THREE.MeshStandardMaterial({ name: 'stego_esya', vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), mz = new THREE.MeshBasicMaterial({ name: 'stego_esya_cizgi', color: 0x1b1420, side: THREE.BackSide });
    function cizgiyle(ge, k) { var p = ge.clone(), a = p.attributes.position, n = p.attributes.normal; for (var i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) + n.getX(i) * k, a.getY(i) + n.getY(i) * k, a.getZ(i) + n.getZ(i) * k); var g = new THREE.Group(), m = new THREE.Mesh(ge, mt_); m.castShadow = true; g.add(m, new THREE.Mesh(p, mz)); return g; }
    /* yol kıyısındaki ağaçlardan yola uzanan yapraklı dal (hep orada durur) */
    Y.engel('agac').forEach(function (e) {
      if (onKalan(e.m + 7) <= 10) return; var s = e.d > 0 ? -1 : 1, by = Y.yukseklik(Y.egri(e.m), -e.m) + 3.12, uz = abs(e.d) + 0.9, P = [], i; for (i = 0; i < 6; i++) { var q = i / 5; P.push(new THREE.Vector3(s * uz * q, 0.75 * (1 - q) * (1 - q) + 0.1 * sin(q * 5), 0.15 * sin(q * 4))); }
      var eg = new THREE.CatmullRomCurve3(P), tb = new THREE.TubeGeometry(eg, 18, 0.13, 9, false), a = tb.attributes.position; for (i = 0; i < a.count; i++) { var ha = Math.floor(i / 10) / 18, o = eg.getPointAt(ha), k = 1.25 - 0.85 * ha; a.setXYZ(i, o.x + (a.getX(i) - o.x) * k, o.y + (a.getY(i) - o.y) * k, o.z + (a.getZ(i) - o.z) * k); } tb.computeVertexNormals(); var L = [renkli(tb, 0x6b4526, 0x8a5c34)];
      for (i = 0; i < 9; i++) { var op = eg.getPoint(Math.min(1, 0.3 + 0.085 * i)); for (var j = 0; j < (DV.pc ? 9 : 5); j++) { var ya = new THREE.SphereGeometry(DV.pc ? 1 : 1.25, DV.pc ? 7 : 5, DV.pc ? 5 : 4), aa = j * 2.4 + i, rr = 0.13 + 0.05 * (j % 3); ya.scale(rr * 1.9, rr * 0.42, rr); ya.translate(rr * 1.6, 0, 0); ya.rotateZ(0.7 - 0.28 * (j % 5)); ya.rotateY(aa); ya.translate(op.x, op.y + 0.12 + 0.05 * (j % 3), op.z); L.push(renkli(ya, j % 2 ? 0x3f8f3a : 0x5aa83c, j % 2 ? 0x8fd14f : 0xb4e35a)); } }
      var g = cizgiyle(B.mergeGeometries(L), 0.022); g.position.set(e.x, by, e.z); c.sahne.add(g); DAL.push({ g: g, m: e.m, x: Y.egri(e.m), y: by, z: e.z, s: s, a: 0, v: 0, cek: 0, oldu: false });
    });
    var F = [], sp = new THREE.CylinderGeometry(0.035, 0.05, 0.85, 7), i; sp.translate(0, 0.42, 0); F.push(renkli(sp, 0x3f8a35, 0x63b148)); for (i = 0; i < 7; i++) { var pe = new THREE.SphereGeometry(1, 10, 7); pe.scale(0.2, 0.07, 0.13); pe.translate(0.2, 0, 0); pe.rotateZ(0.25); pe.rotateY(i * 0.898); pe.rotateX(0.75); pe.translate(0, 0.9, 0); F.push(renkli(pe, 0xff5fa2, 0xffa3cb)); } var or = new THREE.SphereGeometry(0.12, 12, 9); or.scale(1, 0.7, 1); or.translate(0, 0.93, 0.03); F.push(renkli(or, 0xffc21f, 0xffe27a)); CIC.g = cizgiyle(B.mergeGeometries(F), 0.014); CIC.g.visible = false; c.sahne.add(CIC.g);
    var tL = []; for (var ti = 0; ti < 15; ti++) { var ty = 1 - 2 * (ti + 0.5) / 15, tr = Math.sqrt(1 - ty * ty), ta = ti * 2.4, tk = new THREE.IcosahedronGeometry(0.075, 1), tc = new THREE.CylinderGeometry(0.008, 0.008, 0.2, 4); tk.translate(0, 0.22, 0); tc.translate(0, 0.1, 0); [tk, tc].forEach(function (x) { x.rotateX(Math.acos(ty)); x.rotateY(ta); }); tL.push(renkli(tk, 0xfff3f8, 0xffffff), renkli(tc, 0xe9d9b0)); } var tg = new THREE.SphereGeometry(0.06, 8, 6); tL.push(renkli(tg, 0xc98a3a)); KEL.g = cizgiyle(B.mergeGeometries(tL), 0.012);
    KEL.g.visible = false; c.sahne.add(KEL.g);
  }
  function cicekKoy(x, z) { CIC.x = x; CIC.z = z; CIC.y = Y.yukseklik(x, z); CIC.t = 0; CIC.uc = false; CIC.ut = 0; }
  function tohumGel() { KEL.t = 0; KEL.git = false; KEL.gt = 0; KEL.x = T.x + 5 * A.yanS; KEL.y = T.y + 8; KEL.z = T.z - 6; }
  function esyaCiz(dt) {
    if (!DV.pc && D.t > 0.5) for (var y_ = 0; y_ < DAL.length; y_++) DAL[y_].g.visible = abs(DAL[y_].m - D.oyuncu.m) < 80;
    var i, d, g, h = Math.min(dt, 0.033); for (i = 0; i < DAL.length; i++) { d = DAL[i]; if (abs(d.m - D.oyuncu.m) > 60) continue; d.v += (90 * (d.cek - d.a) - 3.2 * d.v) * h; if (d.cek > 0) d.v *= Math.exp(-12 * h); d.a = kis(d.a + d.v * h, -0.7, 1); d.g.rotation.set(0.012 * sin(D.t * 1.3 + i), d.s * d.a * 0.32, 0.015 * sin(D.t + i) + d.s * 0.1 * abs(d.a)); }
    if (CIC.g) { if (CIC.t >= 0) { CIC.t += dt; g = CIC.g; var k = yum(0, 0.65, CIC.t), u; if (CIC.uc) { CIC.ut += dt; u = CIC.ut; k *= 1 - yum(0.9, 1.7, u); g.position.set(CIC.x + sin(T.yon) * u * 5, CIC.y + 3.4 * u - 1.1 * u * u, CIC.z + cos(T.yon) * u * 5); g.rotation.set(u * 9, u * 5, u * 4); if (u > 1.7) CIC.t = -1; } else { g.position.set(CIC.x, CIC.y - 0.05, CIC.z); g.rotation.set(0.08 * sin(D.t * 2), T.yon + PI, 0.08 * sin(D.t * 1.6)); if (CIC.t > 5) CIC.uc = true; } g.scale.setScalar(Math.max(0.001, k)); } CIC.g.visible = CIC.t >= 0 || D.t < 0.3; }
    if (KEL.g) { if (KEL.t >= 0) { KEL.t += dt; burun(vc); vc.y += 0.26; g = KEL.g; var kn = KEL.t > 0.85 && !KEL.git; if (KEL.git) { KEL.gt += dt; KEL.x += 2.2 * A.yanS * dt; KEL.y += 3.4 * dt; KEL.z -= 2.5 * dt; if (KEL.gt > 3) KEL.t = -1; } else { var q = kn ? 1 : 1 - Math.exp(-(2 + 9 * KEL.t) * dt); KEL.x = kar(KEL.x, vc.x, q); KEL.y = kar(KEL.y, vc.y, q); KEL.z = kar(KEL.z, vc.z, q); if (KEL.t > 6) KEL.git = true; } g.position.set(KEL.x, KEL.y, KEL.z); g.rotation.set(0.3 * sin(D.t * 1.7), D.t * (KEL.git ? 5 : 1.2), 0.3 * sin(D.t * 1.3)); g.scale.setScalar(1.15 * (1 - yum(2, 3, KEL.gt)) + 0.001); } KEL.g.visible = KEL.t >= 0 || D.t < 0.3; }
  }

  /* ───────── olaylar ───────── */
  function sifirla() { D.kap = null; hal('yok'); T.mesafe = T.ara = 99; A.yakT = 0; A.sah = ''; A.sen = null; A.meyve = null; A.takili = false; A.bh = 0; A.kavIst = 0; A.guldu = 0; A.dinT = -1; A.dinN = 0; A.dondu = 0; A.inY = 0; A.kokB = 0; A.plkBek = false; A.ogret = 0; DVY.t = -1; A.sev = 0; bak.guc = 0; var i; for (i = 0; i < DAL.length; i++) { DAL[i].oldu = false; DAL[i].cek = 0; } for (i = 0; i < GAY.length; i++) GAY[i].oldu = false; CIC.t = KEL.t = -1; rayKur(); desteKar(); A.kom = 5; varsay(); for (i = 0; i < HK.length; i++) S[HK[i]] = H[HK[i]]; yerlestir(-30, 0); }
  function isinla(e) {
    if (e.kurtarma) return; var id = e.an, o = D.oyuncu, m = e.m - G.on - 10; sifirla(); A.fm = o.m; if (id === 'baslik' || id === 'sabah') return;
    if (id === 'egrelti3' && e.m < 60) { A.plkBek = true; A.plkT = 0; return; } if (id === 'davul') { yerlestir(m, 0); hal('davul'); return; } if (id === 'karakum') { yerlestir(Math.min(440, m), 0, undefined, 4); hal('kay'); return; }
    if (id === 'sirt') { yerlestir(e.m - 3, -2.4); hal('bekle'); return; } if (id === 'zirve3') { yerlestir(e.m - 1, -4); hal('zirve'); return; }
    yerlestir(m, rayX(m) - Y.egri(m), undefined, id === 'kor' ? 0 : 5); if (id === 'kor') hal('bekle'); else basKovala();
  }
  function anGeldi(e) {
    var id = e.id; if (id === 'baslik') return sifirla(); if (binekAktif() || A.hal === 'binek') return; if (id === 'egrelti3' && A.hal === 'yok') { A.plkBek = true; A.plkT = 0; return; }
    if (id === 'davul') { if (A.hal === 'yok') yerlestir(D.oyuncu.m - 16, 0); if (!/^(ye|kap|davul|saka)$/.test(A.hal)) hal('davul'); } else if (id === 'karakum') { if (A.hal !== 'kay' && A.hal !== 'kap') hal('kay'); } else if (id === 'zirve3') { if (A.hal !== 'kuyruk' && A.hal !== 'zirve') hal('zirve'); }
  }
  function sahneGeldi(e) {
    var ad = e.ad; if (!ad) return; if (/^(tikac_bak|kuyruk_hazir|patlama|sevinc|aileler|son3)$/.test(ad)) A.sen = e;
    if (ad === 'plaka') { A.plkBek = false; if (A.hal === 'yok') plakaBasla(e); else bitti('plaka'); } else if (ad === 'davul_kur') { if (A.hal !== 'davul') hal('davul'); } else if (ad === 'davul_bitir') { A.sev = 1.8; ses('homur'); } else if (ad === 'kum_atla') { if (A.hal !== 'kay') hal('kay'); }
    else if (ad === 'kokla') { if (/^(kovala|saka|bekle|eslik)$/.test(A.hal) || A.hal === 'ye' && A.alt > 0) koklaBasla(D.kontrol && D.mod === 'kovalamaca' ? 1.45 : 1); else { if (A.hal === 'ye' && D.eslik) A.kokB = 3; bitti('kokla'); } } /* lokması ağzındaysa yutunca koklar */
    else if (ad === 'baba_gel') { A.sen = e; if (A.hal === 'yok' || D.oyuncu.m - T.m > 26 && !gorunurMu(T.x, T.y, T.z)) yerlestir(D.oyuncu.m - 14, 2.2, undefined, 3); hal('gel'); }
    else if (ad === 'bakisma' || ad === 'uzan') { A.sen = e; if (A.hal === 'yok' || e.hemen) yerlestir(BY.m, BY.d, PI); hal(ad === 'uzan' ? 'uzan' : 'bakis'); }
    else if (ad === 'kopru') { if (e.hemen) kopruKur(); else { if (A.hal === 'yok') yerlestir(UZ.m, UZ.d, PI); if (A.hal !== 'kopru') hal('kopru'); } }
    else if (ad === 'kavusma') { if (A.hal !== 'kopru' || A.alt < 2) kopruKur(); A.kavIst = 1; A.brk = 0; YNK.var = false; }
    else if (ad === 'yavru_birak') { if (A.hal !== 'kopru' || A.alt < 2) kopruKur(); if (A.alt === 2) { A.kavIst = 0; ileri(); } if (A.alt === 3) { A.brk = 1; A.brT = 0; A.k3 = 0; A.k1 = 0; yanakKur(); } }
    else if (/^kuyruk\d?$/.test(ad)) kuyrukBasla(e.no || +ad.slice(6) || 1); else if (/^(tikac_bak|kuyruk_hazir|patlama|sevinc|aileler|son3)$/.test(ad)) { if (binekAktif()) return; if (A.hal !== 'zirve') hal('zirve'); var tk = e.trex; if ((ad === 'aileler' || ad === 'son3') && (e.isin || e.hemen) && tk && tk.x !== undefined) { zirveYer(tk); yerlestir(-A.hz, A.hx - Y.egri(-A.hz), A.hy); } /* çekim kesilirken doğrudan yerine */ A.sah = ad; A.altT = 0; A.k1 = 0; }
  }

  /* ───────── uç noktalar ───────── */
  function kem(n, v, y, z) { var k = G.kemik[n]; if (k) return v.setFromMatrixPosition(k.matrixWorld); return v.set(T.x + sin(T.yon) * z, T.y + y, T.z + cos(T.yon) * z); }
  function burun(v) { return kem('burun', v, 1.4, 3.9); } function agiz(v) { return kem(G.kemik.agiz_ici ? 'agiz_ici' : 'burun', v, 1.3, 3.7); } function kuyrukUcu(v) { return kem(G.kemik.kuyruk_uc ? 'kuyruk_uc' : 'kuyruk5', v, 1.3, -4); }
  function sirtQ(q) { return G.grup ? G.grup.getWorldQuaternion(q) : q; }
  function sirt(v, q) { kem('oturma', v, 2.4, 1.5); if (q) sirtQ(q); return v; }
  function boyunYer(v, q) { sirt(v); sirtQ(q0); if (G.kemik.oturma2) kem('oturma2', v, 2.2, 2); else { v4.set(0, -0.16, 0.6).applyQuaternion(q0); v.add(v4); } if (q) q.copy(q0); return v; }
  /* köprüde sırtın yüksekliği (yürüme eğrisinden) */
  function sirtY(x, z) {
    if (A.hal !== 'kopru' || A.alt !== 2) return null; var L = sirtHesap(), i = 1, n = L.n; if (n < 3 || z > L.z[0] || z < L.z[n - 1]) return null; while (i < n - 1 && L.z[i] > z) i++; var u = (L.z[i - 1] - z) / Math.max(0.01, L.z[i - 1] - L.z[i]); if (abs(x - kar(L.x[i - 1], L.x[i], u)) > 0.9) return null; return kar(L.y[i - 1], L.y[i], u);
  }

  var HAL = { yok: function () { T.hiz = 0; }, plaka: plaka, kovala: kovala, eslik: eslik, kap: kapD, ye: ye, saka: saka, davul: davul, kay: kay, bekle: bekle, kopru: koprum, kavus: kavus, kokla: kokla, gel: gel, bakis: bakis, uzan: uzan, binek: binekD, zirve: zirve, kuyruk: kuyruk };
  function renkVer(g) { DV.olay('plakaRenk', { guc: g }); }
  function kw(n) { var k = G.klip[n]; return k ? k.w : 0; }
  function ortak(dt) {
    var ok = G.klip.otur_kay, sv = G.klip.sevin; if (ok) { if (H.otur > 0.3) { if (!ok.h) oyna('otur_kay', { dongu: true, gir: 5 }); H.otur = 0; H.ot = 1; } else if (ok.h) { ok.h = 0; ayaklariKoy(); } }
    if (sv) { if (H.hop > 0.45 && G.ve < 0.6) { if (!sv.h) oyna('sevin', { dongu: true, gir: 5 }); H.hop = 0; } else if (sv.h) sv.h = 0; else if (sv.w > 0.3) H.hop = 0; }
    var yok = H.otur > 0.3 || H.ot === 1 || A.hal === 'saka' && A.saka === 'fiskiye' && S.kal > 0.3 || kw('kopru') + kw('kopru_dur') + kw('uyu') + kw('sevin') + kw('otur_kay') + kw('kalk') > 0.5; G.ayakW = yak(G.ayakW, yok ? 0 : 1, 7, dt); }
  function yaz(o, dt) {
    var v = A.hal !== 'yok', u = Math.hypot(T.x - o.x, T.z - o.z), ko = A.hal === 'kovala' || A.hal === 'ye' || A.hal === 'saka' || A.hal === 'kap'; T.mesafe = v ? ko ? Math.max(1, o.m - T.m) : Math.max(1, u) : 99; T.ara = v ? Math.max(0, ko ? Math.min(araAl(o), 18) : u - G.on) : 99; T.yanTaraf = T.d > o.d ? 1 : -1;
    T.tehdit = yak(T.tehdit || 0, A.hal === 'kovala' ? 0.15 + 0.35 * yum(9, 3, A.gap) : A.hal === 'plaka' ? 0.25 : 0.04, 2.5, dt); T.bakiyor = false; kem('bas', T.bas, 1.4, 3);
  }

  /* gövde kapsülleri (Feza içine girmesin): binekte, köprüde ve kucaklaşırken kapalı */
  var KAPS = [['kuyruk1', 'gogus', 0.98], ['gogus', 'boyun1', 0.72], ['boyun1', 'boyun3', 0.46], ['boyun3', 'burun', 0.40], ['kuyruk1', 'kuyruk3', 0.42], ['kuyruk3', 'kuyruk_uc', 0.26], ['arkaalt_L', 'arkaayak_L', 0.34], ['arkaalt_R', 'arkaayak_R', 0.34], ['onalt_L', 'onayak_L', 0.28], ['onalt_R', 'onayak_R', 0.28]];
  function kapsulYaz(yaz_) {
    if (A.hal === 'yok' || S.bat > 1.5 || D.kap || binekAktif() || A.hal === 'binek' || A.hal === 'kopru' && A.alt > 0 && A.alt < 5) return; var K = G.kemik; for (var i = 0; i < KAPS.length; i++) { var a = K[KAPS[i][0]], b = K[KAPS[i][1]]; if (!a || !b) continue; a = a.matrixWorld.elements; b = b.matrixWorld.elements; yaz_(a[12], a[13], a[14], b[12], b[13], b[14], KAPS[i][2]); }
  }
  /* binme basamakları: çömelince baş ve boyun öne yatık bir rampadır; ense → boyun ortası → boyun dibi → oturak. Tam deri noktası, pay yok */
  var BSZ = [20, 18, 16];
  var INP = { x: 0, y: 0, z: 0 }; /* inişte Feza'nın basacağı yer: baba başını kaldırıp çekilirken kaymasın */
  function basamak(i, v) { if (i === 0 && A.hal === 'binek' && A.inY > 0) return v.set(INP.x, INP.y, INP.z); var r = basamak0(i, v); if (i === 0) { INP.x = v.x; INP.y = v.y; INP.z = v.z; } return r; }
  function basamak0(i, v) {
    if (i >= 3) { boyunYer(v); return true; } if (!SB) SB = sirtBul() || { i: [] }; if (!SB.m || SB.i[BSZ[i]] < 0) return false;
    v.fromBufferAttribute(SB.m.geometry.attributes.position, SB.i[BSZ[i]]); SB.m.applyBoneTransform(SB.i[BSZ[i]], v); v.applyMatrix4(SB.m.matrixWorld); return true;
  }

  DV.modul('trex', {
    kur: async function (c) {
      T.bas = V3(); desteKar(); rayKur(); await govdeKur(c); golgeKur(c); if (DV.kati && DV.kati.canli) DV.kati.canli('stego', kapsulYaz); esyaKur(c); yerlestir(-30, 0); hal('yok'); parmakDinle();
      DV.on('an', anGeldi); DV.on('sahneIstek', sahneGeldi); DV.on('sifirla', sifirla); DV.on('isinla', isinla); DV.on('davulTur', davulTur); DV.on('yamacSenlik', function (e) { if (A.hal !== 'eslik' && A.hal !== 'ye') return; if (e.faz === 'kuyruk') { if (A.hal === 'ye' && A.alt > 0) hal('eslik'); A.sn = 0.001; A.snY = 0; A.bal = 0; } else if (e.faz === 'in') A.bal = 3.2; }); DV.on('yavruSes', function (e) { if (A.hal === 'davul' && e.tur === 'mee' && DVY.t < 0) { A.dinN = (A.dinN || 0) + 1; A.dinT = 0; A.dondu = 1; if (A.dinN > 1) { A.guldu = 1; ses('mirilti'); } else ses('hm'); } }); DV.on('meyveAt', function (e) { if (/^(kovala|saka|bekle|eslik)$/.test(A.hal)) A.meyve = { sure: e.sure }; });
      DV.on('carpma', function () { A.kusur = 4; }); DV.on('plakaRenk', function (e) { G.disPembe = kis(e.guc || 0, 0, 1); }); DV.on('hickirik', function (e) { if (A.hal !== 'yok') A.irk = 0.5 * (0.4 + (e.guc || 0.5)); });
    },
    guncelle: function (dt) {
      var o = D.oyuncu, dm = o.m - (A.fm === undefined ? o.m : A.fm); A.fm = o.m; if (dt <= 0) return; if (abs(dm) < 1.5) A.fv = yak(A.fv, Math.max(0, dm / dt), 6, dt);
      esyaCiz(dt); if (binekAktif()) { if (G.cizT !== D.t) binekCiz(dt); return; }
      if (DV.pencere && DV.pencere.acik || !(A.penT <= D.t)) A.penT = DV.pencere && DV.pencere.acik ? D.t : -9; /* yuvarlak pencere açıkken (ve kapanırken) görünüyor say: ışınlanmaz */
      A.gorunur = A.hal !== 'yok' && (D.t - A.penT < 1.2 || gorunurMu(T.x, T.y, T.z)); A.t += dt; A.altT += dt; if (A.kokB > 0) { A.kokB -= dt; if (D.an === 'karakum' || !D.eslik) A.kokB = 0; else if (A.hal === 'eslik' || A.hal === 'ye' && A.alt > 0) { A.kokB = 0; koklaBasla(1.45); } } varsay(); G.bosta = 0;
      if (A.plkBek && A.hal === 'yok' && D.basladi && D.an === 'egrelti3') { A.plkT += dt; if (A.plkT > 4 && o.m > 56) { A.plkBek = false; plakaBasla(null); } }
      if (A.hal === 'kovala' || A.hal === 'saka' || A.hal === 'ye' || A.hal === 'bekle' || A.hal === 'kay') rayGuncelle(o); HAL[A.hal](dt, o); if (A.hal === 'kovala' && D.an === 'karakum') hal('kay');
      if (A.irk > 0) { A.irk -= dt; H.kal += 0.12; H.titre = Math.max(H.titre, 0.35); } /* yanardağ hık deyince o da irkilir */
      ortak(dt); govde(dt); golgeCiz(dt); yaz(o, dt);
    }
  });
  DV.stego = { hazir: false, dagYuzM: dagYuzM, yanakYer: yanakYer, basamak: basamak, get sirtYol() { return A.hal === 'kopru' ? sirtHesap() : null; }, get grup() { return G.grup; }, sirt: sirt, boyunYer: boyunYer, sirtY: sirtY, kuyrukUcu: kuyrukUcu, plaka: function (i, v) { var p = PL[kis(i, 0, PL.length - 1)]; return p ? v.setFromMatrixPosition(p.k.matrixWorld) : v.set(T.x, T.y + 2.6, T.z); }, klip: function (ad, s) { return ad ? oyna(ad, s) : birak(); }, binekCiz: binekCiz, saka: function (ad) { if (ad === 'dal') A.dl = dalBul(); if (ad === 'fiskiye') { A.gz = gayzerBul(); for (var i_ = 0; !A.gz && i_ < GAY.length; i_++) if (GAY[i_].m > T.m + 5) A.gz = GAY[i_]; if (!A.gz) return; } sakaGir(ad); }, kap: function () { kapBasla(D.oyuncu); }, S: S, H: H, bacak: bacak };
  DV.trex = {
    goz: function (v) { return kem('goz_R', v, 1.6, 3.2); }, burun: burun, bas: function (v) { return kem('bas', v, 1.4, 3); }, agiz: agiz, govde: function (v) { return v.set(T.x, T.y + 1.6, T.z); }, sirt: sirt, sirtQ: sirtQ, kemik: function (ad) { return G.kemik[ad]; }, kemikYer: null, kemikP: null, parmak: DOK, yerlestir: yerlestir, rayX: rayX, rayYon: rayYon, A: A, G: G, hal: hal, CS: { ce: 0, yan: 1, a: 1, n: 1, s: 1, m: 1, b: 1, g: 0, f: 0 }
  };
})();
