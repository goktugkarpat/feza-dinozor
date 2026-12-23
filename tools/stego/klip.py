"""Baba Stegosaurus hareketleri → model/stego_klip.js + iskelet/stego.json   (~/miniconda3/python.exe tools/stego/klip.py)
Kök = yerde. Faz 0 = sol ARKA ayak basar. rx+ : baş aşağı / kuyruk yukarı · ry+ : sola dön (kuyruk ucu sağa) · rz+ : sol yan yukarı."""
import json, os, sys; BU = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, BU); sys.path.append(os.path.join(os.path.dirname(BU), "ptero"))
import sekil as S; from motor import *
S.YUZ_OLCEK = 1.5; S.CENE0 = -8.2; S.KAS_YER = (0, 0, 0, 0); S.OLCEKLI = ["govde"]; S.IKINCIL = [("kuyruk3", .22, .09), ("kuyruk4", .30, .11), ("kuyruk5", .36, .13)]
class Mo(Motor):
    def yuz(s, P): P['kasy'] = [.5 * a for a in P['kasy']]; P['kas'] = [a - 17 - 10 * P['gul'] - 8 * k for a, k in zip(P['kas'], P['kapak'])]; super().yuz(P, -90, 46)
m = Mo(S, 0.); don, bos = m.don, m.bos; BC = ["boyun1", "boyun2", "boyun3"]; NP = len(S.PL)
BACAK = (("arka", "_L", 1, S.ARKA, 0.), ("on", "_L", 1, S.ONB, .25), ("arka", "_R", -1, S.ARKA, .5), ("on", "_R", -1, S.ONB, .75))
_z = np.load(os.path.join(os.path.expanduser("~"), "dino-atolye", "tur5", "stego_model", "gec", "skin.npz")) if os.path.exists(os.path.join(os.path.expanduser("~"), "dino-atolye", "tur5", "stego_model", "gec", "skin.npz")) else None
def deri(P, sec=None):
    """örnek tepelerin dünya yeri (deri denetimi, yere oturtma)"""
    X, w = _z["P"], _z["W"]; o = 0
    if sec is not None: X, w = X[sec], w[sec]
    for i, k in enumerate(m.K):
        c = w[:, i]
        if c.max() > .001: R, p = m.fk(P, k); o = o + c[:, None] * ((X - m.bas[k]) @ R.T + p)
    return o
if _z is not None:
    _b = [i for i, k in enumerate(m.K) if k.startswith(("arka", "on"))]; _govde = np.where(_z["W"][:, _b].sum(1) < .15)[0]; _govde = _govde[::3]; _bas = [i for i, k in enumerate(m.K) if k in ("bas", "cene")]; _gb = _govde[_z["W"][_govde][:, _bas].sum(1) < .3]
if _z is not None:
    _tum = np.arange(0, len(_z["W"]), 3); _wt = _z["W"][_tum]; _gr = lambda *a: np.where(_wt[:, [i for i, k in enumerate(m.K) if k.startswith(a)]].sum(1) > .6)[0]; _gv, _bs, _ky, _ay = _gr("govde", "gogus"), _gr("bas", "cene"), _gr("kuyruk"), _gr("arka", "on")
def yere(P, y0=0., bas=False): P["yer"][1] += y0 - deri(P, _govde if bas else _gb)[:, 1].min()
def kirp(P, t, *an):
    for a in an:
        k = tepe(a - .07, a, a + .04, a + .15, t)
        for i in (0, 1): P["kapak"][i] = max(P["kapak"][i], k)
def ayak(P, H=None, kutup=None):
    """H[i] = (dx, dy, dz, eğim°, sapma°) bağlama yerine göre; eğim+ topuk kalkar (parmak yerde), eğim- parmak kalkar"""
    for i, (tur, y, s, K, _) in enumerate(BACAK):
        dx, dy, dz, eg, sp = (tuple((H or {}).get(i, ())) + (0,) * 5)[:5]; b = m.bas[K[2] + "_L"] * v3(s, 1, 1); o = v3(0, -b[1], .40 if eg > 0 else -.16); R = mat((eg, s * sp, 0)); hed = b + v3(s * dx, dy, dz) + o - R @ o
        ku = (kutup or {}).get(i) or ((s * .18, 0, 1) if tur == "arka" else (s * .25, 0, -1)); m.ik(P, K[0] + y, K[1] + y, K[2] + y, hed, ku, R)
def boyun(P, x=0, y=0, z=0, bas=None):
    for k, n in zip((.34, .33, .33), BC): don(P, n, x * k, y * k, z * k)
    if bas: don(P, "bas", *bas)
def kuyruk(P, x=(0,) * 5, y=(0,) * 5):
    for i in range(5): don(P, "kuyruk%d" % (i + 1), x[i], y[i])
def plak(P, f):   # f(i) → (yana, öne) derece
    for i, p in enumerate(S.PL): a, b = f(i); P["plaka_%02d" % (i + 1)] = eks(p["t"], math.radians(a * p["yan"])) @ eks(p["n"], math.radians(b * p["yan"]))
def mutlu(P, k): P["alt"] = [max(a, .85 * k) for a in P["alt"]]; P["kapak"] = [max(a, .08 * k) for a in P["kapak"]]; P["gul"] = max(P["gul"], k); P["kasy"] = [max(a, .03 * k) for a in P["kasy"]]
def karma(P, Q, k):
    if k <= 0: return P
    if k >= 1: return Q
    R = bos(); R["yer"] = P["yer"] * (1 - k) + Q["yer"] * k
    for b in set(list(P) + list(Q)) & set(m.K): R[b] = karisR(mat(P.get(b, (0, 0, 0))), mat(Q.get(b, (0, 0, 0))), k)
    for b in S.OLCEKLI: R["olcek"][b] = tuple(np.array(P["olcek"].get(b, (1, 1, 1))) * (1 - k) + np.array(Q["olcek"].get(b, (1, 1, 1))) * k)
    for a in ("kapak", "alt", "kas", "kasy"): R[a] = [P[a][i] * (1 - k) + Q[a][i] * k for i in (0, 1)]
    R["gul"] = P["gul"] * (1 - k) + Q["gul"] * k; return R
def dur(t, T=4.):
    f = 2 * pi * t / T; n = sin(2 * f); P = bos(); P["yer"] = v3(.03 * sin(f), -.03 + .015 * n, 0); don(P, "govde", .5 * n, 0, .9 * sin(f)); don(P, "gogus", -.9 * n, 1.2 * sin(f)); boyun(P, 2.5 * sin(2 * f - .5), 7 * sin(f - .3), 0, (-2 * sin(2 * f - .9), 6 * sin(f - .7), 4 * sin(f + .4))); kuyruk(P, (2, 2, 1.5, 1 + sin(2 * f), 1.5 * sin(2 * f - .5)), [4.5 * sin(f - .45 * i) for i in range(5)]); ayak(P); P["gul"] = .7; plak(P, lambda i: (1.2 * sin(2 * f - .3 * i), 0)); kirp(P, t, 1.0, 1.25, 3.1); return P
def adim(q, d, S_, L, kal=26, vur=-10):
    q %= 1
    if q < d: u = q / d; return S_ * (1 - 2 * u), 0., kal * yum(.70, 1, u) + vur * (1 - yum(0, .16, u))
    u = (q - d) / (1 - d); return -S_ + 2 * S_ * (.35 * u + .65 * yum(0, 1, u)), L * sin(pi * u) ** 1.15, kal * (1 - yum(0, .45, u)) + vur * yum(.62, 1, u)
def yuru(t, T):
    f = t / T; w = 2 * pi * f; P = bos(); P["yer"] = v3(.05 * sin(w - .35), -.06 + .022 * cos(2 * w - 1.2), 0); don(P, "govde", 1.1 * sin(2 * w), 3.5 * cos(w), -3.2 * sin(w - .35)); don(P, "gogus", -.8 * sin(2 * w), -5 * cos(w), 4.5 * sin(w - .2)); boyun(P, 5 * sin(2 * w - .8), -3 * cos(w), -2 * sin(w), (-4 * sin(2 * w - 1.2), 0, 2 * sin(w))); kuyruk(P, (3, 2, 1, 1.5 * sin(2 * w - .5), 2 * sin(2 * w - 1)), [6.5 * cos(w - .55 * i - .3) for i in range(5)]); H = {}
    for i, b in enumerate(BACAK): z, y, e = adim(f - b[4], .66, .50 if b[0] == "arka" else .42, .20); H[i] = (0, y, z, e)
    ayak(P, H); P["gul"] = .8; plak(P, lambda i: (2.4 * sin(w - .32 * i), 1.2 * sin(2 * w - .3 * i))); kirp(P, t, .5); return P
def kosu(t, T, A=1.):
    f = t / T; w = 2 * pi * f; P = bos(); y2 = -cos(2 * (w - .40)); P["yer"] = v3(.05 * sin(w - .3) * A, -.05 + .115 * A * y2, .04 * sin(2 * w)); don(P, "govde", A * 2.6 * sin(2 * w + .4), 4 * A * cos(w), -4 * A * sin(w - .3)); don(P, "gogus", -A * 2.4 * sin(2 * w - .1), -6.5 * A * cos(w), 4.5 * A * sin(w - .1)); boyun(P, -3 + 9 * A * sin(2 * w - .9), -3 * A * cos(w), 0, (3 - 8 * A * sin(2 * w - 1.35), 2.5 * A * cos(w), 5 * A * sin(w - .5)))
    kuyruk(P, (6, 4 + 3 * A * sin(2 * w - .4), 2 + 3 * A * sin(2 * w - .9), 3 * A * sin(2 * w - 1.4), 4 * A * sin(2 * w - 1.9)), [9 * A * cos(w - .6 * i - .4) for i in range(5)]); H = {}
    for i, b in enumerate(BACAK): z, y, e = adim(f - (0 if i in (0, 3) else .5), .42, .62 if b[0] == "arka" else .52, .36 if b[0] == "arka" else .32, 38, -14); H[i] = (0, y, z, e)
    ayak(P, H); don(P, "cene", 9 + 5 * A * sin(2 * w - 1.6)); mutlu(P, .45); plak(P, lambda i: (A * 4.5 * sin(2 * w - .5 - .34 * i), A * 2.5 * sin(2 * w - .3 * i))); kirp(P, t, T * .5) if A < 1 else None; return P
def kos(t, T): return kosu(t, T)
def kos_binek(t, T): return kosu(t, T, .5)
def ye(t, T):
    P = dur(0); uz = tepe(.05, .42, .56, 1.0, t); ac = tepe(.12, .40, .50, .60, t); y = tepe(.62, .85, 1.5, 2.0, t); P["yer"] = P["yer"] + v3(0, .03 * uz, .10 * uz); don(P, "gogus", -5 * uz); boyun(P, -26 * uz + 6 * y, 0, 0, (-14 * uz + 4 * y, 0, 0)); don(P, "cene", 27 * ac + 7 * y * abs(sin(2 * pi * 2.2 * (t - .62)))); kuyruk(P, (-3 * uz,) * 5, (0,) * 5); ayak(P); mutlu(P, y); P["kapak"] = [max(a, .92 * y) for a in P["kapak"]]; P["kasy"] = [.06 * uz + .03 * y] * 2; plak(P, lambda i: (0, -7 * uz * yum(0, .3, t - .02 * i))); return P
def cigne(t, T):
    f = 2 * pi * t / T; g = 3 * f; P = bos(); P["yer"] = v3(.03 * sin(f), -.04 + .012 * sin(g), 0); don(P, "govde", 0, 0, 1.4 * sin(f)); boyun(P, -7 + 2.5 * sin(g), 4 * sin(f), 0, (-6 + 3 * sin(g - .7), 3 * sin(f), 9 * sin(f - .3))); don(P, "cene", 5 + 5.5 * sin(g), 5 * cos(g)); kuyruk(P, (4, 3, 2, 2, 2), [9 * sin(2 * f - .5 * i) for i in range(5)]); ayak(P); mutlu(P, 1.); P["kapak"] = [1, 1]
    def dl(i): k = max(0, sin(f * 1 - .42 * i)) ** 2; return (13 * k * sin(2 * f * 1 - .84 * i), -7 * k)
    plak(P, dl); return P
def bak(t, T):
    u = t / T; e = tepe(0, .14, .86, 1, u); a = tepe(.10, .20, .42, .52, u); b = tepe(.48, .60, .80, .92, u); P = dur(0); P["kapak"] = [.05, .05]; P["yer"] = P["yer"] + v3(0, 0, .06 * e); don(P, "gogus", 3 * e, 4 * a - 4 * b); boyun(P, 4 * e, 26 * a - 26 * b, 0, (-8 * e + 2 * sin(4 * pi * u), 8 * a - 8 * b, 20 * a - 20 * b)); kuyruk(P, (0,) * 5, [-5 * a + 5 * b] * 5); ayak(P); P["kas"] = [9 * a, 9 * b]; P["kasy"] = [.05 * a, .05 * b]; P["gul"] = .7; don(P, "cene", 4 * tepe(.55, .62, .70, .8, u)); kirp(P, t, .34, 1.7, 1.92, 3.2); return P
def sasir(t, T):
    P = dur(0); k = yay_(t - .06, 1.9, 4.2) * (1 - yum(1.0, 1.5, t)); c = tepe(0, .06, .07, .16, t); P["yer"] = P["yer"] + v3(0, .05 * k - .05 * c, -.20 * k); don(P, "govde", -3 * k); don(P, "gogus", -5 * k); boyun(P, -30 * k + 10 * c, 0, 0, (17 * k, 0, 5 * sin(9 * t) * k)); don(P, "cene", 17 * k); kuyruk(P, (6 * k,) * 5); ayak(P, {1: (0, .16 * tepe(.1, .24, .4, .55, t), 0, 0), 3: (0, .10 * tepe(.2, .34, .5, .65, t), 0, 0)}); P["kapak"] = [.06 * (1 - k)] * 2; P["kasy"] = [.075 * k] * 2; P["gul"] = .3 + .4 * yum(1, 1.5, t)
    plak(P, lambda i: (5 * k * sin(26 * t - .8 * i), -9 * k)); kirp(P, t, 1.0, 1.2); return P
def davul(t, T):   # dum .62 · dum 1.12
    P = dur(0); k1 = tepe(.10, .42, .46, .62, t) + tepe(.70, .92, .96, 1.12, t); v = tepe(.44, .62, .66, .84, t) + tepe(.94, 1.12, 1.20, 1.60, t); yn = tepe(0, .3, 1.5, 2.1, t); P["yer"] = P["yer"] + v3(0, -.05 * v + .02 * k1, 0); don(P, "govde", 2 * k1 - 1.5 * v, 5 * yn); kuyruk(P, (13 * k1 - 21 * v, 10 * k1 - 17 * v, 7 * k1 - 8 * v, 5 * k1 + 5 * v, 5 * k1 + 14 * v), (-2 * yn,) * 5); boyun(P, -4 * k1 + 7 * v, 26 * yn, 0, (3 * k1 - 5 * v, 12 * yn, 8 * yn)); ayak(P, {0: (0, 0, 0, 0)}); mutlu(P, .8 * yn); don(P, "cene", 6 * v); plak(P, lambda i: (0, 6 * tepe(.62, .68, .70, .9, t - .015 * (NP - i)) + 6 * tepe(1.12, 1.18, 1.2, 1.4, t - .015 * (NP - i)))); kirp(P, t, .62, 1.12); return P
def oturus(t, sal=1.):   # poposunun üstünde: ön ayaklar havada
    w = 2 * pi * t; P = bos(); don(P, "govde", -47 + 1.6 * sin(2 * w) * sal, 0, 3 * sin(w) * sal); don(P, "gogus", 6 + 2 * sin(2 * w - .5) * sal, 3 * sin(w - .3) * sal); boyun(P, 24 + 3 * sin(2 * w - .9) * sal, 5 * sin(w - .5) * sal, 0, (12 - 3 * sin(2 * w - 1.2) * sal, 0, 6 * sin(w - .4) * sal)); kuyruk(P, (24, 14, 8, 6 + 2 * sin(2 * w), 5 + 3 * sin(2 * w - .5)), [6 * sin(w - .5 * i) * sal for i in range(5)]); yere(P, .0); return P
def otur_kay(t, T):
    u = t / T; w = 2 * pi * u; P = oturus(u); P["yer"][1] += .03 * abs(sin(2 * w)); RG, pg = m.fk(P, "govde")
    for i, (tur, y, s, K, _) in enumerate(BACAK):
        if tur == "arka": h = v3(s * .92, .34 + .05 * sin(2 * w + s), pg[2] + 1.12); m.ik(P, K[0] + y, K[1] + y, K[2] + y, h, (s * .8, 1, .1), mat((-62 + 6 * sin(2 * w + s), s * 14, 0)))
        else: don(P, K[0] + y, -34 + 13 * sin(2 * w + (0 if s > 0 else 1.6)), 0, s * (14 + 6 * sin(2 * w + s))); don(P, K[1] + y, -30 + 12 * sin(2 * w + .8 + (0 if s > 0 else 1.6))); don(P, K[2] + y, 22)
    don(P, "cene", 15 + 6 * sin(2 * w)); mutlu(P, .75); P["kasy"] = [.05, .05]; plak(P, lambda i: (4 * sin(2 * w - .35 * i), 5 + 2 * sin(2 * w - .3 * i))); return P
def comel(e, bas_y=1.):   # ön taraf çöker (binmek için)
    P = dur(0); P["yer"] = P["yer"] + v3(0, -.30 * e, .04 * e); don(P, "govde", 11 * e); don(P, "gogus", 3 * e); boyun(P, -14 * e, 0, 0, (4 * e, 0, 0)); kuyruk(P, (-7 * e, -4 * e, -3 * e, 0, 0)); ayak(P, {1: (.18 * e, 0, .30 * e, 0, 8 * e), 3: (.18 * e, 0, .30 * e, 0, 8 * e)}, {1: (.7, .4, -1), 3: (-.7, .4, -1)}); return P
def egil(t, T): e = yum(.08, .95, t); P = comel(e + .06 * (yay_(t - .7) - 1) * yum(.7, .8, t) * 0); mutlu(P, .9 * e); kirp(P, t, .25); return P
def yatis(t=0., n=0.):   # köprü: karnı yerde, dümdüz
    P = bos(); don(P, "govde", 1.0); don(P, "gogus", -3 - .8 * n); boyun(P, 2, 0, 0, (-3 + .6 * n, 0, 0)); kuyruk(P, (-1, 1, 0, 0, 0)); P["olcek"]["govde"] = (1, 1, 1); yere(P, -.05 + .012 * n)
    ayak(P, {0: (.42, 0, .42, 0, 24), 2: (.42, 0, .42, 0, 24), 1: (.40, 0, .28, 0, 24), 3: (.40, 0, .28, 0, 24)}, {0: (1, .7, .6), 2: (-1, .7, .6), 1: (1, .7, -.6), 3: (-1, .7, -.6)}); mutlu(P, .55); return P
def kopru(t, T): k = .55 * yum(.05, .75, t) + .45 * yum(.45, 1.15, t); P = karma(dur(0), yatis(), k); s = tepe(1.05, 1.15, 1.2, 1.55, t); P["yer"][1] -= .03 * s; plak(P, lambda i: (9 * yum(.4, 1.3, t), 4 * s)); kirp(P, t, .3, 1.35); return P
def kopru_dur(t, T): f = 2 * pi * t / T; P = yatis(0, sin(f)); don(P, "bas", 0, 0, 3 * sin(f)); kuyruk(P, (0,) * 5, [2 * sin(f - .4 * i) for i in range(5)]); plak(P, lambda i: (9, 0)); kirp(P, t, 1.4, 1.65); return P
def kalk(t, T): k = yum(.10, 1.05, t); P = karma(yatis(), dur(0), k); don(P, "govde", 4 * tepe(.1, .4, .5, .9, t)); s = tepe(1.0, 1.1, 1.35, 1.6, t); W = 2 * pi * 5 * t; don(P, "gogus", 0, 0, 2.5 * s * sin(W)); boyun(P, -7 * tepe(.3, .6, .8, 1.2, t), 8 * s * sin(W - .6), 0, (0, 8 * s * sin(W - 1.1), 9 * s * sin(W - .8))); kuyruk(P, (0,) * 5, [6 * s * sin(W - .5 * i) for i in range(5)]); plak(P, lambda i: (9 * (1 - k) + 8 * s * sin(W - .3 * i), 0)); (ayak(P) if k >= 1 else None); return P
def kuyruk_savur(t, T):   # geril .1-.75 · vur .95 · yaylan
    P = dur(0); g = tepe(.05, .60, .76, .95, t); v = yum(.80, 1.08, t) * (1 - yum(1.25, 1.85, t)); d = g - v; al = tepe(.1, .5, .9, 1.4, t); P["yer"] = P["yer"] + v3(.10 * d, -.08 * al, .05 * al); don(P, "govde", 3 * al, 13 * d, -3 * d); don(P, "gogus", 0, -9 * d); boyun(P, 5 * al, 9 * d, 0, (-6 * al, 22 * d, 8 * d)); w = 2 * pi * 2.2 * max(0, t - 1.1); s = math.exp(-3 * max(0, t - 1.1)) * (t > 1.1) * sin(w) * (1 - yum(1.5, 1.9, t))
    kuyruk(P, (5 * al, 4 * al, 3 * al, 2 * al, 2 * al), [(13 + 2.5 * i) * (tepe(.05 + .03 * i, .60 + .03 * i, .76 + .02 * i, .95 + .03 * i, t) - yum(.80 + .025 * i, 1.08 + .03 * i, t) * (1 - yum(1.25, 1.85, t))) + 5 * s for i in range(5)]); ayak(P); P["kas"] = [-8 * al, -8 * al]; P["kapak"] = [max(a, .30 * g) for a in P["kapak"]]; don(P, "cene", 13 * tepe(.80, .95, 1.2, 1.5, t)); mutlu(P, yum(1.1, 1.3, t) * (1 - yum(1.6, 1.95, t)) * .9); plak(P, lambda i: (7 * d, -5 * al)); kirp(P, t, 1.0); return P
def sevin(t, T):
    f = t / T; w = 2 * pi * f; h = max(0, sin(2 * w)); c = max(0, -sin(2 * w)); P = bos(); P["yer"] = v3(.05 * sin(w), .20 * h - .13 * c, 0); don(P, "govde", -8 * h + 3 * c, 3 * sin(w), 4 * sin(w)); don(P, "gogus", -3 * h, -4 * sin(w)); boyun(P, -13 * h + 9 * c, 6 * sin(w - .5), 0, (-4 * h, 0, 14 * sin(w - .4))); kuyruk(P, (6 + 5 * c, 5 + 4 * c, 4, 3 + 5 * h, 3 + 6 * h), [15 * sin(2 * w - .6 * i) for i in range(5)]); y = max(0, P["yer"][1]); ayak(P, {0: (0, y * .55, 0, 14 * h), 2: (0, y * .55, 0, 14 * h), 1: (.03, y + .30 * h, .06 * h, 20 * h), 3: (.03, y + .30 * h, .06 * h, 20 * h)}); don(P, "cene", 14 + 10 * h); mutlu(P, .7 + .3 * h); plak(P, lambda i: (8 * sin(2 * w - .4 * i), 4 * sin(2 * w - .3 * i))); return P
def uyu(t, T):
    f = 2 * pi * t / T; n = sin(f); P = bos(); don(P, "govde", 1, 0, 3); don(P, "gogus", 3 - 1.2 * n, 7); boyun(P, 6, 58, 0, (2, 26, 7)); kuyruk(P, (-4, -1, 0, 0, 0), [-15, -17, -17, -15, -12 - 2 * n]); yere(P, -.04); P["yer"][1] += .012 * n; ayak(P, {0: (.42, 0, .42, 0, 24), 2: (.42, 0, .42, 0, 24), 1: (.40, 0, .28, 0, 24), 3: (.40, 0, .28, 0, 24)}, {0: (1, .7, .6), 2: (-1, .7, .6), 1: (1, .7, -.6), 3: (-1, .7, -.6)}); P["kapak"] = [1, 1]; P["gul"] = .9; don(P, "cene", -.5 + .9 * n); plak(P, lambda i: (6 + 2.5 * sin(f - .25 * i), 0)); return P
def hapsir(t, T):   # hap .15-1.0 · ŞU 1.12
    P = dur(0); a = .45 * yum(.10, .38, t) + .55 * yum(.55, .95, t); a *= 1 - yum(1.0, 1.12, t); v = tepe(1.02, 1.12, 1.18, 1.62, t); r = tepe(1.10, 1.24, 1.45, 2.0, t); P["yer"] = P["yer"] + v3(0, .03 * a - .10 * v, .07 * a - .22 * r); don(P, "govde", -3 * a + 2 * v); don(P, "gogus", -5 * a + 3 * v); boyun(P, -28 * a + 12 * v, 0, 0, (-18 * a + 9 * v, 0, 0)); don(P, "cene", 11 * a + 24 * tepe(1.0, 1.10, 1.16, 1.4, t)); kuyruk(P, [-3 * a + 9 * v] * 5); ayak(P); P["kapak"] = [max(.06, .75 * a, tepe(1.0, 1.06, 1.5, 1.7, t))] * 2; P["kasy"] = [.07 * a] * 2; mutlu(P, tepe(1.6, 1.8, 2.0, 2.3, t)); plak(P, lambda i: (7 * tepe(1.1, 1.14, 1.2, 1.8, t) * sin(34 * t - .7 * i), -6 * a + 8 * v)); return P
def durt(t, T):   # burnuyla dürtüp gıdıklar .55-1.75
    P = dur(0); e = tepe(0, .5, 1.8, 2.4, t); w = 2 * pi * 2.4 * (t - .55); g = tepe(.45, .65, 1.6, 1.8, t); P["yer"] = P["yer"] + v3(0, -.12 * e, .14 * e + .05 * g * sin(w)); don(P, "govde", 5 * e); don(P, "gogus", 5 * e); boyun(P, 13 * e + 4 * g * sin(w), 0, 0, (-14 * e - 8 * g * sin(w - .5), 0, 8 * g * sin(w / 2))); kuyruk(P, (4 * e,) * 5, [12 * g * sin(w / 1.5 - .5 * i) for i in range(5)]); ayak(P); mutlu(P, e); don(P, "cene", 4 * g); plak(P, lambda i: (6 * g * sin(w - .4 * i), 0)); return P
KL = dict(dur=(4.0, True, dur), yuru=(1.2, True, yuru), kos=(.64, True, kos), kos_binek=(.70, True, kos_binek), ye=(2.0, False, ye), cigne=(3.0, True, cigne), bak=(3.6, True, bak), sasir=(1.6, False, sasir), davul=(2.2, False, davul), otur_kay=(1.4, True, otur_kay), egil=(1.2, False, egil), kopru=(1.7, False, kopru), kopru_dur=(3.6, True, kopru_dur), kalk=(1.7, False, kalk), kuyruk_savur=(2.0, False, kuyruk_savur), sevin=(1.3, True, sevin), uyu=(5.0, True, uyu), hapsir=(2.4, False, hapsir), durt=(2.4, False, durt))
def yaz_json():
    ACK = dict(dur="ayakta soluma", yuru="yürüyüş", kos="koşu (tırıs, neşeli)", kos_binek="sırtta yolcuyla yumuşak koşu", ye="uzanıp havada kapar, yutar", cigne="gözleri kapalı çiğner; plakalar baştan kuyruğa dalgalanır", bak="merakla başını yatırır", sasir="irkilip geri çekilir, plakalar dikilir", davul="kuyruğuyla iki vuruş", otur_kay="poposunun üstünde kayar, ön ayaklar havada", egil="ön tarafı çöker, son kare tutulur (binme)", kopru="yatar; son kare tutulur, sonra kopru_dur", kopru_dur="köprüyken soluma", kalk="yatıştan kalkar, silkinir", kuyruk_savur="gerilip kuyruğunu savurur", sevin="hoplar, kuyruk sallar", uyu="kıvrılıp uyur", hapsir="hapşırır", durt="burnuyla dürtüp gıdıklar")
    OLAY = dict(davul=dict(vurus=[.62, 1.12]), kuyruk_savur=dict(vurus=.95), hapsir=dict(hapsu=1.10), ye=dict(kap=.56, yut=1.0), kopru=dict(yerde=1.15), egil=dict(cokuk=.95), durt=dict(dokun=.55, birak=1.75), kalk=dict(silkin=1.05), yuru=dict(adim_yol=round(2 * .50 / .66, 2)), kos=dict(adim_yol=round(2 * .62 / .42, 2)), kos_binek=dict(adim_yol=round(2 * .62 / .42, 2)))
    j = {"_": "Baba Stegosaurus (DV_MODEL.stego, klipler DV_MODEL.stego_klip). Metre, +Z ileri, +X kendi solu. Kemik: [ad, üst, model uzayında yer]. Kemiklerin duruş dönüşü birimdir.", "kok": "Kök yerde (taban y=0), omuz ile kalçanın ortasında.", "malzeme": "stego_govde (gövde+göz), stego_plaka (plakalar): 2 malzeme, tek iskelet", "kemikler": [[a, b, [round(v, 3) for v in p]] for a, b, p in S.KEMIK], "noktalar": {k: dict(ust=u, yer=[round(float(v), 3) for v in p]) for k, (u, p) in S.NOKTA.items()},
         "plakalar": [dict(ad="plaka_%02d" % (i + 1), yan="L" if p["yan"] > 0 else "R", dip=[round(float(v), 3) for v in p["q"]], boy=round(p["h"], 2), salinim_ekseni=[round(float(v), 3) for v in p["t"]], one_ekseni=[round(float(v), 3) for v in p["n"]]) for i, p in enumerate(S.PL)],
         "yuz": dict(kapak_eksen_L=[round(float(v), 4) for v in S.KE], kapak_kapali_derece=-90, altkapak_kapali_derece=32, altkapak_gulen_derece=41, cene_kapali_derece=-8.2, cene_acik_derece=24, goz_yon_L=[round(float(v), 4) for v in S.GOZ_Y]), "klipler": {k: [v[0], v[1], ACK.get(k, "")] for k, v in KL.items()}, "olaylar_sn": OLAY}
    json.dump(j, open(os.path.join(KOK, "iskelet", "stego.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1); return j
def denet():
    for k, (T, dg, f) in KL.items():
        o = []
        for u in np.linspace(0, 1, 13):
            P = f(float(u) * T, T); m.yuz(P); V = deri(P, _tum); o.append((V[_gv, 1].min(), V[_bs, 1].min(), V[_ky, 1].min(), V[_ay, 1].min()))
        o = np.array(o).min(0); print("%-12s gövde %.2f  baş %.2f  kuyruk %.2f  ayak %.2f" % (k, *o))
if __name__ == "__main__":
    j = yaz_json()
    m.yaz("stego_klip", KL); denet()
