"""Giysiler ve gövde parçaları: kazak ve pantolon gerçek kumaş hesabıyla kırıştırılır; bot, el, çanta yontulur."""
from temel import *
EG = 4.
OM, DR, BL, EU = A(.100, .768, 0), A(.215, .665, 0), A(.315, .570, .015), A(.365, .520, .020)     # omuz, dirsek, bilek, el ucu
KY, DZ, AB = A(.060, .480, 0), A(.072, .275, .012), A(.075, .065, -.012)
def sl(p): q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return q
def govde_sdf(p, k=0.):
    """Kazağın temiz biçimi (k: kalınlaştırma)."""
    q = sl(p); r = q * A(1, 1, 1.22); y = q[:, 1]
    d = kapsul(r, (0, .530, 0), (0, .715, 0), .1140, .0950); d = smin(d, kapsul(q, (.020, .762, -.004), (.088, .757, -.002), .0430, .0440), .040)
    d = smin(d, kapsul(q, (0, .765, -.010), (0, .828, -.010), .0640, .0540), .034)      # yakaya yükselen omuz
    d = smin(d, kapsul(q, (.012, .800, -.008), (.092, .764, -.004), .0300, .0360), .034)
    d = smax(d, -(y - .450), .010)
    kol = kapsul(q, OM - A(.006, .004, 0), DR, .0500, .0465); kol2 = kapsul(q, DR, BL - A(.012, -.011, .002), .0465, .0400); return smin(d, smin(kol, kol2, .012), .030) - k
def beden_sdf(p):
    """Kumaşın üstüne düştüğü ince beden."""
    q = sl(p); r = q * A(1, 1, 1.28); d = kapsul(r, (0, .50, 0), (0, .715, 0), .0800, .0760); d = smin(d, kapsul(q, (0, .765, -.006), (.088, .762, -.004), .0330, .0320), .03)
    d = smin(d, smin(kapsul(q, OM, DR, .0310, .0270), kapsul(q, DR, BL, .0270, .0210), .01), .02); return smin(d, kapsul(q, (0, .76, -.01), (0, .86, 0), .036), .02)
def pantolon_sdf(p, k=0.):
    q = sl(p); d = elips(q, (0, .505, -.004), (.0930, .0700, .0790)); b = smin(kapsul(q, KY - A(.006, -.005, .0), DZ, .0540, .0450), kapsul(q, DZ, AB + A(0, .045, .004), .0450, .0420), .012)
    return smin(d, b, .022) - k
def bacak_sdf(p):
    q = sl(p); return smin(elips(q, (0, .50, -.004), (.078, .060, .066)), smin(kapsul(q, KY, DZ, .0410, .0330), kapsul(q, DZ, AB, .0320, .0260), .01), .015)
def temizle(v, q):
    """Kesimden kalan tek noktadan bağlı köşeleri ve kopuk parçaları atar."""
    o = nesne("t", v, q); bm = bmesh.new(); bm.from_mesh(o.data)
    for _ in range(8):
        bmesh.ops.delete(bm, geom=[x for x in bm.verts if not x.link_faces], context="VERTS"); k = {f for x in bm.verts if not x.is_manifold for f in x.link_faces} | {f for f in bm.faces if sum(len(e.link_faces) < 2 for e in f.edges) > 2}
        if not k: break
        bmesh.ops.delete(bm, geom=list(k), context="FACES")
    bm.verts.ensure_lookup_table(); bm.verts.index_update(); v = b2y(np.array([x.co[:] for x in bm.verts])); q = np.array([[x.index for x in f.verts] for f in bm.faces]); bm.free(); bpy.data.objects.remove(o); return v, q
def kumas(ad, f, ic, lo, hi, h, sil, sabit, bol, kare, tohum=0):
    """SDF kabuğunu açıp kumaş hesabı yapar; sonucu önbelleğe yazar."""
    import hashlib
    v, q = ag(f, lo, hi, h); c = v[q].mean(1); q = q[~sil(c)]; v, q = temizle(v, q)
    # kenarları düzelt + ufak düzensizlik
    v = v + grad(f, v) * (gurultu(v, 24, tohum) * .0030)[:, None]
    im = hashlib.md5(v.tobytes() + repr((bol, kare, h, EG)).encode()).hexdigest()[:10]; yol = CIKTI + rf"\kumas_{ad}_{im}.npz"
    if os.path.exists(yol): z = np.load(yol); return z["v"], z["f"], (z["v0"], z["f0"])
    o = nesne(ad, v, q); g = o.vertex_groups.new(name="pin"); s = sabit(v)
    for i in np.nonzero(s > .001)[0]: g.add([int(i)], float(s[i]), "REPLACE")
    bv, bq = ag(ic, A(*lo) - .03, A(*hi) + .03, h * 1.4); b = nesne("beden", bv, bq); b.modifiers.new("c", "COLLISION"); b.collision.thickness_outer = .002; b.collision.cloth_friction = 12
    md = o.modifiers.new("k", "CLOTH"); st = md.settings; st.quality = 7; st.mass = .25; st.tension_stiffness = st.compression_stiffness = 22; st.shear_stiffness = 12; st.bending_stiffness = EG; st.tension_damping = st.compression_damping = 12; st.shear_damping = 8; st.bending_damping = 1.5; st.air_damping = 3
    st.vertex_group_mass = "pin"; st.pin_stiffness = 6; st.shrink_min = -bol; st.shrink_max = -bol; md.collision_settings.use_collision = True; md.collision_settings.distance_min = .002; md.collision_settings.use_self_collision = False; md.collision_settings.self_distance_min = .0022; md.collision_settings.collision_quality = 3
    s_ = bpy.context.scene; s_.frame_start = 1; s_.frame_end = kare; md.point_cache.frame_end = kare; t0 = time.time()
    for k in range(1, kare + 1): s_.frame_set(k)
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); y = np.empty(len(v) * 3); e.data.vertices.foreach_get("co", y); y = b2y(y.reshape(-1, 3)); print("kumaş", ad, len(v), "sn", round(time.time() - t0, 1), "en çok kayma", np.abs(y - v).max())
    bpy.data.objects.remove(o); bpy.data.objects.remove(b); s_.frame_set(1); o = nesne("s", y, q); mm = o.modifiers.new("d", "SMOOTH"); mm.factor = .4; mm.iterations = 2; mm = o.modifiers.new("s", "SUBSURF"); mm.levels = 2; y0, q0 = y, q; y, q, _ = oku_ag(o); bpy.data.objects.remove(o)
    np.savez(yol, v=y, f=q, v0=y0, f0=q0); return y, q, (y0, q0)
def kazak():
    kol = birim(BL - DR); bit = BL - kol * .020; ye = A(0, .806, .004)
    def sil(c): q = sl(c); return (q[:, 1] < .4560) | (((q - bit) @ kol) > 0) & (q[:, 0] > .2) | ((np.hypot(q[:, 0], (q[:, 2] + .009) * .95) < .0500) & (q[:, 1] > .77))
    def sabit(v):
        q = sl(v); a = ss(.489, .475, q[:, 1]) * (q[:, 0] < .2); b = np.where(q[:, 0] > .2, ss(-.020, -.008, (q - bit) @ kol), 0); c = ss(.0660, .0540, np.hypot(q[:, 0], q[:, 2] + .009)) * (q[:, 1] > .76); return np.maximum(np.maximum(a, b), c)
    return kumas("kazak", govde_sdf, beden_sdf, (-.36, .43, -.125), (.36, .86, .125), .0090, sil, sabit, .075, 45, 1)
def pantolon():
    def sil(c): return (c[:, 1] < .121) | (c[:, 1] > .548)
    def sabit(v): return np.maximum(ss(.520, .535, v[:, 1]), ss(.136, .126, v[:, 1]))
    return kumas("pantolon", pantolon_sdf, bacak_sdf, (-.14, .07, -.10), (.14, .60, .10), .0085, sil, sabit, .055, 45, 2)
# --- eller ---
EX = birim(EU - BL); EZ = birim(A(0, 0, 1) - EX * EX[2]); EN = np.cross(EX, EZ); EN = EN if EN[1] < 0 else -EN     # parmak yönü, başparmak yanı, avuç içi yönü
def ele(a, n, z): return BL + EX * a + EN * n + EZ * z
def el_sdf(p):
    R = np.stack([EX, EN, EZ], 1); q = (p - BL) @ R
    d = elips(q, (.0310, .0, -.0005), (.0290, .0135, .0235)); d = smin(d, kapsul(q, (-.045, 0, 0), (.012, 0, 0), .0170, .0160), .014)
    for z, u, r, a0 in ((.0170, .0310, .0069, .048), (.0058, .0345, .0071, .0505), (-.0054, .0320, .0069, .0495), (-.0162, .0250, .0062, .046)):
        o = A(a0 - .012, .0005, z * .92); e1 = o + A(.012 + u * .52, .0035, z * .10); e2 = e1 + A(u * .46, .0078, z * .02); f = smin(kapsul(q, o, e1, r, r * .97), kapsul(q, e1, e2, r * .97, r * .88), .002); d = smin(d, f, .0042)
    t0, t1, t2 = A(.010, .003, .0140), A(.0275, .0060, .0275), A(.0430, .0105, .0320); d = smin(d, smin(kapsul(q, t0, t1, .0098, .0078), kapsul(q, t1, t2, .0078, .0068), .003), .008)
    return d
# --- bot ---
def bot_par(p):
    q = p - A(.0765, 0, 0); q = q @ np.array([[np.cos(.10), 0, np.sin(.10)], [0, 1, 0], [-np.sin(.10), 0, np.cos(.10)]]).T
    y, z = q[:, 1], q[:, 2]; g = 1 + .10 * ss(-.02, .06, z)
    r = q * np.stack([1 / g, np.ones(len(q)), np.ones(len(q))], -1)
    ayak = smin(elips(r, (.001, .0300, .0600), (.0360, .0330, .0440)), elips(r, (0, .0340, -.0150), (.0320, .0400, .0400)), .030); ayak = smin(ayak, elips(r, (0, .0420, .0250), (.0310, .0330, .0420)), .02)
    saft = kapsul(q * A(1, 1, .96), (0, .050, -.0100), (0, .110, -.0110), .0335, .0360); ust = smin(ayak, saft, .020); ust = smax(ust, -(y - .012), .003); ust = smax(ust, y - .1130, .004)
    ust = smax(ust, -kapsul(q, (0, .100, -.0110), (0, .14, -.011), .0270), .004)
    th = np.arctan2(q[:, 2] + .0100, q[:, 0]); yk = np.stack([np.hypot(q[:, 0], q[:, 2] + .0110) - .0355, y - .1100], -1); yaka = boy(yk) - .0068
    # taban: ayak izini düz aşağı uzat
    iz = np.minimum(elips(np.stack([r[:, 0], 0 * y, z], -1), (.001, 0, .0560), (.0385, .03, .0500)), elips(np.stack([r[:, 0], 0 * y, z], -1), (0, 0, -.0130), (.0345, .03, .0430)))
    iz = smin(elips(np.stack([r[:, 0], 0 * y, z], -1), (.001, 0, .0560), (.0385, .03, .0500)), elips(np.stack([r[:, 0], 0 * y, z], -1), (0, 0, -.0130), (.0345, .03, .0430)), .03)
    dis_ = .0014 * (np.sin(z * 420) > .2) * (y < .008); taban = smax(iz + dis_, np.abs(y - .0095) - .0095, .005)
    # bağcık: önde 4 sıra
    b = np.full(len(q), 9.); S = [(.0555, .066), (.0420, .078), (.0310, .090), (.0255, .103)]
    for i, (zz, yy) in enumerate(S):
        w = .0135; zc = zz - .0065
        b = np.minimum(b, np.minimum(kapsul(q, (-w, yy - .004, zc), (0, yy + .0015, zz + .0005), .0026), kapsul(q, (0, yy + .0015, zz + .0005), (w, yy - .004, zc), .0026)))
    f0 = A(0, .1055, .0300)
    for s in (1, -1):
        h = [f0, f0 + A(s * .010, .006, .006), f0 + A(s * .0195, .0015, .007), f0 + A(s * .0140, -.0055, .006), f0 + A(s * .002, -.001, .002)]
        for a, c in zip(h[:-1], h[1:]): b = smin(b, kapsul(q, a, c, .0024), .001)
        b = smin(b, kapsul(q, f0, f0 + A(s * .0090, -.0180, .0075), .0021), .001)
    b = smin(b, kure(q, f0, .0040), .002); dil = elips(q, (0, .086, .0270), (.0170, .034, .0100)); return ust, taban, yaka, b, dil
def bot_sdf(p): u, t, y, b, d = bot_par(p); u = smin(u, d, .003); return np.minimum(smin(np.minimum(smin(u, y, .002), t), b, .0008), 9)
# --- çanta ---
CM = A(0, .700, -.1100)
def canta_par(p):
    q = sl(p); y = q[:, 1] - CM[1]; z = q[:, 2] - CM[2]; g = 1 - .10 * ss(-.02, .10, y)
    r = np.stack([q[:, 0] / g, y, z - .012 * (y / .09) ** 2 * (y > 0)], -1); ana = kutu(r, (0, 0, 0), (.0740, .0860, .0400), .0330)
    fer = np.abs(kutu(r, (0, 0, 0), (.0752, .0872, .0412), .0340)) - .0006; fermuar = smax(fer - .0012, np.abs(r[:, 2] + .012) - .0030, .001); fermuar = smax(fermuar, -(y - (-.02)), .001)
    cep = kutu(r, (0, -.0300, -.0400), (.0500, .0400, .0170), .0150); kap = kutu(r, (0, .0020, -.0440), (.0530, .0140, .0170), .0110); yan = elips(r, (.0720, -.0380, -.002), (.0140, .0360, .0270))
    t = np.linspace(0, np.pi, 9); kul = np.full(len(q), 9.); h = np.stack([.0200 * np.cos(t), .0800 + .0220 * np.sin(t), 0 * t + .010], -1)
    for a, b in zip(h[:-1], h[1:]): kul = np.minimum(kul, kapsul(r, a, b, .0042))
    toka = kutu(r, (0, -.0100, -.0625), (.0085, .0085, .0030), .0020); return ana, fermuar, cep, kap, yan, kul, toka
def canta_sdf(p): a, f, c, k, y, h, t = canta_par(p); d = smin(a, f, .0008); d = np.minimum(np.minimum(smin(d, c, .003), k), smin(d, y, .003)); return np.minimum(np.minimum(d, h), t)
# --- ağırlıklar ---
def seg_uzak(q, a, b): ab = b - a; t = np.clip(((q - a) @ ab) / (ab @ ab), 0, 1); return boy(q - a - t[:, None] * ab)
def govde_agirlik(v, kalca_bacak=.35):
    q = sl(v); y = q[:, 1]; n1 = birim(DR - OM); n2 = birim(BL - DR); W = {}
    uz = np.minimum(seg_uzak(q, OM, DR), seg_uzak(q, DR, BL)); t = (q - A(.098, .755, 0)) @ n1; arm = ss(-.030, .034, t) * (1 - ss(.052, .080, uz)); arm = np.maximum(arm, ss(.130, .158, q[:, 0]))
    n12 = birim(n1 + n2); on_ = ss(-.026, .026, (q - DR) @ n12); el = ss(-.006, .012, (q - BL) @ n2)
    omz = (1 - arm) * ss(.030, .085, q[:, 0]) * ss(.700, .760, y) * .75; gov = 1 - arm - omz
    k = 1 - ss(.535, .620, y); g = ss(.625, .735, y); b = 1 - k - g; yan = ss(-.030, .030, v[:, 0]); bc = kalca_bacak * ss(.545, .475, y) * k * ss(-.05, .06, v[:, 2])
    s = v[:, 0] >= 0
    W["gogus"] = gov * g; W["bel"] = gov * b; W["kalca"] = gov * (k - bc)
    W["uyluk_L"], W["uyluk_R"] = gov * bc * yan, gov * bc * (1 - yan)
    for yn, m in (("_L", s), ("_R", ~s)): W["omuz" + yn] = omz * m; W["kol" + yn] = arm * (1 - on_) * m; W["onkol" + yn] = arm * on_ * (1 - el) * m; W["el" + yn] = arm * on_ * el * m
    return W
def bacak_agirlik(v):
    y = v[:, 1]; yan = ss(-.022, .022, v[:, 0]); b = ss(.530, .425, y - .030 * np.clip(-v[:, 2] / .07, -1, 1)); d = ss(.305, .245, y); W = {"kalca": 1 - b}
    for yn, m in (("_L", yan), ("_R", 1 - yan)): W["uyluk" + yn] = b * (1 - d) * m; W["baldir" + yn] = b * d * m
    return W
def yumusat(W, f, n, tur=4):
    f = np.asarray(f); e = np.unique(np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0)
    for k in W:
        w = np.array(W[k], float)
        for _ in range(tur): t = np.zeros(n); c = np.zeros(n); np.add.at(t, e[:, 0], w[e[:, 1]]); np.add.at(t, e[:, 1], w[e[:, 0]]); np.add.at(c, e[:, 0], 1); np.add.at(c, e[:, 1], 1); w = .5 * w + .5 * t / np.maximum(c, 1)
        W[k] = w
    return W
