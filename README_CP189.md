# Gundam Wing Assault — CP189: Original player-initiated return and AI continuation

**Date:** 2026-10-21. **Mode:** Original-source research runtime, NOT a native Adobe Director 7 compatibility certification, live Android gameplay, or a built APK.

## Purpose

Continue CP188 without duplicating the extensively recovered CP86 movement model, CP87 strategy tables, CP168 damage calculator, CP170 one-time grid commit, CP173 continuation evidence, CP175/CP181 Director event skeleton, CP178 original player script, CP179/180 original AI, or CP187 result scheduler. The CP188 branch verified a *bot*-initiated surviving retreat. The uncovered missing scenario was a *player*-initiated surviving retreat, including the immediately following source `Ozmove()` dispatch.

## Source audit correction

An early CP189 hypothesis was that GundamScript.startmoving had not been registered. This was **incorrect**: CP178 **already registers** it. Its existing implementation properly requires a fresh player selection during regular movement, and CP189 preserves that path. In a recovered original frame165 `sendSprite` continuation, however, no selection `mouseDown` occurs. CP189 reuses the original `startmoving` source operations through a narrowly source-verified return adapter, with **CP86.startSourceRetreat** owning the *only* motion. No new combat, AI, grid, weapon, or damage engine is introduced.

Native original source: `original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls`, `BehaviorScript 2 - GundamScript.ls`, `MovieScript 1 - Start Script.ls`. The original frame165 source orders `go("GridPlay")`, `updateStage()`, actor `sendSprite(...,#startmoving,PreBattlePos)` under its literal two conditions, optional `Ozmove()`, then independent victory checks. This code does **not** prove when Macromedia Director 7 resumed Lingo following `go`. CP189's continuation remains separately opted-in and explicitly unverified.

## Implemented

1. `android_studio/app/src/main/assets/source_post_battle_tail_cp189.js` extends the **unchanged** CP188 source-grid-return adapter. It source-checks the original frame165 tail and full frame89 90-sprite `MovieState=1` reentry, original turn, existing one-time CP170 commit, fighter identity, alive participants, movement destination, original `PossibleL`, original sprite state, and original score geometry. The default/strict CP188 behavior remains fail-closed.
2. It intercepts **only** the tagged source research `sendSprite` to a player Gundam during verified frame165 return. Ordinary CP178 `startmoving` is forwarded to CP178, with no altered selection/occupancy logic. The recovered sprite location, equipment/hex side effects, sound request, and possible-cell hide operations are performed on the same **property model**; they are not rendered Android pixels.
3. The established CP86.startSourceRetreat is called **once** to move the player to their genuine `PreBattlePos`; CP179's existing terminal MOVEIT sends original CheckGrid and dispatches existing CP179/180 Ozmove/AI.
4. CP86 records a *single occupant* per hex, although original Director score positions can temporarily put both battle participants in one hex. CP189 restores the surviving defender in that single-slot index **after the retreating player vacates it and before CP179's source AI chooses its move**. This fixes an earlier end-of-retreat-only restoration timing that could cause AI to inspect a wrongly empty hex. It does not alter AI strategy or armor.
5. A read-only CP189 diagnostics panel is appended to the existing Android Studio HTML app. It does not activate the research engine or silently override real gameplay.

## A truly original-score player-initiated collision test

The CP189 integration test boots the actual source movie via the CP177 bridge, enters the original full score frame89, and moves **Gundam 93 through hexes 35 → 36 → 37 → 38**. The original CP87 AI handles the three intervening enemy turns. Gundam 93 collides with original enemy sprite 99 at hex38, from hex37. The test then uses the existing original frame114 weapon selection, frame130 ATTACK handler, frame149 result/end-fight checkbox, frame165 return, CP170 one-time result application, all **90** native sprite constructors on returning to frame89, CP178 player `startmoving` source, CP86 movement, CP179 original `Ozmove`, and the next player/AI action. All explicit research dependencies remain labeled: an original random(7) draw and SWF `#showAll` stage-picture candidate are supplied by the harness, not declared the native Adobe behavior.

Additional failures tested: strict mode cannot commit or leave frame165 without verified historical go semantics; damaged source retreat argument is blocked before movement; duplicate retreat dispatch is rejected; defeated-initiator branch retains CP188's hard stop rather than pretending an invisible sprite can move; normal player input still works after a returning battle.

## Independent preservation and verification

Run `python tools/audit_cp189.py` from the project root. It executes the complete CP188 audit (**60 inherited checks**, with their regenerated reports restored byte-for-byte afterward), and **four** CP189 validation commands (new source integration suite with **seven focused test groups**, browser-DOM simulation, JS module syntax, JS audit panel syntax): **64/64 commands pass**.

- **875 CP188 inherited files**, **874 unchanged**, only intentionally appended `android_studio/app/src/main/assets/index.html` differs. All original 33 Scripts `.ls`, five Internal `.ls`, compiled `.lasm` files, original DCR/.dir, CP86, CP87, CP168, CP170, CP173, CP175, CP178–188 modules remain byte-identical to CP188.
- The original DCR SHA-256 remains `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- `CP189_AUDIT_RESULTS.json` records the source evidence and explicit limitations; `CP189_FILE_MANIFEST.json` contains project file SHA-256 and sizes (excluding the manifest itself).

## Remaining blockers (no hidden certification)

- **Dead/neutralized initiator**: original frame165 sometimes issues `sendSprite(...#startmoving)` for a neutralized sprite. CP188/CP189 preserves that literal request but stops; source behavior under Adobe Director 7, including invisibility and callback lifetimes, remains unverified.
- **Exact Director 7 control transfer**: how `go("GridPlay")`, subsequent `updateStage()`, nested `sendSprite`, and repeated score `exitFrame` scheduling resume remains research-mode only, not a proven historic runtime trace.
- **Lethal no-retreat branch**: native `Ozmove()` after casualty and full `GundamWin`/`BotWin` conditions require completion in this same dispatcher. CP189 does not invent their behavior.
- **Rendering**: stage changes are property journal entries; visual sprite/palette/ink/film-loop, original Flash `scaleMode`, capture timing, original soundtrack scheduling, and touch hit-test parity remain unverified.
- **Android**: no CP189 APK was compiled, signed, installed or tested on Razr Fold; legacy APKs exist only as separate historical evidence.

## Recommended CP190

Close the original *lethal* source post-GridPlay continuation with a source-grounded interpreter of sprite invisibility/message routing and original `Ozmove`/victory checks, preserving the two branches separately. Then bring up a reproducible modern Android SDK/Gradle build of the **existing CP93 Java Android shell** to start physical device integration. Do not replace verified engines or silently substitute unverified event timing or Flash pixels.
