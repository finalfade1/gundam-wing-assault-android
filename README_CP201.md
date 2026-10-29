# Gundam Wing Assault — CP201 Original VWSC Timing and Flash Xtra Evidence

**Scope:** CP200 preservation plus native D7 VWSC byte-level decoding and Score-driven sound/tempo integration. **This is not a historical Director 7 runtime certification, device-playtested APK, or definitive Flash Asset Xtra options decoder.**

## Confirmed discovery: movie Score tempo = 20 fps

- The original uncompressed `.dir` still hashes to `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`. Original `VWSC` mmapped resource index 3358 hashes to `4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0` (the exact original hash from CP93).
- Using the D7 288-byte main channel and delta patches (ScummVM `engines/director/frame.cpp` and `score.cpp`), parsed all **363 frames** and cross-checked all **21** saved script-bound frame assignments in `CP175_ORIGINAL_SCORE_ACTION_MAP.json`.
- Accumulated native tempo channel state is **246 with cue 20** for **frames 1–259**, Director 6+ encoding meaning **20 frames/second**. It is **0** for **frames 260–363**, meaning inherited frame rate; no Score wait-for-click (248), sound (254/255), or delay-seconds (247) codes found. The distinction between a value in accumulated state and a new tempo keyframe is maintained; no assertion that every frame contains a new tempo command.
- The original Score authoring tempo is 20 fps (50 ms/frame), **NOT** the former 12 Hz research cadence, and **NOT** the embedded SWFs' independent 12/15 fps frame rates.
- `wing_event_clock201.js` enforces 20 Hz for the existing deterministic CP197 source stepper. `wing_app201.js` starts that clock. It retains CP200's bounded catchup and independent display refresh; this is closer to the authored Score but still **not** full Director 7 event-order parity.

## Confirmed Score sound channel assignments

The native Score D7 sound channels decode from 288-byte main-channel state offsets 192 (sound1) and 144 (sound2). Original cast library 3 and original cast member numbers are preserved. Key ranges:

| Original Score frames | Sound channel 1 | Sound channel 2 |
|---|---|---|
| 3–80 | cast lib 3 member 1 (`gundam_intro`) | none |
| 81–88 | `gundam_intro` | lib 3 member 2 (`screenslide`) |
| 89 | none | none |
| 90–97 | none | lib 3 member 3 (`screenslide_02`) |
| 98–149 | lib 3 member 4 (`gundam_fight_loop`) | none |
| 159–165 | none | lib 3 member 3 |
| 176–180 | lib 3 member **20 (not in the 11 recovered PCM samples)** | none |
| 181–190 | lib 3 member 20 | lib 3 member 20 |
| 191–251 | changes among original members 10, 11, 20, 3 | changes among 20, 10, 3 |
| 259 | none | lib 3 member 1 |
| 267–336 | patterned ending sequence with members 20, 10, 11 | selected original members |
| 339–348 | lib 3 member 3 | none |

Full lossless original frame-by-frame evidence and 29 sound/tempo spans: `reports/CP201_NATIVE_SCORE_TEMPO_SOUND.json`.

`wing_audio201.js` now treats newly entered saved Score frames as sources for two Score audio channels and disables scene-based soundtrack switching. It plays only original recovered members 1–11 on their native numeric channel, and **logs rather than invents** an audio sample for cast member **20**. Original handler-initiated `puppetSound`, click and motion logic remains in the inherited routing. The source sound fade from frame 70 remains 100 legacy ticks = ~1.667 seconds. Playback may still differ from Director because audio *looping*, Lingo volume policies and input/exit event ordering have not been verified. 

## Flash Xtra settings confirmation: raw records, not semantics

All five original Flash `CASt` member `FLSH` settings blocks were independently extracted from the native Director `.dir`: map entries **1321 (326 bytes)**, **1332 (200 bytes)**, **1880 (200 bytes)**, **1941 (200 bytes)**, and **2012 (200 bytes)**. Every original settings byte and SHA-256 is preserved in `reports/CP201_NATIVE_FLSH_FULL_RECORDS.json`. The original `s1` and `s2` blocks at 1941/1880 are **byte-identical**. The prior extracted SWFs retain 25 physical frames at 12fps for `kaboom`, one physical frame each for `s1/s2`, and `LaserBeam` has one physical ShowFrame although it declares two.

**Unconfirmed:** The numerical field/flag mappings for `scaleMode`, loop, Direct-to-Stage, quality, and native viewport rendering remain unverified by any independently validated binary schema or actual Director 7 playback. The raw 200- and 326-byte records alone **do not establish those property names/values**. Any inference from identical blocks is only equivalence between those two members, not a behavioral decoder. No fabricated options were assigned.

Sources for mechanics: ScummVM `engines/director/score.cpp` (D6+ tempo code 246 and 0 inherited, conditional waits); `engines/director/frame.cpp` D7 main channels; Adobe/Macromedia Director MX Lingo Dictionary, `scaleMode` options `#showAll/#exactFit/#noBorder/#noScale`. The available open-source Director interpretation does not constitute a native Macromedia Director 7 measurement.

## Tests and reproduction

1. `python audit201.py` runs `audit200.py` unmodified (which recursively tests all inherited CP167–CP200 logic), validates original `.dir` and `.dcr` hashes, decodes the original VWSC, regenerates all five original FLSH hex records, executes actual Score-audio and 20fps clock tests, boots the production CP201 page in the existing fake-DOM harness, and checks every new JS module's syntax. Results: `reports/CP201_FULL_AUDIT.log`.
2. Source runtime is `android_studio/app/src/main/assets/game_cp201.html`; launcher now requests that HTML, code 201. Android Studio source is provided; no new APK compiled or installed in this session.
3. **Still required for 1:1:** a Director 7 runtime trace on this exact movie, ScummVM adaptation instrumentation for frame callbacks and sound changes, proven Flash Asset Xtra flag map, and side-by-side playback on the Motorola Razr Fold. These are explicit evidence gaps, not bugs that can safely be patched by guessing.
