# Gundam Wing Assault — CP174: Source-verified next-turn bridge + code reuse audit

**Date: 2026-10-20. Status: executable research-mode source port, NOT fully playable/verified Director 7 or Android game.**

## What this checkpoint actually changes

- Adds `source_ai_turn_bridge_cp174.js`: connects **the existing CP173 battle continuation** to **the existing CP87 original-Lingo AI candidate interpreter** and **the same CP86 grid movement object**. It does not create a second AI, movement, combat arithmetic, input, palette, audio or Android system.
- Adds a research-only Android WebView control panel `source_ai_turn_bridge_cp174_ui.js`. It is attached **only** after a source-checked CP173 return to the grid and must be opted into independently. Existing Android controls and audio remain unchanged.
- Verifies `GundamScript.MOVEIT -> gTurn=-1 -> Ozmove`, `BotScript.MOVEIT -> gTurn=1`, and `MovieScript.Ozmove` strategy and guard paths against the exact preserved 38 recovered Lingo source files.
- Reuses `SourceAI87.chooseStrategy()` and `choose()` for seven source strategy tables. The original `startit random(7)` is not deterministically recoverable from a saved movie; its result must be explicitly supplied during research. Likewise for guard or fallback random decisions. **No RNG seed or undocumented turn logic is fabricated.**
- Reuses **CP86 `startMove` and `tick`** to carry out a chosen original AI move and handle the two possible outcomes: a settled bot move (player turn ready), or another collision (new CP170 combat instance required). A new collision returns checked inputs for a **fresh** CP170 encounter; the previous combat instance is never reused.
- Carries the original combat `gStratCycle` from CP173 into existing SourceAI87, instead of resetting to 0 after a battle, with explicit parity assertions. Respects checkbox3 turn flip and completed source retreat. Applies no extra damage or sprite edits.
- Stops on unverified `go()`/victory navigation, missing source strategy draw, inconsistent source turn or armor, changed source bindings, and unresolved Director event callback timing. It is **not** a native autoplay scheduler.

## Source-of-truth audit and reuse

| Already in project | Actual code reused or preserved | CP174 treatment |
| --- | --- | --- |
| Original Director file | `reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr` | SHA-256 preserved; no edits |
| Original logic | 38 `.ls`, 38 `.lasm`, `compiled_source_cp167.js` | Byte-identical; AI semantics cross-read |
| Source score and authored behavior links | `data.js`, `behavior85_data.js`, `original_event_binding_cp169.js` | Byte-identical; no new guessed sprite IDs |
| AI implementation / strategy tables | `ai87.js`, `strategy86_data.js` | **Executed directly**, no reimplementation |
| Source movement and occupancy | `grid86.js` | **Executed directly**; same grid object |
| Original damage and combat | `battle85.js`, `original_combat_cp168.js`, `source_encounter_bridge_cp170.js` | Preserved; never recompute on AI dispatch |
| Research Director score navigator | `source_director_scheduler_cp172.js` | Preserved; limitations not hidden |
| Back-to-grid/retreat operations | `source_continuation_cp173.js` | Reused; explicit research gate remains |
| Earlier Android implementations | CP93 Android project and archived V8.21 interactive game | Preserved; V8.21 smoke rerun, not blindly merged |
| Earlier film-loop, palette, asset audits | Source score (363 frames, 4,439 entries), DCR, native cast art and sound | Preserved as reference; no claims of corrected RGB or native timing |

**Integrity finding:** 656/656 inherited CP173 manifest files are present; **655 byte-for-byte unchanged**. The only inherited change is the HTML `<script>` inclusion for the two new modules. All 84 inherited original/historical archive files covered by the manifest were byte-identical. See `CP174_REGRESSION_AUDIT.json` and `tools/verify_cp174_preservation.py`.

## Verified testing (NOT Android device tests)

- All **15** bundled verification commands passed (CP167–CP174 source tests, CP171–CP174 simulated DOM UI tests, earlier V8.21 smoke, preservation checks for CP173 and CP174).
- New **17 CP174 test groups** passed: actual CP86 native collision → CP168 battle → CP170 damage commit → CP173 source return/retreat → original CP87 strategy candidate → bot MOVEIT → next player turn. Also verifies a source strategy-induced **second collision**, and enforces a new CP170 combat context.
- CP174 DOM test actually executes CP172 + CP173 + CP174 UI scripts in the existing simulated DOM on one shared grid; consent gates, input flow and lack of another audio manager are checked.
- Existing CP168 suite still passes 702 combat-source checks and the previously maintained CP169–173 suites all pass.
- V8.21 historic gameplay smoke still passes. This **does not certify parity** with authentic Director on Android.

## Remaining source-fidelity blockers

1. **True Director 7 event dispatch**, especially `go()` unwind, `enterFrame`/`exitFrame`, sprite lifespans and timing. CP174 uses source-derived steps with explicit experimental approval, not a faithful timeline.
2. **Original RNG state** and runtime order for `startit`, `GuardStation`, `ReturnGuards`, and recursion in `Ozmove`. We keep exact candidate data, but can't claim original random sequences or timing.
3. **Real complete continuous gameplay** across many turns without manual research triggers, including all terminal scenes and a fresh subsequent collision.
4. **Native palette, ink, film-loop and Flash composite fidelity**, source correct opponent labels and battle artwork. Existing audits should be consumed, not recreated.
5. **Android APK compilation and Razr Fold runtime**. The container has Node and Java but not a functioning Android SDK + Gradle build toolchain; no new APK produced or verified.

## Reproduce

```sh
python tools/run_cp174_audit.py
node tests/verify_cp174.js
node tests/verify_cp174_dom.js
python tools/verify_cp174_preservation.py
```

## Next implementation gate

Source-backed, fail-closed **callback/event dependency model** for actual `go()` transitions. Compare CP147–166 captured runtime dispatch against authored Lingo and CP84/85 score before enabling automatic event delivery. Preserve CP87 as the single AI and CP86 as the single movement model. After that, test continuous multiple encounters and assemble an Android debug APK on a reproducible SDK build host.
