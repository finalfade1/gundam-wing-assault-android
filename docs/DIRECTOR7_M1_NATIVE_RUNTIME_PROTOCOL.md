# M1 — Authentic Director 7 execution witness

**Status: tools and procedure committed; NO native Director 7 execution captured or certified yet.**
This milestone must be carried out on a legitimately acquired working Director 7 installation with compatible Flash Asset Xtra. The GitHub CI runner is Linux and cannot stand in for that proprietary Windows runtime. DO NOT upload a reenactment, ScummVM trace, mocked event log, or our Android JSON as a native witness.

## Why this is new, rather than repeating CP202

CP202 already includes historical_runtime_probe/, cp202/parse_director_message_window.py, cp202/flash_record_audit.py, and cp202/compare_callback_traces.py. They have not been executed in actual Director 7. M1 uses these existing scripts as controlled probes, but first obtains a **read-only trace from the original .dir through Director's built-in Message window**. Unlike modifying the original scripts with put commands, the traceScript property/Trace button and traceLogFile permit initial observations without editing game source. A contemporary August 1999 article documents Director 7's traceLogFile method: https://director-online.dasdeck.com/buildArticle.php?id=364 . Note that actual trace formatting still requires on-machine verification; the parser fails closed on unrecognized text.

## Exact original files, checked by SHA-256

- reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir
  SHA256 1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c
- reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr
  SHA256 7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa

Do not rename/edit/re-export those originals. Open a COPY of the .dir in the Director authoring runtime, and if Director asks to save or update the movie, decline or save under a new name. Retain separate unmodified originals for comparison and the DCR provenance check.

## Windows 11 -> original-runtime environment

1. Use your existing licensed Director 7 installation if you have one and it runs with its original Xtras. If it won't run on Windows 11, use a separate offline VM with an appropriate licensed late-1990s Windows OS (Windows 98/NT 4; Windows 2000 may work but is not certified here) and a licensed Director 7 installer. **We cannot supply OS, Director, serial or Flash Xtra binaries.** Preserve a VM snapshot before instrumenting.
2. Make sure the matching period Flash Asset Xtra is installed, including the authoring-side Flash Asset Options if needed. Do not mix a modern Flash 8 Xtra into Director 7. Record Director build number and Flash Xtra filename/version; if any asset is missing or asks for a modern component, mark the trace INCOMPLETE.
3. Before running the source copy, verify the two original files' checksums on the Windows 11 host (the companion PowerShell script can do this). Move a COPY into the VM by a read-only virtual optical disc or another offline transfer. With Windows 98, VirtualBox Guest Additions and shared folders may be unavailable.
4. Inside the legacy OS, create the writable folder C:\D7CAP. Open the source COPY in Director 7. If original movie cannot open, the milestone is blocked: do not silently switch to a later Director build or another player and label it D7.

## Native, original-movie observation without changing its Lingo

1. In Director, open **Window > Message**. In the Message input pane, enter these commands **one by one**, checking the result. The syntax is period Lingo, not PowerShell:

       the traceLoad = 0
       the traceLogFile = "C:\D7CAP\WING_ORIGINAL_TRACE.txt"
       the traceScript = TRUE
       put "M1 BEGIN ORIGINAL WING ASSAULT"
       put the frame

   If traceScript is unsupported on the installed build, try the Message window's Trace button and manually capture its output. Record errors verbatim. Do **not** proceed as though it succeeded.
2. Play the original game normally with mouse input. Observe and note real outcomes, with screen video if possible:
   - A: title/menu/briefing through original grid, including music.
   - B: a **player-initiated** encounter, Score weapon selection -> attack stance -> no-input timeout (the 21st exitFrame) -> result -> **Continue Fight** -> another result -> **End Fight** -> grid/next enemy action.
   - C: **enemy-initiated** encounter, both win/loss and defeated-attacker/defender outcomes if reachable.
   Do not jump to a frame via the Message window during the reference run, change RNG, or click scripted test controls. Mark scenario as unreached instead.
3. To stop recording, in the Message input pane run:

       the traceScript = FALSE
       put "M1 END ORIGINAL WING ASSAULT"
       the traceLogFile = ""

   Confirm C:\D7CAP\WING_ORIGINAL_TRACE.txt exists, contains real "== Frame: ... Script: ... Handler: ..." entries (or another raw format), and did not capture another Director project by mistake. If not, keep the screenshot of the Message window and report what actually happened.
4. For exact original image and weapon handedness, record a lossless screenshot at a known score frame as *separate visual evidence*. A desktop recording is useful but compressed/transformed color video cannot establish the original 8-bit palette exactly.
5. Do not turn on traceLoad=2 by default: some Director 7.0 builds had bugs with that setting (see Bruce Epstein, Lingo in a Nutshell, section on traceLoad); traceLoad=0 is adequate for handler order.

## Separate controlled mini-movie and Flash experiments

After, and separate from the **unaltered movie** run, follow historical_runtime_probe/README.md with CallbackMovieScript.ls, CallbackFrameScript.ls, CallbackSpriteBehavior.ls, NativeGoContinuationFrameScript.ls and NativeGoContinuationSpriteBehavior.ls in a NEW four-frame Director movie. This tests nested-go continuation and callback ordering without contaminating the actual game. Keep its log as MINI_MOVIE (not original game). FlashXtraProbe.ls must be used on a duplicate file; save controlled one-property mutations separately and compare actual FLSH bytes with cp202/flash_record_audit.py. Do not infer Xtra fields from differing bytes alone.

## Android observation and comparison (requires native output first)

On Razr Fold, run the current permanently signed Gundam build, enter the equivalent scenario, then **gear -> Export trace** and copy the actual JSON. M1 corrected the CP202 observer to record generic CP175 CALL/RETURN events in addition to the score handler events; the Android trace is still evidence **only of our port**.

On a Windows 11 host or Linux shell with Python 3:

    python cp203_native/director_trace.py --original-dir reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir --original-dcr reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr --native-log WING_ORIGINAL_TRACE.txt --frames 114:149 --native-runtime "observed Director 7 build" --flash-xtra "observed Xtra version" --out M1_result.json

To compare against device evidence, add:

    --android-trace Gundam_Source_Trace.json

The parser records the first ordered handler/frame discrepancy and fails closed for empty logs, missing required original files, the wrong binary SHA or CP202 exports with gaps. Its reference trace parser presently recognizes standard traceScript lines and earlier CP202 mini-movie markers. It **does not** assert that user-supplied text is authenticated as native, or that matching event names alone proves binary/media fidelity. A nonzero return code and INSUFFICIENT_OBSERVATIONS/ANDROID_TRACE_NOT_SUPPLIED are valid blocked states, not a failed game reconstruction.

## Evidence bundle to return

- WING_ORIGINAL_TRACE.txt (unaltered native Message output)
- Director build and Flash Asset Xtra filename/build, operating system version, display color depth
- capture_notes.txt listing scenario, action order, whether 21st tick fired, output, and observed error dialogs
- Original screenshot(s) showing weapon cast/orientation at frame 114 and combat frames 130 and 149, if possible
- Original video from the VM (useful but **not** a pixel-exact palette oracle)
- Gundam_Source_Trace.json from Android, same play scenario

Do not send licensed installer binaries, serial numbers, private Android signing keystore, or GitHub secrets.

## Acceptance gates

**M1-A:** Exact source binaries verified; licensed original game opens in Director 7 with required Xtras.
**M1-B:** Native original-game trace from title through at least one complete battle, including real 21st-tick timeout and the two distinct Continue Fight choices, plus operator actions.
**M1-C:** Native mini-movie trace records nested-go continuation and callback lifetime.
**M1-D:** Saved native Xtra property/readback and controlled FLSH before/after specimens, with no untested flag assumptions.
**M1-E:** Actual native and CP202 Android trace comparison identifies first divergence at frame/handler; unresolved events are explicitly listed.

No gate is complete simply because the M1 parser's synthetic regression tests pass. Do not release a new "1:1 accurate" gameplay build until these are satisfied or unknowns are openly bounded.
