# Gundam Wing Assault — CP171: preserved source port + native-score touch input

Date: 2026-10-20. **Code implementation and regression checkpoint**, not a claim of original Director execution, final gameplay accuracy, Android APK compilation, or Razr Fold hardware validation.

## Implemented here, rather than promised

- `source_touch_cp171.js` connects the **already-working CP170 encounter** to actual authored 432 × 330 sprite geometry and authored script bindings in CP84/CP85. Frame 114: LASER channel 30 (cast 94), SWORD 31 (cast 95), GUN 32 (cast 96). Frame 130: ATTACK 31 (cast 99) and DEFEND 32 (cast 100). The old V8.21 click-handling and flexible display rules were consulted, but its 496 × 390 screenshot-based coordinates are **not** transplanted.
- `source_touch_cp171_ui.js`: adds a mobile/foldable-aware diagnostic canvas accepting pointer taps and **accessible large (50px) buttons** that invoke the *same verified original handler* through the existing CP170 bridge. Source phases control targets. A tie correctly exposes **no** ATTACK/DEFEND buttons. Explicit checked damage application remains a separate step, avoiding double commits.
- Uses the **existing original-source PCM sound bank** `SourceAudio90_UI.bank` for validated `WeaponButtonScript` and `AttackButtonScript` mouseDown, only after a real user gesture and optional sound enablement. No second audio manager, no new AudioContext, no duplicate music; the existing bank is suspended on `pagehide` following the tested V8.21 lifecycle strategy. Responsive resize only redraws the diagnostic buttons and **does not recreate the game session or sound bank**.
- The existing CP170 interface exports a read-only getter for its bridge so the new UI cannot accidentally spawn a second combat state machine. Previously implemented CP85 damage logic, CP168 translations, CP86 grid, CP169 bindings, CP90 native PCM and all original DCR/score assets remain the live dependencies.

## Historical reuse audit and preservation

`tools/verify_cp171_preservation.py` verifies the CP170 manifest file-by-file and **fails** on any unapproved changes. Exactly two inherited files were intentionally extended: `index.html` and `source_encounter_bridge_cp170_ui.js`. Every other prior source/data file is byte-identical, including all 38 recovered `.ls`, 38 `.lasm`, source DCR, CP85/CP168/CP169 damage and handler code, CP93 score data, source PCM and preserved V8.21 prototype. `CP171_AUDIT.json` contains the verified digest-level inventory.

This consumes existing findings, not the entire unverified Director runtime: previously audited 363 score frames, 4,439 sprite entries, native bitmaps and film-loop studies remain preserved for later accurate rendering, without prematurely copying unverified palette/compositor output into the playable UI.

## Verification executed

- CP167, CP168 (**702** checks), CP169, CP170 (**19** checks) source regression suites: **PASS**.
- CP171 new logic: **22** grouped tests, including complete 15-way weapon/tie/stance matrix, original per-frame target mapping, foldable screen coordinate transformation, negative tests, source damage once, mute/gesture handling: **PASS**.
- CP171 DOM adapter simulation (`verify_cp171_dom.js`): pointer tap, accessible click, source phase transition, once-only armor commit, sound bank identity preserved on resize and stopped on pagehide: **PASS**. This uses a lightweight fake DOM, not the real WebView.
- Preserved CP40/V8.21 original `smoke_v821.cjs`: **PASS**, including its 27-case damage matrix and legacy audio/weapon draw tests.
- A real headless Chromium test was attempted, but the execution environment blocked both `file://` and local `http://127.0.0.1` navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. **No Chromium/device pass is claimed.** `tests/browser_smoke_cp171.py` remains as a runnable follow-up if a browser is available.
- `android_studio/build93.py`: SDK Platform 35 missing, Gradle unavailable; **no APK compiled**.

## Try the source-bound touch UI in Android Studio

1. Import `android_studio/` (see its pre-existing instructions). Build with Android SDK Platform 35/Gradle installed on the development computer.
2. In the research lab, use CP86 to reach an actual opposing-unit encounter. Open CP170 encounter, choosing the **explicit** source turn and `random(3)` outcome. The new CP171 section appears below CP170.
3. Tap LASER/SWORD/GUN in the **original score-sized input diagram** or use the large mobile-friendly buttons. If non-tie, tap ATTACK/DEFEND. If tie, explicitly run Tie Tester. Inspect the result, then manually commit through CP171/CP170. Underlying source combat logic and armor state are shared, not copied.
4. No automatic AI continuation, authentic film-loop playback or finished color solution is claimed. We have **not** recompiled the full 118 original Lingo handlers.

## Next accuracy gates

1. Implement and test faithful Director 7 `go`, `exitFrame`, sprite lifetimes, `BattleOver`, and deterministic scheduling. Only transition when backed by original-source data or captured historical execution. Existing CP135–CP166 traces can be replayed without repeating weeks of Windows diagnostics.
2. Complete native palette/ink/cast resolution and composed animation frame comparisons using earlier CP75–CP93 source audits; keep approximation explicitly flagged.
3. Produce a debug Android APK on a system with the Android SDK, then run on Razr Fold opened/closed; verify no doubled audio and actual touch interactions. User's original game media and all earlier project sources must remain unchanged.

## Re-run

```
node tests/verify_cp167.js
node tests/verify_cp168.js
node tests/verify_cp169.js
node tests/verify_cp170.js
node tests/verify_cp171.js
node tests/verify_cp171_dom.js
(cd historical_reference/v821 && node smoke_v821.cjs)
python tools/verify_cp171_preservation.py
python android_studio/build93.py       # dependency probe; not APK build
```
