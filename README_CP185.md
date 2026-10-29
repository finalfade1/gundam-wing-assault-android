# Gundam Wing Assault — CP185: original weapon initialization, actual weapon branch and attack-selection continuation

**Date:** October 21, 2026. **Source-research checkpoint, not yet a playable or native Director-certified APK.**

## Historical reuse and corrections

- CP184 first-block `WeaponInit.new` is literally recovered as `property sprt; on new me; sprt = me.spriteNum; sprite(sprt).visible = 0`. We ported it directly as `source_weapon_init_cp185.js`, with its unchanged original `.ls` SHA-256 `72beb937f0dd0ebe3fb5edba3561e14d13dd8bb04baa3b91dca4909345c0f8dd`; `.lasm` independently confirms the assignment.
- CP184's end-to-end harness did **not** register the already-present CP175 `WeaponSelecterScript.exitFrame` from `source_frame_handlers_cp175.js`. This omission would have caused another false missing-handler stop. CP185 **reuses that old exact port** rather than implementing a second score scheduler. CP176 already provides `WeaponSelecterScript.new` and original weapon/stance button constructors, hovers and clicks; they are reused unchanged.
- Original `Continue Fight script.new` is also exactly ported from unchanged BehaviorScript 19 (`state=0; Cycle=0; sprt=me.spriteNum; opacity=0; DIRECTION=0`), under native frame/slot/source-hash checks. This is the initialization handler only: its `exitFrame`, `BattleOver`, and subsequent click/timeout behavior have **not** been promoted to working source handlers.
- All original stage visibility effects from `WeaponInit` are **journaled but not rendered**. CP184's source `#showAll` frame103/104 images remain **research candidates**; the historic Director 7 Flash scaleMode was not decoded.

## Observed controlled integration

A source-legal original CP86 grid collision Gundam 93 vs enemy 99 enters battle using CP180/181, CP182/184 staged image captures, CP182 original BATTLEINIT, CP176 score script initialization, and CP185 original `WeaponInit.new` for sprite channels 5 and 6. Full frame114 uses original buttons 30 LASER, 31 SWORD, 32 GUN. CP175's previous `WeaponSelecterScript.exitFrame` repeatedly sends `#doyourthing` and holds frame114 while waiting for input.

**Non-tie branch:** explicit `random(3)=2` and native LASER button `mouseDown` runs existing CP169/170/176 original handler, moves score **115→126→130**. Frame130 initializes CP176 ATTACK/DEFEND sprites 31/32 and CP185 original Continue Fight sprite 51. Original `AttackScript.new` is reused from CP176 and timer begins at 0. The first true missing handler when ticking frame130 is `BehaviorScript 16 - AttackScript.ls::exitFrame`; it has `timeit`, `sendAllSprites(#doyourthing)` and `go(the frame)`. Its nested `Battle()` and timer/reentrancy semantics remain for CP186.

**Tie branch:** explicit `random(3)=1` yields LASER/LASER, the existing CP176 `Tie Tester.exitFrame` routes source frame126 to label `winner` (frame146). CP168/CP85 resolution produces the result once, but **grid armor is not committed**, and original animations/continuation are still absent.

**Active ATTACK branch:** clicking original frame130 ATTACK sprite uses CP176 `AttackButtonScript.mouseDown`, existing CP168 damage calculation **once**, and `go(frame+1)` → frame131. The next real missing callback is `Continue Fight script.exitFrame` (BehaviorScript 19), which controls blend, timed choice and results behavior. Again grid damage remains uncommitted, and native sprites/audio are not claimed executed.

This is not an Android run: manually scoped sprite-channel inputs, an explicitly supplied Director random result, a labeled gridplay research jump and `#showAll` experimental Flash scaling are still used. No original Director runtime timer, true optical hit testing, or audio scheduling was replaced with a guess.

## Automated source and regression verification

`node tests/verify_cp185_weapon_path.js` runs **six integration groups**: original source SHA/LASM; original frame114 equipment-instance lifecycle; legal non-tie advancement through attack UI at 130; source tie route to 146; active attack to 131 with exactly one CP168 result; negative tests for counterfeit bindings, duplicate handler instances and wrong context. `node tests/verify_cp185_dom.js` checks the new **read-only** Android research panel. `python tools/audit_cp185.py` runs the **44 previous CP184 validation commands** and new source/DOM/syntax checks, verifies original `.dcr`, `.dir`, all 38 original Lingo sources, both SWFs, 363 score frames, and CP184 inherited file fingerprints. SHA manifest is `CP185_FILE_MANIFEST.json`.

Only intentional inherited file modification: `android_studio/app/src/main/assets/index.html` (adds CP185 panel/scripts). Prior original game files, CP86 legal grid, CP87 AI, CP168 original damage calculator, CP170 combat state, CP175 scheduler, CP176 handler adapter, CP181 navigation, CP182 stage cast and CP184 compositor are byte-identical to CP184.

## Next accurately scoped engineering milestone (CP186)

Port original frame130 `AttackScript.exitFrame → timeit()` using the existing CP168 `attackExitFrameStep()` **without resetting the timer**; respect original source frame-loop/nested `go` semantics and prove no duplicate FindWinner, action or audio. Port the original Continue Fight `exitFrame`, `BattleOver`, and relevant click handlers using actual source member and sprite visibility states, not made-up timers. Integrate resolved battle effects with the existing named cast/score and CP170 one-shot grid commit, then source-review return-to-grid navigation and next enemy turn. Preserve strict Director-Flash pixel-parity restrictions and continuously audit previous CP175/176/168/173/174 work before creating alternative implementations.

A real modern SDK/Gradle-built and Razr Fold-tested APK remains an independent pending milestone.
