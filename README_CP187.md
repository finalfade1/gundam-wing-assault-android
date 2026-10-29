# Gundam Wing Assault CP187 — Source event routing, actual BattleOver delivery, and source-bound result continuation

**2026-10-21.** This checkpoint is a bounded source-runtime improvement to the CP175–CP186 reconstruction. **It is not a complete Adobe Director 7 interpreter or a newly built Android APK.** No original source files were modified. Historical color, Flash `scaleMode`, native Xtra rendering, true movie frame timing, collision-return event semantics and on-device touch remain unverified.

## Reuse audit findings — why this work was necessary

The CP186 implementation had *two* independent source-routing gaps, plus a less visible historical reuse mistake:

1. **Frame 149 event-order defect:** CP175 dispatched frame `LoopNOOop.exitFrame` before sprite behaviors. Because the score handler executed `go(the frame)`, CP175 immediately exited and never ran `Continue Fight script.exitFrame` on sprite 51. **Independent primary/secondary evidence:** Chapter 2 of *Lingo in a Nutshell* (`https://www.oreilly.com/library/view/lingo-in-a/9781565924932/ch02s03.html`) describes sprite behavior → frame → movie precedence; ScummVM D6+ `Movie::broadcastEvent` (`https://raw.githubusercontent.com/scummvm/scummvm/master/engines/director/lingo/lingo-events.cpp`) explicitly queues each sprite behavior before the frame/movie recipient. Neither substitutes for an instrumented original Director 7 runtime trace. In CP187 this ordering change is strictly opt-in and restricted to the native battle score 130–149. CP175's entire original source file is unchanged.
2. **Original `FindWinner` message was not delivered:** CP168 already produced the literal original `sendSprite(51,#BattleOver)` operation, but CP176 had journaled it rather than invoking the existing CP175 sender. CP187 intercepts ONLY CP176's already-translated and source-identified *FindWinner record*, checks source conditions/receiver identity, and immediately delivers every originally authored `BattleOver` occurrence before queued `go()`. No new damage engine or recalculation was introduced. Critical qualification: `BattleOver` is called **only on a neutralization** in the recovered `MovieScript 1 - Start Script.ls`, NOT after an ordinary nonlethal battle. In the original game an unusual simultaneous neutralization would produce two sends, which the adapter preserves.
3. **Earlier `Showall` source was underused:** Original CP55/CP93 score actions prove `Showall` member 20 is assigned at frames **2, 150, 176 and 266**. CP177's existing frame 2 wrapper refused to run at 150. CP187 reuses the same original CP177 `showAll()` stage-effect method, verifying cast-library/member/handler SHA rather than recreating it. The original `Showall` stage effects remain journaled, not rendered.

The historical CP86 grid, CP87 AI, CP168 `SourceBattle85` single damage calculation, CP170 strict one-time commit, CP173 source continuation, CP175 source script catalog, CP176 click handlers, CP181 narrow navigation bridge, CP184 research Flash raster, CP185 button initialization, and CP186 result handlers are all **preserved unchanged**. Other historical sources CP70–75 and CP84/93 are still stored with the project.

## New implemented components

- `android_studio/app/src/main/assets/source_event_routing_cp187.js`: opt-in source-checked sprite-first `exitFrame` for source frames 130–149; original-message delivery at the CP176 FindWinner adapter; result-record deduplication; reuse of original CP177 `showAll` on four verified score frames; fail-closed wrong receiver, phase, source record, navigation and missing callbacks.
- `source_event_routing_cp187_ui.js`: optional read-only diagnostic provenance panel, no game-state or audio alterations.
- `tests/verify_cp187_routing.js`: seven new focused groups, including strictly unchanged CP175 mode, first sprite before score at frame149, zero `BattleOver` for nonlethal result, exactly one real source message for an explicitly seeded lethal combat scenario, 31 original source event callbacks and end-fight choice, prevention of re-delivery, and invalid-context rejection.
- `tests/verify_cp187_dom.js`: source map/UI sanity with simulated DOM (not a physical Android WebView).
- `tools/audit_cp187.py`: reruns the **52** inherited CP186 validation runs, two new test commands and two new JavaScript syntax checks (56 independent commands), then checks 38 source scripts, DCR and exact inherited hashes. Regenerates a full manifest.

## Verified source-level result, and the precise point of stopping

1. Native CP86 battlefield collision and CP184's opt-in original SWF-derived `#showAll` candidate reach the genuine battle score. The historical scaling mode remains an *explicitly marked research assumption*.
2. Original weapon and attack button handlers already recovered in CP175/176/185/186 are reused. An **explicitly configured lower-armor tactical test scenario**, not a purported original campaign seed, produces a source-legal result where one enemy is neutralized.
3. The original CP168 result is computed **once**, and `sendSprite(51,#BattleOver)` now invokes the original CP186 `Continue Fight script.BattleOver` handler synchronously before changing score frames.
4. On subsequent source `exitFrame` broadcasts, sprite 51's original `Cycle` progresses rather than being preempted by frame149's loop. The existing `Continue Fight script` sends its own automatic end-fight click at `Cycle > 30`. Original source score proceeds through frame150. **This is 31 source event callbacks, not 31/60 seconds; native tempo has not been established.**
5. The original CP177 `showAll()` executes at frame150, after which score stepping reaches **frame165**. CP187 deliberately stops at `Back to the grid Script.exitFrame` (cast 2, member 18) with `ORIGINAL_SCORE_HANDLER_NOT_YET_PORTED`. The complete original Lingo body is saved (`original_lingo/Scripts/BehaviorScript 18 - Back to the grid Script.ls`), as is CP173's earlier bounded plan; there is no reason to rewrite the return rules.

**No CP170 grid armor commit is performed, no return to native GridPlay frame89 is claimed, and no second AI turn has been validated.** Result visual blending, neutralization animation, original exact wall-clock timing, stage text and source sound operations are journaled, not displayed/played. The strict original 21-tick timeout `go()` nesting still fails closed as in CP186; the test uses original ATTACK input instead of that unverified timeout route.

## Accuracy and limitations

- ScummVM's Director event routing is independent implementation evidence, not a measured Adobe Director 7 trace; the primary-era Lingo reference independently supports the recipient order. This checkpoint is **opt-in** so the existing CP175 semantics are untouched by default.
- Source event messages are verified at CP176's record consumption, *after* the existing CP168 result calculation. A missing receiving sprite could therefore cause an abort after in-memory combat state has changed. Full transactional execution/rollback requires future work.
- The original MovieScript `FindWinner` state changes (score text, visibility, pictures, sound) are not yet synchronized with a native renderer; do not infer image parity or accessibility of invisible hotspots.
- CP170 grid armor and CP86 grid units remain unchanged until a validated return-handling path commits a result exactly once.
- Original runtime callback interruption/resumption after `go("GridPlay")` at frame165 is still unresolved; CP181 handled only a narrow earlier navigation case. Returning to the grid must also support original `MovieState != 0` sprite lifecycle and original next-turn decision without a bootstrap reset.

## Verification

`python tools/audit_cp187.py` → **56/56 passed** (52 inherited + 2 new tests + 2 syntax checks). New event suite: **7/7 test groups**. CP186 manifest **859** inherited entries, **858** unchanged, **1 intentional change** (`android_studio/app/src/main/assets/index.html`), none missing. SHA256-verified original source Lingo and DCR. Source archive manifest and CRC were separately validated after packaging.

```sh
cd gundam_cp187
node tests/verify_cp187_routing.js
node tests/verify_cp187_dom.js
python tools/audit_cp187.py
# Android build not carried out; requires verified SDK/Gradle and device testing
```

## CP188 recommendation

Implement `Back to the grid Script.exitFrame` by integrating the existing CP168 source tail, CP170's guarded **commit** and CP173's collision-retreat plan into the CP175/CP181 dispatcher. The first go to `GridPlay` needs resumable original control transfer and original `MovieState` reentry/`new` behaviors; avoid injecting synthetic turns. Assert exactly one armor commit and preserve surviving units/hexes, then source-dispatch the next AI or player turn, proving a second battle is possible. In parallel audit true sprite visibility and stage-effect application; historic Director 7 video/Flash-scale confirmation remains an independent release gate.
