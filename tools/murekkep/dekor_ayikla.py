"""model/dekor.js'ten kullanılmayan eski yuva ve etek ağını çıkarır (yuva artık src/dekor.js'de kodda çiziliyor).  python dekor_ayikla.py <glb.py klasörü>"""
import sys; sys.path.insert(0, sys.argv[1])
from glb import oku, yaz
from PIL import Image
g = oku('dekor'); j = g.json
kalan = [i for i, n in enumerate(j['nodes']) if n.get('name') not in ('yuva', 'etek', 'kutuk', 'ptero', 'iz')]
meshes, accs, views = [], [], []; am, vm = {}, {}
def gv(i):
    if i not in vm: vm[i] = len(views); views.append(i)
    return vm[i]
def ac(i):
    if i not in am:
        am[i] = len(accs); a = dict(j['accessors'][i]); a['bufferView'] = gv(a['bufferView']); accs.append(a)
    return am[i]
nodes = []
for i in kalan:
    n = dict(j['nodes'][i])
    if 'mesh' in n:
        m = j['meshes'][n['mesh']]
        for p in m['primitives']:
            p['attributes'] = {k: ac(v) for k, v in p['attributes'].items()}
            if 'indices' in p: p['indices'] = ac(p['indices'])
        n['mesh'] = len(meshes); meshes.append(m)
    nodes.append(n)
g.resim_koy(2, Image.new('RGB', (4, 4), (244, 230, 200)))   # yuvadaki yumurtaların resmi de artık gerekmiyor
for im in j['images']: im['bufferView'] = gv(im['bufferView'])
g.yeni = {vm[k]: v for k, v in g.yeni.items() if k in vm}
j['bufferViews'] = [j['bufferViews'][i] for i in views]; j['accessors'] = accs; j['meshes'] = meshes; j['nodes'] = nodes
for s in j['scenes']: s['nodes'] = list(range(len(nodes)))
# yaz() baytları eski konumlarından okur; g.bin değişmedi
print('bayt', yaz(g, 'dekor'), [n['name'] for n in nodes])
