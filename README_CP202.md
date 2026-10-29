# Gundam Wing Assault — CP202 callback/Xtra evidence gate

**Date:** 22 October 2026. **Basis:** exact CP201 full archive; original `.dir` + `.dcr`, all original SWFs and Lingo, original 363-frame Score and known CP166 modified ScummVM trace.

## Verdict

**Not certified against native Macromedia Director 7.** This build environment has **no working Adobe/Macromedia Director 7 executable with its Flash Asset Xtra**. Therefore it cannot produce independent D7 callback logs, saved one-variable Xtra specimens, or empirical property/byte mappings. Any claim of exact native ordering or fully decoded Flash Xtra options would be unsupported.

## What was confirmed independently

- Original Director Score tempo remains **20 fps**; all 363 frames and CP201 channel data pass inherited original-binary regressions.
- Original Flash `FLSH` records are losslessly stored and independently SHA-256 checked in `reports/CP201_NATIVE_FLSH_FULL_RECORDS.json`.
- The four **200-byte** Flash member records differ at only six 32-bit-aligned positions: `0x024`, `0x028`, `0x034`, `0x038`, `0x044`, `0x05c`. `s1` and `s2` (resource indexes **1880** and **1941**) are byte-for-byte identical (SHA-256 `7319bde0d2e8e85e09400b4a56308128857dbb841953441cd35559570d7e9f7e`). None of those offsets is yet assigned a property meaning; merely varying does not establish a `loop`, `quality`, `scaleMode`, or `directToStage` flag.
- Original `kaboom` SWF timeline is 25 physical frames at 12 fps; `s1/s2` are one-frame SWFs. These facts do not determine Xtra playback flags.
- Late-1990s event hierarchy documented in Bruce Epstein's *Lingo in a Nutshell* (1998) includes sprite/frame/movie dispatch; Director's Stage is drawn after `prepareFrame` and before `enterFrame`. The later Director Scripting Reference explicitly lists normal frame order `beginSprite` → `stepFrame` → `prepareFrame` → `enterFrame` → `exitFrame` → `endSprite`, with sound/drawing after `prepareFrame`. Those general documents are **not an actual trace of this movie**.
- Existing CP175/181 experiments model nested `go` and caller freeze/thaw using recovered source and ScummVM. Original CP166 traced only **modified ScummVM**, not actual Macromedia.

## Changes made to running CP202 source

1. Added `wing_callback_witness202.js`: records **actual translated source-handler call/return and control-transfer events**, with monotonic deduplication and log-gap warnings. It **does not invent native callbacks** or modify combat, grid, Director Score, or audio engine. Signals are explicitly named `RECOVERED_SCRIPT_PORT_RUNTIME_NOT_NATIVE_DIRECTOR`.
2. New `wing_app202.js` and `game_cp202.html`: integrate the witness in gameplay input/step and include it in exported diagnostics. Android Studio `MainActivity.java` now launches this CP202 page, with Gradle version updated. CP197 guard and CP201 20fps/sound router remain authoritative and unchanged.
3. `cp202/flash_record_audit.py` builds lossless comparison matrices for the five original binary `FLSH` records. It also computes changed byte/word offsets from *actual Director Save As exports* when provided `before.hex` and `after.hex`.
4. `cp202/parse_director_message_window.py` converts the Macromedia Message window's `CP202|...` output to JSONL. `cp202/compare_callback_traces.py` finds first callback order divergence, and **fails closed** when the traces are absent, empty, or mismatched.
5. Added `historical_runtime_probe/` with an **observation-only mini-movie procedure**, sprite and frame Lingo callbacks, nested `go` probes, and one-property-at-a-time Flash settings tests. These are **scripts for execution in a real Director 7 instance**, not executed traces in this archive.

## Important unresolved CP200/CP201 issues

- The CP200 `onDirectorFrameExit(70)` event is still a **frame-change approximation**, not an authored Lingo callback. CP202's independent witness makes that distinction visible; it does not remove or falsely certify CP200's existing fade behavior.
- CP181 resumes certain nested `go` continuations according to a ScummVM-correlated hypothesis. This is NOT certified against Director 7. Do not silently update it until native logs show the order of `BEFORE_NESTED_GO`, `SPRITE_BEFORE_GO`, `SPRITE_AFTER_GO`, `AFTER_NESTED_GO` and resulting frame callbacks.
- Sound cast library 3 member 20 remains absent from the eleven recovered PCM samples; no made-up substitute has been added.
- Actual Flash Xtra options require *native* authoring/playback readback, one-option mutation and record re-extraction, plus corresponding viewport video comparisons. The saved `FLSH` words do not by themselves give a complete schema.
- No actual Director 7 runtime replay, native Xtra direct-to-stage observation, Android APK compilation, or Razr Fold device test occurred in this checkpoint.

## Verified checks

```
python cp202/audit202.py
```

- Full CP201 inherited audit passes, including prior code/sound/score regressions.
- CP202 source-observer unit test, WebView production-page simulated boot and pause/resume test, JSON Message-window parser, first-difference comparator, byte mutation detector, syntax checks all pass.
- Original `.dir` hash: `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c` unchanged.
- Original `.dcr` hash: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa` unchanged.
- Audit log: `cp202/CP202_AUDIT_RESULTS.txt`; offsets: `cp202/FLSH_WORD_VARIANTS.json`.

## Closure requirements

Only call callback ordering **native-certified** once a working Director 7 produces, on the same test case and actual movie, an independent timestamped Message-window (or debugger) trace that matches callback order and nested frame navigation. Only call an Xtra option **decoded** after controlled Save-As property toggles produce reproducible same-field deltas across more than one member and the native sprite inspector/readback agrees. Until then, the supported outcome is *source-derived model with verified boundaries*, not historical parity.

## Documentation (historical semantics, not substitute for native observations)

- Epstein, B. (1998). *Lingo in a Nutshell*, Chapter 2: https://www.oreilly.com/library/view/lingo-in-a/9781565924932/ch02s04.html
- Macromedia Director Scripting Reference, frame processing: https://www.manualslib.com/manual/389808/Macromedia-Director-Mx-2004-Director-Scripting.html?page=34
- Adobe/Macromedia property documentation, Direct-to-Stage and Flash scaleMode: https://eclass.hmu.gr/modules/document/file.php/TP194/drmx2004_scripting_ref.pdf
- 1998 contemporary Flash Asset Xtra quality behavior: https://director-online.dasdeck.com/buildArticle.php?id=170
