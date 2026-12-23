"""Baba Stegosaurus: biçim, plaka, diken, iskelet, ağırlık, boya. Kök = yerde, gövdenin altında (ayak tabanı y=0). Ağız ACIK kadar açık durur.
Eksen: +Y yukarı, +Z ileri, +X kendi solu. Metre. Kemiklerin duruş dönüşü birimdir."""
import os, sys, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dostlar"))
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
from scipy.interpolate import PchipInterpolator
H = .108; NE = .008; DUZELT = 14; KUTU = (A(-1.35, -.06, -4.75), A(1.35, 3.1, 4.0))
INK = hx("1b1420"); IRIS = hx("c9702a"); IRIS2 = hx("ffc65a")
SIRT, GOVDE, GOVDE2, KARIN, BENEK, BENEK2, YANAK, GAGA, GAGA2, AGIZ, DIL, TIRNAK, KAPAK = map(hx, ("1f7c78", "48b592", "a0e3b2", "fff0cb", "f07a48", "ffb765", "ff8f86", "ffd694", "f2a55c", "c8506f", "ff9fab", "fff0d2", "66c9a4"))
EN = 1.13   # gövde boyundan dar
HAT = Egri([(0, 1.78, -4.42), (0, 1.66, -3.90), (0, 1.55, -3.25), (0, 1.59, -2.60), (0, 1.79, -1.95), (0, 2.03, -1.20), (0, 2.08, -.40), (0, 1.91, .45), (0, 1.66, 1.15), (0, 1.47, 1.75), (0, 1.42, 2.20), (0, 1.48, 2.60)], [.085, .15, .24, .36, .56, .89, 1.00, .93, .71, .49, .385, .36])
def sz(z): return float(np.interp(z, HAT.p[:, 2], HAT.t))
BAS0 = A(0, 1.48, 2.55); BUYUT = [(BAS0 + A(0, .05, .55), 1.0, 1.7, 2.35)]
ACIK = np.radians(17); DURUS = np.radians(9)   # ağ 17° açık örülür (dudaklar yapışmasın), 9°'ye kapatılıp paketlenir
MEN = A(0, -.03, .24)
GOZ_C, GOZ_R, GOZ_Y = A(.285, .275, .43), .200, birim(A(.70, .10, .72)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
_k = np.radians(7)   # kapak dışa yatık: yumuşak, iyi niyetli bakış
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(_k) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(_k))); KAPAK_YON = don(GOZ_Y, KE, np.radians(142)); ALT_YON = don(GOZ_Y, KE, np.radians(-142))
def agiz_y(x, z): return -.075 + .155 * yum(.84, .40, z) - .030 * np.exp(-((z - .92) / .20) ** 2) - .045 * yum(1.0, 1.28, z) + .06 * np.clip(np.abs(x) / .32, 0, 1) ** 2
def geri(Q): c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
GU = Egri([(0, .10, .34), (0, .045, .62), (0, .005, .88), (0, -.045, 1.07)], [.33, .285, .235, .165])
def kafa(Q):
    k = elips(Q, A(0, .15, .20), A(.395, .385, .47)); s, d, r, c, g = GU.ara(Q); k = smin(k, d, .16); k = smin(k, elips(Q, A(.245, -.005, .42), A(.165, .165, .22)), .10)
    k = smin(k, elips(Q, A(.085, .13, 1.04), A(.075, .06, .09)), .06)   # burun kabartısı
    return smin(k, elips(Q, GOZ_C + A(-.055, .035, -.05), A(.205, .215, .215)), .07)
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .035); R = geri(Q); alt = smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .035); ust = np.where(Q[..., 2] < .52, np.minimum(ust, smax(k, Q[..., 2] - .46, .04)), ust); return smin(ust, alt, .012)
AR = [A(.52, 1.85, -1.02), A(.66, 1.10, -.64), A(.60, .41, -1.02), A(.62, .13, -.90)]; ON = [A(.50, 1.46, .98), A(.69, .88, .76), A(.60, .33, 1.00), A(.62, .12, 1.08)]
def bacaklar(P):
    a = smin(koni(P, AR[0], AR[1], .60, .345), koni(P, AR[1], AR[2], .33, .225), .10); a = smin(a, elips(P, AR[3], A(.285, .165, .34)), .12); a = smax(a, .02 - P[..., 1], .05)
    o = smin(koni(P, ON[0], ON[1], .44, .27), koni(P, ON[1], ON[2], .255, .195), .08); o = smin(o, elips(P, ON[3], A(.25, .15, .30)), .10); o = smax(o, .02 - P[..., 1], .05); return a, o
TIR = [A(c[0] + a * np.sin(q), .085, c[2] + b * np.cos(q)) for c, a, b in ((AR[3], .235, .295), (ON[3], .205, .26)) for q in np.radians((-42, 2, 46))]
def tirnak(P): return np.min([elips(P, u, A(.082, .085, .075)) for u in TIR], 0)
def govde_(P): s, d, r, c, g = HAT.ara(P * [EN, 1, 1]); return s, d * (.5 / EN + .5), r, c, g
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = govde_(P); a, o = bacaklar(P); d = smin(d, a, .20); d = smin(d, o, .18); b = sdf_bas(P - BAS0); d = smin(d, b, .13 * yum(3.05, 2.80, P[..., 2]) + .015); return smin(d, tirnak(P), .012)
def parca(P):
    Q = P - BAS0; s = HAT.ara(P)[0]; a, o = bacaklar(P); on = Q[:, 2] > .05
    return np.where(on, 90 + (Q[:, 2] > .72) + 2 * (Q[:, 1] < agiz_y(Q[:, 0], Q[:, 2]) - .02) * (Q[:, 2] > .5), np.where(np.minimum(a, o) < .05, np.where(a < o, 50, 55) + (P[:, 1] > .9), np.floor(s / 1.3))).astype(int)
# --- plaka: iki sıra, dönüşümlü. Yerel: u = sırt boyunca (+ öne), v = yukarı, n = dış yüz
P_BOY = PchipInterpolator([-3.75, -3.2, -2.4, -1.6, -.8, -.1, .8, 1.6, 2.35], [.26, .38, .66, .98, 1.20, 1.12, .84, .52, .32]); P_KES = PchipInterpolator([0, .12, .28, .46, .66, .84, .95, 1.], [.60, .76, .94, 1., .80, .46, .20, 0.])
def plakalar():
    L = []; z = 2.30; i = 0
    while z > -3.62:
        h = float(P_BOY(z)); w = .42 * h + .06; s = sz(z); c = HAT.nokta(s); g = birim(HAT.nokta(s + .03) - HAT.nokta(s - .03)); r = float(np.interp(s, HAT.t, HAT.r)); yan = 1 if i % 2 == 0 else -1; a = np.radians(9 + 11 * yum(.35, 1.0, r)); up = birim(np.cross(g, A(1, 0, 0))); up = up if up[1] > 0 else -up
        o = birim(A(1, 0, 0) * np.sin(a) + up * np.cos(a)); q = c + o * r
        for _ in range(30): q = q - o * sdf(q[None])[0] * .8
        yk = birim(up * np.cos(a * 1.35) + A(1, 0, 0) * np.sin(a * 1.35)); n = birim(np.cross(yk, g)); n = n if n[0] > 0 else -n; t = birim(np.cross(n, yk)); t = t if t[2] > 0 else -t; b = np.radians(43); t, n = t * np.cos(b) - n * np.sin(b), n * np.cos(b) + t * np.sin(b)   # dış yüz öne döner: önden de görünür
        yk = birim(yk * np.cos(.16) - t * np.sin(.16)); t = birim(np.cross(yk, n)); t = t if t[2] > 0 else -t; m = A(yan, 1, 1); L.append(dict(q=q * m, yk=yk * m, t=t * m, n=n * m, h=h, w=w, s=s, z=z, yan=yan)); z -= (.95 * w + .03); i += 1
    return L
def plaka_ag(p, cel, nv=8, nu=6):
    """(P, UV, F): kapalı mercek kesit; cel=(sütun, satır) 3x2 hücre"""
    V = np.r_[-.16 / p["h"], np.linspace(0, .97, nv) ** .95]; P, U, F = [], [], []; K = 2 * nu
    for v in V:
        vv = max(v, 0); hw = p["w"] * float(P_KES(vv)); th = (.026 + .050 * p["h"]) * (1 - .62 * vv) * (1 + 1.1 * np.exp(-vv / .09)); kay = -.10 * p["h"] * vv ** 1.6
        for j in range(K):
            f = 2 * np.pi * j / K; a = np.cos(f); b = np.sin(f); a = np.sign(a) * abs(a) ** .85; P.append(p["q"] + p["yk"] * v * p["h"] + p["t"] * (a * hw + kay) + p["n"] * b * th); U.append((a * float(P_KES(vv)), vv, b))
    P.append(p["q"] + p["yk"] * p["h"] * 1.0 + p["t"] * -.10 * p["h"]); U.append((0, 1, 0)); n = len(V)
    for i in range(n - 1):
        for j in range(K): a, b = i * K + j, i * K + (j + 1) % K; F += [(a, b, b + K), (a, b + K, a + K)]
    for j in range(K): F.append(((n - 1) * K + j, (n - 1) * K + (j + 1) % K, n * K))
    P, U, F = np.array(P), np.array(U), np.array(F); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); o = P[F].mean(1) - P.mean(0)
    if (fn * o).sum() < 0: F = F[:, ::-1]
    c, r = cel; uv = np.stack([(c + .5 + U[:, 0] * .44) / 3, (r + .97 - U[:, 1] * .93) / 2], -1); return P, uv, F
DIKEN = [(A(.05, 1.68, -3.93), birim(A(.80, .42, -.42)), .78, .105), (A(.03, 1.75, -4.26), birim(A(.62, .40, -.68)), .70, .095)]
# --- iskelet
SIRA = ["kuyruk5", "kuyruk4", "kuyruk3", "kuyruk2", "kuyruk1", "govde", "gogus", "boyun1", "boyun2", "boyun3"]
JZ = dict(kuyruk5=-3.98, kuyruk4=-3.50, kuyruk3=-3.00, kuyruk2=-2.45, kuyruk1=-1.80, gogus=.20, boyun1=1.22, boyun2=1.70, boyun3=2.15)
PL = plakalar()
def ust_nokta(z):
    q = A(0, 3.6, z)
    for _ in range(40): q = q - A(0, 1, 0) * sdf(q[None])[0] * .8
    return q
def kemik_bul(s):   # s'deki sırt hangi kemikte
    b = [sz(JZ[k]) for k in SIRA if k != "govde"]; return SIRA[int(np.searchsorted(b, s))]
ARKA, ONB = ("arkaust", "arkaalt", "arkaayak"), ("onust", "onalt", "onayak")
def kemik():
    K = [("kok", None, (0, 0, 0)), ("govde", "kok", (0, 1.85, -.85)), ("gogus", "govde", HAT.nokta(sz(.20)))]; u = "gogus"
    for n in ("boyun1", "boyun2", "boyun3"): K.append((n, u, HAT.nokta(sz(JZ[n])))); u = n
    K += [("bas", "boyun3", BAS0), ("cene", "bas", BAS0 + MEN)]; u = "govde"
    for i in range(1, 6): K.append(("kuyruk%d" % i, u, HAT.nokta(sz(JZ["kuyruk%d" % i])))); u = "kuyruk%d" % i
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("goz" + s, "bas", GOZ[0] * m), ("kapak" + s, "bas", GOZ[0] * m), ("altkapak" + s, "bas", GOZ[0] * m), ("kas" + s, "bas", (GOZ[0] + A(-.045, .198, .055)) * m), ("gulus" + s, "bas", (BAS0 + A(.25, .06, .46)) * m)]
        for ad, J, u in ((ARKA, AR, "govde"), (ONB, ON, "gogus")): K += [(ad[0] + s, u, J[0] * m), (ad[1] + s, ad[0] + s, J[1] * m), (ad[2] + s, ad[1] + s, J[2] * m)]
    for i, p in enumerate(PL): K.append(("plaka_%02d" % (i + 1), kemik_bul(p["s"]), p["q"]))
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
karis1 = lambda a, b, t: a + (b - a) * t
KEMIK = kemik()
NOKTA = dict(burun=("bas", BAS0 + A(0, 0, 1.24)), agiz_ici=("bas", BAS0 + A(0, -.09, .82)), oturma=("gogus", ust_nokta(.98)), oturma2=("gogus", ust_nokta(.42)), kuyruk_uc=("kuyruk5", A(0, 1.80, -4.50)))
for i, z in enumerate((-3.6, -2.8, -2.0, -1.2, -.4, .4, 1.2, 1.9)): NOKTA["sirt%d" % (i + 1)] = (kemik_bul(sz(z)), ust_nokta(z))
def agirlik(P, N=None):
    s, d, r, c, g = HAT.ara(P * [EN, 1, 1]); x, y, z = P.T; Q = P - BAS0; w = {k[0]: np.zeros(len(P)) for k in KEMIK}; bs = yum(-.34, .04, Q[:, 2] + .25 * Q[:, 1]) * (z > 2.)
    D = [sz(JZ[k]) for k in SIRA if k != "govde"]; gn = (.16, .20, .24, .28, .42, .62, .34, .24, .20); k = [yum(q - e, q + e, s) for q, e in zip(D, gn)]; kal = np.ones(len(P))
    for i, n in enumerate(SIRA): ust = k[i] if i < 9 else np.zeros(len(P)); w[n] += kal * (1 - ust); kal = kal * ust
    for n in w: w[n] *= 1 - bs
    R = geri(Q); ta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); tu = agiz_y(Q[:, 0], Q[:, 2]) - Q[:, 1]; ar = np.where(ta <= 0, 0, np.where(tu <= 0, 1, ta / (np.abs(ta) + np.abs(tu) + 1e-6))); al = yum(.56, .44, ar) * yum(.24, .46, R[:, 2]) * bs; gl = np.exp(-(np.linalg.norm(Q - A(.27, .04, .47), axis=1) / .13) ** 2) * .8 * bs; al = al * (1 - gl * .6)
    w["cene"] += al; w["gulus_L"] += gl * (1 - al); w["bas"] += np.maximum(bs - al - gl * (1 - al), 0)
    a, o = bacaklar(P)
    for n, m, y0, y1, (d1, d2), (b1, b2) in ((ARKA, a, 2.20, 1.25, (1.40, .86), (.58, .29)), (ONB, o, 1.70, 1.02, (1.12, .66), (.47, .23))):
        b = yum(.17, .03, m) * yum(y0, y1, y) * yum(.05, .30, x); e1, e2 = yum(d1, d2, y), yum(b1, b2, y)
        for q in w: w[q] *= 1 - b
        w[n[0] + "_L"] += b * (1 - e1); w[n[1] + "_L"] += b * e1 * (1 - e2); w[n[2] + "_L"] += b * e1 * e2
    return w
# --- boya
R_ = np.random.default_rng(11)
def _ben():
    B = []
    for s in np.linspace(sz(-3.3), sz(2.0), 30):
        c = HAT.nokta(s); r = np.interp(s, HAT.t, HAT.r); u = R_.uniform(.05, .72); B.append((c + r * A(np.sqrt(1 - u * u) / EN, u, 0), R_.uniform(.05, .115) * (.55 + .6 * r)))
    return B
BN = _ben()
def renk(P, N):
    s, d, r, c, g = HAT.ara(P * [EN, 1, 1]); x, y, z = P.T; Q = P - BAS0; n1 = gur(P, 1.7, 1) - .5; n2 = gur(P, 6, 2) - .5; n3 = gur(P * [1, 1, .4], 22, 3) - .5
    kafada = yum(-.10, .10, Q[:, 2] + .25 * Q[:, 1]); a, o = bacaklar(P); lg = np.minimum(a, o); up = birim(np.cross(g, A(1, 0, 0) + 0 * P)); up = up * np.where(up[:, 1:2] < 0, -1, 1); h = ((P - c) * up).sum(-1) / (r + 1e-6); bc = yum(.06, -.03, lg) * yum(1.58, 1.14, y)
    dalga = .07 * np.sin(s * 7 + 1.4 * np.sin(s * 3)) + .05 * np.sin(s * 17) + .08 * n2; H1 = .55 + dalga; H2 = -.38 + .05 * np.sin(s * 9) + .06 * n2
    C = karis(GOVDE2 + 0 * P, GOVDE, yum(-.55, .30, h + .5 * n1)); C = karis(C, GOVDE * [.62, .90, .98], yum(.3, .75, h + .35 * n1)); C = karis(C, karis(GOVDE + 0 * P, SIRT, yum(1.0, .1, y) * .55), bc)
    ic = yum(.05, -.35, N[:, 0]) * bc; C = karis(C, C * [.74, .80, .88], ic * .5)
    lm = yum(.036, .024, lg - .012 * n2); kar = yum(H2 + .02, H2 - .02, h) * (1 - lm) * (1 - kafada); C = karis(C, KARIN, kar); kc = np.abs(((s * 4.6 + .3 * n1) % 1) - .5); C = karis(C, INK, kar * yum(.055, .025, kc) * yum(H2 - .04, H2 - .16, h) * .75); C = karis(C, INK, cizgi((h - H2) * r, .013 + .008 * n1) * (1 - lm) * (1 - kafada) * .8); C = karis(C, INK, cizgi(lg - .030 - .012 * n2, .012 + .006 * n1) * yum(H2 + .02, H2 - .02, h) * (1 - kafada) * yum(.80, .95, y) * .7)   # karın-bacak sınırı
    st = yum(-.02, .02, h - H1) * (1 - bc) * (1 - kafada); C = karis(C, SIRT, st); C = karis(C, INK, cizgi((h - H1) * r, .013 + .012 * n1) * (1 - bc) * (1 - kafada) * .85)
    b = np.full(len(P), 9.)
    for p, k in BN: b = np.minimum(b, np.linalg.norm((P - p) * [1, 1, .85], axis=1) - k)
    b = b + .030 * n2; bm = (1 - kafada) * yum(-.25, -.1, h); C = karis(C, BENEK * (1 + .10 * n3[:, None]), yum(.006, -.006, b) * bm); C = karis(C, BENEK2, yum(.006, -.006, b + .055) * bm); C = karis(C, INK, cizgi(b, .010) * bm * .85)
    # pul: kısa yay darbeleri
    ph = np.arctan2(x * EN, h * r + 1e-6); i0 = np.floor(s * 4.4); pu = np.abs(((ph * r * 3.4 + .5 * (i0 % 2)) % 1) - .5); py = (s * 4.4) % 1; yay_ = np.abs(py - .30 - 1.0 * pu ** 2); C = karis(C, C * [.60, .74, .80], yum(.10, .04, yay_) * yum(.46, .36, pu) * yum(.02, .18, n1 + .10) * (1 - kafada) * (1 - bc) * (1 - kar) * .75)
    C = karis(C, np.minimum(C * 1.14 + .03, 1), yum(.14, .27, n3) * (1 - kafada) * .7); C = C * (1 + .07 * n3 + .08 * n1)[:, None]
    for yy, m in ((.55, a), (.46, a), (.44, o), (.36, o)): C = karis(C, INK, yum(.05, -.02, m) * (m <= lg + 1e-6) * cizgi(y - yy - .035 * np.cos((z + x) * 9), .010) * yum(-.1, .15, n2 + .12) * .7)   # bilek kırışığı
    pt = tirnak(P); C = karis(C, TIRNAK * (1 + .1 * n3[:, None]), yum(.018, .006, pt)); C = karis(C, INK, cizgi(pt - .017, .010) * .9); C = karis(C, INK, yum(.035, .015, y) * .7)
    # yüz
    R = geri(Q); ym = agiz_y(Q[:, 0], Q[:, 2]); ustte = Q[:, 1] - ym; altta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); zz = Q[:, 2]
    F = karis(GOVDE2 + 0 * P, GOVDE, yum(.02, .42, Q[:, 1] + .2 * n1)); F = karis(F, SIRT, yum(-.015, .015, Q[:, 1] - .40 - .10 * np.cos(x * 9) + .22 * yum(.15, .75, zz) + .05 * n2) * yum(.72, .60, zz)); F = karis(F, INK, cizgi(Q[:, 1] - .40 - .10 * np.cos(x * 9) + .22 * yum(.15, .75, zz) + .05 * n2, .012) * yum(.72, .62, zz) * .85)
    kb = Q[:, 1] - karis1(ym - .020, -.150 + .02 * np.sin(zz * 14), yum(.52, .02, zz)) - .012 * n2; F = karis(F, KARIN, yum(.012, -.012, kb)); F = karis(F, INK, cizgi(kb, .012 + .006 * n1) * yum(.47, .41, zz) * .8)
    gz = yum(.80, .92, zz + .10 * np.abs(Q[:, 0]) + .025 * np.sin(Q[:, 1] * 34) + .04 * n2); G = karis(GAGA + 0 * P, GAGA2, yum(.95, 1.25, zz + .2 * n1)); G = karis(G, hx("fff2c4"), yum(.08, .17, Q[:, 1]) * .6); F = karis(F, G * (1 + .08 * n3[:, None]), gz); F = karis(F, INK, cizgi(gz - .5, .20) * .8 * (ustte > .02))
    F = karis(F, YANAK, yum(.20, .07, np.linalg.norm((Q - A(.33, .03, .47)) * [.6, 1.05, .9], axis=1)) * .92)
    for q in (A(.16, .24, .72), A(.09, .30, .62), A(.20, .33, .10)): m = np.linalg.norm(Q - q, axis=1) - .034; F = karis(F, BENEK, yum(.006, -.006, m)); F = karis(F, INK, cizgi(m, .007) * .8)   # çiller
    ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; F = karis(F, hx("e9fff0"), yum(1.30, 1.24, ge)); F = karis(F, INK, yum(1.12, 1.08, ge))
    F = karis(F, INK, yum(.036, .026, np.linalg.norm((Q - A(.115, .165, 1.09)) * [1, 1, .75], axis=1)))
    der = np.where((np.abs(altta) < np.abs(ustte)) & (ustte < .02), -kafa(R), -kafa(Q)); on2 = yum(.43, .47, zz); icy = on2 * yum(.022, .030, der); F = karis(F, karis(INK + 0 * P, AGIZ, yum(.46, .56, zz)), icy); F = karis(F, DIL, icy * (altta < .03) * (np.abs(Q[:, 0]) < .15 - .06 * zz) * (zz < 1.05)); dud = np.minimum(np.abs(ustte - .006), np.abs(altta + .006)); F = karis(F, INK, (1 - icy) * on2 * yum(.017, .009, dud))
    F = karis(F, INK, cizgi(ustte + .008, .014) * yum(.30, .36, zz) * yum(.49, .46, zz)); F = F * (1 + .06 * n3)[:, None]
    return np.clip(karis(C, F, kafada), 0, 1)
def plaka_doku(W=1024):
    im = np.zeros((W, W, 3)); hh = W // 2
    for i in range(6):
        c, r = i % 3, i // 3; x0 = c * W // 3; x1 = (c + 1) * W // 3; px, py = np.meshgrid((np.arange(x1 - x0) + .5) / (x1 - x0), (np.arange(hh) + .5) / hh); a = (px - .5) / .44; v = (.97 - py) / .93; Q = np.stack([a + 7 * i, v * 2.3, 0 * a], -1); n1 = gur(Q, 1.6, 31) - .5; n2 = gur(Q, 5, 32) - .5; n3 = gur(Q * [1, .5, 1], 20, 33) - .5
        k = P_KES(np.clip(v, 0, 1)); ken = np.minimum((k - np.abs(a)) * .42, (1 - v) * .55); C = karis(np.broadcast_to(hx("ffa03c"), a.shape + (3,)), hx("ff6f61"), yum(.22, .52, v + .20 * n1)); C = karis(C, hx("d64fb0"), yum(.48, .72, v + .20 * n1)); C = karis(C, hx("8a4fe0"), yum(.68, .95, v + .14 * n1))
        e = np.arctan2(a, v + .28); fk = np.abs(((e * 5.6 + .16 * n2) % 1) - .5); C = karis(C, np.minimum(C * 1.18 + .05, 1), yum(.22, .02, fk) * yum(.02, .14, ken) * .75); C = karis(C, C * [.62, .36, .55], yum(.480, .495, fk + .012 * yum(.6, .1, v)) * yum(.05, .12, ken) * yum(.02, .2, v) * .9)
        kb = .060 + .016 * np.sin(np.arctan2(a, v - .35) * 15) + .02 * n2; C = karis(C, np.minimum(C * [1.10, 1.12, 1.05] + [.10, .10, .06], 1), yum(.006, -.006, ken - kb)); C = karis(C, hx("5a2147"), cizgi(ken - kb, .008) * .75)
        for q in range(4 + i % 2): bx, by, br = [(-.42, .30, .075), (.40, .36, .065), (-.02, .52, .08), (.16, .16, .06), (-.18, .72, .045)][q]; m = np.hypot(a - bx * (1 if i % 2 else -1), (v - by) * 1.9) - br * 1.25 + .02 * n2; C = karis(C, hx("ffe08a"), yum(.012, -.012, m) * .92); C = karis(C, hx("4b1a4e"), cizgi(m, .016) * .85)
        kk = .085 + .035 * np.abs(((a * 3.2) % 1) - .5) * 2; C = karis(C, SIRT, yum(.008, -.008, v - kk)); C = karis(C, INK, cizgi(v - kk, .012) * .9); C = karis(C, INK, yum(.018, .006, ken) * yum(.05, .15, v)); im[r * hh:(r + 1) * hh, x0:x1] = C * (1 + .06 * n3 + .05 * n1)[..., None]
    return np.clip(im, 0, 1)
