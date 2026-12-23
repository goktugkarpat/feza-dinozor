from ortak import *
from scipy import ndimage as nd
from PIL import ImageDraw
g = oku('feza', KOKY); g.bin = bytearray(g.bin)
W = H = 1024
eski = np.asarray(g.resim(1).convert('RGB'), np.float32) / 255
ren = lambda h: np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], np.float32)
def kar(img, m, c): m = np.clip(m, 0, 1)[..., None]; return img * (1 - m) + c * m
def yum(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
# 3B bilgisi: iki parça aynı dokuyu paylaşır
pos = np.zeros((H, W, 3), np.float32); nor = pos.copy(); dolu = np.zeros((H, W), bool)
for mi in (0, 1):
    A = prim(g, mi); o, tn = raster(A['TEXCOORD_0'], A['idx'], W, H, np.hstack([A['POSITION'], A['NORMAL']]).astype(np.float32))
    m = tn >= 0; pos[m] = o[m][:, :3]; nor[m] = o[m][:, 3:]; dolu |= m
nor /= np.linalg.norm(nor, axis=2, keepdims=True) + 1e-9
r, gr, b = eski[..., 0], eski[..., 1], eski[..., 2]
L = eski @ np.array([.3, .6, .1], np.float32); mx = eski.max(2); sat = (mx - eski.min(2)) / (mx + 1e-6)
yy, xx = np.mgrid[0:H, 0:W]
rect = lambda x0, y0, x1, y1: (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
img = eski.copy()
def boya(m, renk, kiv=1.0, golge=.84, parlak=1.16):
    """m: bölge maskesi. Düz renk + iki tonlu boya gölgesi (eski dokudaki kıvrımlardan) + mürekkep kıvrım çizgisi"""
    global img
    if not m.any(): return
    mf = m.astype(np.float32)
    def bl(s): return nd.gaussian_filter(L * mf, s) / (nd.gaussian_filter(mf, s) + 1e-6)
    med = np.median(L[m]); a = bl(2.5) / med
    c = np.zeros_like(img) + ren(renk)
    sh = yum(golge + .03, golge - .03, a) ; hi = yum(parlak - .03, parlak + .03, a)
    sh = np.maximum(sh, yum(-.45, -.6, nor[..., 1]) * dolu)
    c = kar(c, sh * .9, c * ren('b49ac4'))
    c = kar(c, hi * .7, np.minimum(c * 1.14 + .05, 1))
    d = bl(6) - bl(1.3)                     # koyu vadiler = kıvrım
    ink = yum(.03, .07, d / max(med, .25))
    lab, n = nd.label((ink > .3) & m); boy = np.bincount(lab.ravel(), minlength=n + 1); ink *= (boy[lab] > 90)
    c = kar(c, ink * kiv, c * .3)
    img = np.where(m[..., None], c, img)
# kazak (+ manşet fitilleri), pantolon, ayakkabı, çanta
kazak = rect(558, 0, 1024, 466) & (mx > .04)
boya(kazak, '1fa35c', .8, .80, 1.17)
kol = rect(560, 826, 727, 902)
img[kol] = np.where((((xx // 9) % 2) == 0)[..., None], ren('1fa35c'), ren('17804a'))[kol]
pant = rect(725, 462, 1024, 767) & (mx > .04)
boya(pant, 'f0dcae', .85, .87, 1.1)
ayk = rect(555, 462, 727, 668) & (mx > .04)
taban = ayk & (sat < .25) & (L > .7); bag_ = ayk & (sat > .75) & (r > .7); koyu = ayk & (r < .55)
boya(ayk & ~taban & ~bag_ & ~koyu, 'e0913f', .9); boya(taban, 'fff6e4', .6); boya(bag_, 'ff8a1f', 0); boya(koyu, '7a3d24', .7)
canta = rect(723, 767, 1024, 1024) & (mx > .04)
trim = canta & (gr > r * .95); ak = canta & (L > .72)
boya(canta & ~trim & ~ak, 'ff8a1f', .85, .72, 1.2); boya(trim, '2b6f8f', .5); boya(ak, 'fff2d0', 0)
serit = rect(560, 900, 727, 986); boya(serit & (r > gr * 1.3), 'ff8a1f', .5); boya(serit & ~(r > gr * 1.3), '2b6f8f', 0)
boya(rect(560, 986, 727, 1024), 'f0dcae', .6)
boya(rect(555, 624, 600, 668) & (r > .6), 'ff8a1f', 0)
# eller: eski boya ten + bordo kol içi
el = rect(558, 662, 727, 827) & (mx > .04)
ten = ren('ffc2a0')
img = np.where((el & (r > .75) & (gr > .5))[..., None], eski * .35 + ten * .65, img)
img = np.where((el & ~((r > .75) & (gr > .5)))[..., None], eski * .4 + ren('e08a70') * .6, img)
# SAÇ: sıcak kahve, tutam aralarında değişken mürekkep, halka parıltı
sac = rect(325, 597, 566, 1024) | rect(325, 0, 566, 6)
c = np.zeros_like(img) + ren('6e3f24')
u = (xx - 325).astype(np.float32); v = (yy - 600) / 424
for k, (x0, kal, faz) in enumerate([(3, 2.6, 0), (15, 1.4, 2), (29, 3.0, 4), (44, 1.2, 1), (55, 2.2, 5), (69, 1.5, 3)]):
    for bas in range(-1, 4):
        xc = bas * 76 + x0 + 4 * np.sin(v * 7 + faz + bas)
        w_ = kal * np.clip(np.sin(np.pi * np.clip(v * .9 + .1 * np.sin(faz + bas), 0, 1)), 0, 1) + .3
        d = np.abs(u - xc)
        c = kar(c, yum(w_ + 4.5, w_ + 3.5, np.abs(u - xc - 6)) * .8, ren('8a5030'))
        c = kar(c, yum(w_ + .8, w_ - .6, d), ren('2a1510'))
halka = yum(.035, .012, np.abs(v - .30 - .035 * np.abs(((u / 19) % 2) - 1)))
c = kar(c, halka * .85 * (c[..., 0] > .3), ren('c07a44'))
img = np.where(sac[..., None], c, img)
# YÜZ
yuz = rect(0, 0, 562, 600) & (mx > .04)
kapak = yuz & (gr < .56) & (yy < 470) & ~rect(150, 230, 410, 345) & ~rect(230, 370, 330, 410)
ks = yum(.60, .50, nd.gaussian_filter(gr, 1.2)) * kapak
ten_m = yuz & ~kapak
duz = eski * .45 + np.array([250, 193, 163], np.float32) / 255 * .55
duz[..., :] = np.where(ten_m[..., None], duz, eski)
img = np.where(yuz[..., None], duz, img)
img = kar(img, np.maximum(ks, (kapak & (gr < .5)) * 1.), ren('6e3f24'))
# yumuşak saç sınırı: boyanan kısımda birkaç tutam
kas_b = rect(160, 232, 401, 280) & ~rect(160, 275, 401, 300) & yuz
ten_y = kar(img, ((L < np.median(L[kas_b]) - .06) & kas_b) * 1.0, np.median(img[kas_b], 0))
ky_ = nd.gaussian_filter(ten_y, (7, 7, 0)); km = nd.gaussian_filter(kas_b.astype(np.float32), 4)
img = kar(img, km * ~kapak, ky_)
S_ = 4
kat = Image.new('L', (562 * S_, 600 * S_), 0); renkli = {}
def firca(ad, renk, noktalar, kalin, alfa=1.0):
    k = renkli.setdefault(ad, (Image.new('L', (W * 2, H * 2), 0), renk, alfa))[0]; d = ImageDraw.Draw(k)
    p = np.array(noktalar, float); t = np.linspace(0, 1, 90)
    q = ((1 - t)[:, None] ** 2 * p[0] + (2 * t * (1 - t))[:, None] * p[1] + (t ** 2)[:, None] * p[2])
    for (x, y), s in zip(q, t):
        rr = max(.6, kalin * np.sin(np.pi * (s * .86 + .07))) 
        d.ellipse([(x - rr) * 2, (y - rr) * 2, (x + rr) * 2, (y + rr) * 2], fill=255)
for s in (-1, 1):
    mxx = lambda x: 280 + s * (x - 280)
    firca('kas', '5a3422', [(mxx(182), 266), (mxx(214), 244), (mxx(252), 251)], 4.3)
    firca('goz', '1b1420', [(mxx(168), 309), (mxx(199), 281), (mxx(234), 305)], 3.6)
    firca('ince', 'a85a48', [(mxx(182), 330), (mxx(202), 337), (mxx(222), 329)], 1.6)
firca('ince', 'b4604c', [(260, 394), (280, 408), (300, 394)], 2.4)
firca('agiz', '7a2a2a', [(232, 440), (280, 466), (328, 440)], 3.6)
firca('agiz', '7a2a2a', [(228, 434), (233, 442), (239, 444)], 2.2)
firca('agiz', '7a2a2a', [(332, 434), (327, 442), (321, 444)], 2.2)
for s in (-1, 1):
    m = yum(1.08, .85, np.hypot((xx - (280 + s * 92)) / 34, (yy - 402) / 22))
    img = kar(img, m * .38 * yuz, ren('ff7f78'))
for k, renk, alfa in renkli.values():
    m = np.asarray(k.resize((W, H), Image.LANCZOS), np.float32) / 255
    img = kar(img, m * alfa, ren(renk))
# GÖZ: iri iris, iki parıltı
cx, cy = 85, 685; rr = np.hypot(xx - cx, yy - cy); gz = rr < 84
e = np.zeros_like(img) + ren('fffaf4')
e = kar(e, yum(cy - 18, cy - 44, yy), ren('d9cbe0'))
e = kar(e, yum(47, 45.5, rr), ren('1b1420'))
e = kar(e, yum(42, 40.5, rr), kar(np.zeros_like(img) + ren('5a2c14'), yum(-8, 28, yy - cy), ren('b06a2a')))
e = kar(e, yum(25, 23.5, rr), ren('120a10'))
e = kar(e, yum(14.5, 13, np.hypot(xx - cx + 15, yy - cy + 15)), ren('ffffff'))
e = kar(e, yum(7.5, 6, np.hypot(xx - cx - 16, yy - cy - 14)), ren('ffffff'))
img = np.where(gz[..., None], e, img)
# GÖKKUŞAĞI ROZETİ: çantanın arkasına 3B izdüşümle
cm = canta & dolu & (nor[..., 2] < -.45) & (pos[..., 2] < -.1)
def rozet(cy_, R):
    global img
    d = np.hypot(pos[..., 0], (pos[..., 1] - cy_)); ust = yum(-.003, -.001, pos[..., 1] - cy_) * cm
    img = kar(img, yum(R + .0085, R + .007, d) * yum(-.011, -.009, pos[..., 1] - cy_) * cm, ren('1b1420'))
    img = kar(img, yum(R + .006, R + .0045, d) * yum(-.008, -.006, pos[..., 1] - cy_) * cm, ren('fffaf0'))
    for i, h in enumerate(['ff4d5e', 'ff9a3c', 'ffe04a', '5fd668', '4b8dff', 'a864f0']):
        img = kar(img, yum(R - i * R / 8 + .001, R - i * R / 8 - .001, d) * ust, ren(h))
    img = kar(img, yum(R / 4 + .001, R / 4 - .001, d) * ust, ren('fffaf0'))
    for s in (-1, 1):
        puf = [(s * R * .66, -.001, .0085), (s * R * .9, -.004, .0065), (s * R * .44, -.004, .0062)]
        dd = np.minimum.reduce([np.hypot(pos[..., 0] - a, pos[..., 1] - cy_ - b_) - c_ for a, b_, c_ in puf])
        img = kar(img, yum(.0022, .0008, dd) * cm, ren('1b1420')); img = kar(img, yum(.0004, -.0006, dd) * cm, ren('ffffff'))
rozet(.737, .046)
# KAZAK: göğüste ve belde örgü zikzağı (3B yükseklikten), dikiş gibi kesik çizgi
kz = kazak & dolu
ang = np.arctan2(pos[..., 0], pos[..., 2])
for y0, renk in ((.690, 'ffe04a'), (.545, 'bfeea0')):
    zz = y0 + .011 * (2 * np.abs((ang * 7) % 2 - 1) - 1)
    img = kar(img, yum(.0085, .0070, np.abs(pos[..., 1] - zz)) * kz, ren('10603a'))
    img = kar(img, yum(.0058, .0044, np.abs(pos[..., 1] - zz)) * kz, ren(renk))
    for dy in (-.021, .021):
        img = kar(img, yum(.0022, .0010, np.abs(pos[..., 1] - y0 - dy)) * (((ang * 28) % 2) < 1.2) * kz, ren('d9f7c8'))
# mürekkep: çanta ve ayakkabıda parça sınırları
kenar_m = canta | ayk | pant | kazak
# boş pikselleri doldur
bos = ~(dolu | (rect(325, 597, 566, 1024)) | gz)
idx = nd.distance_transform_edt(bos, return_distances=False, return_indices=True)
img = img[idx[0], idx[1]]
g.resim_koy(1, Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)), 92)
nm = np.asarray(g.resim(0).convert('RGB'), np.float32); nm = nd.gaussian_filter(nm, (1.5, 1.5, 0)); flat = np.array([128, 128, 255], np.float32)
g.resim_koy(0, Image.fromarray((flat + (nm - flat) * .25).astype(np.uint8)), 90)
mr = np.zeros((512, 512, 3), np.uint8); mr[...] = (255, 240, 0)
pm = np.asarray(g.resim(2).convert('RGB'))
g.resim_koy(2, Image.fromarray(mr), 85)
# köşe gölgesini hafiflet
i = g.json['meshes'][0]['primitives'][0]['attributes']['COLOR_0']; a = g.json['accessors'][i]; v = g.json['bufferViews'][a['bufferView']]
off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or 8
for j in range(a['count']):
    c_ = np.frombuffer(bytes(g.bin[off + j * st:off + j * st + 8]), np.uint16).astype(np.float32)
    c_[:3] = 65535 - (65535 - c_[:3]) * .3; g.bin[off + j * st:off + j * st + 8] = c_.astype(np.uint16).tobytes()

# ifadeler daha okunur (göz kırpma aynı); gülerken kaşlar yumuşakça yukarı: aşağı bakarken "kızgın" görünmesin
A = prim(g, 1); P, UV = A['POSITION'], A['TEXCOORD_0'] * 1024
kas = (P[:, 2] > .03) & (UV[:, 1] > 236) & (UV[:, 1] < 282) & (UV[:, 0] > 160) & (UV[:, 0] < 400)
d = np.sqrt(((P[:, None] - P[kas][None]) ** 2).sum(2)).min(1)
yuk = np.clip(1 - d / .022, 0, 1) * (np.abs(P[:, 2] - P[kas][:, 2].mean()) < .03)
pr = g.json['meshes'][1]['primitives'][0]
def yogun(i):
    a = g.json['accessors'][i]; out = np.zeros((a['count'], 3), np.float32)
    if 'bufferView' in a: out += acc(g, i)
    if 'sparse' in a:
        sp = a['sparse']; n = sp['count']
        def al(x, t, k):
            v = g.json['bufferViews'][x['bufferView']]; o = v.get('byteOffset', 0) + x.get('byteOffset', 0); return np.frombuffer(bytes(g.bin[o:o + n * k * t().itemsize]), t).reshape(n, k)
        out[al(sp['indices'], TIP[sp['indices']['componentType']], 1)[:, 0]] = al(sp['values'], np.float32, 3)
    return out
for ad, t in zip(g.json['meshes'][1]['extras']['targetNames'], pr['targets']):
    if ad == 'goz_kirp': continue
    D_ = yogun(t['POSITION']) * 1.22
    D_[:, 1] += yuk * dict(gulme=.0075, kahkaha=.0085, sasirma=.002, agiz_ac=0, tedirgin=0).get(ad, 0)
    while len(g.bin) % 4: g.bin.append(0)
    g.json['bufferViews'].append(dict(buffer=0, byteOffset=len(g.bin), byteLength=D_.nbytes, target=34962)); g.bin += D_.astype(np.float32).tobytes()
    a = g.json['accessors'][t['POSITION']]; a.pop('sparse', None); a['bufferView'] = len(g.json['bufferViews']) - 1; a['byteOffset'] = 0; a['min'] = D_.min(0).tolist(); a['max'] = D_.max(0).tolist()
print('kas', int(kas.sum()), int((yuk > 0).sum()))
print('feza', yaz(g, 'feza'))
