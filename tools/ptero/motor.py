"""Hareket motoru: poz = {kemik: (x,y,z derece) | 3x3 yerel dönüş}, yer = kök kayması, olcek = {kemik: (x,y,z)}. Açılar model eksenlerinde.
rx+ burnunu eğ · ry+ sola dön · rz+ sol yanı kaldır. Kanat (sol): z+ kaldır, y+ ucu geriye süpür, x+ ön kenarı indir; sağ yan aynalanır."""
import sys; sys.stdout.reconfigure(encoding="utf-8")
import os, math, json, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "yavru"))
from glb import Glb, KOK
sin, cos, pi = math.sin, math.cos, math.pi; AY = np.diag([-1., 1, 1]); v3 = lambda *a: np.array(a, float)
def bir(v): return v / (np.linalg.norm(v) + 1e-12)
def mat(r):
    if isinstance(r, np.ndarray) and r.shape == (3, 3): return r
    x, y, z = [math.radians(a) for a in r]; cx, sx, cy, sy, cz, sz = cos(x), sin(x), cos(y), sin(y), cos(z), sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def eks(e, a):
    e = bir(np.asarray(e, float)); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3) + sin(a) * K + (1 - cos(a)) * K @ K
def logm(R):
    c = max(-1, min(1, (np.trace(R) - 1) / 2)); a = math.acos(c); w = v3(R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]); return w * (.5 if a < 1e-4 else a / (2 * sin(a) + 1e-9))
def expm(w): a = np.linalg.norm(w); return np.eye(3) if a < 1e-7 else eks(w / a, a)
def karisR(a, b, t): return a @ expm(logm(a.T @ b) * t)
def kuat(m):
    w = math.sqrt(max(0, 1 + m[0, 0] + m[1, 1] + m[2, 2])) / 2
    if w > 1e-3: q = np.array([(m[2, 1] - m[1, 2]) / (4 * w), (m[0, 2] - m[2, 0]) / (4 * w), (m[1, 0] - m[0, 1]) / (4 * w), w])
    else: v, k = np.linalg.eigh((m + m.T) / 2); q = np.append(k[:, 2], 0)
    return q / np.linalg.norm(q)
def yum(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def tepe(a, b, c, d, x): return yum(a, b, x) * (1 - yum(c, d, x))
def yay_(t, f=2.2, s=4.): return 0 if t <= 0 else 1 - math.exp(-s * t) * cos(2 * pi * f * t)   # yaylanarak yerine oturma
def cer(d, n): x = bir(d); y = bir(n - x * (n @ x)); return np.stack([x, y, np.cross(x, y)], 1)
class Motor:
    def __init__(s, M, zemin):
        s.M = M; s.K = [k[0] for k in M.KEMIK]; s.ust = {k[0]: k[1] for k in M.KEMIK}; s.bas = {k[0]: np.array(k[2]) for k in M.KEMIK}; s.zemin = zemin; s.olc = 1.
    def bos(s): return dict(cene=(s.M.CENE0, 0, 0), yer=np.zeros(3), olcek={}, kapak=[.06, .06], alt=[0., 0.], kas=[0., 0.], kasy=[0., 0.], gul=0.)
    def don(s, P, b, x=0, y=0, z=0):
        a = P.get(b, (0, 0, 0)); P[b] = a @ mat((x, y, z)) if isinstance(a, np.ndarray) else (a[0] + x, a[1] + y, a[2] + z)
    def cift(s, P, b, x=0, y=0, z=0): s.don(P, b + "_L", x, y, z); s.don(P, b + "_R", x, -y, -z)
    def fk(s, P, b):
        """(dünya dönüşü, dünya yeri)"""
        z = []; k = b
        while k: z.append(k); k = s.ust[k]
        R = np.eye(3); p = np.zeros(3); o = None
        for k in reversed(z): p = p + R @ (s.bas[k] - (s.bas[o] if o else 0)) + (P["yer"] if k == "govde" else 0); R = R @ mat(P.get(k, (0, 0, 0))); o = k
        return R, p
    def ik(s, P, a, b, c, hedef, kutup, ucR=None):
        """a→b→c iki kemik: c hedefe; kutup: dirseğin/dizin bakacağı yön; ucR: c'nin dünya dönüşü"""
        yan = -1 if a.endswith("_R") else 1; U = s.ust[a]; RU, _ = s.fk(P, U); P[a] = (0, 0, 0); _, h = s.fk(P, a); L1v, L2v = s.bas[b] - s.bas[a], s.bas[c] - s.bas[b]; L1, L2 = np.linalg.norm(L1v), np.linalg.norm(L2v)
        d = np.asarray(hedef, float) - h; D = np.linalg.norm(d); D2 = min(max(D, abs(L1 - L2) + .02), (L1 + L2) * .995); u = d / (D + 1e-9); k = np.asarray(kutup, float); k = bir(k - u * (k @ u)); ca = (L1 * L1 + D2 * D2 - L2 * L2) / (2 * L1 * D2); ca = max(-1, min(1, ca)); dz = h + u * L1 * ca + k * L1 * math.sqrt(1 - ca * ca); uc = h + u * D2
        n0 = np.cross(L1v, L2v); n1 = np.cross(dz - h, uc - dz); R1 = cer(dz - h, n1) @ cer(L1v, n0).T; R2 = cer(uc - dz, n1) @ cer(L2v, n0).T; P[a] = RU.T @ R1; P[b] = R1.T @ R2
        if ucR is not None: P[c] = R2.T @ ucR
        return uc
    def yuz(s, P, KAP=-70, ALT=48):
        for i, y in enumerate(("_L", "_R")):
            R = lambda e, a: eks(e, math.radians(a)) if i == 0 else AY @ eks(e, math.radians(a)) @ AY
            P["kapak" + y] = R(s.M.KE, KAP * P["kapak"][i]); P["altkapak" + y] = R(s.M.KE, ALT * max(P["alt"][i], .70 * yum(.35, 1, P["kapak"][i]))); KA, KX, KY, KZ = getattr(s.M, "KAS_YER", (0, 0, 0, 0)); P["kas" + y] = R((0, 0, 1), KA + P["kas"][i] * (-.5 if KA else 1)); P.setdefault("kay", {})["kas" + y] = v3((-1 if i else 1) * KX, KY + P["kasy"][i], KZ); P["kay"]["gulus" + y] = v3((-1 if i else 1) * .018, .050, -.035) * P["gul"] * s.M.YUZ_OLCEK
    def ikincil(s, L, dt, dongu, T):
        """ibik, kuyruk, kanat ucu: üstündeki kemiğin dönüşünü gecikerek izler"""
        n = len(L); N = n - 1 if dongu else n
        for b, g, tau in s.M.IKINCIL:
            u = s.ust[b]; G = [s.fk(P, u)[0] for P in L]; k = tau / dt; ek = []
            for i in range(n):
                j = i - k; j0 = math.floor(j); f = j - j0; a, c = (G[j0 % N], G[(j0 + 1) % N]) if dongu else (G[max(0, j0)], G[max(0, j0 + 1)]); w = logm(G[i].T @ karisR(a, c, f)) * g; nw = np.linalg.norm(w); w = w * (.6 * math.tanh(nw / .6) / (nw + 1e-9)); ek.append(w)
            for i in range(n): L[i][b] = expm(ek[i]) @ mat(L[i].get(b, (0, 0, 0)))
    def yaz(s, ad, KL):
        gl = Glb(); G = gl.g; gd = {a: gl.dugum(name=a, translation=(s.bas[a] - (s.bas[s.ust[a]] if s.ust[a] else 0)).round(6).tolist()) for a in s.K}; G["scenes"][0]["nodes"] = [gd["kok"]]
        for a in s.K:
            if s.ust[a]: G["nodes"][gd[s.ust[a]]].setdefault("children", []).append(gd[a])
        s.isle(gl, gd, KL); gl.yaz(ad)
    def isle(s, gl, gd, KL, fps=30):
        G = gl.g; s.ornek = {}
        for k, (T, dongu, f, *_) in KL.items():
            n = max(3, round(T * fps) + 1); ts = np.linspace(0, T, n); L = []
            for t in ts: P = f(float(t), T); s.yuz(P); L.append(P)
            s.ikincil(L, T / (n - 1), dongu, T); s.ornek[k] = L
            if dongu:
                fark = max(np.abs(mat(L[0].get(b, (0, 0, 0))) - mat(L[-1].get(b, (0, 0, 0)))).max() for b in s.K)
                if fark > .02: print("  DİKKAT dikişsiz değil:", k, round(fark, 3))
            an = dict(name=k, channels=[], samplers=[]); zi = gl.acc(ts.astype("<f4"), "SCALAR", sinir=True)
            def kanal(b, yol, a, sabit): 
                if np.ptp(a, 0).max() < 1e-4: a = a[:1]; z = s_zi
                else: z = zi
                an["samplers"].append(dict(input=z, output=gl.acc(np.round(a * 32767).astype("<i2") if yol == "rotation" else a.astype("<f4"), "VEC4" if yol == "rotation" else "VEC3", yol == "rotation"))); an["channels"].append(dict(sampler=len(an["samplers"]) - 1, target=dict(node=gd[b], path=yol)))
            s_zi = gl.acc(np.zeros(1, "<f4"), "SCALAR", sinir=True)
            for b in s.K[1:]:
                if b.startswith("goz"): continue
                q = np.array([kuat(mat(P.get(b, (0, 0, 0)))) for P in L])
                for i in range(1, n):
                    if q[i] @ q[i - 1] < 0: q[i] *= -1
                if not b.startswith("gulus"): kanal(b, "rotation", q, 0)
                b0 = s.bas[b] - s.bas[s.ust[b]]
                if b == "govde": kanal(b, "translation", np.array([b0 + P["yer"] for P in L]) * s.olc, 0)
                elif b.startswith(("kas", "gulus")): kanal(b, "translation", np.array([b0 + P["kay"][b] for P in L]) * s.olc, 0)
                if b in s.M.OLCEKLI: kanal(b, "scale", np.array([P["olcek"].get(b, (1, 1, 1)) for P in L], float), 0)
            G["animations"].append(an)
