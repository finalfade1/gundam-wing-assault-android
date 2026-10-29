# Gundam Wing Assault — CP179: original cast resolution, source-order movement, first enemy response

## What was actually implemented

1. **Previously blocked `Grid6` lookup resolved by documentation, not artwork guess.** CP75 proved two *distinct* original cast-library-1 members both named `Grid6` (20 and 32). Macromedia's Learning Lingo and Using Director documentation explicitly state that Lingo name references choose the **lowest member number** in the lowest cast library. CP179 therefore resolves original `member("Grid6")` / `set member sprite x to "grid6"` to **member 20** while keeping 32 intact and detectable in the archive. Source context and URLs in `CP179_CAST_LOOKUP_PRIMARY_SOURCES.json`. **Caveat:** no replay from a real Director 7 runtime has yet confirmed this for the specific DCR; original Director 7's lookup behavior is grounded in documented Director semantics and the recovered original cast identity, not a measured execution trace. CP178's historical `NOT_VERIFIED` findings are preserved unchanged.

2. **Source-ordered `sendAllSprites(#CheckGrid)` before terminal MOVEIT commit.** Prior CP178 implementation prepared CheckGrid *after* committing CP86 movement, which diverged from all three original GundamScript, BotScript and GuardBotScript source files. CP179 validates the entire 16-unit original-position projection, sends CheckGrid while the moving unit is still in its interpolated pre-terminal location, calls actual Lingo `FindGrid` geometry from Director score channel positions, then commits CP86's terminal movement, resets the temporary grid, snaps the sprite, calls FindGrid a second time, updates original `gGridList`, and navigates/dispatches only the original source branch. All 16 original units' CheckGrid callbacks are source-recorded before the movement model update. **Stage property model, not actual rendered pixels.** The exact event ordering is from recovered source, not native Director time measurement.

3. **Live original AI message dispatch, reusing CP87's engine.** A non-combat player move now invokes the preexisting CP87 recovered `Ozmove`/guard/strategy interpreter and sends its chosen original bot sprite `#startmoving` through CP175's original binding event dispatcher. Original BotScript/GuardBotScript `startmoving` is translated in this bounded implementation; it uses the **unchanged** CP86 distance/interpolation model, recorded original sprite-grid changes and sound request. When that bot completes its scheduled movement and no combat occurs, the original script returns `gTurn` to player control. The bot can start a movement within the same Director `exitFrame` dispatch as the player completing its move, since slots are visited in score channel order. No new AI or combat math was created.

4. **Original branch-sensitive RNG consumption.** The original game calls `random(c)` only in specific guard/fallback cases. We detected that an initially drafted CP179 `guardDraw/fallbackDraw` provider sampled *both* callbacks unconditionally, which would silently advance the RNG stream. This was corrected **before publishing**: now only the branch that truly requires `random` consumes the supplied test draw. The original Director RNG seed still is not recovered; input remains explicitly supplied in the research interface and source tests.

5. **Two new test suites and an opt-in UI research panel** on the existing CP178 app. It starts original recovered frame1 and makes an **explicit labeled jump to frame89**, enters through all 90 verified active original source behaviors, and tests source sprite selection, original channel movement, repeated event ticks, first original bot response, and return to player turn. The controls don't pretend to be native pointer hit tests; click channel and random(7) are manual research inputs. CP178’s isolated interface remains unchanged.

## What the tests actually show

- **21 regression commands passed**: 19 inherited CP167–CP178 and V8.21 tests, plus CP179 source turn and simulated DOM UI checks.
- The CP179 unit suite has **11 focused test groups**, including duplicate cast behavior, original geometry-driven CheckGrid, full source-frame active sprite count, first player/bot cycle, lazy RNG and source-faithful guard failure boundaries.
- **35 source-turn matrix cases passed** (7 original `startit()` strategy draws × 5 original player Gundams), with exactly one source-dispatched bot move and two original-unit terminal `CheckGrid` sequences in each case. These are controlled source-level test cases, not 35 Android sessions or a native Director trace. Complete deterministic snapshot in `tests/CP179_SEED_MATRIX_RESULTS.json`.
- **728 CP178 files inherited**, **727 byte-identical**, only the app `index.html` extended. All 38 `.ls`, 38 `.lasm`, the original DCR, CP75 cast proof, CP86 grid, CP87 AI, CP93 Android project and legacy V8.21 sources are preserved unmodified. Original DCR SHA256 `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- Original score 363 frames and frame89's 95 authored sprite layers verified.
- The source data/original scripts were not edited to fix bugs; all corrections are in a new source adapter module loaded **after** CP178.

## Important still-unresolved source fidelity

- **Original `GuardStation()` evaluates `ReturnGuards()` twice** in two separate `if` statements if the first call returns 1. Existing CP87 records this. CP179 intentionally **blocks that branch**, rather than silently collapsing two observable `sendSprite` actions into one. Original Director message reentrancy needs replay before a faithful port of that branch.
- `GridScript.mouseUp` Lingo cast-member/object-to-number comparison still requires an authentic Director source-semantics trace; CP178 blocks it. Pointer rollover needs correct Director ink/matte/bitmap-aware hit testing; only explicit authored sprite slot input is supported by our source research UI.
- CP86 occupancy checks are stricter than some original Lingo scripts. Existing experimental movement models remain guarded; encountering such a divergence must stop, not erase a unit.
- The original startup-menu-to-grid navigation, actual native events/timing, Lingo full VM, RNG sequence, audio scheduling, palette/ink renderer, original graphics/animations, combat return and complete multi-turn/game victory flow are **not fully implemented**. The dispatcher has source-ported callbacks, but this is **not a complete Director 7 scheduler**.
- Java exists; SDK/Gradle Android build tools are not available in the current container. **No CP179 APK compiled or installed.** The earlier CP94/95 signed APKs and historical V8.21 Android shell are preserved as separate evidence; they are **not** a valid certification of the new CP179 source code on Razr Fold.

## How to verify

```bash
node tests/verify_cp179_source_turn.js
node tests/verify_cp179_dom.js
python tools/audit_cp179.py
python android_studio/build93.py      # Expected toolchain failure; NOT a passed APK build
```

The full preservation and coverage report is in `CP179_AUDIT_RESULTS.json`. File hashes are recorded in `CP179_FILE_MANIFEST.json` (manifest excludes itself).

## Next engineering milestone

The next source-audit milestone should restore original `GuardStation`/`ReturnGuards` two-call reentrancy and the complete native sprite-hit/palette model using CP75 bitmaps and ink semantics. Integrate the existing CP172–CP176 combat and CP173–CP174 post-battle paths into the **same** CP175/CP179 event runtime, including original frame transitions and correct combat reentry. In parallel bring up a reproducible **modern** Android toolchain/Gradle build of the CP93 shell and validate on Razr Fold. Do not claim a playable game based solely on these source-mode event-turn tests.
