# Checkpoint 93 — Actual Android build instructions

This is a research-mode source port, **not** a fidelity-certified Director game.
The app application ID remains `org.finalfade1.wingassault.source`; existing CP91 local research saves remain intact. New CP93 replay journals use a separate app-private save slot.

1. Install Android Studio with Android SDK Platform 35, SDK build tools, Java 17 and Gradle 8.9 compatible with Android Gradle Plugin 8.7.3.
2. Open the folder containing `settings.gradle` in Android Studio and allow Gradle sync. A Gradle wrapper JAR is **not** bundled; use Android Studio's installed Gradle setup or install Gradle 8.9 before using the command-line script.
3. Run `python build93.py` to inspect the local build environment; run `python build93.py --build` to build `app/build/outputs/apk/debug/app-debug.apk` when prerequisites are present. Debug builds require normal Android signing and on-device install checks.
4. Enable USB debugging on the Razr Fold; install the built debug APK through Android Studio or ADB. Keep existing data if testing migration from CP91/92.
5. Test folded and open views, pointer selection, Undo/Redo, journal export/import, Android journal save/restore, legacy CP91 session restore, audio start/stop, background/resume, and the local readiness report. Export diagnostics only on an explicit tap.
6. **Do not report game-fidelity success** without comparison to an original Director 7 runtime; model-generated battle continuation and AI timings remain hypotheses.

No APK was generated in the checkpoint authoring environment because Android SDK and Gradle were unavailable and network access was disabled.
