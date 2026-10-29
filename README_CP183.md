# Gundam Wing Assault — CP183: original s1/s2 Flash vector rendering

**Date:** 2026-10-21. **Objective:** Render the exact recovered Macromedia Flash 4 `s1` and `s2` source media into useful Android-compatible artifacts, while preserving the CP182 game, original Director project, and fidelity gates.

## Primary result

The recovered source SWFs are **not animations with hundreds of keyframes**. Each has one authored movie frame, six `DefineShape` vector characters, and one nested `DefineSprite` (character 7) with separately placed line objects. We decoded and rendered the actual SWF shape geometry and stage placement, without manually repainting or generatively substituting the background.

The renderer `tools/render_original_flash.py` accepts the *byte-identical original FWS version 4* files under `reference/original_flash/` and implements only their actually used SWF format features. It parses the SWF frame RECT, frame rate, bounded tag streams, solid-color fill and line styles, straight and curved shape edges (straight edges are used in these originals), nested display-list depths, PlaceObject2 matrices, and `CXFORMWITHALPHA` multiplication/addition. It explicitly fails on unsupported SWF tags/styles rather than guessing their appearance.

### Original native source evidence

| Evidence | s1 | s2 |
|---|---|---|
| Original `XMED` | 3178 | 3180 |
| Source SWF bytes | 987 | 883 |
| SHA-256 | `b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372` | `573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9` |
| Source SWF version / rate | FWS 4 / 12 fps | FWS 4 / 12 fps |
| Authored frame count | 1 | 1 |
| Source shape characters | 6 | 6 |
| Nested line placements | 40 | 34 |
| Stage/root placements, including nested | 42 | 36 |
| Native stage RECT, twips | 0..8622 × 0..6580 | same |
| Source display rectangle, pixels | 431.1 × 329 | same |
| Background source fill | `#000066` | same |
| Stroke source colors / widths | white, 1/2/4/8/10 px | same |
| Parent CXFORM RGB multiplication / addition | multiply `(23,23,23)/256`; add `(46,139,232)` | same |
| Nested stroke opacity | `102/256` | same |

The shape strokes themselves have no guessed gradient: the observed bands and intensity changes come from stacked, partially transparent, differently weighted original straight-line vectors and the original color transform. The nested placements differ between s1 and s2 as authored.

### Source geometry versus Director Score geometry — newly corrected

**The raw SWF render is NOT identical to the saved original Director stage composition.** Native score frame 103 binds cast #138 (`s1`) with a **585×333** rectangle centered at `(216,165)`; frame 104 binds cast #139 (`s2`) with a **533×331** rectangle centered at `(216,165)`. Both are much wider than the 432×330 game window. CP183 therefore produces **two images per original**:

1. `rendered/s1.png` and `rendered/s2.png`: complete decoded original source viewport, lossless 432×330 PNGs; `s1_4x.png` and `s2_4x.png` provide 1728×1320 reference rasterization. `s1.svg` and `s2.svg` preserve the parsed source vectors, transform groups, and adjustable resolution.
2. `rendered/frame103_s1_stage_candidate.png` and `rendered/frame104_s2_stage_candidate.png`: source-score-rectangle **projections** into the 432×330 stage with clipping. Paired SVG files remain editable/auditable.

`android_studio/app/src/main/assets/` now contains these original-source PNG previews plus the full-source SVGs. Only its `index.html` file was intentionally extended with a read-only CP183 comparison panel; no source gameplay, event scheduler, damage, grid, AI, or CP182 stage-picture execution changes occurred. The stale CP181 panel's claim of an external missing `Strobes` cast has been corrected in that panel's text; CP182 proved original internal cast #4 exists.

## Verification and preservation

- **38/38 commands passed**: 34 inherited CP167–CP182 validation commands, three new CP183 test commands, and one repeatable render command. Earlier battle / Android research code remains unchanged.
- **780/781 inherited CP182 files are byte-identical**, with the sole intentional modification `android_studio/app/src/main/assets/index.html`. No inherited original DCR, DIR, source Lingo, AI, movement, sound, or stage adapter changed.
- The parser consumes **every byte** of each supported SWF shape and placement record, verifies complete tag boundaries and unknown-feature rejection. Ten deliberately corrupted/unsupported SWF variants all fail closed.
- Decoded source shapes, frame bounds, nested placement counts, line widths, CXFORM values, cached original SWF SHA-256, original Director score dimensions, output asset identity, and output hashes are asserted.
- Rasterization of the *same source-derived SVG* using two independently invoked tools, CairoSVG and Inkscape, yielded **bit-identical RGBA bytes** in this runtime for both complete-viewport SVGs. This validates the SVG raster output, **not independent SWF parsing or historical Director 7 rendering**.
- All 363 score frames, 38 `.ls`, 38 `.lasm`, 118 indexed Lingo handlers, and original DCR/DIR hashes remain verified.
- `CP183_AUDIT_RESULTS.json`, `CP183_FILE_MANIFEST.json`, and `reports/CP183_SOURCE_RENDER_AUDIT.json` record complete reproduction data.

## Fidelity statement — no unwarranted claim of perfection

The **original authored shapes, line positions, source color transforms, and source score geometry** are now implemented and tested. However, neither Inkscape nor CairoSVG is the original Macromedia Flash Xtra/Director 7 rasterizer. Pixel-perfect parity with the historical game is not yet certified, particularly Flash line anti-aliasing, integer alpha rounding, Director's interpretation of the saved Flash sprite rectangle, stage compositing/ink, and capture timing for `(the stage).picture`. The stage-candidate PNGs are geometrically source-indexed interpretations, not an authenticated stage capture.

For this reason, CP182's `ConvertTopict` remains deliberately **blocked** when it requires historically certified Stage pixels. CP183 does not secretly feed it an experimental candidate as a genuine native capture. No new Android APK or on-device Razr Fold visual comparison was completed.

## Next steps toward the faithful Android recreation

Compare the generated stage candidates to original game playback or a verified Flash 4/Director engine to settle Flash sprite scaling, pixel blending, and frame103/104 stage clipping. After image parity is established, connect the certified stage capture to CP182's original `Strobes` cast #4, resume original frames 103→114, and continue using the already implemented CP176 weapon selectors and existing combat/AI/movement code. An Android SDK/Gradle reproducible build and physical Razr Fold testing remain separate required release gates.

## Reproduce

From project root:

```bash
python tools/render_original_flash.py
python tests/verify_cp183_source_flash.py
python tests/verify_cp183_fail_closed.py
node tests/verify_cp183_ui.js
python tools/audit_cp183.py
```

The source media under `reference/original_flash/*.swf` remain untouched, as do the original `.dir` and `.dcr`. All outputs can be traced back to SHA-256-identical original game bytes.
