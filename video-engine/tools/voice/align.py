"""Match script words to the speech recogniser's words. Returns (t0s, t1s): measured times, or None where nothing matched.
The recogniser often splits a term ("U", "-M", "-T", "-S" for UMTS), so words left over after the word-by-word match are compared with joined neighbours."""
import re, difflib
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

def align(script_words, asr_words):
    a, b = [norm(w) for w in script_words], [norm(w['w']) for w in asr_words]
    t0s, t1s = [None] * len(a), [None] * len(a)
    i0 = j0 = 0
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        lo = j0                                   # leftovers a[i0:i] can only be in b[j0:j]
        for k in range(i0, i):
            hit = None
            for s in range(lo, j):
                e, joined = s, ''
                while a[k] and e < j and len(joined) < len(a[k]): joined += b[e]; e += 1
                if a[k] and joined == a[k]: hit = (s, e); break
            if hit: t0s[k], t1s[k] = asr_words[hit[0]]['t0'], asr_words[hit[1] - 1]['t1']; lo = hit[1]
        for k in range(n): t0s[i + k], t1s[i + k] = asr_words[j + k]['t0'], asr_words[j + k]['t1']
        i0, j0 = i + n, j + n
    return t0s, t1s
