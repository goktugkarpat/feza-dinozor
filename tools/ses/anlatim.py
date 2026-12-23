"""Anlatıcı: sesler/metinler.json'daki mp3'ü olmayan cümleleri kaydeder (gen_voice.py ayarlarıyla), anlatici.js + sureler.js yazar.
ffmpeg imageio_ffmpeg'den gelir (ffprobe gerekmez).  python tools/ses/anlatim.py"""
import tempfile, os, sys, json, asyncio, re, subprocess
KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); sys.path.insert(0, KOK)
import imageio_ffmpeg
import gen_voice as g
g.FFMPEG = imageio_ffmpeg.get_ffmpeg_exe(); g.FFPROBE = True
def sure(yol):
    r = subprocess.run([g.FFMPEG, '-v', 'error', '-i', yol, '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], capture_output=True, check=True)
    return round(len(r.stdout) / 48000, 2)
g.sure = sure
async def main():
    M = json.load(open(g.METIN, encoding='utf-8'))
    for k, v in M.items():
        hedef = os.path.join(g.OUT, k + '.mp3')
        if os.path.exists(hedef) and '--hepsi' not in sys.argv: continue
        ham = os.path.join(tempfile.gettempdir(), 'dv_%s.ham.mp3' % k); await g.kaydet(v, ham); g.kirp(ham, hedef); os.remove(ham); print('kayit', k, v)
    s = g.sureleri_yaz(list(M))
    with open(g.KAYIT, 'w', encoding='utf-8') as f: json.dump(M, f, ensure_ascii=False, indent=1)
    print(s)
asyncio.run(main())
