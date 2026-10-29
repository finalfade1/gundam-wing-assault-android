# Gundam Wing Assault — CP178 original GridPlay event-loop integration

## Scope and results

CP178 continues the original Director 7 **source-derived** reconstruction using our existing CP175 event dispatcher, CP177 true recovered `MovieScript.startit` and corrected CP70 native cast-library binding map, CP86 movement, CP87 strategy, original CP84 score, and CP75 **complete original cast member records**. It adds **16 source-identified sprite-handler ports**, a detached stateful Director sprite-property model, and regression tests. No competing combat/AI/movement systems are created. It does not claim full Director 7 emulation or full original gameplay.

**Source-verified result:** After movie frame 1 startup and an **explicit research jump** to frame89, **all 90** recovered executable native sprite behaviors are created; original `LoopOop.exitFrame` executes `startit()` and `sendAllSprites(#doyourthing)` and now holds/loops at original **frame89** for multiple ticks instead of stopping at missing `GridScript.doyourthing`. Sprite instance IDs persist between the repeated self-navigation frames. Actual natural menu-to-grid progression is **not** yet connected. A source-selectable Gundam can run original `GundamScript.mouseDown`, mark the authentic `Grid1→Grid4` destination cast members, and dispatch an original `GridScript.mouseDown` to the **existing CP86 MOVEIT model**. Each explicit Director event tick advances one saved source-derived movement step. There is no invented timer.

**Original rollover condition:** `GridScript.doyourthing` calls `mouseEnter` and `mouseLeave` based on `rollOver(sprt)` *on each native tick*, not just on new pointer entry. CP178 evaluates that branch from **explicitly supplied original sprite-channel evidence**; this is **NOT** an authentic ink/bitmap-aware Director `rollOver()` implementation, touch-device pixel hit-test, or a captured native runtime event. Source `soundBusy(2)` is also an explicitly supplied test value. Missing input stops the event, instead of inventing audio timing, bitmap opacity or target geometry.

## Critical historical audit discoveries

We consulted the complete original CP75 cast-member provenance extracted from the original internal cast records (`CAS_-2893.bin`), not just the subset of cast names appearing in the score. Earlier source stage projections relied only on CP84 `member_types` and therefore could **not resolve the original dynamically assigned Grid2, Grid4, Grid5 and Grid7 cast members**. CP75 original identifiers:

| Original cast-library 1 member | Original native name | Effect used by game's Lingo |
|---:|---|---|
| 16 | `Grid1` | Normal grid |
| 17 | `Grid2` | Hover indication |
| 18 | `Grid5` | Gundam-occupied grid |
| 19 | `Grid4` | Available movement destination |
| 20 | `Grid6` | Source grid artwork |
| 21 | `Grid7` | Enemy-occupied grid |
| 32 | `Grid6` | **Different** native bitmap sharing the same name |

The CP75 `DUPLICATE_NATIVE_CAST_LINKS.json` establishes that `Grid6` is ambiguous **even within the same original cast library**, and records `runtime_name_lookup_precedence: "NOT_VERIFIED"`. This is distinct from the earlier CP169 `Laser`/`LASER` ambiguity and the CP177 script member-number collision. **CP178 never chooses cast member 20 over 32 by guess.** The first original BotScript `CheckGrid` dynamic `Grid6` name lookup blocks at the terminal movement step. Importantly, CP178 now **preflights that ambiguity before the terminal CP86 MOVEIT update**, leaving the mover's position, the original `gGridList` and turn in their precompletion state rather than partially committing a game move before discovering the missing evidence. This is the current explicitly measured source-fidelity boundary.

The historical CP70 fix for guard sprites 104, 105, 106 is inherited intact. All historical source, sound, score, script and existing Android files are checked before packaging; other than the HTML entry point, no inherited code is modified. The complete original CP75 witness JSON files are included in `historical_reference/cp75/` to prevent the same cast-name information from being lost again. See `CP178_PRIOR_RESOURCE_REUSE_MAP.json`.

## What code has been added

- `android_studio/app/src/main/assets/native_cast_evidence_cp178.js` — native CP75 library-1 cast member identities, with source SHA.
- `android_studio/app/src/main/assets/director_battlefield_cp178.js` — bounded source handler ports: `GridScript` (`mouseEnter`, `mouseLeave`, `mouseDown`, `mouseUp`, `doyourthing`); Gundam/Bot/Guard `doyourthing`, `CheckGrid`; Gundam `mouseDown`, `startmoving`; Earth and Station `doyourthing`. Uses CP177 score/boot and the existing CP86 instance. Source stage-member, location, depth, visibility and cursor changes are actually applied to an **isolated property model**, *not* to rendered Android pixels. Director sound requests are recorded, not played.
- `android_studio/app/src/main/assets/director_battlefield_cp178_ui.js` and the appended CP178 research controls in `index.html` — opt-in diagnostic control panel with explicitly labeled **manual sprite-channel and RNG inputs**; no fabricated touch hit testing.
- `tests/verify_cp178_battlefield.js` — 13 detailed regression cases for all 90 behaviors, frame89 self-navigation, CP75 original cast records, hover/unhover, original unit selection, source-highlight flags, CP86 movement reuse, missing native input gates and correct fail-closed cast ambiguity.
- `tests/verify_cp178_dom.js` — executes real CP178 app handler wiring with simulated DOM (not a real physical WebView).
- `tools/audit_cp178.py` — verifies bytewise inheritance, original Lingo/DCR integrity, every copied CP75 witness SHA, saved score size, native duplicate lookup, 19 full regression commands and toolchain availability. Run `python tools/audit_cp178.py`.

## Preservation and validation

- CP177 inherited files: **710**.
- Byte-for-byte unchanged inherited files: **709**.
- Only intentional inherited change: the HTML app entry point (append CP178 experiment). All 38 recovered `.ls` and 38 `.lasm` preserved with their original fingerprints; original DCR SHA-256: `7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa`.
- Original score: **363** frames; saved native frame89 has 95 layers, 90 authored active executable behaviors (72 grids + 16 units + 2 static objects).
- Regression: **19 commands pass** including old CP167–CP177 and the historical V8.21 gameplay smoke test. CP178 source-specific suite: **13 cases pass**, and simulated application control test passes.
- Android build: `python android_studio/build93.py` identifies Java but reports **no Gradle and no Android SDK platform 35**. No CP178 APK has been compiled, signed or run. Older signed CP94/95 apps used a legacy compiled launcher and are not proof of CP178 device compatibility.

## Reproduction

```bash
node tests/verify_cp178_battlefield.js
node tests/verify_cp178_dom.js
python tools/audit_cp178.py
python android_studio/build93.py
```

## Deliberate hard stops — do not invent results

1. Native `rollOver()` requires original bitmap/ink-aware hit testing; the CP178 app uses only **explicit original sprite slot** as research input. `mouseUp` Grid2 member-object/number comparison is unverified and remains blocked.
2. The **native `Grid6` name resolution precedence** needs Director/ScummVM trace evidence before any source Bot/Guard `CheckGrid` handler can faithfully write the cast; blocking before terminal movement is intentional.
3. `GundamScript.MOVEIT → CheckGrid → Ozmove/GuardStation` still needs precise original event ordering, guard strategy and native random outcome. CP86's movement state model cannot substitute for the entire original runtime. CP178's terminal movement preflight exposes that gap.
4. Original score navigation from title to frame89, multiple frame-script lifecycle details, actual palette/ink/film-loop drawing, full native audio, timing and source callbacks remain incomplete. The CP75 palette/resource research, CP93 compositor and historical Android work are **retained for use**; no resource was replaced with generated art or inaccurate color tables.
5. To produce a playable Razr Fold APK we still need source-proven lookup/runtime behavior, actual stage geometry and audio, complete combat return/AI event sequence, and a modern verified Android build.

**Recommended CP179:** Establish the Director 7 *actual same-library cast name lookup semantics* (original `Grid6` 20 vs 32) using earlier ScummVM trace / recovered member metadata, then implement **ordered `CheckGrid` before final sprite position commit**, reuse CP87 original `Ozmove/GuardStation` and make normal one-turn movement lead naturally to next AI event. Do **not** bypass this ambiguous cast with a guessed number; retain CP178 early-failure checks until direct runtime evidence resolves it. Restore SDK+Gradle build separately, without misrepresenting old repackaged legacy DEX as a new compiled APK.
