"""Türler. Her biri yaklaşık 1,1-1,3 m boyunda (oyunda ayrıca ölçeklenir)."""
import numpy as np
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, gur, cizgi
from govde import Tur, INK
def RN(*a): return [hx(k) for k in a]
class Ordek(Tur):   # ibikli ördek gagalı
    H = .056; KUTU = (A(-.32, -.02, -1.2), A(.32, 1.45, 1.05)); BUYUT = [(A(0, 1.12, .72), .24, .55, 1.7)]
    SIRT, YAN, YAN2, KARIN, BENEK, TIRNAK, IBIK, IBIK2, GAGA = RN("1f8f6d", "4fc77a", "8fe08a", "fff0b8", "ffd23f", "fff0d2", "ff7a3c", "ffd84f", "ffc04a"); IRIS, IRIS2, KAPAK = RN("7a3fb8", "d79cff", "7fdc88")
    HAT = ([(0, .52, -1.14), (0, .53, -.86), (0, .58, -.55), (0, .63, -.28), (0, .63, 0), (0, .67, .22), (0, .82, .40), (0, 1.0, .50), (0, 1.09, .56)], [.018, .055, .115, .19, .225, .185, .120, .100, .095])
    BOY, KUY, GOVDE0 = 5, 3, A(0, .62, -.08); GOVDE = [((0, .58, -.05), (.235, .25, .40), .08)]; BAS0 = A(0, 1.12, .58); BAS_KES = (-.16, -.04)
    KAFA = [((0, .02, .05), (.150, .145, .185), 0), ((0, -.045, .22), (.098, .082, .16), .08), ((0, -.062, .320), (.142, .056, .105), .05), ((.075, -.045, .09), (.075, .075, .09), .04)]
    GOZ_C, GOZ_R, GOZ_Y = A(.112, .050, .112), .066, A(.80, .08, .60); AGIZ_Z = .12; YANAK_C, YANAK_R = A(.13, -.045, .14), .058; BURUN = A(.045, -.020, .325); GAGA_Z = .245
    ON = ((.150, .55, .20), (.168, .30, .165), (.160, .08, .20), .088, .052, .046, (.160, .040, .222), (.058, .044, .075)); AR = ((.155, .58, -.20), (.195, .36, -.10), (.180, .11, -.205), .155, .085, .056, (.180, .042, -.165), (.072, .048, .108)); TIRNAK_R = 1; BEN = (7.5, .70)
    IB = [A(0, .13, .11), A(0, .235, .01), A(0, .275, -.13), A(0, .255, -.27)]; IR = [.060, .062, .058, .048]
    def agiz_y(s, x, z): return -.078 + .040 * yum(.24, .11, z) + .012 * yum(.3, .42, z) + .034 * np.clip(np.abs(x) / .13, 0, 1) ** 2
    def ek_bas(s, Q):
        q = Q * [1.25, 1, 1]; d = 9.
        for i in range(3): d = np.minimum(d, koni(q, s.IB[i], s.IB[i + 1], s.IR[i], s.IR[i + 1]))
        return d
    def renk_ek(s, C, P, Q, N, S, h, kk, st, n1, n2, n3):
        e = s.ek_bas(Q); t = .16 - Q[:, 2]; m = yum(.014, .005, e) * (Q[:, 1] > .13); b = karis(s.IBIK + 0 * P, s.IBIK2, yum(-.1, .1, np.sin(t * 44 + 3 * n2))); b = karis(b, INK, cizgi(np.sin(t * 44 + 3 * n2) * .02, .0045) * .85); C = karis(C, b * (1 + .1 * n3[:, None]), m); return karis(C, INK, cizgi(e - .012, .006) * (Q[:, 1] > .11) * .9)
class Zirhli(Tur):   # zırhlı, topuz kuyruklu
    H = .060; KUTU = (A(-.55, -.02, -1.42), A(.55, .95, 1.0)); BUYUT = [(A(0, .54, .72), .26, .55, 1.65)]
    SIRT, YAN, YAN2, KARIN, BENEK, TIRNAK, PLAKA, PLAKA2, TOPUZ = RN("b5652e", "e8a24a", "ffcf78", "fff0c8", "ff7f50", "fff0d2", "fff0c0", "ff9f45", "c9546c"); IRIS, IRIS2, KAPAK = RN("2f86d8", "9fe4ff", "ffc56a")
    HAT = ([(0, .36, -1.24), (0, .36, -.92), (0, .39, -.62), (0, .43, -.32), (0, .44, 0), (0, .44, .24), (0, .47, .42), (0, .52, .54)], [.055, .065, .105, .20, .25, .22, .165, .150])
    BOY, KUY, GOVDE0 = 5, 3, A(0, .42, -.05); GOVDE = [((0, .43, -.06), (.41, .265, .52), .10)]; BAS0 = A(0, .55, .60); BAS_KES = (-.20, -.07); BAND = .30; KIVRIM = .8
    KAFA = [((0, .02, .05), (.190, .155, .185), 0), ((0, -.050, .20), (.135, .098, .130), .08), ((.09, -.055, .10), (.09, .075, .09), .05)]
    GOZ_C, GOZ_R, GOZ_Y = A(.138, .040, .130), .066, A(.74, .06, .67); AGIZ_Z = .13; YANAK_C, YANAK_R = A(.165, -.055, .145), .060; BURUN = A(.045, -.010, .322); GAGA = hx("d98a4a"); GAGA_Z = .285
    ON = ((.27, .36, .26), (.30, .22, .24), (.29, .07, .27), .12, .085, .070, (.29, .042, .29), (.080, .048, .092)); AR = ((.26, .38, -.32), (.30, .22, -.27), (.29, .07, -.32), .15, .10, .075, (.29, .042, -.30), (.084, .048, .095)); TIRNAK_R = 1.15; BEN = (6.5, .74)
    def agiz_y(s, x, z): return -.085 + .045 * yum(.27, .12, z) + .036 * np.clip(np.abs(x) / .13, 0, 1) ** 2
    def ek_bas(s, Q): return np.minimum(koni(Q, A(.13, .10, -.02), A(.235, .185, -.10), .050, .016), koni(Q, A(.15, -.05, .0), A(.245, -.085, -.06), .042, .014))
    def ek_govde(s, P): return smin(elips(P, A(0, .36, -1.27), A(.14, .092, .125)), elips(P, A(.115, .36, -1.25), A(.095, .082, .105)), .03)
    def renk_ek(s, C, P, Q, N, S, h, kk, st, n1, n2, n3):
        e = s.ek_bas(Q); C = karis(C, s.PLAKA * (1 + .1 * n3[:, None]), yum(.012, .004, e) * (np.abs(P[:, 0]) > .165) * ((Q[:, 1] > .10) | (Q[:, 2] < .02))); t = s.ek_govde(P); m = yum(.012, .002, t); C = karis(C, karis(s.TOPUZ + 0 * P, s.PLAKA2, yum(-.05, .1, n1 + n2)), m); C = karis(C, INK, cizgi(t - .008, .005) * .9)
        u = (P[:, 2] * 5.0 + .12 * n2 + .02) % 1 - .5; return karis(C, INK, st * (1 - kk) * cizgi(u, .035) * .55)   # sırt kuşakları
    def EKLER(s):   # sırt dikenleri: (kök, yön, yarıçap, boy, kemik, renk)
        o = []; c, r = A(*s.GOVDE[0][0]), A(*s.GOVDE[0][1])
        for z in (.26, .06, -.14, -.34):
            for x in (.10, .27):
                t = 1 - (x / r[0]) ** 2 - ((z - c[2]) / r[2]) ** 2
                if t < .08: continue
                p = A(x, c[1] + r[1] * np.sqrt(t), z); n = birim((p - c) / r ** 2); o.append((p - n * .02, n, .062 - .006 * (x > .2), .095, 0, 0))
        for z in (.30, .12, -.07, -.26, -.44): t = 1 - ((z - c[2]) / r[2]) ** 2; x = r[0] * np.sqrt(t) * .985; o.append((A(x - .03, .47, z), birim(A(1, .25, -.25)), .056, .150, 0, 1))
        for i, z in enumerate((-.62, -.78, -.94)): j = np.argmin(np.abs(s.h_.p[:, 2] - z)); n = birim(A(.75, .65, 0)); o.append((s.h_.p[j] + n * s.h_.r[j] * .85, n, .036, .065, (5, 6, 6)[i], 1))
        return "diken", o
class Kosucu(Tur):   # tüylü koşucu
    H = .040; KUTU = (A(-.30, -.02, -1.0), A(.30, 1.28, .72)); BUYUT = [(A(0, 1.06, .44), .20, .42, 1.5)]
    SIRT, YAN, YAN2, KARIN, BENEK, TIRNAK, GAGA = RN("1f6fc4", "3fa9f5", "86d4ff", "fff3d0", "ff8fc0", "fff0d2", "ffb43a"); IRIS, IRIS2, KAPAK = RN("c8641e", "ffd23f", "86cdfb"); BACAK = hx("ffb648")
    HAT = ([(0, .60, -.96), (0, .60, -.70), (0, .60, -.45), (0, .59, -.20), (0, .59, .02), (0, .65, .18), (0, .79, .27), (0, .93, .31), (0, 1.01, .33)], [.014, .036, .070, .135, .170, .130, .076, .066, .066])
    BOY, KUY, GOVDE0 = 5, 3, A(0, .56, -.02); GOVDE = [((0, .57, .0), (.165, .175, .27), .06)]; BAS0 = A(0, 1.04, .34); BAS_KES = (-.13, -.04); IKI = True
    KAFA = [((0, .025, .035), (.128, .122, .142), 0), ((0, -.030, .165), (.070, .058, .115), .06), ((.06, -.035, .07), (.062, .062, .07), .03)]
    GOZ_C, GOZ_R, GOZ_Y = A(.092, .040, .080), .062, A(.80, .06, .60); AGIZ_Z = .095; YANAK_C, YANAK_R = A(.105, -.045, .105), .046; BURUN = A(.034, -.004, .225); GAGA_Z = .150
    ON = ((.115, .60, .14), (.165, .49, .07), (.150, .43, .17), .048, .034, .028, (.148, .42, .20), (.028, .026, .038)); AR = ((.095, .55, -.04), (.128, .36, .075), (.120, .10, -.030), .118, .062, .047, (.122, .040, .030), (.066, .044, .108)); TIRNAK_R = 1.1; BEN = (10., .72)
    def agiz_y(s, x, z): return -.050 + .030 * yum(.17, .09, z) + .022 * np.clip(np.abs(x) / .065, 0, 1) ** 2
    def renk_ek(s, C, P, Q, N, S, h, kk, st, n1, n2, n3):
        on, ar = s.bacak(P); yy = .33 + .03 * np.sin(P[:, 2] * 60) + .02 * n2; m = yum(.012, .0, ar) * yum(yy + .006, yy - .006, P[:, 1]); C = karis(C, s.BACAK * (1 + .1 * n3[:, None]), m * (P[:, 1] > .045)); C = karis(C, INK, yum(.012, 0, ar) * cizgi(P[:, 1] - yy, .005) * .85); return karis(C, INK, m * cizgi((P[:, 1] * 26) % 1 - .5, .07) * (P[:, 2] > -.02) * .5)
    def EKLER(s):   # tüyler: (kök, uç yönü, en yönü, boy, en, kalınlık, kemik, renk, ayna)
        o = []; B = s.BAS0
        for a, l, r in ((0, .27, 0), (-.42, .21, 1), (.42, .21, 2)): o.append((B + A(np.sin(a) * .04, .125, -.01), birim(A(np.sin(a) * .7, 1, -.75)), birim(A(np.cos(a), 0, -np.sin(a))), l, .044, .020, 2, r, 0))
        for i, a in enumerate((-.62, -.31, 0, .31, .62)): o.append((A(np.sin(a) * .015, .602, -.80), birim(A(np.sin(a), .16, -np.cos(a))), birim(A(np.cos(a), 0, np.sin(a))), .27, .050, .014, 7, (0, 1, 3, 1, 0)[i], 0))
        for i in range(4): o.append((A(.135 + .008 * i, .55 - .035 * i, .10 - .012 * i), birim(A(.34, -.32 - .16 * i, -1)), birim(A(.1, 1, -.3)), (.30 - .03 * i), .052, .014, 8, (3, 0, 1, 2)[i], 1))
        return "tuy", o
class Kubbe(Tur):   # kubbe kafa (3. bölüm)
    H = .047; KUTU = (A(-.34, -.02, -1.0), A(.34, 1.36, .82)); BUYUT = [(A(0, 1.02, .46), .24, .48, 1.6)]
    SIRT, YAN, YAN2, KARIN, BENEK, TIRNAK, KUB, KUB2, GAGA = RN("c4456e", "f5828f", "ffb3ae", "fff0d0", "ffd84f", "fff0d2", "ff9d7a", "ffe2a8", "ffd08a"); IRIS, IRIS2, KAPAK = RN("1f9c8f", "9ff5d0", "ffa6a6")
    HAT = ([(0, .52, -.98), (0, .53, -.72), (0, .55, -.46), (0, .56, -.20), (0, .57, .03), (0, .64, .19), (0, .78, .28), (0, .92, .32)], [.022, .055, .105, .175, .205, .165, .115, .100])
    BOY, KUY, GOVDE0 = 5, 3, A(0, .54, -.02); GOVDE = [((0, .54, .0), (.205, .215, .29), .07)]; BAS0 = A(0, .98, .35); BAS_KES = (-.17, -.06); IKI = True
    KAFA = [((0, .02, .04), (.165, .150, .175), 0), ((0, -.040, .175), (.105, .080, .125), .07), ((.075, -.045, .09), (.08, .075, .085), .04)]
    GOZ_C, GOZ_R, GOZ_Y = A(.122, .022, .122), .068, A(.78, .04, .62); AGIZ_Z = .12; YANAK_C, YANAK_R = A(.14, -.070, .145), .056; BURUN = A(.042, -.004, .285); GAGA_Z = .235
    ON = ((.145, .60, .16), (.195, .48, .11), (.180, .43, .21), .060, .042, .036, (.178, .42, .235), (.036, .032, .044)); AR = ((.125, .52, -.05), (.158, .34, .065), (.145, .10, -.045), .145, .078, .048, (.145, .036, .015), (.066, .042, .105)); TIRNAK_R = 1.05; BEN = (8., .70)
    def agiz_y(s, x, z): return -.075 + .040 * yum(.22, .11, z) + .028 * np.clip(np.abs(x) / .10, 0, 1) ** 2
    def kub(s, Q): return elips(Q, A(0, .115, .005), A(.150, .165, .168))
    def ek_bas(s, Q):   # kubbe + çevresinde boncuklar
        d = s.kub(Q)
        for a in (1.45, 1.95, 2.45, 2.95): d = np.minimum(d, elips(Q, A(.166 * np.sin(a), .085 - .02 * (a > 2), .172 * np.cos(a)), A(.028, .028, .028)))
        return d
    def renk_ek(s, C, P, Q, N, S, h, kk, st, n1, n2, n3):
        e = s.kub(Q); m = yum(.010, .003, e) * (Q[:, 1] > .10); b = karis(s.KUB + 0 * P, s.KUB2, yum(.14, .27, Q[:, 1] + .03 * n1)); lk = gur(P, 15., 5) + .05 * n2; b = karis(b, s.SIRT * 1.1, yum(.70, .715, lk) * yum(.25, .20, Q[:, 1]) * .9); C = karis(C, np.minimum(b * (1 + .1 * n3[:, None]), 1), m); C = karis(C, INK, cizgi(e - .008, .0045) * (Q[:, 1] > .085) * yum(.17, .14, Q[:, 2]) * .85)   # parlak, benekli kubbe
        k = s.ek_bas(Q); m = yum(.010, .003, k) * (1 - m) * (Q[:, 1] < .135); C = karis(C, s.KUB + 0 * P, m); return karis(C, INK, cizgi(k - .009, .004) * (Q[:, 1] < .135) * (e > .012) * .8)
TURLER = [("ordek", Ordek), ("zirhli", Zirhli), ("kosucu", Kosucu), ("kubbe", Kubbe)]
