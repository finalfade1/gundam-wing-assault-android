# Gundam Wing Assault — CP168 original-Lingo source handler port

**Mode:** original-source-directed Android JavaScript implementation, with stringent historical-fidelity boundaries. **Not a finished gameplay APK, not a native Director 7 executable, and not a complete source compiler.** Checkpoint continues *directly* from CP167 and preserves all its 38 recovered `.ls`/`.lasm` script pairs, the exact original DCR, CP166 evidence, and the full CP93 Android research project.

## This checkpoint actually implements

1. `tools/derive_cp168_rules.py` compiles directly verifiable static Lingo clauses into `combat_rules_cp168.js`: exact source fingerprints, original five pilot names, 11 bot sprite-to-art references, `random(3)` weapon branches, six special weapon-graphic overrides. It refuses to continue if key clauses differ. The input is our *already recovered* original Lingo; there is no duplicate extraction.
2. `original_combat_cp168.js` executes bounded, source-derived portions of eight original scripts, rather than inventing new mechanics:
   - `BATTLEINIT.new` selects actual player pilot and opponent artwork (deferred original sprite effects).
   - `WeaponButtonScript.mouseDown` selects both weapons and specialty graphics using the **original** rules; a caller supplies the actual random(3) result, not a fabricated RNG seed.
   - `Tie Tester.exitFrame` invokes the source tie route and ordered winner navigation request.
   - `AttackScript.new`, `AttackScript.exitFrame`, `AttackScript.timeit` reproduce the **manual** `pTimer > 20` countdown path (not the Director frame clock).
   - `AttackButtonScript.mouseDown` routes ATTACK/DEFEND into the original Battle computation.
   - `MovieScript Battle/FindWinner` **reuses existing CP85 numeric model**; implements original winner text, enemy display labels, cast/sprite mutation operations, armor updates, loss and unit-neutralization side effects, sprite-51 BattleOver message, source turn and strategy-cycle adjustments.
   - `Continue Fight script.mouseDown` handles Checkbox2/Checkbox3 request/turn cycle logic.
   - `Back to the grid Script.exitFrame` exports the actual ordered navigation and conditional retreat operations. **Does not claim Director's semantics of continuing after `go()` have been proved.**
3. Existing `android_studio/` research project now includes all of these modules and a source-handler exercise section. No old game model or renderer code was replaced. Effects are explicitly emitted **but not rendered/applied** until authentic original Director scheduling/composition is verified.
4. `tests/verify_cp168.js` checks the original hashes, exhaustive weapon/stance combinations, all 55 actor/enemy pairs, six named artwork overrides, tie, timeout, kill paths, original BattleOver/retreat choices, and immutability on unsupported inputs. It also byte-compares every inherited CP167 file except `index.html`.
5. `tools/audit_source_coverage_cp168.py` inventories **all 118 original handlers in 38 files**, and marks only **12** as bounded translations/plans; the other **106 are explicitly not claimed**.

## Pass / fail gates

- **Passed:** offline Node CP167 verification and CP168's source logic tests. Source decoder/inventory complete; CP167 original script/assets hashes are unchanged. Runnable JavaScript written into existing Android project's `assets/`, not a mock slide or static picture.
- **Not passed:** Android compile or device install (Android SDK and Gradle are unavailable in this environment); original Director score event fidelity; complete battle rendering, color/ink, historic RNG parity, 106 untranslated handlers, original gameplay full completion. External Chromium browser testing is blocked by this execution environment's administrator policy; do not substitute that for a green test.

## Running tests

```bash
node tests/verify_cp167.js
python tools/derive_cp168_rules.py
python tools/audit_source_coverage_cp168.py
node tests/verify_cp168.js
python android_studio/build93.py   # reports SDK/Gradle status and build outcome
```

Open `android_studio/` in Android Studio with Android SDK 35 and the Gradle version noted in `README_CP93.md`. Build the diagnostic app. Its existing session save paths, app ID, graphics tests and CP93 research journal remain untouched. It now has a CP168 original-source handler section. It is **not** a release APK and should not overwrite a valued working Android install until signed-build compatibility has been checked.

## Next engineering steps — no rework

1. Integrate *already ported* battle state with the actual stage/channel/cast resource compositor via verified native sprite transformations. Reuse the CP75 bitmap and ink-palette audit and CP93 SVG/SWF/vector assets; don't recolor or hand-redraw original resources.
2. Recover the original Director 7 event ordering at the `Checkforbattle` → WeaponButton → AttackScript/Tie Tester → FindWinner → `BattleOver` → GridPlay boundaries using CP166 and Windows engine logs; do not synthesize a 60Hz timer.
3. Translate remaining high-priority original handlers using their existing `.ls`/`.lasm` source and machine-verifiable source dependencies. Use prior score frame and script inventories, not re-extraction.
4. Once the original stages, controls and graphics faithfully run in the Android project, compile in Android Studio, test unfolded/folded Razr behavior, audio, touch, game state and original art, and produce a reproducible APK with build manifest/signature.

**Terminology:** The user's original Director authoring project has not been recovered. The `.ls` scripts are previously decompiled original bytecode. This is a *source-driven translation and integration*, not a native recompile of a historical Director 7 project.
