# Wing Assault CP92 — Build and test on Motorola Razr Fold

This is **source for a research/playtest shell, not a certified finished game**. Do not distribute it as a complete port. The original asset bytes and historical Director runtime evidence gates remain open.

1. Install Android Studio with JDK 17, Android SDK platform **35**, and Build Tools for API 35. This project uses Android Gradle Plugin **8.7.3** (Gradle **8.9** recommended). The project intentionally does not bundle an unsigned/downloaded Gradle wrapper JAR.
2. Open this project folder in Android Studio, allow Gradle sync, and select **Build > Build APK(s)**. Alternatively, with a compatible `gradle` installed, run `python3 build92.py --build` from the project directory. This builds a **debug APK** at `app/build/outputs/apk/debug/app-debug.apk` if all dependencies are present; it does not certify gameplay fidelity.
3. Enable USB debugging on the Razr Fold and run `adb install -r app/build/outputs/apk/debug/app-debug.apk`. Test in portrait both folded and unfolded; rotate landscape, leave the app, return, and repeat. Check that Save/Restore retains a mid-MOVEIT state across a fold/unfold and app restart.
4. Open **Enter focused game test**, select strategy 1, choose a legal Gundam move, advance the model, and verify it pauses at an explicit choice instead of inventing AI random inputs. Run **Checkpoint 92 · Device-readiness tests** on each display and export the JSON if needed. Measurements are not uploaded.
5. In the native audio panel, enable playback with a user gesture, play the exact `gundam_fight_loop` and loop it. Listen for any seam click or stutter. Fold/unfold once while playing and check that no second sound instance starts; leave and resume to verify explicit playback is required again.
6. For combat testing, pause at the unresolved Director `go(GridPlay)` boundary. Only enable **conditional continuation** for research testing and record the assumed turn. Do not mistake it for historically verified runtime behavior.

**Build status of CP92 delivered files:** no SDK, Gradle, or device is available in the packaging environment. A real debug APK was **not** built or validated. Do not replace the prior Android app with a presumed certified build.
