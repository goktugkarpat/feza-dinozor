"""Ayrı küçük parçalar (diş, pençe, dil, göz kapağı, göz küresi): her biri (V, F, kemik, tür, UV)"""
import numpy as np
from sdf import *
import heykel
def boru(yol, rx, ry, n, ust=(0, 1, 0), kapa=True):
    """yol boyunca n kenarlı incelen boru; son nokta sivri"""
    yol = np.array(yol, float); V, Fc, U = [], [], []; m = len(yol)
    for i in range(m - 1):
        t = yol[min(i + 1, m - 1)] - yol[max(i - 1, 0)]; R = eksen(t, ust)
        for j in range(n): a = 2 * np.pi * j / n; V.append(yol[i] + R[0] * rx[i] * np.cos(a) + R[1] * ry[i] * np.sin(a))
    V.append(yol[-1]); uc = len(V) - 1
    for i in range(m - 2):
        for j in range(n): k = (j + 1) % n; Fc.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    for j in range(n): Fc.append(((m - 2) * n + j, (m - 2) * n + (j + 1) % n, uc))
    return np.array(V), Fc
def yon_duzelt(V, Fc, m):
    """yüzler dışa baksın (dışbükey-ce parça, merkez m)"""
    out = []
    for f in Fc:
        p = V[list(f)]; nn = np.cross(p[1] - p[0], p[2] - p[0]); out.append(tuple(f) if nn @ (p.mean(0) - m(p.mean(0))) > 0 else tuple(reversed(f)))
    return out
def pence(kok, uc, r, bukum, n=8):
    kok, uc = np.array(kok, float), np.array(uc, float); T = np.array([0, .22, .45, .68, .87, 1.0]); yol = [kok + (uc - kok) * t + np.array([0, bukum * 4 * t * (1 - t), 0]) for t in T]
    k = np.array([1, .97, .82, .58, .30, 0]) * r; V, Fc = boru(yol, k * .78, k, n); y = np.array(yol); return V, yon_duzelt(V, Fc, lambda p: y[np.argmin(((y - p) ** 2).sum(1))])
def dis_yolu(ust):
    """dişlerin dizildiği eğri: (x,z) listesi; önde yay"""
    z = np.linspace(4.06, 5.10, 60); w = heykel.bos_w(z) - (.022 if ust else .068)
    A = np.stack([w, z], 1); x1, z1 = A[-1]; a = np.linspace(0, np.pi / 2, 14)[1:]; on = .058 if ust else .02
    B = np.stack([x1 * np.cos(a), z1 + on * np.sin(a)], 1); A = np.concatenate([A, B]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]; return A, s
def disler():
    P = []
    for ust, n in ((True, 13), (False, 12)):
        A, s = dis_yolu(ust)
        for i in range(n):
            t = (i + .5) / n * (s[-1]); x = np.interp(t, s, A[:, 0]); z = np.interp(t, s, A[:, 1]); q = i / (n - 1); ay = float(heykel.agiz_y(np.array([z]))[0])
            b = (.075 + .055 * np.exp(-((q - .62) / .25) ** 2)) * (.86 if ust else .60) * (1 + .13 * np.sin(i * 2.4)); r = .019 + .010 * np.exp(-((q - .6) / .3) ** 2)
            sg = -1 if ust else 1; y0 = ay + (.105 if ust else -.112); L = (.055 if ust else .035) + b
            yol = [(x, y0, z), (x, y0 + sg * L * .55, z + .004), (x, y0 + sg * L * .85, z - .004), (x, y0 + sg * L, z - .018)]
            V, Fc = boru(yol, [r, r * .85, r * .42, 0], [r * 1.25, r * 1.1, r * .55, 0], 6, ust=(0, 0, 1)); y = np.array(yol); P.append((V, yon_duzelt(V, Fc, lambda p: y[np.argmin(((y - p) ** 2).sum(1))]), "bas" if ust else "cene", "dis"))
    return P
def dil():
    zz = np.linspace(3.92, 4.98, 11); V, Fc = [], []; m = 9
    for i, z in enumerate(zz):
        t = i / 10; ay = float(heykel.agiz_y(np.array([z]))[0]); w = .150 * np.sqrt(max(0, 1 - max(0, (t - .55) / .46) ** 2)) * (.95 if t < .2 else 1) + .004; h = .042 * (1 - .55 * t)
        for j in range(m): a = -np.pi / 2 + np.pi * j / (m - 1); V.append((w * np.cos(a), ay - .083 + h * np.sin(a) * (1 - .35 * np.exp(-(np.cos(a) / .25) ** 2) * (np.sin(a) > 0)), z))
    for i in range(10):
        for j in range(m - 1): Fc.append((i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j))
    V = np.array(V); return [(V, yon_duzelt(V, Fc, lambda p: np.array([0, p[1] - (.01 if p[0] < .02 else 0) * 0 - 0 if False else float(heykel.agiz_y(np.array([p[2]]))[0]) - .083, p[2]])), "cene", "dil")]
KAPAK_ACI = 70.0   # hareket ajanıyla ortak: göz merkezi çevresinde, eksen (0.6,0,-0.8), +70° = kapalı
def kapak():
    """kapalı üst kapak kabuğu → açık (yukarı çevrilmiş) duruş"""
    R = eksen(heykel.BAKIS); nu, nv = 15, 9; r = heykel.GOZ_R + .0045; V = []
    for j in range(nv):
        for i in range(nu):
            az = np.radians(-63 + 126 * i / (nu - 1)); el = np.radians(52 - (52 + 32 * (1 - 1.05 * (2 * i / (nu - 1) - 1) ** 2)) * j / (nv - 1)); rr = r + .017 * max(0, np.cos(el * 2.3)) * max(0, np.cos(az * 1.2)) + (.004 if j == nv - 2 else 0)   # ortası dışbükey, alt kenarı kıvrık
            V.append(heykel.GOZ + rr * (R[0] * np.sin(az) * np.cos(el) + R[1] * np.sin(el) + R[2] * np.cos(az) * np.cos(el)))
    for i in range(nu): V.append(heykel.GOZ + (V[(nv - 1) * nu + i] - heykel.GOZ) * (heykel.GOZ_R + .0025) / np.linalg.norm(V[(nv - 1) * nu + i] - heykel.GOZ))   # kalın kenar
    V = np.array(V); Fc = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv) for i in range(nu - 1)]; Fc = yon_duzelt(V, Fc, lambda p: heykel.GOZ)
    a = np.radians(-KAPAK_ACI); k = R[0]; q = V - heykel.GOZ; V = heykel.GOZ + q * np.cos(a) + np.cross(k, q) * np.sin(a) + k * (q @ k)[:, None] * (1 - np.cos(a)); return [(V, Fc, "kapak_L", "kapak")]
def perde():
    """yanak derisi: ağız köşesinde iki çene arasında gerilen perde (kapalıyken dudağın içinde katlı durur). Kemik ağırlığı v ile bas→çene"""
    nu, nv = 9, 9; V, w = [], []
    for j in range(nv):
        v = j / (nv - 1); ic = np.sin(np.pi * v)
        for i in range(nu):
            u = i / (nu - 1); z = 3.885 + u * (.36 - .20 * ic); ay = float(heykel.agiz_y(np.array([z]))[0]); x = float(heykel.bos_w(np.array([z]))[0]) + .012 - .030 * ic - .012 * (1 - u); V.append((x, ay + .017 - .034 * v, z)); w.append(v * v * (3 - 2 * v) * .5 + v * .5)
    V = np.array(V); Fc = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]; w = np.array(w); D = []
    dis = [f if np.cross(V[f[1]] - V[f[0]], V[f[3]] - V[f[0]])[0] > 0 else f[::-1] for f in Fc]; n = len(V)
    return [(np.concatenate([V, V - [.004, 0, 0]]), dis + [tuple(a + n for a in f[::-1]) for f in dis], ("bas", "cene", np.concatenate([w, w])), "perde")]
def pence_hepsi():
    P = []
    for k, u, r, b_ in (((.694, .150, .72), (.698, .028, 1.045), .092, .070), ((.366, .140, .575), (.262, .026, .87), .080, .062), ((.985, .140, .525), (1.095, .026, .81), .080, .062), ((.512, .355, -.245), (.458, .19, -.36), .048, .018)): P.append((*pence(k, u, r, b_), "parmak_L" if r > .06 else "tarak_L", "pence"))
    for k, u in (((.474, 2.50, 2.805), (.452, 2.345, 2.91)), ((.630, 2.495, 2.80), (.658, 2.34, 2.905))): P.append((*pence(k, u, .033, .030, 6), "el_L", "pence"))
    return P
def goz():
    R = eksen(heykel.BAKIS); nr, ns = 13, 28; V, U, Fc = [], [], []
    V.append(heykel.GOZ + R[2] * heykel.GOZ_R * 1.03); U.append((.5, .5))
    for i in range(1, nr + 1):
        a = np.radians(110) * (i / nr) ** 1.0; bom = 1 + .03 * np.exp(-(a / .5) ** 2)
        for j in range(ns): f = 2 * np.pi * j / ns; V.append(heykel.GOZ + heykel.GOZ_R * bom * (np.sin(a) * (R[0] * np.cos(f) + R[1] * np.sin(f)) + np.cos(a) * R[2])); U.append((.5 + .49 * i / nr * np.cos(f), .5 + .49 * i / nr * np.sin(f)))
    Fc = [(0, 1 + j, 1 + (j + 1) % ns) for j in range(ns)] + [(1 + (i - 1) * ns + j, 1 + i * ns + j, 1 + i * ns + (j + 1) % ns, 1 + (i - 1) * ns + (j + 1) % ns) for i in range(1, nr) for j in range(ns)]
    V = np.array(V); return V, yon_duzelt(V, Fc, lambda p: heykel.GOZ), np.array(U)
def goz_kenari():
    """göz açıklığını saran pürüzsüz deri kenarı (halka)"""
    R = eksen(heykel.BAKIS); ns, nt = 30, 6; V, o = [], []
    for i in range(ns):
        f = 2 * np.pi * i / ns; az = np.radians(48 * np.cos(f)); el = np.radians(1 + 31.5 * np.sin(f) * (1 - .10 * np.cos(f) ** 2)); d = R[0] * np.sin(az) * np.cos(el) + R[1] * np.sin(el) + R[2] * np.cos(az) * np.cos(el)
        t = -R[0] * np.sin(f) * 1.0 + R[1] * np.cos(f) * .72; t = t - d * (t @ d); t /= np.linalg.norm(t); yan = np.cross(t, d); m = heykel.GOZ + d * (heykel.GOZ_R + .0075); o.append(m); k = .0100 + .002 * max(0, np.sin(f))
        for j in range(nt): a = 2 * np.pi * j / nt; V.append(m + (yan * np.cos(a) * 1.25 + d * np.sin(a)) * k)
    V, o = np.array(V), np.array(o); Fc = [(i * nt + j, i * nt + (j + 1) % nt, ((i + 1) % ns) * nt + (j + 1) % nt, ((i + 1) % ns) * nt + j) for i in range(ns) for j in range(nt)]
    return [(V, yon_duzelt(V, Fc, lambda p: o[np.argmin(((o - p) ** 2).sum(1))]), "bas", "kenar")]
def kapak_yuk(P):
    """açık duruştaki kapak noktası → kapalı duruştaki (yanal açı, yükseklik açısı, 0 üst - 1 alt kenar)"""
    R = eksen(heykel.BAKIS); a = np.radians(KAPAK_ACI); k = R[0]; q = P - heykel.GOZ; q = q * np.cos(a) + np.cross(k, q) * np.sin(a) + k * (q @ k)[:, None] * (1 - np.cos(a)); q = q / np.linalg.norm(q, axis=1, keepdims=True)
    el = np.degrees(np.arcsin(np.clip(q @ R[1], -1, 1))); az = np.degrees(np.arctan2(q @ R[0], q @ R[2])); alt = 52 - (52 + 32 * (1 - 1.05 * np.clip(az / 63, -1, 1) ** 2)); return az, el, (52 - el) / (52 - alt)
