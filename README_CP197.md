# Gundam Wing Assault CP197 — source-verified device failure investigation and repair

## Status and scope

This is **not** a 1:1 Macromedia Director 7 game or a complete Android reimplementation. It is a preserved CP196 project plus a verified correction to one hard production lifecycle race. It remains an interim test build, not a historically certified release.

The new 32.5-second Android recording `69367.mp4` shows a colored but wrong-palette briefing, static/improperly oriented combat composition, incomplete music, and an explicit failure after battle return: `CP191_LIFECYCLE:PERSISTENT_GRID_NOT_PLAYER_READY`. The video's AAC audio decodes to near-silence (mean/max -91 dB); that cannot by itself establish if music was muted in the app or omitted by the phone recorder.

## Reproduced root cause

- The CP194/196 unified controller considered frame 89 + source state `GRID` immediately available for new taps, even though CP188/189 had committed combat damage and were still completing retreat and CP191's guarded encounter rearm.
- A premature `SELECT(93)` could set `grid.selected=93` during this phase. CP191 legitimately then rejected the non-idle grid with `PERSISTENT_GRID_NOT_PLAYER_READY`, halting all gameplay.
- `cp197_audit/variation_probe.js` (preserved separately) reproduced the error in **24/24** varied first-battle cases. Every failure had `grid.turn=1`, `motion=null`, `selected=93`, `encounter=null` at the exception.
- New `wing_event_guard197.js` subclasses the existing original-score/CP191 controller. It blocks all gameplay inputs between committed combat and full return/rearm, without altering movement, AI, combat mathematics, scoreboard, or Director frame order. The event clock continues to execute the original tail.
- The identical 24-case probe and the new independent CP197 regression pass **24/24** and assert that the original engine rearms, damage commits once, and player input is then restored. These are source tests, NOT Razr Fold certification.

## Audio and rendering fidelity gaps — no false fixes

1. The original main score requests palette `-8` (Web 216) over frames 1–314 (historical CP84 `PALETTE_TIMELINE_AND_INK_FLAGS.json`); original source bitmap palettes and native Director's pixel/ink compositing are not yet reproduced. CP196's first screens are still old V8.21 calibrated graphics. 1:1 intro color therefore **not achieved**.
2. Source frame 114 uses the **same** source cast `Laser` (member 66) for slots 5 and 6, but slot 5 has ink 8 (`Matte`) and slot 6 ink 36 (`Background transparent`). Ink 36 is a transparency compositing mode, not evidence of an automatic horizontal reflection. Original enemy weapon facing and embedded sprite transforms have not been independently reconstructed, so no made-up mirror fix was introduced.
3. All 11 original 22.05 kHz mono PCM samples remain bundled and unchanged, but CP194 audio still derives much soundtrack scheduling from scene state rather than the complete original Director event/sound channels. Exact music timing and device playback remain **unverified**.
4. Flash Asset Xtra scaleMode, Director 7 timing, stage palettes, complete film-loop transformations, defeated-initiator retreat, and naturally attained victory/defeat are not historical-parity certified.
5. The APK is a correctly signed **asset-only** rebuild over the user's original CP192 compiled WebView shell, **not** a fresh native Android compilation. Its APK metadata retains CP192's native version label. Native code and manifest are unchanged.

## Tests and preservation

- `python audit197.py` — **165/165 checks** (CP195/196 preserved source tests, additional 24 varied battle-return cases, launch graph and JS syntax).
- All 38 original Lingo scripts, 363 Director score frames, `.dir`, `.dcr`, original PCM and other original game assets remain unchanged.
- CP196 production files are preserved as a reference; added CP197 game entry point, controller and independent test.
- Device-install and original-game 1:1 acceptance tests are **not performed** here.

## Next historical-fidelity gate

Do not claim 1:1 fidelity until a genuinely palette/ink-correct Director compositor with actual 363-frame event/animation scheduling, complete sound scheduling, correct weapon-side transforms, full natural campaign and Android device video/audio side-by-side comparisons exist. The original `.dir`, `.dcr`, Flash movies, CP84/93 archive, V8.21 reference and 68502.mkv remain available for those tests.
