"""model/<ad>.js (base64 glb) aç / kapat. python glb.py ac trex  → gecici/trex/ (model.glb, bilgi.json, doku_*.webp). python glb.py bilgi trex
Python: from glb import oku, yaz ; g = oku('trex') → g.json (gltf), g.bin (bytearray) ; g.resim(i) → PIL ; g.resim_koy(i, pil, kalite=88) ; yaz(g,'trex')"""
import base64, json, struct, re, io, os, sys
from PIL import Image
KOK = r'C:\Users\gktgk\Dropbox\Game Development\feza-dinozor\model'
class G: pass
def oku(ad, kok=KOK):
    s = open(os.path.join(kok, ad + '.js'), encoding='utf-8').read(); m = re.search(r'["\'`]([A-Za-z0-9+/=]{1000,})["\'`]', s); g = G(); g.on = s[:m.start(1)]; g.son = s[m.end(1):]
    b = base64.b64decode(m.group(1)); n = struct.unpack('<I', b[12:16])[0]; g.json = json.loads(b[20:20 + n]); g.parca = {}
    o = 20 + n; L = struct.unpack('<I', b[o:o + 4])[0]; g.bin = b[o + 8:o + 8 + L]; g.yeni = {}
    def resim(i): 
        im = g.json['images'][i]; v = g.json['bufferViews'][im['bufferView']]; d = g.yeni.get(im['bufferView']) or g.bin[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; return Image.open(io.BytesIO(d))
    def koy(i, p, kalite=88, **k):
        f = io.BytesIO(); p.save(f, 'WEBP', quality=kalite, method=6, **k); im = g.json['images'][i]; im['mimeType'] = 'image/webp'; g.yeni[im['bufferView']] = f.getvalue()
    g.resim, g.resim_koy = resim, koy; return g
def yaz(g, ad, kok=KOK):
    yb = bytearray()
    for i, v in enumerate(g.json['bufferViews']):
        ex = (v.get('extensions') or {}); mo = ex.get('EXT_meshopt_compression') or ex.get('KHR_meshopt_compression')
        if v.get('buffer', 0) != 0 and not mo: continue
        h = mo if mo else v
        d = g.yeni.get(i) or g.bin[h.get('byteOffset', 0):h.get('byteOffset', 0) + h['byteLength']]
        while len(yb) % 16: yb.append(0)
        h['byteOffset'] = len(yb); h['byteLength'] = len(d); yb += d
    while len(yb) % 4: yb.append(0)
    g.json['buffers'][0]['byteLength'] = len(yb); j = json.dumps(g.json, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    b = struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(yb)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(yb), 0x004E4942) + bytes(yb)
    open(os.path.join(kok, ad + '.js'), 'w', encoding='utf-8', newline='').write(g.on + base64.b64encode(b).decode() + g.son); return len(b)
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8'); ad = sys.argv[2]; g = oku(ad); j = g.json; print(ad, 'mesh', [m.get('name') for m in j.get('meshes', [])][:30], 'mat', [(m.get('name'), {k: v for k, v in m.items() if k != 'name'}) for m in j.get('materials', [])][:12]); print('ext', j.get('extensionsUsed'))
    for i in range(len(j.get('images', []))): p = g.resim(i); print('resim', i, j['images'][i].get('name'), p.size, p.mode)
    if sys.argv[1] == 'ac':
        h = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gecici', ad); os.makedirs(h, exist_ok=True)
        for i in range(len(j.get('images', []))): g.resim(i).save(os.path.join(h, 'doku_%d.png' % i))
        json.dump(j, open(os.path.join(h, 'bilgi.json'), 'w'), indent=0); print('→', h)
