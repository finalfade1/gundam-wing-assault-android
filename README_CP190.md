# Gundam Wing Assault — CP190 Unified Gameplay Integration

**Baseline:** CP189. **Source mode:** research compatibility, explicitly consented. **Status:** integrated playable first-battle vertical slice, **NOT a complete reproduction of the original game** and **NOT a built or phone-tested APK**.

## Why this checkpoint exists

The earlier 189 checkpoints accumulated excellent recovered original Macromedia Director game resources, Lingo handlers, score geometry, movement/AI, damage, return-to-grid logic, and old Android experiments. Until CP190, the actual Android launcher still opened a wall of CP93–189 independent research buttons, and a genuine gameplay session required test-harness code. This checkpoint *integrates* existing engines with a normal, guided single game screen while preserving the research harness.

## Actual new implementation

* `android_studio/app/src/main/assets/source_game_cp190.js` creates and owns exactly **one** CP181 source-score dispatcher, **one** CP177 movie startup, **one** CP86 grid, **one** CP87 AI, **one** CP168 combat engine, **one** CP170 encounter bridge, and their recovered CP178–189 behavior adapters. It has no second movement, weapon, AI, or damage calculator. The source adapters are installed *when the real collision opens at frame 90*, avoiding an earlier integration error: CP176's constructor explicitly forbids registration before a genuine `bridge.opened` battle.
* `game_cp190.html` and `source_game_cp190_ui.js` form the touch-based primary gameplay page. Consent first; canvas selection and legal hex taps; authored weapon and attack/defend channel inputs; battle results; original frame 165 reentry; source-backed living-unit retreat. HUD, pause, single-event step, trace export, and experimental original PCM click audio. Original score frame sprites draw through **CP84's existing `drawLayer`**; original s1/s2 source Flash pixels are decoded using **CP184** research images. No manually redrawn Gundam sprites are introduced.
* Android `MainActivity.java` now opens `game_cp190.html`; `index.html` remains a linked comprehensive diagnostic dashboard. Android package ID remains `org.finalfade1.wingassault.source` to preserve the CP93 source-lab line, separate from the early V8.21 game. Version code 190; application label explicitly says Research. Existing WebView local-asset/network denylist retained. On backgrounding the unified source UI pauses and silences optional audio.
* `android_studio/build190.py` checks for Gradle and SDK 35, performs a genuine Gradle `assembleDebug` when available, validates the generated APK as ZIP/Dex/manifest, and never writes a placeholder APK.

## Source-integrated observed path

The independent Node integration test `tests/verify_cp190_controller.js` runs the recovered original game resources and original-score dispatcher, using explicitly supplied RNG draws, through:

1. Start movie and GridPlay frame **89**, create 90 source behaviors.
2. Select **Gundam 93**; perform real legal moves **35 → 36 → 37 → 38** with original AI between turns.
3. Player-initiated collision with bot **99** opens CP170 encounter and original battle transition.
4. Choose **LASER** on frame **114**; reach **frame 130**, choose **ATTACK**; original damage applies to combat session once.
5. Follow source results and manual end-fight choice to **frame 165**.
6. Return through original `go("GridPlay")` research branch to **frame 89**, use one guarded CP170 grid commit, rehydrate all 90 original behavior sprites, perform living Gundam source `startmoving` retreat to **hex 37**, restore stationary defender on **hex 38** before original AI dispatch.
7. Assert **no repeat damage commit**, correct next enemy turn and original one-time battle-return plan.

A separate draw exercises the original **LASER/LASER tie** via native recovered frame-126 `Tie Tester` and reaches frame 146, never reusing the wrong non-tie attack handler. Illegal input and failed unverified continuation are expected to fail closed. These are *source-controlled simulations*, not proof of true Macromedia Director 7 parity.

## Fidelity and scope boundaries — DO NOT MISREPRESENT

| Area | Status |
| --- | --- |
| 38 original recovered Lingo files, 363 score frames and original DCR resource | Preserved byte-for-byte |
| First legal player collision, weapon, attack, result, frame165 return and nonlethal retreat | Source runtime integration verified |
| Original lethal branch and defeated-unit movement | No guess; unsupported |
| Repeat encounters / second battle | **Unimplemented**. CP170 is intentionally one-encounter and prevents replay without a verified rearm. The coordinator blocks explicitly. |
| Victory/defeat terminal screens | Not completed in new integrated gameplay controller |
| Original Director 7 `go("GridPlay")` tail semantics, exact `exitFrame` timing | Experimental research compatibility; not certified |
| Original Flash Xtra `scaleMode` | Serialized field not historically identified; `#showAll` research candidate |
| Source media appearance | CP84 recovered bitmap/mask *candidate*, CP184 source SWF *candidate*, not original stage pixel parity |
| Audio | Original CP90 samples and channel manager optional, event scheduling not certified |
| RNG | Explicit JavaScript research draws, not original Director RNG stream |
| Frame cadence | UI sets 85 milliseconds per **source event** solely for evaluation; not Director 7 original tempo |
| Android app build and Razr Fold testing | Not yet performed; SDK/Gradle absent in this container |
| Chromium GUI playback test in container | Attempted, but sandbox browser policy blocked both file:// and localhost navigation; DOM shell and Node gameplay tests used instead |

## Verification

`python tools/audit_cp190.py` verifies CP189 inherited SHA-256 files, all Node fixture tests, source Flash validation, JS syntax, build readiness, original DCR/Scripts preservation. `CP190_AUDIT_RESULTS.json` records actual outcomes and explicit non-certifications. No original CP189 module is overwritten: only the native activity, app manifest, and app version file change among inherited paths.

## Run on PC without Android Studio

From `android_studio/app/src/main/assets`:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/game_cp190.html` on that PC. This is a browser preview of the *same WebView assets*, not a built Android app or historical Director runtime. Check experimental consent. A previous Chromium headless run in the assistant's sandbox was blocked by its browser administrator; that does not indicate a gameplay JS failure but also means we **cannot certify visible playback in Chromium here**.

## Build Android debug APK on Windows

1. Install **Android Studio**, select **Android SDK Platform 35**, and let Android Studio provision **Android Gradle Plugin 8.7.3** and compatible Gradle **8.9**, JDK **17**. Import **`android_studio`** as an existing Gradle project.
2. Select **Build → Build APK(s)** (or, with SDK/Gradle configured: `python build190.py --build` from `android_studio`). Confirm `app/build/outputs/apk/debug/app-debug.apk` is a real APK.
3. Deploy with `adb install -r app-debug.apk`. CP190 package ID is `org.finalfade1.wingassault.source`; V8.21 old app `com.finalfade1.gundam` remains separate. Test on the Razr Fold closed/open, audio on/off, pause/resume, pointer legal-cell selection, encounter screens, and pixel/layout comparisons to `68502.mkv`.
4. Export `Gundam_CP190_Integrated_Source_Trace.json` on any exception and upload the APK and trace for diagnosis; no unsupported source operation is silently skipped.

## Next engineering dependencies, in priority order

1. **CP191 — repeat encounter lifecycle**: source-authorized rearming of CP170 and CP176–189 callbacks without resetting persistent grid/armor/AI or stacking event monkey-patches. Verify at least **three sequential battles** and a terminal victor. Preserve source line provenance of all resets.
2. **CP192 — dead-initiator and terminal `GundamWin`/`BotWin` paths**: determine original Director sprite lifetime and the exact `Back to the grid` post-`go` continuation, then integrate the literal source branch, not a "both alive" shortcut.
3. **CP193 — visuals/audio**: stage journal projection against actual composition (palette, masks, ink, SWFs, timers, proper original sequence-to-clock), compare original video, run Android device loop/touch/fold tests.

**Do not replace this with CP93's old approximated combat to claim faster completion**. Retain source/uncertainty separation until there is strong evidence for the missing Director behavior.
