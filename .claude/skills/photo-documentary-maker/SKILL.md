---
name: photo-documentary-maker
description: Make a cinematic photo documentary video end to end (Beginning To Now style): pick a niche, get 10 ideas, fact-checked script, voiceover, free archive photos, colorize, maps, edit and render the MP4.
---

# Photo Documentary Maker

Turns a topic into a finished, upload-ready documentary video in the "Beginning To Now" style: real archive photos that fade from black-and-white into color, slow push-ins, satellite maps with glowing pins, serif date cards on black, white subtitles in a cinematic letterbox bar, and a quiet orchestral score under one calm narrator.

The person using this skill is usually NOT technical. Do every step for them. Ask only the questions listed below, keep messages in simple English, and show progress with the task list.

## The flow (follow in order)

1. **Niche** – ask which kind of documentary (list below).
2. **Length** – ask: 1 minute (Short / teaching demo), 8–12 minutes, or 20+ minutes. Default 1 minute.
3. **10 ideas** – give 10 numbered ideas for that niche. They pick one (or type their own).
4. **Script** – research, fact-check, write. Show it to them. If they already pasted a script, skip steps 1–4 and go straight to step 5 (still fact-check it and tell them about any wrong facts before using it).
5. **Voiceover** – ElevenLabs MCP or Higgsfield MCP, whichever is connected. Confirm the voice with a short sample first.
6. **Timing** – cut the voiceover into sentences with timestamps.
7. **Visuals** – search the web/archives for free-to-use photos for every sentence, log the licences.
8. **Colorize** (optional, AI) – keep originals for the black-and-white → color fade.
9. **Music & sound effects** – licensed only.
10. **Edit & render** – build `timeline.json`, render with the bundled renderer, mix audio.
11. **Check & deliver** – look at frames, check sync and facts, send the MP4 + a credits file for the description.

Set up a task list with these steps at the start. Tell the user in one line what you are doing at each big step; do not narrate every tool call.

### Step 1 – niche menu

Ask with a numbered list (AskUserQuestion only allows 4 options, so write the list in a message and let them reply with a number or their own idea):

1. War & battles (WW1, WW2, Rome vs Carthage, Napoleon, Cold War)
2. Empires & ancient civilizations (Rome, Egypt, Mongols, Ottomans, Aztecs)
3. Ancient humans & prehistory (Neanderthals, first cities, Ice Age)
4. Money, economics & business history (Great Depression, oil, dollar, famous companies)
5. Famous people / biographies (leaders, inventors, explorers)
6. Inventions, science & technology (flight, electricity, the space race)
7. Disasters (Titanic, Chernobyl, Pompeii, the 1918 flu)
8. Countries & cities – "the entire history of …" (Japan, New York, Africa)
9. Exploration & discovery (polar expeditions, Columbus, the Moon)
10. Wildlife & nature history (extinct animals, how a species spread)
11. Space & Earth (Earth's history, planets — NASA images are public domain)
12. Mysteries & historical crime (lost civilizations, famous heists)
13. Religion & mythology (handle respectfully, no claims about which belief is true)

### Step 3 – 10 ideas rules

- Format each idea as a title the channel would use: "The ENTIRE History of …", "How … Became …", "Why … Collapsed", "… Explained in 10 Minutes". Short (under 60 characters), curiosity-driven, no clickbait lies.
- Mix famous topics with less-covered ones. If the user says a competitor already did a topic, avoid it.
- Prefer topics that have lots of public-domain photos (roughly 1850–1960, US government, NASA, Library of Congress, pre-1929 works) — the style depends on real images. For ancient topics, plan on maps, museum photos of artifacts (often CC BY-SA), paintings and engravings.
- One line under each idea saying why it works.

### Step 4 – script rules

- **Fact-check every claim** with web searches before writing it (dates, numbers, names, quotes). Use ranges and "an estimated …" for disputed numbers. Never invent quotes.
- Simple English, short sentences, present or past tense, calm narrator voice. One idea per sentence — every sentence becomes one picture.
- Write numbers the way the narrator says them: "nineteen fourteen", "six million", "eleven a.m.". (Subtitles later use digits.)
- Open cold: place + time in the first line ("Summer, nineteen fourteen."). No "like and subscribe" line, no intro chatter.
- Length guide: about 140–150 spoken words per minute. 1 minute ≈ 125–140 words.
- End with a quiet, factual closing line (cost, legacy) — not a moral lecture.
- Under the script, list picture notes: what image or map each sentence needs.
- Show the script to the user and wait for an OK if they are present (or proceed and say so if they asked you to just do it).

### Step 5 – voiceover

Use whichever is connected (check with ToolSearch for `ElevenLabs` / `Higgsfield`):

- **ElevenLabs**: `creative_list_voices` → pick a deep, calm, older documentary voice (or the one the user names) → `creative_generate_speech`. Never repeat a call to "retry" (it charges again).
- **Higgsfield**: `list_voices` → `generate_audio` with `model: "seed_audio"`, `voice_type: "preset"`, `voice_id`. Calm male narrator presets that work well: "Harrison", "Alistair", "Arthur". Then `jobs_wait`, then download the result URL with curl.
- First generate ONE short sample line and let the user hear/approve the voice (unless they already chose). For long scripts, generate in batches of ~1 minute with the exact same voice and settings.
- If the 1-minute version comes out a bit long, speed it up slightly: `ffmpeg -i vo.wav -af atempo=1.08 vo_fast.wav` (keep between 1.0 and 1.1).

### Step 6 – timing

```
ffmpeg -i audio/vo.wav -af silencedetect=noise=-35dB:d=0.12 -f null - 2>&1 | grep -o 'silence_\(start\|end\): [0-9.]*' | paste - - 
```
Map the pauses to the script sentences (longer pauses = sentence ends, short ones = commas). Write the table: sentence → start → end. Add a 2-second intro (black + wind) before the voice: every voice time + 2.0 = video time. Total video = intro + voice + ~4–6 s music tail.

### Step 7 – finding visuals (licences matter)

Project layout (create it): `PROJECT/{img,color,maps,fonts,audio,work,out}`.

Fonts (free, Google Fonts on GitHub — works from the sandbox):
```
cd PROJECT/fonts
curl -sSLo Cinzel.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/cinzel/Cinzel%5Bwght%5D.ttf"
curl -sSLo Montserrat.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf"
curl -sSLo CormorantGaramond.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf"
```
(If the download is blocked, ask the user to attach the three .ttf files from fonts.google.com, or copy any installed serif/sans .ttf to those three file names.)

Map base (NASA, public domain) — equirectangular world map, 3840px thumbnail (sharp enough for maps):
```
python3 -c "import commons_tool as c; print(c.url_for('File:Whole world - land and oceans.jpg', 3840))" > /tmp/u.txt
curl -sS -A 'DocumentarySkill/1.0 (educational documentary research)' -o PROJECT/maps/world.jpg "$(cat /tmp/u.txt)"
```

Where to search (in this order):
1. **Wikimedia Commons** with `commons_tool.py search` (one query at a time). Write queries like the archive would caption them: "Somme 1916 trench", "Bundesarchiv Bild 183 …", "Armistice Day 1918 crowd", "NARA 111-SC …". Use the web search tool too, to find exact Commons file titles.
2. Library of Congress, NASA, US National Archives (public domain) — find titles via web search, then download through Commons if mirrored there.
3. Storyblocks images/video (if the Storyblocks MCP is connected and the user has a plan) for generic shots (fields, ruins, skies).

Licence rules — log every image in `PROJECT/out/CREDITS_and_LICENSES.txt` as you go:
- **Public domain** (pre-1929 publications in the US, US government/NASA/NARA/LoC works, items tagged PD on Commons): free to use.
- **CC BY / CC BY-SA** (e.g. Bundesarchiv photos "CC BY-SA 3.0 de"): allowed for monetized YouTube, but the credit line MUST go in the description. CC BY-SA also means the edited/colorized version is shared under the same licence.
- **Avoid**: Imperial War Museum's own downloads (non-commercial licence — Commons copies that are tagged public domain are fine), getty/alamy/news-agency photos, anything "all rights reserved", famous photos still under copyright (e.g. Khaldei's Reichstag flag), images from other YouTubers' videos.
- Check what a photo really shows. Many famous photos are misidentified (e.g. the "Princip arrest" photo shows a different man). If unsure, use a safer photo.
- Prefer images at least 1280px wide. Portraits can be smaller (they are shown framed).

Download with the helper (`name|File:Title.jpg` per line):
```
python3 commons_tool.py get PROJECT list.txt
```
Then make a contact sheet with PIL and LOOK at it (Read the image) before using anything: check content, watermarks (crop them out with `crop`), scan cards (crop to the photo), text that must not show.

Coverage target: one image per sentence, 0.8–4 s per shot; fast sequences (1 s each) for lists like "Tanks. Aircraft. Poison gas."

### Step 8 – colorizing (optional but part of the look)

- Higgsfield: upload with `media_upload` (curl PUT), `media_confirm`, then `generate_image_batch` with `model: "flux_3_image"`, `resolution: "1.5k"`, `aspect_ratio: "auto"`, the photo as `image_references`, and a prompt like: "Colorize this black and white historical photograph only. Keep every person, face, pose, composition and grain exactly identical. Realistic muted period colors: … Subtle believable documentary colorization, no added objects." Name the real colors (uniform colors, buildings, sky).
- Submit at most 4 at a time (more gets rate-limited), poll with `jobs_wait`, download PNGs into `PROJECT/color/<same name>.png`.
- Some war photos (Nazi-era, weapons, crowds) get blocked as "nsfw" by the model. Do NOT try to get around it — just keep that photo black-and-white (set `bw2c: null`). Mixing B/W and color is normal in this style.
- Keep spend low: 1.5k resolution, one generation per photo, never more than 90 credits for a single generation.
- ElevenLabs alternative: `creative_edit_image` with the uploaded photo as reference.
- Colorizing real photos does NOT need YouTube's "altered or synthetic content" label. Fully AI-generated realistic scenes of real events DO — avoid them in this style.

### Step 9 – music & sound effects

- Storyblocks MCP (if connected): `search_audio` (music: required_keywords "cinematic" or "orchestral", moods sad/serious/dark, no vocals, ≥ video length) and SFX (wind, deep hit, clock ticking, distant explosions, crowd cheering). Download with `get_download_url` only for the items you will use (each call is a licensed download). Save IDs to the credits file.
- No Storyblocks: Higgsfield `generate_audio` with a music model (e.g. `suno_music`, instrumental, "slow somber orchestral documentary score") and `mirelo_text_to_audio` for SFX; or ask the user to attach a licensed track. Never use copyrighted film scores.
- Check where the music track is loud (it may start very quiet): use ffmpeg to measure, and trim the start so the build lands where you want.

### Step 10 – edit & render

Write `PROJECT/timeline.json` (times in seconds of the final video), then:
```
python3 b2n_render.py PROJECT preview 3 9.5 20 41      # stills in PROJECT/work/prev — LOOK at them
python3 b2n_render.py PROJECT                          # full render → PROJECT/out/video_noaudio.mp4 (≈5–8 min per minute of video on 2 CPUs; run in background and poll)
```

timeline.json format:
```json
{
  "duration": 60, "width": 1920, "height": 1080, "fps": 30, "letterbox": true, "subtitles": true,
  "subs": [[2.00, 3.44, "Vienna, 1908."], [3.79, 7.66, "A young man from Austria ..."]],
  "shots": [
    {"t0": 0, "t1": 7.9, "type": "map", "cam0": [14, 50, 60], "cam1": [16.4, 48.2, 18], "fade_in": 1.0,
     "titles": [{"text": "AUSTRIA-HUNGARY  ·  1908", "y": 0.05, "at": 0.8}],
     "pins":  [{"name": "VIENNA", "lon": 16.37, "lat": 48.21, "at": 1.5, "sub": "ACADEMY OF FINE ARTS", "sub_at": 2.5}],
     "glows": [{"lon": 10.5, "lat": 51, "r_deg": 5, "color": [0.85, 0.18, 0.12], "label": "GERMANY", "at": 0.1}],
     "lines": [{"from": [13.4, 52.5], "to": [21.0, 52.2], "at": 0.8, "dur": 0.8, "color": [1, 0.55, 0.45]}]},
    {"t0": 7.9, "t1": 10.2, "type": "photo", "img": "portrait", "fit": true, "crop": [0.06, 0, 0.94, 0.4],
     "z": [1.0, 1.05], "c": [[0.5, 0.5], [0.5, 0.48]], "bw2c": 0.2, "rib": ["NAME", "BORN 1889, AUSTRIA"], "rib_at": 0.9},
    {"t0": 10.2, "t1": 14, "type": "photo", "img": "trench", "z": [1.0, 1.09], "bw2c": 0.3, "parallax": true},
    {"t0": 22, "t1": 24.6, "type": "card", "big": "1 JULY 1916", "cap": "The Battle of the Somme"},
    {"t0": 53, "t1": 60, "type": "card", "big": "70-85 MILLION", "cap": "estimated deaths", "hold": true, "fade_out": [57.8, 59.4]}
  ]
}
```
Field guide:
- `map`: camera `[lon, lat, width_in_degrees]` moves from cam0 to cam1 (zoom in = smaller width). Pins = glowing labelled dots; glows = soft colored regions for countries/alliances (approximate, not exact borders); lines draw on over `dur`. Colors are 0–1 RGB. Use red for one side, blue for the other.
- `photo`: `img` = file name without extension (uses `color/<img>.png` if present, else `img/<img>.jpg`). `crop` = [x0, y0, x1, y1] fractions. `fit: true` for portraits/tall images (framed print on blurred background). `z` = push-in from/to (1.0–1.12). `c` = center from/to (fractions). `bw2c` = second when the B/W→color fade starts (null = stay as-is). `parallax: true` fakes 2.5D depth on landscapes. `rib` = red name ribbon [title, subtitle].
- `card`: black date/era card. Use before a new era or a key date (dip to black + clock tick).
- `subs`: one sentence per card, digits allowed, times from the voice timing (+ intro offset).
- Cut on sentence changes. Every shot touches the next (no gaps).

Audio mix (adjust delays to your timeline):
```
ffmpeg -y -i audio/vo.wav -i audio/music.wav -i audio/sfx_wind.wav -i audio/sfx_hit.wav -i audio/sfx_clock.wav -filter_complex "
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=2000|2000,apad=whole_dur=60[vo];[vo]asplit=2[v1][vsc];
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:60,asetpts=PTS-STARTPTS,afade=t=in:d=2,afade=t=out:st=56:d=4,volume=0.6[m];
[m][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=80:release=600[md];
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:9,afade=t=in:d=1,afade=t=out:st=5:d=4,volume=0.3[w];
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=8900|8900,volume=0.45[h];
[4:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:2.5,afade=t=out:st=2:d=0.5,adelay=22000|22000,volume=0.35[c];
[v1][md][w][h][c]amix=inputs=5:normalize=0:duration=first,atrim=0:60,loudnorm=I=-14:TP=-1.5:LRA=11[out]" -map "[out]" -ar 48000 audio/mix.wav
ffmpeg -y -i out/video_noaudio.mp4 -i audio/mix.wav -c:v libx264 -preset veryfast -crf 21 -c:a aac -b:a 256k -shortest -movflags +faststart out/FINAL.mp4
```
Sound design: wind under the opening, a deep hit on the title/name reveal and on the war-starts moment, clock tick on date cards, distant explosions under battle shots, crowd swell after victory/armistice lines, silence (music only) on tragedy shots. Music sits ~18–22 dB under the voice (the sidechain does it). Final loudness −14 LUFS.

### Step 11 – check & deliver

- Grab 9–12 frames from the final MP4 into a contact sheet and LOOK: wrong photo, cut-off faces, text over faces, watermarks, subtitles in sync, map labels readable.
- Re-read the subtitles against the facts one more time.
- Send the MP4 and `CREDITS_and_LICENSES.txt` with SendUserFile. Tell them: paste the credits into the description; which photos stayed B/W and why; anything approximate (e.g. map regions).
- If the file is large (>150 MB), send a CRF 21–23 version.

## YouTube safety rules (always)

- Educational, neutral, factual tone. Never praise or excuse dictators, extremist groups or atrocities; never use their slogans as titles.
- No graphic images: no corpses, executions, injuries, camp atrocity photos. Show places, documents, maps, memorials instead (e.g. a snowy railway at Auschwitz-Birkenau labelled "today a memorial").
- Hate symbols (swastikas etc.): only where they already appear in real historical photos; crop tight where possible; never zoom in on them, use them as design elements, or put them in thumbnails. Tell the user this may still limit ads on some videos.
- Suicide and death: state facts plainly ("took his own life"), no method details.
- No real-face AI fakes of real people; colorization only.
- If a policy concern means changing the user's content, tell them what you changed and why.

## Bundled scripts

`commons_tool.py` and `b2n_render.py` live in THIS skill folder (next to this file). Run them in place by full path, e.g. `python3 <skill_dir>/b2n_render.py PROJECT`; never retype them. For the map-base snippet use `PYTHONPATH=<skill_dir>`.

Requirements: `pip install --break-system-packages numpy opencv-python-headless pillow` if missing; ffmpeg must be installed.
