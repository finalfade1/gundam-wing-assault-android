<img src="docs/cp209/Gundam-Wing-Icon.png" width="112" alt="Wing Gundam launcher icon" align="right">

# Gundam Wing Assault

**CP209 · Stable Android build · December 19, 2026**

[**Download Gundam-CP209.apk**](https://github.com/finalfade1/gundam-wing-assault-android/releases/download/cp209/Gundam-CP209.apk) · [Release notes and checksums](https://github.com/finalfade1/gundam-wing-assault-android/releases/tag/cp209) · [Ending preview with spoilers](docs/cp209/Gundam-CP209-Endings.mp4)

## Install on Android

1. Sign in to GitHub with access to this private repository. Download the 36.4 MB APK above, or expand **Assets** on the release page.
2. Open the APK on Android 8.0 or newer. If Android asks, allow installation from the app that opened this file.
3. Choose **Update** if CP208 is installed with the same signing certificate. If Android reports a signature conflict, check the existing installation before removing it.

The game runs offline. Tap the gear to pause, mute, or open diagnostics. The game keeps its original 432 × 330 proportions when the screen changes shape.

## What changed

- Battles accept weapon and stance taps, handle timeouts, and return to the grid after repeat encounters. Damage carries over between rounds.
- Battle music loops, backgrounds move, and destruction effects play on knockouts. The return to the grid uses the corrected palette.
- Victory and defeat use the recovered 84-frame sequences. **Try Again** resets the mission and keeps the mute preference.
- Fullscreen play, a clean start screen, and an adaptive [Wing icon](docs/cp209/Gundam-Wing-Icon.png) complete the Android presentation.

This WebView port uses the recovered Director score and game logic. The ending beams are approximated, full-screen flashes are softened, and an unavailable sound is skipped. The [14-second preview](docs/cp209/Gundam-CP209-Endings.mp4) was rendered from the game’s drawing commands and audio cues.

## Verify the approved APK

The [cp209 tag](https://github.com/finalfade1/gundam-wing-assault-android/tree/cp209) points to [the tested source](https://github.com/finalfade1/gundam-wing-assault-android/commit/e00bd8be2476c4cb8a39715addaccd250d67710a). The [original Android build](https://github.com/finalfade1/gundam-wing-assault-android/actions/runs/50526910917) passed the source audit, APK validation, and signing checks. The release preserves that signed debug APK. The SHA-256 below identifies the exact file even if installation details show the older internal CP202 version.

```text
eea3f1270fa79e4fa56e901b0b2269ce39b7ca11f6d65e632289905af81af149  Gundam-CP209.apk
```

On Windows, run `Get-FileHash .\Gundam-CP209.apk -Algorithm SHA256` in the download folder. On Linux, download the [checksum](https://github.com/finalfade1/gundam-wing-assault-android/releases/download/cp209/Gundam-CP209.apk.sha256) beside the APK and run `sha256sum -c Gundam-CP209.apk.sha256`.

## Maintenance

- Use the [private release](https://github.com/finalfade1/gundam-wing-assault-android/releases/tag/cp209) for the approved APK. Routine [Actions builds](https://github.com/finalfade1/gundam-wing-assault-android/actions/workflows/cp202-android-ci.yml) expire after 14 days and may differ from this file.
- Start future changes on a new branch from `main`. Keep the `cp209` tag fixed. The [CP208 source](https://github.com/finalfade1/gundam-wing-assault-android/commit/3dcfd76b3a33d070f60e45efb5ad7b30f909ee71) remains available for comparison.
- Run `python cp202/audit202.py` from the repository root with Python 3.13, Pillow, PyYAML and Node 22. Run `python tests/test_ci_cp202_validator.py` for packaging checks. See the [Android workflow](.github/workflows/cp202-android-ci.yml) for the Java 17, Gradle 8.9 and Android SDK 35 build steps.
- Keep the existing signing key in protected storage. Future updates must use the same certificate. Never commit the keystore or its credentials.

[Merge history](https://github.com/finalfade1/gundam-wing-assault-android/pull/2) · [Earlier Director research](README_CP202.md)
