# Gundam Wing Assault — CP186: Original attack timer, results handlers, and audit of continuation ordering

**Checkpoint date:** 2026-10-21. **Status:** incremental source-based integration, **not** a playable or Adobe Director 7–certified Android build. Complete victory/defeat animation, automatic timeout resumption, grid return, and next AI turn remain open.

## Why this is not duplicate work

The prior native-code reconstruction already contained nearly all game mechanics needed here:

- **CP168** `OriginalCombat168.attackExitFrameStep()` precisely counts script 16's timer and calls the existing `SourceBattle85.resolve` once at tick 21; this remains the **only** damage calculator.
- **CP170** `SourceEncounterBridge170.commit()` already preflights and commits resolved armor exactly once; this is retained unchanged and **not** invoked prematurely by CP186.
- **CP173** `SourceContinuation173` already provides an explicitly research-only `backToGridSourcePlan` and CP86-retreat integration; not replaced, nor silently installed in the CP175 dispatcher.
- **CP175** maps score scripts and source-bound sprite lifetimes; **CP176** weapon and attack button handlers, **CP181** narrowly scoped navigation continuation, **CP184** Flash source-stage research bridge, and **CP185** Continue Fight `new` are reused unchanged.
- Original scripts `BehaviorScript 16 - AttackScript.ls`, `BehaviorScript 19 - Continue Fight script.ls`, and proxy scripts 27/28 plus corresponding `.lasm` remain unmodified and SHA-verified.

New module `android_studio/app/src/main/assets/source_battle_continue_cp186.js` adds only missing source handler ports registered through the same CP175 runtime. The only modified inherited file is the Android Studio `index.html` source-diagnostics panel. No second scheduler, renderer, damage model, AI or music loop was created.

## Source-ordered execution demonstrated

1. A real CP86 grid encounter can reach frame 130 via the original weapon path (inherited CP185).
2. `AttackScript.exitFrame` calls the pre-existing CP168 timer once per **Director source event**. For ticks 1–20, CP176's existing source `doyourthing` handlers execute and the original score repeats frame 130; no armor is changed. These ticks are **not** 20/60ths of a second or a verified clock rate.
3. At tick 21, original `AttackScript.timeit` invokes `MovieScript.Battle()` which issues `go(frame+1)`. Upon returning to `exitFrame`, the script also calls `sendAllSprites(#doyourthing)` and `go(the frame)`. CP181 only models an inner *sprite-origin* transfer; therefore **strict CP186 stops before calling CP168 `FindWinner`** with `CP186_ORIGINAL_ATTACK_TIMEOUT_NAVIGATION_REENTRANCY_UNVERIFIED`. This is deliberate rather than silently discarding source instructions.
4. An **explicit opt-in researchTimeout** path calls CP168's original one-shot timeout resolver, reaches frame 131, and marks that original tail as *not yet verified*; this is not production behavior.
5. With real original ATTACK button input, CP176 resolves combat once. CP186 ports source script 19's `exitFrame` alpha blend journal, hover in/out, click and `BattleOver`, plus original hotspot proxy scripts 27/28. Controlled source tests reach original result-loop frame 149 and use native proxy slot 47 → checkbox slot 51 → original `go(frame+1)` → frame 150. `Checkbox2` and `Checkbox3` choices are checked against the original score/behavior binding; current stage cast/Director hit-testing remains unimplemented.
6. Source `BattleOver` sets the original per-instance `state=1`, `Cycle=0` and `exitFrame` would auto-click after **31 more source exitFrame callbacks**; CP186 does not invent a wall-clock timer or a synthetic click.

## Important newly discovered scheduler defect (must fix next)

The current CP175 `_deliver('exitFrame')` executes a score frame script first. At frame 149 the CP175 `LoopNOOop.exitFrame` immediately queues `go(the frame)`, and CP175 exits before delivering the `Continue Fight script.exitFrame` behavior callback. This suppresses the original `Cycle` progression and makes automatic post-battle choice impossible in the reconstructed scheduler, even with a working source port. CP186 has a deterministic regression proving this limitation. **Do not switch source event ordering globally based only on our own tests.** Validate actual Director 7 or independently supported ScummVM event ordering; ScummVM is not proof of native Macromedia parity. It may require a score/sprite event queue with resumable original messages rather than one early-return shortcut.

Also still missing: CP176 journals `FindWinner`'s `sendSprite(51,#BattleOver)` effects but does **not** dispatch them to the CP175 runtime as original stage messages. Source `BattleOver` can be invoked explicitly in research tests, but its exact synchronous placement within native `FindWinner` must be restored before claiming automatic completion. CP185's current game flow likewise journals visual operations without rendering them. A caller can click the saved score slots manually, but source hit testing, visibility and blend are not certified.

## Security / integrity / verified tests

- All **48 inherited CP185 audit checks** passed, including CP184 SWF source-raster, CP175/CP176 runtime and CP167–CP174 source-combat regressions.
- **10 CP186 integration test groups** passed, including normal active ATTACK, tie branch, the 20 tick boundary, explicit timeout research, result-slot/slot-proxy navigation, source variable changes, unknown bindings, duplicate clicks, and frame149 preemption detection.
- New CP186 DOM audit and both JS syntax checks passed: **52 successful audit commands/checks total** (48 inherited + 2 new test commands + 2 syntax commands). Test groups are not counted as independent CLI commands.
- **850 of 851** files indexed by the published CP185 manifest remain byte-identical, and no indexed file is missing. Only `android_studio/app/src/main/assets/index.html` is intentionally extended. Original DIR, DCR, SWFs, 38 `.ls` and 38 `.lasm`, 363-frame score and 118 handler catalog SHA checks pass.
- CP186 ZIP CRC and SHA manifest verification are performed after packaging.
- Modern Android SDK 35 / Gradle are not installed in this execution environment; no newly compiled Android APK or physical Razr Fold verification is claimed.

## Explicit next milestone — CP187

**First** audit the authoritative ordering of Director 7 `exitFrame` for score scripts and sprite behavior instances, plus freezing and thaw of nested `go()` in `Battle()` and `Continue Fight`. Reuse CP123–CP166 ScummVM traces and CP175/CP181 event scheduler; do not introduce another event pump. Implement a bounded source-backed event queue that actually dispatches both score and sprite callbacks while preserving one-shot source damage and original frame-instance lifetime. Cross-check original script 19 `BattleOver` message dispatch from CP168/CP176 journal, then integrate already-existing CP170 grid commit and CP173 retreat. **Acceptance gate**: a non-synthetic actor battle with exactly one damage update, visible result stage, end-fight click/automatic choice, return to frame89, next turn, and no duplicate audio.

Flash `scaleMode` and native bit-exact Director stage rendering remain explicit visual-fidelity certification blockers. The user goal remains a faithful, playable Android game; source research gates must not be mistaken for that release.

## Reproduction

```bash
cd gundam_cp186
node tests/verify_cp186_runtime.js
node tests/verify_cp186_dom.js
python tools/audit_cp186.py
python android_studio/build93.py   # Prints missing modern APK build toolchain; no APK built
```
