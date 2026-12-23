"""Deri ağırlıkları: geometriye göre hesap (three eksenli noktalar, x>=0 yarısı)."""
import sys, os, numpy as np
from sdf import *
import heykel
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender"))
KEM = ["kok","kalca","govde1","govde2","boyun1","boyun2","bas","cene","goz_L","kapak_L","burun","gerdan","karin","kuyruk1","kuyruk2","kuyruk3","kuyruk4","kuyruk5","kuyruk6","uyluk_L","baldir_L","tarak_L","ayak_L","parmak_L","kol_L","onkol_L","el_L"]
K = {k: i for i, k in enumerate(KEM)}
def zincir(P, W, adlar, eklem, mas):
    """adlar[i] kemiği eklem[i-1]'den sonra başlar. eklem: (nokta, yön, yarı genişlik)"""
    b = [np.ones(len(P))]
    for p, t, w in eklem: t = np.array(t, float); t /= np.linalg.norm(t); b.append(yumusak(-w, w, (P - np.array(p)) @ t))
    b.append(np.zeros(len(P)))
    for i, a in enumerate(adlar):
        x = b[i] * (1 - b[i + 1])
        W[:, K[a]] += x * mas
def noktada(fn, P): return fn(P[:, 0].astype(F), P[:, 1].astype(F), P[:, 2].astype(F))
def govde_d(P):
    T = np.array(heykel.GOVDE, float); z = P[:, 2]; ust, alt, Wg, s = [pchip(T[:, 0], T[:, i], z) for i in range(1, 5)]
    yc = alt + (ust - alt) * s; dy = P[:, 1] - yc; h = np.where(dy > 0, ust - yc, yc - alt); n = np.sqrt((P[:, 0] / Wg) ** 2 + (dy / h) ** 2); return (n - 1) * np.minimum(Wg, h)
def hesap(P, kom, cene_mi):
    """P (n,3); kom: (m,2) kenarlar (yumuşatma); cene_mi: alt çene tarafı maskesi (bool)"""
    n = len(P); W = np.zeros((n, len(KEM))); x, y, z = P.T
    dB = govde_d(P)
    dT = np.min([noktada(q[2], P) for q in heykel.uyluk()], 0)
    mb = yumusak(-.14, .42, dB - dT) * (1 - yumusak(3.05, 4.05, y)); mb = np.maximum(mb, yumusak(2.35, 1.95, y) * (x > .25)) * (x > .02) * (z < 1.4) * (z > -1.5); mb = np.where(y < 1.6, 1.0, mb)   # yere yakın her nokta yalnız bacak kemikleri
    dA = np.minimum(noktada(kapsul((.50, 3.06, 2.34), (.55, 2.76, 2.29), .10, .08), P), np.minimum(noktada(kapsul((.55, 2.755, 2.29), (.55, 2.605, 2.64), .08, .05), P), noktada(kapsul((.55, 2.6, 2.62), (.55, 2.45, 2.9), .12, .1), P)))
    mk = yumusak(.10, .015, dA) * yumusak(3.25, 2.98, y) * (x > .3) * (z > 2.0) * (z < 3.2)
    mg = 1 - np.maximum(mb, mk)
    zincir(P, W, ["kuyruk6","kuyruk5","kuyruk4","kuyruk3","kuyruk2","kuyruk1","kalca","govde1","govde2","boyun1","boyun2","bas"],
        [((0,3.45,-5.9),(0,0,1),.42),((0,3.42,-4.8),(0,0,1),.45),((0,3.42,-3.7),(0,0,1),.48),((0,3.45,-2.6),(0,0,1),.5),((0,3.5,-1.5),(0,0,1),.5),((0,3.55,-.45),(0,0,1),.5),
         ((0,3.6,.7),(0,0,1),.45),((0,3.65,1.6),(0,.1,1),.45),((0,3.9,2.5),(0,.45,1),.42),((0,4.4,3.05),(0,.75,1),.34),((0,4.85,3.55),(0,.35,1),.24)], mg)
    zincir(P, W, ["uyluk_L","baldir_L","tarak_L","ayak_L"], [((.68,2.1,.72),(0,-1.3,-.25),.22),((.68,1.05,-.45),(0,-1.2,-.05),.13),((.68,.22,.05),(0,-.75,1.0),.12)], mb)
    pw = yumusak(.33, .57, z) * W[:, K["ayak_L"]] * (y < .6); W[:, K["parmak_L"]] += pw; W[:, K["ayak_L"]] -= pw      # parmak uçları
    zincir(P, W, ["kol_L","onkol_L","el_L"], [((.55,2.75,2.3),(0,-.6,.7),.06),((.55,2.6,2.65),(0,-.4,1),.04)], mk)
    # çene: köşenin önünde yarığa göre kesin, arkada menteşe çevresinde açıyla yumuşak
    py, pz = 4.5, 3.75; aci = np.degrees(np.arctan2(y - py, z - pz))                     # 0 = ileri, -90 = aşağı
    ar = yumusak(-8, -32, aci) * yumusak(-128, -88, aci); r = np.hypot(y - py, z - pz); ar = np.where((z < pz) & (y > py), 0, ar)
    on = yumusak(heykel.AGIZ_KOSE - .05, heykel.AGIZ_KOSE + .03, z)
    c = np.clip(np.where(cene_mi, on + (1 - on) * ar, (1 - on) * ar), 0, 1) * yumusak(3.45, 3.72, z + .25 * np.clip(4.5 - y, 0, .6)) * (y < 4.75) * (z > 3.3)
    W[:, K["cene"]] += c; W[:, [i for i in range(len(KEM)) if i != K["cene"]]] *= (1 - c)[:, None]
    def bindir(ad, m): W[:] *= (1 - m)[:, None]; W[:, K[ad]] += m
    bindir("karin", .75 * np.exp(-((z - 1.25) / .75) ** 2) * yumusak(3.35, 2.45, y) * (1 - mb) * (1 - mk))
    bindir("gerdan", .65 * np.exp(-((z - 3.12) / .34) ** 2 - ((y - 3.70) / .42) ** 2) * (1 - yumusak(.12, .40, x)) * (1 - c))
    bindir("burun", .9 * np.exp(-((np.linalg.norm((P - np.array([.17, 4.89, 5.09])) / np.array([.11, .085, .12]), axis=1)) ** 2)) * (~cene_mi))
    # ağ üstünde yumuşatma
    i, j = kom.T; der = np.bincount(i, minlength=n) + np.bincount(j, minlength=n)
    for _ in range(6):
        S = np.zeros_like(W)
        for q in range(W.shape[1]):
            if W[:, q].any(): S[:, q] = np.bincount(i, W[j, q], n) + np.bincount(j, W[i, q], n)
        W = np.where(der[:, None] > 0, W * .5 + .5 * S / np.maximum(der, 1)[:, None], W)
    return dort(W)
def dort(W):
    e = np.sort(W, 1)[:, -4][:, None]; W = np.where(W >= np.maximum(e, 1e-9), W, 0); W[W < .012] = 0; return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
