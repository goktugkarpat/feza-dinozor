"""Uzunboyun: koca, tatlı, mavi-lila sauropod. Duruş: ayakta, boyun öne-yukarı uzanır, ağız 13° açık (kod kapatır)."""
import numpy as np
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
H = .30; BUYUT = [(A(0, 14.85, 8.9), 3.2, 5.6, 2.3)]; KUTU = (A(-2.6, -.1, -12.6), A(2.6, 16.6, 10.9)); DUZELT = 16; NE = .03
INK = hx("1b1420"); IRIS = hx("7a4020"); IRIS2 = hx("c8813c")
SIRT, YAN, YAN2, KARIN, BENEK, YANAK, TIRNAK, AGIZ, DIL = map(hx, ("4664d6", "49b4ea", "5fd3e6", "ffeaba", "b99bff", "ff9fb4", "fff3da", "d05f78", "ff9fab")); KAPAK = hx("6fd2f0")
HAT = Egri([(0, 2.7, -12.0), (0, 2.75, -10), (0, 3.4, -7.6), (0, 4.35, -5.2), (0, 4.95, -2.9), (0, 5.05, -1.2), (0, 5.2, .6), (0, 5.75, 2.2), (0, 7.0, 3.7), (0, 8.8, 4.95), (0, 10.8, 5.95), (0, 12.8, 6.8), (0, 14.45, 7.65)],
           [.10, .20, .40, .72, 1.45, 1.75, 1.72, 1.42, 1.06, .80, .66, .60, .60])
SB = HAT.dg[7] - .35; SE = HAT.L; NB = 12; SK = HAT.dg[4] + .1; NK = 8   # boyun ve kuyruk aralıkları
BAS0 = HAT.nokta(HAT.L)
def L(P): return P - BAS0
GOZ_C, GOZ_R, GOZ_Y = A(.585, .62, 1.00), .385, birim(A(.80, .06, .60)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(28)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(28)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(132))   # kapak dış yana yatık: yumuşak bakış
ACIK = np.radians(13); MEN = A(0, .02, .62)
def agiz_y(x, z): return -.02 + .34 * yum(1.66, .92, z) + .09 * np.clip(np.abs(x) / .6, 0, 1) ** 2 + .02 * yum(1.9, 2.4, z)
def parca(P): s = HAT.ara(P)[0]; return np.where((P[:, 2] > 7.3) & (P[:, 1] > 13.6), 99, np.where(np.minimum(*bacak(P)) < .1, 50 + (P[:, 2] > 0) + 2 * (P[:, 1] > 3.2), np.floor(s / 2.9))).astype(int)
def geri(Q): # alt çeneyi kapalı hâle döndür
    c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
def kafa(Q):
    k = elips(Q, A(0, .42, .62), A(.80, .74, .92)); k = smin(k, elips(Q, A(0, .10, 1.55), A(.72, .52, .82)), .34); k = smin(k, elips(Q, A(0, .15, 2.00), A(.62, .41, .42)), .18)
    k = smin(k, elips(Q, A(.44, .12, 1.10), A(.36, .36, .46)), .18); k = smin(k, elips(Q, A(.20, .50, 2.02), A(.15, .11, .18)), .14); k = smin(k, elips(Q, A(0, 1.05, .74), A(.27, .25, .36)), .22)      # burun köprüsündeki yumuşak tepecik (Brachiosaurus)
    k = smin(k, elips(Q, GOZ_C + A(-.13, .10, -.12), A(.36, .37, .40)), .12)      # göz tümseği
    k = smin(k, elips(Q, A(.60, .13, 1.18), A(.25, .21, .32)), .09)      # gülen yanak: gözün altını hafif iter
    return k
def cene_alt(Q):
    R = geri(Q); a = kafa(R); return smax(a, R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .10), R
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .10); alt, _ = cene_alt(Q); ust = np.where(Q[..., 2] < 1.25, np.minimum(ust, smax(k, Q[..., 2] - 1.14, .10)), ust); b = smin(ust, alt, .03)
    return b
ON, AR = A(1.18, 4.5, 1.75), A(1.16, 4.55, -1.95)
def bacak(P):
    on = smin(koni(P, ON, A(1.24, 2.35, 1.72), .92, .60), koni(P, A(1.24, 2.35, 1.72), A(1.22, .55, 1.80), .60, .56), .2); on = smin(on, elips(P, A(1.24, .22, 1.92), A(.72, .50, .80)), .25)
    ar = smin(koni(P, AR, A(1.28, 2.55, -1.55), 1.10, .68), koni(P, A(1.28, 2.55, -1.55), A(1.24, .60, -1.95), .66, .54), .22); ar = smin(ar, elips(P, A(1.26, .22, -1.80), A(.72, .50, .80)), .25); return on, ar
TIR = [(A(1.24 + .54 * np.sin(a), .20, 1.92 + .66 * np.cos(a)), a) for a in np.radians((-32, 12, 56))] + [(A(1.26 + .54 * np.sin(a), .20, -1.80 + .66 * np.cos(a)), a) for a in np.radians((-32, 12, 56))]
def tirnak(P):
    d = 9.
    for c, a in TIR: d = np.minimum(d, elips(P, c, A(.22, .26, .22)))
    return d
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P)
    d = smin(d, elips(P, A(0, 4.45, -.2), A(1.92, 1.75, 2.9)), .5); on, ar = bacak(P); b = smin(on, ar, .3); d = smin(d, b, .45); d = smin(d, sdf_bas(L(P)), .38 * yum(7.0, 7.9, P[..., 2]) + .02)
    d = smin(d, tirnak(P), .05); return smax(d, -P[..., 1], .06)
# --- iskelet
def kemik():
    K = [("govde", None, (0, 4.9, -1.5)), ("gogus", "govde", (0, 5.0, .3))]; u = "gogus"
    for i in range(NB): K.append(("boyun%d" % (i + 1), u, HAT.nokta(SB + (SE - SB) * i / NB))); u = "boyun%d" % (i + 1)
    K += [("bas", u, BAS0), ("cene", "bas", BAS0 + MEN), ("goz_L", "bas", GOZ[0]), ("goz_R", "bas", GOZ[0] * [-1, 1, 1]), ("kapak_L", "bas", GOZ[0]), ("kapak_R", "bas", GOZ[0] * [-1, 1, 1])]; u = "govde"
    for i in range(NK): K.append(("kuyruk%d" % (i + 1), u, HAT.nokta(SK * (1 - i / NK)))); u = "kuyruk%d" % (i + 1)
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("on_ust" + s, "gogus", A(1.20, 4.3, 1.72) * m), ("on_alt" + s, "on_ust" + s, A(1.24, 2.35, 1.68) * m), ("on_ayak" + s, "on_alt" + s, A(1.22, .55, 1.80) * m), ("ar_ust" + s, "govde", A(1.18, 4.4, -1.90) * m), ("ar_alt" + s, "ar_ust" + s, A(1.28, 2.5, -1.52) * m), ("ar_ayak" + s, "ar_alt" + s, A(1.24, .60, -1.92) * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = kemik()
def zincir(t, n): # t: 0..n kemik birimi; kareli B-eğrisi ağırlık (n+1 sütun; 0 = önceki kemik)
    W = np.zeros((len(t), n + 1)); t = np.clip(t, -.5, n - .5)
    for i in range(n + 1):
        x = np.abs(t - (i - .5)); W[:, i] = np.where(x < .5, .75 - x * x, np.where(x < 1.5, .5 * (1.5 - x) ** 2, 0))
    return W / W.sum(1, keepdims=True)
def agirlik(P, N):
    s, d, r, c, g = HAT.ara(P); w = {k[0]: np.zeros(len(P)) for k in KEMIK}; y, z = P[:, 1], P[:, 2]; on, ar = bacak(P); Q = L(P)
    bs = yum(-.35, .15, Q[:, 2] + .45 * Q[:, 1]) * (z > 6); bn = zincir((s - SB) / ((SE - SB) / NB), NB); ky = zincir((SK - s) / (SK / NK), NK); gg = yum(-1.3, .7, z); on_mu = s > HAT.dg[5]
    w["govde"] += np.where(on_mu, bn[:, 0] * (1 - gg), ky[:, 0] * (1 - gg)); w["gogus"] += np.where(on_mu, bn[:, 0] * gg, ky[:, 0] * gg)
    for i in range(NB): w["boyun%d" % (i + 1)] += np.where(on_mu, bn[:, i + 1], 0)
    for i in range(NK): w["kuyruk%d" % (i + 1)] += np.where(on_mu, 0, ky[:, i + 1])
    for k in w: w[k] *= 1 - bs
    R = geri(Q); al = yum(.03, -.03, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.55, 1.0, R[:, 2]) * bs; w["cene"] += al; w["bas"] += bs - al
    for on_, dd, ad, oz in ((1, on, "on", 1.75), (0, ar, "ar", -1.75)):
        b = yum(.32, -.02, dd) * yum(4.7, 3.0, y) * (np.abs(z - oz) < 1.6)
        for k in w: w[k] *= 1 - b
        dz, bl = (2.35, .60) if on_ else (2.5, .62); a = yum(dz + .5, dz - .5, y); f = yum(bl + .28, bl - .22, y); w[ad + "_ust_L"] += b * (1 - a); w[ad + "_alt_L"] += b * a * (1 - f); w[ad + "_ayak_L"] += b * a * f
    return w
# --- boya
R_ = np.random.default_rng(11)
def benekler():
    B = []
    for s in np.linspace(4.2, HAT.L - .8, 30):
        c = HAT.nokta(s); r = np.interp(s, HAT.t, HAT.r); u = R_.uniform(-.25, .62); k = R_.uniform(.10, .17) * (.65 + r); yan = np.sqrt(1 - u * u); B.append((c + r * A(yan, u, 0), k * 1.1))
    for p, k in (((1.95, 4.6, -.3), .34), ((1.8, 5.5, .7), .24), ((1.75, 5.35, -1.4), .30), ((1.9, 3.95, .55), .20), ((1.85, 3.75, -2.2), .26), ((1.7, 3.3, 1.9), .20)): B.append((A(*p), k))
    return B
BN = benekler()
def renk(P, N):
    s, d, r, c, g = HAT.ara(P); x, y, z = P.T; Q = L(P); on, ar = bacak(P); n1 = gur(P, .9, 1) - .5; n2 = gur(P, 2.6, 2) - .5; n3 = gur(P * [1, 1, .35], 9, 3) - .5
    kafada = yum(-.2, .35, Q[:, 2] + .35 * Q[:, 1]) * (z > 6.5); up = birim(np.cross(g, A(1, 0, 0) + 0 * P)); up = up * np.where(up[:, 1:2] < 0, -1, 1); h = ((P - c) * up).sum(-1) / (r + 1e-6)
    gv = yum(3.4, 2.2, np.abs(z)) * (s < HAT.dg[8]); h = h * (1 - gv) + gv * ((y - 4.75) / 1.75 + 1.0 * yum(.70, 1.25, x) * yum(1.0, 2.1, z)); bac = np.maximum(yum(.25, 0, on), yum(.25, 0, ar)) * yum(3.9, 3.1, y); h = h * (1 - bac) + bac * .05
    kh = (Q[:, 1] - .55) / .62; h = h * (1 - kafada) + kafada * kh
    damla = .24 * np.sin(s * 3.1 + 1.3 * np.sin(s * 1.27)) + .16 * np.sin(s * 7.3 + 2) + .10 * n2
    H1 = .40 + damla * (1 - .8 * kafada) + .18 * kafada; H2 = -.52 + .10 * n1 + .05 * n2 - .1 * kafada
    C = karis(YAN2 + 0 * P, YAN, yum(-.55, .35, h + .5 * n1)); C = karis(C, C * [.72, .86, .98], bac * yum(2.6, .2, y) * .9)
    kar = yum(H2 + .012, H2 - .012, h) * (1 - bac) * (1 - kafada); C = karis(C, KARIN * (1 + .10 * n3[:, None]), kar); C = karis(C, INK, kar * cizgi((s * 1.55 + .10 * n2 + .25 * np.abs(h)) % 1 - .5, .024 * np.clip(1 / (r + .2), .7, 1.6)) * yum(H2 - .02, H2 - .16, h) * .62)
    hb = (.50 * np.sqrt(np.clip(1 - (Q[:, 2] + .3) / 1.55, 0, 1)) - np.abs(Q[:, 0]) + .05 * n2) / .5 - .02 - 9 * (Q[:, 1] < .55); h1 = (h - H1) * (1 - yum(.2, .7, kafada)) + hb * yum(.2, .7, kafada)   # başta sivrilip biten tek şerit
    st = yum(-.012, .012, h1) * (1 - bac) * (1 - kafada * yum(.0, .75, Q[:, 2])); sr = karis(SIRT + 0 * P, SIRT * [1.25, 1.35, 1.18], yum(.05, .35, n1 + .5 * n3)); C = karis(C, sr, st)
    b = np.full(len(P), 9.)
    for p, k in BN: b = np.minimum(b, np.linalg.norm(P - p, axis=1) - k)
    C = karis(C, INK, cizgi(h1 * r, .020 + .018 * n1) * (1 - bac) * (1 - yum(.2, .8, kafada)) * .9); C = karis(C, INK, cizgi((h - H2) * r, .018 + .012 * n1) * (1 - bac) * (1 - kafada) * .85)
    b = b + .05 * n2; bm = (1 - kafada) * yum(H2 + .05, H2 + .12, h); C = karis(C, BENEK * (1 + .12 * n3[:, None]), yum(.008, -.008, b) * bm); C = karis(C, np.minimum(BENEK * 1.12, 1), yum(.0, -.03, b + .11) * bm * yum(-.1, .2, n3) * .6)
    C = karis(C, INK, cizgi(b, .016 + .012 * n2) * bm * .9)
    C = karis(C, np.minimum(C * 1.28 + .05, 1), st * yum(.17, .24, n3) * yum(.6, .9, h) * (1 - kafada) * .55); C = C * (1 + .10 * n3 + .08 * n1)[:, None]
    for yy, zz in ((2.45, 1.7), (2.15, 1.7), (.95, 1.8), (2.65, -1.55), (2.3, -1.55), (.98, -1.9)):
        m = (np.abs(z - zz) < 1.0) & (bac > .5); C = karis(C, INK, m * cizgi(y - yy - .10 * np.cos((z - zz) * 3.1) - .05 * n2, .017 + .016 * n1) * yum(.10, .3, np.abs(gur(P, 1.7, 9) - .38)) * .7)
    t = tirnak(P); C = karis(C, TIRNAK, yum(.035, .015, t) * (y < .62)); C = karis(C, INK, cizgi(t - .035, .020) * (y < .62)); C = karis(C, C * .72, yum(.14, .0, y) * .6)
    # yüz
    kf = kafada; ym = agiz_y(Q[:, 0], Q[:, 2]); R = geri(Q); ustte = Q[:, 1] - ym; altta = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); on2 = yum(1.10, 1.16, Q[:, 2])
    C = karis(C, KARIN, kf * yum(.02, -.10, altta) * yum(.25, .7, Q[:, 2]) * .95)                                      # krem çene
    bur = kf * yum(1.35, 1.85, Q[:, 2] + .25 * n2) * (altta > .0); C = karis(C, np.minimum(YAN2 * [1.10, 1.06, 1.02], 1), bur * .55)
    C = karis(C, YANAK, kf * yum(.34, .16, np.linalg.norm((Q - A(.72, .14, 1.36)) * [.5, 1, 1], axis=1)))          # pembe yanak
    der = np.where((np.abs(altta) < np.abs(ustte)) & (ustte < .06), -kafa(R), -kafa(Q)); icy = kf * on2 * yum(.085, .100, der)      # ağız içi: kapalı baş yüzeyinden derinde kalan yer
    C = karis(C, INK, kf * on2 * yum(.052, .064, der)); dil = icy * (altta < .06) * (((Q[:, 0] / .42) ** 2 + ((Q[:, 2] - 1.35) / .72) ** 2) < 1)
    C = karis(C, karis(INK + 0 * P, AGIZ, yum(1.14, 1.22, Q[:, 2])), icy); C = karis(C, INK, kf * cizgi(ustte + .03, .026) * yum(.80, .90, Q[:, 2]) * yum(1.24, 1.18, Q[:, 2])); C = karis(C, DIL, dil)
    dud = np.minimum(np.abs(ustte - .02), np.abs(altta + .02)); C = karis(C, INK, kf * on2 * (1 - icy) * yum(.026, .014, dud))
    C = karis(C, INK, kf * yum(.062, .046, np.linalg.norm((Q - A(.21, .56, 2.12)) * [1, .55, .7], axis=1)))               # burun deliği
    ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; C = karis(C, np.minimum(YAN2 * [1.2, 1.12, 1.08], 1), kf * yum(1.75, 1.35, ge) * (Q[:, 1] > .35) * .8); C = karis(C, INK, kf * yum(1.105, 1.07, ge)); C = karis(C, INK, kf * cizgi(ge - 1.57 + .10 * n2, .035) * 0)
    tp = elips(Q, A(0, 1.05, .74), A(.27, .25, .36)); C = karis(C, BENEK * (1 + .1 * n3[:, None]), kf * yum(.075, .03, tp + .03 * n2) * (Q[:, 1] > .9) * .8);
    return np.clip(C, 0, 1)
