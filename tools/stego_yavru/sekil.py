"""Yavru Stegosaurus: tombul gövde, kocaman göz, minicik yumuşak plakalar. 4 kat büyük ölçüyle kurulur, çıkışta OLC ile küçülür.
Kök = ayak tabanının ortası (y=0); +Y yukarı, +Z ileri, +X kendi solu. Kemiklerin duruş dönüşü birimdir."""
import os, sys, numpy as np
T_ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for a in ("yavru", "dostlar", "ptero"): sys.path.insert(0, os.path.join(T_, a))
import ortak
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
OLC = .33; H = .118; NE = .012; DUZELT = 14; KUTU = (A(-1.1, -.02, -2.4), A(1.1, 2.35, 2.1))
INK = hx("1b1420"); IRIS = hx("b4571f"); IRIS2 = hx("ffc65a"); KAPAK = hx("6fc9b2"); TIRNAK = hx("fff0d2")
SIRT, YAN, YAN2, KARIN, KIRE, YANAK, GAGA, GAGA2, AGIZ, DIL = map(hx, ("2f8f96", "58b9a6", "97dcbb", "fff0c8", "f08a5c", "ff8f98", "ffdc98", "ffb277", "d05f78", "ff9fab"))
HAT = Egri([(0, .98, -2.12), (0, .80, -1.80), (0, .74, -1.36), (0, .86, -.84), (0, .93, -.26), (0, .90, .24), (0, 1.00, .58), (0, 1.18, .82)], [.085, .135, .235, .47, .60, .55, .43, .38])
BAS0 = A(0, 1.12, .84); BUYUT = [(BAS0 + A(0, .32, .42), .80, 1.5, 1.35)]
ACIK = np.radians(9); MEN = A(0, .10, .28); GOZ_C, GOZ_R, GOZ_Y = A(.330, .39, .36), .262, birim(A(.62, .04, .78)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(10)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(10)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(134)); ALT_YON = don(GOZ_Y, KE, np.radians(-140)); KIRPIK = ()
def agiz_y(x, z): return .070 + .135 * yum(.80, .46, z) - .02 * yum(.84, 1.0, z) + .10 * np.clip(np.abs(x) / .4, 0, 1) ** 2
def geri(Q): c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
GU = Egri([(0, .20, .34), (0, .155, .62), (0, .125, .84)], [.33, .275, .195])
def kafa(Q):
    k = elips(Q, A(0, .37, .04), A(.60, .53, .56)); k = smin(k, GU.ara(Q)[1], .16); k = smin(k, elips(Q, A(.37, .14, .30), A(.24, .20, .24)), .12); return smin(k, elips(Q, GOZ_C + A(-.05, .02, -.05), A(.255, .265, .255)), .08)
def cene_alt(Q): R = geri(Q); return smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .05), R
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .05); alt, _ = cene_alt(Q); ust = np.where(Q[..., 2] < .60, np.minimum(ust, smax(k, Q[..., 2] - .52, .05)), ust); return smin(ust, alt, .02)
OK, OD, OB = A(.37, .68, .40), A(.42, .38, .32), A(.41, .14, .42); RK, RD, RB = A(.38, .74, -.58), A(.45, .40, -.42), A(.43, .14, -.62)
def bacak(P):
    on = smin(koni(P, OK, OD, .27, .185), koni(P, OD, OB, .185, .165), .06); on = smin(on, elips(P, A(.41, .085, .455), A(.205, .125, .215)), .06)
    ar = smin(koni(P, RK, RD, .36, .215), koni(P, RD, RB, .21, .17), .07); ar = smin(ar, elips(P, A(.43, .085, -.585), A(.21, .125, .22)), .06); return on, ar
TIR = [A(x + .155 * np.sin(a), .062, z + .185 * np.cos(a)) for x, z in ((.41, .455), (.43, -.585)) for a in np.radians((-36, 8, 52))]
def tirnak(P):
    d = 9.
    for c in TIR: d = np.minimum(d, elips(P, c, A(.066, .068, .062)))
    return d
DK = [(A(.05, .88, -1.80), A(.27, 1.05, -1.93)), (A(.04, .97, -2.01), A(.21, 1.19, -2.17))]   # kuyruk ucunda dört yumuşak diken
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P); d = smin(d, elips(P, A(0, .82, -.14), A(.66, .56, .86)), .12); on, ar = bacak(P); d = smin(d, smin(on, ar, .06), .10); d = smin(d, sdf_bas(P - BAS0), .10); d = smin(d, tirnak(P), .015); return smax(d, -P[..., 1], .03)
def parca(P): Q = P - BAS0; on, ar = bacak(P); return (np.where((Q[:, 2] > -.30) & (Q[:, 1] > -.12), 90 + (Q[:, 2] > .62), np.where(np.minimum(on, ar) < .03, 50 + (P[:, 2] > 0), np.floor((P[:, 2] + 3) / .95)))).astype(int)
# --- iskelet
def kemik():
    K = [("kok", None, (0, 0, 0)), ("govde", "kok", (0, .84, -.42)), ("gogus", "govde", (0, .88, .12)), ("boyun1", "gogus", (0, 1.02, .56)), ("bas", "boyun1", BAS0), ("cene", "bas", BAS0 + MEN), ("kuyruk1", "govde", (0, .84, -.92)), ("kuyruk2", "kuyruk1", (0, .75, -1.34)), ("kuyruk3", "kuyruk2", (0, .80, -1.76))]
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("goz" + s, "bas", GOZ[0] * m), ("kapak" + s, "bas", GOZ[0] * m), ("altkapak" + s, "bas", GOZ[0] * m), ("kas" + s, "bas", (GOZ[0] + A(-.03, .30, .05)) * m), ("gulus" + s, "bas", (BAS0 + A(.34, .20, .44)) * m)]
        K += [("on_ust" + s, "gogus", OK * m), ("on_alt" + s, "on_ust" + s, OD * m), ("on_ayak" + s, "on_alt" + s, OB * m), ("ar_ust" + s, "govde", RK * m), ("ar_alt" + s, "ar_ust" + s, RD * m), ("ar_ayak" + s, "ar_alt" + s, RB * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = kemik(); NOKTA = dict(burun=("bas", BAS0 + A(0, .16, 1.02)))
def agirlik(P, N=None):
    x, y, z = P.T; x = np.abs(x); P = np.stack([x, y, z], -1); Q = P - BAS0; w = {k[0]: np.zeros(len(P)) for k in KEMIK}; e = Q[:, 2] + .7 * Q[:, 1]
    bs = yum(-.27, .03, e); by = yum(-.66, -.22, e) * yum(.45, .8, y); gg = yum(-.45, .20, z); k1, k2, k3 = yum(-.72, -1.08, z), yum(-1.16, -1.50, z), yum(-1.62, -1.88, z); ku = k1
    w["bas"] += bs; w["boyun1"] += (1 - bs) * by; g = (1 - bs) * (1 - by); w["gogus"] += g * gg; w["govde"] += g * (1 - gg) * (1 - ku); q = g * (1 - gg) * ku; w["kuyruk1"] += q * (1 - k2); w["kuyruk2"] += q * k2 * (1 - k3); w["kuyruk3"] += q * k2 * k3
    R = geri(Q); al = yum(.045, .022, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.26, .52, R[:, 2]) * bs; gl = np.exp(-(np.linalg.norm(Q - A(.36, .20, .44), axis=1) / .16) ** 2) * .8 * bs * (1 - al); w["cene"] += al; w["gulus_L"] += gl; w["bas"] = np.maximum(w["bas"] - al - gl, 0)
    on, ar = bacak(P)
    for dd, ad, oz in ((on, "on", .40), (ar, "ar", -.55)):
        b = yum(.10, -.02, dd) * yum(.84, .52, y) * (np.abs(z - oz) < .55) * (1 - bs)
        for k in w: w[k] *= 1 - b
        a = yum(.50, .29, y); f = yum(.22, .12, y); w[ad + "_ust_L"] += b * (1 - a); w[ad + "_alt_L"] += b * a * (1 - f); w[ad + "_ayak_L"] += b * a * f
    return w
GOVDE, GOVDE2 = YAN, YAN2
# --- boya
BN = [(A(.42, 1.36, -.20), .105), (A(.56, 1.12, -.52), .085), (A(.60, 1.10, .06), .070), (A(.34, 1.30, -.68), .070), (A(.30, 1.08, -1.02), .075), (A(.63, .86, -.86 + .1), .060), (A(.20, .96, -1.30), .060), (A(.42, 1.30, .22), .060), (A(.22, .70, -1.10), .045), (A(.14, .90, -1.60), .045)]
def renk(P, N):
    s, d, r, c, g = HAT.ara(P); x, y, z = P.T; Q = P - BAS0; n1 = gur(P, 2.4, 1) - .5; n2 = gur(P, 7, 2) - .5; n3 = gur(P * [1, 1, .4], 30, 3) - .5; on, ar = bacak(P); kb = sdf_bas(Q)
    kf = yum(.12, -.03, kb) * yum(-.62, -.24, Q[:, 2] + .35 * Q[:, 1]) * yum(-.20, -.10, Q[:, 1]); bc = np.maximum(yum(.17, -.02, on), yum(.17, -.02, ar)) * yum(.92, .50, y)
    hz = yum(-.62, -1.12, z); h = (y - c[:, 1]) / (r + .02) * hz + (y - .90) / .58 * (1 - hz)
    H1 = .50 + .14 * np.sin(z * 7.4 + 1.2 * np.sin(z * 3.1)) + .07 * np.sin(z * 17 + 2) + .12 * n2; H2 = -.42 + .10 * n1 + .05 * np.sin(z * 9)
    C = karis(YAN2 + 0 * P, YAN, yum(-.5, .4, h + .5 * n1)); kr = yum(H2 + .02, H2 - .02, h) * (1 - bc) * (1 - kf) * yum(-1.9, -1.7, z); C = karis(C, KARIN, kr); C = karis(C, INK, 0 * kr * cizgi(((z * 5.2 + .1 * n2 + .3 * np.abs(h)) % 1) - .5, .030) * yum(H2 - .05, H2 - .22, h) * .35)
    st = yum(H1 - .02, H1 + .02, h) * (1 - bc) * (1 - kf); C = karis(C, karis(SIRT + 0 * P, hx("3f7fb0"), yum(.0, .5, n1 + .4 * n3)), st); C = karis(C, INK, cizgi((h - H1) * .5, .010 + .006 * n1) * (1 - bc) * (1 - kf) * .75)
    b = np.full(len(P), 9.)
    for pp, k in BN: b = np.minimum(b, np.linalg.norm(P - pp, axis=1) - k)
    b = b + .022 * n2; m = (1 - kf) * (1 - bc); C = karis(C, KIRE * (1 + .15 * n3[:, None]), yum(.008, -.008, b) * m); C = karis(C, hx("ffc08a"), yum(.006, -.006, b + .045) * m * .8); C = karis(C, INK, cizgi(b, .010) * m * .8)
    C = karis(C, karis(YAN + 0 * P, SIRT, yum(.55, .20, y) * .55), bc)
    for yy in (.40, .33): C = karis(C, INK, bc * cizgi(y - yy - .018 * np.cos((z + x) * 11), .008) * yum(.0, .2, n2 + .15) * .5)
    C = karis(C, np.minimum(C * 1.12 + .03, 1), yum(.12, .28, n3) * (1 - kf) * .7); C = karis(C, C * [.86, .90, .95], yum(-.12, -.30, n3) * (1 - kf) * .6)
    # yüz
    F = karis(YAN2 + 0 * P, YAN, yum(.28, .85, Q[:, 1] + .25 * n1 - .30 * Q[:, 2])); F = karis(F, KARIN, yum(.30, .10, Q[:, 1] + .1 * n2) * yum(-.25, .1, Q[:, 2])); tp = yum(.02, -.02, np.hypot(x * 1.0, Q[:, 2] + .20) - .40 + .05 * n2 + .05 * np.cos(np.arctan2(x, Q[:, 2] + .2) * 5)) * yum(.62, .72, Q[:, 1]); F = karis(F, SIRT, tp); F = karis(F, INK, cizgi(tp - .5, .3) * .7)
    for cx, cy, cz, rr in ((.0, .86, .28, .048), (.12, .86, .20, .034), (.50, .56, -.18, .060), (.55, .36, -.10, .042), (.42, .72, -.12, .040)): q = np.linalg.norm(Q - A(cx, cy, cz), axis=1) - rr * 1.15 + .015 * n2; F = karis(F, KIRE, yum(.008, -.008, q)); F = karis(F, INK, cizgi(q, .009) * .7)
    C = karis(C, F, kf); C = karis(C, np.minimum(C * 1.08 + .02, 1), yum(.12, .28, n3) * kf * .5); zz = Q[:, 2]
    gz = yum(.70, .745, zz - .10 * x + .02 * n2 + .06 * np.sin(Q[:, 1] * 22) * .4); G = karis(GAGA + 0 * P, GAGA2, yum(.86, 1.06, zz) * .7); C = karis(C, G, gz * kf); C = karis(C, INK, cizgi(gz - .5, .2) * kf * .65 * (Q[:, 1] > agiz_y(Q[:, 0], zz) + .03))
    C = karis(C, YANAK, kf * yum(.22, .06, np.linalg.norm((Q - A(.46, .15, .36)) * [.7, 1.1, .9], axis=1)) * .95); ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; C = karis(C, hx("fff6e0"), kf * yum(1.24, 1.19, ge)); C = karis(C, INK, kf * yum(1.115, 1.07, ge)); C = karis(C, INK, kf * yum(.040, .028, np.linalg.norm((Q - A(.095, .285, .93)) * [1, .8, .5], axis=1)))
    R = geri(Q); ustte = Q[:, 1] - agiz_y(Q[:, 0], zz); altta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); der = np.where((np.abs(altta) < np.abs(ustte)) & (ustte < .03), -kafa(R), -kafa(Q)); on2 = yum(.50, .54, zz) * kf; icy = on2 * yum(.016, .024, der); C = karis(C, AGIZ, icy); C = karis(C, DIL, icy * (altta < .04) * (x < .15)); C = karis(C, INK, (1 - icy) * on2 * yum(.014, .007, np.minimum(np.abs(ustte - .008), np.abs(altta + .008)))); C = karis(C, INK, kf * cizgi(ustte + .01, .016) * yum(.38, .44, zz) * yum(.58, .55, zz))
    t = tirnak(P); C = karis(C, TIRNAK, yum(.014, .004, t)); C = karis(C, INK, cizgi(t - .014, .009) * .85); return np.clip(C, 0, 1)
# --- plakalar: iki sıra, şaşırtmalı; (hat boyunca s, boy, yan işareti)
def plakalar():
    s0, s1 = HAT.dg[6] + .02, HAT.dg[1] + .06; n = 13; L = []
    for i in range(n):
        u = i / (n - 1); L.append((s0 + (s1 - s0) * u, .15 + .27 * np.sin(np.pi * np.clip(.08 + u * .92, 0, 1) ** .85) ** 1.3, 1 if i % 2 == 0 else -1))
    return L
def plaka_ag(s, B, yan):
    c = HAT.nokta(s); t = birim(HAT.nokta(s + .03) - HAT.nokta(s - .03)); up = birim(np.cross(t, A(1, 0, 0))); up = up if up[1] > 0 else -up; o = birim(up * np.cos(.26) + A(yan, 0, 0) * np.sin(.26)); q = c + o * 1.3
    for _ in range(60): q = q - o * sdf(q[None])[0] * .8
    o = birim(o - t * .10); n = birim(np.cross(t, o)); t = np.cross(o, n); q = q - o * .05; nr, nh = 8, 10; P, U, F = [], [], []
    for j in range(nr):
        v = j / nr; w = B * np.interp(v, [0, .15, .35, .55, .75, .9, 1], [.40, .47, .50, .43, .28, .145, .06]); k = B * .11 * (1 - .5 * v)
        for a in np.arange(nh) * 2 * np.pi / nh: P.append(q + o * (B * 1.12 * v) + t * (np.cos(a) * w - B * .06 * v) + n * np.sin(a) * k * (1 if abs(np.sin(a)) > .1 else 0)); U.append((.5 + .5 * np.cos(a) * w / (B * .52), v))
    P.append(q + o * B * 1.09 - t * B * .06); U.append((.5, 1.)); P = np.array(P); U = np.array(U)
    for j in range(nr - 1):
        for a in range(nh): b = (a + 1) % nh; i = j * nh; F += [(i + a, i + b, i + nh + b), (i + a, i + nh + b, i + nh + a)]
    for a in range(nh): F.append(((nr - 1) * nh + a, (nr - 1) * nh + (a + 1) % nh, nr * nh))
    return P, U, np.array(F), q
def plaka_doku(w, h):
    x, y = np.meshgrid((np.arange(w) + .5) / w * 2 - 1, (np.arange(h) + .5) / h); P = np.stack([x, y, 0 * x], -1); n = gur(P, 6, 5) - .5; C = karis(hx("ffb04a") + 0 * P, hx("ff7a62"), yum(.12, .50, y + .12 * n)); C = karis(C, hx("a062ee"), yum(.52, .92, y + .15 * n))
    ek = np.interp(y, [0, .15, .35, .55, .75, .9, 1], [.40, .47, .50, .43, .28, .145, .06]) / .52; C = karis(C, np.minimum(C * 1.18 + .06, 1), yum(.55, .1, np.abs(x) / ek) * .7)
    dm = np.abs(((np.abs(x) / ek * 3 + y * 4.0) % 1) - .5); C = karis(C, C * [.82, .66, .80], yum(.10, .04, dm) * yum(.95, .8, y) * .55); C = karis(C, INK, yum(.80, .93, np.abs(x) / ek) * .92); C = karis(C, INK, yum(.93, .985, y) * .9); C = karis(C, C * .72, yum(.10, 0, y)); return C
