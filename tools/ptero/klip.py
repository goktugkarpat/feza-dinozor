"""Anne pterodaktilin hareketleri → model/ptero_klip.js + iskelet/ptero.json   (python tools/ptero/klip.py)"""
import json, os, sys
import sekil as S; from motor import *
S.YUZ_OLCEK = 1.6; S.KAS_YER = (0, -.28, -.20, -.12);    S.CENE0 = -8.2; S.IKINCIL = [("ibik_uc", .8, .10), ("kuyruk", .9, .14), ("kanat4_L", .30, .07), ("kanat4_R", .30, .07)]; S.OLCEKLI = [b + y for b in ("kanat3", "kanat4") for y in ("_L", "_R")] + ["boyun1", "boyun2", "boyun3"]
Z = -1.30; m = Motor(S, Z); don, cift, bos = m.don, m.cift, m.bos; YAN = (("_L", 1, 0), ("_R", -1, 1))
def kirp(P, t, *an):   # göz kırpma anları
    for a in an:
        k = tepe(a - .07, a, a + .03, a + .13, t)
        for i in (0, 1): P["kapak"][i] = max(P["kapak"][i], k)
def ucbas(P, k=1.):   # uçuşta uzanan boyun, ufka bakan baş, geriye toplanan bacaklar
    don(P, "boyun1", 16 * k); don(P, "boyun2", 9 * k); don(P, "boyun3", -6 * k); don(P, "bas", -13 * k)
def bacakgeri(P, k=1., f=0., sal=4.):
    for y, i, _ in YAN: don(P, "bacak1" + y, 52 * k + sal * sin(f + i * .5), 0, 5 * i * k); don(P, "bacak2" + y, 24 * k + sal * sin(f - .6 + i * .5)); don(P, "ayak" + y, 34 * k); don(P, "pence" + y, 22 * k)
def cirpis(P, w, A=1., ileri=0., taban=6.):
    """w: kanat evresi (0 = en yukarı, pi = en aşağı); aşağı vuruş hızlı ve açık, yukarı vuruş toplanarak"""
    w = w - .38 * sin(w - .5); yuk = max(0., -sin(w - .15)); inis = max(0., sin(w - .1))     # yuk: yukarı çıkarken 0..1
    cift(P, "kanat1", 9 * inis * A - 9 * yuk * A, (10 * yuk - 9 * inis) * A + ileri, taban + 37 * A * cos(w)); cift(P, "kanat2", 4 * inis * A, 4 * yuk * A, 15 * A * cos(w - .62) - 9 * yuk * A)
    cift(P, "kanat3", 5 * inis * A, 26 * yuk * A, 15 * A * cos(w - 1.05) - 15 * yuk * A); cift(P, "kanat4", 6 * inis * A, 15 * yuk * A, 19 * A * cos(w - 1.55) - 6 * yuk * A); cift(P, "el", 16 * yuk, 0, -10); return w
def cirp(t, T, A=1., n=1):
    w = 2 * pi * n * t / T; P = bos(); ucbas(P); w2 = cirpis(P, w, A); b = sin(w2 - .45)
    P["yer"] = v3(0, -.17 * A * cos(w2 - .55) * -1 * -1, .05 * sin(w2)); P["yer"][1] = .17 * A * -cos(w2 + 1.15); don(P, "govde", 2.5 * A * sin(w2 + .3)); don(P, "gogus", -3 * A * b); don(P, "boyun1", 3 * A * b); don(P, "boyun2", 4 * A * sin(w2 - .9)); don(P, "boyun3", -2 * A * sin(w2 - 1.2)); don(P, "bas", -4.5 * A * sin(w2 - .75)); bacakgeri(P, 1, w2 - 1); P["gul"] = .5; return P
def suz(t, T):   # süzülüş: uçları esneyen açık kanat, küçük yalpa düzeltmeleri, arada bakınma
    f = 2 * pi * t / T; P = bos(); ucbas(P); ya = 5 * sin(f) + 2.2 * sin(2 * f + 1); P["yer"] = v3(.05 * sin(f - .5), .07 * sin(2 * f), 0); don(P, "govde", 1.5 * sin(2 * f + .8), 0, ya)
    for y, i, _ in YAN:
        tit = 1.6 * sin(9 * f + i) + 1.1 * sin(14 * f + 2 * i); don(P, "kanat1" + y, 2 * sin(f + i), i * (-3 + 2 * sin(f)), i * (9 + 2.5 * sin(2 * f + .5 * i)) - ya * .4); don(P, "kanat2" + y, 0, 0, i * (-3 + 2 * sin(2 * f - .5))); don(P, "kanat3" + y, 1.5 * sin(3 * f), i * 3, i * (4 + 3 * sin(2 * f - .9 + i * .4) + .5 * tit)); don(P, "kanat4" + y, 0, i * 5, i * (9 + 4 * sin(2 * f - 1.5) + tit))
    b = tepe(.12, .24, .40, .52, t / T); b2 = tepe(.60, .70, .82, .94, t / T); don(P, "boyun2", 0, 9 * b - 8 * b2); don(P, "boyun3", 0, 8 * b - 8 * b2); don(P, "bas", 2 * sin(2 * f), 9 * b - 8 * b2, -ya * .75 + 8 * b - 7 * b2); don(P, "kuyruk", 4 * sin(2 * f), 8 * sin(f - 1)); bacakgeri(P, 1, 2 * f, 3); P["gul"] = .7; kirp(P, t, .4, 2.8); return P
def havada(t, T, A=.92):   # yerinde: gövde dikleşir, kanatlar öne kepçeler, bacaklar sarkar
    w = 2 * pi * t / T; P = bos(); w2 = cirpis(P, w, A, -16, 8); P["yer"] = v3(0, .20 * -cos(w2 + 1.1), .05 * sin(w2)); don(P, "govde", -40 + 4 * sin(w2 + .4)); don(P, "gogus", 4 - 3 * sin(w2 - .4)); don(P, "boyun1", 14 + 3 * sin(w2 - .4)); don(P, "boyun2", 14 + 4 * sin(w2 - .9)); don(P, "boyun3", 5); don(P, "bas", 18 - 5 * sin(w2 - .8)); don(P, "kuyruk", 22 + 10 * sin(w2 - 1.2))
    for y, i, _ in YAN: don(P, "bacak1" + y, 20 + 9 * sin(w2 - 1 + i * .5), 0, 4 * i); don(P, "bacak2" + y, 18 + 9 * sin(w2 - 1.7 + i * .5)); don(P, "ayak" + y, 22 + 8 * sin(w2 - 2.2)); don(P, "pence" + y, 16)
    P["gul"] = .5; return P
def dalis(t, T):   # yarı toplu kanat, ok gibi baş; uçlar titreşir
    f = 2 * pi * t / T; P = bos(); don(P, "govde", 20 + 1.2 * sin(f)); don(P, "boyun1", 14); don(P, "boyun2", 12); don(P, "boyun3", -5); don(P, "bas", -26 + 1.5 * sin(f + 1)); P["yer"] = v3(.02 * sin(2 * f), .02 * sin(3 * f), 0)
    for y, i, _ in YAN: tt = sin(5 * f + i) + .6 * sin(8 * f - i); don(P, "kanat1" + y, 4, i * 16, i * (24 + 1.5 * sin(f))); don(P, "kanat2" + y, 0, i * -16, i * (-12)); don(P, "kanat3" + y, 0, i * 48, i * (-4 + 1.6 * tt)); don(P, "kanat4" + y, 0, i * 16, i * (8 + 3.4 * tt)); don(P, "el" + y, 20)
    bacakgeri(P, 1.15, 3 * f, 2); don(P, "cene", -2 + 2 * sin(2 * f)); P["kas"] = [7, 7]; P["kasy"] = [.03, .03]; P["gul"] = .9; return P
# --- yerde
def kapali(P, y, i, egim=0., s=.24, ac=0.):   # katlanmış kanat parmağı (ac 0..1 açılır)
    k = 1 - ac; P["kanat3" + y] = ((6 + egim) * k, i * 146 * k, i * -5 * k); P["kanat4" + y] = (0, i * 9 * k, i * 6 * k); q = s + (1 - s) * ac; P["olcek"]["kanat3" + y] = (1, 1, q)
def ayakta(P, el=((.92, .86), (.92, .86)), ay=((.36, -.56), (.36, -.56)), yuk=(0, 0), ayuk=(0, 0), elR=(0, 0), ayR=(0, 0), kanat=True, dirsek=(.75, .35, -1.)):
    for y, i, j in YAN:
        a = math.radians(ayR[j]); R = mat((ayR[j], i * 8, 0)); topuk = v3(0, 0, .12); hed = v3(i * ay[j][0], Z + .155 + ayuk[j], ay[j][1]) ; m.ik(P, "bacak1" + y, "bacak2" + y, "ayak" + y, hed + (R @ topuk - topuk) * -1 + v3(0, .10 * abs(sin(a)), 0), (i * .25, .1, 1), R)
        if kanat: m.ik(P, "kanat1" + y, "kanat2" + y, "el" + y, v3(i * el[j][0], Z + .20 + yuk[j], el[j][1]), (i * dirsek[0], dirsek[1], dirsek[2]), mat((elR[j], i * 22, 0))); kapali(P, y, i)
def temel(P, egil=-27):
    don(P, "govde", egil); don(P, "gogus", -3); don(P, "boyun1", 10); don(P, "boyun2", 13); don(P, "boyun3", 8); don(P, "bas", 17); don(P, "kuyruk", 16)
def dur(t, T):
    f = 2 * pi * t / T; n = sin(2 * f); P = bos(); P["yer"] = v3(.05 * sin(f), .015 * n, 0); temel(P); don(P, "govde", -.8 * n, 1.5 * sin(f), 1.5 * sin(f)); don(P, "gogus", -1.4 * n); don(P, "boyun1", 1.5 * sin(2 * f - .5), 4 * sin(f - .3)); don(P, "boyun2", 1.6 * sin(2 * f - .9), 5 * sin(f - .6)); don(P, "bas", -2.5 * sin(2 * f - 1.2), 5 * sin(f - .9), 6 * sin(f + .5)); don(P, "kuyruk", 0, 14 * sin(2 * f)); ayakta(P); P["gul"] = .7; kirp(P, t, .9, 1.2, 2.9); return P
def yat_(t, a, b): return yum(a, b, t)
def karma(P, Q, k):   # iki pozun karışımı (kemik kemik, küresel)
    if k <= 0: return P
    if k >= 1: return Q
    R = bos(); R["yer"] = P["yer"] * (1 - k) + Q["yer"] * k
    for b in set(list(P) + list(Q)) & set(m.K): R[b] = karisR(mat(P.get(b, (0, 0, 0))), mat(Q.get(b, (0, 0, 0))), k)
    for b in S.OLCEKLI: R["olcek"][b] = tuple(np.array(P["olcek"].get(b, (1, 1, 1))) * (1 - k) + np.array(Q["olcek"].get(b, (1, 1, 1))) * k)
    for a in ("kapak", "alt", "kas", "kasy"): R[a] = [P[a][i] * (1 - k) + Q[a][i] * k for i in (0, 1)]
    R["gul"] = P["gul"] * (1 - k) + Q["gul"] * k; return R
def mutlu(P, k):   # gülen gözler: alt kapak yükselir
    P["alt"] = [max(a, .85 * k) for a in P["alt"]]; P["kapak"] = [max(a, .22 * k) for a in P["kapak"]]; P["gul"] = max(P["gul"], k); P["kasy"] = [.03 * k, .03 * k]
def ucus_orta(t, T, ust=.95):   # havada_dur kanadı + uçuş arası taşıma pozu (kap, ye için)
    P = havada(t % .95, .95, ust); return P
def kap(t, T):   # uzan .0-.45 · parmaklar yumuşakça kapanır · taşı · 1.95 bırak · 2.4
    P = havada((t + .1) % .95, .95, .90); uz = tepe(0, .38, 1.90, 2.4, t); tut = tepe(.34, .47, 1.88, 2.02, t); bak = tepe(.0, .3, 2.0, 2.4, t); don(P, "govde", 14 * uz); P["yer"] = P["yer"] + v3(0, -.10 * tepe(0, .36, .46, .8, t), .05 * uz)
    for y, i, _ in YAN: P["bacak1" + y] = (-34 * uz + 20 * (1 - uz) + 4 * sin(7 * t + i), 0, i * (-5 * uz)); P["bacak2" + y] = (30 * uz + 14 * (1 - uz) + 4 * sin(7 * t + 1), 0, 0); P["ayak" + y] = (22 * uz - 18 * (uz - tut) + 6, 0, 0); P["pence" + y] = (-40 * (uz - tut) * (uz > tut) + 46 * tut + 8, 0, 0)
    don(P, "boyun1", 12 * bak); don(P, "boyun2", 16 * bak); don(P, "boyun3", 14 * bak); don(P, "bas", 12 * bak, 0, 9 * tepe(.6, .9, 1.4, 1.8, t)); don(P, "cene", 7 * tepe(.5, .7, 1.0, 1.3, t)); mutlu(P, .8 * tepe(.45, .7, 1.7, 2.1, t)); kirp(P, t, .30); return P
def ye(t, T):   # balığı havada kapar (.42), başını kaldırıp yutar, "mmm"
    P = karma(cirp(t % 1.2, 1.2, .9), havada((t * .95 / 1.2) % .95, .95, .85), .45 * tepe(0, .5, 1.9, 2.4, t)); ac = tepe(.05, .32, .39, .45, t); uz = tepe(.08, .40, .48, .75, t); kal = tepe(.50, .80, 1.15, 1.6, t); mm = tepe(1.15, 1.45, 2.05, 2.4, t); cg = tepe(.5, .56, .95, 1.05, t) * abs(sin(2 * pi * 2.6 * (t - .5)))
    don(P, "cene", 30 * ac + 9 * cg); P["yer"] = P["yer"] + v3(0, 0, .16 * uz); don(P, "boyun1", 10 * uz - 14 * kal); don(P, "boyun2", 8 * uz - 18 * kal); don(P, "boyun3", 2 * uz - 16 * kal); don(P, "bas", -10 * uz - 24 * kal, 0, 11 * mm * sin(2 * pi * 1.7 * (t - 1.15)))
    for i, b in enumerate(("boyun3", "boyun2", "boyun1")): q = 1 + .20 * tepe(.86 + .13 * i, .96 + .13 * i, 1.00 + .13 * i, 1.14 + .13 * i, t); P["olcek"][b] = (q, q, 1)     # lokma boğazdan iner
    mutlu(P, mm); k = tepe(.55, .75, 1.0, 1.2, t); P["kapak"] = [max(a, .9 * k) for a in P["kapak"]]; P["kasy"] = [.05 * ac + .03 * mm] * 2; return P
def takla(t, T):   # mutluluktan havada ileri takla; kanatlar toplanıp açılır
    u = t / T; P = cirp((t * 1.15 * 2 / T) % 1.15, 1.15, .55 + .45 * abs(1 - 2 * u)); d = yum(.10, .88, u); d = d * .5 + .5 * yum(.02, .98, u); tp = tepe(.12, .38, .60, .88, u); a = -360 * d; P["govde"] = mat((a, 0, 0)) @ mat(P["govde"]); r = 1.15; P["yer"] = P["yer"] + v3(0, r * (1 - cos(math.radians(a))) * .5, r * -sin(math.radians(a)) * -.5)
    don(P, "boyun1", 16 * tp); don(P, "boyun2", 16 * tp); don(P, "bas", 14 * tp); cift(P, "kanat1", 0, 0, 14 * tp); cift(P, "kanat3", 0, 40 * tp, 0); cift(P, "kanat4", 0, 14 * tp, 0); don(P, "cene", 14 * tp); mutlu(P, max(tp, .4))
    for y in ("_L", "_R"): don(P, "bacak1" + y, -70 * tp); don(P, "bacak2" + y, 40 * tp)
    return P
def sirt(t, T):   # yolculu: iki yumuşak çırpış, sonra süzülüş; sırt hep yatay
    u = t / T; a = cirp(t % 1.2, 1.2, .55); b = suz(t, T); k = yum(.60, .72, u) * (1 - yum(.92, 1.0, u)) if u > .5 else 1 - 1; P = karma(a, b, k); don(P, "govde", -mat_x(P["govde"]) * .7); f = 2 * pi * u; b1 = tepe(.66, .74, .84, .92, u); don(P, "boyun2", 0, 14 * b1); don(P, "boyun3", 0, 14 * b1); don(P, "bas", -4 * b1, 16 * b1, 8 * b1); mutlu(P, .35 + .5 * b1); P["yer"] = P["yer"] * .7; kirp(P, t, .8); return P
def mat_x(r): r = mat(r); return math.degrees(math.atan2(r[2, 1], r[2, 2]))
def yuru(t, T):   # dört ayak: önce kanat bilekleri, paytak kalça, baş her adımda öne "tık"
    f = t / T; w = 2 * pi * f; P = bos(); P["yer"] = v3(.085 * sin(w), .035 * cos(2 * w + .5), .02 * sin(2 * w)); temel(P, -25); don(P, "govde", 2 * sin(2 * w), 7 * cos(w), -7 * sin(w)); don(P, "gogus", 0, -9 * cos(w), 5 * sin(w)); h = sin(2 * w - .4); don(P, "boyun1", 7 * h, 3 * cos(w)); don(P, "boyun2", -5 * h, 2 * cos(w), 3 * sin(w)); don(P, "bas", -4 * sin(2 * w - .8), 0, 6 * sin(w + .3)); don(P, "kuyruk", 6 * sin(2 * w), 20 * cos(w - .5)); el, ay, yu, au, eR, aR = [], [], [], [], [], []
    def ad(q, dur_=.62):
        q %= 1
        if q < dur_: u = q / dur_; return 1 - 2 * u, 0., 26 * yum(.75, 1, u)
        u = (q - dur_) / (1 - dur_); return -1 + 2 * yum(0, 1, u), sin(pi * u), 26 * (1 - yum(0, .5, u)) - 22 * tepe(.4, .8, .9, 1, u)
    for y, i, j in YAN: a, b, c = ad(f + .5 * j); el.append((.90, .84 + .34 * a)); yu.append(.24 * b); eR.append(c * .9); a, b, c = ad(f + .5 * j + .62); ay.append((.34, -.55 + .27 * a)); au.append(.15 * b); aR.append(c)
    ayakta(P, el, ay, yu, au, eR, aR); P["gul"] = .8; don(P, "cene", 4 + 3 * h); kirp(P, t, .4); return P
def bak_(t, T):   # merak: eğilir, başını bir yana sonra öbür yana yatırır
    u = t / T; e = tepe(0, .16, .84, 1, u); s1 = tepe(.12, .22, .44, .52, u); s2 = tepe(.50, .60, .82, .94, u); P = dur(0, 4.); P["kapak"] = [.05, .05]; don(P, "govde", 7 * e); don(P, "boyun1", 16 * e, 8 * s1 - 8 * s2); don(P, "boyun2", 12 * e, 10 * s1 - 10 * s2); don(P, "boyun3", -4 * e); don(P, "bas", -10 * e + 2 * sin(4 * pi * u), 0, 27 * s1 - 27 * s2 + 3 * yay_(t - .55) * s1); ayakta(P); P["kas"] = [10 * s1, 10 * s2]; P["kasy"] = [.045 * s1, .045 * s2]; P["gul"] = .6 + .4 * e; don(P, "cene", 5 * tepe(.55, .62, .7, .8, u)); kirp(P, t, .36, 1.76, 1.98, 3.2); return P
def oksan(t, T):   # başı alçalır, gözler kapalı, avuca doğru sürtünür
    f = 2 * pi * t / T; P = bos(); P["yer"] = v3(.05 * sin(f), -.16 + .02 * sin(2 * f), .02); temel(P, -14); don(P, "govde", .8 * sin(2 * f), 0, 2.5 * sin(f)); don(P, "boyun1", 26 + 2 * sin(2 * f), 5 * sin(f)); don(P, "boyun2", 22 + 2 * sin(2 * f - .5), 6 * sin(f - .3)); don(P, "boyun3", 2); don(P, "bas", -56 + 4 * sin(2 * f - .9), 5 * sin(f - .6), 13 * sin(f - .4)); don(P, "kuyruk", 6, 22 * sin(3 * f)); ayakta(P, el=((.98, .80), (.98, .80)))
    P["kapak"] = [.93 + .05 * sin(2 * f)] * 2; P["alt"] = [.75, .75]; P["gul"] = 1.; P["kasy"] = [.035 + .01 * sin(2 * f)] * 2; don(P, "cene", 3 + 2 * sin(2 * f)); return P
def sevin(t, T):   # çöker, kanatlarını açıp hoplar, iki kez çırpar
    u = t / T; w = 4 * pi * u; h = max(0, sin(w - .9)); c = max(0, -sin(w - .9)); P = bos(); P["yer"] = v3(0, .34 * h - .16 * c, 0); temel(P, -36); don(P, "govde", -5 * h + 5 * c, 0, 6 * sin(w / 2)); don(P, "boyun1", 7 * c); don(P, "boyun2", 8 * c - 6 * h); don(P, "bas", -10 * h + 4 * c, 0, 12 * sin(w / 2 - .5)); don(P, "cene", 16 + 8 * h); don(P, "kuyruk", -10 * h, 18 * sin(w)); yk = max(0, P["yer"][1] * .92)
    cirpis(P, w + 1.9, .62, 4, 30); cift(P, "kanat3", 0, 22, 0); ayakta(P, ayuk=(yk, yk), ayR=(26 * h, 26 * h), kanat=False); mutlu(P, .55 + .45 * h); return P
def dunya(P, b, x, y=0, z=0): R, _ = m.fk(P, m.ust[b]); P[b] = R.T @ mat((x, y, z))   # kemiğin dünya yönü (burun aşağı, yana, yatış)
def uyu(t, T):   # karnının üstünde, kanatlar toplu, çenesi yerde, derin soluk
    f = 2 * pi * t / T; n = sin(f); P = bos(); P["yer"] = v3(0, -.60 + .022 * n, 0); don(P, "govde", -2 - 1.2 * n, 0, 0); don(P, "gogus", -1.5 * n); dunya(P, "boyun1", 44 + 2 * n, -34); dunya(P, "boyun2", 66 + 1.2 * n, -84); dunya(P, "boyun3", 62, -102); dunya(P, "bas", -1 + 1.2 * sin(f - .6), -104, -5); don(P, "kuyruk", 10, -24 - 3 * n)   # boyun yana kıvrık: gaga yuva kütüğüne girmez
    for y, i, _ in YAN: don(P, "bacak1" + y, 60, 0, 22 * i); don(P, "bacak2" + y, -20); don(P, "ayak" + y, -30); m.ik(P, "kanat1" + y, "kanat2" + y, "el" + y, v3(i * 1.02, Z + .20, .72), (i, .5, -1), mat((0, i * 26, 0))); kapali(P, y, i, -6 + 1.5 * n)
    P["kapak"] = [1, 1]; P["gul"] = .9; don(P, "cene", -2 + .8 * n); return P
def serili(t):   # dalıştan sonra: karnı üstünde, kanatlar yana serili, baş sersem
    P = bos(); P["yer"] = v3(0, -.62, 0); don(P, "govde", 2); don(P, "boyun1", 10); don(P, "boyun2", 0); don(P, "bas", 2)
    for y, i, _ in YAN: don(P, "bacak1" + y, 70, 0, 20 * i); don(P, "ayak" + y, 40); don(P, "kanat1" + y, 0, 4 * i, -20 * i); don(P, "kanat2" + y, 0, 12 * i, 14 * i); don(P, "kanat3" + y, 0, 20 * i, 6 * i); don(P, "kanat4" + y, 0, 20 * i, 2 * i)
    return P
def kalk(t, T):
    P = serili(t); s = 1 - yum(.95, 1.15, t); w = 2 * pi * 1.15 * t; kaf = yum(.05, .40, t); don(P, "boyun1", 20 * (1 - kaf) - 8 * kaf); don(P, "boyun2", 16 * (1 - kaf)); don(P, "bas", -43 * (1 - yum(.12, .46, t))); don(P, "boyun2", 7 * cos(w) * s * kaf, 11 * sin(w) * s * kaf); don(P, "bas", 6 * cos(w - .6) * s * kaf, 10 * sin(w - .5) * s * kaf, 17 * sin(w - .8) * s * kaf)
    sl = tepe(1.02, 1.14, 1.42, 1.68, t); W = 2 * pi * 5.2 * t; don(P, "boyun1", 0, 5 * sl * sin(W)); don(P, "boyun3", 0, 9 * sl * sin(W - .7), 9 * sl * sin(W - .5)); don(P, "bas", 0, 11 * sl * sin(W - 1.4), 17 * sl * sin(W - 1.1)); don(P, "govde", 0, 0, 3 * sl * sin(W + .7)); cift(P, "kanat1", 0, 0, 5 * sl); cift(P, "kanat4", 0, 0, 7 * sl * sin(W))
    P["kapak"] = [.50 * s, .20 * s]; P["kas"] = [12 * s, -8 * s]; P["kapak"] = [max(a, .9 * sl) for a in P["kapak"]]; don(P, "cene", 9 * s * kaf + 3)
    ck = yum(1.62, 2.02, t)
    if ck > 0:   # çöküp kurulur: kanatlar yukarı
        Q = bos(); Q["yer"] = v3(0, -.42 - .12 * tepe(1.9, 2.06, 2.1, 2.2, t), 0); temel(Q, -22); don(Q, "boyun1", 8); cirpis(Q, .35, 1.02, 0, 8); ayakta(Q, kanat=False); Q["kas"] = [-10, -10]; P = karma(P, Q, ck)
    uc = yum(2.14, 2.62, t)
    if t > 2.06:
        w2 = .35 + (2 * pi * 2 - .35) * yum(2.06, 3.2, t) * .5 + (2 * pi * 2 - .35) * .5 * min(1, (t - 2.06) / 1.14); Q = cirp(w2 / (2 * pi) * 1.15 % 1.15, 1.15, 1.08 - .08 * uc); Q["yer"] = Q["yer"] * uc + v3(0, -.42 * (1 - uc) + .12 * sin(pi * yum(2.2, 3.1, t)), 0); don(Q, "govde", -26 * tepe(2.1, 2.25, 2.5, 3.0, t)); P = karma(P, Q, yum(2.06, 2.40, t))
    return P
KL = dict(ucus_cirp=(1.15, True, cirp), ucus_suz=(5.0, True, suz), havada_dur=(.95, True, havada), dal=(1.2, True, dalis), dur=(4.0, True, dur), kap=(2.4, False, kap), kalk=(3.2, False, kalk), ye=(2.4, False, ye), takla=(1.8, False, takla), yuru=(1.3, True, yuru), bak=(3.6, True, bak_), oksan=(4.0, True, oksan), sevin=(1.6, True, sevin), uyu=(5.0, True, uyu), sirt_ucus=(3.6, True, sirt))
if __name__ == "__main__":
    m.yaz("ptero_klip", KL)
    ACK = dict(ucus_cirp="uçarken kanat çırpma; vuruş (ses/rüzgâr) %30", ucus_suz="kanatlar açık süzülüş, uçlar esner", havada_dur="yerinde kanat çırpma, gövde dik", dal="dalış pozu; gövde 20° burun aşağı klipte var", kap="nazikçe tutma: uzan → tut → taşı → bırak", kalk="yerde sersem → silkin → sıçrayıp havalan (sonu uçuş pozu, kök uçuş yüksekliği)", ye="havada kap, yut, mmm", takla="ileri takla (kök yerinde; tam tur sonunda başlangıç pozu)", yuru="dört ayak komik yürüyüş", dur="yerde soluma", bak="merakla başını yatırıp bakma", oksan="gözler kapalı keyif, baş alçakta", sevin="yerde kanat açıp hoplama", uyu="kıvrılıp uyuma", sirt_ucus="sırtta yolcu: yumuşak iki çırpış + süzülüş, sırt düz")
    OLAY = dict(ucus_cirp=dict(vurus=.36), havada_dur=dict(vurus=.30), kap=dict(tut=.45, birak=1.95), kalk=dict(silkin=1.05, sicra=2.15, vurus=[2.35]), ye=dict(kap=.42, yut=1.0, mmm=1.35), sirt_ucus=dict(vurus=[.35, 1.45]), sevin=dict(vurus=[.3, 1.1]), yuru=dict(adim_yol=1.15))
    j = {"_": "Anne pterodaktil (DV_MODEL.ptero, klipler DV_MODEL.ptero_klip). three.js eksenleri, metre, +Z ileri, +X kendi solu; ölçek 1 = gerçek boy (kanat açıklığı 9.1 m, burun-kuyruk 5.2 m). Kemik: [ad, üst, model uzayında yer]. Kemiklerin duruş dönüşü birimdir.",
         "kok": "KÖK = GÖVDE MERKEZİ (uçarken yatış/burun eğimi bunun çevresinde döner). Yerdeki kliplerde (dur yuru bak oksan sevin uyu kalk) ayak tabanı kökün 1.30 m altındadır: grup.y = zemin + 1.30.", "zemin": 1.30,
         "malzeme": "2 malzeme (ptero_govde, ptero_kanat çift yüzlü), 2 SkinnedMesh, tek iskelet", "kemikler": [[a, b, [round(v, 3) for v in p]] for a, b, p in S.KEMIK],
         "noktalar": {k: dict(ust=u, yer=[round(float(v), 3) for v in p]) for k, (u, p) in S.NOKTA.items()}, "noktalar_": "Bunlar sahnede boş düğümdür: grup.getObjectByName('burun'|'oturma'|'tutma'|'agiz_ici').getWorldPosition(v). oturma = Feza'nın kalçası; tutma = Feza çantasının üst sapı; agiz_ici = balık burada kapılır.",
         "yuz": dict(kapak_eksen_L=[round(float(v), 4) for v in S.KE], kapak_kapali_derece=-70, altkapak_kapali_derece=34, altkapak_gulen_derece=48, kapak_notu="Klipler kapak, altkapak, kaş, gülümseme ve çeneyi de oynatır. Kod ek göz kırpma isterse mixer'dan SONRA kapak_L.quaternion.setFromAxisAngle(eksen, -70°*k), altkapak +34°*k; sağ için eksen (x,-y,-z), aynı açı.", cene_kapali_derece=-9, cene_acik_derece=24, cene_notu="cene.rotation.x + = ağzı açar"),
         "bakis": "Başı hedefe döndürmek için boyun1..3 + bas'a mixer'dan sonra eşit bölerek ekle; toplam yan ±70°, aşağı 45°, yukarı 35°. Kendi gözünden ileri +Z.",
         "klipler": {k: [v[0], v[1], ACK.get(k, "")] for k, v in KL.items()}, "olaylar_sn": {k: v for k, v in OLAY.items() if k in KL}}
    y = os.path.join(KOK, "iskelet", "ptero.json"); eski = json.load(open(y, encoding="utf-8")) if os.path.exists(y) else {}; j.update({"yavru": eski["yavru"]} if "yavru" in eski else {}); json.dump(j, open(y, "w", encoding="utf-8"), ensure_ascii=False, indent=1); print("json", y)
