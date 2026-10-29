# Gundam Wing Assault — CP202 private GitHub build starter

## Purpose and preservation
This repository package is based on **Gundam Wing Assault CP202 Full Reconstruction Checkpoint** (2026-10-22). All archived historical assets and reconstruction scripts were retained byte-identically. Only the active GitHub Actions workflow and new CI helper files were added; the obsolete CP192 root workflow was moved byte-identically to `ci/historical_workflows/cp192-full-debug-apk.yml` to prevent it from breaking CP202 builds. The still-relevant nested Android-only workflow remains untouched.

**Private repository only.** The project includes recovered game assets / Macromedia source not licensed for public redistribution. Do not post the archive to a public repo, publish game assets, or redistribute APKs without appropriate rights.

## Create the repository and run the first build
1. Extract this ZIP locally on your Windows 11 PC.
2. Open **GitHub Desktop** > **File** > **Add local repository**, choose the extracted folder, and select **Create a repository here** when prompted. Commit the imported source, then select **Publish repository**. Name it `gundam-wing-assault-android`, keep **Keep this code private** checked, and publish. Do not first create a remote repo if using GitHub Desktop's Publish option.
3. Open your repository on GitHub > **Actions** > **Gundam Wing Assault CP202 - test and build Android APK** > **Run workflow**. GitHub also starts the workflow on push to `main`.
4. On success, open that run > **Artifacts** > **Gundam-Wing-CP202-Android-debug**. This ZIP contains `app-debug.apk`, a validation report, and SHA-256 checksum.
5. Install `app-debug.apk` on the Motorola Razr Fold for device verification. Export CP202 traces and record gameplay errors; a green CI badge proves only source tests and APK compilation, not 1:1 Director 7 or Flash Xtra fidelity.

**Command-line alternative:** Create an empty **Private** GitHub repository without a README, then in the extracted folder run `git init`, `git add .`, `git commit -m "Import preserved CP202 and GitHub CI"`, `git branch -M main`, `git remote add origin https://github.com/finalfade1/gundam-wing-assault-android.git`, `git push -u origin main`. Do not use the GitHub browser file uploader for over 1,000 source files.

## Signing key note
The runner uses Android's ephemeral debug key unless you add the optional GitHub Actions secret `GUNDAM_DEBUG_KEYSTORE_BASE64`, containing the base64 of a **standard-format Android debug keystore** (alias `androiddebugkey`, store/key password `android`). Keep the raw keystore off GitHub. Use one stable debug key for subsequent runs if you want Android to accept APK updates without an uninstall. Existing CP192-197 test APKs may have been signed with a different key; those versions might still need uninstalling first. Never put the keystore, passwords, or original private app-signing keys in commits.

## What CI executes
1. `python cp202/audit202.py`: inherited original score and source/Flash-record checks, CP202 witness, all historical executable tests.
2. `python -m unittest discover -s tests -p 'test_ci_*.py' -v`: synthetic-only fail-closed tests of the APK validator.
3. Java 17 + Android SDK 35 + AGP 8.7.3 / Gradle 8.9: **actual** `gradle :app:assembleDebug`.
4. `python android_studio/validate_cp202_apk.py`: APK ZIP integrity, compiled DEX/manifest presence, exact byte matches for CP202 web launch assets, checksum.

## Current limitations
- CP202 still lacks an independent runtime trace from actual Macromedia Director 7/Flash Asset Xtra. This is necessary for authentic nested `go` timing and historical Flash option decoding.
- Existing palette/ink blending, animation/effects, enemy turn and weapon visuals, audio fade behavior, and win/loss state need continued reference-footage + Razr Fold validation.
- CI does not run an Android device or simulate native Director 7. It does not assert behavior it cannot verify.

## Commands for local checks
Run at repository root:

```bash
python cp202/audit202.py
python -m unittest discover -s tests -p 'test_ci_*.py' -v
```

The first two tests can run without Android SDK, but APK compilation requires the Android build toolchain. All the original `.dir`, `.dcr`, `.swf`, cast recovery, gameplay engine and CP202 diagnostics are preserved; no experimental game logic rewrite was introduced in this package.
