# Gundam Wing: Wing Assault — CP101 playtest notes

**Date:** October 16, 2026  
**Prior installed build:** CP100 campaign playtest  
**New APK:** `Gundam_Wing_Assault_CP101_Weapon_Sequence_Gapless_Audio_SIGNED.apk`  
**Package ID:** `org.finalfade1.wingfull01` — unchanged from CP100  
**Certificate:** Same development signing certificate as CP100. Preserves the existing install and application local storage in an ordinary update.

## Feedback addressed

1. **Intro sound did not loop.** The original recovered `gundam_intro` audio member (1.780862 s at 22,050 Hz) now runs via a repeatable sample-buffer source when Play Original Intro is tapped; it stops when the grid starts. The short loading intro still exits automatically; it is not intended to delay play indefinitely.
2. **Fight music had a gap near the loop boundary.** The recovered `gundam_fight_loop` member (3.565986 s, same original sample rate) is now played using one `AudioBufferSourceNode` in sample-accurate looping mode. A 40-millisecond overlap at the join removes the abrupt tail-to-head discontinuity and compensates for the native HTML media seek delay. The source PCM bytes remain intact in `native_pcm90_data.js` and `native_audio/m04_native_pcm.wav`. This is a playback-engineering reconstruction, **not** a confirmed historical Director loop window. An HTML5 looping-media fallback remains if Web Audio is unavailable.
3. **Weapon selection did not precede ATTACK/DEFEND.** Previous CP100 UI displayed both weapon and stance choices at once, with LASER and ATTACK preselected, then required a separate generic ENGAGE click. CP101 uses: **WeaponSelect → DisplayWeapon (~520 ms) → ATTACK/DEFEND choice → FindWinner calculation → result / Continue Fight / Back to Grid.** It displays recovered original assets for LASER (m066), SWORD (m067), GUN (m068), and additional original unit-specific weapon sprites (m074–m081 where appropriate), including an overlay on each combatant. Selecting ATTACK or DEFEND immediately resolves the exchange, without an extra ENGAGE step. In an ongoing fight, Continue Fight returns to weapon selection rather than retaining the previous selection.
4. **Audio transitions:** Original `screenslide` and `screenslide_02` short sound effects now cue weapon-display selection and return to grid. One intro or fight music buffer plays at a time. Background/foreground transitions stop audio instead of duplicating it.

## Evidence and limits

The scene order is based on earlier footage audit of `https://youtu.be/cOWVWiCi1yY`, original Director score labels `WeaponSelect` and `DisplayWeapon`, `BehaviorScript 19 - Continue Fight script.ls`, the CP99 original `FindWinner` audit, and V8.16 original bitmap resource mapping. The original soundtrack content and palette constraints were previously extracted from the user's `.dcr` and checked against source resources.

**Still not verified as a perfect Shockwave port:** original enemy weapon-selection procedure, exact historical Director timing, original full film-loop animation/weapon registration, palette compositing, and certain score transitions. Weapon sprite placements and the 520 ms reveal transition are a source-informed reconstruction. A full start-to-finish Android playthrough and an audible Razr Fold loop check are still necessary.

## Verification executed

- CP101 source `game101.js`, `seamless101.js`: Node syntax checks passed.
- 28 regression assertions passed (WebAudio single-source scene playback, menu loop, no duplicate start, scene-owned teardown, source weapon visibility, selection order, blocked premature stance, ATTACK/DEFEND, second exchange reset, persistent armor, campaign autosave).
- Independently verified APK v2 RSA-2048/SHA-256 signature, APK signing-block structure, and exact signed archive digest.
- APK ZIP CRC check: passed, with 510 distinct entries.
- CP101 v1 signing certificate fingerprint matches CP100.
- **Not** run on Android hardware, nor visually smoke-tested in Chromium: the browser runtime blocked local/file URLs in this session.

## Suggested phone test

1. Install CP101 over CP100. Do **not** uninstall CP100 first if you want to keep existing app data.
2. On the menu, tap **PLAY LOOPING ORIGINAL INTRO** and listen across at least 3 repeats. Start a new campaign; intro audio should stop when the game begins.
3. Reach an enemy by occupying the same grid square and confirm the battle soundtrack plays continuously across at least two 3.57-second boundaries.
4. At battle entry, **only LASER/GUN/SWORD** should be selectable. Tap one; recovered weapon art must become visible on both fighters and in weapon panels. After a brief reveal, **ATTACK/DEFEND** should appear. Tap a stance; an exchange must begin immediately.
5. Continue Fight, choose a different weapon, and repeat. Armor changes must persist. Back to Grid must stop the battle music.
6. Close/reopen the app; test CONTINUE SAVED CAMPAIGN. Record any visual/audio inaccuracies, especially the exact battle-music seam and weapon positions.
