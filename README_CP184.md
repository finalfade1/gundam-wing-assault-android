# Gundam Wing Assault — CP184: Original SWF stage compositor / Director property evidence / source battle handoff

**October 21, 2026.** This is an audited **source-research checkpoint**, **not** a native Director 7 renderer, complete battle, or playable Android APK. The user goal remains original-art, event, combat, sound and control fidelity on Android. The archive includes the entire preserved CP183 source project plus new modules, witnesses and tests; no game logic systems were replaced.

## What changed / precise result

1. **Recovered original Flash cast evidence, rather than guessed an Xtra.** Original uncompressed `Auway_FG-Y-Gundam-Wing-Assault_original.dir` (SHA `1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c`) contains original `s1` (CASt resource 1941 / cast member 138) and `s2` (CASt resource 1880 / member 139). Each CASt record is 353 bytes and the two differ only in the cast member name byte at offset 92. Their complete 200-byte `FLSH` option blocks are **byte-identical**. This proves a common saved configuration; **it does NOT decode `scaleMode`, `viewScale`, or `originPoint`**. The original serialized Xtra property map is still missing. Pretending the saved score `stretch:false` means Flash `#exactFit` was a CP183 mistake.
2. **Reused the existing CP183 original SWF4 vector decoder and CP84 source-score evidence.** The preserved s1/s2 SWFs (SHA `b4506e676f560ad93162c3ca7f64be5a2e6d54a271860598f4ee321adce06372` and `573195f3cb3fbb0d5c492d9e2378d87426d3d4ea226cd19730fcd68f648249e9`) are decoded to stage views using all four documented Flash display interpretations: `#exactFit`, `#showAll`, `#noBorder`, `#noScale`. The source 431.1×329 viewport is not incorrectly stretched in `#showAll`. Native frame103 `s1` is 585×333 and frame104 `s2` is 533×331, centered on the 432×330 game Stage. Both saved frames have exactly one active Flash background sprite, copy ink (`ink:0`), and Web-216 palette instruction (`-8`). The output images are deterministic source-derived **candidates**, not actual recorded `(the stage).picture` bitmaps.
3. **Recovered three earlier CP84 reference datasets we had omitted.** `reference/historical_cp84/` now includes bytewise recovered CP83 363-frame source composition recipes, CP75 palette/ink timeline and CP72 Flash/strobe differences. We reuse these with the **existing** `data.js` and `engine.js`; we did not create a new grid/combat/AI engine or overwrite the historic canvas compositor. The compositor introduced in CP184 is a narrowly scoped, 2-frame Flash-stage adapter; it cannot render the entire Director game yet.
4. **Deterministic source-backed pixel buffers and an honest compatibility gate.** `tools/build_cp184_stage.py` reproduces all eight candidate PNGs from unmodified original sources, with source and pixel SHA-256 checks in `CP184_STAGE_EVIDENCE.json`. The opt-in `#showAll` research candidate is also losslessly encoded to RLE RGBA (recomputed runtime Adler-32) for synchronous CP182 stage-picture handoff. `SourceStageCompositor184` checks all source sprite identities, single-layer score composition, native size, stage geometry, ink, member type and source-score hash. **Default strict mode blocks** because Director Xtra scaling semantics/pixel raster parity remain unverified; experimental capture can be explicitly enabled, always marked **NOT NATIVE DIRECTOR VERIFIED**.
5. **Connected an actual source-derived image to the existing original-code transition.** CP184 derives `SourceTransition184` from the already implemented CP182 `SourceTransition182`, not a replacement. In opt-in research mode, source-legal Gundam93/enemy99 collision naturally progresses from frame89 through original 103/104 `ConvertTopict.exitFrame`, populates original *named cast #4* `Strobes` slots 1/2 with distinct image buffers, executes original `BATTLEINIT` at frame105, and advances to frame114. No synthetic fixture image is injected and no damage is applied early. This is controlled source-runtime integration, **not native Director stage pixel parity or original full game playback**. The title-to-grid research jump, explicitly supplied random draws and manual sprite pointer inputs remain test-only research accommodations.
6. **Important further reuse finding at frame114:** the apparent missing `WeaponSelecterScript.new` was already implemented in **CP176** but omitted from our latest unfiltered source harness. `tests/verify_cp184_prior_handler_reuse.js` registers that previously preserved adapter, verifies its `ORIGINAL_WEAPON_SCORE_NEW` runs, and finds the next real unported dependency is `Scripts/BehaviorScript 8 - WeaponInit.ls` **`new`**. Do not reimplement CP176's adapter. Frame114 full score contains additional source behaviors, so this is a real integration gate.

## What is verified — and what is not

| Claim | Result |
|---|---|
| Original `.dir`, `.dcr`, `.ls`, `.lasm`, 363-frame timeline and SWF SHA fingerprints | **Source hashes verified** |
| Original FLSH config equivalence for `s1` and `s2` | **200/200 original bytes equal** |
| Actual native Director 7 `scaleMode` numerical property decoded | **NO** — saved encoding semantics unresolved |
| Saved source score at 103 and 104 contains only one active Xtra layer | **YES** |
| Source-vector candidate output, geometry, source pixel buffer checksum and reproducibility | **YES** |
| Two independent vector rasterizers agreeing on CP183's native-shape preview | **YES (inherited)** — does not certify native Adobe AA |
| Original gameplay video preference | **Favors showAll/noScale**, cannot distinguish definitively |
| Native Adobe Director `(the stage).picture` color, palette, AA, scaling, capture timing | **UNVERIFIED** |
| Strict production execution can silently use candidate pixels | **NO** (blocks at frame103) |
| Opt-in candidate capture populates original `Strobes` slots via original ConvertTopict | **YES, controlled source integration** |
| Original CP176 `WeaponSelecterScript.new` reused rather than rebuilt | **YES** |
| Complete battle/return to grid / original menu path / Razr Fold playable modern APK | **NO** |

The historical video evidence (`reference/original_video_audit_cp183/`) is compressed/rescaled user-provided gameplay. Luminance correlations near 31.9–32.2 sec are enough to reject uncritical exactFit promotion, but do not settle showAll vs noScale. Director MX 2004/Director Lingo docs define showAll/noBorder/exactFit/noScale/autoSize semantics, but the precise original Director 7 Flash Xtra binary option serialization is not recovered here. Director 7 native screenshots or actual Xtra property inspection are required for final visual certification.

### Practical reproduction

```bash
cd gundam_cp184
python tools/build_cp184_stage.py
node tests/verify_cp184_stage_safety.js
node tests/verify_cp184_dom.js
node tests/verify_cp184_strict_collision.js
node tests/verify_cp184_source_research_bridge.js
node tests/verify_cp184_prior_handler_reuse.js
python tools/audit_cp184.py
```

`audit_cp184.py` runs all **38 inherited CP183 validation commands**, the source render generator, **five new CP184 test suites**, verifies the original game resources and SHA manifests, and audits the CP183→184 byte-level inheritance. Only the existing Android diagnostics `index.html` is intentionally modified. All other inherited game and original-code files retain their SHA-256 identity.

**No new modern APK is compiled or signed.** Gradle, Android SDK platform35 and ADB tools are absent here; the historic V8.21/CP94-107 APK prototypes are not verification that CP184 works on the Razr Fold.

## Recommended CP185 engineering priority

1. **Resolve the Xtra property fidelity gap:** obtain a Director 7 `scaleMode`/`viewScale`/`originPoint` probe or decode original `FLSH` option fields using a verified reference, ideally compare actual native capture to original video. Keep the strict production default until confirmed; do not silently promote `#showAll`.
2. **Reuse the existing CP176 original handler adapter** in the normal source-runtime integration harness and port `WeaponInit.new` from the unchanged recovered Lingo source. Continue first-unported-handler trace using full frame114 native score and registry, with no filtered score or made-up behavior. The event timing and stage mutation currently journaled by CP176 still need a real compositor/synchronization bridge.
3. Then advance original weapon input/AI selection, attack/defend, resolution, results and return to grid **with one damage commit**, no duplicate music, proper framebuffer and source animation; eventually restore original menu→grid progression without a test jump.
4. Reconstruct full Director stage visual pipeline using already available CP75 palettes, CP84 compositor and film-loop evidence. Restore the native Android SDK/Gradle project in parallel; certify on physical Razr Fold, including fold/unfold audio and touch behavior.

### External format documentation consulted
- Macromedia *Director MX Lingo Dictionary*, `scaleMode` pages 571–572 (https://www.manualshelf.com/manual/macromedia/director-mx-lingo-dictionary/user-guide-english/page-571.html).
- Macromedia *Using Director MX 2004*, Flash Asset scaling options (https://www.manualslib.com/manual/389802/Macromedia-Director-Mx-2004-Using-Director.html?page=183).

**All new research operations remain opt-in; no synthetic pixels, approximated RNG, runtime patch shortcuts or replacement gameplay models are presented as historically verified.**
