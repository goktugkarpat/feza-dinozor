"""Dev kaplumbağa: yosunlu, çiçekli yuvarlak kabuk; kocaman tatlı göz, gülümseme. y=0 SU ÇİZGİSİ. +Z ileri, +X sol. ~5 m."""
import numpy as np
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
H = .130; BUYUT = [(A(0, .98, 2.72), .75, 1.35, 1.9)]; KUTU = (A(-2.75, -.62, -2.45), A(2.75, 1.62, 3.55)); DUZELT = 14; NE = .010
INK = hx("1b1420"); IRIS = hx("7a4a22"); IRIS2 = hx("f0a63a")
DERI, DERI2, KOYU, KARIN, YANAK, AGIZ, DIL = map(hx, ("9ddc4e", "c9f07a", "4f9e3c", "fff0b8", "ff8a7c", "c9546c", "ff9fab")); KAPAK = hx("b4e85f")
PLAKA, PLAKA2, OLUK, KENAR, KENAR2, YOSUN, YOSUN2 = map(hx, ("d8703a", "f6a552", "ffe2a0", "f2c25e", "c98a3c", "5fae35", "a4d84a"))
BAS0 = A(0, .92, 2.55); HAT = Egri([(0, .02, 1.25), (0, .12, 1.62), (0, .38, 2.02), (0, .70, 2.36), (0, .92, 2.62)], [.52, .46, .37, .32, .30])
def L(P): return P - BAS0
GOZ_C, GOZ_R, GOZ_Y = A(.350, .205, .315), .195, birim(A(.62, .06, .78)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(28)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(28)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(145))
ACIK = np.radians(12); MEN = A(0, -.08, .10)
def agiz_y(x, z): return -.155 + .11 * yum(.62, .22, z) + .05 * np.clip(np.abs(x) / .36, 0, 1) ** 2   # ağız köşeleri yukarı: gülümser
def geri(Q):
    c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
def kafa(Q):
    k = elips(Q, A(0, .10, .10), A(.52, .45, .50)); k = smin(k, elips(Q, A(0, -.09, .46), A(.41, .27, .34)), .16); k = smin(k, elips(Q, A(.33, -.08, .28), A(.20, .19, .22)), .08)
    return smin(k, elips(Q, GOZ_C + A(-.09, .035, -.10), A(.195, .185, .19)), .05)
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .04); ust = np.where(Q[..., 2] < .30, np.minimum(ust, smax(k, Q[..., 2] - .25, .04)), ust)
    R = geri(Q); alt = smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .04); return smin(ust, alt, .014)
# --- kabuk
PL = [(0, -1.22), (0, -.42), (0, .42), (0, 1.22), (.92, -.86), (.98, 0), (.92, .86)]
def plaka(P):
    x, z = np.abs(P[..., 0]), P[..., 2]; d = np.stack([np.hypot((x - a) * 1.0, z - b) for a, b in PL] + [np.hypot(x + a, z - b) for a, b in PL[4:]], -1); s = np.sort(d, -1); return s[..., 0], s[..., 1] - s[..., 0]
def kenar_ac(P): return np.arctan2(np.abs(P[..., 0]) / 1.62, P[..., 2] / 1.92) * 7 / np.pi
def yosun(P): return gur(P, 1.5, 5) * .75 + gur(P, 4.2, 6) * .25 + .42 * yum(.55, 1.2, P[..., 1]) - .30 * yum(.75, .3, P[..., 1])
def kubbe(P):
    a, e = plaka(P); d = elips(P, A(0, .06, 0), A(1.50, 1.10, 1.76)); ys = yum(.60, .72, yosun(P)); d = d - .045 * yum(.02, .20, e) - .055 * ys * (P[..., 1] > .3); return smax(d, .10 - P[..., 1], .06)
def bant(P): k = kenar_ac(P); return elips(P, A(0, .12, 0), A(1.70, .155, 1.96)) - .022 * np.abs(np.cos(np.pi * k)) ** .5
def kabuk(P): return smin(kubbe(P), bant(P), .05)
ON = (A(1.10, -.02, 1.18), A(1.72, -.08, 1.34), A(2.52, -.14, .92)); AR = (A(.95, -.08, -1.28), A(1.62, -.15, -1.92))
def yassi(P, a, b, en, kal):
    u = birim(b - a); w = birim(np.cross(A(0, 1, 0), u)); v = np.cross(u, w); q = P - (a + b) / 2; return elips(np.stack([q @ u, q @ v, q @ w], -1), A(0, 0, 0), A(np.linalg.norm(b - a) / 2, kal, en))
def on_kol(P): return smin(koni(P, ON[0], ON[1], .27, .23), yassi(P, A(1.42, -.06, 1.42), A(2.66, -.15, .80), .36, .115), .10)
def ar_kol(P): return smin(koni(P, AR[0], AR[0] * .5 + AR[1] * .5, .26, .19), yassi(P, A(1.10, -.10, -1.38), A(1.80, -.17, -2.12), .29, .11), .08)
KU = (A(0, .0, -1.70), A(0, .06, -2.34))
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P); d = smin(d, elips(P, A(0, -.14, 0), A(1.42, .40, 1.72)), .10); d = smin(d, smin(on_kol(P), ar_kol(P), .02), .10); d = smin(d, koni(P, KU[0], KU[1], .20, .05), .08); d = smin(d, sdf_bas(L(P)), .07); return smin(d, kabuk(P), .02)
def parca(P): return np.where(sdf_bas(L(P)) < .03, 9, np.where(kabuk(P) < .03, 1 + (P[:, 1] < .2), np.where(np.minimum(on_kol(P), ar_kol(P)) < .03, 5 + (P[:, 2] > 0), 3))).astype(int)
def _k():
    K = [("govde", None, (0, .10, 0)), ("boyun1", "govde", HAT.nokta(HAT.dg[1])), ("boyun2", "boyun1", HAT.nokta(HAT.dg[2] + .1)), ("bas", "boyun2", BAS0), ("cene", "bas", BAS0 + MEN), ("goz_L", "bas", GOZ[0]), ("goz_R", "bas", GOZ[0] * [-1, 1, 1]), ("kapak_L", "bas", GOZ[0]), ("kapak_R", "bas", GOZ[0] * [-1, 1, 1]), ("kuyruk", "govde", KU[0])]
    for s, x in (("_L", 1), ("_R", -1)): m = A(x, 1, 1); K += [("on_ust" + s, "govde", ON[0] * m), ("on_alt" + s, "on_ust" + s, ON[1] * m), ("ar_ust" + s, "govde", AR[0] * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = _k()
def agirlik(P, N):
    s, d, r, c, g = HAT.ara(P); w = {k[0]: np.zeros(len(P)) for k in KEMIK}; Q = L(P); kb = yum(.05, .02, kabuk(P)); bs = yum(-.28, -.02, Q[:, 2] + .3 * Q[:, 1]) * yum(-.62, -.45, Q[:, 1]) * (P[:, 2] > 1.9)
    s1, s2, s3 = HAT.dg[1], HAT.dg[2] + .1, HAT.L - .1; b1 = yum(s1 - .22, s1 + .22, s) * (P[:, 2] > 1.3) * (1 - kb); b2 = yum(s2 - .2, s2 + .2, s) * b1; w["govde"] += 1 - b1; w["boyun1"] += b1 - b2; w["boyun2"] += b2
    for k in w: w[k] *= 1 - bs
    R = geri(Q); al = yum(.012, -.012, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.08, .28, R[:, 2]) * bs; w["cene"] += al; w["bas"] += bs - al
    f = yum(1.02, 1.34, P[:, 0]) * yum(.10, .0, on_kol(P)) * (P[:, 2] > 0) * (1 - kb); f2 = yum(1.55, 1.95, P[:, 0]) * f; a = yum(.90, 1.20, P[:, 0] - .35 * (P[:, 2] + 1.3)) * yum(.10, .0, ar_kol(P)) * (P[:, 2] < 0) * (1 - kb); ku = yum(-1.72, -1.98, P[:, 2]) * (P[:, 0] < .4) * (1 - kb)
    for k in w: w[k] *= 1 - np.maximum(np.maximum(f, a), ku)
    w["on_ust_L"] += f - f2; w["on_alt_L"] += f2; w["ar_ust_L"] += a; w["kuyruk"] += ku * (1 - a); return w
def renk(P, N):
    x, y, z = P.T; Q = L(P); n1 = gur(P, 3.2, 1) - .5; n2 = gur(P, 10, 2) - .5; n3 = gur(P * [1, 1, .4], 34, 3) - .5; kf = kafa(Q); kafada = yum(.08, .02, kf) * (z > 2.0)
    s, d, r, c, g = HAT.ara(P); h = np.where(kafada > .5, Q[:, 1] / .4, np.where(z > 1.5, (y - c[:, 1]) / (r + .02), (y + .10) / .22))
    C = karis(DERI2 + 0 * P, DERI, yum(.1, .9, h + .6 * n1)); kr = yum(-.42, -.50, h + .15 * n2); C = karis(C, KARIN + 0 * P, kr); C = karis(C, INK, cizgi((h + .46 + .15 * n2) * .3, .008) * .7)
    b = gur(P, 5.2, 8) + .12 * n2; bm = (1 - kr) * yum(-.1, .15, h) * (1 - .75 * kafada * (Q[:, 2] > .12)); C = karis(C, KOYU + 0 * P, yum(.70, .725, b) * bm * .9); C = karis(C, INK, cizgi(b - .71, .010) * bm * .75)   # iri benekler
    kol = np.minimum(on_kol(P), ar_kol(P)); pl = yum(.04, .0, kol) * (x > 1.25); u = x * 1.0 - .55 * z; C = karis(C, INK, pl * cizgi((u * 2.6 + .25 * n2) % 1 - .5, .03) * yum(1.75, 2.0, x) * .55)
    C = C * (1 + .10 * n3 + .08 * n1)[:, None]
    # kabuk
    a, e = plaka(P); K = karis(PLAKA + 0 * P, PLAKA2, yum(.62, .12, a + .10 * n2)); ha = (a * 5.2 + .22 * n2) % 1; K = karis(K, PLAKA * .80, cizgi(ha - .5, .06) * yum(.10, .2, e) * .55); K = karis(K, OLUK + 0 * P, yum(.075, .055, e + .02 * n2)); K = karis(K, INK, cizgi(e - .072 + .02 * n2, .013) * .95)
    ys = yosun(P) + .05 * n2; my = yum(.615, .635, ys) * yum(.26, .34, y); Y = karis(YOSUN + 0 * P, YOSUN2, yum(-.25, .4, n1 + 1.1 * n3 + .5 * n2 + .6 * (ys - .75))); K = karis(K, Y, my); K = karis(K, INK, cizgi(ys - .622, .009) * yum(.26, .34, y) * .85); K = K * (1 + .12 * n3 + .10 * n1)[:, None]
    ke = kenar_ac(P); kk = np.abs((ke % 1) - .5); B = karis(KENAR + 0 * P, KENAR2, yum(.18, .05, y + .03 * n2) * .7); B = karis(B, OLUK + 0 * P, yum(.16, .10, np.hypot(kk * .8, (y - .17) * 2.2)) * .7); B = karis(B, INK, yum(.488, .497, kk) + 0); B = B * (1 + .10 * n3)[:, None]
    bn = yum(.02, -.02, bant(P) - kubbe(P)); B = karis(B, INK, cizgi(bant(P) - kubbe(P), .016) * .9); K = karis(K, B, bn); m = yum(.022, .008, kabuk(P)); C = karis(C, K, m); C = karis(C, INK, cizgi(kabuk(P) - .020, .010) * .8)
    # yüz
    R = geri(Q); us = Q[:, 1] - agiz_y(Q[:, 0], Q[:, 2]); al = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); on2 = yum(.24, .27, Q[:, 2]); C = karis(C, KARIN + 0 * P, kafada * yum(.01, -.03, al) * yum(.10, .25, Q[:, 2]) * .95)
    C = karis(C, YANAK + 0 * P, kafada * yum(.15, .08, np.linalg.norm((Q - A(.46, -.07, .40)) * [.5, 1, 1], axis=1)) * .95); der = np.where((np.abs(al) < np.abs(us)) & (us < .02), -kafa(R), -kafa(Q)); ic = kafada * on2 * yum(.034, .042, der); C = karis(C, INK, kafada * on2 * yum(.020, .026, der))
    dl = ic * (al < .02) * (np.abs(Q[:, 0]) < .20) * (Q[:, 2] < .68); C = karis(C, AGIZ + 0 * P, ic); C = karis(C, DIL + 0 * P, dl); dd = np.minimum(np.abs(us - .008), np.abs(al + .008)); C = karis(C, INK, kafada * on2 * (1 - ic) * yum(.013, .007, dd))
    ko = np.linalg.norm((Q - A(.46, .015, .235)) * [.4, 1, 1], axis=1); C = karis(C, INK, kafada * cizgi(ko - .055, .012) * (Q[:, 1] > .0) * (Q[:, 2] < .25) * .9)   # gülüş kıvrımı
    C = karis(C, INK, kafada * yum(.032, .022, np.linalg.norm((Q - A(.10, .03, .775)) * [1, .8, .5], axis=1)))
    ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; C = karis(C, DERI2 * 1.05 + 0 * P, kafada * yum(1.50, 1.40, ge + .1 * n2) * .9); C = karis(C, INK, kafada * yum(1.15, 1.10, ge)); C = karis(C, INK, kafada * cizgi(ge - 1.46, .035) * (Q[:, 1] > .27) * .8)
    return np.clip(C, 0, 1)
# --- çiçek ve ot demetleri (yalnız kabukta; ayna yok)
RENKLER = ("ff6fae", "fff6ee", "ffd23f", "b68cff", "ff8a4a", "ffc21f", "7fd13a", "3f9a34")   # 5 taç, göbek, ot, koyu ot
def yuzey(x, z):
    y = np.linspace(1.6, .2, 400); P = np.stack([np.full(400, x), y, np.full(400, z)], -1); d = kabuk(P * [1 if x >= 0 else -1, 1, 1]); i = np.argmax(d < 0); p = P[i]; q = p * [1 if x >= 0 else -1, 1, 1]; e = np.eye(3) * .06; n = birim(np.array([kabuk((q + v)[None])[0] - kabuk((q - v)[None])[0] for v in e])); return p, n * [1 if x >= 0 else -1, 1, 1]
def ekler(uvk):
    """uvk(i) → i. renk karesinin (u0,v0,u1,v1); döner P,N,U,F"""
    r = np.random.RandomState(4); P, N, U, F = [], [], [], []
    def nok(p, n, i, a, b): u0, v0, u1, v1 = uvk(i); P.append(p); N.append(n); U.append((u0 + (u1 - u0) * a, v0 + (v1 - v0) * b)); return len(P) - 1
    yer = []; 
    while len(yer) < 34:
        x, z = r.uniform(-1.15, 1.15), r.uniform(-1.45, 1.45)
        if x * x / 1.4 + z * z / 2.2 > 1 or np.hypot(x, z + .05) < .52 or any(np.hypot(x - a, z - b) < .27 for a, b in yer): continue
        p, n = yuzey(x, z)
        if yosun(p[None] * [1 if x >= 0 else -1, 1, 1])[0] < .60: continue
        yer.append((x, z))
    for k, (x, z) in enumerate(yer):
        p, n = yuzey(x, z); n = birim(n + r.normal(0, .12, 3)); t = birim(np.cross(n, A(0, 0, 1))); b = np.cross(n, t); a0 = r.uniform(0, 6.28); yon = lambda a: np.cos(a) * t + np.sin(a) * b
        if k % 3 == 2:   # ot demeti
            for j in range(5):
                a = a0 + j * 1.257; o = p + yon(a) * .05 - n * .03; uc = p + yon(a) * r.uniform(.12, .2) + n * r.uniform(.18, .30); ya = yon(a + 1.57) * .035; i = 6 + j % 2; n2 = birim(n + yon(a) * .3); q = [nok(o - ya, n2, i, .1, .9), nok(o + ya, n2, i, .9, .9), nok(uc, n2, i, .5, .1)]; F.extend([q, q[::-1]])
            continue
        R, i, bo = r.uniform(.13, .20), k % 5, r.uniform(.07, .12); c = p + n * bo; m0 = nok(c, n, i, .5, .95)
        for j in range(5):   # taç yaprakları: içbükey, uçları kalkık
            a = a0 + j * 1.2566; d = yon(a); q = [m0, nok(c + yon(a - .52) * R * .72 + n * .025, birim(n - d * .2), i, .1, .45), nok(c + d * R + n * .055, birim(n - d * .3), i, .5, .05), nok(c + yon(a + .52) * R * .72 + n * .025, birim(n - d * .2), i, .9, .45)]; F.extend([(q[0], q[1], q[2]), (q[0], q[2], q[3]), (q[0], q[2], q[1]), (q[0], q[3], q[2])])
        g0 = nok(c + n * .06, n, 5, .5, .2); hal = [nok(c + yon(a0 + j * 1.047) * R * .30 + n * .02, birim(yon(a0 + j * 1.047) + n * .5), 5, .5, .85) for j in range(6)]; F.extend([(g0, hal[j], hal[(j + 1) % 6]) for j in range(6)])
        s = [nok(p + yon(a0 + v) * .018 - n * .04, yon(a0 + v), 7, .5, .5) for v in (0, 2.1, 4.2)] + [nok(c + yon(a0 + v) * .014, yon(a0 + v), 7, .5, .3) for v in (0, 2.1, 4.2)]
        for j in range(3): l = (j + 1) % 3; F.extend([(s[j], s[l], s[3 + l]), (s[j], s[3 + l], s[3 + j])])
    P, N, U, F = map(np.array, (P, N, U, F)); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); return P, N, U, F
