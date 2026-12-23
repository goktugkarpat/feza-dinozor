"""Yavrunun hareketleri (ptero_yavru.js'in içine girer)."""
import sekil_yavru as S; from motor import *
S.YUZ_OLCEK = 1.6; S.CENE0 = -7.; S.IKINCIL = [("ibik_uc", .8, .05), ("kuyruk", .8, .08)]; S.OLCEKLI = ["kanat2_L", "kanat2_R"]
m = Motor(S, 0.); don, cift, bos = m.don, m.cift, m.bos; YAN = (("_L", 1, 0), ("_R", -1, 1))
def kirp(P, t, *an):
    for a in an: k = tepe(a - .06, a, a + .02, a + .11, t); P["kapak"] = [max(q, k) for q in P["kapak"]]
def topla(P, k=1., f=0.):   # kanat gövdeye toplanır
    for y, i, _ in YAN: don(P, "kanat1" + y, 0, 20 * i * k, i * (-62 * k + f)); don(P, "kanat2" + y, 0, 60 * i * k, -10 * i * k); don(P, "kanat3" + y, 0, 62 * i * k, 0); P["olcek"]["kanat2" + y] = (1, 1, 1 - .35 * k)
def ayak(P, yk=(0, 0), z=(0, 0), r=(0, 0)):
    for y, i, j in YAN: m.ik(P, "bacak1" + y, "bacak2" + y, "ayak" + y, v3(i * .27, .13 + yk[j], -.05 + z[j]), (i * .15, 0, 1), mat((r[j], i * 10, 0)))
def dur(t, T):
    f = 2 * pi * t / T; n = sin(2 * f); P = bos(); P["yer"] = v3(.03 * sin(f), .012 * n - .01, 0); don(P, "govde", -1.5 * n, 0, 2 * sin(f)); don(P, "boyun1", 1.5 * n, 4 * sin(f)); don(P, "bas", 2 * sin(2 * f - .8), 7 * sin(f - .4), 9 * sin(f + .6)); don(P, "kuyruk", 0, 16 * sin(4 * f)); topla(P, 1, 3 * n); ayak(P); P["gul"] = .8; kirp(P, t, .7, 1.8); return P
def bak(t, T):   # çantadan bakış: yükselir, sağa sola merakla bakar, göz kırpar
    u = t / T; f = 2 * pi * u; P = bos(); y = tepe(0, .12, .86, 1, u); P["yer"] = v3(0, -.10 + .16 * y + .012 * sin(6 * f), .02 * y); s1, s2 = tepe(.14, .24, .40, .48, u), tepe(.46, .56, .72, .82, u); don(P, "govde", 4 * y); don(P, "boyun1", 4 * y, 14 * s1 - 14 * s2); don(P, "bas", -5 * y, 24 * s1 - 24 * s2, -12 * s1 + 15 * s2); topla(P, 1); don(P, "kuyruk", 0, 10 * sin(3 * f)); ayak(P, (P["yer"][1],) * 2); P["kas"] = [8 * s2, 8 * s1]; P["kasy"] = [.05 * y] * 2; P["gul"] = .5 + .5 * s2; don(P, "cene", 8 * tepe(.60, .66, .70, .76, u)); kirp(P, t, .42, 1.42, 2.6); return P
def saklan(t, T):   # hop: iner, gözleri kocaman, sonra kısık gülüş
    u = t / T; k = yay_(t - .12, 2.6, 9) if t > .12 else 0; a = tepe(0, .10, .14, .30, u); P = bos(); P["yer"] = v3(0, .05 * a - .62 * k, 0); don(P, "boyun1", 10 * k); don(P, "bas", -8 * a + 12 * k, 0, 6 * k); topla(P); ayak(P, (max(P["yer"][1], -.62),) * 2); P["kasy"] = [.09 * a] * 2; P["kapak"] = [0, 0]; P["alt"] = [.5 * yum(.6, 1, u)] * 2; P["gul"] = k; return P
def cirp(P, w, A, taban=8, yan=0):
    for y, i, _ in YAN: don(P, "kanat1" + y, 10 * sin(w) * A, i * yan, i * (taban + 46 * A * cos(w))); don(P, "kanat2" + y, 0, i * 16 * max(0, -sin(w)), i * 26 * A * cos(w - .8)); don(P, "kanat3" + y, 0, 0, i * 26 * A * cos(w - 1.5))
def tir(t, T):   # yerde kanat denemesi: çırp çırp, hop, az daha oluyordu
    f = 2 * pi * t / T; w = 4 * f; P = bos(); h = max(0, sin(f - .9)) ** 1.0; c = max(0, -sin(f - .9)); P["yer"] = v3(.03 * sin(2 * f), .26 * h - .09 * c + .012 * sin(w), 0); don(P, "govde", -10 * h + 9 * c, 0, 6 * sin(2 * f)); don(P, "boyun1", -3); don(P, "bas", -11 * h + 6 * c, 0, 7 * sin(f)); cirp(P, w, .95, 14); y = max(0, .23 * h); ayak(P, (y, y * .8), (0, 0), (24 * h, 24 * h)); P["kas"] = [-12 * c, -12 * c]; P["alt"] = [.35 * c + .5 * h] * 2; don(P, "cene", 6 + 12 * h); P["gul"] = .6 + .4 * h; don(P, "kuyruk", -10 * h, 0); return P
def ucus(t, T):
    w = 2 * pi * t / T; P = bos(); P["yer"] = v3(0, .07 * -cos(w + 1.1), 0); don(P, "govde", 28 + 4 * sin(w)); don(P, "boyun1", -8 - 2 * sin(w - .4)); don(P, "bas", -20 - 4 * sin(w - .8)); cirp(P, w, 1.05); don(P, "kuyruk", -8 + 6 * sin(w - 1)); don(P, "cene", 11); P["gul"] = 1; P["alt"] = [.35, .35]
    for y, i, _ in YAN: don(P, "bacak1" + y, 48 + 7 * sin(w + i), 0, 4 * i); don(P, "bacak2" + y, 16); don(P, "ayak" + y, 40)
    return P
def suzul(t, T):
    f = 2 * pi * t / T; P = ucus(.0, 1.); P["yer"] = v3(.02 * sin(f), .04 * sin(2 * f), 0)
    for y, i, _ in YAN: tt = sin(9 * f + i); P["kanat1" + y] = (0, 0, i * (14 + 4 * sin(2 * f + i * .5))); P["kanat2" + y] = (0, 0, i * (5 + 2 * tt)); P["kanat3" + y] = (0, i * 6, i * (9 + 4 * sin(2 * f - 1) + 2.5 * tt)); P["bacak1" + y] = (48 + 6 * sin(3 * f + i), 0, 4 * i)
    P["govde"] = (28 + 2 * sin(2 * f), 0, 5 * sin(f)); P["boyun1"] = (-8, 0, 0); P["bas"] = (-20, 0, -5 * sin(f)); P["kuyruk"] = (-6, 8 * sin(2 * f), 0); return P
def sevin(t, T):
    u = t / T; h = sin(pi * min(1, max(0, (u - .20) / .56))); h = max(h, 0) if .2 < u < .76 else 0; c = tepe(0, .10, .16, .24, u) + tepe(.72, .82, .86, 1, u); P = bos(); P["yer"] = v3(0, .55 * h - .12 * c, 0); don(P, "govde", 7 * c - 9 * h, 0, 6 * sin(2 * pi * u)); don(P, "bas", 6 * c - 12 * h, 0, 13 * sin(2 * pi * u - .5)); don(P, "cene", 8 + 16 * h); k = 1 - max(h, .25); w = 2 * pi * 4 * u; cirp(P, w, .8, 26); q = max(0, .50 * h); ayak(P, (q, q), (0, 0), (28 * h, 28 * h)); P["alt"] = [.85, .85]; P["gul"] = 1; don(P, "kuyruk", 0, 18 * sin(4 * pi * u)); return P
def dunya(P, b, x, y=0, z=0): R, _ = m.fk(P, m.ust[b]); P[b] = R.T @ mat((x, y, z))
def uyu(t, T):   # karnının üstünde, başı yana yatık yerde
    f = 2 * pi * t / T; n = sin(f); P = bos(); P["yer"] = v3(0, -.205 + .008 * n, -.04); don(P, "govde", 58 - 1.5 * n); dunya(P, "boyun1", 34 + n, 14, 6); dunya(P, "bas", 12 + 1.5 * sin(f - .6), 26, 16); don(P, "kuyruk", -34, 14); topla(P, 1, 4 * n)
    for y, i, _ in YAN: don(P, "bacak1" + y, -96, 0, 16 * i); don(P, "bacak2" + y, 74); don(P, "ayak" + y, -34)
    P["kapak"] = [1, 1]; P["gul"] = .9; don(P, "cene", .6 * n); return P
def cik(t, T):
    u = t / T; g = tepe(0, .2, .7, 1, u); a = tepe(.14, .26, .36, .46, u) + tepe(.46, .58, .70, .84, u); P = dur(0, 2.4); P["kapak"] = [.05, .05]; don(P, "govde", -7 * g); don(P, "boyun1", -6 * g); don(P, "bas", -12 * g - 4 * a); don(P, "cene", 24 * a); cift(P, "kanat1", 0, 0, 24 * g + 10 * a); ayak(P); P["kasy"] = [.05 * g] * 2; return P
KL = dict(canta_bak=(3.0, True, bak), canta_saklan=(.8, False, saklan), tir=(1.2, True, tir), ucus=(.42, True, ucus), suzul=(2.4, True, suzul), dur=(2.4, True, dur), sevin=(.9, True, sevin), uyu=(4.0, True, uyu), cik=(.7, False, cik))
