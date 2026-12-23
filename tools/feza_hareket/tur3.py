# hareket.py içinde exec edilir (sahne.py'den sonra): 3. tur klipleri (heykel, binme, kayma, kemik atma, kükreme, iz, gıdık, geri bakış)
def _S(a, b, t): return yum(a, b, t)
def _w(p, k, f=0.): return math.sin(TAU*k*(p-f))
AYAKTA = dict(hx=0, hz=0, hp=0, hyw=0, hr=0, bp=0, br=0, by=0, gr=0, gy=0, gp=0, np=0, ny=0, nr=0, ky=0, kr=0, kp=0)
def _koru(o, sol=True, sag=False):
    """kucak sürümü: verilen taraflarda kollar yavruyu tutar"""
    for s, v in (("L", sol), ("R", sag)):
        if v: o.update({k: x for k, x in KUCAK.items() if k[0] == s})
    return o
# ---- koşu: daha canlı kollar, daha çok sekme (uzaktan okunsun)
_kos0 = kos
def kos_canli(t, kucak=False):
    p = t/.52; m = KOS["S"]/2; o = _kos0(t, kucak); b = -C(p, 2, m+.01)
    o["hy"] += .012*b; o["hp"] += 2.0; o["kp"] -= 2.0; o["gp"] += 1.5*C(p, 2, m+.2); o["gy"] *= 1.15; o["hr"] *= 1.3; o["kr"] *= 1.2
    if not kucak:
        for s, f in (("L", .5), ("R", 0)):
            o[s+"S"] += 16*C(p, 1, f+.01); o[s+"f"] += 8*C(p, 1, f+.3); o[s+"A"] += 8; o[s+"E"] += 6*C(p, 1, f+.1)
    return o
kos = kos_canli
# ---- kucakta koşu: sağ kol serbest sallanır (yavru sol kolda), dizler yüksek, ayaklar iki yana açık, saç hoplar
_adim0 = adim
def adim(p, L, S, zc, sal, bas_a=16, kalk_a=50, x=0., gen=1., tut=None):
    if sal and sal[0][1] == .10: x = .016; sal = [(.16, .125, 92), (.40, .235, 80), (.66, .17, 18), (.86, .065, -14)]  # yalnız koşu
    return _adim0(p, L, S, zc, sal, bas_a, kalk_a, x, gen, tut)
_kos1 = kos
def kos(t, kucak=False):
    o = _kos1(t, kucak)
    if kucak:
        p = t/.52; m = KOS["S"]/2; f = 0
        for k in list(o):
            if k[0] == "R" and k in KUCAK: del o[k]
        o.update(Riw=0, Rpw=0, Rew=0, RS=4+62*C(p, 1, f+.01), RA=46+9*C(p, 2, m+.08), RE=72+24*C(p, 1, f+.06), RT=20, Rf=18+14*C(p, 1, f+.2), Roy=8+4*C(p, 2, m+.5), Rof=8*C(p, 1, f), Rpr=-6)
    return o
# ---- geri bakarak koşu: omzunun üstünden gülerek
def kos_bak(t, kucak=False):
    p = t/.52; m = KOS["S"]/2; o = kos(t, kucak)
    o.update(by=o["by"]*.5-15, gy=o["gy"]*.5-30, gp=o["gp"]-3, gr=o["gr"]+5, ny=-28+3*C(p, 1, .1), np=0, kp=-4+8*C(p, 2, m+.07), ky=-52+5*C(p, 1, .15), kr=-13+7*C(p, 1, m+.1), nr=-5)
    if not kucak: o["RA"] += 16; o["LS"] += 16; o["RS"] -= 10; o["RE"] -= 30; o["Rf"] = 25*C(p, 1, .2)
    return o
# ---- HEYKEL: poz sabit, hafif titreme
def _titre(o, p, k=1.):
    d = _w(p, 14)*(.6+.4*_w(p, 2)); y = _w(p, 2, .1)
    o["hx"] = o.get("hx", 0)+.0035*d*k+.008*y*k; o["kr"] = o.get("kr", 0)+1.3*d*k; o["gr"] = o.get("gr", 0)+1.6*y*k
    for s in "LR": o[s+"A"] = o.get(s+"A", 14)+1.8*d*k; o[s+"f"] = o.get(s+"f", 0)+4*d*k
    return o
def heykel1(t, kucak=False):  # flamingo: sağ ayak üstünde, sol bacak geride bükük
    p = t/2.4
    o = ust(AYAKTA, dict(hy=-.006, hx=-.045, hr=-5, hp=8, gp=2, gr=6, kp=-10, kr=10, ky=8, Rfx=-.02, Rfz=0, Rfy=0, Rfp=0, Lfp=0, Lfz=0, Lfy=0, Llegw=1, LtS=-8, LtA=4, LtE=118, LtF=30),
            iki(S=8, A=88, E=14, T=0, oy=8, f=-28, d=0, pr=0))
    o["LA"] = 96; o["RA"] = 80
    if kucak: o = _koru(o, True, True); o["kp"] += 4
    return _titre(o, p)
def heykel2(t, kucak=False):  # ağaç: kollar havada, parmak uçlarında
    p = t/2.4
    o = ust(AYAKTA, dict(hy=.016, hr=4, gr=8, gp=-6, bp=-3, kp=-12, kr=-9), iki(S=158, A=38, E=26, T=0, oy=20, f=-30, fp=20, fx=-.012, fz=0, fy=0))
    o["LS"] = 150; o["LA"] = 48; o["RS"] = 166
    if kucak: o = _koru(o, True, False)
    return _titre(o, p, 1.2)
def heykel3(t, kucak=False):  # kaslı şampiyon: bacaklar ayrık, pazılar şişik
    p = t/2.4
    o = ust(AYAKTA, dict(hy=-.055, gp=-11, bp=-4, hp=4, kp=-7, kr=6, ky=-10), iki(iw=1, ix=.262, iy=.905, iz=.05, ex=1, ey=-.12, ez=0, pw=0, f=42, oy=14, fx=.075, fyaw=22, fz=0, fy=0, fp=0))
    if kucak: o = _koru(o, True, False)
    s = _w(p, 3)
    for k in "LR": o[k+"iy"] = o[k+"iy"]+.006*s
    return _titre(o, p, 1.1)
# ---- BİNEK: kök = oturma noktası (poponun altı)
_BOTUR = dict(hy=-.440, hz=0, hp=2, hyw=0, hr=0, bp=4, br=0, by=0, gp=5, gr=0, gy=0, np=-3, ny=0, nr=0, kp=-8, ky=0, kr=4)
_BBACAK = iki(legw=1, tS=72, tA=36, tE=78, tF=4)
def bin_otur(t, kucak=False):
    p = t/1.2; z = C(p, 2, 0)
    o = ust(_BOTUR, _BBACAK, iki(S=48, A=16, E=44, T=12, oy=3, f=14))
    o.update(hy=-.440+.012*(1+z), gp=5+3*C(p, 2, .12), kp=-8+5*C(p, 2, .2), kr=4+6*C(p, 1, .1), ky=10*C(p, 1, .3), hr=3*C(p, 1, 0), gr=-3*C(p, 1, .08), LtE=78+9*C(p, 2, .1), RtE=78+9*C(p, 2, .1))
    if kucak: o = _koru(o, True, True); o["gp"] -= 3
    return o
def bin_sevin(t, kucak=False):
    p = t/.8; z = C(p, 2, 0)
    o = ust(bin_otur(0), iki(S=152, A=34, E=30, T=0, oy=18, f=-10))
    o.update(hy=-.440+.022*(1+z), gp=-6+4*C(p, 2, .1), bp=-4, kp=-14+6*C(p, 2, .15), kr=9*C(p, 1, .1), ky=8*C(p, 1, .3), hr=5*C(p, 1, 0), gr=-7*C(p, 1, .05))
    for s, f in (("L", 0), ("R", .5)):
        o.update({s+"S": 148+16*C(p, 1, f), s+"A": 34+12*C(p, 1, f+.2), s+"E": 30+22*C(p, 2, f*.5), s+"tS": 72+8*C(p, 2, f*.5), s+"tE": 70+14*C(p, 2, f*.5+.15)})
    if kucak: o = _koru(o, True, False)
    return o
def atla_bin(t, kucak=False):
    bas_ = ust(D0, iki(legw=0, tS=0, tE=0, tF=0, tA=4))
    cok = dict(AYAKTA, hy=-.12, hp=22, bp=8, gp=10, np=-6, kp=-24, **iki(S=-42, A=24, E=30, T=0, oy=0, fx=.02, fz=0, fy=0, fp=0, legw=0, tS=0, tA=4, tE=0, tF=0))
    hava = dict(AYAKTA, hy=.02, hp=6, bp=-4, gp=-8, np=-5, kp=-12, **iki(S=150, A=40, E=25, T=0, oy=18, fx=.03, fz=0, fy=.1, fp=30, legw=1, tS=68, tA=18, tE=108, tF=26))
    ac = dict(AYAKTA, hy=-.20, hp=4, gp=-2, kp=-10, **iki(S=100, A=58, E=30, T=0, oy=12, fx=.03, fz=0, fy=.1, fp=10, legw=1, tS=80, tA=44, tE=50, tF=10))
    son = bin_otur(0); ez = dict(son); ez.update(hy=-.475, gp=17, bp=10, kp=4, np=4)
    o = Anahtar([(0, bas_), (.24, cok), (.46, hava), (.70, ac), (.90, ez), (1.2, son)])(t)
    if kucak:
        h = _S(.2, .5, t)*(1-_S(.8, 1.1, t)); o = _koru(o, True, True); o["Loy"] += 8*h; o["Roy"] += 8*h
    return o
def kay_in(t, kucak=False):  # burundan kayma, sonda ayağa toparlanma
    a = kay(t, kucak)
    if t <= 1.2: return a
    b = ust(AYAKTA, dur_kucak(0) if kucak else D0)
    ayak = dict(AYAKTA, hy=-.17, hp=28, bp=8, gp=6, kp=-18, **iki(legw=0, S=30, A=52, E=40, T=0, oy=6, fx=.03, fz=0, fy=0, fp=0, tS=0, tE=0, tF=0, tA=4))
    if kucak: ayak = _koru(ayak, True, True)
    return Anahtar([(1.2, a), (1.38, ayak), (1.6, ust(b, iki(legw=0, fz=0, fy=0, fp=0)))])(t)
# ---- KEMİK: iki elle başının üstünden arkaya
def at(t):  # ileri kinematik: kollar öne-yukarı döner, avuçlar baş üstünden geriye gider
    k = lambda S, A, E: iki(S=S, A=A, E=E, T=0, iw=0, pw=0, oy=max(0, (S-60)*.2), fx=.035, fz=0, fy=0, fp=0)
    son = ust(D0, iki(iw=0, pw=0, fz=0, fy=0, fp=0))
    tut = dict(AYAKTA, hy=-.075, hp=14, bp=8, gp=12, kp=2, **k(52, 6, 46))
    yuk = dict(AYAKTA, hy=.022, hp=-6, bp=-10, gp=-14, np=-6, kp=-12, **k(150, 34, 34))
    geri = dict(AYAKTA, hy=.0, hp=-6, bp=-11, gp=-14, np=-2, kp=-4, **k(178, 36, 50))
    bak = dict(AYAKTA, hy=-.02, gy=-26, by=-10, ny=-20, ky=-40, kr=-8, kp=-4, **k(60, 50, 40))
    return Anahtar([(0, son), (.18, tut), (.34, yuk), (.44, geri), (.66, bak), (.9, son)])(t)
# ---- RAAAR: büzül, kollarını aç, kükre
def raaar(t, kucak=False):
    hazir = dict(AYAKTA, hy=-.13, hp=20, bp=10, gp=14, np=6, kp=12, **iki(iw=1, ix=.08, iy=.73, iz=.15, ex=.9, ey=-.6, ez=0, pw=0, oy=12, fx=.05, fz=0, fy=0, fp=0, fyaw=14, f=30))
    ac = dict(AYAKTA, hy=-.055, hp=9, bp=-4, gp=-6, np=-2, kp=-4, **iki(iw=1, ix=.335, iy=.93, iz=.09, ex=.7, ey=-.7, ez=-.1, pw=1, px=.25, py=1, pz=.3, gx=0, gy=-.15, gz=1, oy=18, fx=.085, fz=0, fy=0, fp=0, fyaw=20, f=-20))
    son = ust(D0, iki(iw=0, pw=0, fz=0, fy=0, fp=0))
    o = Anahtar([(0, son), (.28, hazir), (.48, ac), (1.22, ac), (1.6, son)])(t); w = _S(.42, .55, t)*(1-_S(1.15, 1.35, t)); d = math.sin(TAU*9*t)*w
    o["ky"] = o.get("ky", 0)+9*math.sin(TAU*2.6*t)*w; o["kr"] = o.get("kr", 0)+3*d; o["gp"] = o.get("gp", 0)+2.2*d
    for s in "LR": o[s+"iy"] = o.get(s+"iy", .7)+.012*d
    if kucak: o = _koru(o, True, False)
    return o
# ---- İZ BASMA: iki ayakla zıpla (kök yayı oyun kodunda)
def izbas(t, kucak=False):
    d = ust(D0, iki(legw=0, tS=0, tE=0, tF=0, tA=4, fz=0, fy=0, fp=0))
    cok = dict(AYAKTA, hy=-.10, hp=20, bp=6, gp=8, kp=-18, **iki(S=-35, A=30, E=30, T=0, oy=0, fx=.03, legw=0, fz=0, fy=0, fp=0))
    hava = dict(AYAKTA, hy=.035, hp=4, gp=-9, kp=-6, kr=6, **iki(S=115, A=52, E=34, T=0, oy=16, fx=.04, legw=1, tS=62, tA=16, tE=96, tF=14))
    ic_ = dict(AYAKTA, hy=.0, gp=-2, kp=12, **iki(S=80, A=60, E=30, T=0, oy=8, fx=.055, legw=0, fz=0, fy=.01, fp=14))
    yer = dict(AYAKTA, hy=-.13, hp=24, bp=8, gp=8, kp=-10, np=4, **iki(S=14, A=62, E=44, T=0, oy=2, fx=.065, fyaw=18, legw=0, fz=0, fy=0, fp=0))
    o = Anahtar([(0, d), (.11, cok), (.28, hava), (.43, ic_), (.52, yer), (.70, d)])(t)
    if kucak: o = _koru(o, True, True)
    return o
# ---- GIDIK: büzülüp kıkırdar
def gidik(t, kucak=False):
    w = _S(0, .28, t)*(1-_S(1.7, 2.0, t)); s = math.sin(TAU*3.5*t); c = math.sin(TAU*7*t)
    g = dict(AYAKTA, hy=-.055, hp=10, bp=6, gp=10, np=4, kp=2, kr=14, **iki(iw=1, ix=.085, iy=.665, iz=.135, ex=1, ey=-.35, ez=-.2, pw=0, oy=20, fx=.02, fz=0, fy=0, fp=0, f=20))
    son = ust(D0, iki(iw=0, pw=0, fz=0, fy=0, fp=0))
    o = kar(son, g, w)
    o["hr"] += 8*s*w; o["gr"] += -13*s*w; o["kr"] += 11*math.sin(TAU*3.5*(t-.07))*w; o["gp"] += 5*c*w; o["kp"] += -9*abs(s)*w; o["gy"] += 11*math.sin(TAU*1.7*t)*w; o["hx"] += .014*s*w
    o["Loy"] += 6*c*w; o["Roy"] += 6*c*w
    for k, f in (("L", 1), ("R", -1)):
        u = max(0, f*s)*w; o[k+"fy"] += .05*u; o[k+"fp"] += 26*u; o[k+"iz"] += .02*c*w
    if kucak: o = _koru(o, True, True)
    return o
KLIP["kos"] = kos
_kk3 = lambda f: (lambda t: f(t, True))
for ad, sure, dongu, f, kc in (("kos_bak", .52, True, kos_bak, True), ("heykel1", 2.4, True, heykel1, True), ("heykel2", 2.4, True, heykel2, True), ("heykel3", 2.4, True, heykel3, True), ("bin_otur", 1.2, True, bin_otur, True),
        ("bin_sevin", .8, True, bin_sevin, True), ("atla_bin", 1.2, False, atla_bin, True), ("kay_in", 1.6, False, kay_in, True), ("at", .9, False, at, False), ("raaar", 1.6, False, raaar, True), ("izbas", .7, False, izbas, True), ("gidik", 2.0, False, gidik, True)):
    EK[ad] = (sure, dongu, f)
    if kc: EK[ad+"_kucak"] = (sure, dongu, _kk3(f))
FPS.update(kos_bak=45, heykel=30, bin=30, atla_bin=40, kay_in=40, at=40, raaar=40, izbas=45, gidik=40)
YOL.update(kos_bak=3.75, kos_bak_kucak=3.75)
# saç ve çanta: daha belirgin hoplar
for a in [k for k in list(KLIP)+list(EK) if k.startswith("kos") or k.startswith("zipla") or k.startswith("yuru") or k.startswith(("atla_bin", "izbas", "gidik", "bin_", "raaar"))]:
    YAY[a] = dict(sac=(18, .12, 0.0, 56), canta=(13, .15, 0.0, 46))
# ---- YUMURTA SAHNESİ
def comel(t, kucak=False):  # çömelmiş, eller dizlerde, merakla öne eğik, baş yana
    p = t/2.0; b = C(p, 2, 0)
    o = ust(AYAKTA, dict(hy=-.232+.007*b, hz=-.075, hp=24+2.5*C(p, 1, .2), bp=10, gp=11, np=-9, kp=-22+4*C(p, 2, .2), kr=10+8*C(p, 1, .1), ky=8*C(p, 1, .35), nr=3, hx=.01*C(p, 1, .0)),
            iki(iw=1, ix=.09, iy=.565, iz=.245, ex=1, ey=-.35, ez=-.2, pw=0, oy=4, fx=.045, fyaw=18, fz=0, fy=0, fp=0, f=18))
    if kucak: o = _koru(o, True, True)
    return o
def uzat(t, kucak=False):  # çömelik, iki el öne açık: "gel"
    p = t/1.6; k = C(p, 1, 0)
    o = ust(comel(0), dict(hy=-.228+.008*C(p, 2, 0), kp=-24+5*C(p, 2, .2), kr=7+4*C(p, 1, .2), ky=0))
    o.update(iki(iw=1, ix=.105+.008*k, iy=.63+.012*k, iz=.325+.022*k, ex=1, ey=-.6, ez=-.1, pw=1, px=-.1, py=.1, pz=1, gx=-.25, gy=1, gz=0, f=10+14*k))
    return o
def sasir2(t, kucak=False):  # çömelikten: eller yanaklara
    a = comel(0); z = dict(a); z.update(dict(hy=-.20, hp=12, bp=0, gp=-2, np=-6, kp=-14, kr=6, ky=0))
    z.update(iki(iw=1, ex=.75, ey=-.6, ez=.15, pw=1, oy=14, f=0, ix=.12, iy=.85, iz=.12, px=-.12, py=1, pz=.12, gx=-1, gy=0, gz=-.25))
    z = basa_bagla(z, (.118, .880, .070), (-.118, .880, .070), (-.14, 1, .12), (-1, -.05, -.15))
    zip_ = dict(z); zip_["hy"] = -.17; zip_["kp"] = -18
    s = dict(z); s["hy"] = -.215
    o = Anahtar([(0, a), (.10, dict(a, hy=-.25)), (.34, zip_), (.55, s), (.85, z), (1.4, z)])(t)
    w = _S(.45, .6, t)*(1-_S(1.2, 1.4, t)); o["kr"] += 4*math.sin(TAU*3*t)*w
    return o
def sevgi(t, kucak=True):  # yanağını yavruya yaslar, iki yana sallanır; sonda pozda kalır
    w = _S(0, .5, t); s = math.sin(TAU*t/1.2)*_S(.3, .7, t)
    g = ust(AYAKTA, dict(hy=-.028, hx=.022*s, hr=4*s, br=-2*s, gr=-8-3*s, gp=4, gy=8, np=4, nr=-10-2*s, ny=8, kp=10, ky=16, kr=-20-4*s), iki(fx=.012, fyaw=10, fz=0, fy=0, fp=0))
    g = _koru(g, True, True); g["Liy"] = g["Liy"]+.026; g["Riy"] = g["Riy"]+.014; g["Loy"] += 6; g["Lix"] -= .012
    return kar(dur_kucak(0), g, w)
for ad, sure, dongu, f in (("comel", 2.0, True, comel), ("uzat", 1.6, True, uzat), ("sasir2", 1.4, False, sasir2), ("sevgi", 1.8, False, sevgi)):
    EK[ad] = (sure, dongu, f); EK[ad+"_kucak"] = (sure, dongu, _kk3(f) if ad in ("comel", "sevgi") else f)
