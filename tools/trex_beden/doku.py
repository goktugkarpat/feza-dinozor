"""Doku uzayında deri: yükseklik (pul, kırışık) ve renk, hepsi 3B konumdan. P: three ekseni, x>=0."""
import numpy as np
from sdf import *
import heykel
def srgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], F) / 255
R_SIRT, R_ZEYTIN, R_YAN, R_KARIN, R_BANT, R_KIREMIT = map(srgb, ("#61442B", "#5A4E2B", "#B5895A", "#E3CDA2", "#46301F", "#A9472B"))
R_AGIZ, R_DIL, R_DIS, R_PENCE = map(srgb, ("#A8605A", "#BF7A70", "#CDB98E", "#4A3C30"))
def yakin(P, m, r): return np.exp(-(((P - np.array(m, F)) / np.array(r, F)) ** 2).sum(1))
def ic_agiz(P):
    """1 = ağız içi (dudak içinden başlar)"""
    x, y, z = P.T; W = heykel.bos_w(z); dy = y - heykel.agiz_y(z)
    d = np.maximum(np.maximum(x - W, np.where(dy > 0, dy - .115, -dy - .125)), np.maximum(heykel.AGIZ_KOSE - .10 - z, z - 5.17)); return yumusak(.030, .008, d)
def bolge(P):
    x, y, z = P.T; b = {}
    b["kafa"] = yumusak(3.25, 3.7, z) * yumusak(3.7, 4.0, y); b["bacak"] = np.maximum(yumusak(2.3, 1.7, y) * (x > .2), 0); b["ayak"] = yumusak(1.0, .6, y)
    T = np.array(heykel.GOVDE, float); ust, alt = pchip(T[:, 0], T[:, 1], z), pchip(T[:, 0], T[:, 2], z); s = (y - alt) / np.maximum(ust - alt, .05); kz = yumusak(3.05, 3.75, z); b["s"] = s + ((y - 4.0) / 1.4 - s) * kz
    uy = yumusak(1.35, .85, np.hypot((y - 2.9) * .9, z - .1) + .10 * gurultu(P, 2.3, 61)) * yumusak(.42, .62, x + .05 * gurultu(P, 4, 62)); bd = yumusak(.38, .62, x + .30 * yumusak(1.9, 1.2, y)) * yumusak(2.6, 2.2, y) * (z < 1.4)
    ko = lambda *a: kapsul(*a)(x, y, z); dA = np.minimum(np.minimum(ko((.52, 3.05, 2.34), (.55, 2.76, 2.29), .125, .092), ko((.55, 2.755, 2.29), (.55, 2.605, 2.64), .094, .062)), ko((.55, 2.6, 2.62), (.55, 2.45, 2.9), .13, .13)); kl = yumusak(.10, .015, dA + .03 * gurultu(P, 7, 63)); b["bacak_dis"] = np.maximum(np.maximum(uy, bd), kl * .95)
    b["karin"] = yumusak(.34, .10, b["s"]) * (z > -7) * yumusak(3.6, 3.2, z) * (1 - b["bacak_dis"]); return b
def yukseklik(P, b):
    x, y, z = P.T; h = np.zeros(len(P), F); w = P + .10 * np.stack([gurultu(P, 3, 5), gurultu(P, 3, 6), gurultu(P, 3, 7)], 1)
    ka, ay_, kr = b["kafa"], b["ayak"], b["karin"]; ic = b["ic"]
    # pullar: iri, orta, ince; bölgeye göre karışır; pullar boy boy (ada ada iri pul)
    kume = yumusak(-.05, .35, gurultu(P, 2.6, 21)) * (1 - kr); e1, _, i1 = hucre(w, 13.0, 1); e2, _, i2 = hucre(w, 24.0, 2); e3, _, i3 = hucre(P, 46.0, 3)
    p1 = yumusak(0, .30, e1) * (.55 + .45 * i1); p2 = yumusak(0, .30, e2) * (.6 + .4 * i2); p3 = yumusak(0, .32, e3)
    iri = np.clip(kume * (1 - .8 * ka) * (1 - .6 * ay_), 0, 1)
    pul = (iri * p1 * .0078 + (1 - iri) * p2 * .0052) * (1 - .35 * ka) + p3 * .0017
    # karın: enine geniş levhalar
    yolz = np.where(z < 2, z, 2 + (z - 2) * .64 + (y - 2.3) * .77 * yumusak(1.9, 2.3, z)); lev = yolz * 8.5 + .12 * gurultu(P, 3, 8); f = np.abs(lev - np.round(lev)); pul = pul * (1 - .6 * kr) + kr * yumusak(0.0, .16, f) * .010
    # ayak üstü enine levhalar
    on = ay_ * yumusak(.0, .25, z - (.05 - .55 * np.clip(y - .25, 0, 1))) ; l2 = (z * 1.0 - y * 1.1) * 13 + .2 * gurultu(P, 9, 9); f2 = np.abs(l2 - np.round(l2)); pul = pul * (1 - .7 * on) + on * yumusak(0, .2, f2) * .008
    h += pul
    # kırışıklar: yön yön ince sırtlar
    k1 = 1 - np.abs(gurultu(w * np.array([1, .55, 1.6], F), 5.5, 11)); k2 = 1 - np.abs(gurultu(w * np.array([1, 1.5, .7], F), 9, 12)); h -= (.007 * k1 ** 7 + .004 * k2 ** 7) * (1 - .55 * ka)
    # burun sırtı ve kaş üstü iri kabartılar
    kb = np.clip(yakin(P, (.06, 5.12, 4.75), (.14, .12, .42)) + yakin(P, (.33, 5.19, 4.15), (.12, .08, .28)), 0, 1); e4, _, i4 = hucre(w, 17, 4); h += kb * yumusak(0, .35, e4) * (.4 + .6 * i4) * .012
    # göz çevresi ince halkalar
    rg = np.linalg.norm(P - heykel.GOZ.astype(F), axis=1); g = np.exp(-((rg - .155) / .045) ** 2); h = h * (1 - .7 * g) + g * .0035 * np.sin(rg * 260 + 2 * gurultu(P, 18, 13))
    h = h * (1 - ic) + ic * .0035 * fbm(P * np.array([1, 1, 2.2], F), 22, 3, 14); return h.astype(F)
def renk(P, N, b, ao, e_pul):
    """→ (sRGB renk, pürüz)"""
    x, y, z = P.T; n1 = fbm(P, 1.3, 4, 31); n2 = fbm(P, 5.0, 4, 32); n3 = fbm(P, 17.0, 3, 33); s = b["s"]
    s2 = s + .09 * n1 + .05 * n2; by = b["bacak_dis"]; s2 = s2 + (np.maximum(s2, .44 + .10 * n1 + .05 * n2 + .12 * (y - 2.2)) - s2) * by   # bacağın ve kolun dışı yan rengi
    sirt = R_SIRT + (R_ZEYTIN - R_SIRT) * yumusak(-.4, .5, n1 + .4 * n2)[:, None]
    c = R_KARIN + (R_YAN - R_KARIN) * yumusak(.16, .42, s2)[:, None]; c = c + (sirt - c) * yumusak(.46, .84, s2)[:, None]
    c = c * (1 - .22 * yumusak(.86, 1.0, s + .04 * n2) * (z < 3.4))[:, None]                     # omurga boyunca koyuluk
    # enine koyu gölgeler
    faz = pchip([-7.4, -5, -3, -1, 1, 3, 3.6], [0, 4.6, 7.5, 9.95, 12.3, 15.1, 16.2], z) + .22 * n1 + .10 * n2 + .22 * (s - .8)
    bant = yumusak(.05, .75, np.cos(2 * np.pi * faz)) * yumusak(.42, .78, s + .10 * n2) * (1 - yumusak(3.3, 3.65, z)); c = c + (R_BANT - c) * (.86 * bant)[:, None]
    # bacaklar: aşağı doğru koyulaşan kahve
    ba = b["bacak"] * yumusak(1.9, .6, y); c = c + (R_SIRT * .86 - c) * (.72 * ba)[:, None]
    # kafa: üst koyu, yan sıcak, çene altı krem
    ka = b["kafa"]; ust = yumusak(4.72, 5.18, y + .06 * n2); kc = R_YAN + (sirt * .95 - R_YAN) * ust[:, None]; ayy = heykel.agiz_y(z); alt = yumusak(.02, -.26, y - ayy + .05 * n2); kc = kc + (R_KARIN - kc) * (.9 * alt)[:, None]
    dud = np.exp(-(((y - ayy) / .055) ** 2)) * (z > 3.85) * (1 - b["ic"]); kc = kc + (R_SIRT * .8 - kc) * (.42 * dud)[:, None]; c = c + (kc - c) * ka[:, None]
    # göz çevresi koyu, kaşta kiremit
    rg = np.linalg.norm(P - heykel.GOZ.astype(F), axis=1); c = c + (R_BANT * .8 - c) * (.55 * yumusak(.175, .125, rg + .012 * n2))[:, None]
    kir = np.clip(yakin(P, (.36, 5.165, 4.08), (.12, .065, .24)) * 1.35 + .75 * yakin(P, (.27, 5.20, 4.36), (.09, .07, .13)), 0, 1) * yumusak(-.7, .1, n2 + .3); c = c + (R_KIREMIT - c) * (.72 * kir)[:, None]
    kr2 = yakin(P, (.10, 5.10, 4.80), (.12, .10, .30)); c = c + (R_KIREMIT * .9 - c) * (.28 * kr2)[:, None]
    cuk = yakin(P, (.24, 4.90, 4.54), (.10, .10, .17)) + .8 * yakin(P, (.46, 4.90, 3.86), (.08, .15, .08)); c = c * (1 - .20 * np.clip(cuk, 0, 1))[:, None]
    # benek ve pul arası derinlik
    c = c * (1 + .13 * n2 + .10 * n3)[:, None]; c = c * (1 - (.24 - .12 * b['karin']) * (1 - e_pul))[:, None]; c = c * (.62 + .38 * ao)[:, None]
    ic = b["ic"][:, None]; c = c + (R_AGIZ * (.75 + .25 * (.5 + .5 * n3))[:, None] * (.55 + .45 * ao)[:, None] - c) * ic
    p = .74 - .10 * e_pul + .06 * n2 + .05 * b["karin"]; p = p + (.36 - p) * b["ic"]; return np.clip(c, 0, 1), np.clip(p, .3, .95)
def tepe_renk(V):
    """sağ-sol farkı veren hafif, iri lekeler (aynalı dokuyu gizler); doğrusal çarpan"""
    n = fbm(V, .9, 3, 71); m = fbm(V, 3.1, 3, 72); a = 1 + .16 * n + .10 * m; return np.clip(np.stack([a, a * (1 - .03 * n), a * (1 - .07 * m)], 1), .62, 1.0 / .98) * .98
