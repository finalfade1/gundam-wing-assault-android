# Gundam Wing Assault — Checkpoint 91: safe research-session persistence and Android shell hardening

## Implementation work completed

1. **Versioned research save and restore (`engine91/web/session91.js`).** Introduced a bounded, JSON-compatible research-session format containing only current grid/roster positions and armor, pending movement and encounters, original strategy choice/cycle, and scheduler pending continuation, retreat, terminal state and evidence trace. Immutable original score, roster labels, and source assets are *not* accepted from the imported document. Saving does not execute the original game or include a Director 7 event clock.
2. **Fail-closed restore and session integrity.** Restore validates format/version/source boundary declaration, a **noncryptographic FNV-1a error-detection checksum** (not security/authentication), 72 grid cells, 16 original slots, actor indexes, armor/visibility consistency, move state, occupancy and battle overlap, guarded pending transitions, bounded traces and source strategy values. It validates the complete document before mutating any live object. The existing grid/AI/scheduler object identities are retained so previously attached UI handlers continue working. No unverified post-battle event is auto-approved or resumed.
3. **Touch-first save/import UI (`session91_ui.js`).** Added browser JSON export, choose-file validation/import, current model check, and separate Android-local save/load controls. The panel is available inside the foldable playtest mode. Imported research sessions do not masquerade as historical game saves or runtime traces.
4. **Android-local private save slot.** Added `LocalDiagnosticExport.saveSession()` and `loadSession()` to the source-only WebView shell, storing JSON in the app-private files directory. Strict UTF-8 byte limits and magic/version checks are applied on write; full session contents are checked again by JavaScript on read. Writes attempt atomic replace (fallback to a replacement move when the filesystem lacks atomic move support). The user must press Save/Restore explicitly; no background persistence or game autoplay is claimed.
5. **Android WebView hardening and lifecycle.** Added local-asset origin allowlisting for navigations and resource requests; prevented cross-origin file access, universal file URL access, mixed content, and content-provider reads; continued gesture-gated audio with pause/resume and retained one WebView across supported fold/configuration changes. Kept the existing absence of network permissions. This is **source-level** validation, not a penetration test of the Android WebView.

## Verification performed

- `node test91_session.js`: **68 assertions** including initial-state save/restore, mid-MOVEIT save/restore followed by matching later outcome, synthetic collision save, pending combat pause, permission-gated conditional retreat, and rejection of corrupted, oversized, contradictory, or falsely labeled runtime-capture sessions without mutating current state.
- `node test91_ui.js`: **5 assertions** for mounted controls, export readiness, native save/load, UI resynchronization, and the browser-only bridge-missing condition (mocked DOM, not a real Chromium screenshot).
- `python test91_project.py`: exact browser/Android asset parity and static wiring; 490 shared offline files.
- `python test91_android_java.py`: `javac` syntax compilation against shallow local Android/JSONObject interface **stubs**; **NOT** Android SDK API or APK build certification.
- The full set of **20 previous implementation regression scripts for Checkpoints 84–90 passed** against their preserved prior engine directories.
- The immutable Checkpoint 90 SHA-256 baseline contains **7,340 files**; each has been reverified unchanged in this checkpoint.

## Remaining blockers and accurate status

- No installed Android SDK/Gradle build toolchain, APK output, emulator, Razr Fold test, or verified Director 7 runtime playback in this environment.
- The JSON format is a **model research save**, not compatible with original Director 7 saved data. FNV-1a detects accidental changes but does not authenticate untrusted files; validity checks are defensive, not a full security proof. The source simulation continues to require explicit choices at unresolved random and event-order boundaries.
- PCM audio sample parity is preserved, but sound loop click/perceived smoothness on Android is not yet verified.
- Original visual palette/ink, 80 main score and 256 nested-film geometry exceptions, and verified post-battle event order are still unresolved.

## Next implementation target

Build the Android project with a real SDK and run a controlled Razr Fold test (fold/unfold, sound, touch, local save/restore), while instrumenting the exact battle/event boundary in a Director-compatible runtime. Do not release an APK as faithful gameplay until that evidence is obtained.
