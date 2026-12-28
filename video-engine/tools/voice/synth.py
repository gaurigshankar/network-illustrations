"""Per-beat TTS (cached) -> word timings -> concatenated audio -> loudnorm -> captions (ASS).
usage: python synth.py <script.json> <voice.json> <lexicon.json> <outdir> <cachedir> <ffmpeg>
Writes outdir/{voice-raw.wav, voice.wav, captions.ass, words.raw.json, voice-report.json}."""
import sys, json, hashlib, time, re, os, subprocess, difflib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

script_p, voice_p, lex_p, out, cache, FF = sys.argv[1:7]
here = os.path.dirname(os.path.abspath(__file__))
script = json.load(open(script_p)); cfg = json.load(open(voice_p)); LEX = json.load(open(lex_p))
os.makedirs(out, exist_ok=True); os.makedirs(cache, exist_ok=True)
SR, GAP = 24000, cfg['gap_between_beats_s']

def speak(beat):
    lex = dict(LEX); lex.update({p['term']: p['say'] for p in beat.get('pronunciation', [])})
    t = beat['narration']
    for k, v in lex.items(): t = re.sub(rf'(?<![A-Za-z0-9]){re.escape(k)}(?![A-Za-z0-9])', v, t)
    return t

tts = Kokoro(f'{here}/models/kokoro-v1.0.onnx', f'{here}/models/voices-v1.0.bin')
asr = WhisperModel('tiny.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
chunks, beats_out, cursor, stats = [], [], 0.0, {'synth_s': 0.0, 'cached_beats': 0, 'synth_beats': 0}
for b in script['beats']:
    spoken = speak(b)
    key = hashlib.sha256(f"{spoken}|{cfg['voice']}|{cfg['speed']}|{cfg['model_files']}".encode()).hexdigest()[:16]
    wavp, jp = f'{cache}/{key}.wav', f'{cache}/{key}.json'
    if os.path.exists(wavp) and os.path.exists(jp):
        audio, _ = sf.read(wavp); asr_words = json.load(open(jp)); stats['cached_beats'] += 1
    else:
        t0 = time.time(); audio, sr = tts.create(spoken, voice=cfg['voice'], speed=cfg['speed'], lang=cfg['lang']); assert sr == SR
        sf.write(wavp, audio, SR)
        segs, _ = asr.transcribe(wavp, word_timestamps=True, language='en', beam_size=5)
        asr_words = [{'w': w.word.strip(), 't0': round(w.start, 3), 't1': round(w.end, 3)} for s in segs for w in s.words]
        json.dump(asr_words, open(jp, 'w')); stats['synth_s'] += time.time() - t0; stats['synth_beats'] += 1
    sw = b['narration'].split(); t0s = [None]*len(sw); t1s = [None]*len(sw); interp = [False]*len(sw)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in sw], [norm(w['w']) for w in asr_words], autojunk=False)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): t0s[i+k], t1s[i+k] = asr_words[j+k]['t0'], asr_words[j+k]['t1']
    i = 0
    while i < len(sw):
        if t0s[i] is None:
            j = i
            while j < len(sw) and t0s[j] is None: j += 1
            a = t1s[i-1] if i > 0 else (asr_words[0]['t0'] if asr_words else 0.0)
            z = t0s[j] if j < len(sw) else (asr_words[-1]['t1'] if asr_words else len(audio)/SR)
            z = max(z, a + 0.05*(j-i)); step = (z - a)/(j - i)
            for k in range(i, j): t0s[k] = a + step*(k-i); t1s[k] = a + step*(k-i+1); interp[k] = True
            i = j
        else: i += 1
    dur = len(audio)/SR
    words = [{'w': w, 't0': round(cursor + max(0.0, t0s[k]), 3), 't1': round(cursor + max(t0s[k], t1s[k]), 3), **({'interpolated': True} if interp[k] else {})} for k, w in enumerate(sw)]
    beats_out.append({'beat_id': b['id'], 'start': round(cursor, 3), 'end': round(cursor + dur, 3), 'words': words})
    chunks += [audio.astype(np.float32), np.zeros(int(GAP*SR), np.float32)]; cursor += dur + GAP
sf.write(f'{out}/voice-raw.wav', np.concatenate(chunks[:-1]), SR)   # no trailing gap
json.dump({'method': 'asr_alignment', 'beats': beats_out}, open(f'{out}/words.raw.json', 'w'))

def lj(t): a = t.rindex('{'); return json.loads(t[a:t.index('}', a)+1])
I, TP = cfg['loudness_target_lufs'], cfg['true_peak_db']
m = lj(subprocess.run([FF,'-hide_banner','-i',f'{out}/voice-raw.wav','-af',f'loudnorm=I={I}:TP={TP}:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr)
af = f"loudnorm=I={I}:TP={TP}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run([FF,'-v','error','-y','-i',f'{out}/voice-raw.wav','-af',af,'-ar','48000',f'{out}/voice.wav'], check=True)
c = lj(subprocess.run([FF,'-hide_banner','-i',f'{out}/voice.wav','-af',f'loudnorm=I={I}:TP={TP}:print_format=json','-f','null','-'],capture_output=True,text=True).stderr)

# captions: <=5 words and at most two lines on screen (a third line covers the scene's banner), break at beat edges and after punctuation
LINE = 26   # characters that surely fit on one caption line
def lines(ws):
    n, width = 1, 0
    for w in ws:
        if width and width + 1 + len(w['w']) > LINE: n, width = n + 1, len(w['w'])
        else: width += len(w['w']) + (1 if width else 0)
    return n
words_flat = [dict(w, beat=b['beat_id']) for b in beats_out for w in b['words']]
cues, cur = [], []
for w in words_flat:
    if cur and (len(cur) >= 5 or lines(cur + [w]) > 2 or w['beat'] != cur[0]['beat'] or cur[-1]['w'][-1] in '.,:;?!'): cues.append(cur); cur = []
    cur.append(w)
if cur: cues.append(cur)
def ass_t(t): h=int(t//3600); mi=int(t%3600//60); s=t%60; return f'{h}:{mi:02}:{s:05.2f}'
with open(f'{out}/captions.ass', 'w') as f:
    f.write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Default,DejaVu Sans,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,4,0,2,90,90,330,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n")
    for n, cu in enumerate(cues):
        end = cu[-1]['t1'] if n == len(cues)-1 else max(cu[-1]['t1'], min(cues[n+1][0]['t0'], cu[-1]['t1']+0.2))
        f.write(f"Dialogue: 0,{ass_t(cu[0]['t0'])},{ass_t(end)},Default,,0,0,0,,{' '.join(w['w'] for w in cu)}\n")
json.dump({**stats, 'synth_s': round(stats['synth_s'], 2), 'total_s': round(cursor-GAP, 3), 'loudness_in': float(m['input_i']), 'loudness_out': float(c['input_i']), 'true_peak_out': float(c['input_tp']), 'cues': len(cues)}, open(f'{out}/voice-report.json', 'w'))
