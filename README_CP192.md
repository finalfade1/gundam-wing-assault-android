# Gundam Wing Assault — CP192 instrumented Android build project

**Latest CP192 checkpoint.** No APK was compiled in this environment. This deliverable is a reproducible source project and private GitHub Actions debug-build workflow, plus a native Android export route for on-device trace collection. This is **not** a complete certified Macromedia Director 7 recreation.

## What was changed

1. Android `MainActivity.java` launches `game_cp192.html`, handles `ACTION_CREATE_DOCUMENT` for JSON trace exports using the document picker, and writes bounded warning/error console messages to `WingAssaultCP192` logcat. Android runtime permissions and the offline-only WebView model remain unchanged.
2. `game_cp192.html` and `source_game_cp192_ui.js` are new diagnostic UI entry files. They reuse CP190/191's **exact same source gameplay controllers** and renderer. The old CP190, CP191 and diagnostics HTML/JS remain untouched. The UI now captures browser errors, viewport sizing, original-game event audit snapshots and an exported trace with an explicit research-mode flag. Android JSON uses the native document picker; desktop browsers retain the browser-download fallback. Safe-area padding supports newer Android edge-to-edge displays; device effectiveness is not yet verified.
3. Version code `192`, research application ID unchanged `org.finalfade1.wingassault.source`, visible application label corrected from CP190 to CP192. Older `com.finalfade1.gundam` prototype is a separate package.
4. Private GitHub Actions build files for both the Android-project-only distribution and the full reconstruction archive: Java 17, Gradle 8.9, Android SDK Platform 35, AGP 8.7.3, `:app:assembleDebug`. The workflow must actually execute remotely before an APK exists; this ZIP contains no fabricated APK.
5. `build192.py` checks real APK ZIP integrity and that the **compiled** APK contains `AndroidManifest.xml`, `classes.dex`, source HTML and JS. Local read-only `python build192.py` reports tool readiness.
6. New test coverage verifies a mock Android export call, error path, manifest/application ID/offline settings, two workflow paths, and parses `MainActivity.java` against Java 17 syntax. This Java parse does *not* type-check Android API symbols or substitute for an Android Gradle Plugin compilation.

## Full audit results

* CP192 **60/60 executable checks passed**, including all applicable historical gameplay/research fixtures.
* CP191 preservation manifest **910/913 files byte-for-byte unchanged**. The intentional CP191 edits are ONLY `android_studio/app/build.gradle`, `android_studio/app/src/main/AndroidManifest.xml`, and `android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java`.
* Original Director source still has 38 Lingo `.ls` files and 363 main-score frames, including original `.dcr` and `.dir` with historical SHA-256 hashes.
* CP191 unified multi-encounter source gameplay, original combat, motion, AI and postbattle continuation remain untouched. Nothing was rewritten or replaced to make the app appear further along.
* The toolchain check in this environment reports **Gradle not available** and **Android SDK Platform 35 not available**. Network DNS resolution is blocked, so these cannot be fetched here. **No compiled APK, signing proof, emulator test or Razr Fold test has passed in this environment.**
* Chromium page navigation was independently attempted, but sandbox browser policy returned `ERR_BLOCKED_BY_ADMINISTRATOR` for file:// and localhost. New UI was verified via Node.js DOM mocks, not rendered Android screenshots. Do not interpret the passing DOM test as device rendering parity.

## Device testing and APK instructions

Read `android_studio/CP192_README.md` for full instructions. The recommended fast route is to open `android_studio/` in Android Studio with SDK Platform 35, JDK 17, and Gradle 8.9, then select **Build > Build APK(s)**. The alternative is the **private** GitHub Actions workflow in `android_studio/.github/workflows/cp192-debug-apk.yml` and its full-archive variant at `.github/workflows/cp192-full-debug-apk.yml`. Do **not** publish recovered proprietary game content in a public repository.

Once a real compiled debug APK is installed on the Razr Fold, start source gameplay, play the CP191 multiple-battle path (Gundam 93 via 35 → 36 → 37 → 38), then test audio, touch and fold/unfold. Press **Export trace (Android Save dialog)**, select a destination and share the resulting `Gundam_CP192_Source_Trace.json` with any videos/screenshots. Optional `adb logcat -v time -s WingAssaultCP192 chromium AndroidRuntime` records Java and JS error messages. These logs let us fix actual device behavior instead of guessing.

## Fidelity guardrails

* Native Director 7 nested `go`, event ordering, exact timing, random seed, Flash scale mode and Strobes slot-overwrite remain unverified.
* Neutralized *initiator* original `startmoving` behavior remains blocked pending evidence.
* Neither naturally completed victory nor defeat is end-to-end verified on Android.
* Original artwork palette/ink fidelity and audio loop behavior are still provisional.
* The on-device test app intentionally shows a research HUD; this is not the original score UI.

**Recommendation:** Build the real debug APK using Android Studio or private CI, install it on the target phone, and export the first encountered exception/battle trace. Do not expend another checkpoint reproducing mechanics already implemented before inspecting actual device evidence.
