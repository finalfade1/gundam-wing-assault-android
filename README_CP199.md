# Gundam Wing Assault — CP199 Media Source-Integration Checkpoint

Date: 2026-10-22. **This is a research-source checkpoint, NOT a certified 1:1 port and NOT a newly compiled Android APK.** CP191 gameplay, CP197 input barrier, CP198 sprite/film geometry and all original assets are preserved.

## Work done

### 1. 8-bit color-index palette and ink
- The CP84 `assets/mNNN.png` images for 8-bit BITD source cast members contain **original numeric pixel indices**, not authentic RGB. Reconverted **79 native indexed bitmaps** from those values using a candidate 256-color Mac/web-safe palette. `tools/generate_candidate_palette199.py` produces these repeatably in `assets/palette199`. It uses the classic Director-system palette ordering reported by ScummVM's public `graphics-data.h`: first 215 web-safe colors, separate R/G/B + gray ramps, black at palette index 255. The **Director 7 -8 Web216 256-entry tail and exact remapping are not certified**. The packed RGB candidate is visibly different from merely treating an index such as 255 as white grayscale (the classic Mac palette index 255 is black). System -1 and palette persistence after scores without an explicit command are not native certified.
- Added `wing_palette_ink199.js` to consume the exact original Score palette command (-8 frames 1–314, -1 at 348, no explicit command on 315–347 and 349–363). Current render stage logs the command at each active score frame; the color candidate does **not** constitute an exact Macromedia color-engine reproduction.
- Original source-derived mask candidates `mNNN_mt255.png`, `mNNN_bt255.png` (or `mtw`/`btw` for 32-bit source images) now determine alpha when the score ink is 8 `Matte` or 36 `Background Transparent`. The renderer composes a separately colored source with a mask using `destination-in`, keyed by *member + ink + source model*. Different ink modes never incorrectly share a mask. Choosing native key 255 for indexed bitmaps is still an **untested compatibility hypothesis**; original matte flood-fill semantics, background color, ink 2 `Reverse`, exact blend and director stage clipping need device/native evidence.
- Still deliberately skips the source Stars layer where CP198 already paints the calibrated battlefield; complete full-stage indexed compositor migration is unfinished. The old V8.21 introductory frontend also remains, not a newly authenticated original Score startup.

### 2. Original SWF timing
- Independently parsed the **five original** SWF files, recording both the declared frame count and actual physical `ShowFrame` records. `kaboom.swf` has **25 actual frames at 12 fps**. `s1.swf` and `s2.swf` have **1 frame at 12 fps**; `BanDai.swf` has **1 at 15 fps**. `LaserBeam.swf` declares 2 but has only **1 actual ShowFrame**, so animation beyond the physical frame is NOT fabricated.
- Added `wing_flash_timeline199.js`; the 25 already recovered `kaboom_NN.png` frames now play at the **SWF's own 12 fps** relative to the Xtra's first presentation, rather than from a global 100 ms counter. The timeline resets when a Flash cast is removed/reintroduced.
- Original native Flash Asset Xtra scaleMode, automatic loop flag, s1/s2 clipping and Stage picture palette transformations are **not yet recovered**. CP198 calibrated strobe backgrounds remain flagged fallbacks.

### 3. Original audio-channel routing and event order
- New `WingSound199` respects original Lingo `puppetSound(channel, cast)` channel numbering: **channel 2 for source clicks, 3 for HexRoll, 4 for BotMove**, with a compatibility soundtrack on **channel 1** (the source's frame-70 `SoundOut` references channel 1). CP194 routed original channel-2 sounds to channel 1 to avoid interrupting its incorrectly chosen soundtrack channel; that behavior has been eliminated.
- Authored effects from `game.field.stage.requestedSound`, `game.ports176.effects`, `game.continue186.effects` are consumed once in journal order. Source click and UI fallback click no longer play twice in the same event update. Exact samples remain the **11 original mono 22.05 kHz PCM** sounds.
- The scene-start music remains an explicitly **uncertified compatibility cue**, **not evidence of native Director score channel timing**. `SoundOut.fadeOut(1,100)`, `soundBusy()`, sound channel mix/fade semantics and after-resume cue order need original-runtime measurement.
- `WingEventClock199` records ordered original-controller source events (`before frame`, `after frame`, status) independently of redraw/Flash animation frames, preserving CP198 pause freeze. It continues using CP198's 12Hz **research compatibility rate**; this is **not** Director 7's recovered tempo or exact nested-go behavior.

## Tests

From the full checkpoint root, run `python audit199.py`. It checks original `.dir/.dcr` SHA256, creates a disposable copy with **original CP198 Java/Gradle launcher bytes** to rerun CP198's 165 inherited and 6 additional checks, then runs CP199 candidate palette, all-five-SWF-header, source-event/audio/ink and production-page fake-DOM tests. No mock test is evidence of WebView graphics/audio parity.

## Hard blockers

1. Authenticate Director 7 Web216 and System Mac full palette mapping (including cast -7 to score -8 remap), index-key decision, sprite Matte flood-fill, Reverse ink, blend/trails and dynamic `Strobes` stage picture.
2. Validate the original Flash Asset Xtra scaleMode, clipping, film loop clock, and whether the recovered 25-frame SWF loops or stops in each scene.
3. Recover or measure Director's Score tempo and nested `go` completion. Implement literal frame-script sound fade/channel/busy semantics. In particular do NOT infer Director 7 fps from the SWF header's fps.
4. Full title-to-second-battle-to-ending capture on a real Android WebView/Razr Fold, synchronized against original `68502.mkv`. Existing browser automation in this environment fails navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`, both local file and localhost. No 1:1 visual acceptance result is asserted.

## Actual game launcher

`android_studio/app/src/main/assets/game_cp199.html` loads the CP199 stage/media and retained original CP191/197 engine. `MainActivity.java` targets that page; `app/build.gradle` is version 199. Native SDK compilation and device-installation have **not** been run. No APK is claimed.
