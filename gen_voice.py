#!/usr/bin/env python3
"""Feza ve Dinozor Vadisi – anlatıcı seslerini kaydeder: sesler/<anahtar>.mp3, sesler/sureler.js, sesler/anlatici.js, sesler/anlatici2.js (2. bölüm), sesler/anlatici3.js (3. bölüm)

YÖNTEM (23 Aralık 2026'dan beri): bilgisayarda çalışan açık model; metinler internete gitmez.
  Model : openbmb/VoxCPM2 (Apache-2.0)
  Ses   : sesler/.anlatici_ornek.flac — GERÇEK KİMSEYE AİT DEĞİL; VoxCPM2'ye "sıcak, doğal, genç yetişkin kadın sesi" diye
          yazılı tarif verilerek sıfırdan üretildi. Bütün sözler bu örneğin devamı gibi okunur, ses hep aynı kalır.
  Seçim : her söz en çok DENEME kez üretilir; Whisper (openai/whisper-large-v3) geri yazar, harfi harfine tutmayan elenir;
          kalanlardan doğallık puanı (DistillMOS), hızı ve perdesi en iyi olan alınır. Hiçbiri tutmazsa söz KAYDEDİLMEZ, uyarı çıkar.

Çalıştır:    python gen_voice.py            yalnız yeni/değişen sözler
             python gen_voice.py --liste    yalnız listele (YENİ = henüz kaydedilmemiş)
             python gen_voice.py --hepsi    hepsini yeniden kaydet
             python gen_voice.py --yalniz=trex,uc_bin   yalnız bu sözleri (yeniden) kaydet
             python gen_voice.py --paket    ses üretme; eldeki mp3'lerden sureler.js + anlatici.js'i yenile
             python gen_voice.py --emel     yedek yöntem: edge-tts tr-TR-EmelNeural (internet ister, metin Microsoft'a gider)

Kurulum (bir kez; NVIDIA kartlı bilgisayar, ~8 GB ekran belleği): ATOLYE klasöründe
  uv venv --python 3.11 ortam
  uv pip install --python ortam/Scripts/python.exe torch torchaudio --index-url https://download.pytorch.org/whl/cu128
  uv pip install --python ortam/Scripts/python.exe voxcpm transformers librosa soundfile pyloudnorm distillmos imageio-ffmpeg
  Model dosyaları huggingface.co'dan (hesap gerekmez): m/voxcpm2 = openbmb/VoxCPM2, m/whisper = openai/whisper-large-v3
  (m/voxcpm2/config.json içinde "max_length": 1024 yapılırsa çok daha hızlı üretir.)
  Yapımcının Windows bilgisayarında ayrı torch kurulmadı; hazır ComfyUI Python'u + ses_tts/ek paketleri kullanılır (Comfy değişmez):
    dino-atolye/araclar/comfy/ComfyUI_windows_portable/python_embeded/python.exe -s dino-atolye/ses_tts/kayit.py [seçenekler]
ATOLYE yeri: DINO_SES ortam değişkeni, yoksa <kullanıcı>/dino-atolye/ses_tts

İlk üç bölümde sözler sesler/metinler.json içinde. 4 ve 5’in ayrı ses bankaları için metin ve süre kaydı sesler/metinler45.json içinde; onları tools/ses45.py kaydeder.
Hangi metnin kaydedildiği sesler/.metinler.json'da tutulur.
Kural: "Aa", "Oo" gibi kısaltmaya benzeyen sözcük yok. "T. rex" → "Ti reks" okunur.
"""
import asyncio
import base64
import json
import os
import re
import shutil
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "sesler")
METIN = os.path.join(OUT, "metinler.json")
PAKET = os.path.join(OUT, "anlatici.js")   # file:// altında da çalışsın diye bütün cümleler tek pakette
PAKET2 = os.path.join(OUT, "anlatici2.js")  # yalnız 2. bölümde yüklenir (bellek): BOLUM2 sözleri + iki bölümde de geçenler (ORTAK)
BOLUM2 = ("veda golge ptero golge_kac golge_kisa balik_al balik_at at_balik balik_yedi agac agac_kos agac_bekle kopru kaplumbaga nehir magara "
          "gaga yaprak halka anne_geldi ay canta yavru_cik anne2 ilk_ucus uctu oksa2 gokyuzu bitti2 tikirti hik1 hik_son ptero_bilgi "
          "ptero_kanat ptero_suzul agac_dev kopru_alt kap_ev kap_yuzer balik_zipla magara2 magara_cikis ucus1 gunbatim trex_ust yildizlar "
          "zirve_yakin dost_selam canta_kipir agac_kos2 agac_kos3 agac_gaga hik_yine").split()
PAKET3 = os.path.join(OUT, "anlatici3.js")  # yalnız 3. bölümde yüklenir: BOLUM3 sözleri + ORTAK
BOLUM3 = ("sabah3 hik iz3 plaka stego yaprak_al yaprak_at at_yaprak yaprak_yedi gayzer davul davul_sen davul_iyi kum kum_baba kor yavru3 "
          "kopru3 baba sirt tikac kuyruk kuyruk2 kuyruk3 patlama aile3 bitti3 minik yaprak_kay bekle3 plakalar kokla ariyor islandi "
          "davul_cevap dinle3 yaklas3 kivilcim manzara3 dag_buyuk karsida uzandi kucak3 kavustu sirt2 sirt3 az_kaldi gidik sisti rahat "
          "yardim3 geldi3 uzgun3 hik2 hik3 hik4 egrelti_boy ot_yer agir3 iz_yol kuyruk_gor kutuk3 havuz3 ucus3 ruzgar3 kay3 kivril3 sesi3 "
          "tutun3 gunbatimi3 oyun3 hadi3 bizimle3 zavalli3 bulunca3 balon3 yagdir3 taslar3 dagitti3 hepsi3 kaydirdi3 kopru_oldu3 korkmus3 islandi3 orada3 yanina3 caldi3 sarildi3 kavustular3 tesekkur3 gec3 ileride3").split()
ORTAK = "tas gokkusagi ovgu1 ovgu2 ovgu3 parmak kos yaklasti acikti mantar hadi".split()
KAYIT = os.path.join(OUT, ".metinler.json")
SURELER = os.path.join(OUT, "sureler.js")
VOICE = "tr-TR-EmelNeural"
RATE, PITCH = "-2%", "+8Hz"   # yalnız yedek yöntem (--emel) için
ATOLYE = os.environ.get("DINO_SES") or os.path.join(os.path.expanduser("~"), "dino-atolye", "ses_tts")
ORNEK = os.path.join(OUT, ".anlatici_ornek.flac")
ORNEK_METIN = "Merhaba! Bugün seninle birlikte kocaman bir ormana gidiyoruz. Bak bakalım, orada kimler varmış? Hadi, elimi tut, hiç korkma!"
DENEME, YETER, ESIK = 9, 2, 3.3   # en çok deneme; puanı ESIK'i geçen bu kadar doğru okuma olunca sonraki söze geç

# Okunuş düzeltmeleri (yalnız seslendirmede; metinler.json değişmez)
PRONOUNCE = [
    (r"T\. ?rex'?", "Ti reks"),
    (r"\bFeza\b", "Fezâ"),   # uzatma işareti olmazsa model "Feyza" okuyor
    (r"\biz kimin", "iz, kimin"),
    (r"minicik bir Stegosaurus", "minicik bir Stego zorus"),   # cümle sonunda bu yazılışla temiz okundu
    (r"Baba bizi", "Baba, bizi"),   # virgülsüz çok hızlı okuyor
    (r"Stegosaurus", "Stegozorus"),
    (r"Brachiosaurus", "Brakiyozorus"),
    (r"Triceratops", "Triseratops"),
    (r"\.\.\.", "."),
]


def spoken(text):
    for pat, rep in PRONOUNCE:
        text = re.sub(pat, rep, text)
    return text


def _arac(ad):
    y = shutil.which(ad) or (f"/opt/homebrew/bin/{ad}" if os.path.exists(f"/opt/homebrew/bin/{ad}") else None)
    if not y and ad == "ffmpeg":
        try:
            import imageio_ffmpeg
            y = imageio_ffmpeg.get_ffmpeg_exe()
        except ImportError:
            pass
    return y


FFMPEG = _arac("ffmpeg")
# baş ~40 ms, son ~120 ms sessizlik bırak; uzun iç duraklamaları kısalt; çıtırtıya karşı yumuşak giriş; düzey eşitle
TRIM = ("silenceremove=stop_periods=-1:stop_threshold=-40dB:stop_duration=0.1:stop_silence=0.38,"
        "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04:detection=peak,"
        "areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12:detection=peak,"
        "afade=t=in:d=0.03,areverse,afade=t=in:d=0.006,"
        "loudnorm=I=-17:TP=-2:LRA=11")

try:
    import edge_tts
    import edge_tts.communicate as _etc
    # Eski sunucu bazı bölgelerde 403 veriyor; Edge'in yeni sunucusu aynı anahtarla çalışıyor.
    _KEY = "6A5AA1D4EAFF4E9FB37E23D68491D6F4"
    _HOSTS = [_etc.WSS_URL, f"wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?Ocp-Apim-Subscription-Key={_KEY}"]
    _host = {"i": 0}

    def _use_host(i):
        _host["i"] = i % len(_HOSTS)
        _etc.WSS_URL = _HOSTS[_host["i"]]
        if _host["i"] == 1:
            _etc.WSS_HEADERS["Ocp-Apim-Subscription-Key"] = _KEY
        else:
            _etc.WSS_HEADERS.pop("Ocp-Apim-Subscription-Key", None)
    _use_host(1)
except ImportError:
    edge_tts = None


async def kaydet(metin, ham):
    son = None
    for deneme in range(5):
        try:
            await edge_tts.Communicate(spoken(metin), VOICE, rate=RATE, pitch=PITCH).save(ham)
            if os.path.getsize(ham) > 1000:
                return
        except Exception as e:  # sunucu değiştir, tekrar dene
            son = e
            _use_host(_host["i"] + 1)
            await asyncio.sleep(1 + deneme)
    raise RuntimeError(f"kayıt olmadı: {son}")


def kirp(ham, hedef):
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", ham, "-af", TRIM,
                    "-ar", "24000", "-ac", "1", "-b:a", "48k", hedef], check=True)


def sure(yol):
    """tarayıcının çalacağı gerçek süre (çözülmüş örnek sayısı)"""
    r = subprocess.run([FFMPEG, "-v", "error", "-i", yol, "-f", "s16le", "-ar", "24000", "-ac", "1", "-"], capture_output=True, check=True)
    return round(len(r.stdout) / 48000, 2)


# ---------------------------------------------------------------- yerel yöntem
def harfler(s):
    """karşılaştırma için: küçük harf, yalnız harfler"""
    s = s.replace("I", "ı").replace("İ", "i").lower().replace("â", "a").replace("î", "i")
    s = re.sub(r"t[. -]*rex|ti ?re(ks|x)", "tireks", s)
    s = re.sub(r"[sz](?:au|o)rus", "zorus", s)                       # dinozor adları: Latince de Türkçe de yazılmış olabilir
    s = re.sub(r"bra(?:ch|k|kh)iy?o ?zorus", "brakiyozorus", s)
    s = re.sub(r"steg[ao] ?zorus", "stegozorus", s)
    s = re.sub(r"tri ?[cs]eratops", "triseratops", s)
    s = re.sub(r"\b7\b", "yedi", s).replace("haydi", "hadi").replace("3", "üç")
    return re.sub(r"[^a-zçğıöşü]", "", s)


def kes(x, sr, esik=-42, bas=0.04, son=0.12):
    """baş/son sessizliği kırp"""
    import numpy as np
    n = int(sr * 0.01)
    e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    s = np.where(20 * np.log10(e / (e.max() + 1e-9) + 1e-9) > esik)[0]
    return x[max(0, int((s[0] * 0.01 - bas) * sr)):min(len(x), int(((s[-1] + 1) * 0.01 + son) * sr))].copy()


def duzey(x, sr, hedef=-16.0):
    """ses düzeyi hep aynı (-16 LUFS: ses.js dengesi buna göre), tepe en çok -1,5 dB, yumuşak giriş/çıkış"""
    import numpy as np
    import pyloudnorm as pyln
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    x = x - x.mean()
    lim, n = 10 ** (-1.5 / 20), int(sr * 0.005) | 1
    for _ in range(3):  # sınırlayıcı düzeyi biraz düşürür; birkaç kez yaklaştır
        x = x * 10 ** ((hedef - pyln.Meter(sr, block_size=0.4).integrated_loudness(np.pad(x, int(sr * 0.25)))) / 20)
        x = x * uniform_filter1d(minimum_filter1d(np.minimum(1, lim / np.maximum(np.abs(x), 1e-9)), 2 * n + 1), n)
    a, b = int(sr * 0.008), int(sr * 0.05)
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b)
    return x


def mp3yaz(wav, hedef):
    """ham kayıt → kırpılmış, düzeyi eşit, 24 kHz mono mp3"""
    import librosa
    import soundfile as sf
    x, sr = librosa.load(wav, sr=48000, mono=True)
    ara = hedef + ".ara.wav"
    sf.write(ara, duzey(kes(x, sr), sr), sr)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", ara, "-ar", "24000", "-ac", "1", "-b:a", "48k", hedef], check=True)
    os.remove(ara)


def yerel_kaydet(sozler, bitti=lambda k: None):
    """sozler: {anahtar: metin} → en iyi deneme sesler/<anahtar>.mp3; her deneme hemen denetlenir, YETER doğru deneme olunca durur; döner: tutmayanlar"""
    os.environ["TORCH_FORCE_WEIGHTS_ONLY_LOAD"] = "1"
    import distillmos
    import librosa
    import numpy as np
    import soundfile as sf
    import torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor
    from voxcpm import VoxCPM
    ham = os.path.join(ATOLYE, "ham")
    os.makedirs(ham, exist_ok=True)
    ornek = os.path.join(ham, "ornek.wav")
    x, sr = sf.read(ORNEK)
    sf.write(ornek, x, sr)
    y = os.path.join(ATOLYE, "m", "whisper")
    if not os.path.exists(os.path.join(y, "model.safetensors")):
        y += "_turbo"  # openai/whisper-large-v3-turbo da olur (daha küçük, hızlı)
    pr = WhisperProcessor.from_pretrained(y)
    wh = WhisperForConditionalGeneration.from_pretrained(y, dtype=torch.float16, use_safetensors=True).to("cuda").eval()
    mos = distillmos.ConvTransformerSQAModel().eval().cuda()
    m = VoxCPM.from_pretrained(os.path.join(ATOLYE, "m", "voxcpm2"), load_denoiser=False, optimize=False)
    kotu = []
    for k, metin in sozler.items():
        L = []
        for i in range(DENEME):
            wav = os.path.join(ham, f"{k}-{i:02d}.wav")
            torch.manual_seed(1000 + 37 * i + len(k))
            w = m.generate(text=spoken(metin), cfg_value=(2.0, 1.7, 2.3)[i % 3], inference_timesteps=(10, 14)[i % 2],
                           reference_wav_path=ornek, prompt_wav_path=ornek, prompt_text=ORNEK_METIN)
            sf.write(wav, w, m.tts_model.sample_rate)
            x, sr = librosa.load(wav, sr=16000)
            x = kes(x, sr)
            with torch.no_grad():
                f = pr(x, sampling_rate=16000, return_tensors="pt").input_features.to("cuda", torch.float16)
                t = pr.batch_decode(wh.generate(f, language="tr", task="transcribe", max_new_tokens=100), skip_special_tokens=True)[0].strip()
                d = float(mos(torch.tensor(x, dtype=torch.float32)[None].cuda())[0])
            hiz = len(re.findall("[aeıioöuü]", harfler(spoken(metin)))) / max(0.2, len(x) / sr - 0.16)
            f0 = librosa.pyin(x.astype(np.float64), fmin=110, fmax=550, sr=sr)[0]
            f0 = float(np.nanmedian(f0)) if np.isfinite(f0).any() else 110.0
            puan = d - 0.35 * max(0, hiz - 5.6) - 0.15 * max(0, abs(12 * np.log2(f0 / 240)) - 2)
            L.append((harfler(t) == harfler(metin), puan, wav, t))
            print(f"   {k}-{i:02d} {'+' if L[-1][0] else '-'} puan {puan:.2f} mos {d:.2f} hız {hiz:.1f} perde {f0:.0f}  {t}", flush=True)
            if sum(r[0] and r[1] > ESIK for r in L) >= YETER:
                break
        L.sort(key=lambda r: (r[0], r[1]), reverse=True)
        print(("  " if L[0][0] else "TUTMADI ") + f"{k:16} {L[0][1]:.2f}  {L[0][3]}  (doğru okunan {sum(r[0] for r in L)}/{len(L)})", flush=True)
        if L[0][0]:
            mp3yaz(L[0][2], os.path.join(OUT, k + ".mp3"))
            bitti(k)
        else:
            kotu.append(k)
    return kotu


def sureleri_yaz(metinler):
    s, tahmin = {}, {}
    for k in metinler:
        yol = os.path.join(OUT, k + ".mp3")
        if os.path.exists(yol):
            try:
                s[k] = sure(yol)
            except Exception as e:
                print(f"ölçülemedi {k}: {e}")
        else:
            print(f"kayıt yok, süre sözcük uzunluğundan tahmin: {k}")
            tahmin[k] = round(0.35 + len(re.findall("[aeıioöuü]", harfler(spoken(metinler[k])))) / 5.6, 2)
    satirlar = ",\n".join(f"  {json.dumps(k)}: {v}" for k, v in sorted({**tahmin, **s}.items()))
    # İlk üç bölüm tekrar paketlenince yeni bölümlerin konuşma sürelerini koru.
    ek = os.path.join(OUT, "metinler45.json")
    sure45 = {}
    if os.path.isfile(ek):
        with open(ek, encoding="utf-8") as f:
            sure45 = {k: v["sure"] for k, v in json.load(f).items() if "sure" in v}
    with open(SURELER, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* gen_voice.py yazar; elle değiştirme. Anlatıcı cümlelerinin süresi (saniye). */\n")
        f.write("window.SES_SURE = {\n" + satirlar + "\n};\n")
        if sure45:
            f.write("\nObject.assign(window.SES_SURE," + json.dumps(sure45, separators=(",", ":")) + ");\n")
    for paket, L in ((PAKET, [k for k in sorted(s) if k not in BOLUM2 and k not in BOLUM3]),
                     (PAKET2, sorted(k for k in s if k in BOLUM2 or k in ORTAK)),
                     (PAKET3, sorted(k for k in s if k in BOLUM3 or k in ORTAK))):
        with open(paket, "w", encoding="utf-8", newline="\n") as f:
            f.write("/* gen_voice.py yazar; elle değiştirme. Anlatıcı cümleleri (mp3, base64). */\nwindow.SES_ANLATICI = {\n")
            f.write(",\n".join(f'  {json.dumps(k)}: "{base64.b64encode(open(os.path.join(OUT, k + ".mp3"), "rb").read()).decode()}"' for k in L))
            f.write("\n};\n")
    return s


async def main():
    with open(METIN, encoding="utf-8") as f:
        hepsi = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    try:
        with open(KAYIT, encoding="utf-8") as f:
            eski = json.load(f)
    except Exception:
        eski = {}
    yeniden = "--hepsi" in sys.argv
    yapilacak = [k for k, v in hepsi.items()
                 if yeniden or eski.get(k) != v or not os.path.exists(os.path.join(OUT, k + ".mp3"))]
    yalniz = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--yalniz=")), None)
    if yalniz:
        yapilacak = [k for k in yalniz if k in hepsi]
    if "--liste" in sys.argv:
        for k, v in hepsi.items():
            print(("YENİ " if k in yapilacak else "     ") + f"{k:20} {v}")
        return
    emel = "--emel" in sys.argv
    if "--paket" in sys.argv:
        yapilacak = []
    if not FFMPEG:
        sys.exit("ffmpeg yok: pip install imageio-ffmpeg")

    def isaretle(k):
        eski[k] = hepsi[k]
        with open(KAYIT, "w", encoding="utf-8") as f:
            json.dump({a: eski[a] for a in hepsi if a in eski}, f, ensure_ascii=False, indent=1)
        print(f"kaydedildi  {k:20} {hepsi[k]}")
    if yapilacak and emel:
        if edge_tts is None:
            sys.exit("edge-tts yok: python -m pip install edge-tts")
        for k in yapilacak:
            ham = os.path.join(OUT, f".{k}.ham.mp3")
            await kaydet(hepsi[k], ham)
            kirp(ham, os.path.join(OUT, k + ".mp3"))
            try:
                os.remove(ham)
            except OSError:
                pass
            isaretle(k)
    elif yapilacak:
        kotu = yerel_kaydet({k: hepsi[k] for k in yapilacak}, isaretle)
        if kotu:
            print("DİKKAT, doğru okunmadığı için kaydedilmedi (metni biraz değiştirip yeniden dene): " + ", ".join(kotu))
    s = sureleri_yaz(hepsi)
    print(f"tamam: {len(hepsi)} cümle, {len(yapilacak)} yeni kayıt, {len(s)} süre (toplam {sum(s.values()):.1f} sn)")


if __name__ == "__main__":
    # yerel yöntem kendi ortamında çalışır: gerekiyorsa aynı betiği o Python ile yeniden başlat
    _py = os.path.join(ATOLYE, "ortam", *(("Scripts", "python.exe") if os.name == "nt" else ("bin", "python")))
    if not {"--emel", "--liste"} & set(sys.argv) and os.path.exists(_py) and os.path.normcase(sys.prefix) != os.path.normcase(os.path.join(ATOLYE, "ortam")):
        sys.exit(subprocess.run([_py, os.path.abspath(__file__), *sys.argv[1:]], env={**os.environ, "PYTHONUTF8": "1"}).returncode)
    asyncio.run(main())
