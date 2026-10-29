# Gundam Wing Assault — CP181: nested source navigation, verified ConvertTopict boundary

**Date:** October 21, 2026. **Classification:** source-backed research model, NOT a complete Macromedia Director 7 emulator or playable APK.

## Result

CP180's first naturally generated CP86 battlefield collision opened the already-built CP170/CP168 combat state exactly once, then stopped because the original frame89 `LoopOop.exitFrame` had executed `sendAllSprites(#doyourthing)` followed by `go(the frame)`, while the nested sprite MOVEIT had already requested `go(the frame + 1)`. CP175 faithfully refused two concurrent queued navigation requests. This was a *limitation of our JavaScript dispatcher*, not evidence that the historical game was broken.

**CP181 has a bounded, source-fingerprinted, ScummVM-correlated navigation suspension model.** It models the original score caller waiting while a nested sprite's `go` moves the playhead. After the destination frame is entered, the original caller's only remaining `go(the frame)` is resumed in the new frame. Crucially, this behavior is applied ONLY to exact recovered score handlers 10 (`LoopOop`, frame89), 14 (`WeaponSelecterScript`, frame114), 16 (`AttackScript`, frame130) with the original script filename+SHA256 and nested source sprite event provenance. Other competing `go` calls continue to FAIL CLOSED. No CP175–CP180 scheduler or AI/combat implementation was modified.

The actual source collision of **Gundam sprite 93 against enemy 99** using the unchanged CP86/CP179 movement engine and CP180 handoff now reaches **original score frame90**, resumes the original LoopOop's terminal frame hold and advances continuously to score frame103 without modifying combat, armor or applying damage. The run uses an explicitly labeled research jump from original startup to frame89, user-supplied random(7) and original source score. This is **not** complete native menu-to-battle playback and is not a Director 7 equivalence demonstration.

### Next source boundary is a real authored native resource dependency

Recovered original `Scripts/BehaviorScript 23 - ConvertTopict.ls` at frame103 begins:

```
on new me
  gStobeN = 0
end

on exitFrame
  gStobeN = gStobeN + 1
  mem = new(#bitmap)
  member(mem).picture = (the stage).picture
  n = the number of castMembers of castLib "Strobes" + 1
  move(member(mem), member(gStobeN, "Strobes"))
end
```

CP181 implements the **genuine `new`** (initialization at frame103) and verifies that frames103/104 share one native script-detail identity (persistent instance). Its `exitFrame` explicitly stops with **`ORIGINAL_STAGE_PICTURE_AND_STROBES_CAST_UNAVAILABLE`** because the original full-color stage picture and a separately loaded Strobes cast are absent from our model. There is no separate `.cst/.cct/.cxt/.dir` Strobes cast in the archive, and the original DCR includes only the main game. A journal entry is NOT a stage snapshot. No fake bitmap, synthetic flash, temporary scene skip, or manually forced jump to frame114 is used; after stopping, the existing CP170/CP168 encounter still has zero committed damage.

## Previously recovered resources reused without duplication

* Original `.dcr` (SHA256 `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`), 38 `.ls` and 38 `.lasm` recovered source files, all 118 original Lingo handler declarations.
* CP55/CP70/CP75/CP84/CP85/CP93 evidence: 363 score frames, 21 score-script entries and 20 script intervals, 409 original sprite bindings, source cast and palette/ink research, 87 BITD resource studies, complete original score geometry.
* CP86 legal movement, CP87 original AI strategy tables, CP168 damage, CP169 source handler bindings, CP170 collision-to-combat, CP171 audio/touch, CP172–CP174 continuation research.
* CP175 original score/sprite event dispatcher, CP176 combat buttons, CP177 original movie startup and corrected script-member collision, CP178 battlefield bindings, CP179 correct CheckGrid-before-commit ordering and real source AI turn, CP180 guard double-callback behavior.
* Earlier experimental APK build diagnostics and V8.21 Android shell preserved for later device testing. Modern CP93 Java shell remains unchanged.

## Audited source semantics versus assumptions

- The original byte-recovered `.ls` and `.lasm` show that frame89/114/130 call `sendAllSprites` **before** a terminal `go(the frame)`.
- **ScummVM's** `Lingo::func_goto` sets `_freezeState = true` and `Score::processFrozenScripts` performs thaw after stage/frame events; that supports modeling a suspended caller rather than overwriting an earlier navigation request. [ScummVM `lingo-funcs.cpp`](https://raw.githubusercontent.com/scummvm/scummvm/master/engines/director/lingo/lingo-funcs.cpp), [ScummVM `score.cpp`](https://github.com/scummvm/scummvm/blob/master/engines/director/score.cpp).
- Macromedia's Director scripting manual describes `go(the frame)` as a frame-holding idiom, **but does not establish the exact D7 nested freeze/thaw order** for this original DCR. [Director MX Scripting Reference p.79](https://www.manualslib.com/manual/389808/Macromedia-Director-Mx-2004-Director-Scripting.html?page=79).
- CP166's prior modified ScummVM traces observed score `exitFrame` freezes at frame114/130, but those traces were **not a native Adobe Director trace**, and did not record this CP181 specific collision.
- Therefore CP181's delayed continuation is a transparent **research hypothesis** that can be checked later against native Adobe runtime execution; it must not be described as verified original D7 ordering.

## Implementation

`android_studio/app/src/main/assets/director_navigation_cp181.js` subclasses CP175, checks active event origin and original script fingerprints, records a constrained frozen continuation and resumes only after actual score-frame entry. `source_transition_cp181.js` attaches the first verified `ConvertTopict` operations and blocks missing native stage/cast effects. `director_navigation_cp181_ui.js` adds a strictly opt-in existing-WebView research panel in the only intentionally modified inherited file `index.html`; it does not replace original touch/audio/AI or draw fake graphics.

Three new tests:

* `tests/verify_cp181_collision_go.js`: recovers the exact CP180 collision from real CP86 movement, gets past nested navigation, verifies one CP170 open, observes source score frames90–103, fails closed at ConvertTopict stage/cast, and verifies no premature damage.
* `tests/verify_cp181_navigation_safety.js`: independently exercises source handler origin frames **114 and 130** with restricted score-channel integration fixtures. Confirms the same nested hold model, normal competing sprite navigations still block, and altered source SHA cannot authorize a freeze. These are **fixtures**, not complete original frame114/130 gameplay.
* `tests/verify_cp181_dom.js`: verifies the added opt-in research page and its original-source field/collision boot wiring in simulated DOM, not a physical Android WebView.

### Verification

```bash
node tests/verify_cp181_collision_go.js
node tests/verify_cp181_navigation_safety.js
node tests/verify_cp181_dom.js
python tools/audit_cp181.py
```

The independent audit executed all **24 prior regression commands** and all **three CP181 test commands** successfully; all recovered original SHA identities remain intact. **745/746** inherited manifest-listed files are byte-identical. The only intentional inherited edit is `android_studio/app/src/main/assets/index.html`. Source ZIP CRCs and the recorded CP181 file manifest are verified during archive packaging. Full machine-readable evidence: `CP181_AUDIT_RESULTS.json`.

## Android and fidelity status

Modern Android build tools (Gradle, Android SDK/AAPT2, adb, apksigner, zipalign) are unavailable in this environment. No new APK was created; no on-device Motorola Razr Fold test happened; and no original palette, film-loop bitmap, score-driven audio, physical hit testing or stage capture is certified by CP181. The original program's random number seed, D7 frame duration, and native freeze semantics remain to be proven.

## Recommended CP182 — original stage bitmap and Strobes semantics

1. Audit the preserved CP75 palettes, BITD surfaces, CP73 vector/film loops, CP93 compositor, CP154–CP155 renderer/Flash research and the original score frames90–114, **reusing** existing work rather than generating surrogate images.
2. Implement a reproducible **original-score stage compositor** applying correct cast library, palette, ink/transparency, z-order and visibility. Add pixel-by-pixel saved-score frame fixture checks against known original reference images. Do not claim parity until real Director screenshots match.
3. Establish the original `stage.picture`, `new(#bitmap)` and `move(..., Strobes)` behaviors as dynamic in-memory cast operations, explicitly distinguish any missing external cast/Xtra from known original DCR media. Preserve source runtime behavior; no fake blank Strobes frames.
4. Only then execute frame103/104 and frame105 BATTLEINIT, continue to frame114 weapon selection using the **already-implemented CP176** source handlers, and verify battle → one damage calculation → result → return to grid, without manual frame jumps. Independently verify CP181 navigation ordering in Director 7 if executable/runtime evidence becomes available.

**Stop at unresolved source dependencies rather than bypassing them.** A genuine, visually faithful source-based APK is still the long-term goal.
