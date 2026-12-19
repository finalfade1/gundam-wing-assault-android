# CP209 build and verification

[Project home](../README.md) · [Release](https://github.com/finalfade1/gundam-wing-assault-android/releases/tag/cp209) · [Source at release](https://github.com/finalfade1/gundam-wing-assault-android/tree/cp209)

## Verify the download

The [original workflow run](https://github.com/finalfade1/gundam-wing-assault-android/actions/runs/50526910917) built the signed debug APK from [commit e00bd8b](https://github.com/finalfade1/gundam-wing-assault-android/commit/e00bd8be2476c4cb8a39715addaccd250d67710a). The APK in the release is the exact file from that run. Its Android package ID is `org.finalfade1.wingassault.source`. The legacy pipeline and Android version code still use 202.

```text
eea3f1270fa79e4fa56e901b0b2269ce39b7ca11f6d65e632289905af81af149  Gundam-CP209.apk
```

- **Windows** — Run `Get-FileHash .\Gundam-CP209.apk -Algorithm SHA256` in PowerShell.
- **Linux** — Save the [checksum file](https://github.com/finalfade1/gundam-wing-assault-android/releases/download/cp209/Gundam-CP209.apk.sha256) beside the APK and run `sha256sum -c Gundam-CP209.apk.sha256`.
- **macOS** — Run `shasum -a 256 Gundam-CP209.apk`.

If Android reports a signing conflict, confirm the installed app's origin before removing it. A locally generated debug key usually differs from the release key.

## Build locally

Use Python 3.13, Node 22, Java 17, Gradle 8.9 and Android SDK 35 with Build Tools 35.0.0. Set `ANDROID_HOME` to your SDK. Run these commands from the repository root in an environment where `python` selects Python 3.13.

```sh
python -m pip install pillow pyyaml
python cp202/audit202.py
python tests/test_ci_cp202_validator.py
gradle -p android_studio --no-daemon :app:assembleDebug
python android_studio/validate_cp202_apk.py
```

The output is `android_studio/app/build/outputs/apk/debug/app-debug.apk`. Local builds use Android's local debug signing configuration. Keep private signing credentials out of version control.

## Preservation notes

The runtime uses the recovered Director score at 20 frames per second and keeps the original 432 × 330 stage proportions. Ending beams are approximated, full-screen flashes are softened, and one unavailable sound member is skipped. Some palette values and Flash behavior remain estimates.

- [Android app and runtime](../android_studio/app/src/main/)
- [Battle and restart tests](../tests/battle-display.cjs)
- [Encounter tests](../tests/continue-fight.cjs)
- [Build workflow](../.github/workflows/cp202-android-ci.yml)
- [CP208 source](https://github.com/finalfade1/gundam-wing-assault-android/commit/3dcfd76b3a33d070f60e45efb5ad7b30f909ee71)
- [Director research archive](../README_CP202.md)
- [Both endings, with spoilers](cp209/Gundam-CP209-Endings.mp4)

Earlier checkpoint files at the repository root are kept at their original paths for the historical audits. Start new work on a branch from `main` and keep the `cp209` tag fixed.
