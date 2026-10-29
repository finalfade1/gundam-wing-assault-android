# Gundam Wing Assault — CP173: Original-Lingo post-combat continuation (research-gated)

**Date:** 2026-10-20. **Status:** implemented and source-level tested, **not** a claim of native Director 7 execution, complete game, verified gameplay timing, or an Android device run.

## Engineering goal

Build on the **same** CP86 grid, CP168 source-derived combat, CP170 exact-once encounter/armor commit and CP172 score-bound event scheduler, while translating the recovered original game’s post-weapon/post-battle branches. Avoid fake events, reimplemented combat arithmetic, guessed AI and hand-drawn assets.

## Source files used (retained byte-identical)

- `original_lingo/Scripts/BehaviorScript 24 - Tie Tester.ls` — `exitFrame`, matching weapons → Defend, `FindWinner()`, `go("winner")`.
- `original_lingo/Scripts/BehaviorScript 19 - Continue Fight script.ls` — `mouseDown`; original `Checkbox2` = `go("WeaponSelect")`, `Checkbox3` = adjust `gStratCycle`/flip `gTurn`, `go(the frame+1)`.
- `original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls` — original `go("GridPlay")`, conditional retreat via `sendSprite`, next Ozmove and victory conditions.
- `original_lingo/Scripts/BehaviorScript 2 - GundamScript.ls` and `BehaviorScript 3 - BotScript.ls` — original `startmoving` / `MOVEIT` movement and encounter turn state.
- `original_lingo/Scripts/MovieScript 1 - Start Script.ls` — `FindWinner`, `Ozmove`, `startit`, original armor and turn rules.
- Original CP84/85 saved score: 363 frames, 4,439 sprite entries; verified frame 149 channel 50 = `Checkbox2` / channel 51 = `Checkbox3`, both original script member 19.

## Implemented

1. **Fixed an actual CP168 translation duplicate.** Earlier `tieTesterExitFrame()` put `go("winner")` into `finish()` **and** `finish()` appended a second identical `go("winner")`. CP173 eliminates that redundant instruction in the translated code. This is **not a change to any recovered original Lingo**. A test verifies that only one source `go` is emitted.
2. New `source_continuation_cp173.js` derives `SourceContinuation173` from the **existing** CP172 scheduler/CP170 encounter without creating any new AI/grid/combat/audio subsystem.
3. Opt-in manual research invocation of `Tie Tester.exitFrame`; still blocked by default because saved sprite bindings alone do **not** prove its native frame dispatch.
4. Source-index navigation up to frame 149 in explicit **research** mode; logs all unexecuted/unknown callbacks, does not pretend to implement native Director frame timing.
5. Original source-backed `Checkbox2` (fight again) versus `Checkbox3` (end fight) handling using original cast+script lookups. Routes are **not** conflated.
6. Source-derived `Back to Grid` plan and **two-phase fail-closed preflight** against original actor identity, once-committed armor, current turn, original collision hex, original home hex and native `sendSprite` retreat branch.
7. Opt-in actual continuation through **existing** `Grid86.startSourceRetreat` and `Grid86.tick` for the surviving initiator, with the defender’s grid occupancy restored after retreat. Does not fabricate next AI strategy turn.
8. Dead-unit branch avoids an invented retreat. Collision grid index reflects surviving actor. Victory label and Ozmove are logged as source requests, not executed as unverified callbacks.
9. New Android WebView **research controls** in the CP172 lab, not a competing playable game interface. User explicitly must opt in to experimental score and continuation; all other existing controls/audio remain.
10. **SourceTurn bug found:** CP170 research permits externally supplied `sourceTurn` that can contradict `Grid86.turn` after a collision. CP173 **refuses** this disagreement before running research continuation. For a player-initiated collision, `GundamScript.MOVEIT` sets `gTurn=-1` *before* `Checkforbattle()`; for a bot-initiated collision it sets `gTurn=1`. Previously the demo supplied 1 for player-initiated collisions, which would yield an incorrect post-combat retreat turn. CP170 itself remains unchanged for backwards compatibility of its explicitly hypothetical lab.

## What was tested

- New `tests/verify_cp173.js`: **22 assertion groups**, including all **12 non-tie weapon × stance paths**, enemy-initiated retreat, low-armor neutralization (no retreat), genuine original score member 149 bindings, original Tie Tester go parity, source-turn mismatch rejection, exact-once damage and original armor/score immutability. Real existing grid simulator processes all actual `MOVEIT` steps.
- New `tests/verify_cp173_dom.js`: actual CP172 + CP173 UI scripts loaded in a fake DOM; one shared encounter, real UI button transitions through commit/research continuation/real CP86 retreat, with no duplicated audio manager. **This is not a browser or Android WebView test**.
- CP167–CP172 regression tests passed: 702 CP168 calculations, 34 CP169 checks, 19 CP170 checks, 22 CP171 groups, CP172 original-score scheduler tests, plus earlier V8.21 game smoke tests.
- `tools/verify_cp173_preservation.py` validates **all 646 files** inherited from CP172: **644 byte-identical**, **only two intentionally changed** (`index.html` script includes and original CP168 duplicate-go correction). All 38 `.ls`, 38 `.lasm` and the original DCR SHA-256 pass exact preservation checks. No original assets or historic CP93/V8.21 implementations altered.

## Deliberate stop conditions / not yet implemented

- This does **not** recreate original Director 7 `exitFrame` callback order, time-based score clock, exact `go()` continuation/unwind, film-loop playback, or all native message dispatch. The explicit research path **steps saved score index** and executes source handlers where documented; it does **not** prove the original game would dispatch them in that sequence.
- Still missing: native dispatch of Tie Tester, post-combat `go(GridPlay)`/`updateStage()` equivalence, automatic Ozmove and guard/strategy selection after retreat, real completion of Checkbox2 'fight again', win/loss score transitions, exact battle animation, accurate stage color/palette/ink and opponent art, reproducible APK/device test.
- The source continuation deliberately stops **before** pretending to execute AI or an authentic Director scheduler. Existing CP87/88/93 research implementations and earlier V8.21 Android work are preserved, not discarded; importing their approximations into this source-faithful path would need separate parity evidence.

## Reproduce

```sh
node tests/verify_cp173.js
node tests/verify_cp173_dom.js
node tests/verify_cp172.js
node tests/verify_cp172_dom.js
node tests/verify_cp168.js
python tools/verify_cp173_preservation.py
```

If testing the source-driven WebView research controls: create a **real** CP86 collision, open CP170 with the exact `grid.turn` after that collision, attach CP172 with experimental frame stepping enabled and explicitly check CP173 research mode. Weapon source click, CP172 progression and damage commit precede CP173 result screen and guarded source return. **Do not interpret this research sequence as final gameplay.**

**Next engineering gate:** interpret actual native Director score script dispatch and post-combat go/unwind semantics; only then remove experimental gates. Establish an Android build host for early foldable WebView tests without changing original rules or art.
