"""3. bölüm sesleri (SPEC5): "Hıçkıran Yanardağ". Gerçek kayıtlardan türetilmiş Stegosaurus + sentez efektler + VSCO orkestrası. Hoparlöre ses çalmaz.
python tools/ses/bolum3.py [efekt | efekt:<ad başı> ...] [ortam] [muzik | muzik:kovala ...]
efekt -> sesler/efekt3.js   ortam (döngüler) -> sesler/ortam3.js   muzik -> sesler/muzik_b3<tema>.js. Hepsini yalnız 3. bölüm yükler.
Davul taşları re-mi-fa#-la-si (D4 E4 F#4 A4 B4): birlikte her sırada uyumlu; davul müziği de re ekseninde, 100 vuruş/dk."""
import sys, types, shutil
try: import imageio_ffmpeg
except ImportError: _m = types.ModuleType('imageio_ffmpeg'); _m.get_ffmpeg_exe = lambda: shutil.which('ffmpeg'); sys.modules['imageio_ffmpeg'] = _m
from bolum2 import *
import trex as X
KUTUK = 'vsco/VSCO 1 Percussion/varWood/log_drum/slitdrum%d_%s_%d.wav'; KAYA = 'oga/sfx_breaking_and_falling/bfh1_rock_%s.ogg'; SU = 'oga/water-splash-slime-sfx/%s.ogg'
YEME, FISKI = 'nps/bisoneating-yell-YELLBisonEating150313.mp3', 'nps/oldfaithful-yell-OldFaithful11162014.mp3'
TAS = (62, 64, 66, 69, 71)

def al_(yol, t0=0, s=None, h=1.0): x = oku(yol, t0, s); x = x[max(0, np.argmax(np.abs(x) > .04 * np.abs(x).max()) - 60):] if not t0 else x; return kenar(tepe(hiz(x, h) if h != 1 else x), .002, .06)
def boy(x, s): y = bos(s); return koy(y, x, 0)
def bizon(t0, s, r, k=0): return boy(kenar(tepe(hp(hiz(oku(X.BIZ if not k else X.BIZ2, t0, s), r), 45)), .05, .15), 6)

def stego(notalar, s, gen, agz, ham=None, hamg=.55, titre=.25, tiz=2400):
    """yumuşak, sıcak 'mmuuuh': bizon kaydının dokusu + ağız biçimli gövde. agz: [(sn, F1, F2)]"""
    n = n_(s); t = T(s); f = hz(zf(notalar, s)) * (1 + .010 * np.sin(2 * np.pi * 4.2 * t) * np.clip(t - .25, 0, 1)); z = zf(gen, s)
    F1 = zf([(a, b) for a, b, _ in agz], s); F2 = zf([(a, c) for a, _, c in agz], s)
    y = agizli(f, [(F1, .42, 1.0), (F2, .26, .38)], s, z, tiz); y = tepe(y) * (1 - titre * (.5 + .5 * np.sin(2 * np.pi * 17 * t + 2 * np.sin(2 * np.pi * 2.3 * t))))
    if ham is not None:
        h = ham[:n]; h = np.pad(h, (0, n - len(h))); h = X.agiz(h, [(a, [(b, 140, 1), (c, 260, .45)]) for a, b, c in agz], .12); y = y + hamg * tepe(h) * z
    y = X.kalin(tepe(y), .35, 55, 150); return vadi(tepe(peq(y, 200, 2, .8)), .12, s + .7, .21)
def mee(notalar, s, gen, tit=.35, F=((0, 900, 2100),)):
    """yavru: minik titrek 'mee'"""
    n = n_(s); t = T(s); f = hz(zf(notalar, s)) * (1 + .03 * np.sin(2 * np.pi * 11.5 * t) * np.clip(t / .10, 0, 1)); z = zf(gen, s) * (1 - tit * (.5 + .5 * np.sin(2 * np.pi * 11.5 * t)))
    F1 = zf([(a, b) for a, b, _ in F], s); F2 = zf([(a, c) for a, _, c in F], s)
    y = agizli(f, [(F1, .34, 1.0), (F2, .22, .95), (F2 * 1.55, .2, .5)], s, z, 9000); return y + .05 * rms(y) * bp(gurultu(n, 78), 900, 5000) * z
def tastini(m, g=1.0):
    """davul taşı: gerçek ağaç davul vuruşu + akortlu deri gövdesi + ince marimba"""
    x = tepe(oku(KUTUK % (3, 'mp', 1 + m % 3))); y = bos(1.5); koy(y, kenar(hiz(x, 2 ** ((m - 62.14) / 12)), .001, .08), 0, .62 * g); koy(y, davul(hz(m - 12), .8, .19, .05, m), 0, .75 * g); koy(y, davul(hz(m), .6, .13, 0, m + 1), 0, .4 * g); koy(y, marimba(m, .9), 0, .42 * g); return y
def havai(m, tohum, buyuk=1.0):
    """yumuşak havai fişek: 'puf' + renk akoru + şırıltı"""
    y = bos(2.4); koy(y, lp(gurultu(n_(.7), tohum), 620) * ad(T(.7), .014, .14) * .7 * buyuk, 0); koy(y, davul(82, .6, .13, .04, tohum), 0, .55 * buyuk)
    for i, q in enumerate((0, 4 if m % 12 in (2, 7, 9) else 3, 7, 12)): koy(y, can(m + q, 1.6, .5), .03 + i * .035, .20)
    r = np.random.default_rng(tohum); s = 1.6
    for i in range(60): koy(y, cit(.05, tohum * 50 + i, float(r.uniform(3000, 6500)), .008), .12 + 1.6 * r.uniform() ** 1.3, .42 * r.uniform(.3, 1))
    koy(y, uf(s, [(0, 2600), (s, 1500)], zf([(0, 0), (.1, 1), (.6, .4), (s, 0)], s), tohum + 1, .6), .03, .16); koy(y, pirilti(1.3, tohum, 92, 106, 14), .2, .35); return y

def hik(k):
    """yanardağın hıçkırığı: kısacık içeri çekilen 'hı', 0,30. sn'de tatlı 'KU!' sıçraması, boru gibi yankı + halka dumanın 'pof'u. k 0..4 büyür"""
    b = k / 4; s = 2.0 + .5 * b; y = bos(s + .6); r = 2 ** (-.42 * b); v0 = .30
    a = .29; t = T(a); koy(y, uf(a, [(0, 420), (a, 1100)], zf([(0, 0), (.18, 1), (a - .02, .8), (a, 0)], a), 700 + k, .6), 0, .22 + .12 * b)          # hava çekişi
    koy(y, agizli(zf([(0, 160), (a, 235)], a) * r, [(zf([(0, 300), (a, 460)], a), .4, 1.0), (np.full(len(t), 1150.), .25, .25)], a, zf([(0, 0), (.16, .55), (a - .03, .8), (a, 0)], a), 2600), 0, .55)
    d = .34 + .10 * b; f = zf([(0, 250), (.045, 455), (.13, 300), (d, 165)], d) * r                                                              # 'hık'
    v = agizli(f, [(zf([(0, 420), (.05, 720), (d, 330)], d), .38, 1.0), (zf([(0, 1000), (.05, 1500), (d, 850)], d), .24, .42)], d, zf([(0, 0), (.012, 1), (.10, .85), (.16, .35), (d, 0)], d), 4200); koy(y, tepe(v), v0, 1.0)
    koy(y, blok(620 * r, .06), v0, .22); koy(y, davul(118 * r, .8, .13 + .07 * b, .03, 710 + k), v0, .45 + .5 * b)
    o = 1.1 + .5 * b; bo = zf([(0, 205), (.2, 168), (o, 142)], o) * r
    koy(y, np.sin(faz(bo)) * zf([(0, 0), (.05, 1), (.35, .42), (o, 0)], o) + .3 * np.sin(2 * faz(bo)) * zf([(0, 0), (.05, 1), (.35, .3), (o, 0)], o), v0 + .02, .16 + .16 * b)  # dağın içi boru gibi
    koy(y, lp(gurultu(n_(.9), 720 + k), 760) * ad(T(.9), .05, .2) * .3, v0 + .04, .35 + .35 * b)                                                   # pof
    for i, m in enumerate((86, 90, 93, 98)[:2 + k // 2]): koy(y, can(m, .9, .22), v0 + .16 + i * .085, .10 + .03 * b)
    return vadi(y, .20 + .08 * b, s + .6, .30)

def efektler5():
    E = {}
    def e(a, x, L, kb=64): E[a] = (x, L, kb)
    for k in range(5): e('hik%d' % (k + 1), hik(k), (-20, -18.5, -17, -15.5, -14.5)[k], 72)
    # ---- Stegosaurus (baba) ----
    e('sMuu1', stego([(0, 43), (.35, 48), (.8, 50), (1.3, 47), (1.7, 42)], 1.7, [(0, 0), (.22, .7), (.6, 1), (1.2, .7), (1.7, 0)], [(0, 230, 700), (.5, 430, 980), (1.1, 380, 850), (1.7, 240, 650)], bizon(1.62, 1.22, .52)), -17, 72)
    e('sMuu2', stego([(0, 46), (.2, 50), (.45, 47), (.75, 53), (1.1, 54), (1.45, 48)], 1.45, [(0, 0), (.1, .9), (.4, .5), (.75, 1), (1.1, .8), (1.45, 0)], [(0, 250, 750), (.4, 330, 800), (.8, 480, 1100), (1.45, 260, 700)], bizon(9.68, 1.15, .6, 1)), -17, 72)
    e('sMuu3', stego([(0, 48), (.3, 45), (.9, 41), (1.5, 38)], 1.5, [(0, 0), (.15, 1), (.7, .8), (1.5, 0)], [(0, 380, 900), (.6, 330, 800), (1.5, 220, 620)], bizon(5.55, .75, .5)), -18, 72)
    for k, (N, s) in enumerate((([(0, 42), (.6, 47), (1.4, 45), (2.4, 40)], 2.4), ([(0, 45), (.5, 43), (1.0, 48), (1.9, 43)], 1.9))): e('sMmm%d' % (k + 1), stego(N, s, [(0, 0), (.3, .8), (s * .5, 1), (s * .8, .6), (s, 0)], [(0, 230, 620), (s * .5, 290, 760), (s, 220, 600)], bizon(23.0, 1.9, .62, 1), .4, .5, 1500), -19, 64)
    for k, L in enumerate(([(0, 45, 0), (.08, 45, .8), (.25, 44, .3), (.42, 49, .9), (.75, 54, .8), (.95, 55, 0)], [(0, 50, 0), (.1, 52, .9), (.35, 48, .7), (.7, 45, 0)], [(0, 44, 0), (.07, 47, .8), (.2, 45, .2), (.3, 49, .85), (.45, 47, .2), (.55, 52, .9), (.85, 50, 0)])): e('sHm%d' % (k + 1), X.kalin(homur(L, L[-1][0], (440, 1050)), .3, 70, 180), -19)
    y = bos(2.0)
    for i, (a, b, c_) in enumerate(((45, 52, 50), (47, 54, 52), (50, 59, 57))): u = .36 + .3 * (i == 2); koy(y, tepe(stego([(0, a), (.12, b), (.36, c_)], u, [(0, 0), (.05, 1), (.24, .8), (u, 0)], [(0, 280, 800), (.12, 520, 1200), (.4, 420, 950)], None, 0, .1, 3000)), i * .34, .9)
    e('sSevin', y, -17, 72)
    e('sSasir', boy(tepe(stego([(0, 46), (.14, 44), (.24, 57), (.55, 61), (.75, 60)], .75, [(0, 0), (.05, .7), (.16, .1), (.26, 1), (.55, .7), (.75, 0)], [(0, 300, 800), (.25, 560, 1300), (.75, 480, 1000)], None, 0, .1, 3200)), 1.3), -18)
    # hapşırık: "haaa… haaa… PUFŞŞ" (T. rex'inkinden hafif, burundan) + yaprak hışırtısı
    y = bos(3.4); koy(y, tepe(X.hapsir_al()), 0, .55); koy(y, tepe(hiz(X.hapsir(), 1.0)), .98, 1.0); koy(y, bp(gurultu(n_(.45), 759), 1500, 6000) * ad(T(.45), .012, .10) * .5, 1.14, .55)
    for i in range(16): koy(y, cit(.08, 760 + i, float(R.uniform(2200, 5000)), .02), 1.05 + float(R.uniform(0, .8)) ** 1.4, .14)
    e('sHapsir', y, -17, 72)
    # çiğneme: gerçek bizon otlaması (koparma + çiğneme) + yumuşak 'nyam' ağzı, 4,2 sn
    y = bos(4.4); g = kenar(tepe(sikistir(hp(oku(YEME, 24.0, 4.2), 120), -26, 3, .005, .08)), .05, .5); koy(y, lp(peq(g, 1800, 7, .6), 8000), 0, 1.0)
    for i in range(7): koy(y, tepe(homur([(0, 44 + i % 3, 0), (.07, 46 + i % 2 * 2, 1), (.26, 43, .5), (.36, 42, 0)], .36, (400, 900 + 150 * (i % 2)))), .25 + i * .56, .14); koy(y, cit(.07, 780 + i, 1500 + 300 * (i % 2)), .30 + i * .56, .7); koy(y, cit(.05, 790 + i, 2400), .42 + i * .56, .4)
    e('sCigne', hp(y, 190), -21, 72)
    # plakalar: dalga gibi sıralı tahta-kemik tıkırtısı; pembeleşme için çanlısı
    y = bos(1.5)
    for i, m in enumerate((57, 60, 62, 64, 67, 69, 72, 74, 76)): koy(y, blok(hz(m), .1), i * .075, .6); koy(y, davul(hz(m - 5), .2, .05, .1, 790 + i), i * .075, .4)
    e('sPlaka', y, -23)
    y = bos(1.9)
    for i, m in enumerate((66, 69, 74, 78, 81, 86)): koy(y, can(m, 1.1, .35), i * .09, .4); koy(y, marimba(m, .5), i * .09, .45)
    e('plakaRenk', y, -20)
    for k in range(3):  # yaprakların üstünden yaklaşan plakalar: eğreltiler yarılır
        s = 1.5; y = uf(s, [(0, 900), (.5, 2300 - 200 * k), (s, 1100)], zf([(0, 0), (.35, 1), (.8, .5), (s, 0)], s), 800 + k, .7) * .8
        for i in range(22): koy(y, cit(.09, 810 + 30 * k + i, float(R.uniform(1500, 4200)), .022), float(R.uniform(.1, 1.2)), float(R.uniform(.1, .3)))
        e('hisir%d' % (k + 1), y, -21)
    s = .75; e('sKuyruk', uf(s, [(0, 260), (.4, 1100), (s, 420)], zf([(0, 0), (.36, 1), (.5, .6), (s, 0)], s), 850, .7) + .25 * islik(zf([(0, 160), (.4, 330), (s, 200)], s), s, zf([(0, 0), (.36, 1), (s, 0)], s)), -20)
    for k, m in enumerate((45, 50)):
        y = bos(1.6); koy(y, al_('vsco/VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_%s.wav' % ('f_1', 'ff_1')[k]), 0, .5); koy(y, davul(hz(m), 1.2, .30, .05, 860 + k), 0, .9); koy(y, davul(hz(m + 12), .8, .20, .06, 862 + k), 0, .65); koy(y, davul(hz(m + 24), .4, .08, 0, 864), 0, .16); e('babaDavul%d' % (k + 1), vadi(y, .12, 1.8, .2), -15.5, 72)
    y = bos(2.2); koy(y, uf(.7, [(0, 700), (.7, 260)], zf([(0, 0), (.4, 1), (.7, 0)], .7), 870, .8), 0, .5); koy(y, tepe(X.ayak(1)), .52, .9); koy(y, tepe(homur([(0, 47, 0), (.1, 46, 1), (.5, 40, .5), (.8, 38, 0)], .8, (380, 850))), .68, .4); e('sYat', y, -17, 72)
    # ---- yavru ----
    for k, (N, s) in enumerate((([(0, 63), (.08, 69), (.36, 68), (.56, 64)], .56), ([(0, 66), (.07, 71), (.28, 70), (.42, 66)], .42), ([(0, 63), (.1, 68), (.4, 70), (.7, 63)], .7))): e('mee%d' % (k + 1), vadi(mee(N, s, [(0, 0), (.03, 1), (s * .7, .7), (s, 0)], tit=.45, F=((0, 380, 1500), (.07, 760, 2150), (s, 640, 1950))), .14, s + .7, .2), -19)
    e('meeMerak', boy(mee([(0, 65), (.12, 68), (.35, 74), (.48, 76)], .48, [(0, 0), (.04, .9), (.36, .8), (.48, 0)], .2, ((0, 420, 1500), (.1, 850, 2100), (.48, 1000, 2500))), .7), -20)
    y = bos(1.0)
    for i, (a, b) in enumerate(((67, 73), (69, 75), (72, 79))): u = .17 + .14 * (i == 2); koy(y, mee([(0, a), (.06, b), (.17, b - 2)], u, [(0, 0), (.015, 1), (.12, .7), (u, 0)], .1, ((0, 600, 1700), (.05, 1050, 2400), (.3, 900, 2100))), i * .2)
    e('meeSevin', y, -18)
    s = 1.1; e('meeUyku', mee([(0, 67), (.3, 65), (.8, 60), (s, 58)], s, [(0, 0), (.2, .8), (.6, .6), (s, 0)], .12, ((0, 420, 1300), (s, 350, 1100))), -23)
    y = bos(.9)  # kaçan minik kuyruk: pıtır pıtır ayak + yaprak
    for i in range(7): koy(y, davul(300 + 40 * (i % 2), .12, .025, .3, 880 + i), i * .075, .6 - .05 * i); koy(y, cit(.05, 890 + i, 2600), i * .075, .3)
    e('minikKac', y, -24)
    # ---- yem: yaprak demeti ----
    y = bos(.8)
    for i in range(14): koy(y, cit(.08, 900 + i, float(R.uniform(2200, 5000)), .02), float(R.uniform(0, .3)), .9)
    for i, m in enumerate((69, 74, 81)): koy(y, marimba(m, .4), .02 + .08 * i, .75); koy(y, can(m + 12, .6, .14), .02 + .08 * i, .2)
    e('yaprakAl', y, -18)
    y = bos(.9); koy(y, blok(230, .12), 0, .9); koy(y, davul(120, .4, .09, .1, 915), .01, .6)
    for i in range(12): koy(y, cit(.09, 916 + i, float(R.uniform(1500, 3800)), .02), .01 + float(R.uniform(0, .22)), .4)
    koy(y, tepe(homur([(0, 45, 0), (.1, 50, 1), (.35, 52, 0)], .35, (420, 1000))), .22, .5); e('yaprakKap', y, -17)
    # ---- fışkıran su ----
    for k in range(3):
        y = bos(.75); r = np.random.default_rng(930 + k)
        for i in range(11): d = r.uniform(.06, .11); tt = T(d); f0 = 150 + 45 * i * r.uniform(.8, 1.2); koy(y, kenar(np.sin(faz(f0 * (1 + .9 * tt / d))) * ad(tt, .005, d / 2.5), .002, .02), i * .045 + r.uniform(0, .02), .5)
        koy(y, lp(al_(SU % 'loop_bubbles_1', .3 + k * .5, .6), 2500), 0, .5); koy(y, uf(.6, [(0, 200), (.6, 500)], zf([(0, 0), (.45, 1), (.6, 0)], .6), 935 + k, .8), 0, .3); e('fokur%d' % (k + 1), y, -21)
    for k in range(2):
        s = 2.0; y = bos(s + .3); w = kenar(oku(FISKI, 62 + 9 * k, s), .05, .7); w = w / rms(w) * .2; koy(y, lp(w, 7500) * zarf([(0, 0), (.08, 1), (.5, .75), (1.2, .4), (s, 0)], len(w)), 0, 1.5)
        koy(y, uf(1.0, [(0, 300), (.5, 1500), (1.0, 2200)], zf([(0, 0), (.1, 1), (.6, .5), (1.0, 0)], 1.0), 940 + k, .6), 0, .55); koy(y, islik(zf([(0, 280), (.7, 900), (.9, 980)], .9), .9, zf([(0, 0), (.08, .8), (.6, .5), (.9, 0)], .9)), 0, .12); koy(y, davul(92, .5, .1, .1, 945), 0, .6)
        for i, m in enumerate((69, 74, 78, 81, 86)): koy(y, marimba(m, .35), .10 + i * .09, .13)
        e('fisk%d' % (k + 1), hp(y, 170) * np.clip(T(s + .3) / .05, 0, 1), -18, 72)
    y = bos(1.3); koy(y, uf(.8, [(0, 1100), (.8, 350)], zf([(0, 0), (.15, 1), (.8, 0)], .8), 950, .7), 0, .3); koy(y, sicrama(.8, 951, .9), .1, .6); koy(y, sicrama(1.0, 952, 1.1), .02, .5)
    for i, m in enumerate((81, 78, 74, 69)): koy(y, marimba(m, .3), i * .08, .3)
    e('fiskIn', y, -22)
    y = bos(1.5)  # Stegosaurus suyun üstüne oturur: 'blup-blup-bluuup'
    for i in range(6): d = .13 + .03 * i; tt = T(d); koy(y, kenar(np.sin(faz(zf([(0, 150 + 14 * i), (d * .5, 300 + 30 * i), (d, 220 + 20 * i)], d))) * ad(tt, .01, d / 1.8), .004, .03), i * .17, .7); koy(y, sicrama(.3, 955 + i, .8), i * .17, .3)
    e('fiskOtur', y, -18)
    # ---- davul taşları, tur ezgisi ----
    for k, m in enumerate(TAS): e('davulTas%d' % k, vadi(tastini(m), .10, 1.7, .19), -16.5, 80)
    y = bos(1.0); koy(y, can(86, .8, .2), 0, .4); koy(y, marimba(74, .4), 0, .3); e('davulDogru', y, -25)
    y = bos(2.4)
    for t0, m in ((0, 62), (.15, 66), (.3, 69), (.45, 71), (.6, 74), (.9, 71), (1.05, 74)): koy(y, tastini(m, .8), t0, .6); koy(y, can(m + 12, 1.0, .3), t0, .25)
    koy(y, pirilti(1.1, 960, 90, 105, 14), 1.1, .35); e('davulBitti', y, -17, 80)
    # ---- kum ----
    s = 1.3; y = uf(s, [(0, 1600), (.35, 3200), (s, 1300)], zf([(0, 0), (.06, 1), (.4, .5), (s, 0)], s), 970, .7) * .7; koy(y, davul(105, .5, .1, .05, 971), .02, .5)
    for i, m in enumerate((74, 78, 81, 86)): koy(y, marimba(m, .4), .08 + i * .08, .3)
    e('kumAtla', y, -18)
    s = 1.1; e('kumIn', uf(s, [(0, 2400), (s, 700)], zf([(0, 0), (.05, 1), (.35, .4), (s, 0)], s), 972, .8) + boy(davul(95, .6, .11, .05, 973) * .8, s), -19)
    # ---- kaya: yolda dağılan yığın, zirvedeki tıkaç ----
    for k in range(3):
        y = bos(1.6); koy(y, tepe(lp(hiz(al_(KAYA % ('falling_0%d' % (2 + k * 2))), .72), 2600)), .02, .5); koy(y, lp(gurultu(n_(.8), 980 + k), 850) * ad(T(.8), .015, .15) * .4, 0, .9); koy(y, davul(96, .5, .11, .05, 981 + k), 0, .75)
        for i, m in enumerate(((69, 74), (71, 76), (74, 78))[k]): koy(y, marimba(m, .4), .06 + .09 * i, .3)
        e('yikil%d' % (k + 1), y, -17, 64)
    for k in range(3):  # tok-tok: her seferinde daha dolgun, sonunda kaya biraz oynar
        y = bos(1.7); f0 = 178 - 16 * k
        for t0, g in ((0, 1), (.19, .6)): koy(y, tepe(lp(hiz(al_(KAYA % 'hit_01'), .62 - .05 * k), 2400)), t0, .5 * g); koy(y, blok(f0 * 2, .16), t0, .55 * g); koy(y, davul(f0, .6, .10 + .02 * k, .06, 985 + k), t0, .8 * g); koy(y, davul(f0 / 2, .8, .16, 0, 988 + k), t0, .4 * g)
        if k: koy(y, uf(.6, [(0, 260), (.6, 420)], zf([(0, 0), (.2, 1), (.6, 0)], .6) * (.5 + .5 * np.sin(2 * np.pi * 17 * T(.6))), 990 + k, .5), .42, .25 * k)
        e('tikac%d' % (k + 1), vadi(y, .2, 2.0, .24), (-17, -16, -15)[k], 72)
    # ---- büyük patlama (çizelge patlama.js ile ortak; müziği ayrı: muzik_b3patlama.js) ----
    y = bos(2.6); d = .20; tt = T(d); koy(y, kenar(np.sin(faz(zf([(0, 170), (.035, 640), (d, 900)], d))) * ad(tt, .003, .05), .001, .03), 0, 1.0); koy(y, lp(gurultu(n_(.12), 995), 1800) * ad(T(.12), .002, .02), 0, .16); koy(y, davul(140, .5, .10, 0, 996), 0, .7); koy(y, blok(470, .09), .004, .4)
    koy(y, islik(zf([(0, 420), (1.9, 1750), (2.15, 1600)], 2.15) * (1 + .012 * np.sin(2 * np.pi * 6 * T(2.15))), 2.15, zf([(0, 0), (.12, .6), (1.6, .5), (2.15, 0)], 2.15)), .06, .18); e('pop', y, -14.5, 72)
    s = 4.2; n = n_(s); y = bos(s); t = T(s)   # yumuşak derin BUM: sert atak yok, geniş yankı
    koy(y, np.sin(faz(38 + 50 * np.exp(-t / .16))) * np.clip(t / .045, 0, 1) * np.exp(-t / .75), 0, .9); koy(y, np.sin(faz(80 + 70 * np.exp(-t / .10))) * np.clip(t / .040, 0, 1) * np.exp(-t / .42), 0, .8); koy(y, np.sin(faz(160 + 60 * np.exp(-t / .06))) * np.clip(t / .035, 0, 1) * np.exp(-t / .2), 0, .4)
    koy(y, lp(gurultu(n, 1000, -4), 900) * zf([(0, 0), (.05, 1), (.5, .5), (1.6, .2), (s, 0)], s), 0, .22); koy(y, uf(3.0, [(0, 500), (.6, 1400), (3.0, 700)], zf([(0, 0), (.3, 1), (1.4, .4), (3.0, 0)], 3.0), 1001, .8), .05, .35); koy(y, tepe(oku('vsco/VSCO 1 Percussion/drums/bass/bdrum_ff_1.wav')[:n_(2)]), 0, .15)
    koy(y, np.sin(faz(110 + 80 * np.exp(-t / .08))) * np.clip(t / .035, 0, 1) * np.exp(-t / .3), 0, .7)
    e('bum', yanki(X.kalin(tepe(y), .9, 40, 120), ir_orman(2.4, 41, 1100, .3, 40), .22)[:n_(5)], -13, 80)
    y = bos(1.5); koy(y, can(93, 1.4, .5), 0, .8); koy(y, can(98, 1.2, .4), .07, .5); koy(y, pirilti(.8, 1002, 95, 107, 8), .15, .3); e('ting', y, -21)
    for k, m in enumerate((74, 78, 69, 81)): e('havai%d' % (k + 1), havai(m, 1010 + k), -17.5, 72)
    y = bos(2.8)
    for i, m in enumerate((55, 62, 66, 71, 74, 78)): koy(y, can(m + 12, 2.2, .8), i * .05, .4); koy(y, flut(m, 1.8), .03, .16)
    koy(y, tepe(havai(74, 1020, .7)), 0, .45); koy(y, pirilti(1.6, 1021, 90, 104, 18), .3, .3); e('havaiKalp', y, -17.5, 72)
    y = havai(76, 1025, .7); koy(y, pirilti(2.0, 1026, 93, 108, 34), .1, .8); e('havaiYildiz', y, -17.5, 72)
    y = bos(2.4); koy(y, tepe(havai(69, 1030, 1.0)), 0, .55)
    for t0, g in ((0, 1), (.24, .85)): koy(y, tepe(X.ayak(2)), t0, .7 * g); koy(y, davul(hz(45), .9, .22, 0, 1031), t0, .6 * g)
    e('havaiAyak', y, -15.5, 72)
    s = 2.6; e('gokDalga', uf(s, [(0, 260), (.8, 1200), (s, 420)], zf([(0, 0), (.7, 1), (1.3, .7), (s, 0)], s), 1035, .8) + .12 * yumusak(zf([(0, 147), (1.0, 294), (s, 220)], s), s, zf([(0, 0), (.8, 1), (s, 0)], s)), -20)
    y = bos(6.4); r = np.random.default_rng(1040)   # parıltılı çan yağmuru
    for i in range(130):
        t0 = 5.4 * r.uniform() ** 1.15; m = int(r.choice([86, 88, 90, 93, 95, 98, 100, 102])); koy(y, can(m, 1.0, .10 + .22 * r.uniform()), t0, .34 * r.uniform(.3, 1) * (1 - t0 / 7))
    koy(y, uf(6.0, [(0, 4200), (6.0, 2600)], zf([(0, 0), (.6, 1), (3, .6), (6.0, 0)], 6.0), 1041, .6), 0, .10); e('yagmur', y, -20, 80)
    # ---- kavuşma, sırttaki basamak notaları, dostlar ----
    y = bos(3.4)
    for t0, m, d in ((0, 74, .32), (.3, 78, .32), (.6, 81, 1.2), (1.5, 86, 1.6)): koy(y, flut(m, d), t0, .4); koy(y, can(m + 12, 1.4, .45), t0, .2); koy(y, tel(m - 12, 1.5), t0, .4)
    e('kavus3', y, -19, 72)
    for k, m in enumerate((62, 64, 66, 69, 71, 74, 76, 78)): y = bos(1.0); koy(y, marimba(m, .7), 0, .9); koy(y, blok(hz(m), .1), 0, .35); koy(y, davul(hz(m - 12), .3, .06, .1, 1050 + k), 0, .5); koy(y, can(m + 12, .6, .15), .01, .18); e('basamak%d' % k, y, -20)
    y = bos(3.2)
    for i, m in enumerate((62, 66, 69, 74, 78, 81, 86, 90)): koy(y, can(m, 2.4, .8), i * .09, .45); koy(y, marimba(m, .6), i * .09, .35)
    koy(y, pirilti(1.8, 1060, 90, 106, 24), .6, .4); e('tadaa3', y, -18, 72)
    return E

KOPYA = ['kanat1', 'kanat2', 'kanat3', 'pOtus', 'pMmm', 'pSevin', 'pKisa1', 'pKisa2', 'pKisa3', 'kanatRuzgar', 'kapKaldir']   # efekt2.js'ten olduğu gibi (pterodaktil + gıdıklama)
def efekt5():
    ist = [a[6:] for a in sys.argv[1:] if a.startswith('efekt:')]; yol = os.path.join(SES, 'efekt3.js'); K = {}; Z = {}; npz = os.path.join(ATOLYE, 'b3_efekt.npz')
    kal = lambda d: {a: json.loads(v) for a, v in re.findall(r'P\["(\w+)"\]=(\{.*?\});', open(os.path.join(SES, d), encoding='utf-8').read())}
    if ist and os.path.exists(yol): K = kal('efekt3.js'); Z = dict(np.load(npz))
    for a, (x, L, kb) in efektler5().items():
        if ist and not any(a.startswith(q) for q in ist): continue
        x = duzey(kirp(x, -54, .08), L, -2.0); assert np.isfinite(x).all(), a; Z[a] = x; K[a] = {'s': round(len(x) / SR, 3), 'b': base64.b64encode(mp3(x, kb)).decode()}; olc(a, x)
    Y = kal('efekt2.js'); K.update({a: Y[a] for a in KOPYA if a in Y}); yaz_js('efekt3.js', 'SES_EFEKT', K); np.savez(npz, **Z)

def ortam5():
    K = {}; s, b = 12.0, 2.0; n = n_(s + b); kat = lambda h, t, a=.55: 1 + a * np.clip(yavas(n, h, t), -1.6, 1.6) / 1.6; r = np.random.default_rng(1100)
    def e(a, x, L):
        x = dongu(x, b); x = x * db(L - lufs(x)); x = sinirla(x, -3); K[a] = {'s': round(len(x) / SR, 5), 'b': base64.b64encode(mp3(sar_(x), 64)).decode()}; olc(a, x)
    # kor nehir: sıcak, kadife uğultu + seyrek ağır 'blup'
    x = bp(gurultu(n, 1101, -6), 70, 420, 2) * kat(.3, 1102) * .3 + bp(gurultu(n, 1103, -5), 500, 1500, 2) * kat(.6, 1104, .8) * .035
    for i in range(20):
        d = r.uniform(.16, .30); tt = T(d); f0 = r.uniform(85, 170); koy(x, kenar(np.sin(faz(f0 * (1 + .9 * tt / d))) * ad(tt, .02, d / 2.2), .006, .05), min(s + b - .5, i * .68 + r.uniform(0, .4)), .22 * r.uniform(.4, 1))
    e('korUgultu', x, -27)
    # kara kum: ipeksi, parlak akış
    x = bp(gurultu(n, 1110, -2), 900, 5200, 2) * kat(1.2, 1111, .5) * .16 + bp(gurultu(n, 1112, -4), 200, 900, 2) * kat(.8, 1113) * .16; e('kumAkis', x, -23)
    paket('ortam3.js', K)

# ================= müzik: 1. bölümün gerçek orkestrası + dev davullar =================
class Kutuk:   # akortlu ağaç davul
    kaz, pan, oda, on = .55, .25, .2, 0.0
    def nota(s, m, sure, g): x = cn(tastini, int(m)) * .5 * g ** 1.3; return np.array([x, x])
def takim3():
    import muzik as M
    from calgi import Vurmali
    C = M.takim(); kd = 'VSCO 1 Percussion/varWood/'; C['kutuk'] = Kutuk()
    C['maraka'] = Vurmali([kd + 'maraca%d.wav' % k for k in (1, 2, 3, 4, 5)], .30, .4, .12, sure=.3); C['klave'] = Vurmali([kd + 'claves_mp.wav', kd + 'claves_mf.wav'], .22, -.4, .25, sure=.4)
    C['timp'] = Vurmali(['Percussion/Timpani/Timpani2_Hit_v3_rr%d_Sum.wav' % k for k in (1, 2)], 1.3, 0, .3, sure=2.2); return C, M
def Parca3(bpm, olcu, tohum):
    from calgi import Parca
    return Parca(bpm, olcu, tohum=tohum)
def yazmuz(tema, p, hedef, kb):
    Y = p.bitir(hedef); P = {}; T_ = sum(Y.values())
    for k, v in Y.items():
        wavfile.write(os.path.join(WAV, 'm_%s_%s.wav' % (tema, k)), SR, v.T.astype(np.float32)); q = n_(PAY); x = np.concatenate([v[:, -q:], v, v[:, :q]], 1)
        P['%s_%s' % (tema, k)] = {'t': tema, 's': round(p.N / SR, 6), 'olcu': round(p.b * p.vur, 6), 'b': base64.b64encode(mp3(x, kb)).decode()}; print(tema, k, 'LUFS %.1f tepe %.2f' % (lufs(v), np.abs(v).max()))
    print(tema, '%.1f sn toplam %.1f tepe %.2f dikiş %.4f' % (p.sure, lufs(T_), np.abs(T_).max(), np.abs(T_[:, 0] - T_[:, -1]).max()), flush=True); yaz_js('muzik_%s.js' % tema, 'SES_MUZIK', P)
STEP = [('D5', .5), ('F#5', .5), ('A5', 1), (None, .5), ('G5', .5), ('F#5', .5), ('E5', .5)]    # 3. bölümün koşan ezgisi (yavrunun ezgisinden)

def m3_kovala(C, M):
    """126 bpm, re miksolidyen, 16 ölçü: a = dev davullar + hoplayan bas/fagot, b = ezgi, c = kovalayan yaklaşınca korno + yaylı"""
    B, ses, kok = M.B, M.ses, M.kok; p = Parca3(126, 16, 31); A = ['D', 'D', 'C', 'G', 'D', 'D', 'C', 'A', 'G', 'D', 'Em', 'Bm', 'C', 'G', 'A', 'A']
    M1 = B(1, STEP + [('D5', .5), ('E5', .5), ('F#5', 1), ('D5', 1.5), (None, .5), ('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('G5', .5), ('E5', 1), ('D5', .5), ('G5', .5), ('B5', 1), ('A5', 1.5), (None, .5)]
         + STEP + [('F#5', .5), ('A5', .5), ('D6', 1), ('A5', 1.5), (None, .5), ('C6', 1), ('B5', .5), ('G5', .5), ('E5', 1), ('G5', 1), ('A5', .5), ('E5', .5), ('C#5', .5), ('E5', .5), ('A5', 1.5), (None, .5)])
    M2 = B(9, [('B5', 1.5), ('A5', .5), ('G5', 1), ('B5', 1), ('A5', 1.5), ('F#5', .5), ('D5', 2), ('G5', .5), ('F#5', .5), ('E5', .5), ('G5', .5), ('B5', 1), ('G5', 1), ('F#5', 1.5), ('E5', .5), ('D5', 2),
                  ('E5', .5), ('G5', .5), ('C6', 1), ('B5', .5), ('C6', .5), ('G5', 1), ('B5', .5), ('D6', .5), ('B5', .5), ('G5', .5), ('D6', 1.5), (None, .5), ('C#6', .5), ('A5', .5), ('E5', .5), ('A5', .5), ('C#6', 1), ('E6', 1), ('A5', .5), ('B5', .5), ('C#6', .5), ('E6', .5), ('A5', 1), (None, 1)])
    for i, a in enumerate(A):
        t = i * 4; r = kok(a, 38); q = ses(a, 60, 76)
        p.cal('a', C['dev'], [(t, 1, 0, 1), (t + 1.5, 1, 0, .65), (t + 2.5, 1, 0, .8)] + ([(t + 3.5, 1, 0, .6)] if i % 2 else []), .8); p.cal('a', C['devel'], [(t + 1, .5, 0, .8), (t + 3, .5, 0, .85), (t + 1.75, .3, 0, .35), (t + 3.75, .3, 0, .4)], .55)
        p.cal('a', C['konga'], [(t + j, .3, 0, g) for j, g in ((.5, .5), (1.25, .45), (2, .7), (2.75, .5), (3.25, .5))], .6); p.cal('a', C['bongo'], [(t + j, .2, 0, g) for j, g in ((0, .5), (.75, .4), (1.5, .6), (2.25, .4), (3, .6), (3.5, .5))], .5); p.cal('a', C['maraka'], [(t + j * .5, .2, 0, 1 if j % 2 else .5) for j in range(8)], .6)
        p.cal('a', C['bpizz'], [(t, .5, r, 1), (t + 1.5, .5, r + 7 if r < 43 else r - 5, .7), (t + 2, .5, r + 12, .7), (t + 3, .5, r, .8)], .85); p.cal('a', C['fagot'], [(t, .4, r + 12, .9), (t + 1, .3, r + 19 if r < 43 else r + 7, .6), (t + 2, .4, r + 12, .8), (t + 3, .3, r + 19 if r < 43 else r + 7, .6)], .55)
        p.cal('a', C['kutuk'], [(t + j * .5, .5, q[z % len(q)], 1 if j in (0, 3, 6) else .6) for j, z in enumerate((0, 2, 1, 2, 3, 2, 1, 2))], .5)
        p.cal('a', C['vpizz'], [(t + j, .4, n, .8) for j in (.5, 1.5, 2.5, 3.5) for n in q[1:3]], .42)
        if i % 4 == 3: p.cal('a', C['tom'], [(t + 2.5 + j * .25, .3, 0, .4 + .08 * j) for j in range(6)], .6)
        u = ses(a, 60, 79); p.cal('c', C['vspic'], [(t + j * .5, .3, u[1 + (j in (3, 4, 5))], 1 if j in (0, 3, 6) else .55) for j in range(8)], .62); p.cal('c', C['kspic'], [(t + j * .5, .3, ses(a, 69, 86)[(j * 2) % 3], .9 if j in (0, 3, 6) else .5) for j in range(8)], .5); p.cal('c', C['cspic'], [(t + j, .4, r + 12, g) for j, g in ((0, 1), (.5, .5), (1.5, .8), (2, .5), (3, .9), (3.5, .5))], .65)
        p.cal('c', C['kornok'], [(t + j, .3, n, g) for j, g in ((0, .9), (1.5, .75), (3, .8)) for n in ses(a, 55, 70)[:2]], .55); p.cal('c', C['gran'], [(t, 1, 0, .9), (t + 2.5, 1, 0, .6)], .6)
        if i % 8 == 0: p.cal('c', C['zil'], [(t, 4, 0, .8)], .6)
    p.cal('b', C['flut'], [q for q in M1 + M2 if q[1] > .5], .85); p.cal('b', C['flutk'], [q for q in M1 + M2 if q[1] <= .5], .85); p.cal('b', C['klar'], M1 + M2, .62, -12); p.cal('b', C['kpizz'], M1 + M2, .6); p.cal('b', C['marimba'], M1 + M2, .5, -12); p.cal('b', C['glock'], [q for q in M2 if q[1] >= 1], .4, 12)
    p.cal('c', C['korno'], M2, .6, -12); p.cal('c', C['korno'], [(0, 1.5, 'D4'), (2, 1.5, 'A4', .8), (8, 1.5, 'C4'), (10, 1.5, 'G4', .8), (16, 1.5, 'D4'), (18, 1.5, 'F#4', .8), (24, 1.5, 'E4'), (28, 3, 'C#4', .9)], .7)
    yazmuz('b3kovala', p, -18, 96)

def m3_davul(C, M):
    """100 bpm, re ekseni, 8 ölçü, seyrek: taşların önüne geçmez. a = maraka + kalp gibi davul + ince halı, b = 'şimdi sen' neşesi"""
    p = Parca3(100, 8, 33)
    for i in range(8):
        t = i * 4; p.cal('a', C['maraka'], [(t + j * .5, .2, 0, .9 if j % 2 else .45) for j in range(8)], .5); p.cal('a', C['kalp'], [(t, .5, 0, 1), (t + 2, .5, 0, .7)], .8, oynak=.003); p.cal('a', C['klave'], [(t + j, .2, 0, .7) for j in ((0, 1.5, 3) if i % 2 == 0 else (1, 2))], .4)
        a = ('D', 'D', 'G', 'D', 'Bm', 'G', 'D', 'D')[i]; q = M.ses(a, 55, 70); p.cal('a', C['vsus'], [(t, 4, q[-1], .7), (t, 4, q[-2], .7)], .16); p.cal('a', C['csus'], [(t, 4, 50, .7)], .16); p.cal('a', C['bpizz'], [(t, 1, 38, .9), (t + 2.5, .5, 45, .6)], .6)
        p.cal('b', C['konga'], [(t + j, .3, 0, g) for j, g in ((0, .7), (.75, .45), (1.5, .75), (2.5, .5), (3, .75), (3.5, .45))], .7); p.cal('b', C['devel'], [(t + 1, .5, 0, .6), (t + 3, .5, 0, .65)], .6); p.cal('b', C['tef'], [(t + 1, .3, 0, .6), (t + 3, .3, 0, .7)], .5)
        p.cal('b', C['vpizz'], [(t + j, .4, n, .8) for j in (.5, 1.5, 2.5, 3.5) for n in M.ses(a, 60, 74)[1:3]], .5); p.cal('b', C['fagot'], [(t, .4, 50, .8), (t + 2, .4, 57, .6)], .5)
    p.cal('b', C['klark'], [(3, .4, 'D5'), (3.5, .4, 'F#5'), (11, .4, 'B4'), (11.5, .4, 'D5'), (19, .4, 'F#5'), (19.5, .4, 'D5'), (27, .4, 'A4'), (27.5, .4, 'B4'), (28, .5, 'D5')], .6); yazmuz('b3davul', p, -23, 80)

def m3_kayma(C, M):
    """152 bpm, 16 ölçü, re majör: kara kumda kayış; yaylı koşusu, tef, ksilofon, aşağı kayan çizgiler"""
    B, ses, kok = M.B, M.ses, M.kok; p = Parca3(152, 16, 35); A = ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A', 'G', 'D', 'Em', 'Bm', 'G', 'D', 'A', 'A']
    m1 = B(1, [('A5', .5), ('F#5', .5), ('D5', .5), ('F#5', .5), ('A5', 1), ('D6', 1), ('C#6', .5), ('B5', .5), ('A5', .5), ('B5', .5), ('A5', 2), ('F#5', .5), ('D5', .5), ('B4', .5), ('D5', .5), ('F#5', 1), ('B5', 1), ('A5', .5), ('G5', .5), ('F#5', .5), ('E5', .5), ('D5', 2),
                  ('A5', .5), ('F#5', .5), ('D5', .5), ('F#5', .5), ('A5', 1), ('D6', 1), ('E6', .5), ('D6', .5), ('C#6', .5), ('B5', .5), ('C#6', 2), ('B5', .5), ('D6', .5), ('G6', 1), ('F#6', .5), ('E6', .5), ('D6', 1), ('E6', .5), ('D6', .5), ('C#6', .5), ('B5', .5), ('A5', 2)])
    m2 = B(9, [('B5', 1.5), ('A5', .5), ('G5', 1), ('B5', 1), ('A5', 1.5), ('F#5', .5), ('D5', 2), ('G5', 1.5), ('F#5', .5), ('E5', 1), ('G5', 1), ('F#5', 1.5), ('D5', .5), ('B4', 2), ('B5', .5), ('D6', .5), ('G6', 1), ('F#6', .5), ('D6', .5), ('B5', 1), ('A5', .5), ('D6', .5), ('F#6', 1), ('D6', .5), ('F#6', .5), ('A6', 1),
                  ('G6', .5), ('F#6', .5), ('E6', .5), ('D6', .5), ('C#6', .5), ('B5', .5), ('A5', .5), ('G5', .5), ('E5', .5), ('F#5', .5), ('G5', .5), ('A5', .5), ('B5', .5), ('C#6', .5), ('E6', .5), ('G6', .5)])
    p.cal('a', C['flutk'], [q for q in m1 + m2 if q[1] <= .5], .7); p.cal('a', C['flut'], [q for q in m1 + m2 if q[1] > .5], .62); p.cal('a', C['ksilo'], m1, .5); p.cal('a', C['kpizz'], m2, .5, -12); p.cal('a', C['korno'], m2, .5, -24); p.cal('a', C['glock'], [q for q in m2 if q[1] >= 1], .4)
    for i, a in enumerate(A):
        t = i * 4; r = kok(a, 38); q = ses(a, 60, 76); p.cal('a', C['bpizz'], [(t, .5, r, 1), (t + 2, .5, r + 7 if r < 43 else r - 5, .85), (t + 3.5, .5, r, .5)], .85); p.cal('a', C['cspic'], [(t + j * .5, .3, r + 12, .9 if j % 4 == 0 else .5) for j in range(8)], .5)
        p.cal('a', C['vspic'], [(t + j * .5, .3, q[(j % 3)], .85 if j % 2 else .5) for j in range(8)], .55); p.cal('a', C['kspic'], [(t + j, .3, n, .6) for j in (1, 1.5, 3, 3.5) for n in ses(a, 67, 81)[1:3]], .4)
        p.cal('a', C['tef'], [(t + 1, .3, 0, 1), (t + 3, .3, 0, 1), (t + 3.5, .3, 0, .5)], .6); p.cal('a', C['maraka'], [(t + j * .5, .2, 0, .9 if j % 2 else .5) for j in range(8)], .6); p.cal('a', C['dev'], [(t, .5, 0, .8), (t + 1.5, .5, 0, .5), (t + 2, .5, 0, .7)], .6); p.cal('a', C['konga'], [(t + 1, .3, 0, .6), (t + 2.5, .3, 0, .6), (t + 3, .3, 0, .7)], .55)
    p.cal('a', C['zil'], [(0, 4, 0, .7), (32, 4, 0, .7)], .55); yazmuz('b3kayma', p, -18, 96)

def m3_kor(C, M):
    """72 bpm, 8 ölçü. a = parlayan nehrin merakı (arp, halı, kalp), b = kavuşma: yavrunun ezgisi piyano + yaylı + korno"""
    p = Parca3(72, 8, 37); A = ['D', 'G', 'D', 'A', 'G', 'Bm', ('Em', 'A'), 'D']
    for i, a in enumerate(A):
        for y, k in enumerate(a if isinstance(a, tuple) else (a,)):
            d = 2 if isinstance(a, tuple) else 4; t = i * 4 + y * 2; q = M.ses(k, 57, 88); p.cal('a', C['arp'], [(t + j * .5, 1.5, q[z % len(q)], .9 - .06 * j) for j, z in enumerate((0, 2, 4, 5, 6, 5, 4, 2)[:d * 2])], .55); s = M.ses(k, 54, 72)
            p.cal('a', C['vsus'], [(t, d, s[-1], .8), (t, d, s[-2], .7)], .26); p.cal('a', C['csus'], [(t, d, M.kok(k, 40), .8)], .28); w = M.ses(k, 50, 74)
            p.cal('b', C['piyano'], [(t + j * .5, 1.2, w[(0, 2, 3, 4, 3, 2, 4, 3)[j]], [.8, .55, .65, .5][j % 4]) for j in range(d * 2)], .5); p.cal('b', C['piyano'], [(t, 2, M.kok(k, 36), .7)], .5); p.cal('b', C['bpizz'], [(t, 1, M.kok(k, 38), .8)], .6); p.cal('b', C['ksus'], [(t, d, M.ses(k, 66, 79)[1], .6)], .2)
        p.cal('a', C['kalp'], [(i * 4, .5, 0, .8), (i * 4 + .5, .5, 0, .5)], .5)
    E = M.B(1, M.EZGI); p.cal('b', C['ksus'], E, .72); p.cal('b', C['flut'], E, .5); p.cal('b', C['csus'], E, .5, -12); p.cal('b', C['glock'], [q for q in E if q[1] >= 1.5], .3, 12); p.cal('b', C['korno'], [(16, 4, 'D4', .7), (20, 4, 'F#4', .7), (24, 2, 'G4', .6), (26, 2, 'E4', .6), (28, 4, 'F#4', .7)], .45); yazmuz('b3kor', p, -20, 96)

def m3_zirve(C, M):
    """116 bpm, 16 ölçü, re majör: babanın sırtında zirveye. a = görkemli yürüyen davul + yaylı motor, b = yavrunun ezgisi kornoda, geniş"""
    B, ses, kok = M.B, M.ses, M.kok; p = Parca3(116, 16, 39); A = M.AK1 + M.AK2
    for i, a in enumerate(A):
        t = i * 4
        for y, k in enumerate(M.yari(a)):
            u = t + y * 2; r = kok(k, 38); q = ses(k, 52, 72); p.cal('a', C['cspic'], [(u + j * .5, .4, q[[0, 2, 1, 2][j] % len(q)], 1 if j == 0 else .6) for j in range(4)], .7); p.cal('a', C['vspic'], [(u + j * .5, .3, ses(k, 62, 78)[[0, 1, 2, 1][j]], .9 if j % 2 == 0 else .5) for j in range(4)], .6); p.cal('a', C['bspic'], [(u, .5, r, 1), (u + 1.5, .5, r, .7)], .7); p.cal('a', C['bpizz'], [(u, 1, r, .9)], .6)
            p.cal('b', C['csus'], [(u, 2, kok(k, 43), .9)], .4); p.cal('b', C['vsus'], [(u, 2, ses(k, 57, 72)[-1], .8), (u, 2, ses(k, 57, 72)[-2], .8)], .32)
        p.cal('a', C['dev'], [(t, 1, 0, 1), (t + 2, 1, 0, .8), (t + 3.5, 1, 0, .55)], .75); p.cal('a', C['tom'], [(t + j, .3, 0, g) for j, g in ((1, .7), (1.5, .35), (2.5, .4), (3, .75), (3.75, .4))], .55); p.cal('a', C['maraka'], [(t + j * .5, .2, 0, .9 if j % 2 else .5) for j in range(8)], .5)
        p.cal('b', C['gran'], [(t, 1, 0, .9)], .55); p.cal('b', C['tef'], [(t + 1, .3, 0, .6), (t + 3, .3, 0, .7)], .4); g = ses(M.yari(a)[0], 62, 90); p.cal('b', C['arp'], [(t + j * .5, 1, g[z % len(g)], .7) for j, z in enumerate((0, 2, 4, 6, 5, 4, 3, 2))], .4)
        if i % 8 == 0: p.cal('b', C['zil'], [(t, 4, 0, .8)], .6)
        if i % 8 == 7: p.cal('a', C['tom'], [(t + 2 + j * .25, .3, 0, .35 + .08 * j) for j in range(8)], .6); p.cal('b', C['zilk'], [(t, 4, 0, .8)], .5)
    E = B(1, M.EZGI) + B(9, M.EZGI2); p.cal('b', C['korno'], E, .95, -12); p.cal('b', C['ksus'], E, .72); p.cal('b', C['vsus'], E, .5, -12); p.cal('b', C['flut'], E, .5); p.cal('b', C['glock'], [q for q in E if q[1] >= 1], .4, 12); yazmuz('b3zirve', p, -18, 96)

def m3_patlama(C, M):
    """büyük patlama: 14 sn tek seferlik, vuruş = saniye. Çizelge patlama.js'in başındaki "Saatler": 0,35 pop · 2 doruk · 3, 4 çiçek · 5 kalp · 6 yıldız · 7 ayak izi · 8,0–9,2 yedi nota · 9,5 tam akor · 10–14 yağmur"""
    p = Parca3(60, 5, 41); a = 'a'; c = lambda ad, L, g, k=0: p.cal(a, C[ad], L, g, k, oynak=.002)
    c('zilk', [(.35, 3, 0, 1)], .9); c('tom', [(.5 + j * .125, .3, 0, .18 + .055 * j) for j in range(12)], .7); c('timp', [(.5 + j * .25, .5, 0, .3 + .08 * j) for j in range(6)], .6)
    for j, n in enumerate((62, 64, 66, 67, 69, 71, 73)): t = .55 + j * .2; c('kspic', [(t, .2, n, .5 + .07 * j), (t, .2, n + 12, .4 + .07 * j)], .7); c('vspic', [(t, .2, n - 12, .5 + .07 * j)], .8)
    def tutti(t, d, k, g, zil=True):
        c('korno', [(t, d, n, 1) for n in M.ses(k, 50, 74)[1:5]], .62 * g); c('csus', [(t, d, M.kok(k, 38) + 12, 1), (t, d, M.kok(k, 38) + 19, .8)], .7 * g); c('vsus', [(t, d, n, 1) for n in M.ses(k, 60, 74)[:3]], .55 * g); c('ksus', [(t, d, n, 1) for n in M.ses(k, 72, 90)[:4]], .5 * g)
        c('bspic', [(t, 1, M.kok(k, 38), 1)], g); c('gran', [(t, 2, 0, 1)], .8 * g); c('dev', [(t, 1, 0, 1)], .7 * g); c('zil', [(t, 5, 0, 1)] if zil else [], .8 * g); c('arp', [(t + j * .05, 2, n, .9) for j, n in enumerate(M.ses(k, 57, 92)[:12])], .5 * g)
    tutti(2, 1, 'D', 1); tutti(3, 1, 'G', .7, False); tutti(4, 1, 'D', .75, False); tutti(5, 1, 'G', .95); tutti(6, 1, 'Bm', .75, False); tutti(7, 1, 'A', .95); tutti(9.5, 2.5, 'D', 1.1); tutti(12, 2, 'D', .32, False)
    E = [(2, .25, 'D5'), (2.25, .25, 'F#5'), (2.5, .5, 'A5'), (3, .25, 'B5'), (3.25, .25, 'A5'), (3.5, .5, 'G5'), (4, .75, 'F#5'), (4.75, .25, 'A5'), (5, .75, 'B5'), (5.75, .25, 'G5'), (6, .5, 'D6'), (6.5, .5, 'F#6'), (7, 1, 'E6'), (9.5, 2.4, 'D6'), (12, .5, 'A5', .6), (12.5, .5, 'F#5', .5), (13, 1.5, 'D5', .5)]
    c('ksus', E, .9); c('korno', E, .95, -12); c('flut', E, .6); c('glock', E, .5, 12); c('tom', [(7, .5, 0, 1), (7.24, .5, 0, .9)], .9); c('timp', [(7, .5, 0, .9), (7.24, .5, 0, .8), (9.5, 1, 0, 1)], .7)
    for j, n in enumerate((62, 64, 66, 67, 69, 71, 73)): t = 8 + j * .2; c('glock', [(t, 2, n + 12, .7 + .05 * j)], .9); c('arp', [(t, 1.2, n + 12, .9)], .9); c('kpizz', [(t, .4, n + 12, .9)], .8); c('marimba', [(t, .5, n, 1)], .8)
    c('csus', [(8, 1.5, 45, .8)], .5); c('vsus', [(8, 1.5, 64, .8), (8, 1.5, 69, .8)], .45); c('ucgen', [(10 + j * .5, 1, 0, .8 - .08 * j) for j in range(8)], .8); r = np.random.default_rng(42)
    c('glock', [(10 + j * .25, 1, int(r.choice([86, 90, 93, 98])), .5 * (1 - j / 18)) for j in range(16)], .5); Y = p.bitir(-14.5)['a']
    n = n_(15.0); y = kenar(Y[:, :n], .01, 1.6); y = sinirla(y * db(-15.5 - lufs(y)), -2)      # döngü değil: bir kez çalar, 15. sn'de söner
    wavfile.write(os.path.join(WAV, 'm_b3patlama_a.wav'), SR, y.T.astype(np.float32)); yaz_js('muzik_b3patlama.js', 'SES_EFEKT', {'patlamaMuzik': {'s': 15.0, 'b': base64.b64encode(mp3(y, 112)).decode()}}); print('patlama LUFS %.1f anlık %.1f tepe %.2f' % (lufs(y), lufs(y, True), np.abs(y).max()))
MUZ3 = {'kovala': m3_kovala, 'davul': m3_davul, 'kayma': m3_kayma, 'kor': m3_kor, 'zirve': m3_zirve, 'patlama': m3_patlama}

if __name__ == '__main__':
    L = sys.argv[1:] or ['efekt', 'ortam', 'muzik']
    if any(a.startswith('efekt') for a in L): efekt5()
    if 'ortam' in L: ortam5()
    if any(a.startswith('muzik') for a in L):
        C, M = takim3(); [f(C, M) for k, f in MUZ3.items() if 'muzik' in L or 'muzik:' + k in L]
