# Gundam Wing Assault — CP169 | Complete reuse audit and first source-score integration

**Date:** 2026-10-20. **Mode:** retained Android Studio research source + deterministic source-level tests. **No executable Android APK was built; no native Director 7/real-phone parity claimed.** This is a code implementation checkpoint, not a screenshot mock.

## What was audited (not guessed)

- **The 604 inherited CP168 manifest entries** were checked against their frozen SHA-256 values. **602 identical; exactly two deliberate modifications** for new UI integration: `android_studio/app/src/main/assets/index.html` and `original_combat_cp168_ui.js`. Original Lingo, engine, media and the original DCR are untouched.
- **The complete historical CP93 archive** was opened and passed CRC for **10,371 files**. Its results already cover scoring, bitmap decoding, palette/ink, film loops, native SWF/vector, the battle calculator, AI, grid, scheduler, original sound decoding and Android source research. These earlier tools and results are preserved in the separate original CP93 ZIP; do **not** rebuild them.
- **All 510 original CP93 Android Studio source files** were checked against the current project. **505 byte-identical; zero missing; five deliberately different.** Four of those are the earlier CP167 data rewires to use original source rules (`ai87.js`, `battle85_data.js`, `grid86.js`, `strategy86_data.js`). `index.html` includes the later CP167/168/169 UI additions. No original CP93 source was dropped.
- **38 recovered original `.ls` files, 38 companion `.lasm` disassemblies and 118 named handlers** checked. These are decompiled original bytecode: not an original Director authoring project. All are retained. CP168 has 12 bounded translated/planned handlers; do not represent the other 106 as fully translated.
- **Original user DCR** still has SHA-256 `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa` and 459,611 bytes.
- Tests: CP167 source verification, CP168 702 original-combat model cases, CP169 34 independent integration/immutability tests. The CP168 browser smoke was attempted but is blocked by the execution environment's browser policy. The Android Studio build readiness confirms no Android SDK 35 or Gradle present.

## New working code: source-bound weapon and attack handlers

**Already existing:** `behavior85.json` contains native Score authoring attachments, and CP168 already translated the actual weapon and attack handlers. Rather than write a new battle engine, CP169 binds the *existing* datasets together in `original_event_binding_cp169.js`.

- The original saved Score attaches `WeaponButtonScript` (cast library 2, script 15) to **channels 30, 31, 32** at frame **114**; cast names LASER/SWORD/GUN (members 94, 95, 96). CP169 verifies a present, eligible original binding before invoking the already implemented CP168 `WeaponButtonScript.mouseDown`.
- At frame **130**, original `AttackButtonScript` (script 17) is attached to channel **31** (ATTACK, member 99) and **32** (DEFEND, member 100). CP169 verifies the saved binding and invokes the existing CP168 attack handler, reusing the existing CP85 arithmetic. No second weapon-selection/damage implementation was written.
- Clicking at frame 149 **is explicitly rejected** for a weapon binding that has expired. CP162's live ScummVM trace showed those behaviors gone at frame 127; preserving them artificially would contradict the original evidence.
- This is a **source-triggered research workflow**, not automated scheduling or a fully playable battle. A user can now exercise a verified authored score event in the existing Android WebView research project. The buttons are visibly labeled research controls. We do not claim that Android canvas mouse hit testing matches Director 7.

## New working code: isolated stage/cast effect projector

`source_stage_bridge_cp169.js` consumes the **real ordered effect records** from CP168 and resolves referenced cast names against the original CP84 score's cast index. It returns a detached, structured preview of member changes, visibility and text changes. The existing CP84 canvas and CP93 game model stay immutable.

- Maps source `BATTLEINIT` sprite changes to original actor, portrait and enemy cast resources where the member reference is unique and present.
- **Important recovered ambiguity:** the native source index has both `Laser` and `LASER` as distinct members (IDs 66 and 94); **case-insensitive lookup is ambiguous**. Rather than quietly selecting the wrong bitmap, the projector blocks such a cast mutation and records the candidates. The real Director cast-library/name lookup order has not been recovered.
- Records `puppetSound`, `sendSprite`, `sendAllSprites`, `go`, and arbitrary Lingo calls as **deferred**; `go` is a control-transfer boundary. Unsupported operations are never silently executed. Neither the palette nor historical stage compositor is faked.
- All examples require original frame numbers 1–363 and check original score channel membership; no fabricated layer channels.

## What we should reuse next (already implemented)

**Don't re-extract or recreate:** original DCR resources and 87 native BITD assets (CP75), full 363 saved-score recipes/4439 sprite entries (CP75–84), ten film-loop source assets and existing SWF diagnostic renderers (CP72–84), native PCM sound bundle (CP89/90), complete original roster/AI/movement (CP85–88), recovery of session persistence and foldable-view scaffolding (CP91–93), and ScummVM CP135–166 crash/battle event observations. The original CP93 complete implementation ZIP contains all the historical code and audit outputs. This CP169 file links to them by previous checkpoint and does **not** duplicate an 86 MB archive in every new release.

## Unresolved, carefully separated from verified work

1. **CRITICAL original runtime fidelity:** Director's nested `go` behavior, `exitFrame` and `BattleOver` order, original frame 149 timeline; CP166 directly observes frame 149 and a repeated resolved `exitFrame`, **not** proof of the intended native completion.
2. **CRITICAL source cast-library scope:** resolve same-name `Laser`/`LASER`, named cast priorities and temporary bitmap creation precisely.
3. **CRITICAL historical visual fidelity:** exact Director 7 palette and ink application (including palette transitions), dynamic sprites vs saved score, film-loop and SWF layering. CP166 still reports movie bit depth 32 versus 8 and visible flashing intro graphics.
4. **Complete gameplay:** real input/turn/AI/battle scheduler wiring, damage-to-animation synchronization and returned turn state. The CP85/CP168 numeric model tests are useful but do not prove historic behavior.
5. **Android release:** native Gradle/SDK build, target SDK signing, installation on Razr Fold, fold/unfold controls, audio synchronization and performance. No working APK is claimed for CP169.

## Local verification

```bash
node tests/verify_cp167.js
node tests/verify_cp168.js
node tests/verify_cp169.js
python tools/audit_full_reuse_cp169.py
# Optional full CP93 archive reconciliation, if the earlier ZIPs are on disk:
python tools/audit_full_reuse_cp169.py --external /path/to/Gundam_Wing_Checkpoint_93_Android_Studio_Source.zip /path/to/Gundam_Wing_Checkpoint_93_Full_Implementation.zip
python android_studio/build93.py
```

Audit detail is recorded in `CP169_FULL_REUSE_AUDIT.json`. The SHA-256 file manifest is `CP169_FILE_MANIFEST.json`.
