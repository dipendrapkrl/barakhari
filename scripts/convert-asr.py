"""Convert BlackfireAI/nepali-asr-xlsr-300m (wav2vec2 CTC, CC BY-NC-SA 4.0) to a small ONNX model for the browser.

Usage (Python 3.9+, in a venv with torch<2.6, transformers<4.50, onnx, onnxruntime, soundfile, numpy<2, huggingface_hub):
    python scripts/convert-asr.py <work-dir>

Writes into <work-dir>/onnx/ (then splits the 8-bit model into 45 MB parts in models/asr/ with a manifest.json):
    model.onnx            float32 export (about 1.2 GB, only used to make the next file)
    model.int8.onnx       weights quantized to 8 bits (what the page loads)
    vocab.json, LICENSE   from the original model (the licence must travel with the model)
Then checks both on a few Hemkala clips: greedy transcript, and the CTC score of the right answer against look-alikes.
"""
import json, os, shutil, subprocess, sys
import numpy as np

work = sys.argv[1] if len(sys.argv) > 1 else 'asr-work'
src = os.path.join(work, 'hf-model')
out = os.path.join(work, 'onnx')
os.makedirs(out, exist_ok=True)
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

if not os.path.exists(os.path.join(src, 'model.safetensors')):
    from huggingface_hub import snapshot_download
    snapshot_download('BlackfireAI/nepali-asr-xlsr-300m', local_dir=src, allow_patterns=['*.json', '*.safetensors', 'LICENSE', 'README.md'])

f32 = os.path.join(out, 'model.onnx')
q8 = os.path.join(out, 'model.int8.onnx')

if not os.path.exists(f32):
    import torch
    from transformers import Wav2Vec2ForCTC
    model = Wav2Vec2ForCTC.from_pretrained(src).eval()

    class Wrap(torch.nn.Module):
        def __init__(self, m): super().__init__(); self.m = m
        def forward(self, audio): return torch.log_softmax(self.m(audio).logits, dim=-1)   # log probabilities, ready for CTC scoring

    dummy = torch.randn(1, 16000)
    torch.onnx.export(Wrap(model), (dummy,), f32, input_names=['audio'], output_names=['logp'],
                      dynamic_axes={'audio': {0: 'b', 1: 'samples'}, 'logp': {0: 'b', 1: 'frames'}}, opset_version=17, do_constant_folding=True)
    print('exported', f32, os.path.getsize(f32) // 2**20, 'MB')

if not os.path.exists(q8):
    from onnxruntime.quantization import quantize_dynamic, QuantType
    quantize_dynamic(f32, q8, weight_type=QuantType.QInt8, op_types_to_quantize=['MatMul', 'Gemm'])
    print('quantized', q8, os.path.getsize(q8) // 2**20, 'MB')

for f in ('vocab.json', 'LICENSE'):
    shutil.copy(os.path.join(src, f), os.path.join(out, f))

# ---------- check on a few clips ----------
import onnxruntime as ort
vocab = json.load(open(os.path.join(src, 'vocab.json'), encoding='utf-8'))
inv = {v: k for k, v in vocab.items()}
BLANK = vocab['[PAD]']

def load16k(path):
    raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).copy()
    return ((a - a.mean()) / np.sqrt(a.var() + 1e-7)).astype(np.float32)   # Wav2Vec2FeatureExtractor do_normalize

def greedy(lp):
    ids = lp.argmax(-1); s, prev = [], -1
    for i in ids:
        if i != prev and i != BLANK: s.append(inv[int(i)])
        prev = i
    return ''.join(s).replace('|', ' ')

def ctc_score(lp, text):
    """log P(text | audio) with the CTC forward algorithm, divided by the number of labels"""
    lab = [vocab.get(ch, vocab['[UNK]']) for ch in text.replace(' ', '|')]
    ext = [BLANK]
    for l in lab: ext += [l, BLANK]
    S, T = len(ext), lp.shape[0]
    a = np.full(S, -np.inf); a[0] = lp[0, ext[0]]
    if S > 1: a[1] = lp[0, ext[1]]
    for t in range(1, T):
        b = a.copy()
        b[1:] = np.logaddexp(b[1:], a[:-1])
        skip = np.array([s >= 2 and ext[s] != BLANK and ext[s] != ext[s - 2] for s in range(S)])
        b[skip] = np.logaddexp(b[skip], a[np.where(skip)[0] - 2])
        a = b + lp[t, ext]
    return float(np.logaddexp(a[-1], a[-2] if S > 1 else -np.inf)) / max(1, len(lab))

index = json.load(open(os.path.join(repo, 'audio/neural/index.json'), encoding='utf-8'))['clips']
tests = [('क', ['क', 'ख', 'ग', 'घ']), ('म', ['म', 'न', 'ब', 'भ']), ('कि', ['कि', 'की', 'का', 'कु']), ('घर', ['घर', 'गर', 'धर', 'घार']), ('कमल', ['कमल', 'कलम', 'कमला', 'गमल'])]
sessions = {name: ort.InferenceSession(p, providers=['CPUExecutionProvider']) for name, p in (('f32', f32), ('int8', q8))}
for text, opts in tests:
    if text not in index: print('no clip for', text); continue
    audio = load16k(os.path.join(repo, 'audio/neural/female', index[text]))[None, :]
    for name, sess in sessions.items():
        lp = sess.run(None, {'audio': audio})[0][0]
        scores = {o: round(ctc_score(lp, o), 2) for o in opts}
        best = max(scores, key=scores.get)
        print(f'{name:4} {text:5} heard={greedy(lp)!r:10} best={best:5} {"OK " if best == text else "BAD"} {scores}')

# ---------- split for GitHub (files must stay under 50 MB to avoid warnings, 100 MB hard limit) ----------
import hashlib
site = os.path.join(repo, 'models', 'asr')
if os.path.islink(site): os.unlink(site)
os.makedirs(site, exist_ok=True)
for f in os.listdir(site):
    if f.startswith('model.int8.onnx.part'): os.remove(os.path.join(site, f))
PART = 45 * 2**20
data = open(q8, 'rb').read()
parts = []
for i in range(0, len(data), PART):
    name = f'model.int8.onnx.part{len(parts):02d}'
    open(os.path.join(site, name), 'wb').write(data[i:i + PART]); parts.append(name)
json.dump({'model': 'BlackfireAI/nepali-asr-xlsr-300m', 'license': 'CC BY-NC-SA 4.0', 'size': len(data),
           'sha256': hashlib.sha256(data).hexdigest(), 'parts': parts}, open(os.path.join(site, 'manifest.json'), 'w'), indent=1)
for f in ('vocab.json', 'LICENSE'): shutil.copy(os.path.join(src, f), os.path.join(site, f))
print('split into', len(parts), 'parts in', site)
