"""Klip tablosu: python onizle.py KLIP[:kamera[:kare[:sutun[:hiz]]]] ... [--mesh]   → dino-atolye/trex_hareket/<klip>_<kamera>.png
python onizle.py --olc : ayak kayması ve yere batma ölçümü (gerçek oyun dosyasından, 240 Hz)"""
import sys, os, json, pathlib
from playwright.sync_api import sync_playwright
B = pathlib.Path(__file__).resolve().parent; K = B.parent.parent; A = pathlib.Path.home() / "dino-atolye" / "trex_hareket"; sys.path.insert(0, str(K / "tools" / "blender"))
j = json.load(open(K / "iskelet" / "trex.json", encoding="utf-8"))["kemikler"]; L = []
for k in j:
    L.append(k)
    if k[0].endswith("_L"): L.append([k[0][:-1] + "R", k[1], [-k[2][0]] + k[2][1:], [-k[3][0]] + k[3][1:]])
O = json.load(open(K / "iskelet" / "trex_olay.json", encoding="utf-8"))
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu", "--allow-file-access-from-files"]); s = t.new_page(viewport={"width": 1920, "height": 1200})
    s.on("console", lambda m: print("KONSOL", m.text[:300]) if m.type in ("error", "warning") else None); s.on("pageerror", lambda e: print("HATA", str(e)[:400]))
    s.add_init_script("window.ISKELET=%s;%s%s" % (json.dumps(L), "window.KLIP_YOL=%s;" % json.dumps((A / "trex_klip.js").as_uri()) if "--dene" in sys.argv else "", "" if "--mesh" in sys.argv else "window.KAPSUL=1;")); s.set_default_timeout(25000); s.goto((B / "onizle.html").as_uri()); s.evaluate("Promise.race([HAZIR,new Promise((r,x)=>setTimeout(()=>x(new Error(\"yuklenmedi\")),20000))])")
    for a in [x for x in sys.argv[1:] if not x.startswith("--")]:
        q = a.split(":") + [""] * 5; ad, kam, n, su, hiz = q[0], q[1] or "yan", int(q[2] or 12), int(q[3] or 4), q[4]; d = s.evaluate(f"klip['{ad}'].duration"); aralik = [0, d]
        if "@" in ad: pass
        if q[5]: aralik = [float(x) for x in q[5].split("-")]
        dongu = ad in ("yuru", "kos", "bekle", "ara", "sikis", "egil_bak", "sevgi_dur") and not q[5]; an = [aralik[0] + (aralik[1] - aralik[0]) * i / (n if dongu else n - 1) for i in range(n)]
        v = float(hiz) if hiz else O.get(ad, {}).get("yol_m", 0) / d; don = None
        if "don" in O.get(ad, {}): import numpy as np; D = O[ad]["don"]; don = [float(np.interp(x, D["t"], D["derece"])) * np.pi / 180 for x in an]
        s.evaluate("o=>tablo(o)", dict(klip=ad, anlar=an, yan=kam, sutun=su, hiz=v, en=1920 // su, boy=int(1920 // su * .5), don=don)); y = A / f"{ad}_{kam}.png"; s.locator("canvas").screenshot(path=str(y)); print(y)
    if "--ayak" in sys.argv:   # dinlenmede ayak mesh'i: yerdeki izi
        print(s.evaluate("""()=>{mix.stopAllAction();kok.updateMatrixWorld(true);simdi=null;const h={};kok.traverse(x=>{if(!x.isSkinnedMesh)return;const P=x.geometry.attributes.position,J=x.geometry.attributes.skinIndex;for(let k=0;k<P.count;k++){if(x.skeleton.bones[J.getX(k)].name!=='ayak_L')continue;x.getVertexPosition(k,V);V.applyMatrix4(x.matrixWorld);const z=(Math.round(V.z*10)/10).toFixed(1);h[z]=h[z]||[9,-9];h[z][0]=Math.min(h[z][0],V.y);h[z][1]=Math.max(h[z][1],V.y);}});return JSON.stringify(Object.entries(h).sort((a,b)=>a[0]-b[0]).map(e=>e[0]+': '+e[1].map(v=>v.toFixed(2)).join('..')));}"""))
    if "--yer" in sys.argv:   # gerçek mesh'in en alçak noktası (bölge bölge)
        print(s.evaluate("""()=>{const o=[];const M=[];kok.traverse(x=>{if(x.isSkinnedMesh)M.push(x)});for(const ad in klip){const d=klip[ad].duration;const m={};for(let i=0;i<8;i++){poz(ad,d*i/8);for(const x of M){const P=x.geometry.attributes.position,J=x.geometry.attributes.skinIndex;for(let k=0;k<P.count;k+=5){x.getVertexPosition(k,V);V.applyMatrix4(x.matrixWorld);const b=x.skeleton.bones[J.getX(k)].name.replace(/_[LR]$/,'');if(!(b in m)||V.y<m[b][0])m[b]=[V.y,i];}}}o.push(ad+' '+Object.entries(m).filter(e=>e[1][0]<.25).map(e=>e[0]+' '+e[1][0].toFixed(2)+'@'+e[1][1]).join(', '));}return o.join('\\n');}"""))
    if "--olc" in sys.argv:
        import numpy as np
        for ad in s.evaluate("Object.keys(klip)"):
            d = s.evaluate(f"klip['{ad}'].duration"); hz = 240; N = [["ayak_" + y, None] for y in "LR"]
            # taban ve parmak noktaları (dinlenmede y=0): kemik yerelinde, dinlenme duruşundan
            nk = s.evaluate("""()=>{mix.stopAllAction();kok.updateMatrixWorld(true);simdi=null;var o=[];for(const y of ['L','R']){const i=y==='L'?1:-1;const K=window.DIN=window.DIN||{};for(const [z,b] of [[-.05,'ayak_'],[.45,'parmak_'],[1.05,'parmak_']]){const V=new THREE.Vector3(.68*i,0,z);kemik[b+y].worldToLocal(V);o.push([b+y,V.toArray()]);}}return o;}""")
            iz = np.array(s.evaluate("([a,h,n])=>iz(a,h,n)", [ad, hz, nk])); T = np.arange(len(iz)) / hz; v = O.get(ad, {}).get("yol_m", 0) / d; iz[:, :, 2] += (v * T)[:, None]
            if "don" in O.get(ad, {}): D = O[ad]["don"]; an = np.interp(T, D["t"], np.radians(D["derece"])); c, sn = np.cos(an)[:, None], np.sin(an)[:, None]; x, z = iz[:, :, 0].copy(), iz[:, :, 2].copy(); iz[:, :, 0] = c * x + sn * z; iz[:, :, 2] = -sn * x + c * z
            r = []
            for f in range(2):
                for w, nm in ((0, "okce"), (1, "parmak koku"), (2, "pence ucu")):
                    q = iz[:, 3 * f + w]; yer = q[:, 1] < .012; kay = 0; i = 0
                    while i < len(q):
                        if yer[i]:
                            e = i
                            while e + 1 < len(q) and yer[e + 1]: e += 1
                            g = q[i:e + 1][:, [0, 2]]; kay = max(kay, np.linalg.norm(g - g[len(g) // 2], axis=1).max()); i = e
                        i += 1
                    r.append("%s-%s kayma %.1f cm, en alcak %.1f cm, yerde %%%d" % ("SOL" if f == 0 else "SAG", nm, kay * 100, q[:, 1].min() * 100, yer.mean() * 100))
            print(ad, "|", " | ".join(r))
