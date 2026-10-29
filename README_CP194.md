# Gundam Wing Assault — CP194 single game-runtime integration

**Purpose:** Restore the player-facing Gundam Wing Assault experience using the recovered resources **without creating a second movement, AI, or damage implementation**.

## Architecture

- `game_cp194.html` and `wing_app194.js` — one full-stage, touch-driven game screen. Earlier CP190-193 research UIs remain in their historical files, with diagnostics separated from gameplay.
- `wing_runtime194.js` — one interaction/navigation/event pump above the unchanged `SourceGame191`. No duplicated combat rules. Incoming weapon clicks are locked while a source `go` is queued and the queued destination is processed before controls reactivate. Handles results, return/retreat, lethal no-retreat and terminal routes.
- `wing_stage194.js` — source-derived CP40 V8.21 title, briefing, controls, starfield grid, portraits, HUD and color assets, composed with the live CP191 state and a cumulative journal of original CP176/186 and CP168 stage mutations. It does not treat V8.21's approximate *gameplay* as source-authoritative.
- `wing_audio194.js` — one CP90 original-PCM bank. Routes scene-specific `gundam_intro`/`gundam_fight_loop` playback and recovered original field/sprite sound operations, without creating repeated music objects on frame updates.
- Original `.dir`, `.dcr`, 363 frames, 38 `.ls` scripts and all CP191 gameplay classes preserved.

## What is tested

- A single controller drives the reconstructed title → briefing → instructions → Battle Key → source grid.
- The **actual original-source** CP191 sequence runs: Gundam 93 travels 35 → 36 → 37 → 38, enemy AI responds, combat reaches original frame 114, selecting LASER advances the pending Director `go` past frame 114, repeat-clicking LASER is rejected, ATTACK and results execute, frame 165 returns to grid 89, original retreat completes and damage is committed exactly once.
- **Three consecutive encounters** are completed in one integrated controller without resetting the field. The second and third exercise the original tie-weapon route; armor and combat session persist under CP191.
- Image-path checks for all requested legacy colored resources, simulated draw operations of opening screens, grid, battle, original weapon/stance/results hit regions, sprite journals, win/lose and restart controls.
- Original game resource SHA-256 checks and 155 source regression/syntax checks all pass.

## Explicit limits (DO NOT call this a certified full recreation)

1. Director 7 exact timing, event/sprite lifetime after nested `go`, historical random sequences, exact Flash Asset Xtra scaleMode and some cast mutation behavior remain unverified. CP191 continues to refuse unsupported dead-initiator retreat.
2. CP40 visual restorations are calibrated and may differ from native Macromedia palette/ink and exact original scene composition. The 194 presenter consumes documented sprite changes, but full authored frame-by-frame animation/ink parity is **not** yet established.
3. The engine contains original source terminal labels and the renderer supplies their original-inspired ending presentation. A **natural campaign completion** has not been verified; inherited tests use prepared near-victory fixtures.
4. The full HTML page has passed Node integration and static checks. Chromium headless startup in this execution environment hung; a live WebView image/audio/device test is still outstanding.
5. The offline APK packaging option **retains CP192 compiled DEX/manifest** and inserts CP194 game assets, aliasing `game_cp192.html` to the new `game_cp194.html`. It does not compile modified Java; the full Gradle source project instead loads `game_cp194.html`. The offline APK will still report CP192 in its installed Android metadata. This is intentional and openly disclosed.

## User installation and logging

The offline APK uses the **same debug key as CP193 offline APK** (recovered from the signing identity backup). It may update CP193 offline builds if that exact certificate signed the installed app; it cannot update an unrelated Android Studio-signed CP192 package. If Android reports a conflicting certificate, uninstall only the existing `org.finalfade1.wingassault.source` package, which deletes that app's local data. Other Gundam APK IDs remain separate.

On the phone, test opening, briefing/Battle Key, grid sound and movement, enemy encounter, LASER selection, attack, result return, and a second battle. Open the small top-right gear → Export trace if an error occurs. Report actual device behavior rather than assuming source tests prove WebView fidelity.
