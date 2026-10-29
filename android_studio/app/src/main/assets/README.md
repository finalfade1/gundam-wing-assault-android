# Checkpoint 84 — Offline source renderer

Open `index.html` inside the extracted directory. If file:// restrictions apply, use `python -m http.server 8765 --bind 127.0.0.1` and visit `http://127.0.0.1:8765/`.

This is a **source-data inspection compositor**, not a playable game or exact original screenshots. Original 8-bit bitmap *indices* appear as grayscale numeric values; 16/32-bit images are source RGB candidates; Matte/BackgroundTransparent alpha are explicit selectable source-key models; stage registration/crop/scale and film clocks are unverified. The 4 Hz playback button steps static score records, not the original animation timeline.

Data: `data.json` and `data.js` contain 363 native saved-frame recipes and ten nested film loops. `assets/` holds 87 native bitmap previews, 332 conditional transparency candidates, and 25 vector-derived explosion previews.
