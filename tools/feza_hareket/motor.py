"""Feza hareket motoru: parametre pozu -> kemik dönüşleri (kol/bacak IK), ikincil yay (saç, çanta), GLB animasyon yazımı.
Bütün hesap three.js ekseninde: +X Feza'nın SOLU, +Y yukarı, +Z ileri. Açı işaretleri (derece):
  p + öne eğil, y + sola dön, r + sağa yat.  Kol: S öne sallanma, A yana açılma, E dirsek, T önkol içe. Ayak p + topuk kalkık."""
import base64, json, math, os, struct
import numpy as np
BUR = os.path.dirname(os.path.abspath(__file__)); KOK = os.path.dirname(os.path.dirname(BUR)); ATOLYE = r"C:\Users\gktgk\dino-atolye\feza_hareket"
V = lambda *a: np.array(a, float)
# --- dördey (x,y,z,w)
def qm(a, b):
    x, y, z, w = a; X, Y, Z, W = b
    return V(w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W, w*W-x*X-y*Y-z*Z)
def qi(a): return V(-a[0], -a[1], -a[2], a[3])
def qr(q, v):
    u = q[:3]; t = 2*np.cross(u, v); return v + q[3]*t + np.cross(u, t)
def qa(eks, der):
    h = math.radians(der)/2; s = math.sin(h); return V(eks[0]*s, eks[1]*s, eks[2]*s, math.cos(h))
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
def euler(p, y, r): return qm(qm(qa(Y, y), qa(X, p)), qa(Z, r))
def birim(v): return v/max(1e-9, np.linalg.norm(v))
def qmin(a, b):
    a = birim(a); b = birim(b); d = float(a @ b)
    if d < -0.99999: return qa(birim(np.cross(a, V(.3, .9, .1))), 180)
    c = np.cross(a, b); return birim(V(c[0], c[1], c[2], 1+d))
def qmat(cx, cy, cz):
    m = np.stack([cx, cy, cz], 1); t = np.trace(m)
    if t > 0: s = math.sqrt(t+1)*2; q = V((m[2,1]-m[1,2])/s, (m[0,2]-m[2,0])/s, (m[1,0]-m[0,1])/s, s/4)
    else:
        i = int(np.argmax(np.diag(m))); j = (i+1) % 3; k = (i+2) % 3; s = math.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2; q = np.zeros(4)
        q[i] = s/4; q[j] = (m[j,i]+m[i,j])/s; q[k] = (m[k,i]+m[i,k])/s; q[3] = (m[k,j]-m[j,k])/s
    return birim(q)
def slerpk(q, k):  # birimden q'ya k oranı
    if q[3] < 0: q = -q
    a = 2*math.acos(min(1, q[3])); n = np.linalg.norm(q[:3]); return V(0, 0, 0, 1) if n < 1e-8 else qa(q[:3]/n, math.degrees(a)*k)
def burulma(q, eks):  # q'nun eks etrafındaki burulma açısı (derece)
    d = float(q[:3] @ eks); return (math.degrees(2*math.atan2(d, q[3])) + 180) % 360 - 180
# --- iskelet
J = json.load(open(os.path.join(KOK, "iskelet", "feza.json"), encoding="utf-8")); UST, BAS, UC = {}, {}, {}; SIRA = []
for n, u, b, c in J["kemikler"]:
    for t in ((n, u, 1), (n[:-2]+"_R", (u[:-2]+"_R" if u and u.endswith("_L") else u), -1)) if n.endswith("_L") else ((n, u, 1),):
        UST[t[0]] = t[1]; BAS[t[0]] = V(b[0]*t[2], b[1], b[2]); UC[t[0]] = V(c[0]*t[2], c[1], c[2]); SIRA.append(t[0])
AYAK_ON, AYAK_ARKA = 0.105, -0.045  # tabanda dönme noktaları (z, dinlenme uzayı) parmak ucu / topuk
VARS = dict(hx=0, hy=0, hz=0, hp=0, hyw=0, hr=0, bp=0, by=0, br=0, gp=0, gy=0, gr=0, np=0, ny=0, nr=0, kp=0, ky=0, kr=0)
for s in "LR":
    VARS.update({s+k: 0. for k in ("oy", "of", "S", "T", "iw", "ix", "iy", "iz", "ew", "ex", "ey", "ez", "ax", "ay", "az", "f", "d", "pr", "fz", "fy", "fp", "fyaw", "fr", "kw", "legw", "tS", "tA", "tE", "tF", "pw", "px", "py", "pz", "gx", "gy", "gz")})
    VARS[s+"A"] = 14.; VARS[s+"E"] = 18.; VARS[s+"fx"] = 0.; VARS[s+"ex"] = .8; VARS[s+"ez"] = -.6; VARS[s+"ax"] = 0
def kol_cerceve(yon, dirsek):
    y = -birim(yon); z = -dirsek; z = birim(z - y*(z @ y)); return qmat(np.cross(y, z), y, z)
def mentese(yon, h):  # menteşe ekseni (yerel X) korunarak çerçeve: 90 dereceyi geçen bükülmede dönmez
    y = -birim(yon); x = birim(h - y*(h @ y)); return qmat(x, y, np.cross(x, y))
def iki_kemik(kok, hedef, a, b, kutup):
    d = hedef - kok; L = np.linalg.norm(d); m = (a+b)*0.9985; L2 = min(max(L, abs(a-b)+.01), m); u = birim(d)
    c = (a*a + L2*L2 - b*b)/(2*a*L2); k = kutup - u*(kutup @ u); k = birim(k) if np.linalg.norm(k) > 1e-5 else V(0, 0, 1)
    return kok + u*(a*c) + k*(a*math.sqrt(max(0, 1-c*c))), kok + u*L2, L - L2
def coz(p):
    """parametre sözlüğü -> {kemik: dünya fark dönüşü}, {kemik: baş konumu}, bilgi"""
    q = dict(VARS); q.update(p); Q = {"kok": V(0, 0, 0, 1)}; P = {"kok": V(0, 0, 0)}; bil = {}
    def ekle(n, yerel, kay=None):
        u = UST[n]; Q[n] = qm(Q[u], yerel); P[n] = P[u] + qr(Q[u], BAS[n]-BAS[u]) + (kay if kay is not None else 0)
    ekle("kalca", euler(q["hp"], q["hyw"], q["hr"]), V(q["hx"], q["hy"], q["hz"]))
    ekle("bel", euler(q["bp"], q["by"], q["br"])); ekle("gogus", euler(q["gp"], q["gy"], q["gr"])); ekle("boyun", euler(q["np"], q["ny"], q["nr"]))
    ekle("bas", euler(q["kp"], q["ky"], q["kr"])); ekle("sac", V(0, 0, 0, 1)); ekle("canta", V(0, 0, 0, 1))
    for t, s in (("L", 1), ("R", -1)):
        g = lambda k: q[t+k]
        o, k, e, l = "omuz_"+t, "kol_"+t, "onkol_"+t, "el_"+t
        ekle(o, qm(qa(Z, s*g("oy")), qa(Y, -s*g("of")))); ekle(k, V(0, 0, 0, 1))
        a = np.linalg.norm(BAS[e]-BAS[k]); b = np.linalg.norm(BAS[l]-BAS[e]); G = Q["gogus"]; om = P[k]
        U = qm(G, qm(qm(qa(X, -g("S")), qa(Z, s*g("A"))), qa(Y, -s*g("T"))))
        bilek = om + qr(U, -Y)*a + qr(qm(U, qa(X, -g("E"))), -Y)*b; kut = qr(U, -Z)
        if g("iw") > 0:   # göğüs uzayında hedef (dinlenme koordinatı) + dirsek yönü
            h = P["gogus"] + qr(G, V(s*g("ix"), g("iy"), g("iz")) - BAS["gogus"]); bilek = bilek + (h-bilek)*g("iw")
            kut = birim(kut*(1-g("iw")) + qr(G, birim(V(s*g("ex"), g("ey"), g("ez"))))*g("iw"))
        if g("ew") > 0:   # kök uzayında hedef
            h = V(s*g("ax"), g("ay"), g("az")); bilek = bilek + (h-bilek)*g("ew")
        E, W, tas = iki_kemik(om, bilek, a, b, kut); bil["kol"+t] = tas; yu, yo = birim(E-om), birim(W-E); kd = kut if (kut @ kut) > 0 else -Z
        U0 = kol_cerceve(BAS[e]-BAS[k], -Z); U1 = kol_cerceve(yu, kd); tam = qm(U1, qi(U0)); r0 = birim(BAS[e]-BAS[k]); mn = qm(Q[o], qmin(r0, qr(qi(Q[o]), yu)))
        tw = burulma(qm(qi(mn), tam), r0); bil["bur"+t] = tw; Q[k] = qm(mn, qa(r0, 50*math.tanh(tw*.55/50))); P[e] = E
        r1 = birim(BAS[l]-BAS[e]); F1 = mentese(yo, qr(U1, X)); mn = qm(Q[k], qmin(r1, qr(qi(Q[k]), yo)))
        H = qm(qm(qm(F1, qa(Y, -s*g("pr"))), qa(Z, -s*g("f"))), qa(X, -g("d")))
        if g("pw") > 0:   # el yönü doğrudan: p = parmak yönü, g = avuç yönü (göğüs uzayı, x aynalı)
            cy = -birim(V(s*g("px"), g("py"), g("pz"))); cx = -s*V(s*g("gx"), g("gy"), g("gz")); cx = birim(cx - cy*(cx @ cy)); H2 = qm(G, qmat(cx, cy, np.cross(cx, cy)))
            H2 = H2 if H2 @ H > 0 else -H2; H = birim(H*(1-g("pw")) + H2*g("pw"))
        r2 = birim(UC[l]-BAS[l]); Q[l] = qm(H, qi(kol_cerceve(r2, -Z))); tf = burulma(qm(qi(mn), Q[l]), r1); bil["burf"+t] = tf; Q[e] = qm(mn, qa(r1, 80*math.tanh(tf*.6/80))); P[l] = W
        u, b1, ay = "uyluk_"+t, "baldir_"+t, "ayak_"+t; ekle(u, V(0, 0, 0, 1)); a = np.linalg.norm(BAS[b1]-BAS[u]); b = np.linalg.norm(BAS[ay]-BAS[b1])
        FQ = euler(g("fp"), s*g("fyaw"), s*g("fr")); piv = V(BAS[ay][0], 0, AYAK_ON if g("fp") > 0 else AYAK_ARKA)
        nok = V(BAS[ay][0]+s*g("fx"), g("fy"), piv[2]+g("fz")); hed = nok + qr(FQ, BAS[ay]-piv)
        yanx = birim(qr(Q["kalca"], qr(qa(Y, s*g("kw")), X))*.6 + qr(qa(Y, s*g("kw")), X)*.4) if g("legw") <= 0 else qr(Q["kalca"], qr(qa(Y, s*g("kw")), X))
        if g("legw") > 0:  # kalçaya bağlı bacak: tS uyluk öne, tA yana, tE diz, tF ayak burnu aşağı
            T = qm(Q["kalca"], qm(qa(X, -g("tS")), qa(Z, s*g("tA")))); F = qm(T, qa(X, g("tE")))
            h2 = P[u] + qr(T, -Y)*a + qr(F, -Y)*b; w = g("legw"); hed = hed + (h2-hed)*w; yanx = birim(yanx*(1-w) + qr(T, X)*w)
            Fa = qm(F, qa(X, g("tF"))); Fa = Fa if Fa @ FQ > 0 else -Fa; FQ = birim(FQ*(1-w) + Fa*w)
            dip = min((hed + qr(FQ, V(BAS[ay][0], 0, z)-BAS[ay]))[1] for z in (AYAK_ARKA, AYAK_ON)); hed = hed + V(0, max(0, .004-dip), 0)  # taban yere gömülmesin
        kutup = np.cross(birim(hed-P[u]), yanx)  # diz menteşesi leğen kemiğinin yan eksenine bağlı: ayak öne kalkınca diz savrulmaz
        K, A, tas = iki_kemik(P[u], hed, a, b, kutup); bil["bacak"+t] = tas; bil["diz"+t] = K
        mx = np.cross(-birim(A-P[u]), birim(kutup))
        def bc(yon): return mentese(yon, mx)
        def bc0(yon): y = -birim(yon); z = birim(Z - y*(Z @ y)); return qmat(np.cross(y, z), y, z)
        Q[u] = qm(bc(K-P[u]), qi(bc0(BAS[b1]-BAS[u]))); P[b1] = K; Q[b1] = qm(bc(A-K), qi(bc0(BAS[ay]-BAS[b1]))); P[ay] = A; Q[ay] = FQ
        bil["taban"+t] = [A + qr(FQ, V(BAS[ay][0], 0, z)-BAS[ay]) for z in (AYAK_ARKA, AYAK_ON)]
        bil["elucu"+t] = P[l] + qr(Q[l], (UC[l]-BAS[l])*1.0)
    return Q, P, bil
# --- eğriler
def pchip(ts, vs, t, dongu=None):
    ts = list(ts); vs = list(vs)
    if dongu:
        if abs(ts[-1]-ts[0]-dongu) < 1e-6: ts, vs = ts[:-1], vs[:-1]
        n = len(ts); ts = [x-dongu for x in ts]+ts+[x+dongu for x in ts]; vs = vs*3
        t = ts[n] + (t-ts[n]) % dongu
    if t <= ts[0]: return vs[0]
    if t >= ts[-1]: return vs[-1]
    n = len(ts); d = [(vs[i+1]-vs[i])/(ts[i+1]-ts[i]) for i in range(n-1)]
    def m(i):
        if i == 0 or i == n-1: return 0. if not dongu else d[min(i, n-2)]
        if d[i-1]*d[i] <= 0: return 0.
        h0, h1 = ts[i]-ts[i-1], ts[i+1]-ts[i]; w1, w2 = 2*h1+h0, h1+2*h0; return (w1+w2)/(w1/d[i-1]+w2/d[i])
    i = max(k for k in range(n-1) if ts[k] <= t); h = ts[i+1]-ts[i]; u = (t-ts[i])/h; a, b = m(i)*h, m(i+1)*h
    return vs[i]*(2*u**3-3*u*u+1) + a*(u**3-2*u*u+u) + vs[i+1]*(3*u*u-2*u**3) + b*(u**3-u*u)
class Anahtar:
    """[(t, {param: deger}), ...]: verilmeyen param o anahtarda yok sayılır (öncekinden sonrakine akar). gecik: {ön ek: sn} üst üste binme."""
    def __init__(s, liste, dongu=None, gecik=None):
        s.d = dongu; s.g = gecik or {}; s.k = {}
        for t, p in liste:
            for a, v in p.items(): s.k.setdefault(a, []).append((t, float(v)))
    def __call__(s, t):
        o = {}
        for a, l in s.k.items():
            g = next((v for e, v in s.g.items() if a.startswith(e)), 0)
            o[a] = l[0][1] if len(l) == 1 else pchip([x[0] for x in l], [x[1] for x in l], t-g, s.d)
        return o
# --- örnekle + yay
def ornekle(f, sure, dongu, fps, yay=None, ilerleme=None):
    """kareler: [(t, Q, P, bil)]. Saç ve çanta yay ile gecikir; döngüde 4 tur ısınma."""
    n = max(2, 2*round(sure*fps/2)); alt = 4; y = dict(sac=(26, .32, 0.0, 38), canta=(17, .28, 0.0, 34)); y.update(yay or {})
    poz = {}
    def al(i):
        t = (i/(n*alt))*sure
        if dongu: i %= n*alt; t = i/(n*alt)*sure
        if i not in poz: poz[i] = coz(f(t))
        return poz[i]
    dt = sure/(n*alt); st = {}; son = []
    for i in range(-(4*n*alt if dongu else 40), n*alt+1):
        Q, P, bil = al(i if dongu else max(0, i)); ek = {}
        for b, (w, z, _, sinir) in y.items():
            u = UST[b]; L = UC[b]-BAS[b]; Lk = L if b == "canta" else V(0, .085, -.03); kn = P[b]; hed = kn + qr(Q[u], Lk)
            if b not in st: st[b] = [hed.copy(), V(0, 0, 0), hed.copy()]
            x, v, _h = st[b]; ivme = (hed-x)*w*w*4 - v*2*z*w*2 + (hed-_h)/dt*2*z*w*2*.35; v = v+ivme*dt; x = x+v*dt; yo = x-kn
            dq = qmin(qr(Q[u], Lk), yo); aci = 2*math.degrees(math.acos(min(1, abs(dq[3]))))
            if aci > sinir: dq = slerpk(dq, sinir/aci*1.0); x = kn + qr(dq, qr(Q[u], Lk)); v = v*.6
            else: x = kn + birim(yo)*np.linalg.norm(Lk)
            st[b] = [x, v, hed]; ek[b] = qm(dq, Q[u])
        if i >= 0 and i % alt == 0: Q = dict(Q); Q.update(ek); son.append((i/(n*alt)*sure, Q, P, bil))
    if dongu: son[-1] = (sure,)+son[0][1:]
    return son
# --- GLB
def glb_oku(y):
    d = open(y, "rb").read(); n = struct.unpack("<I", d[12:16])[0]; return json.loads(d[20:20+n]), d[28+n:]
def glb_klipler(klipler, cikti, iskelet=os.path.join(ATOLYE, "iskelet.glb")):
    j, _ = glb_oku(iskelet); dug = {n["name"]: i for i, n in enumerate(j["nodes"])}; W = {}; anne = {}
    for i, n in enumerate(j["nodes"]):
        for c in n.get("children", []): anne[j["nodes"][c]["name"]] = n["name"]
        n.pop("scale", None)
    def dunya(n):
        if n not in W:
            r = np.array(j["nodes"][dug[n]].get("rotation", [0, 0, 0, 1]), float); t = np.array(j["nodes"][dug[n]].get("translation", [0, 0, 0]), float); u = anne.get(n)
            W[n] = (r, t) if u is None else (birim(qm(dunya(u)[0], r)), dunya(u)[1]+qr(dunya(u)[0], t))
        return W[n]
    for b in BAS:
        dunya(b); f = np.abs(W[b][1]-BAS[b]).max(); assert f < 1e-4, (b, f)
    for k in ("skins", "accessors", "bufferViews", "buffers"): j.pop(k, None)
    for n in j["nodes"]: n.pop("skin", None)
    tam = bytearray(); bv, ac, an = [], [], []
    def veri(b, ct, tip, say, **ek):
        while len(tam) % 4: tam.append(0)
        bv.append(dict(buffer=0, byteOffset=len(tam), byteLength=len(b))); tam.extend(b); ac.append(dict(bufferView=len(bv)-1, componentType=ct, type=tip, count=say, **ek)); return len(ac)-1
    zam = {}
    def zaman(ts):
        k = tuple(np.round(ts, 5))
        if k not in zam: zam[k] = veri(np.array(k, "<f4").tobytes(), 5126, "SCALAR", len(k), min=[float(np.float32(k[0]))], max=[float(np.float32(k[-1]))])
        return zam[k]
    for ad, kareler in klipler.items():
        ts = [k[0] for k in kareler]; sm, ch = [], []
        for b in SIRA:
            if b == "kok": continue
            r = []
            for _, Q, P, _b in kareler:
                u = UST[b]; q = birim(qm(qi(qm(Q[u], W[u][0])), qm(Q[b], W[b][0])))
                if r and q @ r[-1] < 0: q = -q
                r.append(q)
            r = np.array(r); sabit = np.abs(r-r[0]).max() < 2e-4
            if sabit: r = r[[0, -1]]
            sm.append(dict(input=zaman([ts[0], ts[-1]] if sabit else ts), output=veri(np.round(np.clip(r, -1, 1)*32767).astype("<i2").tobytes(), 5122, "VEC4", len(r), normalized=True), interpolation="LINEAR"))
            ch.append(dict(sampler=len(sm)-1, target=dict(node=dug[b], path="rotation")))
            if b == "kalca":
                p = np.array([qr(qi(W["kok"][0]), P[b]) for _, Q, P, _b in kareler]); sm.append(dict(input=zaman(ts), output=veri(p.astype("<f4").tobytes(), 5126, "VEC3", len(p)), interpolation="LINEAR"))
                ch.append(dict(sampler=len(sm)-1, target=dict(node=dug[b], path="translation")))
        an.append(dict(name=ad, samplers=sm, channels=ch))
    while len(tam) % 4: tam.append(0)
    j.update(animations=an, accessors=ac, bufferViews=bv, buffers=[dict(byteLength=len(tam))]); s = json.dumps(j, separators=(",", ":")).encode(); s += b" "*(-len(s) % 4)
    g = b"glTF"+struct.pack("<II", 2, 28+len(s)+len(tam))+struct.pack("<I", len(s))+b"JSON"+s+struct.pack("<I", len(tam))+b"BIN\0"+bytes(tam)
    open(cikti, "wb").write(g); return W
def js_yaz(glb, ad):
    v = base64.b64encode(open(glb, "rb").read()).decode(); p = os.path.join(KOK, "model", ad+".js")
    open(p, "w", encoding="ascii", newline="\n").write('(window.DV_MODEL=window.DV_MODEL||{})["%s"]="%s";\n' % (ad, v)); return len(v)/1e6
