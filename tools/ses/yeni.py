"""2. tur sesleri, tamamen sentez (numpy): efektler sesler/efekt.js'e eklenir/aynı adlının yerine geçer, neşeli koşu müziği -> sesler/muzik_kovala.js.
python tools/ses/yeni.py [efekt] [muzik]    ffmpeg: imageio_ffmpeg. Ham kayıt gerekmez, hoparlöre ses çalmaz."""
import sys, os, re, json, base64, subprocess, tempfile
from scipy.io import wavfile
import imageio_ffmpeg
from ortak import *
FF = imageio_ffmpeg.get_ffmpeg_exe(); SES = os.path.join(KOK, 'sesler'); PAY = .15
R = np.random.default_rng(12)

def T(s): return np.arange(n_(s)) / SR
def faz(f): return 2 * np.pi * np.cumsum(f) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def bos(s): return np.zeros(n_(s))
def ad(t, a, d): return np.clip(t / a, 0, 1) * np.exp(-t / d)

# ---- çalgılar ----
def can(m, s=.9, d=.28):
    t = T(s); f = hz(m); y = sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d / dk)) for k, g, dk in ((1, 1, 1), (2.0, .25, 1.6), (3.01, .18, 2.5), (5.4, .06, 4)) if f * k < 15000)
    return kenar(y * np.clip(t / .003, 0, 1), .001, .05)
def pirilti(s, tohum=1, alt=88, ust=108, adet=14):
    y = bos(s); r = np.random.default_rng(tohum)
    for i in range(adet): koy(y, can(int(r.integers(alt, ust)), .25, .06), i * (s - .26) / adet, .3 * r.uniform(.5, 1))
    return y
def marimba(m, s=.4):
    t = T(s); f = hz(m); y = np.sin(2 * np.pi * f * t) * np.exp(-t / .16) + .3 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t / .03) + .12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t / .008)
    return kenar(y * np.clip(t / .002, 0, 1), .001, .04)
def bas(m, s=.3):
    t = T(s); f = hz(m) * (1 + .12 * np.exp(-t / .03)); p = faz(f)
    return kenar((np.sin(p) + .5 * np.sin(2 * p) * np.exp(-t / .1) + .18 * np.sin(3 * p) * np.exp(-t / .05)) * ad(t, .006, .2), .002, .05)
def kazu(m, s, kay=0.0):
    t = T(s); f = hz(m) * (1 - .06 * np.exp(-t / .04) + kay * t / s) * (1 + .012 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - .1) / .15, 0, 1))
    p = faz(f); y = sum(np.sin(k * p) / k ** .8 for k in range(1, 22) if hz(m) * k < 9000)
    y = bp(y, 500, 1500) * 1.4 + bp(y, 1900, 3000) * .7 + lp(y, 500) * .25
    return kenar(y * (1 + .18 * gurultu(len(t), 3) * .3) * np.clip(t / .025, 0, 1), .004, .05)
def cirp(tohum):  # el çırpma
    s = .22; t = T(s); z = bp(gurultu(n_(s), tohum), 850, 2600)
    e = sum(np.where(t > d, np.exp(-(t - d) / .007), 0) for d in (0, .011, .022)) + np.where(t > .03, np.exp(-(t - .03) / .05), 0) * .7
    return kenar(z * e * .3, .001, .03)
def davul(f=110, s=.6, d=.16, tik=.12, tohum=1):
    t = T(s); p = faz(f * (1 + .55 * np.exp(-t / .025)))
    y = np.sin(p) * np.exp(-t / d) + .35 * np.sin(1.59 * p) * np.exp(-t / (d * .45)) + .18 * np.sin(2.3 * p) * np.exp(-t / (d * .25))
    y += tik * lp(gurultu(n_(s), tohum), 1100) * np.exp(-t / .018)
    return kenar(y * np.clip(t / .004, 0, 1), .002, .08)
def salla(tohum, s=.09):
    t = T(s); return kenar(hp(gurultu(n_(s), tohum), 5200) * ad(t, .012, .025) * .25, .002, .02)
def blok(f, s=.12):
    t = T(s); return kenar((np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t / .01)) * ad(t, .001, .025), .001, .02)

# ---- karakter sesleri ----
def agizli(f0, F, s, z, tiz=3500, tohum=1):
    """yumuşak ağız sesi: f0 ve F (formant listesi: (frekans dizisi, genişlik oranı, kazanç))"""
    n = n_(s); p = faz(f0); y = sum(np.sin(k * p) / k ** 1.25 for k in range(1, 40) if np.max(f0) * k < tiz)
    N = 1024; H = 256; w = np.hanning(N + 1)[:-1]; x = np.concatenate([np.zeros(N), y, np.zeros(N)]); o = np.zeros_like(x); nn = np.zeros_like(x); f = np.fft.rfftfreq(N, 1 / SR)
    for i in range(0, len(x) - N, H):
        j = min(n - 1, max(0, i - N // 2)); G = .06 + sum(g * np.exp(-((f - F_[j]) / (F_[j] * b)) ** 2) for F_, b, g in F)
        o[i:i + N] += w * np.fft.irfft(np.fft.rfft(w * x[i:i + N]) * G); nn[i:i + N] += w * w
    return kenar((o / np.maximum(nn, .3))[N:N + n] * z, .01, .06)
def boru(notalar, s, tiz=1.0):
    """komik trombon 'höööt': notalar = [(sn, midi)] zarf"""
    t = T(s); f = hz(zarf(notalar, len(t))) * (1 + .022 * np.sin(2 * np.pi * 6 * t) * np.clip((t - .35) / .3, 0, 1))
    z = zarf([(0, 0), (.07, 1), (.16, .78), (.4, 1), (s - .28, .85), (s, 0)], len(t))
    F1 = zarf([(0, 330), (.2, 520), (s, 400)], len(t)); F2 = zarf([(0, 800), (.2, 1350 * tiz), (s, 950)], len(t))
    return agizli(f, [(F1, .35, 1.0), (F2, .22, .55)], s, z, 3200 * tiz)
def homur(notalar, s, F=(380, 900), burun=True):
    """sevimli kapalı ağız 'hmm-mm'"""
    t = T(s); f = hz(zarf([q[:2] for q in notalar], len(t))) * (1 + .012 * np.sin(2 * np.pi * 5 * t))
    z = zarf([(a, g) for a, _, g in notalar], len(t))
    return lp(agizli(f, [(np.full(len(t), F[0] * .75), .4, 1.0), (np.full(len(t), F[1]), .25, .35)], s, z, 2200), 2400)
def islik(f, s, z):
    return kenar(np.sin(faz(f)) * z + .12 * np.sin(2 * faz(f)) * z + .025 * bp(gurultu(len(f), 9), 1500, 5000) * z, .01, .05)

def efektler():
    E = {}  # ad: (ses, hedef anlık LUFS, kbit)
    def e(a, x, L, kb=64): E[a] = (x, L, kb)
    for i, m in enumerate((76, 79, 81, 84, 88)):  # meyve: beş sesli dizide yükselen çın
        y = bos(.8); koy(y, can(m, .7, .16), 0); koy(y, can(m + 7, .6, .12), .045, .5); koy(y, marimba(m - 12, .3), 0, .4); e('meyveAl%d' % (i + 1), y, -19)
    for i, m in enumerate((72, 74, 76, 77, 79, 81, 83)):  # gökkuşağı taşları: yedi nota
        y = bos(1.7); koy(y, can(m, 1.6, .55), 0); koy(y, can(m + 12, 1.2, .3), .06, .45); koy(y, can(m - 12, 1.2, .4), 0, .35); koy(y, pirilti(1.0, i + 2), .1, .55); e('tasAl%d' % i, y, -17)
    y = bos(2.6)
    for t, m, s in ((0, 72, .14), (.15, 76, .14), (.3, 79, .14), (.45, 84, .5), (.95, 81, .16), (1.12, 84, 1.1)):
        koy(y, can(m + 12, 1.3, .35), t, .5); koy(y, kazu(m - 12, s), t, .16); koy(y, can(m, 1.4, .45), t, .7); koy(y, can(m + 4, 1.2, .35), t, .3)
    koy(y, pirilti(1.6, 8, adet=26), .5, .5); koy(y, davul(100, .7), .45, .5); koy(y, davul(100, .7), 1.12, .6); e('fanfar', y, -16, 96)
    # mantar: boing
    t = T(.75); f = zarf([(0, 150), (.09, 330), (.75, 520)], len(t)) * (1 + .28 * np.exp(-t / .22) * np.sin(2 * np.pi * 13 * t)); p = faz(f)
    e('mantar', kenar((np.sin(p) + .35 * np.sin(2 * p) + .15 * np.sin(3 * p)) * ad(t, .006, .25), .002, .1), -18)
    # meyve atma: fiyuv
    t = T(.55); f = zarf([(0, 500), (.22, 1500), (.55, 800)], len(t)); z = zarf([(0, 0), (.06, 1), (.3, .8), (.55, 0)], len(t))
    e('meyveAt', islik(f, .55, z) * .7 + bp(gurultu(len(t), 4), 700, 2600) * z * .08, -21)
    t = T(.3); e('meyveYer', kenar(np.sin(faz(260 * np.exp(-t / .12) + 90)) * ad(t, .003, .07) + lp(gurultu(len(t), 5), 900) * np.exp(-t / .03) * .2, .002, .05), -22)
    for k, (a, b) in enumerate(((50, 47), (53, 48), (48, 52))):  # ham!
        y = bos(.75); s = .5; tt = T(s); f = hz(zarf([(0, a + 3), (.12, a + 5), (.42, b), (.5, b)], len(tt))); z = zarf([(0, 0), (.03, 1), (.16, .8), (.3, .15), (.37, .8), (.5, 0)], len(tt))
        ag = zarf([(0, 750), (.14, 800), (.28, 300), (.36, 620), (.5, 250)], len(tt))
        koy(y, agizli(f, [(ag, .3, 1.0), (ag * 1.9, .22, .4)], s, z, 3000), 0); koy(y, blok(190, .1), .27, .35); e('ham%d' % (k + 1), y, -18)
    # minik geğirti + mutlu "mmm"
    y = bos(1.9); s = .42; tt = T(s); f = hz(zarf([(0, 43), (.12, 47), (.42, 41)], len(tt))) * (1 + .07 * np.sin(2 * np.pi * 24 * tt)); z = zarf([(0, 0), (.05, 1), (.3, .7), (.42, 0)], len(tt))
    koy(y, agizli(f, [(zarf([(0, 350), (.2, 650), (.42, 400)], len(tt)), .3, 1), (np.full(len(tt), 1100), .25, .3)], s, z, 2400), 0, .7)
    koy(y, homur([(0, 52, 0), (.15, 55, 1), (.5, 57, .7), (.75, 62, 1), (1.15, 60, 0)], 1.15), .65, .9); e('gegirti', y, -19)
    # takılma: kaval aşağı kayar, pof, tahta blok, küçük "hop?"
    y = bos(1.9); tt = T(.6); f = zarf([(0, 1100), (.6, 280)], len(tt)) * (1 + .03 * np.sin(2 * np.pi * 9 * tt)); koy(y, islik(f, .6, zarf([(0, 0), (.04, 1), (.5, .8), (.6, 0)], len(tt))), 0, .55)
    koy(y, davul(95, .6, .14), .6, 1.1); koy(y, lp(gurultu(n_(.3), 6), 1200) * np.exp(-T(.3) / .08) * .15, .6)
    for i, (d, fr) in enumerate(((.78, 620), (.93, 500), (1.06, 410))): koy(y, blok(fr), d, .5 - .08 * i)
    tt = T(.45); koy(y, islik(zarf([(0, 420), (.45, 900)], len(tt)), .45, zarf([(0, 0), (.05, .7), (.45, 0)], len(tt))), 1.3, .4); e('takil', y, -17)
    # bacak arası: vızzz
    t = T(.9); z = zarf([(0, 0), (.3, .9), (.5, 1), (.9, 0)], len(t)); w = bos(.9); g = gurultu(len(t), 7)
    for a, b, c0, c1 in ((250, 600, 0, .4), (600, 1400, .2, .55), (1400, 3200, .35, .7)): w += bp(g, a, b) * zarf([(0, 0), (c0 + .01, .1), ((c0 + c1) / 2 + .1, 1), (min(.89, c1 + .25), .15), (.9, 0)], len(t)) * .12
    w += islik(zarf([(0, 380), (.45, 1250), (.9, 520)], len(t)), .9, z) * .4 * (1 + .3 * np.sin(2 * np.pi * 28 * t)); e('vizz', w, -18)
    for k, m in enumerate((84, 86, 88)):
        y = bos(1.4)
        for i, q in enumerate((0, 4, 7)): koy(y, can(m + q - 4 * (k == 0), 1.2, .35), i * .06, 1 - .2 * i)
        koy(y, pirilti(.9, 20 + k, adet=10), .12, .5); e('yildiz%d' % (k + 1), y, -18)
    # amaç balonu: tırmanan arp
    y = bos(1.5)
    for i, m in enumerate((67, 72, 76, 79, 84)): koy(y, marimba(m, .5), i * .09, .7); koy(y, can(m + 12, .8, .2), i * .09, .3)
    e('amac', y, -20)
    y = bos(1.4)
    for i in range(12): koy(y, can(int(R.choice((88, 91, 93, 96))), .2, .05), i * .09, .5 + .3 * np.sin(i))
    pass  # kelebek kaldırıldı (burna kuş tüyü konuyor: macera.py 'tuy')
    # KÜKREME yerine komik borazan: "höööt"
    # borazan kükremeler kapatıldı (ebeveyn, 23 Aralık 2026): kukreme* artık tools/ses/trex.py'nin gerçek kayıtlı sesleri; yeniden üretme
    # e('kukreme1', boru([(0, 44), (.18, 50), (.9, 50), (1.35, 49)], 1.35), -16, 80)
    # e('kukreme2', boru([(0, 46), (.15, 52), (.45, 52), (.55, 47), (.68, 48), (1.3, 50)], 1.3), -16, 80)
    # e('kukreme3', boru([(0, 48), (.15, 53), (.3, 52), (.42, 45), (.55, 48), (1.45, 48)], 1.45), -16, 80)
    # u = boru([(0, 44), (.25, 50), (1.0, 50), (1.6, 48)], 1.6); uz = bos(2.8); koy(uz, lp(u, 900), 0); koy(uz, lp(u, 600), .34, .3); koy(uz, lp(u, 450), .7, .12); e('kukremeuzak', uz, -22)
    # homurtu / mırıltı: yumuşak, sevimli
    e('homur1', homur([(0, 46, 0), (.15, 50, 1), (.42, 48, .3), (.6, 53, 1), (1.0, 52, 0)], 1.0), -20)
    e('homur2', homur([(0, 50, 0), (.12, 52, 1), (.55, 57, .8), (.8, 57, 0)], .8), -20)
    e('homur3', homur([(0, 53, 0), (.12, 55, 1), (.35, 52, .4), (.5, 52, .9), (.75, 48, .5), (1.1, 50, 0)], 1.1), -20)
    e('mirilti1', homur([(0, 50, 0), (.3, 52, 1), (.7, 55, .6), (1.1, 57, .9), (1.7, 52, .5), (2.2, 52, 0)], 2.2), -20)
    e('mirilti2', homur([(0, 55, 0), (.3, 57, .9), (.8, 53, .5), (1.2, 55, 1), (1.9, 50, 0)], 1.9), -20)
    # ayak: tok, alçak davul (iPad hoparlöründe duyulsun diye 90-200 Hz)
    for i, f in enumerate((92, 86, 98, 89)): e('dev%d' % (i + 1), davul(f, .7, .17, .1, 30 + i), -18, 72)
    for i, f in enumerate((88, 94)):
        y = davul(f, .7, .17, .08, 40 + i); koy(y, lp(gurultu(n_(.25), 41 + i), 800) * ad(T(.25), .02, .07) * .12, .03); e('devcamur%d' % (i + 1), y, -18, 72)
        y = davul(f + 10, .8, .15, .08, 50 + i); koy(y, bp(gurultu(n_(.45), 51 + i), 600, 3000) * ad(T(.45), .03, .11) * .09, .04); e('devsu%d' % (i + 1), y, -18, 72)
        e('devuzak%d' % (i + 1), lp(davul(f - 8, 1.1, .24, 0), 400), -23, 56)
    # horlama: yumuşak pır pır nefes + ince ıslık (iki kez)
    y = bos(3.6)
    for k in range(2):
        tt = T(.85); z = zarf([(0, 0), (.3, .8), (.65, 1), (.85, 0)], len(tt)); f = zarf([(0, 62), (.85, 85)], len(tt)); pir = .55 + .45 * np.sin(faz(zarf([(0, 17), (.85, 24)], len(tt))))
        koy(y, (lp(agizli(f, [(np.full(len(tt), 320), .5, 1.0), (np.full(len(tt), 800), .3, .3)], .85, z, 1800), 1500) + bp(gurultu(len(tt), 11), 250, 1100) * z * .04) * pir, k * 1.8, .9)
        tt = T(.7); z = zarf([(0, 0), (.08, 1), (.45, .5), (.7, 0)], len(tt)); koy(y, islik(zarf([(0, 1150), (.2, 1300), (.7, 620)], len(tt)), .7, z), k * 1.8 + .95, .22 + .06 * k)
    e('horla', y, -21)
    # dokunmalı anlar: yumurta tık-çıt (yükselen), 3'te çatırt + minik hapşuu
    def cit(s, tohum, f): tt = T(s); return kenar(bp(gurultu(len(tt), tohum), f * .6, f * 2.2) * np.exp(-tt / (s / 5)) * .4, .001, .01)
    for k, m in enumerate((79, 83, 86)):
        y = bos(1.9 if k == 2 else .5); koy(y, blok(hz(m - 12), .12), 0, .8); koy(y, cit(.07, 80 + k, 3200), .07, .7); koy(y, can(m, .4, .09), .02, .4)
        if k == 2:
            for i, d in enumerate((.14, .19, .27, .33)): koy(y, cit(.09, 90 + i, 2200 + 500 * i), d, .9)
            koy(y, pirilti(.8, 33), .3, .4)
            tt = T(.35); f = zarf([(0, 620), (.35, 950)], len(tt)); koy(y, agizli(f, [(np.full(len(tt), 900), .35, 1.0), (np.full(len(tt), 2300), .25, .4)], .35, zarf([(0, 0), (.25, .6), (.35, 0)], len(tt)), 5000), .9, .6)  # haa
            tt = T(.3); koy(y, bp(gurultu(len(tt), 95), 1200, 5000) * ad(tt, .008, .06) * .25, 1.33); f = zarf([(0, 1100), (.3, 500)], len(tt)); koy(y, agizli(f, [(np.full(len(tt), 500), .4, 1.0), (np.full(len(tt), 1800), .3, .4)], .3, zarf([(0, 0), (.03, 1), (.3, 0)], len(tt)), 5000), 1.36, .7)  # pşuu
        e('yumurtaTik%d' % (k + 1), y, -18)
    # okşama: sıcak derin mırıltı
    tt = T(1.8); f = zarf([(0, 66), (.9, 78), (1.8, 68)], len(tt)); z = zarf([(0, 0), (.35, 1), (1.3, .9), (1.8, 0)], len(tt))
    y = lp(agizli(f, [(np.full(len(tt), 260), .5, 1.0), (np.full(len(tt), 620), .3, .5)], 1.8, z, 1500), 1400) * (.62 + .38 * np.sin(2 * np.pi * 22 * tt)); koy(y, homur([(0, 57, 0), (.4, 60, .5), (1.1, 64, .35), (1.7, 62, 0)], 1.7), .05, .25); e('oksama', y, -20)
    # ta-daa
    y = bos(1.8)
    for t0, m, d in ((0, 67, .16), (.2, 72, 1.0)):
        for k, ar in enumerate((0, 4, 7)): koy(y, marimba(m + ar, .5), t0 + k * .01, .5); koy(y, can(m + ar + 12, 1.4 if t0 else .3, .4 if t0 else .08), t0, .3); koy(y, kazu(m + ar - 12, d), t0, .05)
    koy(y, pirilti(1.0, 34), .3, .3); e('tadaa', y, -19)
    # keşif sürprizleri
    y = bos(1.5); tt = T(.25); koy(y, (lp(gurultu(len(tt), 12), 1400) * np.exp(-tt / .05) * .3 + np.sin(faz(150 + 250 * np.clip(tt / .08, 0, 1))) * ad(tt, .004, .07)), 0)
    for i, m in enumerate((79, 84, 88, 91)): koy(y, can(m, 1.1, .3), .1 + i * .07, .5)
    e('surp_cicek', y, -18)
    y = bos(2.0); koy(y, blok(300, .12), 0, .6); koy(y, blok(420, .12), .13, .6); koy(y, pirilti(1.5, 31, 91, 108, 24), .25, 1.0)
    for i, m in enumerate((76, 83, 88, 95)): koy(y, can(m, .9, .25), .28 + i * .16, .35)
    # surp_yumurta (balonlar) macera.py'de
    y = bos(2.1)
    for t0, m, d in ((0, 72, .22), (.25, 76, .22), (.5, 79, .3), (.9, 77, .18), (1.1, 81, .18), (1.3, 84, .6)):
        for k, ar in enumerate((0, 4, 7)):
            n = n_(d); tt = T(d); f = hz(m + ar - (1 if ar == 4 and m in (77, 81) else 0)) * (1 - .08 * np.exp(-tt / .04)) * (1 + .015 * np.sin(2 * np.pi * 6.5 * tt))
            koy(y, kenar((np.sin(faz(f)) + .25 * np.sin(2 * faz(f)) + .08 * np.sin(3 * faz(f))) * np.clip(tt / .025, 0, 1), .005, .06), t0 + k * .012, .3 - .05 * k)
    e('surp_yavru', y, -18)
    return E

def mp3(x, kbit):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'a.mp3'); wavfile.write(a, SR, (x.T if x.ndim > 1 else x).astype(np.float32))
        subprocess.run([FF, '-v', 'error', '-y', '-i', a, '-c:a', 'libmp3lame', '-b:a', '%dk' % kbit, '-write_xing', '1', b], check=True); return open(b, 'rb').read()
def yaz_js(dosya, degisken, K):
    m = '/* tools/ses/yeni.py yazar; elle değiştirme. */\n(function(){var P=window.%s=window.%s||{};\n' % (degisken, degisken) + ''.join('P[%s]=%s;\n' % (json.dumps(a), json.dumps(v)) for a, v in K.items()) + '})();\n'
    open(os.path.join(SES, dosya), 'w', encoding='utf-8', newline='\n').write(m); print('%-16s %6.0f KB  %d ses' % (dosya, len(m) / 1024, len(K)))
def efekt():
    K = {}; E = efektler()
    for a, (x, L, kb) in E.items():
        x = duzey(kirp(x, -54, .06), L, -2.0); K[a] = {'s': round(len(x) / SR, 3), 'b': base64.b64encode(mp3(x, kb)).decode()}
    t = open(os.path.join(SES, 'efekt.js'), encoding='utf-8').read(); Y = {a: json.loads(v) for a, v in re.findall(r'P\["(\w+)"\]=(\{.*?\});', t)}; Y.update(K)
    yaz_js('efekt.js', 'SES_EFEKT', Y)
    print(' '.join('%s:%.1f/%.2f' % (a, lufs(duzey(kirp(x, -54, .06), L, -2), True), np.abs(duzey(kirp(x, -54, .06), L, -2)).max()) for a, (x, L, kb) in list(E.items())[::5]))

# ---- neşeli koşu müziği: 3 katman, 16 ölçü, 148 bpm, do majör ----
def muzik():
    bpm = 148; b = 60 / bpm; olcu = 16; N = n_(olcu * 4 * b)
    AK = ['C', 'C', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'C', 'F', 'C', 'Am', 'F', 'G', 'G']
    KOK_ = {'C': 48, 'F': 53, 'G': 55, 'Am': 57}; SESLER = {'C': (60, 64, 67), 'F': (60, 65, 69), 'G': (59, 62, 67), 'Am': (60, 64, 69)}
    K = {k: np.zeros((2, N + n_(3))) for k in '123'}
    def k_(kat, x, vurus, g=1.0, pan=0.0):
        t = vurus * b + float(R.uniform(-.004, .004)); t = max(0, t); koy(K[kat][0], x, t, g * min(1, 1 - pan)); koy(K[kat][1], x, t, g * min(1, 1 + pan))
    D1 = davul(105, .45, .12, .1, 3); D2 = davul(160, .25, .06, .2, 4); CIRP = [cirp(60 + i) for i in range(4)]; SAL = [salla(70 + i) for i in range(4)]
    MEL = {0: [(0, 76, .5), (.5, 79, .5), (1, 81, .5), (1.5, 79, 1), (2.5, 76, .5), (3, 72, .75)], 1: [(0, 74, .5), (.5, 76, .75), (1.5, 72, .5), (2, 67, 1.5)],
           2: [(0, 77, .5), (.5, 81, .5), (1, 84, .5), (1.5, 81, 1), (2.5, 77, .5), (3, 81, .75)], 3: [(0, 79, .75), (1, 74, .5), (1.5, 76, .5), (2, 79, 1.5)],
           5: [(0, 76, .5), (.5, 76, .5), (1, 72, .5), (1.5, 69, 1), (3, 72, .5), (3.5, 74, .5)], 7: [(0, 79, .5), (.5, 77, .5), (1, 76, .5), (1.5, 74, .5), (2, 79, 1.5)],
           8: [(0, 81, 1.5), (2, 77, .5), (2.5, 81, 1)], 9: [(0, 79, 1.5), (2, 76, .5), (2.5, 72, 1)], 10: [(0, 77, .5), (.5, 79, .5), (1, 81, .5), (1.5, 84, 1.5)], 11: [(0, 79, .75), (1, 76, .75), (2, 72, 1.5)],
           12: [(0, 69, .5), (.5, 72, .5), (1, 76, .5), (1.5, 81, 1.5)], 13: [(0, 81, .5), (.5, 79, .5), (1, 77, .5), (1.5, 76, .5), (2, 77, 1.5)], 14: [(0, 74, .5), (.5, 79, .5), (1, 83, .5), (1.5, 86, 1), (3, 83, .5)], 15: [(0, 79, .5), (1, 79, .5), (2, 83, .5), (2.5, 84, .5), (3, 86, .5)]}
    for i, a in enumerate(AK):
        t = i * 4; r = KOK_[a]; s = SESLER[a]
        for v in range(4): k_('1', D1, t + v, .9 if v % 2 == 0 else .6)
        k_('1', D2, t + 3.5, .35, .2)
        for j, o in enumerate((0, 12, 7, 12, 0, 12, 7, 9 if i % 4 == 3 else 12)): k_('1', bas(r + o - 12 * (r > 52), .24), t + j * .5, .8 if j % 2 == 0 else .5)  # zıplayan bas
        for v in (1, 3): k_('1', CIRP[(i + v) % 4], t + v, .75, (-.2 if v == 1 else .2))
        for j in range(8): k_('1', SAL[j % 4], t + j * .5, .9 if j % 2 else .45, .35)
        for j, q in enumerate((0, 1, 2, 1, 0, 2, 1, 2)): k_('2', marimba(s[q] + 12, .35), t + j * .5, .55 if j % 2 == 0 else .38, -.35)
        for v in (.5, 1.5, 2.5, 3.5):
            for n in s: k_('2', marimba(n, .2), t + v, .2, .3)
        k_('2', blok(880), t + 2.5, .25, .45); k_('2', blok(660), t + 2.75, .2, .45)
        if i % 4 == 3: k_('2', CIRP[0], t + 3.5, .6, .3); k_('2', CIRP[1], t + 3.75, .5, -.3)
        for v, n, d in MEL.get(i if i != 4 and i != 6 else i - 4, []):
            k_('3', kazu(n - 12, d * b * .92), t + v, .2, .1); k_('3', marimba(n, .4), t + v, .35, -.1); k_('3', can(n + 12, .35, .09), t + v, .1, .25)
        if i % 8 == 7: k_('3', pirilti(1.2, i), t + 2, .25)
    Y = {}
    for k, v in K.items():  # kuyruk başa sarılır: dikişsiz döngü
        y = v[:, :N].copy(); y[:, :v.shape[1] - N] += v[:, N:]; Y[k] = y
    tum = sum(Y.values()); g = db(-17.5 - lufs(tum)); P = {}
    for k, v in Y.items():
        x = sinirla(np.tile(v * g, 3), -2, .003, .12)[:, N:2 * N]; p = n_(PAY); x = np.concatenate([x[:, -p:], x, x[:, :p]], 1)
        P['kovala_' + k] = {'t': 'kovala', 's': round(N / SR, 6), 'olcu': round(4 * b, 6), 'b': base64.b64encode(mp3(x, 96)).decode()}
        print('kovala_' + k, 'LUFS %.1f tepe %.2f' % (lufs(v * g), np.abs(x).max()))
    print('toplam LUFS %.1f tepe %.2f' % (lufs(tum * g), np.abs(tum * g).max()))
    yaz_js('muzik_kovala.js', 'SES_MUZIK', P)

# ---- saklanma müziği: parmak ucunda, komik (gerilim yok). 2 katman, 8 ölçü, 104 bpm, fa majör ----
def gizli():
    b = 60 / 104; olcu = 8; N = n_(olcu * 4 * b); K = {k: np.zeros((2, N + n_(3))) for k in 'ab'}
    def k_(kat, x, v, g=1.0, pan=0.0): t = v * b; koy(K[kat][0], x, t, g * min(1, 1 - pan)); koy(K[kat][1], x, t, g * min(1, 1 + pan))
    def tik(m): return marimba(m, .2) * np.exp(-T(.2) / .06)
    KOK_ = [53, 53, 58, 60, 53, 50, 55, 60]
    CEVAP = {1: [(2, 72), (2.5, 74), (3, 72)], 3: [(2, 76), (2.5, 74), (3, 72), (3.5, 67)], 5: [(2, 74), (2.5, 77), (3, 81)], 7: [(1.5, 79), (2, 76), (2.5, 72), (3, 77)]}
    for i, r in enumerate(KOK_):
        t = i * 4
        for j, o in enumerate((0, 7, 4, 7)): k_('a', bas(r - 12, .22), t + j, .55 if j % 2 == 0 else .4); k_('a', tik(r + 12 + o), t + j, .5, -.3); k_('a', tik(r + 24 + o), t + j + .5, .28, .3)  # tıp tıp
        k_('a', blok(900), t + 1.5, .12, .4); k_('a', blok(700), t + 3.5, .12, -.4)
        for v, m in CEVAP.get(i, []): k_('b', kazu(m - 12, .2), t + v, .12, .15); k_('b', marimba(m, .3), t + v, .35, -.15)
        for j in range(8): k_('b', salla(80 + j % 4), t + j * .5, .5 if j % 2 else .2, .35)
        if i % 4 == 2: tt = T(.45); k_('b', islik(zarf([(0, 500), (.45, 1000)], len(tt)), .45, zarf([(0, 0), (.08, .6), (.45, 0)], len(tt))), t + 2, .2)
    Y = {}
    for k, v in K.items(): y = v[:, :N].copy(); y[:, :v.shape[1] - N] += v[:, N:]; Y[k] = y
    g = db(-21 - lufs(sum(Y.values()))); P = {}
    for k, v in Y.items():
        x = sinirla(np.tile(v * g, 3), -2, .003, .12)[:, N:2 * N]; p = n_(PAY); x = np.concatenate([x[:, -p:], x, x[:, :p]], 1)
        P['gizli_' + k] = {'t': 'gizli', 's': round(N / SR, 6), 'olcu': round(4 * b, 6), 'b': base64.b64encode(mp3(x, 80)).decode()}; print(k, 'LUFS %.1f tepe %.2f' % (lufs(v * g), np.abs(x).max()))
    yaz_js('muzik_gizli.js', 'SES_MUZIK', P)

if __name__ == '__main__':
    for a in (sys.argv[1:] or ['efekt', 'muzik', 'gizli']): globals()[a]()
