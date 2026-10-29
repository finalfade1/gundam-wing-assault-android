# Gundam Wing Assault — CP200 Director Event/Audio/Flash Fidelity Gate

**Date:** 2026-10-22. Source integration checkpoint only — **NOT a 1:1 Director 7 runtime, verified WebView animation, or newly compiled APK**. CP199, CP191 battle authority, CP197 lifecycle guard, CP198 geometry, and every original `.dir/.dcr` byte remain intact.

## Accomplished

### Original Director sound fades and channels

The untouched original `original_lingo/Scripts/BehaviorScript 21 - SoundOut.ls` says `sound fadeOut 1, 100`, and the native 363-frame Score binds that script's `exitFrame` at original frame 70 (`source_score_actions_cp175.js`). This is **legacy tick-form syntax**: 100 ticks at 60 ticks per second, **1,666.6667 ms**. Do not confuse with the later object syntax `sound(1).fadeOut(100)`, which would mean 100 milliseconds. Sources: Macromedia Director MX Lingo Dictionary, *sound fadeOut* pages 611–612; contemporary Lingo reference https://casadebender.com/reference/prog/lingo/ch08h.html.

- New `wing_audio_bank200.js`: replaces the old direct-to-destination audio source with `AudioBufferSourceNode -> GainNode -> destination` per **original numbered channel**, implements cancelable linear WebAudio fades, fade-finish stop, per-channel busy state, independent stopping and stale-play cancellation. Original 11 PCM samples are untouched. No invented fades on unrelated scenes.
- `wing_audio200.js`: only starts the 100-tick fade for a recovered `SoundOut` frame-70 callback witness; checks the original score's script member 21 and handler name before acting. Frame-70 *navigation* is a limited witness, not proof of Director 7's entire exitFrame event hierarchy. Some paths remain bypassed by the existing CP194/V8.21 introduction and do not encounter score frame 70 at all. A fade with no currently playing source channel is correctly a no-op.
- `soundBusy()` now reflects queued/active audio source state. **Still not integrated with all original Lingo `Grid Script` `mouseEnter` callbacks**, so exact rollover sound behavior is unfinished.
- `wing_app200.js` processes authored sound journals on gameplay **step/input**, not on `requestAnimationFrame` drawing. This removes frame-refresh dependence from most original sound events. Original device audio and fold/resume waveform continuity remain unverified.

### Director Score events — no dropped controller ticks

- `wing_event_clock200.js` separates the source game and canvas clocks while retaining **all event-tick debt** when the renderer is late; CP195/199 discarded the debt above their catch-up budget and could skip source callbacks. The new clock keeps a bounded *per-visual-frame execution budget* without throwing away ticks, allowing the original scripts to finish in logical order during frame stalls.
- Recorded frame transitions and frame 70 callback routing are source audit aids. Pause/resume freezes both game and Flash clocks.
- **Crucial limitation:** The active player still uses **12 Hz research compatibility cadence**. Native Director 7 movie tempo, per-frame wait-for-click/sound cues, nested `go` pause/resume semantics, idle event ordering, and original full Score sound channel cells have **not** been extracted and runtime-verified; this change does **not** make the event clock historically exact. ScummVM's Director `Score` implementation is an interpretive reference, not a native playback trace; it explicitly models a tempo channel and conditional waits (https://github.com/scummvm/scummvm/blob/master/engines/director/score.cpp).

### Native Flash Xtra evidence and playback boundaries

- Independently verified the original 200-byte `FLSH` setting blocks for the **original cast members s1 and s2 are byte identical** in the original `.dir` (CASt resources 1941 and 1880). This proves they share settings, **not** what the Director 7 options mean. `tools/verify_cp200_flash_xtra_source.py` preserves exact hashes in `reports/CP200_FLASH_XTRA_SOURCE_EVIDENCE.json`.
- Original Flash SWF metadata: `kaboom` 25 physical ShowFrames / 12 fps; `s1` one frame / 12 fps; `s2` one frame / 12 fps; `BanDai` one frame / 15 fps; `LaserBeam` one physical ShowFrame although its header declares two / 12 fps. `s1`/`s2` transitions are **Director Score and stage composites**, not animated 25-frame Flash movies.
- `wing_flash200.js` guarantees no physical SWF frame is fabricated, restarts epochs on Xtra removal/reentry, and loops only where explicitly passed a certified loop setting. **Actual original looping settings, scaleMode, Direct-to-Stage, quality, clipping and frame-capture pixels remain unconfirmed.** Director's Flash Asset has distinct options for each of these; see https://flylib.com/books/en/1.31.1.79/1/. Older original-video comparison favored `showAll` or `noScale` candidates, without resolving which matches native Director. CP200 makes no arbitrary choice.
- `wing_score_stage200.js` uses the new guarded Flash timeline with CP199's recovered palettes, ink candidates and original-score compositor. The CP184 research Strobes/Flash stage captures remain explicitly provisional.

## Reproduction and tests

Run `python audit200.py` from this checkpoint root. It executes the entire inherited CP199 regression (`audit199.py`, which includes 165 CP197-era checks, 6 CP198-era checks and 4 CP199 groups); then runs the new CP200 WebAudio GainNode/tick-fade, cancellation, busy/independent channel, overdue event debt and original Flash timeline test; production page fake-DOM boot/pause test; original RIFX option parity verifier; original `.dir/.dcr` SHA-256 and six new JS syntax checks.

- `reports/CP200_FULL_AUDIT.log`: full passing test log.
- Actual Android page: `android_studio/app/src/main/assets/game_cp200.html` and `wing_app200.js`. Native Android launcher now points to this page and Gradle version is bumped to 200.
- Android SDK/Gradle build and **Motorola Razr Fold hardware gameplay/audio tests were not performed**. No APK should be labeled playable until the real title → grid → complete animated battle → return → repeated battles → victory/defeat path is recorded and compared with original `68502.mkv`.

## Next highest-value native fidelity work

1. Decode original 363-frame **tempo and Score sound-channel cells** from the native VWSC, including tempo waiting directives. Do not infer this from SWF frame rates, Lingo animation callback counts, or the current compatibility tick.
2. Verify original `go`/`exitFrame`/`prepareFrame`/`enterFrame` ordering with native Director 7 or measured ScummVM playback on this game, then replace the limited frame-change witness with exact callback events.
3. Recover the **Flash 7 Xtra `FLSH` option schema** or inspect the original file in a running historical Director 7, especially scaleMode, loop, quality, directToStage and stage snapshot semantics. Compare source-rendered candidates with original actual stage pixels.
4. Verify audio graph and fades on the Razr Fold (including fold/unfold and source channel 2/3/4 while channel 1 fades); no current source-only test can replace this.

This checkpoint closes a **known 100 ms vs. 100 ticks ambiguity** and a **known missed-controller-tick bug**, not the general original-runtime fidelity problem.
