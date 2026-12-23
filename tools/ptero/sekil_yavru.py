"""Minik yavru pterodaktil. 5 kat büyük ölçülerle kurulur, çıkışta 0,2 ile küçültülür. Kök = ayak tabanının ortası (y=0)."""
import numpy as np, sekil as B, ortak; B.normal = ortak.normal
from sekil import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi, don, PchipInterpolator, puskul_yer
OLC = .2; H = .135; NE = .012; DUZELT = 14; KUTU = (A(-1., 0, -1.2), A(1., 2.7, 1.5)); AYRI = False
INK = B.INK; IRIS = hx("2a7fd0"); IRIS2 = hx("7fd8ff"); KAPAK = hx("ffb0c8"); TIRNAK = B.TIRNAK
SIRT, GOVDE, GOVDE2, KARIN = map(hx, ("ff8c86", "ffc06a", "ffdc92", "fffbe8")); GAGA, GAGA2, AGIZ, DIL, YANAK, MOR, TURK = map(hx, ("ffd986", "ff9f6a", "d05f78", "ff9fab", "ff86a4", "a56cf0", "3fd6cc"))
HAT = Egri([(0, .60, -.70), (0, .62, -.48), (0, .70, -.14), (0, .84, .08), (0, 1.12, .16), (0, 1.36, .18)], [.07, .24, .47, .485, .36, .34]); BAS0 = A(0, 1.26, .16); BUYUT = [(BAS0 + A(0, .30, .45), .75, 1.4, 1.25)]
ACIK = np.radians(9); MEN = A(0, .10, .28); GOZ_C, GOZ_R, GOZ_Y = A(.325, .37, .37), .255, birim(A(.62, .04, .78)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(10)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(10)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(134)); ALT_YON = don(GOZ_Y, KE, np.radians(-140)); KIRPIK = ()
IB = Egri([(0, .74, .16), (0, .90, -.08), (0, 1.00, -.36), (0, 1.02, -.62)], [.20, .21, .15, .06])
def ibik(Q): return elips(Q - IB.ara(Q * [0, 1, 1])[3], 0, A(.13, .19, .19)) if False else (IB.ara(Q * [.62 ** -1 * .9, 1, 1])[1])
def agiz_y(x, z): return .085 + .12 * yum(.78, .44, z) - .03 * yum(.8, 1.1, z) + .10 * np.clip(np.abs(x) / .4, 0, 1) ** 2
def geri(Q): c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
GU = Egri([(0, .20, .36), (0, .17, .70), (0, .115, 1.03)], [.30, .215, .125])
def kafa(Q):
    k = elips(Q, A(0, .37, .04), A(.60, .55, .56)); k = smin(k, GU.ara(Q)[1], .16); k = smin(k, elips(Q, A(.36, .14, .30), A(.24, .20, .24)), .12); return smin(k, elips(Q, GOZ_C + A(-.05, .02, -.05), A(.25, .26, .25)), .08)
def cene_alt(Q): R = geri(Q); return smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .05), R
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .05); alt, _ = cene_alt(Q); ust = np.where(Q[..., 2] < .60, np.minimum(ust, smax(k, Q[..., 2] - .52, .05)), ust); return smin(ust, alt, .02)
KAL, DIZ, BIL = A(.22, .46, -.12), A(.27, .28, .02), A(.27, .13, -.05); PARMAK = [A(.27 + .24 * np.sin(a), .075, .0 + .25 * np.cos(a)) for a in np.radians((-32, 32))]
def bacak(P):
    b = smin(koni(P, KAL, DIZ, .20, .11), koni(P, DIZ, BIL, .11, .09), .06)
    for u in PARMAK: b = smin(b, koni(P, A(.27, .085, -.03), u, .10, .085), .05)
    return b
def parmak_uc(P): return np.full(P.shape[:-1], 9.)
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P); d = smin(d, bacak(P), .08); Q = P - BAS0; b = smin(sdf_bas(Q), ibik(Q), .08); return smin(d, b, .10)
def parca(P): Q = P - BAS0; ib = (ibik(Q) < kafa(Q) - .02) & (Q[:, 1] > .5); return np.where(ib, 80, np.where((Q[:, 1] > -.12), 90 + (Q[:, 2] > .62), np.where(bacak(P) < .04, 50, 10))).astype(int)
# kanat
OMZ, BLK, ORT = A(.34, .92, .16), A(.98, .98, .28), A(1.50, .98, .14); DIR = BLK
KB = Egri([(.10, .90, .14), OMZ, (.66, .97, .20), BLK, (1.28, .985, .26), ORT, (1.80, .97, -.10), (2.0, .95, -.36)], [.16, .145, .11, .10, .08, .062, .045, .025]); F0 = PchipInterpolator([.0, .34, .66, .98, 1.28, 1.5, 1.8, 2.0], [.32, .32, .31, .385, .34, .20, -.05, -.36]); F1 = PchipInterpolator([.0, .3, .8, 1.3, 1.7, 2.0], [-.52, -.54, -.56, -.58, -.54, -.40])
def kanat_izgara(nu=14, nv=7):
    x = np.linspace(.14, 2.0, nu + 1); v = np.linspace(0, 1, nv + 1) ** 1.4; X = np.repeat(x[:, None], nv + 1, 1); z0, z1 = F0(x), F1(x) + .035 * (np.arange(nu + 1) % 2); Z = z0[:, None] + (z1 - z0)[:, None] * v; from scipy.spatial import cKDTree; Q = np.stack([X, 0 * X, Z], -1); d, i = cKDTree(KB.p * [1, 0, 1]).query(Q.reshape(-1, 3)); d = d.reshape(X.shape); i = i.reshape(X.shape); r = KB.r[i]; yb = KB.p[i, 1]
    e0 = np.sqrt(np.clip(1 - (1 - np.clip(v * (z0 - z1)[:, None] / (.55 * r), 0, 1)) ** 2, 0, 1)); t = (.022 * np.clip((1 - v) * 9, .05, 1) + r * np.exp(-(d / (r * .85)) ** 2)) * e0; ym = yb + .06 * np.sin(np.pi * v) * yum(.05, .3, d); return np.stack([X, ym + t, Z], -1), np.stack([X, ym - t, Z], -1), None, d / r, v
KU = (.30, .0); UW = .27   # doku atlasında kanat yeri: sağ şerit (üretici ayırır)
def kanat_uv(x, z, a, W): return np.stack([1 - .16 * (2 - a) + .16 * np.clip((z + .60) / 1.0, .02, .98), np.clip(x / 2.02, .005, .995) * (W - 100) / W], -1)
EL = []
def kemik():
    K = [("kok", None, (0, 0, 0)), ("govde", "kok", (0, .55, -.10)), ("boyun1", "govde", (0, 1.02, .12)), ("bas", "boyun1", BAS0), ("cene", "bas", BAS0 + MEN), ("ibik_uc", "bas", BAS0 + A(0, .84, -.02)), ("kuyruk", "govde", (0, .62, -.46))]
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("goz" + s, "bas", GOZ[0] * m), ("kapak" + s, "bas", GOZ[0] * m), ("altkapak" + s, "bas", GOZ[0] * m), ("kas" + s, "bas", (GOZ[0] + A(-.03, .30, .05)) * m), ("gulus" + s, "bas", (BAS0 + A(.34, .20, .44)) * m), ("kanat1" + s, "govde", OMZ * m), ("kanat2" + s, "kanat1" + s, BLK * m), ("kanat3" + s, "kanat2" + s, ORT * m), ("bacak1" + s, "govde", KAL * m), ("bacak2" + s, "bacak1" + s, DIZ * m), ("ayak" + s, "bacak2" + s, BIL * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = kemik(); NOKTA = dict(burun=("bas", BAS0 + A(0, .12, 1.14)))
def kanat_agirlik(P, v):
    x = P[:, 0]; w = {}; k2, k3 = yum(.84, 1.14, x), yum(1.36, 1.66, x); g = np.maximum(yum(.62, .22, x) * yum(.1, .7, v), yum(.36, .16, x) * .85); w["kanat1_L"] = (1 - k2) * (1 - g); w["kanat2_L"] = k2 * (1 - k3) * (1 - g); w["kanat3_L"] = k3 * (1 - g); w["govde"] = g; return w
def agirlik(P, N=None):
    x, y, z = P.T; Q = P - BAS0; w = {k[0]: np.zeros(len(P)) for k in KEMIK}; bs = np.maximum(yum(1.16, 1.36, y + .25 * z), yum(.45, .6, z) * (y > 1.1)); by = yum(.88, 1.14, y); ku = yum(-.38, -.60, z) * (y < 1); w["bas"] += bs; w["boyun1"] += (1 - bs) * by; w["govde"] += (1 - bs) * (1 - by) * (1 - ku); w["kuyruk"] += (1 - bs) * (1 - by) * ku
    R = geri(Q); al = yum(.045, .022, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.26, .52, R[:, 2]) * bs; ib = yum(.70, .95, Q[:, 1]) * yum(.15, -.25, Q[:, 2]) * bs; gl = np.exp(-(np.linalg.norm(Q - A(.36, .20, .44), axis=1) / .16) ** 2) * .8 * bs * (1 - al); w["cene"] += al; w["ibik_uc"] += ib; w["gulus_L"] += gl; w["bas"] = np.maximum(w["bas"] - al - ib - gl, 0)
    b = yum(.08, -.02, bacak(P)) * yum(.46, .32, y)
    for n in w: w[n] *= 1 - b
    e1, e2 = yum(.34, .22, y), yum(.19, .12, y); w["bacak1_L"] += b * (1 - e1); w["bacak2_L"] += b * e1 * (1 - e2); w["ayak_L"] += b * e1 * e2; return w
def renk(P, N):
    x, y, z = P.T; Q = P - BAS0; n1 = gur(P, 2.2, 1) - .5; n2 = gur(P, 6, 2) - .5; n3 = gur(P * [1, .35, 1], 34, 3) - .5; kf = yum(-.10, .02, Q[:, 1] + .3 * Q[:, 2]); ib = ibik(Q); bc = yum(.05, 0, bacak(P)) * yum(.42, .34, y)
    C = karis(GOVDE2 + 0 * P, GOVDE, yum(-.2, .5, N[:, 1] + .6 * n1)); C = karis(C, KARIN, yum(-.05, .10, z - .10 - .35 * np.abs(x) - .12 * (y - .7) + .14 * n2) * yum(1.35, 1.15, y) * (1 - bc)); st = z + .10 + .10 * n2 + .05 * np.sin(y * 16); C = karis(C, SIRT, yum(.03, -.03, st + .16) * (1 - bc) * (1 - kf) * yum(.45, .55, y)); C = karis(C, hx("ff9a5a"), bc)
    F = karis(GOVDE2 + 0 * P, GOVDE, yum(.3, .8, Q[:, 1] + .3 * n1 - .3 * Q[:, 2])); F = karis(F, KARIN, yum(.30, .12, Q[:, 1] + .1 * n2) * yum(-.25, .1, Q[:, 2])); C = karis(C, F, kf); C = karis(C, np.minimum(C * 1.10 + .03, 1), yum(.10, .28, n3) * .6); C = karis(C, C * [.97, .91, .88], yum(-.10, -.30, n3) * .5)
    for cx, cy, cz, rr in ((.0, .95, -.42, .085), (.30, .82, -.40, .07), (.16, .66, -.62, .06), (.42, 1.62, -.30, .07), (.20, 1.88, -.36, .055), (.50, 1.86, -.12, .05)): b = np.linalg.norm(P - A(cx, cy, cz), axis=1) - rr * 1.3 + .03 * n2; C = karis(C, MOR, yum(.01, -.01, b)); C = karis(C, INK, cizgi(b, .012) * .8)
    zz = Q[:, 2]; gz = yum(.545, .60, zz - .12 * np.abs(Q[:, 0]) + .02 * n2 + .10 * yum(.30, .42, Q[:, 1])); G = karis(GAGA + 0 * P, GAGA2, yum(.78, 1.12, zz)); C = karis(C, G, gz * kf); C = karis(C, INK, cizgi(gz - .5, .2) * kf * .6 * (Q[:, 1] > agiz_y(Q[:, 0], zz) + .04))
    C = karis(C, YANAK, kf * yum(.21, .06, np.linalg.norm((Q - A(.45, .15, .36)) * [.7, 1.1, .9], axis=1)) * .95); ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; C = karis(C, hx("c9a0ff"), kf * yum(1.42, 1.34, ge + .1 * n2) * yum(.36, .48, Q[:, 1]) * .9); C = karis(C, hx("fff3dc"), kf * yum(1.24, 1.19, ge)); C = karis(C, INK, kf * yum(1.115, 1.07, ge)); C = karis(C, INK, kf * yum(.036, .024, np.linalg.norm((Q - A(.085, .285, .86)) * [1, .8, .6], axis=1)))
    R = geri(Q); ustte = Q[:, 1] - agiz_y(Q[:, 0], zz); altta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); der = np.where((np.abs(altta) < np.abs(ustte)) & (ustte < .03), -kafa(R), -kafa(Q)); on2 = yum(.50, .54, zz) * kf; icy = on2 * yum(.016, .024, der); C = karis(C, AGIZ, icy); C = karis(C, DIL, icy * (altta < .04) * (np.abs(Q[:, 0]) < .13)); C = karis(C, INK, (1 - icy) * on2 * yum(.014, .007, np.minimum(np.abs(ustte - .008), np.abs(altta + .008)))); C = karis(C, INK, kf * cizgi(ustte + .01, .016) * yum(.38, .44, zz) * yum(.58, .55, zz))
    ibm = yum(.02, -.02, ib - kafa(Q) + .02 * n2) * yum(.55, .66, Q[:, 1]); u = IB.ara(Q * [0, 1, 1])[0] / IB.L; I = karis(hx("9a5cf0") + 0 * P, TURK, yum(.45, .95, u)); bn = np.abs(((u * 3.2) % 1) - .5); I = karis(I, hx("ff9ecb"), yum(.16, .13, bn) * yum(.25, .4, u)); C = karis(C, I, ibm); C = karis(C, INK, cizgi(ibm - .5, .35) * .8 * (zz > -.4)); C = karis(C, INK, bc * yum(.012, .03, y) * 0); return np.clip(C, 0, 1)
def kanat_renk(X, Z, alt):
    P = np.stack([X, 0 * X, Z], -1); n1 = gur(P, 3, 21) - .5; n2 = gur(P, 9, 22) - .5; Xc = np.clip(X, 0, 2); z0, z1 = F0(Xc), F1(Xc); v = np.clip((z0 - Z) / (z0 - z1 + 1e-6), 0, 1); s, d, r, c, g = KB.ara(P * [1, 0, 1] + [0, .95, 0]); dd = np.sqrt(((P - c)[..., [0, 2]] ** 2).sum(-1)) / r
    C = karis(hx("ffb09a" if not alt else "ffd0b0") + 0 * P, hx("ff7fa0" if not alt else "ffa8bc"), yum(.1, .6, v + .3 * n1)); C = karis(C, hx("c07cf0"), yum(.72, 1.0, v + .2 * n1)); fk = np.abs(((X - .1 * v) / .24) % 1 - .5) * .24; C = karis(C, hx("b03a78"), yum(.014, .006, fk) * yum(1.2, 1.6, dd) * yum(1, .85, v) * .7); kn = Z - z1; C = karis(C, hx("9a5cf0"), yum(.10, .08, kn + .03 * n2) * yum(.3, .5, X)); C = karis(C, INK, cizgi(kn - .09 + .03 * n2, .010) * yum(.3, .5, X) * .8)
    for xx in np.arange(.58, 1.8, .24): m = np.hypot(X - xx, Z - F1(xx) - .20) - .042; C = karis(C, TURK, yum(.006, -.006, m)); C = karis(C, INK, cizgi(m, .009) * .8)
    k = yum(1.3, 1.2, dd + .25 * n2); C = karis(C, GOVDE if not alt else GOVDE2, k); C = karis(C, INK, cizgi(dd + .25 * n2 - 1.25, .08) * .8); return np.clip(C, 0, 1)
def tutamlar():
    L = []; r = np.random.default_rng(4)
    def koy(p, o, d, Lu, w, rk):
        q = A(*p); o = birim(A(*o))
        for _ in range(40): q = q - B.normal(sdf, q[None], .02)[0] * sdf(q[None])[0] * .7
        L.append((q - o * .03, A(*d), o, Lu, w, rk))
    koy((.0, 2.4, .42), (0, 1, .3), (.15, .8, .9), .30, .085, 0); koy((.10, 2.4, .34), (.2, 1, .2), (.55, .8, .5), .26, .08, 0)   # perçem
    for j, (yy, Lu) in enumerate(((1.20, .24), (1.06, .26))):   # boyun yakası: iki sıra, gövdeye yatık
        for a in np.radians(np.array((14, 46, 80, 116, 152)) + 14 * j - 6):
            if a < (1.5 if j == 0 else .9): continue
            koy((.8 * np.sin(a), yy, .16 + .8 * np.cos(a)), (np.sin(a), .1, np.cos(a)), (np.sin(a) * .22 + r.uniform(-.1, .1), -1, np.cos(a) * .22), Lu, .085, 1 if a < 1.5 else 0)
    for x, y, z in ((.55, 1.95, -.2), (.35, 2.1, -.35), (.75, 1.6, -.35), (.45, 1.75, -.7), (.25, 1.55, -.8)): koy((x, y, z), (x, y - 1.6, z), (x * .5, -.35, -1), .20, .085, 0)
    koy((.8, 1.45, -.15), (1, 0, -.3), (.5, -.3, -1), .24, .10, 0); koy((.7, 1.75, -.3), (1, .3, -.5), (.5, .1, -1), .22, .10, 0)
    for x, dx in ((.0, 0), (.09, .5)): koy((x, .66, -1.1), (.1, .8, -.6), (dx, .35, -1), .36, .11, 3)
    koy((.7, .75, -.2), (1, 0, -.3), (.1, -.8, -.8), .20, .085, 2); koy((.35, .95, -.7), (.4, .4, -1), (.1, -1, -.5), .20, .085, 2); koy((.12, .80, -.8), (.1, .3, -1), (.1, -1, -.3), .20, .085, 2); return L
