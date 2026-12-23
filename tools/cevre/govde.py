"""Küçük dinozorların ortak kalıbı: omurga eğrisi + bacaklar + baş (biçim fonksiyonu), kemik ağırlığı ve elle boyama. Eksen: +Y yukarı, +Z ileri, +X sol."""
import numpy as np
from ortak import A, yum, smin, smax, elips, koni, birim, hx, karis, Egri, gur, cizgi
INK = hx("1b1420"); YANAK = hx("ff9cae")
KEMIK = ["govde", "boyun", "bas", "kapak_L", "kapak_R", "kuyruk1", "kuyruk2", "kuyruk3", "on_L", "on_R", "ar_L", "ar_R", "on_alt_L", "on_alt_R", "ar_alt_L", "ar_alt_R"]
def don(v, e, a): e = birim(e); return v * np.cos(a) + np.cross(e, v) * np.sin(a) + e * (e @ v) * (1 - np.cos(a))
def kapak_yon(gy): return don(gy, birim(np.cross(gy, A(0, 1, 0) * np.cos(np.radians(28)) + birim(A(gy[2], 0, -gy[0])) * np.sin(np.radians(28)))), np.radians(157))
class Tur:
    NE = .004; DUZELT = 12; EKLER = None; TIRNAK_R = .0; IKI = False; BAND = .44; BEN = (8., .7); GAGA = None; KIVRIM = 1.; GAGA_Z = 9.
    def hazirla(s):
        s.h_ = Egri(*s.HAT); s.GOZ = (s.BAS0 + s.GOZ_C, s.GOZ_R, birim(s.GOZ_Y)); s.KAPAK_YON = kapak_yon(s.GOZ[2]); return s
    def L(s, P): return P - s.BAS0
    def ek_bas(s, Q): return 9. + 0 * Q[..., 0]
    def ek_govde(s, P): return 9. + 0 * P[..., 0]
    def kafa(s, Q):
        d = None
        for c, r, k in s.KAFA: e = elips(Q, A(*c), A(*r)); d = e if d is None else smin(d, e, k)
        return smin(d, elips(Q, s.GOZ_C - .35 * s.GOZ_R * birim(s.GOZ_Y) + A(0, .25 * s.GOZ_R, 0), A(1, 1, 1) * s.GOZ_R * 1.02), .03)
    def sdf_bas(s, Q):
        k = s.kafa(Q); us = np.abs(Q[..., 1] - s.agiz_y(Q[..., 0], Q[..., 2])); k = k + .010 * yum(.022, .0, us) * yum(s.AGIZ_Z, s.AGIZ_Z + .03, Q[..., 2]); return smin(k, s.ek_bas(Q), .018)
    def bacak(s, P):
        o = []
        for a, b, c, ra, rb, rc, fc, fr in (s.ON, s.AR):
            d = smin(koni(P, A(*a), A(*b), ra, rb), koni(P, A(*b), A(*c), rb, rc), .03); o.append(smin(d, elips(P, A(*fc), A(*fr)), .03))
        return o
    def tirnak(s, P):
        d = 9. + 0 * P[..., 0]
        for L in (s.ON, s.AR):
            if L is s.ON and s.IKI: continue
            fc, fr = L[6], L[7]
            for a in np.radians((-38, 6, 50)): d = np.minimum(d, elips(P, A(fc[0] + fr[0] * .86 * np.sin(a), .022, fc[2] + fr[2] * .90 * np.cos(a)), A(.021, .024, .026) * s.TIRNAK_R))
        return d
    def sdf(s, P):
        P = P.copy(); P[..., 0] = np.abs(P[..., 0]); _, d, r, c, g = s.h_.ara(P)
        for c0, r0, k in s.GOVDE: d = smin(d, elips(P, A(*c0), A(*r0)), k)
        on, ar = s.bacak(P); d = smin(d, smin(on, ar, .03), .06); d = smin(d, s.sdf_bas(s.L(P)), .035); d = smin(d, s.ek_govde(P), .02)
        if s.TIRNAK_R: d = smin(d, s.tirnak(P), .008)
        return smax(d, -P[..., 1], .01)
    def parca(s, P):
        on, ar = s.bacak(P); return np.where(s.ek_bas(s.L(P)) < .012, 12, np.where(s.sdf_bas(s.L(P)) < .012, 9, np.where(on < .012, 5, np.where(ar < .012, 6, np.floor((P[:, 2] + 3) / .55))))).astype(int)
    def yer(s): # kemik başları
        t = s.h_.dg; k = s.KUY; m = A(-1, 1, 1); B = s.BAS0; g = s.GOZ[0]; y = [s.GOVDE0, s.h_.nokta(t[s.BOY]), B, g, g * m] + [s.h_.nokta(t[k] * (1 - i / 3)) for i in range(3)]
        for L in (s.ON, s.AR): y += [A(*L[0]), A(*L[0]) * m]
        for L in (s.ON, s.AR): y += [A(*L[1]), A(*L[1]) * m]
        return np.array(y, float)
    def agirlik(s, P):
        S, d, r, c, g = s.h_.ara(P); w = np.zeros((len(P), 16)); t = s.h_.dg; y, z = P[:, 1], P[:, 2]; on, ar = s.bacak(P); Q = s.L(P)
        sb = t[s.BOY]; b = yum(sb - .10, sb + .10, S); K0 = t[s.KUY]; u = (K0 - S) / (K0 / 3); k1, k2, k3 = yum(-.35, .35, u), yum(.65, 1.35, u), yum(1.65, 2.35, u)
        w[:, 0] = (1 - b) * (1 - k1); w[:, 1] = b; w[:, 5] = k1 - k2; w[:, 6] = k2 - k3; w[:, 7] = k3
        for i, (dd, LL) in enumerate(((on, s.ON), (ar, s.AR))):
            a, bb = A(*LL[0]), A(*LL[1]); q = yum(.05, -.01, dd) * yum(a[1] + .02, a[1] * .55 + bb[1] * .45, y) if not (i == 0 and s.IKI) else yum(.02, .0, dd) * yum(a[0] - .02, a[0] + .02, P[:, 0]); w *= (1 - q)[:, None]
            e = yum(bb[1] + .06, bb[1] - .06, y) if not (i == 0 and s.IKI) else yum(-.03, .03, (P - bb) @ birim(A(*LL[2]) - bb)); w[:, 8 + 2 * i] += q * (1 - e); w[:, 12 + 2 * i] += q * e
        bs = yum(.030, .004, s.sdf_bas(Q)) * yum(*s.BAS_KES, Q[:, 1] + .5 * Q[:, 2]); w *= (1 - bs)[:, None]; w[:, 2] += bs; return w
    def renk(s, P, N):
        S, d, r, c, g = s.h_.ara(P); x, y, z = P.T; Q = s.L(P); on, ar = s.bacak(P); f = 1.9; n1 = gur(P, 3.6 * f, 1) - .5; n2 = gur(P, 11 * f, 2) - .5; n3 = gur(P * [1, 1, .35], 40 * f, 3) - .5
        kf = s.kafa(Q); kk = yum(.03, .006, kf) * yum(s.BAS_KES[0], s.BAS_KES[1], Q[:, 1] + .5 * Q[:, 2]); bac = np.maximum(yum(.03, 0, on), yum(.03, 0, ar)) * yum(s.ON[0][1] - .01, s.ON[0][1] - .12, y)
        g0, gr = s.GOVDE[0][0], s.GOVDE[0][1]; ile = (z > g0[2] + gr[2] * .75) | (z < g0[2] - gr[2] * .8); yk = birim(np.cross(g, A(1, 0, 0))); yk = yk * np.sign(yk[:, 1:2] + 1e-9)   # boyun ve kuyrukta "üst" eğriye dik
        h = np.where(ile, ((P - c) * yk).sum(1) / (r + .01), (y - g0[1]) / gr[1]); h = h * (1 - bac); hb = (Q[:, 1] - s.KAFA[0][0][1]) / s.KAFA[0][1][1]; h = h * (1 - kk) + kk * hb
        H1 = s.BAND + (.15 * np.sin(z * 21 + 1.2 * np.sin(z * 8)) + .09 * np.sin(z * 46 + 2) + .10 * n2) * (1 - .6 * kk) * s.KIVRIM; H2 = -.46 + .10 * n1
        C = karis(s.YAN2 + 0 * P, s.YAN, yum(-.6, .35, h + .5 * n1)); C = karis(C, C * [.84, .80, .92], bac * yum(.30, .03, y) * .9)
        kr = yum(H2 + .03, H2 - .03, h) * (1 - bac) * (1 - kk); C = karis(C, s.KARIN * (1 + .1 * n3[:, None]), kr); C = karis(C, INK, kr * cizgi((z * 11 + .1 * n2 + .3 * np.abs(h)) % 1 - .5, .05) * yum(H2 - .05, H2 - .22, h) * .5)
        st = yum(H1 - .03, H1 + .03, h) * (1 - bac) * np.where(kk > .5, Q[:, 2] < s.GOZ_C[2] + s.GOZ_R * .8 + .02 * n2, 1); C = karis(C, karis(s.SIRT + 0 * P, np.minimum(s.SIRT * [1.35, 1.4, 1.22], 1), yum(.05, .35, n1 + .5 * n3)), st)
        ol = gr[1]; C = karis(C, INK, cizgi((h - H1) * ol, .0052 + .003 * n1) * (1 - bac) * (1 - 4 * kk * (1 - kk)) * np.where(kk > .5, Q[:, 2] < s.GOZ_C[2] + s.GOZ_R * .8, 1) * .92); C = karis(C, INK, cizgi((h - H2) * ol, .0045 + .002 * n1) * (1 - bac) * (1 - kk) * .8); C = C * (1 + .10 * n3 + .08 * n1)[:, None]
        b = gur(P, s.BEN[0], 8) + .10 * n2; bm = (1 - kk) * yum(H2 + .12, H2 + .24, h) * (1 - st) * (1 - .8 * bac); C = karis(C, s.BENEK * (1 + .1 * n3[:, None]), yum(s.BEN[1] - .008, s.BEN[1] + .008, b) * bm); C = karis(C, INK, cizgi(b - s.BEN[1], .018) * bm * .85)   # iri benekler
        for LL in (s.ON, s.AR):   # diz ve bilek kırışıkları
            for o, yy in ((1, LL[1][1]), (1, LL[1][1] - .03), (0, LL[2][1] + .02)): zz = LL[1][2] if o else LL[2][2]; C = karis(C, INK, (np.abs(z - zz) < .13) * (bac > .5) * cizgi(y - yy - .010 * np.cos((z - zz) * 28) - .006 * n2, .0035) * yum(.10, .3, np.abs(gur(P, 14, 9) - .38)) * .65)
        if s.TIRNAK_R: t = s.tirnak(P); C = karis(C, s.TIRNAK, yum(.006, .002, t) * (y < .07)); C = karis(C, INK, cizgi(t - .006, .0035) * (y < .07))
        C = karis(C, C * .72, yum(.025, 0, y) * .6); C = s.renk_ek(C, P, Q, N, S, h, kk, st, n1, n2, n3)
        # yüz
        us = Q[:, 1] - s.agiz_y(Q[:, 0], Q[:, 2]); oz = yum(s.AGIZ_Z, s.AGIZ_Z + .012, Q[:, 2]); C = karis(C, s.KARIN, kk * yum(.004, -.012, us) * yum(s.AGIZ_Z - .10, s.AGIZ_Z, Q[:, 2]) * .95)
        if s.GAGA is not None: gz = s.GAGA_Z + .02 * n2; gg = kk * yum(gz - .004, gz + .004, Q[:, 2]); C = karis(C, s.GAGA * (1 + .1 * n3[:, None]), gg); C = karis(C, INK, kk * cizgi(Q[:, 2] - gz, .005))
        C = karis(C, YANAK, kk * yum(s.YANAK_R, s.YANAK_R * .45, np.linalg.norm((Q - s.YANAK_C) * [.5, 1, 1], axis=1)) * .85); C = karis(C, INK, kk * oz * yum(.0095, .0045, np.abs(us)))
        ko = np.linalg.norm((Q - A(s.GOZ_C[0], s.agiz_y(np.array([.1]), np.array([s.AGIZ_Z]))[0] + .004, s.AGIZ_Z + .004)) * [.3, 1, 1], axis=1); C = karis(C, INK, kk * cizgi(ko - .018, .0045) * (Q[:, 2] < s.AGIZ_Z + .006) * .9)   # gülüş kıvrımı
        C = karis(C, INK, kk * yum(.0145, .0095, np.linalg.norm((Q - s.BURUN) * [1, .9, .6], axis=1)))
        ge = np.linalg.norm(Q - s.GOZ_C, axis=1) / s.GOZ_R; C = karis(C, np.minimum(s.YAN2 * 1.07, 1), kk * yum(1.55, 1.45, ge + .1 * n2) * .85); C = karis(C, INK, kk * yum(1.17, 1.12, ge)); C = karis(C, INK, kk * cizgi(ge - 1.50 + .1 * n2, .04) * (Q[:, 1] > s.GOZ_C[1] - .1 * s.GOZ_R) * .75)
        return np.clip(C, 0, 1)
    def renk_ek(s, C, P, Q, N, S, h, kk, st, n1, n2, n3): return C
