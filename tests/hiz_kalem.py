#!/usr/bin/env python3
"""Hangi kalem kaç GPU ms? Aynı karede açık/kapalı dönüşümlü ölçer (yük iki tarafa eşit). python tests/hiz_kalem.py [an:sn ...]   M1 = 4090 ms x18 (12-30)"""
import pathlib, sys
from playwright.sync_api import sync_playwright
import hiz_kanca as hk
sys.stdout.reconfigure(encoding="utf-8"); kok = pathlib.Path(__file__).resolve().parent.parent
anlar = [x.split(":") for x in (sys.argv[1:] or ["baslik:2", "kacis1:12", "egrelti:8", "sonkosu:5"])]
JS = r"""async () => { const D = DV, c = D.ctx.cizici, S = D.ctx.sahne, G = D.goruntu, K = __k; let hed = null; const sr = c.setRenderTarget; c.setRenderTarget = function (t) { if (t && t.samples) hed = t; return sr.apply(c, arguments); }; D.ciz();
  const say = async () => { for (let i = 0; i < 3; i++) D.ciz(); return (await K.gpu(5)).t; }; const o0 = G.kalite.olcek, orn = hed ? hed.samples : 0, gr = {}; S.children.forEach(o => { if (o.visible && !o.isLight) (gr[K.sahip(o)] = gr[K.sahip(o)] || []).push(o); });
  const msaa = n => { hed.samples = n; hed.dispose(); }, al = []; S.traverse(o => { if (o.receiveShadow) al.push(o); }); const zemin = []; (gr.arazi || []).forEach(k => k.traverse(o => { if (o.isMesh && o.receiveShadow) zemin.push([o, o.material]); })); const duz = new THREE.MeshBasicMaterial({ color: 0x6a7a4a, fog: false });
  const V = { 'çözünürlük 1.5>1.25': [() => G.olcekle(1.25), () => G.olcekle(o0)], 'çözünürlük 1.5>1.0': [() => G.olcekle(1), () => G.olcekle(o0)], 'gölge okuma kapalı': [() => al.forEach(o => o.receiveShadow = false), () => al.forEach(o => o.receiveShadow = true)],
    'gölge haritası çizimi yok': [() => { c.shadowMap.autoUpdate = false; }, () => { c.shadowMap.autoUpdate = true; }], 'zemin düz renk (doku yok)': [() => zemin.forEach(z => z[0].material = duz), () => zemin.forEach(z => z[0].material = z[1])] };
  if (hed) { V['MSAA 4>2'] = [() => msaa(2), () => msaa(orn)]; V['MSAA 4>yok'] = [() => msaa(0), () => msaa(orn)]; } for (const s in gr) V['gizle ' + s] = [() => gr[s].forEach(o => o.visible = false), () => gr[s].forEach(o => o.visible = true)];
  const son = {}; let A = 1e9; const B = {}; for (let t = 0; t < 3; t++) for (const v in V) { A = Math.min(A, await say()); V[v][0](); const b = await say(); V[v][1](); B[v] = Math.min(B[v] === undefined ? 1e9 : B[v], b); }
  A = Math.min(A, await say()); for (const v in B) son[v] = +(A - B[v]).toFixed(3); return { taban: +A.toFixed(3), msaa: orn, tuval: hed && [hed.width, hed.height], an: D.durum.an, m: +D.durum.oyuncu.m.toFixed(1), son }; }"""
top = {}
with sync_playwright() as p:
    for an, sn in anlar:
        t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--force_high_performance_gpu", "--ignore-gpu-blocklist", "--disable-gpu-vsync", "--disable-frame-rate-limit"]); s = t.new_page(viewport={"width": 1366, "height": 1024}, device_scale_factor=2)
        s.add_init_script(hk.SAHIP); s.goto(kok.joinpath("index.html").as_uri() + "?sessiz&sw0&ipad&kalite=1.5" + ("" if an == "baslik" else f"&oto&an={an}")); s.wait_for_function("window.DV && DV.hazir", timeout=120000); s.evaluate(hk.KOS); s.evaluate(f"DV.elle=true;DV.adimla({int(float(sn)*60)})")
        r = s.evaluate(JS); t.close(); print(f"\n{r['an']} m{r['m']} {r['tuval']} MSAA{r['msaa']}: toplam {r['taban']} ms -> M1 ~{r['taban']*18:.1f} ({r['taban']*12:.0f}-{r['taban']*30:.0f}) ms")
        for k, v in sorted(r["son"].items(), key=lambda q: -q[1]): print(f"   {v:7.3f} ms  %{100*v/r['taban']:4.0f}  M1 ~{v*18:5.1f} ms  {k}")
