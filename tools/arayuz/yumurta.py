"""Yükleme ekranındaki yumurta, katman katman. blender -b --factory-startup -P yumurta.py -- KLASOR [ornek]
   Katmanlar: arka (yuva), tam (bütün yumurta), ic, goz, on (alt kabuk), kapak, once (öndeki otlar). catlak.json: çatlakların resimdeki yerleri."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ortak import *
arg = sys.argv[sys.argv.index('--') + 1:]; KL = arg[0]; ORN = int(arg[1]) if len(arg) > 1 else 64
EN, BOY = 1080, 810; temizle(EN, BOY, ORN); random.seed(11); YUK = radians(9); OLC = 6.6
def r(z): return math.sqrt(max(0, 1 - (z / 1.3) ** 2)) * (1 - .15 * z / 1.3)
yum = yumurta_malzeme(); ic_m = duz_malzeme('ic', (.62, .27, .08), .7, 0, .05)
def yumurta(ad):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=100); o = bpy.context.object; o.name = ad
    for v in o.data.vertices:
        z = v.co.z * 1.3; k = r(z) / (math.hypot(v.co.x, v.co.y) or 1); v.co = (v.co.x * k, v.co.y * k, z)
    bpy.ops.object.shade_smooth(); o.data.materials.append(yum); o.data.materials.append(ic_m)
    s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = .06; s.offset = -1; s.material_offset = 1; s.material_offset_rim = 0; return o
ZIK = [(-1.2, .12), (-.98, .05), (-.80, .24), (-.60, -.02), (-.42, .20), (-.22, .02), (-.05, .26), (.14, .04), (.30, .30), (.50, .06), (.66, .27), (.84, .08), (.97, .20), (1.2, .12)]
def kes(o, noktalar, tur, y0=-3, y1=3):
    n = len(noktalar); v = [(x, y0, z) for x, z in noktalar] + [(x, y1, z) for x, z in noktalar]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    m = bpy.data.meshes.new('b'); m.from_pydata(v, [], f)
    import bmesh; bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(m); bm.free()
    b = bpy.data.objects.new('b', m); bpy.context.collection.objects.link(b); b.hide_render = True
    d = o.modifiers.new('b', 'BOOLEAN'); d.operation = tur; d.object = b; d.solver = 'EXACT'
ALT = ZIK + [(1.6, -2), (-1.6, -2)]; KUTU = [(-2, -2), (2, -2), (2, 2), (-2, 2)]
G = {k: [] for k in 'arka tam ic goz on kapak once'.split()}
G['tam'] = [yumurta('tam')]
o = yumurta('on'); kes(o, ALT, 'INTERSECT'); kes(o, KUTU, 'INTERSECT', -3, 0); G['on'] = [o]
o = yumurta('ic'); kes(o, ALT, 'INTERSECT'); kes(o, KUTU, 'INTERSECT', 0, 3); G['ic'] = [o]
o = yumurta('kapak'); kes(o, ALT, 'DIFFERENCE'); G['kapak'] = [o]
# gözler: parlak, iri, meraklı
def kure(yer, olcu, mal):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, location=yer); q = bpy.context.object; q.scale = olcu; q.data.materials.append(mal); bpy.ops.object.shade_smooth(); return q
siyah = duz_malzeme('gb', (.012, .006, .003), .06, 0, 0, 1); ela = duz_malzeme('ela', (.95, .42, .03), .25, 0, .25, 1); ak = duz_malzeme('ak', (1, 1, 1), .2, 0, 2.5)
ten = tas('ten', (.13, .085, .05), (.17, .115, .07), (.21, .14, .085), olcek=1.1, puruz=.6)
G['goz'] = [kure((0, .12, .22), (.70, .55, .56), ten)]
for s in (-1, 1):
    G['goz'] += [kure((s * .34, -.30, .40), (.215, .17, .225), ela), kure((s * .33, -.405, .405), (.145, .085, .158), siyah), kure((s * .33 - .06, -.50, .48), (.05, .02, .054), ak), kure((s * .33 + .06, -.495, .335), (.022, .012, .024), ak)]
    k = kure((s * .35, -.25, .455), (.255, .215, .225), ten); k.rotation_euler = (radians(-14), 0, 0); G['goz'].append(k)   # göz kapağı
# yuva
toprak = tas('toprak', (.05, .035, .02), (.12, .08, .045), (.22, .16, .09), yosun=1.0, olcek=1.2, puruz=.95)
cakil = tas('cakil', (.17, .13, .08), (.36, .28, .18), (.6, .5, .34), yosun=.75, olcek=1.6, puruz=.85)
Y = [yaprak('y1', (.13, .38, .03)), yaprak('y2', (.045, .20, .025)), yaprak('y3', (.28, .50, .05))]
G['arka'].append(kure((0, .1, -1.62), (1.75, 1.2, .36), toprak))
def dal(x, y, z, yon, yatik, boy, kiv, m):  # yon: sağa eğim (derece), yatik: öne eğim
    return egrelti(Matrix.Translation((x, y, z)) @ Matrix.Rotation(radians(yon), 4, 'Y') @ Matrix.Rotation(radians(90 - yatik), 4, 'X'), boy, kiv, m, .34, 17, .18)
for i, (x, yon, boy, kiv) in enumerate([(-.5, -20, 2.5, -30), (.55, 18, 2.6, 32), (-.8, -44, 2.3, -36), (.85, 42, 2.25, 38), (-.95, -68, 1.9, -30), (1.0, 66, 1.95, 30), (0, 3, 2.75, 14), (-.3, -34, 2.7, -20), (.3, 32, 2.75, 22), (-.7, -58, 2.2, 14), (.7, 56, 2.2, -14)]):
    G['arka'].append(dal(x, .9 + .12 * (i % 3), -1.45, yon, -8, boy, kiv, Y[(1, 0, 1, 2, 0)[i % 5]]))
for i in range(13):
    a = pi * (1.03 + .94 * i / 12); b = random.uniform(.15, .25)
    G['arka' if i in (0, 12) else 'once'].append(kure((1.42 * cos(a), 1.0 * sin(a), -1.36 + random.uniform(-.03, .03)), (b * 1.2, b, b * .8), cakil))
for x, yon, boy, kiv in [(-1.25, -74, .95, 40), (1.28, 72, 1.0, -40), (-1.0, -48, .85, -40), (1.05, 46, .85, 40), (-.62, -66, .7, 30), (.66, 62, .72, -30)]:
    G['once'].append(dal(x, -.95, -1.5, yon, 24, boy, kiv, random.choice(Y)))
isik('ana', 'AREA', (-4, -5, 5), (0, 0, 0), 520, (1, .92, .78), 2); isik('kenar', 'AREA', (4, 3.5, 3), (0, 0, 0), 620, (1, .72, .35), 2.5); isik('on', 'AREA', (2, -7, 0), (0, 0, 0), 110, (.8, .95, 1), 5); ortam((.6, .75, .7), .42)
kamera((0, -12 * cos(YUK), 12 * sin(YUK) + .02), (0, 0, .02), OLC)
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as wv
def ekr(x, z):
    q = max(0, r(z) ** 2 - x * x); p = wv(bpy.context.scene, bpy.context.scene.camera, Vector((x, -math.sqrt(q), z))); return [round(p.x * EN, 1), round((1 - p.y) * BOY, 1)]
def kesik(p): # yüzeyde kalan parçalar
    return [ekr(x, z) for x, z in p if abs(x) <= r(z) + .02]
B = {'sag': kesik(ZIK[6:]), 'sol': kesik(ZIK[6::-1]), 'a': kesik([(.14, .04), (.20, -.20), (.08, -.36), (.19, -.60)]), 'b': kesik([(-.42, .20), (-.50, .46), (-.36, .62), (-.44, .84)]),
     'c': kesik([(.66, .27), (.78, .46), (.64, .62)]), 'd': kesik([(-.60, -.02), (-.72, -.26), (-.56, -.42), (-.64, -.60)]), 'e': kesik([(.30, .30), (.22, .55), (.33, .72)])}
json.dump(B, open(os.path.join(KL, 'catlak.json'), 'w'))
for ad in G:
    for k, l in G.items():
        for o in l: g = ad == 'arka' and k == 'tam'; o.hide_render = not (k == ad or g); o.visible_camera = not g
    cek(os.path.join(KL, ad + '.png'))
