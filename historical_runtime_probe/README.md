# CP202 Native Director 7 runtime probe — controlled evidence protocol

**No native Macromedia Director 7 runtime is present in the CP202 development environment. This package is an executable/procedural probe for a licensed working Director 7 installation, NOT a native trace or validation result.** DO NOT modify the only copy of `Auway_FG-Y-Gundam-Wing-Assault_original.dir`.

## Callback observation in Director 7

1. In a new, independent **Director 7 test movie**, create 4 frames with native tempo 20fps and a sprite spanning all four frames. Set the Score frame script on frames 1–4 to `CallbackFrameScript.ls` and the sprite behavior to `CallbackSpriteBehavior.ls`, and put `CallbackMovieScript.ls` into a movie script.
2. Open the Message window and play. Copy the `CP202|` output in order. The script includes an optional controlled same-frame `go the frame` to test whether `exitFrame` executes on loops, and a controlled nested `go` to test continuation; instructions are in the frame script. Record elapsed `the ticks`, not wall clock alone.
3. Repeat under the **actual original Wing Assault movie** on a duplicate editable `.dir`, attaching observation-only hooks where they do not replace existing frame scripts, or instrument the original scripts with the same `put` probes. Without this second step, the test-movie results cannot certify Wing Assault's full callback order.
4. Manually convert lines to JSONL `{ "event": "exitFrame", "frame": 114 }` and run `python cp202/compare_callback_traces.py native.jsonl replica.jsonl`. It will report the first mismatch and fail closed if input is missing. The comparison must use genuinely independently recorded traces.

## Flash Asset Xtra configuration experiment

1. Open a **duplicate** `.dir` with the matching Flash Asset Options/Flash Asset Xtra installed. Read `the scaleMode of sprite ...`, `the loop of sprite ...`, `the directToStage of sprite ...`, and `the quality of sprite ...` on the actual Flash sprite. Use `FlashXtraProbe.ls` one property at a time; if a property isn't supported by that Xtra revision, log the error rather than substituting a modern implementation.
2. Save an independent duplicate `.dir` **after each one-property change**. Use the existing CP201 native FLSH extractor to extract the records again; save each record's hex into its own `.hex` file. Compare the unchanged member's original settings versus each mutated copy using `python cp202/flash_record_audit.py --before base.hex --after changed.hex`.
3. Only accept a property offset as decoded if **two independent toggles round-trip** and a *control* export (no change) leaves that location unchanged. Compare 3+ different Flash members with the same Xtra build, because offsets can include cast geometries or version-specific padding.
4. Do not conclude that matching `s1`/`s2` records prove any particular `scaleMode` or Direct-to-Stage value. The current evidence only establishes byte-identical native records, and the SWF image frame rate independently.

**Relevant 1998 sources:** Bruce Epstein, *Lingo in a Nutshell*, Chapter 2 event/message ordering; contemporary Flash Asset Xtra behavior at director-online.dasdeck.com; later Macromedia scripting reference confirming stage draw between `prepareFrame` and `enterFrame`. Later MX documentation is not automatically Director 7 equivalence.
