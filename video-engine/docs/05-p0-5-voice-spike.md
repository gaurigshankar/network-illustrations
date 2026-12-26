# P0-5 voice spike: findings (2026-12-05, in progress)

Code: `spikes/p0-5/` (venv, models and outputs gitignored). CPU only, 8 cores, no GPU.

## Candidate 1: Kokoro-82M via `kokoro-onnx` (English)
Model files ~350 MB (onnx 325 MB + voices 28 MB). Voice `af_heart`, speed 1.0. **Licence not yet verified by me** (Kokoro is believed to be Apache-2.0; read the model card and the voice data terms before adopting).

Pipeline (`voice.py`, `finish.py`): per-beat TTS cached by content hash -> faster-whisper `tiny.en` word timestamps -> script words aligned to ASR words with sequence matching (jargon the ASR mangles is interpolated) -> captions (ASS, explicit 1080x1920 PlayRes) -> two-pass loudnorm -> mux.

| Measure | Result |
|---|---|
| Sample length | 38.3 s (5 beats), 44.0-44.6 s (6 beats, v2/v3) |
| Synthesis + alignment time | 32.7 s for 5 beats from scratch (~0.85x realtime on CPU) |
| Revision cycle 1 (edit 1 beat, add 1) | 18.5 s wall, 4 of 6 beats cached |
| Revision cycle 2 (edit 1 more beat) | 30.8 s wall, 3 of 6 cached (the first-listed edit propagated; timing not tuned) |
| Word timing | 127 words, monotonic, 5 interpolated (~4%), all around jargon (`eNodeB`, `gNB`, `CPRI`, `S1-U`) |
| Loudness | -22.3 LUFS raw -> **-14.5 LUFS**, true peak -1.47 dB |
| Jargon | Respelling lexicon (`lexicon.json`) works: "E node B", "G node B", "S one U" heard correctly by ASR. `CPRI` came back as "CPRE" and "see pree" needs a listener check |
| Captions | Fixed: libass defaults to a 384x288 canvas, so style numbers were wrong; explicit ASS PlayRes solved it |
| Listeners | **1 of the required 3**: the author listened to `spikes/p0-5/out/v3/sample.mp4` and judged the voice good. Two more listeners still needed |

Caveat: ASR alignment is only as good as `tiny.en`; this is an approximation, not true forced alignment, and the 5 interpolated words are where it matters.

## Candidate 2: Verba-TTS-Indic-Zero (suggested by the author)
Source: project page https://suryatk.in/work/verba-tts (the URL the author gave, `/verba-tts`, is only a demo page with no details). Evidence grade B: read via a fetch agent's summary, not first-hand.
- Stated: 1.8 M parameters, 7.6 MB weights; 12 languages (English, Hindi, Kannada, Tamil, Telugu, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese); 24 preset voices (one female, one male per language); 16 kHz audio; adjustable speed; runs on CPU. Page itself calls it "a research model, so voices can sound robotic". Larger "Mini" and "Pro" variants are announced as coming soon.
- **Not stated: licence, commercial/monetised use, download location (no Hugging Face/GitHub repo linked), word timestamps, CPU speed, quality metrics.** Cannot be adopted for the channel until the author of the model confirms a licence permitting monetised use. Contact route: https://suryatk.in/contact.
- 16 kHz is below the 24 kHz of Kokoro; expect a lower quality ceiling. Not tested because the weights are not obtainable from the page.

Verifiable Indic-capable alternatives that surfaced (not yet tested, claims from search snippets, grade C):
- DhVaani-0.5 (ARTPARK-IISc): zero-shot, 27 Indian languages, ~123M params (ZipVoice base), CPU-runnable per its quick-start; gated download.
- Indic-Mio (SPRINGLab): 22 languages plus English; 0.6B base, serving examples use vLLM, so likely heavy for CPU.
- Indic Parler-TTS (AI4Bharat): 20 Indic languages, prompt-steerable; size and CPU speed untested.
- IndicF5 derivatives (e.g. Dhee-Indic-F5): **non-commercial licence**, unusable for a monetised channel.
Licence for monetised use is the gate for every one of these; check before any download.

## Implications for the plan
- Multi-language is a new scope item: needs a decision on which languages (Hindi first?), who reviews technical accuracy in each, per-language caption fonts (Devanagari etc.; DejaVu Sans lacks most), and jargon handling (terms stay in English). It also multiplies the review burden on a one-person author, so it should wait until the English golden path ships.
- The Kokoro result shows the English pipeline is viable on CPU at about 1x realtime with sub-minute edit latency.

## Decision (2026-12-05)
Author chose Kokoro `af_heart`; voice frozen in `config/voice.json` (P0-3). Licence (read via fetch summary, grade B): model card states Apache-2.0 and welcomes commercial deployment; kokoro-onnx is MIT; no per-voice terms for af_heart; no output attribution rule stated. Verba-TTS dropped by the author. Indic languages: deferred until the English channel ships.
