# Gundam Wing Assault — Checkpoint 75: bitmap byte parity and source stage palette/ink audit

**Mode: source-only** · **No APK, historic Director 7 runtime, Flash Player, or game renderer was executed.** This checkpoint inspects **saved score entries**, not time-weighted runtime observations.

## Evidence: frozen Checkpoint 74 and original DCR

- User-original compiled `input/Auway_FG-Y-Gundam-Wing-Assault_original.dcr` remains unchanged and the extracted `input/original_out_chunks.zip` contains all native `BITD` and `VWSC` resources.
- Source VWSC SHA-256: `4c22763228617a2d0c1cfd7cd5029db125fff2cbd7a4b8bdcc963a2f52f4c9f0` (independent hash equals saved prior decoder source hash).
- The checkpoint uses original native BITD compressed chunks and **independently decodes Mac PackBits**. It checks both the compressed SHA and the exact decoded scanline hashes, as recorded in Checkpoint 46's metadata. All **87/87** native bitmap resources pass, comprising **79 indexed 8-bit, 3 16-bit, and 5 32-bit**.
- Preview art is indexed byte values in neutral gray **and is NOT original screen RGB**. It is never recolored or mistaken for a restoration.

## Finding A — palette commands are distinct from cast palette metadata

All **79** native 8-bit `CASt` bitmap metadata records indicate palette `−7` (Metallic).
The saved main VWSC score has exact frame intervals:

| Score frames | Palette instruction | Count |
|---|---|---:|
| 1–314 | Builtin `−8` = Web 216 | 314 |
| 315–347 | No explicit palette instruction (member 0) | 33 |
| 348 | Builtin `−1` = System Mac | 1 |
| 349–363 | No explicit palette instruction (member 0) | 15 |

Identification of builtin palette numbers is independently corroborated by the ScummVM Director enum (including `kClutWeb216=-8`); no assertion is made that historic Director 7 pixel conversion, palette fades, or playback duration match ScummVM.

**Do not equate a saved frame without an explicit command with an enforced palette-zero change.** The actual palette may persist, be remapped, or be overridden by runtime Lingo. Mapping the 8-bit cast index bytes to Metallic RGB alone was never enough to claim the correct on-screen colors. Investigate D7 palette remapping/puppeting, transitions, field/render palettes, and masking before using one global LUT.

## Finding B — 7 raw ink bytes represent 4 ink operations plus flags

Verified across **4,439** saved main-score sprite entries:

| Raw source byte | Saved entries | Base ink `(byte & 0x3F)` | Extra stretch flag |
|---|---:|---|---|
| 0 | 2,485 | Copy (0) | no |
| 128 | 65 | Copy (0) | yes |
| 2 | 29 | Reverse (2) | no |
| 8 | 1,404 | Matte (8) | no |
| 136 | 17 | Matte (8) | yes |
| 36 | 101 | Background Transparent (36) | no |
| 164 | 338 | Background Transparent (36) | yes |

Totals: Copy **2,550**, Reverse **29**, Matte **1,421**, Background Transparent **439**. Exactly **420** entries carry stretch (`0x80`); **zero** carry trails (`0x40`). ScummVM independently decodes these masks in `engines/director/frame.cpp`. These are **saved score** counts, not counts of actually executed, visible, or dynamically modified sprites.

**Correction:** Interpretations that counted raw bytes 128, 136, 164 as extra ink modes were wrong. An Android recreation cannot treat 164 as a palette index or standalone blending rule. The correct source-derived render model keeps `ink`, `stretch`, and `trails` as separate fields.

## Finding C — source layout and source indices available with no visual guesses

- `results75/ORIGINAL_FRAME_LAYER_ASSIGNMENTS.csv`: all 4,439 saved main-score entries with original sprite member, center, dimensions, ink, flags, cast library, detail index, and frame.
- `results75/PALETTE_TIMELINE_AND_INK_FLAGS.json`: all 363 frames, explicit palette commands, raw ink and normalized ink distributions and saved sprite counts.
- `results75/NATIVE_BITD_HASH_REVALIDATION.json`: each exact original bitmap resource's compressed and decoded SHA-256.
- `results75/CAST_..._NATIVE_INDICES_NOT_COLORS.png`: unmodified numeric indexed imagery (native resolution) for Stars, titlecard and five pilot portraits; grayscale presentation is a **diagnostic only**.
- `results75/INDEX_ONLY_CONTACT_DIAGNOSTIC.jpg`: easier visual comparison of seven original source assets, *not* the displayed RGB game.
- `results75/FRAME_001/089/117/149_NATIVE_LAYOUT_ONLY.png`: rectangles computed solely from source sprite center/size, labeled by channel; **these are not screenshots**.

The five pilot portraits are 73×77 native indexed bitmaps; artificially upscaling them cannot recover unrecorded original detail. Art restoration at higher resolution would be a separate enhancement, not an exact source reconstruction.

## Tests / preservation

- `audit75_native_stage.py`: independent PackBits decoder against original compressed data; 87 packed/raw byte parity assertions; raw score SHA; all 363 frame/palette assignments; all 4,439 saved sprite ink/stretches; original-frame geometry serialization.
- `test75_stage_source.py`: generated data consistency and negative mutation guards for source-bit tampering, truncated PackBits, invalid palette IDs and invalid ink classifications.
- `verify74_manifest.py` passed, retaining all **389 Checkpoint 74 files** byte-for-byte.
- Full historical `run71_regressions.py` **24/24 passed** in a separate copy, plus `test72_flash_displaylists.py`, `test73_native_vectors.py`, `test74_render_consistency.py` passed. This avoids generated-cache/test-result pollution of the original baseline.
- `FILE_MANIFEST75.json` and `verify75_manifest.py` record and verify the new checkpoint, retaining Checkpoint 74 data.

## Gate status — evidence-driven

- **Closed source subrequirements:** all native BITD compressed/decoded payload checks; all saved score palette member assignments; full main-score ink-base and stretch/trails classification; score-source stage geometry inventory.
- **Still open:** actual runtime palette remapping and fades, native stage RGB compositing for Matte / Background Transparent, dynamic Lingo sprite changes, nested Flash+Director stage behavior, original execution timing and full Android/on-device fidelity.
- **Top-level gates closed: 0/14.** These are stronger source constraints, not evidence of original playback. No Android build changed.

## Next meaningful step

Implement a **testable palette-and-ink compositor** that keeps bitmap source indices, sprite stretch, source-palette IDs, frame palette commands and dynamic Lingo replacement distinct, then compare outputs with authentic original playback if possible. Work incrementally: title, grid, weapon selection, battle, results. A colorized preview with an unverified runtime LUT must remain labeled *candidate*, not final game art.

Technical cross references:
- ScummVM `engines/director/types.h`: https://github.com/scummvm/scummvm/blob/master/engines/director/types.h
- ScummVM `engines/director/frame.cpp`: https://github.com/scummvm/scummvm/blob/master/engines/director/frame.cpp
- These references inform format interpretation and do not prove Adobe's actual output.
