"""Üçboynuz: genç, tombul, sevimli Triceratops. Omuz ~1,5 m. Ağız 12° açık durur (kod kapatır)."""
import numpy as np
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
from uzun import zincir
H = .080; BUYUT = [(A(0, 1.45, 1.22), 1.25, 1.9, 1.6)]; KUTU = (A(-1.0, -.03, -2.2), A(1.0, 2.55, 2.15)); DUZELT = 14; NE = .008
INK = hx("1b1420"); IRIS = hx("3fc48a"); IRIS2 = hx("b8f58a")
SIRT, YAN, YAN2, KARIN, BENEK, YANAK, TIRNAK, AGIZ, DIL, YAKA, YAKA2, YAKA3, GAGA = map(hx, ("6a3fb8", "b07af0", "cf9cf8", "ffe6b4", "ff7fb0", "ff9cae", "fff0d2", "c9546c", "ff9fab", "ff8f4a", "ffd84f", "3fd3d0", "ffd08a")); KAPAK = hx("c592f5")
HAT = Egri([(0, .62, -2.10), (0, .66, -1.75), (0, .84, -1.30), (0, 1.02, -.85), (0, 1.08, -.35), (0, 1.07, .15), (0, 1.10, .50), (0, 1.16, .78)], [.05, .11, .24, .42, .50, .50, .43, .36])
BAS0 = A(0, 1.18, .74); SB = HAT.dg[5] + .1; NB = 2; SK = HAT.dg[3] - .1; NK = 5
def L(P): return P - BAS0
GOZ_C, GOZ_R, GOZ_Y = A(.318, .17, .60), .128, birim(A(.80, .05, .60)); GOZ = (BAS0 + GOZ_C, GOZ_R, GOZ_Y)
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
KE = birim(np.cross(GOZ_Y, A(0, 1, 0) * np.cos(np.radians(28)) + birim(A(GOZ_Y[2], 0, -GOZ_Y[0])) * np.sin(np.radians(28)))); KAPAK_YON = don(GOZ_Y, KE, np.radians(145))   # kapak dış yana yatık: yumuşak bakış
ACIK = np.radians(12); MEN = A(0, -.10, .42)
def agiz_y(x, z): return -.135 + .10 * yum(.92, .56, z) + .035 * np.clip(np.abs(x) / .3, 0, 1) ** 2 - .035 * yum(.98, 1.14, z)
def parca(P): return np.where(np.minimum(*boynuz(L(P))) < .012, 10 + (P[:, 0] > 0) + 2 * (P[:, 0] ** 2 < .01), np.where(sdf_bas(L(P)) < .02, 9, np.where(np.minimum(*bacak(P)) < .03, 5 + (P[:, 2] > 0), np.floor((P[:, 2] + 3) / .9)))).astype(int)   # boynuz ayrı parça: alnın üstüne katlanmasın
def geri(Q):
    c, s = np.cos(ACIK), np.sin(ACIK); y, z = Q[..., 1] - MEN[1], Q[..., 2] - MEN[2]; return np.stack([Q[..., 0], MEN[1] + y * c + z * s, MEN[2] - y * s + z * c], -1)
def kafa(Q):
    k = elips(Q, A(0, .10, .42), A(.42, .37, .47)); k = smin(k, elips(Q, A(0, -.08, .84), A(.27, .26, .32)), .16); k = smin(k, elips(Q, A(0, -.10, 1.05), A(.15, .19, .155)), .08); k = smin(k, elips(Q, A(0, -.20, 1.12), A(.07, .10, .07)), .06)   # gaga
    k = smin(k, elips(Q, A(.27, -.06, .55), A(.17, .17, .21)), .08); return smin(k, elips(Q, GOZ_C + A(-.05, .06, -.03), A(.135, .125, .15)), .05)
YM = A(0, .22, .10); YU = birim(A(0, .82, -.57)); YN = birim(np.cross(A(1, 0, 0), YU)); YN = YN if YN[2] > 0 else -YN   # yaka: geriye yatık; YN öne bakar
def yaka(Q):
    q = Q - YM; x, u, n = q[..., 0], q @ YU, q @ YN; a = np.arctan2(np.abs(x), u); rr = np.hypot(x, u * .94); n = n - .22 * rr * rr; R = (.72 + .042 * np.cos(a * 11)) * (1 - .22 * yum(1.9, 2.8, a))
    return smax(rr - R, np.abs(n) - (.075 - .03 * np.clip(rr / .72, 0, 1)), .05), a, rr, n, R
BT = np.linspace(0, 1, 6)[:, None]; BOY = (1 - BT) ** 2 * A(.20, .40, .54) + 2 * (1 - BT) * BT * A(.30, .74, .62) + BT ** 2 * A(.33, .90, 1.02); BOR = [.105, .096, .084, .072, .061, .052]; BUR = (A(0, .12, .93), A(0, .34, 1.04), .092, .048)
def boynuz(Q):
    d = 9.
    for i in range(5): d = np.minimum(d, koni(Q, BOY[i], BOY[i + 1], BOR[i], BOR[i + 1]))
    return d, koni(Q, BUR[0], BUR[1], BUR[2], BUR[3])
def sdf_bas(Q):
    k = kafa(Q); ust = smax(k, agiz_y(Q[..., 0], Q[..., 2]) - Q[..., 1], .038); ust = np.where(Q[..., 2] < .70, np.minimum(ust, smax(k, Q[..., 2] - .655, .04)), ust); R = geri(Q); alt = smax(kafa(R), R[..., 1] - agiz_y(R[..., 0], R[..., 2]), .038); alt = smax(alt, -(R[..., 1] + .285 - .10 * yum(.8, 1.15, R[..., 2])), .07); b = smin(ust, alt, .012)
    b = smin(b, yaka(Q)[0], .06); p, q = boynuz(Q); return smin(smin(b, p, .035), q, .035)
ON, AR = A(.36, .80, .42), A(.35, .86, -.72)
def bacak(P):
    on = smin(koni(P, ON, A(.40, .46, .38), .235, .165), koni(P, A(.40, .46, .38), A(.385, .14, .44), .16, .145), .05); on = smin(on, elips(P, A(.39, .07, .475), A(.185, .125, .20)), .06)
    ar = smin(koni(P, AR, A(.41, .50, -.58), .30, .185), koni(P, A(.41, .50, -.58), A(.385, .16, -.76), .18, .145), .06); ar = smin(ar, elips(P, A(.39, .07, -.715), A(.185, .125, .20)), .06); return on, ar
TIR = [A(.39 + .14 * np.sin(a), .055, zz + .165 * np.cos(a)) for zz in (.475, -.715) for a in np.radians((-34, 12, 58))]
def tirnak(P):
    d = 9.
    for c in TIR: d = np.minimum(d, elips(P, c, A(.062, .070, .062)))
    return d
def sdf(P):
    P = P.copy(); P[..., 0] = np.abs(P[..., 0]); s, d, r, c, g = HAT.ara(P); d = smin(d, elips(P, A(0, .93, -.18), A(.60, .54, .92)), .12); on, ar = bacak(P); d = smin(d, smin(on, ar, .08), .11); d = smin(d, sdf_bas(L(P)), .045); d = smin(d, tirnak(P), .015); return smax(d, -P[..., 1], .02)
def kemik():
    K = [("govde", None, (0, 1.02, -.60)), ("gogus", "govde", (0, 1.05, -.05)), ("boyun1", "gogus", HAT.nokta(SB)), ("boyun2", "boyun1", HAT.nokta((SB + HAT.L) / 2)), ("bas", "boyun2", BAS0), ("cene", "bas", BAS0 + MEN), ("goz_L", "bas", GOZ[0]), ("goz_R", "bas", GOZ[0] * [-1, 1, 1]), ("kapak_L", "bas", GOZ[0]), ("kapak_R", "bas", GOZ[0] * [-1, 1, 1])]; u = "govde"
    for i in range(NK): K.append(("kuyruk%d" % (i + 1), u, HAT.nokta(SK * (1 - i / NK)))); u = "kuyruk%d" % (i + 1)
    for s, x in (("_L", 1), ("_R", -1)):
        m = A(x, 1, 1); K += [("on_ust" + s, "gogus", A(.37, .82, .40) * m), ("on_alt" + s, "on_ust" + s, A(.40, .46, .37) * m), ("on_ayak" + s, "on_alt" + s, A(.385, .14, .44) * m), ("ar_ust" + s, "govde", A(.36, .86, -.70) * m), ("ar_alt" + s, "ar_ust" + s, A(.41, .50, -.57) * m), ("ar_ayak" + s, "ar_alt" + s, A(.385, .16, -.75) * m)]
    return [(a, b, tuple(float(v) for v in p)) for a, b, p in K]
KEMIK = kemik()
def agirlik(P, N):
    s, d, r, c, g = HAT.ara(P); w = {k[0]: np.zeros(len(P)) for k in KEMIK}; y, z = P[:, 1], P[:, 2]; on, ar = bacak(P); Q = L(P); yk = yaka(Q)[0]
    bs = np.maximum(yum(-.10, .10, Q[:, 2]) * yum(-.45, -.3, Q[:, 1]), yum(.035, .0, yk) * (Q[:, 1] > -.2)); bn = zincir((s - SB) / ((HAT.L - SB) / NB), NB); ky = zincir((SK - s) / (SK / NK), NK); gg = yum(-.55, .10, z); o = s > HAT.dg[4]
    w["govde"] += np.where(o, bn[:, 0], ky[:, 0]) * (1 - gg); w["gogus"] += np.where(o, bn[:, 0], ky[:, 0]) * gg
    for i in range(NB): w["boyun%d" % (i + 1)] += np.where(o, bn[:, i + 1], 0)
    for i in range(NK): w["kuyruk%d" % (i + 1)] += np.where(o, 0, ky[:, i + 1])
    for on_, dd, ad, oz in ((1, on, "on", .42), (0, ar, "ar", -.70)):
        b = yum(.09, -.01, dd) * yum(.88, .56, y) * (np.abs(z - oz) < .5)
        for k in w: w[k] *= 1 - b
        dz, bl = (.46, .15) if on_ else (.50, .16); a = yum(dz + .11, dz - .11, y); f = yum(bl + .07, bl - .05, y); w[ad + "_ust_L"] += b * (1 - a); w[ad + "_alt_L"] += b * a * (1 - f); w[ad + "_ayak_L"] += b * a * f
    for k in w: w[k] *= 1 - bs
    R = geri(Q); al = yum(.012, -.012, R[:, 1] - agiz_y(R[:, 0], R[:, 2])) * yum(.36, .58, R[:, 2]) * bs; w["cene"] += al; w["bas"] += bs - al; return w
BN = [(A(.58, 1.15, -.10), .085), (A(.60, .98, -.38), .10), (A(.50, 1.28, -.42), .07), (A(.55, 1.12, -.72), .085), (A(.52, .92, -.98), .06), (A(.36, 1.05, -1.18), .06), (A(.50, .80, -.80), .07), (A(.57, .95, .20), .065), (A(.25, .86, -1.42), .045), (A(.42, 1.34, .02), .055), (A(.58, .78, -.02), .055)]
def renk(P, N):
    s, d, r, c, g = HAT.ara(P); x, y, z = P.T; Q = L(P); on, ar = bacak(P); n1 = gur(P, 3.6, 1) - .5; n2 = gur(P, 11, 2) - .5; n3 = gur(P * [1, 1, .35], 40, 3) - .5
    yd, ya, yr, yn, yR = yaka(Q); p, q = boynuz(Q); kf = kafa(Q); yk = yum(.02, .005, yd) * (np.minimum(p, q) > .0) * ((Q[:, 2] < .22) | (yd < kf - .01)) * (yr > .30) * yum(.008, .025, kf); kafada = np.maximum(yum(.10, .02, kf), yum(.5, .6, Q[:, 2])) * yum(.0, .1, Q[:, 2]) * (1 - yk)
    bac = np.maximum(yum(.06, 0, on), yum(.06, 0, ar)) * yum(.80, .62, y); h = np.where(z < -1.0, (y - c[:, 1]) / (r + .02), (y - 1.0) / .50); h = h * (1 - bac); h = h * (1 - kafada) + kafada * ((Q[:, 1] - .20) / .22)
    H1 = .44 + (.16 * np.sin(z * 11 + 1.2 * np.sin(z * 4.3)) + .10 * np.sin(z * 24 + 2) + .10 * n2) * (1 - .7 * kafada); H2 = -.50 + .10 * n1
    C = karis(YAN2 + 0 * P, YAN, yum(-.6, .35, h + .5 * n1)); C = karis(C, C * [.80, .74, .90], bac * yum(.55, .05, y) * .9)
    kr = yum(H2 + .02, H2 - .02, h) * (1 - bac) * (1 - kafada); C = karis(C, KARIN * (1 + .1 * n3[:, None]), kr); C = karis(C, INK, kr * cizgi((z * 6.2 + .1 * n2 + .3 * np.abs(h)) % 1 - .5, .035) * yum(H2 - .03, H2 - .2, h) * .6)
    st = yum(H1 - .02, H1 + .02, h) * (1 - bac) * np.where(kafada > .5, Q[:, 2] < .78 + .05 * n2, 1); C = karis(C, karis(SIRT + 0 * P, SIRT * [1.35, 1.4, 1.22], yum(.05, .35, n1 + .5 * n3)), st)
    b = np.full(len(P), 9.)
    for pp, k in BN: b = np.minimum(b, np.linalg.norm(P - pp, axis=1) - k)
    C = karis(C, INK, cizgi((h - H1) * .5, .0075 + .006 * n1) * (1 - bac) * (1 - 4 * kafada * (1 - kafada)) * np.where(kafada > .5, Q[:, 2] < .75, 1) * .92); C = karis(C, INK, cizgi((h - H2) * .5, .0065 + .004 * n1) * (1 - bac) * (1 - kafada) * .85); C = C * (1 + .10 * n3 + .08 * n1)[:, None]
    b = b + .016 * n2; bm = (1 - kafada) * yum(H2 + .06, H2 + .14, h) * (1 - bac); C = karis(C, BENEK * (1 + .1 * n3[:, None]), yum(.003, -.003, b) * bm); C = karis(C, INK, cizgi(b, .0062 + .004 * n1) * bm * .9)
    for yy, zz in ((.50, .38), (.43, .38), (.215, .44), (.54, -.58), (.46, -.58), (.23, -.74)): C = karis(C, INK, (np.abs(z - zz) < .26) * (bac > .5) * cizgi(y - yy - .02 * np.cos((z - zz) * 14) - .012 * n2, .0052 + .004 * n1) * yum(.10, .3, np.abs(gur(P, 7, 9) - .38)) * .7)
    t = tirnak(P); C = karis(C, TIRNAK, yum(.010, .004, t) * (y < .16)); C = karis(C, INK, cizgi(t - .010, .0055) * (y < .16)); C = karis(C, C * .72, yum(.04, 0, y) * .6)
    # yaka: güneş deseni (turuncu zemin, sarı dilimler, turkuaz halka, mürekkep)
    t = yr / yR; dl = np.cos(ya * 11) - .1; ky = karis(YAKA + 0 * P, YAKA2, yum(-.08, .08, dl) * yum(.50, .53, t) * yum(.86, .83, t)); ky = karis(ky, INK, cizgi(dl * .06, .007) * (t > .52) * (t < .85)); ky = karis(ky, YAN, yum(.50, .485, t)); ky = karis(ky, INK, cizgi(t - .50, .012)); ky = karis(ky, YAKA3, yum(.85, .865, t)); ky = karis(ky, INK, cizgi(t - .855, .011))
    ark = karis(YAN + 0 * P, SIRT * 1.2, yum(.2, .9, t)); ark = karis(ark, YAKA3, yum(.88, .895, t)); ark = karis(ark, INK, cizgi(t - .885, .010)); ky = np.where((N @ YN > -.05)[:, None], ky, ark); C = karis(C, ky * (1 + .10 * n3 + .06 * n1)[:, None], yk)
    # yüz
    ym = agiz_y(Q[:, 0], Q[:, 2]); R = geri(Q); us = Q[:, 1] - ym; al = R[:, 1] - agiz_y(R[:, 0], R[:, 2]); on2 = yum(.64, .665, Q[:, 2]); kk = kafada
    C = karis(C, KARIN, kk * yum(.01, -.03, al) * yum(.25, .4, Q[:, 2]) * .95); gz = .90 + .05 * n2 + .10 * np.clip(-Q[:, 1] - .1, -.1, .15); ku = np.maximum(kk, yum(.55, .7, Q[:, 2])) * (q > .005) * (p > .005); gg = ku * yum(gz - .006, gz + .006, Q[:, 2]); C = karis(C, GAGA, gg); C = karis(C, INK, ku * cizgi(Q[:, 2] - gz, .008))
    C = karis(C, YANAK, kk * yum(.115, .05, np.linalg.norm((Q - A(.36, .0, .72)) * [.5, 1, 1], axis=1)) * .85)
    der = np.where((np.abs(al) < np.abs(us)) & (us < .02), -kafa(R), -kafa(Q)); ic = kk * on2 * yum(.030, .037, der); C = karis(C, INK, kk * on2 * yum(.018, .023, der)); dl = ic * (al < .02) * (np.abs(Q[:, 0]) < .13) * (Q[:, 2] < .98); C = karis(C, karis(INK + 0 * P, AGIZ, yum(.655, .69, Q[:, 2])), ic); C = karis(C, INK, kk * cizgi(us + .010, .0095) * yum(.50, .54, Q[:, 2]) * yum(.70, .675, Q[:, 2])); C = karis(C, DIL, dl)
    dd = np.minimum(np.abs(us - .007), np.abs(al + .007)); C = karis(C, INK, kk * on2 * (1 - ic) * yum(.010, .0055, dd)); C = karis(C, INK, kk * yum(.026, .018, np.linalg.norm((Q - A(.115, -.015, 1.06)) * [1, .8, .6], axis=1)))
    ge = np.linalg.norm(Q - GOZ_C, axis=1) / GOZ_R; C = karis(C, np.minimum(YAN2 * [1.08, 1.05, 1.0], 1), kk * yum(1.62, 1.52, ge + .1 * n2) * .85); C = karis(C, INK, kk * yum(1.17, 1.12, ge)); C = karis(C, INK, kk * cizgi(ge - 1.57 + .1 * n2, .035) * (Q[:, 1] > .14) * .8)
    # boynuzlar
    bz = np.minimum(p, q); to = np.where(p < q, np.linalg.norm(Q - BOY[0], axis=1), np.linalg.norm(Q - BUR[0], axis=1) * 1.6); m = yum(.016, .010, bz) * (to > .115); cb = karis(TIRNAK + 0 * P, YAKA2, yum(.40, .12, to) * .75); C = karis(C, cb * (1 + .1 * n3[:, None]), m); C = karis(C, INK, m * cizgi((to * 9.5 + .1 * n2) % 1 - .5, .055) * (to < .42) * .7); C = karis(C, INK, yum(.03, .015, bz) * cizgi(to - .118, .007))
    return np.clip(C, 0, 1)
