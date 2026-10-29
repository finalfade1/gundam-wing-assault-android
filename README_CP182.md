# Gundam Wing Assault — CP182: original Director .dir recovery, Strobes cast #4, exact native SWFs, stage-capture model and BATTLEINIT port

**Date:** 2026-10-21. **Classification:** source-backed recovery/implementation checkpoint. **NOT a playable Android APK, complete Director 7 engine, or original-pixel stage renderer.** All previous gameplay code is preserved. The long-term goal is a source-faithful Android recreation, not a lookalike with invented transitions.

## Major resource-audit correction (most important discovery)

The project's Library contained `Auway_FG-Y-Gundam-Wing-Assault.dir`, an **uncompressed 1,244,550-byte original RIFX/MV93 Director movie** that CP181 had not included. We copied it, preserved its SHA-256 `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`, and parsed its native `mmap`/`XMED` and **`MCsL`** resources with exact offsets and byte checks. This is not an inferred resource based on a gameplay screenshot.

**The original MCsL member 3355 proves four internal cast libraries:** `Internal` #1 (157 initially allocated cast positions), `Scripts` #2 (52), `Sound` #3 (11), and **`Strobes` #4 (0)**. CP181's wording treating `Strobes` as an unavailable external cast was mistaken. The named cast already exists **inside the original Director movie**; it begins with zero members and is populated by the game's original `ConvertTopict` script. There is no need to create or fetch a speculative external `Strobes.cst`. `CP182_ORIGINAL_DIR_RECOVERY.json` records cast identities, source offsets, member counts, and hashes. The old CP181 report is preserved unchanged as historical evidence of the corrected assumption.

**All five original SWFs were recovered byte-for-byte from exact original `XMED` mmap identifiers**, independently matching the identifiers and size inventory in CP67:

| Original SWF | Original XMED id | Byte length | SWF authored frames |
|---|---:|---:|---:|
| `kaboom` | 3158 | 12,943 | 25 |
| `LaserBeam` | 3160 | 100 | declares 2, only 1 ShowFrame |
| `s1` | 3178 | 987 | 1 |
| `s2` | 3180 | 883 | 1 |
| `BanDai` | 3194 | 589 | 1 |

The exact original binaries now live at `reference/original_flash/*.swf`, with byte hashes in `CP182_ORIGINAL_DIR_RECOVERY.json`. `tools/audit_cp182_original_swf.py` parses each native SWF length, frame rate, tag stream, nested sprite records, and authored ShowFrame boundaries, and rejects action tags. **This is source verification, not a Flash compositor.** The two transition images at score **103 and 104** use original Xtra members **138 `s1` and 139 `s2`**, respectively. Film-loop members **140 `Strobe1`** and **141 `Strobe2`** are also preserved in the original score, at frames 105+ and 127+ respectively.

## CP182 new source-based functionality

- `native_strobes_cast_cp182.js`: source-ID-checked native `Strobes` cast #4 object with initial member count zero and bounded dynamic bitmap slots. This replaces the *incorrect external-cast assumption*, not the original Director cast implementation. Native `move()` reindexing semantics are **not yet Director-certified**.
- `original_stage_cast_cp182.js`: a deterministic, source-operation-ordered model of `new(#bitmap)`, copying `the stage.picture`, the original unused `n = count+1` expression, and `move(member(mem),member(gStobeN,"Strobes"))`. It accepts only an explicit 432×330 RGBA capture with frame provenance. Its actual output is a byte-preserving **research cast data model**, not an original Director pixel-format-accurate `picture` value.
- `source_transition_cp182.js`: adds the previously missing real `ConvertTopict.exitFrame` callback to the existing CP175/181 runtime. Frames103 and104 share the existing `ConvertTopict` instance. With no authentic Flash stage compositor, it **stops before incrementing `gStobeN` or writing cast pixels**. When a marked synthetic pixel fixture is explicitly supplied by offline tests, it copies exactly two distinct 570,240-byte snapshots into original cast slots 1 and 2. Those test images are **not** native game art.
- `source_battleinit_cp182.js`: source-ordered literal port of `Scripts/BehaviorScript 7 - BATTLEINIT.ls` at frame105, reusing CP177 globals. It journals sprite26 pilot, sprite3 player-big cast, dynamic `PilotName` member text, sprite4 opponent-big cast, and the already-recovered `showAll()`; it does **not** invent graphics, AI, weapons, or damage.
- One **opt-in, read-only** original-resource audit panel in the existing Android Studio `index.html`. Research UI never supplies synthetic pixels. Existing application logic remains unchanged.

## What regression and integration tests prove

`python tools/audit_cp182.py` passes **34 distinct validation commands**: 27 inherited CP167–CP181 regression commands, 5 new CP182 Node suites (including 55 player/enemy `BATTLEINIT` combinations and the cross-realm typed-array fix), and 2 native-resource recovery/SWF-validation Python commands. All 38 `.ls` source scripts and 38 `.lasm`, 118 handler declarations, 363 score frames, and the original 459,611-byte DCR remain source-fingerprinted.

**755/756 prior CP181 files are byte-for-byte unchanged.** Only `android_studio/app/src/main/assets/index.html` was extended. All new modules, tests, reports, original `.dir`, and extracted FWS originals are additive.

The controlled collision from native Gundam sprite **93** vs bot **99** still opens the previous CP170 bridge **exactly once without damage**. A clearly labeled **NON-ORIGINAL synthetic pixel fixture** now permits the source frame103/104 snapshot/model and native frame105 `BATTLEINIT` callbacks to execute, reaching frame106. In this fixture, CP182 selects **TROWA** for **HEAVY ARMS** and **BATTLEDOLL 2 BIG** for enemy99. It does not prove actual source Xtra stage rendering or complete battle navigation.

With **no artificial stage fixture**, native runtime remains blocked at score frame103 because the Flash Xtra visual capture required by `(the stage).picture` has not been reproduced. The missing cast is **no longer the blocker**: its identity is now verified from the real `.dir`.

## Verified limitations; do not cut corners

1. **Flash vector stage pixels**: exact `s1` and `s2` SWF bytes have been recovered, but a Director-compatible parser/rasterizer with original transforms, RGB colors, alpha, ink, compositing, source-coordinate mapping, and frame timing is still required. Do **not** turn CP84's palette-uncertain Canvas screenshot into native `stage.picture` or hand-draw replacement art.
2. **Native bitmap and cast-member semantics**: CP182 currently validates a normalized RGBA source snapshot and models two target slots. It has not reproduced Director's transient default-cast allocation, native indexed image storage, `move()` member replacement/reindexing rules, `the number of castMembers`, full `stopMovie` erase effects, or historical Director 7 behavior. The correct cast library #4 is now known, however.
3. **Complete battle**: the source dispatcher, CP181 nested `go()` resume rule, native timing, original `BATTLEINIT` source cast-name resolution, weapon selection through frame114, damage-once, frame165 return, and multi-turn continuation remain to be validated together. CP181's nested-`go` model is ScummVM-correlated, not native Director certified.
4. **Android device**: original-source modules are not deployed as a modern APK. Gradle/SDK 35/AAPT2/ADB signing tools are absent here; no Razr Fold test or pixel-reference comparison performed.

## Recommended CP183

**Use the newly recovered original `s1` and `s2` SWFs and the full source score to implement a pixel-accurate Flash/Director stage compositor, then validate it against original gameplay reference images.** Feed only verified stage pixels into CP182's `ConvertTopict` and original `Strobes` cast #4. Next, replay frames103→114 and through the source-preserved CP176 weapon handlers and CP168 combat/CP173–174 return logic. Never rewrite the CP86 movement, CP87 AI, CP170 collision or historic CP89/101 sound systems. A modern reproducible Gradle/SDK Android build is a separate parallel prerequisite to actual on-device certification.

## Verification commands

```bash
python tools/recover_cp182_original_dir.py
python tools/audit_cp182_original_swf.py
node tests/verify_cp182_original_dir.js
node tests/verify_cp182_capture_safety.js
node tests/verify_cp182_fixture_bridge.js
node tests/verify_cp182_battleinit_matrix.js
node tests/verify_cp182_dom.js
python tools/audit_cp182.py
```

The audit produces `CP182_AUDIT_RESULTS.json` and `CP182_FILE_MANIFEST.json`. The direct source asset hashes, native cast directory, SWF tag details and fidelity-status matrix are in the other CP182 JSON reports. Reports record positive **source** findings separately from unverified historical runtime parity.
