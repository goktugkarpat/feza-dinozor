"""T. rex'in bütün sesleri. Gerçek bizon böğürtüsü + timsah gürlemesi + buhar (nefes) + kurulmuş gırtlak modeli.
Hepsi iPad hoparlöründe dolgun duyulsun diye 90-250 Hz harmonikleriyle güçlendirilir; 2.5-5 kHz (kulak tırmalayan) bölge kısılır."""
from ortak import *

def agiz(x, egri, taban=0.12, N=1024):
    """Zamanla açılıp kapanan ağız/boğaz: egri = [(sn, [(Hz, genişlik, kazanç)...]) ...]"""
    H = N // 4; w = np.sqrt(np.hanning(N + 1)[:-1]); f = np.fft.rfftfreq(N, 1 / SR); X = np.concatenate([np.zeros(N), x, np.zeros(N)]); y = np.zeros_like(X); T = np.array([e[0] for e in egri]); P = np.array([e[1] for e in egri], float)
    for i in range(0, len(X) - N, H):
        t = (i - N / 2) / SR; p = np.array([[np.interp(t, T, P[:, a, b]) for b in range(3)] for a in range(P.shape[1])])
        g = taban + sum(k / (1 + ((f - F) / B) ** 2) for F, B, k in p); y[i:i + N] += w * np.fft.irfft(np.fft.rfft(w * X[i:i + N]) * g, N) / 2
    return y[N:N + len(x)]
def girtlak(f0, tohum=1, oynak=0.025, alt=0.35):
    """Ses telleri: f0 dizisi (Hz). alt = iki katlı salınım (hırıltı)"""
    n = len(f0); f = f0 * (1 + oynak * yavas(n, 14, tohum) + oynak * 0.5 * yavas(n, 55, tohum + 1)); faz = np.cumsum(f) / SR; k = faz % 1; tek = (np.floor(faz) % 2)
    d = np.where(k < .55, (k / .55) ** 2 * (1 - k / .55) * 6.75, 0); d = d * (1 - alt * tek); x = np.diff(d, prepend=0) * SR / 400
    return x / rms(x)
def kalin(x, g=0.5, a=55, b=140):
    """alt perdeden küçük hoparlörde duyulan harmonikler üretir"""
    s = bp(x, a, b); s = s / (np.max(np.abs(s)) + 1e-9); h = bp(np.tanh(3 * s) + 0.6 * np.abs(s) ** 1.5, 90, 420); return x + g * h * np.max(np.abs(x))
def son_isle(x, tiz=6500):
    x = hp(x, 34, 2); x = peq(x, 170, 2.5, .8); x = peq(x, 330, -1.5, 1.2); x = peq(x, 3300, -5, .8); return lp(x, tiz, 2)
BIZ, BIZ2 = 'nps/bison-yell-YELLMM8K2005914Bison.mp3', 'nps/bison-yell-YELLMM8K2005918Bison.mp3'
TIM, BUH = 'ia/alligator_bellow.mp3', 'nps/blackgrowler-yell-NorrisBlackGrowler.mp3'
KIR = 'nps/soundscapes-yell-YELLChopKindling20160913T0011.mp3'
IR = ir_orman(2.0, 5, 2200, .3, 70); IR_KISA = ir_orman(.7, 6, 2600, .3, 20)

def kukreme(tohum=1, sure=2.5, tepeF=88, w=(1, .75, 1, .5), hizK=1.0, f0=None):
    """Ses, ağız açılırken (klip 0.78 sn) başlar: ~0.2 sn'de kabarır, ağız kapanırken (1.6 sn) göğüs titreşimiyle söner."""
    N = n_(sure + .2); T = np.arange(N) / SR; q = sure / 2.5
    b1 = kenar(oku(BIZ, 1.62, 1.22), .06, .15); b1 = tepe(hiz(b1, hizK * np.interp(np.linspace(0, 1, 200000), [0, .25, 1], [.60, .70, .50])))
    b2 = tepe(hiz(kenar(oku(BIZ2, 9.68, 1.15), .03, .2), .60 * hizK)); b3 = tepe(uzat(hiz(kenar(oku(BIZ, 5.55, .75), .05, .1), .74 * hizK), 1.5 * q))
    t1 = tepe(hp(hiz(kenar(oku(TIM, [4.85, 9.05, 13.05][tohum % 3], 1.75), .05, .3), .78 * hizK), 45))
    hay = np.zeros(N); koy(hay, b1, .0, 1.0 * w[0]); koy(hay, b3, .22 * q, .55 * w[0]); koy(hay, b2, .78 * q, .8 * w[0]); koy(hay, t1, .0, .8 * w[1]); koy(hay, t1, .9 * q, .45 * w[1])
    f = np.interp(T / q, *zip(*(f0 or [(0, .62), (.28, 1.06), (.7, 1), (1.2, .86), (1.7, .6), (2.5, .38)]))) * tepeF; g = girtlak(f, tohum, .025, .4); g2 = girtlak(f * 1.503, tohum + 9, .03, .3); g3 = girtlak(f * 2.01, tohum + 19, .03, .2)
    gir = tepe(g + .45 * g2 + .4 * g3) * zarf([(0, 0), (.08, .3), (.28, 1), (.9 * q, .95), (1.4 * q, .55), (1.9 * q, .14), (sure, 0)], N)
    x = hay * .85 + gir * .8 * w[2]
    x = agiz(x, [(0, [(200, 120, 1.1), (430, 160, .5), (950, 300, .2)]), (.22, [(290, 150, 1.1), (680, 200, 1.1), (1400, 420, .7)]), (.9 * q, [(270, 150, 1.1), (600, 200, .95), (1280, 400, .55)]), (1.6 * q, [(210, 130, 1.1), (440, 160, .45), (980, 300, .15)]), (sure, [(170, 120, 1), (380, 150, .25), (850, 300, .06)])], .22)
    x = tepe(x) * zarf([(0, .25), (.14, .75), (.3, 1), (1.0 * q, 1), (1.6 * q, .62), (2.1 * q, .3), (sure + .15, 0)], N); e = izle(x, .003, .02)
    h = oku(BUH, 6 + tohum * 3, sure + 1)[:N]; h = bp(h / rms(h), 350, 4200, 2); h = agiz(h, [(0, [(600, 250, .8), (1600, 500, .5), (2700, 700, .15)]), (.25, [(800, 300, 1), (1700, 500, .7), (2900, 800, .25)]), (sure, [(450, 250, .7), (1200, 500, .3), (2400, 700, .05)])], .05)
    x = x + tepe(h) * (zarf([(0, 0), (1.4 * q, 0), (1.85 * q, .13), (sure - .1, .05), (sure + .1, 0)], N) + e * .30 * w[3])
    gog = tepe(lp(girtlak(f * .5 + 4, tohum + 4, .02, .1), 130)) * zarf([(0, 0), (.3, 1), (1.1 * q, .9), (1.9 * q, .3), (sure, 0)], N); x = x + .28 * gog
    x = kalin(doy(tepe(x), 1.8), .4); x = sikistir(tepe(x), -13, 2, .03, .2)
    return yanki(tepe(denge(kenar(x, .02, .25), 'kukre')), IR, .15)
def uzak(x, ek=1.6):
    x = np.concatenate([x, np.zeros(n_(ek))]); u = lp(hp(x, 70, 2), 950, 2); y = .55 * u + .9 * sg.fftconvolve(u, ir_orman(3.6, 11, 1100, .5, 40))[:len(u)]
    for d, g in ((.62, .34), (1.17, .2), (1.8, .1)): koy(y, lp(u, 600, 2), d, g)
    return kenar(tepe(peq(y, 160, 4, .8)), .05, 1.2)
def homurtu(k):
    if k == 0: x = hiz(oku(BIZ2, 23.0, 1.9), .7); f = [58, 66, 48]
    elif k == 1: x = hiz(oku(BIZ, 9.22, .8), .56); f = [50, 74, 46]
    else: x = hiz(oku(BIZ2, 26.1, 1.95), .74); f = [66, 56, 42]
    x = kenar(tepe(hp(x, 45)), .12, .5); n = len(x); T = np.linspace(0, 1, n); g = tepe(girtlak(np.interp(T, [0, .45, 1], f), 20 + k, .04, .5)); e = izle(x, .01, .08); e /= e.max()
    x = x + .4 * g * e; h = tepe(bp(gurultu(n, 40 + k), 300, 2200, 2)) * e * .10; x = agiz(x + h, [(0, [(190, 120, 1), (430, 150, .4), (950, 250, .1)]), (n / SR * .5, [(230, 130, 1), (520, 170, .6), (1150, 300, .25)]), (n / SR, [(170, 110, 1), (380, 140, .3), (850, 250, .05)])], .15)
    return yanki(tepe(denge(kalin(doy(tepe(x), 1.6), .4), 'homur')), IR, .12)
def ufle(sure, z, F, tohum=3, titre=None, kay=8.0):
    """burun/ağızdan hava"""
    n = n_(sure); h = oku(BUH, kay, sure + .5)[:n]; h = .5 * h / rms(h) + .5 * gurultu(n, tohum); h = agiz(bp(h, 160, 6000, 2), F, .02); h = tepe(h) * zarf(z, n) * (1 + .16 * yavas(n, 9, tohum))
    if titre is not None: f = titre * (1 + .1 * yavas(n, 6, tohum)); h *= .45 + .55 * np.clip(np.sin(2 * np.pi * np.cumsum(f) / SR) * 1.6, -1, 1)
    return h
def koklama():
    """klip zamanlarıyla: üç kısa çekiş (0/0.17/0.34), sıcak üfleme (0.62), dört çekiş daha (0.98..1.46)"""
    y = np.zeros(n_(2.1))
    for i, (t, g) in enumerate(((0, .75), (.17, .9), (.34, 1), (.98, .8), (1.14, .9), (1.30, 1), (1.46, .9))):
        s = .15; k = i % 4; a = ufle(s, [(0, 0), (.035, 1), (.1, .7), (s, 0)], [(0, [(460 + 25 * k, 160, 1), (1200, 300, .9), (2400, 500, .35)]), (s, [(680 + 25 * k, 200, 1), (1700, 350, 1), (3000, 600, .4)])], 30 + i, kay=6 + i); g0 = tepe(girtlak(np.linspace(66, 92, len(a)), i, .05, .3)) * izle(a, .006, .04); koy(y, a + .35 * lp(g0, 500), t, g)
    b = ufle(.5, [(0, 0), (.07, .9), (.25, .5), (.5, 0)], [(0, [(400, 200, 1), (950, 300, .6), (1900, 500, .2)]), (.5, [(270, 150, 1), (700, 250, .3), (1600, 500, .05)])], 44); koy(y, b, .58, .6)
    return yanki(tepe(denge(kalin(tepe(y), .3, 60, 200), 'nefes')), IR_KISA, .06)
def hapsir_al():
    """haa.. haaaa.. (gülünç, tizleşen nefes çekişi). Klip: ah1 0.32, ah2 0.72, hapşu 1.15"""
    y = np.zeros(n_(.95))
    for i, (t, s, g, a, b) in enumerate(((.0, .30, .6, 135, 200), (.38, .43, 1, 165, 320))):
        h = ufle(s, [(0, 0), (s * .55, .8), (s * .9, 1), (s, 0)], [(0, [(500, 200, 1), (1200, 300, .6), (2500, 500, .2)]), (s, [(760, 220, 1), (1900, 350, .8), (3000, 500, .25)])], 60 + i, kay=12)
        v = girtlak(np.linspace(a, b, len(h)) * (1 + .035 * np.sin(np.arange(len(h)) / SR * 2 * np.pi * 8)), 70 + i, .02, .05); v = agiz(v, [(0, [(520, 120, 1), (1000, 200, .7), (2300, 400, .15)]), (s, [(660, 130, 1), (1250, 200, .9), (2400, 400, .2)])], .03); koy(y, h * .38 + tepe(v) * izle(h, .02, .05) * .9, t, g)
    return yanki(tepe(son_isle(y)), IR_KISA, .08)
def hapsir():
    """HAAP-ŞUUU + dudak titremesi + şaşkın 'mmp'. Patlama değil, sesli bir hapşırık: genizden 'haa' sonra uzun 'şuu'."""
    y = np.zeros(n_(2.3)); s = .55
    v = girtlak(np.interp(np.arange(n_(s)) / SR, [0, .07, .16, .3, s], [230, 290, 215, 150, 105]), 81, .02, .12); v = agiz(v, [(0, [(620, 120, 1), (1150, 200, .9), (2400, 400, .25)]), (.12, [(560, 120, 1), (1150, 200, .8), (2400, 400, .2)]), (.24, [(330, 100, 1), (900, 180, .5), (2200, 400, .1)]), (s, [(270, 100, 1), (700, 150, .3), (1800, 400, .03)])], .03); v = tepe(v) * zarf([(0, 0), (.05, .9), (.13, 1), (.28, .5), (s, 0)], len(v))
    a = ufle(.72, [(0, 0), (.05, .15), (.13, .8), (.2, 1), (.4, .5), (.72, 0)], [(0, [(700, 300, 1), (1500, 450, .6), (2800, 800, .2)]), (.18, [(900, 400, .4), (2300, 600, 1), (3300, 900, .7)]), (.4, [(700, 300, .5), (1900, 500, 1), (2900, 900, .4)]), (.72, [(500, 250, 1), (1300, 400, .5), (2300, 700, .1)])], 80)
    koy(y, v, 0, .95); koy(y, a, .02, .72)
    d = ufle(.8, [(0, 0), (.08, .8), (.4, .6), (.8, 0)], [(0, [(300, 150, 1), (850, 250, .7), (1700, 400, .2)]), (.8, [(220, 120, 1), (600, 200, .4), (1300, 400, .05)])], 83, titre=np.linspace(26, 14, n_(.8))); koy(y, d, .62, .5)
    q = agiz(girtlak(np.interp(np.linspace(0, 1, n_(.42)), [0, .4, 1], [110, 160, 98]), 85, .02, .1), [(0, [(260, 90, 1), (560, 150, .3), (1500, 400, .02)]), (.42, [(290, 90, 1), (520, 150, .3), (1500, 400, .02)])], .01); koy(y, tepe(q) * zarf([(0, 0), (.09, 1), (.25, .7), (.42, 0)], len(q)), 1.5, .42)
    return yanki(tepe(denge(kalin(doy(tepe(y), 1.3), .2, 90, 200), [-30, -22, -14, -8, -5, -3, -1, 0, 0, -1, -2, -3, -7, -13, -20, -30, -45], .55)), IR_KISA, .10)
def nefes(al, k=0):
    s = 1.05 if al else 1.35
    if al: h = ufle(s, [(0, 0), (s * .5, .8), (s * .85, 1), (s, 0)], [(0, [(380, 180, 1), (1000, 300, .5), (2100, 500, .15)]), (s, [(560, 200, 1), (1400, 350, .7), (2600, 500, .2)])], 90 + k, kay=3 + 2 * k)
    else: h = ufle(s, [(0, 0), (.3, 1), (.65, .6), (s, 0)], [(0, [(460, 220, 1), (1000, 300, .6), (2000, 500, .15)]), (s, [(250, 150, 1), (700, 250, .3), (1600, 500, .03)])], 95 + k, kay=15 + 2 * k)
    v = tepe(girtlak(np.linspace(*((46, 60) if al else (62, 40)), len(h)), 97 + k, .05, .4)); v = agiz(v, [(0, [(190, 100, 1), (420, 150, .3), (1000, 300, .03)]), (s, [(180, 100, 1), (400, 150, .3), (1000, 300, .03)])], .05); h = h * .7 + tepe(v) * izle(h, .02, .08) * (.25 if al else .55)
    return yanki(tepe(denge(kalin(h, .4), 'nefes', .7)), IR_KISA, .05)
def mirilti(k=0):
    """anne sevgisi: ağzı kapalı, güvercin gibi yumuşak uğultu + timsah titreşimi. Sıcak ve yuvarlak."""
    s = 2.9 if k == 0 else 2.3; n = n_(s); T = np.arange(n) / SR; f = np.interp(T / s, [0, .18, .5, .78, 1], [92, 122, 138, 116, 88] if k == 0 else [112, 146, 124, 118, 98]); f *= 1 + .012 * np.sin(2 * np.pi * 4.6 * T)
    e = zarf([(0, 0), (.35, .7), (s * .45, 1), (s * .75, .6), (s, 0)], n); p = 2 * np.pi * np.cumsum(f) / SR; u = .8 * np.sin(p) + .85 * np.sin(2 * p + .4) + .42 * np.sin(3 * p + 1) + .16 * np.sin(4 * p)
    tit = np.cumsum(23 * (1 + .06 * yavas(n, 5, 7))) / SR; am = 1 - .6 * (.5 + .5 * np.cos(2 * np.pi * tit)) ** 1.5; u = u * am
    t = tepe(lp(hiz(oku(TIM, 9.0, 1.9), .62), 420))[:n]; t = np.pad(t, (0, n - len(t))); h = tepe(bp(gurultu(n, 8), 250, 1300, 2)) * .05
    x = (tepe(u) + .38 * t * am + h) * e; return yanki(tepe(peq(lp(x, 1500, 2), 190, 2, .8)), ir_orman(1.4, 9, 1500, .2, 30), .10)

def ayak(k, yer='toprak'):
    """dev ayak: topuk (derin vuruş) + toprağın sıkışması + parmakların oturması + çevre titreşimi"""
    n = n_(1.5); y = np.zeros(n); f1 = [102, 94, 110, 98][k % 4]; m = n_(.6); t = np.arange(m) / SR
    v = np.sin(2 * np.pi * np.cumsum(46 + (f1 * 1.5 - 46) * np.exp(-t / .045)) / SR) * np.clip(t / .006, 0, 1) * np.exp(-t / .16); koy(y, doy(v, 2.6), 0, 1)
    v2 = np.sin(2 * np.pi * np.cumsum(f1 * (1 + .5 * np.exp(-t / .03))) / SR) * np.clip(t / .005, 0, 1) * np.exp(-t / .085); koy(y, doy(v2, 3), .004, .62)
    c = oku(KIR, [3.0, 8.45, 11.7, 14.95][k % 4], .8); i = np.argmax(np.abs(c)); c = tepe(hiz(c[max(0, i - 300):i + n_(.35)], .42)); koy(y, kenar(lp(c, 1300, 2), .003, .2), 0, .55)
    d = oku('vsco/VSCO 1 Percussion/drums/bass/' + ['bdrum_ff_1', 'bdrum_fff_1', 'bdrum_f_2', 'bdrum_fff_2'][k % 4] + '.wav'); koy(y, kenar(tepe(d)[:n_(1.1)], .002, .5), 0, .28)
    s = tepe(bp(gurultu(n_(.3), 210 + k, -3), 180, 1900, 2)) * zarf([(0, 0), (.012, 1), (.07, .4), (.3, 0)], n_(.3)); koy(y, s, .004, .30)   # toprak sıkışması
    if yer == 'toprak':
        e = oku('oga/sfx_breaking_and_falling/bfh1_rock_falling_0%d.ogg' % (1 + k % 4)); e = kenar(tepe(lp(hiz(e[:n_(.9)], .8), 3000, 2)), .02, .3)[:n_(.9)]; koy(y, e, .07, .10)
        koy(y, tepe(bp(gurultu(n_(.4), 220 + k, -3), 300, 2600, 2)) * zarf([(0, 0), (.1, .9), (.4, 0)], n_(.4)), .10, .07)
    else:
        ad = {'camur': ['slime_03', 'slime_10'], 'su': ['splash_05', 'splash_11']}[yer][k % 2]; e = oku('oga/water-splash-slime-sfx/%s.ogg' % ad); e = tepe(hiz(e, .5 if yer == 'camur' else .62))[:n_(1.2)]; koy(y, kenar(lp(e, 5200, 2), .004, .3), .012, .55 if yer == 'su' else .6)
        if yer == 'su': koy(y, tepe(bp(gurultu(n_(.8), 230 + k), 700, 5200, 2)) * zarf([(0, 0), (.06, 1), (.3, .4), (.8, 0)], n_(.8)), .03, .16)
    y = kalin(doy(tepe(y), 1.8), .45, 40, 110); y = denge(hp(y, 36, 2), 'ayak' if yer == 'toprak' else [-10, -5, -1, 0, 0, -.5, -2, -4, -6.5, -9, -11, -13, -16, -21, -27, -36, -45], .8); return kenar(tepe(yanki(tepe(y), ir_orman(1.1, 30 + k, 900, .3, 24), .16)), .001, .4)
def ayak_uzak(k):
    a = np.concatenate([ayak(k), np.zeros(n_(.8))]); u = lp(a, 700, 2); y = u + 1.1 * sg.fftconvolve(u, ir_orman(2.2, 50 + k, 700, .4, 30))[:len(u)]; y = denge(kalin(tepe(y), .9, 45, 130), 'gumbur', .9); return kenar(tepe(y), .012, 1.0)

def hepsi():
    k1 = kukreme(1); k2 = kukreme(2, 2.3, 78, (1, .95, .9, .5), .93, [(0, .8), (.2, 1.12), (.55, .9), (.85, 1.1), (1.4, .8), (2.5, .4)]); k3 = kukreme(3, 3.4, 98, (1, .7, 1.1, .45), 1.05, [(0, .55), (.35, .95), (.8, 1.12), (1.3, .95), (1.8, .6), (2.5, .36)]); S = {}
    # ad: (ses, hedef anlık LUFS)
    S['kukreme1'] = (k1, -13.5); S['kukreme2'] = (k2, -13.5); S['kukreme3'] = (k3, -13); S['kukremeuzak'] = (uzak(k3), -20)
    for i in range(3): S['homur%d' % (i + 1)] = (homurtu(i), -17)
    S['kokla'] = (koklama(), -19); S['hapsiral'] = (hapsir_al(), -19); S['hapsir'] = (hapsir(), -15)
    for i in range(2): S['nefesal%d' % (i + 1)] = (nefes(True, i), -24); S['nefesver%d' % (i + 1)] = (nefes(False, i), -22)
    S['mirilti1'] = (mirilti(0), -18); S['mirilti2'] = (mirilti(1), -18)
    for i in range(4): S['dev%d' % (i + 1)] = (ayak(i), -15.5)
    for i in range(2): S['devuzak%d' % (i + 1)] = (ayak_uzak(i), -20); S['devcamur%d' % (i + 1)] = (ayak(i, 'camur'), -15.5); S['devsu%d' % (i + 1)] = (ayak(i, 'su'), -15.5)
    return {a: duzey(kirp(x, -40, .25), h) for a, (x, h) in S.items()}
if __name__ == '__main__':
    S = hepsi(); L = list(S.items())
    for a, x in L: yaz(a, x)
    tayf('trex_a.png', L[:12]); tayf('trex_b.png', L[12:], 6000)
    for a, x in L: olc(a, x)
