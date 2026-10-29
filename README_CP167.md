# CP167: Original Lingo source-first Android port

**This is an actual continuation of the existing source work, not a rewrite.**

## Preserved
- The full CP93 Android Studio project, including the original source-derived renderer, grid, AI, battle, touch, audio, and save/journal research implementation.
- All 38 previously recovered, decompiled Lingo `.ls` and matched bytecode `.lasm` listings in `original_lingo/`.
- The SHA-256-verified *original* game DCR in `reference/` (not the CP123 diagnostic movie).
- CP166 Windows/ScummVM battle investigation evidence in `reference/`, unchanged.

## Concrete source compilation performed
`MovieScript 1 - Start Script.ls` was read as **recovered original Lingo**, and its exact 16-unit roster,
16 armor values, six grid offsets, and 7 AI strategy tables were compiled into
`android_studio/app/src/main/assets/compiled_source_cp167.js`.
The CP93 data and AI/grid modules were verified to contain the exact same values *before*
changing them to reference that generated module. This removes duplicated literal copies
without altering CP93's game mechanics or introducing invented input/event timing.

**This does not mean all original Lingo has been translated or that the app now plays the
original game.** Its Director 7 event scheduling, combat timeline, palette/ink and nested
media integration still require runtime parity testing. Decompiled `.ls` files are reconstructed
readable code from compiled bytecode; the original editable Director authoring project is not available.

## Run on Android
1. Open `android_studio/` as an Android Studio project, keep Java 17, Android SDK Platform 35 and compatible Gradle/AGP installed.
2. Build and install the existing diagnostic app, not a final Wing Assault release.
3. No Python installation is needed to open/build this Android Studio project.
4. Do NOT uninstall the existing research app if you need its locally stored sessions.

Run `node tests/verify_cp167.js` on a machine with Node.js before release or in a CI job.
`SOURCE_PORT_CP167_VALIDATION.json` and `CP167_FILE_MANIFEST.json` record this checkpoint's provenance.

## Next engineering task
Compile the **remaining control-flow portions** of the previously recovered Lingo into
an equivalence-tested runtime, prioritizing weapon selection => attack/defend => FindWinner =>
post-battle transition. Reuse the verified CP93 research gameplay model and CP166 runtime
trace as independent oracles, while keeping uncertain Director event ordering explicitly blocked.
Use LibreShockwave/ScummVM to cross-check original bytecode semantics, not to redo extraction.
