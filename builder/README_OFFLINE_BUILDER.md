# Gundam Wing Assault — Offline APK Patch Builder

## What is proven

This method **does not compile Java or native Android code**. It keeps the previously device-built CP192 APK's `classes.dex`, `AndroidManifest.xml`, and `resources.arsc` byte-for-byte, including their ZIP local offsets. It swaps the source game's launch page to CP193 content and adds/updates CP193's `assets/` resources. It signs the resulting APK with a **new, dedicated debug-only RSA-2048 APK Signing Scheme v2 identity**.

For CP193, the only native Java code change from CP192 is a one-line `WebView.loadUrl` switch from `game_cp192.html` to `game_cp193.html`, so replacing the contents of the `game_cp192.html` asset achieves the equivalent page load **without changing Java code**. The original CP193 Android build's version code and display label are **NOT updated** by this process: the retained manifest still identifies CP192. This is an asset-layer test APK, not a Gradle-built CP193 release.

## Validation of first artifact

- Original user-built CP192 package: `/mnt/data/app-debug.apk` (signed and installed on device in prior testing).
- Source project: `Gundam_Wing_CP193_AndroidStudio_Color_Audio_Debug_Project.zip`.
- Output: `Gundam_Wing_CP193_Offline_Debug.apk`.
- 54 new assets added; only the original `assets/game_cp192.html` byte contents updated.
- 621 of 622 CP193 source assets directly match the APK; the single deliberate exception is the CP192 HTML entry alias, which contains the **CP193** page instead of the archived CP192 page. That page's contents match CP193 exactly.
- 95/95 packed `.js` files pass Node JavaScript syntax checking.
- Original CP192 DEX, binary manifest, and resource table unchanged; ZIP entry offsets unchanged.
- APK ZIP CRC and signing-block structure pass verification.
- APK signature checked against Android v2 SHA256 chunked content digest and RSA signature; tampering with one byte makes this verification fail.
- Independent check: the same verifier validates the already-device-built CP192 APK's v2 signature.

**Not tested:** installation on Android, launch inside Android WebView, original colors/music fidelity, frame-114 crash resolution. These require a phone test. Browser smoke test was blocked by this environment's navigation policy.

## One-time installation limitation

The original `app-debug.apk` was signed on the user's computer. Its signing private key was not uploaded, so the offline builder cannot reproduce that signing identity. The output is signed with a **different DEBUG key**. Android therefore cannot update the existing CP192 installation in place. **Uninstall CP192 first** (which deletes that app's local data), then install `Gundam_Wing_CP193_Offline_Debug.apk`. Keep the CP193 debug signing key privately backed up for future offline builds. Do not upload the debug key to a public repository.

## Build the next asset-only version

Requires Python 3.10+ and `cryptography` available in the environment:

```
python offline_build.py \
  --base app-debug.apk \
  --source Gundam_Wing_CP193_AndroidStudio_Color_Audio_Debug_Project.zip \
  --page game_cp193.html \
  --keys ./private \
  --output Gundam_Wing_CP193_Offline_Debug.apk
```

For a future CP194 project containing `game_cp194.html`, change `--page game_cp194.html` and provide its source ZIP. The builder currently targets the **original CP192 host APK**. Only asset-layer changes can be applied this way.

## When a full build is still required

Android Studio, Gradle, the Android SDK, or a hosted build runner remain required if Java code, app manifest, native `.so`, compiled resources, app version, or permissions need modification. This utility must **not** be used to conceal such differences. Building native changes from source remains the more general long-term solution.

## Security

The offline builder's generated key is **DEBUG-ONLY**. The key in `private/` gives whoever possesses it the ability to sign updates to this debug app ID. Never use it to sign a production app or publish it in GitHub.
