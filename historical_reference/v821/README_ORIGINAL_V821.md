# Gundam Wing: Wing Assault V8.21 — Film-loop timing and effects checkpoint

Started from Checkpoint 39/V8.20, preserving all core gameplay logic, board, sprites, and audio.

## What changed
- Verified Explosions2 maps to SCVW-3148 and has 18 frames with distinct changes beginning on 1, 2, 4, 7, 10, 13, 16.
- Extracted six distinct, transparent explosion frames from the October 14 original gameplay recording; static V8.20 overlay replaced with ordered animation following the source film-loop cadence.
- Right-side explosion follows the recording. For player-side damage the image is mirrored as a documented approximation.
- No changes to combat damage/rock-paper-scissors, buttons, intro audio, or map rendering.

## Important limitation
This is a video-based visual reconstruction guided by partially decoded Director film-loop timing, **not** a complete native Explosions2 decode and **not** a final frame-perfect restoration.
The exact nested Director sprite assignments and VWSC main score remain unresolved; the source sprite assets do not become higher-native-resolution simply by interpolation.

## Resume
Edit `android_v821_explosion_timeline`, use its build_v72.py to build a JAR-stage APK, then sign with sign_v821.py using existing signer. Run smoke_v821.cjs before packaging.
