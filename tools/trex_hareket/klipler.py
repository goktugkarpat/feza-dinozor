"""T. rex klipleri. python klipler.py [yalniz,klip,adlari]  → model/trex_klip.js + iskelet/trex_olay.json
Önce iskelet_ver.py ile dinlenme iskeleti üretilmiş olmalı (dino-atolye/trex_hareket/iskelet.glb)."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *
BURA = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(os.path.dirname(BURA)); ATOLYE = os.path.join(os.path.expanduser("~"), "dino-atolye", "trex_hareket")
isk = Iskelet(os.path.join(ATOLYE, "iskelet.glb")); KLIP = {}; OLAY = {}
DIL_KOK = np.array([0, 4.40, 4.02])   # tools/murekkep/trex_boya.py ile aynı
if "dil" not in isk.dugum:
    t_ = isk.G0["cene"].T @ (DIL_KOK - isk.p0["cene"]); N_ = isk.gltf["nodes"]; N_.append({"name": "dil", "translation": [float(v) for v in t_]}); i_ = len(N_) - 1; N_[isk.dugum["cene"]].setdefault("children", []).append(i_)
    isk.dugum["dil"] = i_; isk.ad.append("dil"); isk.ust["dil"] = "cene"; isk.G0["dil"] = isk.G0["cene"]; isk.p0["dil"] = DIL_KOK; isk.q0["dil"] = np.array([0, 0, 0, 1.]); isk.t0["dil"] = t_
SURE = {k: v[0] for k, v in json.load(open(os.path.join(KOK, "iskelet", "trex.json"), encoding="utf-8"))["klipler"].items()}
def yeni(ad, dongu, hz=30, sure=None): sure = sure or SURE[ad]; s = Poz(isk, sure, int(round(sure * hz)), dongu); KLIP[ad] = s; return s
def v3(x, y, z, n): return np.stack([np.broadcast_to(np.asarray(a, float), (n,)) for a in (x, y, z)], -1)

# ================= YÜRÜYÜŞ / KOŞU =================
def adimla(s, adim, duty, z0, x, kalk, aci, tau, sark, yon=4, vur=-1.3, geri=.75, tepe=.45):
    """İki bacak. sark: havada parmağın yerel açısı (faz, derece; - = içe kapanır). aci/tau: faz u (0 = basış) anahtarları. Basış evresinde ref noktası yere çivili (yerinde koşu: -Z'ye sabit hız)."""
    for yan, isr, of in (("L", 1, 0.0), ("R", -1, .5)):
        u = np.mod(s.t / s.sure - of + 1e-9, 1.0); T_ = s.sure
        def M_st(uu):
            a = egri(uu, aci, 1.0); return ayak_kok(np.stack([np.full_like(uu, isr * x), np.zeros_like(uu), z0 - adim * uu], -1), np.full_like(uu, isr * yon), a)
        M, Rf, loc = M_st(u); h = 1e-4; m0 = M_st(np.array([duty]))[0][0]; v0 = (m0 - M_st(np.array([duty - h]))[0][0]) / h; m1 = M_st(np.array([0.0]))[0][0]; W = 1 - duty
        v1 = np.array([0, vur * T_, -adim * geri]); q = np.clip((u - duty) / W, 0, 1)
        H = lambda a, b, va, vb: a * (2 * q**3 - 3 * q**2 + 1) + va * W * (q**3 - 2 * q**2 + q) + b * (-2 * q**3 + 3 * q**2) + vb * W * (q**3 - q**2)
        c = np.stack([H(m0[i], m1[i], v0[i] * (.8 if i != 1 else .6), v1[i]) for i in range(3)], -1); b_ = tepe / (1 - tepe) * 2; tb = b_ / (b_ + 2)
        c[:, 1] += kalk * (q ** b_ * (1 - q) ** 2) / (tb ** b_ * (1 - tb) ** 2)
        c[:, 0] += isr * .05 * np.sin(np.pi * q) ** 2
        l0, l1 = M_st(np.array([duty]))[2][0], M_st(np.array([0.0]))[2][0]; ph = egri(np.clip(u, duty, 1), [(duty, l0)] + sark + [(1, l1)])
        sv = u >= duty; M = np.where(sv[:, None], c, M); loc = np.where(sv, ph, loc)
        s.bacak(yan, M, Rf, loc, egri(u, tau, 1.0), s.e["kalca"][1] * .4 + isr * 3, np.where(sv, .11 * np.sin(np.pi * q) ** .8, 0))
def tasi(s, y, x, p, yaw, r, z=0):
    s.ofs["kalca"] = v3(x, y, z, s.n + 1); s.ekle("kalca", p=p, y=yaw, r=r)
def bas_sabitle(s, kal, p, y, r, dy=0, dz=0, dx=0):
    """Baş yerini (kuş gibi) sabitle: gövdeden gelen sallantının yalnız `kal` oranı kalır."""
    P = s.fk(["kok", "kalca", "govde1", "govde2", "boyun1", "boyun2", "bas"])[1]["bas"]; o = P[:-1].mean(0)
    k = np.array(kal); h = o + (P - o) * k + v3(dx, dy, dz, s.n + 1); s.glob["bas"] = E(s.z + p, s.z + y, s.z + r); s.boyun_ik(h)

def yuru():
    s = yeni("yuru", True, 40); T_ = s.sure; f = s.t / T_; c = lambda k, a: np.cos(2 * np.pi * (k * f - a))
    # her adımda: basıştan sonra ağırlık kalçayı çökertir (faz .12), orta basışta yükselir (.33)
    y = s.yum(egri(np.mod(2 * f, 1), [(0, -.03), (.20, -.125), (.60, .07), (.84, .025)], 1.0), .045); x = .15 * c(1, .27)
    tasi(s, y + .02, x, .8 * c(2, .06), -6.5 * c(1, .02), 3.6 * c(1, .20), z=.05 * c(2, .42))
    s.ekle("govde1", p=1 + .6 * c(2, .16), y=5.0 * c(1, .05), r=-2.2 * c(1, .22)); s.ekle("govde2", p=1, y=5.0 * c(1, .08), r=-1.6 * c(1, .25)); s.ekle("boyun1", p=-6, y=-1.2 * c(1, .1)); s.ekle("boyun2", p=-6, y=-1.0 * c(1, .13))
    s.nefes(.5 - .5 * c(1, .1))
    # baş: adım başına bir kez öne süzülür, geri kalır
    bas_sabitle(s, (.35, .4, .4), -3 + 1.6 * c(2, .30), 1.6 * c(1, .2), 1.4 * c(1, .3), dz=.10 * c(2, .40), dy=.025 * c(2, .52))
    adimla(s, 3.4, .64, 1.08, .50, .42, [(0, 11), (.075, 0), (.34, 0), (.50, -20), (.64, -60), (.72, -68), (.87, -10), (.96, 13)], [(0, 27), (.14, 36), (.36, 34), (.52, 28), (.64, 18), (.76, 44), (.88, 48), (.97, 29)], [(.71, 12), (.80, -12), (.88, -10), (.95, 5)], vur=-.8)
    s.kuyruk(y=14 * c(1, .30), p=3 + 2.5 * c(2, .3), kalca_y=y, f=(2.0, 1.0), z=.5, yk=1.0)
    s.salla(y, x); s.kollar(y, p=3 * c(1, .4), kiv=4 + 3 * c(2, .45)); s.cene(2.5 + 1.2 * c(2, .42)); s.burun(.25 + .25 * c(1, .1)); s.goz_kapak(.10 + s.k((0, 0), (.62, 0), (.70, 1), (.76, 1), (.92, 0), (1.6, 0)) * .9)
    OLAY["yuru"] = {"adim": [{"t": 0.0, "ayak": "L"}, {"t": round(T_ / 2, 3), "ayak": "R"}], "yol_m": 3.4}

def kos():
    s = yeni("kos", True, 60); T_ = s.sure; f = s.t / T_; c = lambda k, a: np.cos(2 * np.pi * (k * f - a))
    y = s.yum(egri(np.mod(2 * f, 1), [(0, .03), (.30, -.225), (.62, -.01), (.90, .15)], 1.0), .022); x = .12 * c(1, .25)
    tasi(s, y + .14, x, -3 + 2.2 * c(2, .02), -8 * c(1, .01), 4.2 * c(1, .20), z=.05 * c(2, .45))
    s.ekle("govde1", p=1 + 2.6 * c(2, .62), y=7.0 * c(1, .05), r=-2.6 * c(1, .22)); s.ekle("govde2", p=0 + 1.2 * c(2, .66), y=6.5 * c(1, .08), r=-2.2 * c(1, .26))
    s.ekle("boyun1", p=-13, y=-1.5 * c(1, .1)); s.ekle("boyun2", p=-11, y=-1.5 * c(1, .13)); s.nefes(.5 - .5 * c(2, .15))
    bas_sabitle(s, (.4, .45, .5), -2 + 2.4 * c(2, .36), 2.0 * c(1, .2), 2.6 * c(1, .32), dz=.14 + .05 * c(2, .35), dy=-.16 + .02 * c(2, .55))
    adimla(s, 6.4, .465, 1.26, .44, .70, [(0, 11), (.055, 0), (.20, 0), (.34, -22), (.465, -64), (.56, -86), (.74, -46), (.88, 2), (.95, 16)], [(0, 27), (.14, 43), (.28, 36), (.40, 24), (.465, 17), (.56, 40), (.70, 62), (.86, 38), (.95, 27)], [(.55, 10), (.66, -22), (.80, -24), (.92, 6)], vur=-2.4)
    s.kuyruk(y=21 * c(1, .28), p=6 + 4 * c(2, .34), kalca_y=y, f=(2.8, 1.5), z=.40, yk=1.1, vk=1.5)
    s.salla(y, x, 1.0); s.kollar(y, p=-6 + 4 * c(1, .4), kiv=10); s.cene(7 + 3.5 * c(2, .40)); s.burun(.5 + .4 * c(2, .15)); s.goz_kapak(.01)
    OLAY["kos"] = {"adim": [{"t": 0.0, "ayak": "L"}, {"t": round(T_ / 2, 3), "ayak": "R"}], "yol_m": 6.4}

# ================= DURARAK OYUNCULUK =================
DZ = {"L": .27, "R": -.20}; DX = {"L": .66, "R": -.62}; DY = {"L": 7.0, "R": -9.0}   # bütün duran kliplerde ayaklar aynı yerde → geçişte kaymaz
def havada(loc, h):
    """Kalkan ayakta parmak yerden kopar, hafif sarkar."""
    w = yuzey(h / .16); return loc * (1 - w) - 9 * w
def ayaklar(s, aL=0, aR=0, tau=33, adim=()):
    """Ayaklar yere çivili; aL/aR topuk-parmak açısı. adim: (yan, kalkış, basış, x, z, yön, yükseklik) yeniden basışları."""
    for yan, a in (("L", aL), ("R", aR)):
        x, z, yn, h, a = s.z + DX[yan], s.z + DZ[yan], s.z + DY[yan], s.z.copy(), s.z + a; X, Z, Yn = DX[yan], DZ[yan], DY[yan]
        for (y_, t0, t1, x1, z1, yn1, kalk) in adim:
            if y_ != yan: continue
            q = np.clip((s.t - t0) / (t1 - t0), 0, 1); e = yuzey(q); yn1 = Yn if yn1 is None else yn1; x += (x1 - X) * e; z += (z1 - Z) * e; yn += (yn1 - Yn) * e; X, Z, Yn = x1, z1, yn1; h += kalk * np.sin(np.pi * q ** 1.25) ** 1.4; a = a - 30 * min(1, kalk * 4) * np.sin(np.pi * q ** .8) ** 2
        M, Rf, loc = ayak_kok(np.stack([x, h, z], -1), yn, a); s.bacak(yan, M, Rf, havada(loc, h), s.z + tau + 40 * h, s.e["kalca"][1] * .5 + yn * .5, np.minimum(.9 * h, .10))
def govde(s, y=0, x=0, z=0, p=0, yaw=0, r=0, agir=3.0):
    """Kalça hareketi; 7 ton: her şey hafif gecikmeli yaydan geçer."""
    a = lambda v, z_=.75: s.yay(s.z + v, agir, z_); Y, X = a(y), a(x); tasi(s, Y - .05, X, a(p), a(yaw) - 2, a(r), a(z)); return Y, X
def omurga(s, g1=(0, 0), g2=(0, 0), b1=(0, 0), b2=(0, 0), r=0, gec=.06):
    """Göğüs-boyun: zincirin ucu önce, kök sonra (gec: her eklemde gecikme sn)."""
    for i, (b, (p, y)) in enumerate((("govde1", g1), ("govde2", g2), ("boyun1", b1), ("boyun2", b2))):
        d = gec * (3 - i); g = (lambda v: np.interp(s.t - d, s.t, s.z + v) if not s.dongu else np.interp(np.mod(s.t - d, s.sure), s.t, s.z + v)); s.ekle(b, p=g(p), y=g(y), r=g(r) / 4)
def goz_kirp(s, taban, *anlar, uz=.24):
    c = s.z + taban
    for a in anlar:
        for k in ((-s.sure, 0, s.sure) if s.dongu else (0,)): c = np.maximum(c, egri(s.t, [(a + k - .09, 0), (a + k, 1), (a + k + .05, 1), (a + k + uz, 0)]))
    return c

def bekle():
    s = yeni("bekle", True); f = s.t / s.sure; c = lambda k, a: np.cos(2 * np.pi * (k * f - a))
    n = s.k((0, 0), (1.55, 1), (1.9, 1), (3.5, .05), (4, 0)); x = .12 * c(1, .30)
    Y, X = govde(s, y=.06 * n - .03 * np.abs(c(1, .30)), x=x, z=.03 * c(1, .1), p=1.6 * n, yaw=2.5 * c(1, .25), r=1.8 * c(1, .30)); s.nefes(1.35 * n)
    by = s.yum(s.k((0, 0), (.9, 0), (1.35, 9), (2.3, 8), (2.75, -8), (3.55, -7), (4, 0)), .05)
    omurga(s, (0, -1.5 * c(1, .25)), (0, by * .12), (1, by * .22), (1, by * .3), r=-2 * c(1, .3)); bas_sabitle(s, (.5, .6, .6), 1 + .8 * n + s.k((0, 0), (1.35, 2.5), (2.4, 1), (2.8, -3), (3.6, -1), (4, 0)), by * 1.1, s.k((0, 0), (1.4, -3), (2.3, -2), (2.8, 3), (3.5, 2), (4, 0)))
    ayaklar(s, aL=s.k((0, 0), (4, 0)))
    s.kuyruk(y=16 * c(1, .15), p=-5 + 3 * c(1, .4), kalca_y=Y, f=(1.1, .8), z=.6); s.salla(Y, X); s.kollar(Y, p=2 * n, kiv=6 * s.k((0, 0), (1.9, 0), (2.1, 1), (2.3, .2), (2.5, .9), (2.8, 0), (4, 0)))
    s.cene(2.5 + 2 * n); s.burun(n * .7); s.bakis(y=s.k((0, 0), (.85, 0), (.95, 12), (1.5, 4), (2.2, 0), (2.35, -14), (2.9, -4), (4, 0))); s.goz_kapak(goz_kirp(s, .08, 1.02, 2.45, 3.6))
    OLAY["bekle"] = {"nefes_al": 0.0, "nefes_ver": 1.9}

def kukre():
    s = yeni("kukre", False); t = s.t
    guc = s.k((0, 0), (.66, 0), (.94, 1), (2.15, .92), (2.62, .12), (3.2, 0)); al = s.k((0, 0), (.10, 0), (.56, 1), (.70, 1), (.88, 0), (3.2, 0)); n = s.yum(s.k((0, .3), (.1, .1), (.66, 1.6), (.9, 1.4), (2.3, -.25), (2.75, .7), (3.2, .3)), .05)
    titre = guc * (np.sin(2 * np.pi * 8.5 * t) * .6 + np.sin(2 * np.pi * 5.3 * t + 1) * .5) * s.k((0, 0), (.9, 0), (1.15, 1), (2.1, .8), (2.4, 0)); don = s.k((0, 0), (.95, 0), (1.35, 1), (1.95, -1), (2.5, -.2), (3.2, 0))
    Y, X = govde(s, y=-.50 * al + .12 * guc + s.k((0, 0), (.62, 0), (.70, -.10), (.9, 0), (3.2, 0)), z=-.34 * al + .26 * guc, x=s.k((0, 0), (.32, .16), (.52, .14), (.75, 0), (3.2, 0)) + .05 * don, p=-9 * al + 15 * guc + titre * .2, r=s.k((0, 0), (.35, 3), (.6, 1), (.75, 0), (3.2, 0)) + 1.5 * don, yaw=2.5 * don, agir=3.0)
    s.nefes(n)
    omurga(s, (-1 * al + 3 * guc, don * 1.5), (2 * al + 3 * guc, don * 2), (17 * al - 2 * guc, don * 3), (15 * al - 6 * guc, don * 3), r=don * 4, gec=.045)
    s.ekle("bas", p=s.yay(-42 * al + 9 * guc, 4.0, .55) + titre * 1.1, y=don * 7 + titre * .5, r=-don * 9 + titre * .4)
    ayaklar(s, aL=-7 * guc, tau=33 + 7 * al - 4 * guc, adim=[("R", .24, .64, DX["R"] - .06, DZ["R"], None, .34), ("R", 2.55, 2.95, DX["R"], DZ["R"], None, .10)])
    s.kuyruk(y=-don * 20, p=-6 * al + 25 * guc + titre * 1.5, kalca_y=Y, f=(2.2, 1.4), z=.5, dagil=[.05, .1, .15, .2, .25, .25]); s.salla(Y + titre * .012, X + titre * .010, 1.3); s.kollar(Y, p=-16 * al + 24 * guc + titre, ac=12 * guc, kiv=24 * al - 16 * guc)
    a = s.k((0, 2), (.15, 2), (.50, 12), (.68, 5), (.93, 31), (1.5, 27), (2.05, 31), (2.45, 9), (2.62, 3), (2.75, 5), (3.2, 2.5)); s.cene(s.yay(a, 6.5, .62) + titre * .9)
    s.burun(np.clip(1.2 * al + 1.0 * guc + s.k((0, 0), (2.7, 0), (2.85, .7), (3.2, .2)), 0, 1.3), p=3 * guc); s.goz_kapak(goz_kirp(s, .08 + .30 * guc + .15 * al, .16, 2.72)); s.bakis(y=don * -5)
    OLAY["kukre"] = {"nefes_al": 0.12, "adim": [{"t": 0.64, "ayak": "R", "guc": 1.3}], "ses_basla": 0.78, "agiz_tam_acik": 0.95, "ses_bitir": 2.35, "son_nefes": 2.8}

N0 = np.array([0, 4.80, 5.12])   # ayakta dururken burnun yeri
def burun_yol(s, x, y, z, agir=2.4, z_=.72):
    return np.stack([s.yay(s.z + v, agir, z_) for v in (x, y, z)], -1)
def darbe(s, anlar, g=.055):
    """Kısa çekişler (koklama nefesleri): hızlı çık, yavaş in."""
    c = s.z.copy()
    for a in anlar:
        for k in ((-s.sure, 0, s.sure) if s.dongu else (0,)): c = np.maximum(c, egri(s.t, [(a + k - g, 0), (a + k, 1), (a + k + g * 2.2, 0)]))
    return c

def kokla():
    s = yeni("kokla", False); s.lam = 2.5e-5; in_ = s.k((0, 0), (.12, 0), (.85, 1), (2.75, .96), (3.45, 0), (3.6, 0)); K = [1.0, 1.17, 1.34, 1.98, 2.14, 2.30, 2.46]; d = darbe(s, K); yan = s.k((0, 0), (.8, 0), (1.25, 1), (1.65, .85), (2.2, -1), (2.6, -.8), (3.1, 0), (3.6, 0))
    Y, X = govde(s, y=-.70 * in_, z=.52 * in_, x=.12 * yan, p=-19 * in_, yaw=3 * yan, r=1.5 * yan); s.nefes(s.yum(s.k((0, .3), (.8, .1), (1.4, 1), (1.8, .1), (2.5, 1.1), (3.0, 0), (3.6, .3)), .05))
    b = burun_yol(s, .50 * yan, s.k((0, 4.80), (.14, 4.92), (.86, 1.12), (1.5, 1.05), (1.8, 1.22), (2.2, 1.05), (2.6, 1.12), (2.8, 1.22), (3.5, 4.78), (3.6, 4.80)), s.k((0, 5.12), (.14, 5.02), (.6, 5.40), (1.0, 5.55), (1.75, 5.38), (2.2, 5.55), (2.8, 5.38), (3.6, 5.12)), 2.8); b[:, 1] += .05 * d; b[:, 2] += .04 * d
    omurga(s, (-4 * in_, 0), (-8 * in_, 3 * yan), (-14 * in_, 5 * yan), (-4 * in_, 6 * yan))
    s.bas_hedef(b, s.yay(s.k((0, 0), (.14, 5), (.55, -20), (.95, -32), (2.7, -28), (3.2, -10), (3.6, 0)), 2.8, .7) + 2.5 * d, s.yay(15 * yan, 2.4, .7), s.yay(-9 * yan, 2.0, .7))
    ayaklar(s, aL=0, aR=-14 * in_); s.kuyruk(y=-26 * yan, p=20 * in_, kalca_y=Y, f=(1.8, 1.1), z=.5, dagil=[.05, .1, .15, .2, .25, .25]); s.salla(Y, X); s.kollar(Y, p=-12 * in_, kiv=10 * in_ + 8 * d)
    s.cene(2.5 + 1.5 * in_ - 1.5 * d); s.burun(.15 + 1.0 * d, p=5 * d); s.bakis(y=8 * yan, p=-10 * in_); s.goz_kapak(goz_kirp(s, .10 + .10 * in_, .30, 1.72, 2.95))
    OLAY["kokla"] = {"koklama": K, "burun_yakin": [0.9, 2.75], "nefes_ver": 1.62}

def hapsir():
    s = yeni("hapsir", False, 60); t = s.t; H = 1.15
    # gıdıklanma → 'ah' → bekle (yanlış alarm) → 'AAH' → HAPŞU → şaşkın
    ah = s.k((0, 0), (.22, .05), (.42, .42), (.56, .40), (.66, .20), (1.0, 1), (1.10, 1.06), (1.17, 0), (2.2, 0)); pat = s.k((0, 0), (1.10, 0), (1.22, 1), (1.34, .92), (1.62, .28), (1.85, .05), (2.2, 0)); sas = s.k((0, 0), (1.42, 0), (1.60, 1), (1.95, 1), (2.2, 0))
    tit = np.sin(2 * np.pi * 11 * t) * s.k((0, .3), (.1, 1), (.3, .6), (.62, 1), (.8, .4), (1.02, .9), (1.10, 1), (1.15, 0), (2.2, 0))
    Y, X = govde(s, y=-.05 * ah - .42 * pat, z=-.30 * ah + .10 * pat + s.k((0, 0), (1.2, 0), (1.4, -.18), (1.8, -.06), (2.2, 0)), p=9 * ah - 11 * pat, r=s.k((0, 0), (1.5, 0), (1.7, 1.5), (2.0, -1), (2.2, 0)), agir=5.0)
    s.nefes(np.clip(s.yum(.2 + 1.5 * ah - .5 * pat, .03), -.4, 1.6)); pt = s.yay(pat, 6.0, .55); sa = s.k((0, 0), (1.45, 0), (1.62, 1), (1.85, -.7), (2.2, 0)); omurga(s, (4 * ah - 4 * pt, 0), (7 * ah - 8 * pt, 0), (13 * ah - 17 * pt, 2 * sa), (13 * ah - 13 * pt, 2 * sa), gec=.022)
    s.ekle("bas", p=s.yay(-6 * ah + 2 * pat + 5 * sas, 7.0, .5) + tit * 1.2, y=1.5 * tit + s.k((0, 0), (1.55, 0), (1.70, 5), (1.90, -6), (2.2, 0)), r=s.yay(s.k((0, 0), (.3, 4), (.6, -4), (.95, 0), (1.45, 0), (1.62, 12), (1.92, 10), (2.2, 0)), 4, .6))
    ayaklar(s, aL=-12 * pat, aR=-16 * pat, tau=33); s.kuyruk(p=-10 * ah + 46 * pat, y=8 * sas, kalca_y=Y, f=(3.4, 2.2), z=.52, dagil=[.12, .16, .18, .18, .18, .18]); s.salla(Y + .10 * pat, X, 1.4); s.kollar(Y, p=16 * ah - 34 * pat, ac=22 * pat, kiv=26 * ah - 10 * pat)
    s.cene(s.yay(s.k((0, 2), (.25, 3), (.42, 11), (.62, 7), (.98, 27), (1.10, 30), (1.16, 32), (1.25, 4), (1.5, 2), (1.66, 9), (1.95, 7), (2.2, 2.5)), 11, .6) + tit * .6)
    s.burun(np.clip(.4 * np.abs(tit) + ah + 1.1 * pat, 0, 1.4), p=6 * tit + 6 * ah, y=5 * np.sin(2 * np.pi * 7 * t) * s.k((0, .5), (.12, 1), (.4, .5), (.62, 1), (.9, .2), (1.1, 0), (2.2, 0)))
    kap = s.k((0, .08), (.18, .30), (.42, .55), (.58, .25), (.66, .12), (.98, .88), (1.10, 1), (1.42, 1), (1.50, -.16), (1.60, -.16), (1.655, 1), (1.70, 1), (1.76, -.12), (1.82, -.12), (1.875, 1), (1.92, 1), (2.0, .0), (2.2, .08)); s.goz_kapak(kap)
    s.bakis(y=s.k((0, 0), (1.76, 0), (1.80, 10), (1.86, 10), (2.0, -8), (2.2, 0)), p=-14 * s.k((0, 0), (.1, 1), (.4, 0), (.62, 1), (.75, 0), (2.2, 0)))
    OLAY["hapsir"] = {"gidiklanma": 0.05, "ah1": 0.32, "bekle": 0.56, "ah2": 0.72, "hapsu": H, "saskin": 1.50, "goz_kirp": [1.67, 1.89]}

def ara():
    s = yeni("ara", True); T_ = s.sure; f = t = s.t; D = s.k((0, 1), (.55, .92), (1.35, .30), (1.75, .22), (2.75, -1), (3.55, -.92), (4.35, -.25), (4.75, -.18), (5.75, 1), (6, 1)); D = s.yum(D, .06); c = lambda k, a: np.cos(2 * np.pi * (k * t / T_ - a))
    g = lambda sn: np.interp(np.mod(t - sn, T_), t, D); n = .5 - .5 * c(2, .05)
    Y, X = govde(s, y=-.16 + .02 * c(2, .1), x=-.10 * g(.5), z=.10, p=-3, yaw=4 * g(.35), r=-1.5 * g(.4)); s.nefes(n); omurga(s, (0, 3 * g(.3)), (-2, 5 * g(.2)), (-6, 8 * g(.1)), (-6, 8 * g(.05)), gec=.0)
    K = [1.45, 1.62, 4.45, 4.62]; d = darbe(s, K)
    al = s.k((0, 0), (1.5, -.35), (3, 0), (4.5, -.35), (6, 0)); s.ekle("bas", p=8 + 12 * al + 2 * d, y=10 * D, r=-7 * D); s.e["boyun1"][0] = s.e["boyun1"][0] + 14 * al; s.e["boyun2"][0] = s.e["boyun2"][0] + 8 * al
    ayaklar(s); s.kuyruk(y=22 * g(.6), p=2 + 4 * c(2, .3), kalca_y=Y, f=(1.2, .8), z=.6); s.salla(Y, X); s.kollar(Y, p=-4, kiv=6 + 6 * c(2, .4)); s.cene(3 + 2 * n - 1.5 * d); s.burun(.2 + .8 * d + .3 * n, p=4 * d)
    kap = np.maximum(goz_kirp(s, .10, 1.95), goz_kirp(s, .10, 4.95)); s.goz_kapak(kap); s.bakis(y=14 * (g(-.18) - D) * 1.6)
    OLAY["ara"] = {"sola_bakis": [5.6, 0.7], "saga_bakis": [2.65, 3.7], "koklama": K, "aciklama": "baş +/-~38 derece tarar; t=0 solda, t=3 sagda"}

def sikis():
    s = yeni("sikis", True, 40); T_ = s.sure; t = s.t; it = s.yum(s.k((0, 0), (.18, -.25), (.50, 1), (.95, .85), (1.20, 0), (1.38, -.30), (1.68, 1), (2.08, .85), (2.4, 0)), .03); w = lambda k, a: np.sin(2 * np.pi * (k * t / T_ - a)); ip = np.clip(it, 0, 1)
    sil = ip * w(5, .1); yn = s.k((0, 0), (.5, 1), (.95, .9), (1.68, -1), (2.08, -.9), (2.4, 0))
    Y, X = govde(s, y=-.24 - .16 * ip, z=.26 * it, x=.05 * yn, p=-4 - 3 * ip, yaw=4 * yn, r=3.5 * yn, agir=3.6); s.nefes(.4 + .6 * w(2, .1)); omurga(s, (1, -5 * yn), (2, -3 * yn + 1.5 * sil), (-6 + 4 * ip, 9 * yn), (-6, 11 * yn), gec=.0)
    b = burun_yol(s, .55 * yn + .16 * sil, 4.25 - .50 * ip + .10 * w(5, .3) * ip, 5.28 + .20 * it, 4.0, .6); s.bas_hedef(b, s.yay(2 - 13 * ip + 14 * s.k((0, 0), (.62, 0), (.80, 1), (1.05, 0), (1.80, 0), (1.98, 1), (2.2, 0), (2.4, 0)), 4, .6), s.yay(13 * yn + 7 * sil, 4.5, .55), s.yay(-10 * yn + 9 * ip * w(5, -.05), 4.5, .55))
    ayaklar(s, aL=-10 * ip, aR=-24 * ip, tau=33 + 4 * ip); s.kuyruk(y=30 * yn, p=8 + 8 * ip, kalca_y=Y, f=(2.4, 1.6), z=.4); s.salla(Y, X + .02 * sil, 1.3); s.kollar(Y, p=14 * w(5, .2) * ip, ac=8 * ip, kiv=10 + 16 * w(5, .4) * ip)
    s.cene(s.k((0, 3), (.45, 5), (.74, 20), (.98, 14), (1.2, 4), (1.6, 5), (1.90, 22), (2.12, 14), (2.4, 3))); s.burun(.3 + .7 * ip); s.goz_kapak(np.clip(.10 + .45 * ip, 0, 1) + .5 * darbe(s, [1.20, 2.30], .07)); s.bakis(y=-8 * yn)
    OLAY["sikis"] = {"itis": [0.45, 1.62], "homurtu": [0.62, 1.80], "gevseme": [1.15, 2.25]}

GOZ = np.array([.30, .13, .60])
def egil_bak():
    s = yeni("egil_bak", True); s.lam = 5e-6; T_ = s.sure; t = s.t; c = lambda k, a: np.cos(2 * np.pi * (k * t / T_ - a)); n = s.k((0, 0), (1.5, 1), (1.9, 1), (3.6, 0), (4, 0)); mer = s.yum(s.k((0, 0), (.9, 0), (1.3, 1), (2.3, 1), (2.75, -.5), (3.4, -.4), (4, 0)), .08)
    Y, X = govde(s, y=-1.02 + .03 * n, z=.62 + .02 * c(1, .3), x=.12, p=-23 + .8 * n, yaw=5, r=-3); s.nefes(n * 1.2); omurga(s, (-7, 5), (-13, 2), (-12, -8), (10, -16), gec=0)
    p, y, r = -4 + 1.5 * n + 2 * mer, -62 + 4 * mer, 7 + 7 * mer; G = E(s.z + p, s.z + y, s.z + r); s.glob["bas"] = G
    g = v3(.03 * mer, 1.20 + .035 * n, 4.02 + .05 * mer + .02 * c(1, .4), s.n + 1); s.boyun_ik(g - mv(G, np.broadcast_to(GOZ, g.shape)), w=dict(govde1=.5, govde2=.8, boyun1=1.0, boyun2=1.0), tur=24)
    ayaklar(s, aL=0, aR=-20, tau=36); s.kuyruk(y=14 * c(1, .2), p=46 + 4 * c(1, .5), kalca_y=Y, f=(1.1, .8), z=.6, dagil=[.05, .1, .15, .2, .25, .25]); s.salla(Y, X); s.kollar(Y, p=-25, kiv=10 + 4 * n)
    s.cene(1.5 + 1.5 * n); s.burun(.2 + .7 * n); s.goz_kapak(np.maximum(goz_kirp(s, .05, 1.12, uz=.34), goz_kirp(s, .05, 3.0, 3.42, uz=.30)) - .10 * np.clip(mer, 0, 1)); s.bakis(y=s.k((0, 0), (.4, -9), (.95, -7), (1.3, 8), (2.2, 6), (2.6, -4), (4, 0)), p=s.k((0, 0), (.5, 4), (1.4, -8), (2.4, -5), (4, 0)))
    OLAY["egil_bak"] = {"goz": "L", "goz_yeri": [0.0, 1.2, 4.0], "goz_kirp": [1.14, 3.02, 3.44], "nefes_al": 0.0, "nefes_ver": 1.9, "aciklama": "bas saga ~62 derece doner, SOL goz +Z yonune (kutuk deligine) bakar"}

SV = dict(y=-.80, z=.45, p=-20, bn=(0, 1.02, 5.30), bp=-33, by=5, br=9)   # sevgi bitiş duruşu = sevgi_dur
def _sevgi_govde(s, g, n, sur, soluk, dy=0):
    Y, X = govde(s, y=SV["y"] * g + .03 * n, z=SV["z"] * g, x=.10 * g + .04 * sur, p=SV["p"] * g + .5 * n, yaw=2 * g, r=2 * g, agir=1.8); s.nefes(n); omurga(s, (-6 * g, 0), (-9 * g, 2 * g), (-12 * g, 3 * g), (-2 * g, 3 * g), gec=.05); return Y, X
def _sevgi_son(s, g, n, sur, Y, X, kuy):
    ayaklar(s, aL=0, aR=-18 * g, tau=33 + 3 * g); s.kuyruk(y=kuy, p=36 * g, kalca_y=Y, f=(1.2, .8), z=.6, dagil=[.05, .1, .15, .2, .25, .25]); s.salla(Y, X); s.kollar(Y, p=-18 * g, kiv=8 * g + 3 * n); s.burun(.15 + .4 * n)
def sevgi():
    s = yeni("sevgi", False); s.lam = 5e-6; t = s.t; g = s.k((0, 0), (.15, 0), (1.55, .90), (2.3, 1), (5, 1)); n = s.yum(s.k((0, .3), (.3, .8), (1.5, .1), (2.0, .6), (2.7, 0), (3.9, 1), (5, 0)), .06); sur = np.sin(2 * np.pi * .62 * (t - 2.3)) * s.k((0, 0), (2.2, 0), (2.7, 1), (3.7, .8), (4.5, 0), (5, 0)); d = darbe(s, [1.62, 1.80], .06)
    Y, X = _sevgi_govde(s, g, n, sur, n); yak = s.k((0, 0), (1.95, 0), (2.45, 1), (5, 1)); bx, by, bz = SV["bn"]
    b = burun_yol(s, bx + .13 * sur, s.k((0, 4.80), (.3, 4.86), (1.55, by + .26), (1.95, by + .24), (2.45, by), (5, by)) + .06 * np.abs(sur), s.k((0, 5.12), (.8, 5.30), (1.55, bz - .16), (1.95, bz - .16), (2.45, bz), (5, bz)), 2.0, .85); b[:, 1] += .03 * d
    s.bas_hedef(b, s.yay(s.k((0, 0), (.3, 2), (1.5, SV["bp"] + 4), (2.4, SV["bp"]), (5, SV["bp"])) + 2.5 * d + 2 * np.abs(sur), 1.8, .85), s.yay(s.k((0, 0), (1.4, -3), (2.4, SV["by"]), (5, SV["by"])) + 3 * sur, 1.8, .8), s.yay(s.k((0, 0), (1.0, -7), (1.8, -8), (2.5, SV["br"]), (5, SV["br"])) + 4 * sur, 1.6, .8))
    _sevgi_son(s, g, n, sur, Y, X, s.k((0, 0), (1, 6), (2.6, -14), (4.2, 12), (5, 0))); s.cene(s.k((0, 2.5), (1.4, 3.5), (2.4, 1), (5, 1)) - d); s.burun(.15 + .4 * n + .7 * d)
    s.goz_kapak(np.maximum(goz_kirp(s, .10, .45, uz=.3), s.k((0, .10), (1.5, .16), (1.95, .30), (2.75, 1), (4.05, 1), (4.75, .45), (5, .42)))); s.bakis(p=s.k((0, 0), (.8, -14), (2.2, -12), (4.0, -8), (5, -8)))
    OLAY["sevgi"] = {"egilme": 0.2, "koklama": [1.62, 1.80], "dokunma": 2.45, "goz_kapali": [2.75, 4.05], "mirilti": [2.5, 4.6], "burun_yeri": [0, 1.02, 5.3], "bitis": "asagida, gozler yari kapali kalir; ardindan sevgi_dur (dongu)"}
def sevgi_dur():
    s = yeni("sevgi_dur", True, sure=4.0); s.lam = 5e-6; T_ = s.sure; c = lambda k, a: np.cos(2 * np.pi * (k * s.t / T_ - a)); n = s.k((0, 0), (1.6, 1), (1.95, 1), (3.6, 0), (4, 0)); g = s.z + 1; sur = .35 * (c(1, .25)); Y, X = _sevgi_govde(s, g, n, sur, n); bx, by, bz = SV["bn"]
    b = v3(bx + .06 * sur, by + .02 * n, bz + .01 * n, s.n + 1); s.bas_hedef(b, SV["bp"] + 1.2 * n, SV["by"] + 2 * sur, SV["br"] + 2 * sur); _sevgi_son(s, g, n, sur, Y, X, 12 * c(1, .25)); s.cene(1 + .8 * n)
    s.goz_kapak(s.k((0, .42), (.5, .40), (1.1, 1), (2.6, 1), (3.3, .40), (4, .42))); s.bakis(p=-8)
    OLAY["sevgi_dur"] = {"nefes_al": 0.0, "nefes_ver": 1.95, "mirilti": [1.1, 2.8], "burun_yeri": [0, 1.02, 5.3], "aciklama": "ek klip: Feza burnunu oksarken dongu"}

def silkin():
    s = yeni("silkin", False, 60); t = s.t; z = s.k((0, 0), (.16, 0), (.42, 1), (.95, .85), (1.28, 0), (1.6, 0)); fr = 4.3; w = lambda gec: np.sin(2 * np.pi * fr * (t - .16 - gec)) * np.interp(t - gec, t, z); haz = s.k((0, 0), (.16, 1), (.4, .7), (1.0, .7), (1.3, 0), (1.6, 0))
    Y, X = govde(s, y=-.18 * haz, x=.03 * w(.05), z=.05 * haz, p=-4 * haz, r=2.2 * w(.10), yaw=0, agir=9); s.nefes(s.k((0, .3), (.2, .9), (1.1, .1), (1.35, .8), (1.6, .3))); omurga(s, (0, 1.2 * w(.09)), (-1 * haz, 2.0 * w(.07)), (-6 * haz, 4.5 * w(.05)), (-5 * haz, 6 * w(.03)), r=10 * w(.05), gec=0)
    s.ekle("bas", p=5 * haz + s.k((0, 0), (1.22, 0), (1.34, 7), (1.6, 0)), y=11 * w(.0), r=27 * w(.0)); ayaklar(s); s.kuyruk(y=-22 * w(.0), p=5 * haz, kalca_y=Y, f=(4.5, 3.2), z=.35); s.salla(Y, X, 1.0); s.ekle("gerdan", r=-20 * w(.09), y=8 * w(.09)); s.kollar(Y, ac=8 * w(.1), kiv=6 * haz)
    s.cene(s.yay(2.5 + 6 * z + 2.5 * np.abs(w(.08)), 7, .5)); s.ekle("cene", y=4 * w(.08), r=5 * w(.08)); s.burun(s.k((0, .2), (1.2, .2), (1.33, 1.2), (1.6, .2))); s.goz_kapak(np.maximum(s.k((0, .08), (.14, .08), (.24, 1), (1.12, 1), (1.24, -.05), (1.6, .08)), goz_kirp(s, 0, 1.42, uz=.16)))
    OLAY["silkin"] = {"silkelenme": [0.2, 1.2], "homurtu": 1.33}

def _don(ad, isr):
    s = yeni(ad, False, 40); t = s.t; D = 90 * isr; psi = D * yuzey((t - .10) / 1.18); g = lambda sn: np.interp(t + sn, t, psi); ic, dis = ("L", "R") if isr > 0 else ("R", "L"); A = [(ic, .08, .46, .52), (dis, .44, .88, 1.0), (ic, .84, 1.24, 1.0)]
    on = np.clip((g(.22) - psi), -34, 34); yuk = {"L": -1, "R": 1}  # kaldırılan ayağın karşısına yaslan
    x = s.k((0, 0), (.22, .17 * yuk[ic]), (.45, 0), (.66, .17 * yuk[dis]), (.88, 0), (1.04, .12 * yuk[ic]), (1.3, 0), (1.4, 0))
    Y, X = govde(s, y=-.10 * s.k((0, 0), (.3, 1), (1.1, 1), (1.4, 0)) + s.k((0, 0), (.46, 0), (.54, -.08), (.7, .02), (.88, 0), (.96, -.09), (1.12, 0), (1.24, 0), (1.31, -.05), (1.4, 0)), x=x, r=16 * x + 3 * isr * s.k((0, 0), (.6, -1), (1.3, 0), (1.4, 0)), yaw=on * .25, p=-2 * s.k((0, 0), (.6, 1), (1.4, 0)), agir=4.5)
    s.nefes(s.k((0, .3), (.7, .9), (1.4, .3))); omurga(s, (0, on * .22), (0, on * .26), (-3, on * .32), (-3, on * .32), r=-on * .15, gec=0); s.ekle("bas", y=on * .3, r=-on * .22, p=3)
    # ayaklar dünyada çivili: model psi kadar döndükçe tersine döner
    for yan in "LR":
        bz = np.array([DX[yan], 0, DZ[yan]]); aci = s.z.copy(); kal = s.z.copy(); hz = s.z.copy(); once = 0
        for (y_, a, b, o) in A:
            if y_ != yan: continue
            q = np.clip((t - a) / (b - a), 0, 1); aci = aci + (o - once) * D * yuzey(q); once = o; kal += .30 * (np.sin(np.pi * q ** .95) ** 1.6); hz += -32 * np.sin(np.pi * q ** .8) ** 2
        R_ = Ry((aci - psi) * RAD); ref = mv(R_, np.broadcast_to(bz, (s.n + 1, 3))); ref[:, 1] += kal; yn = DY[yan] + aci - psi; M, Rf, loc = ayak_kok(ref, yn, hz); s.bacak(yan, M, Rf, havada(loc, kal), 33 + 45 * kal, s.e["kalca"][1] * .5 + yn * .5, np.minimum(.9 * kal, .10))
    lag = psi - s.yay(psi, 1.0, .7); s.kuyruk(y=-np.clip(lag, -60, 60) * .9, p=4, kalca_y=Y, f=(2.6, 1.8), z=.6); s.salla(Y, X); s.kollar(Y, kiv=5); s.cene(3); s.burun(.3); s.goz_kapak(goz_kirp(s, .10, .14)); s.bakis(y=s.k((0, 0), (.1, 14 * isr), (.5, 6 * isr), (1.1, 0), (1.4, 0)))
    OLAY[ad] = {"adim": [{"t": b, "ayak": y_} for (y_, a, b, o) in A], "aciklama": "KOD modelin rotation.y'sini tam bu egriyle cevirsin (dogrusal ara deger), yoksa ayak kayar", "don": {"t": [round(x, 3) for x in t[::2]], "derece": [round(float(x), 2) for x in psi[::2]]}}
def don_sol(): _don("don_sol", 1)
def don_sag(): _don("don_sag", -1)


# ================= KEMİK OYUNU ve 3. tur =================
def kap():
    s = yeni("kap", False, 40, sure=0.9)
    z_ = s.k((0, 0), (.20, 1), (.34, 0), (.9, 0)); hava = s.k((0, 0), (.20, 0), (.46, 1), (.70, 0), (.9, 0)); in_ = s.k((0, 0), (.66, 0), (.74, 1), (.9, 0))
    Y, X = govde(s, y=-.50 * z_ + .90 * hava - .36 * in_, z=.20 * hava - .12 * z_, p=-7 * z_ + 14 * hava - 6 * in_, agir=6.0); s.nefes(.4 + .8 * hava)
    omurga(s, (-2 * z_ + 3 * hava, 0), (-4 * z_ + 5 * hava, 0), (-6 * z_ + 6 * hava, 0), (-4 * z_ + 4 * hava, 0), gec=.015)
    b = burun_yol(s, 0 * s.z, s.k((0, 4.80), (.20, 4.05), (.45, 6.30), (.58, 6.05), (.74, 4.45), (.9, 4.75)), s.k((0, 5.12), (.20, 4.85), (.45, 5.45), (.74, 5.20), (.9, 5.12)), 5.0, .75)
    s.bas_hedef(b, s.yay(s.k((0, 0), (.20, -8), (.40, 22), (.50, 12), (.74, -10), (.9, 0)), 7, .6), s.z.copy(), s.yay(s.k((0, 0), (.5, 0), (.62, 12), (.9, 0)), 4, .5))
    ayaklar(s, adim=[("L", .24, .72, DX["L"], DZ["L"] + .06, None, .50), ("R", .26, .74, DX["R"], DZ["R"] + .06, None, .58)])
    s.kuyruk(y=10 * in_, p=-8 * z_ + 28 * hava - 8 * in_, kalca_y=Y, f=(3.6, 2.4), z=.45); s.salla(Y, X, 1.2); s.kollar(Y, p=28 * hava - 14 * z_, ac=18 * hava, kiv=14 * hava)
    s.cene(s.yay(s.k((0, 3), (.2, 14), (.38, 36), (.46, 2), (.6, 1), (.9, 2)), 12, .7)); s.burun(.4 + .6 * hava); s.goz_kapak(s.k((0, .08), (.3, -.08), (.45, -.08), (.55, .9), (.68, .9), (.8, .05), (.9, .08))); s.bakis(p=10 * s.k((0, 0), (.3, 1), (.55, 0), (.9, 0)))
    OLAY["kap"] = {"sicra": .24, "agiz_kapa": .46, "in": .72, "adim": [{"t": .74, "ayak": "R", "guc": 1.2}]}

def kemir():
    s = yeni("kemir", True, 30, sure=2.0); s.lam = 8e-6; T_ = s.sure; t = s.t; c = lambda k, a=0: np.cos(2 * np.pi * (k * t / T_ - a))
    cig = np.abs(np.sin(2 * np.pi * 2 * t / T_ * 1.0 + .3)) ** 1.5   # 4 lokma
    Y, X = govde(s, y=-.95 + .04 * c(2), x=.05 * c(1), z=.45 + .05 * c(2, .25), p=-21 + 2 * c(2, .1), yaw=3 * c(1), r=2.5 * c(1, .2)); s.nefes(.5 + .4 * c(1, .4))
    omurga(s, (-7, 1.5 * c(1)), (-10, 2 * c(1)), (-8, 3 * c(1, .1)), (-2, 4 * c(1, .15)), gec=0)
    b = v3(.22 * c(1, .1), 1.45 + .10 * cig, 5.25 + .12 * c(4, .1), s.n + 1); s.bas_hedef(b, -18 + 6 * cig, 7 * c(1, .1), 17 * c(1, .28))
    ayaklar(s, aL=0, aR=-12, tau=35); s.kuyruk(y=30 * c(3, .2), p=32 + 4 * c(2), kalca_y=Y, f=(2.6, 1.8), z=.45, dagil=[.08, .12, .16, .2, .22, .22]); s.salla(Y, X)
    s.kollar(Y, p=26 + 10 * c(4, .1), kiv=22 + 14 * c(4, .35))
    s.cene(5 + 13 * cig); s.burun(.3 + .4 * cig); s.goz_kapak(.42 + .22 * np.clip(c(1, .5), 0, 1))   # keyiften gözler kısık
    OLAY["kemir"] = {"lokma": [0.19, 0.69, 1.19, 1.69], "agiz_yeri": [0, 1.0, 5.1]}

def salla():
    s = yeni("salla", False, 60, sure=1.2); t = s.t; g = s.k((0, 0), (.15, 1), (.9, .9), (1.2, 0)); w = lambda gec: np.sin(2 * np.pi * 2.6 * (t - gec)) * np.interp(t - gec, t, g)
    Y, X = govde(s, y=-.14 * g, x=.08 * w(.10), yaw=5 * w(.08), r=3 * w(.12), p=-3 * g, agir=8); s.nefes(.4 + .4 * g)
    omurga(s, (0, 3 * w(.08)), (0, 5 * w(.06)), (-2 * g, 9 * w(.03)), (-2 * g, 11 * w(.0)), r=8 * w(.04), gec=0)
    s.ekle("bas", p=-4 * g + 3 * np.abs(w(.02)), y=20 * w(.0), r=22 * w(-.04))
    ayaklar(s); s.kuyruk(y=-30 * w(.06), p=12 * g, kalca_y=Y, f=(3.6, 2.6), z=.4); s.salla(Y, X); s.ekle("gerdan", r=-16 * w(.09), y=8 * w(.09)); s.kollar(Y, ac=10 * w(.1), kiv=14 * g)
    s.cene(3 + 6 * g); s.burun(.3 + .3 * g); s.goz_kapak(.08 + .6 * g)
    OLAY["salla"] = {"salla": [0.1, 1.0]}

def kulak():
    s = yeni("kulak", False, 40, sure=1.0); irk = s.k((0, 0), (.08, -.35), (.24, 1), (.38, .85), (1.0, .88)); egik = s.k((0, 0), (.3, 0), (.55, 1), (1.0, 1))
    Y, X = govde(s, y=.14 * irk, z=-.14 * irk, p=5 * irk, agir=5.0); s.nefes(.3 + .9 * np.clip(irk, 0, 1))
    omurga(s, (2 * irk, 0), (4 * irk, 2 * egik), (8 * irk, 5 * egik), (6 * irk, 7 * egik), gec=.02)
    s.ekle("bas", p=s.yay(-12 * irk, 5, .5), y=s.yay(13 * egik, 3.5, .55), r=s.yay(19 * egik, 3.0, .5))
    ayaklar(s); s.kuyruk(p=24 * np.clip(irk, 0, 1), y=4 * egik, kalca_y=Y, f=(4.0, 2.8), z=.55); s.salla(Y, X); s.kollar(Y, p=14 * irk, ac=10 * irk, kiv=18 * irk)
    s.cene(s.k((0, 2.5), (.1, 2), (.22, 9), (.5, 1), (1.0, 1))); s.burun(.2 + .8 * np.clip(irk, 0, 1)); s.goz_kapak(s.k((0, .08), (.1, .5), (.2, -.08), (.62, -.08), (.68, 1), (.76, -.05), (1.0, -.05))); s.bakis(y=s.k((0, 0), (.3, 0), (.42, -12), (.7, 12), (1.0, 10)))
    OLAY["kulak"] = {"irkil": 0.2, "dur": 0.55, "aciklama": "son karede kal"}

def suz():
    s = yeni("suz", True, 30, sure=2.0); s.lam = 8e-6; T_ = s.sure; t = s.t; c = lambda k, a=0: np.cos(2 * np.pi * (k * t / T_ - a)); n = .5 - .5 * c(1)
    Y, X = govde(s, y=-.42 + .04 * n, z=.34, x=.08 * c(1, .25), p=-10, yaw=2 * c(1, .2), r=1.5 * c(1, .3)); s.nefes(n)
    omurga(s, (-3, 2 * c(1, .1)), (-5, 3 * c(1, .1)), (-8, 4 * c(1, .05)), (-3, 5 * c(1)), gec=0)
    b = v3(.34 * c(1, .02), 3.45 + .06 * c(2, .2), 5.95 + .08 * c(2, .5), s.n + 1); s.bas_hedef(b, -3 + 3 * c(2, .1), 11 * c(1), 12 * c(1, .22))
    ayaklar(s, aL=0, aR=-6); s.kuyruk(y=18 * c(1, .4), p=18 + 3 * c(2), kalca_y=Y, f=(1.3, .9), z=.55); s.salla(Y, X); s.kollar(Y, p=-6, kiv=12 + 4 * c(2))
    s.cene(2 + 1.5 * n); s.burun(.3 + .7 * darbe(s, [.35, .55], .06)); s.goz_kapak(np.maximum(goz_kirp(s, -.08, 1.35, uz=.2), -.08 + 0 * t)); s.bakis(y=-13 * c(1, .1))
    OLAY["suz"] = {"koklama": [.35, .55]}

def yuz():
    s = yeni("yuz", True, 30, sure=1.6); T_ = s.sure; t = s.t; c = lambda k, a=0: np.cos(2 * np.pi * (k * t / T_ - a))
    Y, X = govde(s, y=-.30 + .13 * c(2, .1), x=.07 * c(1, .2), z=.0, p=6 + 3 * c(2, .3), yaw=4 * c(1), r=5 * c(1, .15)); s.nefes(.6 + .4 * c(2, .5))
    omurga(s, (4, -2 * c(1, .1)), (6, -2 * c(1, .12)), (10 + 2 * c(2, .4), -3 * c(1, .15)), (8, -3 * c(1, .2)), gec=0); s.ekle("bas", p=-17 + 4 * c(2, .5), y=4 * c(1, .3), r=4 * c(1, .4))
    ayaklar(s, adim=[("L", .0, .75, DX["L"], DZ["L"] + .02, None, .55), ("R", .80, 1.55, DX["R"], DZ["R"] + .02, None, .55)])
    s.kuyruk(y=27 * c(1, .35), p=20 + 6 * c(2, .2), kalca_y=Y, f=(1.8, 1.3), z=.5); s.salla(Y, X)
    for yan, isr, f_ in (("L", 1, 0), ("R", -1, .5)):
        s.ekle("kol_" + yan, p=30 * c(2, f_), r=isr * (12 + 8 * c(2, f_ + .25))); s.ekle("onkol_" + yan, p=10 + 28 * c(2, f_ + .2)); s.ekle("el_" + yan, p=18 * c(2, f_ + .35))
    s.cene(7 + 4 * c(2, .45)); s.burun(.6 + .4 * c(2, .1)); s.goz_kapak(goz_kirp(s, -.04, .9)); s.bakis(p=8)
    OLAY["yuz"] = {"kulac": [0.0, 0.8]}

HEPSI = [f for n, f in list(globals().items()) if callable(f) and (n in SURE or n in ("sevgi_dur", "kap", "kemir", "salla", "kulak", "suz", "yuz"))]
if __name__ == "__main__":
    arg = [a for a in sys.argv[1:] if a[:2] != "--"]; istek = arg[0].split(",") if arg else None
    for f in HEPSI:
        if not istek or f.__name__ in istek:
            f(); s = KLIP[f.__name__]; print("%-10s %.2f sn  diz L %.0f-%.0f R %.0f-%.0f  ik %.3f" % (f.__name__, s.sure, s.diz["L"].min(), s.diz["L"].max(), s.diz["R"].min(), s.diz["R"].max(), getattr(s, "ik_hata", 0)), "kaldirma %.3f" % s.kaldir, *s.uyari)
    if not istek:
        dene = "--dene" in sys.argv   # yalnız atölyeye yaz (oyuna koymadan bak)
        glb_yaz(isk, KLIP, os.path.join(ATOLYE, "trex_klip.glb"), os.path.join(ATOLYE if dene else os.path.join(KOK, "model"), "trex_klip.js"))
        json.dump(OLAY, open(os.path.join(KOK, "iskelet", "trex_olay.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
