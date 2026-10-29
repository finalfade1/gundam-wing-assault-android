# Gundam Wing Assault — CP180: source-ordered guard reentrancy and real collision-to-combat handoff

**Checkpoint mode:** source-only original Director/Shockwave reconstruction. Original game resources are preserved. **This is NOT a playable Android APK.** No original Director 7 emulator or rendered battle was produced.

## What was done (no duplicate engines or source redumping)

Continued CP179 *in place by subclassing its original battlefield ports*, reusing CP175's registered event dispatcher, CP177's authentic `startit`, the original CP70/CP75/CP84/CP85 evidence, CP86 movement, CP87 AI, CP168 combat and CP170 encounter bridge. The original `.dcr`, 38 recovered `.ls` + `.lasm`, 363-frame score, all CP167–CP179 original JS ports and the existing WebView/Android Studio project are preserved. The only intentionally modified inherited file is `android_studio/app/src/main/assets/index.html`, to append an opt-in, clearly labeled CP180 diagnostic panel. No old code is replaced and no duplicate AI/damage engine is written.

### 1. Exact no-threat `GuardStation` / `ReturnGuards` sequence

Original source:
- `original_lingo/Scripts/MovieScript 1 - Start Script.ls`: `GuardStation` evaluates `ReturnGuards()` in *two separate IF statements*. When the first returns 1 it actually runs a second time, even if the second action is redundant.
- `original_lingo/Scripts/BehaviorScript 30 - GuardBotScript.ls`: `BackToSpot` invokes its own `startmoving` through `sendSprite`.

`director_guard_reentrancy_cp180.js` registers **three recovered handlers**: `MovieScript.GuardStation`, `MovieScript.ReturnGuards`, `GuardBotScript.BackToSpot`, and overrides only the guard `startmoving` adapter plus narrow CP179 hooks. Both `ReturnGuards` calls run through CP175 `movieMessage`, and both original `BackToSpot` -> `startmoving` calls are delivered through CP175 `sendSprite`. Every guard's home is the original source cell: 105→39, 104→30, 106→49, with original priority **105, 104, 106**. The second call reevaluates `FindGrid` using existing CP179 source stage geometry, resets movement state and issues the second original sound request; **no second CP86 motion object or movement tick is created** because both calls are synchronous *before* the next source movement tick. An overlapping action that is not this exact guarded source reentrancy **fails closed**.

**Scope limitation:** only the **no-threat** branch supported by the existing CP87 source-threat candidate evidence is implemented. Original native `GuardGrids`, `protect`, bitmap-aware hit tests and exact runtime event reentrancy against a running Director 7 executable are NOT verified. We preserve these boundaries instead of inferring a full native scheduler from a Node.js unit test.

### 2. Real original-source collision → existing CP170/CP168 combat

New `armCombatBridge(existingCP170)` attaches the **already-implemented** CP170 encounter state machine after CP177 `startit`; it never replaces combat. On a **real CP86 MOVEIT collision** dispatched in the original frame89 source event loop, CP180 validates original `gBattleGun/gBattleBot`, uses the original source turn and strategy cycle, opens the CP170 bridge once, then queues the already-authored `go(the frame + 1)`. This does not calculate or commit damage.

We drove actual existing CP86/CP179 original Gundam and AI moves (original seed 1, explicit manual score-channel clicks) until the native collision of sprite **93 versus 99**. **CP170 opened exactly once** and the CP168 combat session entered its original `WEAPON` phase. Both combatant identities and the native collision snapshot matched. No armor was changed and no duplicate battle or commit occurred.

**First new fidelity boundary discovered:** the original frame89 `LoopOop.exitFrame` executes `sendAllSprites(#doyourthing)` **then** `go(the frame)`. During nested sprite dispatch, the source MOVEIT collision already executes `go(the frame+1)`; the still-running outer score script subsequently requests `go(the frame)`. CP175's conservative *deferred* navigation engine intentionally blocks with `MULTIPLE_CONTROL_TRANSFER_IN_ONE_EVENT`. This is *not proof* that the original game crashes, nor is it acceptable to silently discard the outer `go` or force frame114. The original Director 7 `go`/nested `sendAllSprites` control-flow semantics must be established before source-compliant forward playback.

### 3. Diagnostic panel

The appended CP180 research controls can boot the authentic recovered movie callbacks, perform an **explicitly labeled research jump** from movie startup to original grid score89, arm CP170, create a displaced guard case using one **explicit turn override**, replay original sprite click channels and manually advance event ticks. The UI reports guard nested callbacks, the CP170 native handoff and fidelity blockers. It does not pretend to execute physical touch/pixel hit testing, native RNG, Android audio, original tempo or native Director bitmap rendering.

## Tests and verification

Run these from the extracted package root:

```bash
node tests/verify_cp180_guard_reentrancy.js
node tests/verify_cp180_native_collision_bridge.js
node tests/verify_cp180_dom.js
python tools/audit_cp180.py
```

CP180 verifies the original guard member binding identities, the zero-return path, all three guards returning to their source home cells, priority when two guards are displaced, two complete nested source callbacks for each returning guard, an idempotent source state reset with only one CP86 movement object, a fail-closed arbitrary duplicate startmoving, and source frame89 guard selection. The collision test confirms actual CP86→CP170 handoff once, **without** claiming battle scene playback. The simulated DOM test verifies the new opt-in interface; it is not a Razr Fold device test. The audit script re-runs **all 21 CP179 regression commands plus three new CP180 commands**, independently validates all inherited SHA256 and original game resources, and checks the CP179 filename/layout preservation. Detailed results: `CP180_AUDIT_RESULTS.json`.

## Recommended CP181 (next actual fidelity blocker)

1. **First priority: original Director 7 nested `go` semantics.** Use the existing CP123–CP166 modified ScummVM event traces and original script/bytecode evidence to determine whether nested `go` is synchronous, aborts the caller, overwrites a queued navigation request, or completes frame transition before the outer statement. A modified ScummVM trace alone is not Director 7 proof; compare Director-era primary documentation / executable observations before choosing a policy. Add tests for **LoopOop frame89**, **WeaponSelecterScript frame114**, and **AttackScript frame130**, because all three use `sendAllSprites` followed by `go(the frame)`.
2. Only after that evidence: resume exact original score navigation frame89→90→114, connect the **already-portioned CP176 weapon and stance handlers** and CP168 result to CP173/CP174 return-to-grid. Assert *one* original FindWinner damage calculation and exactly one CP170 commit. Do not invent `go` semantics or battle animation timing.
3. Then connect the existing CP75 palette/ink/film-loop evidence and CP93 compositor, original CP89/90/101 sound, and original menu routing. Keep Android build on hold until verified integration; compile the CP93 modern Java shell with proper SDK/Gradle and test the real Razr Fold when toolchain and device are available.

**Explicitly unfinished:** complete native Director7 scheduler and RNG/tempo, GuardGrids threatened branch, native rollover, complete original score-to-combat navigation, full attacks/results/return/next AI turn, original rendering, audio parity, and any new Android APK.
