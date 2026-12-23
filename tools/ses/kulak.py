"""Hoparlör açmadan dinleme: CLAP modeli sesi yazı tarifleriyle karşılaştırır.  kulak.py grup dosya.wav ...
Yüzde = o grubun tarifleri arasındaki pay; sayı = benzerlik."""
import sys, torch, numpy as np, warnings; warnings.filterwarnings('ignore')
from ortak import *
from transformers import ClapModel, ClapProcessor
G = {
 'trex': ['a huge dinosaur roaring', 'a lion roaring', 'a bear growling', 'a cow mooing', 'an elephant trumpeting', 'a person screaming', 'thunder rumbling', 'an engine running', 'static noise', 'a pig snorting', 'an alligator bellowing', 'a big monster growling softly'],
 'burun': ['a big animal sniffing', 'a person sneezing', 'a horse snorting', 'heavy breathing of a large animal', 'wind blowing', 'static noise', 'a gunshot', 'an explosion', 'a person gasping', 'a cat purring', 'a pigeon cooing', 'a large animal purring gently'],
 'ayak': ['a giant heavy footstep', 'a deep thud', 'a bass drum hit', 'an explosion', 'a gunshot', 'thunder', 'a door slamming', 'footsteps on grass', 'footsteps in mud', 'splashing footsteps in water', 'footsteps on stone', 'footsteps on wood'],
 'yavru': ['a cute baby bird chirping', 'a baby animal squeaking', 'a baby chick peeping', 'a baby dinosaur', 'a rubber duck toy', 'a smoke alarm beeping', 'an electronic beep', 'a person whistling', 'a puppy whining', 'a synthesizer'],
 'doga': ['birds singing in a forest in the morning', 'a flowing stream', 'a waterfall', 'wind in the trees', 'rustling leaves', 'a branch snapping', 'an egg cracking', 'a flock of birds taking off flapping wings', 'static noise', 'traffic noise', 'rain', 'fire crackling'],
 'muzik': ['cheerful curious adventure music with marimba and pizzicato strings', 'exciting orchestral chase music with drums', 'scary horror movie music', 'sneaking tiptoe music with pizzicato', 'warm emotional orchestral music with strings and piano', 'fun fast playful music', 'sad music', 'out of tune music', 'cheap midi music', 'high quality orchestral recording', 'video game music for children', 'dissonant noise']}
m = ClapModel.from_pretrained('laion/clap-htsat-unfused', local_files_only=True).eval(); p = ClapProcessor.from_pretrained('laion/clap-htsat-unfused', local_files_only=True)
def tens(o): return o if torch.is_tensor(o) else o.pooler_output
def puan(sesler, tarif):
    import soundfile as sf
    X = [oku(s if ':' in s else os.path.join(WAV, s + '.wav'), sr=48000).astype(np.float32) for s in sesler]
    with torch.no_grad():
        a = tens(m.get_audio_features(**p(audio=X, sampling_rate=48000, return_tensors='pt'))); t = tens(m.get_text_features(**p(text=tarif, return_tensors='pt', padding=True)))
    a = a / a.norm(dim=-1, keepdim=True); t = t / t.norm(dim=-1, keepdim=True); return (a @ t.T).numpy()
if __name__ == '__main__':
    T = G[sys.argv[1]]; S = puan(sys.argv[2:], T)
    for ad, s in zip(sys.argv[2:], S):
        y = np.exp(s * 25); y /= y.sum(); i = np.argsort(-s)[:4]; print('%-14s ' % os.path.basename(ad)[-14:] + ' | '.join('%s %%%d (%.2f)' % (T[k], y[k] * 100, s[k]) for k in i))
