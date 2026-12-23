"""Hareket motoru (yalnız numpy). Eksenler three.js: +X sol, +Y yukarı, +Z ileri.
Açılar derece: p = burun yukarı (+), y = sola dönüş (+), r = sol yan yukarı (+). Her şey (T,) ya da (T,3) dizidir."""
import json, struct, base64, numpy as np
RAD = np.pi / 180

# ---------- küçük matematik ----------
def _m(a, b, c, d, e, f, g, h, i): return np.stack([np.stack([a, b, c], -1), np.stack([d, e, f], -1), np.stack([g, h, i], -1)], -2)
def Rx(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return _m(o, z, z, z, c, -s, z, s, c)
def Ry(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return _m(c, z, s, z, o, z, -s, z, c)
def Rz(a): c, s, o, z = np.cos(a), np.sin(a), np.ones_like(a), np.zeros_like(a); return _m(c, -s, z, s, c, z, z, z, o)
def E(p, y, r): return Ry(y * RAD) @ Rx(-p * RAD) @ Rz(r * RAD)
def mv(M, v): return np.einsum("...ij,...j->...i", M, v)
def T(M): return np.swapaxes(M, -1, -2)
def birim(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)
def q2m(q):
    x, y, z, w = [q[..., i] for i in range(4)]
    return _m(1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y))
def m2q(M):
    K = np.empty(M.shape[:-2] + (4, 4)); m = lambda i, j: M[..., i, j]
    K[..., 0, 0] = m(0, 0) - m(1, 1) - m(2, 2); K[..., 1, 1] = m(1, 1) - m(0, 0) - m(2, 2); K[..., 2, 2] = m(2, 2) - m(0, 0) - m(1, 1); K[..., 3, 3] = m(0, 0) + m(1, 1) + m(2, 2)
    K[..., 0, 1] = K[..., 1, 0] = m(1, 0) + m(0, 1); K[..., 0, 2] = K[..., 2, 0] = m(2, 0) + m(0, 2); K[..., 1, 2] = K[..., 2, 1] = m(2, 1) + m(1, 2)
    K[..., 0, 3] = K[..., 3, 0] = m(2, 1) - m(1, 2); K[..., 1, 3] = K[..., 3, 1] = m(0, 2) - m(2, 0); K[..., 2, 3] = K[..., 3, 2] = m(1, 0) - m(0, 1)
    q = np.linalg.eigh(K)[1][..., -1].copy()
    if q[0, 3] < 0: q[0] *= -1
    for i in range(1, len(q)):
        if q[i] @ q[i - 1] < 0: q[i] *= -1
    return q

# ---------- eğriler ----------
def egri(t, k, dongu=None):
    """[(zaman, değer), ...] anahtarlarından taşmasız yumuşak eğri (PCHIP). dongu=T verilirse periyodik."""
    x = np.array([a[0] for a in k], float); v = np.array([a[1] for a in k], float); t = np.asarray(t, float)
    if len(x) == 1: return np.full(t.shape, v[0])
    if dongu:
        if x[-1] - x[0] >= dongu - 1e-6: x, v = x[:-1], v[:-1]
        x = np.concatenate([x - dongu, x, x + dongu]); v = np.tile(v, 3); t = np.mod(t, dongu)
    h = np.diff(x); d = np.diff(v) / h; m = np.zeros_like(v)
    for i in range(1, len(x) - 1):
        if d[i - 1] * d[i] > 0: w1 = 2 * h[i] + h[i - 1]; w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    tt = np.clip(t, x[0], x[-1]); i = np.clip(np.searchsorted(x, tt, side="right") - 1, 0, len(h) - 1); s = (tt - x[i]) / h[i]
    return v[i] * (2 * s**3 - 3 * s**2 + 1) + h[i] * m[i] * (s**3 - 2 * s**2 + s) + v[i + 1] * (-2 * s**3 + 3 * s**2) + h[i] * m[i + 1] * (s**3 - s**2)
def yumusa(x, sn, dt, dongu=False):
    """Gauss yumuşatma, sn = yarıçap (saniye)."""
    s = sn / dt; n = int(np.ceil(3 * s)); g = np.exp(-0.5 * (np.arange(-n, n + 1) / s) ** 2); g /= g.sum()
    if dongu: b = x[:-1]; y = np.array([np.sum(g * b[np.arange(i - n, i + n + 1) % len(b)]) for i in range(len(b))]); return np.append(y, y[0])
    return np.convolve(np.pad(x, n, mode="edge"), g, "valid")
def yay(x, f, z, dt, dongu=False):
    """İkinci dereceden takip (ağır, gecikmeli). f Hz, z sönüm."""
    alt = 8; w = 2 * np.pi * f; h = dt / alt; N = len(x) - 1
    tur = max(3, int(np.ceil(1.2 / (z * f * N * dt))) + 2) if dongu else 1
    y, v = (x[:-1].mean() if dongu else x[0]), 0.0; out = np.empty(N + 1)
    for k in range(tur):
        out[0] = y
        for i in range(N):
            for j in range(alt):
                a = x[i] + (x[i + 1] - x[i]) * (j + 0.5) / alt
                v += h * (w * w * (a - y) - 2 * z * w * v); y += h * v
            out[i + 1] = y
    if dongu: out[-1] = out[0]
    return out
def yuzey(s): s = np.clip(s, 0, 1); return s * s * s * (s * (s * 6 - 15) + 10)

# ---------- iskelet ----------
class Iskelet:
    def __init__(s, glb):
        d = open(glb, "rb").read(); n = struct.unpack("<I", d[12:16])[0]; s.gltf = json.loads(d[20:20 + n]); N = s.gltf["nodes"]
        s.dugum = {x["name"]: i for i, x in enumerate(N)}; s.ad = []; s.ust = {}; s.G0 = {}; s.p0 = {}; s.q0 = {}; s.t0 = {}
        def gez(i, G, p, u):
            x = N[i]; q = np.array(x.get("rotation", [0, 0, 0, 1])); q = q / np.linalg.norm(q); t = np.array(x.get("translation", [0, 0, 0]), float); g = G @ q2m(q); pp = p + G @ t; a = x["name"]
            if a != "iskelet": s.ad.append(a); s.ust[a] = u; s.G0[a] = g; s.p0[a] = pp; s.q0[a] = q; s.t0[a] = t
            else: s.kokG = g; a = None
            for c in x.get("children", []): gez(c, g, pp, a)
        gez(s.dugum["iskelet"], np.eye(3), np.zeros(3), None)
KUYRUK = ["kuyruk%d" % i for i in range(1, 7)]
BURUN = np.array([0, .02, 1.6]); KAPAK = 70.0; KAPAK_EKSEN = (.6, 0, -.8); GOZ_M = (.30, 4.98, 4.15)
class Poz:
    """Bir klip. e[kemik] = [p,y,r] yerel derece; glob[kemik] = dünya dönüşü (yerel yerine); ofs = kayma (üstün ekseninde); olc = ölçek."""
    def __init__(s, isk, sure, n, dongu):
        s.i = isk; s.sure = sure; s.n = n; s.dongu = dongu; s.dt = sure / n; s.t = np.linspace(0, sure, n + 1); s.z = np.zeros(n + 1); s.e = {b: [s.z.copy(), s.z.copy(), s.z.copy()] for b in isk.ad}; s.glob = {}; s.lok = {}; s.ofs = {}; s.olc = {}; s.lam = 1.2e-5; s.uyari = []; s.diz = {}
    def k(s, *a): return egri(s.t, a, s.sure if s.dongu else None)
    def sin(s, kat=1, faz=0.0): return np.sin(2 * np.pi * (kat * s.t / s.sure + faz))
    def yay(s, x, f, z=0.6): return yay(x, f, z, s.dt, s.dongu)
    def yum(s, x, sn): return yumusa(x, sn, s.dt, s.dongu)
    def ekle(s, b, p=0, y=0, r=0): e = s.e[b]; e[0] = e[0] + p; e[1] = e[1] + y; e[2] = e[2] + r
    def fk(s, yalniz=None):
        R, P = {}, {}
        for b in s.i.ad:
            if yalniz and b not in yalniz: continue
            u = s.i.ust[b]
            Ru = R[u] if u else np.broadcast_to(np.eye(3), (s.n + 1, 3, 3)); d = s.i.p0[b] - (s.i.p0[u] if u else 0)
            if b in s.ofs: d = d + s.ofs[b]
            P[b] = (P[u] if u else 0) + mv(Ru, np.broadcast_to(d, (s.n + 1, 3)))
            R[b] = s.glob[b] if b in s.glob else Ru @ (s.lok[b] if b in s.lok else E(*s.e[b]))
        return R, P
    # --- boyun: baş kemiğini hedef noktaya götür (omurgaya dağıtarak) ---
    def boyun_ik(s, hedef, w=dict(govde1=.35, govde2=.6, boyun1=1.0, boyun2=1.0), tur=14):
        zincir = ["kok", "kalca", "govde1", "govde2", "boyun1", "boyun2", "bas"]; par = [(b, a, w[b]) for b in w for a in (0, 1)]
        taban = {(b, a): s.e[b][a].copy() for b, a, _ in par}
        for _ in range(tur):
            P0 = s.fk(zincir)[1]["bas"]; J = []
            for b, a, g in par:
                s.e[b][a] = s.e[b][a] + .5; J.append((s.fk(zincir)[1]["bas"] - P0) / .5 * g); s.e[b][a] = s.e[b][a] - .5
            J = np.stack(J, -1); x0 = np.stack([(s.e[b][a] - taban[b, a]) / g for b, a, g in par], -1); r = hedef - P0 + mv(J, x0)
            A = J @ T(J) + s.lam * np.eye(3); x = mv(T(J), np.linalg.solve(A, r[..., None])[..., 0])
            for j, (b, a, g) in enumerate(par): s.e[b][a] = taban[b, a] + g * (x0[:, j] + np.clip(x[:, j] - x0[:, j], -12, 12))
        for b, a, g in par: s.e[b][a] = s.yum(s.e[b][a], .035)
        s.ik_hata = np.linalg.norm(hedef - s.fk(zincir)[1]["bas"], axis=-1).max()
    def bas_hedef(s, burun, p, y, r):
        """Burun ucunun dünya yeri + başın dünya açısı → omurga çözümü."""
        G = E(p, y, r); s.glob["bas"] = G; s.boyun_ik(burun - mv(G, np.broadcast_to(BURUN, burun.shape)))
    # --- bacak: ayak kökü M, tarak eğimi tau (derece, kalça çizgisine göre), düzlem yönü ---
    def bacak(s, yan, M, Rf, loc, tau, duzlem, bos=0):
        dip = ayak_dip(M, Rf, loc); M = M + np.stack([s.z, np.maximum(0, bos - dip), s.z], -1); s.kaldir = max(getattr(s, "kaldir", 0), -dip.min()); s.e["parmak_" + yan][0] = s.z + loc   # havadaki ayağın en alçak noktası yerden en az `bos` yukarıda
        i = s.i; R, P = s.fk(["kok", "kalca", "uyluk_" + yan]); H = P["uyluk_" + yan]; a, b, c, d = [i.p0[x + "_" + yan] for x in ("uyluk", "baldir", "tarak", "ayak")]
        L1, L2, L3 = np.linalg.norm(b - a), np.linalg.norm(c - b), np.linalg.norm(d - c)
        f = np.stack([np.sin(duzlem * RAD), s.z, np.cos(duzlem * RAD)], -1); u = birim(H - M - f * np.sum((H - M) * f, -1, keepdims=True))  # düzlem içi 'yukarı'
        hm = H - M; aci = np.arctan2(np.sum(hm * f, -1), np.sum(hm * u, -1))   # kalça çizgisinin öne eğimi
        al = aci - tau * RAD; A = M + L3 * (np.sin(al)[:, None] * f + np.cos(al)[:, None] * u)
        ha = A - H; D = np.linalg.norm(ha, axis=-1); en = (L1 + L2) * .985
        if D.max() > en: s.uyari.append("%s bacak uzanamadi: %.2f/%.2f t=%.2f" % (yan, D.max(), L1 + L2, s.t[D.argmax()]))
        Dk = np.clip(D, abs(L1 - L2) + .05, en); e = ha / D[:, None]; o = birim(f - e * np.sum(f * e, -1, keepdims=True))
        cs = (L1 * L1 + Dk * Dk - L2 * L2) / (2 * L1 * Dk); sn = np.sqrt(1 - cs * cs); K = H + L1 * (cs[:, None] * e + sn[:, None] * o)
        nrm = np.cross(u, f); s.diz[yan] = np.degrees(np.arccos(np.clip(np.sum(birim(H - K) * birim(A - K), -1), -1, 1)))
        def yon(b0, b1, d1):
            def cer(v, n): v = birim(v); x = birim(n - v * np.sum(n * v, -1, keepdims=True)); return np.stack([x, v, np.cross(x, v)], -1)
            return cer(d1, nrm) @ np.linalg.inv(cer((b1 - b0)[None], np.array([[1., 0, 0]])))
        for ad, r in (("uyluk", yon(a, b, K - H)), ("baldir", yon(b, c, A - K)), ("tarak", yon(c, d, M - A)), ("ayak", Rf)): s.glob[ad + "_" + yan] = r
    # --- kuyruk: kalçayı gecikmeli izleyen zincir ---
    def kuyruk(s, y=0, p=0, kalca_y=None, f=(2.4, 1.5), z=.55, yk=1.0, pk=.8, dagil=None, vk=1.6):
        """y,p: kuyruğa istenen toplam sapma (derece; p + = uç yukarı, y + = uç sağa), segmentlere yayılır. Kalça dönüşü ve düşey hız gecikerek izlenir."""
        ky, kp = s.e["kalca"][1], -s.e["kalca"][0]; Y, Q = ky * yk, kp * pk; v = -np.gradient(kalca_y, s.dt) if kalca_y is not None else s.z
        if s.dongu and kalca_y is not None: g = np.gradient(np.concatenate([kalca_y[-3:-1], kalca_y, kalca_y[1:3]]), s.dt); v = -g[2:-2]
        by, bp = ky, kp
        for i, b in enumerate(KUYRUK):
            fi = f[0] + (f[1] - f[0]) * i / 5; w = dagil[i] if dagil else 1 / 6
            Y = s.yay(Y + y * w, fi, z); Q = s.yay(Q + p * w + v * vk, fi, z)
            lim = lambda v, L=21.0: L * np.tanh(v / L); s.e[b] = [-lim(Q - bp), lim(Y - by), s.z - (s.e["kalca"][2] * .5 if i == 0 else 0)]; by, bp = Y, Q
    # --- ufak parçalar ---
    def goz_kapak(s, c, sag=None):
        """0 açık, 1 tam kapalı (70°). Göz merkezi çevresinde, eğik eksende döner (trex_beden ile anlaşma)."""
        x, y, z = KAPAK_EKSEN; K_ = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); ay = np.diag([-1., 1, 1])
        for yan, cc in (("L", c), ("R", c if sag is None else sag)):
            a = np.clip(s.z + cc, -.08, 1) * KAPAK * RAD; R = np.eye(3) + np.sin(a)[:, None, None] * K_ + (1 - np.cos(a))[:, None, None] * (K_ @ K_); g = np.array(GOZ_M)
            if yan == "R": R = ay @ R @ ay; g = ay @ g
            b = "kapak_" + yan; d = s.i.p0[b] - g; s.lok[b] = R; s.ofs[b] = mv(R, np.broadcast_to(d, (s.n + 1, 3))) - d
    def bakis(s, y=0, p=0):
        for k in "LR": s.e["goz_" + k][0] = s.z + p; s.e["goz_" + k][1] = s.z + y
    def cene(s, a):
        s.e["cene"][0] = s.z - a
        if "dil" in s.e:   # ağız açıkken dil kımıldar
            ac = np.clip((np.asarray(a, float) - 6) / 24, 0, 1) + s.z; k = 2 if s.dongu else max(1, round(2 * s.sure))
            s.e["dil"][0] = 6 * ac * (1 + .6 * np.sin(2 * np.pi * k * s.t / s.sure)); s.e["dil"][1] = 4 * ac * np.sin(2 * np.pi * s.t / s.sure)
    def burun(s, g, p=0, y=0): g = s.z + g; s.olc["burun"] = np.stack([1 + .25 * g, 1 + .12 * g, 1 + .18 * g], -1); s.ekle("burun", p=p, y=y)
    def nefes(s, n):
        """n 0..1: göğüs-karın dolumu. boyun_ik'ten ÖNCE çağır."""
        n = s.z + n
        s.olc["karin"] = np.stack([1 + .055 * n, 1 + .01 * n, 1 + .05 * n], -1); s.ekle("govde1", p=.9 * n); s.ekle("govde2", p=.7 * n); s.ekle("boyun1", p=-1.0 * n); s.ekle("boyun2", p=-.6 * n)
    def salla(s, ust_y, ust_x=None, g=1.0):
        """Karın ve gerdan: gövdenin düşey/yan hareketine göre geç kalan yumuşak doku."""
        a = s.yay(ust_y, 2.6, .28) - ust_y; b = (s.yay(ust_x, 2.2, .3) - ust_x) if ust_x is not None else s.z
        s.ofs["karin"] = np.stack([.06 * np.tanh(b * 8) * g, .08 * np.tanh(a * 7) * g, s.z], -1); a2 = s.yay(ust_y, 3.1, .22) - ust_y
        s.ekle("gerdan", p=14 * np.tanh(a2 * 6.4) * g, r=12 * np.tanh(b * 6.6) * g)
    def kollar(s, ust_y, p=0, ac=0, kiv=0, g=1.0):
        a = s.yay(ust_y, 3.4, .3) - ust_y
        for y, i in (("L", 1), ("R", -1)):
            s.ekle("kol_" + y, p=10 * np.tanh(a * 7) * g + p, r=i * (s.z + ac)); s.ekle("onkol_" + y, p=12 * np.tanh(a * 7.5) * g + kiv); s.ekle("el_" + y, p=14 * np.tanh(a * 8) * g + np.asarray(kiv) * .8)

# ---------- ayak ----------
TABAN = .22; EK_Z = .40; EK_Y = .10; UC = .60; OKCE = -.10; BUK = 46.0   # parmak eklemi ayak kökünden .40 ileride, yerden .10 yukarıda; pençe ucu eklemden .60 ileride; BUK = parmakların yerde düz kalabildiği en büyük bükülme
def parmak_dunya(a):
    """Topuk kalkarken (a<0) parmaklar düz kalır; bükülme BUK'u geçince pençe ucundan kopar. Parmağın dünya eğimi (derece)."""
    return -4.0 * np.logaddexp(0, (-a - BUK) / 4.0) + 4.0 * np.logaddexp(0, -BUK / 4.0)
def ayak_kok(ref, yon, a):
    """Yerdeki ref noktası + yön + ayak açısı (a>0 parmak yukarı: ökçeden; a<0 topuk yukarı: parmak ekleminden, sonra pençe ucundan döner) → (M, Rf, parmağın yerel açısı)."""
    a = np.asarray(a, float); Y = Ry(yon * RAD); Rf = Y @ Rx(-a * RAD); z = np.zeros_like(a); v = lambda y, zz: np.stack([z, z + y, z + zz], -1); tp = np.where(a < 0, parmak_dunya(a), 0); Rp = Y @ Rx(-tp * RAD)
    M_it = ref + mv(Y, v(0, EK_Z + UC)) + mv(Rp, v(EK_Y, -UC)) + mv(Rf, v(TABAN - EK_Y, -EK_Z)); M_bas = ref + mv(Y, v(0, OKCE)) + mv(Rf, v(TABAN, -OKCE))
    return np.where((a < 0)[:, None], M_it, M_bas), Rf, np.where(a < 0, tp - a, .35 * a)
def ayak_dip(M, Rf, loc, uc=True):
    """Ayağın en alçak noktasının yüksekliği (ökçe, eklem altı, pençe ucu)."""
    z = np.zeros(len(M)); v = lambda y, zz: np.stack([z, z + y, z + zz], -1); J = M + mv(Rf, v(EK_Y - TABAN, EK_Z)); Rp = Rf @ Rx(-loc * RAD)
    return np.minimum.reduce([(M + mv(Rf, v(-TABAN, OKCE)))[:, 1], (J + mv(Rf, v(-EK_Y, 0)))[:, 1], (J + mv(Rp, v(-EK_Y, UC)))[:, 1]])

# ---------- dosya yaz ----------
def glb_yaz(isk, klipler, yol, js=None, ad="trex_klip"):
    g = json.loads(json.dumps(isk.gltf)); g.pop("skins", None); g["accessors"] = []; g["bufferViews"] = []; g["animations"] = []; buf = bytearray(); gomulu = {}
    for x in g["nodes"]: x.pop("skin", None)
    def acc(arr, tip, ct, norm=False, mm=False):
        h = (arr.tobytes(), tip)
        if h in gomulu: return gomulu[h]
        while len(buf) % 4: buf.append(0)
        g["bufferViews"].append(dict(buffer=0, byteOffset=len(buf), byteLength=arr.nbytes)); buf.extend(arr.tobytes()); a = dict(bufferView=len(g["bufferViews"]) - 1, componentType=ct, count=len(arr), type=tip)
        if norm: a["normalized"] = True
        if mm: a["min"] = [float(arr.min())]; a["max"] = [float(arr.max())]
        g["accessors"].append(a); gomulu[h] = len(g["accessors"]) - 1; return gomulu[h]
    for kad, s in klipler.items():
        R, _ = s.fk(); an = dict(name=kad, channels=[], samplers=[]); zam = acc(s.t.astype("<f4"), "SCALAR", 5126, mm=True); iki = acc(np.array([0, s.sure], "<f4"), "SCALAR", 5126, mm=True)
        def kanal(b, yolu, v, dinlen, tol):
            if np.abs(v - v[0]).max() < tol:
                if np.abs(v[0] - dinlen).max() < tol: return
                v = v[[0, 0]]; tz = iki
            else: tz = zam
            o = acc(np.round(np.clip(v, -1, 1) * 32767).astype("<i2"), "VEC4", 5122, True) if yolu == "rotation" else acc(v.astype("<f4"), "VEC3", 5126)
            an["samplers"].append(dict(input=tz, output=o, interpolation="LINEAR")); an["channels"].append(dict(sampler=len(an["samplers"]) - 1, target=dict(node=isk.dugum[b], path=yolu)))
        for b in isk.ad:
            u = isk.ust[b]; Gb = R[b] @ isk.G0[b]; Gu = (R[u] @ isk.G0[u]) if u else np.broadcast_to(isk.kokG, Gb.shape); q = m2q(T(Gu) @ Gb); q0 = isk.q0[b]
            if s.dongu: q[-1] = q[0] if q[-1] @ q[0] > 0 else -q[0]
            kanal(b, "rotation", q, q0 if q[0] @ q0 > 0 else -q0, 2e-4)
            if b in s.ofs: kanal(b, "translation", isk.t0[b] + np.broadcast_to(s.ofs[b], (s.n + 1, 3)) @ (isk.G0[u] if u else isk.kokG), isk.t0[b], 5e-4)
            if b in s.olc: kanal(b, "scale", s.olc[b], np.ones(3), 5e-4)
        g["animations"].append(an)
    while len(buf) % 4: buf.append(0)
    g["buffers"] = [dict(byteLength=len(buf))]; j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    d = struct.pack("<III", 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(buf), 0x004E4942) + bytes(buf)
    open(yol, "wb").write(d)
    if js: open(js, "w", encoding="ascii", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{})["%s"]="%s";\n' % (ad, base64.b64encode(d).decode()))
    print("yazildi", len(klipler), "klip", round(len(d) * 4 / 3 / 1e6, 3), "MB")
