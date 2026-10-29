# Gundam Wing Assault CP193 — Device presentation repair and frame-114 instrumentation

**Build baseline:** genuine user-built CP192 Android debug APK, source package CP192. **This checkpoint contains actual source changes, not an APK**; the current environment lacks Android SDK/Gradle. Rebuild using the already-working Android Studio installation.

## What was actually implemented

1. Added `source_color_cp193.js`: an *additive* presentation adapter on the existing CP84 score compositor, keyed by the original Director cast member numbers. It uses **50 recovered colored sprite PNGs from V8.21** (`legacy_color_cp193/mNNN.png`). Those are calibrated historical Android replacements, not palette-exact Director 7 native bitmaps. Their placement still uses the original score geometry; for unmapped members, the original CP84 renderer remains in charge. The underlying original 8-bit indexed bitmaps and original score metadata were not changed.
2. Restored the CP182 source-derived `Strobes` stage-picture captures as backgrounds at original score frames with cast member 140 or 141. Draws CP184 captured RGBA candidate from the existing `stageCast.slots` map, followed by original score sprites. These captures still inherit unverified `#showAll` Flash scaling; don't confuse this with a native verified Director screenshot.
3. Added `source_audio_cp193.js` using the existing CP90 `SoundBank90` and original 11 Macintosh PCM sounds. The **intro** sample plays after the initial user Start tap, while **`gundam_fight_loop`** starts once on first entry to source battle frames 90–149, loops in a single WebAudio buffer source, and stops on return to frame 89. Explicit mute and app background stop the sound, avoiding doubled loops when the phone folds or unfurls. Exact source Lingo sound scheduling is unverified.
4. Updated source game entry page `game_cp193.html` to display restored color artwork, integrate audio by default after the Start gesture, and move research logs behind a collapsible diagnostics area. Preserved the original game controller and its research-compatibility consent, source-derived damage, AI, events, and state.
5. Upgraded error reporting in `source_game_cp193_ui.js`: includes `runtime.halted.kind`, `.id`, `.name`, `.error` full stack, last 90 runtime events, application error buffer, audio status and presentation provenance in Android's existing **Save document** diagnostic JSON export. A `SOURCE_HANDLER_THROW` also shows the stack in the visible error panel.
6. Android launcher now opens `game_cp193.html` and version code is 193; all old CP192 code remains in the project for comparisons.

## Frame-114 status — precise honesty

The real Razr Fold screen capture from CP192 establishes a `SOURCE_HANDLER_THROW` at frame 114 after weapon input, but contains **no actual failing handler ID or JS exception text**. Existing CP192 exported traces omitted `runtime.halted.error` and `.name`. We tested 27 deterministic source-driven weapon-path combinations against all three authored weapons with no exception, as well as inherited battle and grid regressions; **this does not reproduce or establish the reason for the phone-only failure**.

Thus **CP193 does not claim to have fixed the frame-114 crash on the phone**. It now exposes the original exception stack and preserves a device-reproducible full trace. Once the user builds CP193, repeats the one weapon click and saves the trace, the exact handler and source line can be repaired without adding fake fallbacks. Falsely marking the crash fixed without that evidence would repeat the CP192 mistake.

## Independent checks

Run `PYTHONDONTWRITEBYTECODE=1 python audit193.py` from the full archive. The local audit covers 61 commands, including recovered-source paths, new color/audio tests, a DOM shell test, and 27 deterministic weapon branch combinations. All 61 passed in the authoring environment. The original `.dir` and `.dcr` SHA-256 values and all 38 Lingo scripts are preserved.

Among CP192 manifest entries, only `android_studio/app/build.gradle` and `android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java` are intentionally changed. **One stale CP192 manifest item references `tools/__pycache__/render_original_flash.cpython-313.pyc`, which was absent from the CP192 ZIP.** This non-source interpreter cache is not required for builds and was omitted; it is not evidence of lost original game content.

No new APK was compiled here; no Razr Fold graphics/audio or crash resolution has yet been confirmed. Original palette remapping -7 Metallic → -8 Web216, exact Director 7 native sprites/blending, event cadence, and neutralized initiator remain open issues.

## How to build and test

1. Extract `Gundam_Wing_CP193_AndroidStudio_Project.zip` on the same Windows computer where CP192 compiled successfully.
2. Open the extracted `android_studio` folder in Android Studio. Let Gradle synchronize, then **Build → Build APK(s)**.
3. Install `android_studio/app/build/outputs/apk/debug/app-debug.apk` on your Razr Fold; the unchanged application ID should update your CP192 debug build if the signing key matches.
4. Tap **Start source gameplay**. Confirm that colored artwork loads and the original intro/encounter PCM is audible.
5. Reach frame 114 and choose a weapon. If it halts, open **Export trace (Android Save dialog)** and upload the saved JSON. Its `sourceRuntimeHalt` and `sourceRuntimeLastLog` now expose the exact failing handler and stack.

**Do not release this as complete or fully faithful until it passes device testing and the frame-114 failure is actually reproduced/fixed.**
