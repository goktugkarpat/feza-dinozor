"""Yavru Stegosaurus'un hareketleri (stego_yavru.js'in içine girer)."""
import os, sys; import sekil as S; sys.modules["sekil"] = S; from motor import *
S.YUZ_OLCEK = 1.6; S.CENE0 = -7.; S.IKINCIL = [("kuyruk2", .7, .07), ("kuyruk3", .8, .09)]; S.OLCEKLI = []
m = Motor(S, 0.); don, cift, bos = m.don, m.cift, m.bos; YAN = (("_L", 1, 0), ("_R", -1, 1))
_bos = bos
def bos(): P = _bos(); P["kapak"] = [-.10, -.10]; return P   # gözler iri iri açık
def kirp(P, t, *an):
    for a in an: k = tepe(a - .06, a, a + .02, a + .11, t); P["kapak"] = [max(q, k) for q in P["kapak"]]
def ayak(P, on=((0, 0, 0), (0, 0, 0)), ar=((0, 0, 0), (0, 0, 0)), ac=0.):   # her ayak: (yükseklik, ileri, bilek eğimi)
    for y, i, j in YAN:
        for ad, b, h, k in (("on", S.OB, on, -1), ("ar", S.RB, ar, 1)): q = h[j]; m.ik(P, ad + "_ust" + y, ad + "_alt" + y, ad + "_ayak" + y, v3(i * (b[0] + ac), b[1] + q[0], b[2] + q[1]), (i * (.25 + ac * 3), 0, k), mat((q[2], i * 8, 0)))
def kuy(P, x=0, y=0): don(P, "kuyruk1", x, y); don(P, "kuyruk2", x * .8, y * 1.1); don(P, "kuyruk3", x * .7, y * 1.2)
def dur(t, T):
    f = 2 * pi * t / T; n = sin(2 * f); P = bos(); P["yer"] = v3(.02 * sin(f), .012 * n - .012, 0); don(P, "govde", -1. * n, 0, 1.5 * sin(f)); don(P, "boyun1", 1.5 * n, 4 * sin(f)); don(P, "bas", 2 * sin(2 * f - .8), 7 * sin(f - .4), 9 * sin(f + .6)); kuy(P, 2 * n, 9 * sin(4 * f)); ayak(P); P["gul"] = .8; kirp(P, t, .7, 1.8); return P
def adim(p, S_, H_, d=.6):   # p 0..1: yerde (d) geriye kayar, sonra kalkıp öne gelir
    p %= 1
    if p < d: return (0, S_ * (1 - 2 * p / d), 0)
    u = (p - d) / (1 - d); return (H_ * sin(pi * u), S_ * (2 * yum(0, 1, u) - 1), 26 * sin(pi * u) * (1 - 1.3 * u))
def yuru(t, T):   # paytak paytak
    u = t / T; f = 2 * pi * u; P = bos(); P["yer"] = v3(.05 * sin(f), .02 * sin(2 * f + .6) - .02, 0); don(P, "govde", 1.5 * sin(2 * f), 4 * sin(f), 5 * sin(f)); don(P, "gogus", 0, -5 * sin(f), -3 * sin(f)); don(P, "boyun1", 2 * sin(2 * f)); don(P, "bas", 3 * sin(2 * f - .7), 3 * sin(f), 7 * sin(f - .5)); kuy(P, 3 * sin(2 * f), -9 * sin(f - .4)); ayak(P, (adim(u, .20, .13), adim(u + .5, .20, .13)), (adim(u + .25, .20, .13), adim(u + .75, .20, .13))); P["gul"] = .8; return P
def kos(t, T):   # tombul dörtnal: ön ve arka ayaklar sırayla, kulaç kulaç
    u = t / T; f = 2 * pi * u; P = bos(); P["yer"] = v3(0, .13 * max(0, sin(f)) - .05 * max(0, -sin(f)), .04 * sin(f)); don(P, "govde", 9 * sin(f + 1.9), 0, 2 * sin(f)); don(P, "gogus", 5 * sin(f + 1.1)); don(P, "boyun1", -6 * sin(f + 1.7)); don(P, "bas", -7 - 7 * sin(f + 1.4), 0, 4 * sin(f)); kuy(P, 14 * sin(f - .3) + 6, 6 * sin(f)); b = lambda q, o: adim(u + q, .34, .20, .42); ayak(P, (b(.60, 0), b(.52, 0)), (b(.12, 0), b(.04, 0))); don(P, "cene", 9 + 4 * sin(f)); P["gul"] = 1; P["alt"] = [.3, .3]; P["kasy"] = [.03, .03]; return P
def hop(P, h, c, ayh=None): P["yer"] = v3(0, h - .15 * c, 0); q = h * .88 if ayh is None else ayh; ayak(P, ((q, .05 * h, 26 * min(1, h * 2)),) * 2, ((q, -.10 * h, 34 * min(1, h * 2)),) * 2)
def zipla(t, T):   # tek zıplayış: çömel, uç, kon
    u = t / T; h = sin(pi * min(1, max(0, (u - .24) / .50))) if .24 < u < .74 else 0; c = tepe(0, .14, .18, .28, u) + tepe(.70, .80, .84, 1, u); P = bos(); don(P, "govde", 6 * c - 13 * h * (1 if u < .5 else .2)); don(P, "boyun1", 4 * c); don(P, "bas", 7 * c - 12 * h); don(P, "cene", 6 + 14 * h); kuy(P, -10 * c + 18 * h); hop(P, .42 * h, c); P["gul"] = 1; P["alt"] = [.4 * h] * 2; return P
def sevin(t, T):   # iki hoplayış: poposu bir sağa bir sola
    u = t / T; v = (u * 2) % 1; y = 1 if u < .5 else -1; h = sin(pi * min(1, max(0, (v - .20) / .56))) if .20 < v < .76 else 0; c = tepe(0, .10, .16, .24, v) + tepe(.72, .82, .86, 1, v); P = bos(); don(P, "govde", 6 * c - 8 * h, y * 12 * h, y * 6 * h); don(P, "gogus", 0, -y * 8 * h); don(P, "bas", 6 * c - 12 * h, 0, y * 14 * h); don(P, "cene", 9 + 14 * h); kuy(P, 14 * h - 8 * c, 20 * sin(8 * pi * u)); hop(P, .36 * h, c); P["alt"] = [.9, .9]; P["gul"] = 1; return P
def sallan(t, T):   # taşın üstünde: "mee!", ön ayaklarını yerinden oynatır, sağa sola sallanır
    u = t / T; f = 2 * pi * u; P = bos(); a = tepe(.06, .14, .34, .46, u) + .8 * tepe(.54, .60, .74, .86, u); don(P, "govde", -3 * a, 0, 5 * sin(2 * f)); don(P, "gogus", 0, 0, -2 * sin(2 * f)); P["yer"] = v3(.10 * sin(2 * f), -.02 - .02 * cos(4 * f), 0); don(P, "boyun1", -9 * a, 6 * sin(f)); don(P, "bas", -15 * a, 5 * sin(f), 6 * sin(2 * f)); don(P, "cene", 25 * a + 1.5 * a * sin(20 * f)); kuy(P, 6, 14 * sin(6 * f)); k = lambda s: max(0, s) ** 2 * .12; ayak(P, ((k(sin(2 * f)), 0, 0), (k(-sin(2 * f)), 0, 0))); P["kas"] = [-14, -14]; P["kasy"] = [.07, .07]; P["gul"] = .15 + .3 * (1 - a); kirp(P, t, T * .49, T * .93); return P
def bak(t, T):   # merakla bakınır, başını yana yatırır
    u = t / T; f = 2 * pi * u; P = dur(t, T); s1, s2 = tepe(.08, .18, .38, .46, u), tepe(.46, .58, .80, .92, u); don(P, "boyun1", -4 * (s1 + s2), 13 * s1 - 13 * s2); don(P, "bas", -5 * (s1 + s2), 20 * s1 - 20 * s2, -13 * s1 + 16 * s2); P["kasy"] = [.05 * (s1 + s2)] * 2; return P
def yat(P, n=0.):   # karnının üstünde, dört ayak yana açık
    P["yer"] = v3(0, -.335 + .008 * n, 0); ayak(P, ((-.05, .16, 0),) * 2, ((-.05, .16, 0),) * 2, .22)
def otur(t, T):   # babasının sırtında: karnının üstünde, başı dik, mutlu
    f = 2 * pi * t / T; n = sin(2 * f); P = bos(); yat(P, n); don(P, "boyun1", -6 + 1.5 * n, 6 * sin(f)); don(P, "bas", 3 * sin(2 * f - .8), 12 * sin(f - .4), 9 * sin(f + .6)); kuy(P, 10, 34 + 7 * sin(4 * f)); don(P, "cene", 8); P["gul"] = 1; P["alt"] = [.35, .35]; kirp(P, t, .8, 1.7); return P
def dunya(P, b, x, y=0, z=0): R, _ = m.fk(P, m.ust[b]); P[b] = R.T @ mat((x, y, z))
def uyu(t, T):   # başını yere koyar, kuyruğunu kıvırır
    f = 2 * pi * t / T; n = sin(f); P = bos(); yat(P, 1.6 * n); don(P, "govde", .8 * n); dunya(P, "boyun1", 26 + n, 12, 0); dunya(P, "bas", 6 + 1.2 * sin(f - .5), 22, 9); kuy(P, -8, 26); P["kapak"] = [1, 1]; P["gul"] = .9; don(P, "cene", 1.2 * max(0, n)); return P
def kuyruk(t, T):   # çalının ardında: poposu dışarıda, kuyruğu kıpır kıpır (iki hızlı sallama, bir durma)
    u = t / T; f = 2 * pi * u; a = .35 + .65 * tepe(.0, .12, .55, .70, u); P = bos(); P["yer"] = v3(.05 * sin(6 * f) * a, -.01, 0); don(P, "govde", 7, 7 * sin(6 * f) * a, 3 * sin(6 * f) * a); kuy(P, 21 + 5 * sin(3 * f), 24 * sin(6 * f - .5) * a); don(P, "boyun1", 10); don(P, "bas", 8); ayak(P); return P
def surtun(t, T):   # babasının burnuna yanağını sürter
    f = 2 * pi * t / T; n = sin(f); P = bos(); P["yer"] = v3(.05 * n, .01 * sin(2 * f), .03); don(P, "govde", -2, 0, 4 * n); don(P, "boyun1", -10, 10 * n); don(P, "bas", -8, 12 * n, 20 * n); kuy(P, 8, 16 * sin(4 * f)); ayak(P); P["kapak"] = [.8, .8]; P["alt"] = [.7, .7]; P["gul"] = 1; return P
KL = dict(dur=(2.4, True, dur), yuru=(.72, True, yuru), kos=(.44, True, kos), zipla=(.75, False, zipla), sallan=(2.2, True, sallan), sevin=(1.1, True, sevin), uyu=(4., True, uyu), bak=(3.2, True, bak), otur=(2.4, True, otur), kuyruk=(1.6, True, kuyruk), surtun=(1.4, True, surtun))
