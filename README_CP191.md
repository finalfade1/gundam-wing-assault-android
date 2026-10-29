# Gundam Wing Assault — CP191 persistent source battle lifecycle

**Build status:** Integrated source project, Android Studio compatible; no APK compiled and no Razr Fold device test in the current environment. **This is a research compatibility port and not a complete certified Director 7 reproduction.**

## Baseline and central architectural finding

CP190 consolidated the original-score event dispatcher and one CP86 source grid, CP87 AI, CP168 original FindWinner adapter and CP170 encounter bridge. The CP190 controller explicitly blocked every battle following the first because CP170's single-open / single-commit wrapper flags were never rearmed. These are safeguards for **one encounter**, not an original game mechanic mandating a fresh battlefield every fight.

CP191 reuses the *same instances* of CP86, CP87, CP168, CP170, the CP175/181 dispatcher, and CP176–189 source handlers. It does **not** replace FindWinner calculations, create a second Director scheduler, reconstruct the roster, or discard positions, armor, AI cycles or the recovered original movie score.

New `source_encounter_lifecycle_cp191.js` owns a **guarded post-battle rearm**. It requires frame 89 after the original frame-165 `GridPlay` navigation, all 90 source `MovieState=1` constructor callbacks, exactly one previous damage commit, stable gArmorList / gGridList, validated unit positions and occupancy, no pending motion or new encounter, and an unhalted dispatcher. It records a completed battle history before updating only the old one-encounter wrapper flags. CP168's original damage log and monotonically increasing sequence are preserved, and the CP170/176/186/188/189 handler listeners remain registered **once**.

The original `ConvertTopict.new` script assigns `gStobeN=0` at each creation. CP181 had incorrectly treated its global as a permanently single-use lifetime, and CP182's research-only Strobes cast rejected repeat use of member slots 1 and 2. CP191 explicitly archives the prior frame-capture checksums and resets ONLY this research-model candidate cast slot state on a fully completed battle. **Overwrite behavior in a real Director 7 Flash/Strobes cast remains uncertified**, and this must never be represented as authentic cast serialization.

The separate source-go and sprite scheduling uncertainties are unchanged. Re-arm is based on source-corroborated lifecycle checkpoints, not a claim that native Director's suspended call stack has been fully emulated.

## Implemented integration outcomes

- **Consecutive battles, persistent world:** verified 3 battles from a single session, without a new `startit`, AI or grid object. CP170 commits one damage result for each, then re-arms only after a completed source return.
- **Nonlethal return:** original GundamScript/BotScript retreat behavior, CP86 movement, and CP87 AI remain integrated as before.
- **Lethal defender (not initiator):** where the original `Back to the grid` script requests no retreat and an `Ozmove` call, CP191 executes the existing CP179/180 source AI adapter at the restored frame-89 score, rather than manufacturing a unit retreat. Dead bots remain `alive=false`, have armor 0, and are hidden by the original `MovieState=1` constructor branch. Continued movement and a subsequent battle against another still-living bot were tested.
- **Original terminal label:** the literal frame-165 tail is validated against the source conditions (`all bots <=0` -> `GundamWin`; `all Gundams <=0` -> `BotWin`). A **clearly seeded near-victory fixture**, not a natural completed campaign, reaches the recovered `GundamWin` score label at frame **266**. `BotWin` label is 176, but its complete real-game path has not been end-to-end tested. Native graphics and Director `go()` stack behavior on terminal screens are not certified.
- **Android integration:** the package launches `game_cp191.html`, preserves the prior `game_cp190.html` and full diagnostic `index.html`, retains original media, and updates the UI to report the running encounter count, completed battle count, source lethal tail, and original terminal score. Application ID remains `org.finalfade1.wingassault.source`; earlier original V8.21 test apps remain separately installed.

### Real-world sequence tested (no artificially seeded armor)

Gundam 93 moves legally through original cells **35 → 36 → 37 → 38** and attacks enemy 99. The enemy's armor falls from **4 to 2**, and Gundam 93 retreats to 37. A second legal attack against enemy 99 reduces its armor from **2 to 0**; enemy 99 is hidden and CP191 executes the no-retreat + existing Ozmove source tail. Gundam 93 then fights a *different* enemy, **105**, by moving to cell 39 and returns to cell 38. The original persistent grid, updated armor, AI operations and previous dead-unit status remain intact throughout. This is covered by `tests/verify_cp191_mixed_battles.js`.

A separate test performs three full consecutive battles in the same position using two recovered **LASER/LASER tie** weapon branches after an initial damaging ATTACK. It proves the CP182 stage capture candidate re-use, original handler identity, and **one grid commit per encounter**.

## Independent audit

Run `python tools/audit_cp191.py` in the full archive to repeat all executable checks. The audit executes all locally available historical fixture tests, excluding only CP190's now-obsolete `verify_cp190_dom.js` launcher-path assertion; `verify_cp191_dom.js` supersedes it. Includes four new CP191 gameplay tests, CP191 DOM integration, two original-source SWF tests, JavaScript syntax, and reproducible APK-toolchain readiness check.

- **58 / 58 validation commands passed.**
- **897 / 899 CP190 inherited files SHA-256 identical**. The only intentional inherited changes are `android_studio/app/build.gradle` (version) and `android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java` (new offline entry point / pause namespace).
- All **38 original Lingo files**, **363 original score frames**, original `.dir`, `.dcr`, source media and historic regression files remain preserved.
- `.dir` SHA-256: `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`.
- `.dcr` SHA-256: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- `CP191_AUDIT_RESULTS.json` lists each executed command and verification flags; `CP191_FILE_MANIFEST.json` provides full per-file SHA-256 hashes.

## How to run

**Desktop browser research preview:** In `android_studio/app/src/main/assets`, run `python -m http.server 8000`, open `http://localhost:8000/game_cp191.html` and explicitly check the experimental source compatibility consent. This is the bundled WebView HTML, not a native Director emulator.

**Android Studio debug APK:** Open the `android_studio` Gradle project, install SDK Platform 35 / Android Gradle Plugin 8.7.3 and Gradle 8.9, then select **Build → Build APK(s)**. Or run `python build191.py --build` with SDK Platform 35 and Gradle on PATH. Android Studio's Gradle sync requires access to Google/Maven repositories on the **local PC**. The current compute environment lacks Gradle/SDK platform 35, and cannot fetch them due to network DNS restrictions. **No APK has been fabricated or signed.**

## Known blockers (must remain explicit)

1. Neutralized **initiator**: original source can request `startmoving` on a defeated sprite. This exact native Director behavior is still unknown, and is explicitly blocked rather than skipped or replaced with an invented retreat.
2. Original Macromedia Director 7 nested `go("GridPlay")` tail, event clock, sprite timing, RNG seed and Flash Asset serialized `scaleMode` remain unverified. Research mode does **not** certify those semantics.
3. CP182 Strobes cast slot overwrite in a second battle is an **explicit research candidate**; genuine Director 7 dynamic cast movement / overwrite must be independently validated when available.
4. `GundamWin` frame 266 reached only in a **declared seeded terminal fixture**. Neither a full natural victory nor a full `BotWin` defeat playthrough has passed. Victory/defeat artwork remains source-derived, not pixel parity.
5. No Android APK compiled and no actual Android touch, folded/unfolded Razr Fold, audio-timing, frame-by-frame original video or live pixel fidelity test completed here. Chromium headless rendering was also attempted but timed out under container/DBus restrictions.
6. The scoreboard and exposed source HUD are development UX, not original game's historical UI. CP84 palette/mask and CP184 Flash pixels are still explicitly provisional.

**Next:** Build an Android APK on a machine with SDK, test three encounters with exported source traces, recover Director defeated-initiator behavior, complete natural terminal routes, and validate old film-loop/audio and native Flash scale mode. Do not remove the remaining fidelity guards to make the app appear complete.
