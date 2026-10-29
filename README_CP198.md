# Gundam Wing Assault — CP198 integrated source-stage geometry and film-loop playback checkpoint

Date: October 22, 2026

## What this is (and what it is not)

CP198 continues **the user's authentic Macromedia Director 7 / Shockwave reconstruction** using the existing CP191 combat engine and the CP197 input lifecycle correction. It is a *verified source-code milestone*, not a native Director 7 emulator, not a certified 1:1 Android game, and **not a newly released APK**. The full original assets remain included and unmodified.

This checkpoint intentionally avoids another loosely timed cosmetic or battle-logic reimplementation.

## Specific CP197 faults targeted

1. **Native cast substitution geometry was incorrect.** Earlier score projection used a template score member's dimensions and a centered rectangle even after `BATTLEINIT.new` substituted a different original source cast. E.g. Trowa's *HEAVY ARMS BIG* (cast 38, **234 × 330**, registration **47,137**) replaced the original 229 × 352 cast in score slot 3, but retained the old on-screen center/size. CP198 resolves the changed member and draws against the recovered native registration and dimensions, without recalculating AI, weapon, damage or positioning state.
2. **Recovered film-loop children were drawn in film-local coordinates.** CP195 sampled film frames but did not consistently apply the film parent's position or scale when painting child sprites. CP198 maps `[top,left,bottom,right]` film rectangles into their score parents, advances frame-index in the presentation clock and draws bitmap/Xtra-candidate children by the original child record. **This is a derived transform, not yet measured against historical Director 7 output.** The scoreboard and all original film data remain untouched.
3. **App pause did not pause the event clock.** The CP195 RAF event loop continued to advance its simulated ticks during pause, though callbacks returned `PAUSED`. CP198 pauses both the underlying event count and the visual-film clock, and avoids catch-up after the app resumes.

## How the parts connect

- Original **363 frames / 4,439 score records** remain in `data.js`; native original `.dir` and `.dcr` still have their original hashes.
- The **CP191 source gameplay engine** and **CP197 post-battle input barrier** remain authoritative and unchanged.
- The CP196 `JournalProjection196` supplies source-authored `BATTLEINIT` member changes and original `WeaponInit` visibility. New `ScoreStage198` maps these to native cast geometry instead of template image geometry.
- Film-frame playback reads the **ten original recovered film-loop definitions** (some are single-frame). Palette-dependent full-stage Strobe1/Strobe2 (140/141) deliberately retain a **labeled calibrated-background fallback**; they have not been mistaken for native Director compositing parity.
- CP198 page `game_cp198.html` loads the stage/clock after the preserved CP195/196/197 modules. `wing_app198.js` uses `UnifiedWing197`, not a duplicated engine.
- Native Android Studio launcher now targets `game_cp198.html`, and Gradle versionCode is 198. The original CP197 Java and Gradle files are preserved as `tests/baselines_cp197/` for historical tests.
- **The original compiled CP192 Android host and its legacy HTML alias have NOT been repackaged into an APK at CP198.** Android Studio project source is provided for building with an installed Android SDK.

## Verification results

- `python audit198.py`: **165/165 inherited CP197 checks**, **6/6 new CP198 checks**; source SHA checks preserved.
- `node tests/test_cp198_stage_and_clock.js`: actual CP197 first encounter to frame 114; source BATTLEINIT pilot/Gundam/Mobile Doll selection; source native member bounding box; original film-loop parent-relative child position and time sample; source `WeaponInit` hidden weapons; pause/resume deterministic virtual time.
- `node tests/test_cp198_app_boot.js`: **production HTML** runs in a small fake-DOM test with all real script modules, creates the CP198 stage, renders title, accepts an intro input, and freezes painting during pause. This is **not** actual Chrome or WebView rendering.
- `node tests/verify_cp198_android_page.js`: launcher, script order, authoritative CP197 controller, resource files and native metadata.
- Original preserved resource SHA256: `.dir` `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`; `.dcr` `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- Inherited CP197 test `verify_cp197_android_page.js` previously referred to a hard-coded, **external** `/mnt/data/wing197` workspace. It now checks the byte-identical archived CP197 launcher inside `tests/baselines_cp197`, allowing portable verification. The older CP192 HTML alias was restored to its original CP197 bytes so earlier CP193 regression tests continue to load their intended entry point.
- An attempted headless Chromium screenshot did not complete in this environment. Consequently **no browser screenshot or comparative Director/Android film frame is certified**.

## Unresolved parity blockers (do not misrepresent)

1. **The actual Director 7 color pipeline:** 8-bit source palette commands (`-8` Web216, later `-1` Mac), sprite ink 8/36, transparency masks, clipping and accurate alpha/registration in all cases. CP198 still uses CP40/V8.21 calibrated bitmaps and a reconstructed field background. Title/briefing colors can remain incorrect.
2. **Source-verified Flash Asset Xtra playback:** exact `scaleMode`, orientation, Strobe1/Strobe2 film native color, 5 SWF variants, effect timing/film loops. CP198 samples recovered film records but uses the labeled candidate fallback for palette-sensitive strobes and explosion Xtra.
3. **Native Director event tempo and nested `go` resumption** still lack authentic Director 7 runtime timing traces. CP198's video/film frame tick is an explicit **100 ms compatibility setting**, not historical proof.
4. **Sound orchestration:** recovered 11 native PCM samples are preserved, but the CP194 sound router remains scene-derived instead of a complete native multi-channel, callback-ordered Director mix. Device audio was not tested.
5. **Full game acceptance:** CP198 source tests verify first battle and input handoff but do not demonstrate real-device title → multiple battles → natural win/lose → restart. Correct player/defender weapon transformations and opponent-specific face/header art must be validated against native footage; CP196's Mobile Doll HUD substitution remains a documented visual restoration, not original native proof.
6. **Actual Android validation:** no CP198 APK installed or recorded on the Motorola Razr Fold. A test harness cannot substitute for device evidence.

## Next gated engineering pass

Do not add another manually composited scene or fake gameplay branch. The priority is **actual native color-index/ink-aware Score compositing** applied to saved sprite and film-child layers, with preserved first-person battle-state projection. Only once those precise pixels and temporal changes compare convincingly with the user's original gameplay recording (`68502.mkv`) should another Android playtest APK be delivered. Subsequent gates cover full event/sound scheduling, objective animation, player/opponent weapon orientation and two-battle-through-ending acceptance.

## Where to run

In the full source/evidence archive, run `python audit198.py`. Native source is under `android_studio/`; Android Studio needs the Android SDK to produce a new APK. The entry page is `android_studio/app/src/main/assets/game_cp198.html` and the recovered source (`reference/`, tests, and older checkpoints) remains available. Do not use the CP197 asset-only APK as proof that the new CP198 renderer is installed.
