"""Feza'nın bütün klipleri -> model/feza_klip.js + iskelet/feza_olay.json.   python tools/feza_hareket/hareket.py [klip,klip]  (yalnız o klipleri rapor eder)"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motor import *
sys.stdout.reconfigure(encoding="utf-8")
KL = J["klipler"]; TAU = 2*math.pi
C = lambda p, k=1, f=0.: math.cos(TAU*k*(p-f))
def yum(a, b, x): t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t)
def ust(*ds):
    o = {}
    for d in ds: o.update(d)
    return o
def kar(a, b, w): return {k: (a.get(k, VARS[k])*(1-w) + b.get(k, VARS[k])*w) for k in set(a) | set(b)}
def iki(**k): return {t+a: v for t in "LR" for a, v in k.items()}

# --- kucak: yavru Feza'nın soluna yan dönük: sol kol göğsünün önünden dolanır, sağ kol kuyruk dibinin üstünden kalçasını tutar (göğüs dinlenme uzayı; x kendi yanına +)
KUCAK = dict(Riw=1, Rix=.020, Riy=.574, Riz=.236, Rex=.80, Rey=-.70, Rez=-.10, Rpw=1, Rpx=-.95, Rpy=-.22, Rpz=.10, Rgx=0, Rgy=.45, Rgz=-.9, Roy=-6, Rof=29,
             Liw=1, Lix=.172, Liy=.652, Liz=.240, Lex=.92, Ley=-.62, Lez=-.10, Lpw=1, Lpx=-.97, Lpy=-.05, Lpz=.16, Lgx=-.12, Lgy=.1, Lgz=-1, Loy=2, Lof=14)

# --- adım: L m/döngü, S basma oranı, zc ilk temas (dinlenme ayağına göre)
def adim(p, L, S, zc, sal, bas_a=16, kalk_a=50, x=0., gen=1., tut=None):
    """sal: [(u, y, pitch)] salınım anahtarları (u 0..1)"""
    o = {}
    for t, ps in (("L", p % 1), ("R", (p+.5) % 1)):
        if ps <= S:
            u = ps/S; fz = zc - L*ps; fy = 0; fp = -bas_a*(1-yum(0, .28, u)) if u < .5 else kalk_a*yum(.42, 1.12, u)/yum(.42, 1.12, 1.0)
            if tut is not None: fp = max(fp, tut)
        else:
            u = (ps-S)/(1-S); m = -L*(1-S)*gen; a, b = zc-L*S, zc
            fz = a*(2*u**3-3*u*u+1) + m*.55*(u**3-2*u*u+u) + b*(3*u*u-2*u**3) + m*.30*(u**3-u*u)
            us = [0]+[s[0] for s in sal]+[1]; fy = pchip(us, [0]+[s[1] for s in sal]+[0], u); fp = pchip(us, [kalk_a]+[s[2] for s in sal]+[-bas_a if tut is None else tut], u)
        o.update({t+"fz": fz, t+"fy": fy, t+"fp": fp, t+"fx": x})
    return o
# ---------------------------------------------------------------- DUR
def dur(t):
    p = t/3.2; A = Anahtar([(0, dict(ky=0, kp=-2, kr=2, hx=.006, hr=1.5, ny=0, gy=0)), (.55, dict(ky=-2, kp=-3, kr=2)), (.62, dict(tu=0)), (.95, dict(ky=26, kp=-9, kr=-8, hx=.012, hr=2.5, ny=10, gy=8, tu=1)), (1.45, dict(ky=28, kp=-6, kr=-10, ny=10, gy=8, tu=1)), (1.75, dict(tu=0)),
        (2.0, dict(ky=-22, kp=3, kr=8, hx=-.010, hr=-2, ny=-8, gy=-5)), (2.6, dict(ky=-20, kp=1, kr=9, ny=-8, gy=-5))], 3.2, dict(g=.10, n=.03))(t); tu = A.pop("tu")
    n = C(p, 2, .25); n2 = C(p, 2, .32)
    return ust(A, dict(hy=-.006+.003*n+.020*tu, bp=-3, gp=2-2.0*n, gr=-A["hr"]*.9, br=-A["hr"]*.4), iki(oy=2+2.4*n2+4*tu, fp=17*tu, fx=.012, fyaw=9, T=10, f=10, pr=10),
        dict(LS=2+3*C(p, 1, .4)-8*tu, RS=4+3*C(p, 1, .7)-6*tu, LA=19+1.6*n2+7*tu, RA=19+1.6*n2+7*tu, LE=26+4*C(p, 1, .45), RE=30+5*C(p, 1, .8)))
# ---------------------------------------------------------------- YÜRÜ (neşeli, yaylanan)
YUR = dict(L=1.6, S=.335, zc=.185)
def yuru(t, kucak=False):
    p = t/.8; m = YUR["S"]/2; b = -C(p, 2, m); k = .55 if kucak else 1
    o = adim(p, **YUR, sal=[(.18, .055, 72), (.45, .105, 48), (.75, .07, 0)], bas_a=20, kalk_a=52, x=-.012)
    o.update(hy=-.040+.026*b, hx=.014*C(p, 1, m), hz=.004*C(p, 2, .05), hp=6, hyw=-10*C(p, 1, 0)*k, hr=4.5*C(p, 1, m), bp=-2+1.5*C(p, 2, .1), by=5*C(p, 1, .01)*k, br=-3*C(p, 1, m),
        gp=-3-2*C(p, 2, .15), gy=11*C(p, 1, .02)*k, gr=-4*C(p, 1, m+.03), np=0, ny=-3*C(p, 1, .04)*k, nr=1.5*C(p, 1, m+.06), kp=-3+6*C(p, 2, m+.06), ky=-4*C(p, 1, .06)*k, kr=8*C(p, 1, m+.10))
    if kucak: o["nr"] += 4; o["kr"] = o["kr"]*.8+3; return ust(o, sars(p, m, .7))
    for s, f in (("L", .5), ("R", 0)):
        o.update({s+"S": 4+44*C(p, 1, f+.02), s+"A": 30+6*C(p, 2, m+.08), s+"E": 56+30*C(p, 1, f+.07), s+"T": 22, s+"f": 8+12*C(p, 1, f+.2), s+"oy": 4+3*C(p, 2, m+.5), s+"of": 6*C(p, 1, f), s+"pr": 2})
    return o
def sars(p, m, g=1):
    """kucak kolları + adım sarsıntısı: yavru göğüsle birlikte iner kalkar, kollar hafif gecikir"""
    o = dict(KUCAK); y = .010*g*C(p, 2, m+.10)
    o["Riy"] -= y; o["Liy"] -= y*.8; o["Loy"] += 3*g*C(p, 2, m+.05); o["Roy"] += 3*g*C(p, 2, m+.05); return o
# ---------------------------------------------------------------- KOŞ
KOS = dict(L=1.95, S=.265, zc=.165)
def kos(t, kucak=False):
    p = t/.52; m = KOS["S"]/2; b = -C(p, 2, m+.01); k = .5 if kucak else 1
    o = adim(p, **KOS, sal=[(.16, .10, 88), (.40, .185, 78), (.66, .14, 18), (.86, .055, -14)], bas_a=10, kalk_a=56, x=-.022)
    o.update(hy=-.052+.034*b, hx=.010*C(p, 1, m), hz=.0, hp=13 if not kucak else 7, hyw=-13*C(p, 1, .0)*k, hr=5*C(p, 1, m), bp=1+2*C(p, 2, .08), by=7*C(p, 1, .01)*k, br=-3.5*C(p, 1, m),
        gp=-2-3*C(p, 2, .14), gy=17*C(p, 1, .02)*k, gr=-5*C(p, 1, m+.03), np=-5, ny=-5*C(p, 1, .04)*k, nr=2*C(p, 1, m+.06), kp=-7+7.5*C(p, 2, m+.07), ky=-6*C(p, 1, .06)*k, kr=9*C(p, 1, m+.10))
    if kucak: o["nr"] += 4; o["kr"] = o["kr"]*.75+3; return ust(o, sars(p, m), dict(bp=-4+2*C(p, 2, .08)))
    for s, f in (("L", .5), ("R", 0)):
        o.update({s+"S": 2+54*C(p, 1, f+.01), s+"A": 34+7*C(p, 2, m+.08), s+"E": 84+20*C(p, 1, f+.06), s+"T": 26, s+"f": 14+12*C(p, 1, f+.2), s+"oy": 7+4*C(p, 2, m+.5), s+"of": 9*C(p, 1, f), s+"pr": -6})
    return o
def kos_arkaya(t, kucak=False):
    p = t/.52; m = KOS["S"]/2; o = kos(t, kucak); o.update(by=o["by"]*.6-13, gy=o["gy"]*.55-27, gp=o["gp"]-2, gr=o["gr"]+3, ny=-25+2*C(p, 1, .1), np=2, kp=2+5*C(p, 2, m+.07), ky=-42+4*C(p, 1, .15), kr=-6+5*C(p, 1, m+.1), nr=-4)
    if not kucak: o["RA"] += 10; o["LS"] += 10; o["RS"] -= 6
    return o
def dur_kucak(t):
    p = t/3.; n = C(p, 2, .2); sl = C(p, 1, .25)
    A = Anahtar([(0, dict(ky=6, kp=1, kr=4, ny=3, nr=4)), (.7, dict(ky=15, kp=5, kr=5, ny=5, nr=8)), (1.4, dict(ky=14, kp=4, kr=4, ny=5, nr=8)), (1.9, dict(ky=-14, kp=-4, kr=7, ny=-6, nr=3)), (2.5, dict(ky=-12, kp=-3, kr=6, ny=-6, nr=3))], 3., dict(n=.03))(t)
    o = ust(KUCAK, A, dict(hy=-.012-.004*C(p, 2, .0), hx=.014*sl, hr=3.2*sl, br=-1.6*sl, gr=-2.6*C(p, 1, .29), hz=.012, bp=-5, gp=-3-1.6*n, hyw=3*sl, gy=-2*sl), iki(fx=.016, fyaw=10))
    o["Loy"] += 2*n; o["Roy"] += 2*n; o["Liy"] += .006*C(p, 2, .45); return o
# ---------------------------------------------------------------- ZIPLA (kök yayını oyun kodu verir; klip yalnız çömelme/toplanma)
def zipla(t, kucak=False):
    f = lambda t: kos(t, kucak); gir = [(x, f(x)) for x in (0, .04, .08, .12)]; cik = [(x, f(.26+x-.6)) for x in (.6, .64, .68, .72, .75)]
    for i, (x, o) in enumerate(gir): w = [.0, .7, .8, 0][i]; o["hy"] -= .030*w; o["gp"] += 6*w
    for i, (x, o) in enumerate(cik): w = [.35, 1, .95, .45, 0][i]; o["hy"] -= .045*w; o["bp"] += 7*w; o["gp"] += 8*w; o["kp"] += 7*w
    u = [(.21, dict(hy=.012, hp=6, bp=-6, gp=-8, kp=-8, np=-6, hyw=-8, gy=8, kr=5, hr=3, Lfz=-.36, Lfy=.10, Lfp=82, Rfz=.14, Rfy=.24, Rfp=22)),
         (.34, dict(hy=.0, hp=12, bp=4, gp=0, kp=-6, np=-6, hyw=-4, gy=4, kr=-2, hr=0, Lfz=-.20, Lfy=.24, Lfp=74, Rfz=.21, Rfy=.27, Rfp=0)),
         (.48, dict(hy=-.005, hp=13, bp=5, gp=2, kp=2, hyw=8, gy=-8, kr=-5, hr=-3, Lfz=-.10, Lfy=.27, Lfp=66, Rfz=.22, Rfy=.12, Rfp=-14))]
    if not kucak:
        for (x, o), a in zip(u, [dict(LS=70, LA=62, LE=52, RS=8, RA=76, RE=46, Loy=16, Roy=16), dict(LS=62, LA=84, LE=36, RS=20, RA=92, RE=34, Loy=20, Roy=20), dict(LS=44, LA=78, LE=40, RS=20, RA=80, RE=44, Loy=12, Roy=12)]): o.update(a)
    else:
        for (x, o), y in zip(u, (-.012, .006, .012)): o.update(Riy=KUCAK["Riy"]+y, Liy=KUCAK["Liy"]+y, Loy=KUCAK["Loy"]+6, Roy=KUCAK["Roy"]+5)
    o = Anahtar(gir+u+cik)(t)
    if t > .6:  # yerde ayak kaymasın: bacaklar doğrudan koşudan
        e = f(.26+t-.6); o.update({k: e[k] for k in e if k[1:] in ("fz", "fy", "fp", "fx")})
    elif t < .12: e = f(t); o.update({k: e[k] for k in e if k[1:] in ("fz", "fy", "fp", "fx")})
    return o
KLIP = {"dur": dur, "yuru": yuru, "kos": kos, "kos_kucak": lambda t: kos(t, True), "kos_arkaya": kos_arkaya, "dur_kucak": dur_kucak, "yuru_kucak": lambda t: yuru(t, True), "zipla": zipla, "zipla_kucak": lambda t: zipla(t, True)}
EK = {"kos_arkaya_kucak": (.52, True, lambda t: kos_arkaya(t, True))}
FPS = {"kos": 60, "zipla": 60, "yuru": 45}
YOL = {"yuru": 1.6/.8, "yuru_kucak": 2., "kos": 3.75, "kos_kucak": 3.75, "kos_arkaya": 3.75, "kos_arkaya_kucak": 3.75}
YAY = {}
OLAY = {}
if os.path.exists(os.path.join(BUR, "sahne.py")): exec(open(os.path.join(BUR, "sahne.py"), encoding="utf-8").read())
exec(open(os.path.join(BUR, "tur3.py"), encoding="utf-8").read())
def rapor(ad, kr, sure, dongu):
    s = []; v = YOL.get(ad)
    for t in "LR":
        tas = max(k[3]["bacak"+t] for k in kr); bur = max(abs(k[3]["bur"+t]) for k in kr); bf = max(abs(k[3]["burf"+t]) for k in kr); kol = max(k[3]["kol"+t] for k in kr)
        en = min(min(p[1] for p in k[3]["taban"+t]) for k in kr); kay = 0
        if v:
            for a, b in zip(kr, kr[1:]):
                for i in (0, 1):
                    A, B = a[3]["taban"+t][i], b[3]["taban"+t][i]
                    if A[1] < .004 and B[1] < .004: kay = max(kay, abs((B[2]-A[2])/(b[0]-a[0]) + v))
        s.append(f"{t}: uzanma {tas*100:4.1f}cm kol {kol*100:4.1f}cm burulma {bur:4.0f}/{bf:4.0f} taban {en*100:5.1f}cm kayma {kay:4.2f}m/s")
    atl = (0, '')
    for a, b in zip(kr, kr[1:]):
        for n in SIRA: atl = max(atl, (2*math.degrees(math.acos(min(1, abs(float(a[1][n] @ b[1][n])))))/(b[0]-a[0]), n))
    print(f"{ad:<17}{sure:4.2f}sn {len(kr):3d} kare  en hızlı {atl[0]:5.0f} {atl[1]:8} | "+" | ".join(s))
def uret():
    cik = {}
    for ad, f in list(KLIP.items())+[(k, v[2]) for k, v in EK.items()]:
        sure, dongu = (KL[ad][0], KL[ad][1]) if ad in KL else EK[ad][:2]
        fps = next((v for k, v in FPS.items() if ad.startswith(k)), 30); cik[ad] = ornekle(f, sure, dongu, fps, YAY.get(ad)); rapor(ad, cik[ad], sure, dongu)
    return cik
if __name__ == "__main__":
    c = uret(); g = os.path.join(ATOLYE, "feza_klip.glb"); W = glb_klipler(c, g); print("MB", js_yaz(g, "feza_klip"), "eksik:", [k for k in KL if k not in c])
    olay_yaz(c, W)
