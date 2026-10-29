# Gundam Wing Assault CP192 — Android device test build

**Status:** Source project instrumented for Android trace export, not a built APK and not an emulation-fidelity claim. The Java/Gradle toolchain is not present in the ChatGPT build sandbox, and external downloads are DNS-blocked. CP191's original single-instance source game, CP86 movement, CP87 AI, CP168 damage, CP170 commit, and CP187–191 continuation code remain unchanged.

## Fastest way to produce a real debug APK — Android Studio on Windows

1. Install Android Studio from the official Android developer website. In SDK Manager install **Android SDK Platform 35**, **Android SDK Platform-Tools**, and **Android SDK Build-Tools 35.0.0**. Let Android Studio use a compatible bundled JDK (AGP 8.7.3 requires JDK 17; JDK 17 is the conservative choice).
2. Unzip the **CP192 Android Studio Project Only** package. Open the folder containing `settings.gradle` in Android Studio.
3. With network access on your PC, let Gradle sync and download Android Gradle Plugin **8.7.3** and Gradle **8.9**. The project does not include a Gradle wrapper JAR; Android Studio can provision its own Gradle installation. If it cannot, install Gradle 8.9 and run `python build192.py --build` from the project directory (ensure `ANDROID_HOME` points to your SDK).
4. Choose **Build > Build APK(s)**. Android Studio should generate `app/build/outputs/apk/debug/app-debug.apk`. **Do not rename a ZIP or reuse an older APK**. It must genuinely be compiled from this source.
5. Verify the APK exists and is nonempty. Optional check: `python build192.py --build` with `gradle` and the SDK on PATH, which validates the resulting APK's ZIP integrity and required classes/assets.

## Alternative: private GitHub Actions build

* Only use a **private** GitHub repository: this project contains extracted copyrighted commercial-game materials. Do not upload it to a public repo or share the assets publicly.
* Upload the contents of this **Android Studio project only** as the root of the private repository. Keep `.github/workflows/cp192-debug-apk.yml` in place.
* Open the repository's **Actions** tab, select **Build CP192 Android debug APK**, then **Run workflow**. A run requires GitHub-hosted runners/network access and whatever Actions quota or billing restrictions apply to your account.
* When the run succeeds, open it and download the artifact **Gundam-Wing-CP192-debug-APK**. Extract its `app-debug.apk` and SHA-256 text file. An artifact is not available until the workflow actually succeeds. A debug APK is installable for testing, but it is not production-signed or Director 7 parity-certified.

The separate **full source archive** contains `.github/workflows/cp192-full-debug-apk.yml` at its root if you instead create a private repository from the entire reconstruction project; the workflow builds `android_studio/`.

## Razr Fold acceptance test

1. Enable Android's **Install unknown apps** permission for the file manager handling the APK, or use `adb install -r app-debug.apk` after enabling USB debugging. The CP192 app ID is `org.finalfade1.wingassault.source`; it updates CP191 research installs with a compatible signature and installs **alongside** old `com.finalfade1.gundam` prototypes.
2. Open **Wing Assault CP192 (Research)**. Consent to clearly flagged compatibility mode, press **Start source gameplay**. Observe source frame 89 and whether the original stage is drawn.
3. Select Gundam 93 and walk the source-verified route to cells 35 → 36 → 37 → 38 (the recovered AI also acts). Test battle weapon choice, **ATTACK**, damage, results, and automated retreat. Exact native Director scheduling and graphics parity are not assumed.
4. Trigger a **second and third battle** without leaving the application. Check whether armor, positions, neutralized enemies, and AI turn ownership persist. **Record the first blocked mode or unexpected behavior; do not simply restart silently.**
5. On both folded and unfolded screens, test touch coordinates, stage scaling, button hit areas, rotation/reflow, pausing/resuming, audio looping and duplicated sound. The source gameplay does not auto-resume on focus regain by design.
6. Press **Export trace (Android Save dialog)**. Pick **Downloads** or another location in Android's system file picker, then send the resulting `Gundam_CP192_Source_Trace.json` alongside screenshots or a screen recording. This action uses `ACTION_CREATE_DOCUMENT` and does **not** require broad storage permissions.

### Optional adb diagnostics (Windows PowerShell)

```powershell
adb devices
adb install -r .\app-debug.apk
adb logcat -c
adb logcat -v time -s WingAssaultCP192 chromium AndroidRuntime > .\Gundam_CP192_Android_Log.txt
```

Stop logcat with Ctrl+C. Attach the exported JSON trace and `Gundam_CP192_Android_Log.txt` if troubleshooting. There is no live device connected to this environment, so on-device results must be supplied from the phone.

## Known limitations preserved

* Neutralized battle *initiator* event path is explicitly blocked instead of being guessed.
* Exact native Director 7 `go` continuation, source RNG seed, event clock and Flash `scaleMode` remain unverified.
* Strobes slot-overwrite modeling for repeat battles is explicitly provisional.
* Complete naturally occurring victory/defeat, all character routes, native stage palette/ink parity and properly synchronized audio require real playtests.
* The game screen currently uses a source-derived renderer with compatibility modes and developer HUD. It is **not** an Android-native remaster certified pixel identical to Shockwave.
