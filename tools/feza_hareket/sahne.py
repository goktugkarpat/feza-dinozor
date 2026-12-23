# hareket.py içinde exec edilir: oyunculuk klipleri ve olay dosyası
D0 = dur(0)
YER = [("bas", (0, 1.005, 0), .150), ("gogus", (0, .745, 0), .085), ("gogus", (0, .72, -.12), .035), ("bel", (0, .64, -.01), .09), ("kalca", (0, .53, -.012), .088)]
def en_alt(o):
    """gövde kürelerinin en alt noktası ve z'si"""
    Q, P, b = coz(o); l = []
    for n, c, r in YER: q = P[n]+qr(Q[n], V(*c)-BAS[n]); l.append((q[1]-r, q[2], n, V(*c)))
    for t in "LR": l += [(p[1], p[2], "ayak_"+t, None) for p in b["taban"+t]]
    return min(l, key=lambda x: x[0]), Q, P
def otur_hy(o):
    o = dict(o); o["hy"] = 0; return -en_alt(o)[0][0]
# ---------------------------------------------------------------- YUVARLAN: hapşırık arkadan iter, tek takla, poposunun üstüne oturur, kıkırdar
OTUR = ust(iki(legw=1, tS=82, tA=24, tE=22, tF=-8, fz=.18, fx=.06), dict(hy=-.438, hz=-.14, hp=-10, hyw=0, hr=0, bp=8, by=0, br=0, gp=8, gy=0, gr=0, np=0, ny=0, nr=0, kp=-8, ky=0, kr=6),
    iki(iw=1, ix=.045, iy=.625, iz=.165, ex=.9, ey=-.35, ez=-.2, pw=1, px=-.85, py=-.1, pz=.2, gx=-.1, gy=0, gz=-1, oy=2, of=4))
_yv = [(0, ust(D0, iki(legw=0, iw=0, pw=0, fz=0, fy=0, fp=0, tS=0, tE=0, tA=5, tF=0), dict(hz=0, hp=0, hyw=0, hr=0, br=0, gr=0, by=0, np=0, nr=0))),
    (.09, ust(iki(S=-25, A=70, E=35, T=0, oy=14, fp=0, legw=0), dict(hz=.075, hy=-.035, hp=10, bp=-16, gp=-18, np=-14, kp=-22, kr=5))),
    (.20, ust(iki(S=95, A=42, E=20, T=0, oy=10, fp=46, legw=.25, tS=45, tE=60, tA=10, tF=30, fz=0), dict(hz=.10, hy=-.10, hp=52, bp=8, gp=8, np=0, kp=-6, kr=-4))),
    (.32, ust(iki(S=120, A=32, E=35, legw=1, tS=70, tE=80, tA=12, tF=38, fp=60, iw=0), dict(hz=.03, hp=112, bp=32, gp=30, np=20, kp=32, kr=0))),
    (.44, ust(iki(S=80, A=36, E=80, tS=104, tE=118, tA=16, tF=30, iw=0), dict(hz=0, hp=182, bp=38, gp=34, np=22, kp=36))),
    (.58, ust(iki(S=62, A=38, E=95, tS=108, tE=122, tA=18, tF=20, iw=0, pw=0), dict(hz=-.06, hp=262, bp=36, gp=32, np=22, kp=32))),
    (.72, ust(iki(S=55, A=48, E=60, tS=88, tE=62, tA=24, tF=0, iw=0, pw=0), dict(hz=-.12, hp=344, bp=24, gp=22, np=12, kp=12))),
    (.80, ust(iki(S=62, A=62, E=30, tS=74, tE=20, tA=30, tF=-6, iw=0, pw=0, oy=9), dict(hz=-.14, hp=369, bp=10, gp=12, np=6, kp=12))),
    (.90, ust(iki(S=50, A=52, E=46, tS=98, tE=30, tA=27, tF=-14, iw=.15, pw=.2, oy=4), dict(hz=-.14, hp=338, bp=4, gp=0, np=-6, kp=-20, kr=-5)))]
_oturson = ust(OTUR, dict(hp=350)); _yv += [(1.03, ust(_oturson, dict(hp=345, kp=-17, kr=-8, np=-5))), (1.16, ust(_oturson, dict(hp=353, kp=-6, kr=3))), (1.3, _oturson)]
_YV = Anahtar(_yv)
def _yv_ham(t):
    o = _YV(t); w = yum(.92, 1.0, t)*(1-yum(1.2, 1.3, t)); d = math.sin(TAU*5.4*(t-.92))*w
    o["gp"] += 3.2*d; o["kp"] += 3*math.sin(TAU*5.4*(t-.95))*w; o["Loy"] += 5*d; o["Roy"] += 5*d
    for s in "LR": o[s+"iy"] += .004*d
    return o
_g = np.linspace(0, 1.3, 131); _hy = np.array([otur_hy(_yv_ham(t)) for t in _g]); _w = np.array([yum(.20, .34, t) for t in _g]); _hk = np.array([_yv_ham(t)["hy"] for t in _g])
_hop = np.array([.055*math.sin(math.pi*min(1, max(0, (t-.17)/.17))) + .022*math.sin(math.pi*min(1, max(0, (t-.80)/.12))) for t in _g]); _hyt = _hk*(1-_w)+_hy*_w+_hop
_kk = np.exp(-.5*(np.arange(-5, 6)/1.8)**2); _kk /= _kk.sum(); _hyt[5:-5] = np.convolve(_hyt, _kk, "valid"); OTUR_HY = float(_hyt[-1])
def yuvarlan(t): o = _yv_ham(t); o["hy"] = float(np.interp(t, _g, _hyt)); return o
def _yv_ilerle():
    """yere değen noktanın kaymaması için kökün ileri gitmesi gereken yol"""
    z = 0; l = [[0, 0]]
    for a, b in zip(_g, _g[1:]):
        (y, zz, n, c), Q, P = en_alt(yuvarlan(a)); d = 0
        if .30 < a < .86 and c is not None:
            Q2, P2, _ = coz(yuvarlan(b)); f = lambda Q, P: (P[n]+qr(Q[n], V(*c)-BAS[n]))[2]; w = 2*qm(Q2[n], qi(Q[n])); aci = w[0]*np.sign(w[3]); rr = [r_ for n_, c_, r_ in YER if n_ == n][0]; d = aci*rr-(f(Q2, P2)-f(Q, P))
        elif .14 < a <= .30: d = .022
        z += max(0, d); l.append([round(float(b), 3), z])
    return l
# ---------------------------------------------------------------- KALK
_son0 = ust(_oturson, dict(hp=-10, hy=OTUR_HY))
_KA = Anahtar([(0, _son0),
    (.14, ust(iki(iw=.35, pw=.3, S=30, A=40, E=30, T=0, tS=96, tE=70, tA=20, tF=-5, legw=.9, oy=6, fx=.03), dict(hp=12, bp=14, gp=12, np=0, kp=-6, kr=0, hy=OTUR_HY+.01, hz=-.15))),
    (.30, ust(iki(iw=0, pw=0, S=38, A=30, E=12, tS=112, tE=118, tA=16, tF=0, legw=.2, fz=.03, fp=0, oy=9), dict(hp=40, bp=20, gp=12, np=-6, kp=-22, hy=-.35, hz=-.13))),
    (.46, ust(iki(legw=0, S=-30, A=34, E=30, fz=0, fp=0, oy=4), dict(hp=40, bp=14, gp=8, np=-8, kp=-18, hy=-.19, hz=-.055))),
    (.63, ust(iki(S=28, A=52, E=62, fp=26, fz=0, oy=12, T=0), dict(hp=-3, bp=-8, gp=-8, np=-5, kp=-10, kr=-6, hy=.035, hz=.012))),
    (.75, ust(iki(S=12, A=30, E=40, fp=0, oy=0, T=8), dict(hp=4, bp=2, gp=5, np=2, kp=6, kr=-2, hy=-.035, hz=0))),
    (.9, ust(D0, iki(fz=0, fp=0, fx=.012, iw=0, legw=0, pw=0), dict(hz=0, hp=0, np=0)))])
def kalk(t): return _KA(t)
# ---------------------------------------------------------------- ŞAŞIR: çömel, sıçra, eller yanakta "vay!"
YANAK = iki(iw=1, ix=.122, iy=.850, iz=.118, ex=.75, ey=-.6, ez=.15, pw=1, px=-.12, py=1, pz=.12, gx=-1, gy=0, gz=-.25)
_SA = Anahtar([(0, ust(D0, iki(iw=0, pw=0, fz=0, fy=0, fp=0, ix=.15, iy=.8, iz=.15), dict(hz=0, hp=0, np=0))),
    (.10, ust(iki(S=12, A=16, E=55, iw=0, fy=0, fp=0, oy=2, fx=.012), dict(hy=-.075, hp=12, bp=8, gp=8, np=4, kp=12, hz=.0, kr=0, ky=0, hx=0, hr=0, gr=0, br=0))),
    (.24, ust(iki(S=35, A=98, E=58, T=-35, iw=0, pw=0, fy=.075, fp=38, oy=22, fx=.045, fz=.01), dict(hy=.10, hp=-6, bp=-8, gp=-9, np=-8, kp=-14, hz=-.02))),
    (.38, ust(iki(S=45, A=88, E=80, T=-30, iw=.1, pw=.1, fy=0, fp=8, oy=16, fx=.06, fz=-.03), dict(hy=-.03, hp=-4, bp=-6, gp=-6, np=-4, kp=-4, hz=-.045))),
    (.47, ust(iki(iw=.6, pw=.6, fy=0, fp=0, oy=8, fx=.06, fz=-.03), dict(hy=-.075, hp=4, bp=3, gp=5, np=2, kp=7, hz=-.05, kr=0))),
    (.62, ust(YANAK, iki(oy=15, S=60, A=50, E=110, fp=0), dict(hy=-.02, hp=-3, bp=-5, gp=-6, np=-4, kp=-5, hz=-.045, kr=7, ky=-4))),
    (.85, ust(YANAK, iki(oy=11), dict(hy=-.03, hp=-2, bp=-3, gp=-4, kp=-3, kr=-6, ky=4, hz=-.045))),
    (1.05, ust(YANAK, iki(oy=12, iw=1, pw=1, fx=.06, fz=-.03), dict(hy=-.024, hp=-2, kr=5, kp=-4, ky=0, hz=-.04))),
    (1.22, ust(iki(iw=.35, pw=.3, S=30, A=34, E=70, T=0, oy=5), dict(hy=-.035, hp=1, bp=0, gp=1, kr=2))),
    (1.4, ust(D0, iki(iw=0, pw=0, fz=0, fp=0, fy=0), dict(hz=0, hp=0, np=0)))])
def sasir(t, kucak=False):
    o = _SA(t); w = yum(.42, .5, t)*(1-yum(1.0, 1.2, t)); o["gr"] += 1.4*w*math.sin(TAU*4.5*t); o["hyw"] = 2*w*math.sin(TAU*4.5*t+1)
    a = min(1, max(0, (t-1.12)/.12)); b = min(1, max(0, (t-1.25)/.12))  # sonda iki küçük ayak düzeltme adımı
    if t > .5:
        for s, u in (("L", a), ("R", b)): e = yum(0, 1, u); o[s+"fx"] = .06*(1-e)+.012*e; o[s+"fz"] = -.03*(1-e); o[s+"fy"] = .035*math.sin(math.pi*u); o[s+"fp"] = 22*math.sin(math.pi*u)
    if kucak:
        o.update(KUCAK); o["nr"] = 4; z = yum(.05, .3, t)*(1-yum(1.05, 1.35, t)); o["Loy"] += 10*z; o["Roy"] += 10*z; o["Liz"] -= .012*z; o["Riz"] -= .008*z
        e = max(yum(1.05, 1.4, t), 1-yum(0, .10, t)); h = dur_kucak(0); o.update({k: o.get(k, VARS[k])*(1-e)+h[k]*e for k in h if k[1:] not in ("fz", "fy", "fp")})
    else: basa_bagla(o, (.118, .880, .058), (-.118, .880, .058), (-.14, 1, .12), (-1, -.05, -.15))
    return o
# ---------------------------------------------------------------- SEVİN: hop hop, büyük zıp, popo dansı
_SY = Anahtar([(0, dict(y=0)), (.25, dict(y=1)), (.5, dict(y=0)), (.75, dict(y=-1)), (1., dict(y=0)), (1.25, dict(y=0)), (1.5, dict(y=0))], 2.)
_SK = Anahtar([(0, dict(S=112, A=36, E=92, d=0)), (.20, dict(S=158, A=26, E=30, d=1)), (.36, dict(S=150, A=34, E=46)), (.5, dict(S=112, A=36, E=92, d=0)), (.70, dict(S=158, A=26, E=30, d=1)), (.86, dict(S=150, A=34, E=46)),
        (1.02, dict(S=60, A=34, E=70, d=0)), (1.20, dict(S=150, A=58, E=10, d=1)), (1.36, dict(S=132, A=72, E=16)), (1.52, dict(S=74, A=48, E=96, d=0)), (1.70, dict(S=70, A=46, E=104)), (1.86, dict(S=84, A=42, E=104)), (2., dict(S=112, A=36, E=92))], 2.)
# çömelme derinliği: yere basarken pozitif
_SC = Anahtar([(0, dict(c=.055)), (.10, dict(c=.0)), (.40, dict(c=.0)), (.50, dict(c=.06)), (.60, dict(c=0)), (.90, dict(c=0)), (1.0, dict(c=.095)), (1.10, dict(c=0)), (1.40, dict(c=0)), (1.51, dict(c=.085)), (1.64, dict(c=.018)), (1.72, dict(c=.036)), (1.80, dict(c=.018)), (1.90, dict(c=.03))], 2.)
def sevin(t):
    y = hv = 0; buy = 1.05 < t < 1.45
    for a, h in ((.10, .115), (.60, .115), (1.10, .175)):
        if a < t < a+.30: f = (t-a)/.30; y = h*4*f*(1-f); hv = math.sin(math.pi*f)
    com = _SC(t)["c"]; w3 = yum(1.45, 1.62, t)*(1-yum(1.88, 2.0, t)); dans = math.sin(TAU*3.3*(t-1.5))*w3; yn = _SY(t)["y"]; kol = _SK(t)
    o = dict(hy=y-com-.004, hp=6*com/.06-4*hv, bp=5*com/.06-5*hv, gp=6*com/.06-7*hv, np=-3*hv, kp=8*com/.06-13*hv+3, kr=11*yn+7*dans, hr=5*yn+7*dans, hx=.012*yn+.022*dans, br=-4*dans, gr=-4*yn-6*dans, hyw=9*yn+6*math.sin(TAU*3.3*(t-1.42))*w3, gy=-4*yn, ky=-6*yn)
    for s, sg in (("L", 1), ("R", -1)):
        oz = max(0, -sg*yn)  # bir bacak geriye daha çok kalkar
        o.update({s+"S": kol["S"]-10*sg*yn+9*sg*dans, s+"A": kol["A"], s+"E": kol["E"]+22*sg*yn*(.4+.6*kol["d"])+14*sg*dans, s+"T": 12, s+"oy": 12+8*hv, s+"f": 5, s+"fyaw": 10, s+"fx": .022+hv*(.085 if buy else .006)})
        o.update({s+"fy": y+(.06*hv if buy else .035*hv+.10*hv*oz), s+"fz": (-.03 if buy else -.03-.13*oz)*hv, s+"fp": (40 if buy else 34+44*oz)*hv + 30*max(0, sg*dans)})
    return o
# ---------------------------------------------------------------- EĞİL (saklan, nefesini tut)
_EG = Anahtar([(0, dict(ky=0, kp=-34, kr=0, hy=-.235, ny=0)), (.45, dict(ky=20, kp=-39, kr=-5, hy=-.215, ny=9)), (.85, dict(ky=17, kp=-37, kr=-6, hy=-.22, ny=8)), (1.15, dict(ky=-19, kp=-35, kr=5, hy=-.228, ny=-8)), (1.55, dict(ky=-16, kp=-32, kr=4, hy=-.24, ny=-7))], 2., dict(n=.03))
def basa_bagla(o, sol, sag, parmak, avuc, w=1):
    """el hedeflerini baş kemiğine bağlar (dinlenme koordinatında verilir; yönler x aynalı)"""
    Q, P, _ = coz(o); g = lambda v: BAS["gogus"]+qr(qi(Q["gogus"]), P["bas"]+qr(Q["bas"], V(*v)-BAS["bas"])-P["gogus"]); G = lambda v: qr(qm(qi(Q["gogus"]), Q["bas"]), V(*v))
    for s, sg, v in (("L", 1, sol), ("R", -1, sag)):
        h = g(v); a = G((parmak[0]*sg, *parmak[1:])); b = G((avuc[0]*sg, *avuc[1:])); o.update({s+"ix": sg*h[0], s+"iy": h[1], s+"iz": h[2], s+"px": sg*a[0], s+"py": a[1], s+"pz": a[2], s+"gx": sg*b[0], s+"gy": b[1], s+"gz": b[2]})
    return o
def egil(t, kucak=False):
    p = t/2.
    o = ust(_EG(t), dict(hp=34, bp=16, gp=14+.4*math.sin(TAU*7*p), np=-8, hz=-.055, hx=.006*C(p, 1, .3), hr=1.5*C(p, 1, .3), Lfz=.085, Lfx=.02, Lfyaw=8, Rfz=-.115, Rfx=.02, Rfp=38, Rfyaw=6, Lkw=16, Rkw=14), iki(oy=17+1.5*C(p, 2, .3), of=12))
    if kucak: o.update({k: v for k, v in KUCAK.items() if k[1:] not in ("oy", "of")}); o["hp"] -= 16; o["gp"] -= 6; o["bp"] -= 9; o["kp"] += 25; o["hz"] += .015; o["nr"] = 5; o["kr"] += 3; o.update(Loy=11, Roy=0, Rof=KUCAK["Rof"], Lof=KUCAK["Lof"]); return o
    # iki el ağzın önünde (baş kemiğini izler)
    o.update(iki(iw=1, ex=.75, ey=-.65, ez=0, pw=1)); return basa_bagla(o, (.066, .868, .165), (-.066, .860, .180), (-.62, .75, .12), (-.25, 0, -1))
# ---------------------------------------------------------------- EĞİL-YÜRÜ (parmak ucunda sinsi) 0.95 m/döngü
SIN = dict(L=.95, S=.52, zc=.225)
def egil_yuru(t, kucak=False):
    p = t/.9; m = SIN["S"]/2; o = adim(p, **SIN, sal=[(.22, .085, 62), (.52, .125, 42), (.80, .075, 26)], kalk_a=54, tut=24, x=-.005, gen=.55)
    o.update(hy=-.125-.022*C(p, 2, m-.03), hx=.018*C(p, 1, m), hz=-.02, hp=22, hyw=-9*C(p, 1, 0), hr=4*C(p, 1, m), bp=12, by=4*C(p, 1, .02), br=-2.5*C(p, 1, m), gp=12+2*C(p, 2, m), gy=6*C(p, 1, .03), gr=-3*C(p, 1, m+.03),
        np=-10, kp=-28+5*C(p, 2, m+.07), kr=7*C(p, 1, m+.08), ky=13*C(p, 1, .30), ny=5*C(p, 1, .28))
    if kucak: o = ust(o, sars(p, m, .6)); o["hp"] -= 5; o["gp"] -= 7; o["bp"] -= 6; o["kp"] += 14; o["nr"] = 5; o["kr"] += 3; o["Loy"] += 7; o["Roy"] += 7; return o
    for s, f in (("L", .5), ("R", 0)): o.update({s+"S": 44+13*C(p, 1, f), s+"A": 20, s+"E": 100+8*C(p, 2, m+.1), s+"T": 6, s+"pr": 80, s+"f": 52+12*C(p, 2, m+.12), s+"oy": 17+3*C(p, 2, m), s+"of": 8})
    return o
# ---------------------------------------------------------------- EMEKLE (kütüğün içinde iki büklüm) 1.05 m/döngü
EMK = dict(L=1.05, S=.47, zc=.25)
def emekle(t, kucak=False):
    p = t/.9; m = EMK["S"]/2; o = adim(p, **EMK, sal=[(.25, .05, 58), (.55, .062, 32), (.82, .035, -4)], kalk_a=54, bas_a=10, x=.018, gen=.6)
    o.update(iki(fyaw=10, kw=22)); o.update(hy=-.165-.016*C(p, 2, m-.02), hx=.026*C(p, 1, m), hz=-.075, hp=46, hyw=-10*C(p, 1, 0), hr=6*C(p, 1, m), bp=20, by=4*C(p, 1, .02), br=-3*C(p, 1, m), gp=10+2*C(p, 2, m), gy=7*C(p, 1, .03), gr=-4*C(p, 1, m+.03),
        np=-22, kp=-40+4*C(p, 2, m+.07), kr=7*C(p, 1, m+.08), ky=9*C(p, 1, .35))
    if kucak: o = ust(o, sars(p, m, .6)); o["hp"] -= 13; o["bp"] -= 8; o["gp"] -= 6; o["kp"] += 22; o["nr"] = 5; o["kr"] += 3; o["Loy"] += 4; o["hz"] += .02; return o
    for s, f in (("L", .5), ("R", 0)): o.update({s+"S": 74+24*C(p, 1, f), s+"A": 26, s+"E": 42-16*C(p, 1, f+.05), s+"T": 4, s+"pr": 60, s+"f": -22-14*C(p, 1, f+.1), s+"oy": 8+5*C(p, 1, f), s+"of": 9*C(p, 1, f)})
    return o
# ---------------------------------------------------------------- KAY (kaydırak; kök = poponun altı)
def kay(t, kucak=False):
    p = t/1.2; sal = C(p, 1, 0); b = C(p, 3, .1)
    o = dict(hy=-.440+.006*(1+b), hz=0, hp=-20+2.5*C(p, 2, .1), hr=5*sal, hyw=4*C(p, 1, .2), bp=6, br=-2*C(p, 1, .06), gp=6+2*C(p, 3, .2), gr=-8*C(p, 1, .10), np=-2, kp=-6+5*C(p, 3, .25), kr=11*C(p, 1, .18), ky=9*C(p, 1, .35))
    for s, sg, f in (("L", 1, 0), ("R", -1, .5)):
        o.update({s+"legw": 1, s+"tS": 88+7*C(p, 2, f*.5+.1)+5*sg*C(p, 1, .1), s+"tA": 15+3*C(p, 1, .3), s+"tE": 20+14*C(p, 2, f*.5), s+"tF": -18+10*C(p, 2, f*.5+.2)})
        if not kucak: o.update({s+"S": 148+12*C(p, 2, f*.5+.15)+10*sg*C(p, 1, .15), s+"A": 40+9*C(p, 1, .25+f), s+"E": 24+16*C(p, 2, f*.5+.25), s+"T": 0, s+"oy": 16+4*b, s+"f": 10*C(p, 3, f*.33+.2)})
    if kucak: o = ust(o, KUCAK); o["Loy"] += 4+3*b; o["Roy"] += 4+3*b; o["gp"] -= 2; o["hp"] += 4
    return o
# ---------------------------------------------------------------- UZAN: çök, iki elle al, kucakla
# KK/KD oyundaki gerçek yer: src/oyuncu.js KON + src/yavru.js B.yan (Feza'nın soluna yan dönük); orası değişirse burayı da değiştir
YERDE = V(0, 0, .32); KK = V(.065, -.34, .155); D180 = V(0, 1, 0, 0); KD = qm(D180, qa(Y, -math.degrees(1.62))); _dk = dur_kucak(0)
_UZ = Anahtar([(0, ust(D0, iki(fp=0, kw=0), dict(hz=0, hp=0, np=0, Lfz=0))),
    (.13, dict(hy=.004, hp=-3, bp=-4, gp=-4, kp=9, np=2, hz=0, Lfz=0, Rfp=0, Lfp=0)),
    (.48, dict(hy=-.215, hp=20, bp=5, gp=12, np=2, kp=6, kr=6, ky=0, hz=-.05, hx=0, hr=0, gr=0, br=0, Lfz=-.17, Lfp=52, Lkw=6, Rkw=14)),
    (.72, dict(hy=-.222, hp=24, bp=6, gp=25, np=0, kp=-14, kr=-7, hz=-.035)), (.92, dict(hy=-.232, hp=27, bp=6, gp=29.5, np=0, kp=-12, kr=6, hz=-.032, Lfz=-.17, Lfp=52)),
    (1.12, dict(hy=-.185, hp=18, bp=4, gp=12, np=0, kp=6, kr=9, hz=-.045, Lfz=-.17, Lfp=50)), (1.36, dict(hy=-.09, hp=12, bp=0, gp=0, np=0, kp=10, kr=11, ky=6, hz=0, Lfz=-.15, Lfp=40, Rfp=0)),
    (1.58, dict(hy=.004, hp=-3, bp=-9, gp=-8, np=0, kp=4, kr=3, ky=14, hz=.02, Lfz=-.03, Lfp=16)), (1.8, ust({k: v for k, v in _dk.items() if k not in KUCAK}, iki(fp=0, fx=.016, kw=0), dict(hp=0, np=0, Lfz=0)))])
def _tepe(a, b, t): return math.sin(math.pi*min(1, max(0, (t-a)/(b-a))))
def _uz_govde(t):
    o = _UZ(t); o["Lfy"] = .035*_tepe(.16, .42, t)+.045*_tepe(1.34, 1.62, t)
    o["Rfz"] = .075*yum(.10, .30, t)*(1-yum(1.56, 1.76, t)); o["Rfy"] = .03*_tepe(.10, .30, t)+.025*_tepe(1.56, 1.76, t); return o
def uzan_yavru(t, Q=None, P=None):
    if Q is None: Q, P, _ = coz(_uz_govde(t))
    k = P["gogus"]+qr(Q["gogus"], KK); q = qm(Q["gogus"], D180); w = yum(.90, 1.52, t); yan = 1.62*(1-math.exp(-6*max(0, t-1.35))); y = YERDE+(k-YERDE)*w+V(0, 0, .05)*math.sin(math.pi*w); return y, qm(birim(D180*(1-w)+(q if q @ D180 > 0 else -q)*w), qa(Y, -math.degrees(yan))), w
def uzan(t):
    o = _uz_govde(t); Q, P, _ = coz(o); y, q, w = uzan_yavru(t, Q, P); wk = yum(1.18, 1.62, t); ac = 1-yum(.66, .88, t); yakl = yum(.12, .60, t)
    for s, sg in (("L", 1), ("R", -1)):
        h = y + V(sg*(.088+.085*ac), .262-.02*ac+.05*(1-yakl), -.030-.02*ac); hk = P["gogus"]+qr(Q["gogus"], V(sg*KUCAK[s+"ix"], KUCAK[s+"iy"], KUCAK[s+"iz"])-BAS["gogus"]); h = h+(hk-h)*wk; g = BAS["gogus"]+qr(qi(Q["gogus"]), h-P["gogus"])
        o.update({s+"iw": yakl, s+"ix": sg*g[0], s+"iy": g[1], s+"iz": g[2]})
        pr = dict(ex=.9, ey=-.2, ez=-.25, px=-.22, py=-.12, pz=1, gx=-1, gy=.05, gz=-.05); o.update({s+k: v*(1-wk)+KUCAK[s+k]*wk for k, v in pr.items()}); o[s+"pw"] = yakl
        o[s+"oy"] = o.get(s+"oy", 2)*(1-yakl)+yakl*(6*(1-wk)+wk*_dk[s+"oy"]); o[s+"of"] = yakl*(14*(1-wk)+wk*_dk[s+"of"])
    return o
# ---------------------------------------------------------------- EL SALLA (sağ el, parmak uçlarında)
def el_salla(t):
    p = t/2.; k = C(p, 3, 0); b = C(p, 3, .12)
    return ust(iki(fx=.014, fyaw=9), dict(hy=.004+.012*b, hx=.012*C(p, 1, .1), hr=2.5*C(p, 1, .1), bp=-4, gp=-3, br=2, gr=5+2.5*C(p, 3, .06), kr=9+4*C(p, 3, .10), kp=-5+2*b, ky=-6+3*C(p, 1, .3), Lfp=10+10*b, Rfp=10+10*b,
        RS=14, RA=112+5*k, RE=48+27*C(p, 3, .02), RT=-82, Rd=0, Rf=16*C(p, 3, .12), Roy=20+2*k, Rpr=0, LS=-8+6*C(p, 1, .4), LA=30+4*b, LE=34+6*b, LT=5, Loy=2, Lf=-18, Lpr=20))
# ---------------------------------------------------------------- OKŞA (sağ el dev burnun üstünde, yavaş ve yumuşak)
BURUN = [-.07, .885, .445]
def oksa(t):
    p = t/3.; u = C(p, 2, .0); u2 = C(p, 2, .06); n = C(p, 1, .3)
    o = dict(hy=.004+.004*u2, hz=.065, hx=-.008, hp=11+1.2*u2, bp=6, gp=6+1.5*u2, by=4, gy=9+2*C(p, 2, .1), hyw=4, np=-6, kp=-15-4*u2, kr=11+3.5*n, ky=-12+2*n, gr=2+1.2*C(p, 2, .1), Lfz=.075, Rfz=-.075, Lfp=0, Rfp=30+4*u2, Rfyaw=8, Lfyaw=6, Lfx=.01, Rfx=.012,
        Rew=1, Rax=.085-.014*C(p, 2, .25), Ray=.812+.042*u, Raz=.402-.006*(1-u)*.5, Rpw=1, Roy=9+3*u, Rof=14, RS=70, RA=20, RE=40,
        Liw=1, Lix=.045, Liy=.715, Liz=.135, Lex=.85, Ley=-.5, Lez=.05, Lpw=1, Lpx=-.8, Lpy=.5, Lpz=.05, Lgx=0, Lgy=0, Lgz=-1, Loy=5+1.5*u2, Lof=4)
    Q, P, _ = coz(o); g = qi(Q["gogus"]); a = qr(g, V(.12, .95, .10+.12*u2)); b = qr(g, V(0, -.08, 1.)); o.update(Rpx=-a[0], Rpy=a[1], Rpz=a[2], Rgx=-b[0], Rgy=b[1], Rgz=b[2]); return o
KLIP.update(egil=egil, egil_yuru=egil_yuru, emekle=emekle, kay=kay, yuvarlan=yuvarlan, kalk=kalk, sasir=sasir, sevin=sevin, uzan=uzan, el_salla=el_salla, oksa=oksa); KLIP = {k: KLIP[k] for k in KL}
_k = lambda f: (lambda t: f(t, True))
EK.update(egil_kucak=(2., True, _k(egil)), egil_yuru_kucak=(.9, True, _k(egil_yuru)), emekle_kucak=(.9, True, _k(emekle)), kay_kucak=(1.2, True, _k(kay)), sasir_kucak=(1.4, False, _k(sasir)))
FPS.update(yuvarlan=45, sevin=45, sasir=45, kalk=40, uzan=40, el_salla=40, egil_yuru=40, emekle=40)
YOL.update(egil_yuru=.95/.9, egil_yuru_kucak=.95/.9, emekle=1.05/.9, emekle_kucak=1.05/.9)
def olay_yaz(c, W):
    r = lambda l, n=4: [round(float(x), n) for x in l]; Wg = W["gogus"][0]; kl = {}
    for ad, kr in c.items():
        sure, dongu = (KL[ad][0], KL[ad][1]) if ad in KL else EK[ad][:2]; kl[ad] = dict(sure=sure, dongu=dongu)
        if ad in YOL: S = next(v for k, v in dict(yuru=YUR, kos=KOS, egil=SIN, emek=EMK).items() if ad.startswith(k))["S"]; kl[ad].update(yol_m=round(YOL[ad]*sure, 3), dogal_hiz=round(YOL[ad], 3), ayak_basma=dict(L=0.0, R=0.5), ayak_kalkis=dict(L=S, R=round((S+.5) % 1, 3)))
    for a in ("zipla", "zipla_kucak"):
        kl[a].update(kalkis=.12, konma=.60, kalkis_ayak="L", konma_ayak="R", kok_yukselir="oyun kodu", onerilen_yukseklik=.42, giris=dict(klip="kos", faz=0.0), cikis=dict(klip="kos", faz=round((.26+.15)/.52, 3)))
        kl[a]["onizle_yol"] = [[round(float(t), 3), round(3.75*t, 3), round(4*.42*(u*(1-u)), 3)] for t in np.linspace(0, .75, 31) for u in [float(min(1, max(0, (t-.12)/.48)))]]
    il = _yv_ilerle(); kl["yuvarlan"].update(yerden_kesilme=.22, yere_oturma=.78, kikirdama=[.92, 1.3], ilerleme=[[a, round(float(b), 3)] for a, b in il[::5]], onizle_yol=[[a, round(float(b), 3), 0] for a, b in il[::5]], _="ilerleme: [sn, metre] kökün ileri gitmesi gereken yol (yerde kaymaması için)")
    kl["kalk"].update(ayak_basma=.30, dogrulma=.63); kl["sasir"].update(sicrama=.14, konma=.36, eller_yanakta=[.62, 1.05]); kl["sevin"].update(konma=[.40, .90, 1.40], kalkis=[.10, .60, 1.10])
    yy = [[round(float(t), 3)]+r(uzan_yavru(t)[0])+r(uzan_yavru(t)[1]) for t in np.linspace(.9, 1.8, 28)]
    kl["uzan"].update(alma=.90, kucakta=1.52, yavru_yerde=r(YERDE), yavru_yerde_donus=r(D180), yavru_yol=[[0]+r(YERDE)+r(D180)]+yy, sonra="dur_kucak", _="yavru_yol: [sn, x,y,z, qx,qy,qz,qw] Feza'nın KÖK uzayında; 1.52'den sonra kucak bağıyla aynı")
    kl["oksa"].update(burun=BURUN, burun_yonu=[0, 0, -1], _="burun: okşanan yüzey noktası, Feza kök uzayında; T. rex burnunun ön-üst yüzeyi buraya gelsin"); kl["kay"].update(_="kök = poponun altındaki zemin; eğim için kökü öne yatır")
    json.dump(dict(_="feza_hareket üretir (tools/feza_hareket). three eksenleri, metre, saniye; faz 0..1. Ayak basma fazı: SOL 0.00, SAĞ 0.50. Adım hızı: mixer hızı = gerçek hız / dogal_hiz.",
        kucak=dict(bagla="gogus", konum=r(qr(qi(Wg), KK)), donus=r(qm(qi(Wg), KD)), _="yavrunun kök düğümü gogus kemiğinin çocuğu; oyundaki yerin aynısı (oyuncu.js KON, yavru.js B.yan 1.62): Feza'nın soluna yan dönük"), klipler=kl), open(os.path.join(KOK, "iskelet", "feza_olay.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def _uz_denet():
    m = []
    for t in np.linspace(.6, 1.8, 40):
        Q, P, _ = coz(_uz_govde(t)); y, q, w = uzan_yavru(t, Q, P); b = P["bas"]+qr(Q["bas"], V(0, 1.005, 0)-BAS["bas"]); c = y+qr(q, V(0, .355, .14))*(1-w)+(P["gogus"]+qr(Q["gogus"], V(.15, .83, .165)-BAS["gogus"]))*w if w < 1 else P["gogus"]+qr(Q["gogus"], V(.15, .83, .165)-BAS["gogus"])
        if w < 1: c = (y+qr(q, V(0, .355, .14)))*(1-w)+(P["gogus"]+qr(Q["gogus"], V(.15, .83, .165)-BAS["gogus"]))*w
        m.append((round(float(np.linalg.norm(b-c)), 3), round(float(t), 2)))
    print("uzan baş-baş en yakın:", sorted(m)[:3])
_uz_denet(); print('uzan kol eksiği (0.85-1.3):', max((round(100*float(max(b['kolL'], b['kolR'])), 1), round(float(t), 2)) for t in np.linspace(.85, 1.3, 20) for b in [coz(uzan(t))[2]]))
