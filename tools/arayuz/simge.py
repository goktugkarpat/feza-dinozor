#!/usr/bin/env python3
"""Uygulama simgesi: oyunun KENDİ sahnesinden (yuva, gün batımı ışığı) özel kamerayla çekilir; Feza kucağında yavruyla, arkasında T. rex'in başı.
   python tools/arayuz/simge.py [--dene resim.png]     (--dene: icons/ yerine yalnız deneme resmi). Sonra: python tools/sw_uret.py"""
import argparse, base64, io, pathlib, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
a = argparse.ArgumentParser(); a.add_argument("--dene"); a.add_argument("--js", default=""); a = a.parse_args()
kok = pathlib.Path(__file__).resolve().parents[2]; N = 1024
KUR = """(ek) => {
  const D = DV.durum, c = DV.ctx, V = (x, y, z) => new THREE.Vector3(x, y, z), F = DV.moduller.oyuncu.nesne, Y = DV.yavru.nesne, T = DV.trex.G.grup;
  /* A: ayar (metre / derece). Kamera T. rex'in önünde, ona bakar; Feza araya girip kameraya döner */
  const A = Object.assign({ uz: 1.3, fz: 1.8, fov: 33.5, boy: -.5, yan: 0, fx: .10, fy: -1.50, bakX: .165, bakY: -.40, fyon: -.3, tyon: -.2, gul: .9, kah: .4, fbas: [.15, 0, 0] }, ek);
  T.updateMatrixWorld(true); const bas = DV.trex.burun(V()) || V(); const on = V(Math.sin(D.trex.yon), 0, Math.cos(D.trex.yon)), sag = V(on.z, 0, -on.x);
  /* T. rex burnunun çevresinde biraz döner: üç çeyrek yüz */
  const p = T.position.clone().sub(bas).applyAxisAngle(V(0, 1, 0), A.tyon); T.position.copy(bas).add(p); T.rotation.y += A.tyon; T.updateMatrixWorld(true);
  /* yavru Feza'nın kucağında: ikisi birlikte taşınır */
  F.updateMatrixWorld(true); Y.updateMatrixWorld(true); const bag = F.matrixWorld.clone().invert().multiply(Y.matrixWorld);
  F.position.copy(bas).addScaledVector(on, A.fz).addScaledVector(sag, A.fx); F.position.y = bas.y + A.fy; F.rotation.set(0, D.trex.yon + A.fyon, 0); F.updateMatrixWorld(true);
  const m = F.matrixWorld.clone().multiply(bag); m.decompose(Y.position, Y.quaternion, Y.scale); Y.updateMatrixWorld(true);
  F.traverse(o => { if (o.isBone && o.name === 'bas') { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...A.fbas)); o.quaternion.multiply(q); }
    if (o.morphTargetDictionary) { const e = o.morphTargetInfluences, d = o.morphTargetDictionary; e.fill(0); e[d.gulme] = A.gul; e[d.kahkaha] = A.kah; } });
  const K = c.kamera; K.position.copy(bas).addScaledVector(on, A.fz + A.uz).addScaledVector(sag, A.yan); K.position.y = bas.y + A.boy; K.fov = A.fov; K.aspect = 1; K.near = .1;
  K.lookAt(bas.clone().addScaledVector(on, A.fz * .5).addScaledVector(sag, A.bakX).add(V(0, A.bakY, 0))); K.updateProjectionMatrix(); K.updateMatrixWorld(true);
  c.sahne.traverse(o => { const ms = o.material ? [].concat(o.material) : []; let k = o; while (k && k !== F && k !== Y && k !== T) k = k.parent; if (!k && (o.isPoints || o.isSprite || o.isInstancedMesh && ms.some(x => x.transparent) || ms.some(x => x.transparent && x.depthWrite === false))) o.visible = false; });  // uçuşan toz, buğu, yaprak yüzleri örtmesin
  DV.goruntu.odak(F.position.x, F.position.y + .8, F.position.z, 4); window.__k = [F, Y, T];
  const S = c.sahne; window.__maske = () => { // kahramanların maskesi (arkaplanı bulanıklaştırmak için)
    const es = new Map(), giz = []; S.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible) { let k = o; while (k && !__k.includes(k)) k = k.parent; if (!k) { giz.push(o); o.visible = false; } else { es.set(o, o.material); const f = x => { const b = new THREE.MeshBasicMaterial({ map: x.map, alphaMap: x.alphaMap, alphaTest: x.alphaTest || .3, side: x.side }); b.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor = vec4(1.0);'); }; return b; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); } } });
    const bg = S.background, fg = S.fog, r = c.cizici, H = new THREE.WebGLRenderTarget(1024, 1024, { samples: 4 }); S.background = null; S.fog = null; const cc = r.getClearColor(new THREE.Color()).clone(), ca = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(H); r.clear(); r.render(S, K);
    const b = new Uint8Array(1024 * 1024 * 4); r.readRenderTargetPixels(H, 0, 0, 1024, 1024, b); r.setRenderTarget(null); r.setClearColor(cc, ca); S.background = bg; S.fog = fg; giz.forEach(o => o.visible = true); es.forEach((v, o) => o.material = v);
    let s = ''; for (let i = 0; i < 1024 * 1024; i++) s += String.fromCharCode(b[i * 4]); return btoa(s); };
  return { bas: bas.toArray(), yon: D.trex.yon, hal: [D.oyuncu.hal, D.oyuncu.kucakta, D.trex.hal] };
}"""
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu"]); s = t.new_page(viewport={"width": N + 200, "height": N})
      # kare ekran "dik" sayılıp oyunu durdurur: önce geniş, çekerken kare
    s.on("pageerror", lambda e: print("HATA", e)); s.goto((kok / "index.html").as_uri() + "?sessiz&sw0&pc&oto&an=yuva"); s.wait_for_function("window.DV && DV.hazir", timeout=90000)
    s.evaluate("DV.elle = true; document.getElementById('ust').style.display = 'none'")
    for _ in range(150):   # annenin durup baktığı, yavrunun daha kucakta olduğu an
        s.evaluate("DV.adimla(20)")
        if s.evaluate("DV.kamera.ad") == "yuva_gerilim": break
    s.evaluate("DV.adimla(70)"); print("an:", s.evaluate("DV.kamera.ad")); print(s.evaluate(KUR, __import__("json").loads(a.js or "{}")))
    s.evaluate("DV.moduller.arayuz.guncelle = null"); s.set_viewport_size({"width": N, "height": N}); s.wait_for_timeout(200); s.evaluate("DV.ctx.kamera.aspect = 1; DV.ctx.kamera.updateProjectionMatrix()")
    def cek(): s.evaluate("DV.ciz()"); s.evaluate("DV.ciz()"); return Image.open(io.BytesIO(s.screenshot())).convert("RGB")
    on = cek(); s.evaluate("__k.forEach(o => o.visible = false)"); arka = cek(); s.evaluate("__k.forEach(o => o.visible = true)")
    m = Image.frombytes("L", (N, N), base64.b64decode(s.evaluate("__maske()"))).transpose(Image.FLIP_TOP_BOTTOM); print("hata:", s.evaluate("DV.hatalar")); t.close()
z = arka.filter(ImageFilter.GaussianBlur(16)); z = ImageEnhance.Brightness(z).enhance(1.25)
isik = Image.new("L", (N, N)); ImageDraw.Draw(isik).ellipse((-N * .1, -N * .25, N * 1.1, N * .85), fill=215); z = ImageChops.screen(z, Image.composite(Image.new("RGB", (N, N), (255, 186, 62)), Image.new("RGB", (N, N)), isik.filter(ImageFilter.GaussianBlur(150))))   # altın ışık
on = ImageEnhance.Brightness(on).enhance(1.12); z.paste(on, mask=m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
z = ImageEnhance.Color(z).enhance(1.12)
if a.dene:
    z.save(a.dene); o = Image.new("RGB", (N + 260, N), (120, 120, 120)); o.paste(z, (0, 0))
    for i, b in enumerate((180, 60)): o.paste(z.resize((b, b), Image.LANCZOS), (N + 40, 40 + i * 220))
    o.paste(on.resize((240, 240)), (N + 10, 420)); o.save(str(a.dene).replace(".png", "_bak.png"))
else:
    for b in (180, 192, 512): z.resize((b, b), Image.LANCZOS).save(kok / f"icons/icon-{b}.png", optimize=True)
    print("icons/icon-180/192/512.png yazıldı; şimdi: python tools/sw_uret.py")
