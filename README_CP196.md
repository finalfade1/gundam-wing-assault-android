# Gundam Wing Assault — CP196 source-effect fidelity correction

**Scope:** Reconcile the visible three CP195 device defects from user recording `69359.mp4` (32.17 s): units displaced relative to the battlefield hexes, wrong Gundam/opponent/portrait in combat, and weapon artwork visible before weapon selection. This is *not* a completed original Director 7 runtime or device-verified fix.

## Root causes, original evidence, corrections

1. **Grid cast registration points ignored:** `wing_score_stage195.js` drew the 16 live sprite-channel 91–106 bitmaps as centered rectangles at CP86's location, despite the recovered cast's custom registration points. Example: WING-GUNDAM cast 42 has 47×50 size and `regX=21, regY=47`. Centered vertical draw incorrectly puts its base ~22 pixels below the authored sprite location. New `ScoreStage196._drawBitmap` draws live grid sprites at `(unit.x - regX, unit.y - regY)` using existing bitmap dimensions, while leaving Earth/Libra and original score layers untouched. Regression test checks *all 16* original units and casts.
2. **Original `BATTLEINIT.new` writes were only journaled:** Recovered `SourceBattleInit182` executes `set_sprite_member` for sprite 26 (pilot portrait), 3 (player BIG), and 4 (enemy BIG), e.g. `TROWA`, `HEAVY ARMS big`, and `BATTLEDOLL 2 BIG` for Gundam 93 vs Mobile Doll 99. CP195's stage projector consumed CP176/186 effects but not `game.boot.effects`; it therefore rendered the score's template Heero/Wing/Tallgeese members. New `JournalProjection196` consumes only the original labeled writes from the existing stage journal and resolves symbolic member names using existing recovered casts (not newly illustrated sprites). **Extra issue discovered in testing:** the CP84 score-only `member_types` index did not list several original bitmap members used in dynamic substitutions (e.g. cast 38, 39 and 62). CP196 extends the in-memory type lookup from CP93's existing validated cast metadata, without altering any of the 363 saved frames.
3. **`WeaponInit.new` visibility was not rendered:** Original behavior sets `sprite(5).visible=0` and `sprite(6).visible=0` when entering weapon selection. The CP185 adapter already records those two instructions as `sprite.visible` journal operations, which CP195 ignored. CP196 replays them into the shared stage projector in recorded order; weapon images are hidden before choice, while CP176 equipment-activation effects still use their original handler.
4. **Treize incorrectly advertised for Mobile Doll:** The source score itself includes a *static* cast member 23 bitmap containing the text `TREIZE` and his portrait. Original `BATTLEINIT` changes the giant **enemy unit** sprite but does not replace that static HUD image. CP196 masks only the Treize title/face portion **when a Mobile Doll is actually the opponent**, substitutes an explicitly **non-native-certified** portrait cropped from that exact doll's recovered large bitmap, and labels it MOBILE DOLL. The remainder of original frame 114 HUD is preserved. For the actual Tallgeese slot 105, CP196 leaves the Treize art unchanged. This is a deliberate player-facing restoration, **not proof the original Director runtime used that HUD treatment**.
5. **Encounter isolation:** CP191 retains cumulative effect journals. CP196 tests that a new encounter does not resurrect the prior battle's cast choices or WeaponInit visibility flags; all stage changes remain render-only and do not touch CP191's combat/AI/damage authority.

## Changes and preservation

- One added JS module `wing_source_fidelity196.js` subclasses the existing `WingPresentation195`, reuses `ScoreStage195` and `WingSpriteProjection194`, and consumes the original stage-effect journal.
- One new player page `game_cp196.html`, one launcher `wing_app196.js` referencing the same CP191 controller and CP195 event clock. Existing historical pages remain present.
- Original CP195 inherited source and game media **unchanged**. Of 1,088 inherited non-bytecode files, **1,086 are byte-identical**; the only edits are the Android Studio Java launcher page and version fields in `app/build.gradle` for a possible clean native rebuild.
- Original Director `.dir` SHA256: `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`.
- Original `.dcr` SHA256: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.

## Test evidence

- `python audit196.py`: **162 / 162** checks passing. This includes 158 prior applicable CP195 checks (the old CP195-only native-launch assertion has been *superseded* rather than erased), the new end-to-end source projection and encounter-isolation test, a new CP196 Android-page test, and JS syntax tests for both new scripts.
- The new test drives the **original CP191 gameplay controller** through a legal player-initiated collision to frame 114, validates the exact recovered `BATTLEINIT` cast selections and `WeaponInit` hiding operations, then asserts 16 cast-registration placement drawings.
- It checks symbolic cast resolution for all five Gundam pilots, both Mobile Doll types, Tallgeese, and the other original portrait assets; independently tests a second-encounter journal reset and replacement cast.
- It does **not** exercise a live Android WebView or a native Macromedia Director 7 Xtra. No hardware claim.
- The repackaged APK uses the original user's compiled CP192 native host and replaces the launch HTML asset with CP196, preserving compiled DEX, Android manifest, and native resources. It is signed using the same private debug certificate as CP193–195, **not** the user's earlier local Android Studio key.

## Remaining blockers to historical parity

1. Original event timing, Flash Asset Xtra `scaleMode`, compositing, and palette/ink handling remain uncertain; a faithful complete Director runtime has **not** been demonstrated.
2. The current Mobile Doll header reconstruction is contextual and honest, not a recovered alternate historical portrait. Recovering the historical HUD image behavior requires a Director reference or independent original recording with a Mobile Doll encounter.
3. Some score film loops and equipment/attack animations remain approximated rather than native.
4. Earlier CP194 Android recording showed an unresolved `CP189_SOURCE_TAIL:POST_RETREAT_SOURCE_GRID_AND_DAMAGE_INVARIANTS_FAILED` on an actual device; CP196 does not claim to have repaired the associated game-state defect.
5. Results/victory/replay, folded-screen rendering and complete source-score timing still require **device** acceptance and original-footage comparison.

**Next device acceptance:** start a new CP196 game; check all 16 unit feet against hexes; initiate a battle with a Mobile Doll; expect the player's correct portrait and Gundam, correct enemy Mobile Doll (not Tallgeese/Treize), and no separate source weapon overlays before a weapon choice. Upload a recording/trace from the device to verify before further changes.
