# Checkpoint 87 — manual source AI + continuation interpreter

Open `index.html` in a desktop browser. In the grid section, complete a player move (or choose **Force bot phase (TEST ONLY)** for a synthetic fixture), then select a documented `random(7)` value in the CP87 panel. Inspect an `Ozmove` candidate, apply it manually, and finish movement with MOVEIT manual ticks. If a threatened guard is present, supply an explicit 1-based guard draw. The AI step never chooses its own random number, and it will block actions inconsistent with the conservative Grid86 safety model. The original Director clock, live sprite scheduling and post-battle navigation are not reproduced.

The **Post-battle** buttons only show source-ordered plans; they never execute `go` or `sendSprite` across scene transitions. All decoded graphics still use conditional colors and geometry models. This is not yet a playable source-faithful APK.
