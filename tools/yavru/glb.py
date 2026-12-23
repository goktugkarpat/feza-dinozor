"""Küçük GLB yazıcı (numpy → tek ikili dosya → model/<ad>.js)."""
import json, struct, base64, os, numpy as np
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class Glb:
    def __init__(s): s.b = bytearray(); s.g = dict(asset={"version": "2.0", "generator": "yavru"}, scene=0, scenes=[{"nodes": []}], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[], textures=[], images=[], skins=[], animations=[])
    def gor(s, d, hedef=None):
        while len(s.b) % 4: s.b.append(0)
        v = dict(buffer=0, byteOffset=len(s.b), byteLength=len(d)); s.b += d
        if hedef: v["target"] = hedef
        s.g["bufferViews"].append(v); return len(s.g["bufferViews"]) - 1
    def acc(s, a, tur, norm=False, hedef=None, sinir=False):
        ct = {"f4": 5126, "u1": 5121, "u2": 5123, "i1": 5120, "i2": 5122, "u4": 5125}[a.dtype.str[1:]]; r = dict(bufferView=s.gor(a.tobytes(), hedef), componentType=ct, count=len(a), type=tur)
        if norm: r["normalized"] = True
        if sinir: r["min"] = np.atleast_1d(a.min(0)).tolist(); r["max"] = np.atleast_1d(a.max(0)).tolist()
        s.g["accessors"].append(r); return len(s.g["accessors"]) - 1
    def resim(s, yol, mime="image/png"): s.g["images"].append(dict(bufferView=s.gor(open(yol, "rb").read()), mimeType=mime)); s.g["textures"].append(dict(source=len(s.g["images"]) - 1)); return len(s.g["textures"]) - 1
    def dugum(s, **k): s.g["nodes"].append(k); return len(s.g["nodes"]) - 1
    def yaz(s, ad, glb=None):
        g = {k: v for k, v in s.g.items() if v != []}
        while len(s.b) % 4: s.b.append(0)
        g["buffers"] = [dict(byteLength=len(s.b))]; j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
        d = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(s.b)) + struct.pack("<II", len(j), 0x4E4F534A) + j + struct.pack("<II", len(s.b), 0x004E4942) + bytes(s.b)
        if glb: open(glb, "wb").write(d)
        p = os.path.join(KOK, "model", ad + ".js"); open(p, "w", encoding="ascii", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{})["%s"]="%s";\n' % (ad, base64.b64encode(d).decode())); print("yazildi", p, round(os.path.getsize(p) / 1e6, 3), "MB")
