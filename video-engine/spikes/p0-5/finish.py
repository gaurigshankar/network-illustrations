"""Captions from script words (timed via sequence alignment to ASR words), loudnorm to -14 LUFS, burn-in mux.
usage: python finish.py <outdir>"""
import sys, json, re, subprocess, difflib
out = sys.argv[1]; FF = '../../node_modules/ffmpeg-static/ffmpeg'
tl = json.load(open(f'{out}/timeline.json'))
def lj(t):
    a=t.rindex('{'); return json.loads(t[a:t.index('}',a)+1])
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def srt_t(t): h=int(t//3600); m=int(t%3600//60); s=t%60; return f'{h:02}:{m:02}:{int(s):02},{int(round((s-int(s))*1000)):03}'
words = []; unmatched = 0
for b in tl['beats']:
    sw = b['text'].split(); aw = b['words']
    sm = difflib.SequenceMatcher(None, [norm(w) for w in sw], [norm(w['w']) for w in aw], autojunk=False)
    t0 = [None]*len(sw); t1 = [None]*len(sw)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): t0[i+k], t1[i+k] = aw[j+k]['t0'], aw[j+k]['t1']
    # interpolate runs of unmatched script words inside the gap between neighbouring matches
    i = 0
    while i < len(sw):
        if t0[i] is None:
            j = i
            while j < len(sw) and t0[j] is None: j += 1
            a = t1[i-1] if i > 0 else aw[0]['t0']; z = t0[j] if j < len(sw) else aw[-1]['t1']
            step = (z - a) / (j - i)
            for k in range(i, j): t0[k] = a + step*(k-i); t1[k] = a + step*(k-i+1); unmatched += 1
            i = j
        else: i += 1
    words += [{'w': w, 't0': t0[k], 't1': t1[k], 'beat': b['id']} for k, w in enumerate(sw)]
mono = all(words[k]['t0'] <= words[k+1]['t0'] + 1e-6 for k in range(len(words)-1))
# captions: <=5 words, break at beat edges and after sentence punctuation
cues = []; cur = []
for w in words:
    if cur and (len(cur) >= 5 or w['beat'] != cur[0]['beat'] or cur[-1]['w'][-1] in '.,:'): cues.append(cur); cur = []
    cur.append(w)
cues.append(cur)
with open(f'{out}/captions.srt', 'w') as f:
    for n, c in enumerate(cues, 1):
        end = c[-1]['t1'] if n == len(cues) else max(c[-1]['t1'], min(cues[n][0]['t0'], c[-1]['t1']+0.2))
        f.write(f"{n}\n{srt_t(c[0]['t0'])} --> {srt_t(end)}\n{' '.join(w['w'] for w in c)}\n\n")
def ass_t(t): h=int(t//3600); m=int(t%3600//60); sec=t%60; return f'{h}:{m:02}:{sec:05.2f}'
with open(f'{out}/captions.ass','w') as f:
    f.write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: Default,DejaVu Sans,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,4,0,2,90,90,330,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n")
    for n, c in enumerate(cues, 1):
        end = c[-1]['t1'] if n == len(cues) else max(c[-1]['t1'], min(cues[n][0]['t0'], c[-1]['t1']+0.2))
        f.write(f"Dialogue: 0,{ass_t(c[0]['t0'])},{ass_t(end)},Default,,0,0,0,,{' '.join(w['w'] for w in c)}\n")
json.dump(words, open(f'{out}/words.json', 'w'))
# loudnorm two-pass
r = subprocess.run([FF,'-hide_banner','-i',f'{out}/voice-raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True)
m = lj(r.stderr)
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run([FF,'-v','error','-y','-i',f'{out}/voice-raw.wav','-af',af,'-ar','48000',f'{out}/voice.wav'],check=True)
chk = subprocess.run([FF,'-hide_banner','-i',f'{out}/voice.wav','-af','loudnorm=I=-14:TP=-1.5:print_format=json','-f','null','-'],capture_output=True,text=True)
c = lj(chk.stderr)
dur = tl['total_s']
subprocess.run([FF,'-v','error','-y','-f','lavfi','-i',f'color=c=0x0f172a:s=1080x1920:r=30:d={dur}','-i',f'{out}/voice.wav','-vf',f"ass={out}/captions.ass",'-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','20','-c:a','aac','-b:a','128k','-shortest',f'{out}/sample.mp4'],check=True)
print(json.dumps({'words': len(words), 'interpolated_words': unmatched, 'monotonic': mono, 'cues': len(cues), 'loudness_in_LUFS': m['input_i'], 'loudness_out_LUFS': c['input_i'], 'true_peak_dB': c['input_tp'], 'duration_s': dur}))
