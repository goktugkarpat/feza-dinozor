"""Yavrunun hareketleri → model/yavru_klip.js   (python tools/yavru/klip.py)
Kemiklerin duruş dönüşü sıfırdır; açılar derece, model eksenlerinde: rx+ öne eğil, ry+ sola dön, rz+ başı sağına yatır (tepe -x'e)."""
import os, sys, json, math, numpy as np
sys.path.append(os.path.dirname(os.path.abspath(__file__))); import sekil as S; from glb import Glb, KOK
sin, pi = math.sin, math.pi; CIK = os.path.join(os.path.expanduser("~"), "dino-atolye", "yavru"); bas = {}
for a, u, p, _ in json.load(open(KOK + "/iskelet/yavru.json", encoding="utf-8"))["kemikler"]:
    p = S.bas_dis(S.GOZ) if a == "kapak_L" else np.array(p, float); bas[a] = (u, p)
    if a.endswith("_L"): bas[a[:-2] + "_R"] = ((u[:-2] + "_R") if u.endswith("_L") else u, p * [-1, 1, 1])
def rad(*a): return [math.radians(x) for x in a]
def mat(r):
    x, y, z = rad(*r); cx, sx, cy, sy, cz, sz = math.cos(x), sin(x), math.cos(y), sin(y), math.cos(z), sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def kuat(m):
    w = math.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2
    if w > 1e-3: q = np.array([(m[2, 1] - m[1, 2]) / (4 * w), (m[0, 2] - m[2, 0]) / (4 * w), (m[1, 0] - m[0, 1]) / (4 * w), w])
    else: v, k = np.linalg.eigh((m + m.T) / 2); q = np.append(k[:, 2], 0)
    return q / np.linalg.norm(q)
def yum(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def tepe(a, b, c, d, x): return yum(a, b, x) * (1 - yum(c, d, x))
aci = lambda v: math.degrees(math.atan2(v[2], -v[1]))
def bacak(P, s, hedef, ayak=0, yan=0): # hedef: bilek (y,z) model uzayında; ayak: tabanın eğimi (+ burun aşağı)
    k = P["kalca"]; R = mat(k); kp = bas["kalca"][1] + P["yer"]; h, d, b = (bas[n + s][1] for n in ("uyluk", "baldir", "ayak")); H = kp + R @ (h - bas["kalca"][1]); t = R.T @ (np.array([H[0], hedef[0], hedef[1]]) - H)
    v1, v2 = d - h, b - d; L1, L2 = math.hypot(*v1[1:]), math.hypot(*v2[1:]); D = min(max(math.hypot(t[1], t[2]), .04), L1 + L2 - .0015); f = aci(t); a1 = math.degrees(math.acos(max(-1, min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))))); f1 = f + a1; dd = np.array([0, -L1 * math.cos(math.radians(f1)), L1 * sin(math.radians(f1))]); hedefv = np.array([0, -D * math.cos(math.radians(f)), D * sin(math.radians(f))]) - dd; f2 = aci(hedefv)
    t1, t2 = -(f1 - aci(v1)), -(f2 - aci(v2)); P["uyluk" + s] = (t1, 0, yan * (1 if s == "_L" else -1)); P["baldir" + s] = (t2 - t1, 0, 0); P["ayak" + s] = (ayak - t2 - k[0], 0, 0)
def bos(): return dict(yer=np.zeros(3), kalca=(0, 0, 0))
def don(P, b, x=0, y=0, z=0): a = P.get(b, (0, 0, 0)); P[b] = (a[0] + x, a[1] + y, a[2] + z)
def kuyruk(P, x, y): don(P, "kuyruk1", x, y); don(P, "kuyruk2", x * 1.1, y * 1.2); don(P, "kuyruk3", x * 1.1, y * 1.4)
def kol(P, x=0, z=0): don(P, "kol_L", x, 0, z); don(P, "kol_R", x, 0, -z)
def ayakta(P, ay=.05):
    for s in ("_L", "_R"): bacak(P, s, (ay, -.02))
def bekle(t, T):
    f = t / T * 2 * pi; P = bos(); P["yer"] = np.array([.006 * sin(f), -.003 + .002 * sin(2 * f), 0]); don(P, "kalca", 1 * sin(2 * f), 3 * sin(f), 2 * sin(f)); don(P, "govde", -2 + 1.5 * sin(2 * f + .6), 3 * sin(f + .5)); don(P, "boyun", 1.5 * sin(2 * f + 1), 4 * sin(f + .9)); don(P, "bas", -2 + 2 * sin(2 * f + 1.4), 5 * sin(f + 1.2), 7 * sin(f + .4)); kuyruk(P, 3, 9 * sin(2 * f)); kol(P, 6 * sin(2 * f + 1), 3); ayakta(P); return P
def adim(P, f, s, ileri, yuk, dur): # f: 0..1 çevrim; dur: yerde kalma payı
    f %= 1
    if f < dur: u = f / dur; z = ileri * (1 - 2 * u); y = 0; a = 30 * yum(.7, 1, u)
    else: u = (f - dur) / (1 - dur); k = u * u * (3 - 2 * u); z = ileri * (-1 + 2 * k); y = yuk * sin(pi * u); a = 30 * (1 - yum(0, .45, u)) - 16 * tepe(.45, .8, .92, 1, u)
    bacak(P, s, (.05 + y + .016 * sin(math.radians(max(a, 0))), -.012 + z), a)
def yuru(t, T):
    f = t / T; w = f * 2 * pi; P = bos(); P["yer"] = np.array([.012 * sin(w), -.010 + .006 * math.cos(2 * w), 0]); don(P, "kalca", 2, -9 * math.cos(w), -8 * sin(w)); don(P, "govde", 0, 7 * math.cos(w), 5 * sin(w)); don(P, "boyun", 3 * sin(2 * w), 3 * math.cos(w), 3 * sin(w)); don(P, "bas", -3 - 3 * sin(2 * w + .5), 0, 5 * sin(w + .5)); kuyruk(P, 5 + 3 * sin(2 * w), 10 * math.cos(w + .4)); kol(P, -10 + 10 * sin(2 * w), 12)
    adim(P, f + .25, "_L", .040, .024, .56); adim(P, f + .75, "_R", .040, .024, .56); return P
def kos(t, T):
    f = t / T; w = f * 2 * pi; P = bos(); P["yer"] = np.array([.007 * sin(w), -.010 + .013 * math.cos(2 * w + .6), 0]); don(P, "kalca", 10, -9 * math.cos(w), -6 * sin(w)); don(P, "govde", 4, 8 * math.cos(w), 4 * sin(w)); don(P, "boyun", -6 + 4 * sin(2 * w), 1 * math.cos(w), 2 * sin(w)); don(P, "bas", -9 - 4 * sin(2 * w + .5), 0, 3 * sin(w)); don(P, "cene", 7 + 3 * sin(2 * w)); kuyruk(P, 10 + 5 * sin(2 * w + 1), 10 * math.cos(w + .5)); kol(P, -55 + 14 * sin(2 * w + 1), 34 + 14 * sin(2 * w))
    adim(P, f + .2, "_L", .062, .036, .40); adim(P, f + .7, "_R", .062, .036, .40); return P
def ziplama(t, T, kos_=0):
    u = t / T; h = max(0, sin(pi * min(1, max(0, (u - .22) / .56)))); c = tepe(0, .14, .20, .28, u) + tepe(.74, .84, .88, 1, u); P = bos(); P["yer"] = np.array([0, .105 * h - .030 * c, 0]); don(P, "kalca", 9 * c - 7 * h); don(P, "govde", -5 * h + 4 * c); don(P, "boyun", -4 * h, 0, 0); don(P, "bas", -9 * h + 5 * c, 0, 8 * sin(2 * pi * u)); don(P, "cene", 13 * h + 3); kuyruk(P, 8 + 12 * h - 8 * c, 12 * sin(4 * pi * u)); kol(P, -40 - 45 * h, 25 + 38 * abs(sin(3 * pi * u)))
    for s in ("_L", "_R"): bacak(P, s, (.05 + max(0, P["yer"][1] * .90 + .012 * h), -.02 + .015 * h), 22 * h)
    return P
def kucak(t, T, nefes=1.): # baş Feza'nın omzu hizasında, yüzü öne (bakana) dönük, ağzı gülüyor, kuyruk neşeyle sallanır
    w = t / T * 2 * pi; P = bos(); P["yer"] = np.array([0, .078 + .006 * sin(2 * w) * nefes, -.012]); P["kalca"] = (-24, 0, 2); don(P, "govde", -9 + 2.2 * sin(2 * w + .4) * nefes, -8); don(P, "boyun", -2 + 3 * sin(2 * w + .8), -16); don(P, "bas", 6 - 3 * sin(2 * w + 1.1), -20, -6 + 8 * sin(w)); don(P, "cene", 9 + 3 * sin(2 * w)); kol(P, -22 + 9 * sin(2 * w), 12); kuyruk(P, -4 + 7 * sin(2 * w), 17 * sin(w + .5))
    for s, i in (("_L", 1), ("_R", -1)): P["uyluk" + s] = (-6, 0, 10 * i); P["baldir" + s] = (34 + 9 * sin(2 * w + i), 0, 0); P["ayak" + s] = (24 + 9 * sin(w + i), 0, 0)
    return P
def kork(t, T): # korkmaz, heyecanlanır: başı bize dönük, gözler açık, hafif titrek
    P = kucak(t, T, .6); w = t / T * 2 * pi; ti = 1.1 * sin(9 * w); P["yer"] = P["yer"] + [.0006 * ti, -.014, .008]; don(P, "govde", 4, -4, 0); don(P, "boyun", 6, -8, 0); don(P, "bas", 4 + .8 * ti, -10 + 1.2 * ti, -4); don(P, "cene", -4); kuyruk(P, -6, 4); kol(P, -14, -6 + 2 * ti); don(P, "uyluk_L", -14); don(P, "uyluk_R", -14); return P
def sevkucak(t, T):
    u = t / T; w = 2 * pi * u; P = kucak(t, T, .5); P["yer"] = P["yer"] + [0, .020 + .014 * sin(2 * w), 0]; don(P, "govde", -6 - 3 * sin(2 * w), 4 * sin(w)); don(P, "boyun", -6, 0, 5 * sin(w)); don(P, "bas", -12 + 4 * sin(2 * w + .5), 0, 9 * sin(w + .4)); don(P, "cene", 13 + 6 * sin(2 * w)); kol(P, -45, 40 + 24 * sin(4 * w)); kuyruk(P, 4, 16 * sin(2 * w)); don(P, "ayak_L", 14 * sin(2 * w)); don(P, "ayak_R", -14 * sin(2 * w)); return P
def isaret(t, T):
    P = kucak(t, T, .3); u = t / T; g = tepe(0, .16, .84, 1, u); d = abs(sin(pi * 2 * yum(.18, .82, u))) * g; P["yer"] = P["yer"] + [0, .020 * g, 0]; don(P, "govde", -5 * g); don(P, "boyun", (-10 + 12 * d) * g); don(P, "bas", (-10 + 10 * d) * g); don(P, "cene", 17 * d); kol(P, -32 * g, 18 * g); return P
def civilda(t, T):
    u = t / T; P = bos(); g = tepe(0, .22, .7, 1, u); a = tepe(.12, .26, .36, .46, u) + tepe(.46, .56, .68, .82, u); P["yer"] = np.array([0, .004 * g, 0]); don(P, "govde", -8 * g); don(P, "boyun", -10 * g); don(P, "bas", -14 * g - 4 * a); don(P, "cene", 21 * a); kol(P, -22 * g, 22 * g); kuyruk(P, 7 * g, 0); ayakta(P); return P
def otur(t, T): # çökmüş, huzurla soluyup kuyruk sallar
    w = t / T * 2 * pi; P = bos(); P["yer"] = np.array([0, -.098 + .003 * sin(w), -.012]); don(P, "kalca", -14); don(P, "govde", -4 + 2 * sin(w + .4)); don(P, "boyun", 8 + 1.5 * sin(w + .8)); don(P, "bas", 8 - 2 * sin(w + 1.1), 0, 5 * sin(w)); kuyruk(P, 12, 9 * sin(2 * w)); kol(P, -8, 4); ayakta(P); return P
def otursevin(t, T): # oturduğu yerde kanat çırpıp cıvıldar
    w = t / T * 2 * pi; P = otur(t, T); P["yer"] = P["yer"] + [0, .012 + .010 * sin(2 * w), 0]; don(P, "govde", -7 + 2 * sin(2 * w)); don(P, "boyun", -5); don(P, "bas", -9 + 4 * sin(2 * w + .5), 0, 5 * sin(w)); don(P, "cene", 13 + 6 * sin(2 * w)); kol(P, -45, 40 + 26 * sin(4 * w)); kuyruk(P, 6, 8 * sin(2 * w)); ayakta(P); return P
def surtun(t, T):
    w = t / T * 2 * pi; P = bos(); P["yer"] = np.array([.010 * sin(w), .004, .006]); don(P, "kalca", -5, 5 * sin(w), 0); don(P, "govde", -7, 7 * sin(w), 0); don(P, "boyun", -9, 9 * sin(w + .3), 7 * sin(w)); don(P, "bas", -7, 8 * sin(w + .5), 16 * sin(w + .2)); kol(P, -50, 18 + 6 * sin(2 * w)); kuyruk(P, 9, 20 * sin(2 * w)); ayakta(P); return P
def dogus(t, T): # yumurtanın içinde kıvrık → kafa çıkar → bakınır → silkinir → dikilir
    P = bos(); k = 1 - yum(.25, .75, t); y = 1 - yum(1.75, 2.3, t); s = tepe(1.45, 1.6, 1.8, 2.25, t); w = 2 * pi * 7.5 * t; bak = 24 * tepe(.80, .98, 1.10, 1.22, t) - 24 * tepe(1.12, 1.26, 1.36, 1.5, t); it = .012 * abs(sin(pi * 3 * yum(.1, .75, t)))
    P["yer"] = np.array([0, -.085 * k - .042 * y + it * k, -.01 * k]); don(P, "kalca", -26 * y - 12 * k, 8 * s * sin(w), 7 * s * sin(w)); don(P, "govde", 16 * k - 2 * y, 9 * s * sin(w - .8) + bak * .2, 0); don(P, "boyun", 26 * k, bak * .4, 9 * s * sin(w - 1.4)); don(P, "bas", 26 * k + 20 * (1 - k) * y, bak * .6 + 11 * s * sin(w - 1.6), 13 * s * sin(w - 2) + bak * .3); don(P, "cene", 16 * tepe(.68, .76, .84, .96, t) + 20 * yum(2.0, 2.2, t)); kol(P, -30 * k - 14 * y, 24 * s * abs(sin(w)) - 10 * k); kuyruk(P, 38 * y, 10 * s * sin(w - 2.4) + 16 * k)
    g = yum(2.0, 2.35, t); P["bas"] = tuple(np.add(P["bas"], (-6 * g, 0, 12 * g))); ayakta(P); return P
def heykel(t, T, kucakta_=False): # Feza ile aynı: donup kalır (tek ayak, kanatlar açık, gözler sende), hafif titrer
    w = t / T * 2 * pi; d = sin(14 * w) * (.6 + .4 * sin(2 * w))
    if kucakta_:
        P = kucak(0, 1.6, 0); don(P, "boyun", -8, 0, 0); don(P, "bas", -10 + .8 * d, 0, 14 + 1.2 * d); kol(P, -55 + 2 * d, 52 + 3 * d); kuyruk(P, 6, 1.5 * d); P["yer"] = P["yer"] + [.0006 * d, .012, 0]; return P
    P = bos(); P["yer"] = np.array([.0012 * d + .002 * sin(2 * w), .004, 0]); don(P, "govde", -10); don(P, "boyun", -8); don(P, "bas", -8 + .8 * d, 0, 16 + 1.2 * d); don(P, "cene", 4); kol(P, -75 + 2 * d, 68 + 3 * d); kuyruk(P, 12, 3 * d); bacak(P, "_R", (.05, -.02)); bacak(P, "_L", (.11, -.05), 34); return P
def mik(t, T, kucakta_=False): # minik kükreme: şişinir, kanatlarını açar, "mik!"
    u = t / T; h = tepe(0, .18, .22, .32, u); a = tepe(.24, .36, .76, .95, u); tit = sin(2 * pi * 7 * t) * a
    if kucakta_: P = kucak(t, T, .3); P["yer"] = P["yer"] + [0, .022 * a - .006 * h, 0]
    else: P = bos(); P["yer"] = np.array([0, -.022 * h + .014 * a, 0])
    don(P, "govde", 8 * h - 12 * a); don(P, "boyun", 12 * h - 14 * a); don(P, "bas", 12 * h - 14 * a + 2 * tit, 0, 4 * tit); don(P, "cene", 30 * a + 4 * tit); kol(P, -20 * h - 72 * a, 66 * a + 6 * tit); kuyruk(P, 16 * a - 6 * h, 8 * tit)
    if not kucakta_: ayakta(P)
    return P
KL = dict(bekle=(2.4, bekle), yuru=(.5, yuru), kos=(.3, kos), kucakta=(1.6, kucak), kork=(1., kork), sevin=(.9, ziplama), civilda=(.7, civilda), isaret=(1.2, isaret), dogus=(2.5, dogus), sevin_kucak=(.8, sevkucak), surtun=(1.6, surtun), otur=(3.2, otur), otur_sevin=(.8, otursevin), heykel=(2.4, heykel), heykel_kucak=(2.4, lambda t, T: heykel(t, T, True)), mik=(1.0, mik), mik_kucak=(1.0, lambda t, T: mik(t, T, True)))
gl = Glb(); G = gl.g; kem = {a: gl.dugum(name=a, translation=(bas[a][1] - (bas[bas[a][0]][1] if bas[a][0] else 0)).round(5).tolist()) for a in S.KEMIK}; G["scenes"][0]["nodes"] = [kem["kok"]]
for a in S.KEMIK:
    if bas[a][0]: G["nodes"][kem[bas[a][0]]].setdefault("children", []).append(kem[a])
for ad, (T, f) in KL.items():
    n = max(2, round(T * 30) + 1); ts = np.linspace(0, T, n); K = [f(float(t), T) for t in ts]; an = dict(name=ad, channels=[], samplers=[]); zi = gl.acc(ts.astype("<f4"), "SCALAR", sinir=True)
    for a in S.KEMIK[1:]:
        if a.startswith("kapak"): continue
        q = np.array([kuat(mat(p.get(a, (0, 0, 0)))) for p in K])
        for i in range(1, n):
            if q[i] @ q[i - 1] < 0: q[i] *= -1
        an["samplers"].append(dict(input=zi, output=gl.acc(np.round(q * 32767).astype("<i2"), "VEC4", True))); an["channels"].append(dict(sampler=len(an["samplers"]) - 1, target=dict(node=kem[a], path="rotation")))
    y = np.array([bas["kalca"][1] - bas["kok"][1] + p["yer"] for p in K]); an["samplers"].append(dict(input=zi, output=gl.acc(y.astype("<f4"), "VEC3"))); an["channels"].append(dict(sampler=len(an["samplers"]) - 1, target=dict(node=kem["kalca"], path="translation"))); G["animations"].append(an)
gl.yaz("yavru_klip", CIK + "/yavru_klip.glb")
