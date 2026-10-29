# Gundam Wing: Wing Assault — CP170 / Source encounter unification and historical-work audit

2026-10-20 | Code + source-level integration | **No Director 7 executable playback / no new Android APK / no native device fidelity claim**.

## The useful work already existed — verified again

The older project contains **two DISTINCT Android development tracks**, both worth retaining:

1. **Checkpoint 40 / V8.21** is the earlier *interactive Android WebView game prototype*. It already contains touchscreen weapon hitboxes, combat damage/stance mechanics, on-screen battle/equipment drawing, resize-aware foldable layout, audio lifecycle (single AudioContext to avoid duplicate sound), an intro cue, and a six-key explosion-video study. Its original `smoke_v821.cjs` passed again in CP170, including 27 weapon/stance combinations, 18 weapon registration cases, five pilot shield tests, visual effect frame selection and intro/main music switching. This is valuable **Android interaction code** and is preserved in `historical_reference/v821/`, together with original byte-identical source and its smoke harness. **It is a research reconstruction based partly on screenshots/video, not a verified execution of original Director 7 gameplay**. The gameplay resolution canvas was 496×390 versus CP84's 432×330 source score: do NOT splice positions blindly.
2. **Checkpoint 93** is the source-focused Android Studio research lab. It contains native assets, original-score candidate compositor, grid/AI/turn models, original audio, session journals, and foldable-device scaffolding. Source check verified all 510 original Android project files still exist; 505 byte-identical, 5 transparently modified by CP167–169. The full archival source inventory contains 10,371 ZIP entries. All 39 archived CP54–93 Python tests **passed on a separate extracted copy** (not device tests). The CP75 archive CRC also passed and covers 87 native bitmap resources, 79 indexed, 3 16-bit, 5 32-bit.

We also audited **37 uploaded CP135–166 Windows result archives** (36 unique byte hashes; all 37 ZIP CRC checks passed) and retained the relevant ScummVM execution diagnostic learnings: original weapon handling at frame 114, weapon sprites expiring at frame 126/127, and the unresolved post-weapon transition near frame 149. Repeating those captures isn't the current plan.

The **original user-supplied DCR (459,611 bytes)** has exactly the preserved SHA-256 fingerprint `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`. All 38 decompiled `.ls` scripts and their 38 disassemblies are still in the package. These are recovered source representations, *not* the original Adobe Director authoring project. CP168 translates a bounded subset (12 of 118 identified handlers), not every handler.

## What CP170 actually implements

`source_encounter_bridge_cp170.js` connects the **existing** native-score-informed CP86 grid to the **existing** CP168 translated source combat handlers through CP169's verified authored sprite bindings. It does NOT create another damage engine or a second AI system:

- Requires a real collision produced by native CP86 grid movement, with original actor/target/occupancy indices and all 16 armor entries matching. Source turn must be provided explicitly because Director timing and turn advancement remain unverified.
- Dispatches weapon selection by the original frame **114**, cast library 2, script **15**, channel **30/31/32** bindings; requires explicit original `random(3)` outcome (never silently guesses a seed).
- For non-ties dispatches the **frame 130**, script **17**, ATTACK/DEFEND channel **31/32**. For identical weapons uses the existing CP168 translated `Tie Tester.exitFrame` path instead.
- CP168 calls the previously audited CP85 `FindWinner` calculator **once**. CP170 verifies actor identity, entire armor array, damage deltas, alive states, and battle collision unchanged *before* committing the already-computed result to the grid. A second commit is forbidden.
- Does not fabricate Director `go()` execution, film-loop frames, AI decisions, sounds, sprite propagation or timeline events. The grid explicitly waits for runtime continuation evidence after battle result commit.
- Wires a new opt-in **CP170 source encounter laboratory** into the existing Android Studio WebView project. This is not presented as final gameplay; legacy CP86/CP88 research controls should not commit the same encounter concurrently.

`tests/verify_cp170.js` passed **19 separate tests**, including source-valid movement into an actual enemy cell, all 15 source weapon/tie/stance paths, no double-commit, and multiple corruption/no-partial-mutation guards. Previous CP167, CP168 (702 cases), CP169 (34 checks) tests also passed again. Every app JavaScript file passed `node --check`. V8.21's original smoke script passed unchanged. Archived CP93 historical tests passed **39/39**.

## Full audit artifacts

- `CP170_REUSE_AUDIT.json` — programmatic CP169→CP170 hash reconciliation (**611/612 old files unchanged**, only the deliberately extended `index.html` differs), original DCR integrity, CP93 full archive CRC/inventory, CP93 Android source CRC and 505/510 exact match, CP75 and CP39/V8.20, CP40/V8.21 archive CRC checks and original V8.21 JS-byte parity.
- `CP170_HISTORICAL_REGRESSIONS.json` — bounded logs from the 39 older Python regression tests.
- `CP170_SCUMMVM_EVIDENCE_CATALOG.json` — byte hashes and CRC validation of the **37 CP135–166 results ZIPs**, duplicates and selected trace-marker inventories. Audit of evidence existence is not re-verification of all earlier root-cause theories. This prevents recollecting Windows logs already obtained.
- `historical_reference/v821/` — *byte-for-byte* preserved earlier interactive game JavaScript/PCM source and original smoke harness. **Do not silently merge the game's screen-coordinate assumptions or video-derived effects with CP84 verified native-score assets.**
- `CP169_FULL_REUSE_AUDIT.json`, `CP168_SOURCE_HANDLER_CENSUS.json`, original `.ls`/`.lasm`, previous CP169 checks and CP166 reference evidence all retained.
- `CP170_FILE_MANIFEST.json` — SHA-256 of every regular CP170 package file other than the self-referential manifest itself.

## Source-versus-historical-playback boundaries

- **Data/logic recovered:** 38 Lingo script files, 363 saved frames, 4,439 saved sprite entries, original damage rules and 7 enemy strategy tables, 87 native bitmaps, native sounds, vector/film-loop candidate data.
- **Unverified historical engine fidelity:** implicit `go` and nested event-stack semantics, real `exitFrame` scheduling, sound/film-loop clocks, sprite lifetime/puppets, 8-bit palette remapping, dynamic cast search order, screenshot-level graphics, actual Android phone install.
- **Caution about the 'Treize' display:** The original `FindWinner` code intentionally labels **Tallgeese** as Treize and non-Tallgeese enemies as Mobile Doll; if a Mobile Doll is shown as Treize, check source actor selection and sprite mapping rather than indiscriminately replacing text.
- **No new APK has been built.** The included `android_studio/build93.py` correctly reports Android SDK Platform 35 and Gradle as unavailable here. The Android Studio source is prepared for external build and phone tests, but compilation and historical parity remain open.

## Run checks

```bash
node tests/verify_cp167.js
node tests/verify_cp168.js
node tests/verify_cp169.js
node tests/verify_cp170.js
(cd historical_reference/v821 && node smoke_v821.cjs)
python tools/audit_cp170_all_history.py  # standard in-bundle integrity audit
# If earlier CP135-166 result archives are in a folder:
python tools/audit_cp170_scummvm_evidence.py --dir /path/to/windows_result_zips
python android_studio/build93.py          # prerequisite check, not APK compile
```

To rerun the **external historical ZIP CRC comparisons** supply your separate original checkpoints as `--cp93-full`, `--cp93-android`, `--cp75-source`, `--cp39-legacy`, `--cp40-legacy` (these original archives were not duplicated into the new ZIP).

## Next implementation, based on this audit

1. **Consolidate proven CP40 touch/audio/fold lifecycle behavior with source-backed CP170 grid/battle API**, isolating CP40 video-based placement assumptions so nothing historically unverified is silently promoted.
2. **Implement/falsify the critical Director 7 navigation/event order against preserved CP166 traces and authored original `.ls` scripts**, especially post-weapon frame 149, `go()`, frame 130 timeouts and `BattleOver`.
3. **Port the verified CP75/84 palette/ink/mask model into game rendering**, using source-palette state and verified native assets rather than recoloring video snapshots. Existing native PNGs/SWF studies should be reused, not recovered again.
4. Build a real debug APK in Android Studio with the project's existing build recipe and test on a Razr Fold; report failures accurately. Keep source/gameplay continuity and archive hashes with each checkpoint.

**No original code, source data, ScummVM diagnostic, historical Android gameplay prototype, or verified test artifact was overwritten by CP170.**
