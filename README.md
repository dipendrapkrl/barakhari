# नेपाली बाह्रखरी · Nepali Barakhari Lab

A simple, free web page that teaches Nepali letters (वर्णमाला) and the barakhari (बाह्रखरी) to children. It works in any modern browser on phones, tablets, computers and TV browsers.

**Live page:** https://dipendrapkrl.github.io/barakhari/

## Features

### Tabs
- **अक्षर · Letters:** all vowels and consonants, each with a picture word. Tap a letter to hear it and then its example word.
- **बाह्रखरी · Barakhari:**
  - *Build a letter:* pick a consonant, then a vowel sign, and see the combined letter (for example क + ि = कि).
  - *Pick a consonant:* all 12 vowel signs for one consonant. Tap any form to hear it.
  - *Full chart:* every consonant with every vowel sign in one table. Tap any box to hear it. Press and hold a box to hide the rest and see how it is made (consonant + vowel = letter); lift the finger to bring the chart back.
- **शब्द · Build Words:** put the syllables of a word in order using puzzle tiles. Each word has a picture.
- **🎤 Say the Letter:** the child says the letter out loud and the page checks it, using the browser's own speech recognition (Chrome, Edge or Safari, with the microphone allowed). Matching is tolerant of small differences.
- **✨ अक्षर खेल · Letter Quiz:** listen to the sound and pick the matching letter. The sound repeats every 2 seconds until answered. Optional side mode shows which child's turn it is.
- **✍️ स्वतन्त्र लेखन · Free Writing:** a barakhari chart (5 columns wide, sticky headings) plus a writing box. Drag a letter into the box (swipe or use the arrow buttons to move the chart) to build words and sentences. A row of । , ! ? and space helps with punctuation. A letter dropped anywhere in the white box that is not on another letter is added at the end (drop it on a letter to put it before or after that letter). Letters already in the box cannot be dragged (so kids do not move them by accident); tap one to hear it, and use ⌫ Back or 🗑 Clear to remove letters. Sentences can be saved to a list underneath, read again, loaded back to edit, or deleted. Everything is kept on the device.
- **✏️ अक्षर लेख्ने · Trace Letters:** trace each letter with a finger. The child follows numbered strokes and dots in the correct order and direction, with a short vibration on each dot (on phones that support it). *Show me* demonstrates the strokes. One finger only, and palm touches are ignored.
- **🦖 अक्षर छुट्याऊ · Split the Letter:** a runner game like Chrome's offline dinosaur. The consonant runs along; vowels come toward it in random order. Tap to jump (hold the tap for a slightly higher, longer jump) over the wrong vowels and run into the right one to make the letter shown at the top (consonant + ? = letter). Each right one is a star and the next level, and the game gets a little faster. Three lives. Double-tap the game to pause (Easy and Hard) and tap it to continue; it also pauses by itself if you switch away; the game also pauses by itself if you switch away. The wrong vowels can be any of the 13. Both levels share the same long, high jump, small touching area and wide spacing. Easy is slower, asks for ordinary letters and is extra forgiving: a jump that starts a moment late still clears a wrong vowel, and skimming over the right vowel still collects it; Hard is faster, has 4 vowels per round, and some vowels fly (with little wings): jump up to touch the right one, stay low to pass under the wrong ones; and also asks for ऋ, अं, अः and the conjuncts. Best score is kept.
- **🧭 भुलभुलैया · Vowel Maze:** a new maze every round. A little person floats along holding two balloons on long strings, one with the consonant and one with the vowel (they sway as it moves); the game goes full screen while playing (✕ to leave, 🔊 to hear the vowel) and the maze grows to fill the screen from the bottom of the maze. At the top are several letters; only one is the consonant joined with that vowel. Drag a finger anywhere and the person follows it through the corridors, exactly as far as the finger moves, and stops when the finger stops (turns are forgiving: cut a corner and it slides to the nearest opening; walls simply stop it). At a door at the top it waits; keep dragging up about three quarters of a cell further (a green ring fills) to go in, so you never bump into a wrong letter by accident. Tap any letter at the top, or either balloon, to hear its sound; each round starts by saying the consonant and then the vowel. Reaching the right letter makes the two balloons float together and burst, then shows the sum (for example क + ि = कि), reads the letter aloud, gives a star and starts a new maze; a wrong letter costs a heart and sends you back to the start (three hearts). Easy: 5 columns with 3 exits; Hard: 7 columns with 4 exits and harder letters. Best score is kept per player.
- **🎈 बलुन · Balloon Pop:** listen to the letter and pop the balloon that shows it. Wrong taps are allowed and cost no points. A 🌱 Beginner toggle keeps it to plain vowels and consonants; with it off, any letter from the barakhari chart can come up.
- **खेल · Quiz:** listen to a barakhari sound and pick the right written form.
- **संख्या · Numbers:** numbers in four groups: 1–20, 10–100, 100–1000 and 1000–10000. Each card shows Devanagari digits, Arabic digits and the Nepali word.

### Sound
- **Hemkala (girl, the default) and Sagar (boy):** clips made once with Azure's two neural Nepali voices for every letter, barakhari, word and number, so words sound Nepali, not Hindi, on every device. Anything without a clip uses the device's text-to-speech voice (Nepali, or Hindi if the device has none).
- **Author voice:** plays recorded audio of each letter and combination.
- **Sakhiya:** an on-device Nepali text-to-speech voice (needs the internet the first time). Used only when chosen, in every section.
- Compound syllables are spoken in parts with short pauses, so a word can be sounded out.

### Other
- **Stars:** each correct answer earns a ⭐, which is saved on the device.
- **Phone and tablet layouts:** a menu button on phones, and layouts that scale for tablets.
- **TV remote support:** arrow keys move between items, Enter selects, and number keys 1–9 pick quiz options.
- **Dark theme:** the page uses a dark colour scheme.
- **Install as an app:** add it to your home screen from the browser, and it works offline after the first visit.
- **Clear cache:** in the menu, to reset the saved app files if something looks out of date.

## Run it locally

No build step is needed. Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The whole learning page (HTML, CSS and JavaScript in one file) |
| `audio/` | Recorded letters (`01.mp3`–`49.mp3`) and barakhari combinations (`bara/B##-##.mp3`) |
| `audio/neural/` | Nepali AI voice clips and `index.json` (text → file), made by `scripts/neural-voice.mjs` |
| `strokes.html` | Editor for the stroke order of each letter. Draw the strokes in order, then download `strokes.json` |
| `fonts/` | Noto Sans Devanagari, so letters are drawn the same on every device |
| `recorder.html` | Recording page for adding or replacing sounds. It downloads a zip with a `manifest.json` |
| `manifest.json`, `sw.js`, `icons/` | Install-as-app and offline support |

## Adding or replacing recordings

1. Open `recorder.html`, tap a tile to record it, and listen back with **Play**.
2. Download the zip. It contains the recordings and a `manifest.json` listing them.
3. Convert the clips to `audio/` (trimmed, mono MP3) and commit the changes.

Letters without a recording fall back to the device voice.

## Making the Nepali AI voice clips

Needs an Azure Speech service resource (the free tier covers it), Node 18+ and ffmpeg:

```bash
export AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=eastus
node scripts/neural-voice.mjs --sample   # a few clips in both Nepali voices, to compare
node scripts/neural-voice.mjs            # all clips, into audio/neural/female/ and audio/neural/male/
```

Run it again after adding words: existing clips are kept. Words the voice gets wrong can be respelled in `RESPELL` in the script.

## Notes

- The device voice is only a fallback now; its quality depends on the device.
- The page has no sign-in. Progress (stars) is saved only on the device.

## Hold to hear slow and loud
Press and hold any Hear button: the sound plays again slowed to 60% speed, with the pitch unchanged. A normal tap plays it as usual.

## Easy and Hard (Quiz: Easy uses the plain consonants with the ordinary vowel signs, Hard uses only the advanced ones: क्ष त्र ज्ञ and the signs ृ ं ः. Both have 6 choices)
Build Words, Balloon Pop, Catch the Letter, Letter Quiz, Word Ladder, Quiz and Trace Letters each have a speedometer button (green Easy, red Hard) next to Hear. Each page remembers its own level on the device.

## 🧱 अक्षर इँटा · Letter Bricks
A brick-breaker in a round arena. The wall is made of consonant bricks, and the "ball" is a vowel (it is read out when it is chosen). Slide a finger to move the bar, tap to throw the vowel through the gap in the wall; when it hits a consonant the two join, the new sound (e.g. च + उ = चु) is said, and the big letter grows and flies away. Each time the vowel is missed it is replaced by a new random vowel. The bar bends the ball back toward the gap so kids can keep playing. 3 lives, a new faster level when the wall is gone, a star every 8 bricks, best score per player. Easy uses the common vowel signs and consonants; Hard adds ृ ं ः and the joined letters क्ष त्र ज्ञ.

## ✖️ पहाडा · Times Tables (Math)
The menu now has a Math group. Pick a table from 1 to 10; 10 questions follow (each multiplier once, in random order), e.g. "7 × 4 = ?". The answer is typed on big on-screen number keys (no phone keyboard), ⌫ deletes and ✓ submits (it also submits by itself once as many digits as the answer has are typed). A bar runs down for 5 seconds on every question: a right answer given later than that is shown as right but does not score (no star, not counted in the round score). Only a right answer on the first try, within 5 seconds and without looking at the table, scores. A wrong answer gets one more try, then the answer is shown and the next question follows. Right answers give stars and a perfect round gives a bonus star; right and wrong answers count in Progress. 🎯 Practise my mistakes starts a round of up to 10 of the questions this player still gets wrong (from any table; the more mistakes in a question's last 4 tries, the more likely it is picked, and a question stops coming once it is answered right a few times). 📊 My results (on the table-picking screen) shows, per player, how many questions were right and how many were mistakes (today, all time and per table), and a list of the questions that need practice: ❌ wrong, 🔁 right only on the second try, ⏱ too slow, 📖 looked at the table. Every finished round is saved for the player (table, score out of 10, time): the table buttons show the best score for each table and a Recent rounds list sits below them, and a new personal best is announced. 🔊 reads the question in English, 📖 shows the whole table (it hides again for the next question, and a question answered after looking does not score), and १२३ switches between Nepali and ordinary digits.

## 🗣️ शब्द पढ · Read the Word
A word is shown on the screen. The child holds the mic button like a walkie-talkie, reads it aloud and lets go (swipe left or right for the next or the previous word); the browser's speech recognition (Chrome, Edge, Safari, needs internet) listens and the page says ✅ or ❌ (and shows what it heard). The check is by sound, not spelling: the browser often writes a Nepali word the Hindi way (गर for घर, कलाम for कलम, अम्मा for आमा), so what it heard is turned into a sound skeleton (aspirated/voiced pairs, short/long vowels, श ष स, ण न, व ब merge; double letters collapse; English spellings go through the same rules) and accepted when it is close to the word and not closer to a different word of the same level. The English meaning shows under the word, and things you can see (animals, food, objects) also get a big picture next to it; tap the picture or the English meaning to hear it spoken in English, 🔊 plays the word, and Easy/Hard picks short simple words or the harder ones. Right and wrong answers and time count in Progress.

**👂 Listener: On this device (beta).** Instead of the browser's speech recognition, a Nepali speech model runs in the page and nothing is uploaded ([nepali-asr-xlsr-300m](https://huggingface.co/BlackfireAI/nepali-asr-xlsr-300m) by Blackfire A.I., CC BY-NC-SA 4.0, non-commercial). It is about 340 MB, downloaded once when first chosen and kept on the device; the Android app downloads it from the website. It is the default where the browser cannot listen. The word is checked against every other word in the list. `asr-test.html` is an unlinked page for trying it.

## Players
The menu starts with three players (🦖 🦄 🚀). Tap one to switch; the page reloads with that player's own stars, best score, saved sentences and Easy/Hard choices. Player 1 keeps everything saved before players existed. Use ✏️ Rename this player in the menu to change a name. Sound, voice and the open tab are shared. Every time the page is opened or reloaded it first asks "Who is playing?" so kids do not play in the wrong profile.
In the Letter Quiz, Side mode is a two-player game: the left and right sides are two players (Player 1 left and Player 2 right to start; tap a name to change who plays that side). Each question belongs to the side it faces, and a right answer gives that player the star and a point on their side's score.

## Sharing
`index.html` has a page title and description, Open Graph and Twitter tags (so links shown in WhatsApp, Facebook and similar get a title and the picture `og-image.jpg`), and schema.org data. `robots.txt` and `sitemap.xml` are for search engines. If the site moves to a custom domain, change the address in those tags, in `robots.txt` and in `sitemap.xml`.

## Whole-word voice (Sakhiya)

[Sakhiya](https://github.com/NikitHamal/Sakhiya) is an in-browser Nepali text-to-speech by NikitHamal (code MIT; the voice model is under the Sakhiya Preview Model License, which asks for attribution). It is a fourth choice in the voice menu (and the 🎚 Voice button), next to Hemkala, Sagar and the author voice: chosen, it reads letters and whole words everywhere (words that are spelled out syllable by syllable still use Hemkala's clips for each syllable). It is never the default; every section, Free Writing included, reads with whichever voice is chosen. It loads the small `sakhiya-2-lite` model in the background when it is first needed; until it is ready, offline, or if it fails, Hemkala's clips (or syllable-by-syllable reading) are used instead. `tts-test.html` is an unlinked page for trying the models.

## Progress

The menu has **📊 Progress**. For each player it shows the last 7 days, a bar for each of the last 14 days (green = right answers, red = wrong), and for the chosen day a table by tab with right answers, wrong answers, the percentage correct and the time spent. Right and wrong answers are counted in the quiz and game tabs (Letter Quiz, Say the Letter, Balloon Pop, Catch the Letter, Word Ladder, Build Words, Quiz, Trace Letters, Split the Letter, Vowel Maze); every tab also gets its time, counted only while the screen is being touched. Stats are saved per player on the device (`ne-stats`, `ne-stats@p2`, `ne-stats@p3`) for the last 120 days. Switching player now asks for confirmation first.

## Sound bites (Free Writing)

Both the Saved list and the Sound bites list show the newest 5 and a "Show N more" button that expands the rest (and "Show less" folds it again).

Under the saved sentences in Free Writing there is a **🎙 Sound bites** list. A parent presses Record (up to 15 seconds), says a word or sentence, and presses Stop; the recording is added to the list. The child taps ▶ to listen and then writes it in the box above. Tap ▶ (or a name) to pick a recording: a **👂 Listen** button then appears next to Read/Save under the writing pad and plays the picked one again; it is hidden when nothing is picked or when you leave the tab. ✏️ renames, 🗑 deletes (it asks first). Recordings are kept per player in the browser's own storage on that device (IndexedDB `barakhari-sounds`); they are not uploaded anywhere, and clearing the browser's site data removes them. The microphone must be allowed for the site.

