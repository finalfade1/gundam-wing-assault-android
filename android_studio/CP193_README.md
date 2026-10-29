# CP193 build and device test

Open this folder in Android Studio, sync Gradle, then select Build → Build APK(s).
Generated debug APK: `app/build/outputs/apk/debug/app-debug.apk`.

Startup is `app/src/main/assets/game_cp193.html`; CP192 remains untouched for comparison.

Changes: `source_color_cp193.js` + 50 calibrated older visual assets, `source_audio_cp193.js` original CP90 PCM music integration, `source_game_cp193_ui.js` error diagnostics and original score Strobes capture compositing.

**Frame-114 crash is not yet proven fixed.** Repeat the weapon tap, export the source trace, and return it with screenshots/audio findings. Director-perfect palette/timing are still not verified.
