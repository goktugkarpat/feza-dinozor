"""Yavru T. rex'in biçimi, renkleri, kemik ağırlıkları (yalnız numpy). Eksen: three.js (+Y yukarı, +Z ileri, +X sol). Metre."""
import numpy as np
A = lambda *p: np.array(p, float)
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def elips(P, c, r):
    q = P - c; k0 = np.sqrt(((q / r) ** 2).sum(-1)) + 1e-9; k1 = np.sqrt(((q / (r * r)) ** 2).sum(-1)) + 1e-9
    return k0 * (k0 - 1) / k1
def koni(P, a, b, ra, rb):
    ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.sqrt(((P - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)

GOZ = A(.0515, .3665, .1765); GR = .0290; BAKIS = A(.62, .05, .78); BAKIS /= np.linalg.norm(BAKIS)
OL, OM = 1.14, A(0, .372, .115) # baş büyütme oranı ve merkezi (baş tanımları küçük ölçüde yazılı)
def bas_ic(P): return OM + (P - OM) / OL
def bas_dis(P): return OM + (P - OM) * OL
def egri(P): # gövdede aynı, başta küçük ölçüye çeviren yumuşak geçiş
    t = yum(.268, .300, P[..., 1] + .4 * (P[..., 2] - .13)) * yum(.03, .09, P[..., 2]); return OM + (P - OM) / (1 + (OL - 1) * t)[..., None]
def agiz_y(z, x): # dudak çizgisi: ucta duz, yanakta yukari kivrilan gulumseme
    return .3125 + .025 * yum(.214, .160, z) + .004 * yum(.235, .262, z)
def parcalar(P):
    """Kemik başına uzaklık (ağırlık için de kullanılır). P.x mutlak değer."""
    d = {}
    d["kalca"] = smin(koni(P, A(0, .200, -.040), A(0, .212, .02), .066, .070), elips(P, A(0, .184, .020), A(.076, .073, .082)), .03)
    d["govde"] = smin(koni(P, A(0, .212, .03), A(0, .243, .082), .071, .062), elips(P, A(0, .206, .068), A(.068, .068, .062)), .03)
    d["boyun"] = koni(P, A(0, .255, .084), A(0, .325, .120), .062, .058)
    d["kuyruk1"] = koni(P, A(0, .203, -.05), A(0, .190, -.14), .056, .035)
    d["kuyruk2"] = koni(P, A(0, .190, -.14), A(0, .190, -.22), .035, .020)
    d["kuyruk3"] = koni(P, A(0, .190, -.22), A(0, .202, -.295), .020, .009)
    d["uyluk_L"] = koni(P, A(.050, .172, -.008), A(.057, .112, .033), .046, .025)
    d["baldir_L"] = koni(P, A(.057, .110, .034), A(.056, .052, -.018), .0245, .0135)
    ay = koni(P, A(.056, .050, -.018), A(.056, .020, .026), .0130, .0135)
    for uc, r in ((A(.057, .0105, .071), .0098), (A(.036, .0095, .057), .0088), (A(.079, .0095, .054), .0088)):
        o = A(.056, .017, .024); orta = (o + uc) / 2 + A(0, .003, 0)
        ay = smin(ay, smin(koni(P, o, orta, .0125, r), koni(P, orta, uc, r * .92, r * .97), .004), .006)
    ay = smin(ay, koni(P, A(.050, .022, .005), A(.043, .010, -.012), .008, .006), .006)
    d["ayak_L"] = ay
    ko = smin(koni(P, A(.046, .214, .098), A(.067, .184, .098), .021, .0135), koni(P, A(.067, .184, .098), A(.059, .166, .126), .0125, .0088), .006)
    ko = smin(ko, koni(P, A(.059, .167, .124), A(.052, .157, .143), .0068, .0050), .004); ko = smin(ko, koni(P, A(.059, .167, .124), A(.066, .158, .143), .0068, .0050), .004)
    d["kol_L"] = ko
    return d
PENCE = [ # uc pence: (taban, uç, r)
    (A(.057, .0125, .075), A(.057, .004, .091), .0062), (A(.0350, .0115, .061), A(.0315, .004, .076), .0056), (A(.0805, .0115, .058), A(.0855, .004, .072), .0056),
    (A(.052, .1565, .144), A(.050, .1475, .152), .0036), (A(.066, .1575, .144), A(.0665, .1485, .152), .0036), (A(.0425, .010, -.013), A(.039, .004, -.021), .0040)]
def kafa(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]
    k = elips(P, A(0, .3700, .146), A(.0820, .0680, .0720))
    k = smin(k, elips(P, A(0, .343, .203), A(.0455, .0350, .0540)), .038)          # burun ustu
    k = smin(k, elips(P, A(0, .3535, .2465), A(.0265, .0195, .0165)), .024)         # burun ucu
    k = smin(k, elips(P, A(.047, .3345, .156), A(.036, .034, .042)), .028)        # yanak
    k = smin(k, koni(P, A(.030, .4085, .186), A(.068, .4000, .160), .0085, .0075), .016) # kas: ic ucu yukarida, masum
    k = smin(k, elips(P, A(0, .3035, .188), A(.0410, .0220, .0580)), .014)         # alt cene
    k = smax(k, -elips(P, A(.0130, .3630, .2620), A(.0036, .0026, .0050)), .003)   # burun deligi
    return k
def agiz(P):
    """Ağız boşluğu (içi negatif). İnce dudak yarığı + içeride daha geniş boşluk + dil."""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; ym = agiz_y(z, x)
    yarik = np.maximum(np.abs(y - ym) - .0011, .164 - z)
    ic = elips(P, A(0, .314, .194), A(.032, .0085, .050))
    b = np.minimum(yarik, ic); dil = elips(P, A(0, .3055, .197), A(.020, .0062, .042)); return np.maximum(b, -dil)
def goz_acik(P):
    q = P - GOZ; r = np.sqrt((q ** 2).sum(-1)) + 1e-9; aci = np.arccos(np.clip((q @ BAKIS) / r, -1, 1))
    return smax(r * np.sin(np.clip(aci - np.radians(60), -1.4, 1.4)), .90 * GR - r, .002)
def sdf(P, agizli=True):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); d = parcalar(P)
    g = smin(smin(d["kalca"], d["govde"], .035), d["boyun"], .035)
    t = smin(smin(d["kuyruk1"], d["kuyruk2"], .012), d["kuyruk3"], .01); g = smin(g, t, .025)
    b = smin(smin(d["uyluk_L"], d["baldir_L"], .010), d["ayak_L"], .008); g = smin(g, b, .022)
    g = smin(g, d["kol_L"], .012)
    Q = bas_ic(P); k = kafa(Q); q = np.sqrt(((Q - GOZ) ** 2).sum(-1)); k = smin(k, q - GR * 1.10, .010) * OL
    g = smin(g, k, .022)
    for a, u, r in PENCE: g = np.minimum(g, koni(P, a, u, r, .0009))
    g = smax(g, -goz_acik(Q) * OL, .0025)
    if agizli: g = smax(g, -agiz(Q) * OL, .0012)
    return g
def normal(P, e=.0008, f=sdf):
    n = np.stack([f(P + v) - f(P - v) for v in np.eye(3) * e], -1); return n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12)

# --- gürültü
def hsh(i, j, k, s=0): h = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 974711) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffff) / 65535.
def gur(P, f, s=0):
    q = P * f; i = np.floor(q).astype(np.int64); t = q - i; t = t * t * (3 - 2 * t); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                o = o + hsh(i[..., 0] + a, i[..., 1] + b, i[..., 2] + c, s) * (t[..., 0] if a else 1 - t[..., 0]) * (t[..., 1] if b else 1 - t[..., 1]) * (t[..., 2] if c else 1 - t[..., 2])
    return o
def hucre(P, f, s=0): # Worley: (F1, F2)
    q = P * f; i = np.floor(q).astype(np.int64); F1 = np.full(P.shape[:-1], 9.); F2 = F1.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                j = i + np.array([a, b, c]); h = np.stack([hsh(j[..., 0], j[..., 1], j[..., 2], s + n) for n in (1, 2, 3)], -1); d = np.sqrt(((j + h - q) ** 2).sum(-1)); F2 = np.minimum(F2, np.maximum(F1, d)); F1 = np.minimum(F1, d)
    return F1, F2

# --- bölge ve tüy
def bolge(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); d = parcalar(P); PG = P; P = egri(P); x, y, z = P[..., 0], P[..., 1], P[..., 2]; r = {}
    r["ayak"] = yum(.070, .050, y) * yum(.03, .045, x)
    r["burun"] = yum(.205, .238, z + .3 * np.clip(y - .35, -.03, .03)) * yum(.27, .29, y)
    r["pence"] = np.zeros(x.shape)
    for a, u, rr in PENCE: r["pence"] = np.maximum(r["pence"], yum(.0018, .0002, koni(PG, a, u, rr, .0009)))
    r["el"] = yum(.176, .160, y) * yum(.118, .13, z) * yum(.04, .046, x) * yum(.2, .19, y) * yum(.02, .005, d["kol_L"])
    r["goz"] = np.sqrt(((P - GOZ) ** 2).sum(-1)) / GR
    ic = np.maximum(-(np.minimum(np.abs(y - agiz_y(z, x)) - .0011, elips(P, A(0, .314, .194), A(.032, .0085, .050)))), 0)
    kabuk = -kafa(P); r["agiz"] = yum(.0012, .003, kabuk) * yum(.164, .170, z) * yum(.013, .009, np.abs(y - .3125)); return r
def tuy_yon(P, N):
    P = egri(P)
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; ax = np.abs(x)
    g = np.stack([0 * x, 0 * x - .45, 0 * x - 1.], -1); bas = yum(.285, .315, y + .4 * (z - .13)); bk = yum(.13, .08, y) * yum(.02, .04, ax)
    kf = P - A(0, .345, .255); kf = kf / (np.linalg.norm(kf, axis=-1, keepdims=True) + 1e-9); kf = kf + np.stack([0 * x, .05 - .2 * yum(.36, .32, y), 0 * x - .25], -1)
    a = np.stack([0 * x, 0 * x - 1., 0 * x - .35], -1)
    v = g * (1 - bas)[..., None] + kf * bas[..., None]; v = v * (1 - bk)[..., None] + a * bk[..., None]
    v = v - N * (v * N).sum(-1, keepdims=True); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def tuy_boy(P):
    r = bolge(P); P = egri(P); ax, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]
    L = .0285 + 0 * y
    L = L + .010 * yum(-.05, -.25, z)                                             # kuyruk
    kafada = yum(.30, .325, y + .3 * (z - .13)); tepe = kafada * yum(.395, .42, y) * yum(.20, .15, z)
    L = L * (1 - kafada) + kafada * (.0150 + .020 * tepe + .009 * yum(.17, .11, z))
    L = L * (1 - yum(.185, .225, z) * kafada * .70)
    L = L * (1 - .60 * yum(.13, .08, y))
    L = L * (1 - r["burun"]) * (1 - r["ayak"]) * (1 - r["el"]) * (1 - r["agiz"]) * yum(1.16, 1.5, r["goz"]); L[(y < .30) & (z > .12) & (y > .27)] *= .8
    L = L * np.where(z > .150, yum(.004, .011, np.abs(y - agiz_y(z, ax))), 1)                 # dudak kenarı açık kalsın
    return np.where(r["pence"] > .1, 0, L)

# --- renk (sRGB 0..1)
def hx(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255.
RENK = dict(sirt=hx("a8743e"), yan=hx("e6bd83"), karin=hx("f5e5c4"), bant=hx("754a28"), kiremit=hx("c24a28"), ayak=hx("bd9566"), pence=hx("43322a"), agiz=hx("d98078"), agizkoyu=hx("8c3f3d"), burun=hx("e0b080"), goz=hx("4a3122"))
def karis(a, b, t): return a + (b - a) * t[..., None]
def renk(P, N, ince=True):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); PG = P; r = bolge(P); P = egri(P); x, y, z = P[..., 0], P[..., 1], P[..., 2]
    kafada = yum(.285, .315, y + .4 * (z - .13))
    omur = np.interp(z, [-.3, -.22, -.14, -.03, .05, .1], [.202, .19, .19, .205, .215, .24]); h = (y - omur) / np.interp(z, [-.3, -.14, -.03, .1], [.012, .036, .066, .06])
    h = h * (1 - kafada) + kafada * ((y - .392 - .10 * np.maximum(z - .19, 0)) / .045); bacak = yum(.022, .0, parcalar(PG)["uyluk_L"]) * yum(.03, .05, x) * (1 - kafada); h = h * (1 - bacak) + bacak * (.0 + .9 * (y - .14) / .06)
    n1 = gur(P, 38, 1) - .5; n2 = gur(P, 95, 2) - .5; h = h - 1.3 * yum(-.1, .7, N[..., 2]) * yum(.03, .08, z) * (1 - kafada); h = h + (n1 * .45 + n2 * .2) * (1 if ince else .35)
    c = karis(np.broadcast_to(RENK["karin"], P.shape), RENK["yan"], yum(-.65, .05, h)); c = karis(c, RENK["sirt"], yum(.25, 1.0, h) * .92)
    b = yum(.30, .75, np.sin((z + .015 * n1) * 98 + 1.2 + 6 * np.clip(h, -1, 1) * .12)) * yum(.10, .7, h) * (1 - kafada) * yum(.10, .06, z); c = karis(c, RENK["bant"], b * (.75 if ince else .55))
    kol = yum(.010, .002, parcalar(PG)['kol_L']) * yum(.040, .050, x); bk = np.maximum(yum(.13, .10, y) * yum(.03, .045, x), kol); c = karis(c, RENK["yan"], bk * .75)
    # yüz: açık yanak ve çene, koyu tepe çizgisi, göz çevresi, kiremit kaş
    c = karis(c, RENK["karin"], kafada * yum(.350, .322, y) * .9); c = karis(c, RENK["burun"], r["burun"] * yum(.325, .345, y) * .75)
    c = karis(c, RENK["bant"], kafada * yum(.020, .006, x + .004 * n2) * yum(.25, .20, z) * yum(.38, .40, y) * .6)
    c = karis(c, RENK["karin"], yum(1.75, 1.35, r["goz"]) * yum(.372, .350, y) * .55)
    c = karis(c, RENK["goz"], yum(1.30, 1.10, r["goz"]) * .9)
    kas = elips(P, A(.047, .4090, .176), A(.0155, .010, .019)) + .004 * n2; c = karis(c, RENK["kiremit"], yum(.0022, -.0022, kas) * .95)
    f1, f2 = hucre(P, 210, 5) if ince else (0 * x, 0 * x + 1); pul = yum(.02, .22, f2 - f1)
    a = karis(RENK["ayak"] * .72 + 0 * P, RENK["ayak"] * 1.06, pul); c = karis(c, a, np.maximum(r["ayak"], r["el"]))
    c = karis(c, c * .90, r["burun"] * (1 - pul)); c = karis(c, RENK["bant"] * .45, yum(.0050, .002, np.sqrt((x - .0130) ** 2 + (y - .3630) ** 2) + 9 * np.maximum(.246 - z, 0)))
    c = karis(c, RENK["karin"] * 1.05, yum(.0050, .0028, np.sqrt(x ** 2 + (y - .3705) ** 2 + (z - .259) ** 2)))   # yumurta dişi
    c = karis(c, RENK["pence"], r["pence"]); ag = karis(RENK["agiz"] + 0 * P, RENK["agizkoyu"], yum(.210, .175, z)); c = karis(c, ag, r["agiz"])
    if ince:
        d = tuy_yon(PG, N); s = np.cross(N, d); q = np.stack([(P * s).sum(-1) * 5, (P * d).sum(-1), (P * N).sum(-1) * .5], -1); t = gur(q, 95, 7) * .6 + gur(q, 170, 8) * .4 - .5
        tl = yum(0, .008, tuy_boy(PG)); c = c * (1 + (t * .55 * tl)[..., None]) * (1 + .10 * n2)[..., None]
    return np.clip(c, 0, 1)
KEMIK = ["kok", "kalca", "govde", "boyun", "bas", "cene", "kapak_L", "kapak_R", "kuyruk1", "kuyruk2", "kuyruk3", "uyluk_L", "uyluk_R", "baldir_L", "baldir_R", "ayak_L", "ayak_R", "kol_L", "kol_R"]
def agirlik(P):
    """(n, len(KEMIK)) – x işaretine göre L/R."""
    Q = P.copy(); Q[:, 0] = np.abs(Q[:, 0]); d = parcalar(Q); x, y, z = Q.T; W = np.zeros((len(P), len(KEMIK))); sol = P[:, 0] >= 0
    H = dict(kalca=.016, govde=.016, boyun=.014, kuyruk1=.012, kuyruk2=.009, kuyruk3=.007, uyluk_L=.009, baldir_L=.006, ayak_L=.005, kol_L=.006)
    for k, dd in d.items():
        w = np.exp(-np.maximum(dd, -.012) / H[k])
        if k == "kalca": w = w * yum(.075, .0, z) ; w = np.maximum(w, 1e-6)
        if k == "govde": w = w * yum(-.03, .05, z)
        if k == "kuyruk1": w = w * yum(-.035, -.10, z)
        if k == "kuyruk2": w = w * yum(-.12, -.165, z)
        if k == "kuyruk3": w = w * yum(-.20, -.245, z)
        if k.endswith("_L"):
            w = w * yum(.012, .034, x)
            if k == "kol_L": w = w * yum(.040, .054, x) * yum(.05, .07, z)
            for s, m in (("_L", sol), ("_R", ~sol)): W[m, KEMIK.index(k[:-2] + s)] = w[m]
        else: W[:, KEMIK.index(k)] = w
    bo = KEMIK.index("boyun"); W[:, bo] *= yum(.225, .29, y + .25 * z - .02)
    W /= W.sum(1, keepdims=True) + 1e-12
    E = egri(np.stack([x, y, z], 1)); y, z = E[:, 1], E[:, 2]
    b = yum(.296, .335, y + .45 * (z - .125)); W *= (1 - b)[:, None]; W[:, 4] = b                             # baş
    alt = np.where(agiz_y(z, x) > y, 1., 0.) * yum(.152, .172, z) * yum(.272, .284, y + .25 * (z - .16)); W *= (1 - alt)[:, None]; W[:, 5] = alt
    p = yum(.012, .0, d["ayak_L"]) * yum(.045, .03, Q[:, 1]) * yum(.02, .03, x); 
    for s, m in (("_L", sol), ("_R", ~sol)): i = KEMIK.index("ayak" + s); W[m] *= (1 - p[m])[:, None]; W[m, i] += p[m]
    return W
