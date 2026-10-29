# Gundam Wing Assault — CP172: Original-score event scheduler (bounded)

Date: 2026-10-20. CP172 is executable JavaScript integrated into the existing Android Studio WebView source project; it is **not** a complete Director interpreter, an original executable/source recompilation, a device-verified Android build, or a claim of frame-perfect source playback.

## Source provenance and reuse

This checkpoint was implemented on **CP171**, not reconstructed from screenshots. Existing prior files are intact except `android_studio/app/src/main/assets/index.html`, which only includes two new JS modules after CP171. The original DCR SHA-256 is `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`. **38 `.ls` files / 38 `.lasm` files** are unchanged, as are CP84 score (363 authored frames), CP85 sprite-script binding table, CP85 FindWinner, CP86 legal movement, CP168 combat, CP169 original event bindings, CP170 exact-once armor commit, CP171 foldable controls and CP90 shared native PCM audio, and historical V8.21 reference.

Original Lingo source verified: `BehaviorScript 15 - WeaponButtonScript.ls` mouseDown sets original weapon variables and executes `go(the frame + 1)`; `BehaviorScript 17 - AttackButtonScript.ls` invokes `Battle()`; `MovieScript 1 - Start Script.ls` `Battle()` calculates via existing `FindWinner` and calls `go(the frame + 1)`; `BehaviorScript 24 - Tie Tester.ls` routes ties via `go("winner")` in an `exitFrame` handler, but its live native dispatch remains unverified. CP85 records the original weapon bindings at score frames 114–126 and ATTACK/DEFEND bindings at 130–140.

## Implemented

- New `source_director_scheduler_cp172.js` schedules source-backed weapon and attack events over the **same** CP170 bridge; refuses duplicate or out-of-order handler invocations and detects outside mutations from the older research UI.
- Validates score frame, native script membership, cast member and saved handler fingerprint before dispatch. Records beginning/ending sprite spans based on original score; does **not** pretend to execute their `new`, `beginSprite`, `prepareFrame`, `exitFrame` or `endSprite` callbacks.
- Separates *queued* `go` control transfer from *applying* the score-index navigation. Original saved score label `winner` is 146, `weaponselect` 114 and `gridplay` 89. Rejects unsupported targets or source-label changes.
- Fixes a **previously unrecognized data-context error** at the scheduling boundary: CP168's battle record retains its session-start `sourceFrame=114` even for `Battle()` called at actual frame 130. CP172 uses the *executing current frame* for `go(the frame+1)` and records `corrected_runtime_pc` instead of incorrectly returning to frame 115. The original CP168 source and regression tests are not modified.
- Detects original source lifecycle transition at frame 126→127 where three weapon behaviors expire, so the later visible artwork cannot automatically be treated as a clickable control.
- Reuses unchanged CP168/CP85 numerical combat calculator (no duplicate damage logic) and CP170 checked, once-only armor application. Stopping after the grid commit is deliberate: there is still no verified event order for original `go("GridPlay")` continuation, retreat and next enemy turn.
- Adds opt-in CP172 section in the Android research UI. Research score stepping is **explicitly opt-in** and clearly labeled *not historical playback*. Uses existing CP90 audio singleton on user gestures; no second AudioContext or game state machine.

## Two distinct modes

**Strict source mode (default):** Native source weapon mouseDown succeeds and queues/applies its author-specified next-frame navigation, then halts at frame 115 because no full Director event clock/exitFrame implementation has been verified. This is the honest acceptance state.

**Experimental saved-score advance (user must check box):** Steps through saved sequential score frames 115–130 without claiming Director timing or hidden handlers. On frame 130, a source-bound ATTACK/DEFEND click drives the existing source combat outcome, then applies source navigation to frame 131, and allows **explicit** checked armor commit. If the weapon draw ties, the native Tie Tester `exitFrame` callback lacks verified runtime dispatch, so CP172 blocks rather than inventing an automatic outcome. The original CP170 manually callable Tie Tester research handler remains preserved.

**This is not yet an automatic original end-to-end game.** It demonstrates event queue integrity and an integration seam, with visible uncertainty barriers rather than hardcoded gameplay shortcuts.

## Verification (fresh CP172 project)

Executed tests all passed:

```
node tests/verify_cp167.js
node tests/verify_cp168.js    # 702 tests
node tests/verify_cp169.js
node tests/verify_cp170.js    # 19 tests
node tests/verify_cp171.js    # 22 groups
node tests/verify_cp171_dom.js
node tests/verify_cp172.js    # 14 tests, 12 original non-tie weapon/stance paths
node tests/verify_cp172_dom.js   # fake-DOM actual CP172 UI
(cd historical_reference/v821 && node smoke_v821.cjs)
python tools/verify_cp172_preservation.py   # 638 prior hashes, 637 identical, 1 index-only change
```

The actual Chromium `file://` test was attempted and failed with `ERR_BLOCKED_BY_ADMINISTRATOR`, consistent with earlier browser attempts; therefore no genuine-browser pass is claimed. `android_studio/build93.py` detects missing Android SDK Platform 35 and Gradle: no Android APK compiled and no Razr Fold device test.

## Next unclosed blockers (no invented history)

1. **Original Director event dispatch:** recover/validate score-script `exitFrame` / `prepareFrame`, native timing and `go()` freeze and event-resumption order from original movie or reliable runtime trace, including Tie Tester script 24.
2. **Fully automatic navigation:** verify return-from-battle/retreat and enemy-turn behavior before removing the post-commit block, including surviving opponent overlap, exact gTurn/gStratCycle changes and `BattleOver` dispatch.
3. **Graphics:** use earlier CP75–CP93 indexed BITD/ink/palette and actual Flash/film loop assets to calibrate RGB, hit-test and animation compositing. No missing art should be guessed.
4. **Android compile and device:** establish reproducible Gradle/SDK build on Windows or another build host and test screen folding, sound, touch and combat performance on Razr Fold.

## Files to inspect first

- `android_studio/app/src/main/assets/source_director_scheduler_cp172.js` — real scheduler logic.
- `android_studio/app/src/main/assets/source_director_scheduler_cp172_ui.js` — opt-in UI using the existing CP170 instance.
- `tests/verify_cp172.js` / `tests/verify_cp172_dom.js` — source-backed regression.
- `CP172_AUDIT.json` and `CP172_FILE_MANIFEST.json` — evidence and hashes.

This preserves every previous checkpoint and reports exactly what is and isn't proven.
