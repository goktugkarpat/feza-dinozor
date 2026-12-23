"""Oyunun adı: kendi çizdiğimiz taş harfler. blender -b --factory-startup -P logo.py -- CIKTI.png [genislik] [ornek]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
arg = sys.argv[sys.argv.index('--') + 1:]; cikti = arg[0]; EN = int(arg[1]) if len(arg) > 1 else 1200; ORN = int(arg[2]) if len(arg) > 2 else 48
random.seed(5); temizle(EN, int(EN * .46), ORN)
on = tas('on', (.80, .36, .07), (.98, .58, .16), (1.0, .78, .36), puruz=.55, damar=.55, dalga=(.86, .50, .26))
altin = duz_malzeme('altin', (1.0, .60, .13), .30, .85, .12)
arka = tas('arka', (.030, .020, .012), (.075, .048, .026), (.14, .095, .055), yosun=.95, puruz=.85)
yum = yumurta_malzeme()
DIK = Matrix.Rotation(radians(90), 4, 'X')  # yazı XY düzleminde çizilir, sonra ayağa dikilir
def kure(M, yer, olcu, mal, egim=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40); o = bpy.context.object
    o.matrix_world = M @ Matrix.Translation(yer) @ Matrix.Rotation(egim, 4, 'Z') @ Matrix.Diagonal((*olcu, 1)); o.data.materials.append(mal); bpy.ops.object.shade_smooth(); return o
def satir(metin, olcek, taban, kavis, aralik=.05, bosluk=.20, yumurta=()):
    gen = sum((HARF(h)[1] if h != ' ' else bosluk) + aralik for h in metin) - aralik; x = -gen / 2
    for i, h in enumerate(metin):
        if h == ' ': x += bosluk + aralik; continue
        w = HARF(h)[1]; ox = (x + w / 2) * olcek; u = ox / 4
        y = taban - kavis * u * u; egim = -math.atan(2 * kavis * u / 4) + radians(random.uniform(-3, 3))
        M = DIK @ Matrix.Translation((ox, y + random.uniform(-.02, .02), 0)) @ Matrix.Rotation(egim, 4, 'Z') @ Matrix.Scale(olcek, 4) @ Matrix.Translation((-w / 2, 0, 0))
        if i in yumurta:
            o = kure(M, (w / 2, .37, .10), (.315, .315, .24), yum, .22)
            for q in o.data.vertices: q.co.x *= 1 - .17 * q.co.y; q.co.y = q.co.y * 1.17 + .02
        else: harf_nesne(h, 0, .17, .02, on, M); harf_nesne(h, .030, .12, -.02, altin, M, .014, 8)
        harf_nesne(h, .10, .28, -.32, arka, M, .016, 14)
        if h == 'i': kure(M, (.17, .93, .08), (.155, .135, .11), on, .5); kure(M, (.17, .93, .02), (.185, .165, .10), altin, .5); kure(M, (.17, .93, -.17), (.255, .235, .14), arka, .5)
        x += w + aralik
satir('Feza ve', .92, 1.07, .30, bosluk=.22); satir('Dinozor Vadisi', 1.0, -.14, .30, yumurta=(3,))
Y1, Y2, Y3 = yaprak('y1', (.16, .42, .035)), yaprak('y2', (.055, .24, .03)), yaprak('y3', (.32, .55, .06))
def dal(x, y, aci, boy, kiv, mal, z=-.42, en=.3): egrelti(DIK @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(radians(-aci), 4, 'Z'), boy, kiv, mal, en)
for s in (-1, 1):  # sağ ve sol, tam ayna değil
    k = .94 if s > 0 else 1
    dal(s * 1.85, .75, s * 62, 1.75 * k, s * 42, Y1); dal(s * 1.75, .85, s * 30, 1.15, s * 45, Y2, -.5); dal(s * 2.0, .62, s * 86, 2.0 * k, s * 26, Y2, -.52)
    dal(s * 2.2, .7, s * 70, 1.1, s * 60, Y3, -.36, .26)
    dal(s * 3.9, -.1, s * 78, 1.25, s * 48, Y1, -.45); dal(s * 3.9, -.2, s * 118, 1.1, s * -30, Y2, -.5); dal(s * 3.8, .1, s * 48, .95, s * 50, Y2, -.55)
isik('ana', 'AREA', (-5, -7, 7), (0, 0, .5), 760, (1, .88, .70), 2.5)
isik('kenar', 'AREA', (6, 3.5, 4), (0, 0, .5), 1100, (1, .62, .25), 3)
isik('onden', 'AREA', (3, -9, 3), (0, 0, .5), 260, (1, .9, .75), 5)
isik('dolgu', 'AREA', (5, -7, -2), (0, 0, .5), 90, (.6, .8, 1), 6)
ortam((.6, .72, .8), .42)
kamera((0, -20, 1.6), (0, 0, .62), 10.7)
cek(cikti)
