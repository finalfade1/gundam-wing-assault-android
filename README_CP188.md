# Gundam Wing Assault — CP188 original battle-to-grid return, one-time damage and persistent re-entry

**Checkpoint: 188 — October 21, 2026.** This is an opt-in, source-derived research-runtime checkpoint. It is **not** an Adobe Director 7 conformance certificate and **not** a new Android APK.

## Original-source audit and changes

The previous checkpoint reached score frame **165** through original event delivery but had not executed `Back to the grid Script.exitFrame` (`Scripts/BehaviorScript 18 - Back to the grid Script.ls`, SHA-256 `c10a74b09dbf417cf0a83802723dc40a4d69cd1737fac445ad8795eff49518b7`). CP188 registers that original score handler, checks the original score-165 script assignment and executes its `go("GridPlay")` under a **separately selected, explicitly experimental** Director navigation model. All preconditions are checked before applying damage. The existing CP170 bridge—not CP188—commits the existing CP168 damage record **once** to the existing CP86 grid. There is no second damage calculator.

The source changes in `source_grid_return_cp188.js` deliberately preserve the original CP177 initial-entry implementation and implement **only the missing `MovieState=1` branches** of the saved Gundam, Bot and Guard `.ls` `new` scripts. All 90 original executable frame-89 behavior instances are created on grid reentry, with source roster, armor, location and visibility checks. The 72 grid-cell script and two Earth/Station script constructors are also reused from the original source, not remade. `MovieScript.startit` is **not** run again.

## Previously overlooked errors found during CP188

1. **CP173 reduced the source retreat test to “both participants alive.” This is not literal original Lingo.** Original `Back to the grid Script.exitFrame` sends `#startmoving` to `BotToGoBack` if the *other* battle participant survives, even if the moving initiator was neutralized. CP188 retains the authored request in its recorded tail, but refuses to fabricate a dead/invisible sprite's runtime movement. This is a source audit correction, **not evidence that Director executed this path successfully**.
2. **CP178’s stage-effect replay leaked previous battle artwork into frame89 grid-cast lookup.** The global CP177 journal includes a battle-stage sprite member `TROWA`; CP178's `ScoreStage178.syncBootstrap` then attempted to resolve that as a `Grid1`–`Grid7` cast, giving `UNRECOVERED_NATIVE_MEMBER_TROWA`. CP188's separate scene projection consumes the existing source-effect journal in order: grid-relevant operations are applied to frame89, while battle-only instructions stay untouched in the original log and are explicitly marked not projected. It never paints fake pixels.
3. **Post-commit CP86 occupancy is not automatically a full representation of both actors in one collision hex.** CP173 previously identified the same single-occupant-index limitation. The CP188 research bot-retreat completion preflights both native actor positions and restores the stationary defender's occupancy after the mover leaves, without changing armor or AI calculations.
4. **Frame89 re-entry cannot use the CP177 initial-only `new` functions.** All 90 behaviors are now restored through source-checked per-instance `MovieState=1` branches instead of rerunning the original bootstrap or resetting original hit points.

## Behavior actually demonstrated

- **Strict mode:** Running frame165 cannot mutate damage or navigate because exact historical Director 7 `go` resume and post-`updateStage` ordering are not proven. Stops safely.
- **Explicit research mode, lethal tactical fixture:** source frame165 -> one CP170 damage commit -> original `GridPlay` label / frame89 -> 90 original source behavior initializations, preserving dead-unit visibility and armor. The original **dead-initiator startmoving request is retained but not executed**, so the full native tail remains incomplete.
- **Explicit research mode, nonlethal bot-initiated fixture:** original end-fight checkbox -> source frame165 -> CP170 commit once -> full frame89 `MovieState=1` entry -> source `sendSprite(bot,#startmoving,PreBattlePos)` through **unchanged CP179/CP86** -> original model MOVEIT ticks -> checked stationary survivor occupancy restoration -> ready player turn -> another player movement and source AI response. This is the first controlled CP175–CP188 source-runtime reentry test across multiple turns. It is **not** proof of unsupervised full original playback or rendered Android play.

The original `go("GridPlay")` Lingo tail **begins** with `updateStage()` and potentially continues through retreat, `Ozmove()`, and victory checks. CP188 does **not** assert those operations run at historically precise times. The continuation is research-gated and executed separately only for the surviving **bot-initiated** branch that existing original handlers can check. Player-initiated retreat, original dead-unit effects, automatic `Ozmove` after neutralization, victory end states, exact Director event clock, soundtrack cues, ink/palette and Flash `scaleMode` still require further work.

## Preservation / verification

- Ran **60/60** validation commands (56 inherited CP187 plus CP188 source integration tests, simulated DOM audit, and two source syntax checks). CP188 integration suite has **7** focused test groups.
- Among **867** inherited CP187 files, **866 are byte-for-byte unchanged**; the only modified inherited file is `android_studio/app/src/main/assets/index.html`, extended with a read-only CP188 audit panel. No original DCR, `.dir`, 38 `.ls`/`.lasm`, CP86 grid engine, CP168 combat code, CP170 one-time commit, CP173 source continuation, CP175 runtime, CP177 original bootstrap, CP179 AI, or CP187 routing sources were edited.
- Original DCR SHA-256 remains `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- `CP188_AUDIT_RESULTS.json` and `CP188_FILE_MANIFEST.json` contain the command audit and source-tree file hashes. Both source and test scripts are included in the archive.

### Reproduce

```bash
cd gundam_cp188
node tests/verify_cp188_grid_return.js
node tests/verify_cp188_dom.js
python tools/audit_cp188.py
```

## Next priority

Audit the original `go(GridPlay)` continuation with exact Director 7 semantics and close the **dead-initiator source `startmoving` issue** without rewriting original rules. Connect player-initiated retreat and the source `Ozmove`/victory tail using the same CP175 event runtime; then complete native stage/audio effects and reproduce a modern Razr Fold Android APK. Keep the actual original SWF `scaleMode` undecoded, not silently hardcoded, until source/property evidence establishes it.
