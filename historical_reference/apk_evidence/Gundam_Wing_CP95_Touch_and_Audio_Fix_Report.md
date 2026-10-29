# Gundam Wing Assault — Checkpoint 95 touch/audio repair

## User-provided device evidence

Inspected `/mnt/data/68825.mp4` (65.09 s, 1080 × 1200 H.264 video). The on-device CP94 WebView displays the source-derived grid, but interactive gameplay is not intuitively accessible and the user reports unit taps/moves do not work. The video's recorded audio track is effectively digital silence (FFmpeg volumedetect −91.0 dB mean/max). A silent recording is not itself proof of a particular hardware or WebView audio fault.

## Root causes and code corrections

1. **Tiny input targets and poor feedback.** Checkpoint 94's source-grid code only accepted pointer taps within 20 game-coordinate pixels of each unit, and it did not show distinct, prominent touch targets or a direct movement workflow. Checkpoint 95 adds an independently layered 432×330 transparent input canvas with a 36-pixel unit hit radius, 30-pixel destination hit radius, green unit rings, gold legal-cell markings, pointer and touch fallback, and immediate status feedback. The original source-derived legal-move checks remain mandatory. A unit/destination dropdown is a backup for inaccurate screen-coordinate mapping.
2. **Movement progress hidden behind research controls.** Checkpoint 95 dispatches a source-valid player move to the existing CP88 scheduler and ticks recovered `MOVEIT` interpolation at a *research-test* rate until the next safe boundary. The test rate is **not** original Director timing. Automatic AI, unverified battles, and post-battle continuations remain gated.
3. **Music opt-in buried below the fold.** Existing sound bank initializes with `enabled=false` and `allowLoop=false`. Checkpoint 95 adds a visible `Play original fight music` button; the tap explicitly enables the original PCM playback, requests the `gundam_fight_loop` on **channel 2**, and exposes a media-status message. Movement sound effects use channel 1, preventing them from replacing music. On WebView instances without Web Audio, the test app can try the bundled original WAV through HTMLAudio (with a possible seam gap).
4. **App usability.** App starts directly in compact test mode, with a control to reveal the full research view when needed.

## Packaging

- APK: `Gundam_Wing_Assault_CP95_Touch_Audio_Signed.apk`
- Android package: `org.finalfade1.winglab95` (separate from CP94; CP94 is untouched)
- Version code/name: 95 / 0.95-touch-audio
- `targetSdkVersion=28`, `minSdkVersion=23`, no internet permission
- Reuses CP94's **legacy compiled WebView launcher DEX** unchanged, because Android SDK/Gradle are absent; does not compile newer native Android project source.
- Signed with a new *local test* RSA certificate using APK signature schemes v1 and v2.
- APK SHA-256: `78e89a54d90aa90f7bb058e557bf58a4fe088f6e35f79f08f23d29f3f9796042`
- Certificate SHA-256: `318ba8550700e2ee1f1006a2a2d8fae3241da7d6927e54b240c9d9206439c3ee`
- 503 ZIP entries, 496 web assets.

## Actual checks completed

- APK ZIP CRC validation: pass.
- Android manifest/package/launcher/resource and no-network-permission inspection: pass.
- Existing launcher DEX is preserved exactly: SHA-256 `9d1e5eae3bcf98e9e4604a4cd49ccd80474a40cca30acdd4be72b7ac0ab5fa0f`.
- Signature v1: `jarsigner -verify` pass; signature v2: RSA and whole-APK content-digest verifier pass.
- All 31 shipped JavaScript files: `node --check` pass.
- Source-grid/movement and music-input simulated UI test: pass. It selects source unit slot 91 by touch coordinates, starts a legal move, completes recovered `MOVEIT` ticks, and requests the original fight loop on channel 2 with user gesture. **This is a mocked DOM test, not a Razr Fold touchscreen/audio verification.**
- All native source media and previous gameplay modules remain packaged.

## Razr Fold acceptance check — pending actual device test

1. Install the CP95 APK separately. Open **Wing Assault Touch Test**.
2. Green rings should appear around selectable player Gundams on the grid. Tap one: the message below the board should show its name. Tap a gold destination: movement should visibly advance. If either tap fails, use the Gundam and Legal destination dropdowns, then tap `Move to selected cell`. Record the status text.
3. Tap **Play original fight music**, with media volume raised. Then **Test click sound**. The music should not be stopped by the click because it uses another channel. Report the Sound status message if still silent.
4. If the bot turn or a battle stops, that is an intentionally unresolved source-model boundary, not proof of a finished playable game.
5. Test folded and unfolded layouts. The older native launcher may still have WebView lifecycle limitations.

## Remaining work

Actual installation, touch mapping, and audio on device are not verified. The research prototype does not yet reproduce all original Director event sequencing, AI automation, palette rendering, or battle transitions. A proper modern Android SDK build remains preferable to repackaging the old WebView launcher for a later release.
