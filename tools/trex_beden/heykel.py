"""T. rex gövdesi: SDF → yüzey (three ekseni, metre)."""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *
GOZ = np.array([0.30, 4.98, 4.15]); GOZ_R = 0.112; BAKIS = np.array([0.80, 0.02, 0.60]); BAKIS /= np.linalg.norm(BAKIS)
AGIZ_Z = [3.70, 3.95, 4.20, 4.50, 4.80, 5.05, 5.25]; AGIZ_Y = [4.52, 4.470, 4.490, 4.450, 4.455, 4.505, 4.545]; AGIZ_KOSE = 3.93; YARIK = .010
def agiz_y(z): return pchip(AGIZ_Z, AGIZ_Y, z)
BOS_Z = [3.8, 4.15, 4.4, 4.65, 4.9, 5.08, 5.2, 5.25]; BOS_W = [.32, .272, .200, .172, .158, .128, .062, .015]   # ağız boşluğunun yarı genişliği
def bos_w(z): return pchip(BOS_Z, BOS_W, z)
#        z      ust   alt    W    enG  pu   pl
GOVDE = [(-7.30, 3.535, 3.475, .025, .50, 2.0, 2.0), (-7.0, 3.565, 3.435, .052, .50, 2, 2), (-5.9, 3.63, 3.265, .130, .47, 1.9, 2.1), (-4.8, 3.735, 3.105, .220, .46, 1.75, 2.1),
 (-3.7, 3.895, 2.925, .325, .46, 1.7, 2.1), (-2.6, 4.09, 2.735, .440, .46, 1.65, 2.1), (-1.5, 4.32, 2.60, .540, .46, 1.6, 2.1), (-0.6, 4.48, 2.54, .600, .48, 1.6, 2.1), (0.1, 4.52, 2.38, .660, .48, 1.6, 2.1),
 (0.8, 4.53, 2.17, .745, .45, 1.6, 2.05), (1.4, 4.60, 2.11, .770, .44, 1.6, 2.05), (1.9, 4.665, 2.22, .715, .46, 1.65, 2.0), (2.3, 4.70, 2.45, .600, .50, 1.7, 1.9), (2.62, 4.755, 2.80, .490, .52, 1.8, 1.9),
 (2.90, 4.89, 3.22, .415, .52, 1.9, 1.95), (3.16, 5.055, 3.60, .375, .52, 2.0, 2.0), (3.42, 5.20, 3.90, .37, .52, 2, 2), (3.70, 5.15, 4.15, .32, .5, 2, 2)]
# üst kafa (alt kenar = dudak) ve alt çene ayrı
_U = [(3.20, 5.13, 4.40, .27, .50, 2, 2.4), (3.36, 5.335, 4.36, .375, .46, 2.1, 2.6), (3.60, 5.385, 4.38, .455, .40, 2.2, 3), (3.88, 5.355, 4.42, .435, .36, 2.2, 3.2), (4.10, 5.30, 4.46, .365, .34, 2.1, 3.4), (4.32, 5.225, 4.455, .292, .32, 1.95, 3.6),
      (4.60, 5.165, 4.43, .245, .30, 1.85, 3.8), (4.86, 5.115, 4.44, .232, .30, 1.9, 3.8), (5.05, 5.035, 4.475, .208, .32, 2.1, 3.4), (5.18, 4.93, 4.50, .155, .36, 2.2, 3), (5.255, 4.80, 4.55, .092, .45, 2.1, 2.4), (5.285, 4.72, 4.60, .035, .5, 2, 2)]
_A = [(3.30, 4.75, 4.13, .30, .5, 2, 2.1), (3.55, 4.72, 4.02, .385, .52, 2.4, 2.1), (3.85, 4.62, 4.02, .372, .55, 3, 2.1), (4.10, 4.50, 4.065, .322, .60, 3.4, 2.1), (4.40, 4.475, 4.115, .250, .60, 3.6, 2.1), (4.70, 4.455, 4.145, .213, .60, 3.6, 2.1), (4.95, 4.475, 4.165, .192, .60, 3.4, 2.1), (5.08, 4.50, 4.235, .152, .55, 2.6, 2.0), (5.165, 4.505, 4.305, .108, .52, 2.3, 2), (5.215, 4.51, 4.385, .060, .5, 2.1, 2), (5.238, 4.50, 4.44, .022, .5, 2, 2)]
UYLUK_YON = eksen((.12, -1.25, .75), (0, 0, 1))
def uyluk():
    """(lo, hi, fn, k): uyluk kütleleri (ağırlık hesabı da bunları kullanır)"""
    a, b = (.1, 1.8, -1.0), (1.2, 4.3, 1.4)
    return [(a, b, kapsul((.46, 3.36, -.02), (.675, 2.22, .64), .60, .30, .74), .26), (a, b, elips((.665, 2.98, .45), (.255, .37, .80), UYLUK_YON), .17), (a, b, elips((.655, 2.93, -.16), (.250, .37, .68), eksen((.05, -1.15, .50), (0, 0, 1))), .17)]
def kur(h):
    g = Izgara(h); t0 = time.time()
    g.ekle((0, 2.0, -7.35), (.8, 5.35, 3.8), loft(GOVDE, h), 0)
    # göğüs / kürek / boyun kasları
    g.ekle((0, 3.0, 1.5), (.8, 4.5, 2.9), elips((.42, 3.62, 2.08), (.27, .64, .40), eksen((0, .45, 1))), .18)
    g.ekle((0, 2.5, 1.7), (.6, 3.4, 2.9), elips((.24, 2.96, 2.30), (.25, .36, .38)), .20)
    g.ekle((0, 3.8, 2.0), (.65, 5.4, 3.7), kapsul((.34, 4.05, 2.25), (.31, 4.95, 3.44), .21, .13), .13)                # yan boyun kası
    g.ekle((0, 3.4, 2.2), (.6, 5.0, 3.7), kapsul((.30, 3.55, 2.42), (.30, 4.45, 3.48), .17, .13), .12)                  # alt yan boyun
    g.ekle((0, 4.4, 1.8), (.4, 5.5, 3.6), kapsul((.09, 4.50, 2.0), (.15, 5.10, 3.36), .19, .16), .14)                   # ense
    g.ekle((0, 3.2, 2.4), (.4, 4.5, 3.8), kapsul((.07, 3.40, 2.74), (.09, 4.06, 3.48), .15, .17), .18)                  # gerdan
    g.ekle((0, 3.3, 2.6), (.35, 4.3, 3.7), elips((.0, 3.66, 3.13), (.15, .40, .20), eksen((0, .8, .75), (1, 0, 0))), .16)
    # --- kuyruk kökü kası ve kalça
    g.ekle((0, 2.4, -3.4), (1.0, 4.0, .3), kapsul((.27, 3.26, -3.0), (.54, 3.08, -.45), .20, .44, .8), .22)
    g.ekle((0, 3.2, -1.5), (.95, 4.7, 1.3), elips((.40, 3.93, -.02), (.26, .42, 1.0)), .32)
    # --- uyluk: leğenden dize yelpaze gibi inen kas demetleri
    for lo, hi, fn, k in uyluk(): g.ekle(lo, hi, fn, k)
    for z0, z1, r0, r1 in ((.62, .80, .20, .15), (-.05, .60, .24, .16), (-.68, .20, .20, .13)): g.ekle((.2, 2.0, -1.2), (1.2, 4.4, 1.3), kapsul((.52, 3.72, z0), (.735, 2.42, z1), r0, r1, .8), .19)
    g.ekle((.1, 2.0, .3), (.95, 3.2, 1.7), kapsul((.44, 2.78, 1.20), (.62, 2.34, .78), .20, .17, .6), .24)              # karın-diz deri kıvrımı
    g.ekle((.4, 1.8, .3), (1.05, 2.5, 1.1), elips((.69, 2.13, .74), (.205, .235, .20)), .09)                            # diz kapağı
    # --- baldır
    B = eksen((0, -1.05, -1.2), (0, 0, 1))
    g.ekle((.3, .8, -.8), (1.1, 2.5, 1.0), kapsul((.68, 2.10, .62), (.68, 1.08, -.42), .295, .165, .88), .13)
    g.ekle((.3, 1.0, -.6), (1.1, 2.4, .8), elips((.655, 1.78, .09), (.245, .285, .56), B), .10)                          # iç baldır karnı
    g.ekle((.3, 1.0, -.6), (1.15, 2.4, .8), elips((.76, 1.80, .16), (.195, .245, .52), B), .07)                         # dış baldır
    g.ekle((.4, 1.1, -.5), (1.1, 2.3, 1.0), elips((.75, 1.70, .42), (.145, .150, .50), B), .06)                         # kaval ön kası
    g.ekle((.4, .8, -.95), (1.0, 1.9, .2), kapsul((.68, 1.62, -.26), (.68, 1.02, -.61), .115, .085), .10)               # aşil
    g.ekle((.4, .75, -.8), (1.0, 1.4, -.1), elips((.68, 1.06, -.45), (.195, .200, .205)), .09)                          # bilek
    # --- tarak
    g.ekle((.35, .05, -.7), (1.05, 1.2, .4), kapsul((.68, 1.02, -.43), (.68, .28, .00), .165, .205, 1.0), .09)
    for x, r in ((.575, .085), (.68, .10), (.785, .085)): g.ekle((.35, .1, -.6), (1.05, 1.0, .4), kapsul((.68 + (x - .68) * .4, .94, -.30), (x, .30, .12), .06, r), .035)
    # --- ayak
    PAR = [((.675, .27, .06), (.69, .185, .44), (.695, .125, .78), .185, .140, .102), ((.585, .26, .04), (.445, .172, .34), (.345, .118, .62), .165, .125, .092), ((.77, .26, .04), (.90, .172, .31), (1.005, .118, .57), .165, .125, .092)]
    for a, m, c, r0, r1, r2 in PAR:
        g.ekle((.1, 0, -.3), (1.25, .55, 1.0), kapsul(a, m, r0, r1), .06); g.ekle((.1, 0, -.3), (1.25, .5, 1.0), kapsul(m, c, r1, r2), .025)
        a, m, c = map(np.array, (a, m, c))
        for q, r in ((a * .30 + m * .70, .135), (m * .52 + c * .48, .118), (m * .02 + c * .98, .098)): g.ekle((.1, 0, -.3), (1.25, .5, 1.05), elips((q[0], .092, q[2]), (r * 1.12, .092, r * 1.05)), .018)
        for t in (.38, .80): q = m * (1 - t) + c * t; g.ekle((.1, 0, -.2), (1.25, .5, 1.0), elips(q + np.array([0, (r1 + (r2 - r1) * t) * .62, 0]), (.062, .045, .060)), .035)      # eklem yumruları
    g.ekle((.3, 0, -.4), (1.05, .5, .4), elips((.68, .135, .0), (.235, .145, .23)), .05)
    g.ekle((.3, .1, -.5), (.9, .8, .2), kapsul((.58, .52, -.15), (.495, .32, -.27), .080, .062), .05)
    # --- kol
    g.ekle((.2, 2.6, 1.9), (.85, 3.6, 2.8), elips((.475, 3.12, 2.33), (.150, .29, .20)), .09)
    g.ekle((.3, 2.6, 2.0), (.8, 3.3, 2.6), kapsul((.50, 3.08, 2.34), (.55, 2.76, 2.29), .125, .092), .05)
    g.ekle((.4, 2.4, 2.1), (.75, 2.95, 2.85), kapsul((.55, 2.755, 2.29), (.55, 2.605, 2.64), .094, .062), .04)
    g.ekle((.4, 2.4, 2.1), (.75, 2.95, 2.85), elips((.565, 2.73, 2.40), (.075, .07, .14), eksen((0, -.4, 1))), .04)
    for q in (((.540, 2.60, 2.62), (.490, 2.545, 2.750), (.472, 2.485, 2.835)), ((.560, 2.60, 2.62), (.615, 2.54, 2.750), (.632, 2.48, 2.83))):
        g.ekle((.35, 2.3, 2.4), (.8, 2.8, 3), kapsul(q[0], q[1], .054, .042), .02); g.ekle((.35, 2.3, 2.4), (.8, 2.8, 3), kapsul(q[1], q[2], .043, .034), .012)
    kafa_kur(g, h); b = g.kutu((0, -1, -1), (1.3, .2, 1.2)); Y = g.P(b)[1]; g.D[b] = np.maximum(g.D[b], -(Y - .004))
    print("sdf", round(time.time() - t0, 1), "sn", g.D.shape); return g
def kafa_kur(g, h):
    K = Izgara.__new__(Izgara); b = g.kutu((0, 3.5, 2.9), (.75, 5.75, 5.5)); K.h = g.h; K.x, K.y, K.z = g.x[b[0]], g.y[b[1]], g.z[b[2]]; K.D = np.full(g.D[b].shape, 1.0, F)
    lo, hi = (0, 3.8, 3.1), (.65, 5.6, 5.4); e = lambda fn, k: K.ekle(lo, hi, fn, k); o = lambda fn, k: K.oy(lo, hi, fn, k)
    # --- alt çene
    e(loft(_A, h), 0)
    e(hat(((.325, 4.34, 3.90), (.285, 4.33, 4.20), (.205, 4.33, 4.55), (.160, 4.34, 4.90)), (.050, .046, .040, .030)), .09)   # çene yan sırtı
    o(elips((.31, 4.165, 4.35), (.065, .055, .48), eksen((-.22, .05, 1))), .09)                             # altında oluk
    # --- üst kafa
    e(loft(_U, h), .03)
    e(elips((.385, 4.56, 3.62), (.120, .34, .21), eksen((0, -.30, 1))), .12)                                # çene kası
    e(elips((.33, 5.08, 3.60), (.130, .22, .24)), .11)                                                      # şakak
    e(kapsul((.0, 5.315, 3.50), (.26, 5.21, 3.46), .080, .075), .16)                                         # kafa arkası
    e(hat(((.440, 4.63, 3.70), (.405, 4.70, 3.95), (.335, 4.735, 4.20), (.240, 4.71, 4.48)), (.056, .052, .042, .030)), .085)   # elmacık sırtı
    e(hat(((.255, 5.115, 4.34), (.185, 5.085, 4.58), (.140, 5.045, 4.92)), (.046, .042, .030)), .085)       # burun yan sırtı
    e(hat(((.250, 4.585, 4.38), (.196, 4.58, 4.65), (.180, 4.60, 4.95)), (.040, .045, .036)), .09)          # üst dudak eti
    # kaş: göz önü boynuzcuğu + göz arkası çıkıntı + aradaki saçak
    e(elips((.266, 5.180, 4.325), (.072, .066, .150), eksen((-.22, -.26, 1))), .075)
    e(elips((.352, 5.165, 3.955), (.092, .085, .140), eksen((.10, .22, 1))), .08)
    e(hat(((.385, 5.135, 3.98), (.368, 5.160, 4.12), (.318, 5.168, 4.29)), (.048, .044, .040)), .06)
    o(elips((.0, 5.455, 4.24), (.140, .115, .36), eksen((0, -.30, 1))), .11)                                # alın oluğu
    rs = np.random.RandomState(4)
    for i, z in enumerate(np.linspace(4.44, 5.06, 11)):
        x = [.02, .075, .0, .085, .035][i % 5] + rs.uniform(-.01, .01); u = float(pchip([4.32, 4.60, 4.86, 5.05, 5.18], [5.225, 5.165, 5.115, 5.035, 4.93], z)); r_ = rs.uniform(.75, 1.15)
        e(elips((x, u - .020 - x * .25, z), (.046 * r_, .032, .050 * r_)), .045)                            # burun sırtı pürtükleri
    # çukurlar
    o(elips((.268, 4.900, 4.535), (.085, .110, .185), eksen((-.22, .14, 1))), .055)                          # göz önü çukuru
    o(elips((.236, 4.80, 4.82), (.045, .055, .095), eksen((-.12, .1, 1))), .055)
    o(elips((.500, 4.90, 3.85), (.075, .165, .085), eksen((0, .25, 1))), .08)                               # göz arkası çukur
    o(elips((.480, 4.80, 3.46), (.040, .060, .042)), .035)                                                  # kulak
    # göz çukuru + kapak kenarları
    e(elips((.330, 4.86, 4.10), (.095, .115, .185), eksen((-.12, 0, 1))), .08)                              # göz altı eti (göz gömülü dursun)
    o(elips(GOZ + np.array([.125, .00, .05]), (.098, .100, .150)), .05)
    e(elips(GOZ, (GOZ_R + .017,) * 3), .065)
    e(hat(((.405, 5.120, 4.00), (.398, 5.138, 4.13), (.345, 5.142, 4.285)), (.030, .030, .026)), .055)      # gözün üstüne inen deri saçağı
    e(elips((.300, 5.105, 4.285), (.060, .050, .115), eksen((-.25, 0, 1))), .07); e(elips((.365, 5.110, 4.06), (.050, .045, .080)), .07)   # kapakla kaş arası dolgu
    R = eksen(BAKIS); m = GOZ + BAKIS * (GOZ_R + .01)
    o(elips(m + np.array([0, .002, 0]), (.102, .062, .075), R), .012); o(elips(GOZ, (GOZ_R + .004,) * 3), .004)
    # burun deliği
    e(elips((.135, 4.910, 5.050), (.058, .062, .110)), .07); o(elips((.196, 4.912, 5.095), (.052, .026, .055), eksen((-.40, -.45, 1))), .028)
    # dudak kenarları (üst dudak hafifçe dışta), önde burnun ucunu dolanır
    zz = np.r_[np.linspace(3.99, 5.10, 12), 5.17, 5.215, 5.232]; yy = agiz_y(zz); wu = np.r_[pchip([3.95, 4.10, 4.32, 4.60, 4.86, 5.05, 5.12], [.378, .335, .258, .210, .196, .170, .147], zz[:12]), .108, .058, 0]; wa = np.r_[pchip([3.95, 4.10, 4.40, 4.70, 4.95, 5.10], [.335, .292, .220, .184, .162, .122], zz[:12]), .085, .045, 0]; zza = zz - .028 * yumusak(4.9, 5.2, zz)
    wu[0] -= .040; wu[1] -= .014; wa[0] -= .036; wa[1] -= .012
    e(hat([(wu[i], yy[i] + .036, zz[i]) for i in range(15)], [.016, .030] + [.036] * 13), .04); e(hat([(wa[i], yy[i] - .034, zza[i]) for i in range(15)], [.014, .026] + [.031] * 13), .04)
    # ağız boşluğu + dudak yarığı
    X, Y, Z = K.P((slice(None),) * 3); ay = agiz_y(Z.ravel())[None, None, :]; W = bos_w(Z.ravel())[None, None, :]; dis = AGIZ_KOSE - Z
    yarik = np.maximum(np.abs(Y - ay) - max(YARIK, h), dis).astype(F); dy = Y - ay; bos = np.maximum(np.maximum(X - W, np.where(dy > 0, dy - .115, -dy - .115)), np.maximum(dis - .10, Z - 5.15)).astype(F)
    K.D = -smin(-K.D, np.broadcast_to(bos, K.D.shape).astype(F), .02); K.D = np.maximum(K.D, -yarik)
    g.D[b] = np.where(K.D < .9, smin(g.D[b], K.D, .17), g.D[b]); g.D[b] = np.maximum(g.D[b], -np.broadcast_to(np.minimum(yarik, bos), g.D[b].shape)).astype(F)
def _kivrim(t, lam, keskin=3): return (1 - np.abs(np.sin(np.pi * t / lam))) ** keskin          # 0..1, dar oluk
def ayrinti(V, N):
    """yüzeyi normal boyunca işle: boyun halkaları, kaburga, karın ve eklem kıvrımları (yumuşak, iri biçim)"""
    P = V.copy(); P[:, 0] = np.abs(P[:, 0]); x, y, z = P.T; w = gurultu(P, 2.2, 51); w2 = gurultu(P, 5.0, 52); d = .009 * gurultu(P, 3.1, 53) * (y > .4) * (1 - .6 * yumusak(3.4, 3.8, z)) + .004 * gurultu(P, 8, 54) * (y > .3)
    # boyun: gerdanda kalın, yanda ince halkalar
    t = (z - 2.5) * .62 + (y - 3.9) * .78; on = yumusak(.45, .05, x) * yumusak(.35, -.15, (y - 4.35) - (z - 3.0) * .9); bm = yumusak(2.35, 2.75, z) * yumusak(3.62, 3.38, z) * yumusak(3.0, 3.4, y)
    d -= bm * (.020 * on + .007) * _kivrim(t + .06 * w + .02 * w2, .150, 2.2)
    d -= .010 * yumusak(3.55, 3.40, z) * yumusak(3.18, 3.32, z) * yumusak(3.9, 4.3, y) * _kivrim(z + .10 * y + .03 * w, .085, 2)
    # kaburgalar
    t = z + .30 * (y - 3.3) + .04 * w; km = yumusak(.75, 1.15, z) * yumusak(2.05, 1.75, z) * yumusak(2.45, 2.9, y) * yumusak(4.15, 3.7, y) * (x > .3); d += km * .0085 * np.cos(2 * np.pi * t / .235)
    # böğür: uyluğun önünde yay kıvrımları
    r = np.hypot(y - 3.35, (z - .05) * 1.0); bg = yumusak(.70, .95, r) * yumusak(1.45, 1.15, r) * (z > .4) * yumusak(3.6, 3.0, y) * yumusak(1.9, 2.2, y) * yumusak(1.7, 1.3, z); d -= bg * .015 * _kivrim(r + .06 * w, .135, 2)
    # kuyruk altı ve kökü
    kt = yumusak(-.7, -1.2, z) * yumusak(-5.2, -3.2, z) * yumusak(3.7, 3.1, y); d -= kt * .011 * _kivrim(z + .08 * w + .25 * (y - 3), .235, 2.4)
    # kürek önü
    d -= .010 * yumusak(2.1, 2.3, z) * yumusak(2.75, 2.5, z) * yumusak(2.9, 3.2, y) * yumusak(3.9, 3.5, y) * _kivrim(z - .5 * y + .06 * w, .13, 2)
    # diz arkası, bilek, tarak
    for (py, pz), rr, lam, a in (((2.05, .52), .34, .085, .010), ((1.05, -.42), .26, .070, .009), ((.34, .06), .26, .065, .008)):
        rd = np.hypot(y - py, z - pz); ang = (y - py) * .8 + (z - pz) * .6; d -= (x > .3) * yumusak(rr * 1.15, rr * .5, rd) * a * _kivrim(ang + .02 * w2, lam, 2)
    # ağız köşesi yayları, göz altı torbası
    r = np.hypot(y - 4.475, z - 3.98); d -= (x > .22) * (z < 4.02) * yumusak(.05, .09, r) * yumusak(.27, .16, r) * .008 * _kivrim(r + .01 * w2, .052, 1.8)
    r = np.linalg.norm(P - GOZ.astype(F), axis=1); d -= (y < 4.97) * (x > .2) * yumusak(.145, .16, r) * yumusak(.235, .19, r) * .0075 * _kivrim(r, .030, 1.6)
    ay = agiz_y(z); ic = (z > AGIZ_KOSE - .12) * (np.abs(y - ay) < .15) * (x < bos_w(z) + .035); d = np.where(ic, 0, d); d = np.where((np.abs(y - ay) < .02) & (z > AGIZ_KOSE - .02) & (y > 4.2), 0, d); d = np.where(np.linalg.norm(P - GOZ, axis=1) < GOZ_R + .012, 0, d)
    return (V + N * d[:, None] * np.array([1, 1, 1])).astype(F)
def ag(g):
    """→ (V three ekseni, dörtgen F)"""
    import openvdb as vdb
    D = np.concatenate([g.D[:0:-1], g.D], 0); hv = g.h; D = np.clip(D, -3 * hv, 3 * hv); G = vdb.FloatGrid(3 * hv); G.copyFromArray(D); P, Q = G.convertToQuads(isovalue=0.0)
    P = P * hv; P[:, 0] -= (len(g.x) - 1) * hv; P[:, 1] += g.y[0]; P[:, 2] += g.z[0]; return P.astype(F), Q
def blender_ag(ad, V, Q):
    import bpy
    m = bpy.data.meshes.new(ad); Vb = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).astype(F); n = Q.shape[1]
    m.vertices.add(len(V)); m.vertices.foreach_set("co", Vb.ravel()); m.loops.add(Q.size); m.loops.foreach_set("vertex_index", Q.astype(np.int32).ravel()); m.polygons.add(len(Q)); m.polygons.foreach_set("loop_start", np.arange(0, Q.size, n, dtype=np.int32))
    m.update(calc_edges=True); m.validate(); o = bpy.data.objects.new(ad, m); bpy.context.scene.collection.objects.link(o); m.shade_smooth(); return o
