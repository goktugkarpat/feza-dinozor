#!/usr/bin/env python3
"""Ekran kartı süresi (zamanlayıcı sorgusu), iPad çözünürlüğünde: python tools/isik/gpu.py 85 130 395 ...  M1 kabaca 20-25 kat yavaştır."""
import sys, pathlib, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); src = (pathlib.Path(__file__).parent / "cek.py").read_text(encoding="utf8"); HAZ = src.split('HAZ = """')[1].split('"""')[0]
u = pathlib.Path(__file__).resolve().parents[2].joinpath("index.html").as_uri() + "?sessiz&sw0&oto&kalite=1.5&ipad"
OLC = """async()=>{const g=DV.ctx.cizici.getContext(),e=g.getExtension('EXT_disjoint_timer_query_webgl2'),M=DV.moduller.goruntu,r=DV.ctx.cizici;const f=async(fn)=>{const v=[];for(let i=0;i<14;i++){const q=g.createQuery();g.beginQuery(e.TIME_ELAPSED_EXT,q);for(let k=0;k<12;k++)fn();g.endQuery(e.TIME_ELAPSED_EXT);g.flush();while(!g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE))await new Promise(r=>setTimeout(r,2));v.push(g.getQueryParameter(q,g.QUERY_RESULT)/12e6)}v.sort((a,b)=>a-b);return +v[4].toFixed(3)};
 const t0=performance.now();for(let i=0;i<30;i++)M.ciz();const cpu=(performance.now()-t0)/30; const s=DV.ctx.sahne,hep=await f(()=>M.ciz());const n=r.info.render.calls,u=r.info.render.triangles;r.shadowMap.autoUpdate=false;const golgesiz=await f(()=>M.ciz());s.visible=false;const gecis=await f(()=>M.ciz());s.visible=true;r.shadowMap.autoUpdate=true;return {hep,golge:+(hep-golgesiz).toFixed(3),sahne:+(golgesiz-gecis).toFixed(3),gecis,cpu:+cpu.toFixed(2),cagri:n,ucgen:u}}"""
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome", headless=True, args=["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu", "--enable-webgl-developer-extensions"]); s = t.new_page(viewport={"width": 1194, "height": 834}, device_scale_factor=2)
    s.goto(u); s.wait_for_function("window.DV&&DV.hazir", timeout=90000); s.evaluate("DV.elle=true")
    AYR = """async()=>{%s const sc={};const o=DV.goruntu.kalite.olcek;for(const k of [1,1.5,2]){DV.goruntu.olcekle(k);sc["x"+k]=await f(()=>M.ciz())}DV.goruntu.olcekle(o);for(const n of [...new Set(DV.ctx.sahne.children.map(c=>c.name||c.type))]){}const c=DV.ctx.sahne.children.filter(x=>x.visible&&!x.isLight);const hep=await f(()=>M.ciz());const l=[];for(const x of c){x.visible=false;const t=await f(()=>M.ciz());x.visible=true;l.push([+(hep-t).toFixed(3),(x.name||x.material&&x.material.name||x.type)+(x.isInstancedMesh?"*"+x.count:"")])}l.sort((a,b)=>b[0]-a[0]);return {sc,en:l.slice(0,14)}}""" % OLC[OLC.index("const g="):OLC.index("const t0")]
    if sys.argv[1] == "ayr":
        for m in sys.argv[2:]: s.evaluate(f"({HAZ})({m},false)"); print(m, json.dumps(s.evaluate(AYR), ensure_ascii=False))
        t.close(); sys.exit()
    for m in sys.argv[1:]: s.evaluate(f"({HAZ})({m},false)"); print(m, json.dumps(s.evaluate(OLC)))
    t.close()
