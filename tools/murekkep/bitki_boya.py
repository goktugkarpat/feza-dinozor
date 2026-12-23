"""Orman dokularını çizgi roman (mürekkep) tarzında boyar ve model/bitki.js içine koyar.
Kullanım: python bitki_boya.py <S klasörü>   (glb.py S'de; atlas yerleşimi eski dokuyla aynıdır)"""
import sys, math, random, os
S = sys.argv[1]; sys.path.insert(0, S); sys.path.append(S)
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from glb import oku, yaz
K = 2  # 2 kat büyük çiz, küçült
INK = (22, 36, 40); INKB = (27, 20, 32)
def hx(s): return tuple(int(s[i:i+2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
# turkuaz-yeşilden sarı-yeşile
TEAL, YESIL, CIM, LIME, KOYU = hx('#22a98d'), hx('#35b866'), hx('#6fcb45'), hx('#b4dd38'), hx('#1c8578')
random.seed(7); R = random.random
img = Image.new('RGBA', (2048*K, 2048*K), (0, 0, 0, 0)); D = ImageDraw.Draw(img)
def P(pts): return [(x*K, y*K) for x, y in pts]
def cizgi(pts, w, c=INK):
    p = P(pts); D.line(p, fill=c+(255,), width=max(1, int(w*K)), joint='curve'); r = w*K/2
    for x, y in (p[0], p[-1]): D.ellipse((x-r, y-r, x+r, y+r), fill=c+(255,))
def alan(pts, c, ink=0, ic=INK):
    D.polygon(P(pts), fill=c+(255,))
    if ink: cizgi(pts + [pts[0], pts[1]], ink, ic)
def yaprak(x, y, a, L, W, c, ink=6, damar=True, yan=3, egri=0.08):
    """(x,y) sapın dibi, a açı (radyan, 0 = sağ, -pi/2 = yukarı)"""
    ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
    e = egri * L * random.choice((-1, 1))
    def pt(t, o): b = e * math.sin(math.pi * t); return (x + ux*L*t + vx*(o+b), y + uy*L*t + vy*(o+b))
    def en(t): return W*0.5 * (math.sin(math.pi * min(1, t**0.78))**0.75) if 0 < t < 1 else 0
    T = [i/14 for i in range(15)]
    sol = [pt(t, en(t)) for t in T]; sag = [pt(t, -en(t)) for t in T]; orta = [pt(t, 0) for t in T]
    koyu = mix(c, hx('#0f5f66'), 0.38); acik = mix(c, hx('#f4f68a'), 0.16)
    alan(sol + orta[::-1], koyu); alan(orta + sag[::-1], acik)
    cizgi(sol + sag[::-1] + [sol[0]], ink)
    if damar:
        cizgi(orta[:13], ink*0.62)
        for i in range(yan):
            t = 0.2 + 0.55*i/max(1, yan-1)
            for s in (1, -1): cizgi([pt(t, 0), pt(t+0.09, s*en(t+0.09)*0.45), pt(t+0.15, s*en(t+0.15)*0.68)], ink*0.4)
def egrelti(cx, y0, y1, W, c0, c1, n, sivri=1.0, ink=6):
    """dipten tepeye orta sap ve iri yaprakçıklar"""
    H = y1 - y0
    cizgi([(cx, y1), (cx, y0 + H*0.12)], 20, INK); cizgi([(cx, y1-4), (cx, y0 + H*0.12)], 9, hx('#b98a3a'))
    for i in range(n):
        t = i/n; y = y1 - H*(0.08 + 0.76*t); s = (1 - 0.55*t**1.6) * (0.75 + 0.25*min(1, t*4))
        L = W*0.56*s; w = H*0.76/n*1.75*sivri; c = mix(c0, c1, t)
        for yn in (-1, 1):
            a = -math.pi/2 + yn*(1.16 - 0.45*t)
            yaprak(cx, y + (0 if yn < 0 else H*0.022), a, L, min(w, L*0.62), c, ink, True, 2, 0.06)
    yaprak(cx, y0 + H*0.22, -math.pi/2, H*0.22, W*0.26, c1, ink)
def kume(cx, cy, rx, ry, n, L, c0, c1, ink=7):
    """iri yapraklı yuvarlak küme: dipte koyu taban, üstte açık yapraklar"""
    taban = [(cx + math.cos(t)*rx*0.66*(1+0.09*math.sin(9*t)), cy + math.sin(t)*ry*0.66*(1+0.09*math.sin(9*t))) for t in [i/60*6.2832 for i in range(60)]]
    alan(taban, KOYU, ink)
    halkalar = [(n, 1.0, c0), (int(n*0.62), 0.6, mix(c0, c1, 0.55)), (max(3, n//4), 0.22, c1)]
    for k, (m, q, c) in enumerate(halkalar):
        for i in range(m):
            a = i/m*6.2832 + k*0.4 + (R()-0.5)*0.25
            uc = (cx + math.cos(a)*rx*(q*0.95+0.05), cy + math.sin(a)*ry*(q*0.95+0.05))
            ll = L*(0.9+0.25*R()); da = a + (0.5-R())*0.5 if k < 2 else -math.pi/2 + (R()-0.5)*2.4
            b = (uc[0]-math.cos(da)*ll*0.72, uc[1]-math.sin(da)*ll*0.72)
            ust = max(0, min(1, (cy - uc[1])/ry*0.8 + 0.3))
            yaprak(b[0], b[1], da, ll, ll*0.6, mix(c, c1, ust*0.55), ink, True, 2)
def cicek(x, y, r, c, ink=6, n=5):
    for i in range(n):
        a = i/n*6.2832 - 1.57
        px, py = x + math.cos(a)*r*0.55, y + math.sin(a)*r*0.55
        alan([(px + math.cos(t)*r*0.46, py + math.sin(t)*r*0.46) for t in [j/20*6.2832 for j in range(20)]], c, ink, INKB)
    for i in range(n):
        a = i/n*6.2832 - 1.57; cizgi([(x + math.cos(a)*r*0.3, y + math.sin(a)*r*0.3), (x + math.cos(a)*r*0.68, y + math.sin(a)*r*0.68)], ink*0.5, mix(c, INKB, 0.4))
    alan([(x + math.cos(t)*r*0.3, y + math.sin(t)*r*0.3) for t in [j/20*6.2832 for j in range(20)]], hx('#ffd23a') if c != hx('#ffe04a') else hx('#ff8a1f'), ink, INKB)
def puf(cx, cy, rx, ry, c, ink=5):
    """uzak ağaç tacı: yumuşak loblu bulut biçimi, dört ton (alt gölge serin, tepe güneşli)"""
    def sek(ox, oy, k, lob=7): return [(cx+ox + math.cos(t)*rx*k*(0.92+0.12*abs(math.sin(lob*0.5*t+cx))**0.6), cy+oy + math.sin(t)*ry*k*(0.92+0.12*abs(math.sin(lob*0.5*t+cx))**0.6)) for t in [i/90*6.2832 for i in range(90)]]
    alan(sek(0, 0, 1), mix(c, hx('#12506e'), 0.42), ink)
    alan(sek(-rx*0.04, -ry*0.13, 0.84), mix(c, hx('#12606a'), 0.14))
    alan(sek(-rx*0.13, -ry*0.27, 0.62, 6), mix(c, hx('#d9f060'), 0.2))
    alan(sek(-rx*0.24, -ry*0.42, 0.32, 5), mix(c, hx('#f3f78a'), 0.5))
    for i in range(7):
        x = cx + (R()-0.5)*rx*1.35; y = cy + (R()-0.5)*ry*1.2
        yaprak(x, y, -1.57 + (R()-0.5)*2.6, rx*0.24, rx*0.15, mix(c, hx('#d9f060') if y < cy else hx('#12506e'), 0.3), 2.5, False, 0)
def govde(x, y0, y1, w0, w1):
    alan([(x-w0/2, y1), (x-w1/2, y0), (x+w1/2, y0), (x+w0/2, y1)], hx('#c8743a'), 6, INKB)
    alan([(x+w0*0.05, y1-3), (x+w1*0.05, y0), (x+w1/2-3, y0), (x+w0/2-3, y1-3)], hx('#8a4630'))
    for i in range(7):
        y = y1 - (y1-y0)*(i+0.5)/8; cizgi([(x-w1*0.25+R()*w1*0.4, y), (x-w1*0.2+R()*w1*0.4, y-34)], 4, INKB)

# 1) eğrelti / iğne yapraklar
egrelti(128, 8, 496, 232, TEAL, LIME, 8)
egrelti(385, 8, 500, 226, KOYU, CIM, 10, 0.85)
# geniş yaprak, loblu yaprak
cizgi([(640, 500), (640, 420)], 16); yaprak(640, 440, -math.pi/2, 420, 186, CIM, 9, True, 0, 0.0)   # yan damar yok: çim telleri bu yaprağın sağ yarısından kesilir
cizgi([(896, 502), (896, 330)], 16)
for a, L, W in ((-math.pi/2-1.05, 165, 92), (-math.pi/2+1.05, 165, 92), (-math.pi/2-0.55, 200, 100), (-math.pi/2+0.55, 200, 100), (-math.pi/2, 300, 112)):
    yaprak(896, 338, a, L, W, YESIL, 8, True, 3, 0.02)
# 2) otlar
def ot(cx, taban, w, h, n, c0, c1, tohum=False):
    for i in range(n):
        t = (i + 0.5)/n - 0.5; k = [3, 7, 1, 9, 5, 0, 8, 2, 10, 4, 6, 11][i % 12]
        x = cx + t*w*0.62; uc = (cx + t*w*0.96 + (R()-0.5)*20, taban - h*(0.66 + 0.34*R())*(1 - abs(t)*0.45))
        yaprak(x, taban+4, math.atan2(uc[1]-taban, uc[0]-x), math.hypot(uc[1]-taban, uc[0]-x), 40, mix(c0, c1, (k % 5)/4), 5, False, 0, 0.09)
        cizgi([(x, taban), ((x+uc[0])/2, (taban+uc[1])/2)], 3)
    if tohum:
        for i in range(6):
            x = cx - w*0.4 + w*0.8*i/5; y = taban - h*(0.78 + 0.14*R())
            cizgi([(x, taban), (x, y)], 8)
            for j in range(3): yaprak(x, y+22-j*22, -math.pi/2 + (j-1)*0.35, 44, 26, hx('#ffd84a'), 5, False, 0, 0)
ot(1282, 250, 350, 222, 9, CIM, LIME, True)
ot(1270, 505, 338, 196, 11, TEAL, LIME)
# sürgün (dal ucu)
cizgi([(1666, 254), (1666, 110)], 15)
for x, y, a, L in ((1666, 225, -3.0, 118), (1666, 225, -0.14, 118), (1666, 190, -2.6, 122), (1666, 190, -0.55, 122), (1666, 140, -2.2, 114), (1666, 140, -0.95, 114), (1666, 120, -1.57, 112)):
    yaprak(x, y, a, L, L*0.52, mix(TEAL, LIME, R()), 7, True, 2)
# sikad gövde pulu (opak)
D.rectangle((1792*K, 0, 2048*K-1, 256*K-1), fill=hx('#8a4630')+(255,))
for r in range(-1, 9):
    for c in range(-1, 7):
        x = 1792 + c*48 + (24 if r % 2 else 0); y = r*32
        if 1760 < x < 2080:
            alan([(x, y-28), (x+25, y+4), (x, y+34), (x-25, y+4)], hx('#c8743a'), 6, INKB)
            alan([(x, y-18), (x-15, y+3), (x, y+8)], hx('#e79a4e'))
D.rectangle((0, 0, 0, 0), fill=(0, 0, 0, 0))
# çiçek, rozet
cicek(1672, 387, 104, hx('#ff6fa0'), 8)
for n, L, c, f in ((13, 122, TEAL, 0), (9, 94, CIM, 0.3), (5, 60, LIME, 0.1)):
    for i in range(n): yaprak(1922, 383, i/n*6.2832+f, L, 56 if L > 100 else 46, c, 6, L > 80, 0)
# 3) uzun eğreltiler
egrelti(133, 546, 1505, 222, KOYU, LIME, 12)
egrelti(385, 546, 1505, 206, TEAL, LIME, 12)
# sarmaşık
pts = [(630 + math.sin(y/130)*46, y) for y in range(516, 1530, 40)]
cizgi(pts, 16); cizgi(pts, 6, hx('#3c9a4a'))
for i, (x, y) in enumerate(pts[1:-1:2]):
    yn = -1 if i % 2 else 1
    for s, b in ((yn, 0), (-yn, 40)):
        yaprak(x + (b*0.02), y+b, math.pi/2 - s*(1.05+0.3*R()), 92 + 18*R(), 66, mix(TEAL, LIME, R()*0.8), 6, True, 0)
# at kuyruğu
cizgi([(834, 1525), (834, 560)], 30); cizgi([(834, 1525), (834, 565)], 17, CIM)
for i in range(12):
    y = 1480 - i*78; L = 62 - i*2.2
    for a in (-2.75, -2.2, -0.94, -0.39): yaprak(834, y, a, L, 17, mix(TEAL, LIME, i/12), 4, False, 0, 0.03)
    cizgi([(822, y), (846, y)], 9)
yaprak(834, 610, -math.pi/2, 62, 34, LIME, 5, False)
# 4) uzak ağaçlar (aynı dil)
govde(1090, 640, 1532, 90, 28)
for i in range(8):
    t = i/7; y = 1200 - t*560; w = 190*(1 - t*0.74); h = 108 - t*42
    ust = (1090, y - h*0.9)
    pts = [ust, (1090+w*0.55, y-h*0.15), (1090+w, y+h*0.35), (1090+w*0.66, y+h*0.22), (1090+w*0.45, y+h*0.55), (1090+w*0.18, y+h*0.25), (1090, y+h*0.52),
           (1090-w*0.22, y+h*0.25), (1090-w*0.47, y+h*0.55), (1090-w*0.68, y+h*0.22), (1090-w, y+h*0.35), (1090-w*0.55, y-h*0.15)]
    c = mix(KOYU, CIM, t); alan(pts, c, 6); alan([ust, (1090-w*0.45, y-h*0.15), (1090-w*0.62, y+h*0.1), (1090-w*0.1, y)], mix(c, hx('#eaf56a'), 0.3))
govde(1476, 640, 1532, 66, 30)
for x, y, rx, ry in ((1420, 990, 86, 62), (1545, 940, 92, 66), (1405, 860, 92, 68), (1520, 820, 104, 78), (1435, 720, 98, 76), (1510, 660, 86, 70), (1468, 590, 68, 62)):
    puf(x, y, rx, ry, mix(TEAL, CIM, R()*0.8))
govde(1858, 860, 1532, 54, 24)
for x, y in ((1785, 850), (1930, 800), (1858, 760)): cizgi([(1858, 1130), (x, y)], 20, INKB); cizgi([(1858, 1125), (x, y)], 10, hx('#c8743a'))
for x, y, rx, ry in ((1790, 1000, 72, 64), (1935, 960, 80, 68), (1770, 870, 70, 72), (1950, 830, 72, 66), (1855, 800, 90, 80), (1810, 690, 82, 74), (1925, 700, 78, 72), (1862, 610, 64, 66)):
    puf(x, y, rx, ry, mix(CIM, LIME, R()*0.8))
# 5) dal kümeleri
def dalli(cx, taban, c0, c1, dal):
    for (dx, dy) in dal:
        x1, y1 = cx+dx, taban+dy; cizgi([(cx, taban), (cx+dx*0.45, taban+dy*0.62), (x1, y1)], 18, INKB); cizgi([(cx, taban), (cx+dx*0.45, taban+dy*0.62), (x1, y1)], 8, hx('#c8743a'))
    for (dx, dy) in sorted(dal, key=lambda d: -d[1]):
        a0 = math.atan2(dy*0.5, dx*0.55); uz = math.hypot(dx, dy)
        for j, t in enumerate((0.42, 0.62, 0.81)):
            x = cx + dx*(t*0.75+0.25*t*t); y = taban + dy*(1.15*t - 0.15*t*t)
            for s in (-1, 1): yaprak(x, y, a0 + s*(0.9-j*0.1), 108 - j*14, 54 - j*5, mix(c0, c1, t + (R()-0.5)*0.3), 6, True, 0)
        yaprak(cx+dx*0.86, taban+dy*0.86, a0, uz*0.18+40, 56, c1, 6, True, 0)
dalli(266, 2030, TEAL, LIME, [(-170, -170), (165, -180), (-115, -320), (120, -330), (-5, -400)])
dalli(765, 2036, KOYU, CIM, [(-195, -100), (190, -110), (-155, -260), (160, -250), (-55, -390), (60, -370)])
kume(1296, 1798, 210, 196, 17, 128, TEAL, LIME, 7)
for x, y, r in ((1225, 1735, 46), (1370, 1860, 42)): cicek(x, y, r, hx('#ff6fa0'), 6)
kume(1815, 1792, 210, 210, 10, 185, CIM, LIME, 10)   # saklanma çalısı: iri yapraklar, ortada tek iri çiçek
cicek(1815, 1765, 70, hx('#ff5f9a'), 9)
# küçült; saydam yerlere komşu rengi taşı (kenar rengi bozulmasın)
a = np.asarray(img).astype(np.float32)/255.0
def yari(x): return (x[0::2, 0::2] + x[1::2, 0::2] + x[0::2, 1::2] + x[1::2, 1::2])/4
pm = a.copy(); pm[..., :3] *= pm[..., 3:]; pm = yari(pm)
kat = [pm]
while kat[-1].shape[0] > 1: kat.append(yari(kat[-1]))
dol = kat[-1][..., :3]/np.maximum(kat[-1][..., 3:], 1e-6)
for p in kat[-2::-1]:
    dol = dol.repeat(2, 0).repeat(2, 1); al = np.minimum(1, p[..., 3:]*1.0); dol = p[..., :3] + dol*(1-al)
atlas = Image.fromarray((np.dstack([np.clip(dol, 0, 1), pm[..., 3]])*255 + 0.5).astype(np.uint8), 'RGBA')

# ---------- kabuk: sıcak turuncu-kahve düz alanlar + kalın dikey mürekkep yarıkları (döşenir) ----------
N = 1024; kab = Image.new('RGB', (N*K, N*K), hx('#da8a45')); B = ImageDraw.Draw(kab); yuk = Image.new('L', (N*K, N*K), 255); H = ImageDraw.Draw(yuk)
random.seed(11)
def serit(x, y, w, L, sal):
    faz = R()*6
    T = [i/16 for i in range(17)]
    sol = [(x + math.sin(t*4+faz)*sal - w/2*math.sin(math.pi*t)**0.7, y + L*t) for t in T]
    sag = [(x + math.sin(t*4+faz)*sal + w/2*math.sin(math.pi*t)**0.7, y + L*t) for t in T]
    return sol + sag[::-1]
def sar(f, pts, c):
    for ox in (-N, 0, N):
        for oy in (-N, 0, N): f.polygon([((px+ox)*K, (py+oy)*K) for px, py in pts], fill=c)
for i in range(46): sar(B, serit(R()*N, R()*N, 55+R()*60, 180+R()*300, 14), hx('#c6733a') if i % 3 else hx('#eca052'))
for i in range(8):   # ana yarıklar: eşit aralıklı, parçalı
    for j in range(3):
        x = i*128 + 20 + R()*46; y = j*341 + R()*150; L = 250 + R()*190; w = 17 + R()*12
        s = serit(x+w*0.6, y+8, w*1.5, L, 16); random.seed(1000+i*3+j); 
        faz = R()*6
        T = [k/20 for k in range(21)]
        def yol(t): return x + math.sin(t*5+faz)*15 + math.sin(t*13+faz)*4
        def bic(dx, ge): return [(yol(t)+dx - ge/2*math.sin(math.pi*t)**0.6, y+L*t) for t in T] + [(yol(t)+dx + ge/2*math.sin(math.pi*t)**0.6, y+L*t) for t in T[::-1]]
        sar(B, bic(w*0.55, w*1.6), hx('#9c5234'))
        sar(B, bic(-w*0.75, w*0.55), hx('#f0a558'))
        sar(B, bic(0, w), INKB); sar(H, bic(w*0.2, w*1.3), 0)
        for k in range(2):
            t = 0.2 + R()*0.6; yn = random.choice((-1, 1)); x0 = yol(t); y0 = y+L*t
            sar(B, [(x0, y0-9), (x0+yn*(30+R()*34), y0+30), (x0, y0+13)], INKB)
for i in range(44):   # kısa fırça çentikleri
    x, y = R()*N, R()*N; L = 26+R()*60; sar(B, serit(x, y, 7+R()*4, L, 3), INKB if i % 4 == 0 else (hx('#8a4630') if i % 3 == 1 else hx('#f2ad62')))
kab = kab.resize((N, N), Image.LANCZOS)
h = np.asarray(yuk.resize((N, N), Image.LANCZOS)).astype(np.float32)/255
for _ in range(6): h = (h*2 + np.roll(h, 3, 0) + np.roll(h, -3, 0) + np.roll(h, 3, 1) + np.roll(h, -3, 1))/6
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1))*7; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0))*7
n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
kabn = Image.fromarray(((n*0.5+0.5)*255).astype(np.uint8))
duz = Image.new('RGB', (1024, 1024), (128, 128, 255))
if __name__ == '__main__':
    atlas.save(os.path.join(S, 'ss', 'bitki_atlas.png')); kab.save(os.path.join(S, 'ss', 'bitki_kabuk.png'))
    g = oku('bitki', os.path.join(S, 'yedek_bitki_model'))
    g.resim_koy(0, atlas, 92, alpha_quality=100, exact=True); g.resim_koy(1, duz, 90); g.resim_koy(2, kab, 90); g.resim_koy(3, kabn, 88)
    print('boyut', yaz(g, 'bitki'))
    o = atlas.resize((1024, 1024)); bg = Image.new('RGBA', o.size, (255, 240, 200, 255)); bg.alpha_composite(o); z = Image.new('RGB', (2048, 1024)); z.paste(bg, (0, 0)); z.paste(kab, (1024, 0)); z.save(os.path.join(S, 'ss', 'bitki_atlas_yeni.png'))
