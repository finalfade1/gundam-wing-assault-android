# Gundam Wing: Wing Assault — Checkpoint 94 Android prototype APK

## Summary

**An actual APK file was packaged and locally signed:**
`Gundam_Wing_Assault_CP94_Source_Research_SIGNED_V2.apk`

**Important boundary:** This is a research/test APK, **not** a complete or fidelity-certified port of the original Director 7 Shockwave game. The legacy V8.21 **compiled Android launcher (`classes.dex`) was reused unchanged**. The Checkpoint 93 Java `MainActivity.java` has **not** been compiled. Its source-derived HTML/JavaScript gameplay prototype and original-source recovered media were bundled inside the old WebView launcher. The app has not been installed or run on the target Razr Fold in this environment.

## Original and reconstructed inputs

- Previous installable launcher's source APK: `Gundam_Wing_Assault_V8_21_FILM_LOOP_EXPLOSION_TEST.apk`
  - SHA-256: `24a77a01ba55f2c6cda96965b96de479aa12b4dc658329096db9d07020664fd0`
  - Reused `classes.dex` SHA-256: `9d1e5eae3bcf98e9e4604a4cd49ccd80474a40cca30acdd4be72b7ac0ab5fa0f`
- Engine/media: `Gundam_Wing_Checkpoint_93_Android_Studio_Source.zip` (the latest source-based renderer, turn model, AI, sound, reversible journal, and offline data).
- Of the 494 original Checkpoint 93 web assets, **493 are byte-identical** in the APK. `index.html` is intentionally modified for integration and disclosure, and a new `shim94.js` is added, for 495 web assets total.

## Manifest and compatibility

- Application ID: **`org.finalfade1.winglab94`** (installs separately from the older `com.finalfade1.gundam` builds).
- Launcher: **`com.finalfade1.gundam.MainActivity`**, preserved from the old DEX and named explicitly in the manifest.
- App label: `Wing Assault Source Lab`.
- Version: `0.94-prototype`, version code 94.
- `minSdkVersion=23`, `targetSdkVersion=28` (sideload compatibility; NOT Play Store publishing compliance).
- Original forced landscape orientation removed (allow fold/display rotation; actual fold test still needed).
- Legacy `INTERNET` permission removed. All assets are bundled locally; a CSP rejects network connections and loads static local game scripts.
- The original 2010s-style launcher uses permissive WebView file access settings. Suitable for a trusted offline research prototype only; **replace with CP93's modern native WebView/asset loader before public release**.

## Save and bridge behavior

The older compiled launcher has no `LocalDiagnosticExport` Android Java object. The CP94 `shim94.js` provides compatible research-only session and journal methods using WebView **localStorage** and validates format/version/size. This is *not* the CP93 Android Java private-file save mechanism. Do not uninstall the CP94 app before exporting/migrating any research progress you wish to retain. Download buttons and file-picker import paths are **not guaranteed** with this legacy launcher because it lacks a WebChromeClient file chooser and download delegate.

## Build steps

1. Materialized existing V8.21 APK and Checkpoint 93 Android source.
2. Preserved old compiled `classes.dex` and resource table; replaced `assets/` with Checkpoint 93 recovered engine/media assets.
3. Added a research disclosure banner, explicit CSP and WebView DOM-storage fallback.
4. Patched binary Android XML: new application ID, full old launcher class name, new label/version, target API 28, default orientation, and removal of old `INTERNET` permission.
5. Packaged APK ZIP, signed with temporary local developer RSA key using `jarsigner` (APK v1).
6. Aligned uncompressed manifest and resource table on four-byte boundaries.
7. Added **APK Signature Scheme v2** RSA SHA-256 signing block and validated cryptographic content digest and certificate using an independent parser.

## Completed checks

- ZIP CRC: pass (502 APK entries).
- APK Signature Scheme v1: pass (`jarsigner -verify`).
- APK Signature Scheme v2: pass (RSA PKCS#1 SHA-256 signature and whole-file content digest verified).
- Negative mutation test: a one-byte change to the signed contents correctly fails v2 verification.
- Android manifest parsing: package/activity names, SDK fields and no permission node verified.
- Uncompressed `resources.arsc` and manifest data are 4-byte aligned.
- All 30 JavaScript files pass Node syntax parsing.
- 493 of 494 existing web assets are byte-for-byte identical to Checkpoint 93; index changed and one shim added.
- `shim94.js` local saves, malformed input, preservation and banner assertions: pass.
- Prior Checkpoint 93 regression suites run: journal 60 assertions, UI 23, transactional scheduler 30, session 68, audio 49, turn scheduler 67, source AI 61 — **358 assertions passed**.
- Original launcher DEX hash matches its source APK byte-for-byte.

## APK identity

- **Final APK SHA-256:** `7031c49fa58648c4ddc549906aaf383fb616940c7fa01147eadf463c1fe9980c`
- **APK signing certificate SHA-256:** `b6e38cdcc191bb5859bae1a36db41c061cf0c0f59e9c441cebf367ba7e7a6697`
- **Signing schemes:** v1 and v2.
- Signed with an independent self-signed developer key; Android may display an unknown-app-source prompt. No Play Store submission.
- The local debug signing keystore is not included in the public/source handoff.

## Razr Fold acceptance test — not yet run

1. Download and install this APK as a separate app. Check for successful parse and a new icon labeled **Wing Assault Source Lab**.
2. Launch offline. The CP94 orange warning banner and **Enter focused game test** control should render. Confirm images display rather than a blank WebView.
3. Enter focused mode, initialize/select a source unit, choose an eligible grid destination, and advance bounded movement and AI turns.
4. Activate the original native audio through user gesture; check for overlapping audio, loop seam click, and fold/unfold changes.
5. Save a research session/journal to the WebView fallback slot; close and relaunch; restore it and verify state consistency.
6. Fold/unfold and rotate; check layout and persisted data. The old launcher may recreate the WebView and lose *unsaved* in-memory state.
7. Do not treat the provisional combat continuation or grayscale/conditional sprite rendering as accurate original game execution.
8. Report any **Install failed**, blank/black screen, missing images, failed local save, audio doubling, or visual mismatch with a screenshot/log so we can fix the actual device failure.

## Remaining work

For a production-quality Android port, restore Android SDK / Gradle and compile the **Checkpoint 93 native Java WebView shell** (not the old V8.21 DEX). This is necessary for native file-based saving, safe asset loading, file chooser and download behavior, proper lifecycle handling, and long-term modern Android compliance. The historical Director 7 script event loop, palette/matte fidelity, automatic battle continuation and original runtime validation remain unfinished. CP94 is an **installable research prototype candidate**, not a fidelity-certified playable game.
