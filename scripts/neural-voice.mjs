// Makes the "Nepali AI voice" clips with Azure's two neural Nepali voices (Hemkala, female; Sagar, male).
//
// Every text the page can speak (letters, barakhari, example words, Build Words words and
// their syllables, numbers, short phrases) is read from index.html, sent to Azure once,
// and saved as an MP3 in audio/neural/female/ and audio/neural/male/. audio/neural/index.json
// maps each text to its file name (the same in both folders). Silence around each clip is trimmed
// with ffmpeg. Clips that already exist are skipped, so the script can be run again after adding words.
//
//   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=eastus node scripts/neural-voice.mjs
//   ... node scripts/neural-voice.mjs --sample            # ~20 texts in both voices, to compare (or --sample <folder>)
//   node scripts/neural-voice.mjs --index-only            # rewrite index.json only, no Azure calls
//   ... node scripts/neural-voice.mjs --rpm 18            # at most this many requests a minute (default: no limit)
//   node scripts/neural-voice.mjs --list                  # print the texts only, no Azure calls
//
// Words Azure says wrongly can be respelled in RESPELL below: the file is still saved under
// the original text, so the page finds it.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(name); return i < 0 ? null : (args[i + 1] ?? true); };

// folder name -> Azure voice
const VOICES = { female: 'ne-NP-HemkalaNeural', male: 'ne-NP-SagarNeural' };
const SAMPLE_VOICES = Object.values(VOICES);
const RATE = opt('--rate') || '-10%';          // a little slower, for children
const OUT = join(ROOT, 'audio', 'neural');

// text -> what Azure is actually asked to say (for words it gets wrong)
const RESPELL = {
};

// ---------- read the page's data ----------
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
function arrayLiteral(name){
  const m = html.match(new RegExp(`(?:const|let) ${name} = (\\[[\\s\\S]*?\\n\\]);`));
  if(!m) throw new Error(`could not find ${name} in index.html`);
  return Function(`return ${m[1]}`)();
}
const VOWELS = arrayLiteral('VOWELS');
const CONS = arrayLiteral('CONS');
const MATRAS = arrayLiteral('MATRAS');
// the page keeps only words of up to four syllables with no conjuncts
const WORDS = arrayLiteral('WORDS').filter(w => w.s.length <= 4 && !w.s.some(x => x.includes('्')));
const NUM_GROUPS = arrayLiteral('NUM_GROUPS');

const texts = new Set();
const add = t => { if(t) texts.add(t); };
for(const v of VOWELS){ add(v.ch); add(v.ex); }
for(const c of CONS){ add(c.ch); add(c.ex); }
for(const c of CONS) for(const [m] of MATRAS.slice(1)) add(c.ch + m);
for(const w of WORDS){ add(w.w); add(w.w + ' लेख्नुहोस्'); w.s.forEach(add); }
for(const g of NUM_GROUPS) for(const n of g.items) add(n.w);
['शाबास', 'गलत', 'बायाँ पालो', 'दायाँ पालो'].forEach(add);

const fileFor = t => createHash('sha1').update(t).digest('hex').slice(0, 12) + '.mp3';

function writeIndex(){
  const index = {};
  for(const t of texts) index[t] = fileFor(t);
  writeFileSync(join(OUT, 'index.json'), JSON.stringify({ voices: Object.keys(VOICES), clips: index }));
}
if(args.includes('--index-only')){ writeIndex(); process.exit(0); }
if(args.includes('--list')){ for(const t of texts) console.log(t); console.error(`${texts.size} texts`); process.exit(0); }

// ---------- Azure ----------
const KEY = process.env.AZURE_SPEECH_KEY, REGION = process.env.AZURE_SPEECH_REGION;
if(!KEY || !REGION){ console.error('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.'); process.exit(1); }

// --rpm spaces the requests out, for a resource with a low request limit
const RPM = Number(opt('--rpm')) || 0;
let nextSlot = 0;
async function paced(){
  if(!RPM) return;
  const now = Date.now(), at = Math.max(now, nextSlot);
  nextSlot = at + 60000 / RPM;
  if(at > now) await new Promise(res => setTimeout(res, at - now));
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
async function synth(text, voice){
  // the mstts:silence tags cut most of Azure's padding; trim() removes the rest
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="ne-NP"><voice name="${voice}"><mstts:silence type="Leading-exact" value="50ms"/><mstts:silence type="Tailing-exact" value="50ms"/><prosody rate="${RATE}">${esc(RESPELL[text] || text)}</prosody></voice></speak>`;
  for(let attempt = 1; ; attempt++){
    await paced();
    const r = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'barakhari-tts'
      },
      body: ssml
    });
    if(r.ok) return Buffer.from(await r.arrayBuffer());
    if((r.status === 429 || r.status >= 500) && attempt < 20){
      // too many requests: wait as long as Azure asks (or a growing pause), then try again
      const wait = (Number(r.headers.get('retry-after')) || Math.min(5 * attempt, 60)) * 1000;
      console.error(`Azure ${r.status}, waiting ${wait / 1000} s`);
      await new Promise(res => setTimeout(res, wait));
      continue;
    }
    throw new Error(`Azure ${r.status} for "${text}": ${await r.text()}`);
  }
}

// Azure pads clips with up to ~1.2 s of silence; keep only 40 ms before and 60 ms after the speech
function trim(mp3){
  return execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-af',
    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.06,areverse',
    '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', '-f', 'mp3', 'pipe:1'], { input: mp3, maxBuffer: 1 << 24 });
}

async function run(list, voice, dir){
  mkdirSync(dir, { recursive: true });
  let done = 0, made = 0;
  const queue = [...list];
  const worker = async () => {
    while(queue.length){
      const t = queue.shift();
      const f = join(dir, fileFor(t));
      if(!existsSync(f)){ writeFileSync(f, trim(await synth(t, voice))); made++; }
      if(++done % 50 === 0) console.error(`${voice}: ${done}/${list.length}`);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return made;
}

if(args.includes('--sample')){
  const dir = opt('--sample') === true ? join(tmpdir(), 'neural-sample') : opt('--sample');
  const sample = ['क', 'ख', 'ण', 'व', 'श', 'ष', 'ज्ञ', 'ऐ', 'औ', 'ऋ', 'कि', 'वा', 'सौ', 'कलम', 'घर', 'बाह्र',
    'पन्ध्र', 'सत्तरी', 'शाबास', WORDS[0].w + ' लेख्नुहोस्'];
  const lines = [];
  for(const voice of SAMPLE_VOICES){
    const vdir = join(dir, voice);
    await run(sample, voice, vdir);
    sample.forEach((t, i) => lines.push(`<p>${t} <audio controls preload="none" src="${voice}/${fileFor(t)}"></audio> ${i === 0 ? voice : ''}</p>`));
  }
  writeFileSync(join(dir, 'index.html'), `<!DOCTYPE html><meta charset="utf-8"><title>Voice samples</title>${lines.join('\n')}`);
  console.error(`Samples written to ${dir}/index.html`);
  process.exit(0);
}

try{ execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); }catch(e){ console.error('ffmpeg is needed to trim the clips (brew install ffmpeg).'); process.exit(1); }
for(const [folder, voice] of Object.entries(VOICES)){
  const made = await run([...texts], voice, join(OUT, folder));
  console.error(`${folder} (${voice}): ${texts.size} texts, ${made} new clips`);
}
writeIndex();
