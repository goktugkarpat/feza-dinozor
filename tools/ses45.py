#!/usr/bin/env python3
"""4. ve 5. bölümün anlatıcı sözleri: sesler/metinler45.json -> sesler/anlatici4.js, anlatici5.js, sureler.js ('sure' alanı).
YENİ bir söz eklemek için metinler45.json'a "sure" YAZMADAN ekle, sonra:  python tools/ses45.py
  --liste  yalnız kaydedilecekleri göster     --bolum=5  yalnız bu bölümün sözleri
  --yalniz=a,b  yalnız bunlar (kaydı olsa da) --denetle  ses üretme, paketlerdeki kayıtları ölç
Aynı anlatıcı, aynı yerel model (gen_voice.py); metin internete gitmez, ses çalınmaz. Her deneme Whisper ile geri yazılır;
metni tutmayan, ucu kesik, çok uzun ya da düzeyi farklı deneme elenir. Seçilen mp3 bir kez daha dinletilip öyle paketlenir.
Tutmayan söz paketlenmez, adı sonda yazılır (metnini biraz değiştirip yeniden çalıştır). Biten her söz hemen yazılır; yarıda kesilirse kaldığı yerden sürer.
metinler45.json her yazıştan hemen önce yeniden okunur ve yalnız o sözün 'sure' alanı değişir."""
import base64, json, os, re, subprocess, sys, tempfile, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ATOLYE = os.environ.get("DINO_SES") or os.path.join(os.path.expanduser("~"), "dino-atolye", "ses_tts")
HAM = os.environ.get("DINO_HAM45") or os.path.join(tempfile.gettempdir(), "ses45_ham")
COMFY = os.path.join(os.path.dirname(ATOLYE), "araclar", "comfy", "ComfyUI_windows_portable", "python_embeded", "python.exe")
sys.dont_write_bytecode = True
sys.path[:0] = [ROOT, os.path.join(ATOLYE, "ek")]
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1", NUMBA_CACHE_DIR=os.path.join(ATOLYE, "nb"),
                  TORCH_FORCE_WEIGHTS_ONLY_LOAD="1", PYTHONUTF8="1")
SES = os.path.join(ROOT, "sesler")
METIN = os.path.join(SES, "metinler45.json")
KAYIT = os.path.join(SES, ".metinler45.json")   # hangi metnin kaydedildiği; metin sonradan değişirse söz yeniden kaydedilir
SINIR = {"vicinde": 1.10}          # en uzun süre (sn); diğerleri hece sayısına göre
OKUNUS = [(r"T\. ?reks", "Ti reks")]   # (kalıp, yazılış): yalnız seslendirmede
DENEME, YETER, ESIK = 12, 2, 3.3


def oku():
    with open(METIN, encoding="utf-8") as f:
        return json.load(f)


def atomik(yol, metin):
    g = yol + ".yeni"
    with open(g, "w", encoding="utf-8", newline="\n") as f:
        f.write(metin)
    for i in range(20):
        try:
            return os.replace(g, yol)
        except PermissionError:
            time.sleep(.2)
    raise SystemExit("yazılamadı: " + yol)


def sure_yaz(k, sn, metin):
    """yalnız k satırındaki sure alanı; başka hiçbir şey değişmez"""
    with open(METIN, encoding="utf-8", newline="") as f:
        ham = f.read()
    if json.loads(ham).get(k, {}).get("metin") != metin:
        print("metin bu arada değişti, yeniden kaydedilmeli:", k)
        return False
    m = re.search(r'"%s"\s*:\s*\{[^{}]*\}' % re.escape(k), ham)
    g = re.sub(r'\s*"sure"\s*:\s*[\d.]+\s*,?', "", m[0])
    g = re.sub(r'("metin"\s*:\s*"(?:[^"\\]|\\.)*"\s*),?', lambda q: q[1] + ',"sure":%s,' % sn, g, count=1)
    g = re.sub(r",\s*\}$", "}", g)
    yeni = ham[:m.start()] + g + ham[m.end():]
    json.loads(yeni)
    atomik(METIN, yeni)
    K = kayitlar(); K[k] = metin
    atomik(KAYIT, json.dumps(K, ensure_ascii=False, indent=1, sort_keys=True))
    return True


def kayitlar():
    try:
        with open(KAYIT, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


def banka(b):
    with open(os.path.join(SES, f"anlatici{b}.js"), encoding="utf-8") as f:
        s = f.read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def paketle(yeni):
    """yeni: {anahtar: mp3 baytları}. Bankada olup metinler45'te olmayan söz atılır."""
    H = oku()
    for b in (4, 5):
        B = banka(b)
        B.update({k: base64.b64encode(v).decode() for k, v in yeni.items()})
        B = {k: B[k] for k in sorted(B) if k in H and b in H[k]["bolum"]}
        atomik(os.path.join(SES, f"anlatici{b}.js"), "window.SES_ANLATICI = " + json.dumps(B, separators=(",", ":")) + ";\n")
    y = os.path.join(SES, "sureler.js")
    with open(y, encoding="utf-8") as f:
        s = f.read()
    ek = "Object.assign(window.SES_SURE," + json.dumps({k: v["sure"] for k, v in H.items() if "sure" in v}, separators=(",", ":")) + ");"
    s2, n = re.subn(r"Object\.assign\(window\.SES_SURE,\{.*?\}\);", lambda _: ek, s, flags=re.S)
    atomik(y, s2 if n else s.rstrip() + "\n\n" + ek + "\n")


def sade(g, s):
    """karşılaştırma: gen_voice.harfler + aynı okunan yabancı yazılışlar + uzatılan ünlü ve ş tek sayılır"""
    s = re.sub(r"(?i)\bt\. ?re(ks|x)", "tireks", s)
    s = g.harfler(s)
    s = re.sub(r"velo[csz]iraptor", "velosiraptor", s)
    s = re.sub(r"spin[oa][sz](?:or|aur|zor)(?:us)?", "spinozor", s)
    s = re.sub(r"an[kc][iy]lo[sz](?:or|aur)(?:us)?", "ankilozor", s)
    s = s.replace("spinozorus", "spinozor").replace("ankilozorus", "ankilozor")
    return re.sub(r"([aeıioöuüş])\1+", r"\1", s)


def coz(g, yol, sr=48000):
    import numpy as np
    r = subprocess.run([g.FFMPEG, "-v", "error", "-i", yol, "-f", "f32le", "-ar", str(sr), "-ac", "1", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4")


def olc(x, sr):
    """süre, LUFS, baş/son 15 ms'nin en yüksek ana göre düzeyi (kesik uç = yüksek)"""
    import numpy as np, pyloudnorm as pyln
    n = int(sr * .015)
    e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    d = 20 * np.log10(e / e.max())
    return round(len(x) / sr, 2), round(float(pyln.Meter(sr, block_size=.4).integrated_loudness(np.pad(x, int(sr * .25)))), 1), round(float(d[0])), round(float(d[-1]))


def denetle(g):

    for b in (4, 5):
        L = []
        for k, v in banka(b).items():
            t = os.path.join(HAM, "_d.mp3")
            open(t, "wb").write(base64.b64decode(v))
            L.append((k, *olc(coz(g, t), 48000)))
        os.remove(t)
        H = oku()
        lu = sorted(r[2] for r in L)
        print(b, len(L), "söz; LUFS", lu[0], lu[len(lu) // 2], lu[-1], "| baş en çok", max(r[3] for r in L), "son en çok", max(r[4] for r in L),
              "| süresi tutmayan", [r[0] for r in L if abs(r[1] - H[r[0]].get("sure", 0)) > .06], "| kaydı olmayan", [k for k, q in H.items() if b in q["bolum"] and k not in banka(b)])


def main():
    arg = lambda ad: next((a.split("=", 1)[1] for a in sys.argv if a.startswith(f"--{ad}=")), None)
    K, H, bol, yal = kayitlar(), oku(), arg("bolum"), arg("yalniz")
    is_ = [k for k in yal.split(",") if k in H] if yal else [k for k, v in H.items() if ("sure" not in v or K.get(k, v["metin"]) != v["metin"]) and (not bol or int(bol) in v["bolum"])]
    if "--liste" in sys.argv:
        print(len(is_), "kaydedilecek"); [print(" ", k, "|", H[k]["metin"]) for k in is_]; return
    os.makedirs(HAM, exist_ok=True)
    import gen_voice as g
    assert os.path.normcase(os.path.abspath(g.ROOT)) == os.path.normcase(ROOT), g.ROOT
    if "--denetle" in sys.argv:
        return denetle(g)
    if not is_:
        paketle({}); print("yeni söz yok"); return
    import distillmos, librosa, numpy as np, soundfile as sf, torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor
    from voxcpm import VoxCPM
    ornek = os.path.join(HAM, "ornek.wav")
    x, sr = sf.read(g.ORNEK); sf.write(ornek, x, sr)
    y = os.path.join(ATOLYE, "m", "whisper")
    if not os.path.exists(os.path.join(y, "model.safetensors")):
        y += "_turbo"
    pr = WhisperProcessor.from_pretrained(y)
    wh = WhisperForConditionalGeneration.from_pretrained(y, dtype=torch.float16, use_safetensors=True).to("cuda").eval()
    mos = distillmos.ConvTransformerSQAModel().eval().cuda()
    m = VoxCPM.from_pretrained(os.path.join(ATOLYE, "m", "voxcpm2"), load_denoiser=False, optimize=False)

    def dinle(x16):
        with torch.no_grad():
            f = pr(x16, sampling_rate=16000, return_tensors="pt").input_features.to("cuda", torch.float16)
            return pr.batch_decode(wh.generate(f, language="tr", task="transcribe", max_new_tokens=100), skip_special_tokens=True)[0].strip()
    kotu = []
    for k in is_:
        metin = H[k]["metin"]; soz = g.spoken(metin)
        for p, r in OKUNUS:
            soz = re.sub(p, r, soz)
        hece = len(re.findall("[aeıioöuü]", g.harfler(soz)))
        enuzun = SINIR.get(k, .9 + hece / 3.6 + .4 * len(re.findall(r"[.!?,] ", soz)))
        L = []
        for i in range(DENEME * (2 if k in SINIR else 1)):
            wav = os.path.join(HAM, f"{k}-{i:02d}.wav"); torch.manual_seed(1000 + 37 * i + len(k))
            w = m.generate(text=soz, cfg_value=(2.0, 1.7, 2.3)[i % 3], inference_timesteps=(10, 14)[i % 2],
                           reference_wav_path=ornek, prompt_wav_path=ornek, prompt_text=g.ORNEK_METIN)
            sf.write(wav, w, m.tts_model.sample_rate)
            mp3 = wav[:-4] + ".mp3"; g.mp3yaz(wav, mp3)          # son hâli denetlenir
            sn, lufs, bas, son = olc(coz(g, mp3), 48000)
            x = coz(g, mp3, 16000).copy(); t = dinle(x)
            with torch.no_grad():
                d = float(mos(torch.tensor(x, dtype=torch.float32)[None].cuda())[0])
            f0 = librosa.pyin(x.astype(np.float64), fmin=110, fmax=550, sr=16000)[0]
            f0 = float(np.nanmedian(f0)) if np.isfinite(f0).any() else 110.
            hiz = hece / max(.2, sn - .16)
            puan = d - (0 if k in SINIR else .35 * max(0, hiz - 5.6)) - .15 * max(0, abs(12 * np.log2(f0 / 240)) - 2)
            neden = [a for a, q in (("okuma", sade(g, t) != sade(g, metin)), ("uzun", sn > enuzun), ("düzey", abs(lufs + 16) > 1.5), ("baş", bas > -18), ("son", son > -26)) if q]
            L.append((not neden, puan, mp3, t, sn, lufs))
            print(f"   {k}-{i:02d} {'+' if not neden else '-' + ','.join(neden)} puan {puan:.2f} hız {hiz:.1f} perde {f0:.0f} {sn}sn {lufs} LUFS uç {bas}/{son}  {t}", flush=True)
            if sum(r[0] and r[1] > ESIK for r in L) >= YETER:
                break
        L.sort(key=lambda r: (r[0], r[1]), reverse=True); r = L[0]
        if r[0] and sure_yaz(k, r[4], metin):
            paketle({k: open(r[2], "rb").read()})
            print(f"KAYDEDİLDİ {k} {r[1]:.2f} {r[4]}sn {r[5]} LUFS | {r[3]}", flush=True)
        else:
            kotu.append(k); print("TUTMADI", k, flush=True)
    del m, wh, mos; torch.cuda.empty_cache()
    print("bitti;", len(is_) - len(kotu), "kaydedildi; tutmayan:", kotu)


if __name__ == "__main__":
    if "--liste" not in sys.argv and os.path.exists(COMFY) and os.path.normcase(sys.executable) != os.path.normcase(COMFY):
        sys.exit(subprocess.run([COMFY, "-s", os.path.abspath(__file__), *sys.argv[1:]]).returncode)
    sys.stdout.reconfigure(encoding="utf-8")
    main()
