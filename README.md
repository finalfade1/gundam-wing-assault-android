# CP209 iPhone beta host

This branch is a platform adapter for the already-existing, user-supplied CP209 web runtime. Game code and content are unchanged. It is an experimental home-screen web app, not a native IPA or an App Store release.

## Test on iPhone

1. Open the HTTPS beta URL in Safari (not an in-app browser).
2. Share → Add to Home Screen → enable Open as Web App → Add.
3. Open the new icon. Use Prepare offline files while connected. Wait for all files to verify.
4. Tap Play. Test portrait/landscape, intro and title audio, movement, battle audio, pause/mute, interruption and return to foreground. Then enable Airplane Mode and relaunch to confirm offline behavior.

The initial install is ~40 MB. Safari/iOS may evict web storage, especially when storage is constrained; if it does, prepare again while connected. JavaScript audio may require a real tap. This beta does not claim device verification or native Director runtime certification.

## Implementation

The host registers a service worker, checks exact original Git blob sizes and hashes before caching, and injects only an iOS audio/lifecycle compatibility script into the served entry document. The original CP209 runtime tree is referenced directly, not reconstructed or edited. The launcher downloads all existing runtime resources before enabling Play, allowing an auditable complete offline installation.

Do not publish or announce as a completed iOS release before a real device test. This is an unofficial fan project; original materials are subject to their respective rights and licenses.
