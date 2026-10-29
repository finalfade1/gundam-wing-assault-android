# Gundam Wing Assault — CP175: Original Director 7 Event Dispatcher

**Checkpoint status: substantial source-based implementation, verified with regression tests; full historical Director 7 scheduling is NOT yet certified.** No playable Android APK was built at this checkpoint.

The request is to reproduce Director's event scheduler in the Android-compatible original-code port, while *not* discarding CP86–CP174's movement, AI, combat, audio, artwork or Android work. This checkpoint adds a strict, source-indexed event-dispatch foundation that can reuse those existing systems as the recovered original handlers are wired to it.

## Major prior-work recovery (important audit correction)

**CP55/CP93 already decoded original frame-script assignments!** Our first CP175 pass incorrectly labeled these source handlers unrecovered because CP84's renderer model does not carry this information. A full audit of the **CP93 Full Implementation** archive recovered `results/EVENT_FRAME_INTERVALS.json` and its **20 authored score-script intervals across 21 frames**. The original VWSC hash recorded there is `4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0`. We **reused** that source; we did not reverse-engineer those actions again.

It resolves the anonymous modified-ScummVM `member 0` score-script operations noted at:

| Original frame | Recovered frame script | Source role |
|---|---|---|
| 114 | `WeaponSelecterScript` (member 14, cast library 2) | Weapon screen updates and frame repetition |
| 126 | `Tie Tester` (member 24, cast library 2) | Equal-weapon tie path |
| 130 | `AttackScript` (member 16, cast library 2) | Timed no-input battle path |
| 149 | `LoopNOOop` (member 11, cast library 2) | Repeat the results-selection frame |

The full saved assignment map also covers source frames 1, 2, 11, 58, 67, 70, 89, 103–105, 150, 165, 176, 259, 266, 349 and 363. Frames 103 and 104 share one saved `ConvertTopict` script detail identifier. This is **authored source evidence**, not proof of actual historical callback order or timing. Original game resources remain unchanged.

Another catalog correction: **33** decompiled `.ls` scripts live in `original_lingo/Scripts/` and **five additional original `.ls` scripts** live in `original_lingo/Internal/`. They total **38 scripts / 118 declared handlers**, all verified against source bytes; earlier summaries calling all 38 scripts present only under `Scripts/` were imprecise.

## New, testable implementation

- `director7_event_runtime_cp175.js` implements score-based authored sprite instance lifespans, startup and per-frame event phases, a port registry checked against original source SHA-256, recovered **frame-script** versus **sprite-script** dispatch separation, bounded input/event routing, `sendSprite` / `sendAllSprites`, `go` label/relative-frame transfers, and read-only event traces. Missing ported handlers stop execution with a named original source file, rather than proceeding with a fake result.
- `source_handler_catalog_cp175.js` and `CP175_SOURCE_HANDLER_CATALOG.json` are regenerated directly from the **38 unchanged source scripts**, recording all **118 original handler declarations**.
- `source_score_actions_cp175.js` and `CP175_ORIGINAL_SCORE_ACTION_MAP.json` import the existing, recovered CP55/CP93 VWSC score action map (20 intervals, 21 saved frames), with the original script member, cast library, source file hash and detail index.
- `source_frame_handlers_cp175.js` contains two **literal executable translations** already justified from recovered source: `LoopNOOop.exitFrame` (`go(the frame)`) and `WeaponSelecterScript.exitFrame` (`sendAllSprites(#doyourthing)`, then `go(the frame)`). These do not bypass missing sprite handlers. The rest remain explicit dependencies.
- `source_frame_evidence_cp175.js` preserves the smaller independent **CP166 modified-ScummVM event observations**; all four active score frames above match the independently recovered CP55 source assignments. **ScummVM is not Adobe's runtime.**
- `director7_event_runtime_cp175_ui.js` adds an **opt-in, read-only event-coverage audit** in the existing CP174 Android Studio WebView. It does not hijack its prior grid/combat/audio controls.
- `tests/verify_cp175_runtime.js` verifies native score frames and behavior lifespans, original handler mapping, proper control transfer on `go`, score loops, bounded error paths, and strict blocking of unported frame/sprite operations.

### What was NOT replaced

Original DCR, original scripts and `.lasm`, CP86 Grid86, CP87 AI, CP85/CP168 damage rules, CP170 collision bridge, CP171 touch/audio controls, CP172–CP174 research integration, CP93 Android Studio project, and historical V8.21 reference are unchanged. The only inherited CP174 file intentionally edited is the Android Studio WebView `index.html`, which includes the new opt-in runtime files.

## Verified results

- **666/666** inherited CP174 files retained; **665 byte-for-byte identical**. Only `android_studio/app/src/main/assets/index.html` extended.
- Original DCR SHA-256: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- **15/15** CP167–CP174 legacy regression commands passed.
- **17/17** new CP175 event-runtime test cases passed (fixture-based tests are not original-runtime parity certification).
- All 38 recovered script sources, all 118 handler declarations, 409 authored CP85 bindings, and 363 original score frame entries cross-checked.
- Source-level ZIP archive integrity and SHA-256 manifest verified.

## Remaining real fidelity blockers

1. Not all **118 Lingo handlers** are executable in the new scheduler. Existing CP168–CP174 translated handlers need careful **adapter wiring with their original event contexts**, sprite instance data, and stage effects. Do not create alternate AI/damage systems.
2. Director 7's `go()` freeze/thaw, nested navigation when `Battle()` changes frames during `AttackScript.exitFrame`, original tempo/idle and `timeOut`, event bubbling/fallthrough, Xtra callbacks, movie/sprite/score reentrancy, and exact frame-script lifetime must be measured against an authentic Director reference. The CP55 map proves *which* authored script is bound, not every runtime scheduling semantic.
3. Native rendering and animation remain unresolved: 8-bit/32-bit palette remap, film loops, Flash, correct opponent label, intro artwork flashing. Prior CP75 palette/ink, CP73 vector and CP93 asset audits must be reused.
4. A complete battle → damage → animation → grid return → next AI turn **must execute without research/manual bypasses**. Continuous gameplay is still not verified.
5. Build and test the Android APK on the Razr Fold; CP175 has not compiled a new APK.

## Reproduction

```bash
node tests/verify_cp175_runtime.js
python tools/verify_cp175_all.py
```

**Source references:** User-original `reference/*.dcr`; CP55 native score script assignments preserved in CP93 full archive; CP166 user-tested modified ScummVM logs; exact original source `.ls` / `.lasm`. General semantics cross-checks: [Macromedia Director Scripting Reference, p.34](https://www.manualslib.com/manual/389808/Macromedia-Director-Mx-2004-Director-Scripting.html?page=34), [Lingo in a Nutshell (1998), message order](https://www.oreilly.com/library/view/lingo-in-a/9781565924932/ch02s04.html), and [ScummVM Director score.cpp](https://github.com/scummvm/scummvm/blob/master/engines/director/score.cpp).
