"""P0-5 voice spike: per-beat Kokoro TTS (cached by content hash), jargon lexicon, word timings via
faster-whisper alignment, concat with gaps, captions. usage: python voice.py <script.json> <outdir> [voice] [speed]"""
import sys, json, hashlib, time, re, os, wave
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

script_path, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'af_heart'
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
GAP = 0.35
os.makedirs(f'{out}/beats', exist_ok=True)
LEX = json.load(open('lexicon.json'))   # display term -> spoken respelling
def speak(t):
    for k, v in LEX.items(): t = re.sub(rf'\b{re.escape(k)}\b', v, t)
    return t

beats = json.load(open(script_path))['beats']
tts = Kokoro('models/kokoro-v1.0.onnx', 'models/voices-v1.0.bin')
asr = WhisperModel('tiny.en', device='cpu', compute_type='int8')
SR = 24000; chunks = []; timeline = []; t_cursor = 0.0; stats = {'synth_s': 0, 'cached': 0, 'resynth': 0}
for b in beats:
    spoken = speak(b['text'])
    key = hashlib.sha256(f'{spoken}|{voice}|{speed}|{LEX}'.encode()).hexdigest()[:12]
    wavp, jp = f"{out}/beats/{b['id']}-{key}.wav", f"{out}/beats/{b['id']}-{key}.json"
    if os.path.exists(wavp):
        stats['cached'] += 1; audio, _ = sf.read(wavp); words = json.load(open(jp))
    else:
        t0 = time.time(); audio, sr = tts.create(spoken, voice=voice, speed=speed, lang='en-us'); assert sr == SR
        sf.write(wavp, audio, SR)
        segs, _ = asr.transcribe(wavp, word_timestamps=True, language='en', beam_size=5)
        words = [{'w': w.word.strip(), 't0': round(w.start, 3), 't1': round(w.end, 3)} for s in segs for w in s.words]
        json.dump(words, open(jp, 'w')); stats['synth_s'] += time.time() - t0; stats['resynth'] += 1
    dur = len(audio) / SR
    timeline.append({'id': b['id'], 'text': b['text'], 'start': round(t_cursor, 3), 'dur': round(dur, 3), 'words': [{**w, 't0': round(t_cursor + w['t0'], 3), 't1': round(t_cursor + w['t1'], 3)} for w in words]})
    chunks += [audio.astype(np.float32), np.zeros(int(GAP * SR), np.float32)]; t_cursor += dur + GAP
sf.write(f'{out}/voice-raw.wav', np.concatenate(chunks), SR)
json.dump({'voice': voice, 'speed': speed, 'total_s': round(t_cursor, 2), 'beats': timeline}, open(f'{out}/timeline.json', 'w'), indent=1)
print(json.dumps({'total_s': round(t_cursor, 2), **{k: round(v, 2) for k, v in stats.items()}}))
