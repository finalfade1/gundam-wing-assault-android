# Gundam Wing Assault — CP176: Original source callbacks connected to the existing combat engine

**Date: 2026-10-20.** An executable, tested but **not complete** Director-source runtime extension. This is not yet a playable or Director-compatible APK.

## Why this step instead of more fresh code

The user requested a complete historical reuse audit before doing more work. We found the following existing implementations and preserved them:

| Source checkpoint | What it already contains | How CP176 reuses it |
|---|---|---|
| Original DCR / source-reconstruction CP67–75 | 38 original `.ls` sources, compiled `.lasm`, 87 BITD bitmaps, exact 363-frame stage metadata, palette/ink classification, 5 embedded SWF multimedia resources | The complete original source tree and original DCR are SHA-256 verified. The CP75 rendering research report is preserved; no graphics are artificially recolored here. |
| Earlier V8.21 / CP40 | Android WebView/touch/foldable handling, sound, working prototype weapon/stance scenes and animations | Preserved in `historical_reference/v821/`, and its previous source smoke test is run on CP176. It remains separate, to avoid promoting source-informed approximations into certified Director behavior. |
| CP86–CP93 | Source-indexed legal movement/grid, AI, combat calculator, original sprite data, Android Studio project, save/journal, source audio | **Reused as-is**. The prior Java `MainActivity.java` remains available for an Android Studio Gradle build. |
| CP94 / CP95 | Earlier real signed APK packaging via inherited V8.21 DEX, offline WebView research, improved touch/audio playtests | Build and device-diagnostic reports recovered into `historical_reference/apk_evidence`. Actual APK binaries are not included here; they have NOT been installed or re-signed in CP176. Reusing the legacy DEX is not recommended for a production app. |
| CP101 | Signed APK research implementation with 3.56-second original fight music loop, separated weapon → reveal → stance phase, nonduplication protections | Previously unaccounted-for research **documented and preserved**. This original music-loop design should be compared with CP89/CP171 audio and reused at the right fidelity stage; no second audio engine installed in CP176. |
| CP123–CP166 | Windows ScummVM game traces: behavior destruction at frame127, working weapon handler at frame114, original `go` during combat, runtime compatibility fixes | CP175 already captured the native frame-script evidence. CP176 uses the original script/cast assignments rather than attempting further ScummVM hotfixes. |
| CP167–CP174 | Original Lingo data ports, CP168 combat, CP169 event bindings, CP170 grid encounter, CP171 touch, CP172–174 source continuation/AI | **No combat calculator, AI, grid or touch system is rewritten.** CP176 calls CP170/CP169 from the actual new source-handler dispatcher. |
| CP175 | Director original score frames, 20 score-script intervals, original sprite lifetimes and an opt-in bounded event runtime | CP176 registers verified original callbacks onto this exact existing event runtime. |

### Findings worth retaining

1. The project's original 38 Lingo source files include **33 scripts in `Scripts/` and 5 in `Internal/`**. The recovered handler catalog contains **118 declarations**. Original `.dcr` SHA-256: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
2. The source event map already identifies frame **114** WeaponSelecterScript, frame **126** Tie Tester, frame **130** AttackScript, frame **149** LoopNOOop. The prior CP93 research established these assignments; they were not discovered again.
3. **CP101** already implemented more user-friendly animation sequence and seamless original audio loop; preserving its report avoids rediscovering the same audio and UI issues. But its 520ms weapon reveal remains a source-informed duration, not certified native timing.
4. CP94/CP95 were *real signed Android APK research builds* (per retained signed-build reports), but reused the old V8.21 `classes.dex`. The current source project's native Java shell targets SDK 35 and is the better production base.
5. CP75 found native 8-bit source bitmaps and frame palette instructions distinct from cast metadata. Using a single guessed RGB palette would repeat our documented graphics error.
6. The CP175 runtime has **no complete original Director startup, event scheduling or Xtra implementation**. The strict, isolated callback tests use *explicitly labeled harness stubs for movie bootstrap*. These stubs are not silently installed into the shipping gameplay.

## CP176 implementation — concrete, bounded behavior

New `android_studio/app/src/main/assets/director_source_ports_cp176.js` adds 13 genuine, source-inventory-checked callback ports to the CP175 registry:

- **BehaviorScript 15** `new`, `mouseEnter`, `mouseLeave`, `doyourthing`, `mouseDown` (LASER/SWORD/GUN, score frame 114).
- **BehaviorScript 17** the analogous five handlers (ATTACK/DEFEND, score frame 130).
- **ScoreScript 14** `new` (original armor pip visibility requests for score frame 114).
- **ScoreScript 16** `new` (calls CP168's existing `AttackScript.new` only once at score frame 130).
- **ScoreScript 24** `exitFrame` (original tie branch at frame 126; calls CP170's existing CP168/CP85 winner and requests `go("winner")` if weapons match).

Two exact score exit handlers (14 and 11) remain supplied by the **unchanged** CP175 `source_frame_handlers_cp175.js`.

This adapter enforces source-member/frame/behavior identity through CP169. LASER, SWORD, GUN, ATTACK and DEFEND call the **existing CP170/CP169/CP168 handlers** only once and recover their authored `go(the frame + 1)` commands. `go` executes relative to the current CP175 frame, fixing the old stale sourceFrame issue. Real legal CP86 movement is used to create the encounter in tests. All preconditions fail closed before damage or weapon state can be changed; an unknown original random(3) result is never made up.

**All Director `sprite.blend`, cast-text, puppetSound and visual changes are JOURNALED, NOT RENDERED.** A source-operation log is not proof of a visible game. The real CP89 audio system is not replaced or started twice. The CP175 UI receives a read-only module-availability panel, so existing gameplay is unchanged. The actual source-scheduler ↔ renderer/audio synchronization still needs to be engineered.

## Verification (executed)

- `node tests/verify_cp176_live_bridge.js`: **12 test groups passed**, including 9 weapon/random variants, both stance choices, original native grid collision, correct source sprite behavior lifecycles, previously recovered frame script 14/16/24, tie winner and stop-on-missing-random.
- `python tools/audit_cp176_preservation.py`: inherited **682** CP175 files checked: **681 byte-for-byte preserved, one intentionally modified** (`android_studio/app/src/main/assets/index.html`), 0 missing. All original 38 scripts and source DCR hash verified.
- **15/15** relevant legacy regression commands passed, including original V8.21 prototype smoke tests and CP167–CP175 source-runtime tests. The output is `CP176_AUDIT_RESULTS.json`.
- JavaScript syntax checks pass and zipped source/CRC validation is performed during packaging.

## Critical limitations and next priority

1. The tests use an **explicitly scoped authentic score window** (weapon channels 30–32 or stance channels 31–32) because other source handlers on full frame 114/130 are still unported. They also substitute two **labeled mock bootstrap callbacks** for the still-unported original `prepareMovie`/`startMovie`, and supply explicit native `random(3)` outcomes. This is a safe unit/integration test, **not** proof that original Director playback can run unattended.
2. We have **not** reproduced full Director 7 global scheduling, nested go/freeze/thaw, original frame timer and playback tempo, native sprite/cast rendering and palettes, or correct Xtra callbacks. These remain genuine fidelity blockers and must not be bypassed by generic transition timers.
3. The stage effects are data-only, and post-battle score navigation → checked damage commit → return-to-grid → enemy AI remains the CP172–174 opt-in research sequence. **No complete automatic Android battle is claimed.**
4. No new APK was compiled; neither Android SDK platform 35 nor a Gradle wrapper is packaged in the current environment. Earlier signed APKs demonstrate prior packaging strategies but their **compiled binaries** are not present in this CP176 archive. Prefer the modern CP93 native Java source when the build toolchain is available.
5. The colored sprite renderer, source 32-bit palette handling, film-loop timing, original opponent labels, flashing intro artwork and true-foldable on-device performance remain open.

### Resume at CP177

**First:** Resolve original Director 7 movie `prepareMovie`, `startMovie`, and score-frame initialization semantics against the original decompiled source and CP166 trace (do not substitute silent movie-bootstrap callbacks). **Second:** Attach the now-tested CP176 source handlers to the complete original sprite/score runtime, implement/verify remaining required score callbacks `AttackScript.exitFrame/timeit`, `Battle()`, `Tie Tester`, and return-to-grid. **Third:** join the previously decoded CP75 renderer and CP101/CP89 audio without duplicate engines, then compile and physically test a modern Android development APK.

### Commands

```bash
node tests/verify_cp176_live_bridge.js
node tests/verify_cp175_runtime.js
node historical_reference/v821/smoke_v821.cjs
python tools/audit_cp176_preservation.py
```

The full source project remains a separate Android Studio application, not an installed or final APK.
