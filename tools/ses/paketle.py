"""wav -> mp3 -> sesler/*.js (base64; file:// altında da çalışır).  python paketle.py [efekt] [muzik]
Döngüler: dosyanın başına sonundan, sonuna başından PAY sn eklenir; oyun [PAY, PAY+süre] arasını döndürür, böylece mp3 gecikmesi dikişi bozamaz."""
import sys, json, base64, tempfile
from ortak import *
import soundfile as sf
SES = os.path.join(KOK, 'sesler'); PAY = .15
DONGU = ['sabah', 'aksam', 'selale', 'nehir', 'ruzgar', 'kayma']
def mp3(x, kbit, sr=44100):
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'a.mp3'); sf.write(a, x.T if x.ndim > 1 else x, SR, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-ar', str(sr), '-c:a', 'libmp3lame', '-b:a', '%dk' % kbit, '-compression_level', '0', '-write_xing', '1', b], check=True)
        y = oku(b, kanal=1 if x.ndim < 2 else 2); assert np.abs(y).max() < 1.0, 'kırpılma'; return open(b, 'rb').read()
def al(ad): x, sr = sf.read(os.path.join(WAV, ad + '.wav')); assert sr == SR; return x.T
def sar(x): k = n_(PAY); return np.concatenate([x[..., -k:], x, x[..., :k]], -1)
def yaz_js(dosya, degisken, K):
    m = '/* tools/ses/paketle.py yazar; elle değiştirme. */\n(function(){var P=window.%s=window.%s||{};\n' % (degisken, degisken) + ''.join('P[%s]=%s;\n' % (json.dumps(a), json.dumps(v)) for a, v in K.items()) + '})();\n'
    open(os.path.join(SES, dosya), 'w', encoding='utf-8', newline='\n').write(m); print('%-16s %6.0f KB  %d ses' % (dosya, len(m) / 1024, len(K)))
def efekt():
    A = [f[:-4] for f in sorted(os.listdir(WAV)) if f.endswith('.wav') and not f.startswith(('m_', '_'))]; K = {}; O = {}
    for a in A:
        x = al(a); s = x.shape[-1] / SR
        if a in DONGU: O[a] = {'s': round(s, 5), 'b': base64.b64encode(mp3(sar(x), 80)).decode()}
        else: K[a] = {'s': round(s, 3), 'b': base64.b64encode(mp3(x, 96 if x.ndim > 1 else 72 if a.startswith(('kuk', 'dev', 'homur')) else 64)).decode()}
    yaz_js('efekt.js', 'SES_EFEKT', K); yaz_js('ortam.js', 'SES_EFEKT', O)
def muzik():
    B = json.load(open(os.path.join(ATOLYE, 'muzik.json')))
    for tema, b in B.items(): yaz_js('muzik_%s.js' % tema, 'SES_MUZIK', {k: {'t': tema, 's': b['sure'], 'olcu': b['olcu'], 'b': base64.b64encode(mp3(sar(al('m_' + k)), b.get('kbit', 112))).decode()} for k in b['katman']})
if __name__ == '__main__':
    k = sys.argv[1:] or ['efekt', 'muzik']; [globals()[a]() for a in k]
