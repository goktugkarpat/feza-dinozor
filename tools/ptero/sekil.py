"""Dev pterodaktil (anne): biçim, kanat, iskelet, ağırlık, boya. Kök = gövde merkezi; duruş: kanatlar açık, bacaklar aşağıda, ağız ACIK kadar açık.
Eksen: +Y yukarı, +Z ileri, +X kendi solu. Metre. Kemiklerin duruş dönüşü birimdir."""
import os, sys, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dostlar"))
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
H = .084; NE = .008; DUZELT = 14; KUTU = (A(-.8, -1.12, -1.6), A(.8, 2.25, 4.0))
INK = hx("1b1420"); IRIS = hx("1f8f9c"); IRIS2 = hx("63e0cf")
SIRT, GOVDE, GOVDE2, KARIN, MOR, TURK, YANAK, GAGA, GAGA2, AGIZ, DIL, TIRNAK, KAPAK = map(hx, ("ff6f61", "ff9f55", "ffbd74", "fff0cf", "8a4fe0", "27c9c4", "ff7f9f", "ffd27d", "ff8f5a", "c8506f", "ff9fab", "6f4bb8", "c9a2ff"))
HAT = Egri([(0, .06, -1.42), (0, .03, -1.15), (0, -.02, -.72), (0, -.05, -.18), (0, .00, .34), (0, .15, .82), (0, .38, 1.17), (0, .64, 1.50), (0, .88, 1.80)], [.05, .15, .43, .62, .60, .39, .285, .25, .27])
BAS0 = A(0, .90, 1.84); BUYUT = [(BAS0 + A(0, .02, .95), 1.15, 1.8, 1.8)]
BM = [HAT.dg[5] - .10, HAT.dg[6], HAT.dg[7] + .02]; ACIK = np.radians(9); MEN = A(0, -.03, .26)
GOZ_C, GOZ_R, GOZ_Y = A(.285, .245, .40), .205, birim(A(.80, .10, .62)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(16)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(16)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(134)); ALT_YON = don(GOZ_Y, KE, np.radians(-140))
IB = Egri([(0, .22, .42), (0, .44, .12), (0, .66, -.28), (0, .86, -.74), (0, 1.00, -1.18), (0, 1.06, -1.52)], [.20, .27, .27, .215, .14, .045])   # ibik (bas uzayında)
def ibik(Q):
    q = Q.copy(); q[..., 0] = 0; s, d, r, c, g = IB.ara(q); v = Q - c; n = np.sqrt((v[..., 1:] ** 2).sum(-1)); rx = .035 + .17 * r; a, b = v[..., 0] / rx, n / r; k0 = np.sqrt(a * a + b * b) + 1e-9; k1 = np.sqrt((a / rx) ** 2 + (b / r) ** 2) + 1e-9; return k0 * (k0 - 1) / k1
def agiz_y(x, z): return -.050 + .175 * yum(.82, .30, z) - .028 * np.exp(-((z - .95) / .30) ** 2) - .058 * yum(1.1, 1.9, z) + .10 * np.clip(np.abs(x) / .35, 0, 1) ** 2
def geri(Q): c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
GU = Egri([(0, .07, .30), (0, .065, .62), (0, .03, 1.00), (0, -.03, 1.42), (0, -.10, 1.80)], [.31, .25, .19, .145, .092])
def kafa(Q):
    k = elips(Q, A(0, .16, .20), A(.39, .40, .47)); s, d, r, c, g = GU.ara(Q); k = smin(k, d, .16); k = smin(k, elips(Q, A(.24, .00, .45), A(.17, .16, .20)), .10)   # yanak
    k = smin(k, elips(Q, GOZ_C + A(-.055, .03, -.05), A(.205, .215, .22)), .07); return k
def cene_alt(Q): R = geri(Q); return smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .04), R
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .04); alt, _ = cene_alt(Q); ust = np.where(Q[..., 2] < .56, np.minimum(ust, smax(k, Q[..., 2] - .50, .04)), ust); return smin(ust, alt, .012)
KAL, DIZ, BIL = A(.27, -.34, -.66), A(.36, -.62, -.50), A(.35, -.93, -.72)
def bacak(P):
    b = smin(koni(P, KAL, DIZ, .27, .15), koni(P, DIZ, BIL, .145, .085), .08); b = smin(b, koni(P, BIL, A(.35, -1.0, -.60), .095, .10), .06)
    for u in PARMAK: b = smin(b, koni(P, A(.35, -1.0, -.62), u, .085, .066), .04)
    return b
PARMAK = [A(.35 + .27 * np.sin(a), -1.015, -.62 + .30 * np.cos(a)) for a in np.radians((-34, 2, 38))] + [A(.35, -1.01, -.83)]
def parmak_uc(P): return np.min([elips(P, u + birim(u - A(.35, -1.0, -.62)) * .055, A(.052, .055, .062)) for u in PARMAK], 0)
def omuz(P): return koni(P, A(.30, .17, .42), A(.74, .22, .24), .30, .17)
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P); d = smin(d, omuz(P), .16); d = smin(d, bacak(P), .10); Q = P - BAS0; b = smin(sdf_bas(Q), ibik(Q), .06); d = smin(d, b, .10 * yum(1.4, 1.75, P[..., 2]) + .02); return smin(d, parmak_uc(P), .012)
def parca(P): Q = P - BAS0; s = HAT.ara(P)[0]; ib = (ibik(Q) < kafa(Q) - .03); return np.where(ib & (Q[:, 1] > .1), 80, np.where(Q[:, 2] > .0, 90 + (Q[:, 2] > .75), np.where(bacak(P) < .04, 50 + (P[:, 1] > -.8), np.floor(s / 1.1)))).astype(int)
# --- kanat (sol): düz serilmiş; ön kenar K0, arka kenar K1, kemik hattı KB
OMZ, DIR, BLK, ORT, UC = A(.44, .20, .40), A(1.22, .25, .10), A(2.12, .29, .60), A(3.38, .27, .34), A(4.52, .20, -.62)
from scipy.interpolate import CubicSpline, PchipInterpolator
KB = Egri([(.10, .16, .46), OMZ, (.85, .24, .20), DIR, (1.70, .28, .34), BLK, (2.75, .29, .56), ORT, (4.02, .24, -.04), UC], [.26, .225, .18, .155, .125, .135, .095, .072, .05, .022])
_x = [.0, .45, 1.1, 1.7, 2.16, 2.75, 3.38, 4.02, 4.42, 4.56]; F0 = PchipInterpolator(_x, [.92, .80, .66, .68, .76, .675, .425, .02, -.42, -.64])
F1 = PchipInterpolator([.0, .35, .9, 1.5, 2.2, 2.9, 3.6, 4.2, 4.56], [-1.12, -1.17, -1.10, -1.00, -.98, -1.02, -1.02, -.90, -.66])
def kanat_izgara(nu=48, nv=17):
    """tepe (nu+1, 2*nv, 3): halka = ön kenar → üst yüz → arka kenar → alt yüz; uv (0..1 x, 0..1 kiriş)"""
    x = np.concatenate([np.linspace(.12, 2.0, int(nu * .42), endpoint=False), np.linspace(2.0, 4.56, nu + 1 - int(nu * .42))]); v = np.linspace(0, 1, nv + 1); v = v ** 1.45 * .55 + v * .45; X = np.repeat(x[:, None], nv + 1, 1); z0, z1 = F0(x), F1(x)
    dalga = .055 * np.abs(np.sin(np.pi * (x - .5) / .62)) * yum(.5, .9, x) * yum(4.5, 4.0, x); z1 = z1 + dalga; Z = z0[:, None] + (z1 - z0)[:, None] * v; X = X + .10 * yum(2.6, 4.4, X) * v[None] * (1 - yum(4.3, 4.56, X))   # uçta arkaya yatar
    Q = np.stack([X, 0 * X, Z], -1); q = KB.p * [1, 0, 1]; from scipy.spatial import cKDTree; d, i = cKDTree(q).query(Q.reshape(-1, 3)); d = d.reshape(X.shape); i = i.reshape(X.shape); r = KB.r[i]; yb = KB.p[i, 1]
    kir = (z0 - z1)[:, None]; e0 = np.sqrt(np.clip(1 - (1 - np.clip(v * kir / (.55 * r), 0, 1)) ** 2, 0, 1)); e1 = np.clip((1 - v) * kir / .05, 0, 1)
    t = (.012 * e1 + r * np.exp(-(d / (r * .80)) ** 2)) * e0; kub = .13 * np.sin(np.pi * np.clip(v, 0, 1) ** .8) * yum(4.5, 3.2, X) * yum(.1, .8, X) - .10 * v * yum(.9, .1, X)
    ym = yb + kub * yum(.1, .45, d) ; ust = np.stack([X, ym + t, Z], -1); alt = np.stack([X, ym - t * .92, Z], -1); return ust, alt, np.stack([(X - .1) / 4.62, 1 - (Z + 1.20) / 2.14], -1), d / r, v
AYRI = True; KIRPIK = (-34, -56, -78)   # kanat ayrı malzeme; kirpik açıları
def kanat_uv(x, z, a, W): return np.stack([(x - .1) / 4.62, (a + np.clip(1 - (z + 1.20) / 2.14, .004, .996)) / 2], -1)
EL = [(A(2.10 + dx, .20, .74), A(2.10 + dx * 2.6, .10, 1.00 - abs(dx) * .3), .055) for dx in (-.085, .01, .105)]
# --- iskelet
def kemik():
    K = [("kok", None, (0, 0, 0)), ("govde", "kok", (0, -.05, -.30)), ("gogus", "govde", (0, -.02, .25)), ("boyun1", "gogus", HAT.nokta(BM[0])), ("boyun2", "boyun1", HAT.nokta(BM[1])), ("boyun3", "boyun2", HAT.nokta(BM[2])), ("bas", "boyun3", BAS0), ("cene", "bas", BAS0 + MEN), ("ibik_uc", "bas", BAS0 + A(0, .66, -.28)), ("kuyruk", "govde", (0, .02, -1.02))]
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("goz" + s, "bas", GOZ[0] * m), ("kapak" + s, "bas", GOZ[0] * m), ("altkapak" + s, "bas", GOZ[0] * m), ("kas" + s, "bas", (GOZ[0] + A(-.02, .22, .04)) * m), ("gulus" + s, "bas", (BAS0 + A(.24, .03, .42)) * m)]
        K += [("kanat1" + s, "gogus", OMZ * m), ("kanat2" + s, "kanat1" + s, DIR * m), ("kanat3" + s, "kanat2" + s, BLK * m), ("kanat4" + s, "kanat3" + s, ORT * m), ("el" + s, "kanat2" + s, A(2.11, .24, .70) * m), ("bacak1" + s, "govde", KAL * m), ("bacak2" + s, "bacak1" + s, DIZ * m), ("ayak" + s, "bacak2" + s, BIL * m), ("pence" + s, "ayak" + s, A(.35, -1.0, -.55) * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = kemik()
NOKTA = dict(burun=("bas", BAS0 + A(0, -.10, 1.94)), oturma=("gogus", A(0, .60, .12)), tutma=("govde", A(0, -1.12, -.55)), agiz_ici=("bas", BAS0 + A(0, -.05, 1.0)))   # ağırlıksız boş düğümler
def kanat_agirlik(P, v):
    w = {}; x = P[:, 0]; z = P[:, 2]; sb = KB.ara(P * [1, 0, 1] + [0, .25, 0])[0]; S1 = [KB.dg[1], KB.dg[3], KB.dg[5], KB.dg[7]]; gn = (.16, .30, .20, .46); a = 1.
    # zar noktaları kemik hattına açıortayla değil x istasyonuyla bağlanır (kapanınca düzgün katlanır)
    xs = (OMZ[0], DIR[0], BLK[0] + .05, ORT[0]); k = [yum(xs[i] - g, xs[i] + g, x) for i, g in enumerate(gn)]; g1 = yum(1.25, .25, x) * yum(.12, .75, v); g1 = np.maximum(g1, yum(.42, .20, x) * .85)
    w["kanat1_L"] = 1 - k[1]; w["kanat2_L"] = k[1] * (1 - k[2]); w["kanat3_L"] = k[1] * k[2] * (1 - k[3]); w["kanat4_L"] = k[1] * k[2] * k[3]
    for n in w: w[n] = w[n] * (1 - g1)
    ar = yum(.1, -.7, z); w["gogus"] = g1 * (1 - ar); w["govde"] = g1 * ar; return w
def agirlik(P, N=None):
    s, d, r, c, g = HAT.ara(P); x, y, z = P.T; Q = P - BAS0; w = {k[0]: np.zeros(len(P)) for k in KEMIK}
    bs = np.maximum(yum(-.32, .02, Q[:, 2] + .5 * Q[:, 1]), yum(.10, .35, Q[:, 1])) * (z > .2) * np.maximum(yum(.55, .8, y), yum(2.02, 2.22, z)); D = [HAT.dg[1] + .15, HAT.dg[4] - .22] + BM; gn = (.18, .42, .24, .19, .17); k = [yum(q - e, q + e, s) for q, e in zip(D, gn)]
    w["kuyruk"] += 1 - k[0]; w["govde"] += k[0] * (1 - k[1]); w["gogus"] += k[1] * (1 - k[2]); w["boyun1"] += k[2] * (1 - k[3]); w["boyun2"] += k[3] * (1 - k[4]); w["boyun3"] += k[4]
    for n in w: w[n] *= 1 - bs
    R = geri(Q); al = yum(.040, .018, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.24, .46, R[:, 2]) * bs; ib = yum(-.02, -.80, Q[:, 2]) * bs * (Q[:, 1] > .25); gl = np.exp(-(np.linalg.norm(Q - A(.26, .02, .43), axis=1) / .13) ** 2) * .8 * bs; al = al * (1 - gl * .6)
    w["cene"] += al; w["ibik_uc"] += ib; w["gulus_L"] += gl * (1 - al) * (1 - ib); w["bas"] += np.maximum(bs - al - ib - gl * (1 - al) * (1 - ib), 0)
    om = yum(.10, -.06, omuz(P)) * yum(.48, .72, x) * .9
    for n in w: w[n] *= 1 - om
    w["kanat1_L"] += om; b = yum(.10, -.02, bacak(P)) * yum(-.26, -.52, y) * (z < .1)
    for n in w: w[n] *= 1 - b
    e1, e2, e3 = yum(-.52, -.70, y), yum(-.86, -.97, y), yum(-.60, -.50, z) * yum(-.93, -.97, y); w["bacak1_L"] += b * (1 - e1); w["bacak2_L"] += b * e1 * (1 - e2); w["ayak_L"] += b * e1 * e2 * (1 - e3); w["pence_L"] += b * e1 * e2 * e3; return w
# --- boya
puskul_yer = None
R_ = np.random.default_rng(5)
def _ben():
    B = []
    for s in np.linspace(HAT.dg[1] + .1, HAT.dg[7], 17):
        c = HAT.nokta(s); r = np.interp(s, HAT.t, HAT.r); u = R_.uniform(.18, .80); B.append((c + r * A(np.sqrt(1 - u * u), u, 0), R_.uniform(.035, .075) * (.7 + r)))
    return B
BN = _ben()
def renk(P, N):
    s, d, r, c, g = HAT.ara(P); x, y, z = P.T; Q = P - BAS0; n1 = gur(P, 2.2, 1) - .5; n2 = gur(P, 7, 2) - .5; n3 = gur(P * [1, 1, .35], 26, 3) - .5; ib = ibik(Q); kf0 = sdf_bas(Q); hatta = np.abs(d)
    kafada = yum(-.36, -.12, Q[:, 2] + .55 * Q[:, 1]) * (z > 1.0) * (y > .4); up = birim(np.cross(g, A(1, 0, 0) + 0 * P)); up = up * np.where(up[:, 1:2] < 0, -1, 1); h = ((P - c) * up).sum(-1) / (r + 1e-6); bc = yum(.07, .0, bacak(P)) * yum(-.38, -.55, y) * (z < .2)
    dalga = .10 * np.sin(s * 13 + 1.4 * np.sin(s * 5)) + .07 * np.sin(s * 29) + .10 * n2; H1 = .42 + dalga; H2 = -.10 - .30 * yum(HAT.dg[6], HAT.dg[4], s) + .16 * np.abs((s * 6.5) % 1 - .5) + .10 * n2
    C = karis(GOVDE2 + 0 * P, GOVDE, yum(-.35, .35, h + .5 * n1)); C = karis(C, GOVDE * [1, .86, .80], bc * yum(-.5, -.9, y))
    kar = yum(H2 + .02, H2 - .02, h) * (1 - bc) * (1 - kafada); C = karis(C, KARIN * (1 + .08 * n3[:, None]), kar)
    st = yum(-.02, .02, h - H1) * (1 - bc) * (1 - kafada); C = karis(C, karis(SIRT + 0 * P, hx("ff5a7d"), yum(.55, .95, h + .4 * n1)), st); C = karis(C, INK, cizgi((h - H1) * r, .010 + .010 * n1) * (1 - bc) * (1 - kafada) * .85)
    b = np.full(len(P), 9.)
    for p, k in BN: b = np.minimum(b, np.linalg.norm(P - p, axis=1) - k)
    b = b + .02 * n2; bm = (1 - kafada) * yum(-.05, .1, h); C = karis(C, MOR * (1 + .15 * n3[:, None]), yum(.005, -.005, b) * bm); C = karis(C, TURK, yum(.004, -.004, b + .034) * bm); C = karis(C, INK, cizgi(b, .008) * bm * .85)
    # tüy tarama: kısa boya darbeleri
    tr = np.abs(((s * 5.2 + .35 * np.sin(np.arctan2(x, h * r + 1e-6) * 9)) % 1) - .5); C = karis(C, np.minimum(C * 1.16 + .03, 1), yum(.16, .27, n3) * (1 - kafada) * .7); C = karis(C, C * [.80, .70, .74], yum(.10, .03, tr) * yum(.0, .2, n2 + .1) * (1 - kafada) * (1 - bc) * .55); C = C * (1 + .08 * n3 + .07 * n1)[:, None]
    for yy in (-.70, -.80): C = karis(C, INK, bc * cizgi(y - yy - .02 * np.cos((z + .6) * 14), .007) * .6)
    pu = parmak_uc(P); C = karis(C, TIRNAK, yum(.014, .004, pu)); C = karis(C, INK, cizgi(pu - .013, .008) * .9)
    # ibik: mor → turkuaz, çizgili
    si, di, ri, ci, gi = IB.ara(Q * [0, 1, 1]); ibm = yum(.012, -.012, ib - kf0 + .02 * n2) * yum(.18, .30, Q[:, 1]) * kafada; ibm = np.maximum(ibm, (Q[:, 2] < -.20) * (Q[:, 1] > .22) * (ib < .03)); u = si / IB.L
    I = karis(hx("7a3fe0") + 0 * P, hx("b45cf0"), yum(.15, .55, u)); I = karis(I, TURK, yum(.60, .86, u + .10 * n1)); I = karis(I, hx("8ff5e0"), yum(.88, 1.0, u)); hi = ((Q - ci) * birim(np.cross(gi, A(1, 0, 0) + 0 * Q))).sum(-1) / ri
    bnt = np.abs(((u * 6.2 + .35 * np.abs(hi) + .05 * n2) % 1) - .5); sm = yum(.20, .17, bnt) * yum(.22, .32, u); I = karis(I, karis(TURK + 0 * P, hx("ff7fb8"), yum(.55, .85, u)), sm); I = karis(I, INK, cizgi(bnt - .185, .022) * yum(.22, .32, u) * .85); I = I * (1 + .10 * n3 + .10 * n1)[:, None]; I = karis(I, np.minimum(I * 1.25 + .06, 1), yum(.55, .9, np.abs(hi)) * .5)
    # yüz
    R = geri(Q); ym = agiz_y(Q[:, 0], Q[:, 2]); ustte = Q[:, 1] - ym; altta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); kf = kafada; zz = Q[:, 2]
    F = karis(GOVDE2 + 0 * P, GOVDE, yum(.0, .35, Q[:, 1] + .2 * n1)); F = karis(F, KARIN, yum(.05, -.12, Q[:, 1] - .10 * yum(.5, .0, zz)) * .9); gz = yum(.60, .76, zz + .10 * np.abs(Q[:, 0]) + .035 * np.sin(Q[:, 1] * 38) + .05 * n2)
    G = karis(GAGA + 0 * P, GAGA2, yum(1.25, 1.95, zz + .2 * n1)); G = karis(G, hx("fff0b8"), yum(.05, .14, Q[:, 1]) * yum(1.4, .8, zz) * .7); G = G * (1 + .08 * gur(P * [1, 1, .25], 30, 4)[:, None] - .04); F = karis(F, G, gz); F = karis(F, INK, cizgi(gz - .5, .13) * .75 * (ustte > .03))
    F = karis(F, YANAK, yum(.21, .06, np.linalg.norm((Q - A(.31, .015, .46)) * [.6, 1.1, .9], axis=1)) * .95)
    ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; mk = yum(1.62, 1.55, ge + .25 * (Q[:, 1] < GOZ_C[1] - .02) * yum(0, .16, GOZ_C[1] - Q[:, 1]) + .10 * n2 - .35 * yum(.35, .0, zz)); F = karis(F, hx("9a5cf0"), mk * yum(.12, .22, Q[:, 1])); F = karis(F, INK, cizgi(mk - .5, .3) * yum(.12, .22, Q[:, 1]) * .8); F = karis(F, hx("ffe9d0"), yum(1.27, 1.22, ge)); F = karis(F, INK, yum(1.115, 1.075, ge))
    F = karis(F, INK, yum(.030, .020, np.linalg.norm((Q - A(.115, .155, .92)) * [1, 1, .42], axis=1)))   # burun deliği
    der = np.where((np.abs(altta) < np.abs(ustte)) & (ustte < .02), -kafa(R), -kafa(Q)); on2 = yum(.46, .50, zz); icy = on2 * yum(.022, .030, der); F = karis(F, karis(INK + 0 * P, AGIZ, yum(.50, .60, zz)), icy); F = karis(F, DIL, icy * (altta < .03) * (np.abs(Q[:, 0]) < .11 - .03 * zz) * (zz < 1.35)); dud = np.minimum(np.abs(ustte - .006), np.abs(altta + .006)); F = karis(F, INK, (1 - icy) * on2 * yum(.017, .009, dud))
    F = karis(F, INK, cizgi(ustte + .008, .012) * yum(.24, .30, zz) * yum(.52, .49, zz)); F = F * (1 + .06 * n3)[:, None]
    C = karis(C, F, kf); C = karis(C, I, ibm); C = karis(C, INK, cizgi(ibm - .5, .35) * .85 * (kf > .4) * (zz > -.35)); return np.clip(C, 0, 1)
def kanat_renk(X, Z, alt):
    """X,Z dizileri (düz plan) → renk; alt: 1 = alt yüz (açık renk)"""
    P = np.stack([X, 0 * X, Z], -1); n1 = gur(P, 1.7, 21) - .5; n2 = gur(P, 6, 22) - .5; n3 = gur(P, 24, 23) - .5; sb, d, r, c, g = KB.ara(P * [1, 0, 1] + [0, .25, 0]); dd = np.sqrt(((P - c)[..., [0, 2]] ** 2).sum(-1)); z0, z1 = F0(np.clip(X, 0, 4.56)), F1(np.clip(X, 0, 4.56)); v = np.clip((z0 - Z) / (z0 - z1 + 1e-6), 0, 1); u = np.clip(X / 4.56, 0, 1)
    a, b, e = (hx("ff9c7c"), hx("ff6c92"), hx("c868ea")) if not alt else (hx("ffd0a8"), hx("ffa0b0"), hx("dc94f0"))
    C = karis(a + 0 * P, b, yum(.10, .55, v + .25 * n1)); C = karis(C, e, yum(.60, 1.02, v + .16 * n1 + .22 * yum(.7, 1, u)))
    # lifler: bilekten ve parmaktan arka kenara yelpaze
    q = X - .30 * yum(2.2, 4.4, X) * v - .16 * (v - .3); k = q / .31; fk = np.abs((k + .06 * n2) % 1 - .5); hat = (.5 - fk) * .31; ic = yum(.35, .06, fk) ; zar = yum(1.15, 1.55, dd / r)
    C = karis(C, np.minimum(C * 1.10 + [.09, .07, .05], 1), zar * yum(.10, .42, .5 - fk) * yum(.02, .3, v) * .75)   # lifler arası ışık geçirir
    kal = .010 * yum(1.05, .25, v) + .003; C = karis(C, hx("8f1f58") if not alt else hx("c04a78"), zar * yum(kal * 1.5, kal * .6, np.abs(hat)) * yum(1.0, .86, v) * .85)
    ince = np.abs(((X * 9.5 + 1.2 * np.sin(Z * 7 + 5 * n1)) % 1) - .5); C = karis(C, C * [.86, .70, .80], zar * yum(.06, .02, ince) * yum(.05, .3, n2 + .15) * .6)
    # arka kenar bandı ve benekler
    kn = (z1 - Z) * -1; kb = .13 + .035 * np.sin(X * 20.3) + .05 * n2; C = karis(C, hx("7a3fe0") if not alt else hx("a06cf0"), yum(.012, -.012, kn - kb) * yum(.55, .8, X)); C = karis(C, INK, cizgi(kn - kb, .010) * yum(.55, .8, X) * .8)
    for i, xx in enumerate(np.arange(.95, 4.1, .31)): 
        m = np.sqrt(((X - xx - .155) / 1.) ** 2 + ((Z - F1(xx + .155) - .30 - .05 * (i % 2)) / 1.25) ** 2) - (.060 - .012 * (i % 2)); m = m + .012 * n2; C = karis(C, TURK if not alt else hx("8fe8e0"), yum(.006, -.006, m)); C = karis(C, INK, cizgi(m, .0075) * .8)
    # kol: gövde renginde, tüylü bitiş
    kl = dd / r + .22 * n2 + .12 * np.sin(sb * 46); kolm = yum(1.25, 1.17, kl); K = karis(GOVDE + 0 * P, SIRT, yum(1.0, 4.6, sb + .4 * n1)) if not alt else karis(GOVDE2 + 0 * P, hx("ff9a7a"), yum(1.0, 4.6, sb)); K = K * (1 + .22 * n3 + .1 * n1)[..., None]
    C = karis(C, K, kolm); C = karis(C, INK, cizgi(kl - 1.21, .07) * .85)
    if not alt:
        ks = np.abs(((sb * 2.6) % 1) - .5); C = karis(C, MOR, kolm * yum(.15, .12, ks + .05 * n2) * yum(1.1, .8, kl) * yum(1.2, 1.5, sb)); C = karis(C, INK, kolm * cizgi(ks - .135 + .05 * n2, .022) * yum(1.1, .8, kl) * yum(1.2, 1.5, sb) * .8)
    C = karis(C, INK, yum(.016, .008, kn) * yum(.5, .7, X)); return np.clip(C * (1 + .05 * n3)[..., None], 0, 1)
