# Gundam Wing Assault — CP177: Original movie startup + complete score binding audit

## Progress and scope

CP177 continues the CP175/176 source-indexed runtime without introducing any competing movement, AI, combat, music, or graphics engine. It executes recovered `MovieScript 1` startup callbacks (rather than the temporary bootstrap stubs in earlier isolated tests), dispatches the original LoadingLoop and Showall frame scripts, executes the original INTERNAL score script `go(47)` at frame 11, and supports actual `Next frame Script` sprite click events. A strict full-bindings test can enter native score frame 89, create **all 90 saved executable sprite behaviors**, then execute the original `LoopOop.exitFrame → startit()` using existing CP86 grid and CP87 AI implementations, explicitly supplied native `random(7)` outcome, and source-confirmed placement rules. It stops at the FIRST source-dependent missing handler, `Grid Script.doyourthing`/native `rollOver()`. This is a deliberate fidelity boundary, not simulated successful gameplay.

**There is no fully playable APK or full Director 7 interpreter in CP177.** Stage effects are recorded, not drawn; original RNG state, Shockwave streaming/Xtras, Director timer, all sprite events, palette and animation playback remain incomplete. No original DCR, source `.ls`, `.lasm`, CP86/87/168 gameplay implementation, or earlier audio resources were overwritten.

## Critical audit discovery — historical binding defect

The CP70 recovered native sprite assignment table `results56/SPRITE_BEHAVIOR_FRAME_BINDINGS.csv` contains **430 original records: 409 sprite bindings and 21 score-script assignments**. CP177 preserves the exact 24,254-byte source CSV at `historical_reference/cp70_native_binding_witness.csv`, checked against the original CP70 archive. We independently checked **all 409** CP85 sprite bindings against the native CP70 identifiers and cast-library fields.

* **370** are callable saved-Lingo behavior bindings; **39** have no recovered executable Lingo handler and were already correctly marked `dispatch_eligible=false` in CP85.
* **Three** callable bindings had the **wrong `.ls` checksum**: source frame 89, sprites 104/105/106 (guards). CP85 unintentionally associated them with **Internal/BehaviorScript 30.ls** (cast library **1**, a score frame script whose code says `go(47)`), when the actual native score assigns **Scripts/BehaviorScript 30 - GuardBotScript.ls** (cast library **2**, the guard AI behavior). These scripts share member number 30 but are separate Director cast libraries. This bug was not a missing translation — it was a historical script library key collision.
* `source_binding_correction_cp177.js` uses the saved **cast library 2 + member 30** CP70 records to change ONLY these three fingerprints, on a copied in-memory CP85 binding object. The original CP85 JSON, DCR, original Lingo, and CP175 engine source remain byte-for-byte intact. Unknown/mutated binding data FAILS CLOSED; the source witness is in `CP177_GUARD_BINDING_RECOVERY.json`.
* The corrected source map has **all 363 frames**; this is NOT a fixture with frames 114/130 narrowed to weapon-only slots. Full original file identity verification: `CP177_AUDIT_RESULTS.json` and `CP177_FULL_NATIVE_BINDING_AUDIT.json`.

This was discovered by actually attempting the full score frame89 entry; CP175 blocked a checksum mismatch for guard sprite 104. Recovering CP70 source evidence resolved it without ignoring the guard or patching the wrong behavior.

## CP177 original source connections

| Original function/handler | Real recovered effect / CP177 boundary |
|---|---|
| `MovieScript.prepareMovie` | Implements original `isShocked` test for explicit `runMode`. Offline standalone succeeds; missing Shockwave Plugin `tellStreamStatus` Xtra blocks. |
| `MovieScript.startMovie` | Initializes `MovieState = 0` through the actual original runtime callback, not a mock. |
| `LoadingLoop.exitFrame` (score 1) | Original standalone `go(the frame + 1)`. |
| `Showall.exitFrame` (score 2) | Sends 120 recorded `sprite.visible = 1` effects. They are NOT rendered. |
| `Internal/BehaviorScript 30.exitFrame` (score 11) | Source-original `go(47)`; distinct from GuardBotScript 30. |
| `Next frame Script` (sprite 9, etc.) | Source-confirmed `mouseUp → go(the frame + 1)`; native cursor and sound requests journaled. |
| Grid score 89 six `new` callbacks | Creates all 90 initial Grid/Gundam/Bot/Guard/earth/station behaviors from unfiltered original sprite bindings. Only ORIGINAL INITIAL `MovieState=0` semantics are supported. |
| `LoopOop.exitFrame` (score 89) | Calls source `startit()` once when `MovieState=0`, attempts source `sendAllSprites(#doyourthing)`, then `go(the frame)` if all handlers are present. Original `rollOver` stage interaction is unimplemented and intentionally blocks. |
| `MovieScript.startit` | Copies recovered original roster, armor, hex neighbors, 7 strategy tables; calculates all 16 `FindGrid` matches from real score frame89 positions and threshold `<15`; cross-verifies against **existing CP86 `Grid86`**; calls **existing CP87 `SourceAI87.chooseStrategy`** with an explicitly supplied `random(7)` draw (not invented RNG); sets original `MovieState`, `gTurn`, and cycle globals. Records native stage member/loc/visible effects without applying them. |
| `MovieScript.stopMovie` | Blocked: original external `Strobes` cast erase behavior not simulated. |

The original source has only **38** recovered `.ls` scripts and **118** decompiled handler names; that is not the entire Adobe Director runtime. This checkpoint is about reconnecting recovered functionality and reporting gaps. No fake `startit`, predicted AI RNG, magic timers, or unverified high-fidelity bitmaps were substituted.

## What the real full-score tests demonstrate

* Start from genuine score frame **1** with the CP177 source ports — **no invented movie initialization callback**. Navigate standalone LoadingLoop frame1 -> source Showall frame2 -> the original internal frame11 score handler -> **47**, then original sprite 9 `Next frame Script.mouseUp` from 48 -> 49.
* A separate **explicitly labeled research jump** to `GridPlay` frame89 tests original score initialization of 90 active behavior instances, and original `LoopOop → startit`. This shortcut is NOT claimed to be a natural path from the menus to gameplay.
* The 16 source `FindGrid` matches equal the existing CP86 source model, and original seven AI strategies reuse CP87. A missing `random(7)` input stops **before** any `startit` state mutation; there is no fabricated Director random seed.
* At frame89, native grid `doyourthing` needs original `rollOver(sprt)` dispatch; CP177 stops there with a clear handler ID and frame rather than announcing a playable battlefield.
* The original `sprite.visible/locZ/member`, `cursor`, and sound commands are **recorded but not applied** to the stage or Android audio. A green source regression is not visual fidelity certification.

## Independent historical-resource audit

The source report `CP177_AUDIT_RESULTS.json` inventories and CRC-tests accessible historical archives: V8.21/CP40 Android, CP70 bytecode/source binding evidence, CP75 palette/ink recovery, CP93 full original research, and CP93 Android Studio source. The existing historical V8.21 smoke test is rerun. Original CP94/CP95 signed APK build **reports** are included; their compiled APKs are not included or represented as present. CP101 prior music-loop findings remain in the archive. Original Windows ScummVM diagnostics and frame trace evidence remain in their inherited folders. The 87 original BITD assets, score sprite data, transparency/film-loop research, and original PCM audio resources remain preserved in the project; proper RGB and sprite-stage rendering is still unfinished.

## Verification and Android build status

- `python tools/audit_cp177_complete.py` **passes**, verifying entire inherited CP176 tree, original DCR SHA, 38 source `.ls` and 38 `.lasm`, native CP70 bindings (409), saved score (363), historical zip CRCs, and executing **17 inherited/new regression commands**.
- `node tests/verify_cp177_startup.js` passes **15** behavior tests against original-source frame data, strict initialization, native library-2 correction, true CP86 grid and CP87 AI reuse, and fail-closed limits.
- `node tests/verify_cp177_dom.js` passes actual CP177 application UI-handler simulation, exercising original movie boot and research jump; it is NOT a physical WebView or Razr Fold test.
- All previous CP167–CP176 regression suites, historical V8.21 smoke and preserved DOM tests remain green.
- `python android_studio/build93.py` reports Java available, **Gradle unavailable** and **Android SDK platform 35 unavailable**. Thus **no new APK was built**. Previously signed APKs were produced under an older, different launcher; recycling its `classes.dex` is not native compilation of CP177 and should not be presented as such.

## Next blockers in strict priority order

1. Implement the exact original `GridScript.doyourthing` `rollOver()` and per-sprite event/position behavior, using original CP70 native source and a source-validated event/cast stage adapter; support `GundamScript/BotScript` idle/MOVEIT, guard and `showPossible()` without guessing. This will enable the source-driven `LoopOop` frame89 to complete its event handler and hold frame instead of halting.
2. Audit and port original menu button routing and score frame-script persistence/nested `go` behavior across the complete 363-frame timeline, so **frame1 to frame89 works without the explicitly labeled research jump**.
3. Integrate prior CP75 palette/ink layers and CP93 source compositor with the mutable stage effect bridge; only then validate native visual timing and attack animations. Reuse earlier CP89/90/101 audio, not a competing player.
4. Restore reproducible Android SDK 35/Gradle; compile the existing modern CP93 Java shell with new source modules, then install/test actual Razr Fold. Verify uninterrupted player move → bot → battle → result → grid continuation, two rounds, and no double audio or damage.

**The CP177 UI is a diagnostics panel, not a playable game or Director 7 reimplementation.** It is intentionally opt-in, with source evidence and blocking trace visible.

## Reproduce

```
python tools/recover_cp177_guard_binding.py
node tests/verify_cp177_startup.js
node tests/verify_cp177_dom.js
python tools/audit_cp177_complete.py
python android_studio/build93.py
```

The portable native-binding CSV is inside this package; the external CP70 archive is additionally cross-checked when present. Each source file's recovered SHA remains in the unchanged CP175 catalog.
