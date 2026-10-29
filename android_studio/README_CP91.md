# CP91 offline save/resume source checkpoint

The historical DCR, previous checkpoints and all Checkpoint 90 source files remain unchanged.

Open `engine91/web/index.html` in a browser to inspect the **research prototype**. Choose **Enter focused game test**, then use the **Checkpoint 91** section to download or validate/restore a research-session JSON. Save and restore are user-initiated and cannot approve missing Director event transitions.

`engine91/android` is an **Android Studio source project**, not a compiled APK. Import it with a local Android SDK (compile/target 35, Java 17), build, and test on a physical Razr Fold. The local Android slot is app-private. The WebView is intended to load bundled `file:///android_asset/` content only.

Run `node test91_session.js`, `node test91_ui.js`, `python test91_project.py` and `python test91_android_java.py` to reproduce focused tests. The last test uses Java signature stubs and is not a real Android build.

See `CHECKPOINT91_REPORT.md` for evidence limits.
