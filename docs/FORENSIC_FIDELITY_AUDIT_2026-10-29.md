# CP202 / CP203 forensic parity audit — 29 October 2026

This report is a **source-grounded engineering audit**, not certification of 1:1 original Macromedia Director 7 playback. It changes no gameplay code. Evidence: preserved original DIR/DCR (SHA256s below), 38 recovered Lingo scripts, 363-frame Score, CP167–202 histories, current private repository, 70836.mp4 device video, and historical regression tests.

## Source integrity

Original DIR SHA256: 1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c

Original DCR SHA256: 7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa

38 LS scripts, 38 LASM disassemblies, 118 recovered Lingo handler declarations, 363 original Score frames, 10 film loops, five SWFs. A passing CP202 source audit establishes archive/code-fixture consistency, NOT Director 7 runtime parity.

## Proven P0 defects

1. **No-input attack timeout deliberately aborts.** Original Lingo AttackScript.exitFrame invokes timeit and calls MovieScript.Battle after the timer passes 20. Current source_battle_continue_cp186.js throws CP186_ORIGINAL_ATTACK_TIMEOUT_NAVIGATION_REENTRANCY_UNVERIFIED on tick 21 unless researchTimeout=true; source_game_cp190.js creates the handler with the default false. tests/verify_cp186_runtime.js counts this expected BLOCKED result as a passed regression. This is a guaranteed incomplete normal gameplay branch and must not be papered over by disabling a guard without verified scheduling semantics.
2. **Original continue-fight input is not exposed.** Original BehaviorScript 19 Continue Fight script responds to Checkbox2 by returning to WeaponSelect and Checkbox3 by proceeding to the next frame/turn. The SourceBattleContinue186 code supports both decisions, and the source Score records both result-screen hotspots. The shipped wing_runtime194.js dispatcher exposes END_FIGHT only, source_game_cp190.js has endFight only, and wing_score_stage195.js result-screen hits add slot 47 END_FIGHT but omit slot 46 CONTINUE. The original choice cannot be made through the Android UI.
3. **Score/sprite/frame scheduling is a research model, not native D7.** director7_event_runtime_cp175.js delivers registered ports and models pending go, while director_navigation_cp181.js handles only selected nested-go cases. CP186 documented the frame149 starvation of Continue Fight.exitFrame under frame-first dispatch. source_event_routing_cp187.js provides a research-only sprite-first ordering for frames 130..149 (enabled in production). It improves coverage, but has never been independently checked against an unmodified Director 7 runtime. Neither its timing nor nested-go continuation is certified.
4. **Neutralized attacker return is expressly blocked.** wing_runtime194.js and source_encounter_lifecycle_cp191.js refuse the defeated-initiator retreat with DIRECTOR7_DEFEATED_INITIATOR_RETREAT_UNVERIFIED. A prior actual CP194 device session hit POST_RETREAT_SOURCE_GRID_AND_DAMAGE_INVARIANTS_FAILED. Newer source fixtures passing does not prove all encounter directions/AI paths work on a phone. The latest 70836.mp4 recording alone does not identify the precise failed predicate; CP202 JSON trace is needed.

## Proven presentation and audio divergences

- **Intro bypass:** Production title/briefing/instructions/Battle Key are separately composed CP40/V8.21-based UI scenes, not native execution of original Score frames 1..88. SourceGame190.start then explicitly goes to GridPlay (frame 89).
- **Stage and palette:** The source Score and live journals are partially interpreted but not rendered with a complete Director 7 8-bit palette and ink pipeline. wing_palette_ink199.js uses an explicitly provisional color mapping, key255 hypotheses for matte/background-transparent, and unsupported nonzero inks return no picture. Original Score frame181 includes ink2 Reverse, not covered. CP203 reuses calibrated legacy sprites during combat, not native palette data.
- **Weapon handedness:** Original frame114 slot5 and slot6 both reference cast member66 Laser with different inks; original saved Score does not establish that slot6 is horizontally mirrored. The CP203 conditional mirror is a reversible approximation with no native Director 7 rendering evidence.
- **Film loops/Flash:** wing_score_stage198.js uses a legacy image for native Strobes film loops and samples child timing heuristically; native Flash Asset Xtra setting fields remain unmapped. Original FLSH blocks are preserved, but native scale, quality, direct-to-stage, stage capture and animation reproduction are not confirmed.
- **Audio:** Score channel1 selects gundam_intro at frames3..80 and fight loop at frames98..149, but the current title UI sits at frame2; CP203 previews the frame3 cue on title and forces intro looping without native evidence. Channel fades and other authored sound semantics are incomplete. Native Sound member20 referenced in late Score cells is absent from the recovered 11 PCM samples.
- **Missing literal Lingo semantics:** The ports are manually registered translations, not a general interpreter. Unregistered reached handlers may throw ORIGINAL_LINGO_HANDLER_UNPORTABLE_OR_UNIMPLEMENTED. The raw 118-script-handler count is NOT a current completion percentage; some handlers have later wrappers or non-central adapters.

## Why a green CI status was insufficient

The most recent repository CI compiles, validates assets, verifies permanent development signing and executes historical unit fixtures. It does **not** run a Macromedia Director 7 movie or certify a start-to-finish combat playthrough, correct weapon transform, audio timing or pixel parity. Some tests intentionally pass on expected error branches. Consequently an APK can be fully signed/tested yet still be a gameplay-incomplete research port.

## Required corrective order, without more guessed playtest releases

1. Produce an independent original Director 7/Flash Xtra witness from an isolated historical runtime. Capture ordered sprite/frame/movie callbacks, pending go and continuation, Score frame, channel/cast state, 21st no-action attack tick, frames114/130/149/150/165, both Continue Fight choices, two consecutive battles, audio and exact enemy weapon orientation. Instrument only a COPY of the original source. Decode FLSH flags by single-property toggles and controlled Save As diffs.
2. Preserve the CP191 game state and CP175/181/187 adaptations as baseline, but replace unsupported event assumptions with trace-verified resumable callback ordering and source-accurate timers. Wire both original result choices. Complete both player/AI-initiated and lethal nonlethal return paths; eliminate guarded normal gameplay stops with proven original behavior, not fabricated shortcuts.
3. Make the source Score and runtime sprite mutations sole visual authority, including original bitmap palette-index conversion, inks 0/2/8/36, registry points, z-order, sprite life spans, film-loop frames, dynamic Strobes captures, Flash playback with native-measured settings. Remove or isolate guessed CP203 flips/colors/loops.
4. Execute the full original intro and Score cue sequence; reproduce native sound timing and fades from independent trace; do not invent missing audio.
5. Gate new builds on deterministic full-path playback and reference trace/screenshots: intro -> grid -> entry transition -> weapon selection -> attack and timeouts -> results -> continue AND end -> grid recovery -> AI turn -> next battle -> victory/defeat. Include Android Razr Fold trace collection and original-frame comparison. Increment Android versionCode and retain permanent signing key for releases.

**Essential limitation:** Without actual, independent Director 7 execution evidence, it is possible to PROVE the current JS port is incomplete and specify the missing work, but not to claim the exact unknown 1999 callback ordering, palette/ink pixel behavior or Flash Xtra semantics. Any claim of absolute 1:1 parity before this witness would be guessing.